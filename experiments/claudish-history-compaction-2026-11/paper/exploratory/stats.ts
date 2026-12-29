// EXPLORATORY analyses for the paper. None of them is preregistered; the after-swap write share is a described
// measure of prereg section 6. Inputs: trials.csv and the two CSV files that requests.ts writes.
//   bun paper/exploratory/stats.ts > paper/exploratory/stats-output.txt      (from the package folder)
import { mean, sd, welch, tp, tq, boot, fisher } from "./testfns";
import { PRICES } from "../../scripts/bench/tools/cases-readout/pricing";
export {};
const root = new URL("../../", import.meta.url).pathname;
function csv(text: string): Record<string, string>[] {
  const rows: string[][] = []; let row: string[] = [], f = "", q = false;
  for (let i = 0; i < text.length; i++) { const c = text[i]!;
    if (q) { if (c === '"' && text[i + 1] === '"') { f += '"'; i++; } else if (c === '"') q = false; else f += c; }
    else if (c === '"') q = true; else if (c === ",") { row.push(f); f = ""; }
    else if (c === "\n") { row.push(f); rows.push(row); row = []; f = ""; } else f += c; }
  const h = rows[0]!; return rows.slice(1).map((r) => Object.fromEntries(h.map((k, i) => [k, r[i] ?? ""])));
}
const T = csv(await Bun.file(root + "trials.csv").text()).filter((r) => r.counted === "yes");
const Q = csv(await Bun.file(root + "paper/exploratory/requests-per-session.csv").text());
const S = csv(await Bun.file(root + "paper/exploratory/swaps.csv").text());
const V = ["history-baseline", "history-cost", "history-only"];
const PAIRS: [string, string][] = [["history-cost", "history-baseline"], ["history-only", "history-baseline"], ["history-cost", "history-only"]];
const pc = (x: number) => (100 * x).toFixed(1) + "%", n4 = (x: number) => x.toFixed(4), n2 = (x: number) => x.toFixed(2);
type G = (r: Record<string, string>) => number;
const by = (rows: Record<string, string>[], v: string, g: G) => rows.filter((r) => r.variant === v).map(g);
function cmp(rows: Record<string, string>[], g: G, a: string, b: string, unit = "$") {
  const A = by(rows, a, g), B = by(rows, b, g), w = welch(A, B), m = mean(B), bt = boot(A, B);
  return `${a} vs ${b}: n ${A.length} vs ${B.length}, diff ${unit}${n4(w.d)} (${pc(w.d / m)}), 95% CI ${n2(w.lo)}..${n2(w.hi)} (${pc(w.lo / m)}..${pc(w.hi / m)}), Welch p ${w.p.toFixed(3)}, boot ${pc(bt[0]!)}..${pc(bt[1]!)}`;
}
const cost: G = (r) => +r.cost_total!;
const O = PRICES["claude-opus-5-5"]!, M = 1e6;

console.log("E1. Cost by component, mean $ per session (token counts of trials.csv at the study prices)");
const comp: [string, G][] = [
  ["fresh input", (r) => (+r.input_tokens! * O.input) / M], ["cache write, 1-hour TTL", (r) => (+r.cache_write_1h_tokens! * O.input * O.w1h) / M],
  ["cache write, 5-minute TTL", (r) => (+r.cache_write_5m_tokens! * O.input * O.w5m) / M], ["cache read", (r) => (+r.cache_read_tokens! * O.read) / M],
  ["output", (r) => (+r.output_tokens! * O.output) / M], ["Haiku calls", (r) => +r.haiku_cost!]];
const maxErr = Math.max(...T.map((r) => Math.abs(comp.reduce((s, [, g]) => s + g(r), 0) - cost(r))));
console.log(`  check: components sum to cost_total in all ${T.length} trials, largest error $${maxErr.toFixed(6)}`);
for (const [k, g] of [...comp, ["all cache writes", (r) => comp[1]![1](r) + comp[2]![1](r)] as [string, G], ["total", cost] as [string, G]]) {
  const m = V.map((v) => mean(by(T, v, g))); const d = PAIRS.slice(0, 2).map(([a, b]) => { const w = welch(by(T, a, g), by(T, b, g)); return `${n4(w.d)} [${n4(w.lo)}..${n4(w.hi)}]`; });
  console.log(`  ${k.padEnd(26)} ${m.map((x) => n4(x).padStart(8)).join(" ")}  share of baseline ${pc(m[0]! / mean(by(T, V[0]!, cost)))}  cost-base ${d[0]}  only-base ${d[1]}`);
}
for (const v of V) { const w1 = mean(by(T, v, (r) => +r.cache_write_1h_tokens!)), w = mean(by(T, v, (r) => +r.cache_write_tokens!)); console.log(`  ${v}: 1-hour share of cache-write tokens ${pc(w1 / w)} (mean 1-hour ${w1.toFixed(0)}, 5-minute ${(w - w1).toFixed(0)})`); }

console.log("\nE2. The events that rewrite the cache, mean $ per session (requests-per-session.csv)");
for (const [k, l] of [["swap_write_tokens", "swap request: cache-write tokens"], ["swap_write_cost", "swap request: cache-write cost"], ["cc_summary_cost", "Claude Code compaction: summary call"], ["cc_rebuild_write_cost", "Claude Code compaction: cache rebuild"]] as [string, string][])
  console.log(`  ${l.padEnd(40)} ${V.map((v) => n4(mean(by(Q, v, (r) => +r[k]!))).padStart(12)).join(" ")}`);
const ev: G = (r) => +r.swap_write_cost! + +r.cc_summary_cost! + +r.cc_rebuild_write_cost!;
const hk = new Map(T.map((r) => [r.variant + r.trial, +r.haiku_cost!])); const evh: G = (r) => ev(r) + hk.get(r.variant! + r.trial!)!;
console.log(`  ${"all of these plus Haiku calls".padEnd(40)} ${V.map((v) => n4(mean(by(Q, v, evh))).padStart(12)).join(" ")}`);
console.log("  " + cmp(Q, evh, V[1]!, V[0]!)); console.log("  " + cmp(Q, evh, V[2]!, V[0]!));
for (const v of V) { const x = Q.filter((r) => r.variant === v); console.log(`  ${v}: after-swap write share of cache-write cost (prereg 6): pooled ${pc(x.reduce((s, r) => s + +r.swap_write_cost!, 0) / x.reduce((s, r) => s + +r.all_write_cost!, 0))}, mean of sessions ${pc(mean(x.map((r) => +r.swap_write_share!)))} [${pc(Math.min(...x.map((r) => +r.swap_write_share!)))}..${pc(Math.max(...x.map((r) => +r.swap_write_share!)))}]`); }
const b0 = Q.filter((r) => r.variant === V[0]); const cc = Q.reduce((s, r) => s + +r.cc_compactions!, 0);
console.log(`  one Claude Code compaction, all variants (n ${cc}): summary $${n4(Q.reduce((s, r) => s + +r.cc_summary_cost!, 0) / cc)} + rebuild $${n4(Q.reduce((s, r) => s + +r.cc_rebuild_write_cost!, 0) / cc)}; baseline only: $${n4(b0.reduce((s, r) => s + +r.cc_summary_cost! + +r.cc_rebuild_write_cost!, 0) / b0.reduce((s, r) => s + +r.cc_compactions!, 0))}`);
const nsw = Q.reduce((s, r) => s + +r.swap_requests!, 0); console.log(`  one history swap (n ${nsw} requests): cache write $${n4(Q.reduce((s, r) => s + +r.swap_write_cost!, 0) / nsw)}, ${(Q.reduce((s, r) => s + +r.swap_write_tokens!, 0) / nsw).toFixed(0)} tokens`);

console.log("\nE3. The policy's break-even point against what happened (swaps.csv)");
const med = (a: number[]) => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2; };
const kinds: [string, (r: Record<string, string>) => boolean][] = [["all swaps", () => true], ["swaps that the projection justified", (r) => r.reason!.startsWith("projected")], ["swaps forced before Claude Code's compaction", (r) => !r.reason!.startsWith("projected")], ["history-cost", (r) => r.variant === V[1]], ["history-only", (r) => r.variant === V[2]]];
for (const [k, f] of kinds) { const x = S.filter(f); const hit = x.filter((r) => +r.realised_n! >= +r.nstar!).length;
  console.log(`  ${k.padEnd(46)} n ${x.length}: reached break-even ${hit} (${pc(hit / x.length)}); median n* ${med(x.map((r) => +r.nstar!)).toFixed(1)}, median projected ${med(x.map((r) => +r.projected!)).toFixed(1)}, median realised ${med(x.map((r) => +r.realised_n!)).toFixed(1)}; mean projected ${mean(x.map((r) => +r.projected!)).toFixed(1)}, mean realised ${mean(x.map((r) => +r.realised_n!)).toFixed(1)}; realised below projected ${x.filter((r) => +r.realised_n! < +r.projected!).length}`); }
for (const v of V.slice(1)) { const p = by(Q, v, (r) => +r.predicted_saving!), se = sd(p) / Math.sqrt(p.length), q = tq(p.length - 1); console.log(`  ${v}: saving the break-even model gives at the realised n, per session: mean $${n4(mean(p))}, 95% CI ${n4(mean(p) - q * se)}..${n4(mean(p) + q * se)}`); }
const L = med(S.map((r) => +r.L!)), Sm = med(S.map((r) => +r.S!)), R = med(S.map((r) => +r.R!));
console.log(`  median swap: L ${L} S ${Sm} R ${R}; break-even n* = (w - r)/r x (L + S)/R, without the Haiku cost:`);
for (const [k, w, r] of [["Opus 5.5, 1-hour write (2x, 0.05x)", 2, 0.05], ["Opus 5.5, 5-minute write (1.25x, 0.05x)", 1.25, 0.05], ["read at 0.1x, 1-hour write", 2, 0.1], ["read at 0.1x, 5-minute write", 1.25, 0.1], ["read at 0.1x, no write surcharge", 1, 0.1], ["Fable 5.2, 1-hour write (2x, 0.025x)", 2, 0.025]] as [string, number, number][]) console.log(`    ${k.padEnd(42)} w/r ${(w / r).toFixed(1).padStart(5)}  n* ${(((w - r) / r) * ((L + Sm) / R)).toFixed(1)}`);

console.log("\nE4. The same tokens at other prices (behaviour held fixed; the policy would have decided otherwise)");
const re = (inp: number, out: number, read: number, w5: number, w1: number): G => (r) => (+r.input_tokens! * inp + +r.cache_write_5m_tokens! * inp * w5 + +r.cache_write_1h_tokens! * inp * w1 + +r.cache_read_tokens! * read + +r.output_tokens! * out) / M + +r.haiku_cost!;
for (const [k, g] of [["study prices: Opus 5.5, $4/$20, read 0.05x", re(4, 20, 0.2, 1.25, 2)], ["Opus 5.5 with every write at the 5-minute price", re(4, 20, 0.2, 1.25, 1.25)], ["read at 0.1x input ($0.40)", re(4, 20, 0.4, 1.25, 2)], ["read at 0.1x input, every write at the 5-minute price", re(4, 20, 0.4, 1.25, 1.25)], ["no caching discount or surcharge (read = write = input)", re(4, 20, 4, 1, 1)]] as [string, G][]) {
  console.log(`  ${k}`); for (const [a, b] of PAIRS.slice(0, 2)) console.log("    " + cmp(T, g, a, b)); }

{ const gr = new Map(Q.map((r) => [r.variant + r.trial, +r.gap_read_tokens!])), base5 = re(4, 20, 0.2, 1.25, 1.25);
  const g5: G = (r) => base5(r) + (gr.get(r.variant! + r.trial!)! * (O.input * O.w5m - O.read)) / M;
  console.log("  Opus 5.5 with a 5-minute cache everywhere, and a rewrite after every main-thread pause over 5 minutes");
  for (const v of V) console.log(`    ${v}: pauses over 5 minutes per session ${mean(by(Q, v, (r) => +r.gaps_over_5min!)).toFixed(2)} [${Math.min(...by(Q, v, (r) => +r.gaps_over_5min!))}..${Math.max(...by(Q, v, (r) => +r.gaps_over_5min!))}], cache-read tokens after them ${mean(by(Q, v, (r) => +r.gap_read_tokens!)).toFixed(0)}, session cost $${n4(mean(by(T, v, g5)))}`);
  for (const [a, b] of PAIRS.slice(0, 2)) console.log("    " + cmp(T, g5, a, b)); }

console.log("\nE5. Without the 7 trials that ran before the preregistration (block pre)");
const post = T.filter((r) => r.block !== "pre"); for (const v of V) console.log(`  ${v}: n ${by(post, v, cost).length} mean $${n4(mean(by(post, v, cost)))} sd ${n4(sd(by(post, v, cost)))} pass ${post.filter((r) => r.variant === v && r.grade === "pass").length}`);
for (const [a, b] of PAIRS) console.log("  " + cmp(post, cost, a, b));

console.log("\nE6. Adjusted for the madbench block: ordinary least squares, cost = variant + block");
{ const X = T.map((r) => [1, +(r.variant === V[1]), +(r.variant === V[2]), +(r.date! >= "2026-12-01")]), y = T.map(cost), k = 4;
  const A = Array.from({ length: k }, (_, i) => [...Array.from({ length: k }, (_, j) => X.reduce((s, x) => s + x[i]! * x[j]!, 0)), ...Array.from({ length: k }, (_, j) => +(i === j))]);
  for (let i = 0; i < k; i++) { const p = A[i]![i]!; for (let j = 0; j < 2 * k; j++) A[i]![j]! /= p; for (let h = 0; h < k; h++) if (h !== i) { const f = A[h]![i]!; for (let j = 0; j < 2 * k; j++) A[h]![j]! -= f * A[i]![j]!; } }
  const I = A.map((r) => r.slice(k)), Xy = Array.from({ length: k }, (_, i) => X.reduce((s, x, n) => s + x[i]! * y[n]!, 0)), be = I.map((r) => r.reduce((s, x, j) => s + x * Xy[j]!, 0));
  const rss = X.reduce((s, x, n) => s + (y[n]! - x.reduce((q, z, j) => q + z * be[j]!, 0)) ** 2, 0), df = T.length - k, s2 = rss / df, q = tq(df), mb = mean(by(T, V[0]!, cost));
  ["intercept", "history-cost vs history-baseline", "history-only vs history-baseline", "block 0.66.0 vs 0.59"].forEach((nm, i) => { if (!i) return; const se = Math.sqrt(s2 * I[i]![i]!); console.log(`  ${nm}: $${n4(be[i]!)} (${pc(be[i]! / mb)}), 95% CI ${n2(be[i]! - q * se)}..${n2(be[i]! + q * se)} (${pc((be[i]! - q * se) / mb)}..${pc((be[i]! + q * se) / mb)}), p ${tp(be[i]! / se, df).toFixed(3)}, df ${df}`); }); }

console.log("\nE7. Pass rate: difference with Newcombe hybrid-score 95% CI");
const wil = (x: number, n: number) => { const z = 1.959964, p = x / n, c = (p + (z * z) / (2 * n)) / (1 + (z * z) / n), h = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / (1 + (z * z) / n); return [c - h, c + h] as const; };
const pas = (rows: typeof T, v: string) => [rows.filter((r) => r.variant === v && r.grade === "pass").length, rows.filter((r) => r.variant === v).length] as const;
for (const v of V) { const [x, n] = pas(T, v), w = wil(x, n); console.log(`  ${v}: ${x}/${n}, Wilson ${pc(w[0])}..${pc(w[1])}`); }
for (const [a, b] of PAIRS) { const [x, n] = pas(T, a), [y, m] = pas(T, b), A = wil(x, n), B = wil(y, m), p = x / n, q = y / m; console.log(`  ${a} vs ${b}: ${pc(p - q)}, CI ${pc(p - q - Math.sqrt((p - A[0]) ** 2 + (B[1] - q) ** 2))}..${pc(p - q + Math.sqrt((A[1] - p) ** 2 + (q - B[0]) ** 2))}`); }
{ const o = T.filter((r) => r.date! < "2026-12-01"), n = T.filter((r) => r.date! >= "2026-12-01"), a = o.filter((r) => r.grade === "pass").length, c = n.filter((r) => r.grade === "pass").length; console.log(`  by block, all variants: 0.59 ${a}/${o.length}, 0.66.0 ${c}/${n.length}, Fisher p ${fisher(a, o.length - a, c, n.length - c).toFixed(4)}`); }

console.log("\nE8. Runtime of the madbench session, minutes");
const rt: G = (r) => +r.runtime_min!;
for (const [k, rows] of [["pooled", T], ["0.59 block", T.filter((r) => r.date! < "2026-12-01")], ["0.66.0 block", T.filter((r) => r.date! >= "2026-12-01")]] as [string, typeof T][]) for (const [a, b] of PAIRS.slice(0, 2)) console.log(`  ${k}: ${cmp(rows, rt, a, b, "")}`);

console.log("\nE9. Spread and what it takes to see a saving");
const psd = Math.sqrt(mean(V.map((v) => sd(by(T, v, cost)) ** 2))), mb = mean(by(T, V[0]!, cost));
console.log(`  pooled within-variant sd $${n4(psd)} (${pc(psd / mb)} of the baseline mean); minimum detectable difference at n 20, alpha 0.05, power 0.80: ${pc((2.8 * psd * Math.sqrt(2 / 20)) / mb)}`);
for (const d of [0.02, 0.03, 0.05]) console.log(`  trials per variant to detect ${pc(d)}: ${Math.ceil((2 * 2.8 ** 2 * psd ** 2) / (d * mb) ** 2)}`);

console.log("\nE10. Tokens sent against dollars");
const tin: G = (r) => +r.input_tokens! + +r.cache_read_tokens! + +r.cache_write_tokens!;
for (const v of V) console.log(`  ${v}: input tokens per session, fresh + cache write + cache read ${mean(by(T, v, tin)).toFixed(0)}; cache reads are ${pc(mean(by(T, v, (r) => +r.cache_read_tokens!)) / mean(by(T, v, tin)))} of them`);
for (const [k, g] of [["input tokens", tin], ["cache-read tokens", (r) => +r.cache_read_tokens!], ["cache-write tokens", (r) => +r.cache_write_tokens!], ["output tokens", (r) => +r.output_tokens!], ["requests", (r) => +r.requests!]] as [string, G][]) for (const [a, b] of PAIRS.slice(0, 2)) { const w = welch(by(T, a, g), by(T, b, g)), m = mean(by(T, b, g)); console.log(`  ${k}: ${a} vs ${b} ${pc(w.d / m)}, 95% CI ${pc(w.lo / m)}..${pc(w.hi / m)}, Welch p ${w.p.toFixed(4)}`); }
console.log(`  tokens written again per swap, as the policy logs them (L + S): median ${med(S.map((r) => +r.L! + +r.S!)).toFixed(0)}, mean ${mean(S.map((r) => +r.L! + +r.S!)).toFixed(0)}`);
console.log(`  swaps in subagents: ${S.filter((r) => r.thread === "sub").length} of ${S.length}`);
