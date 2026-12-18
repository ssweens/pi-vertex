# Test Coverage

## Current Status
- Automated tests: `npm test` runs three files. `tests/auth-json-check.mjs` covers credentials from Pi's `auth.json`: the order in which the entry, the config file, the environment and the key's own project are used; the error messages; registration with an empty environment; that only the minted access token is sent on the wire; and that the Google SDK's credentials notice is dropped. `tests/first-byte-timeout-check.mjs` covers a dead stream, a slow-starting stream, and keepalive stripping on Chat Completions, plus dead streams on Meta and OpenAI publisher Responses URLs. `tests/model-catalog-check.mjs` checks the following:
  - Model metadata, current prices, unique IDs, the registry size, and that retired IDs no longer resolve.
  - Supported thinking levels.
  - GPT and Muse Responses routing, payload hooks, encrypted tool replay, and unchanged Muse requests.
  - The Gemini request body: Helium's thinking level at `minimal`, at `xhigh` and with no effort; that no model sends a thinking budget; the Gemini 4 floor and cap; and the signature escape hatch on tool calls replayed from another provider.

  Catalog and request tests use synthetic SSE and stubbed authentication. They make no network requests.
- Lint/type checks: `npm run check` remains a no-op. `bunx --package typescript@5.9.3 tsc --noEmit` passes for v1.6.0.

## Manual Verification

### v1.6.0 model refresh (2026-12-18)
All live checks ran against the test project on the global endpoint unless noted otherwise.
- **Sources.** Each change was checked against Google's pages and the Model Garden publisher list API (`v1beta1/publishers/{publisher}/models`):
  - Google model list, model lifecycle and release notes.
  - Open-model (MaaS) list and partner-model list.
  - Gemini and partner pricing pages.
- **Direct REST probes:**
  - `gemini-helium` answered with no thinking config, at `MINIMAL` and at `XHIGH`. With `thinkingBudget` it returned HTTP 400 "Thinking budget is not supported for this model".
  - `muse-ember-1.1` accepted `minimal`, `xhigh`, `max` and no effort, and rejected `none` with HTTP 400.
  - The three `gemini-2.5-*` IDs returned HTTP 404 on global, `us-central1` and `us`.
  - The four removed Claude IDs returned HTTP 404 on global with their exact dated API IDs. On `us-east5`, `claude-sonnet-4-5@20250929` returned 404 and `claude-sonnet-4@20250514` returned HTTP 500.
  - `claude-opus-4-5@20251101` still answers.
- **The new streaming code fails the old way.** The new Gemini assertions in `tests/model-catalog-check.mjs` were run against the v1.5.0 `streaming/gemini.ts` and `utils.ts`. They failed with "gemini-helium never sends a thinking budget".
- **Live two-turn tool round trips through `streamVertex`.** In each, the model called `lookup_probe`, received a marker, and replied with it. A fetch wrapper recorded the thinking settings each request sent; no request sent a thinking budget.
  - New models: `gemini-helium` at `minimal` (MINIMAL), at `xhigh` (XHIGH) and at off (no `thinkingConfig`); `muse-ember-1.1` at `max` and `minimal`.
  - Cross-provider: a `muse-ember-1.1` tool call continued on `gemini-helium`. The request carried `skip_thought_signature_validator`, and Helium answered with the tool result.
  - Gemini regression: `gemini-4-neon` `minimal` (sent LOW), `gemini-4-hydrogen` `xhigh`, `gemini-4-argon` `high`, `gemini-4-carbon` `medium`, `gemini-3.8-flash` `low`, `gemini-3.7-flash` off, `gemini-3.5-flash` `medium`, `gemini-3.5-flash-lite` `minimal`, `gemini-3.1-pro` `high`, `gemini-3.1-flash-lite` off, `gemini-3-flash` off.
  - MaaS regression: `muse-ember-1.0` `minimal`, `gpt-oss-120b`, `deepseek-v4.1-flash` `max`, `glm-5.2`.
- **Regional cost.** `gemini-helium` on the `us` endpoint answered. Its reported cost (44 input and 70 output tokens, $0.0006501) matched the $1.65/$8.25 regional rates exactly.
- **Pi 1.10.0** with `-ne -e ./index.ts`:
  - `--list-models` shows exactly the 54 catalog IDs under `vertex`.
  - `-p` answered on `vertex/gemini-helium:xhigh`, `vertex/gemini-helium:minimal` and `vertex/muse-ember-1.1:max`.

### v1.5.0 credentials from auth.json (2026-11-27)
All runs used Pi 1.6.1 with `-ne -e ./index.ts`, an empty environment (`env -i` with only `HOME`, `PATH`, `TERM`) and an empty agent folder.
- With no `auth.json`, `--list-models vertex` shows no Vertex models and prints nothing else.
- With one entry, `{"vertex": {"type": "api_key", "key": "!<command printing a service account key>", "env": {"GOOGLE_CLOUD_LOCATION": "global"}}}`, it shows all 58. The project came from the key.
- Live requests with that entry returned the marker on each client: `gemini-3.5-flash-lite` (Google SDK), `claude-haiku-5-5` (Anthropic Vertex SDK) and `deepseek-v4.1-flash` (OpenAI-compatible endpoint). The Gemini output held only the marker, without the SDK's credentials notice.
- Not caused by this release, and the same with v1.4.0 and environment variables: `gemini-2.5-flash-lite` returns HTTP 404 on the global endpoint for the test project, and `claude-haiku-4-5` returns HTTP 400 "adaptive thinking is not supported on this model".

### v1.4.0 additions (2026-11-20)
- The registry loads 58 models with unique IDs. Pi 0.99.1's `-ne -e ./index.ts --list-models` shows all nine added IDs.
- Live two-turn tool round trips through `streamVertex` passed on the global endpoint. Each model called `lookup_probe`, received its result, and returned the marker:
  - `gemini-4-neon`: `xhigh` and unsupported `minimal` (floored to LOW).
  - `deepseek-v4.1-flash-1017`: off and `max`.
  - `grok-4.20-non-reasoning`: off.
  - Regression: `muse-ember-1.0` at `minimal`.
- Neon on the `us` endpoint returned `NEON_US_OK`. Its reported usage cost matched the regional $3.30/$16.50 rates exactly.
- Pi end-to-end, with explicit `-e ./index.ts`, `--no-session`, and no tools: Neon at `xhigh` returned `NEON_PI_OK`; DeepSeek 1017 at `max` returned `DEEPSEEK_PI_OK`; Grok Non-Reasoning returned `GROK_PI_OK`.
- Direct API probes confirmed DeepSeek 1017 accepts `minimal` and `max`, and rejects `xhigh` and `none` with HTTP 400.

### Earlier releases
- Claude 4.6 streaming verified via Anthropic Vertex SDK.
- Mid-session model switching (tool call replay) verified interactively in pi.
- Registry sanity checks verified locally for `claude-opus-4-8` and `grok-4.3` after model additions.
- v1.2.2 catalog checks run against `models/index.ts`: 52 models load, no duplicate ids, the retired `gemini-2.0-*` ids no longer resolve, and `gemini-3.8-flash`, `glm-5.2`, and `grok-4.6` resolve with their expected API ids, context windows, output caps, and pricing.
- v1.2.5 catalog checks: 55 models load, no duplicate ids, and `claude-opus-5-5`, `claude-sonnet-5-5`, `claude-fable-5-1` resolve with Vertex API ids (no date suffix), 1M context, 128K max output, and published global/regional prices.
- v1.2.1 streaming source check confirms Gemini 3.8 uses the Gemini 3 `thinkingLevel` path and floors unsupported `minimal` effort to `low`.
- `bun build index.ts --outdir /tmp/pi-vertex-build-maas --target node` completes successfully.
- v1.3.0 catalog checks: 49 models load with no duplicate ids. The id diff against v1.2.7 is exactly 8 added and 16 removed. Of the surviving entries, only GLM 5.2's cacheRead changed. `getSupportedThinkingLevels` returns these sets:
  - Hydrogen: off/low/medium/high/xhigh
  - Carbon and Argon: off/low/medium/high
  - Muse Wonder and Spark: off/minimal..xhigh
  - Muse Ember: those levels plus max
  - DeepSeek V4.1 Flash: off/minimal..high/max
- v1.3.0 live checks, run 2026-11-15 on the global endpoint through `streamVertex`. Each was a two-turn tool round trip: the model calls `get_weather`, gets the tool result, and answers.
  - Passed: `gemini-4-hydrogen` (default, `minimal`→LOW, `xhigh`→XHIGH), `gemini-4-carbon` (`medium`, `minimal`→LOW), `gemini-4-argon` (`xhigh`→HIGH), `muse-wonder-1.0` (`xhigh`, `medium`), `muse-spark-1.3` (default), `muse-ember-1.0` (`max`, `minimal` with `sessionId`), `deepseek-v4.1-flash` (off, `high`, `max`), `glm-5.2`.
  - Regression checks also passed: `grok-4.6`, `grok-4.3`, `claude-sonnet-5-5`, `gpt-oss-120b`, `gemini-3.8-flash`.
  - The request bodies were captured with a fetch spy. They confirmed the thinking level or effort sent for each case, `store: false` and encrypted reasoning replay on Muse, and that `reasoning_effort` is omitted for DeepSeek at off.
- v1.3.0 Pi end-to-end: `pi -ne -e ./index.ts -p` answered on `vertex/muse-wonder-1.0:xhigh`, `muse-ember-1.0:max`, `gemini-4-hydrogen:xhigh`, `gemini-4-carbon:xhigh` (clamped to high), and `deepseek-v4.1-flash:high`. `--list-models` shows all 8 new ids.
- Direct API probes confirmed the reasoning effort values each model accepts. Muse Wonder and Spark accept minimal..xhigh, and Muse Ember adds max; all three reject `none`. DeepSeek V4.1 Flash accepts minimal/low/medium/high/max and rejects `xhigh` and `none`. All 16 removed ids return HTTP 404.

## Gaps / Next Steps
- **`gemini-3.6-flash` returns HTTP 404 for the test project** on the global, `us-central1` and `us` endpoints. Google still lists it as GA, with retirement on 2027-01-28, so it stays in the catalog. Inference: the project may have lost access after Hydrogen replaced it; this is not confirmed.
- **`gpt-6.3-astra` returns HTTP 404 for the test project**, as the other GPT-6 models do. Its limits come from Google's model page; its reasoning levels come from OpenAI's model page (low, medium, high, xhigh, max). Its price comes from Google's partner pricing page.
- `glm-5.3-flash` appears on the partner pricing page but in no model list or release note, and `zai-org/glm-5.3-flash-maas` returns HTTP 404. It was not added.
- `llama-4-maverick`, `mistral-medium-3`, `mistral-small-3.1` and `codestral-2` return HTTP 404 for the test project. Google still lists them, so this is most likely because they are not enabled in its Model Garden; they were kept.
- **No OpenAI GPT-6 live request succeeded.** Global publisher Responses probes returned HTTP 429 for `gpt-6.2-astra` and `gpt-6.2-sol`, and HTTP 404 (not found or no project access) for `gpt-6-astra`, `gpt-6.1-sol`, `gpt-6.1-terra`, and `gpt-6-luna`. On 2026-12-18, `gpt-6.3-astra`, `gpt-6.2-sol` and `gpt-6-luna` returned HTTP 404. Routing, payload compatibility, and encrypted replay are verified with synthetic responses, not live inference. Limits come from Google's model pages; displayed costs come from Google's partner pricing page.
- **No live request has succeeded against `claude-fable-5-2` or `claude-haiku-5-5`.** Both returned HTTP 404 ("not found or your project does not have access") because they are not enabled in the test project's Model Garden. Their API ids, limits, and prices come from the Google Cloud model pages and the pricing page. (`grok-4.7` answered a direct Chat Completions probe on 2026-12-18.)
- No live request has been made against `claude-opus-5-5`, `claude-fable-5-1`, `claude-opus-5`, or `claude-sonnet-5`.
- Add automated integration tests for Anthropic Vertex streaming and tool replay.
- Add unit tests for message normalization and replay sequencing.
