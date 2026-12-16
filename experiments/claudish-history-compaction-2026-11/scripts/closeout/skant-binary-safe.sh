#!/bin/zsh
# skant-binary-safe.sh <copy dir or file> <source dir>
# Lists each distinct sk-ant-like string in <copy dir>, binary files included
# (grep -a), with its 16-hex sha256 prefix, its length, its type prefix only
# (sk-ant-<type>-, never a character after it) and how many files under
# <source dir> hold the same string. Never prints a string whole or in part
# beyond the type prefix.
set -u
grep -rahoE 'sk-ant-[A-Za-z0-9_-]+' "$1" 2>/dev/null | sort -u | while read s; do
  h=$(printf '%s' "$s" | shasum -a 256 | cut -c1-16)
  p=$(printf '%s' "$s" | grep -oE '^sk-ant-[a-z]+[0-9]*-' || echo 'sk-ant-')
  n=$(grep -rlF -- "$s" "$2" 2>/dev/null | wc -l | tr -d ' ')
  echo "$h len=${#s} type=$p files_in_source=$n"
done
