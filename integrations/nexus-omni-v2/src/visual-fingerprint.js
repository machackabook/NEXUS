import { createHash } from "node:crypto";
export const FINGERPRINT_CLASS_COUNT = 127;
export const MODEL_CONTRACT = "NEXUS.OMNI.VISION.EMBEDDING.v1";
export function fingerprintId(index) {
  if (!Number.isInteger(index) || index < 1 || index > 127) throw new RangeError("fingerprint_index_out_of_range");
  return `NOMI-FP-${String(index).padStart(3,"0")}`;
}
export function normalizeEmbedding(values) {
  if (!Array.isArray(values) || values.length < 8 || values.length > 16384 || !values.every(Number.isFinite)) throw new TypeError("invalid_embedding");
  const norm = Math.sqrt(values.reduce((s,v)=>s+v*v,0));
  if (!Number.isFinite(norm) || norm === 0) throw new TypeError("zero_embedding");
  return values.map(v=>v/norm);
}
export function cosineSimilarity(left,right) {
  if (!Array.isArray(left)||!Array.isArray(right)||left.length!==right.length||left.length<8) throw new TypeError("embedding_dimension_mismatch");
  const a=normalizeEmbedding(left),b=normalizeEmbedding(right);
  return a.reduce((s,v,i)=>s+v*b[i],0);
}
export class VisualFingerprintIndex {
  constructor({modelRunner=null,threshold=0.82}={}) {
    if (!(threshold>=-1&&threshold<=1)) throw new RangeError("invalid_similarity_threshold");
    this.modelRunner=modelRunner; this.threshold=threshold; this.classes=new Map(); this.observations=new Map();
  }
  registerClass({index,label,ownerNode,embedding,model=MODEL_CONTRACT}) {
    const id=fingerprintId(index);
    if(typeof label!=="string"||!label.trim()||label.length>120) throw new TypeError("invalid_label");
    if(typeof ownerNode!=="string"||!/^[a-zA-Z0-9._:-]{1,96}$/.test(ownerNode)) throw new TypeError("invalid_owner_node");
    if(model!==MODEL_CONTRACT) throw new TypeError("unsupported_model_contract");
    const vector=normalizeEmbedding(embedding);
    this.classes.set(id,{id,label:label.trim(),ownerNode,model,dimension:vector.length,embedding:vector});
    return {id,label:label.trim(),ownerNode,model,dimension:vector.length};
  }
  async observe({eventId,ownerNode,media,mediaType="image/*",metadata={}}) {
    if(!this.modelRunner||typeof this.modelRunner.embed!=="function") throw new Error("vision_model_not_configured");
    if(typeof eventId!=="string"||!/^[a-zA-Z0-9._:-]{8,128}$/.test(eventId)) throw new TypeError("invalid_event_id");
    if(typeof ownerNode!=="string"||!/^[a-zA-Z0-9._:-]{1,96}$/.test(ownerNode)) throw new TypeError("invalid_owner_node");
    if(!(Buffer.isBuffer(media)||media instanceof Uint8Array)||media.byteLength>20*1024*1024) throw new TypeError("invalid_media_payload");
    if(this.observations.has(eventId)) return {...this.observations.get(eventId),duplicate:true};
    const vector=normalizeEmbedding(await this.modelRunner.embed(media,mediaType));
    const digest=createHash("sha256").update(media).digest("hex");
    const ranked=[...this.classes.values()].filter(c=>c.dimension===vector.length).map(c=>({
      fingerprint_id:c.id,label:c.label,owner_node:c.ownerNode,similarity:cosineSimilarity(vector,c.embedding)
    })).sort((a,b)=>b.similarity-a.similarity);
    const best=ranked[0]||null;
    const safe={};
    for(const k of ["filename","captured_at","content_type","source_app"]) if(typeof metadata?.[k]==="string") safe[k]=metadata[k].slice(0,180);
    for(const k of ["width","height"]) if(Number.isSafeInteger(metadata?.[k])&&metadata[k]>=0) safe[k]=metadata[k];
    const result={contract:MODEL_CONTRACT,event_id:eventId,source_owner:ownerNode,media_digest:digest,
      media_type:String(mediaType).slice(0,80),metadata:safe,
      classification:best&&best.similarity>=this.threshold?best:null,confidence:best?.similarity??null,
      threshold:this.threshold,model_status:"inference_executed",observed_at:new Date().toISOString()};
    this.observations.set(eventId,result); return result;
  }
}
