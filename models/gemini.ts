/**
 * Gemini model definitions for Vertex AI
 * Source: https://docs.cloud.google.com/gemini/platform/models/google-models
 * Lifecycle: https://docs.cloud.google.com/gemini/platform/models/model-versions
 * Pricing: https://cloud.google.com/model-garden/pricing
 * All prices per 1M tokens (standard tier, <= 200K input tokens).
 * `cost` = global endpoint; `costRegional` = non-global endpoints, 10% higher.
 * Re-verified against the catalog, lifecycle, and pricing pages on 2026-12-18.
 */

import type { ThinkingLevelMap } from "@earendil-works/pi-ai";
import type { VertexModelConfig } from "../types.js";

// Gemini 4 rejects MINIMAL (HTTP 400): hide it in Pi; streaming/gemini.ts also floors it to LOW.
const GEMINI_4_THINKING: ThinkingLevelMap = { minimal: null };

export const GEMINI_MODELS: VertexModelConfig[] = [
  // --- Gemini Helium and Gemini 4 ---
  // Unified 1M input+output limit. "Long decode" extends output to 1M tokens;
  // 65536 is the per-segment streaming limit, consistent with the rest of the catalog.
  // Implicit caching only; durable caching is on by default. Cache writes bill from
  // 2027-01-12; Gemini streams report no cache-write tokens, so cacheWrite stays 0.

  // GA 2026-12-18, Google Frontier Model, short-term release (succeeds Hydrogen).
  // Thinking levels MINIMAL/LOW/MEDIUM/HIGH (default)/XHIGH; thinking budgets return HTTP 400.
  // Endpoints: global and the `us` multi-region.
  {
    id: "gemini-helium",
    name: "Gemini Helium",
    apiId: "gemini-helium",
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
    costRegional: {
      input: 1.65,
      output: 8.25,
      cacheRead: 0.0825,
      cacheWrite: 0,
    },
    region: "global",
    thinkingLevelMap: { xhigh: "xhigh" },
  },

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
    costRegional: {
      input: 1.65,
      output: 8.25,
      cacheRead: 0.0825,
      cacheWrite: 0,
    },
    region: "global",
    thinkingLevelMap: { ...GEMINI_4_THINKING, xhigh: "xhigh" },
  },

  // GA 2026-11-10, Google Frontier Model (verified enterprise customers in select
  // regions). Thinking levels LOW/MEDIUM (default)/HIGH. Introductory pricing ended
  // 2026-11-30.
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
      input: 4.00,
      output: 20.00,
      cacheRead: 0.20,
      cacheWrite: 0,
    },
    costRegional: {
      input: 4.40,
      output: 22.00,
      cacheRead: 0.22,
      cacheWrite: 0,
    },
    region: "global",
    thinkingLevelMap: GEMINI_4_THINKING,
  },

  // GA 2026-10-13. Thinking levels LOW/MEDIUM (default)/HIGH. Introductory
  // pricing ended 2026-11-30.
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
      input: 4.00,
      output: 20.00,
      cacheRead: 0.20,
      cacheWrite: 0,
    },
    costRegional: {
      input: 4.40,
      output: 22.00,
      cacheRead: 0.22,
      cacheWrite: 0,
    },
    region: "global",
    thinkingLevelMap: GEMINI_4_THINKING,
  },

  // --- Gemini 3.6 / 3.7 / 3.8 Flash ---
  // Prices are the standard rates from 2027-01-01. Through 2026-12-31 a 50%
  // credit-back promotion brings them to $0.75/$3.75 ($0.075 cached).

  // GA 2026-09-02.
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
      input: 1.50,
      output: 7.50,
      cacheRead: 0.15,
      cacheWrite: 0,
    },
    costRegional: {
      input: 1.65,
      output: 8.25,
      cacheRead: 0.165,
      cacheWrite: 0,
    },
    region: "global",
  },

  // GA 2026-08-13. Retires 2027-01-28 (replacement: gemini-4-hydrogen).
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
      input: 1.50,
      output: 7.50,
      cacheRead: 0.15,
      cacheWrite: 0,
    },
    costRegional: {
      input: 1.65,
      output: 8.25,
      cacheRead: 0.165,
      cacheWrite: 0,
    },
    region: "global",
  },

  // GA 2026-07-21. Retires 2027-01-28 (replacement: gemini-4-hydrogen).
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
    costRegional: {
      input: 1.65,
      output: 8.25,
      cacheRead: 0.165,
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
    costRegional: {
      input: 1.65,
      output: 9.90,
      cacheRead: 0.165,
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
    costRegional: {
      input: 0.33,
      output: 2.75,
      cacheRead: 0.033,
      cacheWrite: 0,
    },
    region: "global",
  },

  // --- Gemini 3.1 (Pro still Preview; Flash Lite GA) ---
  // Preview models publish global prices only.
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
    costRegional: {
      input: 0.275,
      output: 1.65,
      cacheRead: 0.0275,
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

  // Retired and removed: gemini-2.5-pro, gemini-2.5-flash, gemini-2.5-flash-lite
  // (shut down 2026-10-20) and gemini-2.0-flash / gemini-2.0-flash-lite (2026-06-01).
  // Every remaining Gemini model uses thinking levels and thought signatures.
];
