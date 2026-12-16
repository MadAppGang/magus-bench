#!/bin/sh
# Watches one trial's magmux from the host, every 10 s, and signals nothing.
# Per tick it writes to <log>:
#   - the madbench whose --report-json is under <report prefix>, and its pid
#   - that run's socket folder: the mbx-* folder in $TMPDIR or /tmp whose
#     owner.json names that madbench (madbench internal/magmux/orphan.go),
#     whether it still exists, its files, and the recorded magmux pid's state
#   - every process whose command holds "magmux", with its parent pid
#   - the last 3 Bash commands of the agent, from the sandbox transcript
# The trial's launch folder (newest real launch of <launch prefix> after
# <marker>) gives the sandbox root, as in paste-guard.sh.
#
#   magmux-watch.sh <report prefix> <launch prefix> <marker> <log> <hours>
#
# Prints MAGMUX-DIED (the recorded magmux is gone while madbench runs, or the
# socket folder vanished) and keeps ticking for 3 more ticks; ends with
# WATCH-TRIAL-ENDED when that madbench exits, or WATCH-EXPIRED.
set -u
prefix=$1; kind=$2; marker=$3; log=$4; hours=$5
out=/Users/jack/mag/claudish/.claude/worktrees/mtl-346-bench/ai-docs/benches/context-reduction/out
end=$(( $(date +%s) + hours * 3600 ))
seen=0; dir=""; mux=""; died=0; after=0
while [ "$(date +%s)" -lt "$end" ]; do
  now=$(date '+%H:%M:%S')
  mb=$(pgrep -f "madbench .*--report-json $prefix-t" | head -1)
  if [ -z "$mb" ]; then
    if [ "$seen" -eq 1 ]; then echo "$now WATCH-TRIAL-ENDED" | tee -a "$log"; exit 0; fi
    sleep 10; continue
  fi
  seen=1
  {
    echo "== $now madbench $mb"
    if [ -z "$dir" ]; then
      for d in $(find "${TMPDIR:-/tmp}" /tmp -maxdepth 1 -name 'mbx-*' -type d 2>/dev/null); do
        grep -q "\"madbench\":$mb[,}]" "$d/owner.json" 2>/dev/null && dir=$d
      done
    fi
    if [ -n "$dir" ]; then
      [ -z "$mux" ] && mux=$(grep -o '"magmux":[0-9]*' "$dir/owner.json" 2>/dev/null | cut -d: -f2)
      if [ -d "$dir" ]; then dstate="exists: $(ls "$dir" 2>/dev/null | tr '\n' ' ')"; else dstate="GONE"; fi
      if [ -n "$mux" ] && kill -0 "$mux" 2>/dev/null; then mstate="alive"; else mstate="NOT RUNNING"; fi
      echo "socket folder $dir $dstate | recorded magmux ${mux:-?} $mstate"
      if [ "$died" -eq 0 ] && { [ "$dstate" = "GONE" ] || [ "$mstate" = "NOT RUNNING" ]; }; then
        died=1; echo "MAGMUX-DIED at $now (folder: $dstate, magmux: $mstate)"
      fi
    else
      echo "socket folder: not found yet for madbench $mb"
    fi
    echo "magmux processes (pid ppid command):"
    ps -axo pid=,ppid=,command= | grep -i magmux | grep -v -e grep -e magmux-watch | cut -c1-200 | sed 's/^/  /'
    d=""
    for x in $(find "$out" -maxdepth 1 -name "$kind-*" -newer "$marker" | sort); do
      grep -q 'entries in the launcher environment: 0' "$x/launch.log" 2>/dev/null && d=$x
    done
    cwd=""; [ -n "$d" ] && cwd=$(grep -m1 '^launch: cwd ' "$d/launch.log" | cut -d' ' -f3-)
    tr=""; [ -n "$cwd" ] && tr=$(find "$(dirname "$cwd")/home/.claude/projects" -maxdepth 2 -name '*.jsonl' 2>/dev/null | head -1)
    echo "last 3 Bash commands:"
    [ -n "$tr" ] && bun -e '
      const cmds = [];
      for (const line of (await Bun.file(process.argv[1]).text()).split("\n")) {
        let r; try { r = JSON.parse(line); } catch { continue; }
        for (const b of r.message?.content ?? []) if (b?.type === "tool_use" && b.name === "Bash") cmds.push(`${r.timestamp ?? ""} ${String(b.input?.command ?? "").replace(/\s+/g, " ").slice(0, 200)}`);
      }
      for (const c of cmds.slice(-3)) console.log("  " + c);' "$tr" 2>/dev/null
  } >>"$log" 2>&1
  if [ "$died" -eq 1 ]; then
    grep -q "^MAGMUX-DIED" "$log" && [ "$after" -eq 0 ] && echo "MAGMUX-DIED $(grep -m1 '^MAGMUX-DIED' "$log")"
    after=$((after + 1))
    [ "$after" -gt 3 ] && { echo "WATCH-STOPPED-AFTER-DEATH"; exit 2; }
  fi
  sleep 10
done
echo "WATCH-EXPIRED"
