# The Golden Atlas Forge

**Location:** `machackabook/NEXUS/GOLDEN_ATLAS_FORGE`  
**Generation:** V1 bootstrap  
**Status:** initial architecture and hourly scout pipeline; integrations remain candidates until verified.

The Golden Atlas Forge joins Atlas discovery and Golden Army engineering under one governed agent profile. It is designed to extend the existing NEXUS repository rather than overwrite its root-level project material.

## Architecture

```text
                     ┌──────────────────────┐
                     │      ATLAS SCOUT     │
                     │ source + repo search │
                     └──────────┬───────────┘
                                ▼
                     ┌──────────────────────┐
                     │     OMNI-PARSER      │
                     │ format/language/AST  │
                     └──────────┬───────────┘
                                ▼
                     ┌──────────────────────┐
                     │     HYPHY MUD        │
                     │ bounded state/queue  │
                     └──────────┬───────────┘
                                ▼
                     ┌──────────────────────┐
                     │  ORACLE DECISION     │
                     │ score/challenge/route│
                     └──────────┬───────────┘
                                ▼
                     ┌──────────────────────┐
                     │  GOLDEN ARMY FORGE   │
                     │ adapters/tests/docs  │
                     └──────────┬───────────┘
                                ▼
                     ┌──────────────────────┐
                     │ ADAM PROVENANCE GATE │
                     │ hash/parent/receipt  │
                     └──────────┬───────────┘
                                │
                     verified outcome feeds
                                └──────────► Atlas
```

## Strange-loop control
The feedback loop is intentionally circular but not unbounded. A run has a fixed candidate budget, cycle fingerprint set, queue limit, timeout, and explicit terminal states. The engine can recommend a patch; it cannot execute arbitrary generated code or rewrite its own policy. A verified result may update scoring evidence, while policy changes require review.

## Initial algorithm portfolio

| Capability | Candidate | Intended role | Current state |
|---|---|---|---|
| Polyglot parsing | [tree-sitter](https://github.com/tree-sitter/tree-sitter) | Incremental concrete syntax trees and language grammars | Research candidate |
| Stateful orchestration | [LangGraph](https://github.com/langchain-ai/langgraph) | Graph-based state, branching, checkpoints, human approval | Research candidate |
| Policy enforcement | [OPA](https://github.com/open-policy-agent/opa) | Externalized policy-as-code decisions | Research candidate |
| Durable workflows | [Temporal](https://github.com/temporalio/temporal) | Retryable, durable workflow execution | Research candidate |

No third-party source is copied or executed by the scout. Candidate ranking is not a license grant or an integration approval.

## Files
- `AGENT_PROFILE.md` — identity, responsibilities, decision policy, and permissions.
- `src/golden_atlas.py` — bounded HYPHY feedback loop and candidate scoring.
- `tools/scout.py` — GitHub repository metadata scout using the standard library.
- `tests/test_golden_atlas.py` — invariant and scoring tests.
- `reports/` — generated candidate manifests.
- `../.github/workflows/golden-atlas-hourly.yml` — scheduled scout.

## Hourly workflow
The GitHub Actions workflow is scheduled with cron at minute 17 of every hour (UTC). GitHub may delay scheduled starts during high load. It rotates research focus deterministically per UTC hour, searches public GitHub repository metadata, and commits a refreshed candidate report only when the report changes.

The ChatGPT task scheduler supports daily/weekly/monthly recurrence, not hourly recurrence. The GitHub Actions workflow is therefore the hourly cron source; a separate daily agent review can provide deeper interpretation.

## Safety and release gates
1. Public metadata only; respect API limits and source terms.
2. Verify license and provenance before considering source import.
3. Pin exact commit/tag and record hashes before any download.
4. Scan dependencies and install/build scripts in an isolated environment.
5. Run tests and compare behavior against the existing runtime.
6. Create a reviewable patch/PR; human approval is required for merge, release, deployment, or privileged execution.

## Roadmap
- V1: agent profile, scoring engine, bounded feedback, hourly metadata scout.
- V1.1: language adapter registry and Tree-sitter WASM experiment.
- V1.2: policy decision adapter (OPA/Rego) with local deterministic fallback.
- V1.3: workflow durability adapter (Temporal or repository-native queue).
- V2: unified artifact envelope, AST-to-IR transformations, cross-platform execution adapters, provenance ledger bridge, and review dashboard.

## TDOC footer
The Architect / Nexus / Cryptic News LLC / Project: The Nexus Generation: GaiaSSoul  
SERIES: The Nexus of Gaia / ID: 137451921129154222|040592|433855274
