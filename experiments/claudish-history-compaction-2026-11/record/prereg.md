# Preregistration: history compaction on long Opus sessions (round 4, three cells)

Written 2026-11-21 09:40 AEDT, before any history-only trial and before any
further paid trial. This file is fixed by its sha256, sent to the manager when
it was written. Later changes go only in the dated "Amendments" section at the
end; nothing above it is edited.

## 1. Question

On a long, multi-turn coding session with Claude Code on Opus 5.5, does claudish
compaction change the whole-session dollar cost, and does it change whether the
agent's work passes the hidden tests? The design separates the two compaction
mechanisms of the build: history swaps (the cost policy) and tool-output
compression.

## 2. Setup, fixed for every trial

| Item | Value |
|---|---|
| Case | `long-session-scoped` in `ai-docs/benches/context-reduction/cases/history-policy-scoped.experiment.yaml` (4 turns, path-scoped test runs, the bun shim) |
| Main model | `claude-opus-5-5` (`--param model=claude-opus-5-5`) |
| Compaction model | `claude-haiku-5-5`, effort `low` (from the catalog; EFFORT-CHECK on every compaction trial) |
| claudish build | `claudish-74313efa`, sha256 `d314f0f6143378f1503e434f23c0bfc3fe6555af042feac46cfe8e3293a05769` |
| Claude Code | 2.1.329, pinned: `~/.claude.json` has `"autoUpdates": false`; `~/.local/bin/claude` points to `versions/2.1.329`; version-guard.sh stops any trial whose launch log names another version; the version is also checked before each block |
| madbench | 0.59.0 (installed 2026-11-19 15:25 AEDT, the only version in the Caskroom) |
| magmux | 0.20.0 (3d77c48) |
| Billing | Jack's Claude subscription (CLAUDE_CODE_OAUTH_TOKEN from the token file, read at launch) |

Versions of the trials so far: all 7 counted round 4 trials and all 6 excluded
attempts (round4-trials.csv) ran on madbench 0.59.0 and Claude Code 2.1.329.
B1 and the three stopped C1 attempts a1 to a3 ran on claudish build
`claudish-2e349e91` (sha256 `51283a5a...ec0a`); every later attempt, counted
or excluded, ran on `claudish-74313efa`.

## 3. Cells

| Cell | Variant | claudish config | Mechanisms on |
|---|---|---|---|
| baseline | `history-baseline` | none (no `--compaction`; `--debug-claudish` only) | none |
| bundle | `history-cost` | `policy-cost-config.json`, sha256 `927f5c69572d0b51dcfdbeee730e9a39b527c9d1a860ed313313272973f3075f` | history swaps (policy cost) and tool-output compression (`compaction.toolOutputs.enabled` true, minTokens 4000, maxRatio 0.6, timeoutMs 20000) |
| history-only | `history-only` | `policy-only-config.json`, sha256 `f2ed9532e021f82849278981e4c8009040fa0a226fe7f250d7e6e58f75545ac9` | history swaps only |

The two config files differ in one leaf only: `compaction.toolOutputs.enabled`
true (bundle) against false (history-only); 12 leaves each, mode 600
(make-only-config.ts). Both compaction cells use the same binary, tool
(`policy-cost`) and case_prep (`long-session-xl`).

Free gates on history-only before its first trial: `madbench list` lists it;
`madbench preflight` PREFLIGHT OK (3 benches, 204 components, 1 advisory, the
known SessionStart hook path); `madbench check` with the mock agent: 41/41
checks failed as required, 0 errored, 0 wrongly passed.

## 4. Sample size and power

20 counted trials per cell (Jack's decision, 2026-11-21). Basis: round 4 so far
has an sd of about $0.76 per trial on a mean of about $10.40. With n = 20 per
cell, two-sided alpha 0.05 and 80% power, the minimum detectable difference is
about (1.96 + 0.84) x 0.76 x sqrt(2/20) = $0.67, 6.5% of the mean (about 7%).
At the Holm-adjusted alpha of the first comparison (0.05/3), it is about
(2.39 + 0.84) x 0.76 x sqrt(2/20) = $0.78, 7.5%.

Counted so far: baseline 4, bundle 3, history-only 0. Remaining: baseline 16,
bundle 17, history-only 20 (53 trials).

## 5. Order and schedule

1. A block is 3 counted trials in this order: history-only, bundle, baseline.
2. At most 2 blocks (6 counted trials) per calendar day (local time, AEDT). A
   block never spans two days; a block that cannot finish today does not
   start. Excluded attempts use the day's time, not its count of 6.
3. Blocks 1 to 16: H, C, B. After block 16: history-only 16, bundle 19,
   baseline 20. Block 17: H, C, H (bundle reaches 20, history-only 18).
   Block 18: H, H (history-only reaches 20). 18 blocks, 53 trials, 9 days.
4. 2026-11-21 already has 5 counted trials (B2 a2, C2 a3, B3, C3, B4), so a
   block today would pass the day's 6. Block 1 starts 2026-11-22.
5. Each day's blocks start on the manager's go, or at 09:00 local when no
   answer has come by then.
6. One trial at a time, behind the start gates: load1 < 30 and >= 100 GiB free
   (start-gate.sh), the token check, the build check (sha256 above), the
   Claude Code version check. Same turn guard, paste guard and magmux watcher.
   No gate at turn handovers: a wait between turns changes the idle gap, which
   drives the cache lifetime and the policy's cold-cache decisions.
7. A failed attempt reruns under the same trial number as the next attempt,
   inside the same block, before the block's next trial.

## 6. Outcomes

Primary: whole-session dollar cost per counted trial: main requests plus
Haiku compaction calls (history-readout.ts "recomputed"), at list prices.

Secondary: hidden-test pass/fail per trial (grade.sh's 114 graded tests; a
trial passes only with 0 failed).

Described, not tested: requests, history swaps, holds, Claude Code
compactions, compressed tool outputs, max_input, after-swap write share of
cache-write cost.

## 7. Analysis

For each of the three pairs (bundle vs baseline, history-only vs baseline,
bundle vs history-only):

1. Welch t-test on cost, two-sided, with the 95% CI of the difference in
   dollars and in percent of the second cell's mean.
2. Bootstrap 95% CI of the relative difference mean(A)/mean(B) - 1:
   percentile method, 10,000 resamples, each cell resampled with replacement
   on its own, seed 346.
3. Fisher exact test, two-sided, on pass/fail.

Holm correction across the 3 pairwise comparisons, done separately for the
Welch family and for the Fisher family. A result is significant at a
Holm-adjusted p < 0.05.

Day check: a cost-by-day table (per day and per cell: n, mean, sd) and the
cell means by day. It is a covariate check, described, not tested. A day whose
means differ from the others by more than the cell differences is reported.

## 8. Exclusions and stops (rules 5 to 7 of the round 4 plan, verbatim)

5. Quality: every trial must pass its grade. A lost hidden test gets the flake
   check (replay or saved diff + flake-runs.sh against the unchanged base)
   before it is reported. A real failure is reported at once as a quality
   finding; the trial stays in its cost cell, and the manager decides what
   follows. forced-gate.ts runs on every cost trial; a FAIL is reported
   at once.
6. Exclusions: only an environment or harness fault before the agent's work
   is graded (turn guard, ENOSPC, a start the paste guard stops, runner
   error). An excluded attempt is kept as diagnostic data and rerun under the
   same trial number as the next attempt. Every exclusion is listed with its
   evidence.
7. Rate limits: if the account answers 429 beyond the usual one before the
   first stream, pause, report to the manager, and do not start the next
   trial. A trial whose work is cut short by 429s is excluded under rule 6.

Added for this design:

- Rule 5, the forced-gate and the effort check apply to both compaction cells
  (bundle and history-only). On a grade failure in either, the summary check
  (swap-window-check.ts) and, in bundle, the digest check run.
- Joined-turn stops (TURN-SHORT) are excluded under rule 6.
- Any 429 or rate-limit stop from the subscription stops the day; that trial
  is excluded under rule 6.
- Excluded spend stop: if the total spend of excluded attempts passes $60,
  stop and report. Total so far: $10.3473 (B2 a1 $4.8200, C2 a1 $5.5273).
- A Claude Code version other than 2.1.329 stops the round.

## 9. Interim looks

Before this file, cost and grade statistics were computed twice on round 4.
Both looks were UNPLANNED:

| Look | When | Cost (bundle vs baseline) | Grade |
|---|---|---|---|
| 3 per cell | after C3, 2026-11-21 | -$0.8394 (-7.9%), Welch p 0.217 | bundle 3 of 3 fail, baseline 0 of 3; Fisher p 0.100 |
| 4 baseline / 3 bundle | after B4, 2026-11-21 | -$0.5552 (-5.3%), Welch p 0.391, CI -20.4% .. +9.7% | bundle 3 of 3 fail, baseline 0 of 4; Fisher p 0.029 |

From now on, no cell statistics (cell-stats.ts, round4-readout.sh) run until
every cell has 20 counted trials. Per-trial records keep cost and grade, as
the close-out needs them. The planned look after 6 per cell checks for defects
only (a wrong grade, invalid_request_error, a swap burst, a harness fault),
runs no test, and changes nothing for a good or a bad cost figure.

## 10. Records

- `round4-trials.csv`, built by `round4-trials.ts` from `round4-attempts.tsv`:
  one row per attempt, counted or excluded, with cell, trial, attempt,
  counted, reason, start, date, block, load1, build, madbench_version,
  claude_code_version, cost_total, haiku_cost, requests, cc_compactions,
  swaps, holds, compressed_outputs, max_input, grade, graded_passed,
  graded_failed, failing_tests, launch_folder. Trials before this file have
  block `pre`.
- Per trial: workspace diff, scratch copy, transcripts, the compaction store
  (compaction cells), edge snapshots, the claudish log, closeout-secrets.

## Amendments

### Amendment 1, 2026-11-21 (manager, before block 1)
1. B1 (k-scoped-opus-baseline-t1) ran on claudish-2e349e91. It stays counted:
   the baseline path runs no compaction code. Sensitivity analysis: every
   comparison that involves baseline (bundle vs baseline, history-only vs
   baseline; Welch, bootstrap CI and Fisher, with the same Holm procedure) is
   repeated with B1 excluded and reported next to the main result. The main
   result is the one with B1 counted.
2. Clarification of section 2, "Claude Code": `"autoUpdates": false` was
   FOUND in Jack's real /Users/jack/.claude.json; this session did not set
   it, and changed nothing in Jack's HOME (the ~/.local/bin/claude link was
   only read). The trial sandbox HOME's .claude.json was not checked. The pin
   rests on version-guard.sh, which stops a trial whose launch log names any
   version other than 2.1.329, and on the version check before each block.

### Amendment 2, 2026-11-21 (manager, before block 1)
Claude Code 2.1.330 was installed on the Mac at 09:34 on 2026-11-21, and
/Users/jack/.local/bin/claude now points to versions/2.1.330. Jack's link and
install are not touched. The trials never resolve Claude Code through that
link:
1. Every trial launches S/bin/claude, a byte copy (a regular file, not a
   link) of 2.1.329. sha256
   8c1729568b19cdadedd0a978bf692f9f279ef554c8a333c4e132b94fd8725550, equal to
   /Users/jack/.local/share/claude/versions/2.1.329. (2.1.330's sha256:
   f7c5093b9dd6560d08af28bc27b123fb55091deae3180ac39df199522da86815.)
2. run-trials.sh puts S/bin first on madbench's PATH and removes
   /Users/jack/.local/bin from it. Both launchers find claude through that
   PATH (claudish-build-plain: `claude --version`, claudish's own lookup;
   claudish-compaction: `command -v claude`, then CLAUDE_PATH = the argv shim
   that execs it). The compaction launch logs of round 4 name
   "real claude .../S/bin/claude".
3. New: run-trials.sh checks the sha256 of S/bin/claude before any trial and
   refuses (CLAUDE-PIN-REFUSED, exit 6) on any other value. Tested: the real
   copy gives CLAUDE-PIN-OK; a wrong expected value gives CLAUDE-PIN-REFUSED,
   exit 6.
4. Before each block: the pin check above, and a check that
   versions/2.1.329 still exists. version-guard.sh stays as the backstop on
   every trial.
5. link-guard.sh (unchanged) writes /Users/jack/.local/bin/claude only when
   that link points into a madbench sandbox; it never moves a link that points
   to /Users/jack/.local/share/claude/versions/2.1.330. It fired 0 times in
   round 4.
6. The mock harness of `madbench check` starts no claudish and no Claude Code,
   so it cannot show which binary a launch resolves. The free check run
   instead: the trial PATH (S/bin first, ~/.local/bin removed) resolves
   `command -v claude` to S/bin/claude, and `claude --version` prints
   "2.1.329 (Claude Code)".

### Amendment 3, 2026-11-22 (manager, after block D1B1)
1. A real grade failure (rule 5) no longer holds the run. It is recorded, it
   gets the flake check and, in a compaction cell (bundle or history-only),
   the summary check and, in bundle, the digest check; one line goes to the
   manager; the block continues without waiting.
2. The run holds only for: a rule 6 fault, a 429 or rate-limit stop, a
   Claude Code version or pin change, or the excluded-spend stop ($60).
3. B5 (k-scoped-opus-baseline-t5, real failure, 3 tests) stays counted in the
   baseline cell.
4. Launch pane: every attempt passes pane-check.sh (the pane exists and runs
   no agent) before its marker and guards, and an error reply from
   `herdr pane run` stops it (exit 7). Added after H1 a1 never started.

### Amendment 4, 2026-11-22 (correction of the 429 count, during block D1B2)
1. Close-outs before H2 counted "429s" as lines matching " 429", which misses
   the error body Claude Code's first native request gets:
   {"type": "error", "error": {"type": "rate_limit_error", "message": "Error"}}.
   Recount over all 11 counted round 4 trials (B1-B5, C1-C4, H1, H2): each
   has exactly one rate_limit_error, on the first native request (log line
   21 or 22), with 0 streams before it. This is "the usual one before the
   first stream" of rule 7.
2. From now on a close-out counts `"type": "rate_limit_error"` and the
   streams before the first one. The usual one (a single rate_limit_error
   before the first stream) does not stop the day; any other rate_limit_error
   or HTTP 429 does (rule 7 and the day-stop rule of section 8).

### Amendment 5, 2026-11-23 (manager, during block D2B1)
1. Flake check timing: the grade runs of a flake check start only after the
   next trial's first turn has completed (TURNS-OK 1 of 4 in its .turns
   file), and run under `nice -n 19`.
2. C6 (k-scoped-opus-cost-t6) is counted. Its start load1 16.22, raised by
   the H3 flake check that ran during C6's start, is recorded as its
   covariate. The start gate passed under the pre-registered rule.
3. Correction of a report, not of the gate: a message to the manager said
   "the gate's limit of 6". That was wrong. In `start-gate.sh 6 30` the
   first argument is the gate's lifetime in hours and the second is the
   load limit. The gate is load1 < 30, as section 8 rule 6 states; the
   script is unchanged since 2026-11-20 16:47, and every round 4 launch
   passed 30. C6's 16.22 is under the limit.

### Amendment 6, 2026-11-23 (correction of Amendment 5 point 1, before it was first applied)
1. Amendment 5 point 1 named "TURNS-OK 1 of 4" as the sign that the next
   trial's first turn has completed. That is wrong. turn-guard.sh writes
   "TURNS-OK N of 4" when user turn N reaches the transcript complete, so
   "1 of 4" marks the delivery of the first prompt (H4: 16 s after its
   start), not the end of the turn. The first turn has completed when the
   second prompt is delivered: "TURNS-OK 2 of 4".
2. The rule therefore reads: the grade runs of a flake check start only
   after the next trial's .turns file shows "TURNS-OK 2 of 4", and run
   under `nice -n 19`. The manager's wording ("after the next trial's
   first turn has completed") is unchanged; only my marker was wrong.
3. First use: the H4 flake check, during C7 a2.

### Amendment 7, 2026-11-24 (manager, before block D3B1)
1. A new Claude Code install on Jack's link (2.1.331, installed 2026-11-24
   08:35; the link now points to versions/2.1.331, not touched by the bench)
   is not a hold condition while CLAUDE-PIN-OK passes on S/bin/claude. Only a
   change of the trial binary's sha256 holds the run. The trial binary is
   unchanged (sha256 8c1729568b19cdad..., the private copy of 2.1.329).
2. Pane ids do not survive the night (w9:pAZ was gone at 09:00 today). The
   pre-block step of each day's first block splits a fresh pane below this
   session (herdr pane split), runs pane-check.sh on the new id, and passes
   that id to the day's launches. Yesterday's id is never reused.

### Amendment 8, 2026-11-24 (manager, after H5 a1)
1. A trial that madbench cannot grade because Claude Code compacted in the
   middle of a turn is a rule 6 exclusion, and the trial is rerun as the
   next attempt.
2. These exclusions are counted per cell. If one cell has two, or the three
   cells have three in total, the run holds and the manager is told: the
   exclusion would then remove trials non-randomly (a mid-turn compaction is
   likelier in some cells than in others) and bias both the cost and the
   pass outcomes.
3. Count so far: history-only 1 (H5 a1, 2026-11-24, compaction at
   22:36:31.817Z in turn 3), bundle 0, baseline 0. Total 1.
4. history-readout.ts now also reads compact_boundary records from the main
   transcript (third argument part: report=log=transcript), because madbench
   writes no Session for a run it refuses, and the report then holds no
   compaction. Rechecked on all 19 counted round 4 trials: no
   cc_compactions or compact_pre_max value changed. H5 a1: 0 -> 1
   (pre 167322, post 11444).

### Amendment 9, 2026-11-24 (manager, supersedes Amendment 8's cause)
Amendment 8 stays as written above; this replaces its cause and its reason.
1. A run that madbench refuses with "turn N holds no Event" has no grade and
   is a rule 6 exclusion, cause unknown. It is rerun under the same number.
2. Hold at 2 such exclusions in one cell or 3 in total. The threshold is the
   manager's. The hold lasts until the cause is found or Jack decides.
   Count: history-only 1 (H5 a1), bundle 0, baseline 0.
3. The exclusion depends only on the missing grade, never on cost or test
   results.
4. The mid-turn compaction explanation is disproved: the 19 graded trials
   hold 37 compaction summaries with the same fields, all inside a turn
   (compact-summaries.ts, compact-summaries.txt). The "bias by compaction
   timing" reason is withdrawn. Whether the fault depends on the cell is
   unknown.
5. Every such exclusion is reported per cell in the readout, with its cost.
   H5 a1: history-only, $8.6939.

### Amendment 10, 2026-11-24 (Jack's decision; details by the manager)
(a) The load1 < 30 condition of rule 6 is removed by Jack's decision ("Drop
    the gate", 2026-11-24T04:08:27Z). The gate held H5 a2 on 2026-11-24 from
    its start at 09:40:55 until this amendment. In that time no trial ran and
    no new trial result was seen. (H5 a1 ran before it, 09:01 to 09:38, and
    is excluded under rule 6.)
(b) The disk gate, >= 100 GiB, stays. So do one trial at a time, pane-check,
    the version and sha256 pins, the build check and the token check.
(c) load1, load5 and load15 at start and load1 at the end are recorded for
    each trial.
(d) Sensitivity analysis: cost and pass/fail split by start load1 under 30
    and 30 or more, by cell, plus a with/without view of all trials after
    this amendment.
(e) Load may raise cost (cache expiry from slow steps) and cause timeouts.
    The readout says so.
(f) A harness or environment timeout stays a rule 6 exclusion, counted in the
    $60 excluded-spend stop. A test that fails in the grade, slow or not,
    stays a real grade failure under rule 5.
(g) Hold the day after 2 rule 6 exclusions in a row for any cause (the
    manager's threshold).
(h) Amendment 5's flake checks no longer wait for a load limit: nice 19,
    after the next trial's first turn, as now.
(i) No counted trial is rerun or reclassified.

### Amendment 11, 2026-11-24 (manager's correction of 10(g))
Made after H5 a2's stop (15:11) and before H5 a3's start.
1. 10(g) counts consecutive exclusions of runs that started their task. It
   does not count paste-guard stops (PROMPT-SHORT-STOPPED before the first
   counted request), because e1-retry already caps those at 5 attempts. Fact
   beside this wording: H5 a2 logged 3 requests, 2 streamed, $0.0102.
2. If all 5 attempts of one trial end on the paste guard, the day holds and
   the manager is told.
3. Paste-guard stops stay rule 6 exclusions and stay in the $60 stop. The
   readout gives their count per cell with start load1. They may depend on
   load; C7 a1 (start load1 19.03) was under the old gate, so load alone
   does not explain the fault.
4. Each attempt's files are copied aside before the next attempt of the same
   number.

## Amendment 12 (2026-11-24): one-week pause, madbench fixed first

(a) Jack paused the runs for one week from 2026-11-24 ("and lets pause the runs
for a week") and chose to fix madbench first ("Fix madbench first", question
"Resume?"), both in the manager's transcript 909617a1. No trial, paid or a smoke
on the subscription, starts before 2026-12-01, and then only on the manager's
message.

(b) Reason: two history-only runs (H5 a1, H5 a5) were refused with "turn 4 holds
no Event" (Amendment 9 hold, 2 in one cell). The cause is not proven; the fix
goes into madbench first.

(c) When the runs resume, the sandbox tools will be the fixed madbench release,
not madbench 0.59.0. The version is not chosen here. The tool change is a
block-level difference: every trial records its madbench and magmux version and
sha256 (tool-pin.sh, which refuses a launch on any other copy), and the readout
adds a sensitivity split by madbench version.

(d) Correction of the version record. round4-trials.csv's madbench column was
wrong: it was read from the binary installed at rebuild time. It now comes from
dated readings. Of the 19 counted trials, 7 (B1 to B4, C1 to C3) have no madbench
reading before them in this round, and 12 (H1 to H4, C4 to C7, B5 to B8) have no
magmux reading that covers them. The earlier statement that "all ... attempts
(round4-trials.csv) ran on madbench 0.59.0 and Claude Code 2.1.329" is therefore
true only as inference for the 12 trials between the 21 Nov 09:25 and 24 Nov
09:42 readings, unverified for the other 7, and not true for H5 a2 to a5
(madbench 0.59.1, magmux 0.20.3). Claude Code 2.1.329 stays verified per trial
(VERSION-OK).

(e) Post hoc, not preregistered: 2 refusals in 6 full history-only runs against
0 in 15 full runs of the other two cells; two-sided Fisher p = 0.0714. Both
refusals fell on 2026-11-24. An analysis that keeps each refused run as a failed
run, with its cost as a lower bound, is a sensitivity analysis only.
