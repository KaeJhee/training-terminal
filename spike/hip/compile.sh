#!/usr/bin/env bash
# Throwaway T-HIP spike: syntax-check the seed kernels with one driver.
# usage: compile.sh <label> <driver> [extra flags...]
set -u
label=$1; drv=$2; shift 2
cd "$(dirname "$0")"
FLAGS="-x hip --offload-arch=gfx942 -std=c++17 -fsyntax-only"
first_err() { grep -m2 -E 'error|fatal|No such' "$1" | sed 's/\x1b\[[0-9;]*m//g' | tr '\n' ' ' | cut -c1-900; }
ok=0; bad=0; t0=$(date +%s.%N); times=""
for f in k*.hip; do
  s=$(date +%s.%N); log="/tmp/$label-$f.log"
  if "$drv" $FLAGS "$@" "$f" > "$log" 2>&1; then r=PASS; ok=$((ok+1)); else r=FAIL; fi
  e=$(awk "BEGIN{printf \"%.2f\", $(date +%s.%N)-$s}")
  times="$times ${f%%_*}=${e}s"
  echo "[$label] $f: $r (${e}s)"
  if [ $r = FAIL ]; then head -20 "$log"; echo "::error title=$label-$f::$(first_err "$log")"; fi
done
log="/tmp/$label-bad.log"
if "$drv" $FLAGS "$@" bad_shfl_mask32.hip > "$log" 2>&1; then
  echo "[$label] bad_shfl_mask32.hip: UNEXPECTED PASS"
  echo "::error title=$label-bad::known-bad 32-bit mask kernel compiled (UNEXPECTED PASS)"
else
  if grep -q "mask must be a 64-bit integer" "$log"; then
    bad=1; echo "[$label] bad_shfl_mask32.hip: FAILS as expected"
    echo "::notice title=$label-bad::rejected: $(grep -m1 'static assertion' "$log" | sed 's/\x1b\[[0-9;]*m//g; s#.*/include/##' | cut -c1-300)"
  else
    echo "[$label] bad_shfl_mask32.hip: fails but NOT with the mask static_assert"
    echo "::error title=$label-bad::failed for another reason: $(first_err "$log")"
  fi
fi
tt=$(awk "BEGIN{printf \"%.2f\", $(date +%s.%N)-$t0}")
echo "::notice title=compile-$label::$ok/5 seeds pass; known-bad rejected by mask assert=$bad; compile wall ${tt}s;$times"
[ "$ok" = 5 ] && [ "$bad" = 1 ]
