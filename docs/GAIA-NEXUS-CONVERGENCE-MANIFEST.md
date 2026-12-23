# GAIA / NEXUS Convergence Manifest
Document: TDOC-GN-001
Snapshot: 2026-12-23
Repository: machackabook/NEXUS
Default branch: main

## Promotion invariant
No feature branch is merged solely because it is open, mergeable, documented, or has local tests. Required evidence is: current base, successful required CI, resolved code/security findings, dependency closure, compatibility review, ADAM proof receipt, rollback pointer, and explicit production scope. A missing check is not a pass.

## Dependency order and branch disposition

| Order | PR | Workstream | Current evidence | Required gate |
|---:|---:|---|---|---|
| 1 | #4 | Repository governance | Open; mergeability false | Resolve base/conflicts; approve ownership and provenance manifest |
| 2 | #2 | NEXUS evolution contract | Open draft; mergeability false | Rebase; review lifecycle contract and branch protections |
| 3 | #3 | Historical project memory | Open draft; mergeability false | Source provenance, privacy/secret review, unresolved-source labels |
| 4 | #8 | Lineage recovery/indexer | Open draft; mergeability false | Preserve private data boundaries; license and secret scan |
| 5 | #5 | Covenant runtime governance | Open draft; mergeability false | CI and host runtime receipts; no unapproved financial capabilities |
| 6 | #6 | Storage-first recovery | Open draft; mergeability false | Independent encrypted backup restore proof; physical disk identity; no destructive migration |
| 7 | #9 | V104 dependency mesh | Open draft; mergeability false | Actions startup and contract CI; dependency identity pinning |
| 8 | #10 | Neutronality event mesh | Open; mergeability true | Prior workflow ended startup_failure; require a fresh successful run and review |
| 9 | #11 | Hive Synergy V9 | Open; mergeability true | Prior workflow ended startup_failure; require a fresh successful run and review |
| 10 | #15 | Cryptic mining federation contract | Open draft; mergeability false | Reconcile upstream source and hardware/Cloudflare blockers; contract review only |
| 11 | Cryptic #35 | GAIA OMNIMESH runtime | Open draft; mergeability true | Python CI and code review; no provider activation without actual hardware receipts |
| 12 | #16 | GAIA OMNIMESH adapter registry | Open draft; mergeability false | Depends on Cryptic #35 being merged and pinned, not merely open |
| 13 | #18 | OMNI visual/recovery | Open; mergeability true | Resolve Codex findings; new dedicated CI currently failing; persistence and integration tests |
| 14 | #7 | EXODIA geometry | Open draft; mergeability false | Geometry tests, compatibility and math/visual scope review |
| 15 | #13 | NEXUS World / City Forge | Open draft; mergeability false | License/attribution review, consent-policy integration and runtime tests |

This is an evidence-based queue, not permission to merge in listed order. The actual GitHub base SHA and mergeability must be refreshed immediately before each promotion.

## Shared architecture contract

- NEXUS: coordination, event routing, registered-node directory and lifecycle orchestration.
- ADAM: independent authorization and evidence verification; it does not trust the proposing worker's own success claim.
- ANIMA: append-only historical continuity, receipts and rollback lineage.
- SYNAPSE/HEXT: policy evaluation and command routing.
- EVE: media/render workers; media APIs must be real adapters, not simulated success.
- SecureFS: encrypted enclave I/O, authenticated mount authorization, signed metadata manifests and integrity verification.
- Device Mesh: per-device inbox, payload, checklist, artifact and receipt stores; local device approval remains authoritative.
- Omni Bar / Hyperdimensional Terminal: command and media interface only; rendering tokens do not confer execution authority.
- Cloudflare: authenticated edge ingress, queues and coordination.
- Tailscale: private authenticated device data plane.
- IRC: presence, rendezvous and correlation signaling only; never credentials or command authority.
- GitHub: versioned source, CI evidence, review, and gated promotion.
- Google Drive: encrypted/versioned artifact transport and backup, not an authorization system.

## Required event envelope

schema_version, event_id, issuer_node, intended_owner, issued_at, expires_at, nonce, operation, payload_digest, policy_id, and signature. Receivers verify schema, signature, nonce uniqueness, expiry, node enrollment, owner binding, payload hash, policy and local capability allowlist before action.

## Required command lifecycle

DISCOVER -> PARSE -> PROPOSE -> POLICY_CHECK -> HUMAN_APPROVAL (for privileged or external effects) -> EXECUTE -> ACK -> VERIFY -> COMMIT -> RECEIPT -> ADAM_REVIEW -> ANIMA_APPEND.

A patch is an immutable proposal with base commit, target path, expected content hash, diff, tests, risk class, and rollback pointer. Multi-trigger actions are idempotent and keyed by event_id; triggers cannot bypass approval or policy checks.

## ADAM proof receipt schema

A promotion receipt must bind:
- repository, PR, base SHA, head SHA, and merged commit SHA (only after merge);
- test workflow IDs, run IDs, conclusions and artifact digests;
- code-review state and resolved thread IDs;
- SBOM and license scan result;
- device/runtime smoke receipt identifiers, or explicit NOT_VERIFIED;
- transport peer identities and handshake evidence, or explicit NOT_CONFIGURED;
- data migration/restore evidence, or explicit NOT_RUN;
- rollback commit/tag and ANIMA predecessor reference.

## Non-negotiable stop conditions
- Required CI is failed, absent, skipped, pending, or not attached to the current head.
- Unresolved code/security review findings.
- Upstream dependency is only proposed, not merged and pinned.
- No real device receipt for a claim of device readiness.
- No real provider/model identity and version evidence for a claim of inference/compute readiness.
- Enclave encryption, identity, or backup restore is unverified.
- Branch base has moved and compatibility has not been revalidated.
- A proposed patch broadens host execution, network visibility, or privileges without explicit local policy and human approval.

## Current convergence result
No PRs were merged by this convergence cycle. PR #18 received additive fixes for in-process dispatch serialization, acknowledgement correlation, bounded dedupe/observation retention, immutable media snapshotting, typed-array embeddings, and local restart persistence. A dedicated Node 22 ADAM gate workflow and focused tests were added. The new workflow run is currently failing; no promotion claim is made. The JSON recovery store is single-process; production multi-process delivery still requires transactional storage and leases.

## Release state vocabulary
PLANNED -> IMPLEMENTED -> TESTED_LOCAL -> CI_VERIFIED -> DEVICE_VERIFIED -> PRODUCTION_VERIFIED. These states are not interchangeable.
