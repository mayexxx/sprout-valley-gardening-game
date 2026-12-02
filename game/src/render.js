import {BEDS,CROPS,SEASONS,DAY_SECONDS} from './config.js';

const round=(c,x,y,w,h,r=12)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fill();};
function text(c,s,x,y,size=16,color='#31463a',align='left',weight='600') {
  c.fillStyle=color;c.font=`${weight} ${size}px Georgia, serif`;c.textAlign=align;c.fillText(s,x,y);
}
function panel(c,x,y,w,h,color='#fff9e9') { c.fillStyle='rgba(54,67,48,.18)';round(c,x,y+4,w,h,14);c.fillStyle=color;round(c,x,y,w,h,14); }
function leaf(c,x,y,angle,color,scale=1) { c.save();c.translate(x,y);c.rotate(angle);c.fillStyle=color;c.beginPath();c.ellipse(0,0,11*scale,5*scale,0,0,Math.PI*2);c.fill();c.restore(); }
function crop(c,x,y,b) {
  const type=b.crop, stage=Math.min(3,Math.floor(b.progress));
  if(type<0)return;
  if(stage===0){c.fillStyle='#e7c18a';c.beginPath();c.ellipse(x,y+7,5,3,-.3,0,7);c.fill();return;}
  c.strokeStyle='#507a43';c.lineWidth=3;c.beginPath();c.moveTo(x,y+10);c.lineTo(x,y-12-stage*7);c.stroke();
  leaf(c,x-9,y-3,-.6,'#5f9b58',.8+stage*.15);leaf(c,x+9,y-11,.6,'#6aaa60',.8+stage*.15);
  if(stage>=2){leaf(c,x-12,y-20,-.8,'#79ad63');leaf(c,x+12,y-26,.8,'#679b55');}
  if(stage===3){
    c.fillStyle=CROPS[type].color;
    if(type===2){for(let a=0;a<8;a++){const t=a*Math.PI/4;c.beginPath();c.ellipse(x+Math.cos(t)*11,y-38+Math.sin(t)*11,7,4,t,0,7);c.fill();}c.fillStyle='#86562e';c.beginPath();c.arc(x,y-38,6,0,7);c.fill();}
    else {c.beginPath();c.ellipse(x,y-25,type===4?17:10,type===0?14:10,0,0,7);c.fill();if(type===4){c.strokeStyle='#ad572f';c.beginPath();c.moveTo(x,y-35);c.lineTo(x,y-15);c.stroke();}}
  }
}
function gardener(c,x,y,drops) {
  c.fillStyle='rgba(49,68,48,.18)';c.beginPath();c.ellipse(x,y+18,24,8,0,0,7);c.fill();
  c.fillStyle='#475b60';round(c,x-11,y-5,9,24,4);round(c,x+2,y-5,9,24,4);
  c.fillStyle='#e3a67b';c.beginPath();c.arc(x,y-37,14,0,7);c.fill();
  c.fillStyle='#d78558';round(c,x-16,y-24,32,27,9);
  c.fillStyle='#f0ce8b';c.beginPath();c.ellipse(x,y-47,23,6,0,0,7);c.fill();round(c,x-13,y-58,26,13,6);
  c.fillStyle='#538e91';round(c,x+17,y-12,19,15,4);c.strokeStyle='#538e91';c.lineWidth=4;c.beginPath();c.arc(x+25,y-13,7,Math.PI,0);c.moveTo(x+34,y-4);c.lineTo(x+42,y-10);c.stroke();
  if(drops>0){c.fillStyle='#79c4d0';for(let i=0;i<4;i++){c.beginPath();c.arc(x+45+i*6,y-5+i*7,3,0,7);c.fill();}}
}
export function render(c,w) {
  const season=SEASONS[Math.min(3,Math.floor((w.day-1)/7))];
  c.fillStyle=season.grass;c.fillRect(0,0,1280,720);
  c.fillStyle=season.dark;c.fillRect(0,115,1280,20);
  for(let i=0;i<26;i++){const x=(i*137)%1280,y=140+(i*79)%510;c.fillStyle='rgba(255,255,255,.14)';c.beginPath();c.arc(x,y,3,0,7);c.fill();}
  c.fillStyle='#e8d6a9';round(c,244,184,708,408,30);
  c.fillStyle='#d9c297';round(c,260,198,677,380,24);
  BEDS.forEach((p,i)=>{
    const b=w.beds[i];c.fillStyle='#ab7951';round(c,p.x-57,p.y-36,114,77,12);c.fillStyle=b.wet?'#6d5948':'#846247';round(c,p.x-51,p.y-30,102,65,8);
    for(let j=0;j<5;j++){c.fillStyle='rgba(239,204,158,.22)';c.beginPath();c.arc(p.x-36+j*17,p.y+18,2,0,7);c.fill();}
    crop(c,p.x,p.y,b);
    if(b.weed){leaf(c,p.x-5,p.y,-.8,'#8eae50');leaf(c,p.x+6,p.y-7,.6,'#709644');}
    if(b.aphids){c.fillStyle='#263e32';for(let n=0;n<4;n++){c.beginPath();c.arc(p.x-10+n*7,p.y-34+(n%2)*6,3,0,7);c.fill();}}
  });
  c.fillStyle='#83b8b1';c.beginPath();c.ellipse(157,552,67,43,0,0,7);c.fill();c.strokeStyle='#cce0c8';c.lineWidth=3;c.beginPath();c.ellipse(154,548,32,13,0,0,7);c.stroke();text(c,'POND · REFILL',157,616,12,'#385b51','center');
  gardener(c,w.player.x,w.player.y,w.drops);
  if(Math.floor((w.day-1)/7)>=2){for(let i=0;i<18;i++){c.fillStyle=w.day>21?'#fffaf0':'#d88854';c.beginPath();c.arc((i*167+45)%1000,155+(i*83)%470,w.day>21?3:2,0,7);c.fill();}}
  panel(c,20,17,1240,96);text(c,'SPROUT',42,51,24,'#355a43');text(c,'VALLEY',42,77,24,'#355a43');
  text(c,`${season.name.toUpperCase()}  ·  DAY ${w.day} / 28`,240,45,18);text(c,w.rain?'RAINY DAY':'SUNNY DAY',240,72,12,'#788875');
  for(let i=0;i<7;i++){c.fillStyle=i===(w.day-1)%7?'#709c6c':'#e9edda';round(c,458+i*38,38,30,32,8);text(c,String(i+1),473+i*38,60,14,i===(w.day-1)%7?'#fff':'#7c8b72','center');}
  text(c,`◈ ${w.coins} coins`,775,48,19,'#b27c36');text(c,`LEVEL ${w.level}  ·  ${w.xp} XP`,775,75,13);
  text(c,`GOAL  ${w.earned} / 120`,1010,47,16);c.fillStyle='#e7e9d8';round(c,1010,59,190,10,5);c.fillStyle='#d9a44f';round(c,1010,59,190*Math.min(1,w.earned/120),10,5);
  panel(c,20,135,184,265);text(c,'SEED SATCHEL',38,162,15);CROPS.forEach((crop,i)=>{const y=175+i*42;c.fillStyle=w.selected===i?'#e4efd4':'#f6f1df';round(c,32,y,160,35,8);c.fillStyle=crop.color;c.beginPath();c.arc(50,y+17,8,0,7);c.fill();text(c,`${i+1}  ${crop.name}`,65,y+22,13);text(c,w.level<crop.unlock?`Lv ${crop.unlock}`:`× ${w.seeds[i]}`,181,y+22,12,'#788875','right');});
  panel(c,20,414,184,79);text(c,'WATERING CAN',38,438,13);text(c,`${w.water} / ${w.capacity} drops`,38,467,18,'#528d91');
  panel(c,974,135,286,213);text(c,'THE LITTLE SHOP',994,162,16);text(c,'Click to buy one seed',994,181,12,'#83917c');
  CROPS.forEach((crop,i)=>{const y=202+i*25;text(c,crop.name,995,y,13);text(c,`${crop.cost} coins${w.level<crop.unlock?' · locked':''}`,1238,y,12,'#a47a42','right');});
  panel(c,974,360,286,155);text(c,'ORDER BOARD',994,388,16);w.orders.forEach((o,i)=>{text(c,`${o.done?'✓':'○'}  ${o.need} ${CROPS[o.crop].name.toLowerCase()}${o.need>1?'s':''}`,995,416+i*29,14,o.done?'#9aa897':'#40584a');text(c,`+${o.need*CROPS[o.crop].price}`,1238,416+i*29,13,'#b27c36','right');});
  panel(c,974,527,286,102);text(c,'GARDEN SUPPLIES',994,553,14);text(c,`Compost ×${w.compost}  ·  buy 2 for 6`,994,579,13);text(c,'Upgrade can +5  ·  25 coins',994,607,13);
  panel(c,222,608,730,91);text(c,'HARVEST BASKET',242,634,13);CROPS.forEach((crop,i)=>{c.fillStyle=crop.color;c.beginPath();c.arc(255+i*111,662,9,0,7);c.fill();text(c,`${crop.name}  ${w.harvest[i]}`,272+i*111,667,12);});text(c,`Day ends in ${Math.ceil(DAY_SECONDS-w.clock)}s`,928,684,12,'#879681','right');
  text(c,w.messageTime>0?w.message:'WASD move  ·  E plant / harvest  ·  SPACE water  ·  F compost  ·  P pause',640,716,12,'#365b4b','center');
  if(w.screen==='title' || w.screen==='pause' || w.screen==='end') {
    c.fillStyle='rgba(37,57,43,.48)';c.fillRect(0,113,1280,607);panel(c,385,210,510,278,'#fff9e9');
    if(w.screen==='title'){text(c,'A LITTLE GARDEN ADVENTURE',640,258,13,'#a17d50','center');text(c,'Sprout Valley',640,315,48,'#426b4e','center');text(c,'Grow a garden, one lovely day at a time.',640,351,17,'#71836e','center');text(c,'PRESS ENTER OR CLICK TO BEGIN',640,418,15,'#b67c48','center');}
    if(w.screen==='pause'){text(c,'Taking a breather',640,315,36,'#426b4e','center');text(c,'Press P to return to your garden',640,365,17,'#71836e','center');}
    if(w.screen==='end'){const stars=w.earned>=120?3:w.earned>=60?2:1;text(c,'The garden year is complete',640,290,29,'#426b4e','center');text(c,'★ '.repeat(stars),640,342,34,'#d9a44f','center');text(c,`${w.earned} coins earned  ·  Goal: 120`,640,383,17,'#71836e','center');text(c,'PRESS ENTER TO GROW AGAIN',640,435,14,'#b67c48','center');}
  }
}
