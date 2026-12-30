// Four sets of pigment, foil and stones share the folded geometry.
const skinList=[
 {name:'丹霞',story:'朱砂为底，泥金描海棠。',colors:[0x8c1027,0xe42b1e,0xff5a2b,0xffd269,0x1db1a8]},
 {name:'竹影',story:'青竹映水，银线绣风。',colors:[0x092f4a,0x087e73,0x27d89a,0xffeba1,0x92fff1]},
 {name:'流萤',story:'琥珀映晚霞，流萤绕金翎。',colors:[0x65143d,0xc33e33,0xff9b23,0xffe387,0xffb945]},
 {name:'望舒',story:'月白点星，蓝靛染银河。',colors:[0x20134b,0x4443b1,0x72bcfc,0xb3f8ff,0xe488ff]}
];
let forgeOpen=false,studioSkin=0,turntable={};
function skinReady(i){return i===0||!!trialBook[trialKey(i-1,0)]||!!trialBook[trialKey(i-1,1)]}
function paletteIndex(){return forgeOpen?studioSkin:flightSkin}
function showForge(skin=flightSkin){
  if(flying!=='home'||changing)return;
  forgeOpen=true;turntable={yaw:.95,pitch:.24,zoom:1,roll:-.44,desired:.96,v:.08,
    pitchTo:.26,zoomTo:1,hand:null,last:clock,idle:1,turned:false};
  $('studio').hidden=false;$('home').inert=true;body.classList.add('inForge');
  $('exitStudio').focus({preventScroll:true});
  const css=n=>'#'+n.toString(16).padStart(6,'0');
  $('swatches').innerHTML=skinList.map(({name,colors:c},i)=>`
    <button data-palette="${i}" aria-pressed="false">
      <svg viewBox="0 0 88 48" class="talisman" stroke="none" style="stroke:none" aria-hidden="true">
       <path fill="${css(c[0])}" d="m2 6 40 24 45-23-28 29-15 9-16-12Z"/>
       <path fill="${css(c[1])}" d="m1 4 39 19 3 13-15-5ZM44 36l6-14L87 4 62 31Z"/>
       <path fill="${css(c[2])}" d="m1 4 30 21 12 11-3-13Zm43 32 6-14L87 4 58 25Z"/>
       <path fill="${css(c[3])}" d="m1 4 36 16-8-19 18 18-3 23-9-14ZM44 42l8-30 12-6 6 4-7-2-6 7-5 18Z"/>
       <path fill="${css(c[1])}" d="m29 1 15 17v22Z"/>
       <path fill="${css(c[3])}" d="m11 14 22 12-2 2ZM79 12 54 27l2 2Z"/>
       <circle cx="44" cy="30" r="3.5" fill="${css(c[4])}"/>
      </svg>${name}${skinReady(i)?'':icons('lock')}
    </button>`).join('');
  $('swatches').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>chooseSkin(i));
  chooseSkin(skin);
}
function closeForge(){
  if(!forgeOpen)return;
  forgeOpen=false;$('studio').hidden=true;$('home').inert=false;body.classList.remove('inForge');
  turntable={};mouseX=mouseY=0;
  $('curtain').animate([{opacity:.42},{opacity:0}],{duration:reduceMotion?45:325});
  const active=document.activeElement;if(active?.blur)active.blur();
}
function chooseSkin(i){
  const a=skinList[i];if(!a)return;
  studioSkin=i;
  const owned=skinReady(i);
  const buttons=$('swatches').querySelectorAll('button');
  buttons.forEach((b,k)=>b.setAttribute('aria-pressed',i===k));
  $('skinStory').textContent=owned?a.story:'通关「'+trialNames[i-1]+'」解锁';
  const wear=$('wear');
  wear.disabled=owned&&flightSkin===i;
  wear.querySelector('strong').textContent=!owned?'前去挑战':flightSkin===i?'已穿戴':'换上此装';
  wear.querySelector('use').setAttribute('href',!owned?'#i-swords':'#i-feather');
  wear.onclick=()=>{
    if(!owned){closeForge();goHome(i-1);openTrial();return}
    flightSkin=i;writeStorage();chooseSkin(i);
    notifyUser(saveOn?'已换上「'+a.name+'」':'已换装，当前环境无法永久保存');
  };
  uiNote();
}
function grabForge(e){
  if(turntable.hand!==null)return;
  const a=turntable;a.hand=e.pointerId;a.x=e.clientX;a.y=e.clientY;
  a.v=0;a.turned=true;a.last=clock;
  canvas.setPointerCapture(e.pointerId);
}
function orbitForge(e){
  const a=turntable;if(a.hand!==e.pointerId)return;
  const dx=(e.clientX-a.x)/min(innerWidth,innerHeight)*5.7;
  a.desired+=dx;a.v=clamp(dx*20,-1,1);
  a.pitchTo=clamp(a.pitchTo+(e.clientY-a.y)/innerHeight*3.65,-1.1,1.15);
  a.x=e.clientX;a.y=e.clientY;a.last=clock;
}
function releaseForge(e){
  const a=turntable;if(a.hand!==e.pointerId)return;
  a.hand=null;a.last=clock;
}
function zoomForge(delta){
  turntable.zoomTo=clamp(turntable.zoomTo*Math.exp(-.00149*delta),.67,1.64);
  turntable.last=clock;
}
function animateForge(dt){
  const a=turntable;
  if(a.hand===null){
    if(!reduceMotion&&clock-a.last>2.9)a.v=follow(a.v,.143,2,dt);
    else a.v*=exp(-6*dt);
    a.desired+=a.v*dt;
  }
  a.yaw=follow(a.yaw,a.desired,19,dt);a.pitch=follow(a.pitch,a.pitchTo,18,dt);
  a.zoom=follow(a.zoom,a.zoomTo,13,dt);a.roll=follow(a.roll,a.turned?-.11:-.44,4.2,dt);
}
function poseShowcase(){
  const a=turntable;
  birdPose={pos:camera.at(mobile?.51:.652,(mobile?.403:.484)+(reduceMotion?0:.008*sin(clock*1.26)),8.44),
    size:a.zoom*(mobile?min(.84,aspect*1.31):min(1.03,.71*aspect)),yaw:a.yaw,pitch:a.pitch,roll:a.roll};
}
function metalStrip(a,b,r,q,c=0xffca61,n=6){
  const axis=norm(sub(b,a)),v=norm(cross(axis,abs(axis[1])<.95?UP:RIGHT)),w=cross(axis,v);
  let u,p;
  for(let i=0;i<=n;i++){
    const d=i*TAU/n,k=plus(scale(v,cos(d)),scale(w,sin(d)));
    const j=plus(a,scale(k,r)),l=plus(b,scale(k,q));
    if(i){solid.quad(u,j,l,p,tint(c,.84+.154*dot(lightDir,k)),18);if(q)solid.tri(b,l,p,c,18)}
    u=j;p=l;
  }
}
function setGem(T,p,r,scaleY=1,scaleZ=1,hue=0x30edd2,ornament=true){
  const at=(u,v,z)=>T([p[0]+u*r,p[1]+v*r*scaleY,p[2]+z*r*scaleZ]);
  const top=at(0,1,0),bottom=at(0,-1,0),m=ornament?12:8;
  for(let i=0;i<m;i++){
    const a=i*TAU/m,b=a+TAU/m;
    const side=(a,u)=>at(cos(a)*u,.035,sin(a)*u);
    const x=side(a,1),y=side(b,1),z=side(a,1.19),w=side(b,1.19);
    const f=at(cos(a)*.64,.614,sin(a)*.64),g=at(cos(b)*.64,.614,sin(b)*.64);
    const lit=.52+.25*cos(2.1*a)+.15*sin(3*a);
    if(ornament)solid.quad(x,y,w,z,0xffc65d,18);
    solid.quad(x,y,g,f,tint(hue,lit),19);
    solid.tri(f,g,top,blend(hue,WHITE,.13+.32*(.5+.5*cos(a))),19);
    solid.tri(x,y,bottom,tint(hue,lit*.8),19);
  }
  if(ornament)shine(top,.061,0xfffee9,.89,9);
}
function knotwork(T,hero,t,size){
  const {colors:pal}=skinList[paletteIndex()],gold=pal[3],gem=pal[4];
  const cord=(a,b,r,q=r,col=gold)=>metalStrip(T(a),T(b),size*r,size*q,col);
  const axis=[0,.133,.715],mid=[0,.078,.808];
  for(const s of [-1,1]){
    let last=mid;
    for(let i=1;i<=16;i++){
      const a=TAU*i/16;
      const q=[s*.105*(1-cos(a)),.083+.066*sin(a)-.031*sin(2*a),.801-.083*(1-cos(a))+.016*cos(a)];
      cord(last,q,.013);last=q;
    }
    cord([s*.14,.114,.641],axis,.022,.012);
  }
  const base=transform(T(mid),birdPose.yaw,birdPose.pitch+1.26,birdPose.roll,size);
  setGem(base,ZERO,.084,.65,1.03,gem);
  const sway=.12*sin(t*2.85)+.038*sin(t*5.1)-.126*steer;
  let prev=[0,-.053,.716];
  const drop=(x,y,z)=>[x+sway*(-y)*2,y+.064*cos(t*3.2)*(-y),z];
  for(let i=0;i<7;i++){
    const f=(i+1)/7,q=drop(.028*sin(t*3.2+f)*f,-.086-.36*f,.74+.354*f*f);
    cord(prev,q,.009,.009);prev=q;
  }
  setGem(T,prev,.057,1.36,1,gem,false);
  const cap=plus(prev,[.01,-.106,.02]);cord(plus(prev,[0,-.054,0]),cap,.022,.053);
  for(let i=0;i<8;i++){
    let start=cap;
    const a=i*2.4;
    for(let j=1;j<=4;j++){
      const u=j/4,v=.037+u*.021;
      let p=plus(cap,[v*cos(a)+u*sway+.05*u*sin(4*t+u*3),(-.26+.04*sin(a*3))*u,.264*u+v*sin(a)]);
      beam(solid,T(start),T(p),size*.012,size*(j===4?.001:.012),i%3===0?gold:i%2?pal[2]:pal[1],3,1);
      start=p;
    }
  }
}
function featherFold(tr,side,t,tip,hinge,root,hero,size){
  // Sleek overlapping folded trailing feathers tucked tightly into the wing plane.
  const pal=skinList[paletteIndex()].colors;
  const F=(a,b,c,col,k=3)=>solid.tri(tr(a),tr(b),tr(c),col,k);
  const gold=pal[3];
  const span=sub(tip,root);
  const wingRight=norm(span);
  const forward=norm(sub(hinge,root));
  const wingUp=norm(cross(side>0?wingRight:forward,side>0?forward:wingRight));
  const back=norm(scale(forward,-1));
  const flutter=sin(t*2.13+sin(t*.81)-1.4);
  const n=8;
  for(let i=0;i<n;i++){
    const u=i/n;
    const p=lerp(root,tip,.08+.105*i);
    const a=lerp(root,tip,.205+.102*i);
    const mid=lerp(p,a,.52);
    const featherLen=(.28*(1-u*.74)+.07)*(1+.03*cos(1.2*i));
    const lift=(.014*flutter*(1-u)+.006);
    const sweep=plus(scale(back,featherLen),plus(scale(wingRight,.30*featherLen),scale(wingUp,lift)));
    const q=plus(a,sweep);
    const d=plus(p,scale(sweep,.65));
    const ridge=plus(lerp(mid,q,.46),scale(wingUp,.012*(1-u*.5)));
    const outerCol=i%2?0xffe7c2:0xf1522b;
    const innerCol=i%2?0xf2cba0:0xc51d1e;
    const underCol=i%2?0xbf2c1d:0x83152a;
    F(p,ridge,q,outerCol);
    F(a,ridge,q,innerCol);
    F(p,q,d,underCol);
    F(a,p,d,0x731124);
    const spineEnd=lerp(mid,q,.85);
    metalStrip(tr(plus(mid,scale(wingUp,.004))),tr(plus(spineEnd,scale(wingUp,.003))),size*.005*(1-u*.35),size*.0016,gold,4);
    const tipA=lerp(ridge,q,.74),tipB=lerp(a,q,.78);
    F(tipA,tipB,q,gold,18);
  }
  const streak=(a,b,width)=>{
    metalStrip(tr(a),tr(b),size*width,size*width*.24,gold,5);
  };
  const rod=lerp(hinge,tip,.72);rod[1]+=.018;
  streak(hinge,rod,.013);
}
