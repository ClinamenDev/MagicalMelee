function bar(x,y,w,h,f,colors,back='#4a334f',b=3){
  box(x-b,y-b,w+b*2,h+b*2,h*.35,INK);
  box(x,y,w,h,h*.2,back);
  if(f>0){
    const len=w*clamp(f,0,1);
    box(x,y,len,h,h*.2,grad(0,y,0,y+h,colors));
    box(x+1,y+1,Math.max(0,len-2),h*.22,h*.15,'#fff9')
  }
}
function meter(x,y){
  let letters='MAGICAL GIRL',lit=[0,5,7,12][P.form];
  g.save();g.translate(x,y);g.transform(1,0,-.13,1,0,0);
  font(29);g.textAlign='left';g.textBaseline='middle';g.lineJoin='round';
  let pos=0,entries=[];
  const scale=258/(g.measureText(letters).width+letters.length*3);
  g.scale(scale,1);
  for(let i=0;i<letters.length;i++){
    const c=letters[i];entries.push([c,pos,i]);pos+=g.measureText(c).width+3
  }
  for(const [c,a,i] of entries){
    g.strokeStyle=INK;g.lineWidth=6;g.strokeText(c,a,1.6);
    g.lineWidth=1.9;g.strokeStyle=i<lit?'#fff9e2':'#3f3247';g.strokeText(c,a,0);
    let shift=(gameTime*157)%(pos+143)-65;
    let shade=grad(0,-12,0,12,['#cfc5c7','#918598']);
    if(i<lit){
      const clr=rainbow[(i<8?i:i-1)%7];
      shade=grad(0,-11,0,10,['#fff7dd',clr,clr]);
      if(Math.abs(shift-a)<12)shade='#fff8dc'
    }
    g.fillStyle=shade;g.fillText(c,a,0);
  }
  if(lit){
    let idx=Math.floor(gameTime*3)%lit;if(idx===7)idx=6;
    sparkle(entries[idx][1]+9,-7,8*Math.sin((gameTime*3%1)*PI),gameTime)
  }
  g.restore()
}
function face(){
  const x=74,y=72,s=charSheet(P.form);
  oval(x+2,y+3,53,53,INK,CREAM,4);oval(x,y,51,51,'#ff6992',INK,4.6);
  g.save();g.beginPath();g.arc(x,y,48,0,TAU);g.clip();
  star(x,y,64,CREAM,null,0,.2,12,.49);
  dots(x-53,y-53,107,105,INK,.12);
  if(s==='fairy')g.drawImage(art[s],112,6,128,128,x-54,y-50,108,108);
  else g.drawImage(art[s],124,5,118,118,x-54,y-50,108,108);
  g.restore();
  star(x-36,y+39,18,YELLOW,INK,3,-.15)
}
function hud(){
  g.save();g.lineJoin='round';
  const outline=[[58,23],[409,23],[389,117],[64,117]];
  path(outline,INK,CREAM,5);
  path([[86,28],[402,28],[396,53],[86,53]],'#422136');
  label('BUNNY',135,42,26,CREAM,null,0,'left',1.13);
  label(P.hp+' / 100',384,42,20,'#fff2d7',null,0,'right');
  g.save();g.transform(1,0,-.17,1,12,0);
  bar(116,57,275,22,Math.max(P.hp,P.hpShown)/100,['#ffd333','#f4774e']);
  if(P.hp>0){
    const width=275*P.hp/100;
    box(116,57,width,22,3,grad(0,57,0,79,['#ff93c0','#ff297c','#d91861']));
    box(116,58,width,5,2,'#fff6');
  }
  g.restore();
  meter(124,99);face();
  if(P.ride>0){
    path([[41,129],[385,129],[376,166],[32,166]],INK,CREAM,3);
    label('PONY',54,148,21,YELLOW,null,0,'left');
    bar(116,142,244,12,P.ride/RIDE_TIME,['#ffae53','#ff68af']);
  }
  g.save();g.translate(W/2,41);
  path(slant(274,47),INK,CREAM,4);
  path([[-121,-19],[-63,-19],[-72,18],[-130,18]],PINK);
  label('0'+(S.index+1),-98,1,26,CREAM,null,0);
  label(S.map.name.toUpperCase(),29,1,24,CREAM,null,0,'center',1,-.13,false,196);
  path([[-62,35],[65,35]],null,INK,7,false);
  for(let i=0;i<4;i++){
    const active=i===S.area&&S.live;
    const r=active?13:10;
    star(i*42-63,35,r+1,CREAM,CREAM,3,.08);
    star(i*42-63,35,r,i<S.area||S.finish?YELLOW:active?PINK:'#a894af',INK,2.7,.08)
  }
  g.restore();
  g.save();g.translate(1043,45);path(slant(197,49),INK,CREAM,4);
  label('SCORE',-80,0,20,YELLOW,null,0,'left');
  label(digits(stats.score),81,2,32,CREAM,null,0,'right');g.restore();
  roundButton('sound',1185,45,sound.toggle,22);roundButton('pause',1241,45,pause,22);
  if(P.combo>1){
    const comboT=P.comboTime;
    g.save();g.translate(1194+5*sin(gameTime*11),139);g.rotate(-.09);
    g.globalAlpha=Math.min(1,comboT*4);
    comic(''+P.combo,-24,0,63,YELLOW,'right');comic('HITS!',-16,10,33,'#ff70b8','left');g.restore()
  }
  const boss=S.monsters.find(o=>o.code==='b');
  if(boss){
    path([[370,665],[911,665],[897,708],[356,708]],INK,CREAM,3);
    label('KING UMBRA',383,688,21,YELLOW,null,0,'left');
    bar(509,679,369,16,boss.hp/boss.max,['#ff809d','#be2181','#9a2763']);
  }
  if(!S.live&&!S.finish&&!S.lost){
    const x=1174+sin(clock*6)*12,y=326;
    path([[x-58,y-21],[x+12,y-21],[x+12,y-39],[x+76,y],[x+12,y+39],[x+12,y+21],[x-58,y+21]],YELLOW,INK,5);
    label('GO!',x-11,y+1,35,INK,null,0);
  }
  if(S.notification&&!S.finish&&!S.lost){
    const n=S.notification;
    g.save();g.globalAlpha=Math.min(1,n.life*3);
    g.translate(W/2,161);g.rotate(-.039);
    comic(n.title,0,-5,47,YELLOW);
    box(-226,32,452,37,18,INK,CREAM,2.4);note(n.sub,0,51,19,CREAM,'center',428);
    g.restore()
  }
  if(!S.ready&&S.index===0&&!usingTouch()){
    const hints=device==='pad'?[['Stick','Move'],['X','Punch'],['Y','Kick'],['A','Jump'],['B','Dash']]:[['WASD','Move'],['J','Punch'],['K','Kick'],['Space','Jump'],['L','Dash']];
    box(293,658,694,47,23,INK,CREAM,2);
    let x=316;
    for(let [key,move] of hints){
      const w=key.length>1?69:34;
      keycap(x+w/2,682,key,w,YELLOW);note(move,x+w+11,683,18,CREAM,'left');
      x+=w+88
    }
  }
  if(S.finish&&!S.lost){
    g.save();g.translate(W/2,274);g.rotate(-.06);
    comic(S.index===2?'K.O.!':'ALL CLEAR!',0,0,91,YELLOW);g.restore()
  }
  g.restore()
}
