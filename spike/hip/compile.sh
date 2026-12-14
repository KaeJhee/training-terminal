#!/usr/bin/env bash
# Throwaway T-HIP spike: syntax-check the seed kernels with one driver.
# usage: compile.sh <label> <driver> [extra flags...]
set -u
label=$1; drv=$2; shift 2
cd "$(dirname "$0")"
FLAGS="-x hip --offload-arch=gfx942 -std=c++17 -fsyntax-only"
ok=0; bad=0; t0=$(date +%s.%N)
for f in k*.hip; do
  s=$(date +%s.%N)
  if "$drv" $FLAGS "$@" "$f" > "/tmp/$label-$f.log" 2>&1; then r=PASS; ok=$((ok+1)); else r=FAIL; fi
  e=$(awk "BEGIN{printf \"%.2f\", $(date +%s.%N)-$s}")
  echo "[$label] $f: $r (${e}s)"; [ $r = FAIL ] && head -20 "/tmp/$label-$f.log"
done
if "$drv" $FLAGS "$@" bad_shfl_mask32.hip > "/tmp/$label-bad.log" 2>&1; then
  echo "[$label] bad_shfl_mask32.hip: UNEXPECTED PASS"
else
  if grep -q "mask must be a 64-bit integer" "/tmp/$label-bad.log"; then bad=1; echo "[$label] bad_shfl_mask32.hip: FAILS as expected (64-bit mask static_assert)"
  else echo "[$label] bad_shfl_mask32.hip: fails but NOT with the mask static_assert"; fi
  grep -E "error:" "/tmp/$label-bad.log" | head -3
fi
tt=$(awk "BEGIN{printf \"%.2f\", $(date +%s.%N)-$t0}")
echo "::notice title=compile-$label::$ok/5 seeds pass; known-bad rejected by mask assert=$bad; compile wall ${tt}s"
[ "$ok" = 5 ] && [ "$bad" = 1 ]
