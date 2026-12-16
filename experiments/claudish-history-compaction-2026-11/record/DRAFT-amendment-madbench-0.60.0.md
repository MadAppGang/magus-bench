# DRAFT, not in force: the remaining trials run on madbench 0.60.0

Status: draft of 2026-11-25. Not appended to prereg.md. The manager decides it
with the user, with the question for 2026-12-01. It fills in Amendment 12(c),
which left the version open. The pin change is in
DRAFT-tool-pin-madbench-0.60.0.md.

Source: madbench PR #226, "fix(claudecode): confirm each typed prompt, keep a
refused run's Session", merged 2026-11-25T10:50:51Z as `44e75726`, released in
v0.60.0. The points below restate the PR. None was measured in this bench.

## Proposed text

(a) The 41 remaining trials (baseline 12, bundle 13, history-only 16) run on
    madbench 0.60.0, pinned by tool-pin.sh. The 19 counted trials stay counted
    as they are. Neither set is rerun. The change is a pin change, which holds
    the run under Amendment 3 point 2. The decision on this amendment releases
    that hold. It is made before the first trial on 0.60.0, not during a block.

(b) What changed in turn ending, in 0.60.0:
    - A turn ends only after its own prompt's record is in the transcript (a
      typed user record, a queued prompt delivered to the model, or a slash
      command's echo). Until then, every Stop that madbench reads is an earlier
      turn's, and it does not end the turn.
    - After the record, a turn ends as in 0.59: on the Stop it is owed, or on the
      quiet fallback. The turn-cutting code is unchanged (moved, not edited).
    - The Enter retry reads the same record. It retries with a bare Enter only if
      the prompt is neither taken nor queued. It never types the text again.
    - A turn that a Stop ended while it holds its prompt alone, with no message,
      thinking or tool call from the main agent, is refused ("holds no response
      from the agent").
    - A prompt never taken is refused ("prompt N was not delivered").
    - A Stop that lands while the prompt sits in the input box, in or after the
      second of the prompt's record, is refused ("sat in the input box").
    - Every refused run that has a Session keeps it: ERROR, no checks, marked
      incomplete, with per-prompt sent, taken and ended times, cost and usage.
      madbench keeps such a run out of grades, metrics and totals.

(c) Grading of graded trials does not change. A graded run is one whose every
    prompt was taken and whose every turn holds a response from the agent. For
    such a run, 0.60.0 cuts turns with 0.59's code and grades with 0.59's checks.
    Checked on this bench's records, 2026-11-25:
    - The 19 counted trials (pass and fail grades alike) each hold 4 of 4 typed
      prompts (prompt-check.ts) and a main-agent response in each of the 4 turns
      of the report (per turn, from 75 to 215 response records in turn 1 and 5
      or more in turns 2 to 4).
    - The PR's own replay over recorded transcripts: 640 prompts, 640 taken;
      50 four-prompt conversations, each cut into 4 turns; the new response
      check refuses none.
    Inferred, not proven: these show the conditions hold on our records. No 0.60.0
    run was made on them. Turn timing has one-second precision. The PR lists
    same-second cases in which a turn ends on the quiet fallback or one turn
    later than in 0.59. These move per-turn figures only. The primary outcome
    (prereg section 6) is whole-session cost per trial. history-readout.ts
    recomputes it from each request's usage in the claudish debug log
    (history-readout.ts:165-218), not from madbench's turns, so a different turn
    cut cannot change it.
    The difference is in runs that were wrong: h-scoped-opus-cost-t1 (a2, round
    3, graded pass with 3 of 4 prompts and no response in turn 4) is the shape
    0.60.0 refuses. H5 a1 and a5 ("turn 4 holds no Event") are the shape it now
    refuses with the Session kept.

(d) Refusals for the Amendment 9 hold. The hold counts "turn N holds no Event".
    Under 0.60.0 the same fault reports with other texts. Proposed: these count
    for the same hold (2 in one cell or 3 in total), each as one refusal:
    "turn N holds no Event", "prompt N was not delivered", "turn N … holds no
    response from the agent", and "sat in the input box". A run refused for
    another reason (for example a timeout with the prompt delivered) is not
    counted for the hold.

(e) A refused run on 0.60.0 is a rule 6 exclusion, rerun under the same number,
    its cost in the $60 stop. Its cost is recomputed by history-readout.ts as for
    any trial. The kept Session adds madbench's cost and the per-prompt times, as
    a cross-check. For Amendment 12(e) (sensitivity analysis only), such a run's
    cost is still a lower bound: the run stopped before its work ended. H5 a1 and
    a5 stay as recorded.

(f) Version split. Every trial's madbench version and sha256 is in its
    tool-pin.sh line. The readout reports each cell twice as a sensitivity
    analysis: the 19 counted trials (madbench 0.59.0 by inference, see Amendment
    12(d)) and the trials on 0.60.0. The primary analysis takes all counted
    trials of a cell, with no split by version (prereg section 6 names no
    version). A difference between the two version blocks is reported, not
    tested.

## Open for the decision

- (d): whether the new refusal texts count for the Amendment 9 hold.
- The magmux pin: 0.20.0 stays in the pin draft. Homebrew now has 0.20.3.
- Whether DRAFT-amendment-prompt-count.md is decided together with this one.
  With 0.60.0, a run that loses a prompt is refused by madbench itself, so its
  rule (c) becomes a second check, not the only one.
