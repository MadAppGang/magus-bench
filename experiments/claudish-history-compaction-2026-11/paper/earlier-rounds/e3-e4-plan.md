# E3 and E4: planned runs

Both run only after E2's 9 trials. Gates (`madbench check`, mock harness) run
between E2 trials, never during one.

## E3: the model axis

- Decided by the manager: baseline against cost (the best E1 policy).
- Scenario `long-session` (case d, the E1 scenario), `case_prep=long-session`,
  a 200K window. Experiment `cases/history-policy.experiment.yaml`.
- Models: `claude-opus-5-5` and `claude-fable-5-2`, through `E1_MODEL`. Both
  are priced in `tools/cases-readout/pricing.ts` (Opus 5.5 $4 / $20, Fable
  5.2 $8 / $40 per MTok in / out).
- 2 models x 2 variants x 3 trials = 12 paid trials, one at a time, rounds
  alternating the models as in XL.
- Commands:

      E1_MODEL=<model> sh $S/e1-retry.sh 1 history-baseline $S/e3-<opus|fable>-baseline <n> TAG 0
      E1_MODEL=<model> sh $S/e1-retry.sh 1 history-cost $S/e3-<opus|fable>-cost <n> TAG 1 110000

- Gate: `madbench check` for history-baseline and history-cost, each with
  `--param model=<model>`, so the model param is checked as a trial sets it.
- Open: the compaction Haiku call stays `claude-haiku-5-5` for every main
  model (from the policy config), as in E1 and XL.

## E4: topic-change compaction

- Scenario `topic-change` (text: `e4-topic-change-scenario.yaml` beside this
  file): five tasks in one session, two true topic changes and two returns,
  a 200K window, timeout 180 min.
- Variant `history-topic`, two config files: `policy-topic-haiku-config.json`
  (decider haiku) and `policy-topic-embed-config.json` (decider embed), both
  mode 600. Baseline: `history-baseline` on the same Scenario.
- The embed decider needs Ollama serving `nomic-embed-text`. Ollama is not
  running now. E4 starts `ollama serve` (and pulls the model if missing) only
  for E4 and stops it at the end, by its own pid.
- Paid runs wait for the manager's go on the Scenario text and the gate.
