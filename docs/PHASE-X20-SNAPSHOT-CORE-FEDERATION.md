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
| Contract layer | Versioned schemas, event envelopes, provenance links | Mining, receipt, ADAM admission, factory scheduling, and dashboard contracts merged; runtime interoperability tests pending |
| Repository federation | Inventory, source mapping, non-destructive sync plan | Initial account inventory completed; deeper file audit pending |
| CI recovery | Each repo has a runnable, observable workflow | Forge Phase XXX run #5 is green; NEXUS workflow association remains unresolved |
| Runtime validation | Compile, tests, smoke tests, integration tests | Forge correctness lint, compile, smoke, and 81 unit tests pass; NEXUS and dashboard workflow startup failures remain unresolved |
| Release readiness | Versioned manifests, hashes, changelog, rollback point | Not yet established |

## 5. CI findings carried forward

- Golden Atlas Forge run `47399458927` reached the hosted runner, checked out commit `af353f1bd7de84545cedbea2e0b32c890cc6bd1b`, installed Python 3.12 and lint dependencies, and passed YAML lint.
- That run failed at Python lint with 17 findings: 2 unused imports and 15 E402 import-order findings caused by test bootstrap path setup. Compile and unit-test steps were skipped after lint failure.
- Golden Atlas Forge Phase XXX run `47415211516` (run #5, commit `8aff782381c9a0e61409072b39c9b48958977e58`) passed YAML lint, correctness lint, compileall, all 81 unit tests, and repository smoke checks.
- The prior Forge run `47415130585` passed lint, compilation, and all 81 tests but failed its smoke check because it expected a README at a path that does not exist. The smoke check was corrected to validate the actual `src/` and `tests/` directories; run #5 then passed.
- The current correctness lint set (`E9,F63,F7,F82`) is intentionally narrower than full style lint. E501, E402, and F401 cleanup remains a separate backlog.
- NEXUS run `47415160340` still reports a blank workflow name and stale workflow ID `337405553`; it failed at startup with no jobs returned. A distinct Phase X20 workflow file was added, but no run associated with that workflow has been observed.

## 6. Confirmed cross-repository merges\n\n- CRYPTIC #54 — universal mining coordinator; merge commit `5bec11b6612a893e04006b10641a60d6e8f82c9a`.\n- CRYPTIC #55 — Riemannian field model and deterministic spatial hash; merge commit `f4ea982d0cfa77267bf89ca333080142e8078ebe`.\n- Project-NexusCryptic #11 — ADAM admission contract; merge commit `044fe57ff0b09338eb4e9591725418743e284501`.\n- NEXUS-SENTINEL-LEDGER #3 — receipt schema; merge commit `ff605798647f12c9ac6dfbd205bae09576d87551`.\n- Gaia-The-Nexus-Generation #10 — factory scheduling contract; merge commit `08f0f2b4f304d691388612e5e736dfcce141eab8`.\n- machackabook/Cryptic #33 — mining and geometry dashboard; merge commit `9964a1e829adf0d09e840a6ae6865908b2ab9c0d`.\n\nThe source blob identifiers and corresponding merge commits are recorded in `integrations/phase-x20-federation.manifest.json`.\n\n## 7. Next execution sequence

1. Recover NEXUS Actions workflow registration and obtain an actual snapshot-core run.
2. Reconcile embedded Forge snapshot files against the standalone engine by file hash and import/test contracts.
3. Inspect candidate repositories' manifests, package metadata, tests, and API contracts before importing further code.
4. Build cross-repository contract tests for mining requests/receipts, ADAM admission, factory scheduling, and dashboard adapter capability declarations.
5. Verify live adapter connections separately from UI availability or bridge transport acceptance.
6. Publish a versioned integration manifest binding source repository, commit, file path, SHA-256, destination path, and test receipt.
7. Continue the full style-lint cleanup without weakening the current correctness checks.

## 8. Acceptance criteria

Phase X20 is complete only when the snapshot core and peer Forge subsystem can be built and tested together, all imported modules have explicit provenance, cross-repository contracts are versioned, CI runs are associated with the intended workflow files, and each test result is backed by an actual execution receipt.

**End state target:** NEXUS snapshot core + Golden Atlas Forge peer subsystem + GAIA/Nexus_Core adapters + auditable repository federation.
