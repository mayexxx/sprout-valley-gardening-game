import {createWorld, interact, nextDay, gainXP} from './world.js';

export function stageShot(name,seed) {
  const w=createWorld(seed); w.screen='play';
  const rounds=name==='start'?1:name==='play'?4:name==='harvest'?9:15;
  for(let day=0;day<rounds;day++) {
    for(let i=0;i<w.beds.length;i++) {
      const b=w.beds[i];
      if(b.weed || b.aphids) interact(w,i);
      if(b.crop<0) { w.selected=(i+day)%4; if(w.selected===2 && w.level<2) w.selected=0; w.seeds[w.selected]+=1; interact(w,i); }
      if(b.crop>=0 && b.progress>=3 && (i+day)%3===0) interact(w,i);
      if(b.crop>=0 && !b.wet) { w.water=w.capacity; interact(w,i,'water'); }
    }
    nextDay(w);
    if(name==='start' && day===0) break;
  }
  if(name==='start') { interact(w,0,'fertilize'); interact(w,0,'fertilize'); w.screen='title'; }
  if(name==='season') { while(w.day<15) nextDay(w); }
  if(name==='harvest') gainXP(w,20);
  w.selected=0; w.water=Math.max(4,w.water); w.player.x=590; w.player.y=474; w.drops=name==='play'?1:0;
  w.messageTime=0;
  return w;
}
