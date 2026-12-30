// Shallow rooted pines and hanging foliage follow the shape of the cliff.
function cloudPine(g,R,p,h){
  const bark=blend(theme.stone[0],0x703222,.42),C=theme.leaf;
  const phi=R(0,TAU),at=(u,y,v=0)=>plus(p,[h*(cos(phi)*u-sin(phi)*v),h*y,h*(sin(phi)*u+cos(phi)*v)]);
  const root=at(0,-.11),knee=at(.039,.29),elbow=at(.189,.46),tip=at(.116,.885);
  beam(g,root,knee,.059*h,.042*h,bark,6);beam(g,knee,elbow,.047*h,.037*h,bark,6);beam(g,elbow,tip,.038*h,.018*h,bark,6);
  for(let i=0;i<7;i++){
    const theta=i*2.385+phi,span=(6-i)*.062,base=i<2?knee:lerp(elbow,tip,(i-2)/4);
    const arm=plus(base,[cos(theta)*span*h,.031*h,sin(theta)*span*h]);
    const tuft=plus(arm,[cos(theta)*.093*h,.137*h,sin(theta)*.095*h]);
    beam(g,base,arm,.026*h,.017*h,bark,4);beam(g,arm,tuft,.018*h,.008*h,bark,4);
    const r=R(.21,.28)*h*(1-.038*i);
    sphereF(g,tuft,[r*1.28,r*.41,r],C,R,7,3,4,.176);
    const q=plus(tuft,[r*.49,.32*r,r*.33]);
    sphereF(g,q,[r*.77,r*.35,r*.65],C,R,6,3,4,.225);
  }
}
function hangingVines(g,R,rim){
  for(let i=0;i<rim.length;i++){
    if(R()<.56)continue;
    const start=scale(rim[i],1.105),ang=atan2(start[2],start[0]);
    let last=start;const len=R(.331,.77);
    const pt=(u,y,w=0)=>plus(start,[u*cos(ang)-w*sin(ang),y,u*sin(ang)+w*cos(ang)]);
    for(let j=0;j<11;j++){
      const t=(j+1)/11,f=.106*min(1,4*t)+.024*sin(t*5);
      const p=pt(f,-len*t,.042*sin(t*4.7));
      beam(g,last,p,.006,.004,theme.leaf[0],3,4);
      const dir=j%2?1:-1,k=.071*(1-t*.68);
      const a=pt(f+k*.78,-len*t-k*.56,dir*k*.55+.042*sin(t*4.7));
      const b=pt(f+k*.31,-len*t-k*1.42,dir*k+.042*sin(t*4.7));
      const c=pt(f,-len*t-k*.86,dir*k*.11+.042*sin(t*4.7));
      const hue=blend(theme.leaf[0],theme.leaf[2],R(.16,.77));
      g.tri(p,a,b,hue,4);g.tri(b,c,p,tint(hue,.69),4);
      if(j===5&&R()>.54)sphereF(g,a,[.018,.03,.018],theme.bloom[2],R,5,3,4);
      last=p;
    }
  }
}
function finishLandmark(g,lights=[]){
  g.upload(true);
  banks.push({g,lights,water:[]});
  return banks.length-1;
}
function lanternBridge(){
  const R=randomizer(418),g=new Geo(24576),lights=[];
  const red=theme.wood,oak=blend(theme.roofs,0x761516,.55),bronze=0xe0873b;
  const gold=chapter===2?0x95f9fc:0xffc65d,light=chapter===2?0x57f9ff:0xffad41;
  const point=(t,v=0,z=0)=>[t*18.91,4.19*(1-t*t)+v,z+t*2.81];
  const rail=(t,h,s)=>point(t,h,s*1.735);
  for(let i=0;i<32;i++){
    const t=i/16-1,u=t+.0625,m=(u+t)/2;
    const a=rail(t,0,-1),b=rail(u,0,-1),c=rail(u,0,1),d=rail(t,0,1);
    g.quad(a,b,c,d,i%2?0xae4b26:0xc95b2c);
    beam(g,a,d,.043,.042,oak,4);
    const low=q=>-.83-3.24*pow(abs(q),3.07);
    const under=(v,s)=>rail(v,low(v),s);
    for(const s of [-1,1]){
      const e=under(t,s),f=under(u,s);
      g.quad(rail(t,0,s),rail(u,0,s),f,e,i%2?red:tint(red,.87));
      beam(g,e,f,.168,.159,oak,5);
      beam(g,rail(t,-.19,s),rail(u,-.19,s),.057,.057,bronze,5,18);
      for(let j=0;j<2;j++){
        const h=j?.38:1.24;
        beam(g,rail(t,h,s),rail(u,h,s),j?.071:.136,j?.071:.136,red,5);
      }
      beam(g,rail(t,1.373,s),rail(u,1.373,s),.045,.045,gold,4,1);
      const cap=i%4===0;
      const top=cap?1.81:1.41;
      beam(g,rail(t,-.12,s),rail(t,top,s),cap?.202:.108,cap?.171:.097,red,5);
      beam(g,rail(t,top,s),rail(t,top+.089,s),cap?.253:.15,cap?.213:.14,bronze,6,18);
      if(cap){
        const p=rail(t,top+.22,s);
        sphereF(g,p,[.203,.225,.203],gold,R,7,4,1,.028);
        lights.push([p,2.06,light,.31]);
      }
      if(i%2===0){
        const q=rail(m,.81,s),at=(x,y)=>plus(q,[x,y,0]);
        for(const dir of [-1,1]){
          beam(g,at(dir*.468,0),at(0,-.39),.048,.048,bronze,4);
          beam(g,at(dir*.468,0),at(0,.39),.046,.046,bronze,4);
        }
      }
      if(s===1&&i%4===2){
        const pos=plus(e,[0,-1.41,.183]),off=y=>plus(pos,[0,y,0]);
        beam(g,e,off(.521),.043,.043,bronze,4);
        beam(g,off(.46),off(.58),.253,.227,oak,8);
        sphereF(g,pos,[.405,.521,.405],chapter===2?0x36d9ea:0xff6726,R,9,5,1,.018);
        beam(g,off(-.53),off(-.423),.229,.258,bronze,7,18);
        beam(g,off(-.52),off(-1.19),.042,.104,red,5);
        lights.push([plus(pos,[0,0,.365]),3.41,light,.81]);
      }
    }
    g.quad(under(t,-1),under(u,-1),under(u,1),under(t,1),oak);
  }
  return finishLandmark(g,lights);
}
function breezeMill(){
  const g=new Geo(),R=randomizer(1901),lights=[];
  const beamAt=(y,h,r,q,c)=>beam(g,[0,y,-1.44],[0,y+h,-1.44],r,q,c,8);
  const post=0xa23420,wood=0x662621,brass=0xfab659;
  beamAt(-9.88,1.37,2.89,2.54,theme.stone[2]);beamAt(-8.53,.29,2.66,2.64,wood);
  beamAt(-8.13,7.41,1.99,1.15,0xffe4a2);
  for(let i=0;i<8;i++){
    const point=(j,r,y)=>[cos(j*PI/4)*r,y,sin(j*PI/4)*r-1.44];
    beam(g,point(i,2.199,-8.3),point(i,1.23,-.56),.183,.123,post,5);
    beam(g,point(i,2.066,-6.7),point(i+1,1.662,-3.51),.115,.096,post,5);
    beam(g,point(i,2.886,-3.29),point(i,2.885,-2.42),.09,.091,post,5);
    beam(g,point(i,2.885,-2.47),point(i+1,2.885,-2.47),.106,.101,wood,5);
    const p=point(i,2.435,-3.92);sphereF(g,p,[.178,.321,.178],0xff7927,R,7,3,1);
    lights.push([p,2.38,0xffbf56,.81]);
  }
  beamAt(-6.98,.29,2.18,2.16,wood);beamAt(-3.76,.27,2.76,3.1,wood);beamAt(-3.48,.24,3.18,3.18,post);
  beamAt(-.81,1.71,1.28,1.42,wood);beamAt(.9,.26,2.38,2.29,post);beamAt(1.16,2.46,2.54,.17,theme.roofs);beamAt(3.51,1.08,.236,0,brass);
  beam(g,[0,0,-1.56],[0,0,.809],.395,.347,wood,10);
  for(let k=0;k<5;k++){
    const a=k*TAU/5,arm=(r,w=0,z=.56)=>[r*cos(a)-w*sin(a),r*sin(a)+w*cos(a),z];
    beam(g,arm(0),arm(8.26),.136,.086,wood,6,29);
    const wing=(t,v)=>arm(1.76+6.215*t,(.627+1.647*t)*v,.50+v*(.31+.31*sin(t*PI)));
    for(let j=0;j<7;j++){
      const v=j/7,w=(j+1)/7;
      g.quad(wing(v,0),wing(w,0),wing(w,1),wing(v,1),j===6?0xd74f24:j===4?0x178486:0xffe3a4,29);
      beam(g,wing(v,1),wing(w,1),.058,.055,post,4,29);
      beam(g,wing(v,0),wing(v,1),.048,.042,wood,4,29);
    }
    beam(g,wing(1,0),wing(1,1),.065,.065,brass,4,29);
  }
  beam(g,[0,0,.62],[0,0,1.13],.85,.71,brass,10,18);
  beam(g,[0,0,1.12],[0,0,1.74],.635,0,0xc93124,10);
  return finishLandmark(g,lights);
}
function sunsetJunk(){
  const g=new Geo(),R=randomizer(4965),lights=[],gold=0xfbaf50,red=0xc83819,oak=0x632040;
  const wood=0x9f3023;
  const hull=(u,s,l)=>[u*(9.68-.75*l),1.99*u*u-2.37*l,(1-u*u)*(2.27-.78*l)*s+u*3.23];
  for(let i=0;i<22;i++){
    const u=i/11-1,v=u+1/11;
    g.quad(hull(u,-1,0),hull(u,1,0),hull(v,1,0),hull(v,-1,0),wood);
    for(const s of [-1,1]){
      for(let j=0;j<4;j++){
        const k=j/4;
        g.quad(hull(u,s,k),hull(v,s,k),hull(v,s,k+.25),hull(u,s,k+.25),[red,wood,oak,wood][j]);
      }
      const a=hull(u,s,0),b=hull(v,s,0),p=plus(a,[0,.794,0]),q=plus(b,[0,.794,0]);
      beam(g,a,b,.088,.088,gold,4,18);beam(g,a,p,.073,.068,oak,4);beam(g,p,q,.096,.096,red,4);
      beam(g,hull(u,s,.924),hull(v,s,.924),.074,.074,gold,4,18);
      if(i%2===0&&s===1){
        const pos=plus(p,[0,.21,0]);
        sphereF(g,pos,[.25,.39,.25],0xff9417,R,8,4,1,.035);
        lights.push([pos,2.41,0xfca82d,.71]);
      }
    }
  }
  for(let i=0;i<2;i++){
    const k=i?.68:1,x=i?5.58:-1.55,p=(u,y,z=0)=>[x+u*k,y*k+.49,z*k+.34*x];
    const canvas=(v,t)=>p(v*(7.53-1.28*t)+sin(t*PI)*.82-5.06,2.71+9.45*t+2.447*t*v,-.278+.779*sin(PI*v)+.217*sin(t*PI));
    beam(g,p(0,-.95),p(0,15.81),.23,.125,oak,7);
    for(let j=0;j<8;j++){
      const t=j/8,next=t+.125;
      for(let u=0;u<5;u++){
        const v=u/5,w=v+.2;
        const c=j%4===0?0xff9935:j===7?0xffca70:i?0xfc541e:0xe62823;
        g.quad(canvas(v,t),canvas(w,t),canvas(w,next),canvas(v,next),tint(c,.75+.35*sin(v*PI)),1);
        beam(g,canvas(v,t),canvas(w,t),.063,.063,oak,4);
      }
      beam(g,canvas(0,t),canvas(0,next),.079,.079,oak,4);
      beam(g,canvas(1,t),canvas(1,next),.081,.081,gold,4,18);
    }
    beam(g,p(0,15.11),p(-4,0),.036,.037,oak,3);
    beam(g,p(0,15.11),p(3.32,0),.036,.037,oak,3);
    g.tri(p(0,15.44),p(-3.121,15.77),p(0,14.46),0xff641d,5);
    sphereF(g,p(0,15.91),[.211,.348,.211],gold,R,7,4,1);
    lights.push([p(0,15.91),2.8,0xffc771,.86]);
  }
  return finishLandmark(g,lights);
}
function starDial(){
  const g=new Geo(22000),R=randomizer(750),lights=[],gold=0xffc077,stone=theme.stone[2];
  const pillar=(h,l,a,b,c)=>beam(g,[0,h,0],[0,h+l,0],a,b,c,10);
  pillar(-10.31,1.62,3.93,3.16,stone);pillar(-8.76,.21,3.29,3.14,gold);
  pillar(-8.53,1.07,2.918,1.485,theme.roofs);pillar(-7.45,.51,1.284,1.77,gold);
  for(let j=0;j<4;j++){
    const radius=7.08-.87*j;
    const pos=(theta,r=radius)=>rotated([r*cos(theta),r*sin(theta),0],.42*j,.16+j*.95,.16-.83*j);
    for(let k=0;k<72;k++){
      const t=k*TAU/72,u=(k+1)*TAU/72,h=j===0?.18:.102;
      const col=[0xf6b965,0x45dcd3,0x449ccd,0xffd28c][j];
      beam(g,pos(t),pos(u),h,h,tint(col,.77+.21*sin(t+.91)),5,j?30:1);
      if(!j)beam(g,pos(t,radius+.14),pos(t,radius+(k%6===0?.78:.39)),.063,.046,gold,4,18);
      if(k%18===0){
        const q=pos(t);
        sphereF(g,q,[.352,.352,.352],j?0xffe2ac:0x68fdff,R,7,4,j?30:1,.018);
        if(!j)lights.push([q,4.2,0x71ffff,.872]);
      }
    }
  }
  sphereF(g,[0,0,0],[2.36,2.36,2.36],0x66c8e6,R,16,8,19,.047);
  sphereF(g,[.122,0,2.073],[.72,.72,.72],0xffedb5,R,8,6,30,.015);
  lights.push([[0,0,1.19],9.27,0x4edfff,.68]);
  return finishLandmark(g,lights);
}
let landmarkId,bridgeId;
function buildLandmarks(){
  bridgeId=lanternBridge();
  landmarkId=[breezeMill,sunsetJunk,starDial][chapter]();
  const R=randomizer(chapter+85221);
  for(let z=106,j=0;z<flightLength+85;z+=R(213,267),j++){
    const side=(chapter+j)%2?-1:1;
    const y=R(-17.64,-14.97);
    arches.push({z:-z,side,y,scale:R(.89,1.1),offset:R(-2.6,2.6)});
  }
  for(let i=isles.length-1;i>=0;i--){
    const item=isles[i];
    if(chapter===2&&item[1]>12&&item[3]>4&&abs(item[0])<42)item[0]*=1.875;
    if(abs(item[0])<46&&arches.some(q=>abs(q.z-item[2])<item[3]+11&&item[1]<q.y+17))isles.splice(i,1);
  }
}
function paintLandmarks(){
  if(sceneMix>.98)return;
  const k=1-sceneMix;
  for(const a of arches){
    const {z,side:s,scale:r,offset:x}=a;
    if(camera.pos[2]-z<1||camera.pos[2]-z>281)continue;
    const y=a.y+.224*sin(.42*clock+z)-sceneMix*43;
    showIsle(x,y,z,k,bridgeId,true);
    showIsle(x-s*23.36*k,y-.19,z-s*3.35*k,k*8.11,3,true);
    showIsle(x+s*23.63*k,y-.14,z+s*3.43*k,k*8.34,2,true);
    if(chapter===1){
      const drift=cos(clock*.22+z);
      showIsle(x+s*(33.32+3.61*drift),y+8.21+1.34*sin(.776*clock+z),z-9.31*drift,.96*r*k,landmarkId,true);
    }else{
      showIsle(x+s*23.621*k,y+9.31*r*k,z+s*3.43*k,r*k,landmarkId,true);
    }
  }
}
function showHorizon(){
  if(mobile||aspect<1.224||sceneMix<.1||forgeOpen)return;
  const u=chapter===1?.825:.687,z=chapter===1?62:87,t=.455;
  const x=(u-.5)*aspect*2*t*z;
  const y=((.5-.809)*2*t-.04)*z-(1-sceneMix)*z*.59;
  const r=.69*sceneMix;
  if(chapter===1)showIsle(x+.86*sin(clock*.42),y+.37*sin(clock*.65),-z-2.91,.635*sceneMix,landmarkId,true);
  else{
    showIsle(x,y,-z,5.33*sceneMix,2,true);
    showIsle(x,y+9.36*r,-z,r,landmarkId,true);
  }
}
