// Checks every typed user turn of one session transcript against the bench
// file's prompt and follow-ups for one Scenario (each trimmed).
//   bun turn-check.ts <madbench.yaml> <scenario> <transcript.jsonl>
// Prints "TURNS-OK <n> of <want>" (exit 0) or "TURN-SHORT turn <k> ..." for the
// first turn whose text differs from the expected one (exit 2). Turns not yet
// recorded are not an error; a turn beyond the list is reported, not stopped.
const [yamlPath, scenario, transcript] = process.argv.slice(2);
const doc = Bun.YAML.parse(await Bun.file(yamlPath).text()) as any;
const list = Array.isArray(doc.scenarios) ? doc.scenarios : Object.entries(doc.scenarios).map(([name, v]: [string, any]) => ({ name, ...v }));
const sc = list.find((s: any) => s.name === scenario);
if (!sc) { console.log(`TURN-CHECK-ERROR no scenario ${scenario}`); process.exit(3); }
const want: string[] = [sc.prompt ?? "", ...(sc.follow_ups ?? [])].map((t: any) => String(t).trim());

const got: string[] = [];
for (const line of (await Bun.file(transcript).text()).split("\n")) {
  let r: any;
  try { r = JSON.parse(line); } catch { continue; }
  if (r.type !== "user" || r.isMeta || r.isSidechain || r.isCompactSummary) continue;
  const c = r.message?.content;
  const t = typeof c === "string" ? c : Array.isArray(c) ? c.filter((b: any) => b?.type === "text").map((b: any) => b.text).join(" ") : "";
  if (!t) continue;
  // Claude Code's own records, never typed by the driver.
  if (/^(<command-|<local-command|Caveat:|\[Request interrupted|This session is being continued)/.test(t)) continue;
  got.push(t.trim());
}

for (let k = 0; k < got.length; k++) {
  if (k >= want.length) { console.log(`TURNS-EXTRA turn ${k + 1}: ${got[k].length} chars: ${JSON.stringify(got[k].slice(0, 80))}`); continue; }
  if (got[k] === want[k]) continue;
  const g = got[k], w = want[k];
  let i = 0;
  while (i < g.length && g[i] === w[i]) i++;
  let j = 0;
  while (j < g.length - i && g[g.length - 1 - j] === w[w.length - 1 - j]) j++;
  const lost = w.slice(i, w.length - j);
  console.log(`TURN-SHORT turn ${k + 1}: got ${g.length} want ${w.length} chars; lost ${i}..${w.length - j} (${Buffer.byteLength(lost)} bytes); ${g.length - i - j} chars not expected`);
  process.exit(2);
}
console.log(`TURNS-OK ${Math.min(got.length, want.length)} of ${want.length}`);
