# ◈ NEXUS — Phase X Genesis Control Plane

**Status:** Proposed integration baseline  
**Revision:** 1.0.0  
**Branch:** `phase-x/genesis-reconciliation-20261204`  
**Mode:** AUDIT-FIRST / GATED-EVOLUTION  
**Promotion:** Not authorized by this document

## Canonical roles

| Component | Repository | Responsibility | Evidence boundary |
|---|---|---|---|
| Control plane | `machackabook/NEXUS` | Integration contracts, routing, project coordination | Does not claim to host every runtime worker |
| Golden Atlas engine | `Azazeleous/The-Golden-Atlas-Forge` | Candidate discovery, bounded evaluation, provenance and ledger | Canonical engine source; metadata discovery is not source approval |
| Factory architecture | `machackabook/Gaia-The-Nexus-Generation` | Factory lifecycle, bounded jobs, public architecture | Contracts do not prove every adapter is deployed |
| Core adapters | `machackabook/Nexus_Core` | Drive federation, gateway and device-facing integration | Runtime actions remain capability-scoped and separately verified |

## Reconciliation rules

1. The standalone Golden Atlas repository is the authoritative engine source for new engine changes.
2. The embedded `GOLDEN_ATLAS_FORGE/` tree in this repository is a compatibility copy until a pinned synchronization receipt proves equivalence.
3. Never infer equivalence from matching filenames or README descriptions. Compare exact blob hashes and test behavior.
4. Preserve divergent history. Synchronization is additive and reviewable; no force-push, history rewrite or destructive replacement.
5. Gaia factory contracts and Nexus_Core adapters retain their repository-specific responsibilities.
6. Every integration carries repository, commit SHA, file hashes, test result, timestamp and reviewer/approval state.
7. Unknown evidence is BLOCKED/UNKNOWN, never PASS.

## Execution sequence

`DISCOVER → RECOVER → TRACE → DECOMPOSE → RECONSTRUCT → VERIFY → PROPOSE → PROMOTE`

ADAM gates remain `OBSERVE → PROPOSE → VALIDATE → PROMOTE`. A proposal cannot self-authorize its promotion.

## Current verified observations (2026-12-04)

- The standalone Forge `main` has a successful scheduled validation/discovery run and an hourly workflow.
- NEXUS embeds a separate Forge copy; its source blob hashes differ from the standalone copy.
- NEXUS has a Golden Atlas hourly workflow; the latest scheduled run referenced a deleted workflow record named `BuildFailed`.
- Gaia and Nexus_Core have failed Repository Advancement runs. The exact failed commands were not available from the retrieved job logs; root cause remains UNKNOWN.
- The Neutronality V1 and Hive Synergy V9 integrations are represented by open PRs across repositories. They are not treated as merged.
- Gaia Nexus Bridge Federation PR #13 is a draft architecture contract, not proof of a deployed broker or worker mesh.

## Acceptance criteria

- [ ] Engine source identity pinned to an exact commit.
- [ ] Embedded copy compared against canonical engine at file level.
- [ ] NEXUS, Gaia and Nexus_Core CI execute on isolated PR branches.
- [ ] All test outcomes and workflow run URLs recorded.
- [ ] Event schema and capability scopes pass compatibility checks.
- [ ] Ledger round-trip and tamper-detection evidence is retained.
- [ ] Human approval recorded before any merge or deployment.

## Non-goals

This contract does not authorize automatic merging, deployment, arbitrary remote execution, credential access, mining execution, or changes to production branches.

---
The Architect / Nexus / Cryptic News LLC / The Nexus Generation: GaiaSSoul
SERIES: The Nexus of Gaia
