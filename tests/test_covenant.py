from __future__ import annotations
import json, tempfile, time, unittest
from pathlib import Path
from unittest.mock import patch
from covenant import audit
from covenant.financial_adapter import FinancialProposal, execute, load_policy, redact, validate_proposal

class CovenantTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.ledger = Path(temp.name) / "audit-ledger.jsonl"
        patcher = patch.object(audit, "LEDGER", self.ledger)
        patcher.start()
        self.addCleanup(patcher.stop)

    def proposal(self, amount=1):
        now = int(time.time())
        return FinancialProposal("test-proposal", amount, "USD", "test-destination", "test-idempotency", now, now + 60)

    def test_policy_is_deny_by_default_with_zero_limits(self):
        policy = load_policy()
        self.assertEqual(policy["status"], "DENY_BY_DEFAULT")
        self.assertEqual(policy["financial_capability"], "disabled")
        self.assertIs(policy["real_money_execution"], False)
        self.assertEqual(policy["limits"]["max_transaction_minor_units"], 0)
        self.assertEqual(policy["limits"]["max_daily_minor_units"], 0)

    def test_execution_is_always_blocked(self):
        self.assertEqual(execute()["status"], "BLOCKED")

    def test_positive_proposal_is_blocked_by_zero_limit(self):
        valid, errors = validate_proposal(self.proposal(1))
        self.assertFalse(valid)
        self.assertTrue(errors)

    def test_invalid_proposal_fields_are_rejected(self):
        item = self.proposal(0)
        invalid = FinancialProposal("", 0, "usd", "", "", item.created_at, item.expires_at)
        valid, errors = validate_proposal(invalid)
        self.assertFalse(valid)
        self.assertGreaterEqual(len(errors), 4)

    def test_redaction_applies_to_sensitive_keys(self):
        self.assertEqual(redact({"api_key":"never-print","nested":[{"password":"hidden"}]}),
                         {"api_key":"[REDACTED]","nested":[{"password":"[REDACTED]"}]})

    def test_audit_chain_round_trip_and_redaction(self):
        digest = audit.append_event({"action":"test","api_token":"never-store"})
        self.assertEqual(len(digest), 64)
        valid, message = audit.verify()
        self.assertTrue(valid, message)
        stored = json.loads(self.ledger.read_text(encoding="utf-8").splitlines()[0])
        self.assertEqual(stored["event"]["api_token"], "[REDACTED]")

    def test_tampering_is_detected_and_append_is_blocked(self):
        audit.append_event({"action":"first"})
        self.ledger.write_text(self.ledger.read_text(encoding="utf-8").replace('"first"', '"changed"'), encoding="utf-8")
        valid, _ = audit.verify()
        self.assertFalse(valid)
        with self.assertRaises(ValueError): audit.append_event({"action":"second"})

    def test_malformed_ledger_fails_closed(self):
        self.ledger.write_text("{not-json}\n", encoding="utf-8")
        valid, _ = audit.verify()
        self.assertFalse(valid)

if __name__ == "__main__":
    unittest.main()
