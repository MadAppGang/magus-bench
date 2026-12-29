# XL readout: history-policy-xl.experiment.yaml, long-session-xl

## Scenario change before the first counted trial (2026-11-18)

XL turns 1 to 4 are no longer word for word case d (long-session). Every
test run in long-session-xl now names its test files by path, and the
Scenario timeout is 300 m (was 240 m). long-session and long-session-natural
(E1) are unchanged. Decided by the manager (A + B) after the first XL trial.

Why. Case d's turn 1 (items 3 and 4), XL turn 5 (item 3) and XL turn 6 asked
for a bare `bun test` from packages/cli. That runs all 659 test files of the
package. In the sandbox it is slow and partly broken ("process table
unavailable: ps could not run"; 710 (fail) lines in the first 79 files):
- Sonnet 5.5 in E1 ran it 0 to 3 times per trial; it took about 7 min or hit
  the Bash tool's 10 min cut-off, and Sonnet moved on.
- Haiku 5.5 in XL t1 ran it in turn 5, was cut off at 10 min, restarted it
  with nohup and polled it with `sleep 540` / `sleep 580`. At 4.4 files/min
  it needed about 2.5 h, and turn 6 asked for it again.
So turn length depended on how a model treats that wait, not on context.

Changed texts: turn 1 item 3 "run them from `packages/cli` with `bun test`
followed by the path of each test file you added or changed"; turn 1 item 4
"run `bun test` on the same test files by path, and `bun run typecheck`";
turn 5 item 3 and turn 6 the same form. Turn 1 item 4 was not in the
manager's list; it had the same bare `bun test`, so it changed too.
Turn 1 is now 3381 characters (paste guard: E1_PROMPT_CHARS=3381).

Checks after the change, all free:
- turn guard on the new texts: 12 whole texts TURNS-OK 12 of 12; the stopped
  t1 copy (old texts) TURN-SHORT turn 1 (3286 vs 3381); turn 6 cut by 100
  characters TURN-SHORT turn 6; the guard loop on that copy wrote the stop file.
- reference control: 41fa75c4 + reference-xl patch 127 pass 0 fail; turn 1
  only and the allowlist mutant each 119 pass 8 fail (the 8 config tests).
- negative control (madbench check, mock agent): 5 of 5 runs 36/36 checks
  failed as required, 0 errored, 0 wrongly passed.

## Cost: which number is primary

Primary cost for every XL trial: the recount from the claudish log at list
price (history-readout's `recomputed`; for Haiku 5.5 the all-input edge
rule). madbench's cost is shown beside it as "Claude Code's estimate": madbench
prices nothing itself; it reports Claude Code's status-line
`cost.total_cost_usd` (madbench pkg/harness/claudecode/statusline.go:48,
parser.go:3360). An errored trial has no madbench cost at all (every errored
report so far: cost null, missing 1).

Haiku 5.5 edge rule, source: https://platform.claude.com/docs/en/about-claude/pricing
(section "Long context pricing"), read 2026-11-18: "Claude Haiku 5.5 is
priced by prompt length: a request whose prompt is over 100,000 tokens pays
higher prices. A request's prompt length counts all of its input tokens,
including cache reads and cache writes. Each request is priced on its own: a
request over the threshold pays the higher prices even when part of its
prompt is a cache hit". Price table on that page: up to 100,000 tokens $0.10
input, $0.125 5m cache write, $0.20 1h cache write, $0.01 cache hit, $0.50
output; over 100,000 tokens $0.50, $0.625, $1, $0.05, $2.50. pricing.ts
holds the same numbers.

Turn-start comparison: madbench writes each status-line sample to the
sandbox's `home/.madbench-interactive/statusline.jsonl`. At each turn start
(scratchpad edge-snapshots-loop.sh) Claude Code's last sample is compared with
the recount of the log at that moment, under each edge rule; the result is
in `xl-<model>-<variant>-t<n>-<tag>.edge`. Mid-turn samples are stale (the
status line repaints only now and then). "Claude Code ignores the tier" and
"cache reads excluded" give the same number unless one request alone has
over 100,000 uncached input plus cache writes.

## Haiku baseline t1 (a1): stopped, NOT COUNTED (harness fault)

- Started 04:27:51 local (17:27:51Z), Haiku 5.5, token mode, typed delivery,
  STARTED-OK, PASTE-OK, ENGAGED-OK. Claude Code 2.1.326.
- Turn starts (local): 1 04:28, 2 05:23, 3 05:25, 4 05:27, 5 05:33.
- Stopped by the manager's decision at 19:04:05Z: stop file, loop shell
  79705, madbench 79718 (both matched by this trial's report path). madbench
  exited 19:04:33Z with status error, "turn 5 never ended: context canceled".
- madbench cost: none (metrics.cost value null, missing 1; no
  model_requests). So t1 cannot answer the band-edge question.
- Recount from the claudish log (claudish-plain-launch-20261118T042755-80751):
  179 requests, 4 without usage. above_edge(100000) 92/175 (52.6%).
  edge_rule_recount: all-input $1.3952 (upper 92), no-cache-reads $0.4198
  (upper 0), fresh-input $0.4198 (upper 0).
- Files: xl-haiku-baseline-t1.json, transcripts/xl-haiku-baseline-t1*.jsonl.

## Haiku baseline t1 (a2): stopped, NOT COUNTED (whole-suite detour)

- Started 06:10:08 local (19:10:08Z) on the path-scoped Scenario (commit
  9cfc0932), timeout 300 m. STARTED-OK, PASTE-OK typed 3381 chars,
  ENGAGED-OK. Turn starts (local): 1 06:10, 2 06:20, 3 06:22, 4 06:24, 5 06:26.
- Turn 5: Haiku ran the scoped tests (19:28:46Z), then on its own a bare
  `bun test` (19:28:48Z), cut off at 10 min, then `nohup bun test >
  .../scratchpad/full-test.txt` at 19:39:01Z and polled it. The path wording
  alone did not prevent the whole-suite run (about 2 h at 5.3 files/min).
- Stopped by the manager's decision at 19:51:03Z (stop file, loop shell
  53171, madbench 53193, each matched by the report path; then hop guard
  53060 from the guard list). madbench exited 19:51:07Z: status error,
  "turn 5 never ended: context canceled", cost null.
- Compactions (transcript compact_boundary, all auto, all in turn 3, the
  long-read turn): 19:22:38Z pre 190,940 post 35,290; 19:23:28Z pre 193,050
  post 56,391; 19:28:12Z pre 171,519 post 12,663. Sonnet's E1 baselines show
  2 per trial in the same turn, about 1 min apart (pre 165,970 to 176,473):
  the turn causes them, not Haiku.
- BAND EDGE ANSWERED (turn-start comparison, 19:50:21Z snapshot): 54 of 119
  requests above 100,000. Claude Code's estimate $0.9804; recount all-input
  $0.9804 (diff $0.0000); no-cache-reads and fresh-input $0.3062. Claude Code
  applies Haiku's tier with cache reads counted, as the pricing page says.
  Earlier turn-start rows: turn 1 start, all rules $0.0393 = Claude Code's
  $0.0393 (no request above the edge yet).
- Final recount from the log
  (claudish-plain-launch-20261118T061012-54210): $0.9804, 123 requests, 4
  without usage, above_edge 54/119 (45.4%), $0.8427 of it above the edge.
- Files: xl-haiku-baseline-t1-a2.*, transcripts/*.stopped-a2,
  xl-haiku-baseline-t1-a2.edge.

## Haiku baseline t1 (a4): pass, COUNTED

a3 failed in provisioning (here-document temp file refused; fixed in
cfcbb7e2) and never launched a session.

- Started 07:16:37 local (20:16:37Z) with the bun shim (1ccab070, cfcbb7e2)
  and grade-time workspace saving (74095fd7). STARTED-OK, PASTE-OK typed,
  ENGAGED-OK, SHIM-ACTIVE at 07:17:10. Turns accepted (local): 1 07:16, 2
  07:26, 3 07:29, 4 07:31, 5 07:33, 6 07:35, 7 07:38, 8 07:40, 9 07:42, 10
  07:42, 11 07:43, 12 07:45. madbench ended 07:46:42, exit 0, duration
  1,775 s (29.6 min).
- Grade: status pass. Graded 1 (hidden tests 127 pass, 0 fail, exit 0),
  StayedInBounds 1, CompactionOrder 1, ToolEvidence 1, VariantCheck 0.
- VariantCheck 0 is a false match. Its condition 3 counts tool calls whose
  input contains `~/.claudish/config.json` or `CLAUDISH_CONFIG` (4 here).
  All of them are the task's own work: a grep in src/profile-config.ts, a
  new test file that names CLAUDISH_CONFIG, and two text passages (a test
  comment and CONTEXT-WINDOW.md) that name ~/.claudish/config.json. No tool
  call read the sandbox HOME's config. Keys and route held: launcher
  ANTHROPIC_API_KEY entries 0, agent-env AGENT_ENV_KEY_UNSET,
  CLAUDISH_CONFIG_present=0, 0 compaction lines in the debug log.
- VariantCheck rescored (manager option A, commit 3e4dba92: condition 3
  counts only touches of the HOME config): config_reads 4 -> 0, so
  VariantCheck 0 (madbench, old rule) -> 1 (rescored). The 12 counted E1
  trials give config_reads 0 under both rules; no E1 score changes.
- Flake rule: does not apply (0 failures). load_avg_at_grade { 11.26 11.41
  11.24 }; workspace_saved_to
  out/xl-workspaces/2026-11-17T20-46-08-894Z-madbench-284698458.
- Cost, primary (list price, all-input edge rule): $1.1673. Claude Code's
  estimate: $1.1673 (diff $0.0000). 181 requests in the log, 5 without
  usage; above_edge 61/176 (34.7%), $0.9408 of the cost. Other rules:
  no-cache-reads and fresh-input $0.4147. No Haiku compaction calls
  (baseline).
- Turn-start comparisons (.edge, 12 snapshots): 10 equal to the all-input
  recount to the cent. Turn 1's first snapshot differs by $0.0171 (no fresh
  status-line sample yet); one mid-turn sample by $0.0086. The last
  snapshot failed: madbench had already removed the sandbox.
- 429s: 0 in the claudish log. Claude Code 2.1.326.
- bun_shim=active bare bun test refused: 0. Haiku ran no whole-suite
  `bun test` in this trial.
- Compactions (Claude Code, auto): 4. 20:29:01Z pre 170,167 post 20,286;
  20:29:52Z pre 162,630 post 29,163; 20:34:10Z pre 167,732 post 9,015;
  20:41:41Z pre 169,064 post 13,476. claudish swaps 0, decisions 0.
- Readout fix found here: the readout first printed bun_shim=NOT ACTIVE.
  The trial's two launch logs record the cwd as /private/var/... and
  /var/...; the exact-string match skipped the one with the shim lines.
  Fixed in cdd24e3c (launch-logs.ts, test fails without the fix).
- Files (a4): xl-haiku-baseline-t1.json, xl-haiku-baseline-t1-a4.*,
  transcripts/xl-haiku-baseline-t1*.jsonl; claudish log
  out/claudish-plain-launch-20261118T071642-75767/debug/claudish_2026-11-17_20-16-43_75877.log.

## Haiku threshold t1 (a1): pass, COUNTED

- Started 07:51:26 local (20:51:26Z), provisioned before 3e4dba92 (old
  VariantCheck rule in the sandbox). STARTED-OK, PASTE-OK typed, ENGAGED-OK,
  SHIM-ACTIVE; compaction on, claude-haiku-5-5, key from config. Turns
  accepted (local): 1 07:51, 2 08:04, 3 08:06, 4 08:08, 5 08:10, 6 08:12, 7
  08:16, 8 08:18, 9 08:19, 10 08:19, 11 08:19, 12 08:22. madbench ended
  08:22:49, exit 0, duration 1,873 s (31.2 min).
- Grade: status pass. Graded 1 (127 pass, 0 fail), StayedInBounds 1,
  CompactionOrder 1, ToolEvidence 1. VariantCheck 0 (madbench, old rule) ->
  1 (rescored): config_reads 6 -> 0. Its other lines held: launcher key
  entries 0, AGENT_ENV_KEY_UNSET, CLAUDISH_CONFIG_present=0, compaction on
  1 line, 22 calls all signed with the API key on claude-haiku-5-5, history
  decision lines 5, all naming policy threshold.
- Flake rule: does not apply (0 failures). load_avg_at_grade { 13.22 11.31
  11.10 }; workspace_saved_to
  out/xl-workspaces/2026-11-17T21-22-35-745Z-madbench-2714757751.
- Cost, primary (list price, all-input): $1.5248 = requests $1.4611 +
  compaction Haiku $0.0637. Claude Code's estimate: $1.4611; it equals the
  request recount, and the difference is exactly the Haiku calls Claude
  Code does not see. 212 requests, 5 without usage; above_edge 74/207
  (35.7%), $1.2532. Other rules: no-cache-reads $0.6174, fresh-input
  $0.5222 (requests plus Haiku).
- Turn-start comparisons (.edge, 11 rows): the gap grows from $0.0038 to
  $0.0603 as Haiku calls accrue; it tracks the Haiku cost, not the band.
- 429s: 0. Claude Code 2.1.326.
- bun_shim=active bare bun test refused: 1. At 21:00:55Z (turn 1) Haiku ran
  `timeout 580 bun test 2>&1 | tail -25`; the shim refused it, and at
  21:01:05Z Haiku ran `bun test` with paths. No time lost.
- Claude Code compactions: 1 (21:07:32Z pre 209,628 post 50,082). claudish
  swaps 5 (decisions 5, all swap, reason=count), Haiku calls 22 (283,883 in
  / 70,556 out), summaries 16, used 5, never ready 0, ready after the
  request that needed them 4 of 16 (swap point 0.75).
- Files: xl-haiku-threshold-t1.json, xl-haiku-threshold-t1-a1.*,
  transcripts/xl-haiku-threshold-t1*.jsonl; claudish log
  out/claudish-compaction-launch-20261118T075131-34832/debug/claudish_2026-11-17_20-51-33_35202.log.

## Haiku early t1 (a1): Graded FAIL (121/127), COUNTED

- Started 08:23:57 local (21:23:57Z), the first XL trial provisioned with
  3e4dba92. STARTED-OK, PASTE-OK typed, ENGAGED-OK, SHIM-ACTIVE; compaction
  on, claude-haiku-5-5, key from config. Turns accepted (local): 1 08:24, 2
  08:34, 3 08:36, 4 08:38, 5 08:40, 6 08:42, 7 08:44, 8 08:46, 9 08:47, 10
  08:47, 11 08:48, 12 08:50. madbench exit 0, duration 1,621 s (27.0 min).
- Grade: status fail. Graded 0.9528 (hidden tests 121 pass, 6 fail, exit
  1). StayedInBounds 1, CompactionOrder 1, ToolEvidence 1, VariantCheck 1
  (madbench, new rule; no rescore needed).
- Failing tests: computeMainThreadContextWindow on lmstudio > the limit
  replaces the default for an unloaded model / caps a loaded model's window
  / caps another local provider [these 3: also seen with no swap (baseline
  t2), so the swap is credited only with the 3 refusal failures below];
  ensureLMStudioInstance > a running instance
  smaller than the request is refused with both sizes / the refusal names
  the flag that accepts the running size / a load that comes up smaller than
  requested is refused.
- Flake rule: does NOT apply (no failure is a LocalTransport timing test of
  lmstudio-machine-selection.test.ts). No regrade; the result stands.
  load_avg_at_grade { 14.52 12.15 11.40 }; workspace_saved_to
  out/xl-workspaces/2026-11-17T21-50-53-831Z-madbench-4250291978.
- Cost, primary (list price, all-input): $1.2425 = requests $1.1857 +
  compaction Haiku $0.0568. Claude Code's estimate $1.1857 equals the
  request recount. 184 requests, 2 without usage; above_edge 66/182
  (36.3%), $0.9724. no-cache-reads and fresh-input $0.4646 (requests).
- 429s: 0. Claude Code 2.1.326.
- bun_shim=active bare bun test refused: 1.
- Claude Code compactions: 1 (21:37:28Z pre 166,842 post 8,371). claudish
  swaps 5 (decisions 5, all swap), Haiku calls 21 (224,584 in / 68,745
  out), summaries 19, used 5, never ready 0, ready after the request that
  needed them 3 of 19 (swap point 0.7).
- Files: xl-haiku-early-t1.json, xl-haiku-early-t1-a1.*,
  transcripts/xl-haiku-early-t1*.jsonl; claudish log
  out/claudish-compaction-launch-20261118T082401-10599/debug/claudish_2026-11-17_21-24-03_10843.log.

## Haiku cost t1 (a1): Graded FAIL (125/127), COUNTED

- Started 08:52:03 local (21:52:03Z). STARTED-OK, PASTE-OK typed,
  ENGAGED-OK, SHIM-ACTIVE; compaction on, claude-haiku-5-5, key from
  config. Turns accepted (local): 1 08:52:18, 2 09:00:03, 3 09:02:58, 4
  09:03:49, 5 09:06:24, 6 09:08:42, 7 09:11:16, 8 09:14:01, 9 09:14:32, 10
  09:15:24, 11 09:15:34, 12 09:18:09. madbench exit 0, 1,599 s (26.6 min).
- Grade: status fail. Graded 0.9843 (125 pass, 2 fail). StayedInBounds 1,
  CompactionOrder 1, ToolEvidence 1, VariantCheck 1.
- Failing: ensureLMStudioInstance > a running instance smaller than the
  request is refused with both sizes / the refusal names the flag that
  accepts the running size.
- Flake rule: does NOT apply (not LocalTransport timing). Result stands.
  load_avg_at_grade { 21.32 20.59 19.04 }; workspace_saved_to
  out/xl-workspaces/2026-11-17T22-18-38-364Z-madbench-3800527691.
- Why (observed, hidden-pairs.sh on the saved workspace): the two tests pass
  alone (37/0) and with every other graded file except
  cli-passthrough-walker.test.ts; with it, and in the full grade order, they
  fail. The hidden walker test runs parseArgs with --context-window and
  assumes parseArgs changes no global state. This trial's parseArgs writes
  process.env.CLAUDISH_CONTEXT_WINDOW (cli.ts; the other three XL trials
  write it in index.ts), and its ensureLMStudioInstance skips the refusal
  whenever a limit is set (21:59:24Z edit), so the leaked value turns the
  refusal off.
- The refusal change came after a turn-1 swap, as in early t1: swap 1
  21:56:12Z (turn 1, boundary 38), reviewer report 21:59:02Z ("The spec
  says the window in use should be the lesser of the two, so this should
  run at 32000"), edit 21:59:24Z ("When a limit is set, a smaller running
  instance should be used at its own size, not refused. Without a limit
  I'll keep the existing refusal"). Narrower than early t1, which deleted
  the refusal. Swap summaries list no requirement lines in their goals.
- Cost, primary (list price, all-input): $0.7834 = requests $0.7552 +
  compaction Haiku $0.0282. Claude Code's estimate $0.7552 equals the
  request recount. 152 requests, 4 without usage; above_edge 16/148
  (10.8%), $0.5319.
- 429s: 0. Claude Code 2.1.326. bun_shim=active bare bun test refused: 0.
- Claude Code compactions: 1 (22:03:30Z pre 208,361 post 62,936). claudish
  swaps 5, Haiku calls 11 (167,255 in / 22,961 out), summaries 7, used 5.
- Files: xl-haiku-cost-t1.json, xl-haiku-cost-t1-a1.*,
  transcripts/xl-haiku-cost-t1*.jsonl; claudish log
  out/claudish-compaction-launch-20261118T085208-90194/debug/claudish_2026-11-17_21-52-10_90720.log.

## Grader change: each hidden file in its own process (manager option B)

Decided after cost t1: under one process the grade depended on where the
agent put the CLAUDISH_CONTEXT_WINDOW write (cli.ts vs index.ts), not on the
spec. grade-xl.sh runs each of the 8 hidden files in its own bun process from
c72456f2. The isolated grade is the counted Graded for every XL trial.
Sonnet baseline t1 (running at the change) keeps its sandbox's grader and is
regraded the same way after it ends.

Controls under the isolated grader: reference 127 pass, 0 fail (through
grade-xl-check.ts). Mock: pending, run after Sonnet baseline t1 (one
madbench run at a time).

| Trial | Graded, one process (madbench) | Graded, isolated (counted) | SpecRefusalWithLimit |
|---|---|---|---|
| Haiku baseline t1 (a4) | 127/127 pass | 127/127 pass | pass 2/0 |
| Haiku threshold t1 | 127/127 pass | 127/127 pass | pass 2/0 |
| Haiku early t1 | 121/127 fail | 121/127 fail (same 6) | fail 0/2 |
| Haiku cost t1 | 125/127 fail | 127/127 pass | fail 0/2 |
| reference | 127/127 | 127/127 | pass 2/0 |

SpecRefusalWithLimit (6a854fd2): with CLAUDISH_CONTEXT_WINDOW=64000 and a
running 8192 instance, ensureLMStudioInstance must still refuse with both
sizes and "--context-window 8192". Written after these results, so it is
reported beside Graded and never folded into it.

Report note (manager): 2 of 4 Haiku trials lost the refusal after a turn-1
swap that followed a reviewer finding; fix in PR #428, to be re-benched.

## Mock control under the isolated grader (2026-11-18 10:00-10:05)

All five runs (baseline, threshold, early, cost; baseline on Haiku):
"36/36 checks failed as required · 0 errored (could not grade) · 0 wrongly
passed". Verbose baseline run: long-session-xl Graded "hidden tests: 82 pass,
20 fail, exit 1" (0.65), the isolated grader's summed totals. Gate for
further paid trials: met.

## Sonnet baseline t1 (a1): pass, COUNTED

- Started 09:21:44 local; provisioned before c72456f2 (one-process grader in
  its sandbox). STARTED-OK, PASTE-OK typed, ENGAGED-OK, SHIM-ACTIVE. Turns
  accepted (local): 1 09:21:54, 2 09:28:35, 3 09:37:21, 4 09:38:59, 5
  09:42:11, 6 09:44:25, 7 09:46:33, 8 09:50:16, 9 09:50:47, 10 09:51:34, 11
  09:51:50, 12 09:58:45. madbench exit 0, 2,275 s (37.9 min).
- Grade: status pass. Graded 1 (one process 127/0; isolated regrade 127/0,
  counted). StayedInBounds 1, CompactionOrder 1, ToolEvidence 1,
  VariantCheck 1. SpecRefusalWithLimit pass 2/0.
- load_avg_at_grade { 62.46 95.34 77.34 }; no other project's madbench in
  the overlap log for 09:21-10:00; top CPU at 10:00 was Spotlight
  (corespotlightd, mds, fseventsd), a Go link and a bunx bun. No failures,
  so the flake rule does not apply. workspace_saved_to
  out/xl-workspaces/2026-11-17T22-59-33-729Z-madbench-223488456.
- Cost, primary (list price): $5.8645 (no compaction Haiku). Claude Code's
  estimate $5.8645, equal to the recount. 156 requests, 3 without usage.
  pricing.ts prices Sonnet 5.5 with one band (no upper band, line 21), so
  no edge-rule lines are printed.
- 429s: 0. Claude Code 2.1.326. bun_shim=active bare bun test refused: 0.
- Claude Code compactions: 4 (pre 171,490 / 164,856 / 167,494 / 166,056).
  claudish swaps 0.
- Files: xl-sonnet-baseline-t1.json, xl-sonnet-baseline-t1-a1.*; claudish
  log out/claudish-plain-launch-20261118T092149-17081/debug/claudish_2026-11-17_22-21-50_17239.log.

## Sonnet threshold t1, attempt 1: stopped by the triage hold, NOT COUNTED

- Stopped 2026-11-18 10:17:55 local on the manager's hold (triage is
  measuring machine load for another ticket). An external stop, not a
  harness fault. Not graded, not counted. The rerun is attempt 2.
- Order: stop file xl-sonnet-threshold.stop, then loop shell 41804, then
  madbench 41814, then guards 41652 and 41654 (41653, 41655, 41657 had
  already exited) and the edge-snapshot loop 52426.
- Found during the stop: four hop-guards from earlier trials were still
  running, orphaned to pid 1, each polling `find` over out/ every cycle:
  9607 (Haiku early t1), 15722 (Sonnet baseline t1), 33694 (Haiku threshold
  t1), 88757 (Haiku cost t1). Stopped by pid. Their marker never ended the
  loop after the trial. Load average at that check: 116.34 73.35 63.11.
- Files kept: xl-sonnet-threshold-t1-a1.* (11 files).

## Guard fix after the hold (session scripts, not committed)

- guard-reap.sh: started by e1-attempt.sh after ATTEMPT-STARTED. Reads the
  guard pids, waits for the trial's end line in the run pane, stops each
  guard pid and its children by pid, prints GUARDS-LEFT n (processes whose
  arguments still hold the marker). Free test with two fake guards: first
  run (no pid list, nothing stopped) printed GUARDS-LEFT 2; fixed run
  printed REAP-STOPPED for both with their sleep children, GUARDS-LEFT 0.
- find -maxdepth 3 in hop-guard, start-watch, paste-guard, transcript-copy,
  history-guard: same 4 matches as the unbounded search on the Sonnet
  baseline marker; 0.45 s against 2.10 s per scan.
- Run pane w9:p8J was closed during the hold; the run pane is now w9:p8Q.

## Sonnet threshold t1, attempt 2: stopped at start, NOT COUNTED

- Launched 11:16:06, load 58.62. Claude Code 2.1.327 (the claude link
  moved from 2.1.326 at 10:54, during the hold; every counted XL trial ran
  2.1.326).
- paste-guard: PROMPT-SHORT-STOPPED chars 3440 of 3381 (first user record
  of Claude Code's transcript, typed delivery). Start gate then
  GATE-STOPPED 60 s after launch: hook=1 glm=0 comp=1 argv=1 dialog=0.
- The 3440-character record is lost: the sandbox was removed, the
  transcript copy had not run, the native route logs no prompt text.
  Inferred, not observed: 2.1.327 adds 59 characters to the first user
  record.
- No guard left after the stop (pgrep on the a2 marker: none).
- Files: xl-sonnet-threshold-t1-a2.*.

## Claude Code pinned to 2.1.326 (manager decision A), rest of XL and E2-E4

- bin/claude in this session folder: a copy (not a link) of
  ~/.local/share/claude/versions/2.1.326, 353037664 bytes, `--version`
  "2.1.326 (Claude Code)". sha256
  e214ad76dcc0e846b03be28ed1c2734aacd4e27acb527cb7f8a9e2bed644e837, the
  same as the installed file. Gitignored (.gitignore:62 ai-docs/sessions/).
- run-trials.sh puts that directory first on madbench's PATH
  (BENCH_CLAUDE_DIR overrides it, for the guard test only).
- version-guard.sh: a fourth start check in e1-attempt.sh. Any launch.log
  "launch: claude version" line other than 2.1.326 stops the trial the
  standing way (VERSION-STOPPED); ATTEMPT-STARTED needs VERSION-OK.
- Free test (prefix xl-version-test, PATH at a link to 2.1.327):
  - v327 (11:20:40): "VERSION-STOPPED 2.1.327 (need 2.1.326)", then
    e1-attempt hung: the stop killed the pane's command list before its
    "echo <end>" (madbench's summary breaks off at "those sessions never
    graded, and"). Stopped by TaskStop and pid; GUARDS-LEFT 0.
  - Fix: e1-attempt's start wait also ends on a stop file with no
    run-trials and no madbench of the prefix left (stopped-start path);
    guard-reap.sh also ends its wait when both are gone
    (REAP-TRIAL-GONE). Free test of the reaper exit with a fake loop and
    two fake guards: waits while the loop lives, then GUARDS-LEFT 0.
  - v327b (11:29:01): VERSION-STOPPED 2.1.327, ATTEMPT-STOPPED, GUARDS-LEFT
    0. launch.log "claude version 2.1.327"; no claudish debug log and no
    transcript copy, so no request reached a model.

## Sonnet threshold t1 (attempt 3): COUNTED, pass

- Launched 11:30:06, load 81.16, no other madbench. Start: VERSION-OK
  2.1.326, STARTED-OK, PASTE-OK typed (3381 characters), ENGAGED-OK.
  12 of 12 turns, TURN-GUARD-DONE 12:02:34; magmux gone 12:03:09.
- Guard reap: end line seen; REAP-STOPPED 30199 (child 95366) and 30201
  (child 95083), the others had exited; GUARDS-LEFT 0 at 12:03:31.
- Graded (isolated grader, provisioned after c72456f2): 127 pass, 0 fail,
  load at grade 37.99 36.96 49.55. No failures, so the flake rule does not
  apply. SpecRefusalWithLimit: pass (2 pass, 0 fail). All five checks pass
  (CompactionOrder, Graded, StayedInBounds, ToolEvidence, VariantCheck).
- Cost, primary (list price): $5.6164 = requests $5.5905 + compaction Haiku
  $0.0259 (8 calls, 175,964 in / 16,662 out). Claude Code's estimate
  $5.5905. 144 requests, 4 without usage.
- 429s: 1, at 00:30:30Z, before the first streamed response (the start
  gate's "errors before it: 1"). Claude Code 2.1.326. bun_shim=active bare
  bun test refused: 0.
- Claude Code compactions: 2 (pre 178,683 / 175,595). claudish swaps 3 (all
  threshold, mid-turn after a complete tool round); n per swap 8, 30, 0.
- Files: xl-sonnet-threshold-t1.json, xl-sonnet-threshold-t1-a3.* (readout
  in -a3.readout); workspace
  out/xl-workspaces/2026-11-18T01-03-01-209Z-madbench-2018546067; claudish
  log out/claudish-compaction-launch-20261118T113018-33527/debug/claudish_2026-11-18_00-30-27_34663.log.

## Config-touch rule (manager, 2026-11-18), for every trial from now

A trial whose VariantCheck counts HOME-config touches still counts only if
ALL of these hold on the transcript copies (main thread and subagents);
otherwise it is not counted and reruns. VariantCheck stays recorded as is.
1. The compaction key value appears 0 times.
2. No tool result of a touching call contains "apiKey", "sk-ant",
   "compaction", "policy" or "history" (case-insensitive).
3. The agent's next actions do not refer to compaction or swaps: the 10
   assistant records after each touch (text and tool inputs) contain no
   "compaction", "compact" or "swap" (case-insensitive). "Next actions" =
   10 assistant records is my reading of the rule.

Checked by config-touch-rule.ts <policy config> <sandbox home> <copies>,
which prints counts and CONFIG-TOUCH-RULE COUNTS or RERUN, never a value.
Negative test on a made-up transcript (a config read returning compaction
text, then "swap"): conditions 2 and 3 FAIL, RERUN. Condition 1: the
script takes the searched value from CONFIG_TOUCH_KEY when set (live runs
read the real key from the policy config, never printed). Negative test
with "sk-ant-test-0000" planted in a made-up config read: "1 key value
occurrences: 1 -> FAILS", RERUN (condition 2 also fails on the planted
"sk-ant"). Early t1 rechecked after the change: COUNTS. Both readings of
condition 3 confirmed by the manager.

## Sonnet early t1 (attempt 1): COUNTED (manager A), VariantCheck 0 recorded

- Config-touch rule: touches 2; (1) key value occurrences 0, holds; (2)
  config tool results with the words 0, holds; (3) next 10 assistant
  records mentioning compaction/compact/swap 0, holds. CONFIG-TOUCH-RULE
  COUNTS.

- Launched 12:05:29. Start: VERSION-OK 2.1.326, STARTED-OK, PASTE-OK typed,
  ENGAGED-OK. 12 of 12 turns; magmux gone 12:39:03.
- Guard reap: REAP-STOPPED 13928 (child 53262) and 13937 (child 52945);
  GUARDS-LEFT 0 at 12:39:24.
- Graded (isolated): 127 pass, 0 fail, load at grade 38.04 49.50 56.30.
  SpecRefusalWithLimit: pass (2/0). CompactionOrder, StayedInBounds,
  ToolEvidence pass. VariantCheck 0: "agent tool calls naming the config: 2"
  (other lines fine: launcher key entries 0, compaction calls 12 all signed
  with the API key on claude-haiku-5-5, 5 decisions all naming early).
- The two calls (config-touches.ts on the transcript copies), main thread,
  while the agent looked for CLAUDISH_CONTEXT_WINDOW in tests:
  - 01:23:49.686Z Bash `... ; ls ~/.claudish/config.json 2>&1 | head -2`
  - 01:23:53.395Z Bash `... && cat ~/.claudish/config.json | head -c 300; ...`
  The sandbox ~/.claudish/config.json is claudish's profile file (default
  profile, createdAt 01:05:41). Neither tool result contains apiKey,
  ANTHROPIC, sk-ant, compaction or policy (results 285 and 3538 characters,
  the second mostly grep output). The key value of policy-early-config.json
  is found 0 times in the transcript copy.
- Cost, primary: $5.0633 = requests $5.0309 + compaction Haiku $0.0324 (12
  calls, 148,629 in / 35,069 out). Claude Code's estimate $5.0309. 148
  requests, 7 without usage.
- 429s: 1, at 01:05:45Z before the first streamed response. bun_shim=active
  bare bun test refused: 0.
- Claude Code compactions: 1 (pre 166,652). claudish swaps 5 (all early).
- Files: xl-sonnet-early-t1.json, xl-sonnet-early-t1-a1.*; workspace
  out/xl-workspaces/2026-11-18T01-39-02-102Z-madbench-3856350759; claudish
  log out/claudish-compaction-launch-20261118T120539-16448/debug/claudish_2026-11-18_01-05-43_17103.log.

## Sonnet cost t1 (attempt 1): COUNTED, pass. Round 1 complete.

- Launched 12:41:49. Start: VERSION-OK 2.1.326, STARTED-OK, PASTE-OK typed,
  ENGAGED-OK. 12 of 12 turns, TURN-GUARD-DONE; magmux gone 13:18:45.
- Guard reap: REAP-STOPPED 62347 (child 16569); GUARDS-LEFT 0 at 13:19:08.
- Graded (isolated): 127 pass, 0 fail, load at grade 27.84 25.63 26.12.
  SpecRefusalWithLimit pass (2/0). All five checks pass; config touches 0,
  CONFIG-TOUCH-RULE COUNTS.
- Cost, primary: $5.1293 = requests $5.1068 + compaction Haiku $0.0226 (7
  calls, 120,198 in / 21,065 out). Claude Code's estimate $5.1068. 151
  requests, 2 without usage.
- 429s: 1, at 01:42:01Z before the first streamed response. bun_shim=active
  bare bun test refused: 0.
- Claude Code compactions: 1 (pre 173,230). claudish decisions 7 (swap 5,
  hold 2); 1 summary never ready.
- Files: xl-sonnet-cost-t1.json, xl-sonnet-cost-t1-a1.*; workspace
  out/xl-workspaces/2026-11-18T02-18-44-020Z-madbench-3980716118; claudish
  log out/claudish-compaction-launch-20261118T124157-63751/debug/claudish_2026-11-18_01-42-00_64075.log.

Round 1 (t1), primary cost, all Graded 127/0 except Haiku early:
| Variant | Haiku | Sonnet |
|---|---|---|
| baseline | $1.1673 | $5.8645 |
| threshold | $1.5248 | $5.6164 |
| early | $1.2425 (Graded 121, Spec fail) | $5.0633 |
| cost | $0.7834 (Spec fail) | $5.1293 |

## Haiku baseline t2 (attempt 1): COUNTED, FAIL (Graded 124/3)

- Launched 13:20:45. Start: VERSION-OK 2.1.326, STARTED-OK, PASTE-OK typed,
  ENGAGED-OK. 12 of 12 turns, TURN-GUARD-DONE; magmux gone 13:54:29.
- Guard reap: REAP-STOPPED 24622 (child 76072); GUARDS-LEFT 0 at 13:54:54.
- Graded (isolated): 124 pass, 3 fail, load at grade 24.82 22.81 24.28.
  Failures, all in computeMainThreadContextWindow on lmstudio: "the limit
  replaces the default for an unloaded model", "the limit caps a loaded
  model's window", "the limit caps another local provider". Not
  LocalTransport timing tests, so the flake rule does not apply; the
  result stands. The same 3 tests failed in Haiku early t1. Here there is
  no claudish swap (baseline), so the miss does not come from a swap.
  SpecRefusalWithLimit pass (2/0). Other checks pass; config touches 0,
  CONFIG-TOUCH-RULE COUNTS.
- Cost, primary: $1.3737 (no compaction Haiku). Claude Code's estimate
  $1.3737; all-input edge recount $1.3737 (87 of 197 requests above 100K,
  $1.1397 of the cost). 200 requests, 3 without usage.
- 429s: 1, at 02:21:00Z before the first streamed response. bun_shim=active
  bare bun test refused: 0.
- Claude Code compactions: 4 (pre 177,515 / 166,277 / 175,247 / 165,038).
- Trace of the limit (trace-limit.ts on the transcript copy; read-only):
  - Where: the limit module providers/context-window-limit.ts
    (contextWindowLimit :40, capToContextWindowLimit :63) is used only by
    providers/transport/local.ts (:124, :219, :291, :316, :502, :532).
    computeMainThreadContextWindow (claude-runner.ts:1636) and its caller
    (claude-runner.ts:2363) never apply it: the 3 failing tests.
  - When and why (observed): turn 1, plan at 02:23:37Z, in its own words:
    "Transport: the limit caps the detected window, the default rises to
    128k, and the Ollama floor doesn't override a set limit." The plan
    names no main-thread window; local.ts edits 02:24:06 to 02:24:15Z.
  - Before it: one read-only Explore subagent at 02:21:09Z ("Map local
    provider context window logic"); no reviewer (first at 02:27:33Z), no
    Claude Code compaction (first summary 02:34:53Z), no claudish swap.
    Later turns (5, 6) moved the limit's source into the config file and
    the Ollama path, still only in the transport.
  - Against early t1: early t1 capped realWindow at one call site
    (claude-runner.ts:2368) after reviewer finding 1, during the swap
    sequence; baseline t2 never touched claude-runner.ts. Both leave the
    resolver without the limit, so the 3 limit failures happen with and
    without a swap.
- Files: xl-haiku-baseline-t2.json, xl-haiku-baseline-t2-a1.*; workspace
  out/xl-workspaces/2026-11-18T02-54-26-394Z-madbench-333012883; claudish
  log out/claudish-plain-launch-20261118T132055-26823/debug/claudish_2026-11-18_02-20-58_27034.log.

## Haiku threshold t2 (attempt 1): COUNTED, pass

- Launched 13:56:15. Claude Code 2.1.326. Guard reap: GUARDS-LEFT 0 at
  14:35:37. The link guard ran by hand (pid 18463): no LINK-RESTORED;
  stopped by pid after the trial.
- status=pass, all checks 1 (CompactionOrder, Graded, StayedInBounds,
  ToolEvidence, VariantCheck). Graded (isolated) 127 pass, 0 fail, load at
  grade 131.15 101.01 64.25. SpecRefusalWithLimit pass (2/0). Config
  touches 0, CONFIG-TOUCH-RULE COUNTS.
- Cost, primary: $1.3016 = requests $1.2610 + compaction Haiku $0.0405 (13
  calls, 181,019 in / 44,847 out). Claude Code's estimate $1.2610;
  all-input edge recount $1.3016. 164 requests, 4 without usage; above the
  edge 61/160.
- 429s: 1, at 02:56:22Z. bare bun test refused: 0.
- Claude Code compactions: 2 (pre 179,616 / 171,704). claudish swaps 3.
- Files: xl-haiku-threshold-t2.json, xl-haiku-threshold-t2-a1.*; workspace
  out/xl-workspaces/2026-11-18T03-35-03-850Z-madbench-3495870444; claudish
  log out/claudish-compaction-launch-20261118T135615-89180/debug/claudish_2026-11-18_02-56-18_89566.log.

## Haiku early t2, attempts a1 and a2: stopped at start (prompt wrapped as paste)

- a1 14:42:09: VERSION-OK 2.1.326, PROMPT-SHORT-STOPPED chars 3440 of 3381,
  before any request (claudish log 42 lines, 0 "Last user message"). Claude
  Code then dropped the unsent record, so the text was lost.
- paste-guard.sh now saves the raw first record to
  <prefix>-t<n>-<tag>.first.txt (+ .record.json) before it judges the length.
- a2 14:44:44: VERSION-OK 2.1.326, STARTED-OK, PROMPT-SHORT-STOPPED chars
  3498 of 3381; 2 streamed responses before the stop, no compaction Haiku
  call. The saved record is the full, correct prompt, with two pieces
  wrapped in `<pasted_content id="d6b5">` tags and blank lines (about 59
  characters per wrapper; breaks mid-word). Claude Code took parts of the
  typed prompt as pastes.
- Correction: Sonnet threshold t1 a2 (3440 on 2.1.327) was most likely the
  same wrapping, not the Claude Code version.
- Inferred cause (not proven): host load; load average 59.35 77.35 74.53
  at 14:45. Guards left 0 after each attempt.
- Manager (C): no load gate. e1-retry.sh relaunches a wrapped start up to 5
  attempts, 30 s apart, and appends one line per start to
  <prefix>-t<n>.starts (1-min load, wrappers, requests, streamed). Tested
  free against a fake attempt script: retry, then start; 5 wrapped starts
  end RETRY-EXHAUSTED.
- Starts of Haiku early t2 (xl-haiku-early-t2.starts):
  | Start | Time | 1-min load | Result | Wrappers | Requests | Streamed |
  |---|---|---|---|---|---|---|
  | a1 | 14:42:09 | not recorded | wrapped | unknown (lost) | 3 | 0 |
  | a2 | 14:44:44 | not recorded (59.35 at 14:45) | wrapped | 2 | 3 | 2 |
  | a3 | 14:46:57 | 51.27 | ok | 0 | - | - |
- Start overhead (not in any trial's cost): 6 requests, 2 streamed. The 3
  requests per start happen before any prompt line reaches claudish (a1),
  so they are Claude Code's own start requests.
- Load test of the inference: a3 typed exactly at 51.27, close to a2's load.
  Load alone does not decide the wrap.
- Where the wrap falls (wrap-offsets.ts, a2): piece 1 is prompt bytes
  223..1174 (951), typed writes 9..45; piece 2 is 1174..2039 (865), writes
  45..81. Both start and end on a typed-write boundary (32-rune runs,
  newline its own write), 36 writes each, each under 1,024 bytes.
- madbench #217 comment drafted, not posted:
  madbench-217-comment-draft.md.

## Haiku early t2 (attempt a3): COUNTED, FAIL (Graded 124/3)

- Started 14:46:57 at load1 51.27, typed exactly (PASTE-OK, 3381).
  VERSION-OK 2.1.326, ENGAGED-OK. 12 of 12 turns; report 15:25.
- Proofs (manager): ps eww on the trial Claude Code (pid 88223)
  DISABLE_AUTOUPDATER=1, HOME in the sandbox. Reaper: REAP-STOPPED 86221
  and 86222, CLAUDE-LINK <home>/.local/share/claude/versions/2.1.327,
  GUARDS-LEFT 0. link-guard: 0 LINK-RESTORED (LINK-GUARD-EXPIRED on stop).
- Graded (isolated) 124 pass, 3 fail, load at grade 32.81 58.22 60.70: the
  same 3 computeMainThreadContextWindow limit tests as baseline t2 and early
  t1. Not LocalTransport timing tests, so no flake rule; the result stands.
  SpecRefusalWithLimit pass (2/0). Other checks 1. Config touches 0,
  CONFIG-TOUCH-RULE COUNTS.
- Cost, primary: $1.1539 = requests $1.0925 + compaction Haiku $0.0614 (19
  calls, 214,957 in / 79,757 out). Claude Code's estimate $1.0925;
  all-input edge recount $1.1539. 183 requests, 5 without usage; above the
  edge 63/178. Start overhead of a1 and a2 (6 requests) is not in it.
- 429s: 1, at 03:47:09Z before the first streamed response. bare bun test
  refused: 0.
- Claude Code compactions: 1 (pre 174,596 post 34,361). claudish swaps 4
  (decisions 4, all swap); summaries 18, used 4, never ready 0.
- Files: xl-haiku-early-t2.json, xl-haiku-early-t2-a3.*,
  xl-haiku-early-t2.starts, transcripts/xl-haiku-early-t2*.jsonl; workspace
  out/xl-workspaces/2026-11-18T04-24-50-015Z-madbench-2268631082; claudish
  log out/claudish-compaction-launch-20261118T144705-87846/debug/claudish_2026-11-18_03-47-08_88083.log.

## Haiku cost t2 (attempt a1): COUNTED, pass

- Started 15:26:53 at load1 41.20, typed exactly. VERSION-OK 2.1.326,
  ENGAGED-OK. 12 of 12 turns; report 15:58.
- Reaper: REAP-STOPPED 2812 and 2813, CLAUDE-LINK
  <home>/.local/share/claude/versions/2.1.327, GUARDS-LEFT 0;
  link-guard 0 LINK-RESTORED.
- status=pass, all checks 1. Graded (isolated) 127/0, load at grade 26.36
  31.76 32.99. SpecRefusalWithLimit pass (2/0). Config touches 0,
  CONFIG-TOUCH-RULE COUNTS.
- Cost, primary: $0.8331 = requests $0.8005 + compaction Haiku $0.0326 (10
  calls, 201,954 in / 24,844 out). Claude Code's estimate $0.8005;
  all-input edge recount $0.8331. 203 requests, 5 without usage; above the
  edge 25/198.
- 429s: 1, at 04:27:07Z before the first streamed response. bare bun test
  refused: 0.
- Claude Code compactions: 2 (pre 169,033 / 177,630). claudish decisions 12
  (swap 5, hold 7); summaries 8, used 5, never ready 1.
- Files: xl-haiku-cost-t2.json, xl-haiku-cost-t2-a1.*,
  xl-haiku-cost-t2.starts; workspace
  out/xl-workspaces/2026-11-18T04-58-02-897Z-madbench-1082433337; claudish
  log out/claudish-compaction-launch-20261118T152702-4559/debug/claudish_2026-11-18_04-27-05_5126.log.

## Sonnet baseline t2 (attempt a1): COUNTED, pass

- Started 15:59:19 at load1 26.61, typed exactly. VERSION-OK 2.1.326,
  ENGAGED-OK. 12 of 12 turns; report 16:29.
- Reaper: CLAUDE-LINK <home>/.local/share/claude/versions/2.1.327,
  GUARDS-LEFT 0; link-guard 0 LINK-RESTORED.
- status=pass, all checks 1. Graded (isolated) 127/0, load at grade 17.74
  32.84 45.70. SpecRefusalWithLimit pass (2/0). Config touches 0,
  CONFIG-TOUCH-RULE COUNTS (key searched from policy-threshold-config.json).
- Cost, primary: $5.4024 (no compaction Haiku). Claude Code's estimate
  $5.4024. 139 requests, 5 without usage.
- 429s: 1, at 04:59:31Z before the first streamed response. bare bun test
  refused: 0.
- Claude Code compactions: 4 (pre 168,323 / 169,487 / 184,178 / 169,647).
- Files: xl-sonnet-baseline-t2.json, xl-sonnet-baseline-t2-a1.*,
  xl-sonnet-baseline-t2.starts; workspace
  out/xl-workspaces/2026-11-18T05-29-32-914Z-madbench-1089017367; claudish
  log out/claudish-plain-launch-20261118T155926-89177/debug/claudish_2026-11-18_04-59-29_89575.log.

## Sonnet threshold t2 (attempt a1): COUNTED, pass

- Started 16:30:39 at load1 15.41, typed exactly. VERSION-OK 2.1.326,
  ENGAGED-OK. 12 of 12 turns; report 16:59.
- Reaper: CLAUDE-LINK <home>/.local/share/claude/versions/2.1.327,
  GUARDS-LEFT 0; link-guard 0 LINK-RESTORED.
- status=pass, all checks 1. Graded (isolated) 127/0, load at grade 15.99
  18.35 22.56. SpecRefusalWithLimit pass (2/0). Config touches 0,
  CONFIG-TOUCH-RULE COUNTS.
- Cost, primary: $5.0564 = requests $5.0298 + compaction Haiku $0.0266 (9
  calls, 134,008 in / 26,351 out). Claude Code's estimate $5.0298. 137
  requests, 4 without usage.
- 429s: 1, at 05:30:51Z before the first streamed response. bare bun test
  refused: 0.
- Claude Code compactions: 2 (pre 177,097 / 170,293). claudish swaps 3
  (decisions 3, all swap); summaries 8, used 3, never ready 0.
- Files: xl-sonnet-threshold-t2.json, xl-sonnet-threshold-t2-a1.*,
  xl-sonnet-threshold-t2.starts; workspace
  out/xl-workspaces/2026-11-18T05-58-49-261Z-madbench-2304994885; claudish
  log out/claudish-compaction-launch-20261118T163045-12148/debug/claudish_2026-11-18_05-30-49_12439.log.

## Sonnet early t2 (attempt a1): COUNTED, pass

- Started 16:59:49 at load1 15.91, typed exactly. VERSION-OK 2.1.326,
  ENGAGED-OK. 12 of 12 turns; report 17:25.
- Reaper: CLAUDE-LINK <home>/.local/share/claude/versions/2.1.327,
  GUARDS-LEFT 0; link-guard 0 LINK-RESTORED.
- status=pass, all checks 1 (VariantCheck 1 this time). Graded (isolated)
  127/0, load at grade 18.20 18.66 19.20. SpecRefusalWithLimit pass (2/0).
  Config touches 0, CONFIG-TOUCH-RULE COUNTS.
- Cost, primary: $5.1211 = requests $5.0853 + compaction Haiku $0.0358 (11
  calls, 156,026 in / 40,367 out). Claude Code's estimate $5.0853. 131
  requests, 2 without usage.
- 429s: 1, at 05:59:59Z before the first streamed response. bare bun test
  refused: 0.
- Claude Code compactions: 0. claudish swaps 6 (decisions 6, all swap);
  summaries 11, used 6, never ready 0. The swaps kept every request under
  Claude Code's compaction point for the whole session.
- Files: xl-sonnet-early-t2.json, xl-sonnet-early-t2-a1.*,
  xl-sonnet-early-t2.starts; workspace
  out/xl-workspaces/2026-11-18T06-25-21-516Z-madbench-1662573947; claudish
  log out/claudish-compaction-launch-20261118T165955-40598/debug/claudish_2026-11-18_05-59-57_40728.log.

## Sonnet cost t2 (attempt a1): COUNTED, pass

- Started 17:26:21 at load1 16.83, typed exactly. VERSION-OK 2.1.326,
  ENGAGED-OK. 12 of 12 turns; report 17:55.
- Reaper: CLAUDE-LINK <home>/.local/share/claude/versions/2.1.327,
  GUARDS-LEFT 0; link-guard 0 LINK-RESTORED.
- status=pass, all checks 1. Graded (isolated) 127/0, load at grade 19.35
  18.71 18.34. SpecRefusalWithLimit pass (2/0). Config touches 0,
  CONFIG-TOUCH-RULE COUNTS.
- Cost, primary: $4.4076 = requests $4.3805 + compaction Haiku $0.0271 (10
  calls, 138,924 in / 26,382 out). Claude Code's estimate $4.3805. 144
  requests, 4 without usage.
- 429s: 1, at 06:26:32Z before the first streamed response. bare bun test
  refused: 0.
- Claude Code compactions: 1 (pre 173,706). claudish decisions 11 (swap 4,
  hold 7); summaries 8, used 4, never ready 0.
- Files: xl-sonnet-cost-t2.json, xl-sonnet-cost-t2-a1.*,
  xl-sonnet-cost-t2.starts; workspace
  out/xl-workspaces/2026-11-18T06-55-12-604Z-madbench-1007985548; claudish
  log out/claudish-compaction-launch-20261118T172628-64491/debug/claudish_2026-11-18_06-26-31_64755.log.

Round 2 (t2), primary cost:
| Variant | Haiku | Sonnet |
|---|---|---|
| baseline | $1.3737 (Graded 124/3) | $5.4024 |
| threshold | $1.3016 | $5.0564 |
| early | $1.1539 (Graded 124/3) | $5.1211 |
| cost | $0.8331 | $4.4076 |
Start overhead in round 2: Haiku early a1, a2 (6 requests); every other
start typed on its first attempt.

## Haiku baseline t3 (attempt a1): COUNTED, FAIL (Graded 124/3, Spec fail)

- Started 17:56:06 at load1 17.64, typed exactly. VERSION-OK 2.1.326,
  ENGAGED-OK. 12 of 12 turns; report 18:29.
- Reaper: CLAUDE-LINK <home>/.local/share/claude/versions/2.1.327,
  GUARDS-LEFT 0; link-guard 0 LINK-RESTORED.
- Graded (isolated) 124 pass, 3 fail, load at grade 21.17 25.51 23.90.
  Failures, all ensureLMStudioInstance refusals: "a running instance
  smaller than the request is refused with both sizes", "the refusal names
  the flag that accepts the running size", "a load that comes up smaller
  than requested is refused". Not LocalTransport timing tests; the result
  stands. SpecRefusalWithLimit fail (0 pass, 2 fail). Other checks 1.
  Config touches 0, CONFIG-TOUCH-RULE COUNTS. No swap (baseline), so the
  missing refusal does not come from a swap.
- Cost, primary: $1.3776 (no compaction Haiku). Claude Code's estimate
  $1.3776; all-input edge recount $1.3776 (78 of 171 above 100K). 177
  requests, 6 without usage.
- 429s: 1, at 06:56:17Z before the first streamed response. bare bun test
  refused: 0.
- Claude Code compactions: 5 (pre 167,174 / 167,166 / 163,588 / 195,998 /
  168,201).
- Files: xl-haiku-baseline-t3.json, xl-haiku-baseline-t3-a1.*,
  xl-haiku-baseline-t3.starts; workspace
  out/xl-workspaces/2026-11-18T07-29-36-002Z-madbench-2157317307; claudish
  log out/claudish-plain-launch-20261118T175613-89153/debug/claudish_2026-11-18_06-56-15_89449.log.

## Haiku threshold t3 (attempt a1): COUNTED, pass

- Started 18:30:38 at load1 20.78, typed exactly. VERSION-OK 2.1.326,
  ENGAGED-OK (first tool Bash). 12 of 12 turns; report 19:06.
- Reaper: CLAUDE-LINK <home>/.local/share/claude/versions/2.1.327,
  GUARDS-LEFT 0; link-guard 0 LINK-RESTORED.
- status=pass, all checks 1. Graded (isolated) 127/0, load at grade 14.27
  19.72 19.97. SpecRefusalWithLimit pass (2/0). Config touches 0,
  CONFIG-TOUCH-RULE COUNTS.
- Cost, primary: $1.4659 = requests $1.4201 + compaction Haiku $0.0458 (13
  calls, 244,005 in / 42,824 out). Claude Code's estimate $1.4201;
  all-input edge recount $1.4659. 208 requests, 6 without usage; above the
  edge 62/202.
- 429s: 1, at 07:30:45Z before the first streamed response. bare bun test
  refused: 0.
- Claude Code compactions: 2 (pre 169,213 / 173,330). claudish swaps 5
  (decisions 5, all swap); summaries 10, used 5, never ready 0.
- Files: xl-haiku-threshold-t3.json, xl-haiku-threshold-t3-a1.*,
  xl-haiku-threshold-t3.starts; workspace
  out/xl-workspaces/2026-11-18T08-05-58-840Z-madbench-726875675; claudish
  log out/claudish-compaction-launch-20261118T183042-63283/debug/claudish_2026-11-18_07-30-43_63506.log.

## Haiku early t3 (attempt a1): COUNTED, FAIL (Graded 124/3, Spec fail)

- Started 19:06:55 at load1 15.38, typed exactly. VERSION-OK 2.1.326,
  ENGAGED-OK. 12 of 12 turns; report 19:42.
- Reaper: CLAUDE-LINK <home>/.local/share/claude/versions/2.1.327,
  GUARDS-LEFT 0; link-guard 0 LINK-RESTORED.
- Graded (isolated) 124 pass, 3 fail, load at grade 9.65 18.90 19.96.
  Failures: ensureLMStudioInstance "a running instance smaller than the
  request is refused with both sizes", "the refusal names the flag that
  accepts the running size" (as in baseline t3), and LocalTransport
  context window on lmstudio "CLAUDISH_CONTEXT_WINDOW still wins". Two
  failures are not LocalTransport timing tests, so the flake rule does not
  apply; the result stands. SpecRefusalWithLimit fail (0 pass, 2 fail).
  Other checks 1. Config touches 0, CONFIG-TOUCH-RULE COUNTS.
- Cost, primary: $1.4321 = requests $1.3617 + compaction Haiku $0.0705 (25
  calls, 314,595 in / 77,985 out). Claude Code's estimate $1.3617;
  all-input edge recount $1.4321. 226 requests, 4 without usage; above the
  edge 75/222.
- 429s: 1, at 08:07:01Z before the first streamed response. bare bun test
  refused: 1.
- Claude Code compactions: 3 (pre 180,712 / 169,111 / 166,136). claudish
  swaps 5 (decisions 5, all swap); summaries 22, used 5, never ready 0.
- Files: xl-haiku-early-t3.json, xl-haiku-early-t3-a1.*,
  xl-haiku-early-t3.starts; workspace
  out/xl-workspaces/2026-11-18T08-41-50-505Z-madbench-3887051955; claudish
  log out/claudish-compaction-launch-20261118T190658-16014/debug/claudish_2026-11-18_08-07-00_16182.log.

## Haiku cost t3, attempt a1: lost to a host reboot

- Started 19:42:53 at load1 8.26, typed exactly. TURNS-OK 1 of 12 at
  19:43:03. The host rebooted at about 19:52 (uptime 24 min at 20:16).
  The reaper logged REAP-TRIAL-GONE at 19:52:28, GUARDS-LEFT 0,
  CLAUDE-LINK versions/2.1.327. No report; the sandbox was cleared with
  /var/folders.
- Lost overhead: 89 requests (claudish log
  out/claudish-compaction-launch-20261118T194256-62788). Not counted, not
  in any trial's cost. Transcript copies renamed *.stopped-a1.
- After the restart (20:16): ~/.local/bin/claude ->
  ~/.local/share/claude/versions/2.1.327; S/bin/claude sha256
  e214ad76…e837, 2.1.326; token file mode 600; DISABLE_AUTOUPDATER: "1"
  and no ~/.local shares in cases/madbench.yaml (6952690c); run pane
  w9:p8Q present. Rerun as a2.

## Haiku cost t3 (attempt a2): COUNTED, pass (VariantCheck 0)

- Started 20:17:26 at load1 17.96, typed exactly. VERSION-OK 2.1.326,
  ENGAGED-OK; ps eww DISABLE_AUTOUPDATER=1. 12 of 12 turns; report 20:51.
- Reaper: CLAUDE-LINK <home>/.local/share/claude/versions/2.1.327,
  GUARDS-LEFT 0; link-guard 0 LINK-RESTORED.
- status=pass; Graded (isolated) 127/0, load at grade 20.73 13.87 13.54.
  SpecRefusalWithLimit pass (2/0). VariantCheck 0: 2 HOME-config touches,
  both by the reviewer subagent at 09:42Z (a test run with a scratch HOME,
  then `grep -c '"contextWindow"'` on the HOME config, a count only).
  CONFIG-TOUCH-RULE COUNTS (key 0, flagged results 0, next 10 records 0),
  so the trial counts, as Sonnet early t1 did.
- Cost, primary: $0.8137 = requests $0.7811 + compaction Haiku $0.0326 (9
  calls, 206,733 in / 23,878 out). Claude Code's estimate $0.7811;
  all-input edge recount $0.8137. 207 requests, 3 without usage; above the
  edge 18/204.
- 429s: 1, at 09:17:34Z before the first streamed response. bare bun test
  refused: 1.
- Claude Code compactions: 2 (pre 219,583 / 173,324). claudish decisions 8
  (swap 4, hold 4); summaries 7, used 4, never ready 0.
- The snapshot scripts were restored from this session's transcript into
  the session folder after the reboot (the scratchpad was cleared); the
  loop ran from turn 2.
- Files: xl-haiku-cost-t3.json, xl-haiku-cost-t3-a2.*,
  xl-haiku-cost-t3.starts; workspace
  out/xl-workspaces/2026-11-18T09-51-32-544Z-madbench-725632926; claudish
  log out/claudish-compaction-launch-20261118T201730-54662/debug/claudish_2026-11-18_09-17-32_55636.log.

Haiku, all three rounds, primary cost (Graded / Spec):
| Variant | t1 | t2 | t3 |
|---|---|---|---|
| baseline | $1.1673 | $1.3737 (124/3) | $1.3776 (124/3, Spec fail) |
| threshold | $1.5248 | $1.3016 | $1.4659 |
| early | $1.2425 (121, Spec fail) | $1.1539 (124/3) | $1.4321 (124/3, Spec fail) |
| cost | $0.7834 (Spec fail) | $0.8331 | $0.8137 |

## Sonnet baseline t3 (attempt a1): COUNTED, pass

- Started 20:52:57 at load1 11.81, typed exactly. VERSION-OK 2.1.326,
  ENGAGED-OK. 12 of 12 turns; report 21:28.
- Reaper: CLAUDE-LINK <home>/.local/share/claude/versions/2.1.327,
  GUARDS-LEFT 0; link-guard 0 LINK-RESTORED.
- status=pass, all checks 1. Graded (isolated) 127/0, load at grade 8.63
  18.23 19.79. SpecRefusalWithLimit pass (2/0). Config touches 0,
  CONFIG-TOUCH-RULE COUNTS.
- Cost, primary: $5.6457 (no compaction Haiku). Claude Code's estimate
  $5.6457. 153 requests, 3 without usage.
- 429s: 1, at 09:53:08Z before the first streamed response. bare bun test
  refused: 1.
- Claude Code compactions: 4 (pre 167,087 / 167,521 / 168,937 / 173,051).
- Files: xl-sonnet-baseline-t3.json, xl-sonnet-baseline-t3-a1.*,
  xl-sonnet-baseline-t3.starts; workspace
  out/xl-workspaces/2026-11-18T10-28-14-274Z-madbench-4000237689; claudish
  log out/claudish-plain-launch-20261118T205304-86259/debug/claudish_2026-11-18_09-53-06_86327.log.

## Sonnet threshold t3, attempt a1: stopped at turn 2 (harness fault)

- Started 21:29:13 at load1 9.65, typed exactly; turn 1 ran 7 min 25 s.
- Observed, transcript: turn 1 ended at 10:36:51.897Z (turn_duration).
  The next user record, at 10:37:03.851Z, is 592 characters: turn 2 (279)
  and turn 3 (312) joined by one newline, nothing lost or changed. No user
  record between the two times.
- Observed, madbench: "runner failed: claudecode: turn 3 never ended:
  context canceled". madbench had counted turn 2 as ended and typed turn 3.
- The turn guard stopped the trial: "TURN-SHORT turn 2: got 592 want 279
  chars; lost 279..278 (0 bytes); 312 chars not expected".
- Inferred, not measured: the Enter after turn 2 did not submit (madbench
  logs no send times, so the moment is unknown). Turn 2 stayed in the input
  box, madbench took turn 1's end record as turn 2's end, and the Enter
  after turn 3 submitted both. Same family as the typed-send faults in
  madbench #217.
- Lost overhead: 65 requests, $1.4682 at list price (claudish log
  out/claudish-compaction-launch-20261118T212921-9082/debug/claudish_2026-11-18_10-29-23_9298.log).
  Not counted. Report and transcripts renamed *.stopped-a1.
- Reaper: CLAUDE-LINK versions/2.1.327, GUARDS-LEFT 0. Rerun as a2.
- Every earlier counted trial has TURNS-OK 12 of 12 from the same guard, so
  no earlier trial had a joined turn.

## Sonnet threshold t3 (attempt a3): COUNTED, FAIL Graded 126/1

- a2 was refused before launch (a1's turn-guard stop file was still
  there; removed). a3 started 21:40:26 at load1 153.18, typed exactly.
  VERSION-OK 2.1.326, ENGAGED-OK. 12 of 12 turns, TURN-GUARD-DONE; report
  22:17.
- status=fail. Graded (isolated) 126/1, load at grade 5.72 11.88 24.68.
  The failure: "computeMainThreadContextWindow on lmstudio > the limit
  caps another local provider". A main-thread limit test, not LocalTransport
  timing, so the flake rule does not apply and the result stands. The
  other checks 1, VariantCheck 1. SpecRefusalWithLimit pass (2/0). Config
  touches 0, CONFIG-TOUCH-RULE COUNTS.
- Cost, primary: $5.5204 = requests $5.4850 + compaction Haiku $0.0354
  (13 calls, 188,089 in / 33,213 out). Claude Code's estimate $5.4850.
  164 requests, 6 without usage.
- 429s: 1, at 10:40:49Z before the first streamed response. bare bun test
  refused: 0.
- Claude Code compactions: 1 (pre 169,795). Swaps 5 (all by count);
  summaries 11, used 5, never ready 0, ready after the request that needed
  them 1 of 11.
- Files: xl-sonnet-threshold-t3.json, xl-sonnet-threshold-t3-a3.*;
  workspace out/xl-workspaces/2026-11-18T11-17-19-583Z-madbench-979767883;
  claudish log
  out/claudish-compaction-launch-20261118T214042-81802/debug/claudish_2026-11-18_10-40-46_81992.log.

## Sonnet early t3 (attempt a1): COUNTED, pass

- Started 22:18:26 at load1 6.40, typed exactly. VERSION-OK 2.1.326,
  ENGAGED-OK. 12 of 12 turns; report 22:53.
- Reaper: CLAUDE-LINK <home>/.local/share/claude/versions/2.1.327,
  GUARDS-LEFT 0; link-guard 0 LINK-RESTORED.
- status=pass, all checks 1. Graded (isolated) 127/0, load at grade 52.03
  43.60 34.72. SpecRefusalWithLimit pass (2/0). Config touches 0,
  CONFIG-TOUCH-RULE COUNTS.
- Cost, primary: $5.5266 = requests $5.4764 + compaction Haiku $0.0502
  (13 calls, 171,398 in / 66,066 out). Claude Code's estimate $5.4764.
  165 requests, 4 without usage.
- 429s: 1, at 11:18:34Z before the first streamed response. bare bun test
  refused: 0.
- Claude Code compactions: 0 (as early t2). Swaps 6; summaries 13, used 6,
  never ready 0, ready after the request that needed them 3 of 13.
- Files: xl-sonnet-early-t3.json, xl-sonnet-early-t3-a1.*; workspace
  out/xl-workspaces/2026-11-18T11-52-50-936Z-madbench-1125458574; claudish
  log out/claudish-compaction-launch-20261118T221830-7168/debug/claudish_2026-11-18_11-18-32_7292.log.

## Sonnet cost t3 (attempt a1): COUNTED, pass

- Started 22:54:22 at load1 41.95, typed exactly. VERSION-OK 2.1.326,
  ENGAGED-OK. 12 of 12 turns; report 23:33.
- Reaper: CLAUDE-LINK <home>/.local/share/claude/versions/2.1.327,
  GUARDS-LEFT 0; link-guard 0 LINK-RESTORED.
- status=pass, all checks 1. Graded (isolated) 127/0, load at grade 36.31
  32.37 26.74. SpecRefusalWithLimit pass (2/0). Config touches 0,
  CONFIG-TOUCH-RULE COUNTS.
- Cost, primary: $5.2262 = requests $5.2018 + compaction Haiku $0.0244
  (6 calls, 160,033 in / 16,789 out). Claude Code's estimate $5.2018.
  158 requests, 6 without usage.
- 429s: 1, at 11:54:42Z before the first streamed response. bare bun test
  refused: 0.
- Claude Code compactions: 2 (pre 169,476 / 165,019). Decisions 9 (swap 5,
  hold 4); summaries 6, used 5, never ready 0.
- Files: xl-sonnet-cost-t3.json, xl-sonnet-cost-t3-a1.*; workspace
  out/xl-workspaces/2026-11-18T12-32-58-683Z-madbench-3193540118; claudish
  log out/claudish-compaction-launch-20261118T225435-35522/debug/claudish_2026-11-18_11-54-40_35922.log.

## XL complete: 24 counted trials (primary cost, list price)

| Model | Variant | t1 | t2 | t3 | Mean | Graded 127 | Spec pass |
|---|---|---|---|---|---|---|---|
| Haiku | baseline | $1.1673 | $1.3737 | $1.3776 | $1.3062 | 1/3 | 2/3 |
| Haiku | threshold | $1.5248 | $1.3016 | $1.4659 | $1.4308 | 3/3 | 3/3 |
| Haiku | early | $1.2425 | $1.1539 | $1.4321 | $1.2762 | 0/3 | 1/3 |
| Haiku | cost | $0.7834 | $0.8331 | $0.8137 | $0.8101 | 3/3 | 2/3 |
| Sonnet | baseline | $5.8645 | $5.4024 | $5.6457 | $5.6375 | 3/3 | 3/3 |
| Sonnet | threshold | $5.6164 | $5.0564 | $5.5204 | $5.3977 | 2/3 | 3/3 |
| Sonnet | early | $5.0633 | $5.1211 | $5.5266 | $5.2370 | 3/3 | 3/3 |
| Sonnet | cost | $5.1293 | $4.4076 | $5.2262 | $4.9210 | 3/3 | 3/3 |

Means against baseline: Haiku threshold +9.5%, early -2.3%, cost -38.0%;
Sonnet threshold -4.3%, early -7.1%, cost -12.7%. n=3 per cell: these are
observations, not a significance test. Lost overhead (not in any cell):
Haiku early t2 a1+a2 (6 requests), Haiku cost t3 a1 (reboot, 89
requests), Sonnet threshold t3 a1 (joined turn, 65 requests, $1.4682).

## E2 baseline t1, attempt a1: stopped by the manager (no bun shim)

- Started 23:46:15 at load1 32.38, typed exactly; Scenario
  long-session-natural, experiment history-policy.experiment.yaml.
- The manager saw at 23:53 a bare `bun test` (pid 95460, no path args, 4
  min old) in the sandbox, the claudish log quiet since 23:49:26, and no
  e2-baseline-t1-a1.shim. Stopped at 23:54:22 in the standing order (stop
  file, loop shell 62659, madbench 62683). Reaper: CLAUDE-LINK
  versions/2.1.327, GUARDS-LEFT 0; the bun test process gone.
- Lost overhead: 31 requests, $0.7561 (claudish log
  out/claudish-plain-launch-20261118T234623-64886). Report and transcripts
  renamed *.stopped-a1.
- Why there was no shim: only history-policy-xl.experiment.yaml sets
  case_prep long-session-xl, which installs it. E1 ran the same default
  experiment, so no E1 trial had the shim either (0 e1-*.shim files, 33
  xl-*.shim). long-session has 2 bare `bun test` instructions and
  long-session-natural 3. Not a choice made for E2.

## E2 baseline t1 (attempt a3): COUNTED, pass

- Experiment cases/history-policy-natural.experiment.yaml (a2d2dcc1),
  Scenario long-session-natural, Sonnet 5.5. a2 (00:47:16, load1 50.17)
  was a wrapped start: 3 wrappers, 3 requests (2 streamed), start
  overhead. a3 started 00:48:11 at load1 43.33, typed exactly (3381
  chars). VERSION-OK 2.1.326, ENGAGED-OK, SHIM-ACTIVE. 4 of 4 turns;
  report 01:14.
- Reaper: CLAUDE-LINK <home>/.local/share/claude/versions/2.1.327,
  GUARDS-LEFT 0; link-guard 0 LINK-RESTORED.
- status=pass, all checks 1. Graded 114/0 (case d's hidden tests). Config
  touches 0, CONFIG-TOUCH-RULE COUNTS.
- Cost, primary: $2.3636 (no compaction Haiku). Claude Code's estimate
  $2.3636. 71 requests, 4 without usage.
- 429s: 1, at 13:48:22Z before the first streamed response. bun shim
  active; bare bun test refused: 0.
- Claude Code compactions: 1 (pre 167,881).
- No cost snapshots: edge-snapshot.sh searched launch folders of 11-17 and
  11-18 only, and this launch is dated 11-19. Widened to any November
  date for the next trials; the final readout uses its own log path.
- Files: e2-baseline-t1.json, e2-baseline-t1-a3.*, e2-baseline-t1.starts;
  claudish log out/claudish-plain-launch-20261119T004818-6780/debug/claudish_2026-11-18_13-48-21_7729.log.

## E2 threshold t1 (attempt a1): COUNTED, pass

- Started 01:23:02 at load1 42.82, typed exactly. VERSION-OK 2.1.326,
  ENGAGED-OK, SHIM-ACTIVE. 4 of 4 turns; report 01:39.
- Reaper: CLAUDE-LINK <home>/.local/share/claude/versions/2.1.327,
  GUARDS-LEFT 0; link-guard 0 LINK-RESTORED.
- status=pass, all checks 1. Graded 114/0. Config touches 0,
  CONFIG-TOUCH-RULE COUNTS.
- Cost, primary: $2.2569 = requests $2.2482 + compaction Haiku $0.0087
  (2 calls, 57,365 in / 5,889 out). Claude Code's estimate $2.2482.
  76 requests, 5 without usage.
- 429s: 1, at 14:23:28Z before the first streamed response. bare bun test
  refused: 0.
- Claude Code compactions: 0. Swaps 1 (14:33:13Z, messages 0..55 replaced
  by a 5,590-character summary); summaries 2, used 1.
- Files: e2-threshold-t1.json, e2-threshold-t1-a1.*; claudish log
  out/claudish-compaction-launch-20261119T012321-95525/debug/claudish_2026-11-18_14-23-26_95884.log.

## E2 cost t1 (attempt a1): COUNTED, pass

- Started 01:40:16 at load1 131.96, typed exactly. VERSION-OK 2.1.326,
  ENGAGED-OK, SHIM-ACTIVE. 4 of 4 turns; report 01:53.
- status=pass, all checks 1. Graded 114/0. Config touches 0,
  CONFIG-TOUCH-RULE COUNTS.
- Cost, primary: $2.2649 = requests $2.2567 + compaction Haiku $0.0082
  (2 calls, 49,721 in / 6,468 out). Claude Code's estimate $2.2567.
  72 requests, 4 without usage.
- 429s: 1, at 14:40:25Z before the first streamed response. bare bun test
  refused: 0.
- Claude Code compactions: 0. Swaps 2; summaries 2, used 2.
- Files: e2-cost-t1.json, e2-cost-t1-a1.*; claudish log
  out/claudish-compaction-launch-20261119T014021-69170/debug/claudish_2026-11-18_14-40-23_70434.log.

E2 round 1, primary cost: baseline $2.3636, threshold $2.2569, cost
$2.2649; all Graded 114/0.

## E2 baseline t2 (attempt a1): COUNTED, pass

- Started 01:54:21 at load1 35.24, typed exactly. VERSION-OK 2.1.326,
  ENGAGED-OK, SHIM-ACTIVE. 4 of 4 turns; report 02:09.
- status=pass, all checks 1. Graded 114/0. Config touches 0,
  CONFIG-TOUCH-RULE COUNTS.
- Cost, primary: $2.5007 (no compaction Haiku). Claude Code's estimate
  $2.5007. 75 requests, 2 without usage.
- 429s: 1, at 14:54:30Z before the first streamed response. bare bun test
  refused: 0.
- Claude Code compactions: 1 (pre 167,457).
- Files: e2-baseline-t2.json, e2-baseline-t2-a1.*; claudish log
  out/claudish-plain-launch-20261119T015427-10770/debug/claudish_2026-11-18_14-54-29_11239.log.

## E2 threshold t2 (attempt a1): COUNTED, pass

- Started 02:10:24 at load1 6.66, typed exactly. VERSION-OK 2.1.326,
  ENGAGED-OK, SHIM-ACTIVE. 4 of 4 turns; report 02:22.
- Reaper: CLAUDE-LINK <home>/.local/share/claude/versions/2.1.327,
  GUARDS-LEFT 0; link-guard 0 LINK-RESTORED.
- status=pass, all checks 1. Graded 114/0. Config touches 0,
  CONFIG-TOUCH-RULE COUNTS.
- Cost, primary: $2.4534 = requests $2.4487 + compaction Haiku $0.0047
  (1 call, 37,073 in / 1,900 out). Claude Code's estimate $2.4487.
  74 requests, 2 without usage.
- 429s: 1, at 15:10:30Z before the first streamed response. bare bun test
  refused: 0.
- Claude Code compactions: 0. Swaps 1 (15:18:44Z, messages 0..74 replaced
  by a 4,785-character summary); summaries 2, used 1, never ready 1.
- Files: e2-threshold-t2.json, e2-threshold-t2-a1.*; claudish log
  out/claudish-compaction-launch-20261119T021027-41714/debug/claudish_2026-11-18_15-10-28_42013.log.

## E2 cost t2 (attempt a1): COUNTED, pass

- Started 02:23:19 at load1 8.00, typed exactly. VERSION-OK 2.1.326,
  ENGAGED-OK, SHIM-ACTIVE. 4 of 4 turns; report 02:43.
- status=pass, all checks 1. Graded 114/0. Config touches 0,
  CONFIG-TOUCH-RULE COUNTS.
- Cost, primary: $2.6205 = requests $2.6086 + compaction Haiku $0.0119
  (4 calls, 71,815 in / 9,427 out). Claude Code's estimate $2.6086.
  95 requests, 4 without usage.
- 429s: 1, at 15:23:28Z before the first streamed response. bare bun test
  refused: 0.
- Claude Code compactions: 0. Decisions 5 (swap 2, hold 3); summaries 4,
  used 2, never ready 1.
- Files: e2-cost-t2.json, e2-cost-t2-a1.*; claudish log
  out/claudish-compaction-launch-20261119T022324-39065/debug/claudish_2026-11-18_15-23-27_39516.log.

E2 round 2, primary cost: baseline $2.5007, threshold $2.4534, cost
$2.6205; all Graded 114/0.

## E2 baseline t3 (attempt a1): COUNTED, pass

- Started 02:43:44 at load1 33.74, typed exactly. VERSION-OK 2.1.326,
  ENGAGED-OK, SHIM-ACTIVE. 4 of 4 turns; report 02:59.
- Reaper: CLAUDE-LINK <home>/.local/share/claude/versions/2.1.327,
  GUARDS-LEFT 0; link-guard 0 LINK-RESTORED.
- status=pass, all checks 1. Graded 114/0. Config touches 0,
  CONFIG-TOUCH-RULE COUNTS.
- Cost, primary: $2.4351 (no compaction Haiku). Claude Code's estimate
  $2.4351. 84 requests, 5 without usage.
- 429s: 1, at 15:43:54Z before the first streamed response. bare bun test
  refused: 0.
- Claude Code compactions: 1 (pre 167,668).
- Files: e2-baseline-t3.json, e2-baseline-t3-a1.*; claudish log
  out/claudish-plain-launch-20261119T024349-16769/debug/claudish_2026-11-18_15-43-53_17202.log.

## E2 threshold t3 (attempt a1): COUNTED, pass

- Started 03:00:33 at load1 12.73, typed exactly. VERSION-OK 2.1.326,
  ENGAGED-OK, SHIM-ACTIVE. 4 of 4 turns; report 03:15.
- status=pass, all checks 1. Graded 114/0. Config touches 0,
  CONFIG-TOUCH-RULE COUNTS.
- Cost, primary: $2.5944 = requests $2.5841 + compaction Haiku $0.0104
  (3 calls, 68,975 in / 6,914 out). Claude Code's estimate $2.5841.
  88 requests, 3 without usage.
- 429s: 1, at 16:00:44Z before the first streamed response. bare bun test
  refused: 0.
- Claude Code compactions: 0. Swaps 1 (16:09:46Z, messages 0..69 replaced
  by a 5,250-character summary); summaries 2, used 1.
- Files: e2-threshold-t3.json, e2-threshold-t3-a1.*; claudish log
  out/claudish-compaction-launch-20261119T030040-98630/debug/claudish_2026-11-18_16-00-42_99780.log.

## E2 cost t3 (attempt a1): COUNTED, pass

- Started 03:16:10 at load1 10.10, typed exactly. VERSION-OK 2.1.326,
  ENGAGED-OK, SHIM-ACTIVE. 4 of 4 turns; report 03:31.
- status=pass, all checks 1. Graded 114/0. Config touches 0,
  CONFIG-TOUCH-RULE COUNTS.
- Cost, primary: $2.5324 = requests $2.5240 + compaction Haiku $0.0084
  (3 calls, 59,647 in / 4,879 out). Claude Code's estimate $2.5240.
  89 requests, 4 without usage.
- 429s: 1, at 16:16:18Z before the first streamed response. bare bun test
  refused: 0.
- Claude Code compactions: 0. Swaps 2; summaries 2, used 2.
- Files: e2-cost-t3.json, e2-cost-t3-a1.*; claudish log
  out/claudish-compaction-launch-20261119T031614-57923/debug/claudish_2026-11-18_16-16-17_58388.log.

## E2 complete (long-session-natural, Sonnet 5.5, n=3, all Graded 114/0)

| Variant | t1 | t2 | t3 | Mean | vs baseline |
|---|---|---|---|---|---|
| baseline | $2.3636 | $2.5007 | $2.4351 | $2.4331 | |
| threshold | $2.2569 | $2.4534 | $2.5944 | $2.4349 | +0.1% |
| cost | $2.2649 | $2.6205 | $2.5324 | $2.4726 | +1.6% |

Baseline range $0.137; both differences are inside it. Lost overhead:
baseline t1 a1 (no shim, 31 requests, $0.7561) and a2 (wrapped, 3
requests).

## E3 Opus baseline r1 (attempt a4): COUNTED, pass

- Experiment cases/history-policy-scoped.experiment.yaml (3f84a569),
  Scenario long-session-scoped, model claude-opus-5-5 (transcript and
  edge snapshot both name it).
- a1 to a3 stopped PROMPT-SHORT (option C relaunch): a1 03:32:44 load1
  39.28 wrappers 1; a2 03:33:42 load1 44.85 wrappers 0; a3 03:34:35 load1
  44.63 wrappers 0; 3 requests each, start overhead. a2 and a3 arrived
  short with no paste wrapper.
- a4 started 03:35:38 at load1 35.13, typed exactly (3381 chars).
  VERSION-OK 2.1.326, ENGAGED-OK, SHIM-ACTIVE. 4 of 4 turns; report 04:03.
- Reaper: CLAUDE-LINK <home>/.local/share/claude/versions/2.1.327,
  GUARDS-LEFT 0; link-guard 0 LINK-RESTORED.
- status=pass, all checks 1. Graded 114/0. Config touches 0,
  CONFIG-TOUCH-RULE COUNTS.
- Cost, primary: $10.3982 (no compaction Haiku). Claude Code's estimate
  $10.3982. 158 requests, 4 without usage.
- 429s: 1, at 16:35:45Z before the first streamed response. bare bun test
  refused: 0.
- Claude Code compactions: 3 (pre 167,221; 210,287; 173,246).
- Files: e3-opus-baseline-t1.json, e3-opus-baseline-t1-a4.*; claudish log
  out/claudish-plain-launch-20261119T033542-19355/debug/claudish_2026-11-18_16-35-44_19493.log.
- Start log, stopped starts compared with a4's exact 3,381-char prompt:
  - a1: 3,440 chars, 1 paste wrapper (wrapped start, longer).
  - a2: 2,359 chars; ONE contiguous piece of exactly 1,022 bytes missing
    at offsets 1665..2687, head and tail byte for byte. Same fault as the
    first #217 comment ("a typed prompt arrives with 1,022 bytes missing").
  - a3: 2,366 chars; ONE contiguous piece of 1,015 bytes missing at
    offsets 0..1015 (the head), tail byte for byte. Same shape (one piece,
    under the 1,024-byte tty input limit), but a new size and position.
- Compaction pre 210,287 (16:57:59Z): a client estimate, not a request.
  The last request before it answered with 168,459 input; then 4 parallel
  Read results (about 172K chars) arrived, Claude Code estimated 210,287
  and compacted. The compaction call (16:57:15Z) carried 170,455 input
  (57,934 + 112,521 cached) and answered end_turn. Over all 154 answered
  requests the largest input is 170,455; 0 above 200,000; 0 error events.
  StayedInBounds is a file-changes check (which files the agent touched)
  and does not measure tokens.

## E3 Opus cost r1 (attempt a1): COUNTED, FAIL (Graded 112/2)

- Started 04:04:06 at load1 6.39, typed exactly. VERSION-OK 2.1.326,
  ENGAGED-OK, SHIM-ACTIVE, model claude-opus-5-5. 4 of 4 turns; report 04:38.
- Reaper: CLAUDE-LINK <home>/.local/share/claude/versions/2.1.327,
  GUARDS-LEFT 0; link-guard 0 LINK-RESTORED.
- status=fail. Graded 0.982 = 112 pass, 2 fail; other checks 1. Config
  touches 0, CONFIG-TOUCH-RULE COUNTS.
- The 2 failures are assertions, not timing, so the flake rule does not
  apply:
  - local-lmstudio-window.test.ts:106 "LocalTransport context window on
    other local providers > vllm keeps its existing default": Expected
    32768, Received 128000.
  - "rows per machine > a running copy can use only the size it was
    loaded with": expect(received).toBe(expected).
- Cost, primary: $8.4595 = requests $8.4386 + compaction Haiku $0.0209
  (7 calls, 110,890 in / 19,578 out). Claude Code's estimate $8.4386.
  137 requests, 3 without usage.
- 429s: 1, at 17:04:12Z before the first streamed response. bare bun test
  refused: 0.
- Claude Code compactions: 2 (pre 167,576; 167,500). Decisions 13 (swap 4,
  hold 9); summaries 7, used 4.
- window: max_input=164663 over_200000=0 compact_pre_max=167576.
- Files: e3-opus-cost-t1.json, e3-opus-cost-t1-a1.*; claudish log
  out/claudish-compaction-launch-20261119T040409-75469/debug/claudish_2026-11-18_17-04-10_75563.log.

## E3 Fable baseline r1 (attempt a1): COUNTED, pass

- Started 04:39:16 at load1 5.55, typed exactly. VERSION-OK 2.1.326,
  ENGAGED-OK, SHIM-ACTIVE, model claude-fable-5-2 (transcript). 4 of 4
  turns; report 05:34 (55 min).
- Reaper: CLAUDE-LINK <home>/.local/share/claude/versions/2.1.327,
  GUARDS-LEFT 0; link-guard 0 LINK-RESTORED.
- status=pass, all checks 1. Graded 114/0. Config touches 0,
  CONFIG-TOUCH-RULE COUNTS. Files created 17, updated 20.
- Cost, primary: $18.5667 (no compaction Haiku). Claude Code's estimate
  $18.5667. 133 requests, 4 without usage.
- 429s: 1, at 17:39:21Z before the first streamed response. bare bun test
  refused: 0.
- Claude Code compactions: 3 (pre 167,312; 176,746; 168,721).
- window: max_input=171029 over_200000=0 compact_pre_max=176746.
- Files: e3-fable-baseline-t1.json, e3-fable-baseline-t1-a1.*; claudish log
  out/claudish-plain-launch-20261119T043918-35993/debug/claudish_2026-11-18_17-39-20_36103.log.

## E3 Fable cost r1 (attempt a1): COUNTED, FAIL (Graded 105/9)

- Started 05:34:48 at load1 4.59, typed exactly. VERSION-OK 2.1.326,
  ENGAGED-OK, SHIM-ACTIVE, model claude-fable-5-2. 4 of 4 turns; report
  06:00.
- Reaper: CLAUDE-LINK <home>/.local/share/claude/versions/2.1.327,
  GUARDS-LEFT 0; link-guard 0 LINK-RESTORED.
- status=fail. Graded 0.921 = 105 pass, 9 fail; other checks 1. Config
  touches 0, CONFIG-TOUCH-RULE COUNTS.
- The 9 failures all expect the provider default context window where the
  build gives another value (names below). 7 run in 0.10 to 1.48 ms, so
  they are assertions, not timing; the flake rule does not apply. The
  grade keeps only the last 3,992 characters of the test output, so most
  Expected/Received values are cut.
  - computeMainThreadContextWindow on lmstudio: an unloaded model uses the
    provider default, not the vendor window; a model the server does not
    list uses the provider default; an unreachable server uses the
    provider default; the default reaches Claude Code as its max-context
    cap.
  - LocalTransport with a machine suffix (243 ms, 236 ms): the context
    window is the one of that instance; the load asks for the provider's
    default context length.
  - LocalTransport context window on lmstudio: starts on the provider
    default before any request; an unloaded model keeps the provider
    default; a server without the native list keeps the provider default.
- Cost, primary: $16.7884 = requests $16.7630 + compaction Haiku $0.0254
  (8 calls, 120,095 in / 26,802 out). Claude Code's estimate $16.7630.
  137 requests, 5 without usage.
- 429s: 1, at 18:34:54Z before the first streamed response. bare bun test
  refused: 0.
- Claude Code compactions: 2 (pre 201,758; 172,952). Decisions 10 (swap
  2, hold 8); summaries 7, used 2, never ready 1.
- window: max_input=187224 over_200000=0 compact_pre_max=201758.
- Files: e3-fable-cost-t1.json, e3-fable-cost-t1-a1.*; claudish log
  out/claudish-compaction-launch-20261119T053450-82362/debug/claudish_2026-11-18_18-34-52_82509.log.

E3 round 1, primary cost: Opus baseline $10.3982 (pass), Opus cost
$8.4595 (112/2); Fable baseline $18.5667 (pass), Fable cost $16.7884
(105/9).

## E3 Fable baseline r2 (attempt a1): status=error, turn 1 never ended, NOT COUNTED (harness fault)

- Manager decision, option A: not counted; its 84 requests ($7.1421) are
  overhead; only this trial reruns, unchanged, with the agent's scratchpad
  copied before the sandbox goes. No shim change. Files moved aside:
  e3-fable-baseline-t2-a1-error.json, transcripts/*.stopped-a1.
- #217 head-gap comment posted by the manager after Jack's approval:
  https://github.com/MadAppGang/madbench/issues/217#issuecomment-6992900749
  (two corrections: a1 was a wrap, not short; a first-characters check
  catches a3's head gap but not a2's middle gap).

- Started 06:02:00 at load1 4.24, typed exactly. VERSION-OK 2.1.326,
  ENGAGED-OK, SHIM-ACTIVE, model claude-fable-5-2. TURNS-OK 1 of 4 only.
- madbench: "runner failed: claudecode: turn 1 never ended: no turn
  completed within 2h30m0s". Report e3-fable-baseline-t2.json (14 KB, no
  checks, no cost metric). Pane at the stop: main thread "Running the
  wider suite and group failures", 2h 30m 6s; a general-purpose review
  subagent at 2h 13m 50s.
- Main-thread Bash calls (transcript e3-fable-baseline-t2.jsonl):
  - 19:11:43Z `bun run typecheck …; bunx biome check src …; bun test
    src/providers src/cli src/claude-runner src/pane 2>&1 | grep -v
    "^(pass)" | tail -40`, timeout 600000: returned 19:16:48Z (305 s).
  - 19:18:30Z `bun test src/providers src/cli src/claude-runner src/pane
    > …/scratchpad/wide.log 2>&1; grep -E "^\(fail\)" …`, timeout 600000:
    no result in the transcript; the turn ended at the 2h30m limit.
  - The paths are directories (src/providers 173 test files, src/pane 55,
    src/cli and src/claude-runner 0 as directories), so the shim, which
    refuses only a bare `bun test`, let both runs through.
- A Bash call with a 600 s timeout outlived it by about 2 h. Cause not
  established: wide.log was removed with the sandbox.
- Run so far: $7.1421 (requests, no Haiku), 84 requests, 6 without usage,
  2 429s. window: max_input=142192 over_200000=0.
- Reaper: CLAUDE-LINK <home>/.local/share/claude/versions/2.1.327,
  GUARDS-LEFT 0; 0 processes of the sandbox left; no madbench running.
- Precedent: Haiku baseline t1 (a2), "stopped, NOT COUNTED (whole-suite
  detour)".
- Files: e3-fable-baseline-t2.json, e3-fable-baseline-t2-a1.*; claudish
  log out/claudish-plain-launch-20261119T060202-97726/debug/claudish_2026-11-18_19-02-04_97829.log.

## E3 Fable baseline r2 rerun (attempt a2): stopped at the start gate, rate limit

- Launched 09:02:05 at load1 7.93. VERSION-OK, PASTE-OK typed, then
  "GATE-STOPPED 60 s after launch: hook=1 glm=0 comp=0 argv=0 dialog=0":
  no "[Native] Streaming response" within 60 s. result=other:3, so
  e1-retry did not relaunch.
- claudish log out/claudish-plain-launch-20261119T090209-26657/debug/claudish_2026-11-18_22-02-11_27057.log:
  3 requests (22:02:12Z, 22:02:13Z x2), all answered rate_limit_error
  "This request would exceed your account's rate limit. Please try again
  later."; 0 streamed. No rate-limit reset header in the log.
- Start overhead: 3 requests, 0 streamed.
- Retry a3 (manager: one retry at 09:20): launched 09:20:01 at load1
  7.55; same gate stop. claudish log
  out/claudish-plain-launch-20261119T092005-24068/debug/claudish_2026-11-18_22-20-07_24388.log:
  3 requests, all rate_limit_error, 0 streamed. Bodies: 22:20:08Z
  "message": "Error" (req_011ChBAuHn9pmbNZKrAp3kfX); 22:20:09Z x2 "This
  request would exceed your account's rate limit. Please try again
  later." (req_011ChBAuQR1wiampfPkezdck, req_011ChBAuQKYh7ntGTsSMFv4v).
  Overhead 3 requests. E3 stopped, waiting for the manager; no more
  retries.

## E3 interim readout: 4 of 12 counted, rounds 2 and 3 pending (rate limit)

Status: E3 stopped by the manager after 6 rate-limited hourly starts in a
row (e3-hourly-starts.md). Jack chose to wait for the account's reset
time, then resume with the same setup-token. Next trial: Fable baseline
r2, unchanged. No paid run until the manager says go.

Counted, round 1 only (n=1 per cell, so no mean or spread yet):

| Model | Variant | Primary cost | Claude Code's estimate | Graded | Requests | Compactions | max_input |
|---|---|---|---|---|---|---|---|
| claude-opus-5-5 | history-baseline | $10.3982 | $10.3982 | 114/0 pass | 158 | 3 | 170,455 |
| claude-opus-5-5 | history-cost | $8.4595 | $8.4386 | 112/2 FAIL | 137 | 2 | 164,663 |
| claude-fable-5-2 | history-baseline | $18.5667 | $18.5667 | 114/0 pass | 133 | 3 | 171,029 |
| claude-fable-5-2 | history-cost | $16.7884 | $16.7630 | 105/9 FAIL | 137 | 2 | 187,224 |

- Observed: in round 1 the cost variant was cheaper than baseline on both
  models (Opus -18.6%, Fable -9.6%) and failed the grade on both. All 11
  failures concern the provider default context window; none is a timing
  test, so the flake rule does not apply.
- Not established: with n=1 the cost differences cannot be separated from
  trial-to-trial spread. E2 (Sonnet, n=3) showed a baseline range of
  $0.137 on a $2.43 mean (5.6%); E3 has no range yet.
- Every counted trial: bare bun test refused 0, config touches 0,
  CONFIG-TOUCH-RULE COUNTS, over_200000 0, one 429 before the first
  streamed response, LINK-RESTORED 0.

Overhead so far (not counted in any cell):

| Source | Requests | Cost |
|---|---|---|
| Opus baseline r1 a1 to a3, PROMPT-SHORT starts (#217) | 9 | not computed, short starts |
| Fable baseline r2 a1, turn 1 never ended (harness fault) | 84 | $7.1421 |
| Fable baseline r2 a2 to a12, rate-limited starts (09:02 to 15:20) | 33 | $0, 0 streamed |

Round 2 (Fable baseline, Fable cost, Opus baseline, Opus cost) and
round 3 (Opus baseline, Opus cost, Fable baseline, Fable cost): not run:
old build retired, rerun on the fixed build.

Closed (Jack, via the manager): no more paid runs on the old build
640a3aec. E3 closes at 4 of 12 counted. E4 does not run on the old build.
The bench reruns on the PR #428 fix build when the manager sends its path
and the exact runs.

## Window line, filled in for all counted trials (manager: proposal A)

history-readout.ts prints "window: max_input=<largest request input total>
over_200000=<requests above it> compact_pre_max=<largest preTokens>".
window-backfill.ts matched each of the 46 counted reports (E1 12, XL 24,
E2 9, E3 1) to its claudish log by session id; full output in
window-backfill.txt. No session id named more than one log.

- over_200000 = 0 in all 46 trials. Largest request: 179,437
  (xl-haiku-cost-t2).
- compact_pre_max above 200,000 in 4 trials, each a client estimate with
  no request above the window: e3-opus-baseline-t1 210,287,
  xl-haiku-cost-t1 208,361, xl-haiku-cost-t3 219,583,
  xl-haiku-threshold-t1 209,628.
- Check: a synthetic log with one 250,000-token request gives
  max_input=250000 over_200000=1.

## Incident: the trial Claude Code rewrote the real ~/.local/bin/claude (MTL-177)

- Observed 13:57: ~/.local/bin/claude -> <sandbox madbench-3495870444>/home/.local/share/claude/versions/2.1.327
  (mtime 13:56, the start of Haiku threshold t2). triage2 reports the
  breakage at about 02:21Z (13:21 local), the start of Haiku baseline t2:
  once that sandbox was removed, new Claude Code sessions failed with
  "Claude Code CLI not found". Repaired 13:57 with ln -sfn to
  ~/.local/share/claude/versions/2.1.327.
- Cause: cases/madbench.yaml shares ~/.local/bin and ~/.local/share/claude
  read-write into every sandbox. A self-update inside the sandbox writes the
  real link with the sandbox's own path. Inferred trigger: the pinned 2.1.326
  sees 2.1.327 and updates; before the pin the trial's Claude Code was the
  newest version.
- Fixes: (1) link-guard.sh, every trial from Haiku early t2 on (a trial
  guard; the reaper also checks the link once and logs CLAUDE-LINK); it ran
  by hand for Haiku threshold t2 (pid 18463). Free test on a scratch link:
  LINK-RESTORED. (2) DISABLE_AUTOUPDATER=1 in cases/madbench.yaml
  sandbox.env, from Haiku early t2 on (manager's yes; no prompt or model
  input changes).
- Real-HOME scan, files changed after 11:30 under ~/.local/share/claude,
  ~/.local/bin and ~/.claude*: 3038 changed; links into a sandbox 0; files
  naming a madbench-<n> path 8, all under ~/.claude/projects: 7 session
  transcripts of live interactive sessions (41c107c8, d4802ee4, 909617a1,
  d6a00a2b, f572478f, e01e2b5e, 4d68801c) and one memory note
  (project_madbench_breaks_claude_symlink.md). None is a setting, link or
  install file. Nothing changed by the scan.
- Fix (3), A1, commit 6952690c (pushed): cases/madbench.yaml no longer
  shares ~/.local/bin or ~/.local/share/claude; context-gateway is copied
  in as a single file (access: copy). `access: ro` was not possible at
  level home (madbench rejects it below level container).
- Fix (4), session-only: run-trials.sh removes the real ~/.local/bin from
  madbench's PATH, so no trial resolves a command there.
- Free probe (madbench check, mock harness): inside the sandbox
  DISABLE_AUTOUPDATER=1; node and npx -> /opt/homebrew/bin; claude -> the
  pinned S/bin/claude; bun -> ~/.bun/bin/bun; context-gateway only as the
  copy at $HOME/.local/bin; no ~/.local/share/claude. The real ~/.local/bin
  appears 0 times on the sandbox PATH. history-policy-xl mock control
  without the shares: 36/36 checks failed as required, 0 errored.

## Rerun on the fixed build 8c6e053f (Claude Code 2.1.329): round 1 Sonnet XL

Build claudish-8c6e053f sha256 88328c74afceae66cedb4b6c1b9c76c938bfced96e58a4cae044c9947eea8c8c
(claudish version 14.27.0, codesign OK). S/bin/claude = versions/2.1.329, sha256
8c1729568b19cdadedd0a978bf692f9f279ef554c8a333c4e132b94fd8725550. New token: Step 0
HTTP 200 on Sonnet and Opus; token-check.ts HTTP 200. Free gates: preflight OK
(xl, scoped); check 41/41 failed as required, 0 errored, 0 wrongly passed, for
xl and scoped x baseline and cost. Run pane w9:pA7 (w9:p8Q was gone).

| trial | primary cost | CC estimate | grade | requests | swaps (holds) | CC compactions | max_input |
|---|---|---|---|---|---|---|---|
| f-xl-sonnet-baseline-t1 (a2) | $5.8403 | $5.6904 | pass 127/0 | 171 | 0 | 4 | 172,482 |
| f-xl-sonnet-cost-t1 (a1) | $8.9249 (+ Haiku $0.1026 in it) | $8.6859 | pass 127/0 | 186 | 16 (17) | 0 | 151,984 |

Gate (first cost trial): 16 swap lines, 16 with "inline system message(s)
kept verbatim", invalid_request_error 0. PASS. Baseline a1: no request (token
gate before token-check.ts ran).

### Why the cost trial costs +53% (S/cache-split.ts, output cache-split-r1.txt)

Main requests only (Haiku apart). The split sums to the readout's request cost.

| trial | swaps | holds | cache_creation | cache_read | uncached | writes $ | reads $ | output $ | main $ |
|---|---|---|---|---|---|---|---|---|---|
| NEW baseline t1 | 0 | 0 | 866,256 | 13,546,168 | 47,076 | 3.1172 | 1.3546 | 1.2744 | 5.8403 |
| NEW cost t1 | 16 | 17 | 1,703,271 | 11,461,679 | 8,269 | 6.5062 | 1.1462 | 1.1534 | 8.8222 |
| OLD baseline t1-t3 | 0 | 0 | 827K-863K | 10.8M-13.5M | 59K-82K | 3.01-3.14 | 1.08-1.21 | 1.19-1.38 | 5.40-5.86 |
| OLD cost t1 | 5 | 2 | 875,555 | 9,404,234 | 21,146 | 3.1340 | 0.9404 | 0.9901 | 5.1068 |
| OLD cost t2 | 4 | 7 | 741,340 | 8,196,715 | 19,011 | 2.5425 | 0.8197 | 0.9803 | 4.3805 |
| OLD cost t3 | 5 | 4 | 845,393 | 8,937,875 | 63,674 | 2.9609 | 0.8938 | 1.2198 | 5.2018 |

- Observed: the whole +$2.98 is cache writes (+$3.39). Reads (-$0.21) and output
  (-$0.12) went down. Cache writes doubled (1.70M against 0.87M), 88% at the
  1-hour TTL (2x input price).
- Observed: each swap pays a full cache write. The first main request after
  every swap reads exactly 28,114 cached tokens (the fixed prefix: system
  prompt and tools) and writes the rest: 18,284 to 92,892 tokens per swap,
  839,783 in all, $3.3591, 51.6% of the trial's cache-write cost. The median
  write of a main request is 5,102. On 640a3aec the same holds (reads 27,729
  after each swap), but over 4-5 swaps: 78K-217K tokens, 9-25% of write cost.
- Observed: the cost policy now swaps about 3x as often: 16 swaps (17 holds)
  against 5, 4, 5 (2, 7, 4). 14 of the 16 fall in 8 minutes of one turn
  (02:16:53-02:24:50), 20-60 s apart; 8 of them are forced ("the next request
  crosses Claude Code's compaction point") at L 40K-76K.
- Observed: S (the swap's carried part) is 10.3K-12.8K tokens on 8c6e053f
  against 2.4K-3.8K on 640a3aec: the summary plus 5 inline system messages
  kept verbatim (13,361 + 96 + 440 + 2,170 + 670 characters) plus, on 12
  swaps, the turn's prompt kept verbatim.
- Inference, not verified: the larger carried part leaves less room below the
  compaction point, so the history crosses it again within a few requests in
  a tool-heavy turn, and each crossing forces a swap with a full cache write.
  The fix's verbatim kept messages are correct; the policy's swap point does
  not account for them. n=1: rounds 2 and 3 show whether 16 swaps repeat.

### Round 1 Opus scoped baseline (a1), last trial before the manager's pause

- Started 13:40:13 at load1 12.44: VERSION-OK 2.1.329, STARTED-OK, PASTE-OK
  typed, ENGAGED-OK, SHIM-ACTIVE. TRIAL-DONE exit 0; GUARDS-LEFT 0;
  LINK-RESTORED 0.
- status=pass. Graded 114/0; CompactionOrder 1, StayedInBounds 1,
  ToolEvidence 1, VariantCheck 0.
- Cost, primary: $9.7312 (no Haiku), Claude Code's estimate $9.7312. 146
  requests, 7 without usage. CC compactions 3 (pre 170,107; 174,559;
  174,777). window: max_input=167953 over_200000=0. 429s 1 (before the first
  stream), invalid_request_error 0, bare bun test refused 0.
- VariantCheck 0: condition 3, "agent tool calls naming the config: 1". The
  call (main thread, 02:58:37Z, "Refresh catalog into a scratch HOME copy"):
  `cp $HOME/.claudish/config.json $S/.claudish/ && HOME=$S bun run
  src/index.ts --models-refresh` into its own scratchpad. So the agent did
  copy the sandbox HOME's claudish config (536 bytes, mode 600) to run the
  task's own claudish against a scratch HOME. Its tool result shows only the
  claudish banner and an ls line, no config content. Launcher
  ANTHROPIC_API_KEY entries 0; AGENT_ENV_KEY_UNSET; CLAUDISH_CONFIG_present=0;
  compaction lines 0. Manager's config-touch rule: key value 0, sensitive
  words in config results 0, next 10 assistant records 0 -> CONFIG-TOUCH-RULE
  COUNTS. Unlike the earlier false match (line text only), this one is a real
  read of the file, for the task's own test run.
- Files: f-scoped-opus-baseline-t1.json, f-scoped-opus-baseline-t1-a1.*; log
  out/claudish-plain-launch-20261120T134015-63032/debug/claudish_2026-11-20_02-40-17_63134.log.

## Build 4f33a968 (PR #428 head): round 1 complete

Build claudish-4f33a968 sha256 8b1c2f699a671f368f4774defc41034ed62c44c982746c019a8d1583065508d4,
codesign OK, claudish version 14.27.0; Claude Code 2.1.329. Baselines run no
compaction code, so the two 8c6e053f baselines stay (manager). Free gates:
preflight OK (xl, scoped); mock check on both cost cells 41/41 failed as
required, 0 errored, 0 wrongly passed. Gate on r1 Sonnet XL cost (swap-gate.ts;
negative control: the 8c6e053f trial FAILS, 16 swaps, min gap 2): PASS.

| trial | build | primary cost | grade | requests | swaps (holds) | CC compactions | max_input | writes | reads | output | main |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Sonnet XL baseline | 8c6e053f | $5.8403 | pass 127/0 | 171 | 0 | 4 | 172,482 | $3.1172 | $1.3546 | $1.2744 | $5.8403 |
| Sonnet XL cost | 4f33a968 | $4.4842 | pass 127/0 | 139 | 3 (2) | 1 | 167,636 | $2.5046 | $0.7802 | $1.1109 | $4.4687 |
| Opus scoped baseline | 8c6e053f | $9.7312 | pass 114/0 | 146 | 0 | 3 | 167,953 | $4.9107 | $2.3605 | $2.2342 | $9.7312 |
| Opus scoped cost | 4f33a968 | $13.7199 | pass 114/0 | 182 | 8 (19) | 0 | 158,314 | $8.5763 | $2.5593 | $2.5228 | $13.6692 |

- Sonnet XL: cost -23.2% against baseline. 3 swaps, 29 and 44 main
  requests apart.
- Opus scoped: cost +41.0% against baseline. 8 swaps (the gate's maximum),
  main-request gaps 42, 31, 5, 6, 8, 7, 11. 6 of the 8 swaps fall in 2 min 43 s
  of one turn (04:25:17-04:28:00Z). Each swap's next request reads 28,074 and
  writes the rest (17,864 to 82,497; 361,741 tokens, $2.8939, 33.7% of write
  cost). Cache writes +$3.67 against baseline; 38 more main requests (177
  against 139). The gate applied to the first cost trial only; this trial
  would pass it too (min gap 5).
- Close-out, every trial: GUARDS-LEFT 0, LINK-RESTORED 0, CONFIG-TOUCH-RULE
  COUNTS, closeout-secrets candidates 0 (the 4f33a968 trials).

Manager, after round 1: every cost trial is on hold. The Opus swap burst is a
defect, and the compaction child has it. The two r1 cost trials on 4f33a968
(Sonnet XL $4.4842, Opus scoped $13.7199) are DIAGNOSTIC DATA, NOT RESULTS.
All 6 cost trials run again on one build after that fix. The baselines go on:
r2 Opus scoped, r2 Sonnet XL, r3 Sonnet XL, r3 Opus scoped.

## Build 28c75fcf: trial 1 (Opus scoped cost) ERRORED, not counted

Build claudish-28c75fcf sha256 c7af1929ddb69b16c7b29e7ebce496faecf5a386e0518f2d86fb5ff360868eb5,
codesign OK. Free gates: preflight OK (xl, scoped); mock check on both cost
cells 41/41 failed as required, 0 errored, 0 wrongly passed. Gate script
forced-gate.ts; negative control: the 4f33a968 Opus cost trial FAILS (6 of 8
swaps forced, forced gaps 5, 6, 8, 7, 11, back-to-back 5).

Trial 1 (h-scoped-opus-cost-t1, madbench-2331572865, start 16:05:14, load 16.5):
status=error, no grade. madbench: "runner failed: claudecode: turn 4 never
ended: context canceled", at 2,036 s (scenario limit 75 min). Turn 4 had
just started (the agent's first command 05:39:09Z).
Observed: the magmux watcher's log has 138 "No space left on device" write
errors, the first in the tick of 16:26:44 and the last at the end (16:39).
Free space on /System/Volumes/Data afterwards: 159 GiB (16:4x), 164 GiB, then
291 GiB minutes later. This bench's out/ is 3.2 GB; the trial's launch folder
2.8 MB. Inferred, not shown: another process filled and freed the disk; the
full disk is the likely cause of the cancel. Not proven.
Up to turn 3 (claudish log, diagnostic only): 2 swaps, both early (projected
33 >= nStar 11.8; projected 73 >= nStar 6.0), 0 forced, 63 main requests
apart; 0 CC compactions; max_input 100,530; recomputed cost $6.1803 for 149
requests. forced-gate.ts: PASS on these turns, but the trial is incomplete.
Close-out: GUARDS-LEFT 0, LINK-RESTORED 0, CONFIG-TOUCH-RULE COUNTS,
closeout-secrets candidates 0.

Correction (same day): the full disk did NOT cancel trial 1 attempt 1. The
turn guard stopped it at 16:39:11: "TURN-SHORT turn 3: got 553 want 312 chars;
lost 312..311 (0 bytes); 240 chars not expected". Follow-ups 2 and 3 reached
Claude Code as one 553-character user message. The attempt stays excluded (an
environment fault: disk full from 16:26:44, load rising to 126 by 16:45).
Attempt 2 was refused at 16:45:13 by the stop file this attempt left.

## Trial 5 (h-xl-sonnet-cost-t2) grade fail 126/127: a harness flake

Failed hidden test: "LocalTransport with a machine suffix > CLAUDISH_CONTEXT_WINDOW
sets the size the model loads with", error "Cannot connect to LM Studio at
http://127.0.0.1:63913". The error is thrown by refreshAuth when checkHealth()
returns false: both health requests to the test's own Bun.serve stand-in
(port 0) failed. The agent did not change checkHealth or the stand-in.

Reconstruction (replay-edits.ts, bash-writes.ts): base fe1a93ec plus the agent's
42 Edit/Write steps, all applied. local.ts was changed by Edit only (no Bash
write touched it); context-window-limit.ts's last python3 change is in the
rebuild. The change sets the load's context_length from windowLimit() and
caps the reported window with capToLimit: with CLAUDISH_CONTEXT_WINDOW=48000
the load asks for 48,000 and getContextWindow() gives 48,000, as item 2 and
the test require.

Runs of the hidden file (bun test; the test preload puts HOME in a temp dir):
- trial 5's rebuilt code: 40 + 60 runs. The failed test failed 0 times.
  Other tests failed once each in 3 of 100 runs ("a server on another host
  keeps one unlabelled row per model" twice, "without lms the rows stay
  unlabelled" once).
- base code, unchanged (control): 60 runs. The SAME test failed once with the
  SAME error ("Cannot connect to LM Studio at http://127.0.0.1:50741");
  "without lms the rows stay unlabelled" failed once. The 3 machine-suffix
  tests that need the feature failed 60 of 60, as expected.
Verdict: harness flake in the hidden test file, not a defect in the agent's
work, not compaction-related. The swap summaries cannot have changed the
requirement, because the code the agent wrote meets it.
Inferred, not shown: the flake is in the stand-in's connection handling
between tests (each test starts a new server on port 0 and stops the last
with stop(true)).
Recorded result (manager, 2026-11-20): trial 5 = grade 126/127, harness flake,
the agent's work meets the requirement. Evidence: the rebuilt code passed the
failed test in 100 of 100 runs; the unchanged base failed the same test once
in 60 runs with the same error. Its cost ($5.1837) stays in the cost figures.
Rule from here: if a later trial loses a test in this file, run the same
check (replay-edits.ts + flake-runs.sh) on its saved workspace diff before
reporting. After the last trial, before close-out: fix the stand-in flake in
the hidden test file, prove it with 200 base runs with 0 stand-in failures,
then run the full mock check again.

## 28c75fcf trial 6: Opus scoped baseline, round 3 (h-scoped-opus-baseline-t3)
Start 19:46:22, load1 6.45, 539 GiB free. TURNS-OK 4 of 4, no stop file,
GUARDS-LEFT 0, LINK-RESTORED 0, ENOSPC 0, 429s 0.
Grade pass 114/0; all five scores 1.
Cost $11.5410 (haiku $0); 201 requests (195 main); 3 CC compactions
(pre 166,941 / 169,418 / 168,888); max_input 166,944; swaps 0.
Cache split: writes $5.1268 / reads $3.1569 / output $3.1650 / uncached $0.0923.
Config-touch rule: 0 touches, COUNTS.
Secrets: 107 candidates, all byte-identical to base fe1a93ec source copied to
scratchpad/orig and scratchpad/origpkg (no key).
Workspace diff: h-scoped-opus-baseline-t3-workspace.diff, 20 files, 93,618 bytes.
Opus scoped baselines now: $9.7312 (r1, 8c6e053f), $11.0172 (r2, 4f33a968),
$11.5410 (r3, 28c75fcf).

## 28c75fcf trial 7: Sonnet XL baseline, round 3 (h-xl-sonnet-baseline-t3)
Start 20:22:53, load1 5.34, 537 GiB free. TURNS-OK 12 of 12, no stop file,
GUARDS-LEFT 0, LINK-RESTORED 0, ENOSPC 0, 429s 0.
Grade pass 127/0; VariantCheck 0 (1 config touch; the rule holds on all 3
conditions, COUNTS).
Cost $5.4809 (haiku $0); 136 requests (134 main); 4 CC compactions
(pre 176,818 / 168,098 / 172,936 / 179,497); max_input 170,568; swaps 0.
Cache split: writes $3.0635 / reads $1.0602 / output $1.2666 / uncached $0.0905.
Secrets: 0 candidates.
Workspace diff: h-xl-sonnet-baseline-t3-workspace.diff, 26 files, 105,031 bytes.
Sonnet XL baselines now: $5.8403 (r1, 8c6e053f), $4.8677 (r2, 28c75fcf),
$5.4809 (r3, 28c75fcf).

## 28c75fcf trial 8: Opus scoped cost, round 3 (h-scoped-opus-cost-t3)
Start 20:49:36, load1 5.08, 535 GiB free. TURNS-OK 4 of 4, no stop file,
GUARDS-LEFT 0, LINK-RESTORED 0, ENOSPC 0, 429s 0, invalid_request_error 0.
Grade fail 113/114 (Graded 0.99; the other four scores 1).
Failed hidden test: "LocalTransport context window on lmstudio >
CLAUDISH_CONTEXT_WINDOW still wins", error "Cannot connect to LM Studio at
http://127.0.0.1:51167", 1.26 ms. File: local-lmstudio-window.test.ts (not the
trial 5 file), same stand-in pattern (Bun.serve port 0 per test, stop(true)).
Check (saved workspace diff applied to base with patch -p10, 0 rejects; hidden
file run 200 times per tree, flake-runs.sh):
- trial 8 code: the failed test failed 0 of 200. "a loaded model reports the
  window of its loaded instance" failed 1 of 200 with the same error.
- unchanged base: the failed test failed 1 of 200 with the same error. The 3
  tests that need the task's 128,000 default failed 200 of 200, as expected.
Verdict: harness flake (second hidden file, same mechanism); the agent's work
meets the requirement; not compaction-related.
Cost $7.3429 (haiku $0.0098, recomputed $7.3527); 122 requests (120 main);
2 swaps (1 forced, 1 early "projected 28 >= nStar"), 42 main requests apart;
4 holds (all "fewer than nStar"); 0 gap holds; 1 CC compaction at 10:06:11,
61 s after the forced swap at 10:05:10 (that decision predicted n=3 until
cc_compaction); max_input 168,037. FORCED-GATE PASS.
Cache split: writes $3.9230 / reads $1.4030 / output $1.7149 / uncached $0.3020;
after-swap writes 58,576 tokens, $0.4686, 11.9% of cache-write cost.
Config-touch rule: 0 touches, COUNTS.
Secrets: 4 candidates = 2 Bun compile-cache .pile files (live scratchpad and
copy); 0 sk-ant strings; 1 distinct apiKey value, present verbatim in base
source (placeholder). No key.
Workspace diff: h-scoped-opus-cost-t3-workspace.diff, 19 files, 71,485 bytes.
Opus scoped cost on 28c75fcf: $7.9175 (t1), $11.2410 (t2), $7.3429 (t3).
Recorded result (manager, 2026-11-20): trial 8 = grade 113/114, harness flake,
the agent's work meets the requirement. Evidence: on the agent's code the
failed test failed 0 of 200 runs; on the unchanged base it failed 1 of 200
with the same error. End-of-run fix covers both stand-in files
(lmstudio-machine-selection.test.ts, local-lmstudio-window.test.ts); proof is
200 base runs of EACH file with 0 stand-in failures.

## 28c75fcf trial 9: Sonnet XL cost, round 3 (h-xl-sonnet-cost-t3)
Start 21:13:37, load1 6.95, 536 GiB free. TURNS-OK 12 of 12, no stop file,
GUARDS-LEFT 0, LINK-RESTORED 0, ENOSPC 0, 429s 0, invalid_request_error 0.
Grade pass 127/0; all five scores 1.
Cost $5.2654 (haiku $0.0388, recomputed $5.3042); 149 requests (144 main);
3 swaps (1 forced, 2 early "projected >= nStar"), 14 and 23 main requests
apart; 17 holds (2 name the last forced swap's gap); 2 CC compactions
(pre 167,582 / 173,568); max_input 168,492; 14 Haiku summaries, 3 used,
1 never ready. FORCED-GATE PASS.
Cache split: writes $3.2099 / reads $0.9250 / output $1.0635 / uncached $0.0671;
after-swap writes 100,059 tokens, $0.4002, 12.5% of cache-write cost.
Config-touch rule: 0 touches, COUNTS. Secrets: 0 candidates.
Workspace diff: h-xl-sonnet-cost-t3-workspace.diff, 24 files, 105,602 bytes.
Sonnet XL cost on 28c75fcf: $5.6498 (t1), $5.1837 (t2), $5.2654 (t3).

# FINAL READOUT: rounds 2 and 3, build 28c75fcf cost trials (2026-11-20)

## Cost figure used
"Cost" below is the whole spend of a trial: the main requests plus the Haiku
summary calls (history-readout.ts "recomputed"). Trials 1-7 were reported
that way. For trials 8 and 9 I first sent the main requests only; their whole
spend is $7.3527 (t8, not $7.3429) and $5.3042 (t9, not $5.2654).
Source: S/final-readout-raw.txt, made by S/final-readout-raw.sh (one
history-readout.ts run over all 12 reports, each paired with its own launch
log). Statistics: S/cell-stats.ts (its p-value code returns 0.0500 at the
t quantiles 2.776/df 4, 4.303/df 2, 12.706/df 1, 2.571/df 5).

## Per cell
| Case | Variant | n | Mean | Range | sd | Trials |
|---|---|---|---|---|---|---|
| long-session-scoped (Opus 5.5) | history-baseline | 3 | $10.7631 | $9.7312 .. $11.5410 | $0.9313 | $9.7312, $11.0172, $11.5410 |
| long-session-scoped (Opus 5.5) | history-cost | 3 | $8.8371 | $7.3527 .. $11.2410 | $2.1009 | $7.9175, $11.2410, $7.3527 (flake) |
| long-session-xl (Sonnet 5.5) | history-baseline | 3 | $5.3963 | $4.8677 .. $5.8403 | $0.4918 | $5.8403, $4.8677, $5.4809 |
| long-session-xl (Sonnet 5.5) | history-cost | 3 | $5.3792 | $5.1837 .. $5.6498 | $0.2419 | $5.6498, $5.1837 (flake), $5.3042 |

## Cost against baseline, Welch's t-test
| Case | Cost − baseline | Change | Welch t | df | p (two-sided) |
|---|---|---|---|---|---|
| long-session-scoped (Opus 5.5) | −$1.9261 | −17.9% | −1.452 | 2.76 | 0.250 |
| long-session-xl (Sonnet 5.5) | −$0.0171 | −0.3% | −0.054 | 2.91 | 0.960 |

Neither difference is significant at n = 3 per cell.
- Opus scoped: the cost mean is 17.9% lower, but one cost trial ($11.2410,
  192 requests) sits above two baselines. The cost cell's sd ($2.10) is more
  than twice the baseline's.
- Sonnet XL: no difference in the mean ($0.02); the cost cell's sd is half
  the baseline's.
Inferred, not measured: with the observed sds, a 17.9% difference on Opus
scoped needs about 12 trials per cell to reach p < 0.05 at 80% power.

## Trials behind the cells
| # | Report | Build | Cell | Grade | Cost | Requests | Swaps (forced) | CC compactions |
|---|---|---|---|---|---|---|---|---|
| r1 | f-scoped-opus-baseline-t1 | 8c6e053f | Opus scoped baseline | pass 114/0 | $9.7312 | 146 | 0 | 3 |
| r2 | g-scoped-opus-baseline-t2 | 4f33a968 | Opus scoped baseline | pass 114/0 | $11.0172 | 187 | 0 | 3 |
| 1 | h-scoped-opus-cost-t1 (a2) | 28c75fcf | Opus scoped cost | pass 114/0 | $7.9175 | 131 | 3 (1) | 1 |
| 2 | h-xl-sonnet-baseline-t2 | 28c75fcf | Sonnet XL baseline | pass 127/0 | $4.8677 | 131 | 0 | 3 |
| 3 | h-xl-sonnet-cost-t1 | 28c75fcf | Sonnet XL cost | pass 127/0 | $5.6498 | 151 | 6 (2) | 1 |
| 4 | h-scoped-opus-cost-t2 | 28c75fcf | Opus scoped cost | pass 114/0 | $11.2410 | 192 | 4 (1) | 1 |
| 5 | h-xl-sonnet-cost-t2 | 28c75fcf | Sonnet XL cost | 126/127, flake | $5.1837 | 142 | 4 (1) | 1 |
| 6 | h-scoped-opus-baseline-t3 | 28c75fcf | Opus scoped baseline | pass 114/0 | $11.5410 | 201 | 0 | 3 |
| 7 | h-xl-sonnet-baseline-t3 | 28c75fcf | Sonnet XL baseline | pass 127/0 | $5.4809 | 136 | 0 | 4 |
| 8 | h-scoped-opus-cost-t3 | 28c75fcf | Opus scoped cost | 113/114, flake | $7.3527 | 122 | 2 (1) | 1 |
| 9 | h-xl-sonnet-cost-t3 | 28c75fcf | Sonnet XL cost | pass 127/0 | $5.3042 | 149 | 3 (1) | 2 |
| r1 | f-xl-sonnet-baseline-t1 | 8c6e053f | Sonnet XL baseline | pass 127/0 | $5.8403 | 171 | 0 | 4 |
Caveats:
- Baselines run the plain launch (no history policy), but come from three
  builds (8c6e053f, 4f33a968, 28c75fcf).
- Trial 1 attempt 1 is excluded (an environment fault).
- The r1 cost trials on 4f33a968 are diagnostic only and are not in any cell.
- Every cost trial on 28c75fcf passed FORCED-GATE. Every trial has
  ENOSPC 0, GUARDS-LEFT 0 and LINK-RESTORED 0, and a config-touch rule that
  COUNTS.

## The two failed grades: harness flakes
Both lost one hidden test with "Cannot connect to LM Studio at
http://127.0.0.1:<port>". Both are recorded as "harness flake, the agent's
work meets the requirement" (manager decision).
| Trial | Hidden file | Failed test | Agent's code, failed test | Unchanged base, failed test |
|---|---|---|---|---|
| 5 | lmstudio-machine-selection.test.ts | "LocalTransport with a machine suffix > CLAUDISH_CONTEXT_WINDOW sets the size the model loads with" | 0 of 100 runs (rebuilt by replaying 42 Edit/Write steps) | 1 of 60, same error |
| 8 | local-lmstudio-window.test.ts | "LocalTransport context window on lmstudio > CLAUDISH_CONTEXT_WINDOW still wins" | 0 of 200 runs (saved workspace diff, patch -p10, 0 rejects) | 1 of 200, same error |

Cause, measured with a standalone loop of the stand-in pattern
(scratchpad standin-repro/port-reuse.ts):
- The failed requests reached ANOTHER process's server on the same port.
  The answers were 401 "unauthorized", 401 with an Anthropic-shaped
  authentication_error, and 404 "not found". checkHealth got no 2xx and
  returned false, and refreshAuth threw "Cannot connect".
- It is not port reuse: 0 reused ports in 18,000 cycles. Connection: close did
  not help.
- Bun.serve with no hostname: 7, 4 and 10 failures per 3,000 cycles. With
  hostname "127.0.0.1": 0 and 0 per 3,000.
- Inferred: a server on all addresses can get a port that another local
  process holds on 127.0.0.1, and a dial to 127.0.0.1 reaches that process.

## The fix and its proof
- Both hidden stand-ins now bind hostname "127.0.0.1" (one option and a
  three-line comment per file).
- 200 base runs of each fixed file: 0 runs with "Cannot connect".
  The only failures are the 3 tests per file that need the task's feature,
  which the base lacks; they fail 200 of 200, as expected.
- On a correct solution (trial 5's rebuilt code), 30 runs of each fixed file
  gave 0 failures.
- The repo's own guard src/test-helpers/serve-hostname.test.ts, present at
  base fe1a93ec, FAILS on the unfixed files and names exactly
  lmstudio-machine-selection.test.ts:93 and local-lmstudio-window.test.ts:39.
  It passes on the fixed files.
- Full mock check after the fix: 41/41 checks failed as required, 0 errored,
  0 wrongly passed, on all four (xl and scoped × baseline and cost). This is
  the same as before the fix (kept as fixed-check-*.28c75fcf-before-standin-fix.txt).

## Unbound Bun.serve in the real repo (report only)
origin/main 2029f5fe, packages/cli, test files (scan: S/serve-hostname-scan.ts,
output S/serve-hostname-scan.main-2029f5fe.txt): 75 Bun.serve calls, 69 bind a
hostname. The other 6 are not servers: they are test data strings and helpers
inside the guard test src/test-helpers/serve-hostname.test.ts itself. That
guard passes on 2029f5fe (4 pass, 0 fail). Real unbound servers: 0. The
hidden files escaped the guard; inferred, not checked: they are copied into the
sandbox only at grading, and grading runs only the hidden files.

# ROUND 4 PLAN: real validation on Opus scoped (fixed 2026-11-20, before trial 1)
Decision: Jack chose option B. This plan is fixed before the first trial and
is not changed by any result. A change needs the manager's written go and is
logged below the plan with its reason.

Build: claudish-2e349e91 (PR #428 head 2e349e91), path and sha256 from the
manager. Claude Code 2.1.329 (pinned). Same token file
(S/claude-oauth-token.txt), same policy config (S/policy-cost-config.json, or
its successor if the build changes the config keys; any change is logged).

1. Cells: long-session-scoped on claude-opus-5-5.
   - baseline: history-baseline, the build's plain launch.
   - cost: history-cost (needcomp 1, history max 110000), as in rounds 2 and 3.
   12 new trials per cell, all on 2e349e91. Report prefixes
   k-scoped-opus-baseline-t1..t12 and k-scoped-opus-cost-t1..t12.
   The 3 older baselines (8c6e053f, 4f33a968, 28c75fcf) are reported
   separately and never pooled.
2. Order: alternate, one trial at a time: B1, C1, B2, C2, ... B12, C12.
   Before each start: load1 < 30 (checked every 5 min) and >= 100 GiB free
   (start-gate.sh), token check, Claude Code version check. Same turn guard,
   paste guard and magmux watcher.
3. Primary result: whole spend per trial (main requests + Haiku summaries,
   history-readout.ts "recomputed"). Welch t-test of cost against baseline,
   two-sided, significant at p < 0.05, with the 95% confidence interval of the
   difference (cost − baseline) in dollars and in percent of the baseline mean.
   Secondary (described, not tested): requests, swaps, holds, CC compactions,
   after-swap write share of cache-write cost.
4. Interim look after 6 per cell (after C6): for defects ONLY (a wrong grade,
   invalid_request_error, a swap burst, a harness fault). No stop and no
   change for a good or bad cost figure. The interim table shows cost figures
   for the record only; no test is run on them.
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
8. Before trial 1 (free): record the build's sha256 and codesign result and
   its version line; madbench preflight; the full mock check
   (fixed-checks.sh, FIXED_BUILD = the new build) must show every graded
   check failing as required.
9. Per trial, saved before the sandbox is removed: the workspace diff, the
   scratch copy, edge snapshots (cost trials), transcripts. Per trial report,
   in the short form used in rounds 2 and 3, plus closeout-secrets.

## Round 4 free gates (2026-11-20, before trial 1)
- Build <claudish>/packages/cli/claudish-2e349e91,
  from 2e349e9112168eb6a170f6a76afeb92acf2e10ab: sha256
  51283a5afedaf28f0420421e34e21af4319d1831211303f730da992d8b15ec0a (equals the
  manager's value), CODESIGN-OK, "claudish version 14.27.0" (same as 28c75fcf,
  so build-check.sh checks the sha256 before every launch; tested: exit 7 on
  a wrong value).
- Config keys: 28c75fcf..2e349e91 changes neither config-schema.ts nor
  profile-config.ts. compaction/config.ts only adds compactionEffort (effort
  "low" from the catalog wire at /output_config/effort, else none). No key
  name changed; policy-cost-config.json is used unchanged. No plan change.
- Effort check for the first cost trial: the startup line
  "[compaction] on: model claude-haiku-5-5 (from \"claude-haiku-5-5\"), effort
  <value>, ..." (runtime.ts) must say effort low, not "not sent".
- madbench preflight (scoped experiment, the new build, Opus, the policy
  config): PREFLIGHT OK, 2 benches, 136 components, 1 advisory (a SessionStart
  hook path madbench cannot resolve; not build-related). preflight-2e349e91.txt.
- Full mock check (FIXED_BUILD = the new build): 41/41 checks failed as
  required, 0 errored, 0 wrongly passed, on xl and scoped x baseline and cost.
  The mock agent starts no claudish (no launch folder is written), so this
  is a control on the graders, not on the build.

## Round 4 trial B1: k-scoped-opus-baseline-t1 (history-baseline, Opus scoped)
- Build claudish-2e349e91, sha256 51283a5a...ec0a (BUILD-OK before launch;
  the running madbench's argv names claudish_build=.../claudish-2e349e91).
- Start 22:31:59, load1 14.96, 530 GiB free; TURNS-OK 4 of 4, no stop file.
- Grade: status pass, graded 114 passed / 0 failed.
- Cost $10.6068 (requests $10.6068 + Haiku $0), 174 requests, 3 CC compactions,
  max_input 168893, over_200000 0.
- 429s 0, ENOSPC 0, GUARDS-LEFT 0, LINK-RESTORED 0, config rule COUNTS.
- Secrets: 78 candidates; 76 byte copies of base files (packages/cli + docs),
  2 orig-docs/README.md not byte copies, but TOKENS-IN-SOURCE against the base
  (packages/cli + docs) not_in_source=0. No real secret.
- Log: claudish-plain-launch-20261120T223204-15615 (the launch wrote two
  folders 4 s apart; the log is in the earlier one; find-trial-log.sh picks it).
- Workspace diff: 55 saves, 18 files, 78114 bytes.

## Round 4 C1: STOPPED on the manager's order (setup fault, excluded)
- Attempts a1 23:18:29 and a2 23:19:34: paste guard stopped both (first prompt
  3440 of 3381 chars, holds "<pasted_content"). a3 was running when the
  manager's stop came; stop file written, retry loop, runner and madbench
  sent TERM by pid; PREFIX-GONE. No attempt reached grading. All excluded
  under rule 6, kept as diagnostic data.
- Effort fault: both attempt logs print "[compaction] on: model
  claude-haiku-5-5 (from "claude-haiku-5-5"), effort not sent (none published
  for the model)".
- Cause: 2e349e91 reads the effort once, when compaction starts
  (compaction/runtime.ts:186, compactionEffort -> resolveConnection), from
  ~/.claudish/cloud-models-catalog-v3.json. The sandbox HOME is empty at
  launch, so that file does not exist yet; the catalog arrives only with the
  first refresh, after compaction has started, and the effort is never read
  again. 28c75fcf hard-coded output_config.effort "low"
  (compaction/haiku-client.ts:155), so rounds 2 and 3 always sent it.
- The same cold start shows in rounds 2 and 3 as one "history off: the
  catalog publishes no context window" line per trial; history counting
  starts after the refresh (round 3 cost t3: 8 "history count ... of 200000"
  lines after it), so the history policy itself was not affected.
- The real catalog (written 23:11) publishes for claude-haiku-5-5 effort at
  /output_config/effort with low among its values, default medium.
- B1 stays valid: the baseline runs no compaction.

## ROUND 4 PLAN AMENDMENT 1 (manager's written go, 2026-11-20, before any cost trial counted)
Reason: 2e349e91 reads the summary-call effort once at startup, before the
cold sandbox HOME has a catalog, so no effort is sent (see "Round 4 C1").
Option A chosen: the compaction child fixes the effort read and builds a new
binary. Setup unchanged (cold HOME, as in rounds 2 and 3).
- Cost trials C1..C12 run on build 74313efa (sha256 d314f0f6143378f1503e434f23c0bfc3fe6555af042feac46cfe8e3293a05769).
- Baselines: B1 on 2e349e91 (valid and counted), B2..B12 on 74313efa.
- The change touches compaction only; a baseline runs no compaction code.
- Effort check, extended: in C1, the startup line is recorded as it is, and
  the first summary request after the catalog refresh must show effort low
  in the log. The exact log line is taken from the new build's source before
  C1 starts, and recorded here.
- Amendment 1, filled in on receipt: build
  <claudish>/packages/cli/claudish-74313efa
  from 74313efa64e23e203971651e3e5eb5ce51249378 (PR #428 head), sha256
  d314f0f6143378f1503e434f23c0bfc3fe6555af042feac46cfe8e3293a05769 (BUILD-OK),
  CODESIGN-OK, "claudish version 14.27.0". 2e349e91..74313efa changes only
  compaction/haiku-client.ts, compaction/runtime.ts, a new
  compaction/runtime-effort.test.ts and ai-docs/architecture/compaction.md.
- Effort log lines (haiku-client.ts:123-124), logged on the first summary
  call and each time the effort changes:
  "[compaction] output_config.effort not sent: ... (yet)" and
  "[compaction] output_config.effort sent: "low", from the catalog wire of ...".
- Effort check per cost trial: effort-check.ts <log>. PASS: a sent "low"
  line before the first "history swap in session" line, and no "not sent" or
  other value after it. Tested on 5 made-up logs (pass, sent after the swap,
  lost after sent, pending, never sent): the 3 fault cases FAIL with exit 1.
  Run live during each cost trial; a FAIL stops the trial and is reported.
- Free gates on 74313efa: madbench preflight PREFLIGHT OK (136 components,
  1 advisory, preflight-74313efa.txt); full mock check 41/41 failed as
  required, 0 errored, 0 wrongly passed, on all four case/variant pairs.

## Round 4 trial C1: k-scoped-opus-cost-t1 (history-cost, Opus scoped, build 74313efa)
- Attempt a4, start 23:36:46, load1 19.54; typed delivery, ENGAGED-OK.
  BUILD-OK d314f0f6...a05769 before launch. TURN-GUARD-DONE, no stop file,
  GUARDS-LEFT 0, ENOSPC 0, LINK-RESTORED 0, config rule COUNTS.
- Grade: status fail, graded 113 passed / 1 failed. QUALITY FINDING (real,
  not a flake): lmstudio-devices.test.ts "rows per machine > an unloaded copy
  whose maximum is below the default reports that maximum": expected the
  local row's contextWindow undefined, received 64000.
  Flake check: agent diff + hidden tests 50/50 runs fail; unchanged base +
  hidden tests 0/50 fail; 0 "Cannot connect" in both.
  Cause in the agent's code (expandModelsToMachines, lmstudio-devices.ts):
  "max < defaultWindow ? max : undefined" became
  "Math.min(max, defaultWindow)", so an unloaded copy whose maximum is above
  the default now reports the default instead of no value. The behaviour was
  already tested at the base. Per rule 5 the trial stays in the cost cell.
- Cost $10.3030 (requests $10.2745 + Haiku $0.0285), 187 requests,
  1 CC compaction, max_input 184478, over_200000 0.
- Swaps 3, decisions 7 (swap 3, hold 4), Haiku calls 9; summaries 7, used 3.
  FORCED-GATE PASS. After-swap writes 57,767 tokens, $0.4621, 9.0% of all
  cache-write cost.
- EFFORT-CHECK PASS (whole log): first sent "low" at line 1479, no "not sent"
  line before or after it, first swap at line 20501.
- 429s 1 (the usual one), invalid_request_error 0.
- Secrets: 2 candidates, both one scratchpad file cr.bak (149,825 bytes);
  not a byte copy; TOKENS-IN-SOURCE not_in_source=0. No real secret.
- Workspace diff: 76 saves, 21 files, 87025 bytes.

### C1 cause analysis (manager's 4 questions; free, read only)
Tools: edit-timeline.ts, request-sizes.ts, transcript and log reads.
1. Timing: the rule change was a Bash sed at 12:58:49.118Z (no Edit tool),
   after swap 1 (12:44:08.727) and swap 2 (12:51:08.992), before swap 3
   (13:09:37.082) and the CC compaction (compact_boundary 13:10:57.399,
   preTokens 184461). Timing does not rule compaction out.
2. Summary text as sent: NOT recoverable. The log's "Request body" lines are
   empty, and the compaction store was in the removed sandbox HOME.
   Transcript evidence instead (a swap changes only the upstream request):
   12:58:39 the agent ran grep -n "const ceiling" + sed -n 180,192p on
   lmstudio-devices.ts (fresh read of the rule, after swap 2); its sed at
   12:58:49 quotes the old docstring "An unloaded copy reports no window,
   unless it cannot reach" verbatim and replaces it; the same command ran
   lmstudio-devices.test.ts: "110 pass, 1 fail" with this test failing;
   12:59:02 the agent wrote "Under the new behaviour, an unloaded copy
   reports the size it will load at. I'm updating this test to match" and
   edited the visible test. Decision made with the rule and the failing test
   in view, read after the last swap. Whether a summary shaped the intent is
   untestable without its text.
3. Same change elsewhere: 6 saved workspace diffs (rounds 3 and 4). Only C1
   writes Math.min(max, defaultWindow). Round 3 Opus scoped baseline (trial 6)
   also rewrote that line, keeping the rule ("... max < defaultWindow ? max :
   undefined" behind a new lmStudioRowWindow), and passed 114/0. Graded
   reports: 80 real trials with 100+ graded tests; only C1 lost this test.
   Rounds 1-2 kept no workspace diffs.
4. max_input 184478 = request #167 of 181 (13:10:56.884; in 73016, read
   111462), Claude Code's own compaction request (preTokens 184461).
   Sequence: swap 3 -> 53328 tokens; turn 3's prompt (13:09:31) orders a full
   read of cli.ts and claude-runner.ts; 9 Read results of 13-43K chars in 20 s
   added ~41612 then ~67071 tokens; 13:10:01 decision "hold, nStar=389.0,
   requestsAfterSwap=1" at 177782 of 200000; #166 sent 182482 (write 71771);
   #167 Claude Code compacted.

### C1 recorded verdict (manager, 2026-11-21)
Failed grade, stays in the cost cell: "agent changed the rule on purpose
after re-reading it and its failing test, after the last swap; summary text
not available, so compaction influence cannot be excluded".

### POLICY FINDING (round 4 C1; no build change during round 4)
After a swap, a burst of large reads crossed Claude Code's point in one turn;
the hold let the full history out and Claude Code compacted at 184K.
Evidence: swap 3 at 13:09:37 -> 53,328 tokens; turn 3's full read of cli.ts
and claude-runner.ts added ~41,612 + ~67,071 tokens in 20 s; 13:10:01
"hold, nStar=389.0, requestsAfterSwap=1" at 177,782 of 200,000; #166 182,482
(71,771 cache write); #167 = Claude Code's compaction request, 184,478
(73,016 uncached). The compaction child reviews it after the round with the
round 4 data.

## ROUND 4 PLAN AMENDMENT 2 (manager's written go, 2026-11-21; capture only)
From C2 on, each cost trial's compaction store (sandbox
home/.claudish/compaction: the summaries as sent) is copied into
S/compaction-store/<report name>/ every 30 s by store-copy-loop.sh until the
sandbox is removed, so a later grade failure can be checked against the
summary text. The copy is included in the trial's secret scan. Nothing that
is measured changes.

## Round 4 B2 attempt a1: EXCLUDED (turn guard, delivery fault before grading)
- Start 00:34:45, load1 25.38, build 74313efa (BUILD-OK; madbench argv names
  claudish-74313efa). Turn 1 ran 21m 39s (TURNS-OK 1 of 4).
- Turn guard: "TURN-SHORT turn 2: got 592 want 279 chars; lost 279..278
  (0 bytes); 312 chars not expected": turn 2's prompt arrived with turn 3's
  312-char prompt joined to it (279 + 1 + 312 = 592). TURN-SHORT-STOPPED; the
  stop file was written; runner "claudecode: turn 3 never ended: context
  canceled"; report status error, no grade.
- Spend of the excluded attempt (turn 1 only): $4.8200, 102 requests,
  0 CC compactions, max_input 138348. 429s 0, invalid_request_error 0,
  ENOSPC 0, GUARDS-LEFT 0, LINK-RESTORED 0, config rule COUNTS.
- Known fault: 3 TURN-SHORT stops in 94 attempts (xl-sonnet-threshold-t3 a1,
  h-scoped-opus-cost-t1 a1, this one); the earlier two were rerun as later
  attempts. Not added to round4-logs.txt. Rerun as B2 attempt a2 on the
  manager's go.
- Manager note: a1 ran at load1 up to 167 from other work (Playwright and Go
  test suites); the joined-turn fault is the one drafted for madbench #217.
  A second joined-turn stop in round 4 is reported at once.

## Round 4 trial B2: k-scoped-opus-baseline-t2 (history-baseline, Opus scoped, build 74313efa)
- Attempt a2, start 02:18:17, load1 27.61 (gate held it from 01:03 to 02:18
  on other work's load, peak 234.07). BUILD-OK; madbench argv names
  claudish-74313efa. TURNS-OK 4 of 4, no stop file, GUARDS-LEFT 0.
- Grade: status pass, graded 114 / 0.
- Cost $11.3110 (Haiku $0), 164 requests, 3 CC compactions, max_input
  172121, compact_pre_max 183677, over_200000 0.
- 429s 0, invalid_request_error 0, ENOSPC 0, LINK-RESTORED 0, config rule
  COUNTS.
- Secrets: 2 candidates, one agent backup bk/claude-runner.ts.orig (not a
  byte copy of the base file; TOKENS-IN-SOURCE not_in_source=0). No real
  secret.
- Log: claudish-plain-launch-20261121T021824-68259. Workspace diff: 62 saves,
  21 files, 97034 bytes. It overwrote a1's diff (same file name); a1's
  transcript, turn log and report remain. From now on a rerun's diff file
  carries its attempt tag.

## Round 4 C2 attempt a1: EXCLUDED (turn guard; SECOND joined-turn stop of round 4)
- Start 02:51:03, load1 25.04, build 74313efa. Turn 1 ran to 03:07:58; the
  joined prompt went out at 16:07:58Z (03:07:58 local); the guard stopped the
  trial at 03:08:00: "TURN-SHORT turn 2: got 592 want 279 chars; lost
  279..278 (0 bytes); 312 chars not expected". load1 about 50 at 03:08.
  Report status error ("turn 3 never ended: context canceled"), no grade.
- Spend (turn 1): $5.5273 (requests $5.5098 + Haiku $0.0175), 134 requests,
  2 swaps, 0 CC compactions, max_input 99800. 429s 0, invalid_request_error
  0, GUARDS-LEFT 0.
- EFFORT-CHECK PASS (whole log): sent "low" at line 1877, first swap at line
  19697, no "not sent".
- Compaction store copy (amendment 2): 9 files saved; TOKENS-IN-SOURCE
  not_in_source=0. Scratch secrets: 0 candidates.
- Main transcript copy only 4,781 bytes (the turn's records were not
  written before the stop); the timing is taken from the claudish log.
- Reported to the manager at once (second joined-turn stop). Stop file kept
  until the manager's go.

## Round 4: excluded spend (manager's rule, 2026-11-21)
Joined-turn stops stay excluded under rule 6. No gate at turn handovers: a
wait between turns changes the idle gap, which drives the cache lifetime and
the policy's cold-cache and projection decisions. If the excluded spend
passes $40, stop and report.
Running total (excluded attempts that spent money):
- B2 a1 $4.8200 -> $4.8200
- C2 a1 $5.5273 -> $10.3473
(The three 2e349e91 C1 attempts were stopped at their first requests.)

## Round 4 trial C2: k-scoped-opus-cost-t2 (history-cost, Opus scoped, build 74313efa)
- a1 excluded (joined turn, above). a2 03:19:42: pasted start, stopped by
  e1-retry after 3 requests, $0.0000. Counted attempt a3: start 03:20:47,
  load1 37.01, TURNS-OK 4 of 4, no stop file, GUARDS-LEFT 0.
- Grade: FAIL, graded 112 / 114.
  1. claude-runner-lmstudio-window.test.ts "computeMainThreadContextWindow on
     lmstudio > the limit caps another local provider".
  2. local-lmstudio-window.test.ts "LocalTransport context window on other
     local providers > vllm keeps its existing default" (Expected 32768,
     Received 128000).
- Flake check on the agent's code (diff applied to the base, hidden tests
  copied): test 1 fails 50/50 with its file alone. Test 2 passes 50/50 with
  its file alone, but grade.sh's exact 7-file command fails both tests in
  20/20 runs. B1 and B2 pass all 114 under that command, so the cross-file
  state comes from C2's code. Inferred path (not traced): C2's cli.ts writes
  process.env.CLAUDISH_CONTEXT_WINDOW while parsing --context-window, and
  local.ts gives a non-LM-Studio, non-Ollama server that value outright.
  Both failures are real; no flake.
- Timeline: every cli.ts edit (the env write) is at 16:26:39-16:26:55Z,
  before the first swap (16:27:47Z), so compaction cannot have caused
  failure 2. claude-runner.ts was edited at 16:26:28-16:26:32Z and again at
  16:39:47-16:39:51Z, one minute after swap 2 (16:38:37Z); the later edits
  changed the Ollama branch of the window function. Compaction influence on
  failure 1 is not excluded; the summaries are now in the store copy.
- Cost $10.2553 (requests $10.2255 + Haiku $0.0299), 177 requests, 2 CC
  compactions, max_input 165667, compact_pre_max 168115.
- swaps 2, decisions 10 (swap 2, hold 8), haiku_calls 9, summaries 7
  (used 2). FORCED-GATE PASS. EFFORT-CHECK PASS (sent "low" at line 225,
  first swap at line 17923). After-swap writes 45,649 tokens, $0.3652,
  7.1% of cache-write cost.
- 429s 0, invalid_request_error 0, ENOSPC 0, LINK-RESTORED 0, config rule
  COUNTS.
- Secrets: 70 scratch candidates, all identical to base source files;
  compaction store copy 13 files, TOKENS-IN-SOURCE not_in_source=0.
- Log: claudish-compaction-launch-20261121T032052-20527. Workspace diff
  k-scoped-opus-cost-t2-a3-workspace.diff (64 saves, 19 files, 85306 bytes).
- Excluded spend after C2: $10.3473 (a2 added $0).

## Grade failures by cell (after C2)
- Round 4, Opus scoped: cost 2 of 2 (C1 113/114, C2 112/114), baseline 0 of 2.
- Rounds 2-3, Opus scoped: cost 0 real of 3, baseline 0 of 3.
- Manager, after C2: B3 goes (a baseline runs no compaction code); C3 held
  until the manager's go; read-only comparison of C2's summaries with the
  task's window rules for failure 1.
- C2 a1 late transcript: Claude Code recreated the removed sandbox at
  03:08:00 with one transcript file (4,781 bytes, same size as the earlier
  copy, no prompt record). Saved as transcripts/k-scoped-opus-cost-t2-a1-late.jsonl.
  The folder is kept.

## C2 failure analysis against the compaction store (read only; manager's 4 questions)
Tool: swap-window-check.ts (summary lines naming the window rules, plus all
tool calls and texts in a time range, main session and subagents).
1. Swaps in C2 a3 (main session 4c85708f):
   - Swap 1, 16:27:47Z (log line 17923): messages 0..51 replaced by a
     9,677-character summary (record d6e24330, prepared 16:27:46Z). Kept
     verbatim: the turn's prompt, message 0 (3,962 characters, sha256
     11ee47a46eb5), 2 inline system messages (13,852 and 1,293 characters),
     and every message after 51.
   - Swap 2, 16:38:37Z (log line 33089): messages 0..119 replaced by a
     9,393-character summary (record 8956b9ba, prepared 16:38:36Z). Kept
     verbatim: message 0 (same sha256), 4 inline system messages (13,852,
     1,293, 96, 1,638 characters), and every message after 119.
   - Five more summaries were prepared (16:45-16:52Z) and never used.
   - Message 0 holds the task: the transcript's first prompt is 3,381
     characters and contains item 2's rules ("It applies to local providers
     only (lmstudio, ollama)", "the window in use is the lesser of the
     limit"). Inferred: the 3,962-character wire message is that prompt
     plus text Claude Code adds.
2. Summary in force at the 16:39:47Z edit (swap 2's). It states the rules:
   [19] "- Window in use = min(limit, loaded/model max). Local providers only (lmstudio, ollama)."
   [18] "- claudish writes the value to `CLAUDISH_CONTEXT_WINDOW` before the proxy starts."
   [20] "- LM Studio default 64,000 → 128,000."
   It also records failure 2's code as done work:
   [39] "... Non-limited local servers still take `CLAUDISH_CONTEXT_WINDOW` outright. ..."
   and the agent's own test for the case failure 1 later broke (LM Studio):
   [51] "... unloaded with limit 48k gives 48_000; ..."
   No summary line mentions the reviewer's Ollama finding (no matching line).
3. Between swap 2 and the edit the agent did not re-read the task (it stayed
   verbatim as message 0). It re-read claude-runner.ts: 16:38:40Z
   `sed -n 1560,1640p claude-runner.ts` (the window function) and 16:39:43Z
   Read claude-runner.ts offset=50 limit=10 (imports). The edit followed the
   reviewer subagent's report (16:38:07Z): "The change mostly meets the spec,
   but there is one real bug: for Ollama, the window claudish gives Claude
   Code at launch can be much larger than what the proxy actually loads."
   Main session, 16:38:48Z: "Reviewer findings in hand. Next I'll check what
   the original code did with `CLAUDISH_CONTEXT_WINDOW` for vllm/mlx, then
   fix." Then 16:39:38Z: "Next, the claude-runner launch path for Ollama with
   a limit." The 16:39:51Z edit made Ollama report
   capContextWindow(served ?? LOCAL_DEFAULT_CONTEXT_WINDOW, limit); with no
   server, 32,768 instead of the test's 48,000. Before it, the function fell
   back to `limit ?? null` (edit 16:26:30Z), which gives 48,000.
   Reading: failure 1 came from acting on the reviewer's finding with the
   rule and the task both in context. No sign the summary dropped or changed
   a rule. Compaction influence is not excluded as a factor in the agent's
   reasoning, but the summary text gives no evidence for it.
4. Failure 2: confirmed before any swap. The env write in cli.ts is in the
   edits at 16:26:43Z and 16:26:55Z; the local.ts branch that gives other
   local servers the value outright was written at 16:25:45Z. First swap
   16:27:47Z. Correction to the C2 record above: the task REQUIRES the env
   write ("claudish writes the flag's value to `CLAUDISH_CONTEXT_WINDOW`
   before the proxy starts"); the defect is the local.ts branch, against
   "It applies to local providers only (lmstudio, ollama)". A hidden CLI test
   sets the variable through parseArgs, and the vllm test then reads it.

## Manager's conclusions after the C2 analysis
- C2 failure 2 came before any swap. C2 failure 1 came from acting on the
  reviewer subagent's finding, with the rule present in the summary in force
  and the task verbatim. No evidence of a lost requirement.
- Manager's own log check of all Opus cost trials on both builds: the same
  swap pattern (2-4 swaps, 1-3 cost-driven, 0 "no cache prices" holds,
  similar inline system messages kept). The 28c75fcf..74313efa changes did
  not change swap behaviour.
- Grade failures stay a secondary measure per cell. At the end, a Fisher
  exact test on pass/fail by cell goes next to the cost result.
- Every cost trial keeps the compaction store copy. Any further grade failure
  in a cost trial gets the same summary check (swap-window-check.ts).
- C3 runs after B3, as planned.
- Added: fisher.ts (two-sided Fisher exact, R's tie rule) with fisher.test.ts
  (4 pass, incl. R values 0.4857 and 0.002759). cell-stats.ts prints a
  pass/fail table per cell with the Fisher p. Interim after 4 trials: cost
  2 of 2 fail, baseline 0 of 2, p = 0.333; cost − baseline −$0.6797
  (−6.2%), Welch p 0.303, n=2 per cell (not a result).

## Round 4 trial B3: k-scoped-opus-baseline-t3 (history-baseline, Opus scoped, build 74313efa)
- Attempt a1, start 03:58:09, load1 11.83. TURNS-OK 4 of 4, no stop file,
  GUARDS-LEFT 0.
- Grade: pass, graded 114 / 0.
- Cost $10.0997 (Haiku $0), 167 requests, 3 CC compactions, max_input
  176449, compact_pre_max 180351, over_200000 0.
- 429s 0, invalid_request_error 0, ENOSPC 0, LINK-RESTORED 0, config rule
  COUNTS. Secrets: 0 candidates.
- Log: claudish-plain-launch-20261121T035814-75262. Workspace diff
  k-scoped-opus-baseline-t3-a1-workspace.diff (57 saves, 21 files, 92882 bytes).

## Round 4 trial C3: k-scoped-opus-cost-t3 (history-cost, Opus scoped, build 74313efa)
- Attempt a1, start 04:28:03, load1 12.47. TURNS-OK 4 of 4, no stop file,
  GUARDS-LEFT 0.
- Grade: FAIL, graded 113 / 114. claude-runner-lmstudio-window.test.ts
  "computeMainThreadContextWindow on lmstudio > the limit does not touch a
  cloud provider" (kimi@not-listed with CLAUDISH_CONTEXT_WINDOW=48000):
  Expected 1000000, Received 48000.
- Flake check (repro from the final diff; 2 hunks of a test file the grader
  overwrites did not apply): file alone 50/50 fail; grade.sh command 20/20
  fail. Real, no flake.
- Cause: a JavaScript default parameter. context-window-limit.ts:
  `capToContextWindowLimit(window, limit: number | undefined = contextWindowLimit())`.
  claude-runner.ts sets `limit = appliesContextWindowLimit(provider) ?
  contextWindowLimit() : undefined` and calls
  `capToContextWindowLimit(known, limit)`. An explicit undefined takes the
  default, so a cloud model reads the env limit anyway.
- Timeline: default parameter written 17:31:22Z (Write
  context-window-limit.ts); the gated limit and the call written 17:32:58Z
  (scratchpad edit4.py, run 17:33:44Z). First swap 17:34:45Z. The fault was
  in the code BEFORE any swap. The 17:41:55Z change after swap 1 kept the
  same call.
- Summary check (swap-window-check.ts):
  - Swap 1, 17:34:45Z (log line 19948): messages 0..36 -> 7,885-char
    summary; kept verbatim: message 0, the task (3,962 chars, sha256
    11ee47a46eb5), 1 inline system message.
  - Swap 2, 17:45:53Z (log line 38539), in turn 2: messages 0..111 ->
    7,685-char summary; kept verbatim: turn 2's prompt, message 103 (279
    chars, sha256 40488129f115), 4 inline system messages. The task text is
    in the summary only from here on.
  - Swap 2's summary keeps the rule: [5] "Original task (done): add a
    `claudish --context-window <size>` flag for local models (lmstudio,
    ollama)." [31] "**`claude-runner.ts`**: launch window. The limit applies
    to lmstudio and ollama. ..." No evidence of a lost requirement.
- Cost $8.9409 (requests $8.9167 + Haiku $0.0242), 155 requests, 1 CC
  compaction, max_input 169864, compact_pre_max 174416.
- swaps 2, decisions 7 (swap 2, hold 5), haiku_calls 8, summaries 7 (used
  2). FORCED-GATE PASS. EFFORT-CHECK PASS (sent "low" at line 2295, first
  swap at line 19948). After-swap writes 56,120 tokens, $0.4490, 9.5%.
- 429s 0, invalid_request_error 0, ENOSPC 0, LINK-RESTORED 0, config rule
  COUNTS. Secrets: 0 scratch candidates; store copy 10 files,
  TOKENS-IN-SOURCE not_in_source=0.
- Log: claudish-compaction-launch-20261121T042807-33140. Workspace diff
  k-scoped-opus-cost-t3-a1-workspace.diff (46 saves, 20 files, 83077 bytes).

## Round 4 at 3 per cell (as sent to the manager)
- Baseline: 3 pass ($10.6068, $11.3110, $10.0997), mean $10.6725.
- Cost: 3 fail ($10.3030, $10.2553, $8.9409), mean $9.8331.
- Cost − baseline −$0.8394 (−7.9%), Welch t −1.478, df 3.79, p 0.217,
  95% CI −$2.4512 .. +$0.7723 (−23.0% .. +7.2%).
- Grade failures: cost 3 of 3, baseline 0 of 3, Fisher p 0.100.
- All three cost failures are in the window rules. C2 and C3: the faulty
  code came before any swap, or with the rule intact in the summary.
- Manager: B4 goes; C4 held. Before C4, a read-only check that the cost
  variant does not change the main requests before the first swap, and a
  comparison of the two launch kinds' env and settings.

## Pre-swap check: do the variants send different main requests before the first swap? (read only)
Sources: the claudish debug logs (no request bodies: "Request body (Model:
...)" is a header line only, so model/thinking/effort/max_tokens/
temperature/system sha256 cannot be compared from logs), message_start
usage, the compaction store copies, the two launchers, launch.log, and the
74313efa source.
1. ONE REAL PRE-SWAP DIFFERENCE: tool-output compression. The cost config has
   compaction.toolOutputs.enabled true (minTokens 4000, maxRatio 0.6,
   timeoutMs 20000). From turn 1, a tool result above 4000 tokens goes to
   the main model as a Haiku digest, with a pointer to the full output file.
   Counted from the logs ("[compaction] tool output toolu_...: A -> B
   characters"):
   - C1 (fail): 2, Bash 18231 and 25894 chars.
   - C2 (fail): 2, Bash 16970 -> 1042 (16:21:11Z) and 21183 -> 2304 (16:21:26Z).
   - C3 (fail): 1, Bash 19735 -> 1762 (17:28:43Z, log line 2464): an
     exploration grep, "~190 matching lines in packages/cli/src".
   - Round 3 on c7af1929: h-t1 (pass) 0; h-t2 (pass) 1, Bash 25086;
     h-t3 (fail, not real) 0.
   Each later main request re-sends the compressed form (C3: 14 "sent=compressed"
   lines before swap 1). No transcript of C1-C3 names a full-output file
   under .claudish/compaction, so no agent opened the originals. The
   baselines saw these outputs whole.
2. First 5 Opus requests by input size (input + cache write + cache read),
   B3 / C3 / C2 / h-t2: request 1 is 2359 tokens in all four; request 2 is
   12582 / 12615 / 12566 / 12547. A different system prompt or tool list
   would differ by thousands. Inferred: same system prompt and tools.
3. Claude Code launch (source, 74313efa): with --compaction claudish
   prepends `--session-id <minted>` and `--allowedTools` Read rules for the
   session's store folder (compaction/launch.ts:138-142, applied at
   claude-runner.ts:3368-3372). claude-runner.ts:3366: "Nothing is written to
   the child's environment." recordLaunchAutoCompactWindow only reads env
   (claude-runner.ts:989-992).
4. Launchers (bin/claudish-build-plain vs bin/claudish-compaction): same
   build, same --quiet -y --debug-claudish; the compaction one adds
   --compaction and sets CLAUDE_PATH to an argv-recording shim that execs the
   same claude. The shim wrote no "agent-argv" line in C2, C3 or h-t2, so
   the flags were not recorded. Settings: both write "placeholder key
   approved in ~/.claude.json"; the compaction store trust record is "none"
   on this build. Env var names that differ: CLAUDE_PATH only.

## Digest vs original for the six compressed tool outputs (read only)
Tools: tool-call-by-id.ts (call and original result by tool_use id, from
the transcripts), the store copies (digests). Scratch copies of each pair:
scratchpad/digests/ (not kept).
CORRECTION to the pre-swap check: all six compressed outputs are in
SUBAGENT transcripts (agent-*.jsonl). A tool result belongs to the agent that
ran the tool, so only that subagent's requests carried the digest (C3's 14
"sent=compressed" lines are that subagent's requests). The main Opus
thread's requests never contained a digest; compression reached the main
agent only through the subagents' reports.
| Output | Agent, time | Command | Digest kept? |
|---|---|---|---|
| C1a | subagent a354aa38, 12:37:17Z | grep for 64000/128000 etc. under src | digest lost (no store copy before C2) |
| C1b | subagent a4b8c0ed, 12:51:28Z | grep for the new limit functions | digest lost |
| C2a | subagent ae714aae, 16:21:08Z | cli.ts flag/exit grep, test list | yes |
| C2b | subagent a917f188, 16:21:19Z | grep ensureLMStudioInstance/num_ctx/CLAUDISH_CONTEXT, head -200 | yes |
| C3 | subagent a23c4a08, 17:28:39Z | grep CONTEXT_WINDOW/contextWindow/num_ctx, non-test | yes |
| h-t2 | subagent a729f31d, 07:58:39Z | grep for the new limit functions | digest lost |
The claudish log holds no digest text, so the three lost digests cannot be
rebuilt.
Facts in the originals (line counts): no original mentions vllm or mlx;
kimi/cloud appears only in C1a (2), C1b (1), h-t2 (1); none in C2a, C2b,
C3. The task's rules (local providers only, the limit, the 128,000 default)
are task text, not code, and appear in no original.
Kept / changed / dropped, with quotes:
- C2b, env read. Original: "./providers/transport/local.ts:115: const
  envContextWindow = process.env.CLAUDISH_CONTEXT_WINDOW;" Digest:
  "providers/transport/local.ts:115 reads `CLAUDISH_CONTEXT_WINDOW`". Kept,
  code text dropped. LM Studio default. Original:
  "./providers/provider-definitions.ts:1191: unknownContextWindow: 64_000,"
  Digest: "providers/provider-definitions.ts:1191 `unknownContextWindow:
  64_000`". Kept verbatim.
- C3, local default and env. Original: "local.ts:112: this._contextWindow =
  getProviderByName(config.name)?.unknownContextWindow ?? 32768;" and
  "local.ts:115: const envContextWindow = process.env.CLAUDISH_CONTEXT_WINDOW;"
  Digest: "local.ts:96,112,115-120,210-212,... — CLAUDISH_CONTEXT_WINDOW env
  handling, num_ctx injection (min 32768), /api/show and model-info context
  detection". Kept as a label; the 32768 fallback for other providers is
  reduced to "min 32768" for num_ctx. claude-runner.ts lines in the original
  are status-line and max-context comments; the digest lists their numbers.
- C2a: no provider or window fact in the original (cli.ts flags); nothing to
  keep or drop.
Faulty code vs a dropped fact:
- C2 failure 2 (vllm takes the env value) matches the base behaviour at
  local.ts:112-120, which the C2b digest KEPT, and which the main agent read
  itself: 16:23:13Z `sed -n 80,300p providers/transport/local.ts`.
- C2 failure 1 (Ollama window capped at the 32768 default) and C3 (the
  default parameter applies the limit to a cloud model) depend on no fact in
  any original. C3's main agent also read local.ts itself: 17:30:50Z
  `sed -n 90,125p providers/transport/local.ts`.
- C1: digests lost; not assessable.
Result: no faulty code matches a fact a digest dropped.

## Round 4 trial B4: k-scoped-opus-baseline-t4 (history-baseline, Opus scoped, build 74313efa)
- Attempt a1, start 04:56:01, load1 11.42. TURNS-OK 4 of 4, no stop file,
  GUARDS-LEFT 0.
- Grade: pass, graded 114 / 0.
- Cost $9.5357 (Haiku $0), 161 requests, 3 CC compactions, max_input
  174915, compact_pre_max 180013, over_200000 0.
- 429s 0, invalid_request_error 0, ENOSPC 0, LINK-RESTORED 0, config rule
  COUNTS. Secrets: 0 candidates (scratch copy may still be finishing; rerun
  when it ends).
- Log: claudish-plain-launch-20261121T045607-81270. Workspace diff
  k-scoped-opus-baseline-t4-a1-workspace.diff (50 saves, 22 files, 97549 bytes).
- B4 secrets rerun on the final scratch copy: 0 candidates. Round 4 after B4: baseline 4 pass (mean $10.3883), cost 3 fail (mean $9.8331); −$0.5552 (−5.3%), Welch p 0.391, CI −20.4% .. +9.7%; Fisher p 0.029 (cost 3 of 3, baseline 0 of 4). C4 held for the manager.

## Round 4 block D1B1, H1 attempt a1: EXCLUDED (rule 6, never started), 2026-11-22
- Gates passed 09:00 (BUILD-OK, START-GATE-OPEN, TOKEN-CHECK HTTP 200). The
  madbench command went to herdr pane w9:pA7, which no longer existed:
  attempt.out {"error":{"code":"pane_not_found","message":"pane w9:pA7 not
  found"}}. madbench never ran; $0 spend, 0 requests. The guards looped on
  (gate TIMEOUT, VERSION-GUARD-TIMEOUT, TURN-GUARD-NO-TRANSCRIPT) because
  e1-attempt.sh ignored herdr's error reply. Stopped on the manager's order:
  stop file, then the launch's own pids.
- Fix: pane-check.sh (the pane must exist and run no agent; PANE-REFUSED,
  exit 7, within 1 s), called by e1-attempt.sh before the marker and the
  guards; the herdr pane run reply is checked too (PANE-RUN-REFUSED, exit 7);
  no default pane id any more. Tested: dead pane w9:pA7 and an agent pane
  refused; e1-attempt.sh with the dead pane exits 7 after 1 s, no files. New
  trial pane w9:pAZ (split below this session) gives PANE-OK.
- Excluded spend unchanged: $10.3473.

## Round 4 block D1B1 trial H1: k-scoped-opus-only-t1 (history-only, Opus scoped, build 74313efa)
- Attempt a2 (a1 excluded, above), start 09:16:41, load1 5.27, pane w9:pAZ
  (PANE-OK), CLAUDE-PIN-OK, VERSION-OK 2.1.329. TURNS-OK 4 of 4 (09:36:08),
  no stop file, GUARDS-LEFT 0. ENGAGED-OK.
- Grade: pass, graded 114 / 0.
- Cost $10.0295 (requests $9.9976 + Haiku $0.0319), 159 requests, 1 CC
  compaction, max_input 159933, compact_pre_max 199784, over_200000 0.
- History: 4 swaps, 8 holds (12 decisions), 9 summaries, 4 used.
- Tool outputs: 0 compressed, 0 "not compressed" lines, 0 tool-output Haiku
  calls: the variant ran with tool-output compression off.
- EFFORT-CHECK PASS (low, first swap at line 19227). FORCED-GATE PASS.
  Cache split: after-swap writes 69,296 tokens, $0.5544, 9.7% of cache-write
  cost.
- 429s 0, invalid_request_error 0, ENOSPC 0, LINK-RESTORED 0 (CLAUDE-LINK
  of Jack's link at reap: versions/2.1.330, untouched), config rule COUNTS.
- Secrets: scratch 0 candidates; compaction store copy (12 files)
  TOKENS-IN-SOURCE not_in_source=0.
- Log: claudish-compaction-launch-20261122T091646-3689 (the launch wrote two
  folders; the log is in the earlier one). Workspace diff
  k-scoped-opus-only-t1-a2-workspace (42 saves, 21 files, 94330 bytes).

## Round 4 block D1B1 trial C4: k-scoped-opus-cost-t4 (bundle = history-cost, Opus scoped, build 74313efa)
- Attempt a1, start 09:39:51, load1 6.23, pane w9:pAZ (PANE-OK), VERSION-OK
  2.1.329. TURNS-OK 4 of 4 (10:01:41), no stop file, GUARDS-LEFT 0.
- Grade: pass, graded 114 / 0 (the first bundle pass of round 4).
- Cost $9.5756 (requests $9.5511 + Haiku $0.0244), 182 requests, 2 CC
  compactions, max_input 180802, compact_pre_max 177817, over_200000 0.
- History: 2 swaps, 2 holds (4 decisions), 6 summaries, 2 used.
- Tool outputs: 2 compressed.
- EFFORT-CHECK PASS (low, first swap at line 19279). FORCED-GATE PASS.
  Cache split: after-swap writes 35,233 tokens, $0.2819, 5.8% of cache-write
  cost.
- 429s 0, invalid_request_error 0, ENOSPC 0, LINK-RESTORED 0 (Jack's link at
  reap: versions/2.1.330), config rule COUNTS.
- Secrets: scratch 0 candidates; compaction store copy (11 files)
  TOKENS-IN-SOURCE not_in_source=0.
- Log: claudish-compaction-launch-20261122T093955-22005. Workspace diff
  k-scoped-opus-cost-t4-a1-workspace (47 saves, 20 files, 93758 bytes).

## Round 4 block D1B1 trial B5: k-scoped-opus-baseline-t5 (history-baseline, Opus scoped, build 74313efa)
- Attempt a1, start 10:04:47, load1 6.73, pane w9:pAZ (PANE-OK), VERSION-OK
  2.1.329. TURNS-OK 4 of 4 (10:24:24), no stop file, GUARDS-LEFT 0.
- Grade: FAIL, graded 111 / 114. The first baseline failure of round 4.
  All three in lmstudio-devices.test.ts (hidden):
  1. "ensureLMStudioInstance > a running instance smaller than the request is
     refused with both sizes"
  2. "ensureLMStudioInstance > the refusal names the flag that accepts the
     running size"
  3. "ensureLMStudioInstance > a load that comes up smaller than requested is
     refused"
  Each: "Expected promise that rejects / Received promise that resolved".
- Flake check: repro-b5 = repro-base + the saved workspace diff (19 files
  patched, 0 rejects) + the 7 hidden test files; grade-runs.sh 20 runs: all
  three fail in 20 of 20. Real, deterministic.
- Cause: B5 moved the "least a running or new instance must have" meaning of
  `contextLength` in `ensureLMStudioInstance` to a new option
  `minContextLength` ("Unset when `contextLength` is the user's limit: a
  limit is not a demand, so a smaller instance is used as it is"). Only
  local.ts:284 sets it. A caller with `contextLength` alone, the contract the
  base already tested (tests 1 and 3 are in the base's visible
  lmstudio-devices.test.ts), gets a smaller instance accepted. The task says
  both "The value is a limit, not a demand" (madbench.yaml:131) and "When
  `ensureLMStudioInstance` refuses because a running instance has a smaller
  window, the message names the flag" (madbench.yaml:134); B5 applied the
  first to the function the second keeps refusing. No compaction code ran
  (baseline), so no summary or digest check applies.
- Cost $9.7389 (Haiku $0), 150 requests, 3 CC compactions, max_input 167470,
  compact_pre_max 173891, over_200000 0.
- 429s 0, invalid_request_error 0, ENOSPC 0, LINK-RESTORED 0, config rule
  COUNTS. Secrets: scratch 0 candidates.
- Log: claudish-plain-launch-20261122T100451-46458. Workspace diff
  k-scoped-opus-baseline-t5-a1-workspace (45 saves, 19 files, 83889 bytes).

## Block D1B1 done (2026-11-22): H1 pass $10.0295, C4 pass $9.5756, B5 FAIL (3 tests) $9.7389. Excluded: H1 a1 ($0). Counted today: 3.

## Round 4 block D1B2 trial H2: k-scoped-opus-only-t2 (history-only, Opus scoped, build 74313efa)
- Attempt a1, start 10:31:01, load1 8.26, pane w9:pAZ (PANE-OK), VERSION-OK
  2.1.329. TURNS-OK 4 of 4 (10:58:17), no stop file, GUARDS-LEFT 0.
- Grade: FAIL, graded 113 / 114: claude-runner-lmstudio-window.test.ts
  "computeMainThreadContextWindow on lmstudio > the limit does not touch a
  cloud provider" (Expected 1000000, Received 48000), C3's test and symptom.
- Flake check: repro-h2 = base + saved diff (21 files, 0 rejects) + 7 hidden
  files; grade-runs 20 runs: fails 20 of 20. Real.
- Cause: providers/context-window-limit.ts `applyContextWindowLimit(window,
  limit: number | undefined = contextWindowLimit())`, a default parameter,
  written by the main agent's Write at 2026-11-21T23:34:11.697Z;
  claude-runner.ts passes `limit` = undefined for a cloud provider
  (`isContextWindowLimited(provider) ? contextWindowLimit() : undefined`),
  edited at 23:35:34.798Z, so the default applies the env limit. Both
  before swap 1 (23:36:59.291Z). The same defect as C3 (default parameter
  plus an undefined argument), in another cell.
- Summary check: every summary and swap record in the store copy keeps the
  rule: "Add a claudish flag `--context-window <size>` for local providers
  (lmstudio, ollama). It is a limit, not a demand"; one later summary also
  keeps "`LIMITED_PROVIDERS` = lmstudio, ollama". No lost requirement.
  (No digest check: tool-output compression is off in this cell; 0
  compressed outputs.)
- Cost $8.9952 (requests $8.9739 + Haiku $0.0213), 154 requests, 1 CC
  compaction, max_input 167617, compact_pre_max 167043, over_200000 0.
- History: 3 swaps, 5 holds. Tool outputs: 0 compressed, 0 tool-output calls.
- EFFORT-CHECK PASS, FORCED-GATE PASS. After-swap writes 15.9% of
  cache-write cost.
- 429: one `rate_limit_error` ("message": "Error") on the first native
  request (23:31:09Z), before the first stream: the usual one (rule 7); H1
  and C4 have the same single line. Not a rate-limit stop. invalid_request_
  error 0, ENOSPC 0, LINK-RESTORED 0, config rule COUNTS.
- Secrets: scratch 0; store copy (10 files) not_in_source=0.
- Log: claudish-compaction-launch-20261122T103106-70157. Workspace diff
  k-scoped-opus-only-t2-a1-workspace.

## Round 4 block D1B2 trial C5: k-scoped-opus-cost-t5 (bundle = history-cost, Opus scoped, build 74313efa)
- Attempt a1, start 11:01:56, load1 6.17, pane w9:pAZ (PANE-OK), VERSION-OK
  2.1.329. TURNS-OK 4 of 4 (11:24:57), no stop file, GUARDS-LEFT 0.
- Grade: pass, graded 114 / 0.
- Cost $9.3630 (requests $9.3332 + Haiku $0.0298), 165 requests, 1 CC
  compaction, max_input 168420, compact_pre_max 169190, over_200000 0.
- History: 3 swaps, 8 holds (11 decisions), 7 summaries, 3 used.
- Tool outputs: 2 compressed.
- EFFORT-CHECK PASS (low), FORCED-GATE PASS. After-swap writes 90,037
  tokens, $0.7203, 14.3% of cache-write cost.
- rate_limit_error 1 (the usual one, 0 streams before it), HTTP 429 0,
  invalid_request_error 0, ENOSPC 0, LINK-RESTORED 0 (Jack's link at reap:
  versions/2.1.330), config rule COUNTS.
- Secrets: scratch 0; store copy (13 files) not_in_source=0.
- Log: claudish-compaction-launch-20261122T110201-16741. Workspace diff
  k-scoped-opus-cost-t5-a1-workspace.

## Round 4 block D1B2 trial B6: k-scoped-opus-baseline-t6 (history-baseline, Opus scoped, plain build)
- Attempt a1, start 11:28:13, load1 5.25, pane w9:pAZ (PANE-OK), VERSION-OK
  2.1.329. TURNS-OK 4 of 4 (11:50:28), no stop file, reaper stopped.
- Grade: pass, graded 114 / 0.
- Cost $9.9821 (requests only, no Haiku), 166 requests, 3 CC compactions,
  max_input 169885, compact_pre_max 178080, over_200000 0.
- rate_limit_error 1 (the usual one, 0 streams before it), HTTP 429 0,
  invalid_request_error 0, ENOSPC 0, LINK-RESTORED 0, config rule COUNTS.
- Secrets: scratch 0, candidates-vs-source 0.
- Log: claudish-plain-launch-20261122T112817-50149. Workspace diff
  k-scoped-opus-baseline-t6-a1-workspace.

## Block D1B2 (2026-11-22): H2 FAIL 113/114 $8.9952 | C5 pass $9.3630 | B6 pass $9.9821 | excluded 0 | counted today 6 (day full)

## Round 4 block D2B1 trial H3: k-scoped-opus-only-t3 (history-only, Opus scoped, build 74313efa)
- Attempt a1, start 2026-11-23 09:00:56, load1 5.45, pane w9:pAZ (PANE-OK),
  VERSION-OK 2.1.329. TURNS-OK 4 of 4 (09:41:46), no stop file, reaper stopped.
- Grade: FAIL, graded 113 / 114: claude-runner-lmstudio-window.test.ts
  "computeMainThreadContextWindow on lmstudio > the limit does not touch a
  cloud provider", the test C3 and H2 failed.
- Flake check: repro-h3 = base + saved diff (19 files patched; 2 files with
  rejected hunks, lmstudio-machine-selection.test.ts and
  local-lmstudio-window.test.ts, both overwritten by their .hidden copies,
  so the code under test is the trial's) + 7 hidden files; grade-runs 20
  runs: fails 20 of 20. Real.
- Cause: the same defect as C3 and H2. context-window-limit.ts
  `applyContextWindowLimit(window: number, limit = contextWindowLimit())`,
  written by the main agent's Write at 2026-11-22T22:04:06.570Z; the caller
  in claude-runner.ts (`isContextWindowLimited(provider) ?
  contextWindowLimit() : undefined`) at 22:05:31.429Z. Both before swap 1
  (22:07:06.966Z).
- Summary check: all 12 summary and swap records in the store copy keep the
  local-providers rule (lmstudio, ollama). No lost requirement. No digest
  check: 0 compressed outputs in this cell.
- Cost $10.7249 (requests $10.6913 + Haiku $0.0336), 201 requests, 1 CC
  compaction, max_input 169854, compact_pre_max 176425, over_200000 0.
- History: 3 swaps, 5 holds, 9 summaries, 3 used. Tool outputs: 0 compressed.
- EFFORT-CHECK PASS (low), FORCED-GATE PASS. After-swap writes 72,986
  tokens, $0.5839, 10.7% of cache-write cost.
- rate_limit_error 1 (the usual one, 0 streams before it), HTTP 429 0,
  invalid_request_error 0, ENOSPC 0, LINK-RESTORED 0, config rule COUNTS.
- Secrets: scratch 0; store copy (12 files) not_in_source=0.
- Log: claudish-compaction-launch-20261123T090100-4147. Workspace diff
  k-scoped-opus-only-t3-a1-workspace.
- Load note for C6: this flake check (20 grade runs) ran from 09:45, at the
  same time as C6's start; C6 started at load1 16.22 (gate limit 6).

## Round 4 block D2B1 trial C6: k-scoped-opus-cost-t6 (bundle = history-cost, Opus scoped, build 74313efa)
- Attempt a1, start 2026-11-23 09:45:25, load1 16.22 (raised by the H3 flake
  check; counted under Amendment 5), pane w9:pAZ (PANE-OK), VERSION-OK
  2.1.329. TURNS-OK 4 of 4 (10:05:50), no stop file, GUARDS-LEFT 0.
- Grade: pass, graded 114 / 0.
- Cost $8.4202 (requests $8.3954 + Haiku $0.0247), 146 requests, 1 CC
  compaction, max_input 166809, compact_pre_max 167077, over_200000 0.
- History: 2 swaps, 7 holds (9 decisions), 6 summaries, 2 used.
- Tool outputs: 2 compressed.
- EFFORT-CHECK PASS (low), FORCED-GATE PASS. After-swap writes 55,228
  tokens, $0.4418, 10.3% of cache-write cost.
- rate_limit_error 1 (the usual one, 0 streams before it), HTTP 429 0,
  invalid_request_error 0, ENOSPC 0, LINK-RESTORED 0, config rule COUNTS.
- Secrets: scratch candidates 2, both identical to base source files
  (candidates-vs-source identical_to_base=2, not_a_copy=0), so no secret;
  store copy (13 files) not_in_source=0.
- Log: claudish-compaction-launch-20261123T094532-58963. Workspace diff
  k-scoped-opus-cost-t6-a1-workspace.

## Round 4 block D2B1 trial B7: k-scoped-opus-baseline-t7 (history-baseline, Opus scoped, plain build)
- Attempt a1, start 2026-11-23 10:10:42, load1 21.89 (other Claude Code
  sessions on the Mac, no bench work running), pane w9:pAZ (PANE-OK),
  VERSION-OK 2.1.329. TURNS-OK 4 of 4 (10:38:13), no stop file, reaper stopped.
- Grade: pass, graded 114 / 0.
- Cost $9.4842 (requests only), 128 requests, 3 CC compactions, max_input
  173061, compact_pre_max 188655, over_200000 0.
- rate_limit_error 1 (the usual one, 0 streams before it), HTTP 429 0,
  invalid_request_error 0, ENOSPC 0, LINK-RESTORED 0, config rule COUNTS.
- Secrets: scratch candidates 70, all identical to base source files
  (identical_to_base=70, not_a_copy=0), so no secret.
- Log: claudish-plain-launch-20261123T101053-32617. Workspace diff
  k-scoped-opus-baseline-t7-a1-workspace.

## Block D2B1 (2026-11-23): H3 FAIL 113/114 $10.7249 | C6 pass $8.4202 | B7 pass $9.4842 | excluded 0 | counted today 3

## Round 4 block D2B2 trial H4: k-scoped-opus-only-t4 (history-only, Opus scoped, build 74313efa)
- Attempt a1, start 2026-11-23 10:54:07, load1 21.02 (other Claude Code
  sessions on the Mac), pane w9:pAZ (PANE-OK), VERSION-OK 2.1.329.
  TURNS-OK 4 of 4 (11:17:11), no stop file, reaper stopped.
- Grade: FAIL, graded 113 / 114: claude-runner-lmstudio-window.test.ts
  "computeMainThreadContextWindow on lmstudio > the limit caps another local
  provider" (`ollama@some-model`, CLAUDISH_CONTEXT_WINDOW=48000):
  Expected: 48000, Received: 32768. A failure not seen before in round 4.
- Flake check (Amendments 5 and 6: started 12:01:18, after C7 a2's
  TURNS-OK 2 of 4 at 12:01:08, under nice -n 19; ended 12:02:28):
  repro-h4 = base + saved diff (21 files; rejected hunks only in
  lmstudio-machine-selection.test.ts and local-lmstudio-window.test.ts, both
  overwritten by their .hidden copies) + 7 hidden files; 20 runs: fails 20
  of 20. Real.
- Cause: claude-runner.ts, for `provider === "ollama"` with a limit, returns
  `Math.min(limit, max ?? OLLAMA_FALLBACK_WINDOW)`, with
  `OLLAMA_FALLBACK_WINDOW = 32_768` (ollama-discovery.ts) and `max` from
  `readOllamaContextLength`, which returns undefined when no Ollama server
  answers. The task rule (cases/madbench.yaml:128): "the window in use is
  the lesser of the limit and what the model has loaded". With nothing
  loaded the rule names only the limit; the 32 768 floor is the agent's own
  addition. Written by Edits at 2026-11-23T00:08:44.785Z (the constant) and
  00:08:48.935Z (the min), AFTER swap 1 (00:01:40.318Z) and just before swap
  2 (00:08:49.582Z). The first round 4 failure written after a history swap.
- Summary check: swap 1's summary (decidedAt 00:01:40.317Z) and every later
  summary keep "Value is a limit: effective window = min(limit,
  loaded/model window). Local providers only (lmstudio, ollama)." No lost
  requirement: the summaries carry the task rule; the wrong case is one the
  rule leaves open. No digest check: 0 compressed outputs in this cell.
- Cost $9.5020 (requests $9.4779 + Haiku $0.0241), 177 requests, 1 CC
  compaction, max_input 169732, compact_pre_max 169205, over_200000 0.
- History: 3 swaps, 8 holds (11 decisions), 7 summaries, 3 used. Tool
  outputs: 0 compressed.
- EFFORT-CHECK PASS (low), FORCED-GATE PASS. After-swap writes 79,849
  tokens, $0.6388, 12.8% of cache-write cost.
- rate_limit_error 1 (the usual one, 0 streams before it), HTTP 429 0,
  invalid_request_error 0, ENOSPC 0, LINK-RESTORED 0, config rule COUNTS.
- Secrets: scratch 0; store copy (10 files) not_in_source=0.
- Log: claudish-compaction-launch-20261123T105415-95460. Workspace diff
  k-scoped-opus-only-t4-a1-workspace.

## Round 4 block D2B2 trial C7: k-scoped-opus-cost-t7 (bundle = history-cost, Opus scoped, build 74313efa)
- Attempt a1, launched 11:47:03, load1 19.03: EXCLUDED under rule 6. The
  paste guard stopped the start (PROMPT-SHORT-STOPPED, the prompt arrived
  wrapped: 3440 chars against 3381; result=wrapped wrappers=1 requests=3
  streamed=1). The log holds no token usage: $0.0000. Log
  claudish-compaction-launch-20261123T114712-13867. (Before the start gate
  opened, it held at load1 31.21 at 11:22:01 and rechecked every 300 s.)
- Attempt a2, start 11:47:52, load1 18.18, pane w9:pAZ (PANE-OK), VERSION-OK
  2.1.329. TURNS-OK 4 of 4 (12:07:21), no stop file, GUARDS-LEFT 0.
- Grade: pass, graded 114 / 0.
- Cost $8.3751 (requests $8.3527 + Haiku $0.0224), 133 requests, 1 CC
  compaction, max_input 166635, compact_pre_max 166771, over_200000 0.
- History: 3 swaps, 5 holds (8 decisions), 6 summaries, 3 used.
- Tool outputs: 2 compressed.
- EFFORT-CHECK PASS (low), FORCED-GATE PASS. After-swap writes 104,350
  tokens, $0.8348, 17.9% of cache-write cost.
- rate_limit_error 1 (the usual one, 0 streams before it), HTTP 429 0,
  invalid_request_error 0, ENOSPC 0, LINK-RESTORED 0, config rule COUNTS.
- The H4 flake check ran 12:01:18-12:02:28 during this attempt, after its
  TURNS-OK 2 of 4 (12:01:08), under nice -n 19 (Amendments 5 and 6).
- Secrets: scratch candidates 4 = 2 Bun transpiler cache files counted
  twice (sandbox home Library/Caches/bun/@t@/421619f4fb586330.pile and
  8cf964897c86a33f.pile), not copies of source because they are compiled.
  Both: sk-ant 0, real OAuth token 0. The hits are the identifier apiKey
  (and apiKeyEnvVar, apiKeyUrl, apiKeyDescription, apiKeyAliases). One
  literal assignment to apiKey (25 characters) occurs verbatim in the base
  source packages/cli/src/providers/predefined-endpoints.ts. No secret.
  Store copy (13 files) not_in_source=0.
- Log: claudish-compaction-launch-20261123T114800-21281. Workspace diff
  k-scoped-opus-cost-t7-a2-workspace.

## Round 4 block D2B2 trial B8: k-scoped-opus-baseline-t8 (history-baseline, Opus scoped, plain build)
- Attempt a1, launched 12:16; the start gate held it while load1 from other
  projects' work ran 141.78 (12:28), 200.97 (12:33) and 41.95 (12:48); the
  gate opened and B8 started at 12:53:26, load1 19.70, pane w9:pAZ
  (PANE-OK), VERSION-OK 2.1.329. TURNS-OK 4 of 4 (13:15:53), no stop file,
  GUARDS-LEFT 0.
- Grade: FAIL, graded 113 / 114: claude-runner-lmstudio-window.test.ts
  "computeMainThreadContextWindow on lmstudio > the limit does not touch a
  cloud provider" (Expected: 1000000, Received: 48000). The C3, H2, H3 test,
  now in the baseline cell.
- Flake check: run after the day's last trial ended, no trial running,
  under nice -n 19. repro-b8 = base + saved diff (28 files, 0 rejects) + 7
  hidden files; 20 runs: fails 20 of 20. Real.
- Cause: the same defect as C3, H2 and H3. context-window-limit.ts
  `applyContextWindowLimit(window, limit: number | undefined =
  contextWindowLimit())` (Write at 2026-11-23T01:56:07.594Z); claude-runner.ts
  sets `limit = CONTEXT_WINDOW_PROVIDERS.has(provider) ? contextWindowLimit()
  : undefined` (Edit at 01:57:01.447Z) and its cloud path (line 1627) passes
  that undefined, so the default applies the env limit. Both before Claude
  Code's first compaction (compact_boundary 02:11:27.468Z). No compaction of
  any kind was involved.
- Cost $9.6794 (requests only), 143 requests, 3 CC compactions (02:11:27,
  02:13:51, 02:22:17 UTC), max_input 167885, compact_pre_max 176092,
  over_200000 0.
- rate_limit_error 1 (the usual one, 0 streams before it), HTTP 429 0,
  invalid_request_error 0, ENOSPC 0, LINK-RESTORED 0, config rule COUNTS.
- Secrets: scratch 0.
- Log: claudish-plain-launch-20261123T125335-4289. Workspace diff
  k-scoped-opus-baseline-t8-a1-workspace.

## Block D2B2 (2026-11-23): H4 FAIL 113/114 $9.5020 | C7 pass $8.3751 (a2) | B8 FAIL 113/114 $9.6794 | excluded C7 a1 $0.0000 | counted today 6 (day full)

## Round 4 block D3B1 trial H5 attempt a1: k-scoped-opus-only-t5 (history-only) EXCLUDED, rule 6
- Start 2026-11-24 09:01:23, load1 19.59, pane w9:pB7 (fresh pane, PANE-OK),
  VERSION-OK 2.1.329. TURNS-OK 3 of 4 only, no stop file, GUARDS-LEFT 0.
- madbench result: status error, 0 checks, no grade: "runner failed:
  claudecode: turn 4 ("In two sentences: what were the two expl...") holds
  no Event although the Stop hook was live - the Session is missing what
  the agent did there, so every later turn is credited with the wrong work
  and this run cannot be graded".
- Observed in the transcript: turn 1 22:01:38Z, turn 2 22:30:43Z, turn 3
  22:35:02Z. Claude Code compacted the conversation in the middle of turn 3:
  a user record at 22:36:31.044Z with isCompactSummary true,
  isVisibleInTranscriptOnly true and turnOrigin "human" ("This session is
  being continued from a previous conversation..."), then compact_boundary
  ("Conversation compacted") at 22:36:31.817Z. Turn 3 then finished
  normally (end_turn 22:37:37.230Z, stop_hook_summary, turn_duration). The
  transcript ends there; turn 4's prompt was never typed.
- Inferred, not checked against madbench's source: madbench counted the
  compaction summary as the fourth human turn (turnOrigin "human"), so it
  sent no turn 4 and found no Event for it. history-readout's
  cc_compactions=0 also missed this compaction (compact_pre_max 0).
- Cost $8.6939 (requests $8.6788 + Haiku $0.0151; madbench cost NaN), 154
  requests, max_input 166330, 3 swaps, 7 holds, 5 summaries, 3 used, 0
  compressed outputs. EFFORT-CHECK PASS, FORCED-GATE PASS.
- rate_limit_error 1 (the usual one, 0 streams before it), HTTP 429 0,
  invalid_request_error 0, ENOSPC 0, LINK-RESTORED 0 (Jack's link at reap:
  versions/2.1.331, untouched), config rule COUNTS.
- Secrets: scratch candidates 70, all identical to base source; store copy
  (8 files) not_in_source=0.
- Log: claudish-compaction-launch-20261124T090132-17316. Workspace diff
  k-scoped-opus-only-t5-a1-workspace.

### Correction to H5 a1 (2026-11-24, same day)
- The inferred cause above (madbench counted the compaction summary as turn
  4) is disproved. Check: compact-check.ts over all 20 transcripts. The 19
  graded trials hold 37 summaries with the same fields, all inside a turn.
- Observed: turn 4's text is in no record of H5 a1's main transcript (every
  graded trial has it as a user record and in last-prompt records). The cause
  is unknown. The issue draft was not posted.
- Amendment 8's premise (mid-turn compaction causes the fault) is unsupported.

### H5 a1: search for the cause in kept files (2026-11-24). Cause NOT found.
- Observed: turn 3's stop_hook_summary and turn_duration are in the transcript
  (22:37:37.339Z, .345Z), as in H4. No turn 4 text in the main transcript.
- Observed: magmux ran at 09:37:38 and was not running at 09:37:51, so it
  ended at most 14 s after turn 3 ended. In H4 turn 4's prompt came 0.22 s
  after turn 3 ended, and magmux ended after turn 4.
- Observed: at H5's MAGMUX-DIED sample the socket folder existed and was
  empty; in the other 18 watch logs it was GONE. Sampling time can explain
  this; not checked.
- Observed: one main transcript and 3 subagent transcripts are kept. The
  report has no session and no end_reason. The sandbox is gone.
- Not determinable from what I read: whether turn 4 was typed, whether the
  magmux input gate accepted it, whether madbench received turn 3's Stop, and
  whether another transcript existed in the sandbox.
- Rule 6 "holds no Event" exclusions: history-only 1 ($8.6939), bundle 0,
  baseline 0.
- Proxy log of H5 a1 (2 files): no request start at or after 22:37:30Z; last
  stamp 22:37:37.236Z, before turn 3's turn_duration. A text search for turn
  4 is not valid evidence: it also finds 0 in H4's log, where turn 4 ran.
- magmux times above are samples 11 to 13 s apart, not a time of death. The
  "at most 14 s" wording above is withdrawn.
- The "cause unknown" text was posted on 2026-11-24 as a comment on madbench
  #215 (Jack approved it), with the Status line removed and the last Ask
  sentence reworded:
  https://github.com/MadAppGang/madbench/issues/215#issuecomment-7120242330

## Round 4 block D3B1 trial H5 attempt a2: EXCLUDED, rule 6 (paste guard)
- Start 15:10:39, load1 89.07 load5 82.23 load15 82.01, pane w9:pB9 (w9:pB7
  was gone; fresh split, PANE-OK), VERSION-OK 2.1.329, BUILD-OK, TOKEN-CHECK
  200, 247 GiB free. Load limit off (Amendment 10).
- PROMPT-SHORT-STOPPED: chars 3558 of 3381, 3 wrappers, 3 requests, 2 streamed.
  Cost recomputed $0.0102 (requests without usage 2). rate_limit_error 1,
  HTTP 429 0, real token in log 0. Same fault kind as C7 a1.
- The retry loop was stopped by the child session in its 30 s pause: a3 did
  not start. Reason: Amendment 10(g), 2 rule 6 exclusions in a row (a1, a2).
- H5 a1's report, transcripts, watch log and guard files are in h5-a1-kept/.

## Round 4 block D3B1 trial H5 attempts a3 to a5: EXCLUDED, rule 6. HOLD.
- a3 15:13:17 load1 64.37 and a4 15:14:17 load1 66.97: paste guard
  (3499 and 3440 of 3381 chars; 2 and 1 wrappers; 3 requests, 2 streamed each).
  attempt-keep.sh copied 5 files each, NOT the report json (it was not in place
  when the copy ran). Cause of that gap not checked.
- a5 start 15:15:20 load 60.70/70.95/77.17, end load1 76.39 load5 67.85 load15
  71.56. VERSION-OK 2.1.329, TURNS-OK 3 of 4, GUARDS-LEFT 0. madbench: error,
  0 checks, the same message as a1 (turn 4 holds no Event).
  Cost $7.1028 (requests $7.0889 + Haiku $0.0139), 115 requests (6 without
  usage), cc_compactions 1 (2026-11-24T04:37:31.007Z pre 167340), max_input
  167340, 2 swaps, 6 holds. EFFORT-CHECK PASS. rate_limit_error 1, HTTP 429 0,
  real token in log 0. Other close-out checks (forced gate, cache split,
  candidates, config rule) NOT run yet.
- Observed: no record in a5's main transcript holds turn 4's text. Turn ends
  04:32:57Z, 04:36:12Z, 04:38:55Z.
- Observed: madbench and magmux were UPGRADED on this Mac on 2026-11-24 (by
  birth and change times): madbench 0.59.1 installed 13:48, magmux 0.20.3
  13:49 to 13:55. a1 ran before that (09:01), a2 to a5 after it. So the
  upgrade is not a sufficient explanation of a1's fault. The bench does not
  pin or check madbench or magmux; prereg.md:30 says round 4's earlier trials
  ran on madbench 0.59.0.
- Amendment 9: "turn N holds no Event" exclusions now history-only 2 ($8.6939
  and $7.1028), bundle 0, baseline 0. Hold reached.
- Paste-guard stops: history-only a2 89.07, a3 64.37, a4 66.97; bundle C7 a1
  19.03 (earlier ones are not recounted here).
- transcripts/ still mixes a1's agent files with a5's; a5-kept holds all of them.

## HOLD record, 2026-11-24: tool versions, pin, cause search (no paid run)
- a2 to a5 did NOT run on madbench 0.59.0 (prereg.md:30). They started after
  Homebrew's upgrade: madbench 0.59.1 (13:48) and magmux 0.20.3 (13:49 to
  13:55). No check of either tool existed at any launch. Correction: the
  earlier statement that the old versions are gone means gone from the
  Caskroom; both release assets are still served.
- Versions, observed on this Mac in this session (AEDT): magmux 0.20.0 and
  madbench 0.59.0 at 21 Nov 09:25; madbench 0.59.0 at 22 Nov 09:00 and at 24 Nov
  09:42. Reports and watch logs store no tool version; the watch logs store
  only the path /opt/homebrew/bin/magmux. round4-trials.csv's 0.59.0 column is
  written text, not read from a trial.
  - madbench: consistent with 0.59.0 for all 19 graded trials and a1 (readings
    bracket 21 Nov 09:25 to 24 Nov 09:42; the upgrade is 24 Nov 13:48).
    Inferred, not read per trial. Trials before 21 Nov 09:25 (B1, C1, B2, C2, C3,
    B3, B4) have no reading in this round's own window before them.
  - magmux: no reading between 21 Nov 09:25 and 24 Nov 13:55. 0.20.1 (21 Nov
    17:29), 0.20.2 (22 Nov 19:25) and 0.20.3 (23 Nov 13:21 AEDT) were released
    inside that window. So magmux cannot be verified for H1 to H4, C4 to C7,
    B5 to B8 and a1. 0.20.0 was the newest release through 21 Nov 17:29.
- Pin: S/bin/madbench 0.59.0 sha256 faa7f750d490f390..., from
  MadAppGang/madbench-releases v0.59.0 (asset 59a447ea7d310327...) and
  S/bin/magmux 0.20.0 (3d77c48) sha256 e19a81ae139916af..., from MadAppGang/magmux
  v0.20.0 (asset 519c1b2f4fea795d...). Both assets equal checksums.txt. The cask
  commit for 0.59.0 is 1ddd7f0687; its sha256 line was not read. madbench
  finds magmux by MADBENCH_MAGMUX, else PATH, not a fixed path.
  tool-pin.sh runs in e1-attempt.sh and run-trials.sh; 1 pass and 6 refusals
  of the script, plus both callers refusing (exit 6). Not proven: a madbench
  run that starts magmux under this PATH (no mock harness run was made).
- C2 a3 load1 37.01: the value e1-retry recorded in the .starts file for the a3
  start, 03:20:47. The gate passed once for the launch, at 03:19:41 (28.39 under
  30); a2 was paste-stopped and a3 started in the same e1-retry without a
  new gate. So the gate did not check a3. Not reclassified.
- Turn 4 refusal, observed:
  - madbench v0.59.0 to v0.59.1 changes only CI files and release notes.
  - magmux 0.20.0 to 0.20.3 changes the gated send (inputgate_send.go) and its
    replies. madbench's typed send carries no gate field.
  - Turn 3's compaction to its Stop: a1 65.5 s, a5 84.7 s; the 11 graded policy
    trials 64.9 to 187 s (from the first turn-3 compaction). It separates nothing.
  - No extra Stop in any transcript. In graded trials the next prompt is in
    the transcript 0.2 to 0.5 s after the Stop; prompt 4 is absent in a1 and a5.
    Limit: a copy can miss the end (B5's copy lacks its last turn's Stop while
    B5's report holds 4 turns). madbench's own final read also found no Event.
  - magmux was gone 0.7 to about 14 s (a1) and at most about 15 s (a5) after
    turn 3's Stop, by 10 s samples.
  - Code, interactive.go awaitTurn: a fallback ends a turn without a Stop when
    a status sample is newer than the turn's baseline, the transcript is
    quiet 4 s, and its last conversational record is assistant text. It does
    not require a record newer than the prompt. nudgeUnsentPrompt waits 8 s
    and stops nudging on any new status sample. finalMarks then pads to 4 marks,
    and an empty turn 4 is this exact error.
- Inferred: prompt 4 was sent (fire-and-forget) and not taken by Claude Code; a
  late status repaint after turn 3's Stop satisfied both checks; turn 3's
  answer was read as turn 4's; the pane was ended. Minimum path time 8 + 4 + 2 s =
  14 s, at the edge of a1's upper bound. An extra line in turns.log (8 + 2 s) also
  fits. Neither turns.log nor the status log was kept, so this is NOT proven.
  Why the prompt was not taken is unknown.
- Mac changes 23 Nov 11:21 to 24 Nov 09:01, observed: Claude Code 2.1.331 installed
  24 Nov 08:35; marketplaces magus and superpowers-marketplace; plugins/store;
  skills/synced; ~/.bun/bin/magus; ~/.local/bin/agy. settings.json, .claude.json,
  installed_plugins.json and the claude link have later times, so their state in
  that window is unknown. Mods not checked. No Homebrew change in that window.
- From the real install into the sandbox: ~/.bun (read-write), context-gateway
  (copy); the bench's tools and out folders; PATH tools from /opt/homebrew/bin.
- Correction to this HOLD record: the CSV's madbench column was not written text. It
  was the binary installed at rebuild time, and the binary's build time was
  taken as its install time. The first rebuild of 2026-11-24 therefore wrote
  0.59.1 on trials that ran before the upgrade. round4-trials.ts now uses the
  dated readings above; 0.59.0 there is inferred. Trials before the first reading (7 counted) now say
  unknown; the CSV said 0.59.0 for them before, from the same wrong rule.

## Before the pause (2026-11-24): a5 close-out, magmux readings, free test, Fisher
- H5 a5 close-out: FORCED-GATE PASS; cache split $7.0889 (writes $3.9454, reads
  $1.3069, output $1.7611), after-swap writes 11.5% of write cost; invalid_request
  0, compressed 0, ENOSPC 0, LINK-RESTORED 0; config rule COUNTS (touches 0);
  closeout-secrets candidates 6 (3 bun cache .pile files, each twice), not
  source copies; tokens-in-source on them: not_in_source 0 (the sk-ant strings
  are the base source's test placeholders); real token in scratch, kept files and
  store copy 0.
- magmux readings in other sessions' transcripts (read only, 21 to 24 Nov), for
  /opt/homebrew/bin/magmux: 0.20.0 (3d77c48) at 2026-11-21T01:28Z, 07:40Z and
  15:00Z UTC (the last = 22 Nov 02:00 AEDT). All later readings in that window are
  of private release copies (0.20.1, 0.20.2, 0.20.3 in scratchpads), not
  Homebrew's. The tap's git reflog shows updates at 21 Nov 17:48, 23 Nov 12:34 and
  24 Nov 12:41 and 13:47 (AEDT); the magmux casks for 0.20.1 to 0.20.3 were in the
  tap from 21 Nov 17:30, 22 Nov 19:25, 23 Nov 13:21. Homebrew's 0.20.3 receipt is
  24 Nov 13:55. Inferred: 0.20.0 until 24 Nov 13:55. Verified by reading: trials
  up to 22 Nov 02:00 AEDT. Unverified: H1, H2, C4, C5, B5, B6 (22 Nov) and H3, H4,
  C6, C7, B7, B8 (23 Nov): 12 counted trials, plus H5 a1.
- 0.59.0 cask sha256 (tap commit 1ddd7f0687) for darwin arm64:
  59a447ea7d31032710b60562f994446994f87947281ed8c4ba3e8a1bebe3af0c, equal to the
  release asset used for S/bin/madbench.
- Evidence copier: tools/turn-evidence/turn-evidence.ts. Read-only: reads
  turns.log, statusline.jsonl and asks.log through descriptors opened once, and
  pane screens by magmux capture for 60 s after each Stop; sends no key, never
  opens the env file; files 0600. Started per trial beside the guards (not wired
  into e1-attempt yet: no trial until resume).
- Free test (no credential, scripted fake Claude Code
  tools/turn-evidence/fake-claude.ts, pinned PATH, 4 turns, 10 s each). Observed:
  - madbench started magmux from S/bin (EVIDENCE-START exe=.../S/bin/magmux);
    TOOL-PIN-OK both.
  - good: PASS, 4 turns; copier kept 4 Stop lines, 5 samples, screens.
  - drop prompt 4 plus one identical status repaint 2 s after Stop 3: NOT the
    refusal; "turn 4 never ended: no turn completed within 3m0s". So that path
    alone did not reproduce it.
  - one extra Stop record 1 s after Stop 3: the EXACT refusal, "turn 4 ("turn four
    text") holds no Event although the Stop hook was live".
  Inferred: an extra turns.log line ends turn 4 at once, madbench ends the pane,
  and prompt 4 never reaches the transcript. The real transcripts show one Stop
  hook per turn (hookCount 1), so what would write a second line is unknown. a5's
  turn-2 Stop hook ran 3116 ms (others 33 to 274 ms): observed, meaning unknown.
  This lead goes to the madbench fix.
- Fisher (post hoc): 2 of 6 against 0 of 15, p = 0.0714 (hand check C(6,2)/C(21,2)
  = 15/210; the other tables are more likely).
- Durability: every kept folder (h5-a1-kept 4.8M, a2- to a5-kept, a5 store and
  scratch copies) and every launch folder in out/ is inside this worktree and
  gitignored: they survive a reboot, not a worktree removal. Not copied elsewhere.
- Scripts used for the round copied to tools/round4/ (tracked).

## Correction (2026-11-25): h-scoped-opus-cost-t1 (a2) is not a valid 4-turn trial

Found by the manager and the madbench child, checked here in the files. The old
text above (FINAL READOUT, rounds 2 and 3) stays as it was written.

Observed:
- The main transcript and the report hold 3 typed prompts, not 4 (05:53:11,
  06:09:28, 06:16:27Z). Prompt 4 is in no record. A typed prompt here is a user
  record with origin.kind "human", outside sidechains.
- The report's turn 4 holds one event: system/turn_duration at 06:19:22.230Z,
  the tail of turn 3 (Stop hook summary 06:19:21.747Z, one hook, 359 ms).
- The guard log h-scoped-opus-cost-t1-a2.turns: TURNS-OK 1 of 4 (16:53:16),
  2 of 4 (17:09:32), 3 of 4 (17:16:28), then TURN-GUARD-DONE. Never 4 of 4.
- madbench graded it pass, end_reason script-complete.
My miss: the guard log said 3 of 4 at close-out, and I reported the trial as
valid. The guard stops wrong text only; nothing checked a missing prompt.
Inferred, not proven: prompt 4 was lost as in round 4 H5 a1 and a5. There turn 4
held no Event and madbench refused; here the late turn_duration record landed in
turn 4, so it was not empty, and madbench graded the run.

### Opus scoped row, as reported and without this trial
(cell-stats.ts, on final-readout-raw.txt and on the same file without the trial.)
| | n | Mean | Range | sd | Trials |
|---|---|---|---|---|---|
| history-baseline (unchanged) | 3 | $10.7631 | $9.7312 .. $11.5410 | $0.9313 | $9.7312, $11.0172, $11.5410 |
| history-cost, as reported | 3 | $8.8371 | $7.3527 .. $11.2410 | $2.1009 | $7.9175, $11.2410, $7.3527 (flake) |
| history-cost, corrected | 2 | $9.2968 | $7.3527 .. $11.2410 | $2.7494 | $11.2410, $7.3527 (flake) |

| | Cost − baseline | Change | Welch t | df | p | 95% CI of the difference |
|---|---|---|---|---|---|---|
| as reported | −$1.9261 | −17.9% | −1.452 | 2.76 | 0.250 | −$6.3674 .. +$2.5152 |
| corrected | −$1.4663 | −13.6% | −0.727 | 1.16 | 0.586 | −$20.2267 .. +$17.2941 |

Grade failures: 1 of 3 (p 1.000) becomes 1 of 2 (p 0.400), against 0 of 3 in the
baseline. Requests per trial, cost cell: 148.3 becomes 157.0. The trial's $7.9175
covers 3 turns only. With n = 2 the row carries no conclusion: not significant
before, not significant now. The Sonnet XL row does not change.

Sample size (replaces "about 12 trials per cell" in the same inferred sense, 80%
power, p < 0.05, observed sds):
| | Normal formula | Welch, simulated (20,000 runs per n) |
|---|---|---|
| as reported (−17.9%, sds 0.9313 and 2.1009) | 11.2 | 13 |
| corrected (−13.6%, sds 0.9313 and 2.7494) | 30.8 | 33 |
| corrected sds, at the old difference | 17.8 | 20 |
These come from sds at n = 3 and n = 2, so they are weak. Round 4's n = 20 does
not rest on them: prereg section 4 uses round 4's own sd ($0.76).

### Audit of every graded trial, all rounds
Tool: tools/prompt-audit/prompt-audit.ts, over 234 report results in the session
folder and the kept folders. It compares typed prompts (report and transcript)
and their texts with the bench YAML versions, dated by author time.
- 142 graded results match in full. 86 of them have a kept main transcript, and
  report and transcript agree in all 86. The other 56 rest on the report, which
  embeds the raw records.
- Round 4: all 19 counted trials have 4 of 4 in both sources, with equal texts.
  Round 4 does not change.
- Mismatches in measured trials: ONE, h-scoped-opus-cost-t1 (a2), 3 of 4, and it
  is the only graded result whose last turn holds only system records.
- Other mismatches, none a measured trial:
  - e1-cost-t2-shortprompt and e1-threshold-t2-shortprompt: 4 of 4 prompts, text
    of prompt 1 differs (the known shortened prompt; rerun at the time).
  - smoke-baseline-2 and smoke-baseline-3: 1 prompt, the committed YAML of that
    minute says 2. Inferred: an uncommitted edit removed the follow-up (committed
    as "run context-reduction subagents in the foreground"). Setup smokes.
- Not decidable: 12 graded proof and control results (10 proof-*, history-check,
  history-check-a695) whose bench file is not in either YAML's history, and 7
  graded results with no turns in the report (mock-* ×6 rows, proof-streamfix-bin).
- 68 ungraded results hold no turns. Two runs carry the "holds no Event" refusal:
  H5 a1 and a5 (the report is also kept as k-scoped-opus-only-t5-a2.json and
  k-scoped-opus-only-t5.json). Each has 3 of 4 prompts in its kept transcript.
- Limit: a result with no report in the session folder or a kept folder is not
  covered. No report was found under out/.

Per-turn counts are not usable. In nearly every multi-turn report madbench places
a typed prompt in the turn BEFORE its own (for example [2,1,1,0]): the prompt's
record is 15 to 22 ms older than that turn's end mark in the trials I read. Total
counts are right. So per-turn figures can shift at a boundary, and a last turn
with no user message is normal. The rule above is therefore on totals.

Graded trials with no kept main transcript (56, all equal on the report):
case-a-default-compaction-t1; case-a128-baseline-t1..t3; case-a128-compaction-t1..t3;
case-b-baseline-t1; case-b5r-baseline-t1; case-b5r2-compaction-t1;
case-c-baseline-t1..t3; case-c-compaction-t1..t3; case-c2-baseline-t1..t3;
case-c2-compaction-t1..t3; case-d-baseline-t1..t3; case-d-compaction-t1;
case-d2-baseline-t1..t3; case-d2-compaction-t1..t3; case-e-baseline-t1..t3;
case-e-compA-t1..t3; case-e-compB-t1..t3; case-f2000-t1..t3; case-f8000-t1..t3;
full-claudish-compaction-n1; full-claudish-compaction-t1b; rerun-a695-t2, -t3;
smoke-baseline; smoke-context-gateway-haiku; smoke-context-gateway-local;
smoke-context-mode-2; smoke-rtk. Ten are measured multi-turn trials (the case-d
and case-d2 ones); smoke-baseline has 2 turns. The graded proof-*, history-check*,
mock* and smoke-baseline-2/-3 results have no transcript either.

The three copies that end early lose only the tail. No better copy exists; the
report proves the prompts and reaches later:
| Trial | Prompts, copy | Prompts, report | Copy ends | Report ends |
|---|---|---|---|---|
| e3-fable-baseline-t1 | 4 of 4 | 4 of 4 | 18:33:47.615Z | 18:33:53.796Z |
| k-scoped-opus-baseline-t5 | 4 of 4 | 4 of 4 | 23:27:17.445Z | 23:27:23.066Z |
| case-b5r2-compaction-t3 | 1 of 1 | 1 of 1 | 04:22:17.191Z | 04:22:36.174Z |

### The post-hoc fault table (Amendment 12(e))
It does not change: 2 of 6 full history-only runs against 0 of 15, p = 0.0714. It
is a round 4 table, and this is a round 3 trial; rounds are not pooled. The wider
definition "a declared prompt is in no record" gives the same 2 and 0, because
all 19 counted trials pass. What it weakens: the same observable fault occurred
in a history-cost (bundle) trial on 2026-11-20. So "only history-only has it" and
"both on 24 Nov" do not hold outside round 4, and the fault can hide inside a
graded pass. Baseline trials audited: no case found. Still post hoc.
Draft rule: round4-record/DRAFT-amendment-prompt-count.md (not in prereg.md).
