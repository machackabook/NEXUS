# SYNAPSE — Host Execution & Event Transport (HEXT)

Version: 1.0.0

SYNAPSE/HEXT is a loopback-first host execution and event-transport service for the NEXUS node. It is a constrained local agent, not a cloud-hosted command runner. GitHub Pages serves documentation and a static control-surface landing page only; it does not execute host commands.

## Components
- `synapse/runtime.py` — Python standard-library HTTP runtime, policy-gated argv execution, SQLite event ledger, patch proposal/approval/apply flow, and trigger dispatch.
- `system/policy.json` — explicit executable and argument allowlist.
- `tests/test_runtime.py` — local unit tests.
- `install-termux.sh` — Termux user-space installation and boot launcher.
- `docs/BUILD_TO_SPEC.md` — architecture, state machine, security boundaries, and acceptance gates.

## Safety boundary
This v1 is an implementation slice, not production-certified. It does not provide OS-level sandboxing, verified human identity, signed node identity, external ledger checkpoints, or Cloudflare federation. Do not expose the loopback service directly to the public internet. Keep the bearer token private. Review policy before enabling any command.

## Local verification
From this directory:

```sh
python -m py_compile synapse/runtime.py tests/test_runtime.py
python -m unittest discover -s tests -v
bash -n install-termux.sh
```

## Termux
Extract the release archive, then run `bash install-termux.sh`. The installer places the runtime under `$HOME/Æ`, creates a private token, and installs a Termux:Boot launcher. Device boot and live API integration still require verification on the target phone.

## State lifecycle
`DISCOVERED → PROPOSED → VALIDATED → REVIEW_REQUIRED → HUMAN_APPROVED → APPLIED → TESTED → ADAM_VERIFIED → PROMOTED`

No transition should be treated as production promotion without its corresponding evidence and ADAM proof gate.
