# Raw records of the counted trials

The raw records are not in this folder: they are 426 files, 2.73 GB. Their list,
with sizes and sha256, is [`MANIFEST.tsv`](MANIFEST.tsv), written by
`../tools/build-manifest.ts`.

| Kind | Files | Size | What it is |
|---|---|---|---|
| `madbench-report` | 60 | 2,163 MB | madbench's report of the trial (`<report>.json`): every Session event, the checks, the grade evidence, `duration` |
| `session-transcript` | 60 | 235 MB | Claude Code's main session transcript (`.jsonl`) |
| `subagent-transcript` | 186 | 107 MB | the transcripts of the agent's subagents |
| `claudish-debug-log` | 120 | 229 MB | claudish's `--debug-claudish` logs of the launch; the largest one per trial is the main log the cost readout reads |

Local copy: on the study's Mac, every file is also in `raw/` in this folder,
at its `MANIFEST.tsv` path (for example
`raw/ai-docs/sessions/context-reduction-bench-20261114-101500-a7c3/k-scoped-opus-baseline-t1.json`).
The copy was made on 2026-12-16 and all 426 files matched their size and
sha256. `../.gitignore` keeps `raw/` out of git, so a clone has only the
manifest.

Origin: the paths in `MANIFEST.tsv` are relative to the root of the
claudish worktree `mtl-346-bench` on the study's Mac. Reports and transcripts are
in `ai-docs/sessions/context-reduction-bench-20261114-101500-a7c3/`, which git
ignores; debug logs are in `ai-docs/benches/context-reduction/out/`, also
untracked. They are in no commit and survive only on that Mac. Check a copy
against `MANIFEST.tsv` by sha256.

Scan on 2026-12-14, all 426 files, for Anthropic, OpenAI, GitHub and AWS key
shapes, bearer values, ZHIPU key shapes and Jack's two email addresses (matches
counted by sha256, never printed):

- Anthropic key shape: one distinct value in all 60 session transcripts, the
  tracked claudish placeholder (sha256 prefix `e919792ed68cf9f6`). Not a secret.
- No OpenAI, GitHub, AWS, bearer or ZHIPU values; neither study key; no bench
  token.
- One email address, in 14 madbench reports and 15 subagent transcripts: the
  `author` field of claudish's own `package.json`, which the agent read. It is
  public in the claudish repository and its npm package. Redact it if these files
  are published.

Nothing in the raw records was redacted, because nothing from them is copied into
this package.
