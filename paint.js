// World graphics. Drawing units are 1280 x 720 regardless of the display scale.
const g=ctx,INK='#1c111e',CREAM='#fff4dc',PINK='#ff287c',YELLOW='#ffdc35';
const rainbow=['#ff466a','#ff942c','#ffe234','#76ed64','#47e4ff','#628aff','#dd67ff'];
const cos=Math.cos,sin=Math.sin;
function path(points,fill,stroke,width=1,closed=true){
  g.beginPath();points.forEach(([x,y],i)=>{if(i)g.lineTo(x,y);else g.moveTo(x,y)});
  if(closed)g.closePath();
  if(fill){g.fillStyle=fill;g.fill()}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}
}
function oval(x,y,w,h,fill,stroke,width=1){
  g.beginPath();g.ellipse(x,y,Math.max(0,w),Math.max(0,h),0,0,TAU);
  if(fill){g.fillStyle=fill;g.fill()}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}
}
function box(x,y,w,h,r,fill,stroke,n=1){
  g.beginPath();g.roundRect(x,y,w,h,r);
  if(fill){g.fillStyle=fill;g.fill()}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=n;g.stroke()}
}
function star(x,y,r,color,border=INK,line=2,angle=0,points=5,inner=.49){
  let v=[];for(let i=0;i<points*2;i++){
    const a=angle-PI*.5+i*PI/points,s=r*(i%2?inner:1);
    v.push([x+cos(a)*s,y+sin(a)*s])
  }
  path(v,color,border,line)
}
function grad(x,y,x1,y1,colors){
  const a=g.createLinearGradient(x,y,x1,y1);colors.forEach((s,i)=>a.addColorStop(i/(colors.length-1),s));return a
}
function glow(x,y,r,c){
  const a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,c);a.addColorStop(1,c.slice(0,7)+'00');
  g.fillStyle=a;g.fillRect(x-r,y-r,2*r,2*r)
}
function font(size,body=false){
  g.font=body?'bold '+size+'px "Trebuchet MS",Arial,sans-serif':size+'px Impact, Haettenschweiler, "Arial Black", sans-serif'
}
function label(s,x,y,size,fill=CREAM,border=INK,line=4,align='center',stretch=1,tilt=-.16,body=false,limit=1400){
  g.save();g.translate(x,y);g.transform(stretch,0,tilt,1,0,0);
  g.textBaseline='middle';g.textAlign=align;g.lineJoin='round';font(size,body);
  if(border&&line){g.strokeStyle=border;g.lineWidth=line;g.strokeText(s,0,0,limit)}
  g.fillStyle=fill;g.fillText(s,0,0,limit);g.restore()
}
function note(s,x,y,size=19,color=INK,align='center',limit=1100){
  label(s,x,y,size,color,null,0,align,1,0,true,limit)
}
function comic(s,x,y,size,fill,align='center',limit=1200){
  label(s,x+2,y+size*.08,size,INK,INK,size*.195,align,1,-.19,false,limit);
  label(s,x,y,size,fill,INK,size*.145,align,1,-.19,false,limit)
}
function sprite(id,n,x,y,h,dir=1,angle=0,anchor=.5){
  const a=atlas[id][n],w=h*a[2]/a[3];
  g.save();g.translate(x,y);g.scale(dir,1);if(angle)g.rotate(angle);
  g.drawImage(art[id],...a,-w*anchor,-h,w,h);g.restore()
}
function shadow(x,y,w,am=1){
  oval(x,y+1,w,11,'rgba(51,22,65,'+.23*am+')');
  oval(x,y,w*.68,6,'rgba(39,13,45,'+.21*am+')')
}
function sparkle(x,y,r,angle=0){
  star(x,y,r,'#fffadc',null,0,angle,4,.22);
  star(x,y,r*.47,'#fff',null,0,angle+PI/4,4,.19)
}
function lightning(x1,y1,x2,y2,wiggle,seed){
  const pts=[[x1,y1]],len=Math.hypot(x2-x1,y2-y1)||1,n=Math.max(5,Math.ceil(len*.065));
  const a=(x2-x1)/len,b=(y2-y1)/len;
  for(let i=1;i<n;i++){
    let w=wiggle*(.66*sin(seed*6.92+i*7.89)+.65*cos(seed*3.57+i*13.46)+.46*(i%2?1:-1));
    pts.push([mix(x1,x2,i/n)-w*b,mix(y1,y2,i/n)+w*a])
  }
  pts.push([x2,y2]);
  path(pts,null,'#ff1275',6,false);path(pts,null,'#ff80d6',4,false);path(pts,null,'#fff9fc',2.1,false)
}
function aura(x,y,h,form,onTop=false){
  if(form<2)return;
  const time=gameTime,seed=Math.floor(time*15),r=h*.41;
  g.save();g.translate(x,y);
  if(!onTop){
    glow(0,-h*.53,h*.78,form===3?'#fd007ac5':'#ff419997');
    if(form===3){
      // Three nested plasma silhouettes, with moving pointed tips.
      for(let layer=0;layer<3;layer++){
        let v=[],rn=r*(1.035-layer*.099);
        for(let i=0;i<=48;i++){
          const a=i/48*TAU,taper=(1-cos(a))*.5,heat=Math.pow(taper,.75);
          let x=sin(a)*rn*(1.1-.34*heat),y=-h*taper*(1.05-layer*.038);
          if(i%2){
            const flame=(.07+sin(i*3.1+time*9+layer*.9)*.065+cos(i*5.7-time*17)*.036)*heat;
            x+=sin(a)*heat*18+h*flame*.24*sin(i*7+time*9);y-=h*(.065*heat+flame*1.13);
          }else{x+=sin(time*8+i*2.4)*8*heat;y-=heat*13}
          v.push([x,y])
        }
        path(v,['#ff0d79af','#ff72d4c6','#fff4fee6'][layer],['#ff258a','#fff1ec','#ffd2e8'][layer],[4,2,1.5][layer])
      }
      for(let i=0;i<16;i++){
        let q=(time*1.06+i*.188)%1,xx=sin(i*5.69)*r*(1.2-q*.44),yy=-q*h*1.37;
        star(xx,yy,3+8*sin(q*PI),i%2?'#ff1997':'white',null,0,q,4,.22)
      }
    }
    for(let i of [-1,1]){
      let dx=i*(r*.88+sin(seed*2)*9);
      lightning(i*r*.44,-h*.92,dx,-h*.48,17,seed+i);
      lightning(dx,-h*.48,i*r*.44,-h*.05,16,seed-i*7)
    }
    if(form===2)lightning(-r*.78,-h*.74,r*.49,-h*.96,13,seed*2);
  }else{
    const s=sin(time*8)>0?1:-1;
    if(seed%5<3)lightning(s*r*.94,-h*.29,s*r*.28,-h*.11,10,seed+16);
    for(let i of [-1,1]){
      const t=(time*1.25+(i>0?.39:0))%1;
      sparkle(i*(r*.78+9*cos(time*8)),-h*(.32+t*.77),sin(t*PI)*14,.11)
    }
    if(form===3){
      oval(0,-1,r,13,null,'#ff419b',3);oval(0,-1,r-5,12,null,'white',2)
    }
  }
  g.restore()
}
// Both ends of each panorama have trees or arches. Overlap the ends
// behind the fighters to keep one continuous skyline during side scrolling.
function skyline(image){
  const w=image.width,h=image.height,overlap=[112,141,89][S.index];
  const layer=document.createElement('canvas');layer.width=2*w-overlap;layer.height=Math.round(h*.69);
  const pen=layer.getContext('2d');pen.drawImage(image,0,0);
  const seam=pen.createLinearGradient(w-overlap,0,w,0);
  seam.addColorStop(0,'black');seam.addColorStop(.26,'#000f');seam.addColorStop(.73,'#0000');seam.addColorStop(1,'#0000');
  pen.globalCompositeOperation='destination-in';pen.fillStyle=seam;pen.fillRect(0,0,w,h);
  pen.globalCompositeOperation='destination-over';pen.drawImage(image,w-overlap,0);return layer
}
function background(){
  const bg=art[S.map.bg],y=S.index===2?493:488;
  const paint=(top,bottom,ratio)=>{
    const cam=Math.round(S.cam*ratio),index=Math.floor(cam/W);
    for(let i=index;i<=index+1;i++){
      g.save();
      g.translate(i*W-cam+(i%2?W:0),0);if(i%2)g.scale(-1,1);
      g.drawImage(bg,0,top*bg.height/H,bg.width,(bottom-top)*bg.height/H,-.4,top,W+.8,bottom-top);
      g.restore()
    }
  };
  if(!S.panorama)S.panorama=skyline(bg);
  g.drawImage(S.panorama,Math.round(S.cam*.235*bg.width/W),0,bg.width,(y+1)*bg.height/H,0,0,W,y+1);
  paint(y,H,1);
  g.fillStyle='rgba(255,238,221,.06)';g.fillRect(0,0,W,y);
  for(let i=0;i<35;i++){
    const time=gameTime,wind=S.index===0;
    const x=((i*247+time*(wind?39:14)-S.cam*(.32+(i%4)*.08))%1350+1350)%1350-30;
    const py=wind?(i*71+time*(31+i%6*5)+22*sin(time*2+i))%672:80+i*83%447+sin(time*1.7+i*.81)*18;
    g.save();g.translate(x,py);g.rotate(i+time*(i%3+1)*.66);
    if(wind){
      g.scale(.5+.22*(i%4),.55+.2*(i%4));oval(0,0,3.5,7,'#ffcfdebb','#f26d9a9c',1)
    }else{
      let p=.6+.4*sin(time*3+i);g.globalAlpha=p;glow(0,0,11,S.index===1?'#ffea5fee':'#ffa5e4ee');sparkle(0,0,5)
    }
    g.restore()
  }
}
function playerFrame(){
  if(P.hit||S.lost)return 10;
  if(P.dash)return 3;
  if(P.atk){
    const a=P.atk;
    if(a.t<a.wind-.018)return a.kind==='air'?9:4;
    if(a.t>a.duration-.061&&a.kind!=='air')return 4;
    return a.frame===5&&P.form===3&&a.kind!=='chi'?6:a.frame
  }
  if(P.z>0)return 9;
  if(P.land)return 8;
  if(P.moving)return [1,2,3,2][Math.floor(P.stride)%4];
  return 0
}
function charSheet(form){return form===3?'fairy':form?'power':'hero'}
function drawPlayer(){
  const {x,y,dir,z,form}=P,h=height(),time=gameTime;
  shadow(x,y,P.ride?121:72+(form?17:0),1-z/335);
  for(const t of S.trails){
    g.save();g.globalAlpha=t.life*2;sprite(charSheet(t.form),3,t.x,t.y,h*.92,t.dir);g.restore()
  }
  if(S.lost){
    g.save();g.translate(x,y);g.rotate(-dir*Math.min(PI*.47,(1.28-S.lost)*2.3));
    sprite(charSheet(form),10,0,-30,h,dir);g.restore();return
  }
  let frame=playerFrame(),sid=charSheet(form),bob=frame===0?2.3*sin(time*5.85):0;
  let foot=y-z+bob-(form===3&&!P.ride?9+5*sin(time*4.4):0);
  if(P.ride){
    if(P.charge)drawRainbow(x,y-99,dir);
    sid='pony';frame=(form===3?12:form?8:4)+(P.moving?[1,2,3,2][Math.floor(P.stride)%4]:0);
    foot=y-(P.moving?Math.abs(sin(P.stride*1.57))*14:sin(time*4)*2);
  }
  let hh=P.ride?(form?304:249):h;
  aura(x,foot,hh,form);
  g.save();
  if(P.inv>0&&!P.glow&&!P.dash&&Math.floor(P.inv*14)%2)g.globalAlpha=.62;
  if(P.glow>.9)glow(x,foot-h*.58,205,'#fffaeab8');
  if(P.ride){
    sprite(sid,frame,x,foot,hh*(frame%4===0?1:frame%4===3?.88:.935),dir,0,.53)
  }else{
    let anchor=[.5,.51,.53,.49,.5,.435,.42,.326,.47,.44,.5,.36][frame];
    if(form===3)anchor+=.025;
    const spriteH=h*atlas[sid][frame][3]/atlas[sid][0][3];
    if(P.atk&&P.atk.done&&P.atk.t<P.atk.wind+.13&&P.atk.kind!=='chi'){
      g.save();g.translate(x,foot);g.scale(dir,1);
      const len=P.atk.reach*(form?1.12:.9),sy=-(frame===11?.38:.65)*h;
      path([[0,sy+19],[len+27,sy],[6,sy-9],[len*.68,sy+5]],'#fff5bcbf');
      path([[len*.24,sy+22],[len+12,sy+9],[len*.41,sy+24]],PINK);g.restore()
    }
    sprite(sid,frame,x,foot-(frame===11?h*.14:0),spriteH,dir,0,anchor);
    if(P.atk?.kind==='chi'&&frame===5)glow(x+dir*123,foot-166,63,'#ff2ebeda');
  }
  g.restore();aura(x,foot,hh,form,true);
  if(!S.ready||gameTime<.6&&S.index===0){
    const ty=foot-hh-35+5*sin(clock*4);
    path([[x-10,ty+14],[x+10,ty+14],[x,ty+24]],YELLOW,INK,3);
    comic('P1',x,ty-2,26,YELLOW)
  }
}
function drawRainbow(x,y,d){
  g.save();g.translate(x,y);g.scale(d,1);
  for(let i=0;i<7;i++){
    let yy=8+i*10;g.beginPath();g.moveTo(-78,yy);g.quadraticCurveTo(-187,yy-100,-447,yy+22);
    g.strokeStyle=grad(-400,0,-125,0,[rainbow[i]+'00',rainbow[i]+'ee']);g.lineWidth=11;g.stroke()
  }
  for(let i=0;i<12;i++){
    let q=(gameTime*2+i/12)%1;
    sparkle(-75-256*q,26+sin(i*958)*51-q*60,3+8*sin(q*PI),q);
    path([[-25-275*q,-69+153*(i%5)/5],[-128-290*q,-68+153*(i%5)/5]],null,'#fff8cbbd',2,false)
  }
  glow(109,0,83,'#ffda39e4');g.restore()
}
function drawItem(it){
  const {x,y,kind}=it,q=gameTime*3.8+it.seed,bob=6*sin(q);
  if(kind==='pony'){
    shadow(x,y,95);glow(x,y-120,140,'#fff8b1bb');
    sprite('pony',Math.floor(gameTime*.96)%4===2?1:0,x,y+2*sin(q),206);
    for(let i=0;i<7;i++)sparkle(x+110*cos(q*.35+i),y-113+92*sin(q*.35+i),4+8*cos(i+q)**2,i);
    if(!P.ride&&!P.hop&&Math.abs(P.x-x)<358){
      tip(clamp(x,S.cam+126,S.cam+W-125),y-247+bob,modeName(['SPACE','A','JUMP']),'Hop on!',YELLOW)
    }
  }else{
    const b=kind==='bottle'&&P.form<3;
    shadow(x,y,b?36:29,.78);glow(x,y-58,74,b?'#fff0a4fc':'#fff6bcea');
    oval(x,y-55+bob,30,30,'#fff8e85e','#fff8e8e9',2);
    const k=b?8:kind==='star'?10:9;
    sprite('elites',k,x,y-16+bob,b?69:k===9?42:47,1,b?.12*sin(q*.8):0);
    for(let i=0;i<4;i++)sparkle(x+cos(q*.69+i*PI*.5)*42,y-54+bob+sin(q*.69+i*PI*.5)*35,5+5*sin(i+q)**2,.2);
    if(b&&Math.abs(x-P.x)<362){
      const yy=y-110+bob;
      path([[x-11,yy-6],[x+11,yy-6],[x,yy+6]],PINK,INK,3)
    }
  }
}

