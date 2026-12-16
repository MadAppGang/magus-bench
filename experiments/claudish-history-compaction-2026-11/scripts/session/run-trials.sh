#!/bin/sh
# Runs madbench once per trial, with the login-lifetime gate before each call.
#
#   run-trials.sh <min-minutes> <report-prefix> "<trial numbers>" <madbench args...>
#
# Each trial writes <report-prefix>-t<N>.json. If the host login has fewer
# than <min-minutes> left, the script prints "GATE-SHORT trial N remaining M"
# and stops before that trial; the caller waits for the refresh and restarts
# with the trials that are left. madbench's output goes to the terminal as is.
set -u
here=$(cd "$(dirname "$0")" && pwd)
min=$1; prefix=$2; trials=$3; shift 3
#
# To stop the run, create <report-prefix>.stop BEFORE killing madbench: a
# killed madbench still writes its report and exits 1, so the exit code
# cannot tell a stop from an error. The loop prints "STOPPED" and exits 4.
#
# Token mode: with BENCH_TOKEN_FILE set to a long-lived Claude Code token
# (claude setup-token), the gate is that the file exists with mode 600 and
# that token-check.ts passed on it (<file>.ok newer than the file), not the
# keychain login's lifetime. The token is read from the file into madbench's
# environment as CLAUDE_CODE_OAUTH_TOKEN only; madbench forwards that name to
# the agent and then does not read the keychain login. Never printed.
# RUN_TRIALS_DRY=1 prints the gate result and runs no madbench.
token=${BENCH_TOKEN_FILE:-}
# Claude Code is pinned: <here>/bin/claude is a byte copy of 2.1.329 (not a
# link, so the updater cannot remove it), first on madbench's PATH. Its
# sha256 must equal BENCH_CLAUDE_SHA256 (default: the 2.1.329 binary), or no
# trial starts.
# BENCH_CLAUDE_DIR names another directory, for the version guard's test.
cdir=${BENCH_CLAUDE_DIR:-$here/bin}
want_sha=${BENCH_CLAUDE_SHA256:-8c1729568b19cdadedd0a978bf692f9f279ef554c8a333c4e132b94fd8725550}
got_sha=$(shasum -a 256 "$cdir/claude" 2>/dev/null | cut -d' ' -f1)
if [ -z "${BENCH_CLAUDE_DIR:-}" ] && [ "$got_sha" != "$want_sha" ]; then
  echo "CLAUDE-PIN-REFUSED $cdir/claude sha256 ${got_sha:-missing}, need $want_sha"
  exit 6
fi
echo "CLAUDE-PIN-OK $cdir/claude sha256 $got_sha"
# madbench and magmux are pinned copies too (tool-pin.sh).
sh "$here/tool-pin.sh" "$here/bin" || exit 6
# The user's real ~/.local/bin is left off madbench's PATH: the sandbox no
# longer shares it, and no trial tool resolves there (node and npx come from
# /opt/homebrew/bin, bun from ~/.bun/bin).
PATH=$(printf '%s' "$PATH" | tr ':' '\n' | grep -vx "$HOME/.local/bin" | paste -sd: -)
for n in $trials; do
  if [ -f "$prefix.stop" ]; then
    echo "STOPPED before trial $n ($prefix.stop exists)"
    exit 4
  fi
  if [ -n "$token" ]; then
    mode=$(stat -f '%Lp' "$token" 2>/dev/null)
    if [ ! -f "$token" ] || [ "$mode" != 600 ]; then
      echo "GATE-TOKEN-MISSING trial $n (file absent or mode ${mode:-none}, need 600)"
      exit 3
    fi
    if [ ! "$token.ok" -nt "$token" ]; then
      echo "GATE-TOKEN-UNCHECKED trial $n (run token-check.ts on the file first)"
      exit 3
    fi
    echo "GATE-OK trial $n token file mode 600, checked $(cat "$token.ok") at $(date '+%H:%M:%S')"
  else
    r=$("$here/login-gate/login-gate" | sed -n 's/^remaining_minutes=//p')
    if [ -z "$r" ] || [ "$r" -lt "$min" ]; then
      echo "GATE-SHORT trial $n remaining ${r:-absent}"
      exit 3
    fi
    echo "GATE-OK trial $n remaining $r (need $min) at $(date '+%H:%M:%S')"
  fi
  if [ "${RUN_TRIALS_DRY:-}" = 1 ]; then
    echo "DRY trial $n: madbench not run"
    # The arguments the real run would pass, one per line, so a dry run shows
    # the experiment, Scenario, variant and parameters it was given.
    for a in "$@"; do echo "DRY-ARG $a"; done
    continue
  fi
  if [ -n "$token" ]; then
    # Under the bench's use_subscription: required, madbench reads the keychain
    # login and its token replaces a supplied one (subscription.go,
    # consultHostLogin returns true, hostLoginEnv sets CLAUDE_CODE_OAUTH_TOKEN).
    # optional with a supplied token never reads the login. optional does not
    # mask a key for a wrapper binary, so ANTHROPIC_API_KEY is empty, which
    # madbench treats as absent.
    ANTHROPIC_API_KEY= CLAUDE_CODE_OAUTH_TOKEN=$(cat "$token") PATH=$cdir:$here/bin:/opt/homebrew/bin:$PATH madbench "$@" --use-subscription optional --trials 1 --concurrency 1 --report-json "$prefix-t$n.json"
  else
    PATH=$cdir:$here/bin:/opt/homebrew/bin:$PATH madbench "$@" --trials 1 --concurrency 1 --report-json "$prefix-t$n.json"
  fi
  echo "TRIAL-DONE $n exit $?"
done
echo "TRIALS-ALL-DONE"
