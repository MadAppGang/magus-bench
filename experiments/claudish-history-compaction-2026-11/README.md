# claudish history compaction on long Claude Code sessions (2026-11 to 2026-12)

**Question.** On a long, four-turn coding session with Claude Code on Opus 5.5,
does claudish compaction (replacing old conversation history with a Haiku-written
summary, and optionally shortening long tool outputs) lower the whole-session
cost, and does it change whether the agent's work passes the hidden tests?

**Status.** Complete, 2026-12-14. 60 counted trials (20 per variant), 16
excluded attempts. Preregistered on 2026-11-21 with 14 dated amendments. Not yet
peer-reviewed. Folder written in the claudish repository (worktree
`mtl-346-bench`) for the magus-bench repository, where it belongs at
`experiments/claudish-history-compaction-2026-11/`.

## TL;DR

- **No significant cost difference.** Against no compaction ($10.07 per session),
  history swaps plus tool-output compression cost 2.6% less (95% CI -7.7% to
  +2.5%, Welch p 0.305) and history swaps alone 1.8% less (CI -6.1% to +2.5%,
  p 0.407). The study rules out a saving larger than about 8%; it cannot tell a
  saving of 0 to 6% from none.
- **Quality unchanged.** 17, 16 and 17 of 20 trials passed all 114 hidden tests
  (Fisher p 1.000).
- **Under identical tools the difference is near zero.** In the 41 trials on
  madbench 0.66.0: -0.1% (history-cost) and -1.7% (history-only). The -7.3% of
  the small first block (madbench 0.59, 7 history-cost trials) did not hold.
- **Why the saving is small:** compaction halved Claude Code's own compactions
  (3 to 1.5 per session) and cut cache reads by about a fifth, but each history
  swap rewrites the prompt cache, and on Opus 5.5 a cache write costs 25 times a
  cache read. Compaction sessions ran about 3 minutes shorter (22.8 against 25.9
  minutes). The Haiku calls cost under 3 cents per session.

Full write-up: [`RESULTS.md`](RESULTS.md). Methods: [`methods.md`](methods.md).
Story: [`journal/history.md`](journal/history.md).

## Rerun the analysis

```
./run-experiment.sh
```

Needs bun. It reruns `analysis/readout.ts` on `trials.csv` and prints `SAME`
when the result equals the committed `analysis/readout-output.txt` byte for byte
(the bootstrap is seeded; tested: it fails when one cost changes).
`./run-experiment.sh --write` replaces the committed output.

## Contents

Origins per file, with sizes and sha256: [`PACKAGE-MANIFEST.tsv`](PACKAGE-MANIFEST.tsv).
"claudish" means the `MadAppGang/claudish` repository; the copies are from the
branch `worktree-mtl-346-bench` at the commit named in `PACKAGE-MANIFEST.tsv`
(copies of tracked files) or from that worktree's untracked session folder.

| Path | What it holds | Why it is here | Where it came from |
|---|---|---|---|
| `README.md` | this page | findings first, index | written for this package |
| `RESULTS.md` | every result: the three comparisons, both madbench blocks, sensitivity analyses, quality, described measures, day check, spend | the full write-up | numbers copied from `analysis/readout-output.txt` |
| `methods.md` | question, variants and exact claudish flags and config, the case (repo, base commit, prompts, shim, grade), models and versions, pricing, schedule, analysis, exclusions, auth (names only) | reproduction | written for this package from `record/` and `scripts/`, each fact with its source |
| `run-experiment.sh` | one command that reruns and checks the analysis | the reproducible harness | written for this package |
| `trials.csv` | every attempt (76: 60 counted, 16 excluded) with variant, start, block, load, build, versions, runtime, cost, tokens, requests, compactions, swaps, holds, max_input, grade | the data | built by `tools/build-trials.ts` from `record/round4-trials.csv` (claudish `ai-docs/benches/context-reduction/round4-record/round4-trials.csv`) and the raw records |
| `variants/<variant>/` | per variant: what it changes, its claudish config (API key redacted), its rows of `trials.csv` | one folder per variant (magus-bench convention) | configs from the claudish session folder; `trials.csv` rows from `trials.csv` |
| `journal/history.md` | the study in date order: preregistration, every amendment and why, every uncounted attempt, every incident, stops, spend | the journal | written for this package; links `record/` |
| `analysis/readout.ts` | the analysis script (Welch, bootstrap with seed 346 and mulberry32, Fisher, Holm; blocks, sensitivity, described measures, day check) | the analysis | the manager's script of 2026-12-14 with its test functions unchanged and the preregistered parts it lacked added |
| `analysis/readout-output.txt` | the analysis output | the numbers every document quotes | `bun analysis/readout.ts trials.csv` |
| `analysis/readout-manager-2026-12-14.ts` | the manager's original script | provenance; it reproduces the primary numbers on the raw CSV | the manager session (byte copy) |
| `record/` | the preregistration (`prereg.md`, Amendments 1 to 12 inside), Amendments 13 and 14, the tool change note, three unadopted drafts, the raw attempts file and CSV, the CSV builder, the prompt audit | the binding record; linked, never rewritten | claudish `ai-docs/benches/context-reduction/round4-record/` (byte copies; `prereg.md` sha256 `abf921ec...`, unchanged since 2026-11-21) |
| `scripts/bench/` | the madbench bench: experiment and bench YAML, launchers, case prep, bun shim, grade and hidden tests, cost readout and price table, variant tools | what the trials ran | claudish `ai-docs/benches/context-reduction/` (byte copies, same folder structure) |
| `scripts/session/` | the round 4 launch chain, gates, guards and checks | what the trials ran | claudish worktree session folder, untracked (byte copies) |
| `scripts/closeout/` | the per-trial close-out checks | what checked each trial | the bench session's scratchpad (byte copies) |
| `scripts/tool-pins.tsv` | madbench 0.66.0 and magmux 0.20.8 sha256 pins | tool pinning | session folder `bin/tool-pins.tsv` |
| `scripts/README.md` | one line per script | index | written for this package |
| `transcripts/MANIFEST.tsv` | the raw record of each counted trial (426 files, 2.73 GB): madbench reports, session and subagent transcripts, claudish debug logs, by path, size and sha256 | the raw data is too large to commit | built by `tools/build-manifest.ts` |
| `transcripts/README.md` | where the raw files are, and the secret scan of them | the raw data's location and safety | written for this package |
| `tools/build-trials.ts`, `tools/build-manifest.ts`, `tools/package-manifest.ts` | the builders of `trials.csv`, `transcripts/MANIFEST.tsv` and `PACKAGE-MANIFEST.tsv` | provenance of the derived files | written for this package; the first two read the claudish worktree layout and run there |
| `PACKAGE-MANIFEST.tsv` | every file of this package: size, sha256, origin | provenance | built by `tools/package-manifest.ts` |

## Words

- A **variant** is one bench configuration: `history-baseline` (no compaction),
  `history-cost` (history swaps and tool-output compression), `history-only`
  (history swaps only). The raw record (`record/`) calls them "cells" and calls
  history-cost "bundle"; `trials.csv` maps them to the variant names.
- A **counted** trial ran to its end, was graded, and is in the analysis; an
  **excluded** attempt was stopped, never started, or could not be graded, for
  the reason recorded in `trials.csv` and `journal/history.md`.
- **Cost** is the list-price equivalent of the session's usage (`pricing.ts`),
  recomputed from claudish's log; the trials ran on a Claude subscription.

## Not in this package, and not verified

- The raw records themselves (2.73 GB). On the study's Mac they are in
  `transcripts/raw/` beside this file, which `.gitignore` keeps out of git;
  a clone has only their manifest.
- Runtime of 12 of the 16 excluded attempts: they left no reaper record
  (`trials.csv` `launch_to_end_min` is blank).
- The madbench version of the 7 pre-block trials (20 to 21 Nov): no record names
  it (`trials.csv` `madbench_version_note`).
- The bun and macOS versions during the trials: not recorded per trial; methods.md
  gives the host's values on 2026-12-14.
- The flake-check results of the 10 failed trials, and the after-swap share of
  cache-write cost (prereg section 6).
- `record/xl-readout.md` (an earlier XL round's readout) is not copied.
- The prices in `pricing.ts` are the study's; check them against the provider's
  published prices before quoting dollars.
