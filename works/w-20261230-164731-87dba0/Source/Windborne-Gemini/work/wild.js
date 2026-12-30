// Kites, wind currents and migrating wildlife.
let floatingStuff=[],fins=[],lanternSet=[],vortex=[],remnants=[],porticoBank=null;
function inhabitants(){
  const R=randomizer(8273+chapter*305);
  floatingStuff=[];lanternSet=[];vortex=[];fins=[];remnants=[];
  for(let i=0;i<418;i++)floatingStuff.push([R(),R(),R(),R(),R(),R()]);
  for(let z=8;z<flightLength+190;z+=5.94) {
    const s=R()<.5?-1:1;
    lanternSet.push([s*R(8.8,46),R(-11,19),-z,R(.226,.771),R(0,TAU)]);
  }
  for(let z=116;z<flightLength+210;z+=212)fins.push([(fins.length%2?1:-1)*R(21,37),R(5.84,14.61),-z,R(9.11,14.45),R(0,TAU)]);
  for(let z=67;z<flightLength+234;z+=139){
    vortex.push([R()<.5?1:-1,R(2,12),-z,R(0,TAU)]);
  }
  if(porticoBank)porticoBank.dispose();
  porticoBank=mountGate();
}
function mountGate(){
  const R=randomizer(217),g=new Geo(),wood=theme.wood,trim=chapter===2?0x52f6f7:0xfcaf4c;
  for(let s of [-1,1]){
    const at=(x,y,z=0)=>[x*s,y,z];
    beam(g,at(16.9,-44),at(15.22,13.4),1.23,.735,wood,10);
    beam(g,at(16.8,-69),at(16.02,-7.45),1.57,1.37,theme.stone[1],8);
    for(let j=0;j<5;j++){
      const y=[-7.72,-6.95,7.1,10.35,12.39][j],k=j<=1?1.39:1.001;
      const x=15.22+(13.4-y)*.041;
      beam(g,at(x,y-.22),at(x,y+.19),k,k,trim,10,1);
    }
    for(let l=0;l<3;l++){
      const xx=15.42+l*2.158,lower=7.63-.31*l,w=1.53;
      g.quad(at(xx-w*.44,lower),at(xx+w*.44,lower),at(xx+w*.44,-2+l*1.2),at(xx-w*.44,-2+l*1.2),l%2?0xb52d28:0xda4530,5);
    }
    for(let i=0;i<2;i++){
      const y=i?11:8.67;
      beam(g,[0,y,0],at(22.4-i*1.5,y,0),.746,.739,wood,8);
      beam(g,[0,y+.69,0],at(22.66-i*1.5,y+.69,0),.119,.119,trim,6);
      beam(g,[0,y-.623,0],at(22.61-i*1.5,y-.623,0),.093,.096,trim,6);
    }
    for(let j=0;j<15;j++) {
      const x=(j+.5)*1.4;
      beam(g,at(x,8.69),at(x,11),.133,.197,wood,5);
      if(j>3&&j<11)beam(g,at(x,8.76),at(x-1.44,10.88),.11,.142,trim,4);
    }
    for(let i=0;i<52;i++){
      const rib=(j,k)=>at(j*24/52,12.05+pow(abs(j/52),6)*2.048+k*k*2.147,(1-k)*3.1);
      for(let k=0;k<5;k++){
        const t=k/5,u=(k+1)/5,p=rib(i,t),q=rib(i+1,t),a=rib(i+1,u),b=rib(i,u);
        const c=tint(theme.roofs,R(.862,1.251));
        g.quad(p,q,a,b,c,28);
        g.quad([p[0],p[1],-p[2]],[q[0],q[1],-q[2]],[a[0],a[1],-a[2]],[b[0],b[1],-b[2]],c,28);
        if(i%2===0)beam(g,p,b,.055,.062,blend(theme.roofs,trim,.34),4);
      }
      beam(g,rib(i,0),rib(i+1,0),.131,.128,trim);
      beam(g,rib(i,1),rib(i+1,1),.194,.201,trim);
      const p=rib(i,0),q=rib(i+1,0);
      g.quad(p,q,[q[0],q[1]-.41,0],[p[0],p[1]-.41,0],0x471930);
      g.quad([p[0],p[1],-p[2]],[q[0],q[1],-q[2]],[q[0],q[1]-.41,0],[p[0],p[1]-.41,0],0x44172a);
    }
    for(let l=0;l<6;l++){
      const x=3.7+l*2;
      beam(g,at(x,8.26),at(x,7.23),.026,.026,trim,4);
      sphereF(g,at(x,7.25),[.314,.411,.314],l%2?0xffd455:0xf85922,R,8,4,1,.01);
    }
    for(let i=0;i<22;i++){
      const pnt=i=>at(i*15.5/22,6.422+1.2*pow(i/22,2),.41);
      beam(g,pnt(i),pnt(i+1),.046,.046,trim,3);
      if(i%4===2){
        const p=pnt(i);
        g.tri(plus(p,[-.5,0,0]),plus(p,[.5,0,0]),plus(p,[0,-.83,.13]),i%8===2?0xd72d19:0xfbb63c);
      }
    }
  }
  g.quad([-2,7.68,1],[2,7.68,1],[2,12.39,1],[-2,12.39,1],trim,1);
  g.quad([-1.82,7.871,1.05],[1.82,7.871,1.05],[1.82,12.194,1.05],[-1.82,12.194,1.05],theme.roofs);
  for(let i=0;i<4;i++) {
    let a=i*PI*.5,b=a+PI*.5;
    const p=(r,t)=>[cos(t)*r,10+sin(t)*r,1.23];
    g.quad(p(1.504,a),p(1.504,b),p(.988,b),p(.988,a),trim,1);
  }
  g.upload(true);return g;
}
function drawGate(z,k=1){
  const dep=camera.pos[2]-z;
  if(dep<-4||dep>350)return;
  drawGeo(porticoBank,0,(1-k)*42,z,k);
  if(dep<159&&k>.96) for(let side of [-1,1])for(let j=0;j<6;j++){
    shine([(3.7+j*2)*side,7.26,z+.32],2.1,0xffb542,.73);
  }
}
function whalepath(p,size,angle,phase){
  const t=clock*.89+phase,T=transform(p,angle,.086+sin(t)*.07,-.23+.093*cos(t*.65),size);
  const ridge=u=>.055*sin(t*1.12+u*3.2)+u*u*.256*cos(t*1.19-u*5.);
  const at=(u,y,x)=>T([x,ridge(u)+y,2*u-1.01]);
  const R=randomizer(1591);
  const shapes=[[0,.018],[.05,.197],[.12,.27],[.24,.314],[.39,.317],[.512,.264],[.64,.187],[.77,.098],[.895,.053],[.935,.052],[.983,.087],[1,.036]];
  const shade=[0x172659,0x214782,0x277799,0x8ae4e3],under=0x9cedea;
  const m=20,slices=33;
  function radius(u){
    let i=0;
    while(shapes[i+1][0]<u)i++;
    const a=shapes[i],b=shapes[i+1];
    return mix(a[1],b[1],(u-a[0])/(b[0]-a[0]));
  }
  const wp=(u,v)=>{
    const w=radius(u),a=v*TAU;
    return at(u,w*.77*sin(a),w*cos(a));
  };
  for(let j=0;j<slices;j++){
    const u=j/slices,v=(j+1)/slices;
    for(let i=0;i<m;i++){
      const a=i/m,b=(i+1)/m,x=wp(u,a),y=wp(u,b),z=wp(v,b),l=wp(v,a);
      const value=sin(TAU*(a+b)*.5);
      const pale=value<-.48+.16*cos(4*u);
      const c=pale?blend(0x347ab0,under,(i%2?.4:.62)+R(-.07,.08)):blend(shade[0],shade[2],clamp(.226+.463*value+.178*u+R(-.04,.04)));
      solid.quad(x,y,z,l,c,16,[u,a],[u,b],[v,b],[v,a]);
      if(R()<.286&&!pale){
        let p=plus(lerp(x,z,.5),scale(norm(sub(lerp(y,l,.5),at((u+v)/2,0,0))),size*.01));
        shine(p,size*R(.009,.036),R()<.34?0xffde9b:0x80fbff,R(.4,1),9);
      }
    }
  }
  for(let s of [-1,1]){
    const eye=at(.171,-.045,s*.297);
    sphereF(solid,eye,[.017*size,.017*size,.017*size],0xfff4bb,R,6,3,1,.001);
    shine(eye,.147*size,0x6bfaff,.76);
    for(let i=0;i<2;i++){
      const tail=i===1;
      const end=sin(t*1.16+.7)*.125;
      let lastA,lastB;
      for(let j=0;j<=11;j++){
        const a=j/11,k=a*a;
        const f=tail?at(.887+.106*k,-.019*a+.08*k,s*(.022+.393*a)):at(.301+.24*a+.113*k,-.077-.307*a+end*a+.095*k,s*(.211+.49*a));
        const e=tail?at(1.003+.137*a-.137*k,-.043*a+.1*k,s*(.022+.393*a)):at(.454+.23*a-.03*k,-.085-.271*a+end*a+.066*k,s*(.22+.48*a));
        if(j){
          solid.quad(lastA,f,e,lastB,blend(0x1d497b,0x76e5eb,a*.83),16);
          beam(solid,lastA,f,size*.007,size*.006,0x4db8ca,4,1);
        }
        lastA=f;lastB=e;
      }
      shine(lastA,size*.12,0x37faff,.54);
    }
    const points=[];
    for(let i=0;i<=13;i++){
      let u=i/13;
      points.push(at(.976+.73*u,.1+.126*sin(u*3.6-t),s*(.386+.12*sin(u*5.-t))));
    }
    strip(glow,points,k=>size*.011*(1-k),k=>alpha(0x6defff,(1-k)*.83),7);
    for(let i=0;i<3;i++){
      const line=[];
      for(let j=0;j<24;j++){
        const u=.11+j*.032;
        let a=(s>0?.0:.5)+(i*.022+sin(7*u+t*.245)*.046+.066)*(s>0?1:-1);
        const pp=wp(u,a);
        line.push(lerp(at(u,0,0),pp,1.026));
      }
      strip(glow,line,size*.003,alpha(i===1?0xffd783:0x4fdce2,.83),7);
    }
  }
  solid.tri(at(.49,.178,0),at(.667,.247,0),at(.652,.109,0),0x3577ac);
}
function lantern(p,w,phase,dist){
  const t=clock+phase,angle=t*.275;
  const at=transform(p,angle,.064*cos(t),.11*sin(t*.76),w);
  const light=.818+.146*sin(t*3.48)+.059*cos(5.79*t);
  const c=blend(0xfd4b16,0xff9a38,light*.64),lit=tint(0xffdb59,light);
  for(let i=0;i<5;i++){
    const a=i*TAU/5,b=(i+1)*TAU/5;
    const x=(a,r,y)=>at([r*cos(a),y,r*sin(a)]);
    const s=x(a,.43,-.55),l=x(b,.43,-.55),m=x(b,.625,.4),n=x(a,.625,.4);
    solid.fade(s,l,m,n,lit,tint(c,.74+.21*sin(a)),1);
    solid.quad(n,m,x(b,.44,.76),x(a,.44,.76),0xc43122,1);
    solid.tri(s,l,at([0,-.54,0]),0xfff1a1,1);
    if(dist<44)beam(solid,s,l,w*.027,w*.026,0xad2c12,3);
  }
  shine(plus(p,[0,-w*.24,w*.411]),w*3.79,0xff7c1e,.712*light);
  shine(plus(p,[0,-w*.52,w*.37]),w*1.384,0xffd837,light);
}
function gulls(origin,s,k,phase,hero){
  const t=clock+phase;
  for(let i=-3;i<5;i++) {
    const x=i*1.82+sin(i*63.82)*.411,u=abs(i);
    const h=sin(t*3.3+i*4)*.29;
    let q=plus(origin,[x*k,(cos(i*46.4)*.941+h)*k,(-u*.88+i*.42)*k]);
    const pt=transform(q,1.27*s,.001,.124*sin(t*.84+i),k*(.65+.152*sin(i*952.93)));
    const c=hero?0x103a53:0xfff8d6;
    for(let j of [-1,1]){
      const a=pt([0,0,-.34]),b=pt([0,-.021,.27]),f=pt([j*.42,.242+h*.43,.064]),tip=pt([j*.976,h*1.83+.139,.36]);
      solid.tri(a,b,f,c,1);
      solid.tri(f,b,tip,c,1);
      solid.tri(tip,f,pt([j*.47,.228+h*.43,-.142]),c,1);
    }
  }
}
function aliveWorld(){
  const t=clock;
  if(sceneMix>.06){
    if(chapter===0){
      const p=camera.at(.525+.12*sin(t*.139),.23+.029*sin(.38*t),49);
      gulls(p,1,sceneMix*.686,2,true);
      gulls(camera.at(.817+.052*sin(.259*t),.32+.028*sin(t*.3),80),-1,sceneMix*.62,6,true);
    }else if(chapter===2){
      const p=camera.at(.583+.116*cos(.18*t),.18+.041*sin(.265*t),40);
      whalepath(p,(mobile?3.43:6.44)*sceneMix,-1.21,.57);
    }else{
      for(let i=0;i<40;i++) {
        const [u,v,w]=floatingStuff[210+i];
        const h=(v+.014*t)%1,z=10+50*w;
        const p=camera.at(u+sin(t*.35+i)*.012,1.061-h*1.26,z);
        if(mobile&&u>.2&&u<.78||u>.42&&u<.76&&i%4!==0)continue;
        lantern(p,z*(i%7===0?.021:.011)*sceneMix,i,z);
      }
    }
  }
  if(sceneMix<.77){
    if(chapter===1)for(const [x,y,z,s,o] of lanternSet){
      const dep=camera.pos[2]-z;
      if(dep<0||dep>178||abs(x-camera.pos[0])>dep*camera.tan*aspect+3)continue;
      const yT=y+sin(t*.7+o)*1.55;
      lantern([x,yT,z],s*(1-smooth(128,178,dep)),o,dep);
    }
    if(chapter===2)for(const [x,y,z,s,o] of fins){
      const dep=camera.pos[2]-z;
      if(dep<-35||dep>235)continue;
      const p=[(x>0?1:-1)*max(23,abs(x+cos(t*.52+o)*6.217)),y+2.55*sin(t*.71+o),z];
      whalepath(p,s*(1-smooth(170,235,dep)),x>0?-1.18:1.03,o);
    }
    for(const [dir,y,z,o] of vortex){
      const dep=camera.pos[2]-z;
      if(dep<1||dep>144)continue;
      const x=dir*mix(23,-21,1-dep/144);
      gulls([x,y+.43*sin(o+t*.905),z],-dir,.675,o,false);
    }
    for(let z=211;z<flightLength-99;z+=[379,247,425][chapter])drawGate(-z,1-sceneMix);
    drawGate(-flightLength,1-sceneMix);
  }
}
function winds(){
  const hero=sceneMix;
  const t=clock;
  for(let i=0;i<(detail?343:189);i++) {
    const [a,b,c,d,e,f]=floatingStuff[i];
    const u=((a-t*(.018+e*.07))%1+1)%1;
    const v=(b+t*.018+.039*sin(t*.636+c*TAU))%1;
    const depth=3+c*27;
    let p=camera.at(u,v,depth);
    let fade=1;
    if(hero<.998){
      let phase=((d+(-camera.pos[2]+t*1.488)*(.021+e*.0025))%1+1)%1;
      let dz=49*(1-phase);
      let world=[(a-.5)*41.5+sin(t*.75+f*TAU)*2,(b-.5)*23.5+cos(t*.38+i)*2,camera.pos[2]-dz];
      if(dz<.091)continue;
      p=lerp(world,p,hero);
      fade=mix(smooth(0,.135,phase)*smooth(1,.9,phase),1,hero);
    }
    const k=(.53+.47*cos(t*(1.37+e*2.)+c*53.53))*fade;
    const w=(.011+.033*e*e)*mix(1,depth/25,hero)*smooth(.35,2.36,camera.pos[2]-p[2]);
    const col=chapter===2?0x98eaff:0xffe494;
    if(i%10===0 && chapter!==2) {
      const fn=transform(p,t*1.97+d*100,t*1.48+i,t*.532+e*142,w*(d>.75?1.92:1.29));
      const m=chapter===1?0xf54917:(d>.18?0xffb635:0xe94118);
      solid.tri(fn([0,.16,-1.95]),fn([-.72,0,0]),fn([0,.036,1.66]),m,1);
      solid.tri(fn([0,.16,-1.95]),fn([.74,.68,-.42]),fn([0,.036,1.66]),tint(m,1.21),1);
    } else {
      const a=alpha(col,(.12+k*.821)*fade);
      if(i%9===1){
        shine(p,w*8,col,k*.47);
        shine(p,w*6,0xfff8d5,k*.932,9);
      } else{
        billboard(glow,p,w*3.1,w*3.1,a,10);
      }
    }
  }
  if(!reduceMotion&&hero<.88){
    for(let i=0;i<96;i++){
      const [a,b,c,d,e,f]=floatingStuff[i];
      const p=(e*19+(-camera.pos[2])+t*1.276)%45,k=p/45;
      const s=[(a-.5)*28,(b-.5)*17,camera.pos[2]-45+p];
      const v=.94+boost*3.72;
      if(hypot(s[0]-camera.pos[0],s[1]-camera.pos[1])<2.16)continue;
      const opacity=smooth(.17,.9,k)*(.185+.48*boost)*(1-hero);
      strip(glow,[s,plus(s,[0,0,-v])],.018,f=>alpha(0xbfeafa,opacity*(1-f)),7);
    }
  }
}

