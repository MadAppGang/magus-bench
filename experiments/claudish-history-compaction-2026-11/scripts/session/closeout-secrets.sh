#!/bin/sh
# Close-out step per trial: list any config or token-like file the agent left
# in its Claude Code temp folder (outside the sandbox, not removed by madbench)
# and in this bench's scratch copy of it. Names, sizes and match counts only;
# never a file's content. Deletes nothing.
#
#   closeout-secrets.sh <madbench-N> <scratch copy dir>
#
# A file is listed when its name is config.json, *.json under a .claudish
# folder, *token*, *.env, credentials*, or when it holds sk-ant / apiKey.
set -u
sb=$1; copy=$2
found=0
for root in /private/tmp/claude-501/*"$sb"-work "$copy"; do
  [ -d "$root" ] || continue
  for f in $(find "$root" -type f \( -name config.json -o -path '*/.claudish/*.json' -o -iname '*token*' -o -name '*.env' -o -iname 'credentials*' \) 2>/dev/null) \
           $(grep -rlE 'sk-ant|"apiKey"' "$root" 2>/dev/null); do
    [ -f "$f" ] || continue
    found=$((found + 1))
    echo "SECRET-CANDIDATE $(stat -f '%z bytes mode %Lp' "$f") sk-ant=$(grep -c sk-ant "$f") apiKey=$(grep -ci apikey "$f") $f"
  done
done
echo "CLOSEOUT-SECRETS $sb candidates=$found"
