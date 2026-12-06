const keys = {ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'jump',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down'};
import {label} from './config.js';
const held = new Map(), taps = new Set();
export const input = {
  down(action) { return [...held.values()].includes(action); },
  take(action) { const active=taps.has(action); taps.delete(action); return active; },
  clear() { held.clear(); taps.clear(); document.querySelectorAll('#buttons button').forEach(b=>b.releaseArt?.()); },
  press(id,action) { if(!this.down(action)) taps.add(action); held.set(id,action); },
  release(id) { held.delete(id); }
};
export function bindKeys() {
  window.addEventListener('keydown',e=>{
    if(!keys[e.code] || !document.body.classList.contains('playing')) return;
    e.preventDefault();
    if(!e.repeat) input.press(e.code,keys[e.code]);
  });
  window.addEventListener('keyup',e=>input.release(e.code));
  window.addEventListener('blur',()=>input.clear());
  document.addEventListener('contextmenu',e=>e.preventDefault());
}
export function clearButtons() { input.clear(); const host=document.getElementById('buttons'); for(const b of host.children)b.removeArt?.(); host.replaceChildren(); }
export function button(scene,x,y,frame,title,action,{hold=false,scale=1,caption='',width,height}={}) {
  const picture=scene.add.image(x,y,'interface',frame).setScale(scale).setScrollFactor(0).setDepth(101);
  const text=caption && label(scene,x,y,caption,11,frame==='play'?0xfff0d5:0x321c38).setScrollFactor(0).setDepth(102);
  const b=document.createElement('button');
  b.type='button'; b.ariaLabel=title;
  b.removeArt=()=>{if(picture.active)picture.destroy();if(text?.active)text.destroy();};
  Object.assign(b.style,{left:x/4.8+'%',top:y/2.7+'%',width:(width??picture.displayWidth)/4.8+'%',height:(height??picture.displayHeight)/2.7+'%'});
  const pointers=new Set();
  const release=id=>{pointers.delete(id);input.release(id); if(!pointers.size && picture.active)picture.setFrame(frame);};
  b.releaseArt=()=>{pointers.clear();if(picture.active)picture.setFrame(frame);};
  b.onpointerdown=e=>{e.preventDefault(); b.setPointerCapture(e.pointerId); pointers.add(e.pointerId); picture.setFrame(frame+'-down');if(hold) input.press(e.pointerId,action);};
  b.onpointerup=e=>{const was=pointers.has(e.pointerId);release(e.pointerId);if(was&&!hold)action();};
  b.onpointercancel=b.onlostpointercapture=e=>release(e.pointerId);
  b.onclick=e=>{if(e.detail===0&&!hold)action();};
  document.getElementById('buttons').append(b);
  return picture;
}
