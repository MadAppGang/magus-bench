const read = (f: string) =>
  require("fs").readFileSync(f, "utf8").trim().split("\n").map((l: string) => JSON.parse(l));
const [file, a, b] = [process.argv[2], Number(process.argv[3]), Number(process.argv[4])];
const rs = read(file);
const A = rs.find((r: any) => r.seq === a);
const B = rs.find((r: any) => r.seq === b);
const keys = new Set([...Object.keys(A.headers), ...Object.keys(B.headers)]);
for (const k of keys) if (A.headers[k] !== B.headers[k]) console.log("header", k, "|", A.headers[k], "=>", B.headers[k]);
const ba = JSON.parse(A.body);
const bb = JSON.parse(B.body);
for (const k of new Set([...Object.keys(ba), ...Object.keys(bb)])) {
  if (k === "messages") continue;
  const x = JSON.stringify(ba[k]);
  const y = JSON.stringify(bb[k]);
  if (x !== y) console.log("body", k, "|", (x ?? "").slice(0, 300), "=>", (y ?? "").slice(0, 300));
}
const m = bb.messages;
const last = m[m.length - 1];
const t =
  typeof last.content === "string"
    ? last.content
    : last.content.filter((c: any) => c.type === "text").map((c: any) => c.text).join("\n");
console.log(
  "LAST role", last.role, "content",
  typeof last.content === "string" ? "string" : `blocks:${last.content.map((c: any) => c.type).join(",")}`,
  "chars", t.length
);
console.log("HEAD>>", t.slice(0, 400));
console.log("TAIL>>", t.slice(-400));
