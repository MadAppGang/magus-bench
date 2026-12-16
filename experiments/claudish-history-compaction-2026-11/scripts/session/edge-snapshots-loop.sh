#!/bin/sh
# Runs edge-snapshot.sh each time the turn guard logs a new TURNS-OK line
# (a turn just started, so Claude Code repainted its status line at the end
# of the turn before). Appends to <out>. Ends when the turn guard's log has
# TURN-GUARD-DONE or a stop line.
#   edge-snapshots-loop.sh <sandbox dir> <transcript copy> <turn guard log> <out>
set -u
P=/Users/jack/mag/claudish/.claude/worktrees/mtl-346-bench/ai-docs/sessions/context-reduction-bench-20261114-101500-a7c3
box=$1; T=$2; G=$3; out=$4
seen=0
while :; do
  n=$(grep -c 'TURNS-OK' "$G" 2>/dev/null)
  if [ "${n:-0}" -gt "$seen" ]; then
    seen=$n
    sleep 20
    { echo "== after $(grep 'TURNS-OK' "$G" | tail -1)"; sh "$P/edge-snapshot.sh" "$box" "$T" 2>&1 | cut -c1-260; } >>"$out"
  fi
  grep -qE 'TURN-GUARD-DONE|STOPPED|TURN-SHORT' "$G" 2>/dev/null && { echo "== loop end $(date -u '+%H:%M:%SZ')" >>"$out"; exit 0; }
  sleep 15
done
