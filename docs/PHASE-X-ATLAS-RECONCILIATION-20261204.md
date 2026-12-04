# Phase X — Golden Atlas Embedded/Canonical File Reconciliation

**Captured:** 2026-12-04  
**Comparison:** `machackabook/NEXUS/main` vs `Azazeleous/The-Golden-Atlas-Forge/main`  
**Scope:** Git tree entries beneath `GOLDEN_ATLAS_FORGE/`; blob files only. Directory tree objects are excluded from file counts.

## Result

| Measure | Count |
|---|---:|
| Embedded NEXUS files | 5 |
| Standalone canonical Forge files | 50 |
| Same-path files with identical blob SHA | 0 |
| Same-path files with divergent blob SHA | 3 |
| Canonical-only files | 47 |
| Embedded-only files | 2 |

**Conclusion:** the embedded directory is not a synchronized copy of the standalone Forge. It is a much smaller, divergent bootstrap snapshot. Automatic replacement would destroy repository-specific material and is prohibited.

## Same-path divergent files

| Relative path | NEXUS embedded blob SHA | Standalone Forge blob SHA |
|---|---|---|
| `src/golden_atlas.py` | `0be505e9cad912de438e8e59f8967d7bdbf017d3` | `207dadc9d2a79345e2600a17a5337b8d07200c8c` |
| `tests/test_golden_atlas.py` | `0180598ebccd02cdd6f3c2d631c09ad76f49c17a` | `6d5e53adeac96b005a641f3a945d11907d0288f8` |
| `tools/scout.py` | `0fe3fa9544214c064c91d5798ef628bbbcacf017` | `c8e41cfd89ba8bb4ec96990359e7239e7d074b33` |

## Embedded-only files

| Relative path | Blob SHA | Treatment |
|---|---|---|
| `AGENT_PROFILE.md` | `0a9c29bdb7007a232bc0e53bb8b5a2d60b70c37b` | Preserve; review for relocation/compatibility before any consolidation |
| `README.md` | `d15f0e59657078e83e176610da0ab4d320d5cd9b` | Preserve; reconcile documentation separately |

## Canonical-only inventory

The standalone Forge contains the following files absent from the embedded copy:

### Documentation (10)
- `docs/AGENT_PROFILE.md`
- `docs/ARCHITECTURE.md`
- `docs/FEDERATED_ORACLE_INTEGRATION.md`
- `docs/OMNIPKG_ADAPTER_REVIEW.md`
- `docs/ORACLE_SYSTEM_WORKUP.md`
- `docs/PROVENANCE_LEDGER.md`
- `docs/REPAIR_MINING_ORCHESTRATION.md`
- `docs/SOURCE_REGISTER.md`
- `docs/TREESITTER_INTEGRATION_REVIEW.md`
- `docs/TREE_SITTER_ADAPTER_CONTRACT.md`

### Source modules (8)
- `src/atlas_oracle.py`
- `src/crypto_commitments.py`
- `src/omni_parser.py`
- `src/omnipkg_adapter.py`
- `src/project_federation.py`
- `src/provenance_ledger.py`
- `src/repair_mining.py`
- `src/tree_sitter_adapter.py`

### Tests (9)
- `tests/test_atlas_oracle.py`
- `tests/test_crypto_commitments.py`
- `tests/test_omni_parser.py`
- `tests/test_omnipkg_adapter.py`
- `tests/test_project_federation.py`
- `tests/test_provenance_ledger.py`
- `tests/test_repair_mining.py`
- `tests/test_report_privacy.py`
- `tests/test_tree_sitter_adapter.py`

### Other canonical-only files (20)
- `reports/candidates-latest.json`
- `reports/candidates-latest.md`
- `reports/connected-github-accounts.json`
- `reports/cross-repository-correlation-2026-11-29.json`
- `reports/cross-repository-correlation-2026-12-02.json`
- `reports/cross-repository-correlation.json`
- `reports/daily-cycle-2026-12-01.md`
- `reports/daily-cycle-2026-12-02.md`
- `reports/daily-cycle-2026-12-03.md`
- `reports/github-account-inventory-2026-11-28.json`
- `reports/github-account-inventory-2026-11-29.json`
- `reports/github-account-inventory-2026-12-02.json`
- `reports/oracle-review-2026-11-28.md`
- `reports/uploaded-file-manifest-2026-11-29.json`
- `reports/uploaded-file-manifest-2026-11-29T16-06-31Z.json`
- `reports/uploaded-file-manifest-2026-12-01.json`
- `reports/uploaded-file-manifest-2026-12-02-refresh.json`
- `reports/uploaded-file-manifest-2026-12-02.json`
- `reports/uploaded-file-manifest.json`
- `reports/uploaded-file-review-2026-12-03.json`

The canonical-only category counts above are path inventories, not a transfer authorization. The total canonical-only count is 47 blobs; this report's human-readable path listing is a review aid and should be checked against the Git tree before any synchronization.

## Recommended reconciliation procedure

1. Keep the standalone Forge as the canonical engine source.
2. Preserve NEXUS `AGENT_PROFILE.md` and nested README as NEXUS-specific history until reviewed.
3. Introduce a pinned upstream commit reference in NEXUS.
4. Select a deliberate subset of canonical modules for a compatibility adapter; do not mirror generated reports or account inventories into NEXUS by default.
5. Port files additively on a separate branch, preserving all existing embedded paths.
6. Run both canonical and embedded test suites, then cross-implementation contract tests.
7. Record file-level SHA-256 receipts and obtain human approval before merging.

## Verification boundary

This is a read-only Git tree comparison. It proves path/blob identity differences at the captured refs; it does not prove semantic incompatibility of every file or authorize code replacement.

**ADAM state:** OBSERVED / PROPOSED / NOT PROMOTED.
