import {BEDS} from './config.js';
import {createWorld,interact,nearest,buy,fulfill,notice,step} from './world.js';
import {attachInput} from './input.js';
import {render} from './render.js';
import {stageShot} from './shots.js';

const canvas=document.querySelector('#garden'), ctx=canvas.getContext('2d');
const params=new URLSearchParams(location.search), shot=params.get('shot'), seed=Number(params.get('seed'))||1;
let world=shot?stageShot(shot,seed):createWorld(seed), audio;
function sound() {
  if(world.muted)return;
  try { audio ||= new AudioContext(); const osc=audio.createOscillator(),gain=audio.createGain();osc.frequency.value=520;gain.gain.setValueAtTime(.035,audio.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.1);osc.connect(gain).connect(audio.destination);osc.start();osc.stop(audio.currentTime+.1); } catch {}
}
function key(k) {
  if(k==='m'){world.muted=!world.muted;return;}
  if(k==='enter' && (world.screen==='title'||world.screen==='end')) { if(world.screen==='end') world=createWorld(seed); world.screen='play';sound();return; }
  if(k==='p'){if(world.screen==='play')world.screen='pause';else if(world.screen==='pause')world.screen='play';return;}
  if(world.screen!=='play')return;
  if(k>='1'&&k<='5')world.selected=Number(k)-1;
  if(k==='r'){if(world.player.x<270&&world.player.y>490){world.water=world.capacity;notice(world,'Watering can refilled');}else notice(world,'Walk to the pond to refill');}
  const i=nearest(world);if(k==='e')interact(world,i,'action');if(k===' ')interact(world,i,'water');if(k==='f')interact(world,i,'fertilize');
  if(['e',' ','f'].includes(k))sound();
}
function click(x,y) {
  if(world.screen==='title'||world.screen==='end'){if(world.screen==='end')world=createWorld(seed);world.screen='play';return;}
  if(world.screen!=='play')return;
  if(x>=32&&x<=192&&y>=175&&y<385){world.selected=Math.floor((y-175)/42);return;}
  if(x>=974&&y>=183&&y<308){buy(world,Math.floor((y-183)/25));sound();return;}
  if(x>=974&&y>=394&&y<481){fulfill(world,Math.floor((y-394)/29));sound();return;}
  if(x>=974&&y>=558&&y<591){buy(world,'compost');return;}
  if(x>=974&&y>=591&&y<625){buy(world,'can');return;}
  if(x<225&&y>500&&y<610){world.water=world.capacity;notice(world,'Watering can refilled');return;}
  const i=BEDS.findIndex(p=>Math.abs(p.x-x)<57&&Math.abs(p.y-y)<38);
  if(i>=0){interact(world,i);sound();}
}
const keys=attachInput(canvas,{key,click});
if(shot){render(ctx,world);requestAnimationFrame(()=>{render(ctx,world);window.__shotReady=true;});}
else {let last=0,acc=0;function frame(now){if(last)acc+=Math.min(.1,(now-last)/1000);last=now;while(acc>=1/60){step(world,1/60,keys);acc-=1/60;}render(ctx,world);requestAnimationFrame(frame);}requestAnimationFrame(frame);}
