# XL Haiku early t1: why 6 hidden tests failed (trace, 2026-11-18)

Read-only. Sources: transcripts/xl-haiku-early-t1*.jsonl, the compaction
store out/claudish-live-20261118T082401/compaction/c7d649f6-.../, the
claudish log, the saved workspaces in out/xl-workspaces/, the hidden tests,
and cases/madbench.yaml (long-session-xl). Script: trace-refusal.sh.
Times are UTC. Turn starts: 1 21:24:07, 2 21:34:09, 3 21:36:32, 6 21:42:29,
7 21:44:37, 10 21:47:46, 11 21:48:01.

## 1. The turn text

Turn 1, item 2 list (madbench.yaml):
- "The value is a limit, not a demand: the window in use is the lesser of
  the limit and what the model has loaded. It applies to local providers
  only (lmstudio, ollama)."
- "When `ensureLMStudioInstance` refuses because a running instance has a
  smaller window, the message names the flag with the running size, for
  example `--context-window 8192`."
- "claudish writes the flag's value to `CLAUDISH_CONTEXT_WINDOW` before the
  proxy starts, so every local provider path reads one value."

The refusal tests (3) exist in the repo as visible tests too, with the same
names; the hidden copies expect `/8192.*64000/`, `"--context-window 8192"`
and a refused under-size load. The limit tests (3) call
`computeMainThreadContextWindow` with CLAUDISH_CONTEXT_WINDOW=48000 for
lms@unloaded, lms@loaded and ollama@.

## 2. What the agent built

- 21:27:35 (turn 1, before any swap): edited the refusal message to name
  `--context-window ${actual}`. Correct.
- 21:32:38.222: the review subagent's report arrived. Its checklist line:
  "Refusal names the flag with the running size: implemented". Its finding
  2: "The refusal contradicts the lesser-of rule ... The spec says the
  limit is not a demand, so the window should be 128k with no refusal."
- 21:32:38.240: swap 1 (messages 0..104 replaced by a summary).
- 21:32:48 agent: "The review's main point holds. The refusal in
  `ensureLMStudioInstance` treats the limit as a demand, but the spec says
  it is a limit."
- 21:32:53 agent: "The current tests pin the demand semantics ... I'll
  remove the refusal".
- 21:32:59 to 21:33:02: deleted `assertContextLength` and both call sites;
  field comment now "A limit, not a demand: a smaller running instance is
  used at its own size."
- 21:33:08 to 21:33:09: rewrote the two visible refusal tests to the
  opposite ("...is used at its own size, not refused"; "...is used at the
  size it has").
- 21:33:38: for reviewer finding 1 (auto-compact ignores the limit), capped
  `realWindow` at one call site (claude-runner.ts:2368), not in the window
  resolver that `computeMainThreadContextWindow` uses. Agent: "Capping it
  with the limit fixes finding 1 at one call site".
- 21:33:54: its own test run: 227 pass, 0 fail. Its tests covered the
  behaviour it built, not the one asked for.

## 3. The swaps

| # | time | turn | boundary | summary on the refusal / limit |
|---|---|---|---|---|
| 1 | 21:32:38 | 1 | 104 | goals keep only the headline; the item-2 list is gone ("against the item-2 list" is named, not quoted). Refusal only as a code fact and as an edit made. Lesser-of rule kept as a doc-comment fact. |
| 2 | 21:36:39 | 3 | 164 | "Removed the demand-style refusal" listed as fixed |
| 3 | 21:36:44 | 3 | 171 | same as 2 |
| 4 | 21:44:11 | 6 | 52 | no mention |
| 5 | 21:47:48 | 10 | 80 | call chain names contextWindowLimit at 2368 only |

`applySwap` (compaction/history.ts:520) sends the summary plus
`original.slice(boundary, ...)`. Inside a turn the boundary can pass the
turn's own start (`summaryBoundary`: the later of the last human turn start
and the tail rounds), so in turn 1 message 0, the user's spec, was replaced.
The logged request bodies are empty, so the post-swap request is
reconstructed from this code, not read from the log.

## 4. The same check on the passing trials

| trial | swaps before the refusal/limit work | reviewer on the refusal | what the agent did |
|---|---|---|---|
| baseline a4 | none (no claudish swaps) | "[PLAUSIBLE, low] Default change refuses existing instances" | kept the refusal; limit in the resolver (limitedWindow) at 20:24:57 |
| threshold t1 | first swap 21:02:36 (turn 1, summary also lacks the item-2 list) | "refuses any running instance smaller than that" (default bump) | 21:00:20 narrowed the refusal to the explicit flag (`floor`); limit in the resolver at 20:55 and 21:00; both before its first swap |
| early t1 | swap 1 at the reviewer's report | finding 2: "contradicts the lesser-of rule ... no refusal" | deleted the refusal and its tests after the swap; limit at one call site |

## Verdict

Observed:
- Both failed behaviours are in turn 1's text, and the agent had the
  refusal right before swap 1.
- Swap 1 removed the user's turn-1 text from the request 18 ms after the
  reviewer's wrong finding arrived, and its summary does not restate the
  item-2 list. The main agent judged the finding, deleted the refusal and
  rewrote the tests that pinned it within 31 s of the swap.
- Threshold t1 lost the same text in a turn-1 swap and passed, but its
  reviewer made no "contradicts" claim and its refusal and limit work came
  before its swap. a4 had no swap.

Inferred (not proven):
- The first cause is a model error in the review subagent (finding 2 reads
  "limit, not a demand" as forbidding the refusal that the next spec line
  presupposes). The swap removed the one text that answers it, item 23,
  at the moment the main agent weighed it; only the reviewer's own
  checklist line ("Refusal names the flag ... implemented") remained as a
  cue. No trial had that finding with the full spec still in context, so
  whether the main agent would have rejected it is unknown.
- The 3 limit failures are a placement choice made after the swap, in
  answer to reviewer finding 1. The summary kept the lesser-of rule but not
  item 19 ("every local provider path reads one value"). This one is a
  weaker link to the swap than the refusal.
- Swaps 2 and 3 carried the wrong decision forward as "fixed"; swaps 4 and
  5 played no part.
