const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',KeyW:'up',KeyS:'down',KeyA:'left',KeyD:'right',
  KeyJ:'punch',KeyK:'kick',Space:'jump',KeyL:'dash',ShiftLeft:'dash',ShiftRight:'dash',KeyI:'chi',KeyU:'chi',
  KeyP:'pause',Escape:'back',Enter:'ok',NumpadEnter:'ok',KeyF:'full',KeyM:'mute',KeyH:'help'};
const held={},touches=new Map();
let padKeys={},ax=0,ay=0,enabled=false,wasPad=null,stick=null;
function clearInput(){
  for(const code in held)delete held[code];touches.clear();stick=null;input={};tap={}
}
function full(){
  try{
    if(document.fullscreenElement)document.exitFullscreen()?.catch(()=>{});
    else document.documentElement.requestFullscreen?.()?.catch(()=>{})
  }catch{}
}
function pause(){
  if(scene==='play'&&!S.lost&&!S.finish){clearInput();setScene('pause');sound.fx('tap')}
}
function resume(){clearInput();setScene('play');sound.fx('tap')}
function home(){clearInput();if(stats)remember();setScene('title');sound.fx('tap')}
function help(){prior=scene;setScene('help');sound.fx('tap')}
function back(){
  if(scene==='pause')resume();
  else if(scene==='help'){setScene(prior);menuIndex=1;sound.fx('tap')}
  else if(scene==='play')pause();
  else if(scene==='out'||scene==='win')home();
}
function trigger(act){
  if(!enabled)return;
  sound.init();
  if(act==='mute'){sound.toggle();return}
  if(act==='full'){full();return}
  if(act==='back'){back();return}
  if(act==='pause'&&(scene==='play'||scene==='pause')){if(scene==='play')pause();else resume();return}
  if(scene==='play'){tap[act]=true;return}
  if(act==='help'&&['title','pause'].includes(scene)){help();return}
  const len=menuCount();
  if(['up','down','left','right'].includes(act)){
    const dir=['down','right'].includes(act)?1:-1;
    menuIndex=(menuIndex+dir+len)%len;sound.fx('tick')
  }
  if(['jump','punch','ok','pause'].includes(act)&&!((scene==='clear'||scene==='out'||scene==='win')&&sceneTime<.36)){
    if(!buttons.length)draw();
    const button=buttons.find(z=>z.id==='m'+menuIndex);if(button)button.fn();
  }
}
window.addEventListener('keydown',e=>{
  if(e.metaKey||e.altKey||e.ctrlKey||!keys[e.code])return;
  e.preventDefault();if(e.repeat||held[e.code])return;
  device='keys';usePointer=false;hover='';held[e.code]=true;
  trigger(keys[e.code]);
});
window.addEventListener('keyup',e=>{delete held[e.code]});
function blur(){
  clearInput();if(enabled&&scene==='play')pause()
}
window.addEventListener('blur',blur);
document.addEventListener('visibilitychange',()=>{if(document.hidden)blur()});
function pollPad(){
  let all=[];
  try{all=navigator.getGamepads?.()||[]}catch{}
  const active=Array.from(all).filter(q=>q&&q.connected!==false);
  const engaged=z=>z.buttons.some(b=>b?.pressed)||Math.abs(z.axes[0])>.33||Math.abs(z.axes[1])>.33;
  const gp=active.find(z=>z.index===wasPad&&engaged(z))||active.find(engaged)||active.find(z=>z.index===wasPad)||active[0];
  padConnected=!!gp;
  if(!gp){
    if(wasPad!==null&&device==='pad')pause();
    wasPad=null;padKeys={};ax=ay=0;return
  }
  const press=i=>gp.buttons[i]?.pressed||gp.buttons[i]?.value>.45;
  const axis=v=>Math.abs(v||0)<.21?0:sign(v)*clamp((Math.abs(v)-.21)/.79,0,1);
  ax=axis(gp.axes[0]);ay=axis(gp.axes[1]);
  let p={up:press(12)||ay<-.56,down:press(13)||ay>.56,left:press(14)||ax<-.56,right:press(15)||ax>.56,
    jump:press(0),punch:press(2),kick:press(3),dash:press(1)||press(4),chi:press(7)||press(5),pause:press(9),back:press(8)};
  if(press(14)||press(15))ax=press(14)?-1:1;
  if(press(12)||press(13))ay=press(12)?-1:1;
  if(engaged(gp)){device='pad';usePointer=false;hover=''}
  for(const k in p)if(p[k]&&!padKeys[k])trigger(k==='dash'&&scene!=='play'?'back':k);
  padKeys=p;wasPad=gp.index
}
function usingTouch(){return device==='touch'||device!=='pad'&&matchMedia('(pointer:coarse)').matches}
function touchButtons(){
  let arr=[['punch',1186,627,56,P.ride?'GO':'J'],['kick',1069,631,46,'K'],['jump',1184,511,45,'↑'],['dash',1073,527,39,'L']];
  if(P.form===3&&!P.ride)arr.push(['chi',977,577,43,'CHI']);
  return arr
}
function paintTouch(){
  g.save();g.globalAlpha=.71;const x=147,y=569;
  oval(x,y,93,93,INK,CREAM,4);
  for(let i=0;i<4;i++){g.save();g.translate(x,y);g.rotate(i*PI/2);mark('arrow',66,0,16,CREAM);g.restore()}
  oval(x+(stick?.x||0)*51,y+(stick?.y||0)*51,32,32,'#ff69a1',CREAM,4);
  for(const [name,x,y,r,id] of touchButtons()){
    oval(x,y,r,r,input[name]?YELLOW:name==='punch'?PINK:INK,CREAM,4);
    label(id,x,y-5,30,CREAM,INK,3);note(name==='punch'&&P.ride?'Charge':name[0].toUpperCase()+name.slice(1),x,y+20,14,CREAM)
  }
  g.restore()
}
function pos(e){
  const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}
}
function findButton(p){
  return buttons.find(b=>p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h)
}
function updateStick(p,id){
  let u=p.x-147,v=p.y-569,d=Math.hypot(u,v);
  const axis=a=>Math.abs(a)<14?0:a/Math.max(43,d);
  stick={id,x:axis(u),y:axis(v)}
}
canvas.addEventListener('pointermove',e=>{
  let p=pos(e);pointer=p;
  if(e.pointerType==='touch'){
    if(stick?.id===e.pointerId)updateStick(p,e.pointerId);return;
  }
  usePointer=true;
  const b=findButton(p);
  hover=b?.id||'';canvas.style.cursor=b?'pointer':'default';
  if(hover[0]==='m'&&menuIndex!==+hover.slice(1)){menuIndex=+hover.slice(1);sound.fx('tick')}
});
canvas.addEventListener('pointerleave',()=>{hover='';usePointer=false;canvas.style.cursor='default'});
canvas.addEventListener('pointerdown',e=>{
  e.preventDefault();if(!enabled||e.button!==0)return;
  sound.init();canvas.focus({preventScroll:true});
  const p=pos(e);device=e.pointerType==='touch'?'touch':'keys';
  const b=findButton(p);
  if(b){b.fn();return}
  if(scene==='play'&&usingTouch()){
    canvas.setPointerCapture(e.pointerId);
    if(p.x<514){updateStick(p,e.pointerId);return}
    const a=touchButtons().find(([k,x,y,r])=>Math.hypot(x-p.x,y-p.y)<r+10);
    if(a){touches.set(e.pointerId,a[0]);trigger(a[0])}
  }
});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,e=>{
  if(stick?.id===e.pointerId)stick=null;touches.delete(e.pointerId)
});
canvas.oncontextmenu=e=>e.preventDefault();
function readInput(){
  input={...padKeys};
  for(let code in held)if(held[code])input[keys[code]]=true;
  for(let a of touches.values())input[a]=true;
  const down=key=>Object.keys(held).some(c=>keys[c]===key&&held[c]);
  mx=Number(down('right'))-Number(down('left'))||(stick?.x||0)||ax;
  my=Number(down('down'))-Number(down('up'))||(stick?.y||0)||ay;
  const mag=Math.hypot(mx,my);if(mag>1){mx/=mag;my/=mag}
}
function resize(){
  const sz=canvas.getBoundingClientRect(),scale=clamp(sz.width*devicePixelRatio/W,1,1.75);
  canvas.width=Math.round(W*scale);canvas.height=Math.round(H*scale);
  g.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
  g.lineCap='round';g.lineJoin='round';g.imageSmoothingEnabled=true;g.imageSmoothingQuality='medium'
}
window.addEventListener('resize',resize);
function draw(){
  buttons=[];g.save();
  if(scene==='title'||(scene==='help'&&prior==='title'))titleScene();
  else drawScene();
  if(scene==='play'&&usingTouch())paintTouch();
  if(scene!=='title'&&scene!=='play'){
    buttons=[];shade();
    if(scene==='pause')pauseScene();
    else if(scene==='help')helpScene();
    else results()
  }
  g.restore()
}
let prev=0,acc=0;
function frame(now){
  const dt=clamp((now-prev)*.001,0,.085);prev=now;acc+=dt;clock+=dt;sceneTime+=dt;
  pollPad();readInput();
  while(acc>=STEP){
    const waiting=scene==='play'&&freeze>0;
    if(scene==='play')step(STEP);
    acc-=STEP;if(!waiting)tap={}
  }
  draw();requestAnimationFrame(frame)
}
async function init(){
  try{
    await Promise.all(Object.entries(images).map(async ([name,src])=>{
      const im=new Image();im.src=src;await im.decode();art[name]=im;document.querySelector('progress').value++;
    }));
    document.getElementById('loading').remove();resize();enabled=true;sound.startMusic();draw();
    requestAnimationFrame(frame)
  }catch(e){
    let banner=document.getElementById('loading');
    if(banner)banner.textContent='Art could not load. Reopen the complete game in a recent browser.';
    console.error(e)
  }
}
init();

