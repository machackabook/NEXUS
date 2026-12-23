# Nexus Agent Operating Instructions

## Repository role

NEXUS is the private governance and control-plane root. Treat it as the source of truth for repository provenance, classification, IP/disclosure boundaries, and development workflow.

## Provenance

Never represent upstream or third-party code as Nexus-owned. Preserve original authorship, license, and repository identity. Record Nexus modifications as adapters, patches, integrations, or independently authored components.

## Visibility

Do not publish secrets, credentials, private network configuration, Enclave implementation details, unreleased invention material, or sensitive research.

## Change workflow

1. Inspect repository provenance and current state.
2. Classify the requested change.
3. Check for secrets and licensing implications.
4. Make the smallest coherent change.
5. Run available tests/builds.
6. Report what was actually verified.
7. Open a focused pull request; do not silently merge governance or security changes.

## Jules / Gemini coordination

Jules may be used as an asynchronous implementation agent against explicitly authorized GitHub repositories. Gemini/Gemini CLI may be used for issue analysis and task selection. Agent-generated changes must remain reviewable through Git branches and pull requests.

## Security

Fail closed where authentication or authorization is involved. Never place credentials in URLs, broadcast payloads, client bundles, logs, or documentation examples.
