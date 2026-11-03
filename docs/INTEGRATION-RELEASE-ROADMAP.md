# NEXUS / GAIA Integration Release Roadmap

## Purpose

This release hardens the existing Covenant integration and creates one reviewable CI path. It does not claim every historical GAIA/NEXUS prototype is integrated or operational.

## Pipeline

\`PR / push -> checkout -> Python syntax -> environment preflight -> Covenant unit tests -> deny-boundary smoke -> secret-pattern guard -> human review\`

Workflow: [Covenant Smoke](https://github.com/machackabook/NEXUS/actions/workflows/covenant-smoke.yml)

## Included

- Deny-by-default financial policy with zero transaction and daily limits.
- Provider-neutral adapter whose execution method is unconditionally blocked.
- Proposal shape and zero-limit validation.
- Local JSONL hash-chain verification that fails closed on malformed/tampered records.
- Redaction tests for sensitive dictionary keys.
- Shell/environment checks that preserve nonzero failure status.
- CI with read-only repository permissions and a five-minute timeout.
- Documentation separating CI evidence from device and production evidence.
- Read-only runtime inventory script for Bash, Python, Node/npm, Gemini CLI, Ollama, Termux CLI indicators, and API-key variable presence. It never prints key values or makes network requests.

## Not included / not verified

- Gemini CLI, Gemini API, Ollama, Node.js, Termux API, or Termux:Boot compatibility on a physical device.
- Financial provider connection, account access, transactions, webhooks, or money movement.
- Router, Tailscale, DNS, firewall, or network changes.
- Installation, upgrades, permissions changes, background services, or boot persistence on Android/Windows/Chromebook.
- Experimental HTML, APK, quine, self-replication, or remote-control prototypes.

## Evidence states

| Gate | Evidence | Permitted conclusion |
|---|---|---|
| DISCOVER / OBSERVE | Repository source and workflow metadata | Inventory only |
| ORCHBENCH | Static checks and unit tests | Source/CI validation |
| LIVE_EXECUTION | Dated output from the named physical host | Host-specific runtime evidence |
| ADAM_PROOF_GATES | Reproducible receipts, hashes, consent and rollback checks | Gate decision |
| PRODUCTION_VERIFIED | All required live gates pass | Production status may be considered |
| ARCHBENCHSHOP | Approved promotion record | Release/promotion |

## Local verification

\`\`\`bash
bash scripts/nexus-runtime-audit.sh
bash scripts/nexus-smoke.sh
\`\`\`

The runtime inventory is read-only and reports versions/presence indicators only. It does not establish service health, API model compatibility, Termux companion-app pairing, or boot execution.

## Change control

No auto-merge, device deployment, privilege escalation, secret rotation, or network mutation is configured. Any future installer must be separately reviewed, display planned changes, require explicit confirmation, support clean abort, and emit a redacted receipt.
