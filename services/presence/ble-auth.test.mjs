import test from 'node:test';
import assert from 'node:assert/strict';
import {generateKeyPairSync} from 'node:crypto';
import {issueChallenge,buildDeviceResponse,verifyDeviceResponse,deriveDeviceSessionKey} from './ble-auth.mjs';

test('mutual challenge response derives matching session keys and consumes challenge',()=>{
  const gateway=generateKeyPairSync('ed25519'),device=generateKeyPairSync('ed25519');
  const challenge=issueChallenge({gatewayId:'city-gateway-01',deviceId:'a15-node-01',gatewaySigningPrivateKey:gateway.privateKey});
  const response=buildDeviceResponse({challenge,gatewaySigningPublicKey:gateway.publicKey,deviceSigningPrivateKey:device.privateKey});
  const accepted=verifyDeviceResponse({challenge,response,deviceSigningPublicKey:device.publicKey,gatewaySigningPrivateKey:gateway.privateKey});
  const deviceKey=deriveDeviceSessionKey({challenge,response,receipt:accepted.receipt,gatewaySigningPublicKey:gateway.publicKey});
  assert.equal(accepted.sessionKey.length,32);
  assert.deepEqual(deviceKey,accepted.sessionKey);
  assert.throws(()=>verifyDeviceResponse({challenge,response,deviceSigningPublicKey:device.publicKey,gatewaySigningPrivateKey:gateway.privateKey}),/replayed/);
  accepted.sessionKey.fill(0); deviceKey.fill(0);
});

test('rejects a response signed by an unregistered device key',()=>{
  const gateway=generateKeyPairSync('ed25519'),device=generateKeyPairSync('ed25519'),attacker=generateKeyPairSync('ed25519');
  const challenge=issueChallenge({gatewayId:'city-gateway-01',deviceId:'a15-node-01',gatewaySigningPrivateKey:gateway.privateKey});
  const response=buildDeviceResponse({challenge,gatewaySigningPublicKey:gateway.publicKey,deviceSigningPrivateKey:device.privateKey});
  assert.throws(()=>verifyDeviceResponse({challenge,response,deviceSigningPublicKey:attacker.publicKey,gatewaySigningPrivateKey:gateway.privateKey}),/signature invalid/);
});

test('rejects expired challenges',()=>{
  const gateway=generateKeyPairSync('ed25519');
  const challenge=issueChallenge({gatewayId:'city-gateway-01',deviceId:'a15-node-01',gatewaySigningPrivateKey:gateway.privateKey,ttlMs:1000,now:Date.now()-5000});
  assert.throws(()=>buildDeviceResponse({challenge,gatewaySigningPublicKey:gateway.publicKey}),/expired/);
});
