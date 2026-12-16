#!/bin/sh
# Waits until a trial may start: load1 under LIMIT (default 30) and at least
# 100 GiB free (disk-gate.sh start). Checks every 300 s; prints one line per
# check and ends with START-GATE-OPEN, or START-GATE-EXPIRED after <hours>.
#   start-gate.sh [hours, default 6] [load limit, default 30]
S=$(dirname "$0")
hours=${1:-6}; limit=${2:-30}
end=$(( $(date +%s) + hours * 3600 ))
while [ "$(date +%s)" -lt "$end" ]; do
  l=$(sysctl -n vm.loadavg | awk '{print $2}')
  d=$(sh "$S/disk-gate.sh" start); dok=$?
  echo "$(date +%H:%M:%S) load1=$l (limit $limit) $d"
  if [ "$dok" = 0 ] && awk -v l="$l" -v m="$limit" 'BEGIN{exit !(l < m)}'; then
    echo "START-GATE-OPEN"; exit 0
  fi
  sleep 300
done
echo "START-GATE-EXPIRED"; exit 4
