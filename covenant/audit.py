"""Local JSONL hash-chain helper; not an immutable remote ledger."""
from __future__ import annotations
import hashlib, json
from pathlib import Path
from typing import Any
from .financial_adapter import redact

LEDGER = Path(__file__).resolve().parent / "audit-ledger.jsonl"

def _canonical(record: dict[str, Any]) -> str:
    return json.dumps(record, sort_keys=True, separators=(",", ":"))

def verify() -> tuple[bool, str]:
    """Verify sequence and hashes. Malformed records fail closed."""
    if not LEDGER.exists(): return True, "empty ledger"
    previous = "GENESIS"
    try:
        with LEDGER.open("r", encoding="utf-8") as handle:
            for line_number, line in enumerate(handle, start=1):
                if not line.strip(): continue
                record = json.loads(line)
                if not isinstance(record, dict): return False, f"ledger integrity failure at line {line_number}"
                supplied = record.pop("hash")
                if not isinstance(supplied, str) or record.get("previous_hash") != previous:
                    return False, f"ledger integrity failure at line {line_number}"
                expected = hashlib.sha256(_canonical(record).encode("utf-8")).hexdigest()
                if supplied != expected: return False, f"ledger integrity failure at line {line_number}"
                previous = supplied
    except (OSError, UnicodeError, json.JSONDecodeError, KeyError, TypeError, ValueError):
        return False, "ledger integrity failure: unreadable or malformed record"
    return True, "ledger integrity verified"

def append_event(event: dict[str, Any]) -> str:
    """Append only after verifying the existing chain; reject corrupt history."""
    valid, message = verify()
    if not valid: raise ValueError(message)
    previous = "GENESIS"
    if LEDGER.exists():
        with LEDGER.open("r", encoding="utf-8") as handle:
            for line in handle:
                if line.strip(): previous = json.loads(line)["hash"]
    record = {"previous_hash": previous, "event": redact(event)}
    digest = hashlib.sha256(_canonical(record).encode("utf-8")).hexdigest()
    record["hash"] = digest
    with LEDGER.open("a", encoding="utf-8") as handle:
        handle.write(json.dumps(record, sort_keys=True) + "\n")
    return digest
