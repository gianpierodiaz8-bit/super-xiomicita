import {actor} from './config.js';

export class Objects {
  constructor(s) {
    this.s=s;this.foes=[];this.movers=[];this.traps=[];
    const l=s.level;
    for(const [c,r,key] of l.pickups??[])this.pickup(c*32,r*32,key);
    for(const [c,r,count] of l.coins??[])for(let i=0;i<count;i++)this.pickup(c*32+i*26,r*32,'maki-token');
    for(const [c,r,item] of l.boxes??[]) {
      const box=s.physics.add.staticSprite(c*32,r*32-94,'surprise-box').play('box-closed');
      box.body.setSize(28,28).setOffset(2,2);
      s.physics.add.collider(s.player,box,()=>{
        if(box.used || !s.player.body.blocked.up)return;
        box.used=true;box.play('box-activate').chain('box-used');s.effect('box');
        const prize=this.pickup(box.x,box.y-29,item);
        s.tweens.add({targets:prize,x:box.x+45,y:box.y-35,duration:260,onComplete:()=>{
          if(prize.active)s.tweens.add({targets:prize,y:r*32-24,duration:440,ease:'Quad.In'});
        }});
        s.tweens.add({targets:box,y:box.y-4,duration:80,yoyo:true});
      });
    }
    for(const [a,b,r,key,speed] of l.foes??[]){
      const f=actor(s,(a+b)*16,r*32,key).setVelocityX(-speed).play(key+'-patrol');
      f.body.allowGravity=false;
      Object.assign(f,{left:a*32,right:b*32,speed,kind:key});this.foes.push(f);
      s.physics.add.overlap(s.player,f,()=>{
        if(s.finished||s.dying)return;
        const p=s.player, stomp=p.body.velocity.y>20 && p.body.prev.y+p.body.height<=f.body.top+12;
        if(stomp||s.starEnd>s.elapsed){
          if(stomp)p.setVelocityY(-235);
          f.disableBody(false,false).play(key+'-defeat');s.effect('stomp');
          s.tweens.add({targets:f,y:f.y+6,alpha:0,duration:230,onComplete:()=>f.destroy()});
        }else s.damage(f.x);
      });
    }
    for(const [c,r,n,dx,dy,period] of l.movers??[]){
      const frame=s.cache.json.get('catalog').textures[l.theme+'-tiles'].tiles.moving;
      const platform=s.add.tileSprite(c*32,r*32,n*32,32,l.theme+'-tiles',frame).setOrigin(0);
      s.physics.add.existing(platform);platform.body.allowGravity=false;
      platform.body.setImmovable(true).setFriction(1,1).setSize(n*32,10,false).setOffset(0,0);
      this.movers.push({platform,x:c*32,y:r*32,dx:dx*32,dy:dy*32,period});
      s.physics.add.collider(s.player,platform,undefined,(p,m)=>p.body.prev.y+p.body.height<=m.body.top+7&&p.body.velocity.y>=-5);
    }
    for(const [c,n] of l.liquid??[]){
      for(let i=0;i<n;i++)s.add.sprite((c+i)*32,246,'factory-tiles').setOrigin(0).play('wasabi-liquid');
      const zone=s.add.zone((c+n/2)*32,262,n*32,28);
      s.physics.add.existing(zone,true);s.physics.add.overlap(s.player,zone,()=>s.respawn());
    }
    for(const [c,r] of l.crates??[]) {
      const crate=s.physics.add.image(c*32,56,'world-props','kitchen-crate');crate.body.allowGravity=false;
      crate.body.setSize(30,20);this.traps.push({crate,ground:r*32,state:'idle',due:0});
      s.physics.add.overlap(s.player,crate,()=>{if(crate.body.velocity.y>0)s.damage(crate.x);});
    }
  }
  pickup(x,y,key){
    const s=this.s, item=actor(s,x,y,key).play(key);item.body.allowGravity=false;
    s.physics.add.overlap(s.player,item,()=>{
      if(s.finished||s.dying||!item.active)return;
      item.destroy();s.effect(key==='maki-token'?'coin':'power');
      if(key==='maki-token')s.tokens++;
      if(key==='extra-life')s.life=Math.min(3,s.life+1);
      if(key==='turbo')s.turboEnd=s.elapsed+6500;
      if(key==='star-maki')s.starEnd=s.elapsed+6000;
      for(let i=0;i<5;i++){
        const dot=s.add.rectangle(x,y,3,3,0xffdd80).setDepth(8);
        s.tweens.add({targets:dot,x:x+Math.cos(i*1.256)*14,y:y-8+Math.sin(i*1.256)*12,alpha:0,duration:230,onComplete:()=>dot.destroy()});
      }
    });
    return item;
  }
  update(dt){
    const s=this.s;
    for(const f of this.foes)if(f.active&&f.body.enable){
      if(f.x<=f.left)f.setVelocityX(f.speed);
      if(f.x>=f.right)f.setVelocityX(-f.speed);
      f.setFlipX(f.body.velocity.x<0);
    }
    for(const m of this.movers){
      const phase=(1-Math.cos(s.elapsed*.001*2*Math.PI/m.period))/2;
      const step=Math.max(dt,1/60);
      m.platform.body.setVelocity((m.x+m.dx*phase-m.platform.x)/step,(m.y+m.dy*phase-m.platform.y)/step);
    }
    for(const t of this.traps){
      const c=t.crate;if(!c.active)continue;
      if(t.state==='idle'&&Math.abs(s.player.x-c.x)<108){
        t.state='warn';t.due=s.elapsed+650;
        t.mark=s.add.bitmapText(c.x,t.ground-16,'maki-font','!',16).setOrigin(.5).setTint(0xffdb74);
        s.tweens.add({targets:c,angle:7,yoyo:true,repeat:3,duration:70});
      }
      if(t.state==='warn'&&s.elapsed>=t.due){t.state='fall';t.mark.destroy();c.setAngle(0);c.body.allowGravity=true;}
      if(t.state==='fall'&&c.body.bottom>=t.ground){s.dust(c.x,t.ground);c.destroy();}
    }
  }
}
