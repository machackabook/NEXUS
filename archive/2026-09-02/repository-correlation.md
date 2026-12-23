# Repository Correlation — 2026-09-02

## Purpose
Correlate source-memory concepts with repository structures without assuming that similarly named projects are identical or that prose claims are already implemented.

| Concept / subsystem | Correlating repository evidence | Current role |
|---|---|---|
| ADAM Core | `machackabook/Project-NexusCryptic` — `ADAM_CORE/README.md`, `RECOVERY_ANCHORS.md`, `PATHING_AND_DEPENDENCY_GRAPH.md`, `state.json` | Strongest current ADAM/provenance/recovery evidence |
| NEXUS bridge | `machackabook/Nexus_Core` — `gaia/nexus/bridge.py`, `bin/nexus-bridge`, `logs/bridge_status.log` | Existing bridge/handshake implementation evidence |
| NEXUS visual/remedy layer | `machackabook/machackabook-nexus` — `polymorphic_nexus.html` | Existing NEXUS UI/runtime artifact evidence |
| Sentinel ledger | `machackabook/NEXUS-SENTINEL-LEDGER` — `ledger.appendonly`, `remedy-tdoc-nexus-verify-v1.card` | Append-only provenance/remedy evidence |
| GAIA family | `machackabook/GAIASiris`, `machackabook/Gaia-The-Nexus-Generation`, `machackabook/The-Nexus-Generation` | Candidate GAIA/runtime lineage repositories; require deeper file-level correlation |
| Canonical archive | `machackabook/NEXUS` | Evidence/reference archive and integration index |

## Source-to-code rule
1. Preserve the source artifact.
2. Identify concrete repository paths and commit SHAs.
3. Compare implementation against the source concept.
4. Classify the relationship as implemented, partial, reference-only, or unresolved.
5. Only then propose code movement/refactoring.

## NotebookLM status
The supplied NotebookLM artifact URL could not be fetched by the current web access path. No claims about its contents are incorporated as verified evidence.

## Write boundary
This ingest is isolated on branch `archive/2026-09-02/project-memory-ingest`. No canonical `main` branch has been modified by this ingest.
