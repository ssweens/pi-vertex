/**
 * Claude model definitions for Vertex AI
 * Source: https://cloud.google.com/vertex-ai/generative-ai/docs/partner-models/use-partner-models
 * Pricing: https://cloud.google.com/vertex-ai/generative-ai/pricing#partner-models
 * All prices per 1M tokens (<=200K input tokens)
 * `cost` = global endpoint; `costRegional` = non-global (us-east5, europe-west1,
 * asia-southeast1, us/eu multi-region) — uniformly 10% above global.
 * Cache write prices are for 5-minute TTL
 */

import type { VertexModelConfig } from "../types.js";

export const CLAUDE_MODELS: VertexModelConfig[] = [
  // Claude 5.5 series
  // Note: Claude 5 / 5.5 / Fable models on Vertex require provider data sharing
  // to be enabled on the publisher model config, otherwise requests fail with HTTP 403.
  // Fable 5.1 and 5.2 also require the Advanced AI Safety Addendum in Model Garden.
  {
    id: "claude-opus-5-5",
    name: "Claude Opus 5.5",
    apiId: "claude-opus-5-5",
    publisher: "anthropic",
    endpointType: "maas",
    contextWindow: 1000000,
    maxTokens: 128000,
    input: ["text", "image"],
    reasoning: true,
    tools: true,
    cost: {
      input: 4.00,
      output: 20.00,
      cacheRead: 0.20,
      cacheWrite: 5.00,
    },
    costRegional: {
      input: 4.40,
      output: 22.00,
      cacheRead: 0.22,
      cacheWrite: 5.50,
    },
    region: "global",
  },
  {
    id: "claude-sonnet-5-5",
    name: "Claude Sonnet 5.5",
    apiId: "claude-sonnet-5-5",
    publisher: "anthropic",
    endpointType: "maas",
    contextWindow: 1000000,
    maxTokens: 128000,
    input: ["text", "image"],
    reasoning: true,
    tools: true,
    cost: {
      input: 2.00,
      output: 10.00,
      cacheRead: 0.20,
      cacheWrite: 2.50,
    },
    costRegional: {
      input: 2.20,
      output: 11.00,
      cacheRead: 0.22,
      cacheWrite: 2.75,
    },
    region: "global",
  },
  // GA 2026-10-07. Prices are the <=100K-input tier: at >=100K input tokens
  // every token bills at 5x ($0.50/$2.50 global), which this table does not model.
  {
    id: "claude-haiku-5-5",
    name: "Claude Haiku 5.5",
    apiId: "claude-haiku-5-5",
    publisher: "anthropic",
    endpointType: "maas",
    contextWindow: 1000000,
    maxTokens: 128000,
    input: ["text", "image"],
    reasoning: true,
    tools: true,
    cost: {
      input: 0.10,
      output: 0.50,
      cacheRead: 0.01,
      cacheWrite: 0.125,
    },
    costRegional: {
      input: 0.11,
      output: 0.55,
      cacheRead: 0.011,
      cacheWrite: 0.1375,
    },
    region: "global",
  },

  // Claude 5 series
  {
    id: "claude-opus-5",
    name: "Claude Opus 5",
    apiId: "claude-opus-5",
    publisher: "anthropic",
    endpointType: "maas",
    contextWindow: 1000000,
    maxTokens: 128000,
    input: ["text", "image"],
    reasoning: true,
    tools: true,
    cost: {
      input: 5.00,
      output: 25.00,
      cacheRead: 0.50,
      cacheWrite: 6.25,
    },
    costRegional: {
      input: 5.50,
      output: 27.50,
      cacheRead: 0.55,
      cacheWrite: 6.875,
    },
    region: "global",
  },
  {
    id: "claude-sonnet-5",
    name: "Claude Sonnet 5",
    apiId: "claude-sonnet-5",
    publisher: "anthropic",
    endpointType: "maas",
    contextWindow: 1000000,
    maxTokens: 128000,
    input: ["text", "image"],
    reasoning: true,
    tools: true,
    cost: {
      input: 2.00,
      output: 10.00,
      cacheRead: 0.20,
      cacheWrite: 2.50,
    },
    costRegional: {
      input: 2.20,
      output: 11.00,
      cacheRead: 0.22,
      cacheWrite: 2.75,
    },
    region: "global",
  },

  // Claude Fable (Mythos-class)
  // Fable 5.2: GA 2026-11-09. Fast mode (`speed: "fast"`, 2x price) is not used here.
  {
    id: "claude-fable-5-2",
    name: "Claude Fable 5.2",
    apiId: "claude-fable-5-2",
    publisher: "anthropic",
    endpointType: "maas",
    contextWindow: 1000000,
    maxTokens: 128000,
    input: ["text", "image"],
    reasoning: true,
    tools: true,
    cost: {
      input: 8.00,
      output: 40.00,
      cacheRead: 0.20,
      cacheWrite: 10.00,
    },
    costRegional: {
      input: 8.80,
      output: 44.00,
      cacheRead: 0.22,
      cacheWrite: 11.00,
    },
    region: "global",
  },
  {
    id: "claude-fable-5-1",
    name: "Claude Fable 5.1",
    apiId: "claude-fable-5-1",
    publisher: "anthropic",
    endpointType: "maas",
    contextWindow: 1000000,
    maxTokens: 128000,
    input: ["text", "image"],
    reasoning: true,
    tools: true,
    cost: {
      input: 10.00,
      output: 50.00,
      cacheRead: 0.25,
      cacheWrite: 12.50,
    },
    costRegional: {
      input: 11.00,
      output: 55.00,
      cacheRead: 0.275,
      cacheWrite: 13.75,
    },
    region: "global",
  },
  {
    id: "claude-fable-5",
    name: "Claude Fable 5",
    apiId: "claude-fable-5",
    publisher: "anthropic",
    endpointType: "maas",
    contextWindow: 1000000,
    maxTokens: 128000,
    input: ["text", "image"],
    reasoning: true,
    tools: true,
    cost: {
      input: 10.00,
      output: 50.00,
      cacheRead: 1.00,
      cacheWrite: 12.50,
    },
    costRegional: {
      input: 11.00,
      output: 55.00,
      cacheRead: 1.10,
      cacheWrite: 13.75,
    },
    region: "global",
  },

  // Claude 4.8 series
  {
    id: "claude-opus-4-8",
    name: "Claude Opus 4.8",
    apiId: "claude-opus-4-8",
    publisher: "anthropic",
    endpointType: "maas",
    contextWindow: 1000000,
    maxTokens: 128000,
    input: ["text", "image"],
    reasoning: true,
    tools: true,
    cost: {
      input: 5.00,
      output: 25.00,
      cacheRead: 0.50,
      cacheWrite: 6.25,
    },
    costRegional: {
      input: 5.50,
      output: 27.50,
      cacheRead: 0.55,
      cacheWrite: 6.875,
    },
    region: "global",
  },

  // Claude 4.7 series
  {
    id: "claude-opus-4-7",
    name: "Claude Opus 4.7",
    apiId: "claude-opus-4-7",
    publisher: "anthropic",
    endpointType: "maas",
    contextWindow: 1000000,
    maxTokens: 128000,
    input: ["text", "image"],
    reasoning: true,
    tools: true,
    cost: {
      input: 5.00,
      output: 25.00,
      cacheRead: 0.50,
      cacheWrite: 6.25,
    },
    costRegional: {
      input: 5.50,
      output: 27.50,
      cacheRead: 0.55,
      cacheWrite: 6.875,
    },
    region: "global",
  },

  // Claude 4.6 series
  {
    id: "claude-opus-4-6",
    name: "Claude Opus 4.6",
    apiId: "claude-opus-4-6",
    publisher: "anthropic",
    endpointType: "maas",
    contextWindow: 1000000,
    maxTokens: 128000,
    input: ["text", "image"],
    reasoning: true,
    tools: true,
    cost: {
      input: 5.00,
      output: 25.00,
      cacheRead: 0.50,
      cacheWrite: 6.25,
    },
    costRegional: {
      input: 5.50,
      output: 27.50,
      cacheRead: 0.55,
      cacheWrite: 6.875,
    },
    region: "global",
  },
  {
    id: "claude-sonnet-4-6",
    name: "Claude Sonnet 4.6",
    apiId: "claude-sonnet-4-6",
    publisher: "anthropic",
    endpointType: "maas",
    contextWindow: 1000000,
    maxTokens: 128000,
    input: ["text", "image"],
    reasoning: true,
    tools: true,
    cost: {
      input: 3.00,
      output: 15.00,
      cacheRead: 0.30,
      cacheWrite: 3.75,
    },
    costRegional: {
      input: 3.30,
      output: 16.50,
      cacheRead: 0.33,
      cacheWrite: 4.125,
    },
    region: "global",
  },

  // Claude 4.5 series (Opus 4.5 is marked deprecated on Vertex as of 2026-12-18)
  {
    id: "claude-opus-4-5",
    name: "Claude Opus 4.5",
    apiId: "claude-opus-4-5@20251101",
    publisher: "anthropic",
    endpointType: "maas",
    contextWindow: 200000,
    maxTokens: 32000,
    input: ["text", "image"],
    reasoning: true,
    tools: true,
    cost: {
      input: 5.00,
      output: 25.00,
      cacheRead: 0.50,
      cacheWrite: 6.25,
    },
    costRegional: {
      input: 5.50,
      output: 27.50,
      cacheRead: 0.55,
      cacheWrite: 6.875,
    },
    region: "global",
  },
  {
    id: "claude-haiku-4-5",
    name: "Claude Haiku 4.5",
    apiId: "claude-haiku-4-5@20251001",
    publisher: "anthropic",
    endpointType: "maas",
    contextWindow: 200000,
    maxTokens: 64000,
    input: ["text", "image"],
    reasoning: true,
    tools: true,
    cost: {
      input: 1.00,
      output: 5.00,
      cacheRead: 0.10,
      cacheWrite: 1.25,
    },
    costRegional: {
      input: 1.10,
      output: 5.50,
      cacheRead: 0.11,
      cacheWrite: 1.375,
    },
    region: "global",
  },

  // Removed: Claude 3.5 Sonnet v2 (shut down on Vertex 2026-02-19), and Claude Sonnet 4.5,
  // Opus 4.1, Opus 4 and Sonnet 4 (HTTP 404 on global; gone from Google's partner
  // model list, Model Garden publisher list, and pricing page as of 2026-12-18).
];
