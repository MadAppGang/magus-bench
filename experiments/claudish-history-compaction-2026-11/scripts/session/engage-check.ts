// Checks that the agent starts the task after its first prompt. It reads
// Claude Code's transcript in the trial's sandbox and judges the 60 s after
// the first assistant record, by the records' own timestamps:
//   - a tool call                           -> ENGAGED-OK (tool name)
//   - text with a question, no tool call    -> ENGAGE-STOPPED (asks what to do)
//   - text with no question, no tool call   -> ENGAGED-TEXT (stated the task;
//                                              the text start is printed)
//   - no assistant text or tool call        -> ENGAGE-STOPPED (ignored it)
// A stop follows the standing order: <prefix>.stop, then the run-trials loop
// shell, then madbench, matched only by patterns that hold the report prefix.
//
//   bun engage-check.ts <launch prefix> <marker file> <report prefix> <seconds> [window s]
import { existsSync, readdirSync, statSync } from "node:fs";

const [kind, marker, prefix, secsArg, windowArg] = process.argv.slice(2);
const out = process.env.ENGAGE_OUT ?? "/Users/jack/mag/claudish/.claude/worktrees/mtl-346-bench/ai-docs/benches/context-reduction/out";
const windowMs = Number(windowArg ?? 60) * 1000;
const deadline = Date.now() + Number(secsArg) * 1000;
const markerTime = statSync(marker).mtimeMs;

function stop(line: string): never {
  Bun.spawnSync(["touch", `${prefix}.stop`]);
  Bun.spawnSync(["pkill", "-f", `run-trials.sh .*${prefix}`]);
  Bun.spawnSync(["pkill", "-f", `madbench .*--report-json ${prefix}-t`]);
  console.log(line);
  process.exit(2);
}

// The newest launch folder of this kind, after the marker, whose launcher
// saw no API key (the trial's own launch), and the transcript under its sandbox.
async function transcript(): Promise<string | undefined> {
  const dirs = readdirSync(out)
    .filter((d) => d.startsWith(`${kind}-`) && statSync(`${out}/${d}`).mtimeMs > markerTime)
    .sort();
  let cwd: string | undefined;
  for (const d of dirs) {
    const f = `${out}/${d}/launch.log`;
    if (!existsSync(f)) continue;
    const t = await Bun.file(f).text();
    if (!t.includes("entries in the launcher environment: 0")) continue;
    cwd = t.match(/^launch: cwd (.+)$/m)?.[1] ?? cwd;
  }
  if (!cwd) return undefined;
  const projects = `${cwd.replace(/\/work$/, "")}/home/.claude/projects`;
  if (!existsSync(projects)) return undefined;
  // The session's own transcript, never a test child's (see session-transcript.sh).
  const r = Bun.spawnSync(["sh", `${import.meta.dir}/session-transcript.sh`, projects]);
  const path = r.stdout.toString().trim();
  return path || undefined;
}

while (Date.now() < deadline) {
  // Another guard stopped the trial: nothing is left to judge.
  if (existsSync(`${prefix}.stop`)) {
    console.log("ENGAGE-NOT-JUDGED the trial was stopped by another guard");
    process.exit(4);
  }
  const tr = await transcript();
  if (tr) {
    const recs = (await Bun.file(tr).text())
      .split("\n")
      .flatMap((l) => {
        try {
          return [JSON.parse(l)];
        } catch {
          return [];
        }
      })
      .filter((r) => r.type === "assistant" && r.timestamp);
    if (recs.length > 0) {
      const t0 = Date.parse(recs[0].timestamp);
      const inWindow = recs.filter((r) => Date.parse(r.timestamp) <= t0 + windowMs);
      const blocks = inWindow.flatMap((r) => (Array.isArray(r.message?.content) ? r.message.content : []));
      const tool = blocks.find((b: any) => b?.type === "tool_use");
      const text = blocks
        .filter((b: any) => b?.type === "text")
        .map((b: any) => String(b.text))
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();
      if (tool) {
        const at = inWindow.find((r) => Array.isArray(r.message?.content) && r.message.content.includes(tool));
        const after = Math.round((Date.parse(at.timestamp) - t0) / 1000);
        console.log(`ENGAGED-OK first tool ${tool.name} ${after} s after the first assistant record`);
        process.exit(0);
      }
      // Judge text only once the window is over, so a tool call that follows
      // the text inside the window still counts.
      const windowOver = Date.now() > t0 + windowMs + 5000 || recs.some((r) => Date.parse(r.timestamp) > t0 + windowMs);
      if (windowOver) {
        if (text && text.includes("?")) stop(`ENGAGE-STOPPED asks, no tool call in ${windowMs / 1000} s: ${text.slice(0, 200)}`);
        if (text) {
          console.log(`ENGAGED-TEXT no tool call in ${windowMs / 1000} s, stated: ${text.slice(0, 200)}`);
          process.exit(0);
        }
        stop(`ENGAGE-STOPPED no text and no tool call in ${windowMs / 1000} s after the first assistant record`);
      }
    }
  }
  await Bun.sleep(2000);
}
console.log("ENGAGE-CHECK-TIMEOUT no assistant record");
process.exit(1);
