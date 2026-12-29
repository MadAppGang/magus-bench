#!/bin/sh
# Runs history-readout.ts once over the 12 trials of the four cells (Opus
# scoped and Sonnet XL, baseline and cost), each report paired with the
# largest claudish log of its launch folder. Each launch folder's timestamp is
# 2 to 10 s after the trial's start in <prefix>.starts.
# Output: S/final-readout-raw.txt
set -u
W=<claudish>
S=$W/ai-docs/sessions/context-reduction-bench-20261114-101500-a7c3
O=$W/ai-docs/benches/context-reduction/out
args=""
while read -r report launch; do
  log=$(ls -S "$O/$launch/debug/"*.log | head -1)
  args="$args $S/$report.json=$log"
done <<'EOF'
f-scoped-opus-baseline-t1 claudish-plain-launch-20261120T134015-63032
g-scoped-opus-baseline-t2 claudish-plain-launch-20261120T153348-49002
h-scoped-opus-baseline-t3 claudish-plain-launch-20261120T194625-65038
h-scoped-opus-cost-t1 claudish-compaction-launch-20261120T165306-86680
h-scoped-opus-cost-t2 claudish-compaction-launch-20261120T184852-75111
h-scoped-opus-cost-t3 claudish-compaction-launch-20261120T204940-95019
f-xl-sonnet-baseline-t1 claudish-plain-launch-20261120T123023-88391
h-xl-sonnet-baseline-t2 claudish-plain-launch-20261120T172625-97309
h-xl-sonnet-baseline-t3 claudish-plain-launch-20261120T202258-66495
h-xl-sonnet-cost-t1 claudish-compaction-launch-20261120T181310-246
h-xl-sonnet-cost-t2 claudish-compaction-launch-20261120T191855-31569
h-xl-sonnet-cost-t3 claudish-compaction-launch-20261120T211341-89549
EOF
# shellcheck disable=SC2086
bun "$W/ai-docs/benches/context-reduction/tools/cases-readout/history-readout.ts" $args >"$S/final-readout-raw.txt" 2>&1
echo "FINAL-READOUT-RAW exit $? lines $(wc -l <"$S/final-readout-raw.txt" | tr -d ' ')"
