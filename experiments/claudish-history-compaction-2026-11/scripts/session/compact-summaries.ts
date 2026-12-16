// For each main transcript: every record holding turn 4's text (any type), and
// each compaction summary with the previous and next turn_duration, so a
// compaction inside a turn can be told from one between turns.
export {};
const needle = "what were the two exploration subagents in the first turn";
for (const path of process.argv.slice(2)) {
  const rows: any[] = [];
  for (const l of (await Bun.file(path).text()).split("\n")) {
    if (!l) continue;
    try { rows.push({ ...JSON.parse(l), _has: l.includes(needle) }); } catch {}
  }
  console.log("==", path.split("/").pop());
  for (const r of rows) {
    if (r._has) console.log("  T4TEXT", r.timestamp ?? "-", r.type, r.subtype ?? "", r.operation ?? "", "attachment:", r.attachment?.type ?? "-", r.attachment?.commandMode ?? "", "origin:", r.turnOrigin ?? "-");
  }
  const main = rows.filter((r) => r.isSidechain !== true && r.timestamp);
  const ends = main.filter((r) => r.subtype === "turn_duration").map((r) => r.timestamp).sort();
  for (const r of main.filter((r) => r.isCompactSummary)) {
    const c = r.message?.content;
    const prompts = main.filter((x) => x.type === "user" && typeof x.message?.content === "string" && !x.isCompactSummary && !x.isMeta).map((x) => x.timestamp).sort();
    const started = prompts.filter((t) => t < r.timestamp).pop();
    const ended = ends.filter((t) => t < r.timestamp).pop();
    console.log("  SUMMARY", r.timestamp, "content:", typeof c, "origin:", r.turnOrigin ?? "-", "inside turn:", !!started && (!ended || ended < started), "last prompt", started ?? "-", "last turn end", ended ?? "-");
  }
}
