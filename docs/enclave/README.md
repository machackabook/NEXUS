# NEXUS Citizen Enclave Storage

Documentation only. Actual citizen memory, keys, credentials, embeddings, and encrypted volumes belong outside GitHub and outside the published Pages artifact.

macOS: encrypted APFS sparsebundle created with hdiutil; mount only for an authorized operation and detach afterward.
Debian/Crostini: gocryptfs encrypted directory or an approved encrypted volume. Sparsebundle is an Apple disk-image format, not the native Linux solution.
Android: app-private encrypted storage with Android Keystore/StrongBox only when hardware capability is verified.
Windows: user-scoped encrypted storage using an approved OS facility; do not claim TPM sealing without checking the device.

Linux/Crostini: install gocryptfs using the distribution package manager, then run bash scripts/provision-citizen-enclave.sh citizen-0001. The script prompts interactively. It creates cipher storage under ~/.nexus/enclaves/ and mounts plaintext only at a private mountpoint. Keep both paths outside any synced/public repository. Unmount with fusermount3 -u "$HOME/.nexus/enclaves/mounts/citizen-0001".

macOS: run the same script. It creates an encrypted sparsebundle and mounts it only for provisioning. Detach with hdiutil detach "$HOME/.nexus/enclaves/mounts/citizen-0001".

Security invariants: never commit mounted plaintext, encrypted bundle contents, passphrases, recovery keys, private memory, or raw identity documents. Never put a passphrase in a shell argument, environment variable, command history, or log. A bundle's existence does not prove integrity, hardware binding, or remote attestation. Each citizen gets a separate opaque storage ID and access policy. Backup and recovery must be tested before ENCLAVE_VERIFIED. Static Pages can show public manifests only; they cannot host private citizen memory.