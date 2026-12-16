// Builds round4-trials.csv: one row per round 4 attempt, counted or excluded.
//   bun round4-trials.ts <session dir>
// Input: round4-attempts.tsv (one hand-written line per attempt; excluded
// attempts carry their recorded spend there) and, for counted attempts, the
// report json, the claudish log and history-readout.ts.
// madbench_version: from dated readings (the reports do not record it); see
// madbenchAt.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, realpathSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const S = process.argv[2]!;
const W = "/Users/jack/mag/claudish/.claude/worktrees/mtl-346-bench";
const O = join(W, "ai-docs/benches/context-reduction/out");
const readout = join(W, "ai-docs/benches/context-reduction/tools/cases-readout/history-readout.ts");

// The version by start time (local), from dated readings, never from the binary
// installed now. Between the 0.59.0 readings of 21 and 24 Nov the version is
// inferred; 0.59.1 replaced it on 24 Nov at 13:48:26 (install folder birth time).
// From the first D4 attempt on (10 Dec 10:49:34), every launch file records
// "TOOL-PIN-OK madbench 0.66.0 sha256 d69a2de6…" from tool-pin.sh, which refuses
// a launch on any other copy: a per-attempt reading, not an inference.
function madbenchAt(start: string): string {
  if (start >= "2026-12-10 10:49:34") return "0.66.0";
  if (start >= "2026-11-24 13:48:26") return "0.59.1";
  if (start >= "2026-11-21 09:25:01" && start <= "2026-11-24 09:42:15") return "0.59.0";
  return "unknown";
}

const cellOf = (report: string) =>
  report.includes("-baseline-") ? "baseline" : report.includes("-cost-") ? "bundle" : report.includes("-only-") ? "history-only" : "unknown";
const trialOf = (report: string) => Number(report.match(/-t(\d+)$/)?.[1] ?? 0);
const csv = (v: unknown) => {
  const s = String(v ?? "");
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const mainLog = (folder: string) => {
  const d = join(O, folder, "debug");
  const logs = readdirSync(d).filter((f) => f.endsWith(".log")).map((f) => join(d, f));
  return logs.sort((a, b) => statSync(b).size - statSync(a).size)[0]!;
};
const ccVersion = (report: string, attempt: string) => {
  for (const f of [`${report}-${attempt}.version`, `${report}.version`]) {
    const p = join(S, f);
    if (existsSync(p)) return readFileSync(p, "utf-8").match(/VERSION-OK (\S+)/)?.[1] ?? "";
  }
  return "";
};

const header = [
  "cell", "trial", "attempt", "counted", "reason", "start", "date", "block", "load1", "build",
  "madbench_version", "claude_code_version", "cost_total", "haiku_cost", "requests",
  "cc_compactions", "swaps", "holds", "compressed_outputs", "max_input", "grade",
  "graded_passed", "graded_failed", "failing_tests", "launch_folder",
];
const rows: string[] = [header.join(",")];
for (const line of readFileSync(join(S, "round4-attempts.tsv"), "utf-8").split("\n")) {
  if (!line.trim() || line.startsWith("#")) continue;
  const f = line.split("\t");
  const [report, attempt, counted, reason, start, load1, build, block, folder] = f;
  const r: Record<string, unknown> = {
    cell: cellOf(report!), trial: trialOf(report!), attempt, counted, reason, start, date: start!.slice(0, 10), block, load1, build,
    madbench_version: madbenchAt(start!),
    claude_code_version: ccVersion(report!, attempt!),
    launch_folder: folder ?? "",
  };
  if (counted === "yes") {
    const log = mainLog(folder!);
    const out = execFileSync("bun", [readout, `${join(S, report!)}.json=${log}`]).toString();
    const m = (re: RegExp) => out.match(re)?.[1] ?? "";
    r.cost_total = m(/recomputed=\$([0-9.]+)/);
    r.haiku_cost = m(/haiku \$([0-9.]+)\)/);
    r.requests = m(/ requests=(\d+)/);
    r.cc_compactions = m(/cc_compactions=(\d+)/);
    r.swaps = m(/\(swap (\d+), hold \d+\)/);
    r.holds = m(/\(swap \d+, hold (\d+)\)/);
    r.max_input = m(/max_input=(\d+)/);
    if (!r.claude_code_version) r.claude_code_version = m(/claude_code=(\S+)/);
    const ids = new Set(readFileSync(log, "utf-8").match(/tool output toolu_\w+: \d+ -> \d+ characters/g)?.map((s: string) => s.split(":")[0]) ?? []);
    r.compressed_outputs = ids.size;
    const rep = JSON.parse(readFileSync(`${join(S, report!)}.json`, "utf-8")).results[0];
    r.grade = rep.status;
    for (const c of rep.checks ?? []) {
      const e = c.result?.evidence;
      if (e?.passed === undefined) continue;
      r.graded_passed = e.passed;
      r.graded_failed = e.failed;
      const names = new Set((String(e.tail ?? "").match(/\(fail\) [^\n]*/g) ?? []).map((s) => s.replace(/^\(fail\) /, "").replace(/ \[[0-9.]+m?s\]$/, "")));
      r.failing_tests = [...names].join(" | ");
    }
  } else {
    [r.cost_total, r.haiku_cost, r.requests, r.cc_compactions, r.swaps, r.holds, r.max_input] = f.slice(9, 16);
    r.grade = "not graded";
  }
  rows.push(header.map((h) => csv(r[h])).join(","));
}
writeFileSync(join(S, "round4-trials.csv"), `${rows.join("\n")}\n`);
console.log(`ROUND4-TRIALS rows=${rows.length - 1}`);
