import { createHash } from "node:crypto";
export const FINGERPRINT_CLASS_COUNT = 127;
export const MODEL_CONTRACT = "NEXUS.OMNI.VISION.EMBEDDING.v1";
const DEFAULT_CACHE_LIMIT = 2048;
export function fingerprintId(index) {
  if (!Number.isInteger(index) || index < 1 || index > FINGERPRINT_CLASS_COUNT) throw new RangeError("fingerprint_index_out_of_range");
  return `NOMI-FP-${String(index).padStart(3, "0")}`;
}
function vectorArray(values) {
  if (!(Array.isArray(values) || (ArrayBuffer.isView(values) && !(values instanceof DataView))))
    throw new TypeError("embedding_must_be_numeric_vector");
  return Array.from(values);
}
export function normalizeEmbedding(values) {
  const vector = vectorArray(values);
  if (vector.length < 8 || vector.length > 16384 || !vector.every(Number.isFinite)) throw new TypeError("invalid_embedding");
  const norm = Math.sqrt(vector.reduce((s, v) => s + v * v, 0));
  if (!Number.isFinite(norm) || norm === 0) throw new TypeError("zero_embedding");
  return vector.map(v => v / norm);
}
export function cosineSimilarity(left, right) {
  if (left.length !== right.length || left.length < 8) throw new TypeError("embedding_dimension_mismatch");
  const a = normalizeEmbedding(left), b = normalizeEmbedding(right);
  return a.reduce((s, v, i) => s + v * b[i], 0);
}
export class VisualFingerprintIndex {
  constructor({ modelRunner = null, threshold = 0.82, maxObservations = DEFAULT_CACHE_LIMIT } = {}) {
    if (!(threshold >= -1 && threshold <= 1)) throw new RangeError("invalid_similarity_threshold");
    if (!Number.isSafeInteger(maxObservations) || maxObservations < 1) throw new RangeError("invalid_cache_limit");
    this.modelRunner = modelRunner; this.threshold = threshold; this.maxObservations = maxObservations;
    this.classes = new Map(); this.observations = new Map(); this.inFlight = new Map();
  }
  registerClass({ index, label, ownerNode, embedding, model = MODEL_CONTRACT }) {
    const id = fingerprintId(index);
    if (typeof label !== "string" || !label.trim() || label.length > 120) throw new TypeError("invalid_label");
    if (typeof ownerNode !== "string" || !/^[a-zA-Z0-9._:-]{1,96}$/.test(ownerNode)) throw new TypeError("invalid_owner_node");
    if (model !== MODEL_CONTRACT) throw new TypeError("unsupported_model_contract");
    const vector = normalizeEmbedding(embedding);
    this.classes.set(id, { id, label: label.trim(), ownerNode, model, dimension: vector.length, embedding: vector });
    return { id, label: label.trim(), ownerNode, model, dimension: vector.length };
  }
  #remember(eventId, result) {
    this.observations.delete(eventId); this.observations.set(eventId, result);
    while (this.observations.size > this.maxObservations)
      this.observations.delete(this.observations.keys().next().value);
  }
  async observe({ eventId, ownerNode, media, mediaType = "image/*", metadata = {} }) {
    if (!this.modelRunner || typeof this.modelRunner.embed !== "function") throw new Error("vision_model_not_configured");
    if (typeof eventId !== "string" || !/^[a-zA-Z0-9._:-]{8,128}$/.test(eventId)) throw new TypeError("invalid_event_id");
    if (typeof ownerNode !== "string" || !/^[a-zA-Z0-9._:-]{1,96}$/.test(ownerNode)) throw new TypeError("invalid_owner_node");
    if (!(Buffer.isBuffer(media) || media instanceof Uint8Array) || media.byteLength > 20 * 1024 * 1024) throw new TypeError("invalid_media_payload");
    if (this.observations.has(eventId)) return { ...this.observations.get(eventId), duplicate: true };
    if (this.inFlight.has(eventId)) return { ...(await this.inFlight.get(eventId)), duplicate: true };
    const snapshot = Buffer.from(media);
    const work = (async () => {
      const digest = createHash("sha256").update(snapshot).digest("hex");
      const vector = normalizeEmbedding(await this.modelRunner.embed(snapshot, mediaType));
      const ranked = [...this.classes.values()].filter(c => c.dimension === vector.length).map(c => ({
        fingerprint_id: c.id, label: c.label, owner_node: c.ownerNode,
        similarity: cosineSimilarity(vector, c.embedding)
      })).sort((a, b) => b.similarity - a.similarity);
      const best = ranked[0] || null, safe = {};
      for (const k of ["filename", "captured_at", "content_type", "source_app"])
        if (typeof metadata?.[k] === "string") safe[k] = metadata[k].slice(0, 180);
      for (const k of ["width", "height"])
        if (Number.isSafeInteger(metadata?.[k]) && metadata[k] >= 0) safe[k] = metadata[k];
      const result = { contract: MODEL_CONTRACT, event_id: eventId, source_owner: ownerNode,
        media_digest: digest, media_type: String(mediaType).slice(0, 80), metadata: safe,
        classification: best && best.similarity >= this.threshold ? best : null,
        confidence: best?.similarity ?? null, threshold: this.threshold,
        model_status: "inference_executed", observed_at: new Date().toISOString() };
      this.#remember(eventId, result); return result;
    })();
    this.inFlight.set(eventId, work);
    try { return await work; } finally { this.inFlight.delete(eventId); }
  }
}
