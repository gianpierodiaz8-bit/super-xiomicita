import {levels} from './levels.js';
import {Hero} from './hero.js';
import {background} from './config.js';
import {clearButtons,button} from './input.js';
import {Objects} from './objects.js';
import {Encounter} from './encounter.js';
import {progress,sound} from './state.js';
import {Hud} from './hud.js';
export class Play extends Phaser.Scene {
  constructor(){super('play');}
  create(data) {
    sound.music('game');
    const pauseMusic=()=>sound.music(null),resumeMusic=()=>sound.music('game');
    this.events.on('pause',pauseMusic);
    this.events.on('resume',resumeMusic);
    this.events.once('shutdown',()=>{this.events.off('pause',pauseMusic);this.events.off('resume',resumeMusic);});
    this.index=data.index??0; this.level=levels[this.index]; const l=this.level;
    this.entry=data.tokens??0;this.tokens=this.entry;this.life=3;
    this.finished=this.dying=false;this.starEnd=this.immuneEnd=0;
    this.checkpoint=[...l.spawn];this.checkIndex=0;this.encounter=null;
    progress.save(this.index,this.entry);
    this.elapsed=this.turboEnd=0; this.layers=background(this,l.theme);
    this.terrain=this.physics.add.staticGroup();
    const tiles=this.cache.json.get('catalog').textures[l.theme+'-tiles'].tiles;
    for(const [col,row,count,style] of l.ground) {
      const rows=style?1:Math.max(1,Math.ceil(l.height/32)-row);
      for(let j=0;j<rows;j++)for(let i=0;i<count;i++){
        const mask=(j===0?1:0)+(i===count-1?2:0)+(i===0?8:0)+(j===rows-1?4:0);
        this.add.image((col+i)*32,(row+j)*32,l.theme+'-tiles',tiles[style??'edges-'+mask]).setOrigin(0);
      }
      const collider=this.add.zone(col*32,row*32,count*32,style?12:rows*32).setOrigin(0);
      this.terrain.add(collider);collider.body.updateFromGameObject();
    }
    for(const [col,row,key] of l.props)this.add.image(col*32,row*32,'world-props',key).setOrigin(.5,1);
    this.hero=new Hero(this,...l.spawn);this.player=this.hero.sprite;
    this.physics.add.collider(this.player,this.terrain,undefined,()=>!this.hero.ladder);
    this.worldWidth=Math.max(...l.ground.map(([c,,n])=>(c+n)*32));
    this.objects=new Objects(this);
    if(l.ladders)this.encounter=new Encounter(this);
    this.cameras.main.setBounds(0,0,this.worldWidth,l.height).startFollow(this.player,true,.12,.12,-54,10);
    clearButtons();document.body.classList.add('playing');
    this.hud=new Hud(this);this.controls();this.cameras.main.fadeIn(260);
    this.events.once('shutdown',()=>{clearButtons();document.body.classList.remove('playing');});
  }
  dust(x,y){for(let i=0;i<2;i++){const dot=this.add.rectangle(x-4+i*6,y-2,3,2,0xffe0c7).setDepth(4);this.tweens.add({targets:dot,y:y-7-i*2,alpha:0,duration:165,onComplete:()=>dot.destroy()});}}
  controls(){
    clearButtons();document.body.classList.add('playing');
    button(this,458,20,'pause','Pausa',()=>this.pause(),{scale:.9});
    if(matchMedia('(any-pointer:coarse)').matches||navigator.maxTouchPoints>0){
      const controls=[[26,'left','Izquierda'],[78,'right','Derecha'],[452,'jump','Saltar']];
      if(this.encounter)controls.push([338,'up','Subir'],[392,'down','Bajar']);
      for(const [x,k,title] of controls)button(this,x,244,k,title,k,{hold:true,scale:1.12});
    }
  }
  pause(){
    if(this.finished||this.dying||!this.scene.isActive())return;
    document.body.classList.remove('playing');clearButtons();this.scene.pause();this.scene.launch('pause');
  }
  effect(key){sound.play(key);}
  damage(source){
    if(this.finished||this.dying||this.elapsed<this.immuneEnd||this.elapsed<this.starEnd)return;
    if(--this.life<=0){this.defeat();return;}
    this.effect('hurt');this.immuneEnd=this.elapsed+1750;this.hero.hurtUntil=this.elapsed+230;
    this.hero.ladder=null;this.player.body.allowGravity=true;this.player.setAcceleration(0).setDragX(0).setVelocity(this.player.x<source?-125:125,-165);
  }
  respawn(){
    if(this.finished||this.dying)return;
    if(--this.life<=0){this.defeat();return;}
    this.effect('hurt');this.hero.ladder=null;this.player.body.allowGravity=true;
    this.player.body.reset(...this.checkpoint);this.immuneEnd=this.elapsed+1800;
    this.hero.groundUntil=this.hero.jumpUntil=-Infinity;
    this.cameras.main.centerOn(this.player.x,this.player.y-50);
  }
  defeat(){
    this.dying=true;this.effect('hurt');this.physics.pause();this.player.play('x-hurt');clearButtons();
    this.time.delayedCall(450,()=>this.scene.start('screens',{page:'defeat',index:this.index,tokens:this.entry}));
  }
  finish(){
    if(this.finished||this.dying)return;this.finished=true;
    this.physics.pause();clearButtons();this.encounter?.stop();this.effect('win');
    this.player.setAlpha(1).clearTint().play(this.index===3?'x-run':'x-celebrate');
    if(this.index===3)this.tweens.add({targets:this.player,x:this.player.x+38,duration:360,onComplete:()=>this.player.play('x-celebrate')});
    this.time.delayedCall(860,()=>this.cameras.main.fadeOut(240));
    this.time.delayedCall(1120,()=>{
      if(this.index===3){progress.clear();this.scene.start('screens',{page:'victory',tokens:this.tokens});}
      else this.scene.restart({index:this.index+1,tokens:this.tokens});
    });
  }
  update(t,dt){
    if(this.finished||this.dying)return;
    this.elapsed+=dt;this.hero.update(this.elapsed);
    this.objects.update(Math.max(.001,dt/1000));this.encounter?.update(dt/1000);
    this.player.setAlpha(this.elapsed<this.immuneEnd&&Math.floor(this.elapsed/100)%2?.45:1);
    if(this.starEnd>this.elapsed&&Math.floor(this.elapsed/160)%2)this.player.setTint(0xffeb9a);else this.player.clearTint();
    this.hud.update();
    this.player.x=Phaser.Math.Clamp(this.player.x,10,this.worldWidth-12);
    const camera=this.cameras.main;
    this.layers.forEach((layer,i)=>layer.tilePositionX=Math.round(camera.scrollX*(i?.40:.12)));
    if(this.player.y>this.level.height+60)this.respawn();
    const check=this.level.checks?.[this.checkIndex];
    if(check!==undefined&&this.player.x>=check*32 && this.player.body.blocked.down){
      const tile=this.level.ground.find(([x,,w])=>check>=x&&check<x+w);
      this.checkpoint=[check*32+12,tile[1]*32];this.checkIndex++;
    }
    if(!this.encounter&&this.player.x>=this.level.goal&&this.player.body.blocked.down)this.finish();
  }
}
