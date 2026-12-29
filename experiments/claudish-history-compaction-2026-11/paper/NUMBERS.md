# Where each number of the paper comes from

Written by `bun paper/check-numbers.ts`, which fails when the paper or a source no longer holds the text. Sources under `paper/exploratory/` are exploratory. Tables 6 and 7 and the setup facts come from `record/`, `methods.md` and `journal/history.md`. The per-trial table and the figures are generated from `trials.csv` and `paper/exploratory/*.csv`.

| Place | In the paper | Source | Line | Note |
|---|---|---|---|---|
| Abstract | sent 19.6% and 20.6% fewer input tokens | `paper/exploratory/stats-output.txt` | 108 |  |
| Abstract | sent 19.6% and 20.6% fewer input tokens | `paper/exploratory/stats-output.txt` | 109 |  |
| Abstract | 2.6% lower (95% CI -7.7% to 2.5%) | `analysis/readout-output.txt` | 7 |  |
| Abstract | 1.8% lower (-6.1% to 2.5%) | `analysis/readout-output.txt` | 8 |  |
| Abstract | 17, 16 and 17 of 20 trials passed | `analysis/readout-output.txt` | 5 |  |
| Abstract, 4.3 | 0.53 and 0.56 | `paper/exploratory/stats-output.txt` | 6 | rounded |
| Abstract, 4.3 | 0.47 and 0.68 | `paper/exploratory/stats-output.txt` | 9 | rounded |
| Abstract | 67 of 119 swaps | `paper/exploratory/stats-output.txt` | 30 |  |
| Abstract, 4.4 | 5.8% for both variants | `paper/exploratory/stats-output.txt` | 65 |  |
| 4.4 | -10.2% to -1.4% | `paper/exploratory/stats-output.txt` | 66 |  |
| Abstract, 4.4 | -19.1% and -20.1% | `paper/exploratory/stats-output.txt` | 59 |  |
| Abstract, 4.4 | -19.1% and -20.1% | `paper/exploratory/stats-output.txt` | 60 |  |
| 1 | 13.3 million input tokens | `paper/exploratory/stats-output.txt` | 105 | rounded |
| Table 2 | 4.00 & 20.00 & 0.20 & 5.00 & 8.00 | `scripts/bench/tools/cases-readout/pricing.ts` | 20 | writes are 1.25x and 2x input |
| 2.3 | 39 for a one-hour write | `paper/exploratory/stats-output.txt` | 38 | w/r - 1 = 40 - 1; five-minute 25 - 1; read at 0.1x: 20 - 1 and 12.5 - 1 |
| 3.6 | 7.9% cheaper (Welch p=0.217) | `record/prereg.md` | 154 |  |
| 3.6 | 5.3% cheaper (p=0.391) | `record/prereg.md` | 155 |  |
| 3.6 | about 6.5% of the mean | `record/prereg.md` | 58 |  |
| Table 3 | 10.0686 & 0.6111 & 17 | `analysis/readout-output.txt` | 4 |  |
| Table 3 | 9.8043 & 0.9546 & 16 | `analysis/readout-output.txt` | 5 |  |
| Table 3 | 9.8890 & 0.7364 & 17 | `analysis/readout-output.txt` | 6 |  |
| Table 3 | -0.2642 (-2.6%) & -7.7% to 2.5% & -7.2% to 2.2% & 0.305 (0.915) | `analysis/readout-output.txt` | 7 |  |
| Table 3 | -0.1796 (-1.8%) & -6.1% to 2.5% & -5.7% to 2.3% & 0.407 (0.915) | `analysis/readout-output.txt` | 8 |  |
| Table 3 | -0.0847 (-0.9%) & -6.4% to 4.7% & -6.0% to 4.4% & 0.755 (0.915) | `analysis/readout-output.txt` | 9 |  |
| 4.1 | 7.3% cheaper than the baseline (p=0.072 | `analysis/readout-output.txt` | 17 |  |
| 4.1 | -0.1% (95% CI -6.8% to 6.5%, p=0.970) | `analysis/readout-output.txt` | 25 |  |
| 4.1 | -2.4% and -1.7% | `analysis/readout-output.txt` | 18 |  |
| 4.1 | -2.4% and -1.7% | `analysis/readout-output.txt` | 26 |  |
| 4.1 | -1.9% (95% CI -7.7% to 3.9%) | `paper/exploratory/stats-output.txt` | 72 |  |
| 4.1 | -1.0% (-5.4% to 3.4%) | `paper/exploratory/stats-output.txt` | 73 |  |
| 4.1 | -2.8% (-7.7% to 2.1%) | `paper/exploratory/stats-output.txt` | 77 |  |
| 4.1 | -2.4% (-7.3% to 2.6%) | `paper/exploratory/stats-output.txt` | 78 |  |
| 4.1 | 8.40 on 23 November | `analysis/readout-output.txt` | 160 |  |
| 4.1 | 10.71 on 13 December | `analysis/readout-output.txt` | 164 |  |
| 4.2 | -28.7 to 19.2 | `paper/exploratory/stats-output.txt` | 85 |  |
| 4.2 | -23.2 to 23.2 | `paper/exploratory/stats-output.txt` | 86 |  |
| 4.2 | Five of them lost the same test | `analysis/readout-output.txt` | 99 |  |
| 4.2 | 11 of 19 trials passed, and under 0.66.0, 39 of 41 did (exploratory Fisher p=0.0009) | `paper/exploratory/stats-output.txt` | 88 |  |
| 4.3 | 94.4% of all input tokens | `paper/exploratory/stats-output.txt` | 105 |  |
| 4.3 | 25.0% of its cost | `paper/exploratory/stats-output.txt` | 6 |  |
| 4.3 | 49.2% of the cost | `paper/exploratory/stats-output.txt` | 9 |  |
| 4.3 | fell by 21.1% and 22.3% | `paper/exploratory/stats-output.txt` | 110 |  |
| 4.3 | fell by 21.1% and 22.3% | `paper/exploratory/stats-output.txt` | 111 |  |
| 4.3 | rose by 7.6% and 11.4% | `paper/exploratory/stats-output.txt` | 112 |  |
| 4.3 | rose by 7.6% and 11.4% | `paper/exploratory/stats-output.txt` | 113 |  |
| 4.3 | 8.7% and 11.0% fewer output tokens | `paper/exploratory/stats-output.txt` | 114 |  |
| 4.3 | 8.7% and 11.0% fewer output tokens | `paper/exploratory/stats-output.txt` | 115 |  |
| Table 4 | 3.8672 & 4.4164 & 4.6223 & +0.5492 & +0.7551 | `paper/exploratory/stats-output.txt` | 4 |  |
| Table 4 | 1.0890 & 1.0135 & 1.0152 & -0.0755 & -0.0737 | `paper/exploratory/stats-output.txt` | 5 |  |
| Table 4 | 2.5194 & 1.9871 & 1.9573 & -0.5323 & -0.5621 | `paper/exploratory/stats-output.txt` | 6 |  |
| Table 4 | 2.4066 & 2.1966 & 2.1416 & -0.2101 & -0.2651 | `paper/exploratory/stats-output.txt` | 7 |  |
| Table 4 | 0.1864 & 0.1625 & 0.1253 & -0.0239 & -0.0611 | `paper/exploratory/stats-output.txt` | 3 |  |
| Table 4 | 0.0000 & 0.0282 & 0.0273 & +0.0282 & +0.0273 | `paper/exploratory/stats-output.txt` | 8 |  |
| Table 4 | 10.0686 & 9.8043 & 9.8890 & -0.2642 & -0.1796 | `paper/exploratory/stats-output.txt` | 10 |  |
| 4.3 | Every matched cache write in the main conversation | `paper/exploratory/requests-output.txt` | 1 |  |
| 4.3 | 68.9% of the cache-write tokens | `paper/exploratory/stats-output.txt` | 11 |  |
| 4.3 | 73.1% and 74.0% | `paper/exploratory/stats-output.txt` | 12 |  |
| 4.3 | 73.1% and 74.0% | `paper/exploratory/stats-output.txt` | 13 |  |
| 4.3 | All but 2 of the 119 swaps | `paper/exploratory/stats-output.txt` | 119 |  |
| 4.3 | 1.50 and 1.55, plus | `analysis/readout-output.txt` | 112 |  |
| 4.3 | 3.00 and 2.95 swaps | `analysis/readout-output.txt` | 113 |  |
| 4.3 | One swap cost 0.25 | `paper/exploratory/stats-output.txt` | 27 | rounded |
| 4.3 | baseline cost 0.58 | `paper/exploratory/stats-output.txt` | 26 | rounded |
| Table 5 | 0.0000 & 0.7504 & 0.7141 | `paper/exploratory/stats-output.txt` | 17 |  |
| Table 5 | 0.5437 & 0.3618 & 0.3276 | `paper/exploratory/stats-output.txt` | 18 |  |
| Table 5 | 1.1870 & 0.6798 & 0.8873 | `paper/exploratory/stats-output.txt` | 19 |  |
| Table 5 | 1.7307 & 1.8203 & 1.9563 | `paper/exploratory/stats-output.txt` | 20 |  |
| 4.3 | -0.28 to 0.46 | `paper/exploratory/stats-output.txt` | 21 |  |
| 4.3 | -0.08 to 0.54 | `paper/exploratory/stats-output.txt` | 22 |  |
| 4.3 | 13.8% and 12.7% of the cache-write cost | `paper/exploratory/stats-output.txt` | 24 |  |
| 4.3 | 13.8% and 12.7% of the cache-write cost | `paper/exploratory/stats-output.txt` | 25 |  |
| 4.3 | chose 84 swaps | `paper/exploratory/stats-output.txt` | 31 |  |
| 4.3 | projected 35.3 requests on average, and 23.4 followed | `paper/exploratory/stats-output.txt` | 31 |  |
| 4.3 | Only 4 of them reached break-even | `paper/exploratory/stats-output.txt` | 32 |  |
| 4.3 | -0.03 per session for history-cost (95% CI -0.21 to 0.16) | `paper/exploratory/stats-output.txt` | 35 | rounded |
| 4.3 | 0.01 for history-only (-0.20 to 0.22) | `paper/exploratory/stats-output.txt` | 36 | rounded |
| 4.3 | 25.9 minutes in the baseline and 22.8 minutes in both | `analysis/readout-output.txt` | 109 |  |
| 4.3 | -4.6 minutes for history-cost (95% CI -7.4 to -1.8) | `paper/exploratory/stats-output.txt` | 95 |  |
| 4.3 | -3.7 for history-only (-6.6 to -0.9) | `paper/exploratory/stats-output.txt` | 96 |  |
| 4.3 | 1.30 outputs | `analysis/readout-output.txt` | 115 |  |
| 4.4 | 0.15 per session in every variant | `paper/exploratory/stats-output.txt` | 62 |  |
| 4.4 | -6.3% and -5.9% | `paper/exploratory/stats-output.txt` | 53 |  |
| 4.4 | -6.3% and -5.9% | `paper/exploratory/stats-output.txt` | 54 |  |
| 4.4 | -9.0% and -9.2% | `paper/exploratory/stats-output.txt` | 56 |  |
| 4.4 | -9.0% and -9.2% | `paper/exploratory/stats-output.txt` | 57 |  |
| 5 | 26.17 | `analysis/readout-output.txt` | 84 | rounded |
| 5 | -3.6% (p=0.147) and a pass count of 17 of 22 | `analysis/readout-output.txt` | 61 |  |
| 5 | 12 history-baseline, 13 history-cost and 16 history-only | `analysis/readout-output.txt` | 11 |  |
| Table 7 | 4.8200 | `analysis/readout-output.txt` | 66 |  |
| Table 7 | 5.5273 | `analysis/readout-output.txt` | 71 |  |
| Table 7 | 15.7967 | `analysis/readout-output.txt` | 76 | 8.6939 + 7.1028 (a5) |
| Table 7 | 0.0301 | `analysis/readout-output.txt` | 77 | 0.0102 + 0.0100 + 0.0099 |
| 6 | difference of about 7% | `paper/exploratory/stats-output.txt` | 99 | rounded |
| 6 | 105 trials per variant | `paper/exploratory/stats-output.txt` | 101 |  |
| 7 | 10.07 to 8.71 | `paper/exploratory/stats-output.txt` | 62 | rounded |
| 7 | 12.9 requests at the one-hour price | `paper/exploratory/stats-output.txt` | 38 |  |
| 7 | 7.9 at the five-minute price | `paper/exploratory/stats-output.txt` | 39 |  |
| 7 | forced swaps had 6.3 | `paper/exploratory/stats-output.txt` | 32 |  |
| 7 | about 50% too long | `paper/exploratory/stats-output.txt` | 31 | 35.3 / 23.4 = 1.51 |
| 7 | 37.5% | `scripts/bench/tools/cases-readout/pricing.ts` | 20 | 1 - 1.25 / 2 |
