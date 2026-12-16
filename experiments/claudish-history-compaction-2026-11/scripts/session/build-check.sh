#!/bin/sh
# Checks the claudish build before a launch: its sha256 must equal the value
# recorded for the round, because two builds can print the same --version.
# Prints BUILD-OK <path> <sha256>, or BUILD-MISMATCH and exits 7.
#
#   build-check.sh <build path> <expected sha256>
set -u
got=$(shasum -a 256 "$1" 2>/dev/null | cut -d' ' -f1)
if [ "$got" = "$2" ]; then
  echo "BUILD-OK $1 $got"
else
  echo "BUILD-MISMATCH $1 got=${got:-unreadable} want=$2"
  exit 7
fi
