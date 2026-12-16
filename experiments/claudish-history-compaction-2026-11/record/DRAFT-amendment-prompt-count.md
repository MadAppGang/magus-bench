# DRAFT, not in force: every declared prompt must be in the trial's records

Status: draft of 2026-11-25. Not appended to prereg.md. The manager decides it
with the user.

Why: on 2026-11-25 a round 3 trial (h-scoped-opus-cost-t1 a2, graded pass) was
found with 3 of 4 declared prompts. This finding prompted the rule. The rule was
written after the 19 counted round 4 trials were seen. It excludes none of them:
each has 4 of 4 prompts, with equal texts, in its transcript and in its report.

Proposed text:

(a) A trial counts only if the number of typed prompts in its main session equals
    the number of declared prompts (prompt plus follow_ups), and each text equals
    its declared text. A typed prompt is a user record with origin.kind "human",
    outside sidechains. The count is over the whole trial, never per report turn:
    madbench often places a prompt one turn early.
(b) tools/prompt-audit/prompt-check.ts decides it at close-out, for every trial
    in all three cells, on the kept transcript and the report. It reads no cost
    and no grade. Its output line goes into the attempts table before the trial's
    cost is read.
(c) PROMPTS-OK from both sources: counts. PROMPTS-MISSING or PROMPTS-TEXT from
    both sources: a rule 6 exclusion, rerun under the same number, its cost in
    the $60 stop. Sources that differ, one source only, or no source: hold the
    trial and report; neither count nor exclude it until the manager decides.
    (The transcript copy runs every 10 s and can miss the tail, so one short
    source is no proof.)
(d) A graded trial excluded by (c) counts as a missing-prompt refusal for the
    Amendment 9 hold (2 in one cell or 3 in total), beside "holds no Event".
(e) Sensitivity analysis only: the failed-run analysis of Amendment 12(e) also
    takes a trial excluded by (c), with its cost as a lower bound.

Can the guard enforce it? Partly.
- turn-guard.sh can not stop such a trial: madbench ends the run within seconds of
  the lost prompt, and during the run a missing prompt looks like a prompt not
  yet sent. Its final line is a useful early warning (19 of 19 counted trials end
  at "TURNS-OK 4 of 4"; H5 a1, a5 and h-scoped-opus-cost-t1 a2 end at 3 of 4).
- Its log must not decide: some valid trials of earlier rounds have an empty
  guard log (for example e1-early-t3).
- So the enforcement point is close-out (b). Nothing is wired into e1-attempt.sh
  yet; that comes at resume.

Test of prompt-check.ts on kept files (2026-11-25):
| Input | Result |
|---|---|
| 19 counted round 4 trials, both sources | PROMPTS-OK 4 of 4, all 19 |
| H5 a1 and a5 (kept transcript; report has no turns) | PROMPTS-MISSING 3 of 4 |
| h-scoped-opus-cost-t1 a2, both sources | PROMPTS-MISSING 3 of 4 |
| a counted transcript with prompt 4 removed, with its report | PROMPTS-SOURCES-DIFFER |
| e1-cost-t2-shortprompt transcript | PROMPTS-TEXT prompt 1 |
| no source | PROMPTS-NO-SOURCE |

Open for the decision: H5 a1 and a5 give one source only, because a refused run's
report has no turns. They stay excluded by the refusal itself, so (c) is not
needed for them.
