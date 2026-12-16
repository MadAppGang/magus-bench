# Variant: history-only

History swaps under the cost policy, with tool-output compression off. It is
history-cost with one config leaf changed (`compaction.toolOutputs.enabled`
false), so every tool result reaches the agent whole. It was added by the
preregistration to separate the two mechanisms.

| Item | Value |
|---|---|
| claudish flags | `--quiet -y --compaction --debug-claudish` |
| Launcher | `../../scripts/bench/bin/claudish-compaction` |
| Bench tool | `../../scripts/bench/tools/policy-cost/` |
| claudish config | [`claudish-config.json`](claudish-config.json) (API key redacted; original sha256 `f2ed9532e021f82849278981e4c8009040fa0a226fe7f250d7e6e58f75545ac9`) |
| Compaction model | `claude-haiku-5-5`, effort low |
| Build | `claudish-74313efa` |
| Trials | 20 counted, 9 excluded: [`trials.csv`](trials.csv) |

Results (from `../../analysis/readout-output.txt`): mean cost $9.8890 (sd
0.7364), pass 17/20; against history-baseline -1.8%, Welch p 0.407 (Holm
0.915). madbench 0.59 block: 4 trials, $9.8129, pass 1/4; 0.66.0 block: 16
trials, $9.9080, pass 16/16. On average 2.95 history swaps, 7.25 holds and 1.55
Claude Code compactions per trial.

Two history-only runs of 2026-11-24 (t5 a1 and a5) were refused by madbench
0.59 and excluded; that refusal stopped the study for a week (Amendment 12). See
`../../journal/history.md`.
