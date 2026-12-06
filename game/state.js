import {score} from './music.js';
const key='maki-escape-stage-v1';
function valid(s){return s && Number.isInteger(s.index)&&s.index>=0&&s.index<4&&Number.isSafeInteger(s.tokens)&&s.tokens>=0;}
let saved=null;
try {const data=JSON.parse(localStorage.getItem(key));if(valid(data))saved=data;}catch{}
export const progress={
  read(){return saved?{...saved}:null;},
  save(index,tokens){saved={index,tokens};try{localStorage.setItem(key,JSON.stringify(saved));}catch{}},
  clear(){saved=null;try{localStorage.removeItem(key);}catch{}}
};
const tunes={jump:[310,500],coin:[860,1280],box:[200,430,610],hurt:[220,105],stomp:[160,80],power:[440,550,660,880],throw:[130,84],jetpack:[82,112,155,212],win:[392,494,587,784]};
let ctx,source,mode=null;const scores=new Map();
function syncMusic(){
  const audible=mode&&!sound.muted&&!document.hidden&&ctx?.state==='running';
  if(source&&(!audible||source.mode!==mode)){source.stop();source.disconnect();source=null;}
  if(!audible||source)return;
  if(!scores.has(mode))scores.set(mode,score(ctx,mode));
  source=ctx.createBufferSource();source.mode=mode;source.buffer=scores.get(mode);
  source.loop=true;source.connect(ctx.destination);source.start();
}
document.addEventListener('visibilitychange',syncMusic);
export const sound={
  muted:false,
  music(next){mode=next;syncMusic();},
  unlock(){try{const A=window.AudioContext||window.webkitAudioContext;if(A){if(!ctx){ctx=new A();ctx.onstatechange=syncMusic;}if(ctx.state!=='running')ctx.resume().then(syncMusic).catch(()=>{});else syncMusic();}}catch{}},
  play(id){if(this.muted||ctx?.state!=='running')return;
    const tones=tunes[id];if(!tones)return;
    tones.forEach((f,i)=>{const o=ctx.createOscillator(),g=ctx.createGain(),at=ctx.currentTime+i*.055;
      o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(.13,at+.007);g.gain.exponentialRampToValueAtTime(.0001,at+.105);
      o.connect(g).connect(ctx.destination);o.start(at);o.stop(at+.11);o.onended=()=>{o.disconnect();g.disconnect();};});
  }
};
