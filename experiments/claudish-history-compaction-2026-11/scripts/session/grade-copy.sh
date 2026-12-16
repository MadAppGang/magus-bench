#!/bin/sh
# Grades a fresh copy of a saved XL workspace through checks/grade-xl-check.ts,
# as madbench calls it (envelope on stdin), with the current grade-xl.sh.
# Prints the Check's reason and every (fail) line.
#   grade-copy.sh <saved workspace>
set -u
saved=$1
B=/Users/jack/mag/claudish/.claude/worktrees/mtl-346-bench/ai-docs/benches/context-reduction
P=/private/tmp/claude-501/-Users-jack-mag-claudish/41c107c8-1cf7-49fe-87ec-0bab9b9c7ee5/scratchpad
w=$P/grade-copy-$(basename "$saved")/work; rm -rf "$(dirname "$w")"; mkdir -p "$w"; rsync -a "$saved/" "$w/"
(cd "$w" && bun install --frozen-lockfile >/dev/null 2>&1) || { echo "bun install failed"; exit 2; }
out=$(printf '{"session":{"work_dir":"%s"}}' "$w" | bun "$B/checks/grade-xl-check.ts")
printf '%s\n' "$out" | jq -r '"\(.reason) pass=\(.pass) score=\(.score) load=\(.evidence.load_avg_at_grade)"'
printf '%s\n' "$out" | jq -r '.evidence.tail' | grep '^(fail)' | sed 's/ \[[0-9.]*ms\]//' | sort -u
# The Check saved another copy of this regrade; it is not a trial's record.
s=$(printf '%s\n' "$out" | jq -r '.evidence.workspace_saved_to')
case "$s" in */out/xl-workspaces/*-grade-copy-*) rm -rf "$s" ;; esac
rm -rf "$(dirname "$w")"
