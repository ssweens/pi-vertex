/** Catalog additions and removals, Gemini thinking requests, and Vertex's GPT Responses request/replay contract. No network. */
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { createRequire, registerHooks } from "node:module";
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
const helium = getModelById("gemini-helium");
assert.equal(helium.apiId, "gemini-helium");
assert.equal(helium.endpointType, "gemini");
assert.equal(helium.contextWindow, 1048576);
assert.equal(helium.maxTokens, 65536);
assert.deepEqual(helium.cost, { input: 1.5, output: 7.5, cacheRead: 0.075, cacheWrite: 0 });
assert.deepEqual(helium.costRegional, { input: 1.65, output: 8.25, cacheRead: 0.0825, cacheWrite: 0 });
assert.deepEqual(getSupportedThinkingLevels(helium), ["off", "minimal", "low", "medium", "high", "xhigh"]);
for (const id of ["gemini-4-argon", "gemini-4-carbon"]) {
  assert.deepEqual(getModelById(id).cost, { input: 4, output: 20, cacheRead: 0.2, cacheWrite: 0 }, `${id} post-intro price`);
}
for (const id of ["gemini-3.6-flash", "gemini-3.7-flash", "gemini-3.8-flash"]) {
  assert.deepEqual(getModelById(id).cost, { input: 1.5, output: 7.5, cacheRead: 0.15, cacheWrite: 0 }, `${id} standard price`);
}
const ember = getModelById("muse-ember-1.1");
assert.equal(ember.apiId, "muse-ember-1.1");
assert.equal(ember.publisher, "meta");
assert.equal(ember.maasApi, "responses");
assert.deepEqual(ember.cost, { input: 0.07, output: 0.35, cacheRead: 0.002, cacheWrite: 0 });
assert.deepEqual(getSupportedThinkingLevels(ember), ["off", "minimal", "low", "medium", "high", "xhigh", "max"]);
for (const id of ["gemini-2.5-pro", "gemini-2.5-flash", "gemini-2.5-flash-lite",
                  "claude-sonnet-4-5", "claude-opus-4-1", "claude-opus-4", "claude-sonnet-4"]) {
  assert.equal(getModelById(id), undefined, `${id} is retired`);
}
assert.equal(ALL_MODELS.length, 54);
const grok = getModelById("grok-4.20-non-reasoning");
assert.equal(grok.apiId, "grok-4.20-non-reasoning");
assert.equal(grok.tools, true);
assert.deepEqual(getSupportedThinkingLevels(grok), ["off"]);
const gptIds = ["gpt-6.3-astra", "gpt-6.2-astra", "gpt-6.2-sol", "gpt-6-astra", "gpt-6.1-sol", "gpt-6.1-terra", "gpt-6-luna"];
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
const genaiAuth = createRequire(import.meta.resolve("@google/genai"))("google-auth-library").GoogleAuth.prototype;
const getRequestHeaders = genaiAuth.getRequestHeaders;
const realFetch = globalThis.fetch;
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
  await request("muse-ember-1.1", "max");
  assert(captured.url.endsWith("/publishers/meta/v1/responses"));
  assert.equal(captured.body.model, "muse-ember-1.1");
  assert.equal(captured.body.reasoning.effort, "max");

  // Gemini goes through @google/genai, which authenticates with its own google-auth-library and calls global fetch.
  genaiAuth.getRequestHeaders = async () => new Headers({ Authorization: "Bearer test-token" });
  globalThis.fetch = async (url, init) => {
    captured = { url: String(url), body: JSON.parse(init.body) };
    const chunk = { candidates: [{ content: { role: "model", parts: [{ text: "ok" }] }, finishReason: "STOP" }],
      usageMetadata: { promptTokenCount: 10, candidatesTokenCount: 1, totalTokenCount: 11 } };
    return new Response(`data: ${JSON.stringify(chunk)}\n\n`, { headers: { "content-type": "text/event-stream" } });
  };
  async function gemini(id, reasoning, ctx = context) {
    captured = undefined;
    const result = await streamVertex(getModelById(id), ctx, { reasoning, maxTokens: 1024 }).result();
    assert.equal(result.stopReason, "stop", result.errorMessage);
    assert(!JSON.stringify(captured.body).includes("thinkingBudget"), `${id} never sends a thinking budget`);
    return captured.body.generationConfig?.thinkingConfig;
  }
  assert.deepEqual(await gemini("gemini-helium", "minimal"), { includeThoughts: true, thinkingLevel: "MINIMAL" });
  assert(captured.url.includes("/locations/global/publishers/google/models/gemini-helium:streamGenerateContent"));
  assert.equal(captured.body.tools[0].functionDeclarations[0].name, "probe");
  assert.deepEqual(await gemini("gemini-helium", "xhigh"), { includeThoughts: true, thinkingLevel: "XHIGH" });
  assert.equal(await gemini("gemini-helium", undefined), undefined, "no effort uses the model default");
  assert.deepEqual(await gemini("gemini-4-neon", "minimal"), { includeThoughts: true, thinkingLevel: "LOW" });
  assert.deepEqual(await gemini("gemini-4-argon", "xhigh"), { includeThoughts: true, thinkingLevel: "HIGH" });
  // A tool call made by another provider replays with the signature escape hatch.
  const foreign = { role: "assistant", api: "openai-responses", provider: "openai", model: "other", stopReason: "toolUse", timestamp: 0,
    usage: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, totalTokens: 0, cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 } },
    content: [{ type: "toolCall", id: "call_x", name: "probe", arguments: {} }] };
  await gemini("gemini-helium", "low", { messages: [...context.messages, foreign,
    { role: "toolResult", toolCallId: "call_x", toolName: "probe", content: [{ type: "text", text: "ok" }], timestamp: 0 }] });
  const callPart = captured.body.contents.flatMap(c => c.parts).find(p => p.functionCall);
  assert.equal(callPart.thoughtSignature, "skip_thought_signature_validator");
} finally {
  globalThis.fetch = realFetch;
  genaiAuth.getRequestHeaders = getRequestHeaders;
  GoogleAuth.prototype.getClient = getClient;
  for (const key of Object.keys(process.env)) if (!(key in savedEnv)) delete process.env[key];
  Object.assign(process.env, savedEnv);
  rmSync(dir, { recursive: true, force: true });
}
console.log("PASS model catalog, Gemini thinking requests and replay signatures, and GPT/Muse Responses routing, effort, payload hook, and encrypted tool replay");
