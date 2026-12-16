#!/bin/sh
# long-session-xl only: proves the bun shim is live in the trial. Claude Code
# runs the shim's env file (CLAUDE_ENV_FILE) before its first Bash command, and
# that file writes "bun-shim: active" into the trial's launch.log once.
#
# Prints SHIM-ACTIVE and exits 0 when the line appears. If the transcript
# copies show a Bash tool call and 60 s pass with no such line, the shim did
# not reach Claude Code: it stops the trial the standing way (<prefix>.stop,
# then the loop shell, then madbench, matched by the prefix) and prints
# SHIM-INACTIVE-STOPPED.
#
#   shim-guard.sh <marker file> <report prefix> <transcript copy prefix> [max seconds]
set -u
marker=$1; prefix=$2; tcopy=$3; max=${4:-3600}
out=${SHIM_GUARD_OUT:-/Users/jack/mag/claudish/.claude/worktrees/mtl-346-bench/ai-docs/benches/context-reduction/out}
start=$(date +%s); first_bash=""
while [ $(( $(date +%s) - start )) -lt "$max" ]; do
  for l in $(find "$out" -maxdepth 2 -path '*launch-*/launch.log' -newer "$marker" 2>/dev/null); do
    if grep -q '^bun-shim: active' "$l"; then
      echo "SHIM-ACTIVE $(grep -m1 '^bun-shim: active' "$l") in $l"
      exit 0
    fi
  done
  if [ -z "$first_bash" ]; then
    for f in "$tcopy".jsonl "$tcopy".agent-*.jsonl; do
      [ -f "$f" ] || continue
      if jq -e 'select(.type=="assistant") | .message.content[]? | select(.type=="tool_use" and .name=="Bash")' "$f" >/dev/null 2>&1; then
        first_bash=$(date +%s); echo "BASH-SEEN $(date '+%H:%M:%S') in ${f##*/}"; break
      fi
    done
  elif [ $(( $(date +%s) - first_bash )) -ge 60 ]; then
    touch "$prefix.stop"
    pkill -f "run-trials.sh .*$prefix" 2>/dev/null
    pkill -f "madbench .*--report-json $prefix-t" 2>/dev/null
    echo "SHIM-INACTIVE-STOPPED $prefix: a Bash call ran and no 'bun-shim: active' line appeared in 60 s"
    exit 2
  fi
  sleep 5
done
echo "SHIM-GUARD-EXPIRED no Bash call seen in $max s"
