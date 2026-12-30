// Copper frames, translucent lacquer, counterweights and the moving collision planes.
function jadeCross(r,m,a){
  const p=[r.x,r.y,-r.d+.2];
  const face=(u,v,c,z)=>silk.quad(
    plus(p,[-u,-v,z]),plus(p,[u,-v,z]),plus(p,[u,v,z]),plus(p,[-u,v,z]),alpha(c,a),1);
  for(const [w,h,c,z] of [[1.85,.81,0x003342,0],[1.56,.54,0x9ffff0,.04]]){
    face(w*m,h*m,c,z);face(h*m,w*m,c,z);
  }
  orbit(silk,r,m*2.31,.087,0,TAU,alpha(0x92fff3,a),36,.21);
}
function railWall(h,a,t){
  const v=h.vertical,s=obstaclePose(h,t),open=h.room;
  const span=v?8.85:14.63,long=v?14.42:9.01;
  const root=(x,y,z=0)=>v?[x,y,-h.d+z]:[y,x,-h.d+z];
  const base=tint(0x692231,.93+.07*sin(5*t)),burn=0xff593e;
  const close=h.d-gameZ<64;
  for(let side of [-1,1]){
    const x=s+side*open;
    const V=(u,y,z=.12)=>root(x+u*side,y,z);
    const width=abs(side*long-x);
    const pigment=alpha(0x590e22,.68*a);
    const quad=(u,b,w,c,z,color)=>silk.quad(V(u,b,z),V(w,b,z),V(w,c,z),V(u,c,z),alpha(color,a),1);
    const trim=(u,b,w,c,z,r,color,k=0)=>beam(solid,V(u,b,z),V(w,c,z),r,r,color,5,k);
    silk.quad(V(0,-span,-.12),V(width,-span,-.12),V(width,span,-.12),V(0,span,-.12),pigment,1);
    const unit=span*2/(v?8:12);
    for(let i=0;i<(v?8:12);i++){
      const y=-span+i*unit,center=y+unit*.5;
      const slab=alpha(i%2?0xae2e24:0x971d22,.94*a);
      silk.quad(V(.29,y+.04),V(width,y+.04),V(width,y+unit-.04),V(.29,y+unit-.04),slab,27,[0,0],[width,0],[width,2.217],[0,2.217]);
      if(close){
        trim(.31,y,width,y,.12,.079,0x532036);
        for(let k=2.45;k<width-.52;k+=2.59){
          const base=V(k,center,.138),peak=V(k,center,.302);
          beam(solid,base,peak,.19,.118,0xde9a3c,8,18);
          beam(solid,peak,V(k,center,.371),.12,.037,0xffcc6e,8,18);
          if(i%2===0)shine(V(k,center,.386),.252,0xffd490,.51*a,9);
        }
        const p=V(.82,center,.31);
        silk.quad(V(.33,center,.39),V(1,center+.56,.39),V(1.17,center+.56,.39),V(.54,center,.39),alpha(0xffbe6c,a),1);
        silk.quad(V(.33,center,.39),V(1,center-.56,.39),V(1.17,center-.56,.39),V(.54,center,.39),alpha(0xffbe6c,a),1);
        shine(p,1.44,burn,.26*a);
        trim(1.67,y,1.67,y+unit,.19,.044,0xd87936,1);
        trim(1.49,y,1.49,y+unit,.19,.026,0xffedac,1);
        shine(V(1.57,y,.4),.25,0xffdd6e,a*.59,9);
      }
    }
    if(width>3.3)guardianLock(V,width,a,side,h,close);
    for(const j of [-1,1]){
      const edge=j*(span-.32);
      trim(1.36,edge,width-.084,edge,.32,.14,0x53172c);
      trim(1.33,edge,width-.084,edge,.46,.041,0xe4ab59,18);
      if(close&&width>3.89){
        const L=(x,y,w,z)=>trim(x,edge-j*y,w,edge-j*z,.33,.063,0xe2a45a,18);
        L(1.73,.36,3.48,.36);L(3.48,.36,3.48,1.12);L(3.48,1.12,2.82,1.12);
        L(2.82,1.12,2.82,.75);L(1.94,.36,1.94,2.37);L(1.94,2.37,2.58,2.37);
        L(2.58,2.37,2.58,1.72);L(2.58,1.72,2.23,1.72);
      }
    }
    trim(.29,-span,.29,span,0,.299,base);
    trim(.22,-span,.22,span,.301,.072,0xff5939,1);
    trim(.065,-span,.065,span,.235,.065,0xaaffed,1);
    // Sliding bronze end-cap brackets framing the safe gap cleanly.
    if(close){
      for(const k of [-2,-1,0,1,2]){
        const u=k*span*.36;
        const cP=V(.16,u,.34),aP=V(.64,u+.38,.36),bP=V(.64,u-.38,.36);
        beam(solid,V(.32,u-.44,.30),V(.32,u+.44,.30),.072,.072,0xe8b25a,5,18);
        silk.tri(cP,aP,bP,alpha(0x7bffe6,.78*a),1);
      }
    }
    const b=side*long;
    beam(solid,root(b,-span),root(b,span),.423,.403,0xa6372b,9);
    for(let g of [-1,1]){
      const u=g*span;
      beam(solid,root(-long,u),root(long,u),.316,.31,0x542137,7);
      beam(solid,root(-long,u,.32),root(long,u,.32),.052,.06,0xfabb6c,5,1);
      trim(.52,u-.62,.52,u+.62,.1,.51,0xfba24c);
      trim(.52,u-.49,.52,u+.49,.091,.537,0x952c24);
      shine(V(.43,u,.64),2.41,0xff8f26,a*.83);
    }
    strip(glow,[V(.1,-span,.38),V(.1,span,.38)],.63,alpha(0x40ffdc,.44*a),12);
    for(let k=-3;k<=3;k++){
      const u=(k+.5)*span*.3;
      shine(V(.069,u,.37),.84,0x7bffe1,.83*a,9);
    }
  }
  if(h.d-gameZ<66){
    const Q=(x,y,z=0)=>[x,y,-h.d+z];
    const tile=(x,d)=>Q(x,9.13+1.048*pow(abs(x)/16,7)+1.154*d*d,(1-d)*1.63);
    const lowRoof=v?8.62:8.81;
    beam(solid,Q(-14.62,lowRoof),Q(14.62,lowRoof),.43,.43,0x821b29,8);
    for(let side of [-1,1]){
      const xx=14.42*side;
      beam(solid,Q(xx,-9),Q(xx,9.32),.343,.343,0xb03a25,9);
      for(let k of [-1,1])beam(solid,Q(xx,8.62*k),Q(xx,9.14*k),.514,.483,0xe7ac51,8,18);
    }
    for(let i=-18;i<18;i++){
      const x=i*.89;
      const front=tile(x,0),rear=tile(x+.89,0);
      const p=Q(x,lowRoof,.28),q=Q(x+.89,lowRoof,.28);
      solid.quad(front,rear,q,p,i%2?0x6f2431:0x5a2236);
      if(i%2===0)beam(solid,front,p,.078,.054,0xe3a452,4,18);
      for(let l=0;l<3;l++){
        const y=l/3;
        solid.quad(tile(x,y),tile(x+.89,y),tile(x+.89,y+1/3),tile(x,y+1/3),theme.roofs,28);
      }
      beam(solid,tile(x,0),tile(x+.89,0),.127,.127,0xffbc53,5,18);
      beam(solid,tile(x,1),tile(x+.89,1),.119,.132,0x96492a,5);
      if(i%4===0&&abs(i)>13){
        const tip=tile(x,0),p=plus(tip,[0,-1.37,.079]);
        beam(solid,tip,p,.032,.032,0xe7a134,4,1);
        sphereF(solid,p,[.466,.604,.466],0xfb5625,randomizer(i*141),9,5,1,.01);
        for(const s of [-1,1])beam(solid,plus(p,[0,s*.504,0]),plus(p,[0,s*.623,0]),.29,.271,0xffca63,8,18);
        beam(solid,plus(p,[0,-.64,0]),plus(p,[0,-1.58,0]),.053,.142,0xe74624,5,1);
        shine(plus(p,[0,0,.42]),2.14,0xff9229,.71);
      }
    }
  }
  for(let i=0;i<6;i++){
    const y=i*.908-2.272;
    const point=root(s,y,.251);
    shine(point,.37,0xa1ffdf,a*(.35+.35*abs(sin(4*t+i))),9);
  }
}
function guardianLock(V,width,a,side,h,close){
  const radius=min(2.27,(width-1.89)*.39),o=1.63+(width-1.63)*.44;
  if(radius<.212)return;
  const pos=V(o,0,.24);
  const p=(x,y,d)=>plus(pos,[x*radius,y*radius,d]);
  const disk=(r,b,c,z)=>beam(solid,p(0,0,z-.081),p(0,0,z),r*radius,b*radius,c,20,18);
  disk(1,.951,0x8b472d,.15);disk(.951,.912,0xe1a75b,.217);disk(.885,.873,0x531d29,.24);
  const R={x:pos[0],y:pos[1],d:-pos[2]};
  const gold=0xffc665,red=0x953c27;
  orbit(silk,R,.754*radius,.033*radius,0,TAU,alpha(gold,.88*a),52,.257);
  const y=.283;
  for(let i=0;i<8;i++){
    const phi=i*TAU/8,unit=[cos(phi),sin(phi),0];
    const P=(k,b=0,z=.269)=>p(k*cos(phi+b),k*sin(phi+b),z);
    solid.quad(P(.74),P(.42,.35),P(.285),P(.42,-.35),gold,18);
    solid.quad(P(.633,0,.28),P(.419,.26,.28),P(.338,0,.28),P(.419,-.26,.28),red,1);
    if(close)beam(solid,P(.839,0,.245),P(.839,0,.315),radius*.056,radius*.039,gold,6,18);
  }
  disk(.29,.245,gold,.323);
  const top=plus(pos,[0,0,.471]);
  setGem(transform(top,0,PI*.5,0),ZERO,radius*.186,.513,1,0xf04226);
  shine(plus(top,[0,0,.257]),radius*1.18,0xff8929,.6*a);
  const q=plus(pos,[0,-.31*radius,.62]),arc=[];
  for(let j=0;j<=24;j++){
    const u=TAU*j/24;
    arc.push(plus(q,[.312*radius*sin(u),.312*radius*cos(u),.051*sin(2*u+flyingTime)]));
    if(j)beam(solid,arc[j-1],arc[j],.044*radius,.046*radius,0xdd9244,5,18);
  }
}
function rotor(h,a,t){
  const angle=obstaclePose(h,t),dz=h.d-gameZ;
  const R={x:h.x,y:h.y,d:h.d},pos=[h.x,h.y,-h.d];
  const n=h.arms,L=16.8,w=h.width;
  for(let i=0;i<n;i++){
    const theta=i*TAU/n+angle,x=cos(theta),y=sin(theta);
    const V=(r,o=0,z=0)=>[h.x+x*r-y*o,h.y+y*r+x*o,-h.d+z];
    const seg=(a,b,r,col,kind=0)=>beam(solid,a,b,r,r,col,5,kind);
    const q=(x1,y1,x2,y2,z,c,g=solid,k=0)=>g.quad(V(x1,y1,z),V(x2,y1,z),V(x2,y2,z),V(x1,y2,z),c,k);
    const point=(r,s,z)=>V(r,s*w,z);
    const top=point(1,-1,0),base=point(1,1,0),end=point(L-.75,-1,0),tail=point(L-.75,1,0),lance=V(L+.95,0,.09);
    solid.quad(top,end,tail,base,0x6e1330);
    solid.quad(top,end,V(L-.55,0,.24),V(1,0,.29),0xe24326);
    solid.quad(V(1,0,.29),V(L-.55,0,.24),tail,base,0x971727);
    // Sculpted tapered lance blade tips with raised gold spine.
    solid.tri(end,lance,V(L-.55,0,.24),0xff6e3a,1);
    solid.tri(V(L-.55,0,.24),lance,tail,0xb61e28,1);
    solid.tri(end,tail,lance,0x6e1330,1);
    seg(V(1,0,.29),lance,.065,0xffcb62,18);
    for(const j of [-1,1]){
      seg(point(1,j,.04),point(L-.75,j,.036),.071,0xff6651,1);
      seg(point(L-.75,j,.036),lance,.055,0xff7a4d,1);
      seg(point(1,j,.115),point(L-.75,j,.123),.03,0xffefb2,1);
      strip(glow,[point(1,j,.15),point(L-.6,j,.15),lance],.65,alpha(0xff3f14,.36*a),12);
    }
    if(dz<57){
      seg(V(1.1,0,.30),V(L-.4,0,.25),.034,0xffd066,18);
      for(let j=0;j<8;j++){
        const r=1.6+1.76*j;
        solid.quad(V(r,0,.315),V(r+.61,w*.69,.268),V(r+1.19,0,.315),V(r+.61,-w*.69,.268),0xffb957,1);
        solid.quad(V(r+.24,0,.322),V(r+.61,w*.49,.274),V(r+.99,0,.322),V(r+.61,-w*.49,.274),0xab1c24,1);
        if(j<3)shine(V(r+.61,0,.33),1.07,0xff7335,.61*a);
      }
    }
    const s=Math.sign(h.rate);
    for(let i=0;i<3;i++){
      const prev=theta-s*(.114*i+.142),cur=prev-s*.112;
      silk.quad(ringPoint(R,prev,2.48),ringPoint(R,prev,14.6),ringPoint(R,cur,14.6),ringPoint(R,cur,2.48),alpha(0xfe4b2c,a*(.107-.028*i)),1);
    }
    const rad=3.15,b=theta+s*TAU/n*.42;
    orbit(silk,R,rad,.079,b-.19,b+.19,alpha(0xd6ffed,.86*a),10,.1);
    silk.tri(ringPoint(R,b+.21*s,rad,.17),ringPoint(R,b+.073*s,rad+.189,.17),ringPoint(R,b+.073*s,rad-.189,.17),alpha(0x6dfae2,a),1);
  }
  beam(solid,plus(pos,[0,0,-.51]),plus(pos,[0,0,.27]),1.29,1.34,0x54132b,18);
  beam(solid,plus(pos,[0,0,.25]),plus(pos,[0,0,.4]),1.38,1.29,0xcf823c,18,1);
  beam(solid,plus(pos,[0,0,.39]),plus(pos,[0,0,.42]),1.14,1.14,0x721431,18,1);
  orbit(silk,R,1,.061,0,TAU,alpha(0xff8d40,a),48,.47);
  orbit(silk,R,.75,.03,0,TAU,alpha(0xffd56e,a),48,.47);
  for(let j=0;j<8;j++){
    const t=angle+j*TAU/8;
    const q=ringPoint(R,t,.79,.45);
    solid.tri(q,ringPoint(R,t+.31,1.14,.46),ringPoint(R,t+.47,.87,.54),0xffb858,1);
    beam(solid,ringPoint(R,t,.48,.46),ringPoint(R,t,1.26,.40),.055,.042,0xf0be62,4,18);
  }
  const c=plus(pos,[0,0,.61]);
  setGem(transform(c,0,PI*.5,angle),ZERO,.462,.92,1,0xff3f22,true);
  shine(plus(c,[0,0,.464]),1.63,0xff5c21,a*.85);
  shine(plus(c,[0,0,.479]),.61,0xfff7ad,a*.91,9);
}
function rivalPosition(d=trial.rival){
  let j=0;while(j<route.length&&d>route[j].d)j++;
  const a=route[j-1]||{x:0,y:0,d:0},b=route[j]||{x:0,y:0,d:flightLength};
  const u=smooth(.01,.93,(d-a.d)/(b.d-a.d));
  return [clamp(mix(a.x,b.x,u)+2.28*sin(flyingTime*.96+.35),-8.61,8.61),
    clamp(mix(a.y,b.y,u)+1.32+.81*sin(flyingTime*1.46),-4.92,5.57),-d];
}
function rivalCrane(){
  const p=rivalPosition(),dz=trial.rival-gameZ;
  if(dz<-5.5||dz>170)return;
  const t=flyingTime,s=smooth(-5.52,.7,dz)*smooth(170,116,dz);
  if(s<.025)return;
  const bank=-.34*cos(t*1.45),flap=sin(t*4.73+.628);
  const V=transform(p,.08*cos(t*1.82),.183+.068*sin(t*2.26),bank,s*.64);
  const tri=(a,b,c,col)=>solid.tri(V(a),V(b),V(c),col,1);
  const R=randomizer(362);
  const teal=0x0cf5de,dark=0x073c61,ice=0x85ffff,gold=0xffe193;
  sphereF(solid,p,[.216*s,.175*s,.595*s],0x116778,R,10,6,0,.007);
  sphereF(solid,V([0,.47,-1.02]),scale(WHITE,.112*s),0x28beac,R,9,5,1,.015);
  beam(solid,V([0,0,-.23]),V([0,.42,-1]),.168*s,.073*s,0x2fd1d7,8);
  beam(solid,V([0,.47,-1.065]),V([0,.444,-1.6]),.071*s,0,gold,5,1);
  // Central phoenix plume rising gracefully from the crest.
  tri([0,.56,-1.10],[.05,.96,-.42],[-.05,.96,-.42],gold);
  tri([0,.56,-1.10],[0,1.06,-.24],[.06,.78,-.64],ice);
  for(let j of [-1,1]){
    tri([0,.49,-1.21],[j*.097,.451,-.98],[j*.15,.98,-.54],teal);
    const root=[j*.14,.165,-.43],mid=[j*1.28,.39+.45*flap,-.096],tail=[j*.17,.12,.625],tip=[j*2.82,.26+1.02*flap,.61];
    tri(root,mid,tail,0x0b9798);tri(tail,mid,tip,0x0ab4c5);tri(root,tail,[0,-.24,.018],dark);
    for(let i=0;i<7;i++){
      const u=i/7,a=lerp(tail,mid,u),b=lerp(tail,mid,u+.19),q=lerp(tail,tip,.265+.735*u);
      q[2]+=(1-u)*.86;
      tri(a,b,q,i%2===0?teal:0x8aeeed);
      tri(a,lerp(a,b,.26),q,0x076195);
    }
    beam(solid,V(root),V(mid),s*.032,s*.030,gold,4,18);
    beam(solid,V(mid),V(tip),s*.032,s*.005,ice,4,18);
    // 3 layered sweeping Qingluan tail plumes.
    for(let l=0;l<3;l++){
      const points=[];
      const len=l===0?3.65:l===1?2.85:2.05;
      const spread=.32+l*.36;
      for(let i=0;i<19;i++){
        const u=i/18;
        points.push(V([j*u*spread+.20*u*sin(13*u-5*t),-.12*u+.40*u*cos(8*u-t*4+l),.22+u*len]));
      }
      strip(silk,points,u=>.122*s*(1-u*.58),alpha(l===2?gold:l?0x088890:teal,.88));
      strip(glow,points,u=>.38*s*(1-u),alpha(l===2?0xffe896:l?0x42dfe6:0x5bfdd3,.42),12);
      shine(points.at(-1),.36*s,l===2?gold:teal,.97,9);
    }
    const prev=[];
    const length=min(max(trial.rival-gameZ+4,13.61),58);
    for(let l=0;l<=32;l++){
      const d=length*l/32,pt=rivalPosition(trial.rival-d);
      prev.push(plus(pt,[1.14*j,(.33+.76*sin((t-.031*d)*4.73+.628))*.8,0]));
    }
    strip(glow,prev,k=>(.28+trial.stream*.24)*(1-k*.56),k=>alpha(0x27f9fe,(1-k*.81)*.86),12);
    strip(silk,prev,k=>.046*(1-k*.78),k=>alpha(0x2bffea,(1-k)*.83),1);
    shine(V(tip),.74*s,0x61ffff,.91,9);
  }
}
function shieldFx(a){
  const q=trial;
  const center={x:px,y:py,d:gameZ};
  const guard=q.guard>0;
  if(guard){
    const r=1.76*(mobile?1.19:1)*(.96+.04*sin(11*flyingTime));
    const k=smooth(0,.108,q.guard);
    const col=0x60ffe5;
    for(let j=0;j<2;j++){
      const rad=r*(1+j*.063);
      orbit(silk,center,rad,.021,0,TAU,alpha(j?col:0xdeffff,.83*k),100,.1);
      orbit(glow,center,rad,.264,0,TAU,alpha(col,.32*k),100,.123,14);
    }
    for(let i=0;i<8;i++){
      const z=TAU*i/8+flyingTime*1.2;
      orbit(silk,center,r*.92,.045,z,z+.356,alpha(col,.86*k),13,.21);
      const p=ringPoint(center,z,r,.139);
      shine(p,.42,0xaffffd,k,9);
      const arc=[];
      for(let j=0;j<=14;j++){
        const t=j/14;
        arc.push(ringPoint(center,z+t*.457,r*(1-.72*t*t),.11-r*sin(t*1.79)));
      }
      strip(silk,arc,.018,alpha(col,k*.29));
    }
    billboard(silk,[px,py,-gameZ-.03],r*2,r*2,alpha(col,.56*k),15);
  }
  for(let j=q.signals.length-1;j>=0;j--){
    const ev=q.signals[j],dt=flyingTime-ev.t;
    if(dt>ev.life)break;
    if(dt<0||ev.type==='guard')continue;
    const k=clamp(dt/ev.life);
    const c=ev.type==='hit'?0xff5933:ev.type==='parry'?0x6dffec:0x8cff98;
    const R={x:ev.start[0],y:ev.start[1],d:gameZ+dt*2};
    if(!reduceMotion){
      orbit(glow,R,.41+7.11*(1-(1-k)*(1-k)),.45,0,TAU,alpha(c,(1-k)*.47),80,.02,14);
      orbit(silk,R,.43+7.16*(1-(1-k)*(1-k)),.04,0,TAU,alpha(c,(1-k)*.81),80,.026,1);
    }
    for(let i=0;i<(reduceMotion?9:28);i++){
      const p=ringPoint(R,i*2.4,.57+k*(1.3+abs(sin(i*5))*3.57),sin(i)*k*3.7);
      const r=.29*(1-k);
      billboard(silk,p,r*.35,r,alpha(c,1-k),1,2.4*i);
      shine(p,r*2.23,c,1-k,9);
    }
  }
}
function paintTrial(dt){
  if(flying==='home'||sceneMix>.62)return;
  const a=trial;
  if(racing(a))rivalCrane();
  if(a.echo&&echoEnabled&&flying==='play')drawEcho(a);
  if(chapter===2)drawDragon(a);
  if(a.voyage)sectorItems();
  for(let i=a.hazards.length-1;i>=0;i--){
    const h=a.hazards[i],dz=h.d-gameZ;
    if(dz<0||dz>94)continue;
    const alpha=smooth(94,64,dz);
    if(h.type==='pearl'){if(a.boss>0)dragonOrb(h,dz);continue}
    if(h.type==='fire'){if(a.boss>0&&h.locked)dragonBreath(h,dz);continue}
    if(h.type==='storm')paintStorm(h,alpha);
    else if(h.type==='mine')paintMine(h,alpha);
    else if(h.type==='rotor')rotor(h,alpha,flyingTime);
    else railWall(h,alpha,flyingTime);
  }
  shieldFx(a);
}
