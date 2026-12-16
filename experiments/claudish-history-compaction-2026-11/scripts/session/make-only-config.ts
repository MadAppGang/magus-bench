// Writes policy-only-config.json: policy-cost-config.json with
// compaction.toolOutputs.enabled set to false and nothing else changed.
// Prints a diff of the two configs with every key-like value masked; never
// prints a secret.
//   bun make-only-config.ts <session dir>
import { chmodSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const dir = process.argv[2]!;
const src = join(dir, "policy-cost-config.json");
const dst = join(dir, "policy-only-config.json");
const cost = JSON.parse(readFileSync(src, "utf-8"));
const only = structuredClone(cost);
if (only?.compaction?.toolOutputs?.enabled !== true) {
  console.log("MAKE-ONLY-CONFIG REFUSED: compaction.toolOutputs.enabled is not true in the cost config");
  process.exit(1);
}
only.compaction.toolOutputs.enabled = false;
writeFileSync(dst, `${JSON.stringify(only, null, 2)}\n`);
chmodSync(dst, statSync(src).mode & 0o777);

const secret = /key|token|secret|password/i;
const flat = (o: unknown, p = ""): Map<string, string> => {
  const out = new Map<string, string>();
  if (o && typeof o === "object" && !Array.isArray(o)) {
    for (const [k, v] of Object.entries(o)) {
      const path = p ? `${p}.${k}` : k;
      if (v && typeof v === "object" && !Array.isArray(v)) for (const [a, b] of flat(v, path)) out.set(a, b);
      else out.set(path, secret.test(k) && typeof v === "string" ? "<masked>" : JSON.stringify(v));
    }
  }
  return out;
};
const a = flat(cost);
const b = flat(JSON.parse(readFileSync(dst, "utf-8")));
let changed = 0;
for (const path of new Set([...a.keys(), ...b.keys()])) {
  if (a.get(path) !== b.get(path)) {
    changed++;
    console.log(`- ${path}: ${a.get(path) ?? "(absent)"}`);
    console.log(`+ ${path}: ${b.get(path) ?? "(absent)"}`);
  }
}
const mode = (statSync(dst).mode & 0o777).toString(8);
console.log(`MAKE-ONLY-CONFIG fields=${a.size}/${b.size} changed=${changed} mode=${mode}`);
