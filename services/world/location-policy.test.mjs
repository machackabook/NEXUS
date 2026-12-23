import test from "node:test";
import assert from "node:assert/strict";
import { projectLocationForViewer } from "./location-policy.mjs";

const now = 1_800_000_000_000;
const base = () => ({
  now, ownerId:"owner-1", viewerId:"viewer-2",
  friendship:{status:"accepted",ownerId:"owner-1",viewerId:"viewer-2"},
  ownerAccount:{verified:true}, viewerAccount:{verified:true},
  grant:{ownerConsent:true,mode:"exact",expiresAt:now+60_000},
  physical:{latitude:34.7465,longitude:-92.2896,accuracyM:8,timestamp:now-1000,plusCode:"12345678+9C"}
});

test("exact sharing requires accepted friend, verified accounts and active explicit consent",()=>{
  const r=projectLocationForViewer(base());
  assert.equal(r.visibility,"exact");
  assert.equal(r.location.latitude,34.7465);
  assert.equal(r.location.plusCode,"12345678+9C");
});
test("unaccepted relationship never discloses physical location",()=>{
  const x=base();x.friendship.status="pending";
  assert.deepEqual(projectLocationForViewer(x),{visibility:"hidden",location:null});
});
test("revoked or expired consent fails closed",()=>{
  const x=base();x.grant.revokedAt=now-1;
  assert.equal(projectLocationForViewer(x).visibility,"hidden");
  const y=base();y.grant.expiresAt=now-1;
  assert.equal(projectLocationForViewer(y).visibility,"hidden");
});
test("approximate mode rounds coordinates and omits Plus Code",()=>{
  const x=base();x.grant.mode="approximate";
  const r=projectLocationForViewer(x);
  assert.equal(r.visibility,"approximate");
  assert.deepEqual(r.location.cell,{latitude:34.75,longitude:-92.29});
  assert.equal("plusCode" in r.location,false);
  assert.equal("latitude" in r.location,false);
});
test("stale or inaccurate exact fixes degrade to approximate when grant allows it",()=>{
  const x=base();x.physical.accuracyM=450;
  const r=projectLocationForViewer(x);
  assert.equal(r.visibility,"approximate");
});
test("virtual appearance can be shared without physical coordinates",()=>{
  const x=base();x.grant.mode="hidden";x.grant.ownerConsent=false;
  x.virtualPresenceConsent=true;
  x.virtual={worldId:"gaia-earth",districtId:"central-park",roomId:"plaza",x:12,y:0,z:-4,updatedAt:now-500};
  const r=projectLocationForViewer(x);
  assert.equal(r.visibility,"virtual");
  assert.equal(r.location.position.x,12);
  assert.equal("latitude" in r.location,false);
});
test("unverified users cannot receive location projections",()=>{
  const x=base();x.viewerAccount.verified=false;
  assert.equal(projectLocationForViewer(x).visibility,"hidden");
});
test("self-projection and malformed coordinates fail closed",()=>{
  const x=base();x.viewerId=x.ownerId;
  assert.equal(projectLocationForViewer(x).visibility,"hidden");
  const y=base();y.physical.latitude=100;
  assert.equal(projectLocationForViewer(y).visibility,"hidden");
});
