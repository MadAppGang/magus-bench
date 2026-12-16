// Writes PACKAGE-MANIFEST.tsv: every file of this package with its size, sha256
// and origin (the claudish path and commit it was copied from, or "written for
// this package").
//
//   bun tools/package-manifest.ts <package root> <claudish commit of the copies>
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";

const [root, commit] = process.argv.slice(2);
if (!root || !commit) throw new Error("usage: bun package-manifest.ts <package root> <claudish commit>");
const SESSION = "ai-docs/sessions/context-reduction-bench-20261114-101500-a7c3";
const BENCH = "ai-docs/benches/context-reduction";
const SELF = "PACKAGE-MANIFEST.tsv";

function origin(p: string): string {
  if (p.startsWith("record/")) return `claudish ${commit}: ${BENCH}/round4-record/${p.slice(7)} (byte copy)`;
  if (p.startsWith("scripts/bench/")) return `claudish ${commit}: ${BENCH}/${p.slice(14)} (byte copy)`;
  if (p.startsWith("scripts/session/")) return `claudish worktree, untracked: ${SESSION}/${p.slice(16)} (byte copy, 2026-12-14)`;
  if (p.startsWith("scripts/closeout/")) return "the bench session's scratchpad, untracked (byte copy; skant-binary-safe.sh is the fixed version of 2026-12-14)";
  if (p === "scripts/tool-pins.tsv") return `claudish worktree, untracked: ${SESSION}/bin/tool-pins.tsv (equal to ${BENCH}/tools/round4/tool-pins.tsv at ${commit})`;
  if (p === "variants/history-cost/claudish-config.json") return `claudish worktree, untracked: ${SESSION}/policy-cost-config.json, API key redacted`;
  if (p === "variants/history-only/claudish-config.json") return `claudish worktree, untracked: ${SESSION}/policy-only-config.json, API key redacted`;
  if (p === "analysis/readout-manager-2026-12-14.ts") return "the manager session's readout.ts of 2026-12-14 (byte copy)";
  if (p === "trials.csv" || /^variants\/[^/]+\/trials\.csv$/.test(p)) return "built by tools/build-trials.ts from record/round4-trials.csv and the raw records";
  if (p === "transcripts/MANIFEST.tsv") return "built by tools/build-manifest.ts";
  if (p === "analysis/readout-output.txt") return "output of analysis/readout.ts on trials.csv";
  return "written for this package";
}

const files: string[] = [];
const walk = (d: string) => {
  for (const n of readdirSync(d).sort()) {
    const p = join(d, n);
    if (relative(root, p) === "transcripts/raw") continue;
    if (statSync(p).isDirectory()) walk(p);
    else files.push(relative(root, p));
  }
};
walk(root);
const rows = ["path\tbytes\tsha256\torigin"];
for (const p of files.filter((f) => f !== SELF && !f.endsWith(".DS_Store"))) {
  const buf = readFileSync(join(root, p));
  rows.push([p, buf.length, createHash("sha256").update(buf).digest("hex"), origin(p)].join("\t"));
}
writeFileSync(join(root, SELF), `${rows.join("\n")}\n`);
console.log(`PACKAGE-MANIFEST files=${rows.length - 1}`);
