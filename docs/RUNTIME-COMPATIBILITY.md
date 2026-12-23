# Runtime Compatibility and Security Notes

**Review date:** 2026-11-02  
**Evidence class:** official upstream release/deprecation sources plus dated project-file review. Local installed versions remain unverified unless a dated device receipt is attached.

## Actionable findings

### 1. Legacy Gemini CLI setup instructions contain a stale Node.js recommendation

The uploaded Termux Gemini setup notes recommend Node.js 20 LTS. Node.js 20 reached end of life on 2026-03-24. Current supported LTS branches include Node.js 22, 24, and 26; Node.js 24.22.2 was published 2026-10-28. Prefer a supported LTS branch after checking the actual Node executable used by the Gemini CLI process. Do not install or switch versions as part of this audit.

**Bounded check:** run node --version, npm --version, command -v node, and command -v gemini in the same shell/environment that launches Gemini CLI. Done when the exact runtime path and version are recorded. If that runtime is Node 20, plan a controlled move to a supported LTS branch and rerun the CLI smoke test.

Sources:
- https://nodejs.org/en/about/previous-releases
- https://nodejs.org/en/blog/release

### 2. Legacy API-key storage instructions are unsafe

The uploaded Termux setup reads a base64-encoded key from ~/storage/gemini.md and allows a configurable GEMINI_API_URL. Base64 is encoding, not encryption; shared Android storage is not an appropriate secret store. A configurable endpoint also means a credential could be sent to an unintended service if the endpoint is not verified.

**Required handling:** treat this legacy key-file pattern as deprecated. Do not place API keys in shared storage, source files, logs, or copied reports. Use only an approved private secret-management mechanism and the official Google API endpoint. No key values were read or copied during this review.

**Bounded check:** inspect only whether the old key file exists and whether the configured endpoint is the official Google Generative Language API host; do not print file contents or environment values. Done when the result is recorded as present/absent and official/unverified, with no secret material captured.

### 3. Gemini API model identifiers need a compatibility review

The uploaded Omni Nexus Prime HTML hardcodes:
- Text model: gemini-3-flash-preview
- Image model: gemini-3.1-flash-lite-image

The official Gemini deprecation table lists gemini-3-flash-preview with gemini-3.6-flash as its recommended replacement. The table does not give it a shutdown date in the current listing. The image model is not shown as scheduled for shutdown in that table.

Voice/TTS is part of the wider project, but the reviewed HTML did not contain a TTS model identifier. The current official deprecation table lists gemini-3.1-flash-tts-preview with an earliest shutdown date of 2026-11-17, recommending gemini-3.8-flash-tts or gemini-3.8-flash-lite-tts.

**Bounded check:** inspect the active model configuration and deployed build metadata for the exact TTS model ID. Done when the active ID is confirmed. If it is gemini-3.1-flash-tts-preview, schedule migration and a text-to-audio regression test before 2026-11-17. Do not change model IDs automatically.

Sources:
- https://ai.google.dev/gemini-api/docs/deprecations
- https://ai.google.dev/gemini-api/docs/models/gemini-3.1-flash-tts-preview

## Current upstream reference points

These are upstream references, not installed-device facts:

| Component | Official reference observed | Local status |
|---|---|---|
| Gemini CLI | Stable v0.66.0, 2026-10-27; 0.67.0 preview/nightly is pre-release | Installed version unknown |
| Termux app | v0.118.3 | Historical Samsung A15 record says v0.118.3; refresh receipt required |
| Termux:API | v0.53.0 | App/package pairing and installed version unverified |
| Termux:Boot | v0.8.1 | Installed version and boot execution unverified |
| Node.js | v24.22.2 LTS, 2026-10-28; v20 EOL | Multiple historical environments; current runtime unknown |
| Ollama | v0.40.13, 2026-10-28 | Installed version unknown |
| Gemini API | Current deprecation table lists Gemini 3.8 family; model IDs must be checked individually | Active configuration not verified |

Termux:API requires the companion app and package to be compatible and signed from the same installation source. Presence of the CLI helper alone does not prove companion-app operation. A Termux:Boot directory alone does not prove that the add-on is installed or that scripts execute after reboot.

Sources:
- https://github.com/google-gemini/gemini-cli/releases
- https://github.com/termux/termux-app
- https://github.com/termux/termux-api/releases
- https://github.com/termux/termux-boot/releases
- https://nodejs.org/en/about/previous-releases
- https://github.com/ollama/ollama/releases

## Router advisory watch boundary

The NETGEAR R6080 hardware revision, installed firmware, packages, and active Tailscale host/routes remain unverified. The official OpenWrt device search result describes an 8 MiB flash device and an nmrpflash-based installation path, but the official wiki page itself returned an anti-bot challenge when opened; that retrieval failure is not evidence of support removal. No R6080 firmware profile or current ImmortalWrt image compatibility is asserted here.

Tailscale TS-2026-017 (2026-10-26) concerns Tailscale Serve's HTTP/2 mount context. Serve is not a verified or concretely planned feature in the supplied network scope, so it does not trigger an alert. Tailscale v1.104.5 (2026-11-02) includes reliability fixes; its Windows installer privilege-escalation fix explicitly says existing installations do not need reinstalling. No Windows Tailscale installation is verified, so no conditional exposure claim is made.

No router, firewall, DNS, route, or firmware changes were performed.
