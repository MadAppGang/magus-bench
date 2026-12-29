# Other madbench runs on this machine during the cases

Source: the manager (another session's run of
meroku-troubleshoot.experiment.yaml --trials 3, pid 94746, started about
23:45 on 2026-11-16, same Claude login), and `ps` checks from here.

| Time (local) | Check | Result |
|---|---|---|
| 2026-11-16 23:48:51 | `ps -p 94746`; all `madbench` processes | 94746 not running; only this session's madbench 31122 (case a128 compaction t1, started 23:48:36) |

Trials that overlap another run (fill in after each trial):

- case-a128-compaction-t1: started 23:48:36. Possible overlap 23:48:36 to 23:48:51 at most, if 94746 was still alive; it was gone at the check.

- 2026-11-16 14:51Z: before case d on 0aed68ec, found an orphan `claude` (pid 5667, parent launchd, elapsed 02-21:23:25, its madbench-2246743116 temp folder deleted). No madbench parent; not counted as an overlapping run. Left running.
2026-11-17 10:53:54 overlap: E1 free gates (madbench preflight and check, mock agent, no spend) run while case b compaction t1 (paid, glm-4.7) runs; asked by the manager
2026-11-17 11:49 case b5e baseline t1 (glm@glm-5-turbo, started 11:10:04) overlaps another project's madbench: coretechx-marketplace-producer hillclimb architect-hard, pid 11999, started 11:36:07, --trials 5. Not one of ours; no two of our paid trials overlap.

- 2026-11-17 14:04: case b compaction t2 (case-b5r2-compaction-t2) started while another project's madbench ran: pid 69554, architect-names/opus-medium.experiment.yaml --trials 3, report under coretechx-marketplace-producer/.reports/hillclimb/v4.

- 2026-11-17 14:30: case b baseline t3 (case-b5r-baseline-t3) started while another project's madbench ran: pid 49043, architect-hard/hillclimb.experiment.yaml, 4 scenarios, --trials 15.

- 2026-11-17 14:56: case b compaction t3 (case-b5r2-compaction-t3) started while another project's madbench ran: pid 68024, architect-decisions/opus-medium.experiment.yaml --trials 3, report under coretechx-marketplace-producer.

- 2026-11-17 18:12: E1 history-baseline t1 (e1-baseline-t1, attempt a13) started while another project's madbench ran: pid 48634, architect-hard/hillclimb.experiment.yaml, 4 scenarios.

- 2026-11-17 18:24: E1 history-baseline t1 (e1-baseline-t1, attempt a14, rerun after the wrong stop) started while other projects' madbench runs were live: pid 48634 architect-hard/hillclimb.experiment.yaml; pids 36483 and 36946 skill.experiment.yaml --trials 5 (report under a circl-core session folder).

- 2026-11-17 23:18 to about 23:37: E1 history-early t2 (e1-early-t2) was running when another project's madbench started: pid 6542, architect-hard/hillclimb.experiment.yaml, 4 scenarios, --trials 15. Early t2 started at 22:51 with no overlap; the overlap covered its last 19 minutes. Early t2 shows 1 rate-limit error (the boot 429 at 11:51:31Z, before the overlap).

- 2026-11-17 23:37: E1 history-cost t2 (e1-cost-t2) started while the same run (pid 6542) was live.

- 2026-11-17 23:40:55: during E1 history-cost t2 (e1-cost-t2, started 23:37:56), a second project madbench started: pid 382, architect-decisions/opus-medium.experiment.yaml --trials 3. pid 6542 (architect-hard/hillclimb) was also still live. Source: other-madbench.log.
- 2026-11-18 00:05: pid 75698 madbench architect-history/opus-medium (--trials 3, coretechx report) live at the start of E1 cost t2 (attempt a2).

- 2026-11-18 11:16 Sonnet threshold t1 a2 launch: load { 62.34 61.64 54.61 }; no other madbench. Hold lifted by triage; run pane now w9:p8Q (w9:p8J was closed).
- 2026-11-18 11:30 Sonnet threshold t1 a3 launch: load { 81.79 75.85 68.03 }; no other madbench. Claude Code pinned 2.1.326.
- 2026-11-18 12:05 Sonnet early t1 a1 launch: load { 74.07 53.84 54.49 }; no other madbench: yes.
- 2026-11-18 12:41 Sonnet cost t1 a1 launch: load { 32.56 42.24 52.11 }; no other madbench: yes.
- 2026-11-18 13:20 Haiku baseline t2 a1 launch: load { 27.81 26.23 26.28 }; no other madbench: yes.
- 2026-11-18 13:56 Haiku threshold t2 a1 launch: load { 19.10 21.58 23.65 }; no other madbench: yes.
