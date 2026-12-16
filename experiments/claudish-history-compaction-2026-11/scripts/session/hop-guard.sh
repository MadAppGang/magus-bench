#!/bin/sh
# Watches the claudish debug logs of launches newer than a marker file and
# ends with the first claudish log line that shows a request off the expected
# hop: a "[Fallback]" line (the chain advanced), a call to openrouter.ai, or, when an
# allowed host is given, a "Calling API:" line to any other host. claudish's
# own Haiku calls ("[compaction] Calling API:") are not requests of the trial.
#
# With a report prefix, a violation also stops that trial the standing way:
# <prefix>.stop first, then the run-trials loop shell, then madbench, matched
# only by patterns that hold the prefix, never by a process name alone.
#
#   hop-guard.sh <marker file> <hours> [allowed host] [report prefix]
set -u
marker=$1; hours=$2; allowed=${3:-}; prefix=${4:-}
out=${HOP_GUARD_OUT:-/Users/jack/mag/claudish/.claude/worktrees/mtl-346-bench/ai-docs/benches/context-reduction/out}
end=$(( $(date +%s) + hours * 3600 ))
while [ "$(date +%s)" -lt "$end" ]; do
  # Only the trial's own claudish log: the launcher execs claudish, so the log
  # name ends with the launcher pid that also ends the launch folder name.
  # Other claudish_*.log files there come from tests the agent runs in the
  # workspace, whose ./logs is a link to this folder.
  # The session's log can sit in another launch folder's debug: the trial's
  # first launch (claude plugin ...) makes ./logs, and the session reuses it.
  # So a log counts when its pid is the pid of ANY new launch folder.
  pids=" $(find "$out" -maxdepth 1 -name '*launch-*' -newer "$marker" 2>/dev/null | sed 's/.*-//' | tr '\n' ' ')"
  for l in $(find "$out" -maxdepth 3 -path '*launch-*/debug/claudish_*.log' -newer "$marker" 2>/dev/null); do
    pid=${l##*_}; pid=${pid%.log}
    case "$pids" in *" $pid "*) ;; *) continue ;; esac
    # Only claudish's own lines count: each starts with "[<ISO time>] " and the
    # tag follows at once. A request or response body (an SSE "data:" line, a
    # dumped JSON body) is logged on lines without that prefix, and the
    # model's own text can hold "[Fallback]" or a URL.
    ts='^\[[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9:.]+Z\] '
    hit=$(grep -naE "$ts"'\[Fallback\] |'"$ts"'(\[[A-Za-z-]+\] )?Calling API: https?://openrouter\.ai/' "$l" | head -1)
    if [ -z "$hit" ] && [ -n "$allowed" ]; then
      hit=$(grep -naE "$ts"'(\[[A-Za-z-]+\] )?Calling API: https?://' "$l" | grep -vE "$ts"'\[compaction\] ' | grep -vF "://$allowed/" | head -1)
    fi
    if [ -n "$hit" ]; then
      if [ -n "$prefix" ]; then
        touch "$prefix.stop"
        pkill -f "run-trials.sh .*$prefix" 2>/dev/null
        pkill -f "madbench .*--report-json $prefix-t" 2>/dev/null
        echo "HOP-VIOLATION-STOPPED $prefix"
      fi
      echo "HOP-VIOLATION $l"
      echo "$hit" | cut -c1-300
      exit 2
    fi
  done
  sleep 3
done
echo "HOP-GUARD-EXPIRED"
