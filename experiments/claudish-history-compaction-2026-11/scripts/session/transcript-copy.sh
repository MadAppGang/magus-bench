#!/bin/sh
# Copies one trial's Claude Code transcript out of the sandbox every 10 s, so
# it outlives the sandbox. Read-only towards the trial: it copies, and signals
# nothing. The trial's launch folder (newest real launch of <launch prefix>
# after <marker>) gives the sandbox root, as in paste-guard.sh; the copy goes
# to <dest>.jsonl, and subagent transcripts beside it to <dest>.<name>.jsonl.
#
#   transcript-copy.sh <report prefix> <launch prefix> <marker> <dest> <hours>
#
# Ends with TRANSCRIPT-COPY-ENDED <bytes> when that trial's madbench exits.
set -u
prefix=$1; kind=$2; marker=$3; dest=$4; hours=$5
out=/Users/jack/mag/claudish/.claude/worktrees/mtl-346-bench/ai-docs/benches/context-reduction/out
end=$(( $(date +%s) + hours * 3600 ))
seen=0
while [ "$(date +%s)" -lt "$end" ]; do
  if pgrep -f "madbench .*--report-json $prefix-t" >/dev/null 2>&1; then
    seen=1
  elif [ "$seen" -eq 1 ]; then
    echo "TRANSCRIPT-COPY-ENDED $({ wc -c <"$dest.jsonl"; } 2>/dev/null || echo 0) bytes"
    exit 0
  fi
  d=""
  for x in $(find "$out" -maxdepth 1 -name "$kind-*" -newer "$marker" | sort); do
    grep -q 'entries in the launcher environment: 0' "$x/launch.log" 2>/dev/null && d=$x
  done
  cwd=""; [ -n "$d" ] && cwd=$(grep -m1 '^launch: cwd ' "$d/launch.log" | cut -d' ' -f3-)
  if [ -n "$cwd" ]; then
    root="$(dirname "$cwd")/home/.claude/projects"
    tr=$(sh "$(dirname "$0")/session-transcript.sh" "$root")
    # The session id madbench gave Claude Code is in every request claudish
    # logged (metadata user_id, "session_id"); the agent's test children never
    # reach claudish. Copy only the transcript named with that id; any other
    # file stops the copy, so a wrong file is never used.
    l=$(find "$out" -maxdepth 3 -path "*/debug/claudish_*_${d##*-}.log" -newer "$marker" 2>/dev/null | head -1)
    want=""; [ -n "$l" ] && want=$(grep -o 'session_id\\":\\"[0-9a-f-]*' "$l" | sed 's/.*"//' | sort | uniq -c | sort -rn | awk 'NR==1 {print $2}')
    if [ -n "$tr" ] && [ -n "$want" ] && [ "$(basename "$tr" .jsonl)" != "$want" ]; then
      echo "TRANSCRIPT-COPY-WRONG-SESSION first transcript $(basename "$tr" .jsonl), claudish's session $want; copy stopped"
      exit 3
    fi
    [ -z "$want" ] && tr=""
    if [ -n "$tr" ]; then
      cp "$tr" "$dest.jsonl.tmp" 2>/dev/null && mv "$dest.jsonl.tmp" "$dest.jsonl"
      for s in $(find "${tr%.jsonl}/subagents" -name '*.jsonl' 2>/dev/null); do
        cp "$s" "$dest.$(basename "$s")" 2>/dev/null
      done
    fi
  fi
  sleep 10
done
echo "TRANSCRIPT-COPY-EXPIRED"
