#!/bin/sh
# The checks of this repository in one run. Usage, from anywhere:
#   sh tools/suite.sh quick            about a minute; no browser, no compiler, no network
#   sh tools/suite.sh full [port]      most checks that need no local compiler. Only CI compiles the
#                                      answer keys, the C++ beginner tier and the C++ book;
#                                      Rust, CUDA and HIP code goes to Compiler Explorer or its cache
# Prints one line per check, then SUITE-OK or SUITE-FAIL (exit 0 or 1; 2 = could not start).
# Environment, all optional:
#   GTT_TOOLS          folder kept between runs (default ~/.cache/ghost-training): pw/ and ce/
#   PLAYWRIGHT_MODULE  playwright's index.js (default $GTT_TOOLS/pw/node_modules/playwright/index.js)
#   CE_CACHE           Compiler Explorer answers already fetched (default $GTT_TOOLS/ce)
#   SUITE_LOGS         log folder (default .tmp/suite)
#   PYTHON             python command (default python3 if it runs, else python)
MODE=${1:-quick}; PORT=${2:-8765}
case "$MODE" in quick|full) ;; *) echo "usage: sh tools/suite.sh quick|full [port]"; exit 2;; esac
cd "$(dirname "$0")/.." || exit 2
native() { if command -v cygpath >/dev/null 2>&1; then cygpath -m "$1"; else echo "$1"; fi; }
PY=${PYTHON:-}
[ -n "$PY" ] || { python3 -c "" >/dev/null 2>&1 && PY=python3 || PY=python; }
TOOLS=$(native "${GTT_TOOLS:-$HOME/.cache/ghost-training}")
CE=${CE_CACHE:-$TOOLS/ce}
# A sync client marks folders read-only and holds files while it copies them, and the
# guards build and delete many. So a full run in such a folder tests a clean copy.
if [ "$MODE" = full ]; then case "$PWD" in *OneDrive*|*Dropbox*|*"Google Drive"*)
  [ -z "$(git status --porcelain)" ] || { echo "commit first: the full run tests a copy of the last commit"; git status --short; echo SUITE-FAIL; exit 2; }
  COPY="$TOOLS/check"; rm -rf "$COPY"; mkdir -p "$TOOLS"
  git clone -q "$PWD" "$COPY" || { echo SUITE-FAIL; exit 2; }
  echo "synced folder: testing $(git rev-parse --short HEAD) in $COPY"
  exec sh "$COPY/tools/suite.sh" full "$PORT"
esac; fi
LOGS=${SUITE_LOGS:-.tmp/suite}
export PYTHONIOENCODING=utf-8
export PLAYWRIGHT_MODULE="${PLAYWRIGHT_MODULE:-$TOOLS/pw/node_modules/playwright/index.js}"
mkdir -p "$LOGS"; rm -f "$LOGS"/*.log
n=0; bad=0; SERVER=
stop() { [ -n "$SERVER" ] && kill "$SERVER" 2>/dev/null; SERVER=; }
trap stop EXIT; trap 'exit 130' INT TERM
run() {
  n=$((n+1)); "$@" >"$LOGS/$n.log" 2>&1; code=$?
  [ $code -eq 0 ] || bad=1
  echo "$n. exit $code | $* | $(tail -1 "$LOGS/$n.log" | cut -c1-140)"
}
gb() { run "$@" --godbolt --cache "$CE"; }

run $PY build.py
run $PY build.py --check
run $PY build.py --selftest-tags
run $PY tests/secret_scan.py
run $PY tests/qa_harness.py
run $PY tests/rust_variants.py
run $PY tests/rust_engine_parity.py
run node tests/pattern_qa.mjs --track cpp,cuda,hip
run node tests/guided_qa.mjs
run node tests/redteam.mjs
run $PY tests/audit_check.py
run $PY tests/concept_check.py
for t in cpp python sql javascript rust cuda hip; do run $PY tests/book_gate.py --book $t --dry-run; done

if [ "$MODE" = full ]; then
  [ -f "$PLAYWRIGHT_MODULE" ] || {
    echo "no Playwright at $PLAYWRIGHT_MODULE"
    echo "install it once: npm install --prefix \"$TOOLS/pw\" playwright && npx --prefix \"$TOOLS/pw\" playwright install chromium"
    echo SUITE-FAIL; exit 2; }
  if curl -s -o /dev/null "http://127.0.0.1:$PORT/"; then
    echo "port $PORT is in use; pass another: sh tools/suite.sh full 8771"; echo SUITE-FAIL; exit 2
  fi
  mkdir -p "$CE"
  run node tests/answer_leak.mjs
  run node tests/engine_diff.mjs --rename-only
  run node tests/engine_diff.mjs --selftest
  run $PY tests/beginner_guards.py
  run $PY tests/book_guards.py
  run $PY tests/lessons_sql.py
  run node tests/lesson_javascript.mjs
  run node tests/core_coach.mjs
  run node tests/lesson_lexers.mjs
  gb $PY tests/rust_lessons.py
  gb $PY tests/cpp_lessons.py
  gb $PY tests/cuda_lessons.py
  gb $PY tests/hip_lessons.py --track hip,cuda
  for t in rust cuda hip; do gb $PY tests/book_gate.py --book $t; done
  run $PY tests/beginner_tiers.py
  run $PY tests/beginner_python.py
  run $PY tests/beginner_sql.py
  run node tests/beginner_javascript.mjs
  gb $PY tests/beginner_rust.py
  gb $PY tests/beginner_gate.py --track rust,cuda,hip
  run $PY tests/beginner_gate.py --track python,sql,javascript
  run node tests/beginner_cuda.mjs
  run node tests/beginner_hip.mjs
  run $PY tests/gate_selftest.py
  run $PY tests/hip_guards.py
  run $PY tests/cpp_compile_gate.py --track hip --fixtures --dry-run -v
  $PY -m http.server "$PORT" --bind 127.0.0.1 >"$LOGS/server.log" 2>&1 & SERVER=$!
  sleep 2
  URL=http://127.0.0.1:$PORT/
  run node tests/answer_keys.mjs $URL
  run node tests/engine_regress.mjs $URL
  run node tests/asks.mjs $URL
  run node tests/first_steps.mjs $URL
  run node tests/reader.mjs
  stop
fi

grep -hE "^ *FAIL" "$LOGS"/*.log | head -20
echo "files the build or a check changed (commit them, or find out why):"
git status --short | head -20
[ $bad -eq 0 ] && { echo "SUITE-OK ($MODE, $n checks)"; exit 0; }
echo "SUITE-FAIL ($MODE, logs in $LOGS)"; exit 1
