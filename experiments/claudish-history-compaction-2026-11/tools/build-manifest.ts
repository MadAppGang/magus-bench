// Writes transcripts/MANIFEST.tsv: the raw record of every counted trial, by
// path, size and sha256. The files are not in the package (about 2 GB); they
// stay in the claudish worktree's gitignored session folder and its bench out/.
//
//   bun build-manifest.ts <trials.csv> <claudish worktree root> <out tsv>
//
// Per counted trial: the madbench report (<report>.json), the main Claude Code
// session transcript and every subagent transcript (transcripts/<report>*.jsonl),
// and every claudish debug log of its launch folder (the largest is the main
// log that history-readout.ts reads).
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [trialsPath, W, outPath] = process.argv.slice(2);
if (!trialsPath || !W || !outPath) throw new Error("usage: bun build-manifest.ts <trials.csv> <worktree root> <out tsv>");
const SREL = "ai-docs/sessions/context-reduction-bench-20261114-101500-a7c3";
const OREL = "ai-docs/benches/context-reduction/out";
const PREFIX: Record<string, string> = { "history-baseline": "baseline", "history-cost": "cost", "history-only": "only" };

const lines = readFileSync(trialsPath, "utf-8").trim().split("\n");
const head = lines[0]!.split(",");
const idx = (k: string) => head.indexOf(k);
const out = ["variant\ttrial\tkind\tpath_in_claudish_worktree\tbytes\tsha256"];
let files = 0;
let bytes = 0;
const add = (v: string, t: string, kind: string, rel: string) => {
  const abs = join(W, rel);
  const st = statSync(abs);
  const sha = createHash("sha256").update(readFileSync(abs)).digest("hex");
  out.push([v, t, kind, rel, st.size, sha].join("\t"));
  files++;
  bytes += st.size;
};
for (const line of lines.slice(1)) {
  // Counted rows carry no quoted field before launch_folder's column (the
  // reason of a counted row is "-"), but failing_tests can; read the first
  // columns and the launch folder (the last column, never quoted).
  const f = line.split(",");
  if (f[idx("counted")] !== "yes") continue;
  const v = f[idx("variant")]!;
  const t = f[idx("trial")]!;
  const folder = f[f.length - 1]!;
  const report = `k-scoped-opus-${PREFIX[v]}-t${t}`;
  add(v, t, "madbench-report", `${SREL}/${report}.json`);
  const tdir = join(W, SREL, "transcripts");
  for (const name of readdirSync(tdir).filter((n) => n === `${report}.jsonl` || (n.startsWith(`${report}.agent-`) && n.endsWith(".jsonl"))).sort()) {
    add(v, t, name === `${report}.jsonl` ? "session-transcript" : "subagent-transcript", `${SREL}/transcripts/${name}`);
  }
  const ddir = join(W, OREL, folder, "debug");
  for (const name of readdirSync(ddir).filter((n) => n.endsWith(".log")).sort()) add(v, t, "claudish-debug-log", `${OREL}/${folder}/debug/${name}`);
}
writeFileSync(outPath, `${out.join("\n")}\n`);
console.log(`MANIFEST files=${files} bytes=${bytes}`);
