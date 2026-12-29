## Per trial

| variant | status | hidden tests | end | duration | main cost | turns | requests main/sub | prompt main | prompt sub | output main | output sub | subagents | compactions |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| baseline | pass | 114 pass, 0 fail | script-complete | 22.9 min | $1.53 | 1 | 40/21 | 3,110,809 | 773,138 | 32,508 | 18,552 | 3 | 0 |
| rtk | pass | 114 pass, 0 fail | script-complete | 15.5 min | $1.30 | 1 | 31/27 | 2,291,038 | 799,399 | 23,425 | 19,704 | 3 | 0 |
| context-mode | fail | 113 pass, 1 fail | script-complete | 27.8 min | $1.76 | 1 | 36/37 | 3,056,590 | 1,236,777 | 34,976 | 26,762 | 3 | 0 |
| context-gateway-local | fail | 113 pass, 1 fail | script-complete | 41.7 min | $2.00 | 1 | 54/46 | 4,110,357 | 1,450,928 | 33,312 | 25,029 | 3 | 0 |
| baseline | pass | 114 pass, 0 fail | script-complete | 18.5 min | $1.49 | 1 | 34/24 | 2,574,246 | 843,761 | 27,656 | 17,510 | 3 | 0 |
| rtk | pass | 114 pass, 0 fail | script-complete | 26.7 min | $1.57 | 1 | 33/31 | 2,597,077 | 1,081,753 | 31,474 | 22,799 | 3 | 0 |
| context-mode | pass | 114 pass, 0 fail | script-complete | 41.6 min | $1.65 | 1 | 41/33 | 3,078,230 | 1,034,026 | 30,679 | 21,359 | 3 | 0 |
| context-gateway-local | pass | 114 pass, 0 fail | script-complete | 18.9 min | $1.90 | 1 | 43/37 | 3,064,309 | 1,263,982 | 32,033 | 24,218 | 3 | 0 |
| baseline | pass | 114 pass, 0 fail | script-complete | 22.9 min | $1.51 | 1 | 35/26 | 2,730,032 | 888,794 | 30,039 | 20,044 | 3 | 0 |
| rtk | pass | 114 pass, 0 fail | script-complete | 41.3 min | $1.43 | 1 | 36/20 | 2,833,071 | 584,287 | 30,609 | 17,176 | 3 | 0 |
| context-mode | pass | 114 pass, 0 fail | script-complete | 25.7 min | $1.78 | 1 | 40/41 | 3,229,106 | 1,319,750 | 31,940 | 24,260 | 3 | 0 |
| context-gateway-local | pass | 114 pass, 0 fail | script-complete | 23.9 min | $2.09 | 1 | 48/43 | 3,390,574 | 1,279,757 | 31,411 | 23,217 | 3 | 0 |
| haiku-subagent | pass | 114 pass, 0 fail | script-complete | 21.3 min | $1.97 | 1 | 34/45 | 2,800,614 | 1,843,961 | 31,841 | 34,485 | 4 | 0 |
| haiku-subagent | pass | 114 pass, 0 fail | script-complete | 22.3 min | $1.53 | 1 | 36/29 | 2,699,843 | 704,240 | 32,821 | 23,638 | 4 | 0 |
| haiku-subagent | pass | 114 pass, 0 fail | script-complete | 23.5 min | $1.35 | 1 | 22/48 | 1,586,121 | 1,177,595 | 25,184 | 34,920 | 8 | 0 |

## Per variant: mean (least to most)

| variant | trials | hidden tests passed | all Checks passed | prompt tokens, all threads | output tokens, all threads | cache read | cache creation | main-thread cost | requests | subagents | compactions | duration |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| baseline | 3 | 3/3 | 3/3 | 3,640,260 (3,418,007 to 3,883,947) | 48,770 (45,166 to 51,060) | 3,421,279 (3,188,935 to 3,674,335) | 218,861 (209,490 to 228,956) | $1.51 ($1.49 to $1.53) | 60 (58 to 61) | 3 (3 to 3) | 0 (0 to 0) | 21.4 min (18.5 min to 22.9 min) |
| rtk | 3 | 3/3 | 3/3 | 3,395,542 (3,090,437 to 3,678,830) | 48,396 (43,129 to 54,273) | 3,189,441 (2,900,049 to 3,454,201) | 205,982 (190,272 to 224,501) | $1.44 ($1.30 to $1.57) | 59 (56 to 64) | 3 (3 to 3) | 0 (0 to 0) | 27.8 min (15.5 min to 41.3 min) |
| context-mode | 3 | 2/3 | 2/3 | 4,318,160 (4,112,256 to 4,548,856) | 56,659 (52,038 to 61,738) | 4,080,114 (3,880,322 to 4,302,412) | 237,896 (231,789 to 246,285) | $1.73 ($1.65 to $1.78) | 76 (73 to 81) | 3 (3 to 3) | 0 (0 to 0) | 31.7 min (25.7 min to 41.6 min) |
| context-gateway-local | 3 | 2/3 | 2/3 | 4,853,302 (4,328,291 to 5,561,285) | 56,407 (54,628 to 58,341) | 4,576,035 (4,033,871 to 5,291,771) | 263,984 (249,249 to 281,391) | $1.99 ($1.90 to $2.09) | 90 (80 to 100) | 3 (3 to 3) | 0 (0 to 0) | 28.1 min (18.9 min to 41.7 min) |
| haiku-subagent | 3 | 3/3 | 3/3 | 3,604,125 (2,763,716 to 4,644,575) | 60,963 (56,459 to 66,326) | 3,332,716 (2,508,151 to 4,322,355) | 271,266 (236,310 to 322,062) | $1.62 ($1.35 to $1.97) | 71 (65 to 79) | 5 (4 to 8) | 0 (0 to 0) | 22.4 min (21.3 min to 23.5 min) |

## Subagents by name, per trial

| variant | trial | subagents started |
|---|---|---|
| baseline | 1 | Explore 2, general-purpose 1 |
| baseline | 2 | Explore 2, general-purpose 1 |
| baseline | 3 | Explore 2, general-purpose 1 |
| rtk | 1 | Explore 2, general-purpose 1 |
| rtk | 2 | Explore 2, general-purpose 1 |
| rtk | 3 | Explore 2, general-purpose 1 |
| context-mode | 1 | Explore 2, general-purpose 1 |
| context-mode | 2 | Explore 2, general-purpose 1 |
| context-mode | 3 | Explore 2, general-purpose 1 |
| context-gateway-local | 1 | Explore 2, general-purpose 1 |
| context-gateway-local | 2 | Explore 2, general-purpose 1 |
| context-gateway-local | 3 | Explore 2, general-purpose 1 |
| haiku-subagent | 1 | Explore 2, general-purpose 1, output-digest 1 |
| haiku-subagent | 2 | Explore 2, general-purpose 1, output-digest 1 |
| haiku-subagent | 3 | Explore 2, general-purpose 1, output-digest 5 |

## Per variant and model: mean over trials, all threads

| variant | model | requests | prompt tokens | output tokens |
|---|---|---|---|---|
| baseline | claude-sonnet-5-5 | 60 | 3,640,260 | 48,770 |
| rtk | claude-sonnet-5-5 | 59 | 3,395,542 | 48,396 |
| context-mode | claude-sonnet-5-5 | 76 | 4,318,160 | 56,659 |
| context-gateway-local | claude-sonnet-5-5 | 90 | 4,853,302 | 56,407 |
| haiku-subagent | claude-haiku-5-5 | 10 | 85,832 | 6,988 |
| haiku-subagent | claude-sonnet-5-5 | 61 | 3,518,293 | 53,975 |

## Calls with no response

- context-gateway-local (ai-docs/sessions/context-reduction-bench-20261114-101500-a7c3/full-4variants.json): 1
- context-gateway-local (ai-docs/sessions/context-reduction-bench-20261114-101500-a7c3/full-4variants.json): 1

rows written to ai-docs/sessions/context-reduction-bench-20261114-101500-a7c3/summary-native.json
