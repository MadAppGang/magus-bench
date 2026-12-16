#!/bin/sh
# Stops a trial whose Claude Code is not the pinned version. Reads the
# "launch: claude version <v> (Claude Code)" line of every launch folder of
# one kind created after a marker file. Any other version stops the trial the
# standing way: <prefix>.stop first, then the run-trials loop shell, then
# madbench, matched only by patterns that hold the prefix.
#
#   version-guard.sh <launch prefix> <marker file> <report prefix> <seconds> [version]
#
# Prints VERSION-OK <v>, VERSION-STOPPED <v> <launch folder>, or
# VERSION-GUARD-TIMEOUT. The version defaults to 2.1.326.
set -u
kind=$1; marker=$2; prefix=$3; secs=$4; want=${5:-2.1.326}
out=${VERSION_GUARD_OUT:-/Users/jack/mag/claudish/.claude/worktrees/mtl-346-bench/ai-docs/benches/context-reduction/out}
end=$(( $(date +%s) + secs ))
while [ "$(date +%s)" -lt "$end" ]; do
  ok=""
  for x in $(find "$out" -maxdepth 1 -name "$kind-*" -newer "$marker" | sort); do
    v=$(sed -n 's/^launch: claude version \([^ ]*\) .*/\1/p' "$x/launch.log" 2>/dev/null | head -1)
    [ -n "$v" ] || continue
    if [ "$v" != "$want" ]; then
      touch "$prefix.stop"
      pkill -f "run-trials.sh .*$prefix" 2>/dev/null
      pkill -f "madbench .*--report-json $prefix-t" 2>/dev/null
      echo "VERSION-STOPPED $v (need $want) $x"
      exit 2
    fi
    ok=$v
  done
  [ -n "$ok" ] && { echo "VERSION-OK $ok"; exit 0; }
  sleep 1
done
echo "VERSION-GUARD-TIMEOUT"
exit 1
