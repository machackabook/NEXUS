# NEXUS ↔ Cryptic Network Mining Federation Contract v1

Status: integration contract; no production mining worker or Bitcoin consensus authority is claimed in this repository.

## NEXUS ownership

This repository remains the snapshot core and integration governance surface. It does not duplicate the USB ASIC driver, NCBRE receipt verifier, Golden Atlas engine, or ADAM admission logic. The device-facing Python bridge lives in machackabook/Nexus_Core. The canonical Golden Atlas engine remains Azazeleous/The-Golden-Atlas-Forge; the embedded GOLDEN_ATLAS_FORGE directory in this repository is a divergent compatibility snapshot and must not be silently overwritten.

## Federated components

| Component | Canonical repository | Contract |
|---|---|---|
| NEXUS snapshot core | machackabook/NEXUS | source registry, pinned commit map, federation governance |
| NEXUS device-facing bridge | machackabook/Nexus_Core | mTLS client for private USB gateway; explicit health/devices/submit commands |
| CRYPTIC mining runtime | Azazeleous/CRYPTIC | vendor-specific USB adapter, local LAN server, independent SHA256d, local receipt journal |
| Golden Atlas | Azazeleous/The-Golden-Atlas-Forge | second SHA256d recomputation, canonical digest, provenance event |
| NCBRE/Sentinel | machackabook/NEXUS-SENTINEL-LEDGER | receipt schema, append-only receipt index, external pool/node evidence |
| ADAM | machackabook/Project-NexusCryptic | Observe → Propose → Validate → Promote, independent Cain/Abel checks |
| Unity operator client | machackabook/android-xr-unity-package | display-only operator surface |
| Cloudflare | existing cryptic-sos-mesh Worker + D1/R2 | authenticated job queue and content-addressed receipt archive |
| GAIA public pages | existing public surfaces | HTTPS links to operator UI and public evidence only |

## Workflow contract

USB host discovery → explicit adapter enrollment → NEXUS job authorization → CRYPTIC mTLS LAN gateway → ASIC-specific work → independent SHA256d recomputation → local SQLite receipt chain → authenticated mesh result → R2 receipt bytes + D1 metadata → Golden Atlas recomputation → NCBRE pool/node observations → ADAM evidence gates → Sentinel history → Unity/browser presentation.

A single stage may not assert the result of a later stage. WORK_VERIFIED is not POOL_ACCEPTED; POOL_ACCEPTED is not NETWORK_ACCEPTED; NETWORK_ACCEPTED is not CHAIN_CONFIRMED.

## Job contract

Use cryptic.usb-sha256d-job.v1:
- exact 76-byte serialized Bitcoin header prefix;
- separate 256-bit share target and Bitcoin network target;
- adapter ID, network/job IDs;
- bounded half-open uint32 nonce range;
- expiry no more than five minutes ahead.

The CRYPTIC gateway reconstructs the 80-byte header with the returned nonce encoded little-endian and independently computes SHA256d. NEXUS Core repeats that computation before returning a result. Golden Atlas performs a separate recomputation before adding a provenance event.

## Evidence and history

Each repository keeps its own branch, commit history, tests and release cadence. Cross-repository links pin owner/repository/commit/path and content digest. All new integration events are additive. Corrections append new records; they never erase prior evidence. Unknown hardware provenance remains unknown.

## Deployment blockers observed 2026-12-11

- No USB miner model, USB VID/PID, chipset, firmware, or reviewed vendor driver has been identified in this integration session.
- Cloudflare cryptic-sos-mesh currently lacks the AGENT_HMAC_SECRET required by its agent-auth code and has no R2 receipt binding; its deployed allowlist does not include mining.
- The cryptic-miner-telemetry D1 has zero samples.
- nexus-penguin-relay-v1 has zero enrolled devices and zero queued messages; its worker declares execution disabled.
- The cryptics R2 bucket is empty and has no object-lock rules.
- Existing Cloudflare tunnels are inactive.
- No pool job provider, Bitcoin node RPC, or active-chain confirmation endpoint has been connected to this workflow.

## Activation gates

1. Pin the actual USB miner model and inspect USB descriptors.
2. Review and pin the matching driver and firmware compatibility.
3. Generate mTLS server/client certificates on the local network host and enroll explicit client identities.
4. Provision the Cloudflare agent HMAC secret out-of-band; never commit it.
5. Enable mining dispatch only for an explicitly approved identity.
6. Configure R2 binding and apply the D1 migration after reviewing the PR.
7. Run actual hardware work and reproduce the returned header independently.
8. Connect pool submission and Bitcoin full-node validation as separate evidence providers.
9. Verify R2 read-back digest and separately administered backups.
10. Pass ADAM gates before any production promotion.

This contract preserves the existing repository topology. It does not merge branches, deploy Workers, open tunnels, or claim a real miner is already attached.
