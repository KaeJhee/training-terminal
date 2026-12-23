# Share codes (GT1, GT2)

The two formats of a progress code. The text stood in `src/index.template.html` as a comment until v5.0 (size budget E83). Read it before changing `ShareCode`.

```text
SHARE CODE (v4.2) — progress as a short line: "GT1-" + base64url
of 54 bytes, 72 characters, for the 350-question bank (v4.5):
  [0]      format version (1)
  [1]      active track: 0 = none, i + 1 = TRACKS[i]
  [2..3]   question-set tag: low 16 bits of CRC-32 over the
           ordered question ids (big-endian), so a code made for a
           different or reordered bank is refused
  [4..5]   N = number of questions (big-endian)
  [6..]    bitset, ceil(N / 8) bytes; bit i = question i in the
           order TRACKS x TIER_ORDER x pool index, most significant
           bit first; unused pad bits must be 0
  [last 4] CRC-32 (IEEE) over every byte before it, big-endian
The CRC-32 is a CHECKSUM, NOT A SIGNATURE: it catches a mistyped or
cut-off code. Anyone can build a valid code claiming any progress,
and nothing client-side could stop that, so a code proves nothing.
A pasted code is untrusted input: length-capped before decoding,
alphabet-checked, every field validated, and decoding must give
back the exact same text (canonical form). Error messages never
repeat the pasted text.
v4.3 (D18): still GT1. The body length picks the bank table before
any other check: 47 characters = LEGACY_4, a v4.2 code over the
first four tracks (200 questions); 64 = LEGACY_6, a v4.3 / v4.4 code
over the six original tracks (300 questions); the current bank
(TRACKS, 350 questions with HIP: 72 characters) is the third table.
Each legacy table recomputes its set tag from its own ids.
v4.5 (HIP-SPEC H9, C1): two tables can share a body length (a bank
of 301-304 questions is 64 characters too, and while the HIP bank is
empty the current list IS LEGACY_6). decode keeps the tables whose
question count equals the header's N and whose set tag equals the
header's tag (both covered by the CRC); tables that remain have the
same id list, and the current one is taken. A decode carries
`legacy: 'v4.2' | 'v4.3' | false` and `tracks`, the table's track
list (completed holds only those tracks).
v5.0 (docs/v5/ENGINEERING.md 8.3): Absolute Beginner progress does not
fit in a GT1 code, and an older page would call a longer GT1 code "cut
off". So a state with such progress is written as "GT2-", 67 bytes, 90
characters. Bytes 0 to 49 are those of GT1 with version 2. Then
  [50..51] set tag of the beginner list (begNames)
  [52]     B = its length, 77
  [53..62] bitset: per track in TRACKS order, items 1 to 10, then
           "exam passed"; pad bits must be 0
  [63..66] CRC-32
With no beginner bit set the code is GT1, as v4.5 writes it. A GT2 code
always covers the current bank: no release wrote one for another.
```
