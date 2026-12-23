# NEXUS OMNI Visual + Recovery Integration v2.0.0

This branch adds a 127-slot metadata fingerprint catalog, normalized embedding comparison, an explicit neural-model adapter contract, and bounded owner-directed application-event recovery.

## 127 fingerprint classes
Stable IDs are NOMI-FP-001 through NOMI-FP-127. These are application metadata classes, not IP addresses and not a mandate to monitor the entire 127.0.0.0/8 loopback range.

## Neural model status
No weights or ONNX runtime are bundled. Supply a real modelRunner implementing embed(media, mediaType) and return a finite 8–16,384 dimensional vector. Without that adapter, the index refuses inference. Similarity scores are not identity or authorization proofs.

## Recovery
Events carry an explicit source node, registered owner node, event ID, and expiry. Delivery requires an acknowledgement from the intended owner. Duplicate IDs are rejected, retries are bounded, and expired/exhausted events enter a dead-letter collection. This recovers application events observed at authorized endpoints; it cannot recreate packets discarded upstream.

## Network roles
- Tailscale: private authenticated node-to-node delivery.
- Cloudflare: authenticated public ingress and durable coordination/queueing.
- IRC: presence, rendezvous, notices, and correlation IDs only.
- SYNAPSE/HEXT: policy-gated routing.
- ADAM: independent authorization/evidence gates.
- ANIMA: historical continuity.

Keep network listeners loopback-bound by default. A LAN/public bind requires authenticated node enrollment, source allowlists, firewall policy, and protected transport. No promiscuous capture, TLS interception, shell-command transport, or arbitrary third-party packet redirection is included.

The full local v2 package and tests are delivered separately as NEXUS-OMNI-PINEAPPLE-v2.0.0.zip.
