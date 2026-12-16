// Per-cell statistics of trial cost for the final readout: n, mean, range and
// sample standard deviation per (case, variant), then Welch's t-test of cost
// against baseline for each case, with Welch-Satterthwaite degrees of freedom
// and a two-sided p-value from the t distribution.
//
//   bun cell-stats.ts <final-readout-raw.txt>
// Reads the "== <report>.json <variant> <scenario>" and
// "cost madbench=$… recomputed=$…" lines that history-readout.ts prints. The
// cost used is "recomputed": the main requests plus the Haiku summary calls,
// i.e. the trial's whole spend.
import { readFileSync } from "node:fs";

import { fisherExactTwoSided } from "./fisher.ts";

const lines = readFileSync(process.argv[2]!, "utf-8").split("\n");
type Trial = { report: string; variant: string; scenario: string; cost: number; status: string };
const trials: Trial[] = [];
for (let i = 0; i < lines.length; i++) {
  const head = /^== (\S+\.json) (\S+) (\S+) status=(\S+)/.exec(lines[i]!);
  if (!head) continue;
  const cost = /^cost madbench=\$[0-9.]+ recomputed=\$([0-9.]+)/.exec(lines[i + 1] ?? "");
  if (!cost) throw new Error(`no cost line after ${head[1]}`);
  trials.push({ report: head[1]!, variant: head[2]!, scenario: head[3]!, cost: Number(cost[1]), status: head[4]! });
}

const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const variance = (xs: number[]) => {
  const m = mean(xs);
  return xs.reduce((a, x) => a + (x - m) ** 2, 0) / (xs.length - 1);
};

// Regularized incomplete beta I_x(a, b), by Lentz's continued fraction.
function lnGamma(z: number): number {
  const g = [676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059,
    12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - lnGamma(1 - z);
  z -= 1;
  let x = 0.99999999999980993;
  for (let i = 0; i < 8; i++) x += g[i]! / (z + i + 1);
  const t = z + 7.5;
  return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
}
function betaCf(x: number, a: number, b: number): number {
  const tiny = 1e-300;
  let c = 1;
  let d = 1 - ((a + b) * x) / (a + 1);
  if (Math.abs(d) < tiny) d = tiny;
  d = 1 / d;
  let h = d;
  for (let m = 1; m <= 300; m++) {
    const m2 = 2 * m;
    let aa = (m * (b - m) * x) / ((a + m2 - 1) * (a + m2));
    d = 1 + aa * d; if (Math.abs(d) < tiny) d = tiny;
    c = 1 + aa / c; if (Math.abs(c) < tiny) c = tiny;
    d = 1 / d; h *= d * c;
    aa = (-(a + m) * (a + b + m) * x) / ((a + m2) * (a + m2 + 1));
    d = 1 + aa * d; if (Math.abs(d) < tiny) d = tiny;
    c = 1 + aa / c; if (Math.abs(c) < tiny) c = tiny;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < 1e-12) break;
  }
  return h;
}
function incBeta(x: number, a: number, b: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const front = Math.exp(lnGamma(a + b) - lnGamma(a) - lnGamma(b) + a * Math.log(x) + b * Math.log(1 - x));
  return x < (a + 1) / (a + b + 2) ? (front * betaCf(x, a, b)) / a : 1 - (front * betaCf(1 - x, b, a)) / b;
}
/** Two-sided p for Student's t with df degrees of freedom (df may be fractional). */
const twoSidedP = (t: number, df: number) => incBeta(df / (df + t * t), df / 2, 0.5);
/** The t with two-sided p = alpha at df, by bisection (p falls as t rises). */
function tCritical(alpha: number, df: number): number {
  let lo = 0;
  let hi = 1000;
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (twoSidedP(mid, df) > alpha) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

const fmt = (x: number) => `$${x.toFixed(4)}`;
const scenarios = [...new Set(trials.map((t) => t.scenario))];
console.log("| Case | Variant | n | Mean | Range | sd | Trials |");
console.log("|---|---|---|---|---|---|---|");
const cells = new Map<string, number[]>();
for (const sc of scenarios) {
  for (const v of ["history-baseline", "history-cost"]) {
    const ts = trials.filter((t) => t.scenario === sc && t.variant === v);
    const xs = ts.map((t) => t.cost);
    cells.set(`${sc} ${v}`, xs);
    console.log(
      `| ${sc} | ${v} | ${xs.length} | ${fmt(mean(xs))} | ${fmt(Math.min(...xs))} .. ${fmt(Math.max(...xs))} | ${fmt(Math.sqrt(variance(xs)))} | ${ts.map((t) => `${fmt(t.cost)}${t.status === "pass" ? "" : " (fail)"}`).join(", ")} |`
    );
  }
}
console.log("");
console.log("| Case | Cost − baseline | Change | Welch t | df | p (two-sided) | 95% CI of the difference | 95% CI, % of baseline mean |");
console.log("|---|---|---|---|---|---|---|---|");
for (const sc of scenarios) {
  const base = cells.get(`${sc} history-baseline`)!;
  const cost = cells.get(`${sc} history-cost`)!;
  const vb = variance(base) / base.length;
  const vc = variance(cost) / cost.length;
  const diff = mean(cost) - mean(base);
  const t = diff / Math.sqrt(vb + vc);
  const df = (vb + vc) ** 2 / (vb ** 2 / (base.length - 1) + vc ** 2 / (cost.length - 1));
  const half = tCritical(0.05, df) * Math.sqrt(vb + vc);
  const signed = (x: number) => `${x < 0 ? "−" : "+"}${fmt(Math.abs(x))}`;
  const pct = (x: number) => `${x < 0 ? "−" : "+"}${Math.abs((100 * x) / mean(base)).toFixed(1)}%`;
  console.log(
    `| ${sc} | ${signed(diff)} | ${pct(diff)} | ${t.toFixed(3)} | ${df.toFixed(2)} | ${twoSidedP(t, df).toFixed(3)} | ${signed(diff - half)} .. ${signed(diff + half)} | ${pct(diff - half)} .. ${pct(diff + half)} |`
  );
}

// Grade failures, a secondary measure: pass/fail by cell, Fisher exact test.
console.log("");
console.log("| Case | Cost: fail of n | Baseline: fail of n | Fisher exact p (two-sided) |");
console.log("|---|---|---|---|");
for (const sc of scenarios) {
  const count = (v: string) => {
    const ts = trials.filter((t) => t.scenario === sc && t.variant === v);
    return { fail: ts.filter((t) => t.status !== "pass").length, n: ts.length };
  };
  const c = count("history-cost");
  const b = count("history-baseline");
  const p = fisherExactTwoSided(c.fail, c.n - c.fail, b.fail, b.n - b.fail);
  console.log(`| ${sc} | ${c.fail} of ${c.n} | ${b.fail} of ${b.n} | ${p.toFixed(3)} |`);
}

// Secondary measures, described only: mean and range per cell.
const secondary = new Map<string, Record<string, number[]>>();
let current: string | null = null;
for (const line of lines) {
  const head = /^== \S+\.json (\S+) (\S+) status=/.exec(line);
  if (head) {
    current = `${head[2]} ${head[1]}`;
    if (!secondary.has(current)) secondary.set(current, { requests: [], swaps: [], holds: [], cc_compactions: [] });
    continue;
  }
  if (!current) continue;
  const s = secondary.get(current)!;
  const req = /^cost .* requests=(\d+)/.exec(line);
  if (req) s.requests!.push(Number(req[1]));
  const cc = /^cc_compactions=(\d+)/.exec(line);
  if (cc) s.cc_compactions!.push(Number(cc[1]));
  const sw = /^swaps=(\d+) decisions=\d+ \(swap \d+, hold (\d+)\)/.exec(line);
  if (sw) {
    s.swaps!.push(Number(sw[1]));
    s.holds!.push(Number(sw[2]));
  }
}
console.log("");
console.log("| Cell | requests | swaps | holds | CC compactions |");
console.log("|---|---|---|---|---|");
const span = (xs: number[]) =>
  xs.length ? `${mean(xs).toFixed(1)} (${Math.min(...xs)} .. ${Math.max(...xs)})` : "n/a";
for (const [cell, s] of secondary) {
  console.log(`| ${cell} | ${span(s.requests!)} | ${span(s.swaps!)} | ${span(s.holds!)} | ${span(s.cc_compactions!)} |`);
}
