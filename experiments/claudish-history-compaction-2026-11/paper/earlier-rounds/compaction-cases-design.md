# compaction-cases: design (not run)

Draft for context-compaction-e1. Nothing here has run. Paid runs start only
after confirmation.

## Shape

- A new Bench file `ai-docs/benches/context-reduction/cases/madbench.yaml`
  with one Scenario per case, and one Experiment
  `compaction-cases.experiment.yaml`. It reuses `bin/`, `tools/` and the
  key handling of the current Bench by relative path.
- Variants, through claudish, both on the FIXED build (`claudish_build`):
  - `cases-baseline`: the fixed build with no `--compaction`
    (claudish-unattended's arguments, `--debug-claudish` for the log). So the
    two variants differ only in compaction, not in the claudish version.
  - `cases-compaction`: the fixed build, `--compaction --debug-claudish`,
    config as `~/.claudish/config.json` (key from config, no `--config`).
  - Case f adds `cases-compaction-min2000` and `cases-compaction-min8000`,
    which differ only in the config file (`toolOutputs.minTokens`). You make
    the two extra 0600 config files.
- Every variant keeps the key checks of `claudish-compaction`: launcher env 0,
  `AGENT_ENV_KEY_UNSET`, `CLAUDISH_CONFIG_present=0`, no agent tool call
  naming the config. The baseline variant gets no key file at all.
- Every case reports: pass rate, prompt and output tokens by thread, the
  cache table (hit rate, breaks, tokens lost), re-expansions (Read of
  `/.claudish/compaction/`), compressed outputs by tool (Read, Bash, Grep...),
  Haiku calls and tokens from the debug log (tokens only, no dollars).
- Each Scenario gets the two controls before any spend: the red/green
  control of its graded Check (the untouched workspace fails, the known
  answer passes) and `madbench check` (mock harness, every Check fails).

## Cases

### a. log-heavy debugging

- Workspace: claudish at the parent of a real `fix(...)` commit whose own
  test fails at the parent. Selection rule: the fix touches one module, its
  test fails at the parent, and a full `bun test` from `packages/cli` at the
  parent prints over 100,000 characters. I pick the commit from git log and
  prove the red/green state before any paid run.
- Prompt: the bug as a user reports it (the symptom, no file names), and
  "run the whole test suite and the build with full output (`bun test`,
  `bun run build`), find the cause, fix it, run the suite again". No
  subagent requirement.
- Graded Checks: HiddenTests (the fix commit's test files, copied in after
  the agent stops; all must pass, and the files the parent already had must
  stay green); StayedInBounds (no lockfile or package.json change).
- Expected: the case where compression should save most: long noisy outputs,
  read once.

### b. small-window foreign model

- The same Scenario as (a), with `--param model=glm-4.7` on both variants.
- Model: `glm-4.7` (z-ai), context window 205K (catalog: OpenRouter listing
  205K), $1.40 per 1M tokens on average, on a subscription plan claudish
  knows (`llm-gateway-devpass`). If no subscription is configured, claudish
  routes it metered. A cheaper fallback: `gpt-oss-120b`, 131K, $0.38 per 1M.
- Cost estimate, metered, no cache discount assumed (an upper bound): case
  (a) on Sonnet should send 1M to 2M prompt tokens per trial, so $1.40 to
  $2.80 per trial, $8 to $17 for 6 trials. To be checked on trial 1 before
  the other 5 run.
- Expected: compression matters more when the window is 205K, and Claude
  Code compacts earlier.

### c. edit-heavy refactor of large files (negative control)

- Workspace: claudish at the current base commit.
- Prompt: a mechanical refactor across the largest files
  (`claude-runner.ts`, `cli.ts`, `index.ts`, each 1,500+ lines): rename one
  widely used exported function and move it to a new module, update every
  caller, keep behaviour. The agent must Read before each Edit.
- Graded Checks: `bun run typecheck` and the existing tests of the touched
  files pass; a script checks that the old name is gone from `src/` and the
  new module exports the function; StayedInBounds.
- Expected: no saving, or a loss; it shows the cost of defect (b) (a Read
  before an Edit is compressed) if the fixed build still has it.

### d. a long session that fills the window

- Goal: real history compaction against Claude Code's own auto-compact, with
  the default thresholds.
- Option 1 (preferred): Sonnet with `CLAUDE_CODE_AUTO_COMPACT_WINDOW=200000`
  in the sandbox env, so Claude Code compacts near 200K instead of 1M.
  This only tests claudish's history part if claudish's effective limit
  follows the same value. That needs an answer from the compaction child:
  which limit does `history.precomputeAt` / `applyAt` multiply?
- Option 2: `glm-4.7` (205K window) on both variants, no env change. Costs about
  4 times case (b) per trial.
- Workspace and prompt: the current coding task (claudish one commit before
  `--context-window`), then 3 `follow_ups`, each a further feature with its
  own hidden tests. Sizes as needed to pass 2 times the window over the
  session.
- Graded Checks: the hidden tests of all 4 features; a readout of Claude
  Code compactions (`compact_boundary` Events) and claudish history lines
  ("history summary started/ready", "history swap").
- Expected: the case compaction is designed for.

### e. subagent-heavy research

- Workspace: claudish at the current base commit, read only.
- Prompt: answer 12 questions about claudish's architecture with exact values
  (a function name, a port, an env var, a file path), using at least 6
  Explore subagents in parallel, and write the answers to `answers.md`.
- Graded Checks: a script compares `answers.md` with the 12 known answers
  (exact match per line, score = share right); Delegated (at least 6
  subagents); StayedInBounds (no file changed except `answers.md`).
- Expected: compression inside subagent threads; the cache table splits
  main and subagents.

### f. threshold sweep on (a)

- The Scenario of (a), with `cases-compaction-min2000` and
  `cases-compaction-min8000`. The 4000 point is case (a)'s compaction variant.

### rerun of the current task

- `claudish-compaction` on the fixed build, 3 trials, the current Bench
  unchanged, so it compares directly with build 04cbb471.

## Count and time

| Case | Variants x trials | Trials | Minutes per trial (estimate) | Minutes |
|---|---|---|---|---|
| a | 2 x 3 | 6 | 15 | 90 |
| b | 2 x 3 | 6 | 20 | 120 |
| c | 2 x 3 | 6 | 25 | 150 |
| d (option 1) | 2 x 3 | 6 | 60 | 360 |
| e | 2 x 3 | 6 | 25 | 150 |
| f | 2 x 3 | 6 | 15 | 90 |
| rerun | 1 x 3 | 3 | 30 | 90 |
| all | | 39 | | 1,050 (17.5 h) |

At `--concurrency 1` that is about 17.5 hours. Nothing in the compaction
variants uses a fixed port, so `--concurrency 2` would bring it to about 9
hours. The cost is the subscription's rate limits, and two sessions at a
time can change the timings.

Spend: the Sonnet variants run on the Claude subscription (madbench's
main-thread cost figure is about $1.5 to $2 per trial, as list price).
The Haiku calls are on the key and reported in tokens only. The metered
spend is case b (and d if option 2): $8 to $17 estimated, $35 to $70 more
for d on option 2.

## Decisions (context-compaction-e1, 2026-11-16; Jack decided 2, 3 and the d fallback)

1. Case d: Sonnet, `CLAUDE_CODE_AUTO_COMPACT_WINDOW=200000` exported in the
   launcher's environment (not settings.json), on BOTH variants. claudish then
   uses min(1M, 200K): precompute near 120K, apply near 160K by its chars/4
   estimate (history.ts:159-168, claude-runner.ts:3018). Record per trial
   which fires first: claudish's "history summary started/ready/swap" lines
   or Claude Code's compact_boundary. If trial 1 of the compaction variant shows
   Claude Code compacting before claudish swaps: stop d and report. The
   glm-4.7 fallback for d (estimated $35-70) runs only after a confirmation.
2. Case b: glm-4.7. Check trial 1's metered cost before the other 5; stop if
   a trial costs more than $3.
3. Concurrency 1.
4. Baseline variant: the fixed build without --compaction.
5. Case f: the manager makes the min2000 and min8000 config files when the
   fixed build is ready. The fixed build adds
   compaction.toolOutputs.skipTools (default ["Read"]) and a fix for the
   settings.json auto-compact window.

Order: the current compaction trials and the history check, then merge PR
#429. Then the cases' free gates (red/green, mock controls). Paid trials
only on the fixed build, after its path and sha256 arrive.

## Fixed build (cleared by context-compaction-e1, 2026-11-16)

- Path: <claudish>/packages/cli/claudish-6f869a1d
- sha256 65063e0bd1e1562045ed77d9dd217c25c5b9090f9a042b4839087365d170114a
  (checked in full here), codesign -v passes, "claudish version 14.25.0",
  source 6f869a1d.
- Changes against 04cbb471: Read outputs not compressed by default
  (skipTools ["Read"]); a Read of a recovery file is never compressed and
  logs "[compaction] session <id>: recovery read <key>"; the history limit
  follows CLAUDE_CODE_AUTO_COMPACT_WINDOW from settings.json too.
- Runs on it: the history check, every variant of the extension, the rerun.
  Trials 2 and 3 of the current set stay on 04cbb471.
- Sweep configs (mode 600): compaction-config-min2000.json,
  compaction-config-min8000.json; min 4000 is compaction-config.json.

## Cleared build for the extension (replaces 6f869a1d, 2026-11-16)

- Path: <claudish>/packages/cli/claudish-a6952916
- sha256 37ee19cf445407b97658276f995bfcec289217a2841eca21dcc583be721c6447
  (checked in full here), codesign -v passes, source a6952916. Cleared by
  context-compaction-e1: test:safe 11,663 pass / 0 fail, CI 22/22.
- Runs on it: every variant of every case, and the rerun of the current task.
  6f869a1d is not used for any paid trial (its history replay is broken).
- Follow-up PR adds the history re-check (report history-check-a695.json,
  log out/claudish-compaction-launch-20261116T021805-47152/) as "history
  replay re-check: PASS 8/8, verified by the compaction branch's
  request-by-request mapping".
- Order after #429 merges: the re-check in the report, the cases' free gates,
  then the paid trials in the agreed order. Stop rules: b stops if a trial
  costs more than $3; d stops after the compaction variant's trial 1 if Claude
  Code compacts before claudish swaps. Report to the manager after each case.

## Run order and report conditions (context-compaction-e1, 2026-11-16)

- Order: rerun (started 10:46, report rerun-a695.json), then e (research),
  c (refactor), d (long-session), then a, b, f once case a is settled.
- One madbench call per variant; only the compaction call gets claudish_config.
- Trial 1 of each case: read its launch log at once; stop on a setup fault
  (Jack's rule: a trial that needs a fix stops the run at once; report the
  trial, the exact error and the fix; rerun only that case).
- Report condition: case a and case d's follow-ups FORCE long outputs ("do
  not pipe it through tail, head or grep"). The report must say so beside
  the case results, and must say that on the natural current task the agent
  trims its own output (`bun test 2>&1 | tail -40`, seen in the rerun's
  trial 1). That trimming is a finding: one reason compaction fired only 2
  or 3 times per trial on the current task. Never present the forced cases
  as typical sessions.
- Log each case's run start (command and report path) to the manager.

## Questions (answered above)

1. Which limit do `history.precomputeAt` and `applyAt` multiply: the
   catalog's context window, or a value Claude Code's env can change? This
   decides option 1 or 2 for case d.
2. Model for b: `glm-4.7` (205K) or `gpt-oss-120b` (131K)?
3. Concurrency 1 or 2?
4. The baseline variant on the fixed build without `--compaction`, as above, or
   the released claudish 14.24.0?
