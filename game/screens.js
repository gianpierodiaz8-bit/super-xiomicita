import {background,label} from './config.js';
import {button,clearButtons} from './input.js';
import {progress,sound} from './state.js';
import {rooftop} from './epilogue.js';
function action(s,x,y,txt,fn,frame='instructions',scale=1.12){return button(s,x,y,frame,txt,fn,{caption:txt,scale});}
function panel(s,x,y,sx,sy){return s.add.image(x,y,'interface','result-panel').setScale(sx,sy);}
export class Screens extends Phaser.Scene {
  constructor(){super('screens');}
  create(data){
    clearButtons();this.page=data.page??'menu';this.copy=this.cache.json.get('copy');this.dataIn=data;
    document.body.classList.remove('playing');
    const theme=this.page==='post'?'kitchen':this.page==='victory'?'escape':'kingdom';
    this.layers=background(this,theme);this.cameras.main.fadeIn(180);
    this.events.once('shutdown',clearButtons);
    sound.music('menu');
    this[this.page]();
  }
  open(page){this.scene.restart({...this.dataIn,page});}
  play(save){this.scene.start('play',save??{index:0,tokens:0});}
  menu(){
    this.add.image(101,165,'portraits','menu-hero').setScale(2);
    this.add.image(299,57,'interface','title-lockup');
    for(const [x,y] of [[184,171],[202,151],[217,128]]){
      this.add.image(x,y,'maki-token',0);
    }
    const save=progress.read(), x=290;
    action(this,x,save?118:137,this.copy.menu[0],()=>save?this.open('newGame'):this.play(),'play');
    if(save)action(this,x,158,'CONTINUAR',()=>this.play(save));
    action(this,x,save?198:180,this.copy.menu[1],()=>this.open('instructions'));
    action(this,x,save?238:223,this.copy.menu[2],()=>this.open('credits'),'credits');
  }
  card(title,body){
    panel(this,240,116,1.77,1.7);
    label(this,240,49,title,17,0x743d66);
    label(this,240,124,body,12,0x321c38);
  }
  instructions(){
    this.card(this.copy.menu[1],this.copy.instructions);
    action(this,240,229,'VOLVER',()=>this.open('menu'));
  }
  credits(){this.card(this.copy.menu[2],this.copy.credits);action(this,240,229,'VOLVER',()=>this.open('menu'));}
  newGame(){
    this.card('NUEVA PARTIDA','¿Reemplazar el progreso guardado\ny empezar desde el Reino?');
    action(this,157,225,'VOLVER',()=>this.open('menu'));action(this,323,225,'JUGAR',()=>this.play(),'play');
  }
  defeat(){
    this.card('FIN DEL INTENTO','Se acabaron los corazones.\nPuedes reintentar este nivel.');
    action(this,156,225,'MENÚ',()=>this.open('menu'));action(this,324,225,'REINTENTAR',()=>this.play(this.dataIn),'play');
  }
  victory(){
    this.add.image(75,188,'portraits','victory-hero').setScale(1.26);
    this.add.image(285,38,'interface','level-panel').setScale(2.35,2.08);
    const v=this.copy.victory;
    label(this,285,25,v[0],14,0xffe39c);label(this,285,49,v[1],20,0xffb8db);
    panel(this,310,148,1.44,1.32);
    v.slice(2).forEach((line,i)=>{const t=label(this,310,[102,135,167,195][i],line,10,0x321c38);t.setMaxWidth(286);});
    action(this,167,242,'MENÚ',()=>this.open('menu'),'credits');
    action(this,339,242,'POSCRÉDITOS',()=>this.open('post'),'play');
    this.time.delayedCall(13500,()=>this.open('post'));
  }
  post(){
    for(let i=0;i<15;i++)this.add.image(i*32,217,'kitchen-tiles',1).setOrigin(0);
    this.add.sprite(88,217,'don-maki').setOrigin(.5,93/96).play('don-idle');
    this.add.image(197,93,'interface','speech').setScale(1.38,1.3);
    label(this,197,87,this.copy.post.replace('cubrir ','cubrir\n'),11,0x321c38);
    const runner=this.add.sprite(265,217,'xiomicita').setOrigin(.5,60/64).play('x-idle');
    this.time.delayedCall(1550,()=>{runner.setFlipX(true).play('x-hurt');});
    this.time.delayedCall(2250,()=>{runner.setFlipX(false).play('x-run');this.tweens.add({targets:runner,x:525,duration:650,ease:'Quad.In'});});
    this.time.delayedCall(2950,()=>this.cameras.main.fadeOut(400));
    this.time.delayedCall(3370,()=>this.open('epilogue'));
  }
  epilogue(){rooftop(this,()=>this.open('ending'));}
  ending(){
    this.add.image(0,0,'night-background').setOrigin(0).setDisplaySize(480,270);
    action(this,151,245,'MENÚ',()=>this.open('menu'),'credits');
    action(this,327,245,'VOLVER A JUGAR',()=>this.play(),'play',1.34);
  }
  update(t){if(this.layers)this.layers[0].tilePositionX=100+Math.floor(t*.004);}
}
export class Pause extends Phaser.Scene {
  constructor(){super('pause');}
  create(){this.playScene=this.scene.get('play');this.render();}
  render(confirm){
    clearButtons();this.children.removeAll(true);
    this.add.rectangle(240,135,480,270,0x211125,.72);panel(this,240,136,1.55,2.18);
    label(this,240,46,confirm?'¿SALIR DEL TRAMO?':'PAUSA',18,0x743d66);
    if(confirm){
      label(this,240,113,'Volverás al inicio de este nivel.\nLos niveles anteriores están guardados.',11,0x321c38);
      action(this,161,183,'VOLVER',()=>this.render());
      action(this,317,183,'CONFIRMAR',()=>this.leave(confirm),'play');
    }else{
      action(this,240,91,'CONTINUAR',()=>this.resume(),'play');
      action(this,240,133,'REINICIAR',()=>this.render('restart'));
      action(this,240,175,'MENÚ PRINCIPAL',()=>this.render('menu'));
      action(this,240,217,sound.muted?'SONIDO: NO':'SONIDO: SÍ',()=>{sound.muted=!sound.muted;this.render();},'credits');
    }
  }
  resume(){clearButtons();this.scene.stop();this.scene.resume('play');this.playScene.controls();}
  leave(target){
    const s=this.playScene;clearButtons();this.scene.stop('play');
    if(target==='menu')this.scene.start('screens',{page:'menu'});
    else this.scene.start('play',{index:s.index,tokens:s.entry});
  }
}
