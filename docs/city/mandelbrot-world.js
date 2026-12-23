/* GAIA NEXUS · Mandelbrot spatial substrate
 * Deterministic fractal field; no external assets or network calls.
 * z(n+1)=z(n)^2+c. Escape-time texture is a visual/spatial seed, not a map of real geography.
 */
(() => {
  'use strict';
  const seeds = [
    {name:'Forge', c:[-1.25,0.08], color:'#ffcc00', r:168},
    {name:'Observatory', c:[-0.42,0.62], color:'#9932cc', r:154},
    {name:'Commons', c:[0.18,0.12], color:'#00e5ff', r:176},
    {name:'Archive', c:[-1.72,-0.06], color:'#94a3b8', r:146},
    {name:'Garden', c:[-0.18,-0.68], color:'#34d399', r:180},
    {name:'Sentinel', c:[-0.82,-0.24], color:'#f87171', r:150}
  ];
  function escapeCount(cr, ci, max=96) {
    let zr=0, zi=0, n=0;
    while (zr*zr+zi*zi<=4 && n<max) {
      const nextR=zr*zr-zi*zi+cr;
      zi=2*zr*zi+ci; zr=nextR; n++;
    }
    return n;
  }
  function createDistricts() {
    return seeds.map((s,i) => {
      const e=escapeCount(s.c[0],s.c[1],160);
      const ripple=(e%7)*9;
      return {
        id:s.name.toLowerCase(), name:s.name,
        x:Math.round(s.c[0]*520 + (i%2?38:-24)),
        y:Math.round(s.c[1]*470 + (i%3-1)*22),
        r:s.r+ripple, color:s.color,
        fractalSeed:{real:s.c[0],imaginary:s.c[1],escapeIterations:e}
      };
    });
  }
  let texture=null;
  function makeTexture() {
    if (texture) return texture;
    const w=800,h=580,max=112;
    const c=document.createElement('canvas'); c.width=w; c.height=h;
    const g=c.getContext('2d',{willReadFrequently:true});
    const img=g.createImageData(w,h);
    for(let py=0;py<h;py++) for(let px=0;px<w;px++) {
      const cr=(px/w)*3.35-2.45, ci=(py/h)*2.55-1.275;
      const n=escapeCount(cr,ci,max), k=(py*w+px)*4;
      if(n===max){img.data[k]=5;img.data[k+1]=12;img.data[k+2]=22;img.data[k+3]=255;continue;}
      const t=n/max, wave=(Math.log2(n+1)%1);
      img.data[k]=Math.round(18+90*wave);
      img.data[k+1]=Math.round(38+155*(1-t));
      img.data[k+2]=Math.round(68+185*t);
      img.data[k+3]=255;
    }
    g.putImageData(img,0,0); texture=c; return texture;
  }
  function draw(ctx) {
    ctx.save();
    ctx.globalAlpha=0.34;
    ctx.globalCompositeOperation='screen';
    ctx.drawImage(makeTexture(),-1120,-790,2240,1580);
    ctx.restore();
  }
  window.GAIA_MANDELBROT=Object.freeze({
    version:'1.0.0', equation:'z(n+1)=z(n)^2+c',
    createDistricts, escapeCount, draw
  });
})();
