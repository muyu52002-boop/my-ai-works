function dragonPath(f=0,at=flyingTime){
  const a=trial,dt=a.defeat?max(0,at-a.defeat):0;
  const u=at*.523+.72,turn=sin(u),v=f*TAU;
  const body=smooth(0,.21,f),w=at*.76;
  const x=11.36*turn+16.01*sin(v*.86+.65)*smooth(0,.38,f)-27.7*smooth(.34,.8,f)+body*6.11*sin(w+v*1.37);
  const y=10.48+1.82*sin(at*.815)-3.31*smooth(.02,.21,f)+6.26*sin(1.87*v-at*1.21)*smooth(.02,.31,f);
  return [x+1.89*dt*dt,y+4.57*dt*dt,-gameZ-32.2-37.7*f-5.47*cos(w-v)-8.5*dt];
}
function dragonPose(at=flyingTime){
  const p=dragonPath(0,at);
  const y=PI+.036*p[0],pitch=-.143-.02*cos(at*1.13);
  const size=1.89+.156*sin(at*1.25);
  const T=transform(p,y,pitch,.116*sin(at*1.1),size);
  return {p,T,size};
}
function dragonHead(a,large=true){
  const {T,size}=dragonPose(),R=randomizer(11832),t=flyingTime;
  const teal=a.phaseTwo?0x563f94:0x016382,bright=a.phaseTwo?0x9385f7:0x34dacc,under=0x90f9ee;
  const horn=0xffcf6b,fire=a.phaseTwo?0xff8232:0xffef88;
  const V=(x,y,z)=>T([x,y,z]);
  const shape=(p,w,h,d,color,n=9,m=5)=>sphereF(solid,T(p),[w*size,h*size,d*size],color,R,n,m,19,.043);
  const tube=(p,q,u,v,col,k=18)=>beam(solid,T(p),T(q),size*u,size*v,col,7,k);
  const triangle=(p,q,r,c,k=0)=>solid.tri(T(p),T(q),T(r),c,k);
  const crest=(b,end,width,shade,top)=>{
    const l=plus(b,[-width*.74,-width*.35,0]),r=plus(b,[width*.74,-width*.35,0]),peak=plus(b,[0,width*.61,-width*.22]);
    triangle(l,r,end,shade);triangle(l,peak,end,blend(shade,top,.36));triangle(peak,r,end,top);
    tube(peak,end,width*.073,.003,horn);
  };
  const hurt=smooth(.4,0,t-a.damagedAt);
  shape([0,.02,.25],1.25,1.09,1.26,blend(teal,0xeefdfc,.33*hurt),13,8);
  shape([0,-.38,-.14],1.19,.89,1.1,teal);
  shape([0,.27,-.34],.914,.75,1.06,blend(teal,bright,.39),11,6);
  const h=a.hazards.find(h=>h.d>=gameZ);
  const strikes=h&&(h.type==='fire'&&h.locked||h.type==='pearl')&&a.boss>0;
  const charge=strikes?smooth(37,6,h.d-gameZ):0;
  const jaw=.168+.098*sin(t*2.98)+.24*smooth(2.07,0,t%4.07)+charge*.44;
  tube([0,-.61,.01],[0,-.832-jaw,-1.51],.74,.596,under,0);
  shape([0,-.756-jaw,-1.538],.746,.262,.51,0x83ceda);
  shape([0,-.676-.54*jaw,-1.373],.71,.395+.46*jaw,.637,0x35143a);
  shape([0,-.387,-1.348],.798,.462,.984,bright,12,6);
  shape([0,-.263,-1.93],.741,.36,.46,teal,12,6);
  if(charge>.03){
    const flame=V(0,-.876-.186*jaw,-2.06),col=h.type==='fire'?0xff7436:0xff3422;
    shine(flame,size*2.01,col,charge*.79);
    shine(flame,size*.835,0xffdc79,.92*charge,9);
  }
  const crestP=V(0,.692,-1.174);
  setGem(transform(crestP,0,PI/2,0,size),ZERO,.217,1,1.38,fire);
  shine(plus(crestP,[0,0,.46]),size*.931,fire,.78,9);
  for(let s of [-1,1]){
    const C=(x,y,z)=>[s*x,y,z];
    shape(C(.737,-.202,-.41),.571,.62,.69,teal);
    // Layered armored cheek & jaw-corner scale plates matching the body facets.
    crest(C(.64,-.12,-.85),C(1.42,-.06,-.38),.30,teal,bright);
    crest(C(.60,-.38,-.95),C(1.36,-.44,-.52),.26,blend(teal,0x091f3d,.4),under);
    // Sculpted flared nostril rims & snout ridge.
    shape(C(.37,-.212,-2.267),.145,.108,.142,0x132741,8,4);
    crest(C(.29,-.14,-2.12),C(.56,-.04,-2.35),.12,bright,horn);
    tube(C(.184,-.266,-2.314),C(.508,-.148,-2.234),.038,.050,horn);
    tube(C(.31,-.5,-2.16),C(.793,-.28,-1.532),.068,.034,horn);
    // Brow socket, blazing iris, sharper vertical pupil & eyelid armor crest.
    const socket=C(.737,.251,-1.122),pupil=C(.67,.22,-1.352);
    shape(socket,.398,.245,.296,0x081c3d,10,6);
    shape(pupil,.266,.140,.206,fire,9,4);
    shape(C(.647,.206,-1.53),.050,.118,.038,0x51254a);
    const eye=V(.701*s,.253,-1.557);
    shine(eye,size*.80,fire,.84);shine(eye,size*.36,0xffd475,.95,9);
    tube(C(.212,.324,-1.488),C(1.11,.62,-1.027),.194,.160,bright,0);
    tube(C(.17,.437,-1.461),C(1.14,.744,-1.0),.088,.092,horn);
    crest(C(.45,.48,-1.38),C(1.24,.88,-.92),.18,horn,0xfff0b0);
    tube(C(.131,.313,-1.458),C(.179,.754,-1.115),.050,.025,horn);
    tube(C(.924,.063,-1.207),C(1.372,-.018,-.714),.052,.019,horn);
    for(let n=0;n<3;n++){
      const x=.837+.113*n,y=-.148-.127*n;
      crest(C(x,y,-.954+.112*n),C(1.562+.069*n,y+.064,-.269+.221*n),.218,teal,n===0?bright:under);
    }
    crest(C(.935,.542,-.808),C(1.94,1.03,-.63),.45,teal,bright);
    for(let j=0;j<7;j++){
      const u=j/6,f=sin(u*PI);
      const end=C(1.48+f*1.12,1.46-2.94*u+.185*sin(t*2.59+j*1.08),.90+1.31*u);
      crest(C(.683+.29*f,.93-1.86*u,.11+.285*u),end,.62-.13*u,j%2?0x084568:teal,j%2?bright:under);
    }
    // Golden horn crown socket & branched stag-antler horns.
    let prev=C(.578,.756,.062);
    tube(C(.52,.66,.02),C(.64,.88,.12),.26,.22,0xce8e34,18);
    for(const [x,y,z,r,q] of [[.94,1.52,.5,.218,.130],[1.24,1.861,.81,.146,.110],[1.48,2.42,1.52,.115,.022]]){
      const next=C(x,y,z);
      tube(prev,next,r,q,horn);prev=next;
    }
    tube(C(.928,1.49,.497),C(.84,1.962,.524),.114,.082,horn);
    tube(C(.84,1.962,.524),C(.875,2.37,.685),.082,.007,0xffe896);
    tube(C(1.224,1.844,.79),C(1.86,2.18,.95),.082,.008,horn);
    tube(C(1.151,1.588,.713),C(1.78,1.89,1.19),.080,.008,0xe59436);
    shine(V(1.48*s,2.42,1.52),.84,0xffc85f,.78,9);
    for(let i=0;i<4;i++){
      const x=.24+i*.131,z=-2.115+i*.208;
      tube(C(x,-.538,z),C(x*.94,-.90-(i===1?.24:0),z+.039),.108,.007,0xfff4d1,1);
      tube(C(x,-.752-jaw,z+.131),C(x,-.602-jaw,z+.051),.082,0,0xffdf9a,1);
    }
    const curl=[],mane=[],whisker=[];
    for(let j=0;j<=28;j++){
      const f=j/28,k=f*f,phi=t*2.42-6.26*f;
      curl.push(T(C(.466+3.78*f+.51*sin(f*TAU),-.4-1.25*sin(f*TAU*.834)+.388*f*sin(phi),-2.082+1.49*f+1.76*k)));
      mane.push(T(C(.756+2.1*f+.421*sin(5*f),.01-2.242*f+.621*f*sin(phi+2.29),-.718+4.72*k)));
      whisker.push(T(C(.346+1.13*f+.621*sin(4*f),-.94-jaw-1.475*f+.421*f*cos(phi),-1.695+2.97*k)));
    }
    for(const [j,line] of [curl,mane,whisker].entries()){
      strip(silk,line,k=>size*(j===1?.169:.087)*(1-k*.93),u=>alpha(j?under:0xffd765,1-u*.31),1);
      strip(glow,line,k=>size*.265*(1-k),u=>alpha(j?bright:0xffb34f,.61*(1-u)),12);
      shine(line.at(-1),size*.41,j?under:fire,.76,9);
    }
    for(let j=0;j<4;j++){
      const u=j/3;
      crest(C(.22+.44*u,-.846-jaw,-1.44+.41*u),C(.51+.92*u,-1.97+.655*u+.198*sin(t*2.86+j),.471*u-.54),.264,teal,bright);
    }
  }
  for(let j=0;j<4;j++){
    const u=j/3;
    crest([0,.779,.107+.92*u],[0,1.67+.265*sin(t*3.1-2*u)-.397*u,.911+1.64*u],.332,teal,bright);
  }
}
function dragonBody(a){
  const t=flyingTime,R=randomizer(8613),n=detail?55:32,m=detail?14:10;
  const deep=a.phaseTwo?0x28165d:0x0a2f5c,top=a.phaseTwo?0x9072dd:0x1cc9c4,sky=0xa7f8e8,edge=a.phaseTwo?0xffae66:0xffdc76;
  const rings=[];
  for(let j=0;j<=n;j++){
    const u=j/n,p=dragonPath(u);
    const z=norm(sub(dragonPath(u+.005),dragonPath(u-.005)));
    const x=norm(cross(UP,z)),y=norm(cross(z,x));
    const r=(1.75+.345*sin(u*12+t*.82))*(1-.96*pow(u,2.4))*(1-.3*smooth(.78,1,u));
    const polar=(v,k=1)=>plus(p,plus(scale(x,r*cos(v)*k),scale(y,r*sin(v)*k)));
    const ring=Array.from({length:m},(_,i)=>polar((i+.245*(j%2))*TAU/m));
    const prev=rings.at(-1);
    if(j)for(let i=0;i<m;i++){
      const l=(i+1)%m,height=sin((i+.5)*TAU/m);
      const shade=height<-.61?blend(0x298997,sky,.38+.22*(j%2)):blend(deep,top,clamp(.441+.475*height+.177*sin(i*3+j)));
      const p0=prev.ring[i],q=prev.ring[l],s=ring[i],v=ring[l];
      const A=(j-1)/n,B=j/n,D=i/m,E=(i+1)/m;
      solid.quad(p0,q,v,s,shade,height<-.61?32:31,[A,D],[A,E],[B,E],[B,D]);
      if(height>-.58&&j<n*.915){
        const e=plus(polar((i+.614)*TAU/m,1.116),scale(z,r*.134));
        const ridge=lerp(prev.polar((i+.545)*TAU/m,1.139),e,.512);
        const mid=[(A+B)*.5,(D+E)*.5],end=[B,(D+E)*.5];
        solid.tri(p0,ridge,e,tint(shade,.925+.24*R()),31,[A,D],mid,end);
        solid.tri(q,ridge,e,tint(shade,.766+.213*R()),31,[A,E],mid,end);
        solid.tri(p0,q,ridge,tint(shade,.83),31,[A,D],[A,E],mid);
        const c=j%4===0?edge:blend(top,underTint(a),.36);
        solid.tri(p0,lerp(p0,ridge,.111),e,c,1);
        solid.tri(q,lerp(q,ridge,.115),e,c,1);
      }
    }
    if(j>0&&j%2===0){
      // Sculpted double-sided dorsal spine keel with armored socket & gold leading rib.
      const hSpine=(.58+R(.06,.20))*r;
      const tip=plus(polar(PI/2,1.0),plus(scale(y,hSpine),scale(z,r*1.12)));
      const rootF=prev.polar(PI/2,.98);
      const rootB=polar(PI/2,.96);
      const sideL=polar(PI*.455,.97),sideR=polar(PI*.545,.97);
      const finCol=j%4===0?edge:blend(top,underTint(a),.38);
      solid.tri(rootF,tip,sideL,finCol,19);
      solid.tri(rootF,sideR,tip,blend(deep,top,.65),19);
      solid.tri(rootB,sideL,tip,deep,19);
      solid.tri(rootB,tip,sideR,tint(finCol,.84),19);
      beam(solid,rootF,tip,.082*r,.018*r,edge,5,18);
      if(j%6===0)shine(tip,r*.48,edge,.76,9);
      if(j>4&&j<n*.72){
        for(let side of [-1,1]){
          const phi=side===1?.228:PI-.228,span=1.271+.19*sin(t*2.37+u*22);
          const fTip=plus(polar(phi,span),scale(z,r*.718));
          const l=prev.polar(phi+.285*side),b=prev.polar(phi-.214*side),q=polar(phi,1.169);
          solid.tri(l,q,fTip,top,19);solid.tri(b,q,fTip,deep,19);solid.tri(l,b,q,deep);
          beam(solid,l,fTip,.052*r,.012*r,edge,4,18);
        }
      }
    }
    rings.push({ring,polar,x,y,z,p,r});
  }
  const tailFrame=rings.at(-4);
  const tailTipFrame=rings.at(-1);
  for(let s of [-1,1]){
    for(let joint of [.222,.573])dragonClaw(a,joint,s);
    const line=rings.map(m=>m.polar(s===1?.115:PI-.115,1.113));
    strip(silk,line,u=>.123*(1-u),alpha(0x7affef,.863));
    strip(glow,line,u=>.464*(1-u),alpha(0x3bfde7,.416),12);
    // Tail fan oriented cleanly along the tail's local Frenet frame (tx, ty, tz).
    const tailAnchor=tailFrame.polar(PI/2,.58);
    const tx=tailFrame.x,ty=tailFrame.y,tz=tailFrame.z;
    for(let j=0;j<5;j++){
      const path=[];
      const latSpread=s*(.85+.72*j),vertSpread=(j-1.6)*.72;
      for(let l=0;l<=11;l++){
        const f=l/11,wig=sin(f*6.15-3.661*t+j*.49);
        const along=f*(6.1-j*.38);
        const offX=latSpread*f+1.15*sin(f*PI)*s;
        const offY=vertSpread*f+f*.86*wig;
        path.push(plus(tailAnchor,plus(scale(tz,along),plus(scale(tx,offX),scale(ty,offY)))));
      }
      strip(silk,path,u=>(.22+.68*sin(PI*u))*(1-u*.78),u=>alpha(j%2===0?top:edge,.84*(1-u*.45)),1);
      strip(glow,path,u=>.34*(1-u),alpha(j%2?0xffd862:0x62ceff,.48),12);
      shine(path.at(-1),.68,j%2?edge:sky,.82,9);
    }
    const ribbon=[];
    const tEnd=tailTipFrame.p;
    for(let i=0;i<=12;i++){
      const f=i/12;
      ribbon.push(plus(tEnd,plus(scale(tailTipFrame.z,5.4*f),plus(scale(tailTipFrame.x,.55*s*sin(t+i*.47)),scale(tailTipFrame.y,.62*cos(t*3+i*.785))))));
    }
    strip(glow,ribbon,u=>.34*(1-u),alpha(0x5ac6ed,.74),12);
  }
}
function underTint(a){return a.phaseTwo?0xf3b9ed:0x8ffff4}
function dragonClaw(a,u,s){
  // Local Frenet frame keeps claws locked tightly onto the twisting dragon torso.
  const p=dragonPath(u),w=flyingTime*1.84+u*45+s;
  const zAxis=norm(sub(dragonPath(u+.008),dragonPath(u-.008)));
  const xAxis=norm(cross(UP,zAxis)),yAxis=norm(cross(zAxis,xAxis));
  const rBody=(1.75+.345*sin(u*12+flyingTime*.82))*(1-.96*pow(u,2.4))*(1-.3*smooth(.78,1,u));
  const k=(u<.4?1:.76)*max(.68,rBody/1.65);
  const V=(x,y,z)=>plus(p,plus(scale(xAxis,s*x*k),plus(scale(yAxis,y*k),scale(zAxis,z*k))));
  const hip=V(.42,-.28,0);
  const first=V(1.62,-.92+.32*sin(w),-.72);
  const elbow=V(2.64,-1.96+.24*sin(w),.38);
  const palm=V(2.38,-2.52+.52*sin(w),-.96);
  const m=a.phaseTwo?0x7b59d6:0x19b5b2,darkM=a.phaseTwo?0x462d8f:0x0b5e73;
  const horn=a.phaseTwo?0xffbe7a:0xffd36e;
  // Shoulder armor collar + muscular thigh/forearm + wide gold wrist bracer.
  beam(solid,hip,first,.70*k,.46*k,darkM,detail?8:6,0);
  solid.tri(V(.55,-.05,-.22),V(1.48,-.45,.28),V(1.38,-.68,-.75),m,19);
  beam(solid,first,elbow,.54*k,.36*k,m,detail?8:6,0);
  beam(solid,elbow,palm,.37*k,.27*k,m,detail?8:6,19);
  beam(solid,lerp(elbow,palm,.52),lerp(elbow,palm,.76),.43*k,.41*k,0xffc557,detail?10:6,18);
  sphereF(solid,palm,[.31*k,.25*k,.31*k],darkM,randomizer(floor(u*99)+s+5),7,4,0,.02);
  // 3 forward curved talons + 1 rear dewclaw.
  const toes=detail?[-1,0,1,2]:[-1,0,1];
  for(const i of toes){
    const isRear=i===2;
    const base=isRear?plus(palm,scale(zAxis,.24*k)):plus(palm,plus(scale(xAxis,s*i*.28*k),scale(yAxis,(-.10+.09*abs(i))*k)));
    const mid=isRear?plus(base,plus(scale(yAxis,-.24*k),scale(zAxis,.34*k))):plus(base,plus(scale(xAxis,s*i*.16*k),plus(scale(yAxis,-.28*k),scale(zAxis,-.38*k))));
    const tip=isRear?plus(mid,plus(scale(yAxis,-.26*k),scale(zAxis,.10*k))):plus(mid,plus(scale(xAxis,-s*i*.09*k),plus(scale(yAxis,-.30*k),scale(zAxis,-.16*k))));
    beam(solid,palm,base,.18*k,.14*k,0x80dce1,5,0);
    beam(solid,base,mid,.145*k,.082*k,horn,5,18);
    beam(solid,mid,tip,.094*k,0,0xfff0c4,5,18);
  }
}
function dragonBreath(h,dz){
  const f=clamp(1-dz/h.trigger),origin=dragonPose().T([0,-.76,-2.13]);
  const target=[h.x,h.y,-gameZ-.36],hot=0xff5126,t=flyingTime;
  const m={x:h.x,y:h.y,d:gameZ+.25},r=h.width;
  const q=1-smooth(.38,.86,f),s=1-q;
  orbit(silk,m,r,.068,0,TAU,alpha(0xff5137,.92),96,.04);
  orbit(glow,m,r,.45,0,TAU,alpha(hot,.31+.32*s),96,.057,14);
  orbit(silk,m,r+.111,.039,0,TAU*f,alpha(0xffd688,.98),88,.085);
  billboard(silk,target,2*r,2*r,alpha(0xf84227,.92),15);
  for(let i=0;i<8;i++){
    const z=i*TAU/8+t*.37;
    const p=ringPoint(m,z,r*.86);
    silk.tri(ringPoint(m,z,r*.97),ringPoint(m,z-.056,r*.843),ringPoint(m,z+.056,r*.843),alpha(0xffac44,.94),1);
    shine(p,.286,hot,.89,9);
  }
  const end=lerp(origin,target,.135+.865*smooth(.07,.92,f)),dir=norm(sub(end,origin));
  const right=norm(cross(dir,UP)),up=cross(right,dir);
  for(let i=0;i<6;i++){
    const path=[];
    for(let j=0;j<=26;j++){
      const u=j/26;
      const rad=(.23+u*u*1.81)*(.44+.17*cos(u*10)+.59*s);
      const phi=8.31*u+TAU*i/6-6.124*t;
      path.push(plus(lerp(origin,end,u),plus(scale(right,cos(phi)*rad),scale(up,sin(phi)*rad))));
    }
    strip(glow,path,u=>(.52+u*1.34)*(.53+.49*s),u=>alpha(i%2?hot:0xff7a22,(.44+.39*s)*(1-.54*u)),12);
    strip(silk,path,u=>.082+u*.22,u=>alpha(i%2?0xff4835:0xffc842,.73*(1-.53*u)),1);
  }
  shine(origin,4.793,hot,.94);shine(end,2.16+2.48*s,0xff712e,.87,9);
}
function dragonSplitBreath(h,dz){
  const t=flyingTime,f=clamp(1-dz/max(1,h.trigger||42));
  const origin=dragonPose().T([0,-.76,-2.13]);
  const s=h.side,edgeX=h.flameEdge,outerX=s*14.2,z=-h.d;
  const hot=0xff4b26,gold=0xffd670,cool=0x48ffe6;
  // Softly faded crimson flame curtain with glowing ember bands (no hard boxy rectangle).
  const pulse=.76+.24*sin(t*8.5);
  const wAlpha=(.22+.24*f)*pulse;
  for(let b=0;b<5;b++){
    const x0=mix(edgeX,outerX,b/5),x1=mix(edgeX,outerX,(b+1)/5);
    const fade0=1-smooth(0,1,b/5)*.82,fade1=1-smooth(0,1,(b+1)/5)*.82;
    const c0=alpha(b===0?0xff5428:0xd9261b,wAlpha*fade0);
    const c1=alpha(0xa81822,wAlpha*fade1);
    silk.fade([x0,-6.4,z],[x0,6.4,z],[x1,6.4,z],[x1,-6.4,z],c0,c1,1);
    // Animated ember streaks drifting across the forbidden half-corridor.
    const yWave=sin(t*3.6+b*1.9)*1.3;
    const y0=-4.6+b*2.15+yWave*.4;
    strip(glow,[[edgeX,y0,z+.09],[mix(edgeX,outerX,.78),y0+.65*sin(t*2.4+b),z+.09]],.46,alpha(hot,.28*(1-b*.12)*pulse),12);
    strip(silk,[[edgeX,y0,z+.11],[mix(edgeX,outerX,.68),y0+.65*sin(t*2.4+b),z+.11]],.045,alpha(gold,.55*(1-b*.14)),1);
  }
  // Crisp hazard border pillar along flameEdge & cyan safe-side chevrons.
  const barCol=alpha(hot,.96);
  strip(silk,[[edgeX,-6.8,z+.12],[edgeX,6.8,z+.12]],.17,barCol,1);
  strip(glow,[[edgeX,-6.8,z+.12],[edgeX,6.8,z+.12]],.68,alpha(hot,.58*pulse),12);
  // Subtle edge taper caps at top & bottom of the divider pillar.
  shine([edgeX,6.8,z+.14],1.6,hot,.85*pulse,9);
  shine([edgeX,-6.8,z+.14],1.6,hot,.85*pulse,9);
  // Countdown fill rising up the hazard boundary.
  const fillY=mix(-6.8,6.8,f);
  strip(silk,[[edgeX,-6.8,z+.18],[edgeX,fillY,z+.18]],.09,alpha(gold,.98),1);
  for(let k=-3;k<=3;k++){
    const yy=k*1.75,tipX=edgeX-s*.88,baseX=edgeX-s*.26;
    silk.tri([tipX,yy,z+.14],[baseX,yy+.36,z+.14],[baseX,yy-.36,z+.14],alpha(cool,.92),1);
    shine([tipX,yy,z+.15],.48,cool,.62,9);
  }
  // Swirling flame ribbons from dragon's jaw into the blocked half-corridor.
  for(let i=0;i<5;i++){
    const endX=mix(edgeX+s*.6,outerX-s*1.8,i/4);
    const endY=sin(t*2.4+i*1.7)*3.4;
    const end=[endX,endY,z];
    const dir=norm(sub(end,origin)),rt=norm(cross(dir,UP)),up=cross(rt,dir);
    const path=[];
    for(let j=0;j<=18;j++){
      const u=j/18,rad=(.18+u*.95)*(.55+.45*f),phi=6.5*u+i*1.3-5.2*t;
      path.push(plus(lerp(origin,end,u),plus(scale(rt,cos(phi)*rad),scale(up,sin(phi)*rad))));
    }
    strip(glow,path,u=>(.38+u*.85)*(.6+.4*f),u=>alpha(i%2?hot:0xff8224,.52*(1-.45*u)),12);
    strip(silk,path,u=>.06+u*.12,u=>alpha(i%2?0xff4d34:gold,.78*(1-.45*u)),1);
  }
  shine(origin,3.8,hot,.86);
  // Fixed high-reward golden-crimson flaw pearl riding the safe corridor side.
  const u=1-smooth(0,33,dz);
  const mouth=dragonPose().T([0,-.88,-2.0]);
  const pt=lerp(mouth,[h.orbX,h.orbY,-h.d],u);
  pt[0]+= -s*2.4*sin(PI*u);pt[1]+=sin(PI*u)*1.4;
  pt[2]=mix(mouth[2],-h.d,smooth(0,.22,u));
  const ready=dz<26,sz=(.66+.14*sin(6*t)+.36*u)*smooth(47,29,dz)*(.52+.48*smooth(0,7,dz));
  if(sz>.015){
    const R=randomizer(h.i+256),rad=1.06*sz;
    sphereF(solid,pt,[rad,rad,rad],0xffb636,R,12,6,18,.025);
    shine(plus(pt,[0,0,rad]),4.8*sz,0xff6222,1.0);
    shine(plus(pt,[0,0,rad]),2.1*sz,0xfff3a8,.94,9);
    const pr={x:pt[0],y:pt[1],d:-pt[2]};
    for(let i=0;i<4;i++){
      const start=t*4.1+i*PI*.5;
      orbit(silk,pr,sz*1.48,sz*.11,start,start+1.05,alpha(0xfff4c2,.98),18,.2*sz);
    }
  }
  // Unmistakable fixed reticle on the flaw pearl's exact catch plane [orbX, orbY, -h.d].
  const trk={x:h.orbX,y:h.orbY,d:h.d-.08},urgent=hazardETA(h)<=trial.window-.048;
  const ringCol=urgent?0x4effe4:gold;
  orbit(silk,trk,h.orbR,.075,0,TAU,alpha(ringCol,.92),44,.04);
  orbit(glow,trk,h.orbR,.38,0,TAU,alpha(ringCol,.36),44,.04,14);
  if(ready)for(let i=0;i<4;i++){
    const a0=i*PI*.5+t*1.6;
    orbit(silk,trk,h.orbR*(1+.18*(1-u)),.055,a0,a0+.62,alpha(urgent?0x9ffff0:0xffef9f,.95),12,.06);
  }
}
function dragonOrb(h,dz){
  if(h.split){dragonSplitBreath(h,dz);return}
  const t=flyingTime,u=1-smooth(0,33,dz);
  if(dz>47)return;
  const T=dragonPose().T,mouth=T([0,-.881,-1.998]);
  const R=randomizer(h.i+128);
  const pt=lerp(mouth,[px,py+.08,-gameZ],u);
  pt[0]+=h.s*3.76*sin(PI*u);pt[1]+=sin(PI*u)*1.28;
  pt[2]=mix(mouth[2],-h.d,smooth(0,.21,u));
  const size=(.586+.146*sin(5*t)+.458*u)*smooth(47,29,dz)*(.48+.52*smooth(0,7,dz));
  const rad=1.02*size,ivory=0xffecbb;
  if(size<.015)return;
  sphereF(solid,pt,[rad,rad,rad],0xf85037,R,12,6,1,.025);
  const focus=plus(pt,[0,0,rad]);
  shine(focus,4.729*size,0xff3c21,1.11);shine(focus,1.932*size,0xffd89c,.91,9);
  const ring={x:pt[0],y:pt[1],d:-pt[2]};
  for(let i=0;i<4;i++){
    const start=t*3.473+i*PI*.5;
    orbit(silk,ring,size*1.42,size*.097,start,start+1.08,alpha(ivory,.97),20,.2*size);
    const arc=[];
    for(let j=0;j<11;j++){
      const v=j/10,phi=start+v*3;
      arc.push([pt[0]+size*1.2*cos(phi)*(1-.6*v),pt[1]+size*1.2*sin(phi)*(1-.6*v),pt[2]-v*5.93*size]);
    }
    strip(glow,arc,u=>size*(.21-u*.144),alpha(0xff5b22,.864),12);
  }
  if(dz<26){
    const radius=1.2+dz*.061;
    const track={x:px,y:py,d:gameZ-.11};
    for(let i=0;i<4;i++){
      const start=i*PI*.5+.21;
      orbit(silk,track,radius,.043,start,start+.64,alpha(0xff6654,.95),14);
      orbit(glow,track,radius,.241,start,start+.64,alpha(0xff4f37,.43),14,0,14);
    }
  }
}
function drawDragon(a){
  if(sceneMix>.27)return;
  if(!a.defeat||flyingTime-a.defeat<2.74){
    dragonBody(a);dragonHead(a);
  }
  if(a.defeat&&flyingTime-a.defeat<3.2)shatterScales(a);
  for(let i=a.attacks.length-1;i>=0;i--){
    const e=a.attacks[i],dt=flyingTime-e.t;
    if(dt>.73)break;
    if(dt<0)continue;
    const o=dragonPose().T([0,-.2,-1.15]),p=[e.p[0],e.p[1],-gameZ-.16];
    const parry=e.power===3,col=parry?0x44fdd7:0xffd675;
    const point=k=>plus(lerp(p,o,k),[2.11*sin(k*PI)*(i%2?-1:1),3.62*sin(k*PI),0]);
    const q=clamp(dt/.361),head=point(q);
    if(dt<.58){
      const path=Array.from({length:15},(_,j)=>point(clamp(q-j*(1-(dt>.36?clamp((dt-.36)/.22):0))*.032)));
      strip(glow,path,u=>(parry?.592:.281)*(1-u),u=>alpha(col,1-u),12);
      strip(silk,path,u=>.068*(1-u),alpha(0xfffadc,.951),1);
    }
    const k=smooth(.73,.39,dt);
    shine(head,(parry?5.38:2.11)*k,col,.996,9);shine(head,(parry?7.24:4.24)*k,col,.739);
    if(dt>.35){
      const ring={x:head[0],y:head[1],d:-head[2]};
      orbit(glow,ring,.47+12.47*(dt-.35),.322,0,TAU,alpha(col,k),48,.08,14);
    }
  }
}
function shatterScales(a){
  const R=randomizer(329295),t=flyingTime-a.defeat;
  for(let j=0;j<(detail?128:62);j++){
    const f=R(0,.51),dt=t-.317-f*.89-R(.0,.39),phi=R(0,TAU),rad=R(2.75,15.44);
    const seed=R(0,5),speed=R(6,17.5),life=R(1.283,2.136),size=R(.091,.292);
    if(dt<0||dt>life)continue;
    const origin=dragonPath(f,a.defeat+.332);
    const vel=1-exp(-1.676*dt);
    const q=plus(origin,[cos(phi)*rad*vel,sin(phi)*rad*vel-4.4*dt*dt,speed*dt]);
    const k=smooth(0,.132,dt)*smooth(life,life-.514,dt);
    const V=transform(q,dt*5.71+phi,.431+seed,.337+dt*3+seed,size*k);
    const c=j%4===0?0x85fff7:0xffdd85;
    const u=V([0,1.413,0]),v=V([.849,.16,0]),w=V([0,-1.236,.368]),x=V([-.849,.16,0]);
    silk.tri(u,v,w,alpha(c,k*.898),1);silk.tri(u,x,w,alpha(j%4===0?0x40d5ed:0xfda533,k),1);
    shine(q,size*4.23,c,.73*k,9);
  }
}
