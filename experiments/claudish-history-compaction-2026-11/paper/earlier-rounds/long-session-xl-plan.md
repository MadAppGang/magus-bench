# Plan: the long-session case on Sonnet 5.5 and Haiku 5.5

No paid run before the manager approves this plan. E1 round 3 finishes first.

## Measured inputs

- Case d (E1 trials so far): 60 to 67 madbench requests, 87 to 102 in the
  claudish log, 1,964 to 2,713 s (33 to 45 min).
- Requests per turn (main session, distinct message ids):
  - baseline t2: turn 1 = 32 (30 min), turn 2 = 8 (3 min), turn 3 = 20
    (3 min), turn 4 = 6 (6 min), subagents 23.
  - early t2: 37 (38 min), 9 (3 min), 12 (1 min), 2 (3 min), subagents 23.
- So the first turn holds most of the session, and the swaps come late (early
  t2: three swaps in the last 71 s, with 8, 4 and 4 requests after them).
- First main request: 33,936 tokens (system prompt, tools and the task).
- claudish's history limit (build 640a3aec, `history.ts`): the lower of the
  model's catalog window and `CLAUDE_CODE_AUTO_COMPACT_WINDOW`, clamped to
  100,000 to 1,000,000. There is no separate limit setting; the window is the
  limit. Claude Code compacts at about 0.83 of it (`CLAUDE_CODE_COMPACT_AT`).
- Policy points: threshold summary 0.6, swap 0.75; early 0.5 / 0.7; cost
  summary 0.5, swap by break-even.

## Haiku 5.5 in the catalog (read, not remembered)

- claudish MCP `list_models`: `claude-haiku-5-5`, 1,000,000 context.
- Catalog cache `~/.claudish/cloud-models-catalog-v3.json` (17 Nov 23:19),
  connection `anthropic/direct-api`: `pricing.type` `tiered`. Up to 100,000
  input tokens: input $0.10, output $0.50, cached read $0.01 per 1M. 100,000
  to 1,000,000: $0.50, $2.50, $0.05 (5x in both bands). No cache-write price
  is published for that connection. The `claude-code-subscription` connection
  has no price.
- Not stated by the catalog: whether cached tokens count toward the 100,000
  band edge. To check on the first Haiku trial.

## 1. The task

Recommendation: a new scenario, `long-session-xl`, in a new experiment file.
Case d stays unchanged.

- Turns 1 to 4: case d's four turns, word for word, so the first part is
  comparable with E1.
- Turns 5 to 6: a second feature on the same code: a `contextWindow` field in
  the claudish profile config, read by `contextWindowLimit()` with the order
  flag, then `CLAUDISH_CONTEXT_WINDOW`, then config. It needs the turn-1
  module and must be added to `loadConfig`'s allowlist (`profile-config.ts`
  at fe1a93ec has the allowlist; a field left off is dropped at the next save
  with no error). Graded by new hidden tests (about 15 to 20).
- Turns 7 to 12: long outputs and long reads (the scoped test run, about
  100,000 characters, and full reads of `cli.ts`, `claude-runner.ts`,
  `profile-config.ts`), a review subagent, and two recall questions about
  facts from turn 1 (what the exploration subagents mapped; the exact error
  text for a bad size).
- Grade after the last turn: the 114 hidden tests plus the new ones. A new
  check file with its own total; grade-check.ts is not changed.
- Target: 180 to 270 requests (2x to 3x). The turn counts above are an
  estimate from case d's per-turn figures; the control runs settle them.
- Authoring cost: a reference solution for turns 5 to 6, then madbench's two
  controls (red without it, green with it). No model spend.

Why not only extend case d with more read turns: the late turns would be
ungraded, so a swap that loses a fact the agent needs later would show up
only in cost, never in the grade.

## 2. Sonnet 5.5

`CLAUDE_CODE_AUTO_COMPACT_WINDOW=200000`, as in E1 (the existing prep script).
Claude Code compacts near 166,000. E1 sessions crossed it 1 to 2 times in
about 90 requests; at 2x to 3x the length, 3 to 5 crossings are expected.

## 3. Haiku 5.5

Recommendation: window 200,000, so history limit 200,000, the same as
Sonnet.

- Why not 100,000 (the floor), which would keep every request in the cheap
  band: Claude Code compacts near 83,000, and the first request alone is
  33,936. Claude Code's compaction leaves about 17,000 of summary, so each
  cycle starts near 50,000 and has about 33,000 tokens of room. E1 saw single
  requests grow by about 40,000 (a subagent report). Expect compactions every
  few requests, and the cost policy's summary point (0.5 = 50,000) would sit
  at the start of every cycle. That measures thrash, not the policies.
- What 200,000 costs in clarity: requests above 100,000 pay 5x. Most of the
  policies' swap points are above it (threshold 150,000; early 140,000; cost
  swaps by break-even after a summary at 100,000). The band is then part of
  what a swap saves on Haiku. The readout will report, per trial, the share
  of requests above 100,000 and the cost of those requests, so the band
  effect is separate from the rest.
- Needs: a new prep script (copy of long-session.sh with its own window
  value) only if 200,000 is not chosen; with 200,000 the existing one works.
  `--param model=claude-haiku-5-5`.
- Needs: history-readout.ts must price Haiku per request by band (its table
  now holds only the first band). Bench tool, allowed path, no model spend.

## 4. Variants, n and time

baseline, threshold, early, cost, n=3 each, per model: 24 trials.

- Time per trial: Sonnet 80 to 120 min; Haiku 60 to 110 min (not measured;
  tool time, such as the 95 s test runs, is the same on both models).
- Total: about 24 x 95 min = 38 h of trials, one at a time, plus start
  retries (2 to 3 min each).
- n=3: baseline's two E1 trials differ by $0.32, about the size of the gaps
  between variants. n=3 may not separate the variants. Proposal: run n=3,
  then decide on more from the spread.

## 5. What a 2-hour session breaks

- madbench: `defaults` timeout 75m (madbench.yaml line 74) is overridden by a
  scenario's own timeout (long-session sets 150m). The new scenario sets 240m.
  `max_turns` defaults to the declared prompts + 3, so it grows with the
  turns.
- Grade check timeout 600 s: enough (the hidden tests run in about 2 s plus
  install).
- Claude Code's 10-minute Bash limit inside the session: every turn keeps the
  scoped test run (about 95 s), never the whole suite (44 min).
- My 10-minute command limit: every trial wait already runs in the
  background (waiter loops on the madbench pid), so it is not hit.
- Guards: history-guard's limit is 10,800 s (3 h); raise to 18,000 s (5 h).
  start-watch (600 s), paste-guard (900 s) and engage-check (900 s) judge
  only the start. transcript-copy, magmux-watch and hop-guard run until the
  trial ends.
- The token: Jack revokes it after E4. The 24 runs must finish before that,
  or need a new token (the same file rules).
- The subscription's own usage limits: 24 long trials on one Claude login may
  hit them. 429s are counted per trial; a run of 429s past the boot one stops
  the trial and is reported.
- Order against E2 to E4: for the manager to decide.
