# Test Coverage

## Current Status
- Automated tests: `npm test` runs `tests/first-byte-timeout-check.mjs`. It covers a dead stream, a slow-starting stream, and keepalive stripping on the Chat Completions URL. Since v1.3.0 it also covers a dead stream on the publisher Responses API URL (Muse). Against the v1.2.7 filter, that new case hangs instead of failing fast.
- Lint/type checks: `npm run check` is still a no-op placeholder. `tsc --noEmit` (TypeScript 5) passes clean as of v1.3.0.

## Manual Verification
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
- **No live request has succeeded against `claude-fable-5-2`, `claude-haiku-5-5`, or `grok-4.7`.** All three return HTTP 404 ("not found or your project does not have access") because they are not enabled in the test project's Model Garden. Their API ids, limits, and prices come from the Google Cloud model pages and the pricing page.
- No live request has been made against `gemini-3.7-flash`, `gemini-3.6-flash`, `gemini-3.5-flash-lite`, `claude-opus-5-5`, `claude-fable-5-1`, `claude-opus-5`, or `claude-sonnet-5`.
- Promotion of `gemini-3.1-flash-lite` off its `-preview` API id is likewise unverified against a live endpoint.
- Add automated integration tests for Anthropic Vertex streaming and tool replay.
- Add unit tests for message normalization and replay sequencing.
- Add a catalog regression test so retired model ids cannot silently linger in the registry again.
