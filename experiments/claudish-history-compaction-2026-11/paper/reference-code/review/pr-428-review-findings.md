# PR #428 at 28c75fcf: combined external review findings

Two reviewers, both REQUEST_CHANGES: gpt-6.2-sol (response-02.md) and gemini-4-neon
(response-01.md), in this folder. Full text and failure scenarios are in those files.
Nothing below is verified yet.

## Found by both reviewers

| ID | Where | Claim |
|---|---|---|
| A1 | `history.ts:1244` | `pricesOf` takes `body.model`, not `routedModel`: a role-mapped or foreign route (glm@, local) is priced as Claude. gemini 1, gpt 6 |
| A2 | `swap-policy.ts:219`, `:248` | forced and cold-cache branches swap with `removedTokens` 0, or a summary larger than what it replaces. gemini 2, gpt 8 |
| A3 | `history.ts:283-300`, `:562` | `isHumanTurnStart` needs a text block: an image-only user turn is not a turn start, the image is lost, the previous turn's prompt is pinned. gpt 2, gemini 8 |
| A4 | `inline-system-messages.test.ts:182`, `:209` | mock reads `init.body` but the client calls `fetch(request)` with one argument: the assertions inspect "" and cannot fail. Same `init.signal` issue at `history-swap-policy.test.ts:341`. gpt 10, gemini 4 |

## Found by gpt-6.2-sol only

| ID | Where | Claim |
|---|---|---|
| G1 | `history.ts:700`, `:1146` | replay keeps signed thinking blocks after the earlier history changed (Claude Code dropped a reminder): API 400 under history binding. `history-swap-replay.test.ts:374` expects it to pass |
| G2 | `history.ts:674`, `:704` | moving inline system messages into the kept tail can bring back an instruction already cleared (`clear_at: next_user_message`) |
| G3 | `haiku-client.ts:165` | key-signed fetch follows a cross-origin redirect; `x-api-key` is not stripped. Use `redirect: "error"` or "manual" |
| G4 | `haiku-client.ts:154`, `config.ts:304` | `output_config.effort` sent to an accepted model that rejects it (claude-haiku-4-5) |
| G5 | `swap-policy.ts:248`, `cache-prices.ts:66` | cold-cache branch treats a mixed 5 min / 1 h cache as fully expired after 5 min |
| G6 | `real-count.ts:168` | overlapping requests: a late older response is read as a drop and resets the growth window |
| G7 | `request.blind.test.ts:292` | `bad-model` case passes even if model validation accepts the bad name (credential stub returns absent) |

## Found by gemini-4-neon only

| ID | Where | Claim |
|---|---|---|
| M1 | `history.ts:924-929` | `topicDecision` reads `original[length-1]` (can be an inline system message, so topic never runs) and counts the unswapped payload against `floorTokens` |
| M2 | `history.ts:1252` | `pinnedPromptTooLarge` ignores the fixed system + tools prefix: a swap can still land above Claude Code's compaction point |
| M3 | `swap-policy.ts:219-229` | no repeat-swap brake when `ratios` is undefined (nStar undefined); unmeasured branch taken when growth is undefined right after a swap even though ccCompactedTokens is known |
| M4 | `history.ts:1452` | `summaryLatency` updated on failed / timed-out / cancelled summaries, which skews `projectedTokens` |

## Open, not proven by either

- whether every model and thinking mode accepts a mid-turn continuation with thinking stripped from kept assistant messages
- whether foreign adapters accept consecutive user messages and inline system messages after a swap
