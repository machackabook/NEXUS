#!/usr/bin/env bash
set -u
ROOT="$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)"
printf '%s\n' 'NEXUS environment check: read-only'
for name in ROOT PYTHON_BIN; do
  value="${!name-}"
  if [[ "$name" == ROOT ]]; then value="$ROOT"; fi
  if [[ -n "$value" ]]; then printf '[PASS] %s present\n' "$name"; else printf '[WARN] %s unset (optional)\n' "$name"; fi
done
[[ -f "$ROOT/covenant/financial_policy.json" ]] && printf '%s\n' '[PASS] policy seed present' || printf '%s\n' '[BLOCKED] policy seed missing'
[[ -f "$ROOT/covenant/financial_adapter.py" ]] && printf '%s\n' '[PASS] financial adapter present' || printf '%s\n' '[BLOCKED] financial adapter missing'
printf '%s\n' 'No credentials are read or printed by this check.'
