#!/bin/sh
# Band-edge snapshot on a LIVE trial: Claude Code's own running cost (the last
# status-line sample, the number madbench reports as cost) against the
# recount of the claudish log under each edge rule, read at the same moment.
#   edge-snapshot.sh <madbench sandbox dir> <transcript copy>
# A request still in flight is in neither number; one finished between the
# two reads can differ by that one request.
set -u
P=/Users/jack/mag/claudish/.claude/worktrees/mtl-346-bench/ai-docs/sessions/context-reduction-bench-20261114-101500-a7c3
B=/Users/jack/mag/claudish/.claude/worktrees/mtl-346-bench/ai-docs/benches/context-reduction
box=$1; T=$2
F=$(find "$box" -name statusline.jsonl 2>/dev/null | head -1)
[ -z "$F" ] && { echo "NO statusline.jsonl under $box"; exit 2; }
sid=$(jq -r '.sessionId // empty' "$T" | sort | uniq -c | sort -rn | head -1 | awk '{print $2}')
L=$(grep -l -m1 "$sid" $(find "$B/out" -path '*launch-202611[0-9][0-9]T*/debug/claudish_*.log' -size +20k) 2>/dev/null | head -1)
[ -z "$L" ] && { echo "NO claudish log for session $sid"; exit 2; }
snap=$P/edge-snap; mkdir -p "$snap"
cp "$L" "$snap/claudish.log"; tail -1 "$F" >"$snap/status.json"
date -u '+snapshot %H:%M:%SZ'
jq -c '{cc_cost: .cost.total_cost_usd, model: .model.id, cc_input_total: .context_window.total_input_tokens}' "$snap/status.json"
cost=$(jq '.cost.total_cost_usd' "$snap/status.json")
printf '{"results":[{"run_name":"snapshot","scenario_id":"long-session-xl","status":"running","metrics":{"cost":{"value":%s}}}]}\n' "$cost" >"$snap/report.json"
bun "$B/tools/cases-readout/history-readout.ts" "$snap/report.json=$snap/claudish.log" | grep -E '^cost |^above_edge|^edge_rule_recount'
