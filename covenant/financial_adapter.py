"""Provider-neutral financial safety boundary; live execution is unavailable."""
from __future__ import annotations

import hashlib
import json
import re
import time
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent
POLICY_PATH = ROOT / "financial_policy.json"
REDACTED = "[REDACTED]"
_SECRET_KEYS = re.compile(
    r"(token|secret|password|private.?key|authorization|api.?key|card|cvv|account.?number)",
    re.I,
)
_CURRENCY = re.compile(r"^[A-Z]{3}$")


def load_policy() -> dict[str, Any]:
    """Load policy and reject malformed top-level or nested structures."""
    policy = json.loads(POLICY_PATH.read_text(encoding="utf-8"))
    if not isinstance(policy, dict):
        raise ValueError("financial policy must be a JSON object")
    if not isinstance(policy.get("limits"), dict):
        raise ValueError("financial policy limits must be a JSON object")
    if not isinstance(policy.get("exit_controls"), dict):
        raise ValueError("financial policy exit_controls must be a JSON object")
    return policy


def redact(value: Any) -> Any:
    """Redact sensitive dictionary keys recursively; free text is not scrubbed."""
    if isinstance(value, dict):
        return {
            str(key): REDACTED if _SECRET_KEYS.search(str(key)) else redact(item)
            for key, item in value.items()
        }
    if isinstance(value, list):
        return [redact(item) for item in value]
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
        return hashlib.sha256(self.canonical().encode("utf-8")).hexdigest()


def _nonblank(value: Any) -> bool:
    return isinstance(value, str) and bool(value.strip())


def validate_proposal(proposal: FinancialProposal) -> tuple[bool, list[str]]:
    """Validate proposal shape and deny policy; never authorize execution."""
    errors: list[str] = []
    try:
        policy = load_policy()
    except (OSError, UnicodeError, json.JSONDecodeError, ValueError):
        return False, ["financial policy is missing or malformed"]

    limits = policy["limits"]
    controls = policy["exit_controls"]
    if policy.get("status") != "DENY_BY_DEFAULT":
        errors.append("policy status must remain DENY_BY_DEFAULT")
    if policy.get("financial_capability") != "disabled":
        errors.append("financial capability must remain disabled")
    if policy.get("real_money_execution") is not False:
        errors.append("real-money execution must remain disabled")

    for key in ("max_transaction_minor_units", "max_daily_minor_units"):
        value = limits.get(key)
        if not isinstance(value, int) or isinstance(value, bool) or value != 0:
            errors.append(f"{key} must remain integer zero")
    if controls.get("emergency_stop") is not True:
        errors.append("emergency stop must remain enabled")

    if not _nonblank(proposal.proposal_id):
        errors.append("proposal id required")
    if not isinstance(proposal.amount_minor, int) or isinstance(proposal.amount_minor, bool):
        errors.append("amount must be an integer minor-unit value")
    elif proposal.amount_minor <= 0:
        errors.append("amount must be positive")
    if not isinstance(proposal.currency, str) or not _CURRENCY.fullmatch(proposal.currency):
        errors.append("currency must be a three-letter uppercase code")
    if not _nonblank(proposal.destination_ref):
        errors.append("destination reference required")
    if not _nonblank(proposal.idempotency_key):
        errors.append("idempotency key required")

    timestamps_valid = True
    for field_name, value in (
        ("created_at", proposal.created_at),
        ("expires_at", proposal.expires_at),
    ):
        if not isinstance(value, int) or isinstance(value, bool) or value <= 0:
            errors.append(f"{field_name} must be a positive integer timestamp")
            timestamps_valid = False
    if timestamps_valid:
        if proposal.expires_at <= proposal.created_at:
            errors.append("proposal timestamps are invalid")
        elif proposal.expires_at < int(time.time()):
            errors.append("proposal expired")
        else:
            expiry_limit = limits.get("proposal_expiry_seconds")
            if (
                not isinstance(expiry_limit, int)
                or isinstance(expiry_limit, bool)
                or expiry_limit <= 0
            ):
                errors.append("proposal expiry policy unavailable")
            elif proposal.expires_at - proposal.created_at > expiry_limit:
                errors.append("proposal lifetime exceeds policy")

    if (
        isinstance(proposal.amount_minor, int)
        and not isinstance(proposal.amount_minor, bool)
        and proposal.amount_minor > 0
    ):
        errors.append("financial capability is disabled; positive proposals are blocked")
    return not errors, errors


def execute(*_: Any, **__: Any) -> dict[str, Any]:
    """Hard boundary: live financial execution is intentionally unavailable."""
    return {
        "status": "BLOCKED",
        "reason": "real-money execution is disabled by covenant policy",
    }


if __name__ == "__main__":
    print(json.dumps(redact(load_policy()), indent=2, sort_keys=True))
