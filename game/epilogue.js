import {label} from './config.js';
import {sound} from './state.js';

export const packagePath='SUPER-XIOMICITA-EPILOGO/epilogo_xiomicita/';
export function loadEpilogue(scene){
  for(const [pose,entry] of Object.entries(scene.cache.json.get('epilogue-manifest'))){
    const key='night-'+pose,url=packagePath+entry.file;
    if(pose==='background')scene.load.image(key,url);
    else scene.load.spritesheet(key,url,{frameWidth:entry.frameWidth,frameHeight:entry.frameHeight,endFrame:entry.frames-1});
  }
}

export function rooftop(scene,finish){
  scene.layers.forEach(layer=>layer.destroy());scene.layers=null;
  const manifest=scene.cache.json.get('epilogue-manifest');
  const scale=480/manifest.background.width, floor=manifest.background.floorY*scale;
  scene.add.image(0,0,'night-background').setOrigin(0).setScale(scale);
  scene.cameras.main.fadeIn(520);
  const at=(ms,fn)=>scene.time.delayedCall(ms,fn);
  function pose(name,x,y){
    const key='night-'+name,entry=manifest[name];
    const sprite=scene.add.sprite(x,y,key).setOrigin(...entry.origin).setScale(scale).setFlipX(true);
    if(entry.frames>1){
      if(!scene.anims.exists(key))scene.anims.create({key,frames:scene.anims.generateFrameNumbers(key,{start:0,end:entry.frames-1}),frameRate:entry.fps,repeat:entry.repeat});
      sprite.play(key);
    }
    return sprite;
  }
  const feet=floor+8*scale;
  const host=pose('espera',343,feet);
  const hero=scene.add.sprite(62,floor,'xiomicita').setOrigin(.5,60/64).setScale(1.25).play('x-idle');
  const bubble=scene.add.image(305,84,'interface','speech').setScale(1.55,1.36);
  const words=label(scene,305,78,'«Eres increíble Xiomicita,\nescapemos de aquí»',13,0x321c38);
  let pair;
  at(4750,()=>{
    bubble.destroy();words.destroy();hero.play('x-run');
    scene.tweens.add({targets:hero,x:280,duration:1500,ease:'Sine.InOut',onComplete:()=>{
      hero.destroy();host.destroy();pair=pose('entrega',312,feet);
    }});
  });
  at(8300,()=>{pair.destroy();pair=pose('mano',312,feet);});
  at(10100,()=>{
    pair.destroy();pair=pose('despegue',312,feet);sound.play('jetpack');
    scene.tweens.add({targets:pair,y:feet-19,duration:620,ease:'Quad.In'});
  });
  at(10750,()=>{
    pair.destroy();pair=pose('vuelo',312,feet-19-240*scale);
    scene.tweens.add({targets:pair,y:-240*scale-6,x:318,duration:2350,ease:'Quad.In',onComplete:()=>{
      pair.destroy();at(4000,()=>{scene.cameras.main.fadeOut(480);at(500,finish);});
    }});
  });
}
