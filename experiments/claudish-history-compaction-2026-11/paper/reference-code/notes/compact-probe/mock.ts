// A mock Anthropic Messages endpoint for capturing Claude Code's compaction
// requests. Every request is appended in full to LOG with a sequence number.
// The first request offering Read with no tool_result answers a Read tool_use
// and reports BIG input tokens, so Claude Code auto-compacts before its next
// request. Every other request answers text shaped like a compaction summary,
// with small usage.
import { appendFileSync } from "node:fs";

const PORT = Number(process.env.MOCK_PORT ?? 47821);
const READ_PATH = process.env.READ_PATH ?? "/nonexistent";
const LOG = process.env.MOCK_LOG ?? "/nonexistent/requests.jsonl";
const BIG = Number(process.env.BIG_INPUT ?? 185000);
let seq = 0;
let servedTool = false;

function sse(content: Array<Record<string, unknown>>, stop: string, inputTokens: number): Response {
  const ev: Array<[string, unknown]> = [
    ["message_start", { type: "message_start", message: { id: `msg_mock_${seq}`, type: "message", role: "assistant", model: "claude-sonnet-5-5", content: [], stop_reason: null, usage: { input_tokens: inputTokens, output_tokens: 1, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 } } }],
  ];
  content.forEach((block, index) => {
    if (block.type === "text") {
      ev.push(["content_block_start", { type: "content_block_start", index, content_block: { type: "text", text: "" } }]);
      ev.push(["content_block_delta", { type: "content_block_delta", index, delta: { type: "text_delta", text: block.text } }]);
    } else {
      ev.push(["content_block_start", { type: "content_block_start", index, content_block: { type: "tool_use", id: block.id, name: block.name, input: {} } }]);
      ev.push(["content_block_delta", { type: "content_block_delta", index, delta: { type: "input_json_delta", partial_json: JSON.stringify(block.input) } }]);
    }
    ev.push(["content_block_stop", { type: "content_block_stop", index }]);
  });
  ev.push(["message_delta", { type: "message_delta", delta: { stop_reason: stop }, usage: { input_tokens: inputTokens, output_tokens: 20 } }]);
  ev.push(["message_stop", { type: "message_stop" }]);
  const body = ev.map(([e, d]) => `event: ${e}\ndata: ${JSON.stringify(d)}\n\n`).join("");
  return new Response(body, { headers: { "content-type": "text/event-stream" } });
}

Bun.serve({
  port: PORT,
  hostname: "127.0.0.1",
  async fetch(req) {
    const url = new URL(req.url);
    const text = req.method === "POST" ? await req.text() : "";
    seq += 1;
    const headers: Record<string, string> = {};
    for (const [k, v] of req.headers) {
      if (k === "x-api-key" || k === "authorization") continue;
      headers[k] = v;
    }
    appendFileSync(LOG, `${JSON.stringify({ seq, at: new Date().toISOString(), path: url.pathname, headers, body: text })}\n`);
    if (url.pathname.endsWith("/count_tokens")) return Response.json({ input_tokens: 10 });
    if (!url.pathname.endsWith("/v1/messages")) return Response.json({});
    const body = JSON.parse(text) as { messages: unknown[]; tools?: unknown[] };
    const hasToolResult = JSON.stringify(body.messages).includes('"tool_result"');
    const hasRead = JSON.stringify(body.tools ?? []).includes('"Read"');
    if (!servedTool && !hasToolResult && hasRead) {
      servedTool = true;
      return sse([{ type: "tool_use", id: "toolu_mock_1", name: "Read", input: { file_path: READ_PATH } }], "tool_use", BIG);
    }
    const lastText = JSON.stringify(body.messages[body.messages.length - 1] ?? "");
    const small = /summar/i.test(lastText);
    return sse([{ type: "text", text: "<analysis>mock</analysis>\n<summary>MOCK SUMMARY</summary>" }], "end_turn", small ? 10 : BIG);
  },
});
console.log(`mock listening on ${PORT}`);
