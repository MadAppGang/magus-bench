# Results

Every number below is copied from [`analysis/readout-output.txt`](analysis/readout-output.txt),
the output of `analysis/readout.ts` on `trials.csv` (run it again with
`./run-experiment.sh`). Methods: [`methods.md`](methods.md). Cost is the
whole-session cost per counted trial at the list prices of `pricing.ts`
(main Opus 5.5 requests plus the Haiku compaction calls). Percentages are of the
second variant's mean. "Holm" is the Holm-adjusted p across the 3 pairs, per
family (Welch, Fisher). Significance: Holm-adjusted p < 0.05.

## 1. Primary result: all 60 counted trials

| Variant | n | Mean cost | sd | Pass |
|---|---|---|---|---|
| history-baseline | 20 | $10.0686 | 0.6111 | 17/20 |
| history-cost | 20 | $9.8043 | 0.9546 | 16/20 |
| history-only | 20 | $9.8890 | 0.7364 | 17/20 |

| Comparison | Difference | 95% CI (Welch) | Welch p (Holm) | Bootstrap 95% CI | Fisher p (Holm) |
|---|---|---|---|---|---|
| history-cost vs history-baseline | -$0.2642 (-2.6%) | -$0.78 .. $0.25 (-7.7% .. 2.5%) | 0.305 (0.915) | -7.2% .. 2.2% | 1.000 (1.000) |
| history-only vs history-baseline | -$0.1796 (-1.8%) | -$0.61 .. $0.25 (-6.1% .. 2.5%) | 0.407 (0.915) | -5.7% .. 2.3% | 1.000 (1.000) |
| history-cost vs history-only | -$0.0847 (-0.9%) | -$0.63 .. $0.46 (-6.4% .. 4.7%) | 0.755 (0.915) | -6.0% .. 4.4% | 1.000 (1.000) |

No comparison is significant. Both compaction variants cost slightly less than
the baseline on average, and the 95% intervals run from about 6 to 8% less to
about 2.5% more. The preregistered minimum detectable difference was about 6.5%
of the mean (`record/prereg.md` section 4), so the study can exclude a saving
larger than about 8% of the baseline cost, and it cannot tell a saving of 0 to 6%
from no saving.

The pass rates are equal within one trial (17, 16 and 17 of 20); compaction did
not change whether the work passed the hidden tests.

Caution (Amendment 13(g)3): the two madbench blocks are not balanced across the
variants (the 0.66.0 block holds 12 history-baseline, 13 history-cost and 16
history-only trials), so a block effect moves the pooled means by different
amounts. Section 2 gives the like-for-like comparison.

## 2. The two madbench blocks

### madbench 0.66.0 block, 10 to 14 Dec (41 trials, all variants under the same tools)

| Variant | n | Mean cost | sd | Pass |
|---|---|---|---|---|
| history-baseline | 12 | $10.0778 | 0.6301 | 11/12 |
| history-cost | 13 | $10.0657 | 0.9584 | 12/13 |
| history-only | 16 | $9.9080 | 0.7585 | 16/16 |

| Comparison | Difference | 95% CI (Welch) | Welch p (Holm) | Bootstrap 95% CI | Fisher p (Holm) |
|---|---|---|---|---|---|
| history-cost vs history-baseline | -$0.0122 (-0.1%) | -$0.68 .. $0.66 (-6.8% .. 6.5%) | 0.970 (1.000) | -5.9% .. 6.0% | 1.000 (1.000) |
| history-only vs history-baseline | -$0.1698 (-1.7%) | -$0.71 .. $0.37 (-7.0% .. 3.7%) | 0.524 (1.000) | -6.5% .. 3.3% | 0.429 (1.000) |
| history-cost vs history-only | $0.1576 (1.6%) | -$0.52 .. $0.83 (-5.2% .. 8.4%) | 0.634 (1.000) | -4.5% .. 8.0% | 0.448 (1.000) |

### madbench 0.59 block, 20 to 23 Nov (19 trials; 7 have no madbench reading)

| Variant | n | Mean cost | sd | Pass |
|---|---|---|---|---|
| history-baseline | 8 | $10.0547 | 0.6240 | 6/8 |
| history-cost | 7 | $9.3190 | 0.7910 | 4/7 |
| history-only | 4 | $9.8129 | 0.7403 | 1/4 |

| Comparison | Difference | 95% CI (Welch) | Welch p (Holm) | Bootstrap 95% CI | Fisher p (Holm) |
|---|---|---|---|---|---|
| history-cost vs history-baseline | -$0.7357 (-7.3%) | -$1.55 .. $0.08 (-15.4% .. 0.8%) | 0.072 (0.217) | -13.7% .. -0.8% | 0.608 (1.000) |
| history-only vs history-baseline | -$0.2418 (-2.4%) | -$1.34 .. $0.85 (-13.3% .. 8.5%) | 0.598 (0.670) | -9.7% .. 5.1% | 0.222 (0.667) |
| history-cost vs history-only | -$0.4939 (-5.0%) | -$1.63 .. $0.64 (-16.6% .. 6.5%) | 0.335 (0.670) | -12.8% .. 3.6% | 0.545 (1.000) |

### Block difference (reported, not tested; Amendment 13(g)2)

| Variant | 0.59 mean (n) | 0.66.0 mean (n) | 0.66.0 minus 0.59 |
|---|---|---|---|
| history-baseline | $10.0547 (8) | $10.0778 (12) | $0.0231 |
| history-cost | $9.3190 (7) | $10.0657 (13) | $0.7466 |
| history-only | $9.8129 (4) | $9.9080 (16) | $0.0951 |

The history-cost saving seen in the small 0.59 block (-7.3%, Welch p 0.072, the
bootstrap interval just below 0) is gone in the 0.66.0 block (-0.1%). Only
history-cost's mean moved between the blocks ($0.75); the other two moved by
under $0.10. The 0.59 block is small (7 history-cost trials) and its trials ran
with the here-document failure that madbench 0.66.0 removed
(`record/amendment-13-2026-12-08.md` (e)1); this study cannot say which of chance,
the tool change or the dates explains the difference.

## 3. Sensitivity analyses

| Analysis | history-cost vs baseline | history-only vs baseline | history-cost vs history-only |
|---|---|---|---|
| Primary (for reference) | -2.6%, p 0.305 | -1.8%, p 0.407 | -0.9%, p 0.755 |
| B1 excluded (Amendment 1; baseline n 19) | -2.3%, p 0.363 | -1.5%, p 0.490 | not run (no baseline) |
| Start load1 < 30 only (Amendment 10(d); history-cost n 19) | -2.9%, p 0.281 | -1.8%, p 0.407 | -1.1%, p 0.699 |
| 2 refused history-only runs kept as failures, cost as a lower bound (Amendment 12(e), post hoc; history-only n 22, pass 17/22) | -2.6%, p 0.305 | -3.6%, p 0.147 | 1.0%, p 0.745 |

p is the Welch p before Holm. Fisher p is 1.000 in every row except the refused-run
row, history-only vs baseline, 0.700. No sensitivity analysis changes a
conclusion.

Only one counted trial started at load1 30 or more: history-cost t2 (load1 37.01,
$10.2553, failed 2 tests). A group of one cannot be tested; it is described only.
No counted trial started after Amendment 10 on 2026-11-24, so the "after
Amendment 10" view equals the madbench 0.66.0 block.

## 4. Quality: the hidden tests

10 of 60 counted trials failed the grade, each on 1 to 3 of the 114 tests:
history-baseline 3 (t5, t8, t10), history-cost 4 (t1, t2, t3, t8), history-only 3
(t2, t3, t4). 8 of the 10 ran in the 0.59 block; in the 0.66.0 block 39 of 41
passed.

| Failing test | Failed trials |
|---|---|
| computeMainThreadContextWindow on lmstudio > the limit does not touch a cloud provider | 5 |
| computeMainThreadContextWindow on lmstudio > the limit caps another local provider | 3 |
| rows per machine > an unloaded copy whose maximum is below the default reports that maximum | 1 |
| LocalTransport context window on other local providers > vllm keeps its existing default | 1 |
| ensureLMStudioInstance > a running instance smaller than the request is refused with both sizes | 1 |
| ensureLMStudioInstance > the refusal names the flag that accepts the running size | 1 |
| ensureLMStudioInstance > a load that comes up smaller than requested is refused | 1 |

The same tests fail in all three variants; no failure pattern belongs to one
variant. The rules require a flake check for each failed trial
(`record/prereg.md` section 8 rule 5, Amendments 3, 5 and 6;
`scripts/session/flake-runs.sh`). The flake-check runs and their results were not
gathered into this package and are not verified here.

## 5. Described, not tested (all 60 counted trials, mean [min .. max])

| Measure | history-baseline | history-cost | history-only |
|---|---|---|---|
| Runtime, madbench session (min) | 25.9 [18.4 .. 32.0] | 22.8 [16.6 .. 40.0] | 22.8 [17.6 .. 43.8] |
| Launch to end (min) | 26.2 [18.7 .. 32.3] | 23.1 [16.8 .. 40.5] | 23.0 [17.7 .. 44.1] |
| Requests | 158.2 [128 .. 188] | 160.3 [129 .. 187] | 156.4 [132 .. 201] |
| Claude Code compactions | 3.00 [3 .. 3] | 1.50 [1 .. 3] | 1.55 [1 .. 2] |
| History swaps | 0 | 3.00 [1 .. 5] | 2.95 [2 .. 5] |
| History holds | 0 | 7.10 [1 .. 15] | 7.25 [0 .. 20] |
| Compressed tool outputs | 0 | 1.30 [0 .. 2] | 0 |
| max_input (tokens) | 170083 [158354 .. 176449] | 171269 [150476 .. 245977] | 168799 [150773 .. 202592] |
| Fresh input tokens | 46604 [18098 .. 103803] | 40631 [10076 .. 81454] | 31334 [8595 .. 74775] |
| Cache read tokens | 12597002 [9899194 .. 15945507] | 9935721 [7337547 .. 12261380] | 9786627 [7827648 .. 13286353] |
| Cache write tokens | 701188 [639863 .. 806408] | 754741 [622892 .. 1022942] | 780830 [645308 .. 977751] |
| Output tokens | 120332 [105091 .. 133522] | 109829 [91403 .. 131799] | 107079 [95756 .. 126620] |
| Haiku compaction calls | 0 | 9.3 [6 .. 13] | 8.8 [7 .. 14] |
| Haiku cost ($) | 0 | 0.0282 [0.0196 .. 0.0381] | 0.0273 [0.0199 .. 0.0429] |

The same table per madbench block is in the analysis output. What the figures
show, without a test:

- Compaction halves Claude Code's own compactions (3 in every baseline trial,
  1.5 on average with compaction) and cuts cache reads by about a fifth (12.6M to
  about 9.9M tokens), but it raises cache writes (701K to 755K and 781K): each
  history swap rewrites the cache from the summary on. At Opus 5.5's rates a cache
  write costs 25 times a cache read (5-minute TTL), so the two effects nearly
  cancel in dollars.
- Compaction sessions ran about 3 minutes shorter (22.8 against 25.9 minutes).
- The Haiku calls cost under 3 cents per trial.
- Tool-output compression fired rarely (1.3 outputs per history-cost trial, none
  in some), so history-cost and history-only behave alike.
- Two trials sent a request above 200,000 input tokens: history-cost t17
  (245,977) and history-only t19 (202,592). Opus 5.5 has no higher price band in
  `pricing.ts`, so these are priced at the normal rates.
- Not computed: the after-swap write share of cache-write cost (prereg section
  6); `trials.csv` holds no per-request split by swap.

## 6. Day check (described, not tested)

| Day | Blocks | history-baseline | history-cost | history-only |
|---|---|---|---|---|
| 2026-11-20 | pre-block | 1x $10.61 | 1x $10.30 | - |
| 2026-11-21 | pre-block | 3x $10.32 (sd 0.91) | 2x $9.60 (sd 0.93) | - |
| 2026-11-22 | 2 | 2x $9.86 (sd 0.17) | 2x $9.47 (sd 0.15) | 2x $9.51 (sd 0.73) |
| 2026-11-23 | 2 | 2x $9.58 (sd 0.14) | 2x $8.40 (sd 0.03) | 2x $10.11 (sd 0.86) |
| 2026-12-10 | 2 | 2x $10.12 (sd 0.11) | 2x $9.51 (sd 1.65) | 2x $10.01 (sd 0.10) |
| 2026-12-11 | 3 | 3x $9.47 (sd 0.55) | 3x $10.27 (sd 0.48) | 3x $10.03 (sd 0.63) |
| 2026-12-12 | 4 | 4x $10.49 (sd 0.37) | 4x $9.54 (sd 0.79) | 4x $10.11 (sd 0.54) |
| 2026-12-13 | 4 | 3x $10.12 (sd 0.88) | 4x $10.71 (sd 0.90) | 5x $9.50 (sd 0.85) |
| 2026-12-14 | 1 | - | - | 2x $10.24 (sd 1.67) |

Days with more than 2 blocks (Amendment 14): 2026-12-11, 2026-12-12 and
2026-12-13. Day-to-day swings of a variant's mean (for example history-cost from
$8.40 on 2026-11-23 to $10.71 on 2026-12-13) are larger than the differences
between the variants; with 1 to 5 trials per cell, the day check shows noise, not
a day effect that a test could separate.

## 7. Spend and exclusions

- 16 attempts were excluded, $26.1741 in all (the stop was $60): history-baseline
  1 ($4.8200), history-cost 6 ($5.5273), history-only 9 ($15.8268). Reasons:
  [`journal/history.md`](journal/history.md).
- Spend at list prices: counted trials $595.2383, $621.4124 with the excluded
  attempts.
