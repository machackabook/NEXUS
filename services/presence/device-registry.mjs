import {
  createHash, createPublicKey, randomBytes
} from 'node:crypto';
import {
  chmodSync, mkdirSync, readFileSync, renameSync, writeFileSync
} from 'node:fs';
import {dirname} from 'node:path';

const SCHEMA='gaia.nexus.device-registry.v1';
const ID_RE=/^[a-zA-Z0-9][a-zA-Z0-9._-]{2,63}$/;

function fingerprint(key) {
  const pub=key?.type==='public'?key:createPublicKey(key); const der=pub.export({type:'spki',format:'der'});
  return createHash('sha256').update(der).digest('hex');
}
function validatePublicKey(pem) {
  const key=createPublicKey(pem);
  if(key.asymmetricKeyType!=='ed25519') throw new Error('Device identity key must be Ed25519');
  return key;
}

/**
 * File-backed allowlist containing public identity material only.
 * Private keys must be generated and retained by the enrolling device's keystore.
 */
export class DeviceRegistry {
  constructor(filePath) {
    if(!filePath) throw new Error('A registry file path is required');
    this.filePath=filePath;
    mkdirSync(dirname(filePath),{recursive:true,mode:0o700});
    this.records=this.#read();
  }
  #read() {
    try {
      const data=JSON.parse(readFileSync(this.filePath,'utf8'));
      if(data.schema!==SCHEMA||!Array.isArray(data.devices)) throw new Error('Registry schema mismatch');
      return data.devices;
    } catch(error) {
      if(error.code==='ENOENT') return [];
      throw error;
    }
  }
  #persist() {
    const temp=this.filePath+'.'+process.pid+'.'+randomBytes(6).toString('hex')+'.tmp';
    const body=JSON.stringify({schema:SCHEMA,updatedAt:new Date().toISOString(),devices:this.records},null,2)+'\n';
    writeFileSync(temp,body,{encoding:'utf8',mode:0o600,flag:'wx'});
    chmodSync(temp,0o600);
    renameSync(temp,this.filePath);
    chmodSync(this.filePath,0o600);
  }
  enroll({deviceId,publicKeyPem,roles=[],approvedBy,now=new Date().toISOString()}) {
    if(!ID_RE.test(deviceId||'')) throw new Error('Invalid deviceId');
    if(!approvedBy||typeof approvedBy!=='string'||approvedBy.trim().length<2) throw new Error('Explicit approvedBy is required');
    if(!Array.isArray(roles)||roles.some(x=>typeof x!=='string'||!x.trim())) throw new Error('roles must be non-empty strings');
    if(this.records.some(x=>x.deviceId===deviceId)) throw new Error('Device already exists; revoke and enroll with a new identity');
    const key=validatePublicKey(publicKeyPem);
    const record={
      deviceId,publicKeyPem,fingerprintSha256:fingerprint(key),
      roles:[...new Set(roles)],approvedBy:approvedBy.trim(),
      enrolledAt:now,status:'active',revokedAt:null,revocationReason:null
    };
    this.records.push(record); this.#persist();
    return Object.freeze({...record});
  }
  getActivePublicKey(deviceId) {
    const record=this.records.find(x=>x.deviceId===deviceId);
    if(!record||record.status!=='active') throw new Error('Device is not enrolled and active');
    const key=validatePublicKey(record.publicKeyPem);
    if(fingerprint(key)!==record.fingerprintSha256) throw new Error('Device registry fingerprint mismatch');
    return key;
  }
  revoke(deviceId,reason,{now=new Date().toISOString()}={}) {
    const record=this.records.find(x=>x.deviceId===deviceId);
    if(!record) throw new Error('Unknown device');
    if(record.status==='revoked') return Object.freeze({...record});
    if(!reason||typeof reason!=='string') throw new Error('Revocation reason is required');
    record.status='revoked';record.revokedAt=now;record.revocationReason=reason;
    this.#persist();return Object.freeze({...record});
  }
  list() {
    return this.records.map(({publicKeyPem,...meta})=>({...meta}));
  }
}
export const deviceRegistrySchema=SCHEMA;
