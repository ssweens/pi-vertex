/**
 * Gemini streaming handler using @google/genai SDK
 *
 * Aligned with pi-mono's google-vertex.ts for consistent handling of:
 * - Thinking content (thought blocks with signatures)
 * - Tool calls with unique IDs and deduplication
 * - Thinking configuration (levels for Gemini 3/4, budgets for Gemini 2.5)
 * - Usage tracking including thinking tokens
 */

import type { VertexModelConfig, Context, StreamOptions, AssistantMessage } from "../types.js";
import { resolveVertexAuth } from "../auth.js";
import { sanitizeText, convertToGeminiMessages, convertToolsForGemini, retainThoughtSignature, calculateCost } from "../utils.js";
import { createAssistantMessageEventStream, type AssistantMessageEventStream, type JsonObject } from "@earendil-works/pi-ai";

// Module-level counter for generating unique tool call IDs (matches pi-mono pattern)
let toolCallCounter = 0;

interface GeminiThinkingConfig {
  includeThoughts?: boolean;
  thinkingBudget?: number;
  thinkingLevel?: string;
}

function isGemini3ProModel(modelId: string): boolean {
  return /gemini-3(?:\.\d+)?-pro/.test(modelId.toLowerCase());
}

function isGemini38FlashModel(modelId: string): boolean {
  return /gemini-3\.8-flash/.test(modelId.toLowerCase());
}

function isGemini4Model(modelId: string): boolean {
  return modelId.toLowerCase().startsWith("gemini-4");
}

function isGemini25ProModel(modelId: string): boolean {
  return /gemini-2\.5-pro/.test(modelId.toLowerCase());
}

// Gemini 3 and 4 models are configured with thinking levels; Gemini 2.5 uses budgets.
function usesThinkingLevels(apiId: string): boolean {
  return apiId.startsWith("gemini-3") || apiId.startsWith("gemini-4");
}

function getGeminiThinkingLevel(
  effort: string,
  modelId: string,
  levels: { LOW: string; MEDIUM: string; HIGH: string },
  levelByEffort: Record<string, string>,
): string {
  if (isGemini3ProModel(modelId) || isGemini4Model(modelId) ||
      (isGemini38FlashModel(modelId) && effort === "minimal")) {
    // Gemini 3 Pro, Gemini 4, and Gemini 3.8 Flash reject MINIMAL (HTTP 400) — floor to LOW
    if (effort === "minimal" || effort === "low") return levels.LOW;
    if (effort === "medium") return levels.MEDIUM;
    return levels.HIGH;
  }
  return levelByEffort[effort];
}

function mapGeminiStopReason(
  reason: string,
  finishReason: { STOP: string; MAX_TOKENS: string },
): "stop" | "length" | "toolUse" | "error" {
  switch (reason) {
    case finishReason.STOP:
      return "stop";
    case finishReason.MAX_TOKENS:
      return "length";
    default:
      return "error";
  }
}

export function streamGemini(
  model: VertexModelConfig,
  context: Context,
  options?: StreamOptions,
): AssistantMessageEventStream {
  const stream = createAssistantMessageEventStream();

  (async () => {
    const output: AssistantMessage = {
      role: "assistant",
      content: [],
      api: "google-generative-ai",
      provider: "vertex",
      model: model.id,
      usage: {
        input: 0,
        output: 0,
        cacheRead: 0,
        cacheWrite: 0,
        totalTokens: 0,
        cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 },
      },
      stopReason: "stop",
      timestamp: Date.now(),
    };

    try {
      // Priority: Pi auth.json entry > config file > env var > model region
      const auth = resolveVertexAuth(options, model.region);
      const cost = auth.location !== "global" && model.costRegional ? model.costRegional : model.cost;
      const { GoogleGenAI, FinishReason, ThinkingLevel } = await import("@google/genai");
      const thinkingLevelByEffort = {
        minimal: ThinkingLevel.MINIMAL,
        low: ThinkingLevel.LOW,
        medium: ThinkingLevel.MEDIUM,
        high: ThinkingLevel.HIGH,
      };

      // Create client with explicit API version (matches pi-mono)
      // Given explicit credentials, the SDK's constructor prints a console.debug notice on every request, which
      // would land in Pi's output. The constructor is synchronous, so that one line is dropped for its duration.
      const debug = console.debug;
      if (auth.googleAuthOptions.credentials) {
        console.debug = (...args: unknown[]) => {
          if (!String(args[0]).startsWith("The user provided Google Cloud credentials")) debug(...args);
        };
      }
      let client;
      try {
        client = new GoogleGenAI({
          vertexai: true,
          project: auth.projectId,
          location: auth.location,
          apiVersion: "v1",
          googleAuthOptions: auth.googleAuthOptions,
        });
      } finally {
        console.debug = debug;
      }

      // Convert messages with model ID for proper thinking/tool handling
      const contents = convertToGeminiMessages(context.messages, model.apiId);

      // Build config — only set temperature when explicitly provided.
      // The Vertex Gemini config shape is sprawling; use Record to avoid
      // fighting the SDK's incomplete typings.
      const config: Record<string, unknown> = {
        maxOutputTokens: options?.maxTokens || model.maxTokens,
        ...(options?.temperature !== undefined && { temperature: options.temperature }),
      };

      // Add system prompt if present
      if (context.systemPrompt) {
        config.systemInstruction = sanitizeText(context.systemPrompt);
      }

      // Add tools if present (using parametersJsonSchema for full JSON Schema support)
      if (context.tools && context.tools.length > 0) {
        config.tools = convertToolsForGemini(context.tools);
      }

      // Add thinking configuration (matches pi-mono's buildParams logic).
      if (model.reasoning) {
        if (options?.reasoning) {
          // XHIGH goes only to models that declare it (Neon and Hydrogen); every
          // other Gemini model answers XHIGH with HTTP 400, so it caps at HIGH.
          const supportsXhigh = model.thinkingLevelMap?.xhigh != null;
          const effort = options.reasoning === "xhigh" || options.reasoning === "max" ? "high" : options.reasoning;
          const usesLevels = usesThinkingLevels(model.apiId);
          const thinkingConfig: GeminiThinkingConfig = { includeThoughts: true };

          if (usesLevels) {
            thinkingConfig.thinkingLevel = supportsXhigh && options.reasoning === "xhigh"
              // @google/genai's ThinkingLevel enum predates XHIGH; the SDK forwards the string.
              ? "XHIGH"
              : getGeminiThinkingLevel(effort, model.apiId, ThinkingLevel, thinkingLevelByEffort);
          } else {
            // Gemini 2.5 models use thinking budgets (token counts)
            const budgets: Record<string, number> = {
              minimal: 128,
              low: 2048,
              medium: 8192,
              high: model.apiId.includes("2.5-pro") ? 32768 : 24576,
            };
            thinkingConfig.thinkingBudget = budgets[effort] ?? 8192;
          }

          config.thinkingConfig = thinkingConfig;
        } else {
          // If no reasoning level is specified:
          // - For Gemini 3.x/3.5/4 models, omit thinkingConfig entirely so Vertex AI uses
          //   the model's native default level (e.g. MEDIUM for 3.5, HIGH for others).
          // - For Gemini 2.5 models, apply a healthy thinking budget floor (thinking is
          //   disabled by default on 2.5).
          const usesLevels = usesThinkingLevels(model.apiId);
          if (!usesLevels) {
            config.thinkingConfig = {
              includeThoughts: true,
              thinkingBudget: model.apiId.includes("2.5-pro") ? 2048 : 1024,
            };
          }
        }
      }

      // Pass abort signal to SDK for in-flight cancellation
      if (options?.signal) {
        if (options.signal.aborted) {
          throw new Error("Request aborted");
        }
        config.abortSignal = options.signal;
      }

      stream.push({ type: "start", partial: output });

      // Start streaming
      const response = await client.models.generateContentStream({
        model: model.apiId,
        contents,
        config,
      });

      // Track current content block for thinking/text transitions.
      type StreamingTextBlock = { type: "text"; text: string; textSignature?: string };
      type StreamingThinkingBlock = { type: "thinking"; thinking: string; thinkingSignature?: string };
      let currentBlock: StreamingTextBlock | StreamingThinkingBlock | null = null;
      let currentBlockType: "text" | "thinking" | null = null;

      for await (const chunk of response) {
        const candidate = chunk.candidates?.[0];

        // Process individual parts (handles thinking vs text detection)
        if (candidate?.content?.parts) {
          for (const part of candidate.content.parts) {
            if (part.text !== undefined) {
              const isThinking = part.thought === true;
              const targetType = isThinking ? "thinking" : "text";

              // Check if we need to transition to a new block
              if (currentBlockType !== targetType) {
                // End previous block (narrow on type for correct field access)
                if (currentBlock?.type === "text") {
                  stream.push({ type: "text_end", contentIndex: output.content.length - 1, content: currentBlock.text, partial: output });
                } else if (currentBlock?.type === "thinking") {
                  stream.push({ type: "thinking_end", contentIndex: output.content.length - 1, content: currentBlock.thinking, partial: output });
                }

                // Start new block
                if (isThinking) {
                  currentBlock = { type: "thinking", thinking: "", thinkingSignature: undefined };
                  output.content.push(currentBlock);
                  stream.push({ type: "thinking_start", contentIndex: output.content.length - 1, partial: output });
                } else {
                  currentBlock = { type: "text", text: "", textSignature: undefined };
                  output.content.push(currentBlock);
                  stream.push({ type: "text_start", contentIndex: output.content.length - 1, partial: output });
                }
                currentBlockType = targetType;
              }

              // Accumulate content (narrow on discriminant for type safety)
              if (currentBlock?.type === "thinking") {
                currentBlock.thinking += part.text;
                currentBlock.thinkingSignature = retainThoughtSignature(currentBlock.thinkingSignature, part.thoughtSignature);
                stream.push({ type: "thinking_delta", contentIndex: output.content.length - 1, delta: part.text, partial: output });
              } else if (currentBlock?.type === "text") {
                currentBlock.text += part.text;
                currentBlock.textSignature = retainThoughtSignature(currentBlock.textSignature, part.thoughtSignature);
                stream.push({ type: "text_delta", contentIndex: output.content.length - 1, delta: part.text, partial: output });
              }
            }

            if (part.functionCall) {
              // End current text/thinking block before tool call
              if (currentBlock?.type === "text") {
                stream.push({ type: "text_end", contentIndex: output.content.length - 1, content: currentBlock.text, partial: output });
              } else if (currentBlock?.type === "thinking") {
                stream.push({ type: "thinking_end", contentIndex: output.content.length - 1, content: currentBlock.thinking, partial: output });
              }
              if (currentBlock) {
                currentBlock = null;
                currentBlockType = null;
              }

              // Generate unique tool call ID with dedup (matches pi-mono pattern)
              const providedId = part.functionCall.id;
              const needsNewId =
                !providedId || output.content.some((b: any) => b.type === "toolCall" && b.id === providedId);
              const toolCallId = needsNewId
                ? `${part.functionCall.name}_${Date.now()}_${++toolCallCounter}`
                : providedId;

              const toolCall = {
                type: "toolCall" as const,
                id: toolCallId,
                name: part.functionCall.name || "",
                // Gemini returns tool args as parsed JSON, so they are always JSON values.
                arguments: (part.functionCall.args as JsonObject | undefined) ?? {},
                ...(part.thoughtSignature && { thoughtSignature: part.thoughtSignature }),
              };

              output.content.push(toolCall);
              const idx = output.content.length - 1;
              stream.push({ type: "toolcall_start", contentIndex: idx, partial: output });
              stream.push({ type: "toolcall_delta", contentIndex: idx, delta: JSON.stringify(toolCall.arguments), partial: output });
              stream.push({ type: "toolcall_end", contentIndex: idx, toolCall, partial: output });
            }
          }
        }

        // Handle finish reason
        if (candidate?.finishReason) {
          output.stopReason = mapGeminiStopReason(candidate.finishReason, FinishReason);
          if (candidate.finishReason === FinishReason.SAFETY) {
            output.errorMessage = "Content blocked by safety filters";
          }
          // Override to toolUse if any tool calls are present (matches pi-mono)
          if (output.content.some((b) => b.type === "toolCall")) {
            output.stopReason = "toolUse";
          }
        }

        // Update usage — include thoughtsTokenCount in output (matches pi-mono).
        // Subtract cached tokens from prompt to avoid double-counting in input cost.
        if (chunk.usageMetadata) {
          const meta = chunk.usageMetadata as {
            cachedContentTokenCount?: number;
            promptTokenCount?: number;
            candidatesTokenCount?: number;
            thoughtsTokenCount?: number;
            totalTokenCount?: number;
          };
          const cachedTokens = meta.cachedContentTokenCount || 0;
          output.usage = {
            input: Math.max(0, (meta.promptTokenCount || 0) - cachedTokens),
            output: (meta.candidatesTokenCount || 0) + (meta.thoughtsTokenCount || 0),
            cacheRead: cachedTokens,
            cacheWrite: 0,
            totalTokens: meta.totalTokenCount || 0,
            cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 },
          };
          calculateCost(cost.input, cost.output, cost.cacheRead, cost.cacheWrite, output.usage);
        }
      }

      // End final block
      if (currentBlock?.type === "text") {
        stream.push({ type: "text_end", contentIndex: output.content.length - 1, content: currentBlock.text, partial: output });
      } else if (currentBlock?.type === "thinking") {
        stream.push({ type: "thinking_end", contentIndex: output.content.length - 1, content: currentBlock.thinking, partial: output });
      }

      if (options?.signal?.aborted) {
        throw new Error("Request was aborted");
      }

      // A "done" event only carries successful stop reasons. Safety blocks and
      // unmapped finish reasons surface as an error event instead, matching the
      // catch block below.
      const finalReason = output.stopReason;
      if (finalReason === "stop" || finalReason === "length" || finalReason === "toolUse") {
        stream.push({ type: "done", reason: finalReason, message: output });
      } else {
        // Error events only carry "aborted" | "error"; anything else that is
        // not a successful stop (Pi 0.99 added "pending"/"deferred") is an error.
        const errorReason = finalReason === "aborted" ? "aborted" : "error";
        output.stopReason = errorReason;
        stream.push({ type: "error", reason: errorReason, error: output });
      }
      stream.end();
    } catch (error) {
      output.stopReason = options?.signal?.aborted ? "aborted" : "error";
      output.errorMessage = error instanceof Error ? error.message : String(error);
      stream.push({ type: "error", reason: output.stopReason, error: output });
      stream.end();
    }
  })();

  return stream;
}
