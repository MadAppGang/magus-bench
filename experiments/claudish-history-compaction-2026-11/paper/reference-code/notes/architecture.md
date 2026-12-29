# MTL-346 — claudish's own context compaction (claude-haiku-5-5)

## Context

MTL-346 benched three context tools. Context-Gateway's trimming ADDED 33% prompt tokens: the agent
asked again for content that was cut, and uncached input rose from 120 to 13,284, which points to
cache breaks. Jack (2026-11-15): "we need two implementations — our own and gateway", "use 5.5
haiku, not 4.5", scope "Both" (tool outputs and history). This builds ours. A child session
(mtl-346-bench) benches it against the gateway.

## Approval (context-compaction-e1, Jack's answers, 2026-11-15)

- This is an EVAL build. Do NOT merge to main. Push the branch, open a DRAFT PR, get CI green and
  the two external reviews, then stop. Report the branch, the head commit and the built binary's
  path.
- `enabled: false` stays the default; `--compaction` / `CLAUDISH_COMPACTION=1` turns it on.
- The 20 s inline cap is accepted.
- The live run uses a temporary `~/.claudish` config holding the key. Remove it afterwards and
  show the removal.
- "claudish owns compaction": Claude Code's auto-compact stays only as the safety net, for the
  case where no summary is ready. Any setting change needed for that is PROPOSED in the report,
  never made silently.
- `--add-dir` adds only the session's own folder. The retention rule is stated below.
- The Haiku prices and the "accounts created on or after 2026-08-31" 400 are labelled as claims
  in the docs (source: the bundled claude-api skill, cached 2026-11-03), not as measured facts.

Facts from exploration that shape the design:
- A request DECORATOR, not a hook action. Correction from review: only `claude@` and
  `anthropic@` specs launch in monitor mode (`launcher/claude-launch.ts:401`, `:415`). Monitor
  mode loads no hooks (`proxy-server.ts:374`, `:609`). A bare `claude-sonnet-5-5` is a normal
  session and does load hooks. The decorator is chosen because it covers every route, monitor
  launches included, and because no hook budget limits it. It sits beside the advisor's
  `AdvisorSwapHandler`, which already replaces `tool_result` blocks on every route
  (`advisor-decorator.ts:344-421`).
- The one point that sees the parsed Anthropic body on every route (native, monitor, foreign):
  `proxy-server.ts:1408`, `withAdvisor(withRequestHooks(resolvedHandler))`.
- Sonnet 5.5, Opus 5.5 and Haiku 5.5 bind each thinking block to the exact history before it.
  Accounts created on or after 2026-08-31 get a 400 when an earlier message changed. A cache break
  and a thinking break have one cause: an edit to history the model already saw. So a tool output
  may be compressed only BEFORE the model sees it the first time. Background compression with a
  later swap (the gateway's pattern) cannot be made cache-stable.
- The proxy runs in the launcher process (`index.ts:1452`). Claude Code is the only child. The key
  therefore stays in the proxy's memory and never needs an environment variable.
- `credentials.resolveForUse("anthropic")` (`auth/credentials/authority.ts:207`) reads env, config,
  Keychain, then 1Password, and never writes `process.env`. `resolveAdvisorCredential` DOES write
  `process.env` from 1Password, so it is not used.
- No shared internal-call helper exists. The API-key arm of `runClaudeAdvisorCall`
  (`native-handler-advisor.ts:2083-2113`, `:2166`) is the template: `x-api-key`, a plain `system`
  string with no identity block, its own lease, an `AbortController`, `redactExactValues`, and
  `isClaudeShapeRefusal`.
- Haiku 5.5 price: $0.10 input / $0.50 output per MTok up to 100K prompt tokens, $0.50 / $2.50 above.

## Public surface (for Jack's approval)

Global config key, a flag pair and an env var, with the `codeMode` precedence (flag, then env,
then file, then default):

```jsonc
// ~/.claudish/config.json
"compaction": {
  "enabled": false,              // opt-in: it costs money and sends tool output to Anthropic
  "model": "haiku",              // tier alias or an exact claude-* id (see default rule)
  "toolOutputs": {
    "enabled": true,
    "minTokens": 4000,           // estimated as chars / 4; smaller outputs are never touched
    "timeoutMs": 20000,          // total wait for one request's compressions
    "maxRatio": 0.6              // a result above 60% of the original is discarded
  },
  "history": {
    "enabled": true,
    "precomputeAt": 0.6,         // start the background summary at 60% of the effective limit
    "applyAt": 0.8               // swap it in at 80%, at the next human-turn boundary
  }
}
```

- Flags: `--compaction` / `--no-compaction`. Env: `CLAUDISH_COMPACTION=1|0`.
- Bench use: `create_session` with `claude_flags: "--compaction"`. claudish flags pass through.
- **Default model rule:** `model` defaults to the tier alias `haiku`. It resolves at startup like
  the advisor's defaulted collector (`advisor-claude-route.ts:11`, `:72`): the catalog alias table
  first, then the newest `claude-haiku-*` id. Today that is `claude-haiku-5-5`. No model id
  literal is in code. Startup logs the resolved id. A model that does not resolve turns
  compaction off with one warning.
- No new hook action. Option C (`replaceToolResult`) is out of scope (reason above).

## Where it runs

New `packages/cli/src/compaction/` module. `withCompaction(handler)` is placed at
`proxy-server.ts:1408` as `withAdvisor(withCompaction(withRequestHooks(h)))`:
- It runs on native, monitor and foreign routes. Hooks run after it and see the compacted body.
- It runs after the advisor's rewrite, and it skips the advisor's own tool_results.
- The classifier shortcut (`:1379`) is not touched.
- `/v1/messages/count_tokens` applies the STORED forms only (no new model call), so Claude Code's
  token gauge matches what is sent.
- The session key is `session_id` from `metadata.user_id` (`hooks/harness.ts:112`). `device_id` is
  never stored. A request with no session id is not compacted.

## Cache-stability rule (non-negotiable; each point has a test)

1. **Decide once.** A `tool_result`'s form is decided on its FIRST SIGHTING, which is when it is in
   the request's last message. The decision is keyed by
   `sha256(session_id, tool_use_id, original text)`.
2. **Never compress what the model saw.** A `tool_result` first seen anywhere else (compaction
   switched on mid-session, a store lost) is recorded as `original` and is never compressed.
3. **Replay, never regenerate.** Every later request sends the recorded form: the same compressed
   text or the original. The store is persisted (dir 0700, files 0600, atomic writes via
   `atomicWriteFileSync`) under `~/.claudish/compaction/<session_id>/`. A proxy restart or
   `claude --resume` therefore replays the same text.
4. **A failure is final.** On a timeout, a 429 refusal, any 4xx or 5xx, or a ratio above `maxRatio`,
   the form is `original`. It is never retried on a later turn, because a retry is a cache break.
5. **Content, not formatting.** The cache matches content after JSON parsing. A re-serialized body
   (`bodyToForward`, `anthropic-forward.ts:172`) is stable as long as the content is stable.
6. **History swaps** happen only when the last message starts a new human turn (user text, not a
   `tool_result`): never inside a tool round. A swap strips `thinking` and `redacted_thinking`
   blocks from the turns it keeps (the documented safe shape for keep-tail compaction). Until the
   next swap, every later request sends the same summary bytes and the same stripped turns. Each
   swap costs exactly one cache write.

## Tool outputs

- **Candidates:** `tool_result` blocks in the last user message that meet four conditions:
  - the content is a string or text blocks only;
  - `is_error` is not set;
  - the estimate is at least `minTokens`;
  - the block is not the advisor's.
- **Inline compression with a deadline.** All candidates of one request are compressed in
  parallel, up to `timeoutMs` in total, before the request goes upstream. This is not a hook, so the
  5 s hook budget does not apply. The cost is a wait of a few seconds on the turn that produced a
  large output. A background swap later would cost a cache break and invalid thinking blocks.
- **Haiku request** (claudish's own text, no Claude Code identity):
  - the system prompt keeps every error line, file path, line number, identifier, command and
    number verbatim, and drops repeats, boilerplate and passing lines;
  - the input is the tool name, its input (truncated to 2,000 chars) and the output;
  - `max_tokens` 4096 and `output_config.effort: "low"`, with no thinking parameter.
- **Recovery:** the original is written to `~/.claudish/compaction/<session_id>/<key>.txt`. The
  replacement ends with one fixed line:
  `[claudish compressed this output from N to M characters. Full output: <path>. Read it if you need anything that is not here.]`
  When compaction is on, the launcher adds ONLY the session's own folder,
  `--add-dir ~/.claudish/compaction/<session_id>/`, so Read needs no permission prompt and no
  session can read another's outputs. To know the id before Claude Code starts, the launcher uses
  an id it already passes. Otherwise it generates a UUID and passes `--session-id <uuid>` itself.
  If the user passed `--session-id` or `--resume <id>`, that id is used. With `--continue`, or
  `--resume` with no id, the id is unknown: no `--add-dir` is added, and Read asks for permission.
  The same applies to a `serve` session. Both cases are documented.
- **Retention:** a session folder is deleted 7 days after its last write (newest file mtime),
  checked at proxy startup. An open session keeps writing, so it is never deleted while in use.
  The documented manual purge is `rm -rf ~/.claudish/compaction`.
- **Who owns compaction:** with a summary applied, Claude Code's view of the input (from response
  `usage`) drops below its auto-compact threshold, so it does not compact. Its auto-compact stays
  on as the safety net, for the case where no summary is ready and the context grows. No Claude
  Code setting changes. If the live run shows Claude Code compacting first, the report proposes
  a launch-scoped `CLAUDE_CODE_AUTO_COMPACT_WINDOW` change with its evidence.

## History

- **Effective limit:** the lower of the request model's catalog context window and the
  `CLAUDE_CODE_AUTO_COMPACT_WINDOW` this launch gave Claude Code. If the limit is unknown, history
  compaction is off for that request.
- **Token estimate:** the existing local count (`proxy-server.ts:1305`).
- **Precompute (background, never awaited):** when a request reaches `precomputeAt` and no summary
  is in flight, claudish picks a boundary `b`, the start of the last human turn. It renders
  messages `[0, b)` as plain text (tool_results in their stored form, truncated; no thinking) and
  asks Haiku for a summary (`max_tokens` 8192). It stores the summary with
  `sha256(rendered messages [0,b))`. Later summaries roll forward: the input is the previous summary
  plus the turns after it.
- **Apply:** at `applyAt`, with a summary ready, and with the last message starting a human turn,
  claudish sends one user message `[claudish: summary of the earlier conversation]\n<summary>`
  followed by messages `[b..]` with thinking stripped. The swap is recorded with
  `(prefix hash, b, swap end)`. A later request whose first `b` messages hash the same gets the same
  bytes. A different prefix (`/compact`, a subagent transcript) does not match and is left
  untouched.
- **If no summary is ready, nothing is blocked.** Claude Code's own compaction stays as the
  fallback.

## The key (never Claude Code's, never the login)

- It is resolved once at startup with `credentials.resolveForUse("anthropic")` and held only in the
  proxy's memory. If it is absent, compaction is off with one stderr warning, and the launch goes
  ahead.
- It is registered on a launch-wide signing lease (`acquireSigningLease`, precedent
  `claude-launch.ts:645`), so `log`, `logStderr`, `redactSecrets`, telemetry and `redactForClient`
  redact it by value.
- Requests go to the fixed `ANTHROPIC_MESSAGES_URL` with `x-api-key` only. The inbound
  `Authorization` header, the inbound `x-api-key` and the Claude login are never read.
- It is never put into Claude Code's environment: nothing new is written to `env`. Tests assert
  that the child's env has no `ANTHROPIC_API_KEY` when the key came from config or Keychain, and
  that the monitor branch still deletes an inherited one (`claude-runner.ts:2647`).
- A 429 "Error" shape (`isClaudeShapeRefusal`) or a 401 makes the form final as `original`. Three
  401s in one launch turn compaction off, with one warning.
- Every call records a `StatsEvent` with the new `request_role: "compaction"` (pushed in
  `eventToLogRecord` and in the `stats-otlp.test.ts` table). It is priced with
  `calculateCost("anthropic", model, …)`, with no hardcoded price.

## Cost per session (estimate, Haiku 5.5 list prices)

- **Tool outputs:** a long session with 30 large outputs of about 15K tokens:
  - input 30 × 15.5K = 465K tokens × $0.10/M = $0.047;
  - output 30 × 1.5K = 45K tokens × $0.50/M = $0.023;
  - total about **$0.07**.
- **History**, on a 200K effective limit: one summary of about 120K input tokens costs about $0.06,
  plus 8K output at $2.50/M ($0.02). That is about **$0.08 per swap**, and one or two swaps in a long
  session. On a 1M limit, one swap is about $0.30.
- **Total:** about **$0.10–0.25** for a long session, and $0 for a session with no large output
  under 60% of the limit.
- **Savings side:** 405K tokens kept out of context, re-read on each later request (cache reads at
  $0.10/M on the Sonnet 5.5 API, or quota on the subscription). The bench measures this; the design
  does not claim it.

## Out of scope

- Option C / the `replaceToolResult` hook action.
- Images, `is_error` results, the advisor's results.
- Server-side compaction (`compact-2026-09-04`): it is native-only and Claude Code owns that
  request shape.
- An injected "expand" tool: Read on a file works on every route without the proxy answering
  tool calls.
- `--add-dir` for `serve`.
- Per-project config: global only, plus the flag and env var.
- Context-Gateway and the bench (mtl-346-bench).
- Any release, tag or version bump.

## Files

- New `packages/cli/src/compaction/`:
  - `config.ts`: resolve the config and model;
  - `store.ts`: the store and recovery files;
  - `haiku-client.ts`: the key-signed call;
  - `tool-outputs.ts`, `history.ts`: the two capabilities;
  - `decorator.ts`: `withCompaction`;
  - `*.test.ts`.
- `proxy-server.ts`: the decorator and the count_tokens apply.
- `index.ts` / `cli.ts`: the option, flag pair, env and help line.
- `profile-config.ts`: the `loadConfig` allowlist. `config-schema.ts`: the Zod schema.
- `claude-runner.ts`: `--add-dir` when on.
- `stats-otlp.ts` / `stats.ts`: `request_role`.
- Docs: `docs/advanced/compaction.md` (new user page; linked from `docs/advanced/hooks.md`
  "Context tools"), `ai-docs/architecture/compaction.md` and its README index line, and the
  CLAUDE.md "Where the rationale lives" line.

## Verification

- **Unit tests** (each fails without the change):
  - first-sighting compression;
  - byte-identical replay across 3 requests and across a store reload, with Haiku called once;
  - a block not first seen in the last message stays original;
  - a failure is final, with no retry;
  - the recovery file is 0600 and holds the original;
  - the key: `x-api-key` only, no inbound auth reused, no identity text, the value redacted in
    logs, absent from the child env;
  - history precompute does not block the request;
  - the swap happens only at a human-turn boundary and strips thinking;
  - the swap is replayed byte-identically;
  - native and foreign routes both pass through the decorator;
  - the config allowlist and the stats field.
- **Checks:** `bun run typecheck`, `bun run lint`, `bun run test:safe`.
- **Live run** with the BUILT binary: `create_session` on native `claude-sonnet-5-5` with
  `--compaction`, using a temporary test config that holds the key and is removed afterwards. Turn 1
  runs a command with a large output. Turns 2 and 3 are follow-ups. The evidence:
  - the debug log shows one Haiku call with the api-key arm;
  - the sha256 of the forwarded `tool_result` is equal on turns 1–3;
  - the Haiku stats event shows provider `anthropic` with a cost;
  - `cache_read_input_tokens` rises across turns.
- **External review** by two claudish sessions on two non-Claude model families. Then a DRAFT
  PR and green CI. NO merge. Report to context-compaction-e1: the branch, the head commit, the
  built binary path, the exact `create_session` call, and what is left.

<dev-flow>
This plan is Phase 3 of a /dev:dev run. Do not implement it directly — resume the
pipeline first: Skill(skill: "dev:dev", args: "--resume dev-feature-claudish-compaction-20261115-003705-1067dfd0")
session:      dev-feature-claudish-compaction-20261115-003705-1067dfd0
session_path: ai-docs/sessions/dev-feature-claudish-compaction-20261115-003705-1067dfd0
feature:      claudish context compaction (MTL-346)
depth:        standard
automation:   autonomous
plan_file:    <home>/.claude/plans/jolly-strolling-pudding.md
next:         Phase 3 Step 3.9 — write this plan to architecture.md, then continue
</dev-flow>
