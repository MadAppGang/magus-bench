// Builds paper-package/trials.csv from the raw round4-trials.csv: one row per
// round 4 attempt, counted or not, with the variant names of the paper,
// runtime and per-trial token totals added. The raw CSV is only read.
//
//   bun build-trials.ts <round4-trials.csv> <session dir> <out csv>
//
// Runtime:
//   runtime_min        madbench's own session duration (report results[0].duration,
//                      nanoseconds), counted trials only; attempts left no report.
//   launch_to_end_min  from the attempt's start (round4-attempts.tsv) to the
//                      REAP-START line of its .reap file (the reaper starts when
//                      the session has ended); blank when the attempt has no .reap.
// Tokens: every main request's usage in the claudish debug log, parsed the way
// history-readout.ts parseLog does (RequestMeta, then message_start for input,
// cache creation and cache read, then message_delta for output); the Haiku
// compaction calls from their "[compaction] ...: HTTP 200, N in / M out tokens"
// lines. The builder refuses to write when its request count or max_input
// differs from the raw CSV's for any counted trial.
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [rawPath, S, outPath] = process.argv.slice(2);
if (!rawPath || !S || !outPath) throw new Error("usage: bun build-trials.ts <round4-trials.csv> <session dir> <out csv>");
const O = join(S, "../../benches/context-reduction/out");

/** RFC 4180 parser: quoted fields, doubled quotes, commas inside quotes. */
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else field += c;
  }
  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}
const csv = (v: unknown) => {
  const s = String(v ?? "");
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** Build sha256 -> name (prereg section 2 and Amendment 1). */
const BUILDS: Record<string, string> = {
  d314f0f6143378f1503e434f23c0bfc3fe6555af042feac46cfe8e3293a05769: "claudish-74313efa",
  "51283a5afedaf28f0420421e34e21af4319d1831211303f730da992d8b15ec0a": "claudish-2e349e91",
};
const VARIANT: Record<string, string> = { baseline: "history-baseline", bundle: "history-cost", "history-only": "history-only" };
const REPORT_PREFIX: Record<string, string> = { baseline: "baseline", bundle: "cost", "history-only": "only" };

interface Req {
  input?: number;
  creation?: number;
  read?: number;
  w5m?: number;
  w1h?: number;
  output?: number;
}
function tokensOf(log: string) {
  const reqs: Req[] = [];
  let haikuCalls = 0;
  let haikuIn = 0;
  let haikuOut = 0;
  for (const line of readFileSync(log, "utf-8").split("\n")) {
    const t = /^\[\d{4}-\d\d-\d\dT[\d:.]+Z\]/.test(line);
    if (t && /\[RequestMeta\] model=\S+/.test(line)) {
      reqs.push({});
      continue;
    }
    if (line.startsWith('data: {"type":"message_start"')) {
      try {
        const u = JSON.parse(line.slice(6)).message.usage;
        let target = reqs[reqs.length - 1];
        if (!target || target.input !== undefined) {
          target = {};
          reqs.push(target);
        }
        target.input = u.input_tokens ?? 0;
        target.creation = u.cache_creation_input_tokens ?? 0;
        target.read = u.cache_read_input_tokens ?? 0;
        target.w5m = u.cache_creation?.ephemeral_5m_input_tokens;
        target.w1h = u.cache_creation?.ephemeral_1h_input_tokens;
      } catch {}
      continue;
    }
    const last = reqs[reqs.length - 1];
    if (line.startsWith('data: {"type":"message_delta"') && last) {
      try {
        const u = JSON.parse(line.slice(6)).usage;
        if (typeof u?.output_tokens === "number") last.output = u.output_tokens;
      } catch {}
      continue;
    }
    if (!t || !line.includes("[compaction]")) continue;
    const h = line.match(/\[compaction\] (?:history summary of \d+ messages|tool output [^:]*): HTTP 200, (\d+) in \/ (\d+) out tokens/);
    if (h) {
      haikuCalls++;
      haikuIn += Number(h[1]);
      haikuOut += Number(h[2]);
    }
  }
  const used = reqs.filter((r) => r.input !== undefined);
  const sum = (f: (r: Req) => number) => used.reduce((s, r) => s + f(r), 0);
  const w1h = sum((r) => r.w1h ?? 0);
  const creation = sum((r) => r.creation ?? 0);
  return {
    requests: reqs.length,
    requests_with_usage: used.length,
    input_tokens: sum((r) => r.input ?? 0),
    cache_read_tokens: sum((r) => r.read ?? 0),
    cache_write_tokens: creation,
    cache_write_5m_tokens: sum((r) => r.w5m ?? (r.creation ?? 0) - (r.w1h ?? 0)),
    cache_write_1h_tokens: w1h,
    output_tokens: sum((r) => r.output ?? 0),
    max_input: Math.max(0, ...used.map((r) => (r.input ?? 0) + (r.creation ?? 0) + (r.read ?? 0))),
    haiku_calls: haikuCalls,
    haiku_input_tokens: haikuIn,
    haiku_output_tokens: haikuOut,
  };
}
const mainLog = (folder: string) => {
  const d = join(O, folder, "debug");
  const logs = readdirSync(d).filter((f) => f.endsWith(".log")).map((f) => join(d, f));
  return logs.sort((a, b) => statSync(b).size - statSync(a).size)[0]!;
};
/** Minutes from "YYYY-MM-DD HH:MM:SS" to the next HH:MM:SS at or after it (local time). */
function minutesTo(start: string, endHms: string): number {
  const s = new Date(start.replace(" ", "T"));
  const [h, m, sec] = endHms.split(":").map(Number);
  const e = new Date(s);
  e.setHours(h!, m!, sec!, 0);
  if (e < s) e.setDate(e.getDate() + 1);
  return (e.getTime() - s.getTime()) / 60000;
}

const raw = parseCsv(readFileSync(rawPath, "utf-8"));
const head = raw[0]!;
const col = (r: string[], name: string) => r[head.indexOf(name)] ?? "";
const header = [
  "variant", "trial", "attempt", "counted", "reason", "start", "date", "block", "load1", "build", "build_note",
  "madbench_version", "madbench_version_note", "claude_code_version",
  "runtime_min", "launch_to_end_min",
  "cost_total", "haiku_cost", "requests", "requests_with_usage",
  "input_tokens", "cache_read_tokens", "cache_write_tokens", "cache_write_5m_tokens", "cache_write_1h_tokens", "output_tokens",
  "haiku_calls", "haiku_input_tokens", "haiku_output_tokens",
  "cc_compactions", "swaps", "holds", "compressed_outputs", "max_input",
  "grade", "graded_passed", "graded_failed", "failing_tests", "launch_folder",
];
const out: string[] = [header.join(",")];
const mismatches: string[] = [];
for (const r of raw.slice(1)) {
  if (r.length < 2) continue;
  const cell = col(r, "cell");
  const trial = col(r, "trial");
  const attempt = col(r, "attempt");
  const counted = col(r, "counted");
  const start = col(r, "start");
  const report = `k-scoped-opus-${REPORT_PREFIX[cell]}-t${trial}`;
  const row: Record<string, unknown> = {};
  for (const h of head) row[h] = col(r, h);
  row.variant = VARIANT[cell] ?? cell;
  const launchLog = join(O, col(r, "launch_folder"), "launch.log");
  if (col(r, "launch_folder") && existsSync(launchLog)) {
    const sha = readFileSync(launchLog, "utf-8").match(/build sha256\D{0,8}([0-9a-f]{64})/)?.[1];
    if (sha) row.build_note = `launch.log "build sha256 ${sha.slice(0, 16)}..." = ${BUILDS[sha] ?? "an unnamed build"}`;
  }
  row.madbench_version_note =
    col(r, "madbench_version") === "unknown"
      ? "no reading: the report (schema_version 3) and the launch and attempt files record no madbench version; the first dated reading is 2026-11-21 09:25 (Amendment 12(d))"
      : "";
  const reap = join(S, `${report}-${attempt}.reap`);
  if (existsSync(reap)) {
    const m = readFileSync(reap, "utf-8").match(/^REAP-START (\d\d:\d\d:\d\d)/m);
    if (m) row.launch_to_end_min = minutesTo(start, m[1]!).toFixed(1);
  }
  if (counted === "yes") {
    const rep = JSON.parse(readFileSync(join(S, `${report}.json`), "utf-8")).results[0];
    row.runtime_min = (rep.duration / 6e10).toFixed(1);
    const tok = tokensOf(mainLog(col(r, "launch_folder")));
    Object.assign(row, tok);
    row.max_input = col(r, "max_input");
    if (String(tok.requests) !== col(r, "requests")) mismatches.push(`${report}: requests ${tok.requests} vs raw ${col(r, "requests")}`);
    if (String(tok.max_input) !== col(r, "max_input")) mismatches.push(`${report}: max_input ${tok.max_input} vs raw ${col(r, "max_input")}`);
  }
  out.push(header.map((h) => csv(row[h])).join(","));
}
if (mismatches.length) {
  console.error(`REFUSED: ${mismatches.length} mismatch(es) against the raw CSV`);
  for (const m of mismatches) console.error(`  ${m}`);
  process.exit(1);
}
writeFileSync(outPath, `${out.join("\n")}\n`);
console.log(`TRIALS rows=${out.length - 1} counted=${raw.slice(1).filter((r) => col(r, "counted") === "yes").length} checks=requests,max_input all equal`);
