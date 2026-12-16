#!/bin/sh
# Copies a cost trial's compaction store (the history summaries claudish
# swapped in, as sent) out of the sandbox HOME every 30 s, so it survives the
# sandbox's removal. Ends when the sandbox is gone, with STORE-COPY-DONE and
# the file count and bytes of the last copy.
#
#   store-copy-loop.sh <madbench-N> <out dir>
set -u
src=/var/folders/ch/50hwlbxs7k588shf059gzzph0000gn/T/$1/home/.claudish/compaction
out=$2
mkdir -p "$out"
copies=0
while [ -d "/var/folders/ch/50hwlbxs7k588shf059gzzph0000gn/T/$1" ]; do
  if [ -d "$src" ]; then
    rsync -a "$src/" "$out/" 2>/dev/null && copies=$((copies + 1))
  fi
  sleep 30
done
files=$(find "$out" -type f | wc -l | tr -d ' ')
bytes=$(find "$out" -type f -exec cat {} + 2>/dev/null | wc -c | tr -d ' ')
echo "STORE-COPY-DONE copies=$copies files=$files bytes=$bytes"
