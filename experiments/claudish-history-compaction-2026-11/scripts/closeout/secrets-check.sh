#!/bin/zsh
# secrets-check.sh <trial prefix, e.g. k-scoped-opus-only-t8> <sandbox, e.g. madbench-123>
# Waits for the scratch copy, runs closeout-secrets.sh, then looks for
# key-shaped strings (printed only as a 16-hex sha256 prefix, with masked
# context) and for the bench token (file count only, never the value).
set -u
S=/Users/jack/mag/claudish/.claude/worktrees/mtl-346-bench/ai-docs/sessions/context-reduction-bench-20261114-101500-a7c3
P=$1; SB=$2
while [ ! -s $S/$P-a1.scratchcopy.out ]; do sleep 3; done
cat $S/$P-a1.scratchcopy.out
sh $S/closeout-secrets.sh $SB $S/scratch-copies/$P-a1 2>&1 | tail -5
D=($S/scratch-copies/$P-a1 $S/transcripts/$P.jsonl $S/transcripts/$P.agent-*.jsonl(N))
RE='sk-ant-(api|oat|admin)[0-9]{2}-[A-Za-z0-9_-]{60,}'
F=($(grep -rlE "$RE" $D 2>/dev/null))
if [ ${#F} -eq 0 ]; then
  echo "keyshape files: none"
else
  for f in $F; do echo "keyshape file: ${f#$S/}"; done
  grep -ohE "$RE" $F | sort -u | while read k; do printf '%s' "$k" | shasum -a 256 | cut -c1-16; done
  grep -ohE ".{40}$RE" $F | sed -E 's/sk-ant-[A-Za-z0-9_-]+/<KEY>/' | sort -u | head -2
fi
echo "token files: $(grep -rlF -f $S/claude-oauth-token.txt $D 2>/dev/null | wc -l | tr -d ' ')"
