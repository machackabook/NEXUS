"""Provider-neutral financial safety boundary; live execution is unavailable."""
from __future__ import annotations
import hashlib, json, re, time
from dataclasses import dataclass, asdict
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent
POLICY_PATH = ROOT / "financial_policy.json"
REDACTED = "[REDACTED]"
_SECRET_KEYS = re.compile(r"(token|secret|password|private.?key|authorization|api.?key|card|cvv|account.?number)", re.I)
_CURRENCY = re.compile(r"^[A-Z]{3}$")

def load_policy() -> dict[str, Any]:
    policy = json.loads(POLICY_PATH.read_text(encoding="utf-8"))
    if not isinstance(policy, dict):
        raise ValueError("financial policy must be a JSON object")
    return policy

def redact(value: Any) -> Any:
    """Redact sensitive dictionary keys recursively; free text is not scrubbed."""
    if isinstance(value, dict):
        return {str(k): REDACTED if _SECRET_KEYS.search(str(k)) else redact(v) for k, v in value.items()}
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
        return hashlib.sha256(self.canonical().encode("utf-8")).hexdigest()

def validate_proposal(proposal: FinancialProposal) -> tuple[bool, list[str]]:
    """Validate shape and policy; this never authorizes external execution."""
    policy = load_policy()
    errors: list[str] = []
    try:
        limits = policy["limits"]
        if policy["status"] != "DENY_BY_DEFAULT": errors.append("policy status must remain DENY_BY_DEFAULT")
        if policy["financial_capability"] != "disabled": errors.append("financial capability must remain disabled")
        if policy["real_money_execution"] is not False: errors.append("real-money execution must remain disabled")
        if limits["max_transaction_minor_units"] != 0: errors.append("live transaction limit must remain zero")
        if limits["max_daily_minor_units"] != 0: errors.append("live daily limit must remain zero")
        if policy["exit_controls"]["emergency_stop"] is not True: errors.append("emergency stop must remain enabled")
    except (KeyError, TypeError):
        errors.append("policy schema incomplete")
    if not proposal.proposal_id.strip(): errors.append("proposal id required")
    if not isinstance(proposal.amount_minor, int) or isinstance(proposal.amount_minor, bool):
        errors.append("amount must be an integer minor-unit value")
    elif proposal.amount_minor <= 0: errors.append("amount must be positive")
    if not isinstance(proposal.currency, str) or not _CURRENCY.fullmatch(proposal.currency):
        errors.append("currency must be a three-letter uppercase code")
    if not proposal.destination_ref.strip(): errors.append("destination reference required")
    if not proposal.idempotency_key.strip(): errors.append("idempotency key required")
    if proposal.created_at <= 0 or proposal.expires_at <= proposal.created_at:
        errors.append("proposal timestamps are invalid")
    elif proposal.expires_at < int(time.time()): errors.append("proposal expired")
    else:
        try:
            if proposal.expires_at - proposal.created_at > int(policy["limits"]["proposal_expiry_seconds"]):
                errors.append("proposal lifetime exceeds policy")
        except (KeyError, TypeError, ValueError):
            errors.append("proposal expiry policy unavailable")
    if isinstance(proposal.amount_minor, int) and not isinstance(proposal.amount_minor, bool) and proposal.amount_minor > 0:
        errors.append("financial capability is disabled; positive proposals are blocked")
    return not errors, errors

def execute(*_: Any, **__: Any) -> dict[str, Any]:
    """Hard boundary: live financial execution is intentionally unavailable."""
    return {"status": "BLOCKED", "reason": "real-money execution is disabled by covenant policy"}

if __name__ == "__main__":
    print(json.dumps(redact(load_policy()), indent=2, sort_keys=True))
