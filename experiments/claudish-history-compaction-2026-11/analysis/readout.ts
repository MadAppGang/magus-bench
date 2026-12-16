// Round 4 analysis, as preregistered (prereg.md section 7) and amended
// (Amendment 1, 9 point 5, 10(d), 12(c) and (e), 13(g)).
//
//   bun readout.ts <paper-package/trials.csv>
//
// The test functions (lgamma .. holm) are the manager's readout.ts of
// 2026-12-14, unchanged. Changes against that script: columns are read by
// header name with an RFC 4180 parser; the day check adds sd; the sensitivity
// analyses of Amendments 1, 10(d) and 12(e) and the exclusion list of
// Amendment 9 point 5 are added.
//
// Random numbers: the bootstrap uses mulberry32 (the rng function below),
// seeded with 346 as prereg section 7 names. The preregistration names the
// seed, not the generator; mulberry32 was chosen by this script. Each pair's
// bootstrap starts a new generator from seed 346, and draws the resamples of
// the first variant, then of the second, in each of the 10,000 rounds.
// Percentile CI: the sorted 10,000 ratios at index 249 and 9749 (the 250th
// and 9750th values).

export {};

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], field = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n") { row.push(field); rows.push(row); row = []; field = ""; }
    else field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows;
}
const table = parseCsv(await Bun.file(process.argv[2]!).text());
const H = table[0]!;
type Row = { v: string; trial: number; attempt: string; counted: boolean; date: string; block: string; load1: number; cost: number; pass: boolean; grade: string; reason: string };
const all: Row[] = table.slice(1).filter((r) => r.length > 1).map((r) => {
  const g = (k: string) => r[H.indexOf(k)] ?? "";
  return { v: g("variant"), trial: +g("trial"), attempt: g("attempt"), counted: g("counted") === "yes", date: g("date"), block: g("block"), load1: +g("load1"), cost: +g("cost_total"), pass: g("grade") === "pass", grade: g("grade"), reason: g("reason") };
});
const rows = all.filter((r) => r.counted);
/** Every numeric column of a counted row, by header name (for the described figures). */
const numCols = table.slice(1).filter((r) => r.length > 1 && r[H.indexOf("counted")] === "yes").map((r) => ({ v: r[H.indexOf("variant")]!, date: r[H.indexOf("date")]!, get: (k: string) => Number(r[H.indexOf(k)]) }));
const VARIANTS = ["history-baseline", "history-cost", "history-only"];

// ---- test functions: the manager's readout.ts, unchanged ----
const mean = (a: number[]) => a.reduce((s, x) => s + x, 0) / a.length;
const sd = (a: number[]) => { const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)); };
function lgamma(x: number): number { const g = [76.18009172947146,-86.50532032941677,24.01409824083091,-1.231739572450155,0.1208650973866179e-2,-0.5395239384953e-5]; let y=x, t=x+5.5; t-=(x+0.5)*Math.log(t); let s=1.000000000190015; for (const c of g) s+=c/++y; return -t+Math.log(2.5066282746310005*s/x); }
function betacf(a:number,b:number,x:number){let qab=a+b,qap=a+1,qam=a-1,c=1,d=1-qab*x/qap;if(Math.abs(d)<1e-30)d=1e-30;d=1/d;let h=d;for(let m=1;m<=300;m++){const m2=2*m;let aa=m*(b-m)*x/((qam+m2)*(a+m2));d=1+aa*d;if(Math.abs(d)<1e-30)d=1e-30;c=1+aa/c;if(Math.abs(c)<1e-30)c=1e-30;d=1/d;h*=d*c;aa=-(a+m)*(qab+m)*x/((a+m2)*(qap+m2));d=1+aa*d;if(Math.abs(d)<1e-30)d=1e-30;c=1+aa/c;if(Math.abs(c)<1e-30)c=1e-30;d=1/d;const del=d*c;h*=del;if(Math.abs(del-1)<3e-12)break;}return h;}
function ibeta(a:number,b:number,x:number){if(x<=0)return 0;if(x>=1)return 1;const bt=Math.exp(lgamma(a+b)-lgamma(a)-lgamma(b)+a*Math.log(x)+b*Math.log(1-x));return x<(a+1)/(a+b+2)?bt*betacf(a,b,x)/a:1-bt*betacf(b,a,1-x)/b;}
const tp = (t:number,df:number)=> ibeta(df/2,0.5,df/(df+t*t));
function tq(df:number){let lo=0,hi=50;for(let i=0;i<200;i++){const m=(lo+hi)/2; if(tp(m,df)>0.05)lo=m;else hi=m;}return lo;}
function welch(a:number[],b:number[]){const va=sd(a)**2/a.length,vb=sd(b)**2/b.length,se=Math.sqrt(va+vb),d=mean(a)-mean(b),t=d/se,df=(va+vb)**2/(va**2/(a.length-1)+vb**2/(b.length-1));const q=tq(df);return{d,t,df,p:tp(t,df),lo:d-q*se,hi:d+q*se};}
function rng(seed:number){let s=seed>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
function boot(a:number[],b:number[]){const r=rng(346),out:number[]=[];for(let i=0;i<10000;i++){let sa=0,sb=0;for(let j=0;j<a.length;j++)sa+=a[Math.floor(r()*a.length)]!;for(let j=0;j<b.length;j++)sb+=b[Math.floor(r()*b.length)]!;out.push((sa/a.length)/(sb/b.length)-1);}out.sort((x,y)=>x-y);return[out[249]!,out[9749]!];}
const lf=(n:number)=>lgamma(n+1);
function fisher(a:number,b:number,c:number,d:number){const n=a+b+c+d,r1=a+b,c1=a+c;const pr=(x:number)=>Math.exp(lf(r1)+lf(n-r1)+lf(c1)+lf(n-c1)-lf(n)-lf(x)-lf(r1-x)-lf(c1-x)-lf(n-r1-c1+x));const p0=pr(a);let p=0;for(let x=Math.max(0,c1-(n-r1));x<=Math.min(r1,c1);x++){const q=pr(x);if(q<=p0*(1+1e-7))p+=q;}return Math.min(1,p);}
function holm(ps:number[]){const idx=ps.map((p,i)=>[p,i]).sort((x,y)=>x[0]!-y[0]!);const adj=new Array(ps.length);let run=0;idx.forEach(([p,i],k)=>{run=Math.max(run,Math.min(1,p!*(ps.length-k)));adj[i!]=run;});return adj;}
// ---- end of the manager's functions ----

const f2 = (x: number) => x.toFixed(2), f4 = (x: number) => x.toFixed(4), pc = (x: number) => (x * 100).toFixed(1) + "%";
const PAIRS: [string, string][] = [["history-cost", "history-baseline"], ["history-only", "history-baseline"], ["history-cost", "history-only"]];

function analyse(label: string, rs: Row[], pairs: [string, string][] = PAIRS) {
  console.log(`\n=== ${label} ===`);
  const by = (v: string) => rs.filter((r) => r.v === v);
  for (const v of VARIANTS) {
    const c = by(v).map((r) => r.cost), p = by(v).filter((r) => r.pass).length;
    console.log(`${v.padEnd(17)} n=${c.length} mean $${f4(mean(c))} sd ${f4(sd(c))}  pass ${p}/${c.length}`);
  }
  const W = pairs.map(([a, b]) => welch(by(a).map((r) => r.cost), by(b).map((r) => r.cost)));
  const F = pairs.map(([a, b]) => { const A = by(a), B = by(b); return fisher(A.filter((r) => r.pass).length, A.filter((r) => !r.pass).length, B.filter((r) => r.pass).length, B.filter((r) => !r.pass).length); });
  const hw = holm(W.map((w) => w.p)), hf = holm(F);
  pairs.forEach(([a, b], i) => {
    const w = W[i]!, mb = mean(by(b).map((r) => r.cost)), bt = boot(by(a).map((r) => r.cost), by(b).map((r) => r.cost));
    console.log(`${a} vs ${b}: diff $${f4(w.d)} (${pc(w.d / mb)}), 95% CI $${f2(w.lo)}..$${f2(w.hi)} (${pc(w.lo / mb)}..${pc(w.hi / mb)}), t ${w.t.toFixed(3)} df ${w.df.toFixed(1)}, Welch p ${w.p.toFixed(3)} Holm ${hw[i].toFixed(3)}; boot CI ${pc(bt[0]!)}..${pc(bt[1]!)}; Fisher p ${F[i]!.toFixed(3)} Holm ${hf[i].toFixed(3)}`);
  });
}

console.log(`round 4 analysis: ${rows.length} counted trials of ${all.length} attempts; cost = history-readout.ts recomputed (prereg section 6)`);
analyse("Primary: pooled, all counted trials (prereg 7, Amendment 13(g)1)", rows);
console.log("\nNote (Amendment 13(g)3): the madbench blocks are not balanced across the variants (0.66.0 holds 12 history-baseline, 13 history-cost and 16 history-only trials), so a block effect moves the pooled means by different amounts. The madbench 0.66.0 block below is the like-for-like comparison.");
analyse("madbench 0.59 block: the 19 counted trials of 20-23 Nov (Amendment 13(g)2; 7 of them have no madbench reading)", rows.filter((r) => r.date < "2026-12-01"));
analyse("madbench 0.66.0 block: the 41 counted trials of 10-14 Dec (Amendment 13(g)2)", rows.filter((r) => r.date >= "2026-12-01"));

console.log("\n=== Block difference (Amendment 13(g)2: reported, not tested) ===");
for (const v of VARIANTS) {
  const a = rows.filter((r) => r.v === v && r.date < "2026-12-01").map((r) => r.cost), b = rows.filter((r) => r.v === v && r.date >= "2026-12-01").map((r) => r.cost);
  console.log(`${v.padEnd(17)} 0.59 n=${a.length} mean $${f4(mean(a))} sd ${f4(sd(a))} | 0.66.0 n=${b.length} mean $${f4(mean(b))} sd ${f4(sd(b))} | 0.66.0 - 0.59 = $${f4(mean(b) - mean(a))}`);
}

analyse("Sensitivity, Amendment 1: B1 (history-baseline t1, claudish-2e349e91) excluded; the pairs with history-baseline", rows.filter((r) => !(r.v === "history-baseline" && r.trial === 1)), PAIRS.slice(0, 2));

const high = rows.filter((r) => r.load1 >= 30);
console.log(`\n=== Sensitivity, Amendment 10(d): start load1 under 30 and 30 or more ===`);
for (const v of VARIANTS) {
  const lo = rows.filter((r) => r.v === v && r.load1 < 30), hi = high.filter((r) => r.v === v);
  const d = (s: Row[]) => (s.length ? `n=${s.length} mean $${f4(mean(s.map((r) => r.cost)))} pass ${s.filter((r) => r.pass).length}/${s.length}` : "n=0");
  console.log(`${v.padEnd(17)} load1 < 30: ${d(lo)} | load1 >= 30: ${d(hi)}`);
}
console.log(`Trials at load1 >= 30: ${high.map((r) => `${r.v} t${r.trial} (load1 ${r.load1}, $${f4(r.cost)}, ${r.grade})`).join("; ") || "none"}. One group of one cannot be tested; the load1 < 30 subset is tested below.`);
analyse("Sensitivity, Amendment 10(d): counted trials with start load1 < 30", rows.filter((r) => r.load1 < 30));
console.log("Amendment 10(d) also asks for a view of the trials after Amendment 10 (2026-11-24). No counted trial started on 2026-11-24 after it, so that view is the madbench 0.66.0 block above.");

const refused = all.filter((r) => !r.counted && r.v === "history-only" && r.trial === 5 && (r.attempt === "a1" || r.attempt === "a5"));
analyse(`Sensitivity, Amendment 12(e), post hoc: the 2 refused history-only runs (t5 a1 $${f4(refused[0]!.cost)}, t5 a5 $${f4(refused[1]!.cost)}) kept as failed runs, cost as a lower bound`, [...rows, ...refused.map((r) => ({ ...r, pass: false }))]);

console.log("\n=== Exclusions per variant (Amendment 9 point 5) ===");
for (const v of VARIANTS) {
  const x = all.filter((r) => !r.counted && r.v === v);
  console.log(`${v.padEnd(17)} ${x.length} excluded, $${f4(x.reduce((s, r) => s + (r.cost || 0), 0))}`);
  for (const r of x) console.log(`  t${r.trial} ${r.attempt} ${r.date} $${f4(r.cost || 0)}  ${r.reason.slice(0, 110)}`);
}
console.log(`Total excluded spend: $${f4(all.filter((r) => !r.counted).reduce((s, r) => s + (r.cost || 0), 0))} (stop at $60, prereg section 8)`);
const counted$ = VARIANTS.map((v) => rows.filter((r) => r.v === v).reduce((s, r) => s + r.cost, 0));
const excluded$ = all.filter((r) => !r.counted).reduce((s, r) => s + (r.cost || 0), 0);
console.log(`Spend at list prices (pricing.ts), counted: history-baseline $${f4(counted$[0]!)}, history-cost $${f4(counted$[1]!)}, history-only $${f4(counted$[2]!)}, total $${f4(counted$[0]! + counted$[1]! + counted$[2]!)}; with excluded attempts $${f4(counted$[0]! + counted$[1]! + counted$[2]! + excluded$)}. Billing was the Claude subscription for the trials' Claude Code and the API key for the Haiku calls; these are list-price equivalents, not invoices.`);

console.log("\n=== Quality: counted trials that failed the grade (prereg 6 secondary; 114 hidden tests) ===");
const qual = table.slice(1).filter((r) => r.length > 1 && r[H.indexOf("counted")] === "yes" && r[H.indexOf("grade")] !== "pass");
for (const r of qual) {
  const g = (k: string) => r[H.indexOf(k)] ?? "";
  console.log(`${g("variant").padEnd(17)} t${g("trial").padEnd(3)} ${g("date")} ${g("block").padEnd(6)} passed ${g("graded_passed")} failed ${g("graded_failed")}: ${g("failing_tests")}`);
}
const testCount = new Map<string, number>();
for (const r of qual) for (const t of (r[H.indexOf("failing_tests")] ?? "").split(" | ").filter(Boolean)) testCount.set(t, (testCount.get(t) ?? 0) + 1);
console.log("Failing tests, by number of failed trials:");
for (const [t, n] of [...testCount].sort((a, b) => b[1] - a[1])) console.log(`  ${n}x ${t}`);

console.log("\n=== Described, not tested (prereg 6), counted trials: mean [min .. max] per variant ===");
const DESCRIBED: [string, string, number][] = [
  ["runtime_min", "runtime, madbench session (min)", 1],
  ["launch_to_end_min", "launch to end (min)", 1],
  ["requests", "requests", 1],
  ["cc_compactions", "Claude Code compactions", 2],
  ["swaps", "history swaps", 2],
  ["holds", "history holds", 2],
  ["compressed_outputs", "compressed tool outputs", 2],
  ["max_input", "max_input (tokens)", 0],
  ["input_tokens", "fresh input tokens", 0],
  ["cache_read_tokens", "cache read tokens", 0],
  ["cache_write_tokens", "cache write tokens", 0],
  ["output_tokens", "output tokens", 0],
  ["haiku_calls", "Haiku compaction calls", 1],
  ["haiku_cost", "Haiku cost ($)", 4],
];
for (const [scope, pick] of [["pooled", () => true], ["madbench 0.59 block", (d: string) => d < "2026-12-01"], ["madbench 0.66.0 block", (d: string) => d >= "2026-12-01"]] as [string, (d: string) => boolean][]) {
  console.log(`-- ${scope}`);
  for (const [k, label, dp] of DESCRIBED) {
    const cells = VARIANTS.map((v) => {
      const x = numCols.filter((r) => r.v === v && pick(r.date)).map((r) => r.get(k));
      return `${mean(x).toFixed(dp)} [${Math.min(...x).toFixed(dp)} .. ${Math.max(...x).toFixed(dp)}]`.padEnd(30);
    });
    console.log(`${label.padEnd(32)} base ${cells[0]} cost ${cells[1]} only ${cells[2]}`);
  }
}
const over = numCols.filter((r) => r.get("max_input") > 200_000);
console.log(`Trials with a request over 200,000 input tokens: ${over.length} (${over.map((r) => `${r.v} max_input ${r.get("max_input")}`).join("; ")})`);
console.log("Not computed here: the after-swap write share of cache-write cost (prereg 6); trials.csv holds no per-request cache-write split by swap.");

console.log("\n=== Day check (prereg 7: per day and variant n, mean, sd; described, not tested) ===");
for (const d of [...new Set(rows.map((r) => r.date))].sort()) {
  const s = (v: string) => { const c = rows.filter((r) => r.date === d && r.v === v).map((r) => r.cost); return !c.length ? "-" : c.length === 1 ? `1x $${f2(c[0]!)} sd -` : `${c.length}x $${f2(mean(c))} sd ${f2(sd(c))}`; };
  const blocks = new Set(rows.filter((r) => r.date === d).map((r) => r.block));
  const nb = [...blocks].filter((b) => b !== "pre").length;
  const label = blocks.has("pre") ? "pre-block trials" : `${nb} block${nb === 1 ? "" : "s"}${nb > 2 ? " (more than 2: Amendment 14)" : ""}`;
  console.log(`${d}  base ${s("history-baseline").padEnd(18)} cost ${s("history-cost").padEnd(18)} only ${s("history-only").padEnd(18)} ${label}`);
}
