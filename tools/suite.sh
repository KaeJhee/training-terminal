#!/bin/sh
# The checks of this repository in one run. Usage, from anywhere:
#   sh tools/suite.sh quick            about a minute; no browser, no compiler, no network
#   sh tools/suite.sh full [port]      most checks that need no local compiler. Only CI compiles the
#                                      answer keys, the C++ beginner tier and the C++ book;
#                                      Rust, CUDA and HIP code goes to Compiler Explorer or its cache
# Checks that do not touch each other run side by side, in lanes; only one full run at a time on a
# computer, the next one waits. Log names are the lane and a number (.tmp/suite/L4.log).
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
# The Store's python.exe wakes a Windows service at every start, and the service keeps about 1.5 MB
# each time (133 GB in one night of builds). Leave it out when there is another Python.
case "$PATH" in *WindowsApps*)
  CLEAN=$(printf %s "$PATH" | tr ':' '\n' | grep -v WindowsApps | tr '\n' ':')
  if (PATH=$CLEAN; python3 -c "" || python -c "") >/dev/null 2>&1; then PATH=${CLEAN%:}; export PATH; fi;;
esac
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
mkdir -p "$LOGS"; rm -f "$LOGS"/*.log "$LOGS"/failed
SERVER=; LOCK=; PIDS=
stop() { [ -n "$SERVER" ] && kill "$SERVER" 2>/dev/null; SERVER=; }
finish() { stop; [ -n "$LOCK" ] && rm -rf "$LOCK"; LOCK=; }
trap finish EXIT; trap 'kill $PIDS 2>/dev/null; exit 130' INT TERM
run() {
  n=$((n+1)); "$@" >"$LOGS/$LANE$n.log" 2>&1; code=$?
  [ $code -eq 0 ] || echo "$LANE$n" >>"$LOGS/failed"
  echo "$LANE$n. exit $code | $* | $(tail -1 "$LOGS/$LANE$n.log" | cut -c1-140)"
}
gb() { run "$@" --godbolt --cache "$CE"; }
# lane X func: runs the checks of func one after the other, beside the other lanes. A lane that dies counts as red.
lane() {
  ( LANE=$1; n=0; SERVER=; LOCK=; trap stop EXIT; trap 'exit 130' INT TERM; $2; echo done >"$LOGS/$1.done" ) &
  PIDS="$PIDS $!"; LANES="$LANES $1"
}
join() {
  for p in $PIDS; do wait "$p"; done
  for l in $LANES; do [ -f "$LOGS/$l.done" ] || { echo "$l. the lane stopped early"; echo "$l" >>"$LOGS/failed"; }; rm -f "$LOGS/$l.done"; done
  PIDS=; LANES=
}
LANES=

# The courses beside the seven books, from the one place that lists them.
COURSES=$($PY -B -c 'import build; print(*build.COURSES, end="")') && [ -n "$COURSES" ] || { echo "build.py names no courses"; echo SUITE-FAIL; exit 2; }

# First the build: every other check reads its files.
LANE=A; n=0
run $PY build.py

# The quick checks.
quick1() { run node tests/pattern_qa.mjs --track cpp,cuda,hip; }
quick2() {
  run $PY build.py --check
  run $PY build.py --selftest-tags
  run $PY tests/secret_scan.py
  run $PY tests/qa_harness.py
  run $PY tests/rust_variants.py
  run $PY tests/rust_engine_parity.py
  run node tests/guided_qa.mjs
  run $PY tests/concept_check.py
  run $PY tests/book_set.py
}
quick3() { run node tests/redteam.mjs; run $PY tests/audit_check.py; }
quick4() { for t in cpp python; do run $PY tests/book_gate.py --book $t --dry-run; done; }
quick5() { for t in sql javascript rust cuda hip $COURSES; do run $PY tests/book_gate.py --book $t --dry-run; done; }
lane B quick1; lane C quick2; lane D quick3; lane E quick4; lane F quick5
join

leak() { for t in $1; do run node tests/answer_leak.mjs --track $t; done; }
leak1() { leak cpp; }
leak2() { leak "cuda python"; }
leak3() { leak "hip javascript sql rust $COURSES"; }
guards1() { run $PY tests/beginner_guards.py; }
guards2() { run $PY tests/book_guards.py; }
guards3() {
  run $PY tests/hip_guards.py
  run node tests/engine_diff.mjs --rename-only
  run node tests/engine_diff.mjs --selftest
  run $PY tests/gate_selftest.py
  run $PY tests/cpp_compile_gate.py --track hip --fixtures --dry-run -v
}
# One lane for everything that may ask Compiler Explorer: it is asked one question at a time.
compiler() {
  gb $PY tests/rust_lessons.py
  gb $PY tests/cpp_lessons.py
  gb $PY tests/cuda_lessons.py
  gb $PY tests/hip_lessons.py --track hip,cuda
  for t in rust cuda hip; do gb $PY tests/book_gate.py --book $t; done
  gb $PY tests/beginner_rust.py
  gb $PY tests/beginner_gate.py --track rust,cuda,hip
  run $PY tests/beginner_gate.py --track python,sql,javascript
  run $PY tests/lessons_sql.py
  run node tests/lesson_javascript.mjs
  run node tests/core_coach.mjs
  run node tests/lesson_lexers.mjs
  run $PY tests/beginner_tiers.py
  run $PY tests/beginner_python.py
  run $PY tests/beginner_sql.py
  run node tests/beginner_javascript.mjs
  run node tests/beginner_cuda.mjs
  run node tests/beginner_hip.mjs
}
# One lane for the browser: some of its checks measure time.
browser() {
  $PY -m http.server "$PORT" --bind 127.0.0.1 >"$LOGS/server.log" 2>&1 & SERVER=$!
  sleep 2
  URL=http://127.0.0.1:$PORT/
  run node tests/answer_keys.mjs $URL
  run node tests/engine_regress.mjs $URL
  run node tests/asks.mjs $URL
  run node tests/first_steps.mjs $URL
  run node tests/reader.mjs
  stop
}

# The same page in Firefox, where one can start (CI runs this too).
firefox() {
  BROWSER=firefox; export BROWSER
  P2=$((PORT+1)); $PY -m http.server "$P2" --bind 127.0.0.1 >"$LOGS/server2.log" 2>&1 & SERVER=$!
  sleep 2
  run node tests/answer_keys.mjs http://127.0.0.1:$P2/
  run node tests/page_rows.mjs http://127.0.0.1:$P2/
  run node tests/reader.mjs T1 T3 T4 T5 T23 SHIPPED COURSE PROJECT WORK WORK2
  stop
}
has_firefox() { node -e 'require(process.env.PLAYWRIGHT_MODULE).firefox.launch().then((b) => b.close(), () => process.exit(1))' >/dev/null 2>&1; }

if [ "$MODE" = full ]; then
  [ -f "$PLAYWRIGHT_MODULE" ] || {
    echo "no Playwright at $PLAYWRIGHT_MODULE"
    echo "install it once: npm install --prefix \"$TOOLS/pw\" playwright && npx --prefix \"$TOOLS/pw\" playwright install chromium"
    echo SUITE-FAIL; exit 2; }
  mkdir -p "$CE"
  W="$TOOLS/suite.lock"; i=0
  until mkdir "$W" 2>/dev/null; do
    P=$(cat "$W/pid" 2>/dev/null)
    if [ -n "$P" ] && ! kill -0 "$P" 2>/dev/null; then rm -rf "$W"; continue; fi
    [ $i -eq 0 ] && echo "waiting: another full run is busy on this computer"
    i=$((i+1)); [ $i -le 1080 ] || { echo "waited 90 minutes; if no run is busy, delete $W"; echo SUITE-FAIL; exit 2; }
    sleep 5
  done
  LOCK=$W; echo $$ >"$W/pid"
  for p in "$PORT" $((PORT+1)); do
    if curl -s -o /dev/null "http://127.0.0.1:$p/"; then
      echo "port $p is in use (a full run takes two in a row); pass another: sh tools/suite.sh full 8771"; echo SUITE-FAIL; exit 2
    fi
  done
  lane G leak1; lane H leak2; lane I leak3; lane J guards1; lane K guards2; lane L guards3; lane M compiler; lane N browser
  if has_firefox; then lane O firefox; else echo "O. Firefox does not start here (set PLAYWRIGHT_BROWSERS_PATH): its checks run in CI only"; fi
  join
fi
n=$(ls "$LOGS"/*.log | grep -vc 'server2*.log'); bad=0; [ -f "$LOGS/failed" ] && bad=1

grep -hE "^ *FAIL" "$LOGS"/*.log | head -20
echo "files the build or a check changed (commit them, or find out why):"
git status --short | head -20
[ $bad -eq 0 ] && { echo "SUITE-OK ($MODE, $n checks)"; exit 0; }
echo "SUITE-FAIL ($MODE, logs in $LOGS)"; exit 1
