// Effort check for one cost trial on a build that resolves the summary-call
// effort per call. The compaction client logs the effort on its first call
// and each time it changes:
//   [compaction] output_config.effort not sent: ... (yet)
//   [compaction] output_config.effort sent: "low", from the catalog wire of ...
// The check passes when a sent "low" line comes before the first history swap
// and no "not sent" line comes after the first sent line (a summary request
// that lost its effort once the catalog existed).
//
//   bun effort-check.ts <claudish log>
// Prints EFFORT-CHECK PASS|FAIL|PENDING with the line numbers. PENDING: no
// swap and no sent line yet (a live log). Exit 1 on FAIL.
import { readFileSync } from "node:fs";

const lines = readFileSync(process.argv[2]!, "utf-8").split("\n");
let firstSent = -1;
let firstSentValue = "";
let firstSwap = -1;
let notSentBefore = 0;
const notSentAfter: number[] = [];
const otherSent: string[] = [];
lines.forEach((line, i) => {
  const n = i + 1;
  if (line.includes("[compaction] output_config.effort not sent")) {
    if (firstSent < 0) notSentBefore++;
    else notSentAfter.push(n);
  }
  const sent = line.match(/\[compaction\] output_config\.effort sent: (\S+),/);
  if (sent) {
    if (firstSent < 0) {
      firstSent = n;
      firstSentValue = sent[1]!;
    } else if (sent[1] !== '"low"') otherSent.push(`${n}:${sent[1]}`);
  }
  if (firstSwap < 0 && line.includes("history swap in session")) firstSwap = n;
});

const facts = `first_sent=${firstSent < 0 ? "none" : `${firstSent}:${firstSentValue}`} not_sent_before=${notSentBefore} not_sent_after=${notSentAfter.length ? notSentAfter.join(",") : 0} other_sent=${otherSent.length ? otherSent.join(",") : 0} first_swap=${firstSwap < 0 ? "none" : firstSwap}`;
const fail =
  notSentAfter.length > 0 ||
  otherSent.length > 0 ||
  (firstSent > 0 && firstSentValue !== '"low"') ||
  (firstSwap > 0 && (firstSent < 0 || firstSent > firstSwap));
if (fail) {
  console.log(`EFFORT-CHECK FAIL ${facts}`);
  process.exit(1);
}
console.log(`EFFORT-CHECK ${firstSent > 0 ? "PASS" : "PENDING"} ${facts}`);
