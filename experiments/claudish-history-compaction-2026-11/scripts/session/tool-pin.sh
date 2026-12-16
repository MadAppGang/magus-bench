#!/bin/sh
# Refuses (exit 6) unless madbench and magmux resolve, on the PATH a trial uses,
# to the pinned copies in <dir>, with the pinned version and sha256. The pins are
# in <dir>/tool-pins.tsv: name, version, sha256. MADBENCH_MAGMUX must be unset:
# madbench prefers it to PATH.
#   tool-pin.sh <dir>
set -u
dir=$1; pins="$dir/tool-pins.tsv"; n=0
PATH=$dir:/opt/homebrew/bin:$PATH; export PATH
[ -n "${MADBENCH_MAGMUX:-}" ] && { echo "TOOL-PIN-REFUSED MADBENCH_MAGMUX is set"; exit 6; }
[ -f "$pins" ] || { echo "TOOL-PIN-REFUSED no $pins"; exit 6; }
while IFS="$(printf '\t')" read -r name version sha; do
  bin=$(command -v "$name" || true)
  [ "$bin" = "$dir/$name" ] || { echo "TOOL-PIN-REFUSED $name resolves to ${bin:-nothing}, need $dir/$name"; exit 6; }
  got=$(shasum -a 256 "$bin" | cut -d' ' -f1)
  [ "$got" = "$sha" ] || { echo "TOOL-PIN-REFUSED $name sha256 $got, need $sha"; exit 6; }
  case "$name" in madbench) v=$("$bin" version 2>/dev/null </dev/null | head -1) ;; *) v=$("$bin" --version 2>/dev/null </dev/null | head -1) ;; esac
  case " $v " in *[!0-9.]"$version"[!0-9.]*) ;; *) echo "TOOL-PIN-REFUSED $name version '$v', need $version"; exit 6 ;; esac
  echo "TOOL-PIN-OK $name $version sha256 $got"; n=$((n + 1))
done < "$pins"
[ "$n" -eq 2 ] || { echo "TOOL-PIN-REFUSED $n pins checked, need 2"; exit 6; }
