// The manager's gate on build 28c75fcf, for one cost trial's claudish log:
//   1. invalid_request_error = 0;
//   2. every swap line keeps its inline system messages verbatim;
//   3. no two forced swaps fewer than GAP main requests apart;
//   4. at least one hold whose reason names the last forced swap's gap
//      ("the last forced swap left N requests"), or no back-to-back forced
//      swaps at all.
// A forced swap is a swap whose decision line (the newest "history decision"
// line before the swap line) is a swap with the reason that starts
// "the next request crosses Claude Code's compaction point".
// Back-to-back: two consecutive swaps that are both forced.
// A main request is one message_start whose model is not Haiku.
//
//   bun forced-gate.ts <claudish log> [min gap between forced swaps, default 10]
export {};
const [file, gapArg] = process.argv.slice(2);
const GAP = Number(gapArg ?? 10);
const CROSSES = "the next request crosses Claude Code's compaction point";
const text = await Bun.file(file!).text();
let ts = "";
let invalid = 0;
let lastDecision = "";
const swaps: { ts: string; line: string; forced: boolean }[] = [];
const holds: string[] = [];
const mains: string[] = [];
for (const line of text.split("\n")) {
  const t = line.match(/^\[(\d{4}-\d\d-\d\dT[\d:.]+Z)\]/);
  if (t) ts = t[1]!;
  if (line.includes("invalid_request_error")) invalid++;
  if (t && line.includes("[compaction] history decision")) {
    lastDecision = line;
    if (/: hold,/.test(line)) holds.push(line);
  }
  if (t && line.includes("[compaction] history swap in session")) {
    const forced = /: swap,/.test(lastDecision) && lastDecision.includes(`reason=${CROSSES}`);
    swaps.push({ ts, line, forced });
  }
  if (line.startsWith('data: {"type":"message_start"')) {
    try {
      const m = JSON.parse(line.slice(6)).message;
      if (!/haiku/.test(m.model ?? "")) mains.push(ts);
    } catch {}
  }
}
const between = (a: string, b: string) => mains.filter((m) => m > a && m <= b).length;
const verbatim = swaps.filter((s) => /inline system messages? kept verbatim/.test(s.line)).length;
const forcedSwaps = swaps.filter((s) => s.forced);
const forcedGaps: number[] = [];
for (let i = 1; i < forcedSwaps.length; i++) forcedGaps.push(between(forcedSwaps[i - 1]!.ts, forcedSwaps[i]!.ts));
let backToBack = 0;
for (let i = 1; i < swaps.length; i++) if (swaps[i - 1]!.forced && swaps[i]!.forced) backToBack++;
const gapHolds = holds.filter((h) => /the last forced swap left \d+ requests/.test(h));
const minForcedGap = forcedGaps.length ? Math.min(...forcedGaps) : Infinity;
const ok = {
  invalid: invalid === 0,
  verbatim: verbatim === swaps.length,
  gap: minForcedGap >= GAP,
  hold: gapHolds.length >= 1 || backToBack === 0,
};
const allGaps: number[] = [];
for (let i = 1; i < swaps.length; i++) allGaps.push(between(swaps[i - 1]!.ts, swaps[i]!.ts));
console.log(`invalid_request_error=${invalid} -> ${ok.invalid ? "holds" : "FAILS"}`);
console.log(`swap lines with inline system messages kept verbatim: ${verbatim} of ${swaps.length} -> ${ok.verbatim ? "holds" : "FAILS"}`);
console.log(`forced swaps ${forcedSwaps.length} of ${swaps.length}; main requests between forced swaps: ${forcedGaps.join(", ") || "(fewer than two)"}; min ${forcedGaps.length ? minForcedGap : "n/a"} (min ${GAP}) -> ${ok.gap ? "holds" : "FAILS"}`);
console.log(`holds naming the last forced swap's gap: ${gapHolds.length}; back-to-back forced swaps: ${backToBack} -> ${ok.hold ? "holds" : "FAILS"}`);
console.log(`all swaps: main requests between: ${allGaps.join(", ") || "(one swap or none)"}; holds ${holds.length}; main requests ${mains.length}`);
for (const s of swaps) console.log(`  ${s.ts} ${s.forced ? "FORCED" : "early "} ${s.line.replace(/^.*?: messages/, "messages").slice(0, 160)}`);
for (const h of gapHolds) console.log(`  hold: ${h.replace(/^.*?reason=/, "reason=").slice(0, 200)}`);
console.log(Object.values(ok).every(Boolean) ? "FORCED-GATE PASS" : "FORCED-GATE FAIL");
