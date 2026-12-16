# DRAFT, not applied: madbench pin 0.59.0 → 0.60.0

Status: draft of 2026-11-25. Nothing below is applied. The live pin table and the
pinned copy are unchanged. The manager decides it with the user, with the
question for 2026-12-01.

## The pin line now (live)

Both files hold the same text: the session pin table `bin/tool-pins.tsv`, which
tool-pin.sh reads at every launch, and the tracked copy
`tools/round4/tool-pins.tsv`.

```
madbench	0.59.0	faa7f750d490f3902d3b4584d11cbb4a34b8870d2f6c4a9e3323995e3c667e34
magmux	0.20.0	e19a81ae139916af6933e40d9f1846b497edf61e97ee0615d2fa8a7734e5ff2b
```

The pinned copies in the session's `bin/` have these sha256 values (read
2026-11-25). The pinned madbench is 0.59.0, not 0.59.1. Only H5 a2 to a5 ran on
0.59.1, from Homebrew, before the pin existed (Amendment 12(d)).

## The proposed line

Fields are tab-separated: name, version, sha256.

```
madbench	0.60.0	6e0e8ac0e29036efebd02b1ca5ccd58f3fa30c8425858c355e111dc9675b629d
```

Source of the value, read 2026-11-25, read only:
- `/opt/homebrew/bin/madbench` → `/opt/homebrew/Caskroom/madbench/0.60.0/madbench`
- `madbench version` prints `madbench 0.60.0`
- sha256 `6e0e8ac0e29036efebd02b1ca5ccd58f3fa30c8425858c355e111dc9675b629d`
- file birth 2026-11-25 22:01:25 AEDT, change 22:16:26 AEDT
- tag `v0.60.0` is 2 commits after the merge of PR #226 (`44e75726`), behind 0:
  the release holds the fix.

The magmux line stays `0.20.0` in this draft. Homebrew now has magmux 0.20.3
(sha256 `ec6503ed08578f52fb143a7c99895be705bef7402f0f873d681a0184ea5b7fdd`).
Open for the decision: keep magmux 0.20.0 (the 19 counted trials' version by
inference), or move it with madbench. This draft assumes it stays.

## Steps at resume, only on the manager's message

1. Read the sha256 of `/opt/homebrew/Caskroom/madbench/0.60.0/madbench` again.
   If it differs from the value above, stop and report: Homebrew changed the
   file after this draft.
2. Keep the old copy: rename the session's `bin/madbench` to
   `bin/madbench-0.59.0`. Do not delete it.
3. Copy the 0.60.0 binary to the session's `bin/madbench`. Check that its sha256
   equals the value above.
4. Replace the madbench line in `bin/tool-pins.tsv` and in the tracked
   `tools/round4/tool-pins.tsv` with the proposed line.
5. Run `tool-pin.sh <session>/bin`. It must print
   `TOOL-PIN-OK madbench 0.60.0 sha256 6e0e8ac0…` and `TOOL-PIN-OK magmux 0.20.0`.
   Nothing launches before this.
6. Record the change in the attempts table before the first trial on 0.60.0:
   the date, both lines, and the `tool-pin.sh` output.

No brew command, no link change, no change to Jack's install: the pin uses a
copy.
