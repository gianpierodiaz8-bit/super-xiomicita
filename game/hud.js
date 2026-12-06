import {label} from './config.js';
export class Hud {
  constructor(s){
    this.s=s;
    const image=(x,y,key,frame,scale=1)=>s.add.image(x,y,key,frame).setScale(scale).setDepth(90).setScrollFactor(0);
    const text=(x,y,value,size,color)=>label(s,x,y,value,size,color).setScrollFactor(0).setDepth(91);
    image(21,18,'portraits','hud-portrait',.92);
    this.hearts=[0,1,2].map(i=>image(49+i*18,18,'interface','heart-full',.9));
    image(241,19,'interface','level-panel');
    const copy=s.cache.json.get('copy');
    text(241,12,['NIVEL 1','NIVEL 2','ASCENSO','NIVEL 3'][s.index],8,0xf4b9e2);
    text(241,23,copy.stages[s.index],10,0xfff0d5);
    image(400,18,'interface','token-panel');image(383,18,'maki-token',0,.73);
    this.counter=text(409,18,'',11,0xfff0d5);
    this.power=image(19,48,'turbo',0,.85).setVisible(false);
    this.timer=text(45,48,'',10,0xfff0d5).setDropShadow(1,1,0x321c38,1);
    if(s.encounter){
      image(241,40,'interface','boss-track');
      this.meter=image(193,40,'interface','boss-fill').setOrigin(0,.5);
    }
    const hintY=s.encounter?61:48;
    const hint=text(240,hintY,copy.hints[s.index],10,0xfff0d5);
    const strip=s.add.rectangle(240,hintY,hint.width+18,17,0x321c38,.93).setScrollFactor(0).setDepth(90);
    s.tweens.add({targets:[hint,strip],alpha:0,delay:2000,duration:250,onComplete:()=>{hint.destroy();strip.destroy();}});
    this.update();
  }
  update(){
    const s=this.s;
    this.hearts.forEach((h,i)=>h.setFrame(i<s.life?'heart-full':'heart-empty'));
    this.counter.setText('x'+s.tokens);
    const star=s.starEnd>s.elapsed, time=Math.ceil(((star?s.starEnd:s.turboEnd)-s.elapsed)/1000);
    this.power.setVisible(time>0);this.timer.setText(time>0?time+' s':'');
    if(time>0)this.power.setTexture(star?'star-maki':'turbo',0);
    if(this.meter)this.meter.scaleX=Phaser.Math.Clamp((640-s.player.y)/512,0,1);
  }
}
