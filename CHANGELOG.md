# Changelog

All notable changes to this project will be documented in this file.

## [1.6.0] - 2026-12-18

### Added
- Gemini Helium (`gemini-helium`): GA on 2026-12-18. It is a Google Frontier Model and a short-term release that succeeds Hydrogen. It has a 1M combined context and 65,536 output per segment. Thinking levels are `minimal` through `xhigh`; `high` is the default. The price is $1.50/$7.50 per 1M tokens, with $0.075 cached input. Non-global endpoints cost 10% more.
- Muse Ember 1.1 (`muse-ember-1.1`): Preview since 2026-12-08, on Meta's Responses API. It accepts text and images and supports tools. Reasoning effort is `minimal` through `max`; `max` is the default. The price is $0.07/$0.35 per 1M tokens, with $0.002 cached input, at any input length.
- GPT 6.3 Astra (`gpt-6.3-astra`): GA, on the OpenAI publisher Responses API. Limits, reasoning levels and price ($8/$40) are the same as GPT 6.2 Astra.
- Non-global prices for Gemini Hydrogen, Carbon, Argon, 3.8/3.7/3.6 Flash, 3.5 Flash, 3.5 Flash-Lite and 3.1 Flash-Lite. Cost tracking already used `costRegional` when it was set.
- Catalog test: new and removed IDs, and current prices. A request-shape test for Gemini checks Helium's thinking levels at `minimal`, at `xhigh` and with no effort, checks that no thinking budget is sent, and checks cross-provider tool-call replay to Helium.

### Changed
- Every Gemini model now uses thinking levels. Before, the thinking mode was chosen from the model ID: IDs starting with `gemini-3` or `gemini-4` got levels, and all others got thinking budgets. `gemini-helium` matches neither prefix, so it would have been sent a budget, which it rejects with HTTP 400. The budget path served only Gemini 2.5, which is removed.
- Every Gemini tool call without a signature is now sent with the `skip_thought_signature_validator` escape hatch. Images in tool results always go inside the function response. Both choices also used to depend on the model ID prefix.
- Gemini 4 Argon and Carbon cost $4.00/$20.00 per 1M tokens, with $0.20 cached input. Their introductory pricing ended on 2026-11-30.
- Gemini 3.8, 3.7 and 3.6 Flash show the standard rate that applies from 2027-01-01: $1.50/$7.50, with $0.15 cached input. Until 2026-12-31, a 50% credit-back promotion halves it.
- GPT-6 prices are now Google's published partner prices, not estimates. They were already the same numbers.
- The registry now contains 54 models.

### Removed
- `gemini-2.5-pro`, `gemini-2.5-flash` and `gemini-2.5-flash-lite`: shut down on 2026-10-20. Each returns HTTP 404 on the global, `us-central1` and `us` endpoints.
- `claude-sonnet-4-5`, `claude-opus-4-1`, `claude-opus-4` and `claude-sonnet-4`: each returns HTTP 404 on the global endpoint with its exact API ID. None of them appears any longer in Google's partner model list, Model Garden publisher list or partner pricing page.

## [1.5.0] - 2026-11-27

### Added
- Credentials from Pi's `auth.json`. The `key` of a `vertex` entry may hold a Google credentials file's contents, including through a `!command`, and its `env` may set `GOOGLE_CLOUD_PROJECT`, `GOOGLE_CLOUD_LOCATION` and `GOOGLE_APPLICATION_CREDENTIALS`. The entry takes priority over the config file and the environment. With a service account key and no project set anywhere, the key's `project_id` is used.
- `tests/auth-json-check.mjs`: resolution order, error messages, registration with an empty environment, that only the access token is sent, and that the Google SDK's credentials notice stays out of Pi's output.

### Changed
- The provider always registers. Before, it registered only when a project and a credentials file were found in the config file or the environment as Pi started, so a host with no shell environment never offered Vertex models. Pi now decides availability: a `vertex` entry in `auth.json`, or `GOOGLE_CLOUD_PROJECT`.
- `googleCloudProject` and `googleCloudLocation` in the config file make the provider available without the environment variables.
- The two "Skipping" messages at startup are gone. A request with no project or no credentials fails with the ways to fix it.
- Each request passes its credentials to the Gemini, Anthropic and OpenAI-compatible clients explicitly.
- Exports: `resolveVertexAuth`, `googleAuthFor` and `inlineCredentials` replace `getAuthConfig`, `resolveLocation` and `hasAdcCredentials`; `getAccessToken` takes the resolved auth.

## [1.4.0] - 2026-11-20

### Added
- Gemini 4 Neon (`gemini-4-neon`): 1M combined context, 65,536 foreground output cap, text/image input, tools, and LOW through XHIGH thinking. Global prices are $3/$15 per 1M input/output tokens, with $0.15 cached input. Non-global prices are 10% higher.
- DeepSeek V4.1 Flash 1017 (`deepseek-v4.1-flash-1017`): 1M context, text/image input, tools, and the original Flash's reasoning levels. $0.30/$1.20 per 1M input/output tokens; cached input is $0.006.
- Grok 4.20 Non-Reasoning (`grok-4.20-non-reasoning`): text/image input and tools without thinking, using the existing Grok Chat Completions route.
- Six OpenAI Private Preview models: `gpt-6.2-astra`, `gpt-6.2-sol`, `gpt-6-astra`, `gpt-6.1-sol`, `gpt-6.1-terra`, and `gpt-6-luna`. All use Vertex's OpenAI publisher Responses endpoint, with 1,050,000 combined context and 128,000 max output tokens. Costs are estimates from OpenAI's public Standard API rates; Vertex billing uses the customer's Marketplace private offer.
- Catalog and GPT Responses regression coverage for routing, reasoning effort, payload hooks, stateless encrypted tool replay, and Muse compatibility.

### Changed
- GPT Responses requests omit unsupported reasoning summaries and request encrypted reasoning at every thinking level. Terra and Luna can disable reasoning with `none`; Astra and Sol use the provider default at `off`.
- Gemini streaming honors `costRegional` when supplied, including Neon's non-global rates.
- The registry now contains 58 models.

## [1.3.0] - 2026-11-15

### Added
- **Gemini 4 Hydrogen** (`gemini-4-hydrogen`): GA on 2026-11-12. Google calls it a short-term release and retires it with 45 days' notice. It has a 1M token limit that covers input and output together, and 65,536 max output per response. Pricing is $1.50/$7.50 per 1M tokens, with $0.075 per 1M cached input tokens. Thinking levels are `low`, `medium`, `high` (the default), and `xhigh`. Hydrogen is the only Gemini model that accepts `xhigh`.
- **Gemini 4 Carbon** (`gemini-4-carbon`): GA on 2026-11-10. This Frontier Model is available only to verified enterprise customers. It has a 1M context and 65,536 max output. Thinking levels are `low`, `medium` (the default), and `high`. It shares Argon's introductory pricing: $2.00/$10.00, with $0.10 cached, through 2026-11-30, then $4.00/$20.00.
- **Claude Fable 5.2** (`claude-fable-5-2`): GA on 2026-11-09. 1M context, 128K max output. $8.00/$40.00 global; regional endpoints cost 10% more. It needs the Advanced AI Safety Addendum, like Fable 5.1. Fast mode (`speed: "fast"`, billed at 2x) is not used.
- **Claude Haiku 5.5** (`claude-haiku-5-5`): GA on 2026-10-07. 1M context, 128K max output. $0.10/$0.50 global below 100K input tokens. At 100K input tokens or more, every token in the request bills at 5x; cost tracking uses the lower tier.
- **Grok 4.7** (`grok-4.7`): GA on 2026-09-30. 524K context, global endpoint. $2.00/$6.00 per 1M tokens, $0.50 cached, the same as Grok 4.6.
- **DeepSeek V4.1 Flash** (`deepseek-v4.1-flash`): 1M context, text and image input, tools, global endpoint only. $0.30/$1.20 per 1M tokens, $0.03 cached. This is now the only DeepSeek model on Vertex.
- **Meta Muse** (`muse-wonder-1.0`, `muse-spark-1.3`, `muse-ember-1.0`): Preview, global endpoint only. 1,048,576-token context shared by input and output. Text and image input, tools, and reasoning. Wonder costs $4.00/$20.00, Spark $1.25/$4.25, and Ember $0.10/$0.50; Ember costs 3x above 200K input tokens.
- **A Responses API path for MaaS models.** Muse models run only on Meta's stateless OpenAI-compatible Responses API (`publishers/meta/v1/responses`), not on Chat Completions. Models marked `maasApi: "responses"` now stream through pi-ai's OpenAI Responses client with `store: false`. Reasoning is replayed as encrypted content, so multi-turn tool use keeps its reasoning state. The keepalive filter and first-byte timeout cover these URLs too.
- **Per-model thinking levels.** Model definitions can carry a `thinkingLevelMap`, which pi-vertex passes to Pi, so the thinking selector shows only the levels each API accepts:
  - Gemini 4 hides `minimal`, because the API answers it with HTTP 400.
  - Gemini 4 Hydrogen adds `xhigh`.
  - Muse offers `minimal` through `xhigh`, and Muse Ember also offers `max`.
  - DeepSeek V4.1 Flash offers `minimal` through `high`, plus `max`.

### Changed
- Gemini thinking: `xhigh` is sent as the `XHIGH` thinking level only to models that declare it (Hydrogen). Other Gemini models still cap `xhigh` and `max` at `HIGH`. Every Gemini 4 model now floors `minimal` to `low`; before, only Argon did.
- DeepSeek V4.1 Flash on Vertex thinks only when `reasoning_effort` is present, so pi-vertex now sends the selected effort. At thinking level `off` it sends nothing, and the model answers without thinking.
- GLM 5.2 cached input price corrected from $0.26 to $0.14 per 1M tokens, the current list price.

### Removed
- Open models that Google shut down on Vertex on 2026-10-21. Each returns HTTP 404 on the global endpoint:
  - DeepSeek: `deepseek-v3.2`, `deepseek-v3.1`, `deepseek-r1`, `deepseek-ocr`
  - Qwen: `qwen3-235b`, `qwen3-next-instruct`, `qwen3-next-thinking`, `qwen3-coder`
  - Zhipu: `glm-5`, `glm-4.7`
  - Others: `gpt-oss-20b`, `kimi-k2-thinking`, `minimax-m2`, `llama-3.3-70b`
- `grok-4.1-fast-reasoning`: shut down on 2026-08-20.
- `claude-3-5-sonnet-v2`: shut down on Vertex on 2026-02-19. It returns HTTP 404 on both global and us-east5.

## [1.2.7] - 2026-10-13

### Fixed
- **No model received tools or the system prompt under Pi 0.99.** The 0.99 agent loop stops passing `context.systemPrompt`/`context.tools` to `streamSimple` — both are folded into system messages in the transcript (`toolsAdded`/`toolsRemoved` deltas replayed in order). The streaming paths still read the legacy shorthand fields, which are always empty, so every Vertex model (Gemini, Claude, MaaS) ran as a bare text completion: no function declarations, no Pi system prompt. Visible with any agentic prompt; the model reports it has "zero tools attached". `streamVertex` now resolves the prompt and current tool set from the transcript (via pi-ai's `getCurrentSystemMessage`/`getCurrentTools`) before dispatching; explicitly passed fields still win.

## [1.2.6] - 2026-10-13

### Added
- **Gemini 4 Argon** (`gemini-4-argon`) — GA on 2026-10-13, Google's new flagship reasoning model. 1M context, 65,536 max output (1M with long decode; the default synchronous limit is used), reasoning via low/medium/high thinking levels, tools, global Vertex endpoint. Introductory pricing is $2.00/$10.00 per 1M input/output tokens with $0.10/1M cached input tokens through 2026-11-30, rising to $4.00/$20.00 after.

### Changed
- Thinking configuration now treats Gemini 4 like Gemini 3: thinking levels instead of Gemini 2.5 budgets, `thinkingConfig` omitted when no reasoning effort is given so Argon uses its native default, and `minimal` effort floors to `low` (Argon does not support MINIMAL).
- Cross-provider tool call replay to Gemini 4 models now uses the `skip_thought_signature_validator` escape hatch, matching Gemini 3's functionCall signature requirement.

## [1.2.5] - 2026-09-29

### Added
- **Claude Opus 5.5** (`claude-opus-5-5`) — GA on Vertex 2026-09-22. 1M context, 128K max output, thinking, tools. $4.00/$20.00 global, 10% regional premium. Cache reads $0.20/1M (60% below Opus 5).
- **Claude Sonnet 5.5** (`claude-sonnet-5-5`) — GA on Vertex 2026-09-28. 1M context, 128K max output, thinking, tools. Same token prices as Sonnet 5 ($2.00/$10.00 global).
- **Claude Fable 5.1** (`claude-fable-5-1`) — GA on Vertex 2026-09-01. 1M context, 128K max output, thinking, tools. Same input/output prices as Fable 5 ($10.00/$50.00 global); cache reads $0.25/1M (75% below Fable 5's $1.00). Vertex also requires the Advanced AI Safety Addendum.

API ids match Google Cloud Model Garden (`claude-opus-5-5`, `claude-sonnet-5-5`, `claude-fable-5-1`). No date suffix. Same MaaS streaming path as the rest of the Claude 5 series.

## [1.2.4] - 2026-09-23

### Fixed
- **The startup notice no longer crashes Pi on a narrow terminal.** The `[pi-vertex] Initializing with project: …` widget ignored the render width, and Pi exits on any line wider than the terminal. With a typical project id that line is about 68 columns, so resizing below that, or reloading in a narrow pane, killed the app (`Rendered line … exceeds terminal width (68 > 54)`). The widget now clips to the width it is given.

## [1.2.3] - 2026-09-22

### Fixed
- **Streams that are accepted and never start no longer cost five minutes each.** Some Vertex deployments answer a streaming request with `200 text/event-stream` and then send nothing at all. Measured on `zai-org/glm-5.2-maas` (global): 9 of 19 requests, with and without tools, while `zai-org/glm-4.7-maas` and `deepseek-ai/deepseek-v3.2-maas` on the same endpoint and credentials stalled 0 of 22. undici only abandons a silent body after its 300 s timeout, so each dead request burned five minutes before a retry could start — a one-line answer through a delegated agent took ten minutes and two `terminated` errors.

  The fetch wrapper that strips keepalive lines now also bounds the wait for the **first** byte, default 90 s, configurable with `PI_VERTEX_FIRST_BYTE_TIMEOUT_MS` (`0` disables). A stream that has begun is untouched: genuinely slow ones keep the socket alive with the keepalive lines this wrapper strips further down, and mid-stream gaps remain undici's business. The error names the endpoint and says retrying or another offering is the fix.

  This is a client-side bound on someone else's outage, not a repair of it. `glm-5.2` on the global MaaS endpoint is unreliable for interactive use; it has no regional endpoint (`us-central1` answers HTTP 400).

### Added
- `npm test` with a first-byte-timeout check covering a dead stream, a slow-starting stream, and keepalive stripping.

## [1.2.2] - 2026-09-03
### Added
- **GLM 5.2** (`glm-5.2`) — 1M context, 64,000 max output, thinking, tools, and global Vertex endpoint. Pricing is $1.40/$4.40 per 1M input/output tokens with $0.26/1M cached input tokens.
- **Grok 4.6** (`grok-4.6`) — Preview model with 524K context, image input, reasoning, tools, and global Vertex endpoint. Pricing is $2.00/$6.00 per 1M input/output tokens with $0.50/1M cached input tokens.

## [1.2.1] - 2026-09-03
### Added
- **Gemini 3.8 Flash** (`gemini-3.8-flash`) — GA on 2026-09-02. 1M context, 65,536 max output, reasoning via low/medium/high thinking levels, tools, and global Vertex endpoint. Introductory pricing is $0.75/$3.75 per 1M input/output tokens with $0.075/1M cached input tokens through 2026-12-31.

### Fixed
- Gemini 3.8 Flash `minimal` reasoning requests now floor to the supported `low` thinking level.

## [1.2.0] - 2026-08-14
### Added
- **Gemini 3.7 Flash** (`gemini-3.7-flash`) — GA on 2026-08-13. Google's current workhorse Flash model for coding and agents. 1M context, 65,536 max output, reasoning via thinking levels, tools. $0.75/$3.75 per 1M tokens, $0.075/1M cache read — cheaper *and* newer than 3.5/3.6 Flash.
- **Gemini 3.6 Flash** (`gemini-3.6-flash`) — GA on 2026-07-21. Improved token efficiency and agentic planning over 3.5 Flash at a lower output price. 1M context, 65,536 max output. $1.50/$7.50 per 1M tokens, $0.15/1M cache read.
- **Gemini 3.5 Flash Lite** (`gemini-3.5-flash-lite`) — GA on 2026-07-21. The current high-volume/low-cost route. 1M context, 65,536 max output. $0.30/$2.50 per 1M tokens, $0.03/1M cache read.
- **Claude Opus 5** (`claude-opus-5`) — Anthropic's Claude 5 flagship on Vertex Model Garden. 1M context, 128K max output. $5.00/$25.00 global, 10% regional premium.
- **Claude Sonnet 5** (`claude-sonnet-5`) — 1M context, 128K max output. $2.00/$10.00 global, 10% regional premium — a price cut versus Sonnet 4.6's $3.00/$15.00.

### Changed
- **Gemini 3.1 Flash Lite promoted to GA** — API id moved from `gemini-3.1-flash-lite-preview` to `gemini-3.1-flash-lite`. Its `maxTokens` also corrected from `65535` to `65536`.
- `ModelInputType` now documents that it intentionally mirrors pi-ai's `Model["input"]` (`("text" | "image")[]`) and must not be widened.

### Removed
- **Gemini 2.0 Flash / Flash Lite** (`gemini-2.0-flash`, `gemini-2.0-flash-lite`) — Google shut these endpoints down on Vertex on 2026-06-01. They were still being advertised in pi's model selector and would fail at request time. Migrate to `gemini-2.5-flash` / `gemini-2.5-flash-lite`, or better, a 3.x Flash model since the 2.5 line retires on 2026-10-16.

### Fixed
- **Package no longer type-checks clean → now it does.** Two pre-existing `tsc --noEmit` errors were blocking a clean build:
  - `models/claude.ts` declared `input: ["text", "image", "file"]` on `claude-fable-5`, but `"file"` is not a member of `ModelInputType` (nor of pi-ai's `Model["input"]`, which is the hard downstream constraint). The modality was never actually deliverable, so it has been dropped rather than the type widened.
  - `streaming/gemini.ts` pushed `output.stopReason` into a `done` event, whose `reason` only accepts `"stop" | "length" | "toolUse"`. Safety blocks and unmapped finish reasons now emit an `error` event instead, matching the catch block's behavior.

### Notes
- `gemini-3.1-pro` remains a Preview offering on Vertex; its API id stays `gemini-3.1-pro-preview`.
- Claude 5 models require provider data sharing enabled on the publisher model config or Vertex returns HTTP 403.

## [1.1.14] - 2026-07-17
### Fixed
- **Provider registration failing with `"baseUrl" is required when defining custom models"`** — `toPiModel()` set `baseUrl: ""` on every per-model entry passed to `registerProvider`. Since `??` only falls through on `null`/`undefined`, that empty string beat the provider-level `baseUrl` fallback in pi-coding-agent's resolution (`definition.baseUrl ?? providerConfig.baseUrl`), so every model resolved to an empty URL and the extension failed to load. Per-model entries now correctly omit `baseUrl` (and `provider`, which isn't part of the per-model shape either), letting them inherit the provider's `baseUrl`.

## [1.1.13] - 2026-06-09
### Added
- **Claude Fable 5** (`claude-fable-5`) — Anthropic's first public Mythos-class model, positioned above Opus 4.8. 1M context, 128K max output, text/image/file input, reasoning (adaptive thinking always on), tools. $10/$50 per 1M tokens (global), $1/1M cache read, 10% regional premium. Available on Vertex AI Model Garden.

## [1.1.12] - 2026-06-03
### Added
- **Claude Opus 4.8** (`claude-opus-4-8`) — added the new Vertex/Gemini Enterprise Agent Platform Anthropic partner model with 1M context, 128K max output tokens, and the same published global/regional pricing tier used by Opus 4.7.
- **Grok 4.3** (`grok-4.3`) — added the new Vertex/Gemini Enterprise Agent Platform xAI partner model with 200K context, 32,768 max output tokens (conservative default), and the published Google pricing tier for Grok 4.3.

## [1.1.10] - 2026-05-28
### Fixed
- Switched `registerProvider("vertex")` `apiKey` from legacy env-var shorthand (`"GOOGLE_CLOUD_PROJECT"`) to explicit env syntax (`"$GOOGLE_CLOUD_PROJECT"`). This removes deprecation warnings and future-proofs provider registration against upcoming removal of implicit env-var detection.

## [1.1.9] - 2026-05-19
### Fixed
- **Gemini 3/3.5 default thinking preserved** — previously, if no reasoning effort level was specified, we silently overrode Gemini 3/3.5 models to use their lowest thinking level (`MINIMAL`). This severely degraded the intelligence of Gemini 3.5 Flash (defaulting it to no real reasoning/thinking) and Gemini 3 Pro/Flash. We now completely omit `thinkingConfig` when `options.reasoning` is undefined, allowing Gemini 3/3.5 models to use their native GA defaults (`MEDIUM` for 3.5 Flash, `HIGH` for others).
- **Gemini 2.5 default thinking budget** — Gemini 2.5 has thinking disabled by default on Vertex, so we now apply a healthy thinking budget floor (`2048` tokens for Pro, `1024` for Flash) when `options.reasoning` is undefined.

## [1.1.8] - 2026-05-19
### Added
- **Gemini 3.5 Flash** (`gemini-3.5-flash`) — GA release from Google I/O 2026. Most intelligent Flash model; optimized for agentic execution, coding, and long-horizon tasks. 1M context, 65K max output, text/image/video/audio input, reasoning (thinking levels: minimal/low/medium/high), tools. $1.50/$9.00 per 1M tokens (global), $0.15/1M cache read.

## [1.1.7] - 2026-05-16
### Added
- **Regional pricing for Claude models** — non-global Vertex endpoints (us-east5, europe-west1, asia-southeast1, us/eu multi-region) carry a 10% price premium per GCP's published rates. The streaming layer now automatically selects the correct cost tier based on the resolved endpoint at call time. No config change required — if your `GOOGLE_CLOUD_LOCATION` or config resolves to any non-`global` location, cost tracking reflects the regional rate.
  - Claude Opus 4.7/4.6/4.5: global $5.00/$25.00 → regional $5.50/$27.50
  - Claude Sonnet 4.6/4.5: global $3.00/$15.00 → regional $3.30/$16.50
  - Claude Haiku 4.5: global $1.00/$5.00 → regional $1.10/$5.50
  - Claude Opus 4.1, Opus 4, Sonnet 4: uniform pricing (no regional variant on GCP)
- **`costRegional?: ModelCost` field on `VertexModelConfig`** — optional cost tier used when the resolved GCP location is non-global. Models without this field use `cost` for all regions.

### Fixed
- **Grok cache read pricing** — previously 0 for both xAI models; corrected to GCP official rates:
  - `grok-4.20-reasoning`: cacheRead $0.20/1M
  - `grok-4.1-fast-reasoning`: cacheRead $0.05/1M

## [1.1.6] - 2026-05-16
### Fixed
- **`maxTokens / 2` halving removed** — both the Anthropic and OpenAI-compat MaaS streaming paths were silently capping requests at half the model's stated `maxTokens`. Requests now use the full `maxTokens` value unless the caller explicitly overrides it.
- **Gemini cached token double-counting** — `promptTokenCount` includes cached tokens, so input cost was inflated. Input usage is now `promptTokenCount − cachedTokenCount`, matching the actual billable amount.
- **`sanitizeText` corrupted emoji** — the previous regex replaced all surrogate code units including valid pairs (emoji are encoded as two surrogates). Now only unpaired/lone surrogates are stripped.
- **Gemini Pro can't use `MINIMAL` thinking level** — `ThinkingLevel.MINIMAL` is only valid for Flash models. Pro requests with `minimal`/`low` effort now floor to `ThinkingLevel.LOW`.
- **Reasoning models always get a minimum thinking config** — previously thinking was only configured when an explicit `reasoning` effort was passed. For reasoning-capable Gemini models, a minimum config (lowest budget/level) is now always set, matching pi-mono behavior and preventing silent thought suppression.
- **`convertToGeminiMessages`: missing tool results injected** — if an assistant turn with tool calls has no matching `toolResult` message, a synthetic error result (`"No result provided"`) is flushed before the next turn. Prevents Gemini 400 errors from dangling tool calls.
- **`convertToGeminiMessages`: image tool results supported** — `toolResult` messages containing image content are now forwarded correctly. Gemini 3+ models receive them as `functionResponse.parts`; older models get a separate user image turn.
- **`convertToGeminiMessages`: tighter same-model guard** — thought signature replay now also requires `api === "google-generative-ai"` so signatures from non-Gemini providers (e.g. Claude) are never incorrectly forwarded.
- **`convertToGeminiMessages`: removed `id` from `functionCall` parts** — the `requiresToolCallId` heuristic was wrong; Gemini does not use tool call IDs in `functionCall` parts.

### Updated
- `claude-opus-4-6`: `maxTokens` corrected to `128000` (was `32000`)
- `claude-sonnet-4-6`: `maxTokens` corrected to `128000` (was `64000`)
- `convertToolsForGemini` / `convertTools`: signatures tightened from `any[]` to typed `Tool[]`

*Bug fixes co-discovered with [lhl/pi-vertex](https://github.com/lhl/pi-vertex), a respected community fork. Credit: @lhl.*

## [1.1.5] - 2026-05-16
### Added
- **xAI Grok models** (new publisher on Vertex MaaS OpenAI-compat endpoint):
  - `grok-4.20-reasoning` — flagship model, 200K context, text+image input, reasoning+tools, $1.25/$2.50 per 1M tokens
  - `grok-4.1-fast-reasoning` — cost-effective model, 128K context, text+image input, reasoning+tools, $0.20/$0.50 per 1M tokens
- **Claude Opus 4.7** (`claude-opus-4-7`) — 1M context, 128K max output tokens (up from 4.6's 32K), $5.00/$25.00 per 1M, same cache pricing as Opus 4.6
- **Gemma 4 26B A4B IT** (`gemma-4-26b-a4b-it`) — Google's MoE instruction-tuned model via MaaS, 262K context, 128K max output, text+image input, $0.15/$0.60 per 1M tokens

## [1.1.4] - 2026-03-30
### Fixed
- Removed error message override for `400 (no body)` responses from Vertex MaaS models. The original message now passes through to `isContextOverflow()` which already handles this pattern, enabling proper auto-compact instead of showing a raw error to the user.
- Use `zai` thinking format for `zai-org` publisher models (GLM-5). Previously using `openai` format which never sent `enable_thinking`, causing intermittent 400 errors from the ZAI API.

## [1.1.3] - 2026-03-26
### Fixed
- Hardened Claude-on-Vertex replay for mid-session model switching (tool ID normalization, tool result adjacency, thinking signature validation).
- Prevented Anthropic tool replay errors by inserting synthetic tool results when missing.

### Updated
- Claude 4.6 models use native Anthropic Vertex SDK streaming.
- Claude 4.6 context window updated to 1M.
- Model list order in the selector is now alphabetized by ID.

## [1.1.2] - 2026-03-24
### Changed
- Initial Claude 4.x support on Vertex.
