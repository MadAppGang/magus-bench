#!/bin/sh
# Runs one test file N times in one packages/cli tree and counts, per test,
# how many runs it passed and failed. A test with both counts above 0 is
# flaky in that tree. Prints the first failure text of each test once.
#
#   flake-runs.sh <packages/cli dir> <test file, relative> <runs>
set -u
dir=$1; file=$2; runs=$3
tmp=$(mktemp -d)
i=1
while [ "$i" -le "$runs" ]; do
  (cd "$dir" && bun test "$file" >"$tmp/run-$i.txt" 2>&1)
  i=$((i + 1))
done
# bun test prints only failed tests when stdout is not a terminal, so a test's
# passes are the runs in which it did not fail (counted once per run).
for r in "$tmp"/run-*.txt; do grep -E '^\(fail\) ' "$r" | sed -E 's/ \[[0-9.]+m?s\]$//' | sort -u; done |
  sort | uniq -c |
  awk -v runs="$runs" '{c=$1; $1=""; sub(/^ /,""); t=substr($0,8);
       printf "%-6s pass %3d fail %3d  %s\n", (c < runs ? "FLAKY" : "ALWAYS"), runs - c, c, t}' | sort
echo "runs $runs; files with any fail: $(grep -L ' 0 fail' "$tmp"/run-*.txt | wc -l | tr -d ' ')"
echo "runs with a 'Cannot connect' error (stand-in not reached): $(grep -l 'Cannot connect' "$tmp"/run-*.txt 2>/dev/null | wc -l | tr -d ' ')"
for t in $(grep -l 'Cannot connect' "$tmp"/run-*.txt 2>/dev/null | head -1); do echo "first 'Cannot connect' run:"; grep -B2 -A2 'Cannot connect' "$t" | head -12; done
rm -rf "$tmp"
