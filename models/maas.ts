/**
 * MaaS (Model-as-a-Service) open and partner model definitions for Vertex AI
 * Source: https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/maas/use-open-models
 * Pricing: https://cloud.google.com/model-garden/partner-models/pricing
 * All prices per 1M tokens (<= 200K input tokens where pricing is tiered)
 *
 * Retired and removed: the open model endpoints Google shut down on 2026-10-21
 * (DeepSeek V3.2/V3.1/R1/OCR, GLM 5/4.7, gpt-oss-20b, Kimi K2 Thinking,
 * Llama 3.3 70B, MiniMax M2, Qwen3 235B/Coder/Next) and Grok 4.1 Fast
 * (shut down 2026-08-20).
 */

import type { VertexModelConfig } from "../types.js";

export const MAAS_MODELS: VertexModelConfig[] = [
  // --- xAI Grok ---
  // Grok 4.7: GA 2026-09-30. Same context and prices as Grok 4.6 (2x above 200K input).
  {
    id: "grok-4.7",
    name: "Grok 4.7",
    apiId: "grok-4.7",
    publisher: "xai",
    endpointType: "maas",
    contextWindow: 524288,
    maxTokens: 32000,
    input: ["text", "image"],
    reasoning: true,
    tools: true,
    cost: {
      input: 2.00,
      output: 6.00,
      cacheRead: 0.50,
      cacheWrite: 0,
    },
    region: "global",
  },
  {
    id: "grok-4.6",
    name: "Grok 4.6",
    apiId: "grok-4.6",
    publisher: "xai",
    endpointType: "maas",
    contextWindow: 524288,
    maxTokens: 32000,
    input: ["text", "image"],
    reasoning: true,
    tools: true,
    cost: {
      input: 2.00,
      output: 6.00,
      cacheRead: 0.50,
      cacheWrite: 0,
    },
    region: "global",
  },
  {
    id: "grok-4.3",
    name: "Grok 4.3",
    apiId: "grok-4.3",
    publisher: "xai",
    endpointType: "maas",
    contextWindow: 1000000,
    maxTokens: 32768,
    input: ["text", "image"],
    reasoning: true,
    tools: true,
    cost: {
      input: 1.25,
      output: 2.50,
      cacheRead: 0.20,
      cacheWrite: 0,
    },
    region: "global",
  },
  {
    id: "grok-4.20-reasoning",
    name: "Grok 4.20 Reasoning",
    apiId: "grok-4.20-reasoning",
    publisher: "xai",
    endpointType: "maas",
    contextWindow: 1000000,
    maxTokens: 32000,
    input: ["text", "image"],
    reasoning: true,
    tools: true,
    cost: {
      input: 1.25,
      output: 2.50,
      cacheRead: 0.20,
      cacheWrite: 0,
    },
    region: "global",
  },

  // --- Meta Muse (Preview) ---
  // Served only through the stateless OpenAI-compatible Responses API on the
  // global endpoint (no chat completions, no `store: true`). Input and output
  // share the 1,048,576-token context; maxTokens is a default that leaves room
  // for input. Reasoning effort minimal..xhigh (Ember also max); `none` is
  // rejected, so "off" sends no effort and the model uses its default.
  {
    id: "muse-wonder-1.0",
    name: "Muse Wonder 1.0",
    apiId: "muse-wonder-1.0",
    publisher: "meta",
    endpointType: "maas",
    maasApi: "responses",
    contextWindow: 1048576,
    maxTokens: 128000,
    input: ["text", "image"],
    reasoning: true,
    tools: true,
    cost: {
      input: 4.00,
      output: 20.00,
      cacheRead: 0.20,
      cacheWrite: 0,
    },
    region: "global",
    thinkingLevelMap: { xhigh: "xhigh" },
  },
  {
    id: "muse-spark-1.3",
    name: "Muse Spark 1.3",
    apiId: "muse-spark-1.3",
    publisher: "meta",
    endpointType: "maas",
    maasApi: "responses",
    contextWindow: 1048576,
    maxTokens: 128000,
    input: ["text", "image"],
    reasoning: true,
    tools: true,
    cost: {
      input: 1.25,
      output: 4.25,
      cacheRead: 0.15,
      cacheWrite: 0,
    },
    region: "global",
    thinkingLevelMap: { xhigh: "xhigh" },
  },
  {
    id: "muse-ember-1.0",
    name: "Muse Ember 1.0",
    apiId: "muse-ember-1.0",
    publisher: "meta",
    endpointType: "maas",
    maasApi: "responses",
    contextWindow: 1048576,
    maxTokens: 128000,
    input: ["text", "image"],
    reasoning: true,
    tools: true,
    // Above 200K input every token bills at 3x ($0.30/$1.50/$0.012).
    cost: {
      input: 0.10,
      output: 0.50,
      cacheRead: 0.004,
      cacheWrite: 0,
    },
    region: "global",
    thinkingLevelMap: { xhigh: "xhigh", max: "max" },
  },

  // --- Meta Llama ---
  {
    id: "llama-4-maverick",
    name: "Llama 4 Maverick",
    apiId: "meta/llama-4-maverick-17b-128e-instruct-maas",
    publisher: "meta",
    endpointType: "maas",
    contextWindow: 524288,
    maxTokens: 32000,
    input: ["text"],
    reasoning: true,
    tools: true,
    cost: {
      input: 0.35,
      output: 1.15,
      cacheRead: 0,
      cacheWrite: 0,
    },
    region: "global",
  },
  {
    id: "llama-4-scout",
    name: "Llama 4 Scout",
    apiId: "meta/llama-4-scout-17b-16e-instruct-maas",
    publisher: "meta",
    endpointType: "maas",
    contextWindow: 1310720,
    maxTokens: 32000,
    input: ["text"],
    reasoning: true,
    tools: true,
    cost: {
      input: 0.25,
      output: 0.70,
      cacheRead: 0,
      cacheWrite: 0,
    },
    region: "global",
  },

  // --- Mistral AI ---
  {
    id: "mistral-medium-3",
    name: "Mistral Medium 3",
    apiId: "mistralai/mistral-medium-3",
    publisher: "mistralai",
    endpointType: "maas",
    contextWindow: 128000,
    maxTokens: 32000,
    input: ["text"],
    reasoning: false,
    tools: true,
    cost: {
      input: 0.40,
      output: 2.00,
      cacheRead: 0,
      cacheWrite: 0,
    },
    region: "global",
  },
  {
    id: "mistral-small-3.1",
    name: "Mistral Small 3.1",
    apiId: "mistralai/mistral-small-2503",
    publisher: "mistralai",
    endpointType: "maas",
    contextWindow: 128000,
    maxTokens: 32000,
    input: ["text"],
    reasoning: false,
    tools: true,
    cost: {
      input: 0.10,
      output: 0.30,
      cacheRead: 0,
      cacheWrite: 0,
    },
    region: "global",
  },
  {
    id: "codestral-2",
    name: "Codestral 2",
    apiId: "mistralai/codestral-2",
    publisher: "mistralai",
    endpointType: "maas",
    contextWindow: 256000,
    maxTokens: 32000,
    input: ["text"],
    reasoning: false,
    tools: true,
    cost: {
      input: 0.30,
      output: 0.90,
      cacheRead: 0,
      cacheWrite: 0,
    },
    region: "global",
  },
  {
    id: "mistral-ocr",
    name: "Mistral OCR",
    apiId: "mistralai/mistral-ocr-2505",
    publisher: "mistralai",
    endpointType: "maas",
    contextWindow: 128000,
    maxTokens: 32000,
    input: ["text", "image"],
    reasoning: false,
    tools: false,
    cost: {
      input: 0.0005,
      output: 0.0005,
      cacheRead: 0,
      cacheWrite: 0,
    },
    region: "global",
  },

  // --- DeepSeek ---
  // DeepSeek-V4.1-Flash: global only. 1M context; output shares it, so maxTokens
  // is a default. Thinks only when `reasoning_effort` is sent: minimal/low/medium/high/max
  // (`xhigh` and `none` are rejected), so "off" sends nothing and does not think.
  {
    id: "deepseek-v4.1-flash",
    name: "DeepSeek V4.1 Flash",
    apiId: "deepseek-ai/deepseek-v4.1-flash-maas",
    publisher: "deepseek-ai",
    endpointType: "maas",
    contextWindow: 1048576,
    maxTokens: 65536,
    input: ["text", "image"],
    reasoning: true,
    tools: true,
    cost: {
      input: 0.30,
      output: 1.20,
      cacheRead: 0.03,
      cacheWrite: 0,
    },
    region: "global",
    thinkingLevelMap: { max: "max" },
  },

  // --- OpenAI (gpt-oss) ---
  {
    id: "gpt-oss-120b",
    name: "GPT-OSS 120B",
    apiId: "openai/gpt-oss-120b-maas",
    publisher: "openai",
    endpointType: "maas",
    contextWindow: 131072,
    maxTokens: 32000,
    input: ["text"],
    reasoning: true,
    tools: true,
    cost: {
      input: 0.09,
      output: 0.36,
      cacheRead: 0,
      cacheWrite: 0,
    },
    region: "global",
  },

  // --- Google Gemma (MaaS) ---
  {
    id: "gemma-4-26b-a4b-it",
    name: "Gemma 4 26B A4B IT",
    apiId: "gemma-4-26b-a4b-it-maas",
    publisher: "google",
    endpointType: "maas",
    contextWindow: 262144,
    maxTokens: 128000,
    input: ["text", "image"],
    reasoning: false,
    tools: false,
    cost: {
      input: 0.15,
      output: 0.60,
      cacheRead: 0,
      cacheWrite: 0,
    },
    region: "global",
  },

  // --- GLM (Zhipu AI) ---
  {
    id: "glm-5.2",
    name: "GLM 5.2",
    apiId: "zai-org/glm-5.2-maas",
    publisher: "zai-org",
    endpointType: "maas",
    contextWindow: 1000000,
    maxTokens: 64000,
    input: ["text"],
    reasoning: true,
    tools: true,
    cost: {
      input: 1.40,
      output: 4.40,
      cacheRead: 0.14,
      cacheWrite: 0,
    },
    region: "global",
  },
];
