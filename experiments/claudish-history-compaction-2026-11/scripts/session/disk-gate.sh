#!/bin/sh
# Before a trial: start only with at least 100 GiB free on the data volume.
# After a trial: count "No space left" lines in its watcher logs.
#   disk-gate.sh start            -> DISK-OK <GiB> | DISK-LOW <GiB> (exit 3)
#   disk-gate.sh count <files...> -> ENOSPC <n>
case "$1" in
  start)
    g=$(df -k /System/Volumes/Data | tail -1 | awk '{printf "%d", $4/1048576}')
    if [ "$g" -ge 100 ]; then echo "DISK-OK ${g} GiB free"; else echo "DISK-LOW ${g} GiB free"; exit 3; fi ;;
  count)
    shift; n=0
    for f in "$@"; do [ -f "$f" ] && n=$((n + $(grep -c 'No space left' "$f"))); done
    echo "ENOSPC $n" ;;
esac
