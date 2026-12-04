# NEXUS World integration blueprint — TerraSphere + GeminIsland + City Forge

**Status:** integration design and location-policy module added to the draft PR. This is not a deployed identity provider, GPS ingestion service, or production location-sharing backend.

## Source audit

The two user-supplied archives were inspected.

### TerraSphere 3D — geospatial and social-presence source

Reusable foundations:
- Three.js globe/street scene and geographic coordinate transforms.
- Open Location Code (Plus Code) encoder/decoder in `src/utils/plusCodes.ts`.
- GPS breadcrumb and GPX export UI.
- Find My Hub and friend list presentation.
- Profile editor, exact/approximate/hidden privacy selector, spatial audio, elevation and offline region cache.
- Gemini server endpoint and map/sensor panels.

Important source caveats:
- `UserProfilePanel.tsx` currently creates new friend coordinates with `Math.random()`; this is demo behavior and must be replaced with server-verified account lookup and device-originated location updates.
- The privacy selector is a UI callback contract. It is not, by itself, an authorization boundary. Enforce disclosure in the server before any API response, WebSocket event, analytics export or storage query.
- GPS breadcrumb export contains precise latitude/longitude, timestamps, altitude and Plus Codes. Treat it as sensitive location history; require explicit export and retention controls.
- No production identity verification system was established by this source review.

### GeminIsland — world engine and multiplayer source

Reusable foundations:
- Three.js voxel world and character system.
- Character builder and appearance sanitization.
- Villagers, interactive games, vehicle physics, interiors and transit.
- World construction DSL, seed world, world store and AI world director.
- WebSocket multiplayer plus HTTP polling fallback.
- Gemini model integration through the server.

Important source caveats:
- Its signed visitor token is an anonymous visitor/session identifier, not a verified account identity.
- Its multiplayer hub sanitizes avatar poses and profiles, validates WebSocket origin and rate-limits message volume, but an avatar pose is not proof of a verified human identity or permission to disclose physical GPS.
- Existing session identity must be bound to a real authenticated account before it can authorize friend lists, invitations, private rooms or location sharing.
- The content policy is specific to the original island experience; evaluate and adapt policy deliberately rather than blindly inheriting its brand/political restrictions into NEXUS.

### NEXUS City Forge

Existing foundations:
- Mandelbrot-derived procedural spatial substrate.
- City district anchors and OSM building/road geometry.
- Shepard-tone audio adapter.
- BLE challenge-response protocol core and explicit public-key registry.
- ADAM proof gates.

## Unified runtime boundaries

```text
                  ACCOUNT / IDENTITY
        OIDC or passkey + verified account claims
                         |
              Account & Consent Authority
                         |
         accepted friend graph / block / revoke
                         |
       +-----------------+------------------+
       |                                    |
PHYSICAL PRESENCE                    VIRTUAL PRESENCE
GNSS fix + accuracy                  worldId / shard / room
device timestamp                     avatar pose / seat
explicit share grant                 explicit virtual-presence opt-in
       |                                    |
       +--------------+---------------------+
                      |
              LOCATION POLICY GATE
     friend relationship + verified accounts
     grant scope + expiry + freshness + accuracy
                      |
              DISCLOSURE PROJECTION
        hidden / approximate / exact / virtual
                      |
             MULTIPLAYER AUTHORITY
        authenticated WS / room membership
        server-authoritative pose and events
                      |
             SHARED WORLD RUNTIME
 TerraSphere geo + GeminIsland voxel + City Forge
 OSM / Plus Code / landmarks / transit / venues
                      |
            GOLDEN ARMY / CITIZEN FORGE
       agent blueprints, memory, tools, permissions
                      |
                ADAM PROOF GATES
          Observe -> Propose -> Validate -> Promote
```

## Account, identity and trust model

1. **Sign-up:** use a standards-based OIDC identity provider or passkeys (WebAuthn). Email/phone confirmation is an account recovery/contact signal, not proof of legal identity.
2. **Verification claim:** store the provider's stable subject ID and a minimal verification claim/status. Do not store identity-document images or raw biometric data in the game database. Stronger age/identity checks should be delegated to an appropriate provider and used only where a feature legally requires them.
3. **Account state:** `pending`, `verified`, `restricted`, `suspended`, `deleted`. Re-verification and appeal are audited.
4. **Friendship:** mutual invitation and acceptance; block and revoke are immediate. A friend relationship does not automatically grant GPS access.
5. **Device binding:** optional passkey/device key registration. BLE presence can provide a nearby-device proof after physical GATT deployment; RSSI, MAC address and Plus Code are not identity proof.
6. **Sessions:** short-lived server-issued access tokens, secure refresh, session revocation, CSRF protection for mutation endpoints, origin validation for WebSockets, rate limits and audit events.

## Location and Plus Code semantics

- GNSS provides a location estimate, accuracy radius, timestamp and source. Satellite navigation positioning is based on ranging/trilateration; Plus Code is a deterministic encoding of latitude/longitude into a geographic cell, not a second independent sensor and not "GPS triangulation".
- Preserve the raw fix only in a protected location store with a short retention policy. Derive a Plus Code at the requested precision for a permitted sharing operation.
- Exact sharing returns coordinates and a high-precision Plus Code only to an accepted, verified friend while the owner's explicit grant is active. It expires automatically and is subject to a freshness/accuracy threshold.
- Approximate sharing returns a coarse cell only; never include the exact coordinate, street address or high-precision Plus Code in the same response.
- Hidden returns no physical location.
- Virtual returns only a world/shard/district/room and game-space position. It does not imply physical location.
- A physical home anchor is private by default. Do not publish home addresses in searchable public profiles. Allow a user to select a public meeting point or share a one-time rendezvous token instead.
- A Plus Code identifies a geographic cell, not an occupant, property title, ownership, or proof of presence.

## User journeys

### A. Virtual park visit from home
1. User signs in and chooses "Appear virtually".
2. The client joins a public park shard and publishes only game-space pose.
3. Friends see the avatar in that virtual park if the user has enabled virtual presence.
4. No GPS permission, home address or physical Plus Code is required.

### B. Physical meetup
1. User chooses a public venue or meeting point from the geographic registry.
2. Server creates a short-lived rendezvous invitation with venue ID / temporary Plus Code.
3. Invited friends accept; the server projects each person's location only according to their separate grants.
4. Users may navigate to the venue in the virtual world or physically, at their own discretion.

### C. Global virtual appearance
1. User selects a destination shard (city, park, theater, plaza).
2. World gateway resolves its OSM/venue identity and game-space anchor.
3. Multiplayer authority assigns the avatar to that shard/room.
4. The server streams only authorized avatar state to room members.

### D. Virtual theater
- Venue record references a licensed venue/place and a game-world interior blueprint.
- Room membership and seats are server-authoritative.
- Voice uses a spatial audio room with consent/mute/block controls.
- Synchronized video is a future feature and must use a licensed media provider or user-authorized media source; do not proxy or rebroadcast copyrighted cinema content.

## Proposed core data records

- `Account`: internal account ID, identity-provider subject, verification status, age/feature eligibility flags, created/disabled timestamps.
- `Device`: device ID, owner account ID, public key, capabilities, revoked timestamp.
- `Friendship`: pair of account IDs, pending/accepted/blocked state, timestamps.
- `LocationGrant`: owner ID, viewer ID or friend-group ID, mode, scopes, consent timestamp, expiry, revoked timestamp.
- `PhysicalFix`: encrypted coordinates, Plus Code precision, accuracy, source, observedAt, expiresAt.
- `VirtualPresence`: world ID, shard, district, room, x/y/z, avatar ID, updatedAt.
- `Venue`: OSM/other source ID, public place metadata, coordinates, Plus Code, provenance, license, update timestamp.
- `Rendezvous`: creator, invited accounts, venue/temporary cell, expiry, acceptance state.
- `WorldShard`: geographic bounds, source data version, tile/LOD references, runtime state.

## Location projection module

`services/world/location-policy.mjs` implements a fail-closed server-side projection:
- accepted friend relationship required;
- both accounts must be marked verified;
- physical location requires explicit, unexpired, non-revoked owner consent;
- exact location requires a fresh fix with accuracy <= 100 m;
- poor-accuracy exact grants degrade to a coarse approximate cell;
- approximate output omits precise coordinates and Plus Code;
- virtual presence is a separate opt-in and carries game-space coordinates only;
- hidden is the default outcome.

The module is not yet wired into the current multiplayer hub or account database. Its tests are in `services/world/location-policy.test.mjs`.

## Integration sequence

1. **Source preservation and provenance:** retain TerraSphere and GeminIsland source archives as separate upstream components until license and dependency review is complete. No LICENSE file was found in either supplied archive; confirm ownership/redistribution rights before copying their source wholesale into a public repository.
2. **Identity foundation:** add account adapter, passkey/OIDC login, verification claim, session revocation and account deletion.
3. **Friend/consent authority:** server-backed mutual friend graph, blocks, grants, expiry and audit.
4. **Location gateway:** native browser/mobile permission flow, GNSS fixes, accuracy/freshness, encrypted short-lived storage and Plus Code derivation.
5. **Multiplayer binding:** bind GeminIsland's WS/HTTP session to authenticated account ID; use the location projection module before fan-out; separate physical and virtual presence channels.
6. **World runtime merge:** adapt TerraSphere geographic coordinates to GeminIsland voxel world transforms and City Forge Mandelbrot districts; maintain stable OSM/venue IDs and source provenance.
7. **Golden Army:** citizen blueprints become non-human game agents with sandboxed tools, scoped memory, auditable actions and no access to raw user location unless specifically authorized.
8. **Venues and theater:** public venue registry, indoor floor plans only where licensed, room/seat authority, spatial voice and licensed synchronized media.
9. **Production gates:** tests for authorization, replay, stale fixes, revocation, location leakage, account deletion, shard isolation and load. ADAM promotion only after evidence.

## Non-negotiable safety and reliability invariants

- No bulk household-resident enumeration, identity matching, or inferred occupancy.
- No public search by private home address or resident identity.
- Never use OSM tags, census statistics or Plus Codes to infer who lives at a building.
- Never expose exact GPS in room-wide broadcasts; use per-recipient projection.
- No location sharing without an explicit user grant, and no persistent tracking by default.
- A virtual teleport is not represented as physical movement.
- A location fix is telemetry, not identity authentication.
- AI agents cannot grant themselves access to a user's physical location.
- All sensitive location access is auditable, revocable and retention-limited.
