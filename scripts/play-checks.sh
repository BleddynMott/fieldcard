#!/usr/bin/env bash
# play-checks.sh: plays the screens in headless Chrome by tap and drag (G-05 spec 6).
# Starts the dev server in preview mode, runs every tests/browser/*.play.mjs (or the ones named),
# and ends "play-checks: N passed". Needs Chrome on this Mac; it is not part of CI's lines.
# Usage: bash scripts/play-checks.sh [name ...]      e.g. bash scripts/play-checks.sh stop count
set -uo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
port="${PLAY_PORT:-$((5200 + RANDOM % 600))}"
log="$(mktemp -t fieldcard-vite)"
VITE_PREVIEW=1 npx vite --port "$port" --strictPort >"$log" 2>&1 &
server=$!
trap 'kill $server 2>/dev/null; rm -f "$log"' EXIT
for _ in $(seq 1 60); do curl -s -o /dev/null "http://localhost:$port/" && break; sleep 0.25; done
if ! curl -s -o /dev/null "http://localhost:$port/"; then cat "$log"; echo "play-checks: FAIL the server did not start" >&2; exit 1; fi
if [ "$#" -gt 0 ]; then files=(); for n in "$@"; do files+=("tests/browser/$n.play.mjs"); done
else files=(tests/browser/*.play.mjs); fi
pass=0; fail=0
for f in "${files[@]}"; do
  if out=$(BASE="http://localhost:$port" node "$f" 2>&1); then pass=$((pass + 1)); printf 'ok    %s  %s\n' "$f" "$(printf '%s' "$out" | tail -1)"
  else fail=$((fail + 1)); printf 'WRONG %s\n%s\n' "$f" "$(printf '%s' "$out" | tail -12)"; fi
done
if [ "$fail" -gt 0 ]; then echo "play-checks: FAIL ($pass passed, $fail failed)" >&2; exit 1; fi
echo "play-checks: $pass passed"
