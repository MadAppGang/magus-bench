## Errored trials: not counted in any table below

| variant | report | error |
|---|---|---|
| claudish-context-gateway-local | full-claudish.json | runner failed: claudecode: agent never started: agent did not start within 1m0s |
| claudish-baseline | full-claudish.json | runner failed: claudecode: agent never started: agent did not start within 1m0s |
| claudish-rtk | full-claudish.json | runner failed: claudecode: agent never started: agent did not start within 1m0s |
| claudish-context-mode | full-claudish.json | runner failed: claudecode: agent never started: agent did not start within 1m0s |
| claudish-context-gateway-local | full-claudish.json | runner failed: claudecode: agent never started: agent did not start within 1m0s |
| claudish-baseline | full-claudish.json | runner failed: claudecode: agent never started: agent did not start within 1m0s |
| claudish-rtk | full-claudish.json | runner failed: claudecode: agent never started: agent did not start within 1m0s |
| claudish-context-mode | full-claudish.json | runner failed: claudecode: agent never started: agent did not start within 1m0s |
| claudish-context-gateway-local | full-claudish.json | runner failed: claudecode: agent never started: agent did not start within 1m0s |
| claudish-context-gateway-local | full-claudish-rerun-b.json | runner failed: claudecode: the model API refused this run: API Error: The response stream was malformed. The response above may be incomplete. |
| claudish-context-gateway-local | full-claudish-rerun-b.json | runner failed: claudecode: the model API refused this run: API Error: The response stream was malformed. The response above may be incomplete. |
| claudish-context-gateway-local | full-claudish-rerun-b.json | runner failed: claudecode: the model API refused this run: API Error: The response stream was malformed. The response above may be incomplete. |

## Per trial

| variant | status | hidden tests | end | duration | main cost | turns | requests main/sub | prompt main | prompt sub | output main | output sub | subagents | compactions |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| claudish-baseline | fail | 113 pass, 1 fail | script-complete | 42.7 min | $1.80 | 1 | 41/30 | 3,434,433 | 1,143,461 | 38,311 | 22,634 | 3 | 0 |
| claudish-rtk | pass | 114 pass, 0 fail | script-complete | 44.1 min | $1.58 | 1 | 43/19 | 3,694,994 | 523,527 | 34,515 | 15,700 | 3 | 0 |
| claudish-context-mode | pass | 114 pass, 0 fail | script-complete | 42.0 min | $1.71 | 1 | 31/39 | 2,498,411 | 1,268,177 | 33,983 | 23,206 | 3 | 0 |
| claudish-baseline | pass | 114 pass, 0 fail | script-complete | 28.6 min | $1.46 | 1 | 37/26 | 2,722,472 | 872,922 | 27,846 | 19,116 | 3 | 0 |
| claudish-rtk | pass | 114 pass, 0 fail | script-complete | 9.1 min | $1.49 | 1 | 39/24 | 2,991,480 | 726,047 | 31,635 | 17,336 | 3 | 0 |
| claudish-context-mode | pass | 114 pass, 0 fail | script-complete | 27.9 min | $1.94 | 1 | 42/47 | 3,662,425 | 1,660,459 | 35,189 | 30,186 | 3 | 0 |
| claudish-baseline | pass | 114 pass, 0 fail | script-complete | 16.1 min | $1.38 | 1 | 31/30 | 2,224,534 | 1,062,218 | 24,940 | 20,170 | 3 | 0 |
| claudish-rtk | pass | 114 pass, 0 fail | script-complete | 27.8 min | $1.48 | 1 | 33/25 | 2,525,606 | 831,589 | 30,430 | 19,061 | 3 | 0 |
| claudish-context-mode | pass | 114 pass, 0 fail | script-complete | 27.0 min | $1.62 | 1 | 36/45 | 2,654,013 | 1,576,514 | 27,993 | 25,152 | 3 | 0 |

## Per variant: mean (least to most)

| variant | trials | hidden tests passed | all Checks passed | prompt tokens, all threads | output tokens, all threads | cache read | cache creation | main-thread cost | requests | subagents | compactions | duration |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| claudish-baseline | 3 | 2/3 | 2/3 | 3,820,013 (3,286,752 to 4,577,894) | 51,006 (45,110 to 60,945) | 3,598,940 (3,079,345 to 4,335,314) | 220,944 (207,285 to 242,438) | $1.54 ($1.38 to $1.80) | 65 (61 to 71) | 3 (3 to 3) | 0 (0 to 0) | 29.1 min (16.1 min to 42.7 min) |
| claudish-rtk | 3 | 3/3 | 3/3 | 3,764,414 (3,357,195 to 4,218,521) | 49,559 (48,971 to 50,215) | 3,554,089 (3,141,572 to 4,009,328) | 210,203 (206,034 to 215,507) | $1.51 ($1.48 to $1.58) | 61 (58 to 63) | 3 (3 to 3) | 0 (0 to 0) | 27.0 min (9.1 min to 44.1 min) |
| claudish-context-mode | 3 | 3/3 | 3/3 | 4,440,000 (3,766,588 to 5,322,884) | 58,570 (53,145 to 65,375) | 4,197,764 (3,520,706 to 5,067,976) | 242,079 (225,759 to 254,733) | $1.76 ($1.62 to $1.94) | 80 (70 to 89) | 3 (3 to 3) | 0 (0 to 0) | 32.3 min (27.0 min to 42.0 min) |

## Subagents by name, per trial

| variant | trial | subagents started |
|---|---|---|
| claudish-baseline | 1 | Explore 2, general-purpose 1 |
| claudish-baseline | 2 | Explore 2, general-purpose 1 |
| claudish-baseline | 3 | Explore 2, general-purpose 1 |
| claudish-rtk | 1 | Explore 2, general-purpose 1 |
| claudish-rtk | 2 | Explore 2, general-purpose 1 |
| claudish-rtk | 3 | Explore 2, general-purpose 1 |
| claudish-context-mode | 1 | Explore 2, general-purpose 1 |
| claudish-context-mode | 2 | Explore 2, general-purpose 1 |
| claudish-context-mode | 3 | Explore 2, general-purpose 1 |

## Per variant and model: mean over trials, all threads

| variant | model | requests | prompt tokens | output tokens |
|---|---|---|---|---|
| claudish-baseline | claude-sonnet-5-5 | 65 | 3,820,013 | 51,006 |
| claudish-rtk | claude-sonnet-5-5 | 61 | 3,764,414 | 49,559 |
| claudish-context-mode | claude-sonnet-5-5 | 80 | 4,440,000 | 58,570 |

rows written to ai-docs/sessions/context-reduction-bench-20261114-101500-a7c3/summary-claudish.json
