/** Catalog additions and Vertex's GPT Responses request/replay contract. No network. */
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { registerHooks } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleAuth } from "google-auth-library";
import { getSupportedThinkingLevels } from "@earendil-works/pi-ai";

// Production uses Pi's TS loader. Resolve its .js source imports for Node's type stripper.
const root = new URL("../", import.meta.url).href;
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith(".") && specifier.endsWith(".js") &&
        context.parentURL?.startsWith(root) && !context.parentURL.includes("/node_modules/")) {
      const source = new URL(specifier.slice(0, -3) + ".ts", context.parentURL);
      if (existsSync(source)) return nextResolve(source.href, context);
    }
    return nextResolve(specifier, context);
  },
});
const { ALL_MODELS, getModelById } = await import("../models/index.ts");
const { streamVertex } = await import("../streaming/index.ts");
assert.equal(new Set(ALL_MODELS.map(m => m.id)).size, ALL_MODELS.length, "unique model IDs");

const neon = getModelById("gemini-4-neon");
assert.equal(neon.apiId, "gemini-4-neon");
assert.equal(neon.endpointType, "gemini");
assert.equal(neon.contextWindow, 1048576);
assert.equal(neon.maxTokens, 65536);
assert.deepEqual(neon.cost, { input: 3, output: 15, cacheRead: 0.15, cacheWrite: 0 });
assert.deepEqual(getSupportedThinkingLevels(neon), ["off", "low", "medium", "high", "xhigh"]);
const deepseek = getModelById("deepseek-v4.1-flash-1017");
assert.equal(deepseek.apiId, "deepseek-ai/deepseek-v4.1-flash-1017-maas");
assert.equal(deepseek.cost.cacheRead, 0.006);
assert.deepEqual(getSupportedThinkingLevels(deepseek), ["off", "minimal", "low", "medium", "high", "max"]);
const grok = getModelById("grok-4.20-non-reasoning");
assert.equal(grok.apiId, "grok-4.20-non-reasoning");
assert.equal(grok.tools, true);
assert.deepEqual(getSupportedThinkingLevels(grok), ["off"]);
const gptIds = ["gpt-6.2-astra", "gpt-6.2-sol", "gpt-6-astra", "gpt-6.1-sol", "gpt-6.1-terra", "gpt-6-luna"];
for (const id of gptIds) {
  const m = getModelById(id);
  assert.equal(m.apiId, id);
  assert.equal(m.publisher, "openai");
  assert.equal(m.maasApi, "responses");
  assert.equal(m.contextWindow, 1050000);
  assert.equal(m.maxTokens, 128000);
  assert.deepEqual(m.input, ["text", "image"]);
  assert.equal(m.tools, true);
  assert.deepEqual(getSupportedThinkingLevels(m), ["off", "low", "medium", "high", "xhigh", "max"]);
}
assert.equal(getModelById("gpt-oss-120b").maasApi, undefined, "GPT-OSS stays on Chat Completions");

const dir = mkdtempSync(join(tmpdir(), "pi-vertex-catalog-"));
const savedEnv = { ...process.env };
const getClient = GoogleAuth.prototype.getClient;
process.env.PI_CODING_AGENT_DIR = dir;
process.env.GOOGLE_CLOUD_PROJECT = "vertex-test-project";
process.env.GOOGLE_CLOUD_LOCATION = "global";
// Existence is checked by the extension; getClient is stubbed so no ADC file is parsed.
process.env.GOOGLE_APPLICATION_CREDENTIALS = fileURLToPath(import.meta.url);
GoogleAuth.prototype.getClient = async () => ({ getAccessToken: async () => ({ token: "test-token" }) });
const tool = { name: "probe", description: "Probe", parameters: { type: "object", properties: {} } };
const context = { messages: [
  { role: "system", content: "Use probe.", toolsAdded: [tool], timestamp: 0 },
  { role: "user", content: "Probe.", timestamp: 0 },
] };
const reasoningItem = { type: "reasoning", id: "rs_test", summary: [], encrypted_content: "test-ciphertext" };
const call = { type: "function_call", id: "fc_test", call_id: "call_test", name: "probe", arguments: "{}" };
let captured;
async function request(id, reasoning, ctx = context, onPayload) {
  captured = undefined;
  const result = await streamVertex(getModelById(id), ctx, {
    reasoning, maxTokens: 1024, maxRetries: 0, onPayload,
    fetch: async (url, init) => {
      captured = { url: String(url), body: JSON.parse(init.body) };
      const events = [reasoningItem, call].map((item, output_index) => ({ type: "response.output_item.done", output_index, item }));
      events.push({ type: "response.completed", response: { id: "resp_test", status: "completed", output: [reasoningItem, call], usage: { input_tokens: 10, output_tokens: 5 } } });
      return new Response(events.map(e => `data: ${JSON.stringify(e)}\n\n`).join(""), { headers: { "content-type": "text/event-stream" } });
    },
  }).result();
  assert.equal(result.stopReason, "toolUse", result.errorMessage);
  return result;
}
try {
  const first = await request("gpt-6.2-sol", "xhigh", context, payload => ({ ...payload, metadata: { hook: "preserved" } }));
  assert.equal(first.stopReason, "toolUse", first.errorMessage);
  assert.equal(captured.url, "https://aiplatform.googleapis.com/v1/projects/vertex-test-project/locations/global/publishers/openai/v1/responses");
  assert.equal(captured.body.model, "gpt-6.2-sol");
  assert.equal(captured.body.store, false);
  assert.equal(captured.body.max_output_tokens, 1024);
  assert.deepEqual(captured.body.reasoning, { effort: "xhigh" }, "no unsupported summary");
  assert.deepEqual(captured.body.metadata, { hook: "preserved" });
  assert(captured.body.include.includes("reasoning.encrypted_content"));
  assert.equal(captured.body.tools[0].name, "probe");
  assert.equal(captured.body.prompt_cache_retention, undefined);
  const toolCall = first.content.find(b => b.type === "toolCall");
  assert.equal(toolCall.name, "probe");
  const replay = await request("gpt-6.2-sol", undefined, { messages: [...context.messages, first,
    { role: "toolResult", toolCallId: toolCall.id, toolName: "probe", content: [{ type: "text", text: "ok" }], timestamp: 0 },
  ] });
  assert.equal(replay.stopReason, "toolUse", replay.errorMessage);
  assert.equal(captured.body.reasoning, undefined, "Astra/Sol off uses model default, not rejected none");
  assert(captured.body.include.includes("reasoning.encrypted_content"), "off still requests replay state");
  assert(captured.body.input.some(i => i.type === "reasoning" && i.encrypted_content === "test-ciphertext"));
  assert(captured.body.input.some(i => i.type === "function_call_output" && i.output === "ok"));
  await request("gpt-6-luna", undefined);
  assert.deepEqual(captured.body.reasoning, { effort: "none" }, "Luna off disables reasoning");
  await request("gpt-6.1-terra", "max");
  assert.deepEqual(captured.body.reasoning, { effort: "max" });
  await request("muse-ember-1.0", "minimal");
  assert(captured.url.endsWith("/publishers/meta/v1/responses"));
  assert.deepEqual(captured.body.reasoning, { effort: "minimal", summary: "auto" }, "Muse is unchanged");
} finally {
  GoogleAuth.prototype.getClient = getClient;
  for (const key of Object.keys(process.env)) if (!(key in savedEnv)) delete process.env[key];
  Object.assign(process.env, savedEnv);
  rmSync(dir, { recursive: true, force: true });
}
console.log("PASS new model catalog and GPT Responses routing, effort, payload hook, and encrypted tool replay");
