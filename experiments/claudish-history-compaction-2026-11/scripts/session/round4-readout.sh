#!/bin/sh
# Round 4 readout: one history-readout.ts run over every trial listed in
# S/round4-logs.txt, then the cell statistics.
# round4-logs.txt has one line per counted trial, written at its close-out:
#   <report name without .json> <launch folder under out/>
# Excluded attempts are not listed there.
#
#   round4-readout.sh [interim]
# Output: S/round4-readout-raw[-interim].txt and S/round4-stats[-interim].txt
set -u
W=/Users/jack/mag/claudish/.claude/worktrees/mtl-346-bench
S=$W/ai-docs/sessions/context-reduction-bench-20261114-101500-a7c3
O=$W/ai-docs/benches/context-reduction/out
suffix=${1:+-$1}
args=""
n=0
while read -r report launch; do
  [ -z "$report" ] && continue
  log=$(ls -S "$O/$launch/debug/"*.log | head -1)
  [ -f "$S/$report.json" ] || { echo "ROUND4-MISSING $report.json"; exit 3; }
  args="$args $S/$report.json=$log"
  n=$((n + 1))
done <"$S/round4-logs.txt"
# shellcheck disable=SC2086
bun "$W/ai-docs/benches/context-reduction/tools/cases-readout/history-readout.ts" $args >"$S/round4-readout-raw$suffix.txt" 2>&1
bun "$S/cell-stats.ts" "$S/round4-readout-raw$suffix.txt" >"$S/round4-stats$suffix.txt" 2>&1
echo "ROUND4-READOUT trials=$n raw=round4-readout-raw$suffix.txt stats=round4-stats$suffix.txt"
