import { randomUUID } from "node:crypto";
export class OwnerRecoveryQueue {
  constructor({deliver,maxAttempts=5,retryBaseMs=1000,maxPending=10000}={}) {
    if(typeof deliver!=="function") throw new TypeError("deliver_callback_required");
    this.deliver=deliver;this.maxAttempts=maxAttempts;this.retryBaseMs=retryBaseMs;
    this.maxPending=maxPending;this.pending=new Map();this.deadLetters=[];this.seen=new Set();
  }
  enqueue({eventId=randomUUID(),sourceNode,ownerNode,payload,expiresAt}) {
    if(this.seen.has(eventId)) return {accepted:false,duplicate:true,event_id:eventId};
    if(this.pending.size>=this.maxPending) throw new Error("recovery_queue_full");
    const valid=s=>typeof s==="string"&&/^[a-zA-Z0-9._:-]{1,96}$/.test(s);
    if(!valid(sourceNode)||!valid(ownerNode)) throw new TypeError("registered_node_ids_required");
    const expiry=Date.parse(expiresAt);
    if(!Number.isFinite(expiry)||expiry<=Date.now()) throw new TypeError("valid_future_expiry_required");
    this.pending.set(eventId,{event_id:eventId,source_node:sourceNode,owner_node:ownerNode,payload,
      expires_at:new Date(expiry).toISOString(),attempts:0,state:"queued"});
    this.seen.add(eventId);return {accepted:true,event_id:eventId,state:"queued"};
  }
  async dispatch(eventId) {
    const item=this.pending.get(eventId);if(!item)return {delivered:false,reason:"not_found"};
    const dead=reason=>{item.state="dead_letter";item.dead_letter_reason=reason;this.pending.delete(eventId);this.deadLetters.push(item);return {delivered:false,event_id:eventId,state:"dead_letter",reason};};
    if(Date.parse(item.expires_at)<=Date.now())return dead("expired");
    if(item.attempts>=this.maxAttempts)return dead("attempt_limit");
    item.attempts++;
    try {
      const ack=await this.deliver({event_id:item.event_id,destination_node:item.owner_node,source_node:item.source_node,
        payload:item.payload,attempt:item.attempts,require_ack:true});
      if(!ack||ack.acknowledged!==true||ack.destination_node!==item.owner_node)throw new Error("owner_acknowledgement_missing");
      this.pending.delete(eventId);return {delivered:true,event_id:eventId,owner_node:item.owner_node,attempts:item.attempts};
    } catch(error) {
      item.state="retry_wait";item.last_error=String(error?.message||"delivery_failed").slice(0,160);
      item.next_retry_at=new Date(Date.now()+this.retryBaseMs*2**(item.attempts-1)).toISOString();
      return {delivered:false,event_id:eventId,attempts:item.attempts,next_retry_at:item.next_retry_at};
    }
  }
}
