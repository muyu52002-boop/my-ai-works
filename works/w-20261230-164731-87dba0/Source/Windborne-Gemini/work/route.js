// The camera looks down -Z. Scoring always uses the point where the body crosses the ring plane.
const itinerary=[
 [[0,0],[2.3,1.35],[5.86,2.85],[6.31,-1.24],[2.06,-3.21],[-2.38,-2.26],[-5,1.1],[-3.6,3.58],[.94,2.26],[5.8,-.31],[6.73,-3.13],[.69,-2.14],[-5.97,-3.1],[-7,1.7],[-1.82,3.69],[5.34,2.63],[3.73,-1.58],[0,0]],
 [[0,0],[-3.38,-2],[-6.5,1.42],[-2.53,3.76],[4.2,2.58],[7.01,-1.31],[2,-3.12],[-4.72,-2.72],[-6.36,2.71],[.21,3.6],[6.69,1.54],[3.32,-2.18],[-1.48,1.37],[-6.2,-2.01],[-4.01,-3.46],[2.86,-2.41],[7.21,1.56],[3.07,3.7],[-3,1.08],[-6.48,2.36],[-4.93,-2.31],[0,0]],
 [[0,0],[4.1,2.45],[7.09,-1.21],[1.69,-3.56],[-4.61,.37],[-7.39,3.41],[-2.97,-2.06],[3.71,-3.22],[7.18,2.52],[1.09,3.27],[-5.43,1.26],[-7.64,-2.34],[.28,-1.47],[6.31,1.11],[2.28,3.66],[-4.2,-1.31],[-1.49,-3.44],[5.47,-1.61],[3.6,2.96],[-3.42,3.74],[-7.07,.44],[-1.03,-3.61],[6.45,-1.92],[4.15,3.16],[-2.31,2.67],[0,0]]
];
const melodies=[
 [62,69,74,76,71,66,64,69,78,76,69,71,66,74,81,78,76,74],
 [57,64,72,76,74,69,65,62,67,72,81,76,69,74,77,76,72,69,64,67,71,69],
 [59,66,71,78,73,69,76,78,81,78,74,69,71,78,83,81,76,73,69,74,78,85,83,78,74,71]
];
let route=[],nextGate=0,score=0,combo=0,maxCombo=0,hits=0,perfect=0,records=[],flyingTime=0;
let flying='home',roam=false,photoMode=false,gameZ=0,takeoff=0,finale=0,flock=[];
let keyset=new Set(),input='idle',targetX=0,targetY=0,pointerId=null,pressedBoost=false,lastX=0,lastY=0;
let latchedBoost=false,lastSurgeTap=-1000;
let px=0,py=0,vx=0,vy=0,velocity=0,seed=0,camX=0,camY=0,driftX=0,driftY=0;
let paused=false,currentShot=null,highLight=0,shotRank=-1,successTimer=0;
const bounds=[10.1,5.68];
const inside=(r,margin=0)=>Math.hypot(px-r.x,py-r.y)<r.radius+margin;
const playing=()=>flying!=='home'&&flying!=='end';
function defineRoute(){
  let d=49;
  route=itinerary[chapter].map(([x,y],i)=>{
    if(i>0)d+=[52,51,49][chapter]*(1+.066*cos(PI*.66*i));
    const rad=[3.48,3.15,2.91][chapter]-(i/itinerary[chapter].length)*.29;
    return {i,x,y,d,radius:i===0?3.71:rad,note:melodies[chapter][i],passed:0,quality:0};
  });
  flightLength=route.at(-1).d+48;
}
function clearCommands(){
  keyset.clear();pressedBoost=false;
  lastSurgeTap=-1000;toggleCruise(false);
  pointerId=null;input='idle';targetX=px;targetY=py;
}
function restartFlight(automatic,challenge=false){
  roam=automatic;
  gameZ=px=py=vx=vy=velocity=bank=steer=flapForce=nose=boost=flash=takeoff=finale=flyingTime=0;
  score=hits=perfect=combo=maxCombo=nextGate=highLight=successTimer=0;
  camX=camY=0;records=[];remnants=[];flock=[];wingHistory=[];shotRank=-1;currentShot=null;
  playerP=[0,0,0];photoMode=false;paused=false;
  clearCommands();defineRoute();trial=challenge===true?setupTrial(expert):null;flying='launch';sceneMix=1;
  if(challenge==='voyage')configureSector();
  else if(trial)trial.echo=trialBook[trialKey(chapter,expert)]?.echo||null;
}
function travelAxes(dt){
  if(roam||flying==='finish'){
    const goal=route[nextGate]||{x:0,y:0,d:flightLength};
    const prev=route[nextGate-1]||{x:0,y:0,d:0};
    const q=smooth(0,.94,(gameZ-prev.d+4)/(goal.d-prev.d));
    targetX=mix(prev.x,goal.x,q);
    targetY=mix(prev.y,goal.y,q);
  }else{
    const down=(a,b)=>keyset.has(a)||keyset.has(b)?1:0;
    if(input==='keys'){
      const x=down('ArrowRight','KeyD')-down('ArrowLeft','KeyA'),y=down('ArrowUp','KeyW')-down('ArrowDown','KeyS');
      targetX=clamp(targetX+x*dt*11.6,-bounds[0],bounds[0]);
      targetY=clamp(targetY+y*dt*9.13,-bounds[1],bounds[1]);
    }
  }
  let x=targetX,y=targetY;
  const r=nearestGate(route[nextGate],x,y);
  if(!roam&&r){
    const d=hypot(x-r.x,y-r.y),assist=smooth(19,1,r.d-gameZ)*(1-smooth(.89*r.radius,1.23*r.radius,d));
    x=mix(x,r.x,assist*.185);y=mix(y,r.y,assist*.185);
  }
  const v=roam?11.2:14.4;
  vx=follow(vx,clamp((x-px)*v,-16.42,16.42),17.8,dt);
  vy=follow(vy,clamp((y-py)*v,-12.5,12.5),18.1,dt);
  px=clamp(px+vx*dt,-bounds[0],bounds[0]);py=clamp(py+vy*dt,-bounds[1],bounds[1]);
  steer=follow(steer,clamp(vx*.0816,-1,1),6.8,dt);
  nose=follow(nose,clamp(vy*.029,-.334,.326),7.2,dt);
  bank=follow(bank,-steer*.77+(reduceMotion?0:.094*sin(clock*1.861)),8.7,dt);
  camX=follow(camX,px,7.8,dt);
  camY=follow(camY,py,7.1,dt);
}
const wantBoost=()=>!roam&&(pressedBoost||latchedBoost||keyset.has('Space')||keyset.has('ShiftLeft')||keyset.has('ShiftRight'));
function toggleCruise(on){
  if(on===latchedBoost)return;
  latchedBoost=on;
  const btn=$('surge');
  btn.classList.toggle('cruising',on);
  btn.setAttribute('aria-label',on?'停止持续加速':'按住加速');
  btn.querySelector('span').textContent=on?'停止加速':'加速';
}
function updateFlight(dt){
  const beforeX=px,beforeY=py,before=gameZ;
  if(flying==='launch'){
    takeoff+=dt;
    const len=reduceMotion?.41:1.38;
    sceneMix=1-ease(clamp(takeoff/len));
    if(takeoff>=len){
      sceneMix=0;flying='play';stateChanged();
    }
  }
  flyingTime+=dt;
  const thrust=wantBoost()&&flying==='play'&&(!trial||trial.energy>0);
  if(trial)prepareTrial(dt,thrust);
  boost=follow(boost,thrust?1:0,trial?6.8:4.3,dt);
  const pace=roam?17.9:trial?trial.pace:[20.65,22.45,24.3][chapter];
  velocity=(pace+boost*(trial?14.8:12.6))*(1+.12*highLight)*(1-sceneMix)*(flying==='finish'?1-smooth(.36,2.08,finale)*.7:1);
  if(trial)velocity*=1-.48*clamp(trial.slow*1.8);
  if(trial?.voyage&&flying==='play')velocity+=boost*voyage.build[0]*1.77;
  if(trial&&racing(trial)&&flying==='play')velocity+=trial.stream*3.29;
  gameZ+=velocity*dt;
  if(flying!=='launch'||sceneMix<.21)travelAxes(dt);
  playerP=[px,py,-gameZ];
  if(trial&&flying==='play'){
    stepTrial(dt,before,beforeX,beforeY);
    if(flying==='end')return;
  }
  let r=route[nextGate];
  if(r&&gameZ>=r.d){
    const k=clamp((r.d-before)/(gameZ-before||1));
    const x=mix(beforeX,px,k),y=mix(beforeY,py,k);
    const base=r;
    r=nearestGate(r,x,y);
    const distance=hypot(x-r.x,y-r.y);
    const hit=distance<=r.radius;
    r.quality=hit?(distance<=.405*r.radius?2:1):0;
    r.passed=clock;
    base.passed=clock;if(r.jade)base.selected=r;
    if(base.alt)base.alt.passed=clock;
    nextGate++;
    if(hit){
      hits++;
      if(r.quality===2)perfect++;
      combo++;maxCombo=max(maxCombo,combo);
      flash=.76;highLight=.98;flapForce=1;successTimer=.93;
      spawnBurst(r);
    }else {combo=0;if(trial?.voyage)trial.streak=0}
    let bonus=hit?(r.quality===2?180:100)+min(12,combo-1)*12+(boost>.48?50:0):0;
    if(trial)bonus=trialGate(r,bonus);
    score+=bonus;
    records.push({n:r.note,q:r.quality,t:+flyingTime.toFixed(3),b:hit&&boost>.48?1:0,a:r.jade?1:0});
    if(trial)Object.assign(records.at(-1),{x:base.x,y:base.y});
    if(trial&&!trial.voyage)trial.splits.push(Math.round(1000*(trial.raceTime-(1-k)*dt)));
    gateEvent(r,bonus);
  }
  if(flying!=='finish'&&gameZ>=flightLength){
    if(trial&&!trialFinish())return;
    flying='finish';finale=0;flash=.56;stateChanged();celebrate();
  }
  if(flying==='finish'){
    finale+=dt;
    if(finale>3.18)landed();
  }
}
function updateCamera(dt){
  driftX=follow(driftX,reduceMotion?0:mouseX,2.86,dt);
  driftY=follow(driftY,reduceMotion?0:mouseY,2.86,dt);
  const h=sceneMix,kin=reduceMotion?0:1;
  const portrait=mobile;
  const heroFov=portrait?60:49,flyingFov=portrait?68:57,flightZoom=kin*(boost*4+highLight*2.4);
  const finish=reduceMotion?0:smooth(.42,3.05,finale);
  const fov=mix(flyingFov+flightZoom,heroFov,h)+3*finish;
  const tangent=Math.tan(fov*PI/360);
  const camDistance=portrait?mix(14.4,11,smooth(.49,.91,aspect)):10.62;
  const vOffset=portrait?.566:.605;
  const pitch=portrait?-.061:-.094;
  const aimY=Math.tan(-pitch+Math.atan((vOffset-.5)*tangent*2))*camDistance;
  const leadX=clamp(1.-tangent*camDistance*aspect*.742/bounds[0],.18,.75);
  const leadY=clamp(1.-tangent*camDistance*.596/bounds[1],.22,.58);
  const playCam=[camX*leadX+4.31*finish,camY*leadY+aimY+.056*kin*sin(clock*1.315)+1.27*finish,-gameZ+camDistance-3.37*finish];
  const homeCam=[driftX*1.33+sin(clock*.19)*.51*kin,-driftY*.62+sin(.343*clock)*.241*kin,0];
  const pov=lerp(playCam,homeCam,h);
  const flyBank=kin*bank*(roam?.079:.051);
  camera.set(pov,mix(pitch-finish*.184,-.04+driftY*.009,h),mix(-.53*finish,-driftX*.019,h),mix(flyBank,0,h),fov,aspect);
  const pulse=sin(clock*1.31),hover=sin(clock*.81);
  const u=(portrait?.504:aspect<1.22?.669:.638)+(.0058*hover-.006*driftX)*kin;
  const v=(portrait?.48:.49)+(.0087*pulse-.007*driftY)*kin;
  const posHero=camera.at(u,v,8.14+kin*.079*hover);
  const sizeHero=portrait?min(aspect*1.55,.87):min(1.039,aspect*.774);
  const s=portrait?min(.647,1.45*aspect):.475;
  const homeYaw=1.047+.025*kin*hover+.017*driftX;
  const worldPos=[px,py+(.038*sin(clock*2.42)+.019*sin(clock*1.22))*kin,-gameZ];
  const lift=sin(h*PI)*kin;
  const pos=lerp(worldPos,posHero,h);
  pos[1]+=.75*lift;
  birdPose={pos,yaw:mix(.059*sin(clock*.766)+steer*.258+.09*finish,homeYaw,h)-.22*lift,pitch:mix(.342+nose*.714+.04*finish,.137+.023*kin*pulse,h)+.09*lift,
    roll:mix(bank+.118*finish,-.607+.037*kin*hover+.042*driftY,h)-.19*lift,size:mix(s,sizeHero,h)};
  if(forgeOpen)poseShowcase();
}
function ringPoint(r,a,radius,depth=0){
  return [r.x+radius*cos(a),r.y+radius*sin(a),-r.d+depth];
}
function orbit(g,r,rad,width,from,to,col,n,offset=0,kind=1) {
  let a,b;
  for(let j=0;j<=n;j++){
    const u=j/n,v=mix(from,to,u);
    const k=ringPoint(r,v,rad-width*.5,offset),l=ringPoint(r,v,rad+width*.5,offset);
    if(j)g.quad(a,k,l,b,col,kind,[(j-1)/n,0],[u,0],[u,1],[(j-1)/n,1]);
    a=k;b=l;
  }
}
function ring(r){
  const dz=r.d-gameZ;
  if(dz>172||dz< -19)return;
  const main=r.i===nextGate,passed=r.passed>0,hit=passed&&r.quality>0;
  const effect=hit?clamp((clock-r.passed)*3.1):0;
  const a=clamp((1.-smooth(100,172,dz))*(1-sceneMix*1.44))*(passed?smooth(-9.5,0,dz):1.);
  if(a<=.01)return;
  const angle=clock*.37+r.i*.23,aim=main&&inside(r);
  const frosty=r.jade||(!trial&&chapter===2);
  const radius=r.radius*(1+effect*.43),c=frosty?0x3bffe3:trial?0xffbb30:theme.gate;
  const white=frosty?0xe1fff9:0xfff4b4,mat=frosty?0x045260:0x973313,shineCol=aim?white:c;
  const p=[r.x,r.y,-r.d],s=main||hit?1:.683;
  const k=a*s,n=dz<72?112:56;
  const edge=hit?.127:main?.066:.06,dd=clamp((dz-16)/140);
  const w=edge+.081*dd;
  orbit(silk,r,radius,.255+.242*dd,0,TAU,alpha(mat,a*.98),n,-.013,1);
  orbit(silk,r,radius,.152+.115*dd,0,TAU,alpha(c,a),n,.004);
  orbit(silk,r,radius,w,0,TAU,alpha(white,a),n,.017);
  if(aim||hit)orbit(glow,r,radius,.84,0,TAU,alpha(c,a*.22),n,.08,14);
  orbit(glow,r,radius,.27+.16*dd,0,TAU,alpha(c,k*.374),n,.021,14);
  orbit(silk,r,radius*1.105,.023+dd*.084,0,TAU,alpha(c,k*.985),n,.01);
  if(dz<95){
    for(let i=0;i<8;i++){
      const t=angle+i*TAU/8;
      orbit(silk,r,radius*.949,.023,t,t+.446,alpha(white,k*.83),12,.016);
      orbit(silk,r,radius*1.119,.069,-t,-t+.123,alpha(white,k),6,.071);
    }
  }
  if(main&&!passed){
    billboard(silk,p,radius*2.,radius*2.,alpha(c,(aim?.57:.27)*a),15);
    let m=radius*(.129+.019*sin(clock*5.1))*(.53+.47*smooth(1,21,dz));
    const center=plus(p,[0,0,.03]);
    const jewel=(sz,z,base)=>silk.quad(ringPoint(r,0,sz,z),ringPoint(r,PI*.5,sz*1.23,z),ringPoint(r,PI,sz,z),ringPoint(r,PI*1.5,sz*1.23,z),alpha(base,a),1);
    if(r.jade)jadeCross(r,m,a);else {jewel(m*1.22,.03,mat);jewel(m*.77,.06,aim?0xfff4aa:c)}
    if(aim){orbit(silk,r,m*1.81,.074,0,TAU,alpha(mat,.77*a),40,.01);orbit(silk,r,m*1.81,.038,0,TAU,alpha(white,a),40,.014);}
    shine(center,m*5.2,c,k*.34);
    shine(center,m*3.88,white,k*.674,9);
  }
  for(let i=0;i<4;i++){
    const t=i*PI*.5,u=(i%2?.193:.221);
    const pt=(f,b=0,z=.12)=>ringPoint(r,t+b,radius*f,z);
    const outer=pt(1+u),inside=pt(1-u*.649),l=pt(1,-.093),q=pt(1,.093);
    silk.quad(outer,l,inside,q,alpha(mat,a),1);
    silk.quad(pt(1+u*.716),pt(1,-.069),pt(1-.084),pt(1,.069),alpha(c,a),1);
    silk.quad(pt(1+u*.544),pt(1,-.034),pt(1-.039),pt(1,.034),alpha(white,a),1);
    shine(pt(1),radius*.486,shineCol,k*.51);
    shine(outer,.394,k>.75?white:c,k,9);
    if(i%2===0&&dz<102){
      const o=pt(1.136);
      const d=i===0?1:-1;
      for(let j=0;j<2;j++){
        const pts=[];
        for(let l=0;l<14;l++){
          const v=l/13;
          pts.push(plus(o,[d*(v*.397+.053*sin(v*7+clock*5.+j)),-v*(j?.91:1.536),v*v*1.211+v*.171]));
        }
        strip(silk,pts,q=>.122*(1-q*.6),alpha(j?white:frosty?0x00a8ab:0xe54719,k*.946));
      }
    }
  }
  if(dz<83)for(let i=0;i<24;i++){
    const t=i*2.618-angle*.78;
    const q=ringPoint(r,t,radius*(1.063+.048*sin(i*6.1+t*5)),sin(t*2)*.1+.16);
    const m=i%3===0?.193:.119;
    shine(q,m,white,k*(.71+.29*cos(clock*3+i)),9);
  }
}
function pathHint(){
  if(!route.length||sceneMix>=.68||flying==='finish')return;
  const a=max(0,nextGate-1),b=min(route.length,nextGate+3);
  for(let i=a;i<b;i++) {
    if(i===0)continue;
    const x=route[i-1].selected||route[i-1],y=route[i];
    if(trial&&trial.hazards.some(h=>h.i===i-1&&h.d>gameZ&&h.type!=='pearl'))continue;
    for(let j=1;j<12;j++) {
      const t=j/12,u=smooth(0,1,t);
      const z=mix(x.d,y.d,t),d=z-gameZ;
      if(d<3.4||d>102)continue;
      const p=[mix(x.x,y.x,u),mix(x.y,y.y,u),-z];
      const f=smooth(2,8,d)*smooth(103,65,d)*(.62+.35*sin(j*1.73-clock*4));
      const c=chapter===2?0x9effff:0xffe799;
      const size=.115+min(d/220,.187);
      billboard(silk,p,size,size,alpha(chapter===2?0x085e7a:0xb3501e,f*.85),1,.79);
      billboard(silk,p,size*.77,size*.77,alpha(c,f),1,.79);
      shine(p,size*2.85,c,f*.67);
    }
  }
}
function spawnBurst(r){
  const R=randomizer(411+r.i);
  for(let i=0;i<(reduceMotion?12:74);i++){
    const a=R(0,TAU),h=R(.16,1),p=ringPoint(r,a,h*r.radius,-R(0,1));
    const d=R(.65,3.46);
    remnants.push({p,v:[cos(a)*d,sin(a)*d,-R(11,39)],t:0,len:R(.42,1.28),w:R(.056,.173),color:i%4===0?0xfff6bc:theme.gate,rot:R(-4,4)});
  }
}
function motes(dt){
  for(let i=remnants.length-1;i>=0;i--){
    const p=remnants[i];
    p.t+=dt;const t=p.t/p.len;
    if(t>=1){remnants.splice(i,1);continue}
    const v=plus(p.p,scale(p.v,p.t));
    v[1]-=p.t*p.t*.94;
    const dep=camera.pos[2]-v[2];
    if(dep<.35)continue;
    const w=p.w*(1-t)*smooth(.34,4.5,dep);
    if(i%4===0)billboard(silk,v,w,w*1.91,alpha(p.color,1-t),1,p.rot*clock);
    shine(v,w*3.43,p.color,.89*(1-t),9);
    shine(v,w*4.61,p.color,(1-t)*.43);
  }
}
function celebrate(mute=false){
  const R=randomizer(7237+chapter);
  for(let i=0;i<75;i++) {
    const a=R(0,TAU),r=R(1.21,10.2);
    flock.push({x:r*cos(a),y:r*sin(a),delay:R(0,1.17),speed:R(11.18,29.4),w:R(.175,.517),i});
  }
  if(!mute)endingSound();
}
function showFlock(){
  for(let b of flock){
    const dt=finale-b.delay;
    if(dt<0)continue;
    const f=1-exp(-dt*1.72),a=sin(clock*6.85+17*b.delay);
    const p=[b.x*(.24+f),b.y*f+dt*1.15,-flightLength-b.speed*dt];
    const dist=dot(sub(p,camera.pos),camera.front);
    if(dist<.32)continue;
    const vis=smooth(.33,4.25,dist);
    const T=transform(p,b.x*.105,.146+dt*.086,-b.x*.053,b.w*sqrt(f)*vis);
    const col=b.i%4===1?0xeb3222:0xffdf85;
    for(const j of [-1,1]){
      solid.tri(T([0,.23,-.7]),T([0,0,.81]),T([j*1.41,.5+a*.61,.31]),col,1);
      solid.tri(T([0,.23,-.7]),T([0,0,.81]),T([j*.18,-.154,-.11]),0xfff6ca,1);
    }
    shine(p,b.w*2*vis,theme.gate,.391*vis);
  }
}
function paintRoute(dt){
  if(flying!=='home'&&sceneMix<.81){
    if(trial)paintTrial(dt);
    for(let i=min(route.length-1,nextGate+(trial?2:3));i>=max(0,nextGate-1);i--){
      const r=route[i];
      if(r.alt&&i<=nextGate)ring(r.alt);
      ring(r);
    }
    pathHint();showFlock();
  }
  motes(dt);
}

