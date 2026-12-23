# GAIA NEXUS · Infinite City

Dependency-free static HTML5 canvas environment for the GAIA/NEXUS project federation.

Included: infinite spatial canvas with pan/zoom, districts, selectable citizens, Golden Atlas-inspired citizen blueprints, bounded local behavior, world ticks, branchable event timeline, JSON snapshot export, browser-local persistence, and optional Web Crypto SHA-256 event chaining.

Runtime boundary: this is a local simulation and visualization layer. It does not run an external LLM, create sentient beings, connect a live P2P mesh, provision an OS enclave from the browser, or claim remote attestation. The LLM gateway is NOT CONNECTED. Provider keys must never be placed in static JavaScript or GitHub Pages.

Browser event hashes are LOCAL_UNANCHORED. They are not signed ADAM receipts and are not tamper-proof against a user controlling browser storage. Production promotion requires a server-side signer, append-only ledger, authenticated identity, and independent verification.

Local run: python3 -m http.server 6080 --directory docs/city, then visit http://127.0.0.1:6080.

Existing project page integration: after publication, add a deferred script tag pointing to the published city/bridge.js before the closing body tag. The adapter adds a launcher and exposes window.NEXUS_CITY_LAUNCHER; it does not read host-page content or transmit page data.

GitHub Pages: workflow city-forge-pages.yml publishes docs after Pages is enabled in repository Settings → Pages → Build and deployment → GitHub Actions. This repository is currently private and Pages is not enabled; availability depends on plan and repository settings.

## Golden Atlas Forge source and execution boundary

The eight-role blueprint registry is pinned to the proposed Golden Atlas Forge branch commit c7e55c71dc71af234360b1def0a3b8b3b347b8ea. Golden Atlas Forge PR #5 adds the Python CitizenForge materializer and its unit suite; the PR CI run passed. The browser City Forge consumes the Forge-authored JSON blueprints and creates local preview records. It does not call the Python module, Gemini, or a remote agent service. The Python materializer itself is not yet deployed behind Nexus_Core.

The timeline keeps a bounded window of 500 local world snapshots. Scrubbing displays retained historical states; a branch fork restores the selected retained snapshot before advancing on the new branch. Older events without retained snapshots cannot be forked. This remains browser-local history, not a signed distributed time service.
