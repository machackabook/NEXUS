#!/usr/bin/env bash
# NEXUS storage-first, independent-device-safe. v6.0.0
set -Eeuo pipefail
umask 077
STATE="${XDG_STATE_HOME:-$HOME/.local/state}/nexus-storage"
mkdir -p "$STATE"
die(){ printf '[BLOCKED] %s\n' "$*" >&2; exit 1; }
say(){ printf '[NEXUS] %s\n' "$*"; }
environment(){
  if [[ "${PREFIX:-}" == *'/com.termux/'* || -n "${TERMUX_VERSION:-}" ]]; then
    printf 'Android Termux: NOT Crostini / ChromeOS whole disk\n'
  elif [[ -d /mnt/chromeos ]]; then printf 'Crostini Linux guest: NOT Android app storage\n'
  else printf 'Other Linux: verify physical host\n'; fi
}
audit(){
  environment
  df -hP "$HOME"
  df -iP "$HOME"
  du -sk "$HOME"/* "$HOME"/.[!.]* 2>/dev/null | sort -nr | head -n 20 || true
  for tool in rclone ssh findmnt lsblk restic; do
    if command -v "$tool" >/dev/null 2>&1; then say "$tool: available"; else say "$tool: absent"; fi
  done
  say 'No changes to partitions, mounts or installed packages.'
}
remote(){
  command -v rclone >/dev/null 2>&1 || die 'rclone missing; install from vetted source, then configure Google OAuth'
  R="${GAIA_RCLONE_CRYPT:-}"
  [[ "$R" =~ ^[a-zA-Z0-9_-]+:$ ]] || die "Set GAIA_RCLONE_CRYPT to an existing crypt remote, e.g. 'gaia_crypt:'"
  rclone listremotes | grep -Fxq "$R" || die 'Remote is not configured'
  rclone config show "${R%:}" 2>/dev/null | grep -Eq '^[[:space:]]*type[[:space:]]*=[[:space:]]*crypt[[:space:]]*$' || die 'Refusing plaintext remote'
  rclone lsd "$R" >/dev/null || die 'Encrypted remote unreachable'
}
backup(){
  remote
  dest="${R}chromebook-snapshots/$(uname -m)/$(date -u +%Y%m%dT%H%M%SZ)/home"
  cat > "$STATE/filters" <<'FILTER'
- /.cache/**
- /.config/rclone/**
- /.ssh/**
- /.gnupg/**
- /.aws/**
- /.kube/**
- /.git-credentials
- /**/node_modules/**
- /**/.venv/**
- /**/__pycache__/**
- /**/*.sock
FILTER
  say "Copying filtered HOME into a new encrypted snapshot: $dest"
  rclone copy "$HOME" "$dest" --filter-from "$STATE/filters" --transfers 2 --checkers 4 --retries 5 || die 'Cloud copy failed; never reformat'
  rclone check "$HOME" "$dest" --filter-from "$STATE/filters" --one-way --download || die 'Cloud verification failed; never reformat'
  printf 'destination=%s\nverified_utc=%s\n' "$dest" "$(date -u +%FT%TZ)" > "$STATE/last-verified.txt"
  say 'Cloud source match verified; independent restore test remains required.'
}
nas_init(){
  [[ "${GAIA_NAS_CONFIRM:-}" == 'I_AM_ON_THE_NAS_HOST' ]] || die 'Physical NAS host not confirmed'
  local mp="${GAIA_NAS_MOUNT:-/mnt/nexus-data}"
  [[ "$mp" == /* && "$mp" != / && "$mp" != /home && "$mp" != /mnt ]] || die 'Invalid NAS mountpoint'
  command -v findmnt >/dev/null 2>&1 || die 'findmnt required'
  [[ -d "$mp" && "$(realpath "$mp")" == "$mp" ]] || die 'Real NAS mountpoint required'
  local src
  src="$(findmnt -M "$mp" -no SOURCE 2>/dev/null)" || die 'Disk is not mounted at specified path'
  [[ "$src" == /dev/* || "$src" == UUID=* ]] || die 'Expected an independent block device'
  [[ -w "$mp" ]] || die 'NAS mount not writable as current user'
  local base="$mp/NEXUS-VAULT"
  for sub in inbox backups artifacts openwrt ledger exports restore-tests; do install -d -m 700 "$base/$sub"; done
  say "NAS storage directories prepared: $base (no listener enabled)"
}
case "${1:-audit}" in
  audit) audit ;;
  drive-check) remote; say 'Crypt remote authenticated; backup not yet verified' ;;
  backup) backup ;;
  nas-init) nas_init ;;
  *) die 'Options: audit | drive-check | backup | nas-init' ;;
esac
