#!/bin/sh
# Stops one trial's guards when the trial ends. Each guard has its own long
# lifetime (hours), so without this they outlive the trial and keep polling.
#
#   guard-reap.sh <guards file> <marker> <end line> [pane] [max hours]
#
# Reads the guard pids at start, waits until <end line> is in the run pane
# (run-trials and madbench have exited) or <max hours> pass, then signals each
# guard pid and that pid's children (find, sleep), by pid only. Every guard and
# every find it runs names <marker> on its command line, so "GUARDS-LEFT n"
# counts the processes whose arguments still hold the marker.
set -u
guards=$1; marker=$2; end=$3; pane=${4:-w9:p8Q}; hours=${5:-6}
pids=$(cat "$guards")
echo "REAP-WAIT guards: $(echo $pids)"
stop=$(( $(date +%s) + hours * 3600 ))
# The trial's report prefix: <guards file> is <prefix>-t<n>.guards.
prefix=${guards%-t*.guards}
while [ "$(date +%s)" -lt "$stop" ]; do
  herdr pane read "$pane" 2>/dev/null | grep -q "^$end\$" && break
  # A stopped trial can lose the end line (the pane's command list dies with
  # it): no loop shell and no madbench of this prefix also means the end.
  if ! pgrep -f "run-trials.sh .*$prefix" >/dev/null && ! pgrep -f "madbench .*--report-json $prefix-t" >/dev/null; then
    echo "REAP-TRIAL-GONE no run-trials or madbench for $prefix"
    break
  fi
  sleep 15
done
echo "REAP-START $(date '+%H:%M:%S')"
for pid in $pids; do
  kids=$(pgrep -P "$pid" 2>/dev/null | tr '\n' ' ')
  kill "$pid" 2>/dev/null && echo "REAP-STOPPED $pid children: ${kids:-none}"
  [ -n "$kids" ] && kill $kids 2>/dev/null
done
sleep 5
# One last check of the real claude link after the link guard is stopped.
sh "$(dirname "$0")/link-guard.sh" 1
echo "CLAUDE-LINK $(readlink /Users/jack/.local/bin/claude)"
# This script's own arguments hold the marker too (and so does each subshell
# it forks), so its lines are left out by name.
left=$(pgrep -fl -- "$marker" | grep -v 'guard-reap\.sh')
n=$(printf '%s' "$left" | grep -c .)
echo "GUARDS-LEFT $n"
[ "$n" -gt 0 ] && printf '%s\n' "$left" | cut -c1-200
exit 0
