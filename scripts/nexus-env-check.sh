#!/usr/bin/env bash
set -u
ROOT="$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)"
PYTHON_BIN="${PYTHON_BIN:-python3}"
status=0
printf '%s\n' 'NEXUS environment check: read-only'
if command -v bash >/dev/null 2>&1; then printf '%s\n' '[PASS] bash available'; else printf '%s\n' '[BLOCKED] bash missing'; status=1; fi
if command -v "$PYTHON_BIN" >/dev/null 2>&1; then printf '[PASS] Python interpreter available: %s\n' "$PYTHON_BIN"; else printf '[BLOCKED] Python interpreter missing: %s\n' "$PYTHON_BIN"; status=1; fi
for path in "$ROOT/covenant/financial_policy.json" "$ROOT/covenant/financial_adapter.py" "$ROOT/covenant/audit.py" "$ROOT/scripts/nexus-smoke.sh" "$ROOT/scripts/nexus-runtime-audit.sh" "$ROOT/tests/test_covenant.py"; do
  if [[ -s "$path" ]]; then printf '[PASS] required file present: %s\n' "${path#"$ROOT"/}"; else printf '[BLOCKED] required file missing or empty: %s\n' "${path#"$ROOT"/}"; status=1; fi
done
printf '%s\n' 'No credentials or environment values are read or printed.'
exit "$status"
