# NEXUS / GAIA Unified Integration Contract — TDOC-OMNI-ADAM-001

## Purpose
This contract joins the OMNI visual fingerprint service, owner-directed recovery, device execution mesh, hyperdimensional terminal, and Cloudflare/Tailscale/IRC transport fabric without collapsing their trust boundaries.

## Canonical topology
    Omni Bar / Terminal / Device Inbox
                  |
                  v
    Command Envelope (schema + nonce + expiry + content hash)
                  |
                  v
    NEXUS Router / SYNAPSE-HEXT Policy
          |             |             |
          v             v             v
      Cloudflare      Tailscale       IRC
      edge ingress    private data    rendezvous only
      queues/events   plane           presence/correlation
          |             |             |
          +-------------+-------------+
                        |
                        v
           Registered Device Agent
           (local policy + explicit approval)
                        |
                        v
            Termux/Host Executor
                        |
                        v
                ACK -> VERIFY -> COMMIT
                        |
                        v
            Hash-chained receipt ledger
                        |
                        v
            ADAM independent proof gates
                        |
                        v
            ANIMA append-only history

## Envelope contract
Every command/event envelope must include: schema_version, event_id, issuer_node, intended_owner, issued_at, expires_at, nonce, operation, payload_digest, policy_id, and signature. Reject unknown schema versions, expired requests, reused nonces, owner mismatches, invalid signatures, oversized payloads, and commands outside the device-local allowlist. Drive/Cloudflare/IRC delivery is transport, never authorization.

## Transport responsibilities
- Cloudflare: authenticated edge ingress, durable queue/coordination and webhook verification. No direct shell execution in Workers.
- Tailscale: private authenticated device-to-device transport. Validate peer identity at the receiving node; do not trust network location alone.
- IRC: signaling, presence, rendezvous and opaque correlation IDs only. Never carry credentials, raw command payloads, or approval tokens.
- Device agent: authoritative local policy, approval, execution, receipt generation and offline queue replay.

## Execution bridge
The Termux host bridge stays loopback-bound by default, uses bearer authentication when configured, explicit arming, strict command allowlists, bounded request/output sizes, per-command timeouts, and append-only hash-chained receipts. Never expose an unauthenticated 0.0.0.0 shell endpoint. NDJSON stdin/stdout is the preferred local IPC interface; stdout is protocol-only and diagnostics go to stderr.

## Recovery semantics
Recovery applies only to application events captured by an authorized endpoint or retransmitted by their source. It cannot reconstruct arbitrary packets dropped upstream. Queue persistence in this release uses atomic local JSON snapshots and is single-process only. Multi-process or multi-device production deployments require a transactional SQLite/D1/Postgres adapter with uniqueness constraints on event_id, leases/claims, and atomic state transitions.

## Visual model
127 fingerprint slots are metadata classes, not IP addresses or proof of identity. Similarity is a routing hint only. Authorization must come from registered node identity and signed command envelopes. Model weights/runtime, license, version digest, and benchmark evidence must be recorded before model promotion.

## ADAM promotion gates
1. ORCHBENCH: manifest, ownership, dependencies, compatibility and rollback plan complete.
2. LIVE_EXECUTION: tests run against actual code; no simulated result may be marked production.
3. ADAM_PROOF_GATES: schema validation, signature/nonce/expiry checks, replay tests, concurrency tests, persistence/restart tests, hash-chain verification, failure injection, resource limits, and integration contract tests pass.
4. PRODUCTION_VERIFIED: target device receipts and deployment smoke tests exist; Cloudflare/Tailscale/IRC connectivity is observed, not inferred.
5. ARCHBENCHSHOP: versioned artifact, SBOM/license review, reproducible build metadata, TDOC lineage, release notes, rollback pointer and ANIMA history committed.

## Merge policy
Feature branches merge one at a time only after required CI checks pass, code review findings are resolved, ADAM evidence is attached, branch head is unchanged, and the target base is current. Do not merge on green unit tests alone. Do not merge if required checks are absent, skipped, pending, or failing. Preserve public Pages roots and existing artifacts; add integrations under isolated paths until compatibility tests prove safe promotion.

## Status vocabulary
PLANNED, IMPLEMENTED, TESTED_LOCAL, CI_VERIFIED, DEVICE_VERIFIED, PRODUCTION_VERIFIED. Never collapse these states.
