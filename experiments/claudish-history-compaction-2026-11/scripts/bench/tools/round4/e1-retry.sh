#!/bin/sh
# Relaunches one trial while Claude Code takes pieces of the typed prompt as
# pastes: a start that the paste guard stops (PROMPT-SHORT-STOPPED or
# PASTE-START-STOPPED) is retried after 30 s, up to 5 attempts in all.
#
#   e1-retry.sh <first attempt number> <e1-attempt.sh arguments, with the tag
#               argument written as TAG>
#
# Env as for e1-attempt.sh (E1_EXPERIMENT, E1_SCENARIO, E1_MODEL, ...).
# For each start it prints one line to stdout and appends it to
# <prefix>-t<n>.starts:
#   START <tag> <time> load1=<1-min load> result=<ok|wrapped|other:<code>>
#         wrappers=<n|unknown> requests=<n> streamed=<n>
# requests and streamed count only a stopped start (start overhead).
# Exit: 0 started, 6 five wrapped starts, else e1-attempt.sh's code.
set -u
S=$(cd "$(dirname "$0")" && pwd)
first=$1; shift
kind=$1; prefix=$2; n=$3
k=$first
last=$((first + 4))
while [ "$k" -le "$last" ]; do
  tag=a$k
  args=""
  for x in "$@"; do [ "$x" = TAG ] && x=$tag; args="$args '$x'"; done
  load1=$(sysctl -n vm.loadavg | awk '{print $2}')
  at=$(date '+%H:%M:%S')
  out="$prefix-t$n-$tag.attempt.out"
  eval "sh \"$S/e1-attempt.sh\" $args" > "$out" 2>&1
  code=$?
  cat "$out"
  if grep -q 'PROMPT-SHORT-STOPPED\|PASTE-START-STOPPED' "$out"; then
    f="$prefix-t$n-$tag.first.txt"
    if [ -f "$f" ]; then w=$(grep -o '<pasted_content id=' "$f" | wc -l | tr -d ' '); else w=unknown; fi
    log=$(sed -n 's/^PROMPT-SHORT-STOPPED \([^ ]*\) .*/\1/p; s/^PASTE-START-STOPPED \([^ ]*\).*/\1/p' "$out" | head -1)
    req=0; str=0
    if [ -n "$log" ] && [ -f "$log" ]; then
      req=$(grep -c '\[RequestMeta\]' "$log"); str=$(grep -c 'Streaming response detected' "$log")
    fi
    line="START $tag $at load1=$load1 result=wrapped wrappers=$w requests=$req streamed=$str"
    echo "$line"; echo "$line" >> "$prefix-t$n.starts"
    k=$((k + 1))
    # RETRY_PAUSE: tests only.
    [ "$k" -le "$last" ] && sleep "${RETRY_PAUSE:-30}"
    continue
  fi
  if [ "$code" = 0 ]; then r=ok; else r=other:$code; fi
  line="START $tag $at load1=$load1 result=$r"
  echo "$line"; echo "$line" >> "$prefix-t$n.starts"
  exit "$code"
done
echo "RETRY-EXHAUSTED $kind t$n: 5 wrapped starts (a$first..a$last)"
exit 6
