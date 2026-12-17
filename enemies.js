// Enemy state machines, incoming attacks, hit detection and stage progression.
function windup(m,action,time){
  m.attack=action;m.state='wind';m.timer=m.wind=time;m.swing=false;m.pattern++;
  m.aim={x:P.x,y:P.y};m.dir=sign(P.x-m.x);
}
function unleash(m){
  const action=m.attack,boss=m.code==='b';
  m.state='strike';m.timer=m.duration=action==='rush'?.49:.25;
  if(action==='orb'||action==='fan'){
    const spd=boss?413:286;
    const vy=clamp((m.aim.y-m.y)*spd/Math.max(130,Math.abs(m.aim.x-m.x)-80),-185,185);
    for(let d of (boss||m.elite?[-93,0,93]:[0])){
      S.bullets.push({kind:'curse',x:m.x+m.dir*70,y:m.y,z:boss?143:106,vx:m.dir*spd,vy:vy+d,life:3.55,power:boss?13:10})
    }
    sound.fx('hex');m.swing=true
  }else sound.fx(action==='rush'?'growl':'swipe')
}
function monsterStep(m,dt){
  const t=m.type,boss=m.code==='b';
  m.time+=dt;
  for(const k of ['flash','shown','stun','atkCD','chargeWait'])m[k]=Math.max(0,m[k]-dt);
  m.x+=m.kb*dt;m.kb*=.88;
  if(m.dead>0){
    m.dead-=dt;
    if(m.dead<=0){m.gone=true;spray(m.x,m.y-t.h*.42,boss?45:12,boss?'#ffdb46':'#b875ec',1.15)}
    return
  }
  m.x=clamp(m.x,S.cam+58,gate()-55);
  if((m.wait-=dt)>0||m.stun>0||S.lost>0)return;
  const dx=P.x-m.x,dy=P.y-m.y,ax=Math.abs(dx),ay=Math.abs(dy);
  if(boss&&m.phase===0&&m.hp<=m.max*.54){
    m.phase=1;m.atkCD=0;
    for(let i of [-1,1]){
      let e=spawn(i<0?'s':'w',clamp(m.x+i*287,S.cam+112,gate()-117),i<0?530:638,.57);
      ring(e.x,e.y-78,147,'#8840c8',.48);spray(e.x,e.y-80,18,'#983ccf',1.25)
    }
    windup(m,'fan',.61);sound.fx('growl');return
  }
  if(m.state==='wind'){
    m.timer-=dt;
    if(m.timer<=0)unleash(m);
    return
  }
  if(m.state==='strike'){
    m.timer-=dt;
    if(!m.swing||m.attack==='rush'){
      if(m.attack==='rush')m.x+=m.dir*dt*1020;
      else if(m.timer>.13)m.x+=m.dir*dt*(m.code==='w'?470:158);
      m.x=clamp(m.x,S.cam+54,gate()-55);
      if(!m.swing&&ay<(boss?67:45)&&ax<=t.reach+(boss?25:16)&&dx*m.dir>=-52&&P.z<(boss?115:87)){
        hurt(t.damage,m.x,boss?1.48:1);m.swing=true
      }
    }
    if(m.timer<=0){
      m.state='walk';m.atkCD=boss?(m.phase?.32:.53):m.code==='f'?1.74:rnd(.68,1.15);
      if(m.attack==='rush')shake=.15;
    }
    return
  }
  m.dir=sign(dx);m.walk=false;
  const ranged=m.code==='f';
  if(!m.atkCD){
    if(m.elite&&m.code==='w'&&ay<54&&ax<564&&m.pattern%2===0){
      windup(m,'rush',.74);return
    }
    if(boss&&ax<775&&(ax>265||m.pattern%3===2)){
      const rush=ay<79&&ax>225&&m.pattern%2===0;
      windup(m,rush?'rush':'fan',m.phase?.53:.76);return;
    }
    if(ax<t.reach&&(ranged||ay<38)){
      windup(m,ranged?'orb':'claw',t.wind*(boss&&m.phase?.8:1));return
    }
  }
  let target=ranged?359:t.reach*.68;
  let vx=ax>target+12?m.dir:ax<target-20?-m.dir*.48:0;
  let vy=clamp((dy+m.lane)/43,-1,1);
  for(const other of S.monsters){
    if(other===m||other.dead)continue;
    const sepX=m.x-other.x,sepY=m.y-other.y;
    if(Math.abs(sepX)<104&&Math.abs(sepY)<57){
      vx+=sign(sepX)*.43;vy+=sign(sepY)*.52
    }
  }
  if(Math.abs(vx)+Math.abs(vy)>.12){
    const pace=t.speed*(boss&&m.phase?1.31:1);
    m.x=clamp(m.x+clamp(vx,-1.1,1.1)*pace*dt,S.cam+54,gate()-55);
    m.y=clamp(m.y+clamp(vy,-1,1)*pace*.79*dt,BACK,FRONT);
    m.step+=dt*(m.code==='w'?8:6.6);m.walk=true
  }
}
function projectiles(dt){
  for(const b of S.bullets){
    b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;b.vy*=.991;
    if(b.kind==='chi'){
      b.z=mix(b.z,105,.058);
      for(const m of S.monsters){
        if(m.dead||b.hits.has(m)||Math.abs(m.x-b.x)>m.type.h*.32+33||Math.abs(m.y-b.y)>61||b.z>m.type.h+70)continue;
        b.hits.add(m);damage(m,b.power,true,sign(b.vx),'chi');b.power=28;
        if(b.hits.size>=2){b.life=0;break}
      }
    }else if(Math.abs(b.x-P.x)<54&&Math.abs(b.y-P.y)<37&&P.z<b.z+7){
      hurt(b.power,b.x-sign(b.vx)*35);
      spray(b.x,b.y-b.z,9,'#bd71ff');b.life=0
    }
  }
  S.bullets=S.bullets.filter(b=>b.life>0&&b.x>S.cam-120&&b.x<S.cam+W+150&&b.y>BACK-55&&b.y<FRONT+60);
}
function finish(){
  if(P.hp===0)return;
  S.finish=1.5;S.bullets=[];S.notification=null;P.atk=null;P.moving=P.charge=false;
  sound.fx('clear');stats.score+=1000+P.hp*10;S.newBest=stats.score>high;remember()
}
function step(dt){
  if(freeze>0){freeze-=dt;return}
  screenHit=Math.max(0,screenHit-dt);shake=Math.max(0,shake-dt);
  if(slow>0){slow=Math.max(0,slow-dt);dt*=.24}
  S.formFlash=Math.max(0,S.formFlash-dt);S.bossIntro=Math.max(0,S.bossIntro-dt);
  gameTime+=dt;effects(dt);
  if(S.notification&&(S.notification.life-=dt)<=0)S.notification=null;
  S.opening=Math.max(0,S.opening-dt);
  if(S.finish){
    S.finish-=dt;P.z=Math.max(0,P.z-303*dt);
    if(S.finish<=0)setScene(S.index===2?'win':'clear');
    return
  }
  if(S.lost){
    S.lost-=dt;
    if(S.lost<=0){remember();setScene('out')}
    return
  }
  if(!S.ready){
    S.ready=!!(mx||my||input.punch||input.jump||input.kick||input.dash||input.chi||tap.jump||tap.dash||tap.punch||tap.kick||tap.chi);
    if(!S.ready)return
  }
  stepPlayer(dt);
  P.x=clamp(P.x,S.cam+54,gate()-56);P.y=clamp(P.y,BACK,FRONT);
  collect(dt);
  for(const m of S.monsters)monsterStep(m,dt);
  S.monsters=S.monsters.filter(m=>!m.gone);
  projectiles(dt);
  if(S.reserves&&S.live&&!S.lost&&S.monsters.filter(e=>!e.dead).length<=1)sneakAttack();
  if(!S.monsters.length&&S.live&&!S.lost){
    if(S.area===S.map.groups.length-1){finish();return}
    S.area++;S.live=false;S.bullets=[];S.gone=gameTime;sound.fx('tap');
  }
  if(!S.live&&P.x>=S.area*SEGMENT+62)spawnArea();
  const aim=clamp(P.x-(P.charge?401:440),S.cam,gate()-W);
  S.cam=mix(S.cam,aim,.115);
  if(aim-S.cam<.25)S.cam=aim;
}

