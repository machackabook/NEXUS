"""Provider-neutral financial safety boundary.

This module deliberately has no live payment/banking implementation.
It can validate and record proposals, but real-money execution remains
outside the automation boundary and requires an independently authorized
human/provider step.
"""
from __future__ import annotations

import hashlib
import json
import re
import time
from dataclasses import dataclass, asdict
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent
POLICY_PATH = ROOT / "financial_policy.json"
REDACTED = "[REDACTED]"
_SECRET_KEYS = re.compile(r"(token|secret|password|private.?key|authorization|api.?key|card|cvv|account.?number)", re.I)


def load_policy() -> dict[str, Any]:
    return json.loads(POLICY_PATH.read_text(encoding="utf-8"))


def redact(value: Any) -> Any:
    if isinstance(value, dict):
        return {k: REDACTED if _SECRET_KEYS.search(k) else redact(v) for k, v in value.items()}
    if isinstance(value, list):
        return [redact(v) for v in value]
    return value


@dataclass(frozen=True)
class FinancialProposal:
    proposal_id: str
    amount_minor: int
    currency: str
    destination_ref: str
    idempotency_key: str
    created_at: int
    expires_at: int

    def canonical(self) -> str:
        return json.dumps(asdict(self), sort_keys=True, separators=(",", ":"))

    def digest(self) -> str:
        return hashlib.sha256(self.canonical().encode()).hexdigest()


def validate_proposal(proposal: FinancialProposal) -> tuple[bool, list[str]]:
    policy = load_policy()
    errors: list[str] = []
    if policy["financial_capability"] != "disabled":
        errors.append("unexpected financial capability state")
    if policy["real_money_execution"] is not False:
        errors.append("real-money execution must remain disabled")
    if proposal.amount_minor < 0:
        errors.append("amount must be non-negative")
    if proposal.amount_minor > policy["limits"]["max_transaction_minor_units"]:
        errors.append("amount exceeds configured zero-live-execution limit")
    if not proposal.idempotency_key:
        errors.append("idempotency key required")
    if proposal.expires_at <= proposal.created_at:
        errors.append("proposal expiry must be after creation")
    if proposal.expires_at < int(time.time()):
        errors.append("proposal expired")
    return not errors, errors


def execute(*_: Any, **__: Any) -> dict[str, Any]:
    """Hard boundary: live financial execution is intentionally unavailable."""
    return {"status": "BLOCKED", "reason": "real-money execution is disabled by covenant policy"}


if __name__ == "__main__":
    print(json.dumps(redact(load_policy()), indent=2, sort_keys=True))
