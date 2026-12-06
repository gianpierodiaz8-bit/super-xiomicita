import { motion,actor } from './config.js';
import { input } from './input.js';
export class Hero {
  constructor(scene,x,y) {
    this.s=scene; this.sprite=actor(scene,x,y,'xiomicita').setDepth(5);
    this.sprite.setMaxVelocity(motion.turbo,motion.fall);
    this.groundUntil=this.jumpUntil=this.landing=this.hurtUntil=-Infinity;
    this.wasGround=false; this.jumped=false;
  }
  update(now) {
    const p=this.sprite, b=p.body, grounded=b.blocked.down||b.touching.down;
    const jump=input.take('jump'), up=input.take('up');
    if(this.s.encounter?.climb(this,up,jump)) return;
    if(jump||up) this.jumpUntil=now+motion.buffer;
    if(grounded && b.velocity.y>=0) {
      this.groundUntil=now+motion.grace;
      this.jumped=false;
      if(!this.wasGround) {this.landing=now+95;this.s.dust(p.x,p.y);}
    }
    const axis=Number(input.down('right'))-Number(input.down('left'));
    const limit=now<this.s.turboEnd?motion.turbo:motion.run;
    p.setMaxVelocity(limit,motion.fall);
    if(now>=this.hurtUntil) {
      p.setAccelerationX(axis*(grounded?motion.acceleration:motion.air));
      p.setDragX(axis?0:motion.brake*(grounded?1:.48));
      if(axis)p.setFlipX(axis<0);
    }
    if(!this.jumped&&this.jumpUntil>=now&&this.groundUntil>=now&&now>=this.hurtUntil) {
      p.setVelocityY(-motion.jump); this.jumped=true; this.jumpUntil=this.groundUntil=-Infinity;
      this.s.effect('jump');this.s.dust(p.x,p.y);
    }
    if(!input.down('jump')&&!input.down('up')&&b.velocity.y < -motion.cut)p.setVelocityY(-motion.cut);
    let state=now<this.hurtUntil?'hurt':b.velocity.y< -2?'jump':!grounded?'fall':now<this.landing?'land':Math.abs(b.velocity.x)>90?'run':Math.abs(b.velocity.x)>5?'walk':'idle';
    const key='x-'+state;
    if(p.anims.currentAnim?.key!==key)p.play(key);
    if(state==='run' && now>(this.nextDust??0)){this.s.dust(p.x,p.y);this.nextDust=now+210;}
    this.wasGround=grounded;
  }
}
