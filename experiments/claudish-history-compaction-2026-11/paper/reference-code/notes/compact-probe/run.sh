#!/bin/zsh
P=<tmp>/claude/-claudish/f572478f-cd0a-488a-bf2b-e0735c076185/scratchpad/compact-probe
cd $P/proj
MOCK_LOG=$P/requests.jsonl READ_PATH=$P/proj/notes.txt MOCK_PORT=47821 bun $P/mock.ts > $P/mock.out 2>&1 &
MP=$!
echo $MP > $P/mock.pid
sleep 1
HOME=$P/home ANTHROPIC_BASE_URL=http://127.0.0.1:47821 ANTHROPIC_API_KEY=mock-key-0000000000000000000000000000 CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC=1 DISABLE_AUTOUPDATER=1 CLAUDE_CODE_AUTO_COMPACT_WINDOW=100000 claude --model claude-sonnet-5-5 --dangerously-skip-permissions
kill $MP
