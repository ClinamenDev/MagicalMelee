let buttons=[],hover='',pointer={x:-9,y:-9},usePointer=false,pattern;
const menuCount=()=>({title:2,pause:4,out:2,clear:1,win:2,help:1})[scene]||0;
function zone(id,x,y,w,h,fn){
  buttons.push({id,x,y,w,h,fn})
}
function dots(x,y,w,h,col='#551523',opacity=.13){
  if(!pattern){
    let tile=document.createElement('canvas');tile.height=tile.width=10;
    let c=tile.getContext('2d');c.fillStyle='#300f28';
    for(let [cx,cy] of [[2,2],[7,7]]){c.beginPath();c.arc(cx,cy,1.55,0,TAU);c.fill()}
    pattern=g.createPattern(tile,'repeat');
  }
  g.save();g.globalAlpha*=opacity;g.fillStyle=pattern;g.fillRect(x,y,w,h);g.restore()
}
function mark(symbol,x,y,r,col=INK){
  g.save();g.translate(x,y);g.scale(r/20,r/20);g.lineCap='round';g.lineJoin='round';
  if(symbol==='pad'){
    box(-22,-11,44,23,10,col);oval(-16,7,7,8,col);oval(16,7,7,8,col);
    box(-17,-2,12,4,1,CREAM);box(-13,-6,4,12,1,CREAM);
    oval(9,3,2.9,2.9,CREAM);oval(15,-3,2.9,2.9,CREAM)
  }else if(symbol==='pause'){
    for(let x of [-10,3])box(x,-12,7,24,1,col);
  }else if(symbol==='sound'){
    path([[-16,-5],[-9,-5],[-1,-12],[-1,12],[-9,5],[-16,5]],col,col,2);
    if(sound.on()){
      for(let v of [9,16]){g.beginPath();g.arc(-2,0,v,-.85,.85);g.lineWidth=3.5;g.strokeStyle=col;g.stroke()}
    }else for(let k of [-1,1])path([[6,k*5],[16,-k*5]],null,col,3.5,false)
  }else if(symbol==='full'){
    for(let i of [-1,1])for(let j of [-1,1])path([[i*6,j*13],[i*13,j*13],[i*13,j*6]],null,col,4,false)
  }else if(symbol==='return'){
    path([[13,10],[13,0],[-12,0],[-4,-10],[-12,0],[-4,10]],null,col,6,false)
  }else if(symbol==='arrow'){
    path([[-11,-12],[0,-12],[12,0],[0,12],[-11,12],[0,0]],col)
  }
  g.restore()
}
function roundButton(id,x,y,onClick,r=25){
  const hot=hover===id;
  zone(id,x-r-3,y-r-3,2*r+6,2*r+6,onClick);
  oval(x+1,y+3,r+2,r+2,INK,CREAM,2.5);
  oval(x,y,r,r,hot?YELLOW:CREAM,INK,3.8);mark(id,x,y,r*.78)
}
function slant(w,h,off=0){
  return [[-w/2+11-off,-h/2-off],[w/2+11+off,-h/2-off],[w/2-11+off,h/2+off],[-w/2-11-off,h/2+off]]
}
function menuButton(i,x,y,w,h,title,action,icon='',primary=false,angle=-.038){
  let id='m'+i,hot=menuIndex===i,selected=hot&&(!usePointer||hover===id);
  zone(id,x-w/2-10,y-h*.55,w+20,h*1.14,action);
  g.save();g.translate(x,y-(selected?2:0));g.rotate(angle);
  if(selected)g.scale(1.035,1.035);
  g.save();g.translate(1,6);path(slant(w,h,3),INK,CREAM,5);g.restore();
  const bg=primary?grad(0,-h/2,0,h/2,['#ffed61','#ffdf26','#ffaf16']):hot?'#ffe56a':CREAM;
  path(slant(w,h),bg,INK,5);
  g.save();g.clip();dots(-w*.6,h*.03,w*1.2,h*.6,INK,primary?.16:.085);
  path([[-w/2+17,-h/2+6],[w/2+1,-h/2+6],[-w*.3,-h/2+10]],'#fffadfba');g.restore();
  if(primary){
    const q=selected?sin(clock*4)*3:0;
    star(-w/2+22+q,-2,h*.455,PINK,INK,3.9,-.25+sin(clock*2)*.07);
    star(-w/2+22+q,-3,h*.23,CREAM,null,0,-.25);
    mark('arrow',w*.5-32+q,0,h*.27,INK);
    label(title,2,2,h*.62,INK,null,0,'center',1.08,-.18,false,(w-119)/1.08)
  }else{
    if(icon)mark(icon,-w/2+35,0,h*.32);
    label(title,icon?15:0,1,h*.55,INK,null,0,'center',1.09,-.17,false,(w-(icon?70:25))/1.09)
  }
  if(selected&&!primary){
    star(-w/2-12,0,h*.38,PINK,INK,3,.14)
  }
  g.restore()
}
function titleScene(){
  g.drawImage(art.title,0,0,W,H);
  const points=[[61,219],[367,26],[554,165],[151,335],[620,174],[839,203],[719,490],[1063,505],[1223,76],[1090,607],[654,56],[69,361]];
  for(const [i,[x,y]] of points.entries()){
    const z=Math.max(0,sin(clock*2.92+i*7.64))**6;
    if(z>.04){glow(x,y,30*z,'#ffffcdbb');sparkle(x,y,26*z,clock*.55+i)}
  }
  for(let i=0;i<15;i++){
    const x=1210-((i*431+clock*(27+i%4*13))%1450)+36*sin(i+clock);
    let y=(i*237+clock*(35+i%5*6))%795-45;
    g.save();g.translate(x,y);g.rotate(i+clock*1.45);g.scale(1,.26+.74*Math.abs(cos(i+clock)));
    g.fillStyle=i%3?'#ffacc9':'#ffe4e9';g.strokeStyle='#ba4273';g.lineWidth=1.3;
    g.beginPath();g.moveTo(-9,0);g.quadraticCurveTo(-3,-7,8,-4);g.lineTo(7,-1);g.lineTo(10,0);g.quadraticCurveTo(5,6,-9,0);g.fill();g.stroke();g.restore()
  }
  menuButton(0,242,499,339,71,'START GAME',start,'',true,-.059);
  menuButton(1,238,588,279,54,'HOW TO PLAY',help,'pad',false,-.059);
  if(high>0)comic('BEST  '+digits(high),234,663,24,CREAM);
  if(sound.needsInteraction()){
    box(67,620,341,31,15,INK,CREAM,2);
    note('Click or press a key to enable music',237,636,16,CREAM);
  }
  roundButton('sound',1169,668,sound.toggle);roundButton('full',1234,668,full);
  if(padConnected){
    box(866,657,248,33,16,INK,CREAM,2);mark('pad',890,673,12,CREAM);
    note('Controller connected',1006,674,17,CREAM)
  }
}
function panel(x,y,w,h,fill=CREAM){
  box(x+7,y+9,w,h,5,INK,CREAM,3);
  box(x,y,w,h,5,fill,INK,5)
}
function keycap(x,y,txt,w,fill=CREAM,sz=17){
  let wid=w||Math.max(32,txt.length*12+18);
  box(x-wid/2,y-14,wid,31,5,INK);box(x-wid/2,y-16,wid,30,5,fill,INK,2.4);
  note(txt,x,y,sz,INK,'center',wid-9)
}
function tip(x,y,key,text,clr=CREAM){
  g.save();g.translate(x,y);g.rotate(-.035);
  const w=key.length*10+28;
  box(-w/2-56,-21,w+112,43,20,INK,CREAM,2.7);
  path([[-10,18],[10,18],[1,32]],INK);
  keycap(-43,1,key,w,clr,16);note(text,w/2+2,1,18,CREAM);g.restore()
}
function helpScene(){
  panel(47,62,1183,603);
  g.save();g.translate(641,68);g.rotate(-.035);
  path(slant(439,60),PINK,INK,5);comic('HOW TO PLAY',0,0,48,CREAM);g.restore();
  note('Bunny the Magical Girl',350,139,27,INK);
  const rows=[
    ['Move','W A S D','Stick / D-pad'],['Punch combo','J','X'],['Heavy kick','K','Y'],['Jump / Hop on or off','Space','A'],
    ['Dash','L / Shift','B'],['Chi blast','I','RT'],['Pony charge','Hold J','Hold X'],['Pause','Esc / P','Start']
  ];
  box(83,166,541,40,4,INK);
  note('Action',104,187,19,CREAM,'left');note('Keyboard',374,187,19,YELLOW);note('Controller',533,187,19,YELLOW);
  rows.forEach(([move,key,pad],i)=>{
    let y=232+i*45;if(i%2)box(83,y-22,541,43,1,'#ffdecf');
    note(move,103,y,18,INK,'left',195);keycap(373,y,key,key.length>6?111:key.length>1?84:38,'#fffaf0');
    note(pad,533,y,18,INK);
  });
  note('Hold an attack to repeat it. Jump and attack for a flying kick.',354,607,17,INK,'center',541);
  note('Arrow keys also move. M toggles sound. F toggles full screen.',354,633,17,INK,'center',539);
  path([[652,121],[652,633]],null,INK,3,false);
  sprite('elites',8,703,183,68,1,.19);
  label('WALK OVER PINK BOTTLES',759,135,30,INK,null,0,'left',1,-.14,false,424);
  note('Fill the letters beneath your health bar.',758,168,18,INK,'left',417);
  const text=[['MAGIC','Grow 50% taller and hit harder.'],['MAGICAL','Chain lightning between monsters.'],['MAGICAL GIRL','Turn into a fairy and fire pink chi blasts.']];
  for(let i=0;i<3;i++){
    const x=687,y=191+i*80;
    box(x,y,507,77,6,['#ffe4d5','#ffcede','#ffe7ae'][i],INK,2.6);
    if(i===1)lightning(x+11,y+11,x+61,y+46,7,2);
    sprite(i===2?'fairy':'power',i===0?0:i===1?6:5,x+45,y+76,73);
    label((i+1)+'   '+text[i][0],x+94,y+23,24,'#ffce21',INK,4,'left');
    note(text[i][1],x+94,y+53,17,INK,'left',405)
  }
  sprite('pony',9,754,558,117);
  label('RAINBOW PONIES',840,466,26,INK,null,0,'left');
  note('Jump beside a pony to ride it.',840,500,17,INK,'left');
  note('Hold punch to charge through foes.',840,526,17,INK,'left',354);
  note('Steer with the movement controls.',840,552,17,INK,'left',354);
  menuButton(0,962,608,223,48,'BACK',back,'return');
}
function shade(){
  g.fillStyle='rgba(29,11,31,.65)';g.fillRect(0,0,W,H);
  dots(0,0,W,H,INK,.42)
}
function pauseScene(){
  panel(386,105,508,523);dots(391,109,498,515);
  g.save();g.translate(640,114);g.rotate(-.048);
  path(slant(348,75),PINK,INK,4);comic('PAUSED',0,0,60,CREAM);g.restore();
  note('Stage 0'+(S.index+1)+'   •   '+S.map.name,640,210,23);
  menuButton(0,640,278,317,61,'RESUME',resume,'',true);
  menuButton(1,640,364,291,53,'HOW TO PLAY',help,'pad');
  menuButton(2,640,442,291,53,'RETRY STAGE',retry);
  menuButton(3,640,520,291,53,'TITLE SCREEN',home);
  note('M  Sound     •     F  Full screen',640,590,17,INK);
  roundButton('sound',1169,668,sound.toggle);roundButton('full',1234,668,full);
}
function results(){
  const won=scene==='win',lost=scene==='out';
  const color=lost?'#bd99ff':won?YELLOW:'#ff83ae';
  panel(172,96,936,524);dots(175,100,930,515);
  g.save();g.beginPath();g.rect(175,100,929,516);g.clip();
  path([[175,100],[583,100],[490,616],[175,616]],color,INK,5);
  actionRays(337,401,.56);
  star(246,228,33,CREAM,INK,3,.1);
  star(482,539,31,CREAM,INK,3,-.18);
  sprite(charSheet(P.form),lost?8:9,352,572,lost?286:386);g.restore();
  g.save();g.translate(638,113);g.rotate(-.036);
  comic(lost?'BUNNY IS DOWN!':won?'VICTORY!':'STAGE CLEAR!',0,0,80,color);g.restore();
  const a=lost?'Try again with full health.':won?'Bunny saved the kingdom!':S.map.name+' is safe!';
  note(a,818,232,26,INK,'center',479);
  label('SCORE   '+digits(stats.score),812,300,46,YELLOW,INK,7);
  note(stats.kos+' KOs     •     Best combo  '+stats.best+'     •     Pony rides  '+stats.rides,810,355,19,INK,'center',479);
  if(scene==='clear'){
    note('Next stop — '+STAGES[S.index+1].name,814,437,23);
    menuButton(0,814,519,349,67,'NEXT STAGE',advance,'',true)
  }else{
    menuButton(0,814,444,340,65,lost?'RETRY STAGE':'PLAY AGAIN',lost?retry:start,'',true);
    menuButton(1,814,538,285,53,'TITLE SCREEN',home)
  }
  if(!lost)for(let i=0;i<41;i++){
    const t=clock+i*31;
    const x=640+cos(i*21)*538+48*sin(t);
    const y=(t*144)%806-60;
    if(x<550||x>1072||y<177||y>604)star(x,y,5+i%9,rainbow[i%7],INK,1.5,t*1.5)
  }
}
function digits(n){return String(n).padStart(6,'0')}

