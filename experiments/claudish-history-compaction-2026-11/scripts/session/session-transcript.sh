#!/bin/sh
# Prints the path of the trial session's own transcript under a sandbox's
# ~/.claude/projects, or nothing.
#
# The agent's tests can start other Claude Code processes in the same HOME
# (claudish's suite does, from packages/cli, with the prompt "hi"); each writes
# its own transcript. The session's transcript is in the project folder of the
# work folder itself (its name ends with "-work"), and it is the first
# transcript created there: the session starts before any test it runs.
#
#   sh session-transcript.sh <projects folder>
root=$1
best=""; bt=""
for dir in "$root"/*-work; do
  [ -d "$dir" ] || continue
  for f in "$dir"/*.jsonl; do
    [ -f "$f" ] || continue
    b=$(stat -f '%B' "$f")
    if [ -z "$bt" ] || [ "$b" -lt "$bt" ]; then best=$f; bt=$b; fi
  done
done
[ -n "$best" ] && echo "$best"
exit 0
