# GAIA/NEXUS Covenant — Financial Operations v1

## Status
`DESIGN + NON-DESTRUCTIVE VALIDATION ONLY`

The financial plane may observe, normalize, propose, validate, reconcile, and audit. It must not autonomously move real money.

## Execution chain

`SHELL -> ENVIRONMENT -> POLICY -> CONSENT -> PROPOSAL -> VALIDATION -> HUMAN/PROVIDER AUTHORIZATION -> EXTERNAL EXECUTION -> RECONCILIATION -> APPEND-ONLY AUDIT`

The external execution boundary is intentionally absent from this repository implementation.

## Controls

- **Default:** financial capability disabled; live limit is zero.
- **Consent:** every real-money action requires explicit human approval and provider authorization.
- **Idempotency:** every proposal requires an idempotency key.
- **Expiry:** proposals expire quickly and must be re-created after expiry.
- **Allowlist:** destinations must be explicitly authorized by the external financial provider.
- **Secrets:** never store credentials, payment-card data, account numbers, API tokens, or private keys in Git, logs, prompts, or the audit ledger.
- **Audit:** records are append-only and hash chained; redaction occurs before persistence.
- **Emergency stop:** disable the financial capability and revoke provider credentials/authorization outside the repository.
- **Rollback:** reverse only through the provider's supported, human-authorized process; never fabricate compensating transactions locally.
- **Data lifecycle:** support export and deletion of local financial metadata without deleting required regulatory/provider records.

## Consent and exit checklist

Before enabling any real provider integration, obtain explicit consent for:
1. account observation;
2. transaction metadata retention;
3. proposal generation;
4. provider data sharing;
5. each category of external action.

Provide a visible stop control, an account/provider disconnect procedure, token revocation, data export, and local metadata deletion.

## Automation drift controls

- Pin runtime/dependency versions.
- Hash and version policy/configuration.
- Record last successful validation and policy version.
- Block on unknown/missing policy state.
- Do not auto-install dependencies or elevate privileges during financial operations.
- Require a fresh validation after policy, provider, destination, amount, currency, or authorization changes.

## Verification

`scripts/nexus-smoke.sh` validates the local chain without contacting financial providers and without moving money. A passing local smoke test proves only local invariants; it does not prove external provider availability or authorization.

## Release gate

A future live adapter must remain disabled until a separate security review confirms provider OAuth/authorization, scoped permissions, webhook authenticity, reconciliation, rate limits, fraud controls, and human approval UX. Never commit provider credentials.
