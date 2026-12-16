#!/bin/sh
# Watches the newest launch folder of one kind, created after a marker file,
# for the start conditions of a trial. Prints one line per event and exits
# when all are seen, when the pane shows the end marker, or after <seconds>.
#
#   start-watch.sh <launch prefix> <marker file> <end marker> <seconds> <need compaction 0|1>
set -u
#
# With needcomp 1 the start also needs the argv shim's "agent-argv:" lines in
# launch.log. With a report prefix (6th argument), a start not complete 90 s
# after the trial's launch folder appeared is stopped the standing way:
# <report prefix>.stop, then the loop shell, then madbench, matched only by
# patterns that hold the report prefix. It prints GATE-STOPPED.
# The 7th argument sets that wait in seconds (default 90).
prefix=$1; marker=$2; endmark=$3; secs=$4; needcomp=$5; stopprefix=${6:-}; gatesecs=${7:-90}
out=${START_WATCH_OUT:-/Users/jack/mag/claudish/.claude/worktrees/mtl-346-bench/ai-docs/benches/context-reduction/out}
hook=0; glm=0; comp=0; dialog=0; argv=0; gate=0
end=$(( $(date +%s) + secs ))
while [ "$(date +%s)" -lt "$end" ]; do
  d=""
  for x in $(find "$out" -maxdepth 1 -name "$prefix-*" -newer "$marker" | sort); do
    grep -q 'entries in the launcher environment: 0' "$x/launch.log" 2>/dev/null && d=$x
  done
  if [ -n "$d" ]; then
    [ $gate -eq 0 ] && gate=$(( $(date +%s) + gatesecs ))
    if [ $hook -eq 0 ] && grep -q 'agent-env: hook' "$d/launch.log"; then hook=1; echo "HOOK $(grep -m1 'agent-env: hook' "$d/launch.log")"; fi
    if [ $argv -eq 0 ] && grep -q '^agent-argv: ' "$d/launch.log"; then argv=1; grep '^agent-argv: ' "$d/launch.log" | head -3 | cut -c1-200 | sed 's/^/ARGV /'; fi
    grep -q 'argv shim not written' "$d/launch.log" && [ $argv -eq 0 ] && argv=-1
    # The trial's own log ends with the launcher pid; others are the agent's tests.
    # Any new debug folder: the first launch of a trial (claude plugin ...)
    # makes the workspace's ./logs link, so the session's log lands there.
    l=$(find "$out" -maxdepth 3 -path "*/debug/claudish_*_${d##*-}.log" -newer "$marker" 2>/dev/null | head -1)
    if [ -n "$l" ]; then
      # Started means one good answer: by default a GLM answer with status
      # 200, whose first status is shown too, so a start that began with a
      # 429 is visible. START_WATCH_OK names another success line, e.g.
      # '\[Native\] Streaming response' for the native Claude route.
      # Only claudish's own lines ("[<ISO time>] " then the tag) count; a body
      # line can hold the model's text, and that text can name any tag.
      ts='^\[[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9:.]+Z\] '
      if [ $glm -eq 0 ] && [ -n "${START_WATCH_OK:-}" ] && grep -qE "$ts$START_WATCH_OK" "$l"; then glm=1; echo "OK first $(grep -m1 -E "$ts$START_WATCH_OK" "$l" | cut -c1-90) | errors before it: $(sed "/$START_WATCH_OK/q" "$l" | grep -c '"type": "error"')"; fi
      if [ $glm -eq 0 ] && [ -z "${START_WATCH_OK:-}" ] && grep -q '\[GLM\] Response status: 200' "$l"; then glm=1; echo "GLM first $(grep -m1 '\[GLM\] Response status:' "$l" | cut -c1-90) | first 200 $(grep -m1 '\[GLM\] Response status: 200' "$l" | cut -c2-25)"; grep -m1 '\[Wire\] glm@' "$l" | cut -c1-150; fi
      if [ $comp -eq 0 ] && grep -qE "$ts"'\[compaction\]' "$l"; then comp=1; echo "COMPACTION $(grep -m1 -E "$ts"'\[compaction\]' "$l" | cut -c1-160)"; fi
      off=$(grep -m1 -E "$ts"'\[Fallback\] |'"$ts"'(\[[A-Za-z-]+\] )?Calling API: https?://openrouter\.ai/' "$l")
      [ -n "$off" ] && { echo "OFFHOP $off" | cut -c1-200; exit 2; }
    fi
  fi
  pane=$(herdr pane read "${START_WATCH_PANE:-w9:p8Q}" 2>/dev/null)
  if [ $dialog -eq 0 ] && echo "$pane" | grep -qE 'custom API key|Adding a new directory|trust\?'; then dialog=1; echo "DIALOG $(echo "$pane" | grep -m1 -E 'custom API key|Adding a new directory|trust\?')"; fi
  echo "$pane" | grep -q "$endmark" && { echo "END hook=$hook glm=$glm comp=$comp argv=$argv"; exit 0; }
  [ $hook -eq 1 ] && [ $glm -eq 1 ] && { [ "$needcomp" -eq 0 ] || { [ $comp -eq 1 ] && [ $argv -eq 1 ]; }; } && { echo "STARTED-OK"; exit 0; }
  if [ -n "$stopprefix" ] && [ $gate -gt 0 ] && [ "$(date +%s)" -ge $gate ]; then
    touch "$stopprefix.stop"
    pkill -f "run-trials.sh .*$stopprefix" 2>/dev/null
    pkill -f "madbench .*--report-json $stopprefix-t" 2>/dev/null
    echo "GATE-STOPPED $gatesecs s after launch: hook=$hook glm=$glm comp=$comp argv=$argv dialog=$dialog"
    exit 3
  fi
  sleep 2
done
echo "TIMEOUT hook=$hook glm=$glm comp=$comp argv=$argv"
