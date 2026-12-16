#!/bin/sh
# Runs effort-check.ts on a live cost-trial log every 30 s. Prints the first
# PASS or FAIL and ends; on FAIL it also writes <report prefix>.stop so the
# trial's guards stop it. Ends with EFFORT-LOOP-END when the turn guard log
# shows TURN-GUARD-DONE and the check is still PENDING.
#
#   effort-check-loop.sh <claudish log> <turn guard log> <report prefix>
set -u
S=/Users/jack/mag/claudish/.claude/worktrees/mtl-346-bench/ai-docs/sessions/context-reduction-bench-20261114-101500-a7c3
while :; do
  out=$(bun "$S/effort-check.ts" "$1")
  case "$out" in
    *"EFFORT-CHECK PASS"*) echo "$out"; exit 0 ;;
    *"EFFORT-CHECK FAIL"*) echo "$out"; touch "$3.stop"; echo "EFFORT-STOP-WRITTEN $3.stop"; exit 1 ;;
  esac
  if grep -q 'TURN-GUARD-DONE' "$2" 2>/dev/null; then echo "$out"; echo "EFFORT-LOOP-END"; exit 0; fi
  sleep 30
done
