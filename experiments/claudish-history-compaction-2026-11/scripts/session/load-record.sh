#!/bin/sh
# Records the load averages of one attempt in <prefix>.load: one line at the
# attempt's start, one when its magmux watch logs WATCH-TRIAL-ENDED (or the
# reaper logs GUARDS-LEFT). Ends after 4 h with END-NOT-SEEN. Checks every 10 s.
#   load-record.sh <attempt prefix, e.g. .../k-scoped-opus-only-t5-a2>
p=$1; i=0
load() { sysctl -n vm.loadavg | awk '{print "load1=" $2, "load5=" $3, "load15=" $4}'; }
until [ -f "$p.attempt.out" ]; do
  i=$((i + 1)); [ "$i" -gt 1440 ] && { echo "START-NOT-SEEN" >> "$p.load"; exit 1; }
  sleep 1
done
echo "START $(date '+%Y-%m-%d %H:%M:%S') $(load)" >> "$p.load"
i=0
tag=${p##*-}
until grep -qs 'WATCH-TRIAL-ENDED' "$p.magmux" || grep -qs 'GUARDS-LEFT' "$p.reap" || grep -qs "^START $tag .*result=wrapped" "${p%-*}.starts"; do
  i=$((i + 1)); [ "$i" -gt 1440 ] && { echo "END-NOT-SEEN" >> "$p.load"; exit 1; }
  sleep 10
done
echo "END $(date '+%Y-%m-%d %H:%M:%S') $(load)" >> "$p.load"
