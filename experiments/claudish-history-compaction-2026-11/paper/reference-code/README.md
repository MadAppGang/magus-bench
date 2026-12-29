# Reference code: the history compaction under test

This folder holds the claudish code that the study tested. It is reference
material for the paper. It was never merged into claudish and never shipped in a
claudish release. The study found that it gives no measurable cost saving on
cached sessions (`../../RESULTS.md`), so it will not ship.

## Where it comes from

| Item | Value |
|---|---|
| Pull request | https://github.com/MadAppGang/claudish/pull/428 (draft, not merged) |
| Commit under test | `74313efa64e23e203971651e3e5eb5ce51249378` (branch `worktree-mtl-346-compaction`) |
| Base commit on claudish `main` | `d6820d8051bad9d086a102f8af53684e182116e8` (the `v14.27.0` changelog commit, 2026-11-16) |
| Size of the change | 93 files, 14,865 lines added, 95 removed |
| Binary the trials ran | `claudish-74313efa`, sha256 `d314f0f6143378f1503e434f23c0bfc3fe6555af042feac46cfe8e3293a05769` (see `../../methods.md` section 4). A copy is in the private archive named in `../earlier-rounds/README.md` |

The pull request branch can be deleted later. This folder keeps the code
readable without it.

## What is here

| Path | Content |
|---|---|
| `src/` | The 93 changed files exactly as they are at commit `74313efa`, at their claudish paths. `FILES.txt` lists them. |
| `pr-428.diff` | The full diff from the base commit to `74313efa`. Apply it to the base commit to rebuild the tested tree. |
| `review/pr-428-review-findings.md` | The combined findings of the code review of the pull request (2026-11-20). |
| `notes/architecture.md` | The design written before the code (2026-11-15). |
| `notes/report.md` | The development report: tests, live checks, open issues (2026-11-16). |
| `notes/compact-probe/` | Recordings of the requests Claude Code itself sends when it compacts a conversation, automatically (`auto-compact-requests.jsonl`, 4 records) and by `/compact` (`manual-compact-requests.jsonl`, 3 records), with the mock server and the diff script used to record them. |

The code to read first:

- `src/packages/cli/src/compaction/history.ts`: the history compaction and the cost policy (the `history-cost` variant).
- `src/packages/cli/src/compaction/swap-policy.ts`: when a compacted history replaces the original in a request.
- `src/packages/cli/src/compaction/cache-prices.ts`: the cache prices the cost policy weighs.
- `src/packages/cli/src/compaction/haiku-client.ts`: the Haiku call that writes the summary.
- `src/ai-docs/architecture/compaction.md`: the rationale, as written in the pull request.

## Redaction

The files in `notes/` and `review/` passed through the same rules as the public
snapshot (`REDACTION.md` of
https://github.com/MadAppGang/claudish-history-compaction-2026): home paths,
temp folders and the author's email are replaced. `src/` and `pr-428.diff` are
unchanged, because the same code is already public on the pull request. The
key-like strings in them are placeholders (`sk-or-v1-...`, `Bearer INBOUND_LOGIN`).

## License

The code in `src/` and `pr-428.diff` is claudish code, MIT-licensed like
claudish (`packages/cli/package.json`). The notes are CC BY 4.0, like the rest of the package documents.
