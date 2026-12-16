# Study history, in date order

Times are AEDT (UTC+11). This file tells the story and links the record; it does
not restate or change any amendment. The record is in [`../record/`](../record/):
the preregistration with Amendments 1 to 12
([`prereg.md`](../record/prereg.md)), Amendment 13
([`amendment-13-2026-12-08.md`](../record/amendment-13-2026-12-08.md), whose
section (j) holds one numbered point per trial from 2026-12-10 on), Amendment 14
([`amendment-14-2026-12-11.md`](../record/amendment-14-2026-12-11.md)), the tool
change note ([`tool-change-2026-12-07.md`](../record/tool-change-2026-12-07.md))
and three drafts of 2026-11-25 that were never adopted as written. Every attempt
is a row of [`../trials.csv`](../trials.csv) (raw form:
[`../record/round4-attempts.tsv`](../record/round4-attempts.tsv)).

Words: a "variant" is one bench configuration (history-baseline, history-cost,
history-only). The raw record calls them "cells" and calls history-cost "bundle";
`trials.csv` uses the variant names. Trial names use B (baseline), C (cost) and
H (history-only) with the trial number, for example H5.

## Before the preregistration

Earlier rounds of the claudish context-reduction bench ran other cases, models
and policies; they are not part of this package (claudish,
`ai-docs/benches/context-reduction/README.md` and the session notes). Round 4
began with two variants, baseline and bundle (history-cost).

### 2026-11-20 and 2026-11-21: the 7 pre-block trials

- B1 (history-baseline t1) ran on build `claudish-2e349e91`. It stays counted
  (Amendment 1): the baseline path runs no compaction code.
- C1 attempts a1 and a2 (23:18, 23:19) were stopped by the paste guard (the first
  prompt arrived as 3,440 of 3,381 characters, holding a `<pasted_content` marker);
  a3 (23:20) was stopped on the manager's order because build 2e349e91 sent no
  compaction effort; no request reached the model. $0 each. Every later attempt
  ran `claudish-74313efa`. C1 a4 counted.
- 2026-11-21: B2 a1 (00:34) and C2 a1 (02:51) were excluded after the turn guard
  saw turn 3's prompt joined to turn 2 (TURN-SHORT); they cost $4.8200 and
  $5.5273. C2 a2 (03:19) was stopped by the paste guard. B2 a2, C2 a3, B3, C3 and
  B4 counted.
- Two unplanned interim looks at cost and grade were taken that day
  ([`prereg.md`](../record/prereg.md) section 9). Both are disclosed there; after
  the preregistration no statistics ran until every variant had 20 trials.

## 2026-11-21 09:40: preregistration

[`prereg.md`](../record/prereg.md) fixed the question, the three variants (the
new history-only variant separates history swaps from tool-output compression),
20 counted trials per variant (power: about 7% of the mean at 80% power), the
block order H, C, B, the gates, the outcomes and the analysis. Counted so far:
baseline 4, bundle 3, history-only 0.

- Amendment 1 (same day): B1's build and a sensitivity analysis without it; how
  the Claude Code pin rests on the version guard.
- Amendment 2 (same day): Claude Code 2.1.330 appeared on the Mac at 09:34. Every
  trial from then on ran a private byte copy of 2.1.329 (sha256 `8c172956...`),
  checked before each trial.

## 2026-11-22 and 2026-11-23: blocks D1B1 to D2B2 (madbench 0.59.0)

- H1 a1 (2026-11-22 09:00) never started: the launch pane no longer existed; $0.
  Amendment 3 added the pane check. H1 a2 counted.
- B5 failed 3 hidden tests: a real failure, counted (Amendment 3).
- Amendment 4 corrected how rate limits were counted: every trial so far had
  exactly one `rate_limit_error` on Claude Code's first request, before the first
  stream. This "usual one" stops nothing; any other 429 stops the day.
- Amendments 5 and 6: flake checks of failed grades run under `nice -n 19` after
  the next trial's first turn; C6's start load of 16.22 is recorded.
- C7 a1 (2026-11-23 11:47) was stopped by the paste guard; $0. C7 a2 counted.
- By the end of 2026-11-23: 19 counted trials (baseline 8, bundle 7,
  history-only 4).

## 2026-11-24: block D3B1, the history-only refusals, the pause

- Amendment 7: Claude Code 2.1.331 on Jack's own link is not a hold while the
  trial binary's sha256 is unchanged; a fresh pane each day.
- H5 a1 (09:01, $8.6939) ran to its end, but madbench could not grade it.
  Amendment 8 blamed a Claude Code compaction in the middle of turn 3 and set a
  hold at 2 such exclusions in one variant; Amendment 9 withdrew that cause (37
  compaction summaries in the 19 graded trials look the same) and kept the hold.
- The load gate (load1 < 30) held H5 a2 from 09:40. Jack dropped it ("Drop the
  gate", Amendment 10); load is recorded, never waited on.
- H5 a2 to a4 (15:10 to 15:14, about $0.01 each) were stopped by the paste guard
  (Amendment 11). These four attempts ran on madbench 0.59.1 and magmux 0.20.3.
- H5 a5 (15:15, $7.1028) was refused by madbench: "turn 4 holds no Event", cause
  unknown. That made 2 refusals in history-only, the hold.
- Amendment 12: Jack paused the runs for one week and chose to fix madbench
  first. It also corrected the version record: 7 counted trials have no madbench
  reading; the 12 others are inferred to be 0.59.0.
- Post hoc (12(e)): 2 refusals in 6 full history-only runs against 0 in 15 full
  runs of the other two variants, Fisher p = 0.0714.

## 2026-11-25 to 2026-12-07: the pause and the tool change

- 2026-11-25: three drafts (madbench 0.60.0 amendment, tool pin, prompt count)
  and a prompt audit
  ([`prompt-audit-2026-11-25.tsv`](../record/prompt-audit-2026-11-25.tsv)). The
  drafts stay as written; Amendment 13 replaced the two madbench drafts.
- 2026-11-28: Jack's three rules (quoted in Amendment 13 (c)): any setup, madbench
  or magmux error stops the study until fixed; no thrown-out trials and no silent
  reruns; input only on evidence, never on a timer.
- 2026-12-06: "you can start evals" ended the pause.
- 2026-12-07: [`tool-change-2026-12-07.md`](../record/tool-change-2026-12-07.md):
  madbench 0.66.0 and magmux 0.20.7 pinned by sha256, the release notes read,
  three options set out. madbench 0.66.0 makes the agent's here-documents work in
  the sandbox; under 0.59.0 they failed in all 19 counted trials, and the agent
  wrote the same edit another way. This changes the agent's calls and so the
  requests and cost per trial, in all three variants alike.

## 2026-12-08: Amendment 13

[`amendment-13-2026-12-08.md`](../record/amendment-13-2026-12-08.md): the 41
remaining trials run on madbench 0.66.0; the 19 counted trials stay counted
(option 1). Jack's three rules replace the rerun path and the hold counts; e1-retry
is no longer used. Grading and the primary outcome do not change (cost is
recomputed from claudish's log, not from madbench's turns). The analysis keeps the
pooled primary result and adds the two madbench blocks beside it, with the note
that they are not balanced across variants. That morning the disk had 86 GiB free,
under the 100 GiB gate, and nothing started.

## 2026-12-10: the D4B1 stops, magmux 0.20.8, the first counted trial after the pause

- Jack's rulings (13 (h)): the 100 GiB disk gate stays; one `rate_limit_error`
  before the first stream is not a stop.
- H5 a6 (10:49) and a7 (10:58), $0: our own start guards stopped them while
  madbench 0.66.0 was still typing prompt 1 piece by piece. The causes were ours:
  a 60 s start gate from the old typing, and a stale transcript copy from a5 that
  the shim guard read. Both were fixed (13 (i)1 to 9); the probe error in the
  environment notes was fixed in the launchers (fix (a)).
- H5 a8 (11:02), $0: no guard fired; madbench ended it after 65.3 s because magmux
  0.20.7 found no input box once the typed prompt was taller than the box and
  Claude Code scrolled it (13 (i)11). The study stopped under rule 1.
- magmux 0.20.8 (MadAppGang/magmux PR 44, merge commit `525b2a6`) fixed the
  scrolled box. It was pinned by sha256 (13 (j)1 to 8). H5 a9 (13:32) ran to its
  end and was counted; D4B1 and D4B2 finished that day.

## 2026-12-11 to 2026-12-14: blocks D4B3 to D4B14

- 2026-12-11: D4B3 to D4B5. Amendment 14 (18:50, during D4B3): Jack doubled the
  daily allowance to at most 4 blocks a day from D4B4 on; nothing else changed.
- 2026-12-12: D4B6 to D4B9 (4 blocks).
- 2026-12-13: D4B10 to D4B13 (4 blocks).
  - History-cost t17 ((j)37): two Claude Code compactions within 50 s, and 2
    requests above 200,000 input tokens, the largest 245,977; the first round 4
    trial above 174,388. StayedInBounds 1; recorded, not a stop.
  - History-cost t19 ((j)43): the first close-out readout was given the launch
    minute (11:37) instead of the launch folder's minute (11:38) and showed
    $0.0000 and 0 requests. Only the readout was run again, with the right
    folder: $10.8023. The trial was not rerun.
- 2026-12-14: D4B14 (history-only t19 and t20). t19 sent one request of 202,592
  input tokens ((j)48), StayedInBounds 1. Every variant then had 20 counted trials.
- In each of the 41 counted 0.66.0 trials: exactly one `rate_limit_error` in the
  claudish log, and 4 of 4 turns in the turn guard's file (both checked again from
  the files for this package; the same holds for the 19 earlier counted trials);
  no `probe_error` in the madbench report (the 19 earlier trials carry the known
  one, 13 (i)3); no guard fired ((j)9 to 49).
  The agent's copies of claudish source in its scratchpad held only the tracked
  placeholder key and a test value; no trial held the bench token.

## 2026-12-14: close-out

- `round4-trials.csv` rebuilt with D4B10 to D4B14 (claudish commit `52585b09`): 76
  rows, 60 counted; the 62 earlier rows byte-identical; a second build
  byte-identical.
- The token file was deleted. Two keys found inside session-folder config files
  (the Anthropic API key for the Haiku calls and an older ZHIPU key, 13 files)
  were redacted in place on Jack's answer; a hash check found neither value left
  in the claudish worktree.

## Uncounted attempts

16 attempts, all before H5 a9 (2026-12-10 13:32). Costs are history-readout.ts
recomputed figures from `trials.csv`.

| Attempt | Date | Reason | Cost |
|---|---|---|---|
| history-cost t1 a1, a2 | 2026-11-20 | paste guard (first prompt held a `<pasted_content` marker) | $0 |
| history-cost t1 a3 | 2026-11-20 | setup fault: build 2e349e91 sent no compaction effort; stopped on the manager's order | $0 |
| history-baseline t2 a1 | 2026-11-21 | turn guard: turn 3's prompt joined to turn 2 | $4.8200 |
| history-cost t2 a1 | 2026-11-21 | turn guard: turn 3's prompt joined to turn 2 | $5.5273 |
| history-cost t2 a2 | 2026-11-21 | paste guard | $0 |
| history-only t1 a1 | 2026-11-22 | never started: the launch pane no longer existed | $0 |
| history-cost t7 a1 | 2026-11-23 | paste guard | $0 |
| history-only t5 a1 | 2026-11-24 | madbench could not grade: a Claude Code compaction summary mid turn 3, and turn 4 was never sent | $8.6939 |
| history-only t5 a2, a3, a4 | 2026-11-24 | paste guard | $0.0102, $0.0100, $0.0099 |
| history-only t5 a5 | 2026-11-24 | madbench refused: turn 4 holds no Event, cause unknown | $7.1028 |
| history-only t5 a6, a7 | 2026-12-10 | our start guards (60 s gate; stale transcript copy) | $0 |
| history-only t5 a8 | 2026-12-10 | magmux 0.20.7: no input box once the prompt scrolled | $0 |

Excluded spend: $26.1741, under the $60 stop. Per variant: history-baseline
$4.8200 (1 attempt), history-cost $5.5273 (6), history-only $15.8268 (9).

## Spend

At the list prices of `pricing.ts`: counted trials $595.2383 (history-baseline
$201.3715, history-cost $196.0866, history-only $197.7802), $621.4124 with the
excluded attempts. Source: `../analysis/readout-output.txt`. The trials' Claude
Code ran on a Claude subscription and the Haiku calls on an API key, so these are
list-price equivalents, not invoices.
