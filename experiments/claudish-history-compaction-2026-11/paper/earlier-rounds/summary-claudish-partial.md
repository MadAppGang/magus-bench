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

## Per trial

| variant | status | hidden tests | end | duration | main cost | turns | requests main/sub | prompt main | prompt sub | output main | output sub | subagents | compactions |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| claudish-baseline | fail | 113 pass, 1 fail | script-complete | 42.7 min | $1.80 | 1 | 41/30 | 3,434,433 | 1,143,461 | 38,311 | 22,634 | 3 | 0 |
| claudish-rtk | pass | 114 pass, 0 fail | script-complete | 44.1 min | $1.58 | 1 | 43/19 | 3,694,994 | 523,527 | 34,515 | 15,700 | 3 | 0 |
| claudish-context-mode | pass | 114 pass, 0 fail | script-complete | 42.0 min | $1.71 | 1 | 31/39 | 2,498,411 | 1,268,177 | 33,983 | 23,206 | 3 | 0 |

## Per variant: mean (least to most)

| variant | trials | hidden tests passed | all Checks passed | prompt tokens, all threads | output tokens, all threads | cache read | cache creation | main-thread cost | requests | subagents | compactions | duration |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| claudish-baseline | 1 | 0/1 | 0/1 | 4,577,894 (4,577,894 to 4,577,894) | 60,945 (60,945 to 60,945) | 4,335,314 (4,335,314 to 4,335,314) | 242,438 (242,438 to 242,438) | $1.80 ($1.80 to $1.80) | 71 (71 to 71) | 3 (3 to 3) | 0 (0 to 0) | 42.7 min (42.7 min to 42.7 min) |
| claudish-rtk | 1 | 1/1 | 1/1 | 4,218,521 (4,218,521 to 4,218,521) | 50,215 (50,215 to 50,215) | 4,009,328 (4,009,328 to 4,009,328) | 209,069 (209,069 to 209,069) | $1.58 ($1.58 to $1.58) | 62 (62 to 62) | 3 (3 to 3) | 0 (0 to 0) | 44.1 min (44.1 min to 44.1 min) |
| claudish-context-mode | 1 | 1/1 | 1/1 | 3,766,588 (3,766,588 to 3,766,588) | 57,189 (57,189 to 57,189) | 3,520,706 (3,520,706 to 3,520,706) | 245,745 (245,745 to 245,745) | $1.71 ($1.71 to $1.71) | 70 (70 to 70) | 3 (3 to 3) | 0 (0 to 0) | 42.0 min (42.0 min to 42.0 min) |

## Subagents by name, per trial

| variant | trial | subagents started |
|---|---|---|
| claudish-baseline | 1 | Explore 2, general-purpose 1 |
| claudish-rtk | 1 | Explore 2, general-purpose 1 |
| claudish-context-mode | 1 | Explore 2, general-purpose 1 |

## Per variant and model: mean over trials, all threads

| variant | model | requests | prompt tokens | output tokens |
|---|---|---|---|---|
| claudish-baseline | claude-sonnet-5-5 | 71 | 4,577,894 | 60,945 |
| claudish-rtk | claude-sonnet-5-5 | 62 | 4,218,521 | 50,215 |
| claudish-context-mode | claude-sonnet-5-5 | 70 | 3,766,588 | 57,189 |
