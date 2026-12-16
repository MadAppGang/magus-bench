# Tool change at resume, 2026-12-07: pins done, stopped before any paid run

Status: record. No trial, preflight or free gate ran. prereg.md is unchanged.
The stop follows step 2 of the resume brief: a tool change that alters what a
trial measures is reported before any paid run.

## Go-ahead, verified

Jack typed "you can start evals" at 2026-12-06T13:53:38Z, a human prompt outside
sidechains, in the manager's transcript 909617a1.

## Pins (step 1, done)

Downloaded from the GitHub releases, checked against each release's
checksums.txt, then unpacked:

| Tool | Release | Archive sha256 (= checksums.txt) | Binary sha256 | Prints |
|---|---|---|---|---|
| madbench | MadAppGang/madbench-releases v0.66.0 | 1af93b1cd6a25d098fdebde1dfc2039d058cc2881e12bdad80ac306f3e4ffc4c | d69a2de6740e2740746986e5c01a71531f6f70be42ffdbd9c8ad8129ad1e7598 | madbench 0.66.0 |
| magmux | MadAppGang/magmux v0.20.7 | 2d8fe02b20c7edbd733e0e68f09252616e75d770084104ac15f7ba7a93b3693d | 522a5dce5f2f6427f8055dff065b8aa3789e4ac5b84673b4e652ffb957b606a1 | magmux 0.20.7 (7580e34) |

The session's bin/ now holds them as madbench and magmux. The old pinned copies
stay as bin/madbench-0.59.0 and bin/magmux-0.20.0, and the old table as
bin/tool-pins-0.59.0.tsv. tools/round4/tool-pins.tsv equals bin/tool-pins.tsv.
Jack's Homebrew install is untouched.

tool-pin.sh output:
```
TOOL-PIN-OK madbench 0.66.0 sha256 d69a2de6740e2740746986e5c01a71531f6f70be42ffdbd9c8ad8129ad1e7598
TOOL-PIN-OK magmux 0.20.7 sha256 522a5dce5f2f6427f8055dff065b8aa3789e4ac5b84673b4e652ffb957b606a1
```

## Release notes read (step 2)

madbench 0.59.1 to 0.66.0 (every release body), magmux 0.20.1 to 0.20.7
(CHANGELOG.md of the 0.20.7 archive). Changes that can touch this bench:

| Release | Change | Effect on this bench |
|---|---|---|
| madbench 0.66.0 | The home read policy now lets the shell read its own here-document files. Before, "the agent's own here-documents failed the same way" | **Alters what a trial measures.** See below. |
| madbench 0.66.0 | A string `cmd:` runs as `bash -e -o pipefail` | None. `CompactionOrder` and `ToolEvidence` run `sh <script>; ls …`; compaction-order.sh, history-policy/evidence.sh and claudish-compaction/evidence.sh all end `exit 0`. `VariantCheck` is one command. Provision step 2 (`s=0; sh … \|\| s=$?; rm -f …; exit $s`) behaves the same under `-e`. The grade is the list-form `Graded` Check, unchanged. |
| madbench 0.65.1 | A follow-up taken in the same second as the previous turn's end opens its own turn (millisecond cut) | Per-turn figures only. The primary cost is recomputed from the claudish log (history-readout.ts:165-218), not from madbench's turns. |
| madbench 0.65.0 | At levels `none` and `workspace`, `CLAUDE_CODE_*`, `TMUX` and other shell variables no longer reach the agent | None. The bench runs at `sandbox: level: home`, which "did not pass these variables before and do not now". The bench's own `env:` block still passes. |
| madbench 0.63.0 | A Session that ends with a subagent still running is refused | None expected. The bench sets `CLAUDE_CODE_DISABLE_BACKGROUND_TASKS: "1"` and runs subagents in the foreground. |
| madbench 0.63.0 | A trial whose host login token cannot outlast it is refused at launch | To be seen at the free gates. |
| madbench 0.61.1, magmux 0.20.2 to 0.20.7 | A prompt is typed one piece at a time, each after the box shows the earlier pieces; nothing is retyped; a failed send ends the run "prompt N was not delivered" | Delivery only. All 19 counted trials passed prompt-check.ts with exact texts, so the old typing did not change their prompts. |
| madbench 0.61.0 | `--pane` removed | None. No launch script passes it. |
| madbench 0.60.0 | Turn ends only after the prompt's record; new refusals keep the Session | As in DRAFT-amendment-madbench-0.60.0.md. |
| madbench 0.62.0, 0.64.0 | pairwise judging, `votes` cap, `models:` placeholder refusal | None: the bench uses neither. |

## The here-document change

All 19 counted trials ran with broken here-documents. Each counted main
transcript holds the failure text `can't create temp file for here document:
operation not permitted`:

| Variant | Trials | Failures per trial (main transcript) |
|---|---|---|
| history-baseline | 8 | 4, 3, 1, 3, 3, 3, 2, 4 |
| history-cost | 7 | 5, 2, 3, 4, 4, 4, 3 |
| history-only | 4 | 2, 1, 4, 2 |

In the trials read in full (baseline-t1, cost-t1), every here-document call
failed, the call often still exited 0 (for example `cat > file <<'EOF'` with
`echo $?` printing 1 on the next line), and the agent then wrote the same edit
another way (`python3 -c`, `perl -0pi`). Under madbench 0.66.0 these calls work.

So the 41 remaining trials on 0.66.0 would give the agent a tool that the 19
counted trials lacked. That changes the agent's calls, and with them the
requests and the cost per trial. The change is the same for all three variants,
so a comparison inside the new block stays fair, but the 19 and the 41 would be
measured under different conditions.

## Options for the decision (not decided here)

1. Run the 41 on madbench 0.66.0 and report the two blocks separately (19 on
   0.59.0, 41 on 0.66.0) beside the pooled analysis. Conditions differ between
   blocks.
2. Pin madbench 0.65.1 instead. It has every delivery and turn fix of 0.60.0 to
   0.65.1 and keeps the here-document fault of the 19 counted trials. Its notes
   ask for magmux 0.20.7 only for Claude Code 2.1.334; the bench's pinned
   Claude Code is 2.1.329. The known fault stays in the study on purpose.
3. Start the 60 trials again on 0.66.0, with the 19 kept as a separate earlier
   block, not pooled.
