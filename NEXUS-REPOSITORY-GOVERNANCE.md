# Nexus Repository Governance

Status: Active working manifest

## Purpose

This manifest establishes a provenance-first boundary between Nexus-owned work, public Nexus products, integrations, and upstream/third-party projects.

The objective is to make the GitHub estate read correctly: external projects are dependencies or sources of contribution, while Nexus-owned work is developed, documented, and released through Nexus-controlled repositories.

## Classification

- `CORE`: Nexus-owned core architecture/runtime/security.
- `PRODUCT`: Nexus-owned public-facing application or demonstration.
- `EXPERIMENT`: Nexus-owned research or prototype work; private by default.
- `INTEGRATION`: Nexus adapters, orchestration, or workflow tooling.
- `UPSTREAM`: Third-party/open-source project retained for dependency, study, or reproducibility.
- `FORK`: Repository derived from upstream; upstream ownership and license remain explicit.
- `ARCHIVE`: Historical material retained for provenance.
- `UNKNOWN`: Requires review before publication or consolidation.

## Visibility policy

Public repositories must contain only material cleared for public disclosure. Secrets, private authentication configuration, unreleased invention material, Enclave implementation, and sensitive research remain private.

A public product may depend on a private control plane. Public visibility does not require exposing credentials or security enforcement details.

## Current disposition

### Private — preserve as Nexus-controlled

| Repository | Classification | Disposition |
|---|---|---|
| NEXUS | CORE | Private control plane and governance |
| Nexus_Core | CORE | Private runtime/core |
| Project-NexusCryptic | ARCHIVE / CORE PROTOTYPE | Private recovered implementation |
| NEXUS-SENTINEL-LEDGER | CORE / SECURITY | Private provenance/security |
| machackabook-nexus | CORE / INTEGRATION | Private |
| scriptures | CORE / CORPUS | Private |
| The-Project-of- | EXPERIMENT | Private pending classification |
| uniomni-singularity | EXPERIMENT | Private |
| nexus-monorepo | INTEGRATION | Private organization tooling |
| nexus-pr-orchestrator | INTEGRATION | Private organization tooling |
| nexus-enhancement-ledger | INTEGRATION / IP | Private |
| nexus-dependency-sentinel | INTEGRATION / SECURITY | Private |
| nexus-repo-sync | INTEGRATION | Review; private by default |
| chronosphere | EXPERIMENT / CORE CANDIDATE | Private pending review |
| animus-engine | EXPERIMENT | Private pending review |
| pandoras-magickal-box | EXPERIMENT | Private pending review |
| living-system-runtime | CORE CANDIDATE | Private pending verification |

### Public — retain as Nexus-facing products

| Repository | Classification | Disposition |
|---|---|---|
| The-Hive | PRODUCT | Public; primary public application |
| gaia-visualizer | PRODUCT | Public; visualization/demo |
| The-Nexus-Generation | PRODUCT / PRESENTATION | Public pending content audit |
| Gaia-The-Nexus-Generation | PRODUCT / PRESENTATION | Public pending content audit |

### Public — upstream / third-party provenance must remain explicit

| Repository | Classification | Disposition |
|---|---|---|
| GMNINEXUS | FORK | Public; preserve Gemma-GLM attribution |
| GAIASiris | UPSTREAM / FORK | Public; preserve Google DeepMind/Iris attribution |
| gemini-cli | UPSTREAM | Public; not Nexus-owned |
| genkit | UPSTREAM | Public; not Nexus-owned |
| generative-ai-go | UPSTREAM | Public; not Nexus-owned |
| transformers.js | UPSTREAM | Public; not Nexus-owned |
| puppeteer | UPSTREAM | Public; not Nexus-owned |
| playwright-mcp | UPSTREAM | Public; not Nexus-owned |
| realm-swift | UPSTREAM | Public; not Nexus-owned |
| octokit.js | UPSTREAM | Public; not Nexus-owned |
| slsa-github-generator | UPSTREAM | Public; not Nexus-owned |
| starter-workflows | UPSTREAM | Public; not Nexus-owned |
| pre-commit | UPSTREAM | Public; not Nexus-owned |
| marimo | UPSTREAM | Public; not Nexus-owned |
| sphinx | UPSTREAM | Public; not Nexus-owned |
| termux-app | UPSTREAM | Public; not Nexus-owned |
| termux-packages | UPSTREAM | Public; not Nexus-owned |
| termux-tasker | UPSTREAM | Public; not Nexus-owned |
| termux-failsafe | UPSTREAM | Public; not Nexus-owned |
| termux.com | UPSTREAM | Public; not Nexus-owned |
| scrcpy | UPSTREAM | Public; not Nexus-owned |
| Xed-Editor | UPSTREAM | Public; not Nexus-owned |
| cloudflared | UPSTREAM | Public; not Nexus-owned |
| tensorflow-federated | UPSTREAM | Public; not Nexus-owned |
| Objectron | UPSTREAM / RESEARCH | Public; attribution required |
| ndk | UPSTREAM | Public; not Nexus-owned |
| ai-edge-torch | UPSTREAM | Public; not Nexus-owned |
| dm-haiku | UPSTREAM / RESEARCH | Public; attribution required |
| mlx-examples | UPSTREAM | Public; not Nexus-owned |
| IOS-DFU-Library | UPSTREAM | Public; not Nexus-owned |
| IOS-nRF-Toolbox | UPSTREAM | Public; not Nexus-owned |
| android_openssl | UPSTREAM | Public; not Nexus-owned |
| webdriver-bidi | UPSTREAM | Public; not Nexus-owned |
| mui-x | UPSTREAM | Public; not Nexus-owned |
| monaco-yaml | UPSTREAM | Public; not Nexus-owned |
| ProjectVisBug | UPSTREAM | Public; not Nexus-owned |
| android-xr-unity-package | UPSTREAM / INTEGRATION | Public; attribution required |
| hydra-cybersecurity-attack-labs | UPSTREAM / EDUCATIONAL | Public; attribution required |
| red-hat-enterprise-linux-automation-with-ansible-rh294 | UPSTREAM / EDUCATIONAL | Public; attribution required |
| obsidian-developer-docs | UPSTREAM / DOCUMENTATION | Public; attribution required |
| netbeans-antora-site | UPSTREAM / DOCUMENTATION | Public; attribution required |
| wolframalpha-commandline | UPSTREAM / INTEGRATION | Public; attribution required |

### Review before final disposition

Repositories not clearly identifiable as Nexus-owned products or upstream dependencies should remain unchanged until provenance, license, contents, and disclosure status are reviewed. This includes experimental utilities and repositories whose origin is not established by this manifest.

## Contribution-back rule

Nexus modifications to upstream projects should not be represented as ownership of the upstream project. Prefer one of:

1. A Nexus-owned adapter/integration repository.
2. A clearly documented patch/fork with upstream attribution.
3. An upstream contribution through the original project's contribution process.
4. A Nexus product repository that consumes the upstream dependency.

Every material contribution should record upstream origin, license, Nexus changes, and destination.

## Public README requirement

Every public Nexus-facing repository should state:

- what the repository actually contains;
- whether it is Nexus-owned, a fork, or an integration;
- upstream projects and licenses where applicable;
- what has been verified to run;
- what remains experimental;
- how contributions are separated from upstream source.

## Administrative actions for Meta/GitHub

The connected GitHub integration can modify repository contents and development artifacts, but the available connection does not expose repository visibility, organization transfer, team administration, or repository-secret administration. Those administrative changes require an account administrator.

Do not perform blanket visibility changes. Apply the classifications above, then verify each repository before transfer or publication.

## Workflow

`inventory -> provenance -> classification -> IP/disclosure review -> visibility decision -> README -> tests -> security scan -> PR -> review -> merge -> release`

This manifest is the working source of truth until replaced by an organization-level registry.
