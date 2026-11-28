/** A `vertex` entry in Pi's auth.json supplies credentials, project and location; the provider registers without a shell environment. No network. */
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { registerHooks } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleAuth } from "google-auth-library";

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

const dir = mkdtempSync(join(tmpdir(), "pi-vertex-auth-"));
const savedEnv = { ...process.env };
const getClient = GoogleAuth.prototype.getClient;
// An empty agent folder (no pi-vertex.json) and a shell with nothing Google in it: what a background service has.
process.env.PI_CODING_AGENT_DIR = dir;
const GOOGLE = ["GOOGLE_CLOUD_PROJECT", "GCLOUD_PROJECT", "GOOGLE_CLOUD_LOCATION", "CLOUD_ML_REGION", "GOOGLE_APPLICATION_CREDENTIALS"];
const clearShell = () => { for (const name of GOOGLE) delete process.env[name]; };
clearShell();

const { resolveVertexAuth, inlineCredentials } = await import("../auth.ts");
const { ALL_MODELS, getModelById } = await import("../models/index.ts");
const { streamVertex } = await import("../streaming/index.ts");
const register = (await import("../index.ts")).default;

const key = { type: "service_account", project_id: "key-project", client_email: "robot@key-project.iam.gserviceaccount.com", private_key: "not-a-real-key" };
const keyText = JSON.stringify(key, null, 2);
const aFile = fileURLToPath(import.meta.url); // any file that exists
const anotherFile = fileURLToPath(new URL("../package.json", import.meta.url));

try {
  // The auth.json key carries the credentials; the key names the project when nothing else does.
  let auth = resolveVertexAuth({ apiKey: keyText }, "us-east5");
  assert.equal(auth.projectId, "key-project");
  assert.equal(auth.location, "us-east5", "the model's region when no location is set");
  assert.deepEqual(auth.googleAuthOptions.credentials, key);
  assert.equal(auth.googleAuthOptions.keyFilename, undefined);
  assert.deepEqual(auth.googleAuthOptions.scopes, ["https://www.googleapis.com/auth/cloud-platform"]);
  assert.deepEqual(inlineCredentials(`\n${keyText}\n`), key, "surrounding whitespace from a command's output is fine");

  // The entry's env sets project and location, over the key's own project.
  auth = resolveVertexAuth({ apiKey: keyText, env: { GOOGLE_CLOUD_PROJECT: "entry-project", GOOGLE_CLOUD_LOCATION: "global" } }, "us-east5");
  assert.equal(auth.projectId, "entry-project");
  assert.equal(auth.location, "global");

  // An explicit shell setting beats the key's project; the entry's env beats the shell.
  process.env.GOOGLE_CLOUD_PROJECT = "shell-project";
  process.env.GOOGLE_CLOUD_LOCATION = "europe-west1";
  assert.equal(resolveVertexAuth({ apiKey: keyText }).projectId, "shell-project");
  assert.equal(resolveVertexAuth({ apiKey: keyText }).location, "europe-west1");
  auth = resolveVertexAuth({ apiKey: keyText, env: { GOOGLE_CLOUD_PROJECT: "entry-project", GOOGLE_CLOUD_LOCATION: "global" } });
  assert.equal(auth.projectId, "entry-project");
  assert.equal(auth.location, "global");

  // No auth.json entry: Pi passes the project id as the key (the registered placeholder). Files work as before.
  process.env.GOOGLE_APPLICATION_CREDENTIALS = aFile;
  auth = resolveVertexAuth({ apiKey: "shell-project" });
  assert.equal(auth.projectId, "shell-project");
  assert.equal(auth.googleAuthOptions.credentials, undefined);
  assert.equal(auth.googleAuthOptions.keyFilename, aFile);
  assert.equal(inlineCredentials("shell-project"), undefined);
  assert.equal(inlineCredentials(undefined), undefined);
  // The entry's env may name the credentials file instead of the key holding its contents.
  auth = resolveVertexAuth({ apiKey: "anything", env: { GOOGLE_APPLICATION_CREDENTIALS: anotherFile } });
  assert.equal(auth.googleAuthOptions.keyFilename, anotherFile);
  // Credentials in the key win over any file.
  assert.equal(resolveVertexAuth({ apiKey: keyText, env: { GOOGLE_APPLICATION_CREDENTIALS: anotherFile } }).googleAuthOptions.keyFilename, undefined);

  // Failures say what is missing.
  assert.throws(() => resolveVertexAuth({ apiKey: "x", env: { GOOGLE_APPLICATION_CREDENTIALS: join(dir, "missing.json") } }), /requires Google credentials \(no file at .*missing\.json\)/);
  clearShell();
  assert.throws(() => resolveVertexAuth({ apiKey: "not-json" }), /requires a project ID/);
  assert.throws(() => resolveVertexAuth(undefined), /requires a project ID/);
  assert.throws(() => resolveVertexAuth({ apiKey: '{"type": "service_account",' }), /starts like JSON but does not parse/);
  assert.throws(() => resolveVertexAuth({ apiKey: '{"project_id": "p"}' }), /has no "type" field/);
  assert.throws(() => resolveVertexAuth({ apiKey: "[1]" }), /requires a project ID/, "only an object is treated as credentials");

  // The extension registers with nothing in the shell, so Pi can make it usable from auth.json alone.
  const registered = [];
  register({ registerProvider: (name, config) => registered.push({ name, config }), on: () => {} });
  assert.equal(registered.length, 1, "registers without a project in the environment");
  assert.equal(registered[0].name, "vertex");
  assert.equal(registered[0].config.models.length, ALL_MODELS.length);
  assert.equal(registered[0].config.apiKey, "$GOOGLE_CLOUD_PROJECT", "without an auth.json entry, availability still follows the environment");

  // A request made the way Pi makes it with an auth.json entry: the key's credentials sign in, and only the
  // resulting access token goes on the wire.
  let signedInWith;
  GoogleAuth.prototype.getClient = async function () {
    signedInWith = this.jsonContent;
    return { getAccessToken: async () => ({ token: "minted-token" }) };
  };
  let captured;
  const tool = { name: "probe", description: "Probe", parameters: { type: "object", properties: {} } };
  const context = { messages: [
    { role: "system", content: "Use probe.", toolsAdded: [tool], timestamp: 0 },
    { role: "user", content: "Probe.", timestamp: 0 },
  ] };
  const fetch = async (url, init) => {
    captured = { url: String(url), headers: Object.fromEntries(new Headers(init.headers)), body: String(init.body) };
    const done = { type: "response.completed", response: { id: "r", status: "completed", output: [], usage: { input_tokens: 1, output_tokens: 1 } } };
    return new Response(`data: ${JSON.stringify(done)}\n\n`, { headers: { "content-type": "text/event-stream" } });
  };
  const result = await streamVertex(getModelById("gpt-6.2-sol"), context, {
    apiKey: keyText, env: { GOOGLE_CLOUD_LOCATION: "global" }, maxTokens: 64, maxRetries: 0, fetch,
  }).result();
  assert.notEqual(result.stopReason, "error", result.errorMessage);
  assert.equal(captured.url, "https://aiplatform.googleapis.com/v1/projects/key-project/locations/global/publishers/openai/v1/responses");
  assert.equal(signedInWith?.client_email, key.client_email, "google-auth-library received the key's credentials");
  assert.equal(captured.headers.authorization, "Bearer minted-token");
  const sent = JSON.stringify(captured.headers) + captured.body;
  assert(!sent.includes("not-a-real-key") && !sent.includes(key.client_email), "the credentials themselves never leave the machine");

  // Gemini models: the Google SDK prints a console.debug notice whenever it is handed explicit credentials.
  // It must not reach Pi's output, and console.debug must be left as it was. (The fake key cannot sign in,
  // so the request itself ends in an error before any network use.)
  const debugLines = [];
  const realDebug = console.debug, realFetch = globalThis.fetch;
  const capture = (...args) => debugLines.push(String(args[0]));
  console.debug = capture;
  globalThis.fetch = async () => { throw new Error("network is off in this test"); };
  try {
    const gemini = await streamVertex(getModelById("gemini-3.8-flash"), context, { apiKey: keyText, env: { GOOGLE_CLOUD_LOCATION: "global" }, maxTokens: 16 }).result();
    assert.equal(gemini.stopReason, "error");
    assert.equal(console.debug, capture, "console.debug is restored after the SDK client is made");
  } finally {
    console.debug = realDebug;
    globalThis.fetch = realFetch;
  }
  assert.deepEqual(debugLines.filter(line => line.includes("Google Cloud credentials")), [], "the SDK's credentials notice is dropped");

  // With no entry and nothing in the shell, the request fails with the ways to fix it instead of a Google error.
  const failed = await streamVertex(getModelById("gpt-6.2-sol"), context, { maxTokens: 64, maxRetries: 0, fetch }).result();
  assert.equal(failed.stopReason, "error");
  assert.match(failed.errorMessage, /requires a project ID/);
  assert.match(failed.errorMessage, /auth\.json/);
} finally {
  GoogleAuth.prototype.getClient = getClient;
  for (const name of Object.keys(process.env)) if (!(name in savedEnv)) delete process.env[name];
  Object.assign(process.env, savedEnv);
  rmSync(dir, { recursive: true, force: true });
}
console.log("PASS auth.json entry supplies credentials, project and location; registration needs no shell environment");
