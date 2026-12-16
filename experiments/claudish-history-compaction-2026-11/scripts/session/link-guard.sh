#!/bin/sh
# Keeps the user's real ~/.local/bin/claude link out of madbench sandboxes.
# Claude Code inside a trial sandbox can update itself and point the real link
# at <sandbox>/home/.local/share/claude/versions/<v>; once madbench removes the
# sandbox, every new Claude Code on the Mac fails ("Claude Code CLI not found").
# Every 5 s: if the link target is under a madbench sandbox, point it back at
# ~/.local/share/claude/versions/<same version>, or the newest installed one.
#
#   link-guard.sh <seconds>
# Logs each repair as LINK-RESTORED <time> <old target> -> <new target>.
set -u
secs=${1:-21600}
link=${LINK_GUARD_LINK:-/Users/jack/.local/bin/claude}
real=/Users/jack/.local/share/claude/versions
end=$(( $(date +%s) + secs ))
while [ "$(date +%s)" -lt "$end" ]; do
  t=$(readlink "$link" 2>/dev/null)
  case "$t" in
    */madbench-*)
      v=${t##*/}
      new="$real/$v"
      [ -x "$new" ] || new="$real/$(ls "$real" | sort -t. -k1,1n -k2,2n -k3,3n | tail -1)"
      ln -sfn "$new" "$link" && echo "LINK-RESTORED $(date '+%H:%M:%S') $t -> $new"
      ;;
  esac
  sleep 5
done
echo "LINK-GUARD-EXPIRED"
