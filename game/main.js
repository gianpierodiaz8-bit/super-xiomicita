import {Play} from './play.js';
import {motion} from './config.js';
import {bindKeys,input} from './input.js';
import {Screens,Pause} from './screens.js';
import {sound} from './state.js';
import {packagePath,loadEpilogue} from './epilogue.js';
class Boot extends Phaser.Scene {
  constructor(){super('boot');}
  preload(){this.load.json('catalog','metadata/assets.json');this.load.json('copy','metadata/copy-es.json');this.load.json('epilogue-manifest',packagePath+'manifest.json');}
  create(){this.scene.start('load');}
}
class Load extends Phaser.Scene {
  constructor(){super('load');}
  preload(){this.load.on('loaderror',f=>{throw Error('Error de carga: '+f.key);});loadMakiAssets(this,this.cache.json.get('catalog'));loadEpilogue(this);}
  create(){installMakiAnimations(this,this.cache.json.get('catalog'));document.getElementById('loading').hidden=true;this.scene.start('screens',{page:new URLSearchParams(location.search).get('ver')==='epilogo'?'post':'menu'});}
}
bindKeys();
export const game=new Phaser.Game({type:Phaser.CANVAS,width:480,height:270,parent:'canvas',pixelArt:true,roundPixels:true,antialias:false,banner:false,audio:{noAudio:true},physics:{default:'arcade',arcade:{gravity:{y:motion.gravity},fps:60}},scene:[Boot,Load,Screens,Play,Pause]});
function interrupt(){input.clear();if(game.scene.isActive('play'))game.scene.getScene('play').pause();}
window.addEventListener('blur',interrupt);
document.addEventListener('visibilitychange',()=>{if(document.hidden)interrupt();});
window.addEventListener('pagehide',interrupt);
matchMedia('(orientation:portrait)').addEventListener('change',interrupt);
window.addEventListener('resize',()=>input.clear());
window.addEventListener('pointerdown',()=>sound.unlock(),{passive:true});
window.addEventListener('pointerup',()=>sound.unlock(),{passive:true});
window.addEventListener('keydown',e=>{
  sound.unlock();
  if(e.code==='Escape'&&!e.repeat){
    if(game.scene.isActive('pause'))game.scene.getScene('pause').resume();else interrupt();
  }
});
