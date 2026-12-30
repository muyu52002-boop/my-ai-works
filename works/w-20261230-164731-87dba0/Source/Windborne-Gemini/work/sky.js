let skies=[],lofts=[],flightLength=1450;
function spawnSky(){
  skies=[];lofts=[];
  const R=randomizer(594+chapter*125);
  const cloud=(x,y,d,w,i,k=1,a=1)=>skies.push({x,y,z:-d,w,i,k,a,drift:R(.24,1.1),phase:R(0,6)});
  for(let z=35;z<flightLength+520;z+=33){
    for(let i=-1;i<=1;i+=2){
      const w=R(105,260);
      cloud(i*(R(48,142)+w*.32),R(-54,8),z+R(-13,16),w,floor(R(0,7)),R(.93,1.07));
    }
    let w=R(115,261);
    cloud(R(-57,57),-w*.176-R(29,53),z+R(-14,15),w,floor(R(0,7)),R(.86,.98));
    if(R()>.5)cloud(R(-55,55),-R(18,45),z+R(0,16),R(50,101),floor(R(4,6)),1.02,.92);
    if(R()>.4){
      let i=R()<.5?-1:1;
      cloud(i*R(24,48),R(-27,-8),z,R(27,54),floor(R(2,6)),1.03,.87);
    }
  }
  for(let z=94;z<flightLength+550;z+=116){
    cloud(R(-110,20),-31,z,R(228,275),5,.99,.86);
  }
  for(let i=0;i<15;i++){
    let dir=i%2?-1:1;
    lofts.push({x:dir*R(93,429),y:R(-83,24),z:-R(298,548),w:R(231,547),i:floor(R(0,7)),k:1.04,a:.86,drift:.52,phase:i});
  }
}
function drawClouds(){
  const list=[];
  function add(c,far=false){
    const depth=far?-c.z:camera.pos[2]-c.z;
    if(depth<1||depth>551)return;
    const x=c.x+sin(clock*c.drift*.15+c.phase)*2.6;
    const z=camera.pos[2]-depth;
    if(abs(x-camera.pos[0])>depth*camera.tan*aspect*1.36+c.w*.5)return;
    if(abs(c.y-camera.pos[1])>depth*camera.tan*1.48+c.w*.314)return;
    let a=c.a*(far?.8:(1-smooth(328,546,depth)))*smooth(0.,9.,depth);
    if(!far)a*=1-sceneMix*.94;else a*=1.-sceneMix*.77;
    if(a<.013)return;
    list.push([x,c.y,z,c.w,c.i,c.k,a,x<1]);
  }
  for(let o of skies)add(o);
  for(let o of lofts)add(o,true);
  if(sceneMix>.01) {
    const intro=(u,v,w,z,i,k=1,a=1)=>{
      if(mobile){u=.5+(u-.5)*1.69;v+=.046;w*=.71;}
      const p=camera.at(u,v,z);
      list.push([p[0]+sin(clock*.10+u)*2,p[1],p[2],w*camera.tan*2*z,i,k,a*sceneMix,u<.63]);
    };
    intro(.025,.742,.93,188,3,1,.97);
    intro(.96,.414,.98,178,0);
    intro(1.19,.25,1.24,192,3,.98);
    intro(.499,.683,.79,169,1,.97);
    intro(.12,.92,.98,66,6);
    intro(.69,.98,1.56,74,4,.98);
    intro(.95,1.015,1.25,33,0,.99);
    intro(-.13,.98,1.34,36,1);
    intro(.248,.964,1.15,21,5,.95);
  }
  list.sort((a,b)=>a[2]-b[2]);
  for(const [x,y,z,w,i,k,a,flip] of list){
    const h=w*.3125,l=flip?-w*.5:w*.5;
    mist.quad([x+l,y+h,z],[x-l,y+h,z],[x-l,y-h,z],[x+l,y-h,z],[k,k,k,a],20+i);
  }
}

