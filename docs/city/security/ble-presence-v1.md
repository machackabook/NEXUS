# GAIA NEXUS BLE Presence Authentication v1

Status: **PROTOCOL IMPLEMENTATION / HARDWARE ENROLLMENT REQUIRED**.

## Security meaning

BLE advertisement, RSSI, pairing, and proximity are presence hints. None is identity proof.
Authorization requires an enrolled Ed25519 device key to sign a fresh gateway challenge.
A successful exchange derives a short-lived 256-bit session key using ephemeral X25519 and HKDF-SHA-256.

## Message flow

1. Gateway generates a 32-byte cryptographically random nonce, challenge ID, issue/expiry times, and ephemeral X25519 key pair.
2. Gateway signs the canonical challenge with its Ed25519 identity key.
3. Device verifies the gateway signature against a pinned gateway public key.
4. Device generates a 32-byte nonce and ephemeral X25519 key pair; signs the full transcript with its enrolled Ed25519 private key.
5. Gateway resolves the device ID in its enrollment registry, verifies the signature, checks expiry, and consumes the challenge exactly once.
6. Both sides derive the same session key with X25519 + HKDF-SHA-256. The gateway signs a session receipt.
7. Session key is used only in memory and is erased when the lease expires or the peer is revoked.

## Cryptographic composition

- Device identity: Ed25519 key pair; private key remains in OS hardware-backed keystore when available.
- Gateway identity: Ed25519 key pair; private key remains in a server-side keystore.
- Fresh challenge: 32-byte nonce from a cryptographically secure RNG.
- Ephemeral key agreement: X25519 per handshake.
- KDF: HKDF-SHA-256, salt = SHA-256(gateway nonce || device nonce), 32-byte output.
- Session protection: AES-256-GCM at the transport adapter, with unique 96-bit IVs and authenticated sequence/session metadata.
- Replay defense: one-use challenge IDs, 15-second challenge TTL, transcript binding, and short session leases.
- Authorization: device ID + key registry + revocation state + policy; RSSI never grants access.

## Suggested GATT service contract

The GATT layer is a transport adapter and is not implemented by the Node reference module.

- Service: `4f4e4558-5553-4e45-5842-4c4556310001`
- Challenge characteristic (gateway → device, read/notify): `4f4e4558-5553-4e45-5842-4c4556310002`
- Response characteristic (device → gateway, write): `4f4e4558-5553-4e45-5842-4c4556310003`
- Session status (gateway → device, notify): `4f4e4558-5553-4e45-5842-4c4556310004`

Frame large messages with version, message type, sequence number, total length, and bounded fragments. Do not assume the default BLE ATT MTU can carry a complete JSON handshake in one packet. Enforce MTU-aware fragmentation, strict maximum frame sizes, and timeout cleanup.

## Runtime boundary

`services/presence/ble-auth.mjs` implements challenge signing, device proof verification, replay/expiry checks, and matching session-key derivation. It does **not** scan BLE radios, pair devices, provision hardware keys, or install a GATT service. Those steps require a native adapter and explicit enrollment on each physical device. The allowlist implementation is `services/presence/device-registry.mjs`: it accepts only Ed25519 public keys, requires an explicit `approvedBy` value, stores public metadata atomically with owner-only file permissions, checks the SHA-256 key fingerprint on lookup, and supports immediate revocation. Its JSON registry file must be stored outside the repository and backed up securely.

Do not treat BLE MAC addresses as stable identities. Do not use RSSI as an authentication factor. Do not silently auto-enroll devices. Require administrator approval, key fingerprint verification, and a recovery/revocation path.
