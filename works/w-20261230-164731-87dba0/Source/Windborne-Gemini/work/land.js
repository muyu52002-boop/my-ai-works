// All land meshes are assembled at unit radius. Each instance is a single draw call.
let banks=[],isles=[],views=[],arches=[];
function beam(g,a,b,r,q,c,n=6,kind=0){
  const axis=norm(sub(b,a)),left=norm(cross(axis,abs(axis[1])<.97?UP:RIGHT)),top=cross(left,axis);
  let prev,front;
  for(let i=0;i<=n;i++){
    const angle=TAU*i/n;
    const v=plus(scale(left,cos(angle)),scale(top,sin(angle)));
    const x=plus(a,scale(v,r)),y=plus(b,scale(v,q));
    if(i){
      const col=tint(c,kind===1?1:.79+.22*dot(lightDir,v));
      g.quad(prev,x,y,front,col,kind);
      if(q>0)g.tri(front,y,b,c,kind);
    }
    prev=x;front=y;
  }
}
function sphereF(g,pos,size,col,R,n=7,m=4,kind=4,rough=.17){
  let last;
  const cs=typeof col[0]==='number'&&col[0]>3?col.map(rgb):null;
  const hue=cs?null:rgb(col);
  for(let j=0;j<=m;j++){
    const arr=[],theta=j*PI/m-PI*.5;
    for(let i=0;i<n;i++){
      const phi=TAU*(i+(j%2)*.38)/n;
      const k=1+R(-rough,rough);
      const normal=[cos(theta)*sin(phi),sin(theta),cos(theta)*cos(phi)];
      arr.push(plus(pos,normal.map((v,u)=>v*size[u]*k)));
    }
    if(j) for(let i=0;i<n;i++){
      const b=(i+1)%n;
      const a=last[i],u=last[b],c=arr[b],d=arr[i];
      const bright=clamp(.45+.33*dot(norm(sub(lerp(a,c,.49),pos)),lightDir)+.27*((j-.5)/m-.5)+R(-.145,.145));
      const base=cs?lerp(cs[floor(bright*2.999)],cs[floor(bright*2.999)+1],(bright*2.999)%1):tint(hue,.6+bright*.6);
      if(j!==1)g.tri(a,u,c,base,kind);
      if(j!==m)g.tri(c,d,a,tint(base,R(.87,1.12)),kind);
    }
    last=arr;
  }
}
function grove(g,R,p,h,red,far=false){
  const tree=(x,y,z)=>[p[0]+h*x,p[1]+h*y,p[2]+h*z];
  const color=red?theme.bloom:theme.leaf,twigs=blend(theme.stone[0],0x681816,.31);
  const a=tree(0,-.055,0),b=tree(R(-.115,.115),.27,R(-.1,.1)),c=tree(R(-.11,.11),.58,0);
  beam(g,a,b,h*.083,h*.041,twigs,5);beam(g,b,c,h*.046,h*.029,twigs,5);
  const n=far?3:7;
  for(let j=0;j<n;j++){
    const ang=j*2.4+R(-.32,.32),r=.51*(1-j/n);
    const end=tree(sin(ang)*r,.52+.4*j/n+R(-.03,.03),cos(ang)*r);
    const start=j<3?b:c;
    const mid=lerp(start,end,.55);mid[1]-=h*.061;
    beam(g,start,mid,h*.025,h*.016,twigs,4);beam(g,mid,end,h*.018,h*.007,twigs,4);
    const w=h*R(.249,.35);
    sphereF(g,end,[w,w*(red?.62:.43),w*.88],color,R,far?6:8,far?3:4,4,.207);
    if(!far||j===0){
      const side=plus(end,[.59*w*cos(ang+.23),.096*w,.58*w*sin(ang+.23)]);
      sphereF(g,side,[w*.56,w*(red?.46:.28),w*.547],color,R,5,3,4,.216);
    }
    if(!far)for(let i=0;i<7;i++) {
      const v=R(0,TAU),z=R(.46,1.16);
      const x=plus(end,[cos(v)*z*w,R(-.28,.31)*w,sin(v)*z*w]);
      const k=w*R(.062,.178);
      const l=blend(color[1],color[3],R(.1,.95));
      g.tri(plus(x,[-k,0,k*.29]),plus(x,[k,k*.45,0]),plus(x,[0,k,0]),l,4);
    }
  }
}
function pagoda(g,R,p,h,n,lights){
  const at=(x,y,z)=>[p[0]+x*h,p[1]+y*h,p[2]+z*h];
  const roof=theme.roofs,wood=theme.wood,trim=chapter===2?0xffbc67:0xffb54b;
  const win=chapter===2?0xffbd42:0xffda81;
  const stone=theme.stone[2];
  const r0=n===1?.57:n===3?.29:.21;
  const radial=(phi,y,r)=>at(cos(phi)*r,y,sin(phi)*r);
  const ori=R(.08,.45);
  beam(g,at(0,-.044,0),at(0,.032,0),r0*1.19*h,r0*1.17*h,stone,8);
  const s=(n===1?.96:.805)/n;
  for(let j=0;j<n;j++){
    const y=.034+s*j,w=r0*(1-.43*j/n),k=6;
    const roofBase=y+s*.534;
    const roofH=(j===n-1?.43:.339)*s;
    beam(g,at(0,y,0),at(0,roofBase+.01,0),w*.59*h,w*.59*h,blend(wood,0x20143f,.47),k);
    beam(g,at(0,y,0),at(0,y+.039*s,0),w*.865*h,w*.865*h,trim,k);
    beam(g,at(0,y+.038*s,0),at(0,y+.11*s,0),w*.973*h,w*.95*h,roof,k);
    for(let a=0;a<k;a++){
      const angle=TAU*a/k+ori,next=TAU*(a+1)/k+ori;
      const a1=radial(angle,y,w*.79),a2=radial(angle,roofBase,w*.79);
      beam(g,a1,a2,s*.046*h,s*.037*h,wood,5);
      beam(g,a2,radial(next,roofBase,w*.79),s*.056*h,s*.056*h,wood,4);
      for(let v=0;v<4;v++) {
        const pnt=(f,o)=>lerp(radial(angle,y+s*o,w*.71),radial(next,y+s*o,w*.71),f);
        const l=.09+v*.20;
        g.quad(pnt(l,.183),pnt(l+.136,.183),pnt(l+.136,.445),pnt(l,.445),tint(win,R(.78,1.14)),1);
      }
      if(j===0 || n<4){
        beam(g,radial(angle,y+.206*s,w*.95),radial(next,y+.206*s,w*.95),s*.012*h,s*.012*h,wood,4);
        beam(g,radial(angle,y+.09*s,w*.95),radial(angle,y+.225*s,w*.95),s*.016*h,s*.016*h,wood,4);
      }
      const btm=radial(angle,roofBase+.112*s,w*1.215);
      const under=radial(angle,roofBase-.10*s,w*1.11);
      const mid=radial(angle,roofBase+.009*s,w*1.161);
      beam(g,mid,btm,s*.022*h,s*.012*h,trim,4);
      beam(g,mid,under,s*.004*h,s*.004*h,trim,3);
      const bead=s*.036*h;
      sphereF(g,under,[bead,bead*1.51,bead],win,R,5,3,1,.01);
      lights.push([under,s*.36*h,win,.33]);
      const xy=(f,t)=>{
        let u=lerp(radial(angle,0,w),radial(next,0,w),f);
        const edge=pow(abs(2*f-1),3.);
        const rad=mix(1.195,.48,t);
        return [p[0]+(u[0]-p[0])*rad,p[1]+h*(roofBase+.101*s*edge*pow(1-t,3)+roofH*pow(t,1.77)),p[2]+(u[2]-p[2])*rad];
      };
      for(let i=0;i<6;i++) {
        const k=i/6,q=(i+1)/6;
        const m=tint(roof,.81+sin(angle)*.17+cos(angle)*.18+R(-.108,.108));
        for(let l=0;l<3;l++) {
          const y=l/3,d=(l+1)/3;
          g.quad(xy(k,y),xy(q,y),xy(q,d),xy(k,d),tint(m,.95+l*.13),28);
          if(!i)beam(g,xy(0,y),xy(0,d),s*.018*h,s*.017*h,trim,4);
        }
        const x=xy(k,0),y0=xy(q,0),a=plus(x,[0,-.042*s*h,0]),b=plus(y0,[0,-.042*s*h,0]);
        g.quad(x,y0,b,a,blend(wood,0x32152c,.28));
        beam(g,x,y0,s*.012*h,s*.012*h,trim,3);
        g.tri(a,b,at(0,roofBase-.011*s,0),0x49223a);
        if(j===n-1)g.tri(xy(k,1),xy(q,1),at(0,n===1?1.086:.89,0),m);
      }
    }
  }
  const sp=n===1?1.039:.839;
  beam(g,at(0,sp,0),at(0,sp+.233,0),.018*h,0,trim,6);
  for(let j=0;j<4;j++){
    const q=sp+j*.031;
    beam(g,at(0,q,0),at(0,q+.039,0),(.045-j*.008)*h,.002*h,trim,6);
  }
  lights.push([at(0,sp+.231,0),h*.081,0xffdc7d,.81]);
}
function isleMesh(seed,style){
  const R=randomizer(seed),g=new Geo(34000),lights=[],water=[],banners=[];
  const far=style==='peak',tiny=style==='shard',stoney=style==='bare',tower=style==='spire',deck=style==='gazebo';
  const big=tower||deck||style==='garden';
  const palette=theme.stone,grass=theme.grass;
  const h=far?R(3.5,5.4):tiny?R(1.25,1.9):R(1.51,2.08);
  const sides=far?10:big?22:14;
  const offset=R(0,1.5),zscale=R(.72,1);
  const irregular=Array.from({length:sides},()=>R(.82,1.11));
  const depths=Array.from({length:sides},()=>R(-.08,.065));
  const rings=[];
  const profiles=far?[[.14,0],[.51,-.055],[.64,-.22],[.92,-.8],[1,-1.2]]:
   [[.16,.034],[.47,.008],[.83,-.022],[.945,-.072],[1,-.125],[.92,-.28],[.80,-.43],[.56,-.59],[.44,-.75],[.20,-.921],[.015,-1.09]];
  for(let l=0;l<profiles.length;l++){
    const [w,y]=profiles[l],ring=[];
    for(let i=0;i<sides;i++){
      const a=offset+TAU*i/sides,r=w*(l?irregular[i]:1)*R(l<4?.975:.93,1.063);
      ring.push([cos(a)*r+(h>2?.41:.092)*y+.048*sin(y*6),y*h+depths[i]*w+R(-.035,.03)*w,sin(a)*r*zscale]);
    }
    if(!l)for(let i=0;i<sides;i++)g.tri(ring[i],ring[(i+1)%sides],[0,.043,0],stoney?palette[2]:grass[1]);
    rings.push(ring);
  }
  for(let i=0;i<sides;i++) {
    const next=(i+1)%sides;
    const a=offset+TAU*(i+.5)/sides,k=cos(a)*.66-sin(a)*.48+R(-.236,.245);
    const stone=blend(palette[0],palette[2],clamp(.377+.54*k));
    for(let j=1;j<rings.length;j++){
      const a=rings[j-1][i],b=rings[j-1][next],c=rings[j][next],d=rings[j][i];
      let col=tint(stone,R(.88,1.16)*(1.15-.058*j));
      if(!far && !tiny && !stoney && j<=3){
        col=blend(grass[0],grass[2],clamp(.38+k*.37+R(-.18,.25)));
        if(j<=2)col=blend(col,grass[1],.22);
      }
      if(!far&&j===4)col=tint(palette[0],R(.81,1.22));
      g.tri(a,b,c,col,13);
      g.tri(a,c,d,tint(col,R(.825,1.13)),13);
    }
  }
  if(!far&&!tiny){
    for(let i=0;i<sides;i++){
      let a=rings[3][i],b=rings[3][(i+1)%sides];
      if(R()<.63){
        const x=lerp(a,b,.47);
        x[1]-=R(.154,.49);
        const w=R(.094,.22);
        sphereF(g,x,[w,R(.281,.69),w],palette,R,5,3,13,.29);
      }
      if(!stoney){
        for(let j=0;j<5;j++){
          const p=lerp(a,b,R());
          const w=R(.036,.118);
          const q=[p[0],p[1]-.038,p[2]];
          const k=R(.13,.415);
          const col=blend(grass[0],grass[1],R(.04,.75));
          g.tri([q[0]-w,q[1],q[2]],plus(q,[.014,-k,0]),[q[0]+w,q[1],q[2]],col,4);
          g.tri([q[0],q[1],q[2]-w],plus(q,[.014,-k,0]),[q[0],q[1],q[2]+w],col,4);
          p[1]+=.044;
          sphereF(g,p,[w,w*.68,w],theme.leaf,R,5,3,4,.25);
        }
      }
    }
  }
  if(big||style==='pines')hangingVines(g,R,rings[2]);
  if(big){
    if(tower||deck)pagoda(g,R,[.041,.023,-.053],tower?1.16:.565,tower?5:1,lights);
    else grove(g,R,[.024,0,-.121],.988,true);
    if(!deck){
      const a=[-.412,.009,.191],b=[-.33,-.052,.935];
      for(let j=0;j<9;j++){
        const u=lerp(a,b,j/9),v=lerp(a,b,(j+1)/9);
        u[1]+=.036;v[1]+=.036;
        g.quad(plus(u,[-.133,0,0]),plus(u,[.133,0,0]),plus(v,[.135,0,0]),plus(v,[-.135,0,0]),0x6de9fc,1);
      }
      water.push([b,.264,1.85],[[.42,-.101,.88],.105,1.54]);
    }
  }
  if(!tiny&&!stoney){
    const n=far?2:big?10:5;
    for(let j=0;j<n;j++){
      const phi=TAU*(j+.16)/n,w=far?R(.02,.084):R(.475,.802);
      const q=[cos(phi)*w,-.014,sin(phi)*w*zscale];
      if(big&&q[0]<-.21&&q[2]>.16)continue;
      if(tower&&q[2]>.38&&abs(q[0])<.43)continue;
      const red=j%3===0||big&&j===1;
      if(!far&&!red&&(j%3===1||style==='pines'))cloudPine(g,R,q,R(.34,big?.708:.884));
      else grove(g,R,q,far?R(.103,.239):R(.213,big?.497:.727),red,far||!big||j>4);
    }
  }
  if(!far&&!tiny){
    for(let j=0;j<225;j++){
      const a=R(0,TAU),r=R(.22,.839),h=R(.023,.107);
      const p=[r*cos(a),.02-r*.079,r*sin(a)*zscale],k=R(.008,.023);
      g.tri(p,plus(p,[-k,h,0]),plus(p,[k,.01,k]),blend(grass[0],grass[2],R(.05,1)),4);
      if(j%14===0) {
        const q=plus(p,[0,h,0]);
        g.tri(q,plus(q,[-.02,.017,0]),plus(q,[.009,.031,0]),0xffdd84,1);
      }
    }
  }
  if(big||style==='pines'){
    for(let i=0;i<3;i++){
      const p=[i===0?-.703:.77,-.062,i===0?.382:.16-i*.196],k=R(.23,.5);
      const t=plus(p,[0,k,0]),e=plus(t,[-.112,-.031,0]);
      beam(g,p,t,.013,.007,0x71393a,5);
      beam(g,e,plus(t,[.049,-.031,0]),.01,.006,0xffbd4b,4);
      const width=R(.062,.105),l=R(.28,.428);
      g.quad(e,plus(e,[width,0,0]),plus(e,[width,-l,0]),plus(e,[0,-l,0]),0xdd241e,5);
      lights.push([t,.116,0xffce74,.69]);
    }
  }
  if(!far&&!tiny){
    for(let i=0;i<21;i++) {
      const phi=R(0,TAU),r=R(.409,1.42),w=R(.015,.099);
      sphereF(g,[r*cos(phi),-R(.47,1.88),r*sin(phi)],[w,w*R(.86,2.24),w],palette,R,4,2,13,.32);
    }
  }
  g.upload(true);
  return {g,lights,water,h};
}
function buildWorld(){
  for(const b of banks)b.g.dispose();
  banks=[];isles=[];views=[];arches=[];
  const R=randomizer(7629+chapter);
  const types=['spire','garden','pines','gazebo','peak','peak','peak','shard','shard','pines','garden','bare'];
  for(let i=0;i<types.length;i++)banks.push(isleMesh(1814+chapter*351+i*16,types[i]));
  for(let z=61;z<flightLength+412;z+=R(29,51)){
    for(let i=-1;i<=1;i+=2){
      const id=4+floor(R(3,6))%3;
      isles.push([i*R(62,147),R(-27,21),-z,R(10,26),id]);
      if(R()>.5)isles.push([i*R(92,211),R(-7,45),-z-R(10,60),R(15,27),4+floor(R(0,3))]);
    }
  }
  for(let z=70,i=0;z<flightLength+264;z+=R(34,58),i++){
    const a=i%2?-1:1;
    const r=R(6.3,12.2),type=[2,1,3,2,0,9,1,3,2,10,0,2,3][(i+chapter*3)%13];
    isles.push([a*R(19+r,28+r),R(-11,7),-z,r,type]);
    if(i%3===0)isles.push([-a*R(28,51),R(-21,11),-z-8,R(6.5,12.5),[9,3,10,0,2][i%5]]);
    isles.push([-a*R(20,38),R(-13,16),-z+9,R(.55,1.95),R()>.5?7:8]);
    if(R()>.51)isles.push([-a*R(18,36),R(14,27),-z+21,R(4.5,8.47),[1,2,3,9][i%4]]);
    if(i%3===2)isles.push([R(-14,14),-R(25,30),-z-13,R(8.5,12.5),2]);
  }
  buildLandmarks();
  views=[
    [.904,.577,56,.155,0],[.976,.586,53,.091,2],[.983,.706,37,.081,1],
    [.038,.801,53,.165,1],[-.036,.704,65,.172,3],[.227,.853,99,.082,2],
    [.128,.697,94,.082,3],[.348,.693,140,.119,0],[.539,.784,127,.061,2],
    [.169,.601,216,.075,4],[.108,.539,183,.094,5],[.294,.611,205,.071,6],
    [.465,.535,241,.095,4],[.604,.46,231,.053,6],[.997,.357,195,.097,4],
    [.834,.627,119,.049,3],[.705,.793,131,.108,1],[.393,.416,134,.015,7],
    [.447,.69,64,.024,8],[.856,.317,96,.015,7],[.925,.786,27,.031,8],
    [.761,.747,104,.016,8],[.415,.518,125,.037,2],[.509,.547,127,.018,7],
    [.338,.585,129,.016,8],[.794,.481,138,.013,8],[.019,.462,146,.032,2]
  ];
}
function showIsle(x,y,z,r,id,anchor=false){
  const depth=camera.pos[2]-z;
  if(depth<-1.3*r ||depth>533)return;
  if(abs(x-camera.pos[0])>camera.tan*depth*(aspect+.27)+1.71*r)return;
  if(y-camera.pos[1]+r*1.62<-camera.tan*depth*1.721||y-camera.pos[1]-r*3.71>camera.tan*depth*1.5)return;
  const b=banks[id];
  if(!anchor)y+=.028*r*sin(clock*.408+z);
  drawGeo(b.g,x,y,z,r);
  if(depth>215)return;
  const world=p=>[x+p[0]*r,y+p[1]*r,z+p[2]*r];
  for(let [p,size,col,k] of b.lights){
    const s=r*size,a=smooth(225,32,depth)*k;
    shine(world(p),s,col,a);
    if(k>.5)shine(world(p),s*.79,col,a,9);
  }
  if(b.water.length) for(let [p,w,h] of b.water){
    const pos=world(p);
    let a,b;
    for(let i=0;i<=11;i++){
      const t=i/11,k=w*r*.51*(1+t*.42);
      const l=plus(pos,[-.64*k+.064*r*t*t,-h*r*t,(1-exp(-14*t))*.188*r+.017*sin(t*5)*r]);
      const m=plus(l,[2*k,.02*k,0]);
      if(i) waterVeil.quad(a,b,m,l,alpha(chapter===2?0x45d6e7:chapter===1?0xc199b6:0x68cae8,.87),6,[0,t-1/11],[1,t-1/11],[1,t],[0,t]);
      a=l;b=m;
    }
    for(let j=0;j<11;j++){
      const t=(clock*.358+sin(j*47.)*.5+2)%1;
      const l=plus(pos,[w*r*(.26+.7*cos(j*2.35)),-t*h*r,.139*r]);
      shine(l,r*.017,0xfff8e8,(1-t)*.89,10);
    }
    shine(pos,w*r*.91,0xb7f3fe,.37);
  }
}
function paintLand(){
  if(sceneMix<.999){
    paintLandmarks();
    for(const [x,y,z,r,id] of isles){
      const k=1-sceneMix;
      if(k>.03)showIsle(x,y-(1-k)*24,z,r*k,id);
    }
  }
  if(sceneMix>.001){
    const a=max(.42,aspect*(mobile?1.11:1)),t=.455;
    for(let [u,v,z,s,id] of views){
      const x=(u-.5)*a*2*t*z;
      const y=((.5-v)*2*t-.04)*z;
      const k=s*z*(mobile?.612:1)*sceneMix;
      showIsle(x,y-(1-sceneMix)*z*.59,-z,k,id);
    }
    showHorizon();
  }
}

