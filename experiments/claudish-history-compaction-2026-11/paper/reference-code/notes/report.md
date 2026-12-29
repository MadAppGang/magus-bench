# Report: claudish context compaction (eval build)

Status: draft PR open. Live runs PASS: tool outputs on `04cbb471`, history on `a6952916`. At `a6952916`: test:safe 11,663 pass / 0 fail, CI 22/22 first run.

## Deliverable

| Item | Value |
|---|---|
| Branch | `worktree-mtl-346-compaction` |
| Head | `a6952916` |
| PR | https://github.com/MadAppGang/claudish/pull/428 (DRAFT, no merge, no tag, no release, no bump) |
| Built entry point | `packages/cli/dist/index.js`, run with `bun`, sha256 `4d3182fd4cabb0c2fcf96860b24e6236a294f9eec31f6899a6bfc388a3abe5f4` |
| Compiled binary (the bench runs this) | `packages/cli/claudish`, ad-hoc signed, from `7dd0e577`, sha256 `04cbb471e9578072c0b9c8d601b9af64bfd851587b939cf64035a5aefb88d170`, `claudish version 14.25.0`; untracked, not committed |
| Enable | `--compaction` / `CLAUDISH_COMPACTION=1` / config `compaction.enabled`; default off |

## What it does

- Tool outputs: a `tool_result` of at least 4,000 estimated tokens in the request's last message is
  compressed once by Haiku, signed with the Anthropic API key, before the request goes upstream
  (20 s cap). The stored form is replayed byte for byte on every later request, including after a
  restart. The original is kept in `~/.claudish/compaction/<session_id>/<key>.txt` (0600), and the
  footer names that path. The launcher adds only that folder with `--add-dir`.
- History: at 60% of the routed model's context limit, a background summary is computed; at 80%,
  at a human-turn boundary, it replaces the older turns, with thinking stripped from the kept
  turns, and the swap is replayed byte for byte.
- One request decorator covers native, monitor and foreign routes. `count_tokens` applies the
  stored forms (advisor results first).

## Checks

| Check | Result |
|---|---|
| Blind tests (gpt-6-astra, spec and contract only) | 131 pass, 0 fail; 5 mutations each caught |
| Compaction tests at head (blind wrappers + 13 fix files) | 38 pass, 0 fail, 167 expect() calls |
| `bun run typecheck` / `bun run lint` | clean / exit 0 |
| `bun run test:safe` (before the review fixes) | 11275 pass, 1 fail (pane-registry afterEach timeout, `ps could not run`; passes alone: 38/0) |
| CI on PR #428 at `7dd0e577` | 22 pass, 0 fail (one pane flake passed on a rerun of the failed job) |
| External review | gpt-6.1-sol FAIL (6 findings), gemini-4-carbon FAIL (8 findings) |
| Review fixes | 10 confirmed items, test-first, one commit each (`2d911f91`..`f05556fb`), plus `7dd0e577` (routing filter) |
| Fixes after the bench questions | `fe213784` recovery read never compressed (logs `recovery read <key>`), `9f4e3a43` `toolOutputs.skipTools` default `["Read"]`, `6f869a1d` history window read from Claude Code settings layers |
| At head `6f869a1d` | typecheck 0 errors, lint exit 0, compaction tests 60/0, `test:safe` 11,335 pass / 0 fail (+24 and +123 pass), CI 22/0 first run |
| Binary for later trials | `packages/cli/claudish-6f869a1d`, sha256 `65063e0bd1e1562045ed77d9dd217c25c5b9090f9a042b4839087365d170114a`, signed |
| Live run (tool outputs) | PASS on bench trial n1 (build `04cbb471`); see below |
| Live run (history), build `65063e0b` | FAIL on replay: precompute and both swaps PASS; 0 "replayed" lines, the request after each swap sent the full history |
| Replay fix `a6952916` | a swap matches on thread + prefix hash + `messages.length >= end`; a changed tail message logs `tail changed`. Binary `packages/cli/claudish-a6952916`, sha256 `37ee19cf445407b97658276f995bfcec289217a2841eca21dcc583be721c6447`, signed |
| At head `a6952916` | compaction tests 69/0, typecheck and lint clean, `test:safe` 11,663 pass / 0 fail across 18 batches (exit 0), CI 22/22 first run |
| Live run (history), build `37ee19cf` | PASS, 8 of 8 items plus T4 recall (bench RecalledFirstTurn check). Swaps at 9 and 13, every later request replayed; cache read = previous read + create (28,425 = 27,762 + 663; 28,594 = 27,762 + 832). 3 Haiku calls, x-api-key, HTTP 200, 9,392 in / 2,084 out. 0 failed, 0 4xx, 0 `sk-ant-` |

## Open items (not fixed in this build)

- FIXED in `a6952916`: a recorded history swap was never replayed, because the tail hash `[b,end)` (the turn's newest human message) changed on the next request. The live rerun shows the changed message is index 9 and index 13; inferred, not proven: Claude Code changes the reminder block on the newest user message.
- FIXED since the review (`fe213784`, `9f4e3a43`, `6f869a1d`): a recovery read was compressed again;
  a large Read before an Edit was compressed (now `skipTools: ["Read"]`); the history limit ignored
  `CLAUDE_CODE_AUTO_COMPACT_WINDOW` from Claude Code settings layers.
- Unverified, measured by the bench in case d: which window Claude Code uses for a bare
  `claude-sonnet-5-5` when nothing sets it, and whether Claude Code compacts before claudish's
  `applyAt` (chars/4 estimate vs real tokens).
- Unverified edge rules of the settings-window fix: two files in the deciding tier that disagree keep
  the shell value; the host marker was assumed (read from the binary) not to drop the variable.

- An `ANTHROPIC_API_KEY` exported in the user's own shell reaches the child on the
  classifier-passthrough launch branch. This is existing launch-auth behaviour; compaction
  writes the key nowhere.
- A `--stdin` prompt equal to a session flag (`-c`, `-r`) is read as that flag, so no `--add-dir`
  is added.
- `serve` does not run compaction (one warning; documented).
- A Claude tier alias such as `opus` as the request model finds no context window, so history
  compaction is off for that request.

## Live run evidence

Bench trial 1 (compiled binary `04cbb471…`, native claude-sonnet-5-5): 113 of 114 bench tests
pass; key isolation held (launcher key 0, child env key unset). The launch used `--debug`, which
is Claude Code's flag; claudish's debug log is `-d` / `--debug-claudish` (cli.ts:689), so no
compaction log lines exist for this trial.

- (c) PASS. Two stored results, `form: compressed`: 16,126 → 2,108 and 16,501 → 2,130 characters,
  each with the footer naming its recovery file. Folders 0700, files 0600. No `sk-ant-` string in
  any record, recovery file or the always-on log.
FINAL, bench trial n1 (build `04cbb471`, `--debug-claudish`, 114/114 bench tests): tool-output
live run PASS on (a), (b) and (c). 3 Haiku calls, all `auth: x-api-key`, all HTTP 200, 26,331 in /
3,924 out tokens; 3 Bash outputs compressed (17,405 → 2,526, 19,865 → 2,126, 23,505 → 3,216
chars), sent 7, 3 and 10 times, each with exactly one sha256 (`80b1bdd243c73864`,
`509ea05ad8e24018`, `f0739ef9da08bebe`). Store: folder 0700, 6 files 0600, records equal the log.
`sk-ant-`: 0 in the log and the store. History: not covered (separate 4-prompt check).

Interim notes, same trial (log `claudish-compaction-launch-20261116T004237-16682/debug/`, up to
13:43:18):

- (a) PASS. `[compaction] on: model claude-haiku-5-5 …, key from config`. Two calls to
  `https://api.anthropic.com/v1/messages`, both `auth: x-api-key`, both HTTP 200:
  17,405 → 2,526 chars (7,142 in / 1,218 out tokens, 6,094 ms) and 19,865 → 2,126 chars
  (8,650 in / 966 out, 4,353 ms). No `sk-ant-` string in the log.
- (b) PASS. `toolu_01FiFV2P…` sent 7 times, every time `sent=compressed sha256=80b1bdd243c73864
  chars=2854`; `toolu_019LqLm7…` sent 3 times, every time `sha256=509ea05ad8e24018 chars=2454`.
  The two outputs are in two conversation threads (`replaced=1` per request).
- Observed, not attributed: `cache_read_input_tokens` rises from 0 to 7,683–25,050 on later
  requests; the two threads interleave in one log.
- No history swap (the session stayed far below 60% of the window).

## Update 2026-11-16: file-print skip (4e4858c3) and main merge (a391b651)

- 4e4858c3: a Bash command that only prints files is never compressed (`compaction/file-print.ts`, `isFilePrintCommand`). 50 tests; the pass-through test fails on the previous `tool-outputs.ts` ("Expected: 0, Received: 1").
- Binary `packages/cli/claudish-4e4858c3`, sha256 `0dc6c3775ac4dd000779336e68684e8b124b9a0e617b63bf80aeee4264ee2c82`, signed, 14.25.0.
- test:safe on 4e4858c3: 11,545 pass / 22 fail, all pane/magmux timing tests under load average ~34; rerun of the 9 files: 246 pass / 4 fail (settle-hold timeouts). No compaction failure.
- a391b651 merges main (the PR conflicted, so no pull_request workflows ran). Compaction + proxy-server tests 141/0, typecheck 0, lint 0. CI 22/22 pass. PR #428 still draft.

## Update 2026-11-16: history compaction acts on real sessions (76f7ae0e, 0aed68ec)

- 76f7ae0e: thresholds use the upstream usage (`compaction/real-count.ts`, `tapUsage` in the decorator), not JSON length / 4.
- 0aed68ec: a swap may be sent after a complete tool round; mid-turn summaries keep the newest 2 rounds; default `applyAt` 0.75.
- Tests: history-real-count.test.ts (2), history-mid-turn.test.ts (2). With a391b651's history.ts and decorator.ts: 3 fail, 1 pass (the unanswered-tool_use guard). Restored: 4 pass. Compaction + proxy-server: 145/0. typecheck 0, lint 0.
- Binary `packages/cli/claudish-0aed68ec`, sha256 `dd5a05abc3734bbf8e287c08cce364f83d464b6d313c36051b4fad01b9676aee`, signed, 14.27.0 (main's version after the merge).
- Not measured live: a mid-turn swap on a real native session. The bench measures it.
