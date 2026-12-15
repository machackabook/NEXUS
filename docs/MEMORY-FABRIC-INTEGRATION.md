# NEXUS ↔ GAIA Memory Fabric

Status: declarative integration binding; central Memory Fabric v2 is merged in `machackabook/NEXUS-SENTINEL-LEDGER` main. Runtime transport remains disabled pending authenticated endpoint, scoped credentials and integration tests.

NEXUS is the orchestration and project-interface layer. It may emit component status and orchestration receipts, and consume approved knowledge cards and verification receipts.

## Integration contract

- Use the shared `GAIA_MEMORY_EVENT_V1` envelope defined by NEXUS-SENTINEL-LEDGER.
- Keep orchestration state separate from canonical knowledge.
- Every component receipt identifies repository, commit, component, outcome and timestamp.
- A failed component remains failed evidence; do not convert missing telemetry into success.
- Cross-project access is deny-by-default; no remote endpoint is presumed to exist.
- ADAM gates remain Observe → Propose → Validate → Promote. Promotion requires evidence and explicit approval.

## Event classes

Emit: `orchestration.receipt`, `component.status`.  
Consume: `approved.knowledge.card`, `verification.receipt`.

## Integration sequence

1. Add local event journaling to the relevant component.
2. Validate event schema and hash chain.
3. Add repository-specific tests.
4. Configure authenticated transport only after endpoint, scopes and credential storage are approved.
5. Retain a receipt for every accepted, rejected or quarantined event.
