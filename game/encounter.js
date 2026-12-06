import {input} from './input.js';
import {motion} from './config.js';
export class Encounter {
  constructor(s){
    this.s=s; this.ladders=s.level.ladders.map(([c,b,t])=>({x:c*32,bottom:b*32,top:t*32}));
    for(const l of this.ladders)for(let y=l.top;y<l.bottom;y+=32)s.add.image(l.x,y,'world-props','ladder').setOrigin(.5,0).setDepth(1);
    this.don=s.add.sprite(632,128,'don-maki').setOrigin(.5,93/96).play('don-idle');
    this.valve=s.add.image(582,128,'world-props','valve-switch').setOrigin(.5,1);
    this.next=1100;this.rolls=[];
    this.don.on('animationcomplete-don-windup',()=>{
      if(s.finished||s.dying)return;
      this.don.play('don-throw').chain(['don-recover','don-idle']);
      this.launch();
    });
  }
  climb(hero,upPressed,jump){
    const p=hero.sprite,s=this.s,dir=Number(input.down('down'))-Number(input.down('up'));
    if(s.elapsed<hero.hurtUntil)return false;
    if(!hero.ladder&&dir){
      hero.ladder=this.ladders.find(l=>Math.abs(l.x-p.x)<=20 && (dir<0?p.y>l.top+3&&p.y<=l.bottom+4:p.y>=l.top-3&&p.y<l.bottom-4));
      if(hero.ladder){p.body.reset(hero.ladder.x,p.y);p.body.allowGravity=false;}
    }
    const l=hero.ladder;if(!l)return false;
    const atTop=p.y<=l.top+1&&dir<0, atBottom=p.y>=l.bottom-1&&dir>0;
    const side=input.down('left')||input.down('right');
    if(atTop||atBottom||jump||(side&&!dir&&p.y>l.top+48)){
      if(atTop||atBottom)p.body.reset(l.x,atTop?l.top:l.bottom);
      hero.ladder=null;p.body.allowGravity=true;p.setVelocity(0,jump?-motion.jump:0);
      hero.jumped=jump;
      if(atTop){s.checkpoint=[l.x,l.top];s.effect('coin');}
      return true;
    }
    p.setAcceleration(0).setVelocity(0,dir*motion.climb);
    if(p.anims.currentAnim?.key!=='x-climb')p.play('x-climb');
    if(dir)p.anims.resume();else p.anims.pause();
    return true;
  }
  launch(){
    if(Math.abs(this.s.player.x-596)<72&&Math.abs(this.s.player.y-128)<64)return;
    const s=this.s,r=s.physics.add.image(596,104,'giant-roll').setDepth(4);r.body.allowGravity=false;
    r.setCircle(20,12,12);r.floor=0;r.dir=-1;r.falling=false;this.rolls.push(r);
    const hit=s.physics.add.overlap(s.player,r,()=>s.damage(r.x));
    r.once('destroy',()=>{if(hit.world)hit.destroy();});s.effect('throw');
  }
  update(dt){
    const s=this.s;
    if(s.elapsed>=this.next){this.don.play('don-windup');this.next=s.elapsed+(s.player.y<300?4400:5600);}
    // Successive beam ends lead onto the next beam, alternating left and right.
    const ends=[43,690,42,690,0];
    for(const r of this.rolls){
      if(!r.active)continue;
      r.angle+=r.dir*210*dt;
      if(r.falling){
        if(r.y>=128+r.floor*128-21){
          r.body.reset(r.x,128+r.floor*128-21);r.falling=false;r.body.allowGravity=false;r.dir*=-1;
        }
      }else{
        r.setVelocityX(r.dir*116);
        if(r.dir<0?r.x<=ends[r.floor]:r.x>=ends[r.floor]){
          if(r.floor===4){r.destroy();continue;}
          r.floor++;r.falling=true;r.setVelocity(0,35);r.body.allowGravity=true;
        }
      }
    }
    this.rolls=this.rolls.filter(r=>r.active);
    if(s.player.y<=130 && s.player.y>=90 && Math.abs(s.player.x-this.valve.x)<22)s.finish();
  }
  stop(){this.rolls.forEach(r=>r.destroy());this.valve.setFrame('valve-open');this.don.play('don-defeat');}
}
