#!/bin/sh
# Stops a trial whose typed task or follow-up reached Claude Code incomplete.
# Typed delivery once lost one 1022-byte piece from the middle of a prompt;
# the delivery check (typed vs pasted) cannot see that. Every few seconds,
# turn-check.ts compares each user turn in the session's transcript with the
# bench file's text for that turn; the first difference stops the trial the
# standing way: <prefix>.stop first, then the loop shell, then madbench.
#
#   turn-guard.sh <launch kind> <marker file> <report prefix> <scenario> <hours>
#
# Ends with TURN-SHORT-STOPPED, TURN-GUARD-DONE (the trial's madbench is gone),
# or TURN-GUARD-EXPIRED. While the trial's madbench lives, a transcript that
# is not found (not written yet, or a wrong path) keeps the guard waiting, and
# after 120 s without one it prints TURN-GUARD-NO-TRANSCRIPT once, so a guard
# that sees nothing is never silent.
set -u
kind=$1; marker=$2; prefix=$3; scenario=$4; hours=$5
S=$(dirname "$0")
Y=${TURN_GUARD_YAML:-/Users/jack/mag/claudish/.claude/worktrees/mtl-346-bench/ai-docs/benches/context-reduction/cases/madbench.yaml}
out=${TURN_GUARD_OUT:-/Users/jack/mag/claudish/.claude/worktrees/mtl-346-bench/ai-docs/benches/context-reduction/out}
wait_secs=${TURN_GUARD_WAIT:-120}
end=$(( $(date +%s) + hours * 3600 ))
tr=""; last=""; seen=0; missing_since=$(date +%s); warned=0
# Only a process NAMED madbench counts. The other guards loop on
# pgrep -f "madbench .*--report-json <prefix>-t", and while one of those pgrep
# processes runs, its own command line matches that pattern: counted as
# madbench, it ended this guard the second a trial started.
alive() {
  for p in $(pgrep -x madbench); do
    ps -o args= -p "$p" 2>/dev/null | grep -qF -- "--report-json $prefix-t" && return 0
  done
  return 1
}
while [ "$(date +%s)" -lt "$end" ]; do
  alive && seen=1
  # The trial's madbench is gone: nothing is left to stop. madbench removes the
  # sandbox when the trial ends, transcript included, so this is checked first.
  if [ $seen = 1 ] && ! alive; then echo "TURN-GUARD-DONE"; exit 0; fi
  if [ -z "$tr" ]; then
    d=""
    for x in $(find "$out" -maxdepth 1 -name "$kind-*" -newer "$marker" | sort); do
      grep -q 'entries in the launcher environment: 0' "$x/launch.log" 2>/dev/null && d=$x
    done
    cwd=""; [ -n "$d" ] && cwd=$(grep -m1 '^launch: cwd ' "$d/launch.log" 2>/dev/null | cut -d' ' -f3-)
    [ -n "$cwd" ] && tr=$(sh "$S/session-transcript.sh" "$(dirname "$cwd")/home/.claude/projects")
    [ -n "$tr" ] && echo "TRANSCRIPT $tr"
  fi
  if [ -n "$tr" ] && [ -f "$tr" ]; then
    missing_since=$(date +%s)
    r=$(bun "$S/turn-check.ts" "$Y" "$scenario" "$tr" 2>&1)
    case "$r" in
      *TURN-SHORT*)
        touch "$prefix.stop"
        pkill -f "run-trials.sh .*$prefix" 2>/dev/null
        pkill -f "madbench .*--report-json $prefix-t" 2>/dev/null
        echo "TURN-SHORT-STOPPED $prefix"
        echo "$r"
        exit 2 ;;
      *TURN-CHECK-ERROR*) echo "$r"; exit 3 ;;
      *TURNS-OK*|*TURNS-EXTRA*) ;;
      # Anything else (the file vanished between the test and the read) is
      # treated as a missing transcript on the next pass.
      *) echo "$(date '+%H:%M:%S') TURN-CHECK-UNREADABLE $(echo "$r" | head -1 | cut -c1-160)" ;;
    esac
    case "$r" in *TURNS-*) [ "$r" != "$last" ] && { echo "$(date '+%H:%M:%S') $r"; last=$r; } ;; esac
  elif [ $warned = 0 ] && [ $(( $(date +%s) - missing_since )) -ge "$wait_secs" ]; then
    echo "$(date '+%H:%M:%S') TURN-GUARD-NO-TRANSCRIPT ${tr:-none found} (madbench alive=$seen, waiting)"
    warned=1
  fi
  sleep 5
done
echo "TURN-GUARD-EXPIRED"
