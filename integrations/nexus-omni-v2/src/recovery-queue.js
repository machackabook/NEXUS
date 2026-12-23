import { randomUUID } from "node:crypto";
import { readFileSync, writeFileSync, renameSync, mkdirSync, openSync, fsyncSync, closeSync, unlinkSync } from "node:fs";
import { dirname } from "node:path";

/** Atomic local JSON snapshot store. Use a transactional DB adapter for multi-process writers. */
export class JsonFileRecoveryStore {
  constructor(path) {
    if (typeof path !== "string" || !path.trim()) throw new TypeError("store_path_required");
    this.path = path;
  }
  load() {
    try { return JSON.parse(readFileSync(this.path, "utf8")); }
    catch (error) { if (error.code === "ENOENT") return null; throw error; }
  }
  save(snapshot) {
    const dir = dirname(this.path);
    mkdirSync(dir, { recursive: true, mode: 0o700 });
    const tmp = this.path + "." + process.pid + "." + randomUUID() + ".tmp";
    let fd;
    try {
      fd = openSync(tmp, "wx", 0o600);
      writeFileSync(fd, JSON.stringify(snapshot));
      fsyncSync(fd);
      closeSync(fd); fd = undefined;
      renameSync(tmp, this.path);
      const dirFd = openSync(dir, "r");
      try { fsyncSync(dirFd); } finally { closeSync(dirFd); }
    } catch (error) {
      if (fd !== undefined) closeSync(fd);
      try { unlinkSync(tmp); } catch (cleanupError) { if (cleanupError.code !== "ENOENT") error.cleanupError = cleanupError.message; }
      throw error;
    }
  }
}

export class OwnerRecoveryQueue {
  constructor({ deliver, store = null, maxAttempts = 5, retryBaseMs = 1000,
    maxPending = 10000, maxTerminal = 20000, maxPayloadBytes = 256 * 1024, dedupeTtlMs = 7 * 86400000 } = {}) {
    if (typeof deliver !== "function") throw new TypeError("deliver_callback_required");
    if (store && (typeof store.load !== "function" || typeof store.save !== "function"))
      throw new TypeError("store_must_implement_sync_load_save");
    for (const [name, value] of Object.entries({ maxAttempts, maxPending, maxTerminal, maxPayloadBytes, dedupeTtlMs })) {
      if (!Number.isSafeInteger(value) || value < 1) throw new RangeError("invalid_" + name);
    }
    if (!Number.isFinite(retryBaseMs) || retryBaseMs < 1) throw new RangeError("invalid_retryBaseMs");
    this.deliver = deliver; this.store = store; this.maxAttempts = maxAttempts;
    this.retryBaseMs = retryBaseMs; this.maxPending = maxPending;
    this.maxTerminal = maxTerminal; this.dedupeTtlMs = dedupeTtlMs;
    this.pending = new Map(); this.deadLetters = []; this.seen = new Map();
    this.inFlight = new Set();
    const saved = store?.load();
    if (saved) {
      if (saved.version !== 1 || !Array.isArray(saved.pending) ||
          !Array.isArray(saved.deadLetters) || !Array.isArray(saved.seen))
        throw new TypeError("invalid_recovery_snapshot");
      this.pending = new Map(saved.pending);
      this.deadLetters = saved.deadLetters;
      this.seen = new Map(saved.seen);
      // A process can die after delivery but before persisting the ACK. Replay with the
      // same event_id; receivers must make that operation idempotent.
      for (const item of this.pending.values()) {
        if (item.state === "in_flight") {
          item.state = "retry_wait";
          item.next_retry_at = new Date().toISOString();
          item.last_error = "process_interrupted_during_delivery";
        }
      }
    }
    this.#prune();
    if (saved) this.#persist();
  }
  #snapshot() {
    return { version: 1, pending: [...this.pending], deadLetters: this.deadLetters, seen: [...this.seen] };
  }
  #persist() { this.store?.save(this.#snapshot()); }
  #prune(now = Date.now()) {
    for (const [id, until] of this.seen)
      if (until <= now && !this.pending.has(id)) this.seen.delete(id);
    while (this.seen.size > this.maxTerminal) {
      const oldest = this.seen.keys().next().value;
      if (this.pending.has(oldest)) break;
      this.seen.delete(oldest);
    }
    if (this.deadLetters.length > this.maxTerminal)
      this.deadLetters.splice(0, this.deadLetters.length - this.maxTerminal);
  }
  enqueue({ eventId = randomUUID(), sourceNode, ownerNode, payload, expiresAt }) {
    this.#prune();
    if (typeof eventId !== "string" || !/^[a-zA-Z0-9._:-]{8,128}$/.test(eventId))
      throw new TypeError("invalid_event_id");
    if (this.seen.has(eventId) || this.pending.has(eventId))
      return { accepted: false, duplicate: true, event_id: eventId };
    if (this.pending.size >= this.maxPending) throw new Error("recovery_queue_full");
    const valid = s => typeof s === "string" && /^[a-zA-Z0-9._:-]{1,96}$/.test(s);
    if (!valid(sourceNode) || !valid(ownerNode)) throw new TypeError("registered_node_ids_required");
    const expiry = Date.parse(expiresAt);
    if (!Number.isFinite(expiry) || expiry <= Date.now()) throw new TypeError("valid_future_expiry_required");
    this.pending.set(eventId, { event_id: eventId, source_node: sourceNode, owner_node: ownerNode,
      payload, expires_at: new Date(expiry).toISOString(), attempts: 0, state: "queued" });
    this.seen.set(eventId, Date.now() + this.dedupeTtlMs);
    this.#persist();
    return { accepted: true, event_id: eventId, state: "queued" };
  }
  async dispatch(eventId) {
    if (this.inFlight.has(eventId))
      return { delivered: false, event_id: eventId, reason: "dispatch_in_progress" };
    const item = this.pending.get(eventId);
    if (!item) return { delivered: false, reason: "not_found" };
    const dead = reason => {
      item.state = "dead_letter"; item.dead_letter_reason = reason;
      this.pending.delete(eventId); this.deadLetters.push(item); this.#prune(); this.#persist();
      return { delivered: false, event_id: eventId, state: "dead_letter", reason };
    };
    if (Date.parse(item.expires_at) <= Date.now()) return dead("expired");
    if (item.attempts >= this.maxAttempts) return dead("attempt_limit");
    if (item.next_retry_at && Date.parse(item.next_retry_at) > Date.now())
      return { delivered: false, event_id: eventId, reason: "retry_not_due", next_retry_at: item.next_retry_at };
    this.inFlight.add(eventId); item.state = "in_flight"; item.attempts++; this.#persist();
    try {
      const ack = await this.deliver({ event_id: item.event_id, destination_node: item.owner_node,
        source_node: item.source_node, payload: item.payload, attempt: item.attempts, require_ack: true });
      if (!ack || ack.acknowledged !== true || ack.destination_node !== item.owner_node ||
          ack.event_id !== item.event_id) throw new Error("owner_acknowledgement_mismatch");
      this.pending.delete(eventId); this.#prune(); this.#persist();
      return { delivered: true, event_id: eventId, owner_node: item.owner_node, attempts: item.attempts };
    } catch (error) {
      item.state = "retry_wait"; item.last_error = String(error?.message || "delivery_failed").slice(0, 160);
      item.next_retry_at = new Date(Date.now() + this.retryBaseMs * 2 ** (item.attempts - 1)).toISOString();
      this.#persist();
      return { delivered: false, event_id: eventId, attempts: item.attempts, next_retry_at: item.next_retry_at };
    } finally { this.inFlight.delete(eventId); }
  }
}
