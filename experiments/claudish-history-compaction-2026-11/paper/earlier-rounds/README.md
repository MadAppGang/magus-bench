# Earlier rounds (1 to 3): summaries and readouts

These are the working notes of the exploratory rounds before the preregistered
round 4, written between 2026-11-14 and 2026-11-20. They are background for the
paper's "how we got here" section. They are not results of this study.

## Rules for the paper writer

- No number from this folder supports a claim of the paper. The paper's numbers
  come from `../../analysis/readout-output.txt`, `../../trials.csv` and
  `../../record/` only (`../HANDOFF.md` section 3).
- These rounds were not preregistered, ran 1 to 3 trials per variant, and
  changed the scenario between rounds. Describe them only as pilots that set up
  round 4.
- `xl-readout.md` reports an Opus difference of −17.9%. That figure is wrong:
  one trial covered 3 turns only. The corrected value is −13.6% (n 2, p 0.586),
  in the same file under "corrected". Never quote −17.9%.

## What is here

| File | Content |
|---|---|
| `compaction-cases-design.md` | The design of the first compaction cases (written before any run) |
| `e1-readout.md` | Round 1 (E1) per-trial notes |
| `e3-e4-plan.md`, `e3-hourly-starts.md` | Plan for E3 and E4, and the E3 start attempts that hit rate limits |
| `long-session-xl-plan.md` | Plan for the long-session case on Sonnet 5.5 and Haiku 5.5 (the XL rounds) |
| `xl-readout.md` | The XL readout: every trial of the long-session rounds, the scoped Opus rounds (`f`, `g`, `h`), the −17.9% correction, and an audit of every graded trial |
| `xl-*.readout` | Per-trial compaction readouts quoted by `xl-readout.md` |
| `xl-early-t1-trace.md` | Why 6 hidden tests failed in one XL Haiku trial |
| `final-readout-raw.sh`, `final-readout-raw.txt` | The script and raw per-trial output (cost, requests, compactions) behind the scoped Opus rows |
| `summary-claudish.md`, `summary-claudish-partial.md`, `summary-native.md`, `summary-*.json` | The first tool comparison of 14 Nov (baseline, context-mode, Context-Gateway, rtk, a Haiku subagent; natively and through claudish), reported in claudish `ai-docs/reports/context-reduction-2026-11-14.md` |
| `overlap-log.md` | Other madbench runs on the same Mac during the cases |

The files passed through the redaction rules of the public snapshot: home paths,
temp folders and the author's email are replaced.

## The full raw data

The raw files of these rounds (transcripts, logs, per-trial records, about
9.9 GB, including the round 4 helper files that are not in `../../transcripts/`)
are not in git. The author keeps them in a private archive folder,
`claudish-history-compaction-2026/`, recorded on the study's ticket. Ask the
author for a file from it.

| File | Content |
|---|---|
| `bench-notes-context-reduction-20261114.tar.zst` | The whole session folder of rounds 1 to 4 (`context-reduction-bench-20261114-101500-a7c3`) |
| `compaction-feature-session-20261115.tar.zst` | The development session of the compaction code (tests, blind tests, probes) |
| `claudish-74313efa` | The claudish binary every round 4 trial ran |
| `SHA256SUMS` | sha256 of every file in the archive |

The archive also holds unrelated claudish work saved from the same worktree
(`context-compaction-*`); it is not part of this study.
