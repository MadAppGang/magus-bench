# E1 readout notes

## history-cost t1

- Grade: pass, all 5 checks 1 (CompactionOrder, Graded, StayedInBounds,
  ToolEvidence, VariantCheck).
- Cost: madbench $2.8437; recomputed $2.8591 (requests $2.8437 + Haiku
  $0.0153). 64 madbench requests; 88 in the log, 3 without usage.
- 429s: 1, the boot 429 (09:53:20.975Z).
- Claude Code 2.1.326; delivery typed; bypassPermissions 41/41; session
  ee3b7fc0-f1ce-445a-b96e-37b1f569c80f, one id in 577 transcript records.
- Peak prompt 161,386; history count max 162,022 (10:21:08).
- Claude Code compactions: 1, auto, 10:21:47.552Z, pre 167,869, post 18,452.
- ENGAGED: 2 swaps, 4 Haiku calls (all history summaries, 79,067 in /
  14,855 out), 6 cost decisions (2 swap, 4 hold), 0 tool-output compressions.
  - Swap 1 10:17:59: messages 0..62, summary 10,052 chars, 104,616 -> 37,191
    tokens. projected 47 >= nStar 6.2. n=11 until the Claude Code compaction.
  - Swap 2 10:22:37: messages 0..18, summary 8,130 chars, 123,814 -> 44,450.
    projected 22 >= nStar 7.1. n=7 until the end, so the realised saving is
    about break-even (readout: predicted $-0.0078 at the real n).
  - Holds 10:22:18 to 10:22:33: projected 7, 7, 11, 20 < nStar 26.4 to 29.4.
- Why Claude Code compacted anyway: after swap 1 the history grew from 42,284
  to 162,022 in 4 requests (10:20:40 to 10:21:08). The rolling summary
  started at 139,555 (10:20:56) and was ready at 10:21:10, 14 s later. The
  history pass never waits for a summary, so no swap was possible in that
  window, and Claude Code's own compaction came first at 167,869.
- Candidates: 4 Bash outputs at or above 4,000 (4,757 / 4,056 / 4,755 /
  4,029), all file prints by the build's `isFilePrintCommand` (one is a
  `grep -rnE …`); 3 `file print … not compressed` log lines. 10 Read outputs
  at or above 4,000, excluded by skipTools.
- Paths: session log out/claudish-compaction-launch-20261117T205315-32063/
  debug/claudish_2026-11-17_09-53-19_32734.log; transcript copy
  transcripts/e1-cost-t1.jsonl.

## history-baseline t2

- Grade: pass, all 5 checks 1. VariantCheck 1 from madbench itself: the
  first live trial of the fixed check files (b69aeecc).
- Cost: madbench $3.2612; recomputed $3.2612 (no Haiku). 66 madbench
  requests; 95 in the log, 3 without usage. Duration 2,570 s.
- 429s: 1, the boot 429 (10:28:59.184Z).
- Claude Code 2.1.326; delivery typed (first attempt); bypassPermissions
  49/49; session e7a7282f-5ba9-4414-8dbe-deb4a7ca463a, one id in 610 records.
- Token: bearer tails 14, match 14; run HOME .credentials.json absent.
- Peak prompt 167,362. Claude Code compactions: 2, auto: 11:02:52 (pre
  167,679, post 17,217) and 11:04:22 (pre 170,633, post 16,942).
- Candidates (for comparison only; no compaction here): 1 Bash output at or
  above 4,000 (4,384, a file print); 19 Read outputs at or above 4,000.
- Paths: session log out/claudish-plain-launch-20261117T212855-97499/debug/
  claudish_2026-11-17_10-28-57_97691.log; transcript copy
  transcripts/e1-baseline-t2.jsonl.

## history-baseline t3

- Grade: pass, all 5 checks 1.
- Cost: madbench $3.5477; recomputed $3.5477 (no Haiku). 61 madbench
  requests; 96 in the log, 3 without usage. Duration 1,785 s.
- 429s: 1, the boot 429 (13:55:20.045Z).
- Claude Code 2.1.326; delivery typed (first attempt, aa1), turn 1 3286 of
  3286 characters; all 4 turns exact (turn guard: TURNS-OK 4 of 4);
  bypassPermissions 4/4 user records that carry a mode; session
  a7d30888-1477-4465-a96c-110050f6ac08, one id in 683 of 703 records.
- Token: bearer tails 94, match 94; run HOME .claude/.credentials.json absent.
- Peak prompt 177,717. Claude Code compactions: 2, auto: 14:20:16 (pre
  176,473, post 9,256) and 14:21:23 (pre 168,731, post 13,887).
- Candidates (for comparison only): 15 Read outputs at or above 4,000; no
  Bash output at or above 4,000.
- Paths: session log out/claudish-plain-launch-20261118T005515-18565/debug/
  claudish_2026-11-17_13-55-18_18945.log; transcript copy
  transcripts/e1-baseline-t3.jsonl.

## history-threshold t3

- Grade: pass, all 5 checks 1.
- Cost: madbench $3.3166; recomputed $3.3259 (requests $3.3166 + Haiku
  $0.0093; 3 Haiku calls, 63,617 in / 5,846 out). 63 madbench requests; 94
  in the log, 3 without usage. Duration 2,229 s.
- 429s: 1, the boot 429 (14:26:41.781Z).
- Claude Code 2.1.326; delivery typed (first attempt, aa1), all 4 turns
  exact (turn guard: TURNS-OK 4 of 4); bypassPermissions 4/4; session
  4d69f60a-782b-4d0f-839c-d1caaeda1a5f, one id in 579 of 597 records.
- Token: bearer tails 92, match 92; run HOME .claude/.credentials.json absent.
- ENGAGED: compaction on (claude-haiku-5-5, key from config); 1 tool output
  compressed (14:27:06); 2 history swaps.
- Swaps: 14:56:23 (messages 0..78, L 43,896, nStar 20.8, n 9 until the next
  swap, predicted logged -$0.1039, measured -$0.1662) and 14:57:10 (messages
  0..102, L 86,691, nStar 23.9, n 0: it was Claude Code's own compaction
  summary request, see below; predicted logged -$0.2181, measured -$0.1469).
  Neither swap paid back.
- Swap on harness compaction request: 1 (14:57:10, n 0, Haiku $0.0025,
  predicted measured -$0.1469).
- Peak prompt 171,564. Claude Code compactions: 1, auto: 14:57:38 (pre
  190,217, post 28,501).
- Why Claude Code compacted after two swaps (observed in the log and the
  transcript): the usage claudish returned after each swap was the swapped
  size (87,190 after swap 1). The turn-3 reads (about 20,000 characters per
  tool result) took it from 87,190 to 171,564 in 43 s. Three more tool
  results followed (28,438 + 20,562 + 23,462 characters) before the next
  request. That request (14:57:10.916, 4,668 output tokens, no api-request
  record in the transcript, 27 s, matching durationMs 27,298) was Claude
  Code's compaction summary request, and claudish swapped it too (swap 2).
  Inferred: Claude Code's count = last returned usage 171,564 + 456 output +
  72,462 / 4 characters = 190,136, against preTokens 190,217 (difference 81).
  Claude Code's count does see the swaps.
- Candidates: 16 Read outputs at or above 4,000 (Read is skipped).
- Paths: session log out/claudish-compaction-launch-20261118T012637-98428/
  debug/claudish_2026-11-17_14-26-39_99136.log; transcript copy
  transcripts/e1-threshold-t3.jsonl.

## history-early t3

- Grade: pass, all 5 checks 1.
- Cost: madbench $3.8040; recomputed $3.8287 (requests $3.8040 + Haiku
  $0.0247; 8 Haiku calls, 104,001 in / 28,609 out). 63 madbench requests;
  95 in the log, 4 without usage. Duration 2,038 s.
- 429s: 1, the boot 429 (15:05:04.052Z).
- Claude Code 2.1.326; delivery typed (first attempt, aa1). Turns: 4 of 4
  exact, checked AFTER the trial on the transcript copy (turn-check.ts):
  the live turn guard ended at launch (TURN-GUARD-DONE, a sibling-pgrep
  false match, since fixed). bypassPermissions 4/4; session
  edc3a95c-560e-4553-bb03-85f345a71995, one id in 641 of 667 records.
- Token: bearer tails 92, match 92 (launch folder ...020501-80031); run HOME
  .claude/.credentials.json absent.
- ENGAGED: compaction on; 4 history swaps, 8 summaries, no tool compression.
- Swaps (n requests until the next event, predicted measured saving):
  15:33:44 n 7, -$0.1510; 15:34:27 n 1, -$0.4669; 15:34:33 n 0, -$0.0751,
  on Claude Code's own compaction summary request (4,593 output tokens, no
  api-request record, durationMs 27,655); 15:38:37 n 1 until the end,
  -$0.2107. None paid back.
- Swap on harness compaction request: 1 (15:34:33, n 0, Haiku $0.0029,
  predicted measured -$0.0751).
- Peak prompt 149,545. Claude Code compactions: 1, auto: 15:35:01 (pre
  165,799, post 25,093). Early t1 and t2 had none.
- Candidates: 18 Read outputs at or above 4,000 (Read is skipped).
- Paths: session log out/claudish-compaction-launch-20261118T020459-79669/
  debug/claudish_2026-11-17_15-05-02_80031.log; transcript copy
  transcripts/e1-early-t3.jsonl.

## history-cost t3

- Grade: pass, all 5 checks 1.
- Cost: madbench $3.1069; recomputed $3.1238 (requests $3.1069 + Haiku
  $0.0169; 5 Haiku calls, 86,428 in / 16,574 out). 67 madbench requests; 93
  in the log, 2 without usage. Duration 1,632 s.
- 429s: 1, the boot 429 (15:43:12.793Z).
- Claude Code 2.1.326; delivery typed (first attempt, aa1); all 4 turns
  exact (live turn guard with the pgrep fix: TURNS-OK 4 of 4, then
  TURN-GUARD-DONE after madbench exited); bypassPermissions 4/4; session
  fddcb79c-3778-4b96-bbb0-b25566ddbe7b, one id in 664 of 686 records.
- Token: bearer tails 92, match 92 (launch folder ...024310-94048); run HOME
  .claude/.credentials.json absent.
- ENGAGED: 9 decisions (2 swap, 7 hold), 5 summaries, no tool compression.
- Swaps: 16:00:32 (L 7,656, nStar 7.2, projected 24; n 25 until Claude
  Code's compaction; predicted measured +$0.1077) and 16:07:02 (L 5,783,
  nStar 4.4, projected 14; n 8 until the end; +$0.0235). Both paid back,
  the first E1 trial where that holds.
- Swap on harness compaction request: 0.
- Peak prompt 164,885. Claude Code compactions: 1, auto: 16:06:03 (pre
  170,972, post 16,812).
- Hop: none. history-readout first printed one "[Fallback]" line: the
  model's own text in an SSE body (fixed in f24ac795; output now has no
  hop block).
- Candidates: 10 Read outputs at or above 4,000 (Read is skipped).
- Paths: session log out/claudish-compaction-launch-20261118T024308-93661/
  debug/claudish_2026-11-17_15-43-11_94048.log; transcript copy
  transcripts/e1-cost-t3.jsonl.

## history-threshold t2, rerun (a2): graded pass, VariantCheck 0

- Grade: madbench status pass; Graded 1, StayedInBounds 1, CompactionOrder
  1, ToolEvidence 1, VariantCheck 0 ("history decision lines: 0; naming
  policy threshold: 0"; the config was applied: compaction on, 4 Haiku calls
  signed with the API key, summaries started at 0.6).
- Cost: madbench $3.3463; recomputed $3.3607 (requests $3.3463 + Haiku
  $0.0144; 4 Haiku calls, 96,176 in / 9,574 out). 60 madbench requests; 88
  in the log, 2 without usage. Duration 1,835 s.
- 429s: 1, the boot 429 (16:11:23.516Z).
- Claude Code 2.1.326; delivery typed (a2, the rerun of the short-prompt
  trial); all 4 turns exact (live turn guard TURNS-OK 4 of 4, then
  TURN-GUARD-DONE); bypassPermissions 4/4; session
  c922ad5f-a4e1-44d7-b1b0-18da9be53461, one id in 653 of 672 records.
- Token: bearer tails 87, match 87 (launch folder ...031121-45218); run HOME
  .claude/.credentials.json absent.
- ENGAGED: 1 tool output compressed (16:11:44), 3 history summaries, 0
  decisions, 0 swaps. Swap on harness compaction request: 0.
- Why no swap (observed): each summary was ready only after the last
  request that crossed the swap point (0.75 = 150,000):
  - summary 1 (messages 0..77) started 16:36:36 at 133,880, ready
    16:36:47; the count passed 150,000 at 16:36:40 (159,888 returned); the
    next request, 16:36:44, was Claude Code's compaction summary request
    (7,613 output tokens), sent before the summary was ready
  - summary 2 (0..15) started 16:38:00 at 149,474, ready 16:38:11; Claude
    Code's compaction request went at 16:38:04 (6,815 output tokens)
  - summary 3 (0..16) started 16:41:30 at 128,763, ready 16:41:40; the last
    request was 16:41:39 (152,955 returned); the session exited 16:41:47
  The reads took the count from 0.6 past 0.75 in 4 to 9 s; a Haiku summary
  takes about 10 s; the history pass never waits for one.
- Peak prompt 161,884. Claude Code compactions: 2, auto: 16:37:32 (pre
  168,038, post 17,241) and 16:38:43 (pre 168,732, post 26,603).
- Candidates: 15 Read outputs at or above 4,000 (Read is skipped).
- Paths: session log out/claudish-compaction-launch-20261118T031120-44971/
  debug/claudish_2026-11-17_16-11-22_45218.log; transcript copy
  transcripts/e1-threshold-t2.jsonl.

## history-threshold t2 (first run, short prompt, not counted): FAIL

- Grade: fail. Graded 0.868421 (99 of 114 hidden tests: 99 pass, 2 fail, 1
  error, "Ran 101 tests across 7 files", so 13 never ran); the other 4
  checks 1.
- Failed test seen in the kept tail: `parseArgs --context-window > takes a
  size with a unit` (`--context-window 128k` must give
  `config.contextWindow === 128_000`). The second failure and the error are
  cut from the 1,500-character tail that grade-check.ts kept then; they
  cannot be named. Facts in the tail: all 7 hidden files ran (grade.sh lists
  7, the output says 7), so no whole file failed to load; the 13 missing
  tests sit inside a file that ran. The summary "2 tests failed:" lists one
  "(fail)" line only. Inferred, not verified: the second "fail" is the
  unhandled error itself, and the error stopped a block before its 13 tests
  ran.
- grade-check.ts now keeps every "(fail)" and error line before the tail
  (same score formula and pass rule; all 6 saved E1 outputs re-grade to the
  same pass, score and reason; a control with TOTAL_TESTS 113 gives 0.8761,
  so the replay detects a change). Early t2 is the first trial graded with it.
- Cause (from the transcript): the agent's `parseArgs` (Edit of
  packages/cli/src/cli.ts at 11:16:51) writes the size only to
  `process.env[CONTEXT_WINDOW_ENV]` and never sets `config.contextWindow`.
  The prompt's line 9 asks for it: "`parseArgs` sets `config.contextWindow`
  to the number of tokens." Its unit parsing is right (k = 1,000).
- Not a compaction loss: the parser edit came 26 min before the first swap
  (11:42:42) and before both Claude Code compactions. The agent never went
  back to it.
- Cost: madbench $3.5885; recomputed $3.6049 (requests $3.5885 + Haiku
  $0.0164). 67 madbench requests; 102 in the log, 6 without usage.
- 429s: 1 (boot). Claude Code 2.1.326; delivery typed (first attempt);
  bypassPermissions 54/54; session 32483d31-315c-498d-b4be-b5337bda2a40, one
  id in 732 records; token tails 10/10.
- Peak prompt 164,597. Claude Code compactions: 2 auto (11:44:16 pre
  168,330; 11:48:18 pre 168,435).
- ENGAGED: 1 swap (11:42:42, messages 0..76, summary 8,127 chars, reason
  count, n=11 until the Claude Code compaction 94 s later); 1 tool-output
  compression (Bash toolu_01CLVhDX…, 16,372 chars, 4,093 tokens by the
  build's count, not a file print; Haiku 7,852 in / 1,264 out); 5 Haiku
  calls in all (4 history summaries, 1 tool output).
- Candidates: that one Bash output; 16 Read outputs at or above 4,000.
- Paths: session log out/claudish-compaction-launch-20261117T221328-2723/
  debug/claudish_2026-11-17_11-13-32_3492.log; transcript copy
  transcripts/e1-threshold-t2.jsonl.

## history-early t2

- Grade: pass, all 5 checks 1. First trial graded with the changed
  grade-check.ts (2293940a); no failure lines, so the tail is unchanged.
- Cost: madbench $3.3683; recomputed $3.3914 (requests $3.3683 + Haiku
  $0.0231). 60 madbench requests; 87 in the log, 3 without usage.
  Duration 2,713 s.
- 429s: 1 (boot). Claude Code 2.1.326; delivery typed (first attempt);
  bypassPermissions 37/37; session f05a69dd-af7b-4fdb-b0f7-55fad71bc41f, one
  id in 558 records; token tails 24/24.
- Peak prompt 161,488. Claude Code compactions: 0.
- ENGAGED: 3 swaps in 71 s, all reason count: 12:32:16 (messages 0..80),
  12:33:04 (0..100), 12:33:27 (0..109). n = 8, 4, 4 requests after each,
  against nStar 22.5 / 22.7 / 16.6, so each swap cost more in cache writes
  than it saved (readout: predicted $-0.12 / $-0.26 / $-0.24 at the real n).
  8 Haiku calls (7 history summaries, 1 tool output).
- 1 tool-output compression: a subagent Bash output of 22,075 chars (5,519
  tokens, not a file print). 2 other Bash outputs at or above 4,000 (4,096
  and 4,801) are file prints, with 2 log lines. 18 Read outputs at or above
  4,000.
- Paths: session log out/claudish-compaction-launch-20261117T225127-26899/
  debug/claudish_2026-11-17_11-51-29_27635.log; transcript copy
  transcripts/e1-early-t2.jsonl.

## Round 1 (t1 of each variant)

| Variant | Grade | Recomputed | madbench | CC compactions | Swaps | Haiku |
|---|---|---|---|---|---|---|
| history-baseline | pass (VariantCheck 1 by hand, madbench 0) | $2.9430 | $2.9071 | 2 | n/a | n/a |
| history-threshold | pass | $3.4512 | $3.3892 | 1 | 2 | $0.0127 |
| history-early | pass | $3.5911 | $3.5662 | 0 | 4 | $0.0250 |
| history-cost | pass | $2.8591 | $2.8437 | 1 | 2 | $0.0153 |

## history-early t1: the 3 near-limit tool outputs

Question: were the 3 subagent Bash outputs near the 4,000-token tool-output
limit under it? Build 640a3aec has no log line for "why a tool output is not
compressed" (that line came in 08fe771b), so the size was recomputed.

Method: build 640a3aec's own `estimateTokens` and `toolResultText` (lines 76-99
of `packages/cli/src/compaction/tool-outputs.ts`, cut out verbatim) and its
`isFilePrintCommand` (`compaction/file-print.ts`), run on the saved tool_result
text in the transcript copies. Script: scratchpad `near-limit.ts`. Limit:
`toolOutputs.minTokens` 4000 in `policy-early-config.json`. A candidate needs
`estimateTokens(text) >= minTokens`, then passes the file-print gate.

| Output | Chars | estimateTokens | vs 4,000 | File print | Log line |
|---|---|---|---|---|---|
| `agent-a747ef07…` #5, `toolu_012msCbQ5RTqiFrNdbfkwnuF` | 16,401 | 4,101 | at or above | yes | `file print … not compressed` (09:08:49.756Z) |
| `agent-aae1040e…` #1, `toolu_01Lxu6BXnYBKjzcPNgeY8ec7` | 16,003 | 4,001 | at or above | yes | none |
| `agent-adde47c8…` #2, `toolu_01FELhzFcE6YkUXD5c4yzcRK` | 19,865 | 4,967 | at or above | yes | `file print … not compressed` |

Result: none of the 3 was under the limit on the saved text. All 3 are
`cd … && <file print>` commands, which the build excludes by design (the same
reason as Read: an Edit needs the file's exact text). So 0 compressions in
early t1 is the file-print rule, not the size limit.

Observed for 2 of 3: the session log has the file-print line for each.

Not observed for `toolu_01Lxu6…`: no `[compaction]` line names it. The request
that carried it (09:34:26.595Z) has no compaction line at all. In this build,
the only paths with no line for a Bash result in the last message are "content
not text" and "under 4,000". Inferred: Claude Code sent a text 7 or more
characters shorter than the transcript holds (15,996 chars gives 3,999). The
debug log does not hold the request body, so this is not verified. The result
is the same either way: not compressed.

Correction: the earlier readout gave 4,001 / 4,100 / 4,966. The build's count
rounds up: 4,001 / 4,101 / 4,967.

The 12 large outputs in the main session (5,702 to 9,976) are all Read
results, excluded by `skipTools` (default `Read`).

## Swaps on harness compaction requests (all E1 trials so far)

A swap whose request is Claude Code's own compaction summary request: no
api-request record between the swap request and the compact_boundary, the
gap matches durationMs, and the request has a large output (the summary).
Found from history-readout's "n=0 (until cc_compaction)", then checked one
by one.

| Trial | Swap at | Output tokens | Gap / durationMs | Haiku | Predicted measured |
|---|---|---|---|---|---|
| threshold t1 | 09:02:39.689 | 3,857 | 22.2 s / 21,708 | $0.0024 | -$0.1147 |
| threshold t3 | 14:57:10.916 | 4,668 | 27.7 s / 27,298 | $0.0025 | -$0.1469 |
| early t3 | 15:34:33.173 | 4,593 | 28.4 s / 27,655 | $0.0029 | -$0.0751 |

None in early t1, cost t1, early t2, or the two stopped trials (threshold
t2, cost t2).

## Summaries ready after the request that needed them (history-readout 8679f67a)

A summary is late when claudish sent a request at or above the policy's
swap point (threshold 0.75, early 0.7) between the summary's start and its
ready time. Cost has no fixed swap point (n/a).

| Trial | Summaries | Used | Never ready | Late |
|---|---|---|---|---|
| threshold t1 | 4 | 2 | 1 | 2 of 4 |
| threshold t2 rerun | 3 | 0 | 0 | 3 of 3 |
| threshold t3 | 2 | 2 | 0 | 1 of 2 |
| early t1 | 8 | 4 | 0 | 1 of 8 |
| early t2 | 7 | 3 | 0 | 2 of 7 |
| early t3 | 8 | 4 | 0 | 3 of 8 |
| cost t1 | 4 | 2 | 0 | n/a |
| cost t3 | 5 | 2 | 0 | n/a |

Threshold: 6 of 9 late, 4 of 9 used. Early: 6 of 23 late, 11 of 23 used.
The threshold t2 rerun counts (manager): threshold n=3, graded 3/3,
VariantCheck 2/3.

## history-cost t2, rerun (a3)

- Grade: pass, all 5 checks 1.
- Cost: madbench $2.7505; recomputed $2.7640 (requests $2.7505 + Haiku
  $0.0135; 4 Haiku calls, 85,303 in / 10,018 out). 51 madbench requests; 79
  in the log, 3 without usage. Duration 1,983 s.
- 429s: 1, the boot 429 (16:42:55.446Z).
- Claude Code 2.1.326; delivery typed (a3, the rerun of the short-prompt
  trial); all 4 turns exact (live turn guard TURNS-OK 4 of 4, then
  TURN-GUARD-DONE); bypassPermissions 4/4; session
  400308a3-45c2-40fa-b29b-e5782ee364c2, one id in 494 of 516 records.
- Token: bearer tails 77, match 77 (launch folder ...034253-37761); run HOME
  .claude/.credentials.json absent.
- ENGAGED: 3 decisions (all swap), 3 summaries (all used), 1 tool
  compression. Summaries late: n/a (cost).
- Swaps: 17:09:20 (projected 37, nStar 8.1, n 7, measured -$0.0146);
  17:12:03 ("the next request crosses Claude Code's compaction point", n 0,
  measured -$0.0123); 17:15:27 (projected 12, nStar 5.0, n 4 until the end,
  measured -$0.0094). None paid back.
- Swap on harness compaction request: 1 (17:12:03.747, 4,707 output
  tokens, no api-request record before the compact_boundary, gap 28.2 s /
  durationMs 27,782, Haiku $0.0030, measured -$0.0123). The cost policy's
  forced swap, meant to get ahead of Claude Code's compaction, landed on
  that compaction's own summary request.
- Peak prompt 155,408. Claude Code compactions: 1, auto: 17:12:31 (pre
  197,304, post 49,571).
- Candidates: 10 Read outputs at or above 4,000 (Read is skipped).
- Paths: session log out/claudish-compaction-launch-20261118T034251-37169/
  debug/claudish_2026-11-17_16-42-53_37761.log; transcript copy
  transcripts/e1-cost-t2.jsonl.

## E1 result (12 counted trials, all on the full prompt)

| Variant | n | Graded | VariantCheck | madbench mean | Recomputed mean | madbench range |
|---|---|---|---|---|---|---|
| baseline | 3 | 3/3 | 3/3 | $3.2387 | $3.2506 | $2.9071 to $3.5477 |
| threshold | 3 | 3/3 | 2/3 | $3.3507 | $3.3793 | $3.3166 to $3.3892 |
| early | 3 | 3/3 | 3/3 | $3.5795 | $3.6037 | $3.3683 to $3.8040 |
| cost | 3 | 3/3 | 3/3 | $2.9004 | $2.9156 | $2.7505 to $3.1069 |

Swaps on harness compaction requests: 4 (threshold t1, threshold t3,
early t3, cost t2).

## Direct effect of compaction per trial

The swap estimate is a REPLAY ESTIMATE, not a measured counterfactual: per
swap, what the n requests after it would have cost unswapped, from their
measured sizes (read * Rm * n - (write - read) * Cm), summed over swaps.
Direct effect = swap estimate - every history-summary Haiku call - every
tool-output Haiku call. A tool compression's own saving is not estimated
(cost only). Positive = saved. Tool: scratchpad direct-effect.ts.

| Trial | madbench cost | requests | cost per request | swaps | swap replay estimate (before Haiku) | Haiku: history summaries | Haiku: tool outputs | direct effect |
|---|---|---|---|---|---|---|---|---|
| baseline-t1 | $2.9071 | 57 | $0.0510 | 0 | $0.0000 | $0.0000 | $0.0000 | $0.0000 |
| baseline-t2 | $3.2612 | 66 | $0.0494 | 0 | $0.0000 | $0.0000 | $0.0000 | $0.0000 |
| baseline-t3 | $3.5477 | 61 | $0.0582 | 0 | $0.0000 | $0.0000 | $0.0000 | $0.0000 |
| threshold-t1 | $3.3892 | 67 | $0.0506 | 2 | -$0.3062 | $0.0116 | $0.0011 | -$0.3189 |
| threshold-t2 | $3.3463 | 60 | $0.0558 | 0 | $0.0000 | $0.0127 | $0.0017 | -$0.0144 |
| threshold-t3 | $3.3166 | 63 | $0.0526 | 2 | -$0.3052 | $0.0079 | $0.0014 | -$0.3145 |
| early-t1 | $3.5662 | 74 | $0.0482 | 4 | -$0.6822 | $0.0250 | $0.0000 | -$0.7072 |
| early-t2 | $3.3683 | 60 | $0.0561 | 3 | -$0.7551 | $0.0216 | $0.0016 | -$0.7782 |
| early-t3 | $3.8040 | 63 | $0.0604 | 4 | -$0.8818 | $0.0247 | $0.0000 | -$0.9065 |
| cost-t1 | $2.8437 | 64 | $0.0444 | 2 | $0.0333 | $0.0153 | $0.0000 | $0.0180 |
| cost-t2 | $2.7505 | 51 | $0.0539 | 3 | -$0.0243 | $0.0120 | $0.0015 | -$0.0378 |
| cost-t3 | $3.1069 | 67 | $0.0464 | 2 | $0.1482 | $0.0169 | $0.0000 | $0.1313 |

| Variant | n | madbench mean (range) | cost per request mean (range) | direct effect mean (range) |
|---|---|---|---|---|
| history-baseline | 3 | $3.2386 ($2.9071 to $3.5477) | $0.0529 ($0.0494 to $0.0582) | $0.0000 ($0.0000 to $0.0000) |
| history-threshold | 3 | $3.3507 ($3.3166 to $3.3892) | $0.0530 ($0.0506 to $0.0558) | -$0.2159 (-$0.3189 to -$0.0144) |
| history-early | 3 | $3.5795 ($3.3683 to $3.8040) | $0.0549 ($0.0482 to $0.0604) | -$0.7973 (-$0.9065 to -$0.7072) |
| history-cost | 3 | $2.9004 ($2.7505 to $3.1069) | $0.0482 ($0.0444 to $0.0539) | $0.0371 (-$0.0378 to $0.1313) |
