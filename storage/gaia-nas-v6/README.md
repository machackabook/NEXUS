# GAIA NEXUS — Storage-first Chromebook/NAS, v6.0.0

## Mission and hard stops

Make the Chromebook a **thin storage client**: retain the minimum ChromeOS + Android/Crostini filesystem necessary to boot and execute; redirect user documents, downloads, large artifacts, backups and project working copies to Google Drive and an independent NAS. The Chromebook **cannot be literally storage-less**. No factory reset, Crostini removal, partition changes, OpenWrt reflash or NAS disk format until recovery evidence is complete.

This branch is a non-destructive storage bootstrap. **No actual Chromebook disk or Optiplex disk has been accessed by ChatGPT; no network service is claimed running.**

## Confirmed connected cloud folder candidates — no folders created and no files moved

- Nexus Generation Drive: `nngp_nas` (folder ID `1GCTY7lFeKDwCrwtQ1hnxKwdfAeyEBjy2`).
- machackabook Drive: `NexusVault` (folder ID `1q3W5KRIGGSTZWEwIyXdEXDrXfaF6P9rA`).

Nine Drive accounts are connected. The destination must be explicitly selected before any cloud write. Never distribute Drive OAuth credentials or crypt keys in GitHub or public HTML.

## Storage layers

```text
Chromebook ChromeOS/Android/Termux (OS local; user files primarily cloud)
          │                ├─ChromeOS Files → Google Drive streamed
          │                └─Crostini penguin → selective verified backups
          │                                      │
          ├─ Drive crypt remote <────── backups ←┘
          ├─ Dell Optiplex physical NAS: independent mounted disk, SFTP
          ├─ Google Drive: offsite encrypted copy
          └─ GitHub: source, lockfiles, SBOM and manifests (not file payloads)
```

ChromeOS Files can change default download folder in Chrome Settings > Downloads > Change. Disable bulk offline pinning for large Drive content. ChromeOS Linux backup/restore exports a `.tini` archive; this must be backed up separately, and a real restore tested. Android Termux app storage, Crostini Linux home, and ChromeOS downloads are **three different sandboxes**. Commands in Termux cannot audit the entire Chromebook storage.

## Remote-connector architecture

Proprietary **Cryptic Communications** connector design: local-only loopback pairing → short-lived scoped capability → explicitly approved remote transport over verified TLS or existing SSH forwarding → NAS storage broker with root-path allowlist and auditable read/write APIs. Client IDs are not passwords; no unauthenticated WebSocket, no forward-exposed Drive OAuth config, no automatic reverse shell, no wildcard WAN listener. Maintain per-operation provenance in the ADAM ledger; destructive operations require an additional confirmation and verified backup.

## Operational gates

DISCOVER → OBSERVE → NORMALIZE → CLASSIFY → VERIFY → FINGERPRINT → LOOKUP_REMEDY → APPLY_REMEDY → REVERIFY.

Before reformatting:
1. Identify whether audit runs in ChromeOS Crostini, Android Termux, or intended NAS Linux host.
2. Verify cloud account and available free storage/quota. Confirm Drive folder ownership and intended sharing policy.
3. Configure an encrypted rclone crypt remote; store encryption password/salt and Google recovery outside Chromebook.
4. Copy source files without deleting anything at destination; validate downloaded checksums.
5. Export Crostini `.tini` via ChromeOS Settings > Developers > Linux > Backup & restore, save copy to Drive/NAS.
6. Preserve Android/Termux app data separately via supported backups (SAF scope, profile permissions) where relevant.
7. Bring an independent **physical** NAS disk online; verify exact mountpoint is not Chromebook's root disk.
8. Authenticate to NAS with SSH host-key verification; test upload/read/restore of an actual file.
9. Document restores and two independent copies before any OpenWrt imaging or OS reformat.

## Immediate safe action

Download the separately generated `NEXUS_STORAGE_FIRST_v6.0.0.sh` from the ChatGPT conversation. In Chromebook Linux penguin, run:

```bash
bash NEXUS_STORAGE_FIRST_v6.0.0.sh audit
```

Its `backup` command only works after user-supplied encrypted rclone OAuth configuration. Its `nas-init` command requires a mounted independent physical disk and an explicit confirmation variable. Neither is silently attempted. Android Termux audits only its own sandbox; use the penguin terminal for Crostini storage.

## OpenWrt later — not now

Identify the router exact hardware revision and capture current OpenWrt config (`sysupgrade -b` over authorized SSH). Only download a firmware image for the *verified* hardware. Compare official SHA256 and target compatibility and test the image before writing. No force-flash on inference.
