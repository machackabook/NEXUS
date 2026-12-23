# GAIA/NEXUS Covenant — Financial Operations v1.1

## Verified repository scope

**Status: design + local non-destructive validation only.** This repository contains no live payment/banking adapter and does not execute financial transactions. Financial capability is disabled; transaction and daily limits are zero.

The code validates proposal structure, redacts selected sensitive dictionary fields, and appends/verifies a local hash-chained JSONL ledger. It does not establish provider connectivity, authorization, immutable storage, or production readiness.

## Execution and authority chain

\`DISCOVER -> OBSERVE -> NORMALIZE -> CLASSIFY -> VERIFY -> FINGERPRINT -> PROPOSE -> HUMAN AUTHORIZE -> APPLY -> REVERIFY -> RECONCILE -> AUDIT\`

The external execution boundary is intentionally absent. \`financial_adapter.execute()\` always returns \`BLOCKED\`. Positive-value proposals are rejected while capability is disabled and limits are zero.

## Controls and limitations

- **Default deny:** missing, malformed, or unexpected policy state blocks validation.
- **Consent:** account observation, metadata retention, proposal generation, data sharing, and each external-action category require explicit consent before any future integration.
- **Secrets:** never store credentials, card data, account numbers, API tokens, or private keys in Git, logs, prompts, or the audit ledger.
- **Redaction:** recursive and dictionary-key based. It is not a general free-text scanner; do not put secrets in arbitrary text fields.
- **Audit:** local JSONL hash chaining detects tampering but is not WORM storage or a remote trust anchor. A writer can rewrite the file and recompute hashes.
- **Emergency stop:** execution remains blocked. Any future provider adapter needs separately reviewed stop/disconnect and provider-side revocation.
- **Rollback:** external reversals must use the provider's supported, human-authorized process.
- **Data lifecycle:** export/deletion must be implemented and verified before retaining provider metadata.

## Automation and permissions

CI has read-only repository permissions, a bounded timeout, and no provider secrets. Runtime checks do not install packages, elevate privileges, alter networking, or contact financial providers. No workflow deploys to a device or promotes source-only evidence.

## Local verification

From the repository root:

\`\`\`bash
bash -n scripts/nexus-env-check.sh scripts/nexus-smoke.sh
bash scripts/nexus-smoke.sh
\`\`\`

The smoke test runs Python unit tests in a temporary directory, checks deny-by-default policy invariants, confirms execution remains blocked, and verifies ledger redaction/integrity. It does not contact providers or move money.

## Release gates

1. **ORCHBENCH:** source review and CI tests.
2. **LIVE_EXECUTION:** not enabled by this PR; requires separate authorization and a real target host.
3. **ADAM_PROOF_GATES:** dated device receipts, policy fingerprint, runtime inventory, consent evidence, and independent re-verification.
4. **PRODUCTION_VERIFIED:** only after required live gates pass.
5. **ARCHBENCHSHOP:** promotion only after production verification.

A passing GitHub Actions run is a source/CI result, not a device or production pass.

## Future integration prerequisites

Before live provider integration, review OAuth scopes, webhook authenticity, replay protection, idempotency enforcement, reconciliation, rate limits, fraud controls, human approval UX, emergency stop, revocation, and data lifecycle. The current idempotency field is checked for presence only; replay prevention is not implemented.
