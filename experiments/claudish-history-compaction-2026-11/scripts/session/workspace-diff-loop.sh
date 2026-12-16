#!/bin/sh
# Saves one trial's workspace diff into S while the sandbox still exists, so a
# failed grade can be examined after madbench removes the sandbox.
# Every 30 s while the sandbox's work folder exists, it writes
#   <out>.diff      diff -ruN of packages/cli: base commit -> the sandbox
#                   (changed files and files the agent added; node_modules,
#                   dist and caches left out)
#   <out>.files     the list of changed and added paths
# Each write goes to a temporary file first and replaces the last one, so the
# saved pair is always the newest complete one. The base is packages/cli at
# the sandbox's commit, exported once with git archive into S/base-<commit>.
#
#   workspace-diff-loop.sh <madbench-N> <out prefix> [base dir]
set -u
S=/Users/jack/mag/claudish/.claude/worktrees/mtl-346-bench/ai-docs/sessions/context-reduction-bench-20261114-101500-a7c3
X=/var/folders/ch/50hwlbxs7k588shf059gzzph0000gn/T/$1
out=$2
base=${3:-$S/base-fe1a93ec/packages/cli}
work=$X/work/packages/cli
n=0
while [ -d "$work" ]; do
  if diff -ruN -x node_modules -x dist -x .git -x '*.tsbuildinfo' -x '.turbo' -x 'claudish-*' \
      "$base" "$work" >"$out.diff.tmp" 2>/dev/null || [ $? = 1 ]; then
    mv "$out.diff.tmp" "$out.diff"
    grep -E '^diff -ruN' "$out.diff" | awk '{print $NF}' | sed "s#^$work/##" >"$out.files"
    n=$((n + 1))
  fi
  sleep 30
done
rm -f "$out.diff.tmp"
echo "WORKSPACE-DIFF-DONE saves=$n files=$(wc -l <"$out.files" 2>/dev/null | tr -d ' ') bytes=$(wc -c <"$out.diff" 2>/dev/null | tr -d ' ')"
