#!/bin/sh
# Stops a compaction trial whose history path never engages. Watches the
# claudish debug log of the newest real launch (launcher env count 0) of one
# kind, created after a marker file. The largest prompt so far is the largest
# "prompt_tokens" of an [SSE:openai] usage line. claudish 0aed68ec writes
# "[compaction] session <id>: history count <n> of <limit> tokens" on every
# request whose count reaches precomputeAt x limit (history.ts:583).
#
# If the largest prompt passes <max tokens> with no history count line, the
# trial is stopped the standing way: <prefix>.stop first, then the run-trials
# loop shell, then madbench. Only this trial's processes are matched: patterns
# that hold the report prefix, never a process name alone.
#
#   history-guard.sh <launch prefix> <marker file> <report prefix> <max tokens> <seconds>
#
# Prints HISTORY-SEEN, HISTORY-MISSING-STOPPED, HISTORY-TRIAL-ENDED or
# HISTORY-GUARD-TIMEOUT.
set -u
kind=$1; marker=$2; prefix=$3; max=$4; secs=$5
out=${HISTORY_GUARD_OUT:-/Users/jack/mag/claudish/.claude/worktrees/mtl-346-bench/ai-docs/benches/context-reduction/out}
end=$(( $(date +%s) + secs ))
seen_madbench=0
while [ "$(date +%s)" -lt "$end" ]; do
  if pgrep -f "madbench .*--report-json $prefix-t" >/dev/null 2>&1; then
    seen_madbench=1
  elif [ "$seen_madbench" -eq 1 ]; then
    echo "HISTORY-TRIAL-ENDED (no history count line, largest prompt ${top:-0})"
    exit 0
  fi
  d=""
  for x in $(find "$out" -maxdepth 1 -name "$kind-*" -newer "$marker" | sort); do
    grep -q 'entries in the launcher environment: 0' "$x/launch.log" 2>/dev/null && d=$x
  done
  l=""
  # The trial's own log ends with the launcher pid; others are the agent's tests.
  # Any new debug folder: the trial's first launch makes ./logs, the session reuses it.
  [ -n "$d" ] && l=$(find "$out" -maxdepth 3 -path "*/debug/claudish_*_${d##*-}.log" -newer "$marker" 2>/dev/null | head -1)
  if [ -n "$l" ]; then
    # claudish's own line only ("[<ISO time>] [compaction] ..."), never body text.
    count=$(grep -m1 -aE '^\[[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9:.]+Z\] \[compaction\] session .*: history count ' "$l")
    if [ -n "$count" ]; then
      echo "HISTORY-SEEN $(echo "$count" | cut -c1-200)"
      exit 0
    fi
    # HISTORY_GUARD_USAGE=native: the native Claude route logs Anthropic usage
    # in each message_delta line; a prompt is input + cache creation + cache read.
    if [ "${HISTORY_GUARD_USAGE:-}" = native ]; then
      top=$(grep -a '"type":"message_delta"' "$l" | sed -nE 's/.*"input_tokens":([0-9]+).*"cache_creation_input_tokens":([0-9]+).*"cache_read_input_tokens":([0-9]+).*/\1 \2 \3/p' | awk '{s = $1 + $2 + $3; if (s > m) m = s} END {if (m > 0) print m}')
    else
      top=$(grep -a '\[SSE:openai\]' "$l" | grep -o '"prompt_tokens":[0-9]*' | cut -d: -f2 | sort -n | tail -1)
    fi
    if [ -n "$top" ] && [ "$top" -gt "$max" ]; then
      touch "$prefix.stop"
      pkill -f "run-trials.sh .*$prefix" 2>/dev/null
      pkill -f "madbench .*--report-json $prefix-t" 2>/dev/null
      echo "HISTORY-MISSING-STOPPED largest prompt $top > $max, no history count line in $l"
      exit 2
    fi
  fi
  sleep 5
done
echo "HISTORY-GUARD-TIMEOUT"
exit 1
