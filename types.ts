/**
 * Type definitions for pi-vertex extension
 *
 * Core message/content types are re-exported from pi-ai to ensure pi-vertex
 * handles the full message structure (thinking blocks, tool calls, tool results)
 * that pi-coding-agent passes through the streamSimple callback.
 */

// Re-export core types from pi-ai
export type {
  AssistantMessage,
  AssistantMessageEvent,
  AssistantMessageEventStream,
  Context,
  ImageContent,
  Message,
  StopReason,
  TextContent,
  ThinkingContent,
  Tool,
  ToolCall,
  ToolResultMessage,
  Usage,
  UserMessage,
} from "@earendil-works/pi-ai";

import type { ThinkingLevel, ThinkingLevelMap } from "@earendil-works/pi-ai";

// Vertex-specific types

/**
 * Mirrors pi-ai's `Model["input"]`, which is `("text" | "image")[]`.
 * Do not widen: pi-coding-agent rejects any other modality at registration.
 */
export type ModelInputType = "text" | "image";
export type EndpointType = "gemini" | "maas";

/**
 * Wire API for non-Anthropic MaaS models. Most use the OpenAI-compatible Chat
 * Completions endpoint (`/endpoints/openapi`); Meta Muse and OpenAI GPT only
 * serve the OpenAI-compatible Responses API (`/publishers/{publisher}/v1/responses`).
 */
export type MaasApi = "chat-completions" | "responses";

export interface ModelCost {
  input: number;
  output: number;
  cacheRead: number;
  cacheWrite: number;
}

export interface VertexModelConfig {
  id: string;
  name: string;
  apiId: string;
  publisher: string;
  endpointType: EndpointType;
  contextWindow: number;
  maxTokens: number;
  input: ModelInputType[];
  reasoning: boolean;
  tools: boolean;
  /** Pricing for the global endpoint (default). */
  cost: ModelCost;
  /**
   * Pricing for non-global regional endpoints (us-east5, europe-west1,
   * asia-southeast1, us/eu multi-region, etc.).
   *
   * When the resolved GCP location is not "global" and this field is set,
   * the streaming layer uses these costs instead of `cost`.
   * Omit for models whose pricing is uniform across all regions.
   */
  costRegional?: ModelCost;
  region: string;
  /**
   * Pi thinking level → provider level. Passed to Pi so the selector offers only
   * supported levels: `null` hides a level, and `xhigh`/`max` appear only when set.
   */
  thinkingLevelMap?: ThinkingLevelMap;
  /** Non-Anthropic MaaS wire API. Default: "chat-completions". */
  maasApi?: MaasApi;
}

export interface AuthConfig {
  projectId: string;
  location: string;
}

export interface StreamOptions {
  maxTokens?: number;
  temperature?: number;
  reasoning?: ThinkingLevel;
  signal?: AbortSignal;
  /** The provider's auth.json key as Pi resolved it; see `RequestAuth` in auth.ts. */
  apiKey?: string;
  /** The `env` of the provider's auth.json entry. */
  env?: Record<string, string>;
}
