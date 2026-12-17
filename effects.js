function drawMonster(m){
  const {x,y,dir,code,type,state}=m,h=type.h,magic=code==='f',boss=code==='b';
  let wind=state==='wind',swing=state==='strike',stagger=m.stun>0||m.dead||m.flash>.08;
  const pose=stagger?3:swing?2:wind?0:m.walk?Math.floor(m.step)%2:0;
  let bob=magic?16+8*sin(m.time*3.6):m.walk?Math.abs(sin(m.step*PI))*8:sin(m.time*5)*2;
  if(m.dead)bob+=sin(m.dead/.55*PI)*104;
  if(!m.dead)shadow(x,y,h*.408);
  if(m.portal&&m.wait>0&&!m.dead){
    const f=m.wait/m.portal;
    glow(x,y-h*.48,h*.78,'#b350ffa6');
    oval(x,y-6,102*f+18,17,'#3f1248ba','#ee8aff',3);
    for(let i=0;i<5;i++)sparkle(x+cos(i*13+7*f)*96,y-i*43,6+7*f,i);
  }
  if(m.elite&&!m.dead){
    glow(x,y-h*.49,h*.7,'#ab11c57d');
    if(!wind)star(x-48,y-h-bob-26,16,YELLOW,INK,3,.1)
  }
  if(wind&&!m.dead){
    const beat=1-m.timer/m.wind;
    const color=magic||m.attack==='fan'?'#a833eb':'#ff2843';
    const reach=m.attack==='rush'?604:type.reach;
    if(!magic&&m.attack!=='fan'){
      oval(x+reach*.5*dir,y,reach*.7,40,color+'31',color+'bf',2);
      oval(x+reach*.5*dir,y,reach*.7*beat,40*beat,color+'60')
    }else glow(x+dir*h*.18,y-h*.5,112,'#f537ffbc');
    const v=y-h-bob-41;
    star(x,v,29+beat*11,color,INK,3,.04,9,.63);
    label('!',x,v+1,37,CREAM,INK,4);
  }
  if(boss&&m.phase)glow(x,y-147,190,'#ff23568f');
  g.save();
  if(m.portal&&m.wait>0)g.globalAlpha=clamp(1-m.wait/m.portal,.36,1);
  if(m.elite)g.filter=magic?'hue-rotate(-56deg) saturate(1.45)':'hue-rotate(74deg) saturate(1.8)';
  if(m.dead)g.globalAlpha=clamp(m.dead*3.7,0,1);
  if(m.flash>.045)g.filter='brightness(1.9) saturate(0.55)';
  const tilt=m.dead?(m.dead-.55)*1.9:wind?-.087:0;
  const shift=swing&&!stagger?dir*h*.167:wind?-dir*15:0;
  sprite(type.sheet,type.row+pose,x+shift,y-bob,h*atlas[type.sheet][type.row+pose][3]/atlas[type.sheet][type.row][3],-dir,tilt);
  g.restore();
  if((m.shown>0||m.elite)&&!wind&&!m.dead&&!boss){
    const l=92,Y=y-h-bob-24;
    box(x-l*.5-3,Y-3,l+6,13,5,INK,CREAM,1);
    box(x-l*.5,Y,l*m.hp/m.max,7,3,'#ff5371')
  }
}
function drawShot(b){
  const {x,y,z,vx}=b,good=b.kind==='chi',r=good?31:24;
  const c=good?'#ff197c':'#862aff';
  shadow(x,y,26,.46);g.save();g.translate(x,y-z);g.scale(sign(vx),1);
  glow(0,0,r*2.56,c+'ce');
  for(let i=0;i<4;i++){
    let ly=cos(gameTime*17+i*3.55)*r*.64;
    path([[0,ly-9],[-r*(3.2+sin(gameTime*14+i)),-ly*.87],[-15,ly+11]],i%2?c:'#fff5f5cc')
  }
  oval(0,0,r*1.13,r,c,'white',2.4);
  oval(0,0,r*.9,r*.81,good?'#ffa1de':'#c569ff');
  oval(1,0,r*.72,r*.58,good?'#fffbea':'#4d1669');
  if(good)star(6,0,r,'#fff',null,0,gameTime*8,4,.29);
  else{g.rotate(gameTime*6);star(0,0,18,'#fbcbff',null,0,0,4,.27)}
  g.restore()
}
function paintFX(){
  for(let f of S.fx){
    const {kind,x,y,col,t,life,size}=f,r=t/life;
    g.save();g.globalAlpha=Math.min(1,3*(1-r));
    if(kind==='star')star(x,y,size*(1-r*.5),col,INK,1.8,r*5);
    else if(kind==='line'){
      const a=f.angle;path([[x,y],[x-cos(a)*20,y-sin(a)*20]],null,col,3,false)
    }
    else if(kind==='dot')oval(x,y,size*.48,size*.48,col);
    else if(kind==='dust'){g.globalAlpha=.55*(1-r);oval(x,y,size*(1+r),size*(.65+r),col)}
    else if(kind==='impact'){
      star(x,y,f.r*(1.05-r*.4),col,INK,2,f.angle,12,.45);star(x,y,f.r*(1-r*.35),'#fff6bf',null,0,f.angle,12,.26)
    }else if(kind==='word'){
      let px=clamp(x,S.cam+83,S.cam+W-80),py=y-83*(1-(1-r)**3);
      const head=P.y-P.z-(P.ride?(P.form?243:192):height()*.84);
      const dx=px-P.x;
      if(Math.abs(dx)<132&&Math.abs(py-head)<87){
        const side=P.ride?-P.dir:sign(dx);
        if(P.x+side*157<S.cam+74||P.x+side*157>S.cam+W-74)py=head-91;
        else px=P.x+side*157
      }
      g.translate(px,py);g.rotate(f.angle);
      let scale=f.big*(.64+.48*Math.min(1,r*8)-.15*r);
      g.scale(scale,scale);comic(f.text,0,0,42,col)
    }else if(kind==='ring'){
      oval(x,y,f.r*(1-(1-r)**2),f.r*(1-(1-r)**2),null,col,9*(1-r))
    }else if(kind==='arc')lightning(x,y,f.x2,f.y2,24,Math.floor(gameTime*23));
    g.restore()
  }
}
function drawScene(){
  g.save();g.beginPath();g.rect(0,0,W,H);g.clip();
  if(shake>0){
    const n=Math.min(8,shake*32);
    g.translate(sin(clock*220)*n,cos(clock*193)*n*.66);
    g.translate(-9,-6);g.scale(1.015,1.017)
  }
  background();
  g.translate(-S.cam,0);
  const layers=[P,...S.items,...S.monsters,...S.bullets].sort((a,b)=>a.y-b.y);
  for(let obj of layers){
    if(obj.x<S.cam-210||obj.x>S.cam+W+216)continue;
    if(obj===P)drawPlayer();
    else if(obj.type)drawMonster(obj);
    else if(obj.kind==='chi'||obj.kind==='curse')drawShot(obj);
    else drawItem(obj)
  }
  paintFX();g.restore();
  if(S.formFlash>.44){
    const k=(S.formFlash-.44)/.26;
    g.fillStyle='rgba(255,238,246,'+k*.29+')';g.fillRect(0,0,W,H);
    actionRays(P.x-S.cam,P.y-127,k)
  }
  if(screenHit>0){
    const a=g.createRadialGradient(W/2,H/2,180,W/2,H/2,700);
    a.addColorStop(0,'#ff295100');a.addColorStop(1,'rgba(230,25,41,'+screenHit*1.82+')');g.fillStyle=a;g.fillRect(0,0,W,H)
  }
  hud()
}
function actionRays(x,y,t){
  g.save();g.globalAlpha=t*.66;
  for(let i=0;i<100;i++){
    let a=i*TAU/100,r=388+177*sin(i*56.6+gameTime*12),s=1630;
    path([[x+cos(a)*r,y+sin(a)*r],[x+cos(a-.009)*s,y+sin(a-.009)*s],[x+cos(a+.009)*s,y+sin(a+.009)*s]],i%4?'#fff':'#ff1f81')
  }
  g.restore()
}

