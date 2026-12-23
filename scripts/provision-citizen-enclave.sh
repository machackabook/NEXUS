#!/usr/bin/env bash
set -euo pipefail
umask 077
if [[ $# -ne 1 ]]; then printf 'Usage: %s citizen-IDENTIFIER\n' "$0" >&2; exit 64; fi
ID="$1"
if [[ ! "$ID" =~ ^citizen-[a-zA-Z0-9][a-zA-Z0-9._-]{0,47}$ ]]; then echo 'Invalid citizen ID.' >&2; exit 64; fi
ROOT="$HOME/.nexus/enclaves"
MOUNTS="$ROOT/mounts"
mkdir -p "$ROOT" "$MOUNTS"
chmod 700 "$ROOT" "$MOUNTS"
MOUNT="$MOUNTS/$ID"
mkdir -p "$MOUNT"
chmod 700 "$MOUNT"
OS="$(uname -s)"
case "$OS" in
  Darwin)
    BUNDLE="$ROOT/$ID.sparsebundle"
    [[ ! -e "$BUNDLE" ]] || { printf 'Enclave already exists: %s\n' "$BUNDLE" >&2; exit 73; }
    command -v hdiutil >/dev/null || { echo 'hdiutil unavailable' >&2; exit 69; }
    echo 'Creating encrypted APFS sparsebundle. hdiutil will prompt for the passphrase.'
    hdiutil create -quiet -type SPARSEBUNDLE -size 512m -fs APFS -volname "$ID" -encryption AES-256 "$BUNDLE"
    hdiutil attach -quiet -mountpoint "$MOUNT" "$BUNDLE"
    ;;
  Linux)
    CIPHER="$ROOT/$ID.cipher"
    [[ ! -e "$CIPHER" ]] || { printf 'Enclave already exists: %s\n' "$CIPHER" >&2; exit 73; }
    command -v gocryptfs >/dev/null || { echo 'Install gocryptfs first; no plaintext fallback is permitted.' >&2; exit 69; }
    mkdir -m 700 "$CIPHER"
    echo 'Initializing gocryptfs. Enter a strong passphrase at the interactive prompt.'
    gocryptfs -init "$CIPHER"
    gocryptfs "$CIPHER" "$MOUNT"
    ;;
  *) printf 'Unsupported platform: %s. No unencrypted fallback is permitted.\n' "$OS" >&2; exit 69 ;;
esac
mkdir -p "$MOUNT/identity" "$MOUNT/memory" "$MOUNT/events" "$MOUNT/artifacts"
chmod -R go-rwx "$MOUNT"
printf 'Citizen enclave provisioned and mounted at %s\n' "$MOUNT"
printf 'Store no secrets in Git. Unmount when finished.\n'
if [[ "$OS" == Linux ]]; then printf 'Unmount: fusermount3 -u %q\n' "$MOUNT"; else printf 'Unmount: hdiutil detach %q\n' "$MOUNT"; fi
