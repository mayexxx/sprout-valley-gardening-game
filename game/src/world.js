import {CROPS, BEDS, DAY_SECONDS} from './config.js';
import {makeRandom} from './random.js';

export function createWorld(seed=1) {
  return {rng:makeRandom(seed), day:1, clock:0, coins:25, earned:0, xp:0, level:1,
    seeds:[5,3,0,2,0], harvest:[0,0,0,0,0], compost:3, water:10, capacity:10,
    selected:0, player:{x:274,y:420}, beds:BEDS.map(()=>({crop:-1, progress:0, wet:false, weed:false, aphids:false})),
    rain:false, screen:'title', muted:false, message:'A little care goes a long way.', messageTime:4, drops:0,
    orders:[{crop:0,need:3,done:false},{crop:3,need:2,done:false},{crop:4,need:2,done:false}]};
}
export function notice(w,text) { w.message=text; w.messageTime=3; }
export function gainXP(w,n) { w.xp+=n; w.level=1+Math.floor(w.xp/35); }
export function plant(w,i) {
  const b=w.beds[i], c=CROPS[w.selected];
  if (!b || b.crop!==-1 || b.weed) return false;
  if (w.level<c.unlock) { notice(w,`Unlock ${c.name} at level ${c.unlock}`); return false; }
  if (!w.seeds[w.selected]) { notice(w,'Visit the seed shop for more.'); return false; }
  w.seeds[w.selected]--; b.crop=w.selected; b.progress=0; b.wet=false; notice(w,`${c.name} planted`); return true;
}
export function water(w,i) {
  const b=w.beds[i];
  if (!b || b.crop<0 || b.wet) return false;
  if (!w.water) { notice(w,'Can empty! Refill at the pond.'); return false; }
  w.water--; b.wet=true; w.drops=1; notice(w,'A refreshing drink'); return true;
}
export function harvest(w,i) {
  const b=w.beds[i];
  if (!b || b.crop<0 || b.progress<3 || b.aphids) return false;
  const c=CROPS[b.crop]; w.harvest[b.crop]++; w.coins+=c.price; w.earned+=c.price; gainXP(w,10);
  notice(w,`${c.name} picked · +${c.price} coins`); b.crop=-1; b.progress=0; b.wet=false; return true;
}
export function interact(w,i,mode='context') {
  const b=w.beds[i]; if (!b) return false;
  if (b.weed) { b.weed=false; w.compost++; notice(w,'Weed cleared · +1 compost'); return true; }
  if (b.aphids) { b.aphids=false; notice(w,'Aphids shooed away'); return true; }
  if (mode==='water') return water(w,i);
  if (mode==='fertilize') {
    if (b.crop<0 || b.progress>=3 || !w.compost) return false;
    w.compost--; b.progress=Math.min(3,b.progress+1); notice(w,'Compost gives a boost'); return true;
  }
  if (b.crop<0) return plant(w,i);
  if (b.progress>=3) return harvest(w,i);
  return mode==='context' ? water(w,i) : false;
}
export function nextDay(w) {
  for (const b of w.beds) {
    if (b.crop>=0 && b.wet) {
      const c=CROPS[b.crop], season=Math.floor((w.day-1)/7);
      const speed=(season===3 ? .5 : 1)*(c.season===season ? 1.25 : 1);
      b.progress=Math.min(3,b.progress+3/c.days*speed);
    }
    if (b.aphids && w.rng()<.3) { b.crop=-1; b.progress=0; b.aphids=false; }
    b.wet=false;
  }
  if (w.day>=28) { w.screen='end'; return; }
  w.day++; w.clock=0; w.rain=w.rng()<.23;
  for (const b of w.beds) {
    if (w.rain && b.crop>=0) b.wet=true;
    if (b.crop<0 && w.rng()<.065) b.weed=true;
    if (b.crop>=0 && b.progress>=3 && w.rng()<.12) b.aphids=true;
  }
  notice(w,w.rain?'Rain watered the garden today.':`A fresh start · day ${w.day}`);
}
export function buy(w,kind) {
  if (kind==='compost') { if(w.coins>=6){w.coins-=6;w.compost+=2;notice(w,'Bought 2 compost');} else notice(w,'Not enough coins'); return; }
  if (kind==='can') { if(w.coins>=25){w.coins-=25;w.capacity+=5;w.water=w.capacity;notice(w,'Watering can upgraded');} else notice(w,'Not enough coins'); return; }
  const c=CROPS[kind]; if(w.level<c.unlock){notice(w,`Unlock at level ${c.unlock}`);return;}
  if(w.coins>=c.cost){w.coins-=c.cost;w.seeds[kind]++;notice(w,`Bought ${c.name} seeds`);} else notice(w,'Not enough coins');
}
export function fulfill(w,i) {
  const o=w.orders[i]; if(o.done) return;
  if(w.harvest[o.crop]<o.need){notice(w,'Gather more produce for this order');return;}
  w.harvest[o.crop]-=o.need; o.done=true; const bonus=o.need*CROPS[o.crop].price;
  w.coins+=bonus; w.earned+=bonus; gainXP(w,15); notice(w,`Order complete · +${bonus} coins`);
}
export function nearest(w) {
  let best=-1, distance=85;
  BEDS.forEach((b,i)=>{const d=Math.hypot(w.player.x-b.x,w.player.y-b.y);if(d<distance){distance=d;best=i;}});
  return best;
}
export function step(w,dt,keys) {
  if(w.screen!=='play') return 0;
  let dx=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0);
  let dy=(keys.has('s')||keys.has('arrowdown')?1:0)-(keys.has('w')||keys.has('arrowup')?1:0);
  const length=Math.hypot(dx,dy)||1; w.player.x=Math.max(205,Math.min(950,w.player.x+dx/length*180*dt));
  w.player.y=Math.max(190,Math.min(620,w.player.y+dy/length*180*dt));
  if(w.player.x<245 && w.player.y>505) w.water=w.capacity;
  w.clock+=dt; w.messageTime=Math.max(0,w.messageTime-dt); w.drops=Math.max(0,w.drops-dt);
  if(w.clock>=DAY_SECONDS) nextDay(w);
  return 0;
}
