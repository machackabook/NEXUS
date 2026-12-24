# SPINE Federated Runtime Baseline v0.1

Status: DESIGN BASELINE — NOT DEPLOYED
Canonical integration line: main
Canonical origin: NEXUS 0.0.0

## Purpose

SPINE is the transport-neutral federation backbone for independently operated GAIA/NEXUS repositories, services, and device nodes. It supplies peer discovery, identity binding, capability negotiation, event routing, acknowledgements, bounded retries, and evidence references. It does not absorb peer ownership or grant execution authority.

Compatibility is additive: retain the existing gaia.mesh/1.1 event envelope, hyperlink-mesh-node/1 manifests, capability alias registry, and Phase X20 federation manifest. Do not fork or silently replace those contracts.

## Canonical governance

ADAM's invariant governs every state transition: **No claim without artifact. No artifact without provenance. No privileged action without authorization. No production promotion without executable evidence. No history rewrite.**

NEXUS is the canonical origin and address/router spine. The marker 0.0.0 means project canonical origin, not the Internet route 0.0.0.0. NEXUS routes but does not confer trust. GOD is the gate and policy boundary, not an unbounded command source. GAIA owns presentation and experience, not root credentials. ADAM owns evidence, provenance, authorization, execution receipts, and promotion gates. EVE independently verifies and preserves dissent, including PASS, FAIL, UNVERIFIED, CONFLICT, and INSUFFICIENT_EVIDENCE. ANIMA preserves historical lineage and replay references without rewriting history.

SPINE routes. The receiver authorizes. Registration is not permission; capability negotiation is not a grant. Remote execution is disabled by default.

## Authority boundaries

- NEXUS/SPINE: addressing, registry, routing, negotiation, delivery state. Never confer trust or claim peer health without evidence.
- GAIA: experience, rendering, visualization, discovery. No root credentials, signing keys, or unrestricted device control.
- ADAM: provenance, evidence, authorization evaluation, execution receipts, state-transition accounting, and promotion gates.
- EVE: independent verification and dissent; outcomes remain durable and cannot be suppressed by ADAM.
- GOD: policy boundary and human-approval gate; no arbitrary command execution.
- ANIMA: historical lineage and replay references; no history rewrite.
- CRYPTIC and peer engines: domain capabilities behind explicit adapters.
- SYNAPSE/device agents: receiver-side execution boundary under scoped grants.
- Architect/authenticated human: approval authority for destructive changes, trust-root changes, public publishing, high-risk grants, and production promotion exceptions.

## Topology

Control plane: peer registration, discovery, negotiation, revocation.
Data plane: versioned events and bounded payload references.
Evidence plane: source references, content digests, delivery receipts, verification outcomes.

Every peer remains independently operable and owns its data and lifecycle. Optional peers may be offline without preventing local work.

## API v1

Base path: /v1/spine. JSON over HTTPS. WSS or gRPC are optional transports only after separate configuration. All write routes require scoped authentication.

| Method | Route | Contract |
|---|---|---|
| GET | /health | Process health only; not peer attestation |
| GET | /peers | Paginated registered peers |
| POST | /peers | Validate and register peer as discovered |
| GET | /peers/{peer_id} | Peer lifecycle and evidence timestamps |
| POST | /peers/{peer_id}/negotiate | Protocol/capability intersection; no grants |
| POST | /events | Validate gaia.mesh/1.1; enforce idempotency and size limits |
| GET | /events/{event_id} | accepted/delivered/acknowledged/failed state |
| POST | /events/{event_id}/ack | Authenticated receiver acknowledgement |
| POST | /peers/{peer_id}/revoke | Scoped administrative revocation with ledger decision |
| GET | /capabilities | Capability declarations, not availability proof |

Event states: REQUESTED -> ACCEPTED -> DELIVERED -> ACKNOWLEDGED. Failure states: REJECTED, RETRY_WAIT, DEAD_LETTER, EXPIRED. HTTP acceptance is not processing confirmation. Retry by stable event_id with bounded exponential backoff and receiver-side idempotency.

Use schemas/gaia-mesh-event-1.1.schema.json. SHA-256 is integrity, not sender authentication. FNV-1a is diagnostic only. Use authenticated TLS and managed signatures or HMAC for application-level origin authentication. Never place secrets in payloads or logs.

## Security

Default deny. Validate actor, owner binding, scope, target, expiry, replay/idempotency key, and requested operation at the receiver. Revoke at receiver boundary; quarantine queued events from revoked peers. Human approval is required for destructive changes, trust-root changes, public publishing, high-risk grants, and production promotion exceptions. SPINE never executes shell commands or arbitrary code.

## Repository map

Existing: mesh/, schemas/gaia-mesh-event-1.1.schema.json, registry/capability-aliases.v1.yml, integrations/phase-x20-federation.manifest.json.
Additive modules: services/spine/ (registry, negotiation, routing, delivery, receipts), adapters/ (peer-specific), tests/contract/, tests/integration/, deploy/.

## Acceptance tests — run against a real service

1. Valid gaia.mesh/1.1 accepted; malformed or unsupported major version quarantined.
2. hyperlink-mesh-node/1 registers only as discovered.
3. Authenticated owner binding prevents peer-ID takeover.
4. Registration and negotiation do not grant write or execution scope.
5. Payload tampering fails digest/signature validation; digest alone does not authenticate origin.
6. Repeated event_id creates no duplicate side effects.
7. Expired events are not delivered.
8. Peer outage does not prevent local operation; queues remain bounded.
9. Partition recovery retries without duplicate delivery.
10. Revoked peers cannot submit or acknowledge events.
11. Receipts bind source, receiver, timestamps, digest, and verifier outcome.
12. EVE negative outcomes cannot be overwritten by ADAM.
13. Payload, queue, retry, and rate limits are enforced.
14. Existing Phase X20 manifests and workflows remain unchanged by default.
15. Deployment defaults to loopback and remote execution disabled.

No test is passed until executed against the implementation with a retained receipt. Repository presence and static schema checks are design evidence only.

## Rollout

S0 contracts and schema; S1 authenticated registry; S2 event router and bounded queue; S3 ADAM receipt/EVE verification bridge; S4 peer adapters one at a time; S5 partition recovery, telemetry, release gates. Every stage is additive, independently testable, and reversible. All integration commits land directly on main; no feature branches are used.
