#!/bin/zsh
# pile-check.sh <copy dir>
# Finds files holding "apiKey" (binary-safe), shows the apiKey contexts with
# any quoted value of 16+ characters masked, and counts long credential-like
# strings across the whole copy (never printing one).
set -u
D=$1
F=($(grep -rlaE '"apiKey"' $D 2>/dev/null))
for f in $F; do echo "FILE ${f##*/} $(wc -c <$f | tr -d ' ') bytes"; done
for f in $F; do
  grep -aoE '.{0,50}apiKey.{0,50}' $f | tr -c '[:print:]\n' '.' \
    | sed -E 's/(["'"'"'`])[^"'"'"'`]{16,}(["'"'"'`])/\1<MASKED>\2/g' | sort -u | head -12
  echo "--"
done
echo "sk-ant 60+: $(grep -raoE 'sk-ant-[A-Za-z0-9_-]{60,}' $D | wc -l | tr -d ' ')"
echo "sk- 40+ (any vendor): $(grep -raoE 'sk-[A-Za-z0-9_-]{40,}' $D | wc -l | tr -d ' ')"
echo "Bearer 30+: $(grep -raoE 'Bearer [A-Za-z0-9._-]{30,}' $D | wc -l | tr -d ' ')"
