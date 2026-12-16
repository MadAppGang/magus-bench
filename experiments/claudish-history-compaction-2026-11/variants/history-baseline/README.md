# Variant: history-baseline

The control. claudish runs as a plain proxy with no compaction; Claude Code
manages its own context and compacts at its own point.

| Item | Value |
|---|---|
| claudish flags | `--quiet -y --debug-claudish` (no `--compaction`) |
| Launcher | `../../scripts/bench/bin/claudish-build-plain` |
| Bench tool | `../../scripts/bench/tools/cases-baseline/` (start.sh refuses a claudish config) |
| claudish config | none |
| Build | `claudish-74313efa`; trial 1 ran `claudish-2e349e91` (Amendment 1) |
| Trials | 20 counted, 1 excluded: [`trials.csv`](trials.csv) |

Results (from `../../analysis/readout-output.txt`): mean cost $10.0686 (sd
0.6111), pass 17/20. madbench 0.59 block: 8 trials, $10.0547, pass 6/8; 0.66.0
block: 12 trials, $10.0778, pass 11/12. Claude Code compacted 3 times in every
trial.
