#!/bin/sh
# Stops a trial whose task reached the model as a paste. Watches the claudish
# debug log of the newest real launch (launcher env count 0) of one kind,
# created after a marker file. The first user message of the session is the
# first "Last user message" line that holds "<session>"; on a native Claude
# route, whose log holds no prompt text, it is the first user record of Claude
# Code's transcript in the sandbox. If it holds "<pasted_content", the trial
# is stopped the standing way: <prefix>.stop first, then the run-trials loop
# shell, then madbench.
#
#   paste-guard.sh <launch prefix> <marker file> <report prefix> <seconds>
#
# Prints PASTE-OK, PASTE-START-STOPPED, or PASTE-GUARD-TIMEOUT. With
# PASTE_GUARD_EXPECT=pasted, a pasted start is PASTE-OK and a typed start
# prints TYPED-START-STOPPED.
set -u
kind=$1; marker=$2; prefix=$3; secs=$4
out=${PASTE_GUARD_OUT:-/Users/jack/mag/claudish/.claude/worktrees/mtl-346-bench/ai-docs/benches/context-reduction/out}
end=$(( $(date +%s) + secs ))
while [ "$(date +%s)" -lt "$end" ]; do
  d=""
  for x in $(find "$out" -maxdepth 1 -name "$kind-*" -newer "$marker" | sort); do
    grep -q 'entries in the launcher environment: 0' "$x/launch.log" 2>/dev/null && d=$x
  done
  l=""
  # The trial's own log ends with the launcher pid; others are the agent's tests.
  # Any new debug folder: the trial's first launch makes ./logs, the session reuses it.
  [ -n "$d" ] && l=$(find "$out" -maxdepth 3 -path "*/debug/claudish_*_${d##*-}.log" -newer "$marker" 2>/dev/null | head -1)
  first=""
  [ -n "$l" ] && first=$(grep -m1 'Last user message: .*<session>' "$l")
  # A native Claude route logs no prompt text: read the first user record of
  # Claude Code's transcript in the sandbox, <root>/home/.claude/projects,
  # where <root> is the parent of the "launch: cwd" folder.
  if [ -z "$first" ] && [ -n "$d" ]; then
    cwd=$(grep -m1 '^launch: cwd ' "$d/launch.log" 2>/dev/null | cut -d' ' -f3-)
    tr=""
    # The session's own transcript, never a test child's (see session-transcript.sh).
    [ -n "$cwd" ] && tr=$(sh "$(dirname "$0")/session-transcript.sh" "$(dirname "$cwd")/home/.claude/projects")
    [ -n "$tr" ] && first=$(bun -e '
      for (const line of (await Bun.file(process.argv[1]).text()).split("\n")) {
        let r; try { r = JSON.parse(line); } catch { continue; }
        if (r.type !== "user" || r.isMeta) continue;
        const c = r.message?.content;
        const text = typeof c === "string" ? c : Array.isArray(c) ? c.filter((b) => b?.type === "text").map((b) => b.text).join(" ") : "";
        if (text) { console.log("transcript " + process.argv[1] + ": " + text.replace(/\s+/g, " ")); break; }
      }' "$tr" 2>/dev/null)
    # The raw length of the same record, before whitespace is collapsed.
    [ -n "$first" ] && chars=$(bun -e '
      for (const line of (await Bun.file(process.argv[1]).text()).split("\n")) {
        let r; try { r = JSON.parse(line); } catch { continue; }
        if (r.type !== "user" || r.isMeta) continue;
        const c = r.message?.content;
        const text = typeof c === "string" ? c : Array.isArray(c) ? c.filter((b) => b?.type === "text").map((b) => b.text).join(" ") : "";
        if (text) { console.log(text.length); break; }
      }' "$tr" 2>/dev/null)
    # The raw record, kept beside the marker before it is judged: Claude Code
    # drops an unsent record when the trial stops, so this is the only copy.
    [ -n "$first" ] && bun -e '
      for (const line of (await Bun.file(process.argv[1]).text()).split("\n")) {
        let r; try { r = JSON.parse(line); } catch { continue; }
        if (r.type !== "user" || r.isMeta) continue;
        const c = r.message?.content;
        const text = typeof c === "string" ? c : Array.isArray(c) ? c.filter((b) => b?.type === "text").map((b) => b.text).join(" ") : "";
        if (text) { await Bun.write(process.argv[2], text); await Bun.write(process.argv[2] + ".record.json", line); break; }
      }' "$tr" "${marker%.marker}.first.txt" 2>/dev/null
  fi
  # PASTE_GUARD_CHARS: the task's exact length. Typed delivery has lost one
  # 1022-byte piece from the middle of the prompt, which no delivery check
  # sees; a prompt of any other length is stopped as SHORT.
  if [ -n "$first" ] && [ -n "${PASTE_GUARD_CHARS:-}" ] && [ "${chars:-}" != "$PASTE_GUARD_CHARS" ]; then
    touch "$prefix.stop"
    pkill -f "run-trials.sh .*$prefix" 2>/dev/null
    pkill -f "madbench .*--report-json $prefix-t" 2>/dev/null
    echo "PROMPT-SHORT-STOPPED ${l:-$d} chars ${chars:-unknown} of $PASTE_GUARD_CHARS"
    exit 2
  fi
  if [ -n "$first" ]; then
    # PASTE_GUARD_EXPECT=pasted inverts the rule: a case whose long prompt
    # reaches Claude Code as a paste on every run (as a user's paste would)
    # needs every trial to arrive the same way, so a TYPED start is the stop.
    expect=${PASTE_GUARD_EXPECT:-typed}
    case "$first" in *'<pasted_content'*) got=pasted ;; *) got=typed ;; esac
    if [ "$got" = "$expect" ]; then
      echo "PASTE-OK delivery $got $(echo "$first" | cut -c1-160)"
      exit 0
    fi
    # Only this trial's processes: the loop shell that names the report
    # prefix, and the madbench whose --report-json is under it. Other
    # projects run madbench on this host too; never match by name alone.
    touch "$prefix.stop"
    pkill -f "run-trials.sh .*$prefix" 2>/dev/null
    pkill -f "madbench .*--report-json $prefix-t" 2>/dev/null
    if [ "$got" = pasted ]; then echo "PASTE-START-STOPPED ${l:-$d}"; else echo "TYPED-START-STOPPED ${l:-$d}"; fi
    # The transcript path is ~200 characters: print it apart from the
    # text, then the start of the text and the text around the match.
    case "$first" in
      'transcript '*) echo "source: ${first%%: *}"; text=${first#*: } ;;
      *) echo "source: claudish log"; text=$first ;;
    esac
    echo "text start: $(printf '%s' "$text" | cut -c1-200)"
    [ "$got" = pasted ] && echo "at match: $(printf '%s' "$text" | grep -o '.\{0,80\}<pasted_content.\{0,120\}' | head -1)"
    exit 2
  fi
  sleep 1
done
echo "PASTE-GUARD-TIMEOUT"
exit 1
