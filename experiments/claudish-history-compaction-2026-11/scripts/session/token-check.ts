// Zero-cost check that a Claude Code OAuth token is accepted: one GET to the
// OAuth profile endpoint, no model request. Prints only the HTTP status and
// the top-level key names of the answer; never the token or any value.
// On HTTP 200 it writes <token file>.ok (a timestamp only), which
// run-trials.sh reads as the login gate.
//
//   bun token-check.ts <token file>
const file = process.argv[2];
if (!file) {
  console.log("TOKEN-CHECK usage: bun token-check.ts <token file>");
  process.exit(2);
}
const token = (await Bun.file(file).text()).trim();
if (!token.startsWith("sk-ant-oat01-")) {
  console.log("TOKEN-CHECK FAIL: the file does not hold an sk-ant-oat01- token");
  process.exit(1);
}
// A setup-token holds the inference scope only (the profile endpoint answers
// 403 permission_error for it), so the check counts tokens: model access is
// required, nothing is generated, and the endpoint is free.
const res = await fetch("https://api.anthropic.com/v1/messages/count_tokens", {
  method: "POST",
  headers: {
    authorization: `Bearer ${token}`,
    "anthropic-beta": "oauth-2025-04-20",
    "anthropic-version": "2023-06-01",
    "content-type": "application/json",
  },
  body: JSON.stringify({ model: "claude-sonnet-5-5", messages: [{ role: "user", content: "hi" }] }),
});
let detail = "-";
try {
  const body = (await res.json()) as { input_tokens?: number; error?: { type?: string; message?: string } };
  detail = res.status === 200 ? `input_tokens ${body.input_tokens}` : `${body.error?.type}: ${body.error?.message}`;
} catch {
  detail = "not JSON";
}
console.log(`TOKEN-CHECK HTTP ${res.status}; ${detail}`);
if (res.status === 200) {
  await Bun.write(`${file}.ok`, `${new Date().toISOString()}\n`);
  process.exit(0);
}
process.exit(1);
