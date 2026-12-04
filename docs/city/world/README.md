# ◈ NEXUS WORLD — GAIA City

A browser-based 3D world-building slice extending City Forge. It combines a Babylon.js scene runtime, Mandelbrot-derived procedural substrate (from the parent City Forge environment), OpenStreetMap vector geometry, Plus Code location identity, and Golden Atlas Forge citizen blueprints.

## Run

Serve the repository's `docs` directory over HTTP (not file://):

```bash
python3 -m http.server 6080 --directory docs
```

Open `http://127.0.0.1:6080/city/world/`.

The 3D engine currently loads Babylon.js from its official CDN. Network access is required for the engine library and live OSM geocoding/Overpass queries. A later offline package build should pin and vendor an audited engine version.

## Current vertical slice

- First-person 3D camera, keyboard movement, mouse-look, vertical movement, lighting and day/night.
- Quality tiers: pixelated low-resolution mode, 1080p target and 4K target. Actual resolution is hardware-limited; the UI does not promise 4K output on incapable devices.
- Search a place, geocode it with Nominatim, query a bounded 1 km area from Overpass, and generate simple road/building geometry from OSM vector ways.
- Generate standard 10-digit Plus Codes locally from WGS84 coordinates.
- Forge local citizen preview entities from Golden Atlas Forge's versioned JSON blueprint registry.
- Run a small local world-director command interpreter, export a world snapshot, and inspect OSM feature counts.
- No resident names, household census identities, individual-level demographic profiles, or private person records are ingested.

## Geographic fidelity and data provenance

OSM geometry is the source for the current map-derived streets and buildings. The app uses Nominatim and public Overpass endpoints with a small bounded query; these public services have usage policies and are not intended for high-volume production workloads. Production ingestion should use a licensed regional extract or a managed provider, a cache policy appropriate to that source, provenance metadata, and ODbL compliance.

OSM data is © OpenStreetMap contributors and licensed under the Open Database License (ODbL). Keep visible attribution and comply with ODbL when distributing an adapted database. See https://www.openstreetmap.org/copyright.

Google Maps / Google Earth imagery and derived data are not scraped, bulk-downloaded, digitized into building models, or used to train the world model. Any future Google imagery integration must remain inside the authorized Google service and comply with its current terms. Use independently licensed aerial imagery/elevation sources for offline 3D reconstruction.

Every OSM way/building with geometry receives a locally computed Plus Code in the exported feature record. The optional public feature profile uses only available OSM tags such as feature class, public name, and address tags. Plus Codes are location-cell identifiers. They do not establish who lives at a location, ownership, occupancy, or a person's identity. A 10-digit code is approximately a 14 m cell at the equator; it is not a cadastral parcel identifier.

### Census and demographic context

The intended demographic overlay is the U.S. Census Bureau's 2020–2024 ACS 5-year estimates, joined only at supported census geographies such as block groups or tracts. The Bureau reports that selected detailed tables reach block-group level; profiles are tract-level. These are statistical estimates for geographic areas, not house-by-house household rosters. The current API requires an API key, and the Census Geocoder documentation says browser CORS is not supported for its geographies endpoint. Therefore the browser does not call Census directly: a later server-side Nexus data gateway must hold the key, map coordinates to census geography, return only aggregate statistics and uncertainty/margin-of-error metadata, and keep that data clearly labeled by geography and vintage. See https://www.census.gov/data/developers/data-sets/acs-5year/2024.html and https://geocoding.geo.census.gov/geocoder/Geocoding_Services_API.html.

## Engine architecture and production path

```text
Reality Data (OSM / licensed terrain / approved imagery)
                 |
          Geo Ingestion
     validation + provenance + ODbL
                 |
          Spatial Registry
  WGS84 / Plus Code / OSM feature IDs
                 |
          World Runtime (Babylon.js)
 terrain + roads + buildings + physics + LOD + audio
                 |
      Golden Army / Citizen Forge
 blueprint -> agent identity -> policy -> enclave
                 |
       World Model / AI Director
 server-side model adapter, tools, policy gates
                 |
     Multiplayer Session Authority
 WebSocket rooms, signed events, persistence
                 |
     ADAM Observe -> Propose -> Validate -> Promote
```

### Not yet implemented / not production verified

- Authoritative multiplayer server, matchmaking, shard/region orchestration, persistence and anti-cheat.
- Server-side Gemini / Project Genie / world-model provider adapter. No model API key belongs in browser code. The current prompt box is explicitly a local command interpreter, not live model inference.
- Physics-backed rigid-body gameplay, animation rigs, navigation meshes, pathfinding and collision-aware NPC behavior.
- Streaming vector-tile pipeline, regional extract import, cache/queue, rate-limit handling and robust polygon triangulation.
- Authenticated BLE session -> player/citizen permissions integration; the protocol core exists in `services/presence`, but physical GATT deployment is not complete.
- Production citizen enclaves, memory retrieval, tool sandbox, audit signing and ADAM promotion gates.

## Trust and safety

- Citizens are software agents, not replicas of real residents.
- Public building and road records may be represented as geographic features; private household or person identities are excluded.
- No automated inference of residents, household composition, schedules, vulnerabilities or private behavior.
- No public data profile is attached to a real person. Public organization/place records may be added as separate sourced entities with license and freshness metadata.
- Browser-local state is untrusted. Production permissions, identity, memory and event history must be server-authoritative and signed.
- AI agents may propose world changes; consequential actions require explicit policy authorization and human approval.

State: **PROTOTYPE / PROPOSED**. This is a playable 3D vertical slice, not yet a complete MMORPG or a production-grade Unreal/Unity replacement.
