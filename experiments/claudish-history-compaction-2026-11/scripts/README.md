# Scripts the study ran

Byte copies, so the study can be read and audited after the move. Origins,
sizes and sha256: `../PACKAGE-MANIFEST.tsv`. The copies keep their original
paths inside them (the claudish worktree and session folder); they run only in
that layout.

## `bench/`: the tracked madbench bench (claudish, commit in `../PACKAGE-MANIFEST.tsv`)

Copied with the folder structure of `ai-docs/benches/context-reduction/`, so the
relative paths inside the YAML files (`../tools`, `../checks`, `../bin`) resolve
within `bench/`.

| Path | Role |
|---|---|
| `cases/history-policy-scoped.experiment.yaml` | the experiment: the three variants (madbench `--variant`) |
| `cases/madbench.yaml` | the bench: harness, sandbox, the `long-session-scoped` Scenario with its 4 prompts and checks |
| `madbench.yaml` | the original bench whose task and 114 hidden tests the case reuses |
| `grade.sh`, `checks/grade-check.ts`, `hidden-tests/` | the grade: 7 hidden test files, 114 tests |
| `bin/claudish-build-plain`, `bin/claudish-compaction` | the launchers madbench starts as the harness binary (history-baseline; both compaction variants) |
| `tools/cases-prep/` | case preparation: `long-session-xl.sh` (200K window and the bun shim), `long-session.sh`, `bun-shim.sh`, `install.sh` |
| `tools/cases-baseline/`, `tools/policy-cost/` | per-variant start, variant check and evidence scripts run inside the sandbox |
| `tools/cases-readout/history-readout.ts`, `pricing.ts`, `launch-logs.ts` | the cost readout (primary outcome) and its price table, with tests |
| `tools/cases-readout/compaction-order.sh`, `rate-limits.sh` | the CompactionOrder readout; the rate-limit count |
| `tools/round4/` | the tracked copies of the round 4 launcher scripts (equal to the session copies, except `round4-trials.ts`, an older builder; the CSV builder used is `../record/round4-trials.ts`) |
| `config/base/` | Claude Code settings given to the agent |

## `session/`: the round 4 run scripts (claudish worktree, untracked)

From the bench's session folder, which git ignores. The launch command of every
trial was: `build-check.sh` (the build's sha256), `start-gate.sh` (at least 100
GiB free; its load limit was set out of reach after Amendment 10), `token-check.ts`,
then `e1-attempt.sh`, which runs `tool-pin.sh`, `pane-check.sh` and starts the
guards and madbench.

| Script | Role (its own first comment line) |
|---|---|
| `e1-attempt.sh` | one trial attempt in the run pane, with all guards, until the start is confirmed |
| `run-trials.sh` | runs madbench once per trial, with the login-lifetime gate before each call |
| `e1-retry.sh` | relaunches a trial whose typed prompt was cut (used before Amendment 13; not used after) |
| `attempt-keep.sh` | copies an attempt's files before the next attempt of the same trial |
| `build-check.sh` | checks the claudish build's sha256 before a launch |
| `start-gate.sh`, `disk-gate.sh` | the start gates: free disk (and load, removed by Amendment 10) |
| `token-check.ts` | zero-cost check that the Claude Code OAuth token is accepted (reads the token file; holds no value) |
| `tool-pin.sh` | refuses a launch unless madbench and magmux are the pinned copies |
| `pane-check.sh` | checks that the launch pane exists and runs no agent |
| `version-guard.sh` | stops a trial whose Claude Code is not 2.1.329 |
| `link-guard.sh` | keeps the user's real `~/.local/bin/claude` link out of the sandboxes |
| `paste-guard.sh` | stops a trial whose task reached the model as a paste |
| `turn-guard.sh`, `turn-check.ts` | stop a trial whose typed turn reached Claude Code incomplete; check each typed turn |
| `shim-guard.sh` | proves the bun shim is live in the trial |
| `engage-check.ts` | checks that the agent starts the task after its first prompt |
| `history-guard.sh` | stops a compaction trial whose history path never engages |
| `hop-guard.sh` | watches the claudish logs for a route hop |
| `start-watch.sh` | watches the newest launch folder after the marker (the start gate of Amendment 13 (i)2) |
| `magmux-watch.sh` | watches the trial's magmux from the host; signals nothing |
| `transcript-copy.sh`, `session-transcript.sh` | copy the trial's transcript out of the sandbox while it runs |
| `workspace-diff-loop.sh`, `store-copy-loop.sh`, `edge-snapshot.sh`, `edge-snapshots-loop.sh` | keep the workspace diff, the compaction store and band-edge snapshots while the sandbox exists |
| `scratch-copy.sh` | copies the trial's Claude Code temp folders out of the sandbox |
| `guard-reap.sh` | stops the trial's guards when it ends (the `.reap` file's `REAP-START` line) |
| `load-record.sh` | records load averages at start and end |
| `effort-check.ts`, `effort-check-loop.sh` | the compaction effort check on cost trials |
| `forced-gate.ts`, `swap-window-check.ts`, `compact-summaries.ts` | the manager's swap gate, the per-swap check and the compaction-summary listing (prereg rule 5, Amendment 9) |
| `flake-runs.sh` | runs one test file N times to tell a flaky test from a real failure |
| `make-only-config.ts` | wrote the history-only config from the history-cost config (one leaf changed) |
| `closeout-secrets.sh` | close-out step per trial: lists config or token-like files the agent left |
| `cell-stats.ts`, `round4-readout.sh` | the earlier per-variant readout (not run between the preregistration and the 20th trial) |
| `grade-copy.sh` | grades a saved XL workspace (an earlier round; not used in round 4) |

## `closeout/`: per-trial close-out checks (bench session scratchpad, untracked)

| Script | Role |
|---|---|
| `closeout-check.sh` | after each trial: the reaper record, the turns, the launch folders, the cost readout and the report status |
| `secrets-check.sh` | after each trial: secret candidates in the scratch copy, key-shaped strings in the transcript copy, token files |
| `pile-check.sh` | inspects Bun `.pile` cache files flagged by the secret check |
| `skant-binary-safe.sh` | lists distinct `sk-ant-` strings by sha256 prefix, length and type prefix only (fixed 2026-12-14 to print no character after the type prefix) |

## `tool-pins.tsv`

The madbench 0.66.0 and magmux 0.20.8 sha256 pins that `tool-pin.sh` enforced.
