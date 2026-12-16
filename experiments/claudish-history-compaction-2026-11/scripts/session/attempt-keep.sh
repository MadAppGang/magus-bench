#!/bin/sh
# Copies an attempt's files that the next attempt of the same trial would
# overwrite (report, watch log, guards, transcripts) to <prefix>-<tag>-kept/ as
# soon as the .starts file shows that the paste guard stopped it. Also starts
# the next attempt's load recorder. Ends when a start is not "wrapped", after
# the fifth attempt, or after 1 h.
#   attempt-keep.sh <trial prefix, e.g. .../k-scoped-opus-only-t5> <first attempt number>
S=$(cd "$(dirname "$0")" && pwd)
p=$1; k=$2; last=$((k + 4)); name=$(basename "$p"); i=0
sh "$S/load-record.sh" "$p-a$k" &
while [ "$k" -le "$last" ]; do
  i=$((i + 1)); [ "$i" -gt 1800 ] && { echo "KEEP-TIMEOUT a$k"; exit 1; }
  line=$(grep "^START a$k " "$p.starts" 2>/dev/null | tail -1)
  if [ -z "$line" ]; then sleep 2; continue; fi
  case "$line" in *result=wrapped*) ;; *) echo "KEEP-END $line"; wait; exit 0 ;; esac
  d="$p-a$k-kept"; mkdir -p "$d"
  for f in "$p.json" "$p-magmux-watch.log" "$p.guards" "$p.starts" "$S/transcripts/$name.jsonl" "$S/transcripts/$name".agent-*.jsonl; do
    [ -f "$f" ] && cp -p "$f" "$d/"
  done
  echo "KEPT a$k $(ls "$d" | wc -l | tr -d ' ') files"
  k=$((k + 1))
  [ "$k" -le "$last" ] && sh "$S/load-record.sh" "$p-a$k" &
done
wait
