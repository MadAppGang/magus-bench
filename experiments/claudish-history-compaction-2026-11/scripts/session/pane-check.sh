#!/bin/sh
# Checks that a herdr pane can take a trial's madbench command: it must exist
# now and run no agent (a pane with an agent is another session's, and typed
# text would reach that agent). Answers within seconds.
#
#   pane-check.sh <pane id>
# Prints PANE-OK <id> and exits 0, or PANE-REFUSED <id> <reason> and exits 7.
set -u
pane=${1:-}
if [ -z "$pane" ]; then
  echo "PANE-REFUSED - no pane id given (set START_WATCH_PANE)"
  exit 7
fi
out=$(herdr pane get "$pane" 2>&1)
verdict=$(printf '%s' "$out" | bun -e '
  const t = await Bun.stdin.text();
  let j; try { j = JSON.parse(t); } catch { console.log("unreadable herdr reply"); process.exit(0); }
  if (j.error) { console.log(`${j.error.code}: ${j.error.message}`); process.exit(0); }
  const p = j.result?.pane;
  if (!p) { console.log("no pane in the herdr reply"); process.exit(0); }
  if (p.agent) { console.log(`the pane runs an agent (${p.agent}, ${p.agent_status})`); process.exit(0); }
  console.log("ok");
' 2>&1)
if [ "$verdict" != "ok" ]; then
  echo "PANE-REFUSED $pane $verdict"
  exit 7
fi
echo "PANE-OK $pane"
