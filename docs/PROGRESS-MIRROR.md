# The progress mirror (`ghost.progress.mirror.v1`)

Why `ProgressMirror` in `src/index.template.html` does what it does. The text stood in the page as a comment until v5.0 (size budget E83).

```text
PROGRESS MIRROR (E1-9, v4.3.1): ghost.progress.mirror.v1.
A tab still running an older release rebuilds ghostTerminal.state
from the tracks it knows (v4.2: four) and LearnLog keeps only the
qids it knows, so its next save silently drops newer-track progress.
The mirror keeps, for MIRROR_TRACKS (tracks the oldest live release
may not know; HIP is appended later), the completed qids and their
ghost.learn.v1 entries, outside the versioned state.
  { v:1, ln, tracks: { <track>: { done: [qid], learn: { qid: item } } } }
ln = the ledger's `n` when the mirror last saw it: `n` only grows
until the ledger is cleared, so a smaller one means it was cleared.
Merge (boot and, after a short settle, the storage event):
  completions  a track KEY missing from the stored `completed` (or
               not an object) means the writer did not know the
               track (v4.2): its mirrored qids are put back. A key
               that is present was written by a v4.3.0+ tab, which
               may still be stale (opened before newer work): a
               mirrored qid it lacks is put back only when the
               ledger proves it, i.e. ghost.learn.v1 exists, has the
               same lineage (n >= ln) and still holds the qid with
               c:1. Otherwise the key stands and the mirror follows
               it; such a drop means a reset or import elsewhere, so
               the mirror keeps only the ledger items stored now. A
               reset or import in any v4.3.x tab clears the ledger
               (v4.3.1 also clears or replaces the mirror first), so
               it is not undone (v4.4.0: nor by this tab's memory copy
               of a ledger write that failed, see _ledgerText). The ledger is judged as stored,
               before any mirrored item is put back into it.
  ledger       mirrored items missing from a ledger of the same
               lineage are put back; a cleared ledger clears them.
v4.5 (HIP-SPEC H10, R1-R3): hip is mirrored too. cpp and cuda (in
ShareCode.LEGACY_6) keep the rules above exactly. For a mirrored track
outside LEGACY_6 (hip) the writer's `tracks` marker (GameState.save,
R2) decides: a writer whose marker names the track knew it, and the
c:1 proof rule above applies. A parsed state without such a marker
came from a writer that did not know the track (a v4.4 or v4.3.0 tab,
whose `hip` map may be stale; a v4.2 / v4.1 tab, or a reset in any
older release, which writes no hip key): whether the key is there or
not, its mirrored qids come back only when the lineage holds (ledger
present, n >= ln), never by per-qid proof. When the lineage fails (a
reset or import there cleared the ledger), the track's mirrored done
list is cleared before ln moves, so a later ledger write cannot make
the lineage hold again and bring the reset work back, provided a v4.5
merge sees the cleared ledger before the old tab's new ledger reaches
ln again. Still open (rare): an older tab's reset that no v4.5 tab
sees, followed by enough graded answers there (n >= ln; one after a
v4.5 import, which sets ln to 0), puts the mirrored HIP qids back at
the next v4.5 merge (fix round, persistence m1; pinned in
engine_regress). A missing or unreadable state (no writer) keeps the
key-absent rule: its qids come back. restoreMissing (storage event, no
ledger) handles LEGACY_6 tracks only; for hip the storage listener
remembers which tracks the adopted writers did not know and passes
them to the settle merge (opts.unknown), so a save in this tab before
the settle (which writes this tab's marker) does not count as a writer
that knew hip.
reset clears the mirror; import replaces it with the imported
progress (ledger part empty). Every read is validated: known tracks
keep only their own known qids; a later release's track (a key this
build does not know) is carried unchanged in shape, so this build
never erases another release's mirror. Reads go to localStorage
first (PromoStore's memory copy only when the read throws); since
v4.4.0 so does the ledger read behind the lineage proof (_ledgerText).
Size-capped. Never throws.
```
