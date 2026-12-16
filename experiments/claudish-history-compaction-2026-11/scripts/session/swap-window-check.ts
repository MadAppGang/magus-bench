// Read-only check of one swap for a cost trial.
//   bun swap-window-check.ts <store record .json> <from ISO> <to ISO> <transcript.jsonl...>
// Prints the summary lines that name the window rules, then every tool call
// and every assistant text in [from, to] across the transcripts, oldest first.
import { readFileSync } from "node:fs";

const [record, from, to, ...transcripts] = process.argv.slice(2) as [string, string, string, ...string[]];
const summary: string = JSON.parse(readFileSync(record, "utf-8")).summary ?? "";
const words =
  /context.?window|CLAUDISH_CONTEXT_WINDOW|limit|ollama|lmstudio|lm studio|vllm|other local|local provider|128[_,]?000|64[_,]?000|32768|lesser|claude-runner|computeMainThreadContextWindow/i;
console.log(`== summary ${summary.length} chars; matching lines:`);
summary.split("\n").forEach((line, i) => {
  if (words.test(line)) console.log(`  [${i + 1}] ${line}`);
});

type Row = { ts: string; text: string };
const rows: Row[] = [];
for (const path of transcripts) {
  const name = path.replace(/^.*\//, "").replace(/^k-scoped-opus-cost-t2\.?/, "").replace(/\.jsonl$/, "") || "main";
  for (const line of readFileSync(path, "utf-8").split("\n")) {
    let r: any;
    try {
      r = JSON.parse(line);
    } catch {
      continue;
    }
    if (typeof r.timestamp !== "string" || r.timestamp < from || r.timestamp > to) continue;
    const content = r.message?.content;
    if (r.type !== "assistant" || !Array.isArray(content)) continue;
    for (const b of content) {
      if (b.type === "tool_use") {
        const i = b.input ?? {};
        const what = String(i.file_path ?? i.command ?? i.pattern ?? i.description ?? "")
          .replace(/^.*packages\/cli\//, "")
          .replace(/\s+/g, " ")
          .slice(0, 120);
        const range = `${i.offset ? ` offset=${i.offset}` : ""}${i.limit ? ` limit=${i.limit}` : ""}`;
        rows.push({ ts: r.timestamp, text: `${name || "main"} TOOL ${b.name} ${what}${range}` });
      } else if (b.type === "text" && b.text.trim()) {
        rows.push({ ts: r.timestamp, text: `${name || "main"} TEXT ${b.text.replace(/\s+/g, " ").slice(0, 400)}` });
      }
    }
  }
}
rows.sort((a, b) => a.ts.localeCompare(b.ts));
console.log(`== activity ${from} .. ${to}`);
for (const r of rows) console.log(`${r.ts} ${r.text}`);
