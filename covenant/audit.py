"""Minimal append-only, hash-chained audit record writer."""
from __future__ import annotations
import hashlib
import json
from pathlib import Path
from typing import Any
from .financial_adapter import redact

LEDGER = Path(__file__).resolve().parent / "audit-ledger.jsonl"


def append_event(event: dict[str, Any]) -> str:
    previous = "GENESIS"
    if LEDGER.exists():
        for line in LEDGER.read_text(encoding="utf-8").splitlines():
            if line.strip():
                previous = json.loads(line)["hash"]
    record = {"previous_hash": previous, "event": redact(event)}
    canonical = json.dumps(record, sort_keys=True, separators=(",", ":"))
    digest = hashlib.sha256(canonical.encode()).hexdigest()
    record["hash"] = digest
    with LEDGER.open("a", encoding="utf-8") as fh:
        fh.write(json.dumps(record, sort_keys=True) + "\n")
    return digest


def verify() -> tuple[bool, str]:
    if not LEDGER.exists():
        return True, "empty ledger"
    previous = "GENESIS"
    for line in LEDGER.read_text(encoding="utf-8").splitlines():
        if not line.strip():
            continue
        record = json.loads(line)
        supplied = record.pop("hash")
        canonical = json.dumps(record, sort_keys=True, separators=(",", ":"))
        expected = hashlib.sha256(canonical.encode()).hexdigest()
        if record["previous_hash"] != previous or supplied != expected:
            return False, "ledger integrity failure"
        previous = supplied
    return True, "ledger integrity verified"
