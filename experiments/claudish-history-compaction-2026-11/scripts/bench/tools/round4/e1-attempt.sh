#!/bin/sh
# One E1 trial attempt in the run pane, with all guards, until the start is
# settled. A stopped start (typed, no engagement, gate) prints its reason and
# leaves the stopped trial's files under <prefix>-t<n>-<tag>.*.
#
#   e1-attempt.sh <variant> <report prefix> <trial n> <tag> <needcomp 0|1> [history max]
#
# Guards keep running after a good start; their pids are in <prefix>-t<n>.guards
# (one per line), so only those processes are stopped later.
set -u
S=/Users/jack/mag/claudish/.claude/worktrees/mtl-346-bench/ai-docs/sessions/context-reduction-bench-20261114-101500-a7c3
variant=$1; prefix=$2; n=$3; tag=$4; needcomp=$5; hmax=${6:-}
marker="$prefix-t$n-$tag.marker"; logs="$prefix-t$n-$tag"
# The end line must be unique per attempt: the pane keeps earlier trials'
# lines in its scrollback, and a tag such as a1 repeats across variants.
end="E1-${prefix##*/}-t$n-$tag-END"
# One trial of this bench at a time. Another project's madbench may run beside
# it; it is printed as OVERLAP for the overlap log, not refused.
if pgrep -f "madbench .*--report-json $prefix-t" >/dev/null; then echo "ATTEMPT-REFUSED a trial of $prefix is live"; exit 5; fi
pgrep -fl 'madbench ' | cut -c1-120 | sed 's/^/OVERLAP /'
[ -f "$prefix.stop" ] && { echo "ATTEMPT-REFUSED $prefix.stop exists"; exit 5; }
# The guards read this trial's transcript copies at transcripts/<name>-t<n>*.
# A copy left there by an earlier attempt that ran to its end would be read as
# this attempt's (shim-guard saw an old Bash call and stopped t5 a6 and a7), so
# such a copy must be set aside (renamed .kept-*) before a launch.
stale=$(ls "$S/transcripts/" 2>/dev/null | grep -E "^${prefix##*/}-t$n\\." | grep -vE "\\.(stopped|kept)-" | head -3 | tr "\n" " ")
[ -n "$stale" ] && { echo "ATTEMPT-REFUSED transcript copies of an earlier attempt at the live path: $stale"; exit 5; }
# madbench and magmux must be the pinned copies, before anything starts.
sh "$S/tool-pin.sh" "$S/bin" || exit 6
# A policy variant needs its own config (history-policy/start.sh refuses a
# trial without one); the baseline takes none.
config=""
case "$variant" in
  history-baseline) ;;
  history-*) config="--param claudish_config=$S/policy-${variant#history-}-config.json"
    [ -f "$S/policy-${variant#history-}-config.json" ] || { echo "ATTEMPT-REFUSED no config file policy-${variant#history-}-config.json"; exit 5; } ;;
esac
# E1_DRY=1: the pane runs run-trials in its dry mode (no madbench), to test
# this script's own paths for free.
dry=""; [ "${E1_DRY:-}" = 1 ] && dry="RUN_TRIALS_DRY=1 "
# E1_CLAUDE_DIR: another directory for run-trials' pinned claude, only to test
# the version guard. E1_CLAUDE_VERSION: the version the guard requires.
cdir=""; [ -n "${E1_CLAUDE_DIR:-}" ] && cdir="BENCH_CLAUDE_DIR=$E1_CLAUDE_DIR "
# The XL runs reuse this script: E1_EXPERIMENT and E1_SCENARIO name another
# experiment file and Scenario, E1_MODEL passes --param model= (unset: the
# bench's default, claude-sonnet-5-5).
experiment=${E1_EXPERIMENT:-/Users/jack/mag/claudish/.claude/worktrees/mtl-346-bench/ai-docs/benches/context-reduction/cases/history-policy.experiment.yaml}
scenario=${E1_SCENARIO:-long-session}
model=""; [ -n "${E1_MODEL:-}" ] && model="--param model=$E1_MODEL"
# The shimmed Scenarios run through experiment files whose variants set
# case_prep themselves (long-session-xl, with the bun shim); a CLI --param
# would override it, so it is passed only for E1's long-session.
shim=0; case "$scenario" in long-session-xl|long-session-natural|long-session-scoped) shim=1 ;; esac
prep="--param case_prep=long-session"; [ "$shim" = 1 ] && prep=""
# The madbench command goes to a herdr pane that must exist now and run no
# agent (pane-check.sh); a missing or busy pane stops the attempt here, before
# the marker and the guards, and herdr's own error reply stops it too.
pane=${START_WATCH_PANE:-}
sh "$S/pane-check.sh" "$pane" || exit 7
touch "$marker"
run_reply=$(herdr pane run "$pane" "clear; S=$S; X=$experiment; B=${E1_BUILD:-/Users/jack/mag/claudish/.claude/worktrees/mtl-346-compaction/packages/cli/claudish-28c75fcf}; ${dry}${cdir}BENCH_TOKEN_FILE=\$S/claude-oauth-token.txt sh \$S/run-trials.sh 151 $prefix '$n' \$X --variant $variant --scenario $scenario $prep --param claudish_build=\$B $config $model; echo $end" 2>&1)
case "$run_reply" in
  *\"error\"*) echo "PANE-RUN-REFUSED $pane $run_reply"; exit 7 ;;
esac
echo "LAUNCHED $variant t$n at $(date '+%H:%M:%S')"
kind=claudish-plain-launch; [ "$needcomp" = 1 ] && kind=claudish-compaction-launch
# The first answer streams only after prompt 1 is in the box, and the prompt
# is typed piece by piece, each piece after the box shows the earlier ones;
# a 3381-character prompt takes more than a minute. The gate allows 600 s from
# the launch folder, and the watch itself lives 900 s so the gate, not the
# watch's own end, decides.
START_WATCH_OK='\[Native\] Streaming response' sh "$S/start-watch.sh" $kind "$marker" "^$end\$" 900 "$needcomp" "$prefix" 600 >"$logs.gate" 2>&1 &
g=$!
# Every E1 trial must arrive the same way; E1_DELIVERY names that way.
# The whole task must arrive: long-session's turn 1 is 3286 characters;
# long-session-xl's and long-session-natural's are 3381 (their test runs name
# their files by path).
chars=3286; [ "$shim" = 1 ] && chars=3381
PASTE_GUARD_CHARS=${E1_PROMPT_CHARS:-$chars} PASTE_GUARD_EXPECT=${E1_DELIVERY:-typed} sh "$S/paste-guard.sh" $kind "$marker" "$prefix" 900 >"$logs.paste" 2>&1 &
p=$!
bun "$S/engage-check.ts" $kind "$marker" "$prefix" 900 60 >"$logs.engage" 2>&1 &
e=$!
# Claude Code must be the pinned version (launch.log's "claude version" line).
sh "$S/version-guard.sh" $kind "$marker" "$prefix" 600 "${E1_CLAUDE_VERSION:-2.1.329}" >"$logs.version" 2>&1 &
v=$!
sh "$S/hop-guard.sh" "$marker" 3 api.anthropic.com "$prefix" >"$logs.hop" 2>&1 &
echo $! >"$prefix-t$n.guards"
# The pinned Claude Code can update itself in the sandbox and point the user's
# real ~/.local/bin/claude into the sandbox; this sets it back every 5 s.
sh "$S/link-guard.sh" 21600 "$marker" >"$logs.link" 2>&1 &
echo $! >>"$prefix-t$n.guards"
sh "$S/magmux-watch.sh" "$prefix" $kind "$marker" "$prefix-t$n-magmux-watch.log" 3 >"$logs.magmux" 2>&1 &
echo $! >>"$prefix-t$n.guards"
sh "$S/transcript-copy.sh" "$prefix" $kind "$marker" "$S/transcripts/${prefix##*/}-t$n" 3 >"$logs.tcopy" 2>&1 &
echo $! >>"$prefix-t$n.guards"
# Every turn must arrive whole, follow-ups included (12 turns on long-session-xl).
sh "$S/turn-guard.sh" $kind "$marker" "$prefix" "$scenario" 5 >"$logs.turns" 2>&1 &
echo $! >>"$prefix-t$n.guards"
if [ "$shim" = 1 ]; then
  # The bun shim must be live in Claude Code: stops the trial if a Bash call
  # ran and no "bun-shim: active" line reached the launch log within 60 s.
  sh "$S/shim-guard.sh" "$marker" "$prefix" "$S/transcripts/${prefix##*/}-t$n" 3600 >"$logs.shim" 2>&1 &
  echo $! >>"$prefix-t$n.guards"
fi
if [ -n "$hmax" ]; then
  # 5.5 h by default: a long-session-xl trial runs up to 5 h (scenario timeout 300m).
  HISTORY_GUARD_USAGE=native sh "$S/history-guard.sh" $kind "$marker" "$prefix" "$hmax" "${HISTORY_GUARD_SECS:-19800}" >"$logs.history" 2>&1 &
  echo $! >>"$prefix-t$n.guards"
fi
# Wait for the three start checks, but stop waiting when the trial's loop has
# ended (its end line is in the pane): madbench then exited, and a guard that
# waits for a session that never started would wait forever.
ended=0
while kill -0 $g 2>/dev/null || kill -0 $p 2>/dev/null || kill -0 $e 2>/dev/null || kill -0 $v 2>/dev/null; do
  if herdr pane read "$pane" 2>/dev/null | grep -q "^$end\$"; then
    sleep 5
    kill $g $p $e $v 2>/dev/null
    ended=1
    break
  fi
  # A guard's stop can kill the pane's command list before its "echo <end>"
  # runs, so the end line is not the only sign: a stop file with no loop shell
  # and no madbench of this prefix left means a stopped start.
  if [ -f "$prefix.stop" ] && ! pgrep -f "run-trials.sh .*$prefix" >/dev/null && ! pgrep -f "madbench .*--report-json $prefix-t" >/dev/null; then
    sleep 5
    kill $g $p $e $v 2>/dev/null
    ended=2
    break
  fi
  sleep 3
done
wait $g $p $e $v 2>/dev/null
for f in version gate paste engage; do echo "== $f"; cut -c1-240 "$logs.$f"; done
if [ $ended = 1 ] && ! grep -q '^ENGAGED' "$logs.engage"; then
  # The loop ended before the session started: a setup fault (provision,
  # config), not a delivery stop. The caller must not retry it blindly.
  for pid in $(cat "$prefix-t$n.guards"); do kill "$pid" 2>/dev/null; done
  [ -f "$prefix-t$n.json" ] && mv "$prefix-t$n.json" "$prefix-t$n-$tag.json"
  [ -f "$prefix-t$n-magmux-watch.log" ] && mv "$prefix-t$n-magmux-watch.log" "$prefix-t$n-$tag-magmux-watch.log"
  rm -f "$prefix.stop"
  echo "ATTEMPT-NO-SESSION $variant t$n ($tag): the trial ended before a session started"
  exit 7
fi
if grep -q '^VERSION-OK' "$logs.version" && grep -q STARTED-OK "$logs.gate" && grep -q PASTE-OK "$logs.paste" && grep -q '^ENGAGED' "$logs.engage"; then
  # The guards have lifetimes of hours; the reaper stops them by pid once the
  # end line is in the pane, and logs GUARDS-LEFT (0 expected).
  nohup sh "$S/guard-reap.sh" "$prefix-t$n.guards" "$marker" "$end" "$pane" >"$logs.reap" 2>&1 &
  echo "ATTEMPT-STARTED $variant t$n (reaper $!)"
  exit 0
fi
# A stopped start: end the long guards, set the trial's files aside.
for pid in $(cat "$prefix-t$n.guards"); do kill "$pid" 2>/dev/null; done
pkill -f "hop-guard.sh $marker" 2>/dev/null
pkill -f "history-guard.sh .* $marker" 2>/dev/null
[ -f "$prefix-t$n.json" ] && mv "$prefix-t$n.json" "$prefix-t$n-$tag.json"
[ -f "$prefix-t$n-magmux-watch.log" ] && mv "$prefix-t$n-magmux-watch.log" "$prefix-t$n-$tag-magmux-watch.log"
find "$S/transcripts" -name "${prefix##*/}-t$n*" -newer "$marker" ! -name '*.stopped-*' -exec mv {} {}.stopped-$tag \;
rm -f "$prefix.stop"
echo "ATTEMPT-STOPPED $variant t$n ($tag)"
exit 3
