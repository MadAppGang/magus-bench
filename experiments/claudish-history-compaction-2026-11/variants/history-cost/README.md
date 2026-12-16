# Variant: history-cost

Both compaction mechanisms on: history swaps under the cost policy, and
tool-output compression. The raw record calls this variant "bundle".

| Item | Value |
|---|---|
| claudish flags | `--quiet -y --compaction --debug-claudish` |
| Launcher | `../../scripts/bench/bin/claudish-compaction` |
| Bench tool | `../../scripts/bench/tools/policy-cost/` |
| claudish config | [`claudish-config.json`](claudish-config.json) (API key redacted; original sha256 `927f5c69572d0b51dcfdbeee730e9a39b527c9d1a860ed313313272973f3075f`) |
| Compaction model | `claude-haiku-5-5`, effort low |
| History policy | `cost`: a summary starts at half the window; a swap happens when the break-even function says it pays, when the next request would cross Claude Code's compaction point, or when the cache is cold |
| Tool outputs | compressed when at least 4000 tokens, to at most 0.6 of the original, 20 s timeout |
| Build | `claudish-74313efa` |
| Trials | 20 counted, 6 excluded: [`trials.csv`](trials.csv) |

Results (from `../../analysis/readout-output.txt`): mean cost $9.8043 (sd
0.9546), pass 16/20; against history-baseline -2.6%, Welch p 0.305 (Holm
0.915). madbench 0.59 block: 7 trials, $9.3190, pass 4/7; 0.66.0 block: 13
trials, $10.0657, pass 12/13. On average 3.0 history swaps, 7.1 holds, 1.3
compressed tool outputs and 1.5 Claude Code compactions per trial.
