// Continuous soundtrack and synthesized arcade effects.
const sound=(()=>{
  let ac,bus,noise,enabled=true,autoplayBlocked=false,deferred=false;
  try{enabled=localStorage.getItem('magicalMelee.sound')!=='0'}catch{}
  const soundtrack=document.getElementById('soundtrack');
  soundtrack.muted=!enabled;

  function startMusic(){
    if(!soundtrack.paused||deferred)return;
    deferred=true;
    soundtrack.play().then(()=>{
      autoplayBlocked=false;
    }).catch(error=>{
      autoplayBlocked=error.name==='NotAllowedError';
      if(!autoplayBlocked)console.warn('Soundtrack playback failed',error);
    }).finally(()=>{deferred=false});
  }
  // Browsers can require a user gesture before allowing audible playback.
  for(const event of ['keydown','click','pointerup']){
    window.addEventListener(event,startMusic,true);
  }

  const init=()=>{
    startMusic();
    if(!window.AudioContext)return;
    if(!ac){
      ac=new AudioContext(); bus=ac.createGain();bus.gain.value=enabled?.48:0;bus.connect(ac.destination);
      noise=ac.createBuffer(1,ac.sampleRate*.5,ac.sampleRate);
      let d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    }
    if(ac.state==='suspended')ac.resume().catch(()=>{});
  };
  const toggle=()=>{
    init();enabled=!enabled;soundtrack.muted=!enabled;
    try{localStorage.setItem('magicalMelee.sound',enabled?'1':'0')}catch{}
    if(bus)bus.gain.setTargetAtTime(enabled?.48:0,ac.currentTime,.014);
    if(enabled)fx('tap');
  };
  function tone(f,g,d,v,w='triangle',offset=0){
    if(!ac||!enabled)return;
    const t=ac.currentTime+Math.max(offset,0),o=ac.createOscillator(),a=ac.createGain();
    o.type=w;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(g,t+d*.84);
    a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(v,t+.007);a.gain.exponentialRampToValueAtTime(.0001,t+d);
    o.connect(a);a.connect(bus);o.start(t);o.stop(t+d+.01)
  }
  function rustle(d,f,v,offset=0){
    if(!ac||!enabled)return;
    let t=ac.currentTime+Math.max(offset,0),o=ac.createBufferSource(),fil=ac.createBiquadFilter(),a=ac.createGain();
    fil.type='bandpass';fil.frequency.value=f;fil.Q.value=.68;o.buffer=noise;o.connect(fil);fil.connect(a);a.connect(bus);
    a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.0001,t+d);o.start(t);o.stop(t+d)
  }
  function chime(list,len=.08,v=.18){
    list.forEach((n,i)=>{tone(n,n,.4,v,'triangle',i*len);tone(n*2,n*2,.19,v*.18,'sine',i*len)})
  }
  function fx(id){
    if(!ac||!enabled)return;
    switch(id){
      case 'tick':tone(550,840,.075,.1);break;
      case 'tap':chime([660,990],.055);break;
      case 'start':chime([392,494,587,784,988],.055);break;
      case 'jump':tone(270,840,.23,.15);break;
      case 'dash':rustle(.32,1900,.32);tone(480,100,.28,.08);break;
      case 'swipe':rustle(.17,1200,.32);break;
      case 'smack':rustle(.14,1800,.64);tone(184,38,.2,.48,'sine');tone(475,65,.08,.13,'square');break;
      case 'boom':rustle(.36,690,.65);tone(160,32,.45,.54,'sine');tone(240,46,.18,.14,'sawtooth');break;
      case 'hurt':tone(290,44,.32,.19,'sawtooth');rustle(.28,800,.41);break;
      case 'bottle':chime([523,659,784,1046,1319,1568,2093],.072,.21);tone(145,680,.57,.18);break;
      case 'heal':chime([699,880,1046],.08);break;
      case 'mount':chime([392,494,587,784,987,1175],.065,.2);break;
      case 'hoof':tone(148,65,.1,.19,'sine');rustle(.068,500,.18);break;
      case 'chi':tone(1150,98,.32,.17,'triangle');tone(2100,330,.21,.052,'square');rustle(.22,3400,.21);break;
      case 'hex':tone(400,150,.36,.09,'sawtooth');tone(412,175,.4,.08,'triangle');break;
      case 'growl':tone(114,32,.86,.26,'sawtooth');rustle(.49,310,.6);break;
      case 'clear':chime([523,659,784,1046,784,1046,1319,1568],.115,.22);break;
      case 'lose':chime([392,370,330,294,196],.24,.2);break;
    }
  }
  return {init,fx,toggle,startMusic,needsInteraction:()=>autoplayBlocked&&enabled,on:()=>enabled};
})();
