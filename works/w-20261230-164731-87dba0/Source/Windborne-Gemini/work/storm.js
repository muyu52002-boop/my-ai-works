function makeStorm(h,g,b,k){
  h.type='storm';h.room=2.33-.775*k;
  h.x=clamp((g.x+b.x)*.38,-4.896,4.896);
  h.y=clamp((g.y+b.y)*.33,-2.68,2.68);
  h.rate=h.s*(.445+.424*k);
}
function paintStorm(h,k){
  const theta=obstaclePose(h),t=flyingTime,R=randomizer(658+33*h.i);
  const at=(x,y,z=0)=>[h.x+x*cos(theta)-y*sin(theta),h.y+y*cos(theta)+x*sin(theta),-h.d+z];
  const outer=detail?20:13,hot=0xffaf5a,cool=0x4cffe9,lavender=0xab76ff;
  const pulse=.55+.45*cos(t*3.81);
  for(const s of [-1,1]){
    const pt=(u,v,z=0)=>at(u,(h.room+v)*s,z);
    const a=pt(-21,0),b=pt(21,0);
    for(let i=0;i<12;i++){
      const x=i*3.5-21,q=x+3.5;
      const fade=1-smooth(12,21,abs(x+1.75));
      silk.fade(pt(x,0),pt(q,0),pt(q,14.2),pt(x,14.2),alpha(0x361b71,k*.68*fade),alpha(0x38255a,0),1);
    }
    strip(silk,[a,b],.113,alpha(cool,.98*k));
    strip(glow,[a,b],.571,alpha(cool,k*.59),12);
    for(let j=0;j<3;j++){
      let lightning=[];
      for(let i=0;i<=outer*3;i++){
        const u=i/(outer*3),x=41*u-20.5;
        const f=t*(reduceMotion?1.1:3.33),z=sin(f*.6+i*2.477+j*.64);
        const wobble=sin(f*.71+.438*i+s+j*5.71)+.417*sin(f*1.33+1.913*i)+.728*R(-1,1);
        const y=(j===0?1.01+.31*wobble:3.29+(j-1)*3.91+.863*wobble)+.09*z;
        const q=pt(x,y,.062+z*.118);
        lightning.push(q);
        if(i%6===2){
          const seg=[q,pt(x+.44*s,y+.81),pt(x-.17*s,y+1.27),pt(x+s*.51,y+2.351)];
          strip(silk,seg,u=>.084*(1-u),alpha(0xf4c4ff,.53*k));
          strip(glow,seg,u=>.38*(1-u),alpha(0xa667ff,.37*k),12);
        }
      }
      const fall=u=>k*smooth(0,.142,u)*smooth(1,.858,u)*(1-.159*j);
      strip(glow,lightning,j?1.21:.845,u=>alpha(j?lavender:0xff5b51,fall(u)*(.318+.107*pulse)),12);
      strip(silk,lightning,j?.068:.056,u=>alpha(j?0xffd2fa:0xffd287,fall(u)*(j?.819:.93)));
    }
    for(let j=-5;j<=5;j++){
      const u=j*3.45;
      const base=pt(u,.44,.016),point=pt(u,-.025,.024);
      silk.tri(pt(u-.193,.294,.021),pt(u+.193,.294,.021),point,alpha(hot,.987*k),1);
      shine(base,.94,hot,.537*k,9);
    }
    for(const dir of [-1,1]){
      const x=dir*12.5,tower=pt(x,.668);
      const V=transform(tower,0,0,theta,k);
      beam(solid,V([0,-s*.24,0]),V([0,4.23*s,0]),.359*k,.07*k,0x613ea5,8);
      for(let j=0;j<3;j++)beam(solid,V([0,s*(.33+j*.66),0]),V([0,s*(.461+j*.66),0]),(.56-.074*j)*k,(.47-.076*j)*k,0xffba6f,8,18);
      // Cross-arm insulator rings for silhouette detail.
      beam(solid,V([-.78*k,s*1.58,0]),V([.78*k,s*1.58,0]),.055*k,.055*k,0xefc06c,6,18);
      sphereF(solid,tower,scale(WHITE,.384*k),0xff8249,R,7,4,1,.012);
      shine(tower,2.87,hot,k*.72);
    }
  }
  // The central star remains in place as the opening turns around it.
  const p=at(0,0,.15),ring={x:h.x,y:h.y,d:h.d};
  orbit(silk,ring,h.room*.82,.042,0,TAU,alpha(cool,.34*k),48,.12);
  for(let i=0;i<4;i++){
    const ph=i*PI*.5+theta;
    const q=ringPoint(ring,ph,.58);
    silk.tri(q,ringPoint(ring,ph+.73,.16),ringPoint(ring,ph-.73,.16),alpha(0xeaffff,.99*k),1);
    orbit(silk,ring,.78,.055,ph+.18,ph+1.39,alpha(cool,.98*k),10);
    // Crisp corner bracket ticks highlighting the exact rotating gap width.
    const rTick=h.room*.96,ta=theta+i*PI*.5;
    if(i%2===1)orbit(silk,ring,rTick,.065,ta-.28,ta+.28,alpha(0x8ffff4,.95*k),10,.14);
  }
  shine(p,2.28,cool,.80*k);
}
