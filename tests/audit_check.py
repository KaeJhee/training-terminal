#!/usr/bin/env python3
"""The audit of the 350 core questions changes only what a learner reads (docs/v5/LEARNING.md 5, 5.6).

  L-33  ids, order, tiers, keys, setup, qa cases and required names stay. tests/core_answers.sha256 has one
        hash per question over everything but its texts (prompt, hint, hints, coach): assertion, expected_query,
        setup, qa, the hidden checks of the Python bank and the rest. tests/core_ids.sha256 has one hash per
        track over its ordered ids and tiers (E96). Both were taken before the audit (3ee7dd0).
  L-35  docs/v5/AUDIT.md has one row per question, in the order of the bank
  L-36  no S0 is open, no S1 in Introductory and Amateur, and every other open row has its reason
  HINT  "See FOR LOOPS in the Amateur concepts." in a hint names a header of that tier's lesson; without a
        tier it is the question's own. CUDA and HIP may name a tier of a track in their reach: "in the C++
        Amateur concepts". A hint says "the task", as the lessons do, and not "the prompt"
  L-37  what counts is the severity of the text as it ships, on a full blind reading: one row for each count of a
        reading, with `n of 10` for each tier (`-`: not read again), and FAILED behind each n above 1. The last reading
        of a tier decides. A track is `closed` only when no tier has more than 1 of 10 there, in any count, else `open: `
        and the reason. A track that nobody has read yet has no counts, and its reading is `open: `. The failed
        first reading stays. The beginner read (L-47, B52) is `open: ` and the reason, or
        says who read, a beginner or an AI reader in that role, and when. Without a beginner it stays a notice (L-20)
  L-47  an Introductory lesson keeps to L-38: at most 14 words a sentence on average, none over 25. Its code
        and its tables, above the examples, fit on a phone: at most 41 columns, indent included

L-33 holds for all tracks. The others hold for a track in HARD of tests/concept_check.py; before that they
are notices, and so is a reading that is still open. Then each rule is shown red on a broken copy.

Usage: python3 tests/audit_check.py [--record]
--record writes the two pin files anew: only when a question is added or changed on purpose, never in an audit.
Exit 0 clean (notices allowed), 1 errors. Needs node, which reads the question bank.
"""
from __future__ import annotations

import argparse
import copy
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import concept_check as cc                       # noqa: E402

REPO, TRACKS = cc.REPO, cc.TRACKS
IDS, ANSWERS = REPO / "tests" / "core_ids.sha256", REPO / "tests" / "core_answers.sha256"
AUDIT = REPO / "docs" / "v5" / "AUDIT.md"
TEXTS = ("prompt", "hint", "hints", "coach")     # what an audit may change; `coach` is the new field of LQ1
FIRST_FAILED = ("python", "sql", "javascript", "rust")      # tracks with a first reading of 10 questions, which failed
TITLES = {"python": "Python", "sql": "SQL", "javascript": "JavaScript", "rust": "Rust", "cpp": "C++", "cuda": "CUDA", "hip": "HIP"}
HEAD = ["id", "assumed and untaught", "sev", "fix", "done"]
AVERAGE, LONGEST = 14, 25                        # L-38
PHONE = 41                                       # columns of the terminal at 375 px; a longer line of code breaks, even inside a number

READ_BANK = r"""
const fs = require('fs'), t = fs.readFileSync(process.argv[1], 'utf8');
const cut = (name, end) => { const s = t.indexOf(`const ${name} = {`); return t.slice(s, t.indexOf(end, s)) + '};'; };
const lib = cut('RUST_ALTERNATIVES_LIBRARY', '\n  };'), hid = cut('PYTHON_HIDDEN', '\n  };');
const s = t.indexOf('const QUESTIONS'), bank = t.slice(s, t.indexOf('/* QUESTIONS_END */', s)) + '};';
const [Q, H] = new Function(`${lib}\n${bank}\n${hid}\nreturn [QUESTIONS, PYTHON_HIDDEN];`)();
const js = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), out = [];
for (const [track, tiers] of Object.entries(Q)) for (const [tier, qs] of Object.entries(tiers)) for (const q of qs)
  out.push({track, tier, q, hidden: H[q.id] || null, solution: js[q.id] || null});
process.stdout.write(JSON.stringify(out));
"""


def read_bank() -> list[dict]:
    done = subprocess.run(["node", "-e", READ_BANK, str(REPO / "src/index.template.html"), str(REPO / "tests/js_solutions.json")],
                          capture_output=True, encoding="utf-8")
    if done.returncode:
        sys.exit(f"audit_check: node could not read the question bank: {done.stderr[:400]}")
    return json.loads(done.stdout)


def sha(value) -> str:
    return hashlib.sha256(json.dumps(value, sort_keys=True, ensure_ascii=False, separators=(",", ":")).encode()).hexdigest()


def pins(bank: list[dict]) -> tuple[dict[str, str], dict[str, str]]:
    """(track: hash of its ids in order, id: hash of everything but the texts)"""
    ids = {t: sha([[x["tier"], x["q"]["id"]] for x in bank if x["track"] == t]) for t in TRACKS}
    return ids, {x["q"]["id"]: sha([{k: v for k, v in x["q"].items() if k not in TEXTS}, x["hidden"], x["solution"]]) for x in bank}


def read_pins(path: Path) -> dict[str, str]:
    return {name: h for h, name in (line.split("  ", 1) for line in path.read_text(encoding="utf-8").splitlines() if line)}


def check_pins(bank: list[dict], ids: dict[str, str], answers: dict[str, str]) -> list[str]:
    """L-33 and E96."""
    now_ids, now = pins(bank)
    out = [f"[E96] {t}: the ids, their order or their tiers changed" for t in TRACKS if now_ids[t] != ids.get(t)]
    out += [f"[L-33] {q}: something besides its prompt and hints changed" for q in now if q in answers and now[q] != answers[q]]
    return out + [f"[L-33] {q}: {'is new' if q in now else 'is gone'}" for q in sorted(set(now) ^ set(answers))]


def section(text: str, t: str) -> str:
    m = re.search(rf"(?ms)^## {re.escape(TITLES[t])}$(.*?)(?=^## |\Z)", text)
    return m.group(1) if m else ""


def check_rows(bank: list[dict], text: str, t: str) -> list[str]:
    """L-35 and L-36 for one track. Every table row in its section counts, so a double one is seen."""
    out, tiers = [], {x["q"]["id"]: x["tier"] for x in bank if x["track"] == t}
    rows = [[c.strip() for c in re.split(r"(?<!\\)\|", line.strip())[1:-1]] for line in section(text, t).split("\n") if line.startswith("|")]
    rows = [r for r in rows if r != HEAD and not all(re.fullmatch(r":?-+:?", c) for c in r)]
    named = [r[0].strip("`") for r in rows]
    if named != list(tiers):
        out += [f"[L-35] {t}: {q} has {named.count(q)} rows, must be 1" for q in tiers if named.count(q) != 1]
        out += [f"[L-35] {t}: a row for {q!r}, which is no question of this track" for q in named if q not in tiers]
        out += [f"[L-35] {t}: the rows are not in the order of the bank"] if not out else []
    for q, r in zip(named, rows):
        if len(r) != len(HEAD) or not all(r):
            out.append(f"[L-35] {q}: a row is | {' | '.join(HEAD)} |, all five filled")
            continue
        sev, done = r[2], r[4]
        if sev not in ("S0", "S1", "S2", "ok"):
            out.append(f"[L-35] {q}: severity {sev!r} must be S0, S1, S2 or ok")
        if done != "yes":
            if not re.match(r"open: \S+ \S+", done):
                out.append(f"[L-36] {q}: `done` is `yes`, or `open: ` and the reason")
            if sev == "S0" or sev == "S1" and tiers.get(q) in ("introductory", "amateur"):
                out.append(f"[L-36] {q}: an {sev} of {tiers.get(q)} may not stay open")
    return out


def check_readings(text: str, t: str) -> tuple[list[str], list[str]]:
    """L-37 and the beginner read of L-47: (errors, what is still open). The tables stand above the first track."""
    table = [[c.strip() for c in line.strip().strip("|").split("|")] for line in text.split("\n## ")[0].split("\n") if line.lstrip().startswith("|")]
    rows = [r[1:] for r in table if r[0] == TITLES[t]]
    first, counts, state = ([r for r in rows if len(r) == n] for n in (4, 6, 2))
    old = t in FIRST_FAILED
    out = [] if len(first) == old else [f"[L-37] {t}: the failed first reading must stay, one row of five cells" if old else f"[L-37] {t}: a row of five cells, but there was no first reading of 10 questions"]
    # A row that falls out of the count would hide a failed tier, so every row must be one that is understood.
    out += [f"[L-37] {t}: a row of {len(r) + 1} cells is no row of these tables: {' | '.join(r)}" for r in rows if len(r) not in (4, 6, 2)]
    out += [f"[L-37] {t}: a row for {r[0]!r}, which is no track" for r in table if r[0] not in TITLES.values() and r[0] != "Track" and not re.fullmatch(r":?-+:?", r[0])]
    out += [f"[L-37] {t}: the row of `{who}` must stay, once" for who in (f"{1 + old}, reader", f"{1 + old}, grader") if counts and [r[0] for r in counts].count(who) != 1]
    out += [f"[L-37] {t}: the row of `{r[0]}` counts no tier" for r in counts if set(r[1:]) == {"-"}]
    unread = not counts and not old and len(state) == 1 and state[0][0] != "closed"
    if len(state) != 1 or not counts and not unread:
        return out + [f"[L-37] {t}: must have a row for each count of a reading, and one row that says what is open"], []
    last: dict[str, tuple[int, int]] = {}         # tier: (its last reading, the largest count in it)
    for who, *cells in counts:
        m = re.fullmatch(r"(\d+), (reader|grader)", who)
        if not m:
            out.append(f"[L-37] {t}: a count is of `2, reader` or `2, grader`, not of {who!r}")
            continue
        for tier, cell in zip(cc.CORE_TIERS, cells):
            c = re.fullmatch(r"(\d|10) of 10( FAILED)?", cell)
            if c and bool(c[2]) == (int(c[1]) > 1):
                last[tier] = max(last.get(tier, (0, 0)), (int(m[1]), int(c[1])))
            elif cell != "-":
                out.append(f"[L-37] {t}: {tier}: a count is `n of 10`, with FAILED behind it when n is more than 1, not {cell!r}")
    out += [f"[L-37] {t}: {tier} was never read" for tier in cc.CORE_TIERS if tier not in last and not unread]
    reading, beginner = state[0]
    if reading != "closed" and not re.match(r"open: \S+ \S+", reading):
        out.append(f"[L-37] {t}: the blind reading is `closed`, or `open: ` and the reason")
    if reading == "closed":
        out += [f"[L-37] {t}: more than 1 of 10 differs in {tier}, so the reading may not be closed" for tier, (_, n) in last.items() if n > 1]
    if not re.match(r"open: \S+ \S+|read by (a beginner|an AI reader in the role of a beginner) on \d{4}-\d\d-\d\d$", beginner):
        out.append(f"[L-37] {t}: the beginner read is `open: ` and the reason, or says who read and when")
    still = [f"{t}: the blind reading is {reading}"] if reading != "closed" else []
    return out, still + ([] if beginner.startswith("read by a beginner") else [f"{t}: the beginner read: {beginner}; a real beginner is still wanted (L-20)"])


def check_hints(bank: list[dict], w: cc.World, t: str) -> list[str]:
    """HINT: a learner who types `concepts` finds the section that a hint sends him to. Each side of a colon will do for a header."""
    near = {TITLES[b]: b for b in cc.REACH.get(t, {}).get("core", {})}      # C++ for CUDA; both of them for HIP
    heads = {(b, tier): {form for h in re.findall(r"(?m)^# (.+)$", w.strip(text)) for form in (h.strip(), *h.strip().split(": "))}
             for b in (t, *near.values()) for tier, text in w.lessons[b].items()
             if b == t or cc.CORE_TIERS.index(tier) <= cc.CORE_TIERS.index(cc.REACH[t]["core"][b])}
    out = []
    for x in (x for x in bank if x["track"] == t):
        for k, hint in enumerate(x["q"]["hints"], 1):
            if re.search(r"\bprompts?\b", hint):
                out.append(f"[HINT] {x['q']['id']}: hint {k} says 'prompt', the lessons call it the task")
            for said in re.findall(r"\bSee ([^.]+)\.", re.sub(r"`[^`]*`", "", hint)):
                # "A in the Master concepts and B in the Intermediate ones": a name without a tier takes the next one that is named.
                parts, tier, track = re.split(r",? and (?=[A-Z]|the section on )", said), x["tier"], t
                for part in reversed(parts):
                    name, _, place = part.partition(" in the ")
                    if place:
                        first, *rest = place.split()
                        track, tier = (near[first], rest[0].lower()) if first in near and rest else (t, first.lower())
                    whole = re.fullmatch(r"the (\w+) concepts", name)       # the page itself, no section of it
                    if name.removeprefix("the section on ") not in heads.get((track, tier), ()) and not (whole and (t, whole[1].lower()) in heads):
                        out.append(f"[HINT] {x['q']['id']}: hint {k} names {name!r}, no header of the {tier} lesson{'' if track == t else ' of ' + TITLES[track]}")
    return out


def sentences(w: cc.World, t: str) -> list[str]:
    """The sentences of an Introductory lesson. Code and tables (indented by four or more) are not prose; a blank line ends one."""
    out, run = [], []
    for line in [*w.lessons[t]["introductory"].split("\n"), ""]:
        if line.startswith("  ") and not line.startswith("    ") and line.strip():
            run.append(w.strip(line).strip())
        elif run:
            out += [s for s in re.split(r"(?<=[.!?:])\s+", " ".join(run)) if s.strip()]
            run = []
    return out


def check_width(w: cc.World, t: str) -> list[str]:
    """No line of code and no row of a table is wider than a phone."""
    lines = [w.strip(x).rstrip() for x in w.lessons[t]["introductory"].split("\n") if x.startswith("    ")]
    return [f"[L-47] {t}: a line of {len(x)} columns, at most {PHONE}: {x.strip()!r}" for x in lines if len(x) > PHONE]


def check_voice(w: cc.World, t: str) -> list[str]:
    said = sentences(w, t)
    sizes = [len(s.split()) for s in said]
    out = [f"[L-47] {t}: a sentence of {n} words, at most {LONGEST}: {s[:60]!r}" for s, n in zip(said, sizes) if n > LONGEST]
    if not sizes or sum(sizes) > AVERAGE * len(sizes):
        out.append(f"[L-47] {t}: {sum(sizes) / max(1, len(sizes)):.1f} words a sentence on average, at most {AVERAGE}")
    return out


def check_lesson(w: cc.World, t: str) -> list[str]:
    """L-47 for the Introductory lesson of every track, HIP included."""
    return check_voice(w, t) + check_width(w, t)


def selftest(bank: list[dict], w: cc.World) -> list[str]:
    """Each rule is red on a broken copy, and an edit that an audit may make is not."""
    ids, answers = pins(bank)

    def bank_with(q: str, change) -> list[dict]:
        b = copy.deepcopy(bank)
        change(next(x for x in b if x["q"]["id"] == q))
        return b

    def swap(b: list[dict], i: int, j: int) -> list[dict]:
        b = list(b)
        b[i], b[j] = b[j], b[i]
        return b

    put = lambda **kw: lambda x: x["q"].update(kw)
    moved = lambda b: check_pins(b, ids, answers)
    first = {t: next(x["q"]["id"] for x in bank if x["track"] == t) for t in TRACKS}
    out = [f"{t}: a new prompt and new hints must pass" for t in TRACKS
           if moved(bank_with(first[t], put(prompt="p", hints=["a", "b", "c"], hint="h", coach=[])))]
    cases = [(f"{t}: another assertion", moved(bank_with(first[t], put(assertion={"type": "x"}))), f"[L-33] {first[t]}:") for t in TRACKS]
    at = next(k for k, x in enumerate(bank) if x["q"]["id"] == "py_am_03")
    cases += [
        ("another expected_query", moved(bank_with("sql_intro_01", put(expected_query="SELECT 1"))), "[L-33] sql_intro_01:"),
        ("another setup", moved(bank_with("py_am_04", put(setup="n = 6"))), "[L-33] py_am_04:"),
        ("a qa case less", moved(bank_with("cpp_int_03", lambda x: x["q"]["qa"]["accept"].pop())), "[L-33] cpp_int_03:"),
        ("a hidden check less", moved(bank_with("py_mas_02", lambda x: x["hidden"].pop())), "[L-33] py_mas_02:"),
        ("another key", moved(bank_with("py_mas_02", put(fallback_expected="x"))), "[L-33] py_mas_02:"),
        ("another JavaScript solution", moved(bank_with("js_int_01", lambda x: x.update(solution="x"))), "[L-33] js_int_01:"),
        ("two questions change places", moved(swap(bank, at, at + 1)), "[E96] python:"),
        ("a question in another tier", moved(bank_with("py_am_10", lambda x: x.update(tier="intermediate"))), "[E96] python:"),
        ("a question is gone", moved([x for x in bank if x["q"]["id"] != "rs_mas_10"]), "[L-33] rs_mas_10: is gone"),
        ("a question is new", moved([*bank, {**bank[0], "q": {**bank[0]["q"], "id": "py_intro_11"}}]), "[L-33] py_intro_11: is new"),
    ]
    mine = [x["q"]["id"] for x in bank if x["track"] == "python"]
    row = lambda q, sev="S0", done="yes": f"| `{q}` | a | {sev} | L | {done} |"
    text = lambda rows: "\n".join(["## Python", "", "| " + " | ".join(HEAD) + " |", "|---|---|---|---|---|", *rows, "", "## SQL", ""])
    full = [row(q) for q in mine]
    one = lambda q, **kw: text([row(x, **kw) if x == q else row(x) for x in mine])
    rows = lambda t: check_rows(bank, t, "python")
    good = [text(full), one("py_int_01", sev="S1", done="open: the prompt gives it"), one("py_intro_01", sev="S2", done="open: not touched")]
    out += [f"a sound table must pass, got {bad[:2]}" for x in good if (bad := rows(x))]
    cases += [
        ("a row is missing", rows(text(full[:-1])), "[L-35] python: py_mas_10 has 0 rows"),
        ("a row stands twice", rows(text([*full, full[0]])), "[L-35] python: py_intro_01 has 2 rows"),
        ("a row of another track", rows(text([*full, row("sql_intro_01")])), "[L-35] python: a row for 'sql_intro_01'"),
        ("two rows change places", rows(text([full[1], full[0], *full[2:]])), "[L-35] python: the rows are not in the order"),
        ("no table", rows("## Python\n\nNot audited yet.\n"), "[L-35] python: py_intro_01 has 0 rows"),
        ("an empty cell", rows(text([full[0].replace("| a |", "| |"), *full[1:]])), "[L-35] py_intro_01: a row is"),
        ("an unknown severity", rows(one("py_mas_01", sev="S3")), "[L-35] py_mas_01: severity"),
        ("an open S0", rows(one("py_mas_01", done="open: no time left")), "[L-36] py_mas_01: an S0"),
        ("an open S1 in Amateur", rows(one("py_am_01", sev="S1", done="open: no time left")), "[L-36] py_am_01: an S1"),
        ("an open S1 without a reason", rows(one("py_mas_01", sev="S1", done="open")), "[L-36] py_mas_01: `done`"),
    ]

    fine, twice = "0 of 10", "2 of 10 FAILED"
    ai = "read by an AI reader in the role of a beginner on 2026-12-22"

    def read(*counts: str, more: tuple[str, ...] = (), whole=True, state="closed", beginner="read by a beginner on 2026-12-24", first=1, times=1) -> tuple[list[str], list[str]]:
        """Each count: who, then the cells that are not `0 of 10`, as `tier=cell`."""
        lines = ["| Rust | 7 of 10 | 2 of 10 | open: more than 1 of 10 differs | open: not done |"] * first
        counts = counts or ("2, reader", "2, grader; master=1 of 10")
        for who, *said in (c.split("; ") for c in (*counts, *(w for w in ("2, reader", "2, grader") if whole and not any(c.startswith(w) for c in counts)))):
            cells = dict(x.split("=") for x in said)
            lines.append(f"| Rust | {who} | {' | '.join(cells.get(tier, cells.get('all', fine)) for tier in cc.CORE_TIERS)} |")
        return check_readings("\n".join(["# A", "", *lines, *[f"| Rust | {state} | {beginner} |"] * times, *more, "", "## Rust", ""]), "rust")

    failed, again = f"2, reader; amateur={twice}", "3, reader; all=-; amateur=1 of 10"
    sound = [read(), read(failed, state="open: a new reader follows", beginner="open: not done"), read(failed, again), read(beginner=ai)]
    out += [f"a sound reading must pass, got {bad}" for bad, _ in sound if bad]
    out += [f"what is open must be told, and nothing else: {[s for _, s in sound]}"] if [len(s) for _, s in sound] != [0, 2, 0, 1] else []
    cases += [(what, got[0], f"[L-37] rust: {want}") for what, got, want in (
        ("a failed tier is closed", read(failed), "more than 1 of 10 differs in amateur"),
        ("only the grader found a second one", read("2, reader", f"2, grader; master={twice}"), "more than 1 of 10 differs in master"),
        ("the new reader failed it again", read(failed, f"3, reader; all=-; amateur={twice}"), "more than 1 of 10 differs in amateur"),
        ("only another tier was read again", read(failed, "3, reader; all=-; master=0 of 10"), "more than 1 of 10 differs in amateur"),
        ("a failed tier without the word", read("2, reader; amateur=2 of 10", state="open: a new reader follows"), "amateur: a count"),
        ("the word at a tier that passed", read("2, reader; amateur=1 of 10 FAILED"), "amateur: a count"),
        ("a count with a remark", read("2, reader; amateur=0 of 10, two are S2"), "amateur: a count"),
        ("a tier that nobody read", read("2, reader; master=-", "2, grader; master=-"), "master was never read"),
        ("a count of nobody", read("second"), "a count is of"),
        ("a reading that is open without a reason", read(state="open"), "the blind reading"),
        ("a beginner read without a result", read(beginner="-"), "the beginner read"),
        ("a beginner read that hides who read", read(beginner="closed"), "the beginner read"),
        ("the failed first reading is gone", read(first=0), "the failed first reading"),
        ("the row of the grader is gone", read("2, reader", whole=False), "the row of `2, grader`"),
        ("the row of the grader is there twice", read("2, reader", "2, grader", "2, grader"), "the row of `2, grader`"),
        ("a cell is missing in a count", read(more=("| Rust | 3, reader | 0 of 10 |",)), "must have a row"),
        ("a count with a cell too many", read(more=(f"| Rust | 3, reader | {' | '.join([fine] * 6)} |",)), "a row of 8 cells"),
        ("a track of chunk 10 without a count", check_readings("| Rust | 7 of 10 | 2 of 10 | open: more than 1 of 10 differs | open: not done |\n| Rust | open: not read yet | open: not done |", "rust")[:1], "must have a row"),
        ("a name that is no track", read(more=(f"| Rsut | 3, grader | {' | '.join([twice] * 5)} |",)), "a row for 'Rsut'"),
        ("a count without a tier", read(more=(f"| Rust | 3, reader | {' | '.join('-' * 5)} |",)), "the row of `3, reader` counts no tier"),
        ("no row that says what is open", read(times=0), "must have a row"),
        ("two rows that say what is open", read(times=2), "must have a row"))]

    unread = lambda reading: check_readings(f"| C++ | {reading} | open: not done |", "cpp")
    out += [] if unread("open: not read yet") == ([], ["cpp: the blind reading is open: not read yet", "cpp: the beginner read: open: not done; a real beginner is still wanted (L-20)"]) \
        else [f"a track that nobody has read yet is open and nothing else, got {unread('open: not read yet')}"]
    cases += [("a track closed that nobody read", unread("closed")[0], "[L-37] cpp: must have a row for each count"),
              ("an unread track without a reason", unread("open")[0], "[L-37] cpp: the blind reading is `closed`, or")]

    def spoken(extra: str) -> list[str]:
        w2 = copy.deepcopy(w)
        w2.lessons["python"]["introductory"] = extra
        return check_voice(w2, "python")

    out += ["short sentences must pass"] if spoken("# T\n\n  One two three. Four five.\n\n      a = 1  # " + "x " * 30 + "\n") else []
    cases += [("a sentence of 26 words", spoken("# T\n\n  " + "a " * 25 + "b.\n" + "\n  One.\n" * 9), "[L-47] python: a sentence of 26"),
              ("sentences of 15 words", spoken("# T\n\n  " + ("a " * 14 + "b. ") * 4 + "\n"), "[L-47] python: 15.0 words")]

    def wide(line: str) -> list[str]:
        w2 = copy.deepcopy(w)
        w2.lessons["sql"]["introductory"] = f"# T\n\n  {'Prose may be as long as it likes. ' * 3}\n\n{line}\n"
        return check_width(w2, "sql")

    out += ["41 columns must pass"] if wide("      <<amber>>" + "x" * 35 + "<</amber>>") else []
    cases += [("a line of 42 columns", wide("      " + "x" * 36), "[L-47] sql: a line of 42 columns"),
              ("a table that is too wide", wide("      a" + " " * 34 + "b"), "[L-47] sql: a line of 42 columns")]

    def longer(t: str, extra: str) -> list[str]:
        w2 = copy.deepcopy(w)
        w2.lessons[t]["introductory"] += extra
        return check_lesson(w2, t)

    for t in TRACKS:                                                   # no track is left out
        cases += [(f"{t}: a line of 80 columns", longer(t, "\n    " + "x" * 76 + "\n"), f"[L-47] {t}: a line of 80 columns"),
                  (f"{t}: a long sentence", longer(t, "\n\n  " + "a " * 25 + "b.\n"), f"[L-47] {t}: a sentence of 26")]

    def hinted(q: str, text: str) -> list[str]:
        x = next(x for x in bank if x["q"]["id"] == q)
        return check_hints([{**x, "q": {**x["q"], "hints": ["h", text, "h"]}}], w, x["track"])

    sound = {"js_mas_03": "Go. See TYPED ARRAYS in the Master concepts and VECTORS in the Intermediate ones.", "py_exp_09": "See IMPORT AND Counter.",
             "sql_am_10": "See the section on CASE.", "cpp_intro_01": "See the Introductory concepts.", "rs_intro_07": "See ASKING QUESTIONS and CHOOSING WITH IF AND ELSE in the Introductory concepts.",
             "hip_ama_01": "See POINTERS in the C++ Amateur concepts.", "cuda_int_01": "See FUNCTIONS FROM ZERO and LOOPS FROM ZERO in the C++ Introductory concepts."}
    out += [f"a sound hint must pass, got {bad}" for q, text in sound.items() if (bad := hinted(q, text))]
    cases += [("a hint that names no header", hinted("sql_intro_08", "See ORDERING."), "[HINT] sql_intro_08: hint 2 names 'ORDERING'"),
              ("a hint that says prompt", hinted("rs_intro_01", "Use the prompt's name."), "[HINT] rs_intro_01: hint 2 says 'prompt'"),
              ("a header of another tier", hinted("py_am_01", "See RECURSION."), "[HINT] py_am_01: hint 2 names 'RECURSION'"),
              ("the second of two names", hinted("rs_int_10", "See CLOSURES and MAPS in the Intermediate concepts."), "[HINT] rs_int_10: hint 2 names 'MAPS'"),
              ("a tier of C++ out of reach", hinted("cuda_int_01", "See TEMPLATES in the C++ Experienced concepts."), "[HINT] cuda_int_01: hint 2 names 'TEMPLATES'"),
              ("another track out of reach", hinted("cpp_int_01", "See POINTERS in the CUDA Introductory concepts."), "[HINT] cpp_int_01: hint 2 names 'POINTERS'"),
              ("a tier that does not have it", hinted("js_int_01", "See SOFTMAX in the Master concepts."), "[HINT] js_int_01: hint 2 names 'SOFTMAX'")]
    out += [f"{what}: must be red with {want!r}, got {got[:3]}" for what, got, want in cases if not any(g.startswith(want) for g in got)]
    print(f"audit_check self-test: {len(cases)} broken copies" + (", all red" if not out else ""))
    return [f"[selftest] {x}" for x in out]


def main() -> int:
    sys.stdout.reconfigure(encoding="utf-8")
    p = argparse.ArgumentParser(description="L-33, L-35, L-36, L-37, L-47 and the headers in hints.")
    p.add_argument("--record", action="store_true", help="write the pin files anew")
    a = p.parse_args()
    bank = read_bank()
    if a.record:
        for path, values in zip((IDS, ANSWERS), pins(bank)):
            path.write_text("".join(f"{h}  {name}\n" for name, h in values.items()), encoding="utf-8", newline="\n")
            print(f"wrote {path.relative_to(REPO).as_posix()}: {len(values)} lines")
        return 0
    w, text = cc.World(), AUDIT.read_text(encoding="utf-8")
    errors, notices = check_pins(bank, read_pins(IDS), read_pins(ANSWERS)), []
    for t in TRACKS:
        found = check_rows(bank, text, t) + check_hints(bank, w, t) + check_lesson(w, t)
        if t in cc.HARD:
            bad, still = check_readings(text, t)
            errors += found + bad
            notices += still
        elif found:
            notices.append(f"{t}: {len(found)} open points, its audit chunk is not merged (HARD)")
    errors += selftest(bank, w)
    for line in errors:
        print(f"FAIL {line}")
    for line in notices:
        print(f"notice: {line}")
    print(f"audit_check: {f'RED, {len(errors)} errors' if errors else 'ok'}; {len(bank)} questions pinned, audited: {', '.join(cc.HARD) or 'none'}")
    return bool(errors)


if __name__ == "__main__":
    sys.exit(main())
