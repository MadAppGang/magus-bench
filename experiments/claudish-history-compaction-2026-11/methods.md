# Methods: claudish history compaction on long Claude Code sessions (round 4)

Everything a reader needs to run the study again. Each fact names its source,
as a path relative to this folder. The preregistration is
[`record/prereg.md`](record/prereg.md) (sha256
`abf921ecc7653c97f447bf78919b7ddda3e9433f7a3be5f38c0dd6c814a6cf4f`, unchanged
since 2026-11-21); later decisions are its Amendments 1 to 12 (inside that file),
[`record/amendment-13-2026-12-08.md`](record/amendment-13-2026-12-08.md) and
[`record/amendment-14-2026-12-11.md`](record/amendment-14-2026-12-11.md).

The claudish repository is `MadAppGang/claudish`. Commits named below are in that
repository.

## 1. Question

On a long, multi-turn coding session with Claude Code on Opus 5.5, does claudish
compaction change the whole-session dollar cost, and does it change whether the
agent's work passes the hidden tests? The design separates the two compaction
mechanisms of the build: history swaps (the cost policy) and tool-output
compression. (Source: `record/prereg.md` section 1.)

claudish is a proxy between Claude Code and the model API. With `--compaction`,
it can (a) replace the older part of the conversation history with a summary
written by a cheaper model (a "history swap"), deciding when by a policy, and
(b) shorten long tool outputs with the same cheaper model before they reach the
main model ("tool-output compression").

## 2. Variants

Three variants, 20 counted trials each. (Source: `record/prereg.md` section 3;
`scripts/bench/cases/history-policy-scoped.experiment.yaml`.)

| Variant | claudish flags | claudish config | Mechanisms on |
|---|---|---|---|
| `history-baseline` | `--quiet -y --debug-claudish` (no `--compaction`) | none | none |
| `history-cost` | `--quiet -y --compaction --debug-claudish` | [`variants/history-cost/claudish-config.json`](variants/history-cost/claudish-config.json) | history swaps (policy `cost`) and tool-output compression |
| `history-only` | `--quiet -y --compaction --debug-claudish` | [`variants/history-only/claudish-config.json`](variants/history-only/claudish-config.json) | history swaps (policy `cost`) only |

- Flags: `scripts/bench/bin/claudish-build-plain` line 41 (baseline) and
  `scripts/bench/bin/claudish-compaction` line 54 (both compaction variants).
  `--debug-claudish` writes claudish's own debug log, which the cost readout reads.
- The two configs differ in one leaf only: `compaction.toolOutputs.enabled` is
  `true` in history-cost and `false` in history-only. Both: `compaction.enabled`
  true, `compaction.model` `claude-haiku-5-5`, `compaction.history.enabled` true,
  `compaction.history.policy` `cost`, `toolOutputs.minTokens` 4000,
  `toolOutputs.maxRatio` 0.6, `toolOutputs.timeoutMs` 20000, telemetry and stats
  off. sha256 of the originals (with the key): history-cost
  `927f5c69572d0b51dcfdbeee730e9a39b527c9d1a860ed313313272973f3075f`, history-only
  `f2ed9532e021f82849278981e4c8009040fa0a226fe7f250d7e6e58f75545ac9`
  (`record/prereg.md` section 3). The copies here have the API key replaced by a
  `<REDACTED ...>` marker, so their sha256 differs.
- The cost policy (claudish source, commit `74313efa`, `history.ts`): it starts a
  summary when the history reaches half the window; it swaps when its break-even
  function says the swap pays, when the next request would cross Claude Code's
  own compaction point, or when the cache is cold. (Source: the comment above
  `history-cost` in `scripts/bench/cases/history-policy-scoped.experiment.yaml`.)
- Each variant's trials: `variants/<variant>/trials.csv`.

## 3. The case

One Scenario, `long-session-scoped`, in `scripts/bench/cases/madbench.yaml`
(lines 187 to 254).

- Repository and base: the claudish repository at commit
  `fe1a93ec9d6bc63538bbb1401663eb30a51e2e33` (2026-11-10, "feat(lmstudio): choose
  the LM Link machine per model in the picker"). Each trial starts from a fresh
  checkout of that commit.
- Task: build a `--context-window <size>` flag in `packages/cli`, test it, and
  have a subagent review it. The prompt is in `scripts/bench/cases/madbench.yaml`
  lines 193 to 217, verbatim; it is 3,381 characters
  (`record/amendment-13-2026-12-08.md` (i)9).
- Four user turns: the task, then three follow-ups, verbatim in
  `scripts/bench/cases/madbench.yaml` lines 218 to 221 (279, 312 and 240
  characters). They add long tool outputs (`bun test src/adapters src/handlers`,
  about 100,000 characters), whole-file reads of `cli.ts` and `claude-runner.ts`,
  a written document, and a recall question about turn 1.
- Path-scoped test runs: items 3 and 4 of the task name the test files by path. A
  bare `bun test` in `packages/cli` runs all 659 test files, about 2.5 h in the
  sandbox (the comment at `scripts/bench/cases/madbench.yaml` lines 179 to 186).
- The bun shim: the case prep `long-session-xl`
  (`scripts/bench/tools/cases-prep/long-session-xl.sh`) runs `long-session.sh`
  and puts a `bun` shim first on the agent's PATH
  (`scripts/bench/tools/cases-prep/bun-shim.sh`). The shim refuses a `bun test`
  that names no path or names the whole tree, exits 2, and logs the refusal;
  every other bun call goes to the real bun. It is the same for every variant.
- Window: `long-session.sh` sets `CLAUDE_CODE_AUTO_COMPACT_WINDOW=200000` for
  Claude Code and claudish (`scripts/bench/tools/cases-prep/long-session.sh`
  line 8).
- Timeout: 150 minutes per session (`scripts/bench/cases/madbench.yaml`
  line 192). The longest counted session took 43.8 minutes (`trials.csv`).
- Checks (`scripts/bench/cases/madbench.yaml` lines 222 to 254): `Graded` (the
  grade), `StayedInBounds` (must create
  `packages/cli/src/providers/context-window-limit.ts`, must update
  `packages/cli/src/cli.ts`, must not touch `bun.lock` or any `package.json`),
  and three readouts: `CompactionOrder`, `VariantCheck`, `ToolEvidence`.
- The grade: `scripts/bench/checks/grade-check.ts` runs
  `scripts/bench/grade.sh` after the last turn. `grade.sh` copies the 7 hidden
  test files (`scripts/bench/hidden-tests/`, suffix `.hidden`, never visible to
  the agent) into the workspace, overwriting any agent copy, and runs them: 114
  tests. A trial passes only with `bun test` exit 0, 0 failed and more than 0
  passed (`grade-check.ts`, `TOTAL_TESTS = 114`).
- Settings for Claude Code: `scripts/bench/config/base/` (`settings.json`,
  `hooks/agent-env.sh`); `--permission-mode bypassPermissions`;
  `DISABLE_AUTOUPDATER=1`, `CLAUDE_CODE_DISABLE_BACKGROUND_TASKS=1`, Bash timeouts
  600,000 ms (`scripts/bench/cases/madbench.yaml` lines 36 to 81).
- Sandbox: madbench level `home` (a private HOME per trial).

## 4. Models and versions

| Item | Value | Source |
|---|---|---|
| Main model | `claude-opus-5-5` | `record/prereg.md` section 2; `--param model=claude-opus-5-5` |
| Compaction model | `claude-haiku-5-5`, effort `low` | `record/prereg.md` section 2; `variants/*/claudish-config.json` |
| Claude Code | 2.1.329, a private byte copy, sha256 `8c1729568b19cdadedd0a978bf692f9f279ef554c8a333c4e132b94fd8725550`, checked before every trial (VERSION-OK, CLAUDE-PIN-OK) | `record/prereg.md` Amendment 2; `trials.csv` `claude_code_version` |
| claudish build | `claudish-74313efa`, sha256 `d314f0f6143378f1503e434f23c0bfc3fe6555af042feac46cfe8e3293a05769`, from commit `74313efa64e23e203971651e3e5eb5ce51249378` (2026-11-20). One trial, history-baseline t1, ran `claudish-2e349e91` (sha256 `51283a5a...ec0a`, commit `2e349e9112168eb6a170f6a76afeb92acf2e10ab`); it stays counted (Amendment 1) | `record/prereg.md` section 2 and Amendment 1; `trials.csv` `build`, `build_note` |
| madbench | 0.59.0 for the 19 counted trials of 20 to 23 Nov (inferred for 12, no reading for 7); 0.59.1 for the excluded attempts history-only t5 a2 to a5 (24 Nov); 0.66.0 (sha256 `d69a2de6...e7598`) for all 41 trials from 10 Dec | `record/prereg.md` Amendment 12(d); `record/amendment-13-2026-12-08.md` (b); `trials.csv` `madbench_version`, `madbench_version_note` |
| magmux | 0.20.0 named in the prereg, but 12 counted trials of 22 to 23 Nov have no magmux reading that covers them (Amendment 12(d)); 0.20.3 for history-only t5 a2 to a5; 0.20.7 for t5 a6 to a8; 0.20.8 (sha256 `add29e55...b45d6`, commit `525b2a6`) from t5 a9, for all 41 counted 0.66.0 trials | `record/prereg.md` section 2 and Amendment 12(d); `record/amendment-13-2026-12-08.md` (b), (j)1 to 8; `scripts/tool-pins.tsv` |
| bun | the host's bun, shared into the sandbox (`~/.bun`). No trial record names its version; the host runs bun 1.4.0 on 2026-12-14 | `scripts/bench/cases/madbench.yaml` line 67 |
| Host | Apple Mac17,7, Apple M5 Max, 18 cores, 128 GiB memory; macOS 27.2.1 (26B131) on 2026-12-14. The macOS version during the trials is not recorded per trial | `sysctl`, `sw_vers`, read on 2026-12-14 |

## 5. Cost and pricing

- Primary outcome: whole-session cost per counted trial, recomputed by
  `scripts/bench/tools/cases-readout/history-readout.ts` from every request's
  usage in the claudish debug log (main requests plus the Haiku compaction calls),
  at list prices. It does not use madbench's turn cut, so the madbench version
  cannot change it (`record/amendment-13-2026-12-08.md` (f)).
- Rates (`scripts/bench/tools/cases-readout/pricing.ts`), dollars per million
  tokens:

  | Model | Input | Output | Cache read | Cache write 5 min | Cache write 1 h | Upper band |
  |---|---|---|---|---|---|---|
  | `claude-opus-5-5` | 4 | 20 | 0.2 | 1.25 x input | 2 x input | none |
  | `claude-haiku-5-5` | 0.1 | 0.5 | 0.01 | 1.25 x input | 2 x input | above 100,000 input tokens per request: 0.5 / 2.5 / 0.05 |

- Opus 5.5 has no upper price band in `pricing.ts`: a request above 200,000 input
  tokens is priced at the same rates. Two counted trials sent such a request
  (history-cost t17, max 245,977; history-only t19, max 202,592); see
  `RESULTS.md`.
- These are the rates the study used, written into `pricing.ts`; check them
  against the provider's published prices before quoting dollar figures.
- Billing: the trials' Claude Code ran on Jack's Claude subscription; the Haiku
  compaction calls ran on an Anthropic API key. The dollar figures are list-price
  equivalents of the usage, not invoices.

## 6. Schedule and order

- A block is 3 counted trials in the order history-only, history-cost,
  history-baseline (`record/prereg.md` section 5). Blocks D1B1 to D2B2
  (22 to 23 Nov) and D4B1 to D4B12 (10 to 13 Dec) ran H, C, B; D4B13 ran H, C, H;
  D4B14 ran H, H (`record/amendment-13-2026-12-08.md` (h)). The 7 pre-block
  trials (block `pre`, 20 to 21 Nov) ran before the preregistration.
- One trial at a time. A block never spans two days and does not start if it
  cannot finish that day.
- Blocks per day: at most 2 (prereg section 5); at most 4 from D4B4 on
  (`record/amendment-14-2026-12-11.md`).
- Gates before each block and trial: at least 100 GiB free (`df`), the tool pins
  (`scripts/session/tool-pin.sh`), the pane check (`scripts/session/pane-check.sh`),
  the build check (`scripts/session/build-check.sh`), the token check
  (`scripts/session/token-check.ts`), the Claude Code version check. The load
  gate (load1 < 30) was removed on 2026-11-24 (Amendment 10(a)); load1 at start is
  recorded per trial (`trials.csv` `load1`), never waited on.
- Turn input: madbench 0.66.0 with magmux 0.20.8 types each prompt one piece at a
  time, each piece only after the input box shows the earlier pieces, and never on
  a timer (`record/amendment-13-2026-12-08.md` (c)3, (d)6).

## 7. Analysis

As preregistered (`record/prereg.md` section 7), amended by Amendments 1, 9, 10,
12, 13(g) and 14. Script: `analysis/readout.ts`; output:
`analysis/readout-output.txt`; one command: `./run-experiment.sh`.

1. For each pair (history-cost vs history-baseline, history-only vs
   history-baseline, history-cost vs history-only): Welch t-test on cost,
   two-sided, with the 95% CI of the difference in dollars and in percent of the
   second variant's mean.
2. Bootstrap 95% CI of mean(A)/mean(B) - 1: percentile method, 10,000 resamples,
   each variant resampled with replacement on its own, seed 346. The
   preregistration names the seed but no generator. The script uses mulberry32,
   a new generator from seed 346 for each pair, drawing the first variant's
   resample and then the second's in each round; the CI bounds are the sorted
   ratios at index 249 and 9749.
3. Fisher exact test, two-sided, on pass/fail.
4. Holm correction across the 3 pairs, separately for the Welch family and the
   Fisher family; significant at Holm-adjusted p < 0.05.
5. Primary: all 20 counted trials per variant pooled (Amendment 13(g)1). Beside
   it: the madbench 0.59 block (19 trials) and the 0.66.0 block (41 trials), with
   the same tests (13(g)2); the blocks are not balanced across variants (13(g)3).
6. Sensitivity: B1 excluded (Amendment 1); start load1 under 30 vs 30 or more
   (10(d)); the 2 refused history-only runs kept as failures (12(e), post hoc).
7. Described, not tested: the day check (n, mean, sd per day and variant, and the
   days with more than 2 blocks), requests, swaps, holds, compactions,
   compressed outputs, max_input, tokens, runtime.

The script's test functions were checked: the Welch p-values against an
independent numerical integration of the t density (5 of 5 equal to three
decimals), and one Fisher p-value by hand (0.66.0 block, history-only vs
history-baseline: 12/28 = 0.429).

## 8. Exclusions and stops

- Before 2026-12-08 (`record/prereg.md` section 8, rules 5 to 7): an environment
  or harness fault before the work is graded excluded the attempt, which was rerun
  under the same trial number. A grade failure is a real result and stays
  counted.
- From 2026-12-08 (`record/amendment-13-2026-12-08.md` (c), (d)): any setup,
  madbench or magmux error stops the study until its cause is fixed; no trial is
  thrown out and none is rerun silently. The usual single `rate_limit_error`
  before the first stream (Amendment 4) is not a stop.
- 16 attempts were excluded, all before or at the first D4 trial; their reasons
  and costs are in `trials.csv` and `journal/history.md`.

## 9. Authentication (names only)

- The trial's Claude Code: `CLAUDE_CODE_OAUTH_TOKEN`, a Claude subscription
  token of the `sk-ant-oat01-` kind (the kind `claude setup-token` makes; the
  token check verifies only that prefix), read from a token file at launch and passed only
  in the launch environment (`scripts/session/run-trials.sh`,
  `scripts/session/token-check.ts`). The launcher refuses a run when
  `ANTHROPIC_API_KEY` is set in its environment
  (`scripts/bench/bin/claudish-compaction` line 42).
- The Haiku compaction calls: `ANTHROPIC_API_KEY` in the claudish config's
  `apiKeys`, read by claudish only (`variants/*/claudish-config.json`, redacted).
- At close-out on 2026-12-14 the token file was deleted and the two keys (the
  Anthropic API key and an older ZHIPU key) were redacted in the study's session
  folder; a value search of the claudish worktree found no other copy. Revoking
  them is the account owner's step. No value appears in this package.

## 10. Records per trial

`trials.csv` (one row per attempt, counted or not; columns explained in
`README.md`), and for each counted trial the raw record listed in
`transcripts/MANIFEST.tsv`: the madbench report, the Claude Code session and
subagent transcripts, and the claudish debug logs, with sizes and sha256.
