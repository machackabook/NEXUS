# NEXUS

## Nexus Control Plane

This repository is the private control-plane and governance root for the Nexus project and the wider A Living System development estate.

It is intentionally **private**. Public products, demonstrations, integrations, and upstream dependencies are maintained with explicit provenance rather than being presented as components of third-party projects.

## Repository model

```text
NEXUS (private control plane)
├── Core / runtime / security
├── IP and provenance records
├── Integration specifications
└── Release governance
        │
        ├── Public Nexus products
        │   ├── The-Hive
        │   └── gaia-visualizer
        │
        └── External / upstream dependencies
            ├── Google / Gemini ecosystem
            ├── Google DeepMind / Iris
            ├── Hugging Face / Transformers.js
            ├── Chromium / Puppeteer
            ├── Termux / Android tooling
            └── other licensed dependencies
```

## Ownership and provenance

A repository being hosted under the project account does **not** by itself establish ownership of the underlying software. Upstream projects retain their original authorship and licenses.

Nexus-owned work is separated through:

- Nexus-owned repositories;
- adapters and integrations;
- documented patches/forks;
- provenance and contribution records;
- public/private release boundaries.

## Development workflow

```text
inventory
  -> provenance
  -> classification
  -> IP / disclosure review
  -> visibility decision
  -> README / documentation
  -> test / security verification
  -> pull request
  -> review
  -> merge
  -> release
```

## Current governance

See [`NEXUS-REPOSITORY-GOVERNANCE.md`](./NEXUS-REPOSITORY-GOVERNANCE.md) for the working repository classification and migration plan.

The former Project Chimera presentation is retained as historical reference material under `docs/` rather than serving as the repository's current technical identity.

## Important security boundary

Public applications must not contain production credentials or private control-plane secrets. Authentication, controller authorization, network restrictions, and other sensitive enforcement can remain behind a private service boundary while a public product remains available.

## Status

This repository is a governance/control-plane root. It is not a claim that every repository in the surrounding ecosystem is currently production-ready. Verification status is tracked separately and must be established by executable tests or other reproducible evidence.
