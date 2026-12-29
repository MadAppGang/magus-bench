// EXPLORATORY (not preregistered, except the after-swap write share, which
// prereg section 6 lists as "described, not tested" and the close-out did not
// compute). Reads the claudish debug logs and main transcripts in
// transcripts/raw/ and writes per-session aggregates to
// paper/exploratory/requests-per-session.csv. No log text is written out.
//
//   bun paper/exploratory/requests.ts        (from the package folder)
//
// The request parser follows scripts/bench/tools/cases-readout/history-readout.ts.
// It is checked against trials.csv: requests, every token column, swaps,
// Claude Code compactions and cost must match for all 60 counted trials, or
// the script exits 1.
import { PRICES } from "../../scripts/bench/tools/cases-readout/pricing";
export {};
const root = new URL("../../", import.meta.url).pathname;
const P = PRICES["claude-opus-5-5"]!, H = PRICES["claude-haiku-5-5"]!;
const M = 1e6;

function csv(text: string): Record<string, string>[] {
  const rows: string[][] = []; let row: string[] = [], f = "", q = false;
  for (let i = 0; i < text.length; i++) { const c = text[i]!;
    if (q) { if (c === '"' && text[i + 1] === '"') { f += '"'; i++; } else if (c === '"') q = false; else f += c; }
    else if (c === '"') q = true; else if (c === ",") { row.push(f); f = ""; }
    else if (c === "\n") { row.push(f); rows.push(row); row = []; f = ""; } else f += c; }
  const h = rows[0]!; return rows.slice(1).map((r) => Object.fromEntries(h.map((k, i) => [k, r[i] ?? ""])));
}
type Req = { id: string; t: number; used: boolean; input: number; w5: number; w1: number; read: number; out: number };
const trials = csv(await Bun.file(root + "trials.csv").text()).filter((r) => r.counted === "yes");
const man = (await Bun.file(root + "transcripts/MANIFEST.tsv").text()).trim().split("\n").slice(1).map((l) => l.split("\t"));

const cols = ["variant","trial","date","requests","swap_requests","swap_write_tokens","swap_write_cost","swap_write_1h_share","all_write_cost","swap_write_share","cc_compactions","cc_rebuild_write_tokens","cc_rebuild_write_cost","cc_summary_cost","requests_1h","requests_5m","cost_1h_requests","cost_5m_requests","predicted_saving","swaps_reaching_nstar","swaps_with_nstar","mean_nstar","mean_n","gaps_over_5min","gap_read_tokens"];
const out: string[] = [cols.join(",")]; let bad = 0, sFound = 0, rFound = 0, cAll = 0, mainW1 = 0, mainW5 = 0, subW1 = 0, subW5 = 0;
const swapRows: string[] = ["variant,trial,swap,thread,nstar,projected,realised_n,L,S,R,reason"];
for (const tr of trials) {
  const mine = man.filter((m) => m[0] === tr.variant && m[1] === tr.trial);
  const log = mine.filter((m) => m[2] === "claudish-debug-log").sort((a, b) => +b[4]! - +a[4]!)[0]![3]!;
  const tx = mine.find((m) => m[2] === "session-transcript")![3]!;
  const reqs: Req[] = []; const swaps: { t: number; req: number; kv?: Record<string, string> }[] = [];
  const haiku: { t: number; hist: boolean; c: number }[] = []; let ts = "", dec: Record<string, string> | undefined;
  for (const line of (await Bun.file(root + "transcripts/raw/" + log).text()).split("\n")) {
    const m = line.match(/^\[(\d{4}-\d\d-\d\dT[\d:.]+Z)\]/); if (m) ts = m[1]!;
    if (m && /\[RequestMeta\] model=\S+/.test(line)) { reqs.push({ id: "", t: Date.parse(ts), used: false, input: 0, w5: 0, w1: 0, read: 0, out: 0 }); continue; }
    if (line.startsWith('data: {"type":"message_start"')) { try {
      const msg = JSON.parse(line.slice(6)).message, u = msg.usage; let r = reqs[reqs.length - 1];
      if (!r || r.used) { r = { id: "", t: Date.parse(ts), used: false, input: 0, w5: 0, w1: 0, read: 0, out: 0 }; reqs.push(r); }
      r.used = true; r.id = msg.id ?? ""; r.input = u.input_tokens ?? 0; r.read = u.cache_read_input_tokens ?? 0;
      r.w1 = u.cache_creation?.ephemeral_1h_input_tokens ?? 0; r.w5 = u.cache_creation?.ephemeral_5m_input_tokens ?? (u.cache_creation_input_tokens ?? 0) - r.w1;
    } catch {} continue; }
    if (line.startsWith('data: {"type":"message_delta"') && reqs.length) { try { const u = JSON.parse(line.slice(6)).usage; if (typeof u?.output_tokens === "number") reqs[reqs.length - 1]!.out = u.output_tokens; } catch {} continue; }
    if (!m || !line.includes("[compaction]")) continue;
    const h = line.match(/\[compaction\] (history summary of \d+ messages|tool output [^:]*): HTTP 200, (\d+) in \/ (\d+) out tokens/);
    if (h) { const i = +h[2]!, o = +h[3]!, b = i > H.above!.edge ? H.above! : H; haiku.push({ t: Date.parse(ts), hist: h[1]!.startsWith("history"), c: (i * b.input + o * b.output) / M }); }
    const d = line.match(/history decision \S+: swap\b(.*)$/);
    if (d) { dec = Object.fromEntries([...d[1]!.matchAll(/(\w+)=([^,\s]+)/g)].map((x) => [x[1]!, x[2]!])); dec.reason = (d[1]!.match(/reason=(.*)$/)?.[1] ?? "").replace(/[\d.,]+/g, "#").trim(); }
    if (line.includes("history swap in session")) { swaps.push({ t: Date.parse(ts), req: reqs.length - 1, kv: dec }); dec = undefined; }
  }
  const comp = new Map<string, { start: number; end: number }>();
  for (const l of (await Bun.file(root + "transcripts/raw/" + tx).text()).split("\n")) if (l.includes('"compact_boundary"')) { try { const o = JSON.parse(l);
    if (o.subtype === "compact_boundary" && o.isSidechain !== true) comp.set(o.timestamp, { end: Date.parse(o.timestamp), start: Date.parse(o.timestamp) - (o.compactMetadata?.durationMs ?? 0) }); } catch {} }
  // Message ids that Claude Code recorded, main thread and subagents. The call that writes a Claude Code
  // compaction summary is billed but is in no transcript.
  const owner = new Map<string, "main" | "sub">();
  for (const f of mine.filter((m) => m[2] !== "claudish-debug-log" && m[2] !== "madbench-report"))
    for (const x of (await Bun.file(root + "transcripts/raw/" + f[3]).text()).matchAll(/"id":"(msg_[A-Za-z0-9]+)"/g)) if (!owner.has(x[1]!)) owner.set(x[1]!, f[2] === "session-transcript" ? "main" : "sub");
  const comps = [...comp.values()].sort((a, b) => a.start - b.start);
  const cost = (r: Req) => (r.input * P.input + r.w5 * P.input * P.w5m + r.w1 * P.input * P.w1h + r.read * P.read + r.out * P.output) / M;
  const wcost = (r: Req) => (r.w5 * P.input * P.w5m + r.w1 * P.input * P.w1h) / M;
  const s = (f: (r: Req) => number) => reqs.reduce((a, r) => a + f(r), 0);
  const total = s(cost) + haiku.reduce((a, h) => a + h.c, 0);
  const checks: [string, number, number][] = [["requests", reqs.length, +tr.requests!], ["input", s((r) => r.input), +tr.input_tokens!], ["read", s((r) => r.read), +tr.cache_read_tokens!], ["w5", s((r) => r.w5), +tr.cache_write_5m_tokens!], ["w1", s((r) => r.w1), +tr.cache_write_1h_tokens!], ["out", s((r) => r.out), +tr.output_tokens!], ["swaps", swaps.length, +tr.swaps!], ["cc", comps.length, +tr.cc_compactions!]];
  for (const [k, a, b] of checks) if (a !== b) { bad++; console.error(`MISMATCH ${tr.variant} t${tr.trial} ${k}: log ${a} csv ${b}`); }
  if (Math.abs(total - +tr.cost_total!) > 0.0001) { bad++; console.error(`MISMATCH ${tr.variant} t${tr.trial} cost ${total} csv ${tr.cost_total}`); }
  // Swap requests: the request that carried each swap; when that request returned no usage (a retry), the next one that did.
  // If two swaps name one request it is counted once.
  const sw = [...new Set(swaps.map((x) => { let i = x.req; while (i < reqs.length && !reqs[i]!.used) i++; return i; }))].map((i) => reqs[i]!).filter((r) => r?.used);
  // Claude Code compactions: the summary call is a request in no transcript, with no cache write, that ends before the
  // boundary (nearest one, at most 5 minutes earlier, above 100,000 input tokens); the rebuild is the first main-thread
  // request sent after the boundary.
  const summ = comps.map((c) => reqs.filter((r) => r.used && !owner.has(r.id) && r.w1 + r.w5 === 0 && r.input + r.read > 100_000 && r.t < c.end && r.t > c.end - 300_000).pop()).filter(Boolean) as Req[];
  const rebuild = comps.map((c) => reqs.find((r) => r.t >= c.end - 2000 && owner.get(r.id) === "main" && !summ.includes(r) && r.read < 60_000 && r.w1 > 0)).filter(Boolean) as Req[];
  sFound += summ.length; rFound += rebuild.length; cAll += comps.length;
  // The break-even model replayed: read*R*n - (write - read)*(L+S) - Haiku, with the 1-hour write price as the policy
  // logs it. n = later requests of the same thread type (main: 1-hour writes; subagent: 5-minute writes) until the next
  // swap of that type, the next Claude Code compaction (main only) or the end of the session.
  let pred = 0, reach = 0, withN = 0, sumNs = 0, sumN = 0, prev = 0;
  swaps.forEach((x, i) => { const sub = (reqs[x.req]?.w5 ?? 0) > 0; const same = (r: Req) => (sub ? r.w5 > 0 : r.w1 > 0);
    const next = swaps.slice(i + 1).find((y) => ((reqs[y.req]?.w5 ?? 0) > 0) === sub)?.t ?? Infinity;
    const until = Math.min(next, sub ? Infinity : (comps.find((c) => c.start > x.t)?.start ?? Infinity));
    const n = reqs.filter((r, k) => k > x.req && r.t < until && r.used && same(r)).length;
    const hk = haiku.filter((h) => h.hist && h.t > prev && h.t <= x.t).reduce((a, h) => a + h.c, 0); prev = x.t;
    const L = Number(x.kv?.L), S = Number(x.kv?.S), R = Number(x.kv?.R), ns = Number(x.kv?.nStar);
    if ([L, S, R].every(Number.isFinite)) pred += (P.read * R * n - (P.input * P.w1h - P.read) * (L + S)) / M - hk;
    if (Number.isFinite(ns)) { withN++; if (n >= ns) reach++; sumNs += ns; } sumN += n;
    swapRows.push([tr.variant, tr.trial, i + 1, sub ? "sub" : "main", x.kv?.nStar ?? "", x.kv?.projected ?? "", n, L, S, R, x.kv?.reason ?? ""].join(",")); });
  for (const r of reqs) if (r.used) { const o = owner.get(r.id); if (o === "main" && r.w1) mainW1++; if (o === "main" && r.w5) mainW5++; if (o === "sub" && r.w1) subW1++; if (o === "sub" && r.w5) subW5++; }
  const q = reqs.filter((r) => r.used), a1 = q.filter((r) => r.w1 > 0), a5 = q.filter((r) => r.w5 > 0);
  // Pauses of more than 5 minutes between two consecutive main-thread requests (start to start; the summary call of a
  // Claude Code compaction reads the same cache, so it counts). A 5-minute cache would have expired there, and the tokens
  // that the later request read from the cache would have been written again.
  const mainReqs = q.filter((r) => r.w1 > 0 || summ.includes(r)); let gaps = 0, gapRead = 0;
  mainReqs.forEach((r, i) => { if (i && r.t - mainReqs[i - 1]!.t > 300_000) { gaps++; gapRead += r.read; } });
  const sum = (a: Req[], f: (r: Req) => number) => a.reduce((x, r) => x + f(r), 0);
  const swT = sum(sw, (r) => r.w5 + r.w1);
  out.push([tr.variant, tr.trial, tr.date, reqs.length, sw.length, swT, sum(sw, wcost).toFixed(6), (swT ? sum(sw, (r) => r.w1) / swT : 0).toFixed(4), s(wcost).toFixed(6), (sum(sw, wcost) / s(wcost)).toFixed(6), comps.length, sum(rebuild, (r) => r.w5 + r.w1), sum(rebuild, wcost).toFixed(6), sum(summ, cost).toFixed(6), a1.length, a5.length, sum(a1, cost).toFixed(6), sum(a5, cost).toFixed(6), pred.toFixed(6), reach, withN, withN ? (sumNs / withN).toFixed(2) : "", swaps.length ? (sumN / swaps.length).toFixed(2) : "", gaps, gapRead].join(","));
}
if (bad) { console.error(`${bad} mismatches: nothing written`); process.exit(1); }
await Bun.write(root + "paper/exploratory/requests-per-session.csv", out.join("\n") + "\n");
await Bun.write(root + "paper/exploratory/swaps.csv", swapRows.join("\n") + "\n");
console.log(`Requests with cache writes, matched to a transcript: main thread 1-hour ${mainW1}, 5-minute ${mainW5}; subagents 1-hour ${subW1}, 5-minute ${subW5}`);
console.log(`Claude Code compactions ${cAll}: summary call found ${sFound}, rebuild request found ${rFound}`);
console.log(`CHECK OK: requests, tokens, swaps, compactions and cost equal trials.csv for ${trials.length} counted trials`);
