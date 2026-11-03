#!/usr/bin/env bash
set -u
SCRIPT_PATH="${BASH_SOURCE[0]}"
ROOT="$(CDPATH= cd -- "$(dirname -- "$SCRIPT_PATH")/.." && pwd)"
PYTHON_BIN="${PYTHON_BIN:-python3}"
status=0

if ! cd "$ROOT"; then
  printf '%s\\n' '[BLOCKED] unable to enter repository root'
  exit 1
fi

printf '%s\\n' 'NEXUS Covenant smoke test: NON-DESTRUCTIVE / NO FINANCIAL EXECUTION'

check() {
  local name="$1"
  shift
  if "$@"; then
    printf '[PASS] %s\\n' "$name"
  else
    printf '[BLOCKED] %s\\n' "$name"
    status=1
  fi
}

check 'smoke shell syntax' bash -n "$SCRIPT_PATH"
check 'runtime inventory shell syntax' bash -n "$ROOT/scripts/nexus-runtime-audit.sh"
check 'environment requirements' bash "$ROOT/scripts/nexus-env-check.sh"
check 'Python syntax' "$PYTHON_BIN" -m py_compile \
  "$ROOT/covenant/financial_adapter.py" \
  "$ROOT/covenant/audit.py" \
  "$ROOT/tests/test_covenant.py"
check 'Covenant unit tests' "$PYTHON_BIN" -m unittest discover -s "$ROOT/tests" -p 'test_*.py' -v
check 'policy seed exists' test -s "$ROOT/covenant/financial_policy.json"

if (( status == 0 )); then
  printf '%s\\n' '[PASS] Covenant smoke chain completed.'
else
  printf '%s\\n' '[BLOCKED] Covenant smoke chain failed; nonzero status preserved.'
fi
printf '%s\\n' 'No external provider was contacted and no funds were moved.'

if [[ "${BASH_SOURCE[0]}" != "$0" ]]; then
  return "$status"
else
  exit "$status"
fi
