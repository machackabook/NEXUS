#!/usr/bin/env bash
# Read-only version inventory. Never prints environment values or contacts APIs.
set -u
set -o pipefail

first_line() {
  local output
  if output="$("$@" 2>/dev/null | head -n 1)"; then
    output="${output//$'\\r'/}"
    printf '%s' "${output:0:180}"
  else
    printf '%s' 'unavailable'
  fi
}

check_command() {
  local label="$1" command_name="$2"
  shift 2
  if command -v "$command_name" >/dev/null 2>&1; then
    printf '%-22s %s\\n' "$label" "$(first_line "$@")"
  else
    printf '%-22s %s\\n' "$label" "not installed / not on PATH"
  fi
}

printf '%s\\n' 'NEXUS Runtime Inventory — READ ONLY'
printf 'UTC timestamp         %s\\n' "$(date -u '+%Y-%m-%dT%H:%M:%SZ' 2>/dev/null || printf 'unavailable')"
printf 'Host kernel           %s\\n' "$(uname -sr 2>/dev/null || printf 'unavailable')"
printf 'Architecture          %s\\n' "$(uname -m 2>/dev/null || printf 'unavailable')"

printf '\\n%s\\n' 'Runtime versions'
check_command 'Bash' bash bash --version
check_command 'Python' python3 python3 --version
check_command 'Node.js' node node --version
check_command 'npm' npm npm --version
check_command 'Gemini CLI' gemini gemini --version
check_command 'Ollama' ollama ollama --version

printf '\\n%s\\n' 'Termux indicators'
if [[ -n "${PREFIX-}" && "$PREFIX" == *com.termux* ]]; then
  printf '%-22s %s\\n' 'Termux environment' 'detected'
else
  printf '%-22s %s\\n' 'Termux environment' 'not detected'
fi
for command_name in termux-battery-status termux-notification; do
  if command -v "$command_name" >/dev/null 2>&1; then
    printf '%-22s %s\\n' "$command_name" 'CLI present; companion-app/API operation not verified'
  else
    printf '%-22s %s\\n' "$command_name" 'CLI unavailable'
  fi
done
if [[ -d "${HOME-}/.termux/boot" ]]; then
  printf '%-22s %s\\n' 'Termux:Boot folder' 'present; app installation and boot execution not verified'
else
  printf '%-22s %s\\n' 'Termux:Boot folder' 'absent'
fi

printf '\\n%s\\n' 'Gemini API credential presence (values never displayed)'
if [[ -n "${GEMINI_API_KEY-}" || -n "${GOOGLE_API_KEY-}" ]]; then
  printf '%-22s %s\\n' 'API key variable' 'present (not validated)'
else
  printf '%-22s %s\\n' 'API key variable' 'not present in this process'
fi

printf '\\n%s\\n' 'Limits'
printf '%s\\n' '- No network requests or API calls were made.'
printf '%s\\n' '- CLI presence does not prove service health or model/API compatibility.'
printf '%s\\n' '- Termux CLI presence does not prove the Android companion app is paired.'
printf '%s\\n' '- Termux:Boot directory presence does not prove boot-time execution.'
printf '%s\\n' '- This report contains versions and presence indicators only; no secret values.'
