import test from 'node:test';
import assert from 'node:assert/strict';
import {generateKeyPairSync} from 'node:crypto';
import {mkdtempSync,readFileSync,rmSync,statSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {DeviceRegistry} from './device-registry.mjs';

test('requires explicit approval and enrolls Ed25519 public identity',()=>{
  const dir=mkdtempSync(join(tmpdir(),'nexus-registry-'));
  try{
    const file=join(dir,'devices.json'),registry=new DeviceRegistry(file);
    const pair=generateKeyPairSync('ed25519');
    const pem=pair.publicKey.export({type:'spki',format:'pem'});
    assert.throws(()=>registry.enroll({deviceId:'a15-node-01',publicKeyPem:pem}),/approvedBy/);
    const record=registry.enroll({deviceId:'a15-node-01',publicKeyPem:pem,roles:['presence:city'],approvedBy:'administrator'});
    assert.equal(record.status,'active');
    assert.equal(registry.getActivePublicKey('a15-node-01').asymmetricKeyType,'ed25519');
    assert.equal(statSync(file).mode & 0o777,0o600);
    assert.equal(JSON.parse(readFileSync(file,'utf8')).devices.length,1);
  }finally{rmSync(dir,{recursive:true,force:true});}
});

test('revocation immediately removes active-key resolution',()=>{
  const dir=mkdtempSync(join(tmpdir(),'nexus-registry-'));
  try{
    const registry=new DeviceRegistry(join(dir,'devices.json'));
    const pair=generateKeyPairSync('ed25519');
    const pem=pair.publicKey.export({type:'spki',format:'pem'});
    registry.enroll({deviceId:'chromebook-node-01',publicKeyPem:pem,approvedBy:'administrator'});
    registry.revoke('chromebook-node-01','device lost');
    assert.throws(()=>registry.getActivePublicKey('chromebook-node-01'),/not enrolled and active/);
  }finally{rmSync(dir,{recursive:true,force:true});}
});

test('rejects non-Ed25519 identity keys',()=>{
  const dir=mkdtempSync(join(tmpdir(),'nexus-registry-'));
  try{
    const registry=new DeviceRegistry(join(dir,'devices.json'));
    const pair=generateKeyPairSync('rsa',{modulusLength:2048});
    const pem=pair.publicKey.export({type:'spki',format:'pem'});
    assert.throws(()=>registry.enroll({deviceId:'legacy-node-01',publicKeyPem:pem,approvedBy:'administrator'}),/must be Ed25519/);
  }finally{rmSync(dir,{recursive:true,force:true});}
});
