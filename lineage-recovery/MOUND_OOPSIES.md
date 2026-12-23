# MOUND-OOPSIES: engineering risk ledger
**The exact historical nickname is unverified.** Current user recalled "moundoopsies" or similar. This heading is provisional and is not attributed to an earlier ChatGPT chat until dated original text is recovered.

| ID | Evidence | Pitfall | Required verification/remedy |
|---|---|---|---|
| M-001 | Connected GitHub | Nexus_Core and Welcome-Sentience are public despite prior private-core intent | Visibility and commit-history scan, no unilateral repo privacy changes |
| M-002 | Connected GitHub | Visualizer stamp/env-check and Cryptic audit failures; Enclave workflow startup_failure | Inspect workflow source, repair + green run URLs |
| M-003 | Local archive | the-scribe-of-nexus (1).zip has invalid ZIP structure | Locate valid original / preserve SHA |
| M-004 | Local code | Server.js invokes npm install / npx at startup | Make installation opt-in and pinned |
| M-005 | Local code | Weaviate-Transform.js logs "would upsert", no actual upsert | Upsert + query readback |
| M-006 | Local code | sovereign_nexus_overclockit.html random throughput/entropy telemetry | Disclose generated status and implement probes |
| M-007 | Local HTML | CDN Tailwind/Three.js/fonts in claimed self-contained interfaces | Offline verification with vendored pinned assets |
| M-008 | 2025 manual | Scribe Tier 5 Complete is historical claim | Rebuild/measure current state |
| M-009 | 2025 manual | .env.local and gemini_keys_backup.env appear in documented paths | Secret audit before publication |
| M-010 | NEP-2.0 | https://www.192.168.1.254 invalid gateway notation and cross-OS APFS mount assumptions | Correct endpoint + live mount security test |
| M-011 | historical setup | gemini vs gmni/gm/gmn aliases collide with official CLI | Inspect command -V and explicit provider mappings |
| M-012 | NEXUS Genesis Log | Kernel/MDM compromise claim lacks raw evidence in that document | Forensic receipt and chain of custody required |
| M-013 | NEXUS README | HTML source stored as README.md | Preserve original, refactor documentation on PR |

A risk label is not an accusation of sabotage or malware. Disallow automatic promotion without real proof.
