# ◈ GAIA NEXUS — City Forge Architecture

Revision 1.0.0 · State PROPOSED / branch-isolated · Mode AUDIT-FIRST / GATED-EVOLUTION.

## Existing system alignment

- NEXUS: integration contracts, routing, project coordination.
- Golden Atlas Forge: candidate discovery, provenance, bounded generation and review. Its standalone repository remains the canonical engine source.
- GAIA Factory: agent lifecycle, job boundaries, packaging and release.
- CRYPTIC: identity, cryptographic commitments, device trust and verification.
- Nexus_Core: Gemini/Drive gateway and device-facing adapters.
- Planetarium / Infinity Canvas: spatial world renderer and temporal observer.
- ADAM: Observe → Propose → Validate → Promote evidence gates.
- Synapse / Mycelium: future memory retrieval and event propagation adapters.

## Citizen lifecycle

BLUEPRINT → FORGED → IDENTITY_ASSIGNED → ENCLAVE_PENDING → ENCLAVE_VERIFIED → ACTIVE → REVIEW / RETIRED.

A citizen is a software-agent record with a role, objective, skills, behavior policy, memory reference, and evidence state. It is not a claim of consciousness or a human identity. The initial browser engine creates citizens from the versioned blueprint registry and runs bounded local behaviors. External model inference is a future provider adapter behind Nexus_Core. Static Pages must never hold provider API keys.

## Isolation and storage

Each citizen receives an opaque ID and separate private storage boundary. Public manifests may contain IDs, schema versions, ciphertext digests, and lifecycle states. They must not contain private memory, secret-bearing prompts, API tokens, recovery material, or plaintext embeddings.

macOS: encrypted APFS sparsebundle. Debian/Crostini: gocryptfs encrypted directory or an approved encrypted volume; Apple sparsebundle is not a native Linux filesystem container. Android: app-private storage protected by Android Keystore/StrongBox only when supported. Windows: approved user-scoped encrypted storage with capability detection.

The provisioning script is a local operator tool. It never stores passphrases in source, environment variables, command arguments, or logs.

## Dynamic environment

The spatial model has districts, citizen locations, objectives, energy, state transitions, and world ticks. The temporal model records events with branch IDs, parent branch, sequence, tick, timestamp, and previous digest. Browser hashes are diagnostic integrity links only; a trusted server must sign and anchor production receipts.

## Event contract

gaia.city.event.v1 fields: event_id, sequence, occurred_at, tick, branch_id, event_type, payload_digest, previous_hash, event_hash, evidence_state, source_repository, source_commit, actor_ref, policy_version, approval_ref.

Unknown origin or missing signature remains UNKNOWN / LOCAL_UNANCHORED. A hash proves byte consistency only when the trusted anchor is known; it does not prove correctness or authorization.

## Federation plan

1. NEXUS publishes the city shell and versioned contracts.
2. Golden Atlas Forge reviews citizen blueprints and candidate adapters while preserving canonical source and provenance.
3. Gaia-The-Nexus-Generation attaches factory lifecycle and job scheduling adapters.
4. Nexus_Core exposes only allowlisted model, Drive, and device APIs.
5. CRYPTIC provides identity, signed event receipts, trust registry, and cryptographic policy.
6. Existing HTML pages use the small launcher adapter after reviewing each host page and its security policy.

No automatic cross-repository mutation is authorized. Each host-page integration must be a separate, additive, reviewable change with tests and rollback.

## Acceptance gates

G0 source and integration inventory reviewed. G1 citizen schema and blueprint policy validated. G2 static app lint/smoke and accessibility review pass. G3 enclave provisioning tested on each target OS; no secrets in repository. G4 gateway contract, identity, and signed-ledger tests pass. G5 host-page adapters reviewed and tested in isolated branches. G6 operator approves promotion and deployment.

Current browser slice: PROPOSED. Production runtime: NOT VERIFIED.