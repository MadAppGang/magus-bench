#!/bin/sh
# Copy a trial's Claude Code temp folders (scratchpads, task outputs) out of
# /private/tmp every 30 s, so files the agent wrote there survive the
# sandbox's removal. Stops when the reaper logs GUARDS-LEFT.
#   scratch-copy.sh <sandbox name, e.g. madbench-123> <dest dir> <reap file>
set -u
sb=$1; dest=$2; reap=$3
mkdir -p "$dest"
while :; do
  for d in /private/tmp/claude-501/*"$sb"-work*; do
    [ -d "$d" ] && rsync -a "$d/" "$dest/${d##*/}/" 2>/dev/null
  done
  grep -q '^GUARDS-LEFT' "$reap" 2>/dev/null && break
  sleep 30
done
echo "SCRATCH-COPY-DONE $(find "$dest" -type f | wc -l | tr -d ' ') files"
