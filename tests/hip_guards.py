#!/usr/bin/env python3
"""Regression tests for the v4.5 Phase A HIP guards (HIP-SPEC section 8,
lane A0, fix round). Each case applies one mutation to a throwaway copy of
the tracked tree and checks that the tool reports it. Nothing in the
checkout is changed.

    python tests/hip_guards.py [--keep]

The engine_regress cases are in tests/hip_guards_browser.mjs (Playwright is
started from Node there). Copies are written under .tmp/hip_guards/, which
git ignores, and removed afterwards unless --keep.

Cases:
  shape     build.py's hip shape lint: unknown question / qa / reject keys,
            and, once tests/hip_bank.json says the bank is final, `{}` and a
            tier that is not 10 questions.
  pattern   pattern_qa: a tier over 10 fails at any stage; the full-bank
            lints and the hip bounds / preview / corpus floors are a notice
            on a partial bank and a failure once the bank is final (by the
            file or by HIP_BANK_FINAL=1); the near-copy check (HIP-SPEC 7.4)
            runs on the stand-in and fails on the stub bank when an
            alternate is a CUDA key in HIP spelling (an engine accept) or a
            superseded design draft of HIP-SPEC A.4 (similarity 0.85, plain).
  leak      answer_leak: with no hip questions, a CUDA key in a HIP lesson
            still fails the hip -> cuda cross-check; a cheatsheet
            HIP_CHECK one space off the gate prelude fails; a HIP key with
            its variables renamed in a lesson fails the near-copy check.
  lessons   facts and layout of src/content/hip/ that a review corrected,
            each with a mutation the check must catch.
  redteam   redteam: tests/redteam_hip.json that is not a list, or is empty, fails.
Exit 0 when every case behaves, 1 otherwise.
"""
from __future__ import annotations

import argparse
import copy
import importlib.util
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
WORK = REPO / ".tmp" / "hip_guards"
TEMPLATE = Path("src") / "index.template.html"
TIERS = ["introductory", "amateur", "intermediate", "experienced", "master"]
SHORT = {"introductory": "intro", "amateur": "ama", "intermediate": "int",
         "experienced": "exp", "master": "mas"}

failures = 0


def check(ok: bool, label: str, detail: str = "") -> None:
    global failures
    if ok:
        print(f"PASS  {label}")
    else:
        failures += 1
        print(f"FAIL  {label}" + (f"\n      {detail}" if detail else ""))


# ---------------------------------------------------------------- the copy

def make_copy(name: str) -> Path:
    """A fresh copy of the working tree (tracked files and new files git
    does not ignore) under .tmp/hip_guards/<name>."""
    dest = WORK / name
    if dest.exists():
        shutil.rmtree(dest)
    files = subprocess.run(["git", "ls-files", "-z", "--cached", "--others", "--exclude-standard"], cwd=REPO, check=True,
                           capture_output=True).stdout.decode("utf-8").split("\0")
    for rel in filter(None, files):
        src = REPO / rel
        if not src.is_file():
            continue
        out = dest / rel
        out.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(src, out)
    # The tree's switch says final (Checkpoint B). Most cases mutate a partial
    # bank, so a copy starts partial; set_final() turns it on where wanted.
    set_final(dest, False)
    return dest


def read(root: Path, rel) -> str:
    return (root / rel).read_text(encoding="utf-8")


def write(root: Path, rel, text: str) -> None:
    (root / rel).write_bytes(text.encode("utf-8"))


def block(text: str, track: str) -> tuple[int, int]:
    b, e = f"/* {track.upper()}_QUESTIONS_BEGIN */", f"/* {track.upper()}_QUESTIONS_END */"
    return text.index(b) + len(b), text.index(e)


def load_bank(text: str, track: str):
    i, j = block(text, track)
    return json.loads("{" + text[i:j].strip().rstrip(",") + "}")[track]


def store_bank(text: str, track: str, bank) -> str:
    i, j = block(text, track)
    body = json.dumps({track: bank}, indent=1)[1:-1].strip()
    return text[:i] + "\n    " + body + ",\n    " + text[j:]


def hipify(q: dict, qid: str) -> dict:
    """A cuda question as a hip one: valid hip tags, hints and fields."""
    x = copy.deepcopy(q)
    x["id"] = qid
    x["tags"] = ["kernels"]
    x["hip_specific"] = False
    x["hints"] = [x["hints"][0][:110], x["hints"][1][:200], x["hints"][2][:250]]
    return x


def hip_bank(text: str, counts: list[int]) -> str:
    cuda = load_bank(text, "cuda")
    flat = [q for t in TIERS for q in cuda[t]]
    bank, pos = {}, 0
    for t, k in zip(TIERS, counts):
        bank[t] = [hipify(flat[(pos + j) % len(flat)], f"hip_{SHORT[t]}_{j + 1:02d}") for j in range(k)]
        pos += k
    return store_bank(text, "hip", bank)


def one_hip_question(text: str) -> str:
    """One hip question whose key passes under CudaEngine (a stand-in)."""
    cuda = load_bank(text, "cuda")
    q = hipify(cuda["introductory"][0], "hip_intro_01")
    q["assertion"]["structure"] = "__global__ void fill_hip(float* out, int n) {}"
    q["assertion"]["structure_alts"] = []
    q["qa"] = {"accept": ["__global__ void fill_hip(float* out, int n) {}"], "reject": []}
    bank = {t: [] for t in TIERS}
    bank["introductory"] = [q]
    return store_bank(text, "hip", bank)


def fake_engine(root: Path) -> None:
    """`class HipEngine extends CudaEngine {}`, sliced by template_extract
    (a stand-in for lanes A1 / A2, in the copy only). Each half is skipped
    once the real one exists (A2's class, A1's optional slice)."""
    t = read(root, TEMPLATE)
    if "class HipEngine" not in t:
        end = "/* END_CUDA_ENGINE */"
        k = t.index(end) + len(end)
        t = t[:k] + "\n  class HipEngine extends CudaEngine {\n  }\n  /* END_HIP_ENGINE */" + t[k:]
        write(root, TEMPLATE, t)
    x = Path("tests") / "lib" / "template_extract.mjs"
    s = read(root, x)
    if "HipEngine" in s:
        return
    old = "return new Function('truncate', cpp + '\\n' + cuda + '\\nreturn { CppEngine, CudaEngine };')(truncate);"
    assert old in s, "template_extract.mjs changed; update hip_guards.fake_engine"
    s = s.replace(old, "const hip = extractClassBlock(tpl, 'HipEngine', '/* END_HIP_ENGINE */');\n"
                       "  return new Function('truncate', cpp + '\\n' + cuda + '\\n' + hip + "
                       "'\\nreturn { CppEngine, CudaEngine, HipEngine };')(truncate);")
    write(root, x, s)


def no_hip_cases(root: Path) -> None:
    """Drop the hip corpus, bounds and preview cases (lane A2) in the copy:
    they name the stub bank's questions, which the copy replaces."""
    import re
    v = Path("tests") / "cpp_variants.mjs"
    write(root, v, "".join(l for l in read(root, v).splitlines(True) if "qid: 'hip_" not in l))
    p = Path("tests") / "pattern_qa.mjs"
    s, n = re.subn(r"const cases = track === 'hip'\s*\?.*?\n(\s*): track === 'cpp'",
                   lambda m: "const cases = track === 'hip' ? []\n" + m.group(1) + ": track === 'cpp'",
                   read(root, p), flags=re.S)
    assert n == 2, "pattern_qa.mjs hip case lists changed; update hip_guards.no_hip_cases"
    write(root, p, s)


def set_final(root: Path, final: bool = True) -> None:
    p = Path("tests") / "hip_bank.json"
    data = json.loads(read(root, p))
    data["final"] = final
    write(root, p, json.dumps(data, indent=2) + "\n")


def run(root: Path, cmd: list[str], env: dict | None = None, timeout: int = 900):
    e = dict(os.environ)
    e.pop("HIP_BANK_FINAL", None)
    e.update(env or {})
    r = subprocess.run(cmd, cwd=root, capture_output=True, timeout=timeout, env=e)
    out = (r.stdout + r.stderr).decode("utf-8", "replace")
    return r.returncode, out


def tail(out: str, n: int = 8) -> str:
    return " | ".join(out.strip().splitlines()[-n:])


# ------------------------------------------------------------------ shape

def shape_cases() -> None:
    spec = importlib.util.spec_from_file_location("ghost_build", REPO / "build.py")
    build = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(build)
    base = (REPO / TEMPLATE).read_text(encoding="utf-8")
    good = load_bank(one_hip_question(base), "hip")

    def lint(bank, final=False) -> list[str]:
        errors: list[str] = []
        build.warn_pattern_question_shape(store_bank(base, "hip", bank), errors=errors, hip_final=final)
        return errors

    def variant(fn):
        b = copy.deepcopy(good)
        fn(b["introductory"][0])
        return b

    def rj(q, **kw):
        q["qa"]["reject"] = [dict({"input": "__device__ void fill_hip(float* out, int n) {}",
                                   "expect_msg": "x"}, **kw)]

    cases = [
        ("a valid hip question lints clean", good, False, None),
        ("`{}` is allowed while the bank is partial", {}, False, None),
        ("fails_in on a `why` reject lints clean", variant(lambda q: rj(q, why="w", fails_in="host")), False, None),
        ("reveal_why on a hip question lints clean", variant(lambda q: q.__setitem__("reveal_why", "w")), False, None),
        ("reject key typo `fail_in` is an error",
         variant(lambda q: rj(q, why="w", fail_in="host")), False, "unknown key `fail_in`"),
        ("question-level `fails_in` is an error",
         variant(lambda q: q.__setitem__("fails_in", "host")), False, "unknown question key `fails_in`"),
        ("an unknown question key is an error",
         variant(lambda q: q.__setitem__("extra", 1)), False, "unknown question key `extra`"),
        ("an unknown qa key is an error",
         variant(lambda q: q["qa"].__setitem__("accepts", [])), False, "unknown `qa` key `accepts`"),
        ("`{}` is an error once the bank is final", {}, True, "says the hip bank is final"),
        ("a tier that is not 10 is an error once the bank is final", good, True, "the final hip bank has 10 per tier"),
    ]
    for label, bank, final, want in cases:
        errs = lint(bank, final)
        if want is None:
            check(not errs, "shape: " + label, "; ".join(errs))
        else:
            check(any(want in e for e in errs), "shape: " + label, "; ".join(errs) or "no error")
    # cpp / cuda are untouched by the hip allow-lists.
    errs: list[str] = []
    build.warn_pattern_question_shape(base, errors=errs, hip_final=False)
    check(not errs, "shape: the committed template lints clean", "; ".join(errs))


# -------------------------------------------------------------- node tools

def pattern_cases() -> None:
    root = make_copy("bank_11_9")
    write(root, TEMPLATE, hip_bank(read(root, TEMPLATE), [11, 9, 10, 10, 10]))
    code, out = run(root, ["node", "tests/pattern_qa.mjs", "--track", "hip"])
    check(code == 1 and "FAIL [hip-bank] hip.introductory has 11 questions (at most 10)" in out,
          "pattern_qa: an 11/9/10/10/10 bank fails on the tier count", tail(out))

    root = make_copy("empty_final")
    write(root, TEMPLATE, store_bank(read(root, TEMPLATE), "hip", {}))   # `{}` whatever the tree holds (A2 adds a stub)
    no_hip_cases(root)
    code, out = run(root, ["node", "tests/pattern_qa.mjs", "--track", "hip"])
    check(code == 0 and "NOTICE hip full-bank lints" in out,
          "pattern_qa: the empty bank is a notice while it is partial", tail(out))
    code, out = run(root, ["node", "tests/pattern_qa.mjs", "--track", "hip"], {"HIP_BANK_FINAL": "1"})
    check(code == 1 and "FAIL [hip-bank] hip full-bank lints" in out,
          "pattern_qa: HIP_BANK_FINAL=1 makes the incomplete bank a failure", tail(out))
    code, out = run(root, [sys.executable, "build.py", "--check"], {"HIP_BANK_FINAL": "1"})
    check(code == 1 and "says the hip bank is final" in out,
          "build.py --check: HIP_BANK_FINAL=1 refuses `\"hip\": {}`", tail(out))
    set_final(root)
    code, out = run(root, ["node", "tests/pattern_qa.mjs", "--track", "hip"])
    check(code == 1 and "FAIL [hip-bank]" in out,
          "pattern_qa: tests/hip_bank.json final=true makes the incomplete bank a failure", tail(out))
    code, out = run(root, [sys.executable, "build.py", "--check"])
    check(code == 1 and "says the hip bank is final" in out,
          "build.py --check: tests/hip_bank.json final=true refuses `\"hip\": {}`", tail(out))
    code, out = run(root, ["node", "tests/pattern_qa.mjs", "--track", "hip"], {"HIP_BANK_FINAL": "0"})
    check(code == 1, "pattern_qa: HIP_BANK_FINAL=0 cannot turn the switch off", tail(out))

    root = make_copy("stub_engine")
    write(root, TEMPLATE, one_hip_question(read(root, TEMPLATE)))
    fake_engine(root)
    no_hip_cases(root)
    code, out = run(root, ["node", "tests/pattern_qa.mjs", "--track", "hip"])
    # The stand-in is a CUDA question renamed, so the near-copy check (hard
    # from the first hip question) flags it, and nothing else fails.
    fails = [l for l in out.splitlines() if l.strip().startswith("FAIL [")]
    check(code == 1 and "near-copy (HIP-SPEC 7.4): 1 questions" in out and "control 50/50" in out
          and fails and all(l.strip().startswith("FAIL [near-copy] hip_intro_01") for l in fails)
          and "NOTICE hip bounds / preview / corpus: no bounds cases, no preview cases, 0 corpus cases" in out,
          "pattern_qa: with a HipEngine, the near-copy check runs (and flags the renamed-CUDA stand-in); the empty hip case lists are notices",
          tail(out, 14))
    code, out = run(root, ["node", "tests/pattern_qa.mjs", "--track", "hip"], {"HIP_BANK_FINAL": "1"})
    check(code == 1 and "FAIL [hip-cases]" in out,
          "pattern_qa: ... and failures once the bank is final", tail(out, 14))

    # HIP-SPEC 7.4 is hard from the first stub (Checkpoint A fix round,
    # journeys lens M1): one alternate each, on the real stub bank.
    for name, alt, want in [
        ("near_copy_engine", "HIP_CHECK(hipMallocManaged(&data, n * sizeof(float)));",
         "CudaEngine accepts it for cuda_ama_09"),
        ("near_copy_dice", "HIP_CHECK(hipHostMalloc(&h_stage, n * sizeof(float), hipHostMallocMapped));",
         "plain similarity 0.85 against cuda_exp_06"),
    ]:
        root = make_copy(name)
        t = read(root, TEMPLATE)
        bank = load_bank(t, "hip")
        q = next((x for x in bank.get("introductory", []) if x["id"] == "hip_intro_01"), None)
        if q is None:
            check(False, "pattern_qa near-copy (" + name + "): the stub bank has no hip_intro_01")
            continue
        q["assertion"]["structure_alts"] = list(q["assertion"].get("structure_alts") or []) + [alt]
        write(root, TEMPLATE, store_bank(t, "hip", bank))
        code, out = run(root, ["node", "tests/pattern_qa.mjs", "--track", "hip"])
        check(code == 1 and "FAIL [near-copy] hip_intro_01" in out and want in out,
              "pattern_qa: the near-copy check fails on " + json.dumps(alt) + " (" + want + ")", tail(out, 14))


def leak_cases() -> None:
    root = make_copy("leak")
    cuda = load_bank(read(root, TEMPLATE), "cuda")
    key = cuda["introductory"][0]["assertion"]["structure"]
    p = Path("src") / "content" / "hip" / "tier-introductory.md"
    write(root, p, read(root, p) + "\n" + "\n".join("    " + l for l in key.split("\n")) + "\n")
    code, out = run(root, ["node", "tests/answer_leak.mjs", "--track", "hip"])
    check(code == 1 and "FAIL  hip vs cuda: 1 leak(s)" in out and "cuda_intro_01" in out,
          "answer_leak: a CUDA key in a HIP lesson fails with no hip questions", tail(out))

    root = make_copy("leak_check")
    p = Path("src") / "content" / "hip" / "cheatsheet.md"
    good = read(root, p)
    code, out = run(root, ["node", "tests/answer_leak.mjs", "--track", "hip"])
    check(code == 0 and "PASS  hip HIP_CHECK" in out,
          "answer_leak: the cheatsheet's HIP_CHECK equals the gate prelude", tail(out))
    write(root, p, good.replace("(expr);  ", "(expr); ", 1))
    code, out = run(root, ["node", "tests/answer_leak.mjs", "--track", "hip"])
    check(code == 1 and "FAIL  hip HIP_CHECK" in out and "differs from the gate prelude" in out,
          "answer_leak: a HIP_CHECK one space off the gate prelude fails", tail(out))

    # hip_mas_07's key with other names and `int`: no question accepts it, the
    # near-copy check still does not let a lesson print it.
    write(root, p, good)
    m = Path("src") / "content" / "hip" / "tier-master.md"
    write(root, m, read(root, m) + "\n# EXTRA\n\n    // HIP\n    int sum = __reduce_add_sync(~0ull,\n        len);\n")
    code, out = run(root, ["node", "tests/answer_leak.mjs", "--track", "hip"])
    check(code == 1 and "PASS  hip: no content code block" in out
          and "FAIL  hip near-copy: 1 lesson snippet(s)" in out and "-> hip_mas_07" in out,
          "answer_leak: a HIP key with other variable names in a lesson fails", tail(out))


def lesson_problems(files: dict[str, str]) -> list[str]:
    """Rules for the HIP lessons that no other gate checks (B4 fix round).
    files: name -> text with the colour tags in."""
    bad = []
    plain = {n: re.sub(r"<<qid:([a-z0-9_]+)>>", r"\1", re.sub(r"<</?[a-z]+>>", "", t)) for n, t in files.items()}
    for name, text in plain.items():
        flat = re.sub(r"\s+", " ", text)
        # HIP-FACTS 5: only the HIP header declares __lanemask_lt/gt/eq.
        for b in re.findall(r"(?m)(?:^    .*\n)+", text):
            if "__lanemask_" in b and re.match(r"\s*// CUDA", b):
                bad.append(f"{name}: a block labelled CUDA uses __lanemask_*, which is HIP only")
        # HIP-FACTS 4: since ROCm 7.0 a bad stream crashes; no error code.
        if re.search(r"bad stream (or|and) [^.]*hipErrorInvalidHandle", flat):
            bad.append(f"{name}: says a bad stream gives hipErrorInvalidHandle; it crashes")
        if re.search(r"\d KB\b", text):
            bad.append(f"{name}: a size in KB; the lessons write KiB")
        for h in re.findall(r"(?m)^# (.*)$", text):
            if re.search(r"\bHIP[A-Z]+_T\b", h):
                bad.append(f"{name}: heading {h!r} prints a type name in upper case")
        if "<<<dim3(" in files[name]:
            bad.append(f"{name}: dim3 right after <<< cannot be coloured; break the line")
        if name.startswith("tier-"):
            # A 375 px phone has 41 columns; a longer code line soft-wraps.
            bad += [f"{name}:{i}: a code line of {len(ln)} columns, over 41"
                    for i, ln in enumerate(text.split("\n"), 1) if ln.startswith("    ") and len(ln) > 41]
            concepts = text.split("\n---\n")[0]
            last = re.sub(r"\s+", " ", concepts.rstrip().split("\n\n")[-1]).strip()
            if not (last.startswith("Type examples ") and "this tier's questions" in last):
                bad.append(f"{name}: the concepts do not end by saying where the question list is")
    ama = plain["tier-amateur.md"]
    i = ama.find("__activemask();")
    if i < 0 or "// CUDA" not in ama[ama.rfind("\n\n", 0, i):i]:
        bad.append("tier-amateur.md: __activemask is not shown in a CUDA block first (HIP-SPEC 6)")
    cheat = files["cheatsheet.md"]
    if re.search(r"(?m)^    →", cheat):
        bad.append("cheatsheet.md: an arrow without its colour")
    if "did you mean" not in plain["cheatsheet.md"]:
        bad.append("cheatsheet.md: the did-you-mean note on deprecated aliases is missing (HIP-SPEC 6.1)")
    return bad


def lesson_cases() -> None:
    d = REPO / "src" / "content" / "hip"
    files = {f.name: f.read_text(encoding="utf-8") for f in sorted(d.glob("*.md"))}
    bad = lesson_problems(files)
    check(not bad, "lessons: src/content/hip/ keeps the reviewed facts and layout", "; ".join(bad))
    for name, old, new, want in [
        ("tier-experienced.md", "// HIP: lane 3 of 8", "// CUDA and HIP: lane 3 of 8", "HIP only"),
        ("tier-intermediate.md", "a bad event handle", "a bad stream or event handle", "it crashes"),
        ("cheatsheet.md", "48 KiB static", "48 KB static", "KiB"),
        ("tier-introductory.md", "# ERRORS: STATUS VALUES", "# ERRORS: HIPERROR_T", "upper case"),
        ("tier-master.md", "relax3d<<<\n        <<teal>>dim3<</teal>>(", "relax3d<<<dim3(", "coloured"),
        ("tier-master.md", "  Type <<purple>>examples<</purple>> for", "  See the", "question list"),
        ("tier-master.md", "(full,\n                      t > deadline);", "(full, t > deadline);", "over 41"),
        ("tier-amateur.md", "// CUDA: inside the branch", "// HIP: inside the branch", "HIP-SPEC 6"),
        ("cheatsheet.md", "    <<teal>>→<</teal>> hipSuccess", "    → hipSuccess", "colour"),
        ("cheatsheet.md", '"did you mean"', "other", "did-you-mean"),
    ]:
        if files[name].count(old) != 1:
            check(False, f"lessons: mutation target {old!r} in {name}", f"found {files[name].count(old)} times")
            continue
        got = lesson_problems({**files, name: files[name].replace(old, new)})
        check(len(got) == 1 and want in got[0], f"lessons: {new.strip()!r} in {name} is caught", "; ".join(got) or "nothing reported")


def redteam_cases() -> None:
    root = make_copy("redteam")
    write(root, Path("tests") / "redteam_hip.json", "{}\n")
    code, out = run(root, ["node", "tests/redteam.mjs", "--track", "hip"])
    check(code == 1 and "must be a JSON list of cases" in out,
          "redteam: tests/redteam_hip.json = {} fails as not a list", tail(out))
    write(root, Path("tests") / "redteam_hip.json", "[]\n")
    code, out = run(root, ["node", "tests/redteam.mjs", "--track", "hip"])
    check(code == 1 and "tests/redteam_hip.json: no cases" in out,
          "redteam: an empty tests/redteam_hip.json fails", tail(out))


def main() -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--keep", action="store_true", help="keep .tmp/hip_guards/ for inspection")
    args = ap.parse_args()
    try:
        shape_cases()
        pattern_cases()
        leak_cases()
        lesson_cases()
        redteam_cases()
        print("NOTE  the engine_regress cases are in tests/hip_guards_browser.mjs")
    finally:
        if not args.keep and WORK.exists():
            shutil.rmtree(WORK, ignore_errors=True)
    print(f"\nhip_guards: {failures} failure(s)" if failures else "\nhip_guards: ALL GREEN")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
