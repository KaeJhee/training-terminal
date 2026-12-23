# Learner stats (`ghost.stats.v1`)

Moved here from the comment in `src/index.template.html` (size budget E83). Read it before changing the stats code.

```text
LEARNER STATS (E2, v4.4.0): `stats`, `stats export [csv]`.
Most figures are computed from the stores above (LearnLog, PromoLog
via the ledger it mirrors, SprintLog, DailyLog, Achievements) and
the progress state. Time on task and the accuracy trend need one
new key, ghost.stats.v1, read and written through PromoStore:
  { v:1, days: { 'YYYY-MM-DD': { track: { a, ok, ms } } },
    since?, pre?, sb?, ra? }
    a / ok   graded submits / correct ones that local day (<= 999)
    ms       active time in the track that day (<= 24 h)
    since    ms of the last import: sprint runs, daily drills and
             achievements from before it are not stats figures
             (those stores are kept on import as device records)
    pre      tracks whose daily drill was already done on the
             import day when it happened (same reason)
    sb       after an import only: the best sprint run per track
             since it, { ok, ms, at } (the board keeps its top 5
             across an import, so a post-import run can miss it)
    ra       after an import only: ids of achievements held from
             before it whose check passed again since it (a held
             id is never awarded twice, so it would never count)
  A `since` more than a day ahead (the clock was set back after an
  import, or a hand edit) would hide post-import records until
  then: a read takes it as now and saves that once.
Active time: every key, pointer, input or wheel event credits the
gap since the previous one to the track being worked at that moment,
capped at STATS_GAP_CAP_MS. Nothing is credited while the page is
hidden: hiding drops the mark, showing sets a new one. A gap that
crosses local midnight is split between the two days. Time held
from before a reset or import (in this tab or another one: the
storage event) is dropped, never written into the new record.
Why 2 minutes: while a question is open the learner types, clicks or
scrolls every few seconds; reading a prompt or a hint rarely runs
two minutes without a scroll, and a longer silence with the tab
still visible usually means they stepped away. Each such gap adds
at most 2 minutes, so an abandoned visible tab over-counts by at
most that, once.
Size: the newest STATS_KEEP_DAYS recorded days up to tomorrow (days
further ahead, from a clock that was ahead or was set back, only
fill what is left, nearest first, and are dropped first), and the
stored text is at most STATS_MAX_CHARS (ASCII, so bytes). 90 days x
6 tracks at the clamps is ~23.6 KB, 7 tracks ~27.5 KB, so every
day is kept; past that the writer drops days in the order above.
A read rejects a longer value, junk, or another `v` (a later
release's `v` is discarded and overwritten by the next write); bad
days or entries are dropped one by one; extra fields from a later
release are ignored, and a later release's track (an id this build
does not know) is carried unchanged in shape and exported per day,
but not added into the headline (which is the sum of the rows).
The ids all / constructor / prototype are never track ids.
  reset   clears it            import  clears it, keeps `since`
                                       (and `pre`)
Pending time is held in memory and written on a grade, every
STATS_FLUSH_MS of credit, when the page hides and on `stats`.
```
