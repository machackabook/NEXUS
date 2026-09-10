#!/usr/bin/env bash
set -u
ROOT="$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)"
PYTHON_BIN="${PYTHON_BIN:-python3}"
status=0
printf '%s\n' 'NEXUS Covenant smoke test: NON-DESTRUCTIVE / NO FINANCIAL EXECUTION'

check() {
  local name="$1"; shift
  if "$@" >/dev/null 2>&1; then printf '[PASS] %s\n' "$name"; else printf '[BLOCKED] %s\n' "$name"; status=1; fi
}

check 'shell' bash -n "$0"
check 'environment' bash "$ROOT/scripts/nexus-env-check.sh"
check 'python syntax' "$PYTHON_BIN" -m py_compile "$ROOT/covenant/financial_adapter.py" "$ROOT/covenant/audit.py"
check 'policy JSON' "$PYTHON_BIN" -c 'import json,sys; p=json.load(open(sys.argv[1])); assert p["financial_capability"]=="disabled" and p["real_money_execution"] is False and p["limits"]["max_transaction_minor_units"]==0' "$ROOT/covenant/financial_policy.json"
check 'adapter boundary' "$PYTHON_BIN" -c 'import sys; sys.path.insert(0, sys.argv[1]); from covenant.financial_adapter import execute; assert execute()["status"]=="BLOCKED"' "$ROOT"
check 'audit linkage' "$PYTHON_BIN" -c 'import sys; sys.path.insert(0, sys.argv[1]); from covenant.audit import verify; ok,msg=verify(); assert ok, msg' "$ROOT"
check 'seed' test -f "$ROOT/covenant/financial_policy.json"

if (( status == 0 )); then
  printf '%s\n' '[PASS] Covenant smoke chain: shell -> environment -> policy -> adapter -> audit -> seed'
else
  printf '%s\n' '[NEEDS_REVIEW] One or more non-destructive checks did not pass'
fi
printf '%s\n' 'External financial providers were not contacted and no funds were moved.'
# Deliberately do not exit the interactive shell.
return "$status" 2>/dev/null || true
