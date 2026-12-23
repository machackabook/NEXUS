/* GAIA NEXUS · Shepard-tone city audio adapter
 * Integration reference: Azazeleous/Geocore-Shepopalopadousard-Tone-Engine
 * That repository is a standalone React/Vite Web Audio workstation, not a published
 * importable package. This small city adapter implements a bounded Web Audio layer
 * using the documented Shepard-loop concept; it does not copy or bundle its source.
 * Audio starts only after an explicit user gesture.
 */
(() => {
  'use strict';
  let audio=null, master=null, voices=[], raf=0, startedAt=0, active=false;
  const layers=7, period=22, base=55;
  function ensureButton() {
    const toolbar=document.querySelector('.toolbar');
    if(!toolbar || document.getElementById('cityToneBtn')) return;
    const button=document.createElement('button');
    button.id='cityToneBtn'; button.textContent='♫ Ambient: Off';
    button.title='Enable or disable the procedural Shepard-tone city ambience';
    toolbar.insertBefore(button,toolbar.querySelector('.spacer'));
    button.addEventListener('click',toggle);
  }
  function start() {
    const AudioCtx=window.AudioContext||window.webkitAudioContext;
    if(!AudioCtx) throw new Error('Web Audio is unavailable in this browser.');
    audio=audio||new AudioCtx();
    if(audio.state==='suspended') audio.resume();
    master=audio.createGain(); master.gain.value=0.22; master.connect(audio.destination);
    voices=[];
    for(let i=0;i<layers;i++){
      const osc=audio.createOscillator(), gain=audio.createGain();
      osc.type='sine'; gain.gain.value=0;
      osc.connect(gain); gain.connect(master); osc.start();
      voices.push({osc,gain,index:i});
    }
    startedAt=audio.currentTime; active=true; animate();
    const b=document.getElementById('cityToneBtn'); if(b)b.textContent='♫ Ambient: On';
  }
  function animate() {
    if(!active||!audio)return;
    const t=(audio.currentTime-startedAt)/period;
    for(const v of voices){
      const p=(t+v.index)%layers;
      const frequency=base*Math.pow(2,p);
      const envelope=Math.pow(Math.sin(Math.PI*p/layers),2);
      v.osc.frequency.setTargetAtTime(frequency,audio.currentTime,0.035);
      v.gain.gain.setTargetAtTime(envelope*0.055,audio.currentTime,0.045);
    }
    raf=requestAnimationFrame(animate);
  }
  function stop() {
    active=false; cancelAnimationFrame(raf);
    for(const v of voices){try{v.gain.gain.setTargetAtTime(0,audio.currentTime,0.06);v.osc.stop(audio.currentTime+0.3);}catch{}}
    voices=[]; if(master){try{master.disconnect();}catch{} master=null;}
    const b=document.getElementById('cityToneBtn'); if(b)b.textContent='♫ Ambient: Off';
  }
  function toggle(){try{active?stop():start();}catch(e){console.warn('[GAIA audio]',e);}}
  function cue(kind='event') {
    if(!audio||!active)return;
    const map={forge:660,branch:440,district:520,alert:220,success:880};
    const osc=audio.createOscillator(), gain=audio.createGain();
    osc.type='sine'; osc.frequency.value=map[kind]||520;
    gain.gain.setValueAtTime(0.0001,audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.09,audio.currentTime+0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001,audio.currentTime+0.42);
    osc.connect(gain);gain.connect(audio.destination);osc.start();osc.stop(audio.currentTime+0.45);
  }
  window.GAIA_CITY_AUDIO=Object.freeze({toggle,cue,get active(){return active;}});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ensureButton,{once:true});else ensureButton();
})();
