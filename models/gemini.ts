/**
 * Gemini model definitions for Vertex AI
 * Source: https://docs.cloud.google.com/vertex-ai/generative-ai/docs/models
 * Pricing: https://cloud.google.com/vertex-ai/generative-ai/pricing
 * All prices per 1M tokens (standard tier, <= 200K input tokens)
 * Verified against the Vertex AI model catalog on 2026-10-13; Gemini 4 entries
 * re-verified against the Gemini Enterprise Agent Platform catalog on 2026-11-20.
 */

import type { ThinkingLevelMap } from "@earendil-works/pi-ai";
import type { VertexModelConfig } from "../types.js";

// Gemini 4 rejects MINIMAL (HTTP 400): hide it in Pi; streaming/gemini.ts also floors it to LOW.
const GEMINI_4_THINKING: ThinkingLevelMap = { minimal: null };

export const GEMINI_MODELS: VertexModelConfig[] = [
  // --- Gemini 4 ---
  // Unified 1M input+output limit. "Long decode" extends output to 1M tokens;
  // 65536 is the per-segment streaming limit, consistent with the rest of the catalog.
  // Implicit caching only; durable caching is on by default.

  // GA 2026-11-18, Google Frontier Model. LOW/MEDIUM/HIGH (default)/XHIGH.
  // Single-segment output cap on GenerateContent v1; input and output share 1M.
  {
    id: "gemini-4-neon",
    name: "Gemini 4 Neon",
    apiId: "gemini-4-neon",
    publisher: "google",
    endpointType: "gemini",
    contextWindow: 1048576,
    maxTokens: 65536,
    input: ["text", "image"],
    reasoning: true,
    tools: true,
    cost: {
      input: 3.00,
      output: 15.00,
      cacheRead: 0.15,
      cacheWrite: 0,
    },
    costRegional: {
      input: 3.30,
      output: 16.50,
      cacheRead: 0.165,
      cacheWrite: 0,
    },
    region: "global",
    thinkingLevelMap: { ...GEMINI_4_THINKING, xhigh: "xhigh" },
  },

  // GA 2026-11-12, short-term release (45-day retirement notice). Thinking levels
  // LOW/MEDIUM/HIGH (default)/XHIGH.
  // Cache writes ($1.875/1M) bill from 2027-01-12; Gemini streams report no
  // cache-write tokens, so cacheWrite stays 0.
  {
    id: "gemini-4-hydrogen",
    name: "Gemini 4 Hydrogen",
    apiId: "gemini-4-hydrogen",
    publisher: "google",
    endpointType: "gemini",
    contextWindow: 1048576,
    maxTokens: 65536,
    input: ["text", "image"],
    reasoning: true,
    tools: true,
    cost: {
      input: 1.50,
      output: 7.50,
      cacheRead: 0.075,
      cacheWrite: 0,
    },
    region: "global",
    thinkingLevelMap: { ...GEMINI_4_THINKING, xhigh: "xhigh" },
  },

  // GA 2026-11-10, Google Frontier Model (verified enterprise customers in select
  // regions). Thinking levels LOW/MEDIUM (default)/HIGH. Introductory pricing
  // through 2026-11-30; rises to $4.00/$20.00 ($0.20 cached) after.
  {
    id: "gemini-4-carbon",
    name: "Gemini 4 Carbon",
    apiId: "gemini-4-carbon",
    publisher: "google",
    endpointType: "gemini",
    contextWindow: 1048576,
    maxTokens: 65536,
    input: ["text", "image"],
    reasoning: true,
    tools: true,
    cost: {
      input: 2.00,
      output: 10.00,
      cacheRead: 0.10,
      cacheWrite: 0,
    },
    region: "global",
    thinkingLevelMap: GEMINI_4_THINKING,
  },

  // GA 2026-10-13. Thinking levels LOW/MEDIUM (default)/HIGH. Introductory
  // pricing through 2026-11-30; rises to $4.00/$20.00 ($0.20 cached) after.
  {
    id: "gemini-4-argon",
    name: "Gemini 4 Argon",
    apiId: "gemini-4-argon",
    publisher: "google",
    endpointType: "gemini",
    contextWindow: 1048576,
    maxTokens: 65536,
    input: ["text", "image"],
    reasoning: true,
    tools: true,
    cost: {
      input: 2.00,
      output: 10.00,
      cacheRead: 0.10,
      cacheWrite: 0,
    },
    region: "global",
    thinkingLevelMap: GEMINI_4_THINKING,
  },

  // --- Gemini 3.8 (GA, 2026-09-02) ---
  {
    id: "gemini-3.8-flash",
    name: "Gemini 3.8 Flash",
    apiId: "gemini-3.8-flash",
    publisher: "google",
    endpointType: "gemini",
    contextWindow: 1048576,
    maxTokens: 65536,
    input: ["text", "image"],
    reasoning: true,
    tools: true,
    cost: {
      input: 0.75,
      output: 3.75,
      cacheRead: 0.075,
      cacheWrite: 0,
    },
    region: "global",
  },

  // --- Gemini 3.7 (GA, 2026-08-13) ---
  {
    id: "gemini-3.7-flash",
    name: "Gemini 3.7 Flash",
    apiId: "gemini-3.7-flash",
    publisher: "google",
    endpointType: "gemini",
    contextWindow: 1048576,
    maxTokens: 65536,
    input: ["text", "image"],
    reasoning: true,
    tools: true,
    cost: {
      input: 0.75,
      output: 3.75,
      cacheRead: 0.075,
      cacheWrite: 0,
    },
    region: "global",
  },

  // --- Gemini 3.6 (GA, 2026-07-21) ---
  {
    id: "gemini-3.6-flash",
    name: "Gemini 3.6 Flash",
    apiId: "gemini-3.6-flash",
    publisher: "google",
    endpointType: "gemini",
    contextWindow: 1048576,
    maxTokens: 65536,
    input: ["text", "image"],
    reasoning: true,
    tools: true,
    cost: {
      input: 1.50,
      output: 7.50,
      cacheRead: 0.15,
      cacheWrite: 0,
    },
    region: "global",
  },

  // --- Gemini 3.5 (GA) ---
  {
    id: "gemini-3.5-flash",
    name: "Gemini 3.5 Flash",
    apiId: "gemini-3.5-flash",
    publisher: "google",
    endpointType: "gemini",
    contextWindow: 1048576,
    maxTokens: 65536,
    input: ["text", "image"],
    reasoning: true,
    tools: true,
    cost: {
      input: 1.50,
      output: 9.00,
      cacheRead: 0.15,
      cacheWrite: 0,
    },
    region: "global",
  },
  {
    id: "gemini-3.5-flash-lite",
    name: "Gemini 3.5 Flash Lite",
    apiId: "gemini-3.5-flash-lite",
    publisher: "google",
    endpointType: "gemini",
    contextWindow: 1048576,
    maxTokens: 65536,
    input: ["text", "image"],
    reasoning: true,
    tools: true,
    cost: {
      input: 0.30,
      output: 2.50,
      cacheRead: 0.03,
      cacheWrite: 0,
    },
    region: "global",
  },

  // --- Gemini 3.1 (Pro still Preview; Flash Lite now GA) ---
  {
    id: "gemini-3.1-pro",
    name: "Gemini 3.1 Pro",
    apiId: "gemini-3.1-pro-preview",
    publisher: "google",
    endpointType: "gemini",
    contextWindow: 1048576,
    maxTokens: 65536,
    input: ["text", "image"],
    reasoning: true,
    tools: true,
    cost: {
      input: 2.00,
      output: 12.00,
      cacheRead: 0.20,
      cacheWrite: 0,
    },
    region: "global",
  },
  {
    id: "gemini-3.1-flash-lite",
    name: "Gemini 3.1 Flash Lite",
    apiId: "gemini-3.1-flash-lite",
    publisher: "google",
    endpointType: "gemini",
    contextWindow: 1048576,
    maxTokens: 65536,
    input: ["text", "image"],
    reasoning: true,
    tools: true,
    cost: {
      input: 0.25,
      output: 1.50,
      cacheRead: 0.025,
      cacheWrite: 0,
    },
    region: "global",
  },

  // --- Gemini 3 (Preview) ---
  {
    id: "gemini-3-flash",
    name: "Gemini 3 Flash",
    apiId: "gemini-3-flash-preview",
    publisher: "google",
    endpointType: "gemini",
    contextWindow: 1048576,
    maxTokens: 65536,
    input: ["text", "image"],
    reasoning: true,
    tools: true,
    cost: {
      input: 0.50,
      output: 3.00,
      cacheRead: 0.05,
      cacheWrite: 0,
    },
    region: "global",
  },

  // --- Gemini 2.5 (GA) ---
  {
    id: "gemini-2.5-pro",
    name: "Gemini 2.5 Pro",
    apiId: "gemini-2.5-pro",
    publisher: "google",
    endpointType: "gemini",
    contextWindow: 1048576,
    maxTokens: 65536,
    input: ["text", "image"],
    reasoning: true,
    tools: true,
    cost: {
      input: 1.25,
      output: 10.00,
      cacheRead: 0.125,
      cacheWrite: 0,
    },
    region: "global",
  },
  {
    id: "gemini-2.5-flash",
    name: "Gemini 2.5 Flash",
    apiId: "gemini-2.5-flash",
    publisher: "google",
    endpointType: "gemini",
    contextWindow: 1048576,
    maxTokens: 65536,
    input: ["text", "image"],
    reasoning: true,
    tools: true,
    cost: {
      input: 0.30,
      output: 2.50,
      cacheRead: 0.03,
      cacheWrite: 0,
    },
    region: "global",
  },
  {
    id: "gemini-2.5-flash-lite",
    name: "Gemini 2.5 Flash Lite",
    apiId: "gemini-2.5-flash-lite",
    publisher: "google",
    endpointType: "gemini",
    contextWindow: 1048576,
    maxTokens: 65536,
    input: ["text", "image"],
    reasoning: true,
    tools: true,
    cost: {
      input: 0.10,
      output: 0.40,
      cacheRead: 0.01,
      cacheWrite: 0,
    },
    region: "global",
  },

  // Gemini 2.0 Flash / Flash Lite were shut down on Vertex AI on 2026-06-01.
  // Migration path is gemini-2.5-flash / gemini-2.5-flash-lite, which are
  // themselves retired on 2026-10-16.
];
