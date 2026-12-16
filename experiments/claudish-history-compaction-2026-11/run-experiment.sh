#!/bin/sh
# Reruns the round 4 analysis from trials.csv and checks it against the
# committed output. Needs bun (https://bun.sh); no network, no credentials.
#
#   ./run-experiment.sh          rerun; print SAME or DIFFERS against analysis/readout-output.txt
#   ./run-experiment.sh --write  rerun and replace analysis/readout-output.txt
#
# Running the trials themselves is not possible from this folder: it needs the
# claudish repository at the commits in methods.md, madbench 0.66.0, magmux
# 0.20.8, Claude Code 2.1.329, a Claude subscription and an Anthropic API key.
# The launch chain is scripts/session/e1-attempt.sh (see README.md).
set -eu
here=$(cd "$(dirname "$0")" && pwd)
out=$(mktemp)
trap 'rm -f "$out"' EXIT
bun "$here/analysis/readout.ts" "$here/trials.csv" >"$out"
if [ "${1:-}" = "--write" ]; then
  cp "$out" "$here/analysis/readout-output.txt"
  echo "wrote analysis/readout-output.txt"
elif cmp -s "$out" "$here/analysis/readout-output.txt"; then
  echo "SAME: the rerun equals analysis/readout-output.txt byte for byte"
else
  echo "DIFFERS: the rerun does not equal analysis/readout-output.txt" >&2
  diff "$here/analysis/readout-output.txt" "$out" >&2 || true
  exit 1
fi
