export function attachInput(canvas, act) {
  const keys=new Set();
  window.addEventListener('keydown',e=>{
    const key=e.key.toLowerCase();
    if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(key)) e.preventDefault();
    if(!e.repeat) act.key(key);
    keys.add(key);
  });
  window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
  window.addEventListener('blur',()=>keys.clear());
  canvas.addEventListener('pointerdown',e=>{
    const r=canvas.getBoundingClientRect();
    act.click((e.clientX-r.left)*1280/r.width,(e.clientY-r.top)*720/r.height);
  });
  return keys;
}
