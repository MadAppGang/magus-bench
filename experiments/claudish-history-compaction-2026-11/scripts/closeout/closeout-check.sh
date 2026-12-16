#!/bin/zsh
# closeout-check.sh <trial prefix> <launch .out suffix, e.g. d4b4-a1> <launch folder time prefix, e.g. 20261211T2015>
# Guards, reap, turns, debug logs, readout, prompt lengths, report status.
set -u
setopt nullglob
W=/Users/jack/mag/claudish/.claude/worktrees/mtl-346-bench
S=$W/ai-docs/sessions/context-reduction-bench-20261114-101500-a7c3
B=$W/ai-docs/benches/context-reduction
O=$B/out
P=$1; SUF=$2; TS=$3
echo "== guards"
grep -HE 'STOP|FAIL|REFUS|ERROR|STALL|TIMEOUT|no_input' $S/$P*a1* 2>/dev/null | grep -v REAP-STOPPED | cut -c1-200
echo "== reap"
grep -vE '^TRANSCRIPT' $S/$P-a1.reap
cat $S/$P-a1.turns
echo "== folders"
for d in $O/claudish-*-launch-$TS*; do
  echo ${d##*/}
  for f in $d/debug/*.log; do
    echo "  $(basename $f) bytes=$(wc -c <$f | tr -d ' ') rl=$(grep -c rate_limit_error $f) w429=$(grep -cwE '429' $f)"
  done
done
head -2 $S/$P.launch-$SUF.out
L=$(ls -S $O/claudish-*-launch-$TS*/debug/*.log | head -1)
echo "LOG ${L#$O/}"
grep -wE '429' $L | grep -oE '.{0,50}\b429\b.{0,20}' | head -3
bun $B/tools/cases-readout/history-readout.ts $S/$P.json=$L 2>&1 | grep -vE '^    |^  swap'
jq -r 'select(.type=="user" and (.isSidechain|not)) | .message.content | if type=="string" then "STR \(length)" else empty end' $S/transcripts/$P.jsonl | tr '\n' ' '
echo
jq -c '.results[0] | {status, probe_error, duration}' $S/$P.json
