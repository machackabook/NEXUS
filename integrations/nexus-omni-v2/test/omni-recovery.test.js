import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { createHash } from "node:crypto";
import { OwnerRecoveryQueue, JsonFileRecoveryStore } from "../src/recovery-queue.js";
import { VisualFingerprintIndex, normalizeEmbedding } from "../src/visual-fingerprint.js";

const future = () => new Date(Date.now() + 60000).toISOString();
const job = (eventId = "event-00000001") => ({
  eventId, sourceNode: "node-a", ownerNode: "node-b", payload: { kind: "telemetry" }, expiresAt: future()
});

test("recovery queue survives restart from atomic JSON store", () => {
  const dir = mkdtempSync(join(tmpdir(), "nexus-queue-"));
  try {
    const store = new JsonFileRecoveryStore(join(dir, "queue.json"));
    const q1 = new OwnerRecoveryQueue({ deliver: async () => ({}), store });
    q1.enqueue(job());
    const q2 = new OwnerRecoveryQueue({ deliver: async () => ({}), store });
    assert.equal(q2.pending.has("event-00000001"), true);
    assert.equal(q2.enqueue(job()).duplicate, true);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test("interrupted in-flight delivery is restored for idempotent replay", async () => {
  const dir = mkdtempSync(join(tmpdir(), "nexus-replay-"));
  try {
    const store = new JsonFileRecoveryStore(join(dir, "queue.json"));
    const q1 = new OwnerRecoveryQueue({ deliver: async () => ({}), store });
    q1.enqueue(job());
    const item = q1.pending.get("event-00000001");
    item.state = "in_flight";
    item.attempts = 1;
    q1.store.save({ version: 1, pending: [...q1.pending], deadLetters: [], seen: [...q1.seen] });
    let replayed;
    const q2 = new OwnerRecoveryQueue({ deliver: async frame => {
      replayed = frame;
      return { acknowledged: true, destination_node: frame.destination_node, event_id: frame.event_id };
    }, store });
    assert.equal(q2.pending.get("event-00000001").state, "retry_wait");
    const result = await q2.dispatch("event-00000001");
    assert.equal(result.delivered, true);
    assert.equal(replayed.event_id, "event-00000001");
    assert.equal(replayed.attempt, 2);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test("same event cannot be dispatched concurrently and ACK must correlate", async () => {
  let release, calls = 0;
  const gate = new Promise(resolve => { release = resolve; });
  const q = new OwnerRecoveryQueue({ deliver: async frame => {
    calls++; await gate;
    return { acknowledged: true, destination_node: frame.destination_node, event_id: "other-event" };
  }});
  q.enqueue(job());
  const first = q.dispatch("event-00000001");
  const second = await q.dispatch("event-00000001");
  assert.equal(second.reason, "dispatch_in_progress");
  release();
  const result = await first;
  assert.equal(calls, 1);
  assert.equal(result.delivered, false);
  assert.equal(q.pending.get("event-00000001").state, "retry_wait");
});

test("typed-array embeddings are accepted and observation cache is bounded", async () => {
  const index = new VisualFingerprintIndex({ modelRunner: { embed: async () => new Float32Array([1,0,0,0,0,0,0,0]) }, maxObservations: 1 });
  assert.equal(normalizeEmbedding(new Float32Array([1,0,0,0,0,0,0,0])).length, 8);
  index.registerClass({ index: 1, label: "test", ownerNode: "node-b", embedding: [1,0,0,0,0,0,0,0] });
  await index.observe({ eventId: "event-00000001", ownerNode: "node-a", media: Buffer.from("one") });
  await index.observe({ eventId: "event-00000002", ownerNode: "node-a", media: Buffer.from("two") });
  assert.equal(index.observations.size, 1);
});

test("media digest is computed from the immutable inference snapshot", async () => {
  let unblock, captured;
  const gate = new Promise(resolve => { unblock = resolve; });
  const index = new VisualFingerprintIndex({ modelRunner: { embed: async media => {
    captured = Buffer.from(media); await gate; return [1,0,0,0,0,0,0,0];
  }}});
  const media = Buffer.from("original");
  const pending = index.observe({ eventId: "event-00000003", ownerNode: "node-a", media });
  media.fill(0);
  unblock();
  const result = await pending;
  assert.equal(result.media_digest, createHash("sha256").update(captured).digest("hex"));
});

test("enqueue snapshots mutable payload and enforces serialized byte limit", () => {
  const payload = { nested: { value: 1 } };
  const q = new OwnerRecoveryQueue({ deliver: async () => ({}), maxPayloadBytes: 64 });
  q.enqueue({ ...job("event-00000004"), payload });
  payload.nested.value = 9;
  assert.equal(q.pending.get("event-00000004").payload.nested.value, 1);
  assert.throws(() => q.enqueue({ ...job("event-00000005"), payload: { data: "x".repeat(100) } }), /payload_too_large/);
});

test("persistence failure rolls back enqueue and releases dispatch lock", async () => {
  let fail = false;
  const store = { load: () => null, save: () => { if (fail) throw new Error("disk_unavailable"); } };
  const q = new OwnerRecoveryQueue({ deliver: async frame => ({
    acknowledged: true, destination_node: frame.destination_node, event_id: frame.event_id
  }), store });
  q.enqueue(job("event-00000006"));
  fail = true;
  await assert.rejects(q.dispatch("event-00000006"), /disk_unavailable/);
  assert.equal(q.inFlight.has("event-00000006"), false);
  assert.equal(q.pending.get("event-00000006").state, "queued");
  fail = false;
  assert.equal((await q.dispatch("event-00000006")).delivered, true);
});

test("terminal pruning scans past pending IDs", () => {
  const q = new OwnerRecoveryQueue({ deliver: async () => ({}), maxTerminal: 2 });
  q.pending.set("event-pending01", { state: "queued" });
  q.seen.set("event-pending01", Date.now() + 60000);
  q.seen.set("event-done0001", Date.now() + 60000);
  q.seen.set("event-done0002", Date.now() + 60000);
  q.seen.set("event-done0003", Date.now() + 60000);
  q["#prune"]?.();
  // Trigger public pruning through enqueue; the oldest pending ID must not block removal.
  q.enqueue({ ...job("event-new00001"), payload: null });
  assert.equal(q.seen.has("event-done0001"), false);
  assert.equal(q.seen.has("event-pending01"), true);
});
