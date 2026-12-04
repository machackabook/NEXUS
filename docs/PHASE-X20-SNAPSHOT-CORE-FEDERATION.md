# [SS][TDOC-UNIVERSAL-TEMPLATE-vFINAL]
# PHASE X20 — NEXUS SNAPSHOT CORE & FEDERATION CONVERGENCE

**Series:** The Nexus of Gaia  
**Project:** NEXUS / GAIA / Golden Atlas  
**Phase:** X20  
**State:** INTEGRATION IN PROGRESS  
**Policy:** Preserve repository history; integrate by bounded, reversible changes; do not claim a component is operational until its own tests and runtime checks pass.

## 1. Core topology

The NEXUS repository is the **snapshot core and integration target**. Golden Atlas Forge is a peer engine subsystem integrated alongside the snapshot core, not a replacement for it. The embedded snapshot remains a compatibility surface until file-level reconciliation is complete. The standalone Forge repository remains an independent source/history and release surface.

```text
                         NEXUS FEDERATION
                               |
                  +------------+------------+
                  |                         |
            SNAPSHOT CORE             GOLDEN ATLAS FORGE
          canonical integration       oracle / parsers /
          and runtime contract        commitments / tools
                  |                         |
                  +------------+------------+
                               |
                     SHARED CONTRACT LAYER
              schemas / provenance / event envelopes
                               |
          +--------------------+--------------------+
          |                    |                    |
      GAIA runtime        Nexus_Core          Project adapters
      and interfaces      services           and external repos
          |                    |                    |
          +--------------------+--------------------+
                               |
                    CI / test / release receipts
```

## 2. Integration candidates discovered

The following repositories were visible in the connected GitHub account inventories and match the project vocabulary. They are candidates for source inspection, not automatic merge targets.

### machackabook
- `machackabook/NEXUS` — snapshot core and integration target.
- `machackabook/Nexus_Core` — core services and runtime.
- `machackabook/Gaia-The-Nexus-Generation` — GAIA project surface.
- `machackabook/The-Nexus-Generation` — related generation project.
- `machackabook/The-NexusGemini-V1` — Gemini integration candidate.
- `machackabook/Project-NexusCryptic` — Nexus/Cryptic project candidate.
- `machackabook/GAIASiris` — GAIA subsystem candidate.
- `machackabook/NEXUS-SENTINEL-LEDGER` — ledger candidate.
- `machackabook/machackabook-nexus` — secondary Nexus candidate.
- `machackabook/uniomni-singularity` — orchestration candidate.
- `machackabook/nexus-repo-sync` — repository synchronization candidate.

### Azazeleous
- `Azazeleous/The-Golden-Atlas-Forge` — standalone Forge engine.
- `Azazeleous/OMNI-KERNEL-The-Oracle-Singularity` — kernel/oracle candidate.
- `Azazeleous/CRYPTIC` — Cryptic product/project candidate.

Inventory scope: first returned inventory page only (100 machackabook repositories and 10 Azazeleous repositories). No claim is made that every organization, collaborator, or repository has been enumerated.

## 3. Merge and compatibility decisions

1. NEXUS snapshot remains the integration core.
2. Golden Atlas Forge remains alongside NEXUS as an independently versioned engine subsystem.
3. Do not overwrite divergent embedded Forge files until their imports, tests, interfaces, and provenance are reconciled.
4. Preserve original repositories and commit histories. Prefer additive integration and explicit compatibility adapters.
5. SourceForge hosting or other external source platforms must be separately identified and inventoried before claiming synchronization.

## 4. Phase X20 workstreams

| Workstream | Required outcome | Current state |
|---|---|---|
| Snapshot core | Stable NEXUS integration root | Existing repository; runtime status not yet fully verified |
| Atlas engine | Parsers, oracle, commitments, tools integrated as a peer subsystem | Standalone Forge exists; embedded divergence documented |
| Contract layer | Versioned schemas, event envelopes, provenance links | Candidate modules identified; cross-repo contract audit pending |
| Repository federation | Inventory, source mapping, non-destructive sync plan | Initial account inventory completed; deeper file audit pending |
| CI recovery | Each repo has a runnable, observable workflow | Forge runner works; lint baseline being narrowed to correctness checks; NEXUS workflow association unresolved |
| Runtime validation | Compile, tests, smoke tests, integration tests | Pending new workflow receipts |
| Release readiness | Versioned manifests, hashes, changelog, rollback point | Not yet established |

## 5. CI findings carried forward

- Golden Atlas Forge run `47399458927` reached the hosted runner, checked out commit `af353f1bd7de84545cedbea2e0b32c890cc6bd1b`, installed Python 3.12 and lint dependencies, and passed YAML lint.
- That run failed at Python lint with 17 findings: 2 unused imports and 15 E402 import-order findings caused by test bootstrap path setup. Compile and unit-test steps were skipped after lint failure.
- The next workflow revision uses a focused correctness lint set (`E9,F63,F7,F82`) so compile and tests can execute while style cleanup remains visible as a separate backlog. This change is not yet verified by a new run.
- NEXUS workflow run `47399418678` still reports a blank workflow name and stale workflow ID `337405553`; no successful NEXUS run is claimed.
- Earlier standalone Forge CI reported 81 passing tests; this is a prior receipt, not proof that the current Phase XXX workflow passes.

## 6. Next execution sequence

1. Verify the revised Forge workflow and capture compile/test results.
2. Create a uniquely named NEXUS snapshot-core workflow to test workflow registration independently of the stale workflow identity.
3. Inspect the candidate repositories' manifests, package metadata, tests, and API contracts.
4. Build a component map for parsers, commitments, command routing, sockets, ledger, snapshot, and tests.
5. Integrate only components with compatible contracts; preserve source commit and file hashes in the integration manifest.
6. Run unit, contract, smoke, and cross-repository tests.
7. Record immutable-style append-only receipts in the repository ledger and publish a versioned Phase X20 manifest.

## 7. Acceptance criteria

Phase X20 is complete only when the snapshot core and peer Forge subsystem can be built and tested together, all imported modules have explicit provenance, cross-repository contracts are versioned, CI runs are associated with the intended workflow files, and each test result is backed by an actual execution receipt.

**End state target:** NEXUS snapshot core + Golden Atlas Forge peer subsystem + GAIA/Nexus_Core adapters + auditable repository federation.
