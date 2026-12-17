'use strict';
const canvas=document.getElementById('game'), ctx=canvas.getContext('2d',{alpha:false});
const W=1280,H=720,PI=Math.PI,TAU=PI*2, BACK=515, FRONT=664, STEP=1/60;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),mix=(a,b,t)=>a+(b-a)*t;
const rnd=(a,b)=>a+Math.random()*(b-a),sign=n=>n<0?-1:1;
const art={},say=s=>document.getElementById('announce').textContent=s;
let scene='title',menuIndex=0,prior='title',sceneTime=0,clock=0,gameTime=0,high=0;
let input={},tap={},mx=0,my=0,device='keys',padConnected=false;
let P,S,stats,checkpoint,slow=0,screenHit=0,shake=0,freeze=0;
try{high=+localStorage.getItem('magicalMelee.best')||0}catch{}
function setScene(name){
  scene=name;menuIndex=0;sceneTime=0;tap={};hover='';buttons=[];
  say(({title:'Magical Melee. Start game. How to play.',help:'How to play. Press Escape to go back.',pause:'Paused.',win:'You saved the kingdom!',out:'Bunny is down. Retry this stage.',clear:'Stage clear!',play:'Fight!'})[name]);
}
function remember(){
  if(stats.score>high){high=stats.score;try{localStorage.setItem('magicalMelee.best',String(high))}catch{}}
}
function start(){
  stats={score:0,kos:0,best:0,rides:0};sound.fx('start');
  stage(0,0,100)
}
function retry(){
  stats={...checkpoint.stats};stage(checkpoint.index,checkpoint.form,100);sound.fx('start')
}
function advance(){
  stage(S.index+1,P.form,Math.min(100,P.hp+40));sound.fx('start')
}
function modeName(type) {return device==='pad'?type[1]:device==='touch'?type[2]||type[0]:type[0]}
const STAGES=[
  {name:'Blossom Vale',bg:'meadow',groups:['ssg','sggs','gws','wgsg'],reserves:['','','sg','Wss'],riders:[1450],items:[[485,594],[2560,573]]},
  {name:'Twilight Wood',bg:'forest',groups:['gsf','wwss','ggfsw','fwgw'],reserves:['','fgs','','Fgs'],riders:[2410],items:[[575,590],[1740,610],[3420,555]]},
  {name:'Midnight Palace',bg:'palace',groups:['wwgs','fgwsg','fwgw','b'],reserves:['fsw','wsg','fgws',''],riders:[1470],items:[[1040,607],[1740,549],[2720,575],[3490,590]]}
];
const TYPES={
  s:{name:'Shadow',sheet:'monsters',row:0,h:116,hp:36,speed:135,reach:98,wind:.42,damage:7,value:100},
  g:{name:'Goblin',sheet:'monsters',row:4,h:161,hp:59,speed:109,reach:148,wind:.53,damage:10,value:180},
  w:{name:'Werewolf',sheet:'monsters',row:8,h:217,hp:102,speed:170,reach:194,wind:.51,damage:13,value:300},
  f:{name:'Mind Flayer',sheet:'elites',row:0,h:190,hp:75,speed:96,reach:610,wind:.76,damage:10,value:320},
  b:{name:'King Umbra',sheet:'elites',row:4,h:295,hp:840,speed:145,reach:231,wind:.68,damage:16,value:3000}
};
const SEGMENT=1080,RIDE_TIME=5.6;
const CAPTAINS={
  W:{...TYPES.w,h:269,hp:381,speed:210,reach:226,name:'Briar Fang',value:1200},
  F:{...TYPES.f,h:250,hp:404,speed:147,reach:765,name:'Hex Widow',value:1700}
};
function stage(index,form,hp){
  checkpoint={index,form,stats:{...stats}};
  shake=freeze=slow=screenHit=gameTime=0;
  const map=STAGES[index];
  P={x:198,y:594,z:0,vz:0,dir:1,form,hp,hpShown:hp,atk:null,atkWait:0,chain:0,chainWait:0,ride:0,charge:false,
    inv:0,hit:0,kb:0,moving:false,stride:0,dash:0,dashWait:0,dashX:0,dashY:0,land:0,glow:0,castWait:0,
    combo:0,comboTime:0,puff:0,hooves:0,buffer:null,airHit:false,lockNotice:0};
  S={index,map,area:0,cam:0,monsters:[],bullets:[],items:[],fx:[],trails:[],notification:null,
    live:false,opening:1.65,finish:0,lost:0,lastCue:0,formFlash:0,bossIntro:0,gone:0,shine:0,newBest:false};
  for(let [x,y] of map.items)drop('bottle',x,y);
  for(let x of map.riders)drop('pony',x,594);
  spawnArea();setScene('play')
}
function drop(kind,x,y){
  S.items.push({kind,x,y,age:0,taken:false,seed:rnd(0,TAU)})
}
function gate(){return S.area*SEGMENT+W}
function height(){return 180*(P.form===0?1:1.5)}
function spawn(code,x,y,wait=0){
  const elite=!!CAPTAINS[code],type=CAPTAINS[code]||TYPES[code],max=Math.round(type.hp*(code==='b'||elite?1.05:1.19+S.index*.39));
  code=code.toLowerCase();
  const m={code,type,x,y,hp:max,max,dir:-1,step:rnd(0,5),time:rnd(0,TAU),wait,
    state:'walk',timer:0,flash:0,shown:0,stun:0,kb:0,atkCD:.4,attack:0,pattern:0,dead:0,phase:0,
    walk:false,chargeWait:0,swing:false,far:0,lane:rnd(-13,13)};
  m.elite=elite;S.monsters.push(m);return m;
}
function spawnArea(){
  const roster=S.map.groups[S.area];S.live=true;S.reserves=S.map.reserves[S.area];
  const base=S.area*SEGMENT;
  for(let i=0;i<roster.length;i++){
    const x=base+[725,985,1130,1230,1290][i];
    const y=[584,530,638,597,551][i];
    const e=spawn(roster[i],roster[i]==='b'?base+905:x,y,[0,.6,1.25,2,2.7][i]);
    if(e.code==='b'){
      S.bossIntro=1.9;sound.fx('growl');P.ride=0;P.charge=false;P.inv=1.3;S.bullets=[];
      notify('KING UMBRA','Dodge the dragon’s charge!',2.15);
    }
  }
}
function sneakAttack(){
  const group=S.reserves;S.reserves='';
  if(!group)return;
  let x=clamp(P.x+440,S.cam+140,Math.min(gate()-141,S.cam+W-161));
  if(x-P.x<277)x=clamp(P.x-471,S.cam+134,gate()-145);
  for(let i=0;i<group.length;i++){
    let px=i===0?x:i===1?clamp(P.x+(x<P.x?348:-348),S.cam+88,gate()-89):clamp(x+(x<P.x?-155:155),S.cam+79,gate()-80);
    const e=spawn(group[i],px,[591,533,652,531][i],.73+i*.17);
    e.portal=e.wait;e.dir=sign(P.x-e.x);
    if(e.elite){
      notify(e.type.name.toUpperCase()+'!',e.code==='w'?'Jump over the lunging claws!':'Dash through the fan of spells!',1.86);
      sound.fx('growl')
    }
  }
}
function notify(title,sub,life=1.85){
  S.notification={title,sub,life,max:life};
  say(title+' '+sub)
}
function pop(x,y,text,col='#ffe64b',big=1){
  S.fx.push({kind:'word',x,y,text,col,big,t:0,life:.58,angle:rnd(-.27,-.08)})
}
function spray(x,y,n,col,hard=1){
  for(let i=0;i<n;i++){
    const angle=rnd(0,TAU),u=rnd(95,340)*hard;
    S.fx.push({kind:i%3===0?'star':i%3===1?'line':'dot',x,y,vx:Math.cos(angle)*u,vy:Math.sin(angle)*u-60,
      t:0,life:rnd(.2,.51),size:rnd(3,11)*hard,col:i%4===0?'#fffde3':col,angle})
  }
}
function ring(x,y,r,col,life=.35){S.fx.push({kind:'ring',x,y,r,col,t:0,life})}
function dust(x,y,col='#fff6d7'){
  for(let i=0;i<3;i++)S.fx.push({kind:'dust',x:x+rnd(-13,13),y:y+rnd(-5,2),vx:rnd(-35,35),vy:rnd(-35,-15),
    size:rnd(4,12),col,t:0,life:rnd(.2,.4)})
}
function effects(dt){
  for(const f of S.fx){
    f.t+=dt;
    if(f.vx!==undefined){f.x+=f.vx*dt;f.y+=f.vy*dt;if(f.kind!=='dust')f.vy+=540*dt}
  }
  S.fx=S.fx.filter(f=>f.t<f.life).slice(-240);
  for(const t of S.trails)t.life-=dt;
  S.trails=S.trails.filter(t=>t.life>0)
}
function triggerPower(){
  P.form++;P.glow=1.4;P.hp=Math.min(100,P.hp+12);P.inv=1.65;P.atk=null;P.hit=0;P.kb=0;
  stats.score+=500;S.formFlash=.7;slow=.56;shake=.23;sound.fx('bottle');
  for(let m of S.monsters)if(!m.dead&&Math.abs(m.x-P.x)<260&&m.code!=='b'){
    m.kb=sign(m.x-P.x)*350;m.stun=.65;m.state='walk'
  }
  ring(P.x,P.y-105,260,'#fff8e2',.62);spray(P.x,P.y-110,36,'#ff307d',1.6);
  const [title,sub]=[[],['POWER UP!','50% taller  •  Stronger strikes'],['PINK VOLTAGE!','Electric strikes chain to nearby foes'],['FAIRY FORM!',modeName(['I','RT','CHI'])+'  •  Fire pink chi blasts']][P.form];
  notify(title,sub,2.25)
}
function mount(item){
  item.taken=true;P.ride=RIDE_TIME;P.dir=1;P.x=item.x;P.y=item.y;P.vz=P.z=0;P.charge=false;P.atk=null;P.hit=P.kb=P.dash=0;
  P.hop=null;P.buffer=null;P.inv=.67;
  stats.rides++;sound.fx('mount');spray(P.x,P.y-80,26,'#fff460',1.25);
  notify('RAINBOW RIDE!',modeName(['Hold J to charge  •  Space to hop off','Hold X to charge  •  A to hop off','Hold punch to charge  •  Jump to hop off']),2.65)
}
function dismount(){
  P.ride=0;P.charge=false;P.z=65;P.vz=270;P.inv=.92;P.airHit=false;
  spray(P.x,P.y-85,18,'#ffda39');sound.fx('jump');
}
function collect(dt){
  for(const item of S.items){
    item.age+=dt;
    if(item.taken)continue;
    const dx=Math.abs(item.x-P.x),dy=Math.abs(item.y-P.y);
    if(item.kind==='pony'){
      if(!P.ride&&P.z>0&&P.z<116&&P.vz<0&&dx<=121&&dy<=68)mount(item);
      continue;
    }
    if(item.kind==='bottle'&&P.form>=3)item.kind='heart';
    if(dx>(P.ride?85:52)||dy>(P.ride?64:43)||P.z>44)continue;
    item.taken=true;
    if(item.kind==='bottle')triggerPower();
    else if(item.kind==='heart'){
      const hp=Math.min(22,100-P.hp);
      P.hp+=hp;stats.score+=hp?100:400;
      pop(P.x,P.y-121,hp?'+'+hp+' HP':'+400','#80ffe2',.73);sound.fx('heal');spray(P.x,P.y-72,14,'#ff6396')
    }else{
      stats.score+=250;pop(P.x,P.y-98,'+250','#ffec39',.62);sound.fx('tap')
    }
  }
  S.items=S.items.filter(item=>!item.taken&&item.x>S.cam-150);
}
function hurt(damage,from,force=1){
  if(P.hit>0||P.inv>0||P.dash>0||P.charge||S.finish||S.lost)return;
  if(P.ride>0)damage=Math.ceil(damage*.5);
  P.hp=Math.max(0,P.hp-damage);P.inv=1.04;P.hit=.28;P.atk=null;P.kb=sign(P.x-from)*310*force;
  P.combo=P.chain=0;P.buffer=null;screenHit=.3;shake=.2;freeze=.048;
  spray(P.x,P.y-height()*.5,14,'#ff2945');sound.fx('hurt');
  if(P.hp===0){S.lost=1.28;P.ride=0;sound.fx('lose')}
}
function damage(m,dmg,kick,dir,kind){
  if(m.dead)return;
  let boss=m.code==='b',electric=kind==='arc';
  m.hp-=dmg;m.flash=.13;m.shown=2.25;
  if(!boss&&!m.elite){
    m.stun=kick?.45:.27;m.kb=dir*(kick?428:124);m.state='walk';m.atkCD=.38
  }else m.kb=dir*(kick?82:32);
  P.combo++;P.comboTime=1.95;stats.best=Math.max(stats.best,P.combo);
  stats.score+=10+5*Math.min(P.combo,20);
  let x=m.x-dir*m.type.h*.2,y=m.y-m.type.h*.57;
  S.fx.push({kind:'impact',x,y,t:0,life:.18,r:kick?86:57,angle:rnd(0,TAU),col:kind==='chi'||electric?'#ff5cae':'#ffce21'});
  spray(x,y,kick?15:8,electric||P.form>1?'#ff509a':'#ffe040',kick?1.2:.87);
  if(!electric){
    if(kick||P.combo%3===1)pop(x+dir*9,y-50,(kind==='pony'?'WHAM!':kind==='chi'?'ZAP!':kick?'BAM!':P.combo%2?'POW!':'WHACK!'),kick?'#ff5685':'#ffea43',kick?1:.82);
    shake=Math.max(shake,kick?.21:.11);freeze=Math.max(freeze,kick?.058:.031);sound.fx(kick?'boom':'smack')
  }
  if(m.hp<=0){
    m.hp=0;m.dead=.55;m.kb=dir*(boss?90:325);stats.kos++;stats.score+=m.type.value;
    if(boss){shake=.52;slow=.52;S.bullets=[];for(let other of S.monsters)if(other!==m&&!other.dead)other.dead=.45}
    else if(stats.kos%5===0)drop('heart',m.x,m.y);
    else if(stats.kos%3===0)drop('star',m.x,m.y)
  }
}
const moves={
  jab:[.23,.062,5,15,108],cross:[.285,.09,6,20,128],finish:[.435,.14,7,34,166],
  kick:[.42,.128,7,30,168],air:[.38,.055,11,35,162],chi:[.395,.125,5,44,0]
};
function beginAttack(kind){
  const [duration,wind,frame,power,reach]=moves[kind];
  if(kind==='air')P.airHit=true;
  let nearest=null,best=1e6;
  for(const m of S.monsters){
    let dx=m.x-P.x,dy=m.y-P.y,dist=Math.abs(dx)+Math.abs(dy)*1.35+(dx*P.dir<0?48:0);
    if(!m.dead&&dist<best&&Math.abs(dy)<(kind==='chi'?90:62)&&Math.abs(dx)<(kind==='chi'?800:230)){
      nearest=m;best=dist
    }
  }
  const cornered=P.x>gate()-62||P.x<S.cam+59;
  if(nearest&&(cornered||Math.abs(mx)<.3||Math.abs(nearest.x-P.x)<48))P.dir=sign(nearest.x-P.x);
  P.atk={kind,duration,wind,frame,power,reach,t:0,done:false,hits:new Set(),dir:P.dir};
  P.buffer=null;
  if(kind==='chi'){P.castWait=.43;P.chain=0}
  else if(['jab','cross','finish'].includes(kind)){P.chain=(P.chain+1)%3;P.chainWait=.71}
  else P.chain=0
}
function strike(a,dt){
  a.t+=dt;
  if(a.t>=a.wind&&!a.done){
    a.done=true;
    if(a.kind==='chi'){
      const target=S.monsters.filter(m=>!m.dead&&(m.x-P.x)*a.dir>-12&&Math.abs(m.y-P.y)<90)
        .sort((a,b)=>Math.abs(a.x-P.x)-Math.abs(b.x-P.x))[0];
      let dy=target?clamp((target.y-P.y)*895/Math.max(120,Math.abs(target.x-P.x)-105),-270,270):0;
      S.bullets.push({kind:'chi',x:P.x+a.dir*108,y:P.y,z:P.z+172,vx:a.dir*925,vy:dy,life:1.12,hits:new Set(),power:a.power});
      sound.fx('chi');ring(P.x+a.dir*124,P.y-P.z-171,66,'#fff5db',.25);
    }else sound.fx('swipe')
  }
  if(a.kind!=='chi'&&a.t>=a.wind&&a.t<a.wind+(a.kind==='air'?.303:.135)){
    const hard=['kick','finish','air'].includes(a.kind),size=height()/180,reach=a.reach*(.58+.42*size);
    for(let m of S.monsters){
      let dx=(m.x-P.x)*a.dir;
      if(m.dead||a.hits.has(m)||dx< -39||dx>reach+m.type.h*.21||Math.abs(m.y-P.y)>52+P.form*5||P.z>m.type.h+25)continue;
      a.hits.add(m);
      damage(m,Math.round(a.power*[1,1.44,1.63,1.8][P.form]),hard,a.dir,'hit');
      if(P.form>=2){
        let other=S.monsters.find(o=>o!==m&&!o.dead&&!a.hits.has(o)&&Math.abs(o.x-m.x)<255&&Math.abs(o.y-m.y)<110);
        const target=other||m;
        S.fx.push({kind:'arc',x:other?m.x:P.x,y:other?m.y-m.type.h*.6:P.y-155,x2:target.x,y2:target.y-target.type.h*.51,t:0,life:.21});
        if(other)damage(other,14,false,a.dir,'arc');
      }
    }
  }
  if(a.t>=a.duration)P.atk=null;
}
function stepRider(dt){
  if(tap.jump||P.ride<=dt){dismount();return}
  P.ride-=dt;P.charge=(input.punch||input.kick||input.dash)&&P.hit<=0;
  if(Math.abs(mx)>.2)P.dir=sign(mx);
  const vx=P.charge?P.dir*685:mx*354;
  if(P.hit<=0){P.x+=vx*dt;P.y+=my*(P.charge?307:233)*dt}
  P.moving=!!(mx||my||P.charge);
  if(P.moving){P.stride+=dt*(P.charge?13:9);P.hooves-=dt;
    if(P.hooves<0){sound.fx('hoof');P.hooves=P.charge?.136:.228;dust(P.x-P.dir*74,P.y)}
  }
  if(P.charge){
    for(let m of S.monsters){
      const dx=(m.x-P.x)*P.dir;
      if(!m.dead&&m.chargeWait<=0&&dx>=-73&&dx<=159&&Math.abs(m.y-P.y)<81){
        damage(m,123,true,P.dir,'pony');m.chargeWait=.42;
      }
    }
  }
}
function stepPlayer(dt){
  for(const k of ['chainWait','inv','hit','dashWait','glow','comboTime','castWait','land','lockNotice'])P[k]=Math.max(0,P[k]-dt);
  if(!P.comboTime)P.combo=0;
  if(!P.chainWait)P.chain=0;
  P.hpShown=mix(P.hpShown,P.hp,.09);
  P.x+=P.kb*dt;P.kb*=.867;
  if(P.ride){stepRider(dt);return}
  if(tap.chi&&P.form<3&&P.lockNotice<=0){
    P.lockNotice=2;notify('CHI BLAST','Collect '+(3-P.form)+' more pink bottle'+(P.form===2?'':'s')+' to unlock',1.5)
  }
  if(tap.chi&&P.form===3||tap.punch||tap.kick)P.buffer={kind:tap.kick?'kick':tap.chi?'chi':'punch',time:.17};
  if(P.buffer&&(P.buffer.time-=dt)<0)P.buffer=null;
  if(P.hit<=0&&!P.dash&&!P.hop){
    if(tap.dash&&!P.dashWait){
      P.atk=null;P.dash=.183;P.dashWait=.68;P.inv=Math.max(P.inv,.258);
      P.dashX=mx||(!my?P.dir:0);P.dashY=my;if(mx)P.dir=sign(mx);
      sound.fx('dash');dust(P.x,P.y)
    }else if(tap.jump&&P.z<=0){
      P.atk=null;P.vz=P.form===3?785:735;P.airHit=false;sound.fx('jump');dust(P.x,P.y);
      const pony=S.items.find(o=>o.kind==='pony'&&Math.abs(o.x-P.x)<=192&&Math.abs(o.y-P.y)<=85&&o.x<=gate()-56);
      if(pony){P.hop=pony;P.dir=sign(pony.x-P.x);P.vz=712;P.inv=.68}
    }
  }
  if(P.z>0||P.vz>0){
    P.z+=P.vz*dt;P.vz-=1910*dt;
    if(P.z<=0){P.z=P.vz=0;P.land=.083;dust(P.x,P.y);if(P.atk?.kind==='air')P.atk=null}
  }
  if(P.hop){
    P.x=mix(P.x,P.hop.x,.107);P.y=mix(P.y,P.hop.y,.128);
    if(P.vz<0&&P.z<=116){mount(P.hop);return}
    return
  }
  if(P.dash>0){
    P.x+=P.dashX*1000*dt;P.y+=P.dashY*621*dt;
    if(Math.floor(P.dash*60)%2===0)S.trails.push({x:P.x,y:P.y-P.z,dir:P.dir,life:.21,form:P.form});
    P.dash=Math.max(0,P.dash-dt);return
  }
  if(P.hit>0){P.moving=false;return}
  if(!P.atk){
    if(Math.abs(mx)>.2)P.dir=sign(mx);
    const action=P.buffer?.kind||(input.chi&&P.form===3?'chi':input.kick?'kick':input.punch?'punch':null);
    if(action==='chi'&&P.form===3){
      if(!P.castWait)beginAttack('chi')
    }else if(action&&action!=='chi'){
      if(P.z>0){if(!P.airHit)beginAttack('air')}
      else beginAttack(action==='kick'?'kick':['jab','cross','finish'][P.chain])
    }
  }
  const a=P.atk,air=P.z>0,speed=(P.form===3?347:312)*(a&&!air?.34:1);
  P.moving=!!(mx||my);
  if(P.moving){
    P.x+=mx*speed*dt;P.y+=my*speed*.68*dt;P.stride+=dt*10.7;
    P.puff-=dt;if(!a&&!air&&P.puff<0){P.puff=.17;dust(P.x-P.dir*33,P.y)}
  }
  if(a){
    if(a.kind!=='chi'&&a.t<a.wind+.051)P.x+=a.dir*dt*(air?205:127);
    strike(a,dt)
  }
}

