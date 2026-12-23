import {
  createHash, createPublicKey, diffieHellman, generateKeyPairSync,
  hkdfSync, randomBytes, sign, verify
} from 'node:crypto';

const PROTOCOL = 'GAIA-NEXUS-BLE-PRESENCE/1';
const pending = new Map();
const MAX_PENDING = 4096;
const DEFAULT_TTL_MS = 15_000;
const SESSION_TTL_MS = 5 * 60_000;

function b64(buf) { return Buffer.from(buf).toString('base64url'); }
function unb64(value, label) {
  if (typeof value !== 'string' || !/^[A-Za-z0-9_-]+$/.test(value)) throw new Error(label + ': invalid base64url');
  return Buffer.from(value, 'base64url');
}
function canonical(parts) { return Buffer.from(JSON.stringify(parts), 'utf8'); }
function challengeTranscript(c) {
  return canonical([PROTOCOL,c.gatewayId,c.deviceId,c.challengeId,c.gatewayNonce,
    c.issuedAt,c.expiresAt,c.gatewayEphemeralPublicKey]);
}
function responseTranscript(c,r) {
  return canonical([PROTOCOL,c.gatewayId,c.deviceId,c.challengeId,c.gatewayNonce,
    c.issuedAt,c.expiresAt,c.gatewayEphemeralPublicKey,r.deviceNonce,r.deviceEphemeralPublicKey]);
}
function sessionTranscript(c,r,s) {
  return canonical([PROTOCOL,'SESSION',c.gatewayId,c.deviceId,c.challengeId,
    s.sessionId,s.expiresAt,b64(s.salt)]);
}
function pubDer(key) { const pub=key?.type==='public'?key:createPublicKey(key); return pub.export({type:'spki',format:'der'}); }
function prune(now) {
  for (const [id,p] of pending) if (p.expiresAt < now) pending.delete(id);
  while (pending.size >= MAX_PENDING) pending.delete(pending.keys().next().value);
}

/** Gateway: issue a signed, one-use challenge. Private keys stay in the caller's key store. */
export function issueChallenge({gatewayId,deviceId,gatewaySigningPrivateKey,ttlMs=DEFAULT_TTL_MS,now=Date.now()}) {
  if(!gatewayId||!deviceId) throw new Error('gatewayId and deviceId are required');
  if(!Number.isInteger(ttlMs)||ttlMs<1000||ttlMs>60_000) throw new Error('ttlMs must be 1s..60s');
  prune(now);
  const ephemeral=generateKeyPairSync('x25519');
  const challenge={
    protocol:PROTOCOL,gatewayId,deviceId,challengeId:b64(randomBytes(16)),
    gatewayNonce:b64(randomBytes(32)),issuedAt:now,expiresAt:now+ttlMs,
    gatewayEphemeralPublicKey:b64(pubDer(ephemeral.publicKey))
  };
  const gatewaySignature=b64(sign(null,challengeTranscript(challenge),gatewaySigningPrivateKey));
  pending.set(challenge.challengeId,{challenge,ephemeralPrivateKey:ephemeral.privateKey,expiresAt:challenge.expiresAt});
  return Object.freeze({...challenge,gatewaySignature});
}

/** Device: verify the gateway, create its own nonce/ephemeral key, and sign the transcript. */
export function buildDeviceResponse({challenge,gatewaySigningPublicKey,deviceSigningPrivateKey,now=Date.now()}) {
  if(challenge?.protocol!==PROTOCOL) throw new Error('Unsupported protocol');
  if(now>challenge.expiresAt||now<challenge.issuedAt) throw new Error('Challenge expired or not yet valid');
  const unsigned={...challenge}; delete unsigned.gatewaySignature;
  if(!verify(null,challengeTranscript(unsigned),gatewaySigningPublicKey,unb64(challenge.gatewaySignature,'gatewaySignature')))
    throw new Error('Gateway signature invalid');
  const ephemeral=generateKeyPairSync('x25519');
  const response={
    deviceNonce:b64(randomBytes(32)),
    deviceEphemeralPublicKey:b64(pubDer(ephemeral.publicKey))
  };
  response.deviceSignature=b64(sign(null,responseTranscript(unsigned,response),deviceSigningPrivateKey));
  return Object.freeze({...response,deviceEphemeralPrivateKey:ephemeral.privateKey});
}

/** Gateway: verify enrolled device proof, consume the nonce, derive a short-lived session key. */
export function verifyDeviceResponse({challenge,response,deviceSigningPublicKey,gatewaySigningPrivateKey,now=Date.now()}) {
  const record=pending.get(challenge?.challengeId);
  if(!record) throw new Error('Unknown, consumed, or replayed challenge');
  const expected=record.challenge;
  if(now>expected.expiresAt||now<expected.issuedAt) { pending.delete(expected.challengeId); throw new Error('Challenge expired'); }
  if(challenge.gatewayId!==expected.gatewayId||challenge.deviceId!==expected.deviceId||
     challenge.gatewayNonce!==expected.gatewayNonce||challenge.gatewayEphemeralPublicKey!==expected.gatewayEphemeralPublicKey||
     challenge.expiresAt!==expected.expiresAt) throw new Error('Challenge transcript mismatch');
  const unsigned={...challenge}; delete unsigned.gatewaySignature;
  const cleanResponse={deviceNonce:response.deviceNonce,deviceEphemeralPublicKey:response.deviceEphemeralPublicKey};
  const deviceNonce=unb64(cleanResponse.deviceNonce,'deviceNonce');
  if(deviceNonce.length!==32) throw new Error('Device nonce must be 32 bytes');
  if(!verify(null,responseTranscript(unsigned,cleanResponse),deviceSigningPublicKey,unb64(response.deviceSignature,'deviceSignature')))
    throw new Error('Device signature invalid');
  const deviceEphemeral=createPublicKey({key:unb64(response.deviceEphemeralPublicKey,'deviceEphemeralPublicKey'),type:'spki',format:'der'});
  const shared=diffieHellman({privateKey:record.ephemeralPrivateKey,publicKey:deviceEphemeral});
  const salt=createHash('sha256').update(unb64(challenge.gatewayNonce,'gatewayNonce')).update(deviceNonce).digest();
  const sessionId=b64(randomBytes(16)), expiresAt=now+SESSION_TTL_MS;
  const info=Buffer.from(PROTOCOL+'|'+sessionId+'|'+challenge.deviceId,'utf8');
  const sessionKey=Buffer.from(hkdfSync('sha256',shared,salt,info,32));
  shared.fill(0);
  const receipt={sessionId,expiresAt,salt:b64(salt)};
  if(!gatewaySigningPrivateKey) throw new Error('gatewaySigningPrivateKey is required to sign the session receipt');
  const gatewayProof=b64(sign(null,sessionTranscript(unsigned,cleanResponse,{...receipt,salt}),gatewaySigningPrivateKey));
  pending.delete(expected.challengeId);
  return Object.freeze({sessionId,expiresAt,sessionKey,receipt:{...receipt,gatewayProof}});
}

/** Device: independently derive the same key and verify the gateway's final receipt. */
export function deriveDeviceSessionKey({challenge,response,receipt,gatewaySigningPublicKey}) {
  const unsigned={...challenge}; delete unsigned.gatewaySignature;
  const cleanResponse={deviceNonce:response.deviceNonce,deviceEphemeralPublicKey:response.deviceEphemeralPublicKey};
  const salt=unb64(receipt.salt,'receipt.salt');
  const proofTranscript=sessionTranscript(unsigned,cleanResponse,{...receipt,salt});
  if(!verify(null,proofTranscript,gatewaySigningPublicKey,unb64(receipt.gatewayProof,'gatewayProof')))
    throw new Error('Gateway session receipt invalid');
  const gatewayEphemeral=createPublicKey({key:unb64(challenge.gatewayEphemeralPublicKey,'gatewayEphemeralPublicKey'),type:'spki',format:'der'});
  const shared=diffieHellman({privateKey:response.deviceEphemeralPrivateKey,publicKey:gatewayEphemeral});
  const info=Buffer.from(PROTOCOL+'|'+receipt.sessionId+'|'+challenge.deviceId,'utf8');
  const key=Buffer.from(hkdfSync('sha256',shared,salt,info,32));
  shared.fill(0);
  return key;
}

export const presenceProtocol = Object.freeze({id:PROTOCOL,nonceBytes:32,challengeTtlMs:DEFAULT_TTL_MS,sessionTtlMs:SESSION_TTL_MS});
