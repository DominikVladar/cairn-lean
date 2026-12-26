#!/usr/bin/env bash
# Builds every claim module on its own and writes build-status.json: { "C34": true, … }.
set -uo pipefail
echo "{" > build-status.json
sep=""
for f in Cairn/Claims/C*.lean; do
  [ -e "$f" ] || continue
  id="$(basename "$f" .lean)"
  if timeout 2400 lake build "Cairn.Claims.$id"; then ok=true; else ok=false; echo "::warning::$id does not build"; fi
  printf '%s"%s":%s' "$sep" "$id" "$ok" >> build-status.json
  sep=","
done
echo "}" >> build-status.json
cat build-status.json
