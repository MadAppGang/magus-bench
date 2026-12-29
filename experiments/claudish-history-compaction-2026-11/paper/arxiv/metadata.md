# arXiv metadata

## Title

History Compaction in Long Claude Code Sessions: A Preregistered Study of Token and Cost Savings

## Authors

Jack Rudenko (1), Anton Kalinin (1), Yaroslav Rudenko (1) ((1) MAG Software, Sydney, Australia)

## Abstract

Long coding-agent sessions resend their whole history with every request. Replacing old history with a summary looks like an easy way to cut cost. With prompt caching, old history is cheap to read, and changing it forces a new cache write. This paper reports a preregistered experiment on one long, four-turn Claude Code task with Claude Opus 5.5. A proxy replaced old history with summaries written by Claude Haiku 5.5, at moments chosen by a cost policy. Three variants ran 20 times each: no proxy compaction, history swaps with tool-output compression, and history swaps alone. Seven of the 60 counted trials ran before the preregistration was written. The two compaction variants sent 19.6% and 20.6% fewer input tokens. Session cost at list prices was 2.6% lower (95% CI -7.7% to 2.5%) and 1.8% lower (-6.1% to 2.5%). Neither difference was significant. On 114 hidden tests, 17, 16 and 17 of 20 trials passed, which is too few trials to exclude a large change in quality. An exploratory analysis of the request logs shows where the saving went. Cache reads cost USD 0.53 and USD 0.56 less per session, and cache writes cost USD 0.47 and USD 0.68 more. In the main conversation a cache write cost 40 times a cache read, because Claude Code uses a one-hour cache on a subscription. Only 67 of 119 swaps were followed by enough requests to reach the policy's own break-even point. With a five-minute cache, the default for API keys, the same token counts give a saving of 5.8% for both variants. Without caching they give 19.1% and 20.1%. Reports of compaction savings should state the cache lifetime and the read and write prices.

## Comments

18 pages, 6 figures, 7 tables. Data and code: https://github.com/MadAppGang/claudish-history-compaction-2026

## Categories

Primary: cs.SE
Cross-list: cs.AI

## ACM class (optional, cs only)

D.2.8; I.2.7

## Report number

## Journal reference and DOI

## License

CC BY 4.0
