import test from "node:test";
import assert from "node:assert/strict";
import {PHI,phinode,tesseractGraph,flipFrame,validateVisualEvent,RUNTIMES} from "./geometry-v5.mjs";
test("PhiNode spherical coordinates and golden-ratio capacity",()=>{
  const p=phinode(Math.PI/2,0,3,2,1);
  assert.ok(Math.abs(p.xyz[0]-2)<1e-12);
  assert.ok(Math.abs(p.xyz[1])<1e-12);
  assert.ok(Math.abs(p.capacity-PHI**-3)<1e-12);
});
test("true combinatorial four-dimensional tesseract",()=>{
  const {vertices,edges}=tesseractGraph();
  assert.equal(vertices.length,16);assert.equal(edges.length,32);
  assert.equal(new Set(edges.map(e=>e.join("-"))).size,32);
  for(const [a,b] of edges)assert.equal(vertices[a].filter((v,i)=>v!==vertices[b][i]).length,1);
});
test("frame flip is a reflection and an involution",()=>{
  const v=[2,-3,5];assert.deepEqual(flipFrame(flipFrame(v)),v);
  assert.deepEqual(flipFrame(v),[-2,-3,5]);
});
test("Five EXODIA logical runtimes match documented port contract",()=>{
  assert.deepEqual(RUNTIMES.map(x=>x.port),[7771,7772,7773,7774,7775]);
});
test("browser-bus schema validates one compact local event",()=>{
  assert.equal(validateVisualEvent({schema:"exodia.visual/v1",kind:"FRAME_FLIP",seq:1,data:{det:-1}}),true);
  assert.equal(validateVisualEvent({schema:"exodia.visual/v1",kind:"FRAME_FLIP",seq:0,data:{}}),false);
});
