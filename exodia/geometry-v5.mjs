/** EXODIA geometry core v5.0.0 — mathematical visualization, not physical antigravity. */
export const PHI=(1+Math.sqrt(5))/2;
export const RUNTIMES=Object.freeze([
  {name:"HEAD_TORSO",port:7771},{name:"RIGHT_ARM",port:7772},
  {name:"LEFT_ARM",port:7773},{name:"RIGHT_LEG",port:7774},
  {name:"LEFT_LEG",port:7775}
]);
const finite=(x,label)=>{if(!Number.isFinite(x))throw new TypeError(label+" must be finite");return x;};
export function phinode(theta,phi,level=0,radius=1,baseCapacity=1){
  [theta,phi,radius,baseCapacity].forEach((x,i)=>finite(x,["theta","phi","radius","baseCapacity"][i]));
  if(!Number.isInteger(level)||level<0)throw new RangeError("level must be nonnegative integer");
  return Object.freeze({
    theta,phi,level,capacity:baseCapacity/PHI**level,
    xyz:[radius*Math.sin(theta)*Math.cos(phi),radius*Math.sin(theta)*Math.sin(phi),radius*Math.cos(theta)]
  });
}
export function tesseractGraph(){
  const vertices=Array.from({length:16},(_,i)=>Array.from({length:4},(_,axis)=>(i>>axis&1)?1:-1));
  const edges=[];
  for(let i=0;i<16;i++)for(let bit=0;bit<4;bit++){
    const j=i^(1<<bit);if(i<j)edges.push([i,j]);
  }
  return {vertices,edges};
}
/** Reflection in observer coordinates; determinant -1; does not invert a physical force. */
export function flipFrame(xyz,enabled=true){
  if(!Array.isArray(xyz)||xyz.length!==3)throw new TypeError("xyz requires 3 numbers");
  xyz.forEach((x,i)=>finite(x,"xyz["+i+"]"));
  return [enabled?-xyz[0]:xyz[0],xyz[1],xyz[2]];
}
export function validateVisualEvent(value){
  return !!value && value.schema==="exodia.visual/v1"
    && typeof value.kind==="string" && /^[A-Z_]{1,64}$/.test(value.kind)
    && Number.isSafeInteger(value.seq) && value.seq>0
    && value.data!==null && typeof value.data==="object" && !Array.isArray(value.data);
}
export async function checksumSHA256(bytes){
  if(!globalThis.crypto?.subtle)throw new Error("WebCrypto SHA-256 unavailable");
  const input=typeof bytes==="string"?new TextEncoder().encode(bytes):bytes;
  return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",input)),
    x=>x.toString(16).padStart(2,"0")).join("");
}
