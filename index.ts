/**
 * pi-vertex - Google Vertex AI provider for Pi coding agent
 *
 * Supports:
 * - Gemini models (via @google/genai)
 * - Claude models (via OpenAI-compatible endpoint)
 * - All MaaS models (Llama, Mistral, DeepSeek, etc. via OpenAI-compatible endpoint)
 *
 * Configuration (resolution order: Pi auth.json entry → config file → env var):
 *
 *   Pi's auth.json (~/.pi/agent/auth.json), entry "vertex":
 *     {
 *       "type": "api_key",
 *       "key": "!cat /path/to/service-account.json",
 *       "env": { "GOOGLE_CLOUD_LOCATION": "global" }
 *     }
 *     `key` is a Google credentials file's contents; a leading `!` runs a command and uses its output.
 *
 *   Config file: ~/.pi/agent/settings/pi-vertex.json
 *     {
 *       "googleCloudProject": "my-gcp-project",
 *       "googleCloudLocation": "us-central1",
 *       "googleApplicationCredentials": "/path/to/service-account.json"
 *     }
 *
 *   Env vars (fallback):
 *     GOOGLE_CLOUD_PROJECT or GCLOUD_PROJECT  (required unless auth.json or the key names the project)
 *     GOOGLE_CLOUD_LOCATION                   (optional, default: model region or us-central1)
 *     GOOGLE_APPLICATION_CREDENTIALS          (optional, for service account auth)
 *
 * Usage:
 *   pi --provider vertex --model claude-opus-5-5
 *   pi --provider vertex --model claude-opus-4-8
 *   pi --provider vertex --model grok-4.6
 *   pi --provider vertex --model grok-4.3
 *   pi --provider vertex --model glm-5.2
 *   pi --provider vertex --model gemini-3.8-flash
 *   pi --provider vertex --model gemini-2.5-pro
 *   pi --provider vertex --model llama-4-maverick
 */

import type { ExtensionAPI, ProviderModelConfig } from "@earendil-works/pi-coding-agent";
import type { Model, Api } from "@earendil-works/pi-ai";
import { ALL_MODELS, getModelById } from "./models/index.js";
import { resolveProjectId } from "./auth.js";
import { loadConfig } from "./config.js";
import { streamVertex } from "./streaming/index.js";
import type { VertexModelConfig } from "./types.js";

/**
 * Convert Vertex model config to Pi's per-model provider config.
 * No `baseUrl`/`provider` here: those live on the provider config passed to
 * registerProvider, and per-model entries must omit baseUrl so pi-coding-agent's
 * `definition.baseUrl ?? providerConfig.baseUrl` fallback can apply (an explicit
 * "" defeats that nullish-coalescing fallback and fails provider registration).
 */
function toPiModel(config: VertexModelConfig): ProviderModelConfig {
  return {
    id: config.id,
    name: config.name,
    api: "vertex-unified",
    reasoning: config.reasoning,
    thinkingLevelMap: config.thinkingLevelMap,
    input: config.input,
    cost: config.cost,
    contextWindow: config.contextWindow,
    maxTokens: config.maxTokens,
    headers: {},
  };
}

/**
 * Extension entry point
 */
export default function (pi: ExtensionAPI) {
  const config = loadConfig();

  // Apply credentialsFile to environment so all Google SDKs pick it up.
  // Only set if not already overridden by env var.
  if (config.googleApplicationCredentials && !process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    process.env.GOOGLE_APPLICATION_CREDENTIALS = config.googleApplicationCredentials;
  }
  if (config.googleCloudProject && !process.env.GOOGLE_CLOUD_PROJECT) {
    process.env.GOOGLE_CLOUD_PROJECT = config.googleCloudProject;
  }
  if (config.googleCloudLocation && !process.env.GOOGLE_CLOUD_LOCATION) {
    process.env.GOOGLE_CLOUD_LOCATION = config.googleCloudLocation;
  }

  // Known now only from the config file or the environment. An auth.json entry is resolved by Pi per request.
  const projectId = resolveProjectId();

  // Always register. Pi decides whether the provider is usable: with a `vertex` entry in auth.json it is, and Pi
  // hands that entry's key and env to streamSimple; with no entry it is usable when GOOGLE_CLOUD_PROJECT is set.
  // A host with no shell environment (a background service) therefore works from auth.json alone.
  pi.registerProvider("vertex", {
    // Use a placeholder baseUrl (actual URLs built per-request based on model region)
    baseUrl: "https://aiplatform.googleapis.com",

    // Without an auth.json entry, this makes the provider available exactly when the project is set.
    apiKey: "$GOOGLE_CLOUD_PROJECT",

    // API type varies by model
    api: "vertex-unified",

    // Register all models
    models: ALL_MODELS.map(toPiModel),

    // Custom streaming implementation
    streamSimple: (model: Model<Api>, context: any, options?: any) => {
      const vertexModel = getModelById(model.id);
      if (!vertexModel) {
        throw new Error(`Unknown Vertex model: ${model.id}`);
      }

      return streamVertex(vertexModel, context, options);
    },
  });

  // Show startup info as a widget that clears on first user input
  const vertexStartupLines = [
    ...(projectId ? [`   [pi-vertex] Initializing with project: ${projectId}`] : []),
    `   [pi-vertex] Registered ${ALL_MODELS.length} models`,
  ];
  pi.on("session_start", async (_event, ctx) => {
    ctx.ui.setWidget("pi-vertex-startup", (_tui, theme) => ({
      // A line wider than the terminal is a fatal render error in Pi. These lines are ASCII
      // (GCP project ids are [a-z0-9-]), so length is their width.
      render: (width: number) => [...vertexStartupLines.map(l => theme.fg("muted", l.length > width ? `${l.slice(0, Math.max(0, width - 1))}…` : l)), ""],
      invalidate: () => {},
    }));
  });
  pi.on("input", async (_event, ctx) => {
    ctx.ui.setWidget("pi-vertex-startup", undefined);
  });
}

// Export types and utilities for advanced usage
export * from "./types.js";
export * from "./models/index.js";
export * from "./auth.js";
export * from "./config.js";
export * from "./streaming/index.js";
