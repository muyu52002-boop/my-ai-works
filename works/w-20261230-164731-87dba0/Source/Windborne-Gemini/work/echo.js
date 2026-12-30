// A personal best is sampled in simulation time. Each difficulty has its own
// tape, independent from the highest score and the export recording.
let echoEnabled=true;
function recordEcho(run){
  const a=trial,zero=Math.round(a.startT*1000),duration=Math.round(a.raceTime*1000);
  const points=[];
  for(const [time,z,x,y,,,pitch,steer,roll] of run.track){
    const t=time-zero;
    if(t<0||t>duration+111||points.length&&points.at(-1)[0]+84>t)continue;
    points.push([t,Math.round(z/10),Math.round(x/10),Math.round(y/10),Math.round(roll/10),Math.round(pitch/10),Math.round(steer/10)]);
  }
  return {duration,points,splits:a.splits.slice()};
}
function validEcho(e,i){
  return Number.isInteger(e.duration)&&e.duration>1000&&e.duration<300000
    &&Array.isArray(e.splits)&&e.splits.length===itinerary[i].length&&e.splits.every((x,j)=>Number.isInteger(x)&&x>=0&&x<=e.duration&&(!j||x>e.splits[j-1]))
    &&Array.isArray(e.points)&&e.points.length>10&&e.points.length<=3400
    &&e.points.every((p,j)=>Array.isArray(p)&&p.length===7&&p.every(x=>Number.isInteger(x)&&abs(x)<1e6)&&(!j||p[0]>e.points[j-1][0]));
}
function echoSwitch(e){
  return `<button id="echoSwitch" role="switch" aria-checked="${echoEnabled}">${icons('crane')}<span>与最快影子同飞</span><b>${(e.duration/1000).toFixed(2)} 秒</b><i></i></button>`;
}
function bindEcho(){
  const el=$('echoSwitch');
  if(!el)return;
  el.onclick=()=>{
    echoEnabled=!echoEnabled;
    el.setAttribute('aria-checked',echoEnabled);
    writeStorage();uiNote();
    if(trial?.echo)echoMeter(trial);
  };
}
function echoPose(e,t){
  const path=e.points;
  let i=0,k=path.length-1;
  while(k>i+1){const m=(k+i)>>1;if(path[m][0]<=t)i=m;else k=m}
  const a=path[i],b=path[k],u=clamp((t-a[0])/(b[0]-a[0]));
  const at=j=>.01*mix(a[j],b[j],u);
  return {p:[at(2),at(3),-at(1)],bank:at(4),pitch:at(5),steer:at(6)};
}
function echoMeter(a){
  const el=$('echoHud'),pin=document.querySelector('#road .echoPin');
  if(!pin)return;
  el.hidden=pin.hidden=!echoEnabled;
  if(!echoEnabled)return;
  const echo=a.echo,t=a.raceTime*1000;
  const delta=a.splits.length?a.splits.at(-1)-echo.splits[a.splits.length-1]:null;
  const proj=echoPose(echo,t),q=$('echoTime');
  pin.style.left=clamp(-proj.p[2]/flightLength)*100+'%';
  q.textContent=delta==null?(echo.duration/1000).toFixed(2)+' 秒':abs(delta)<5?'齐平':(delta<0?'快 ':'慢 ')+(abs(delta)/1000).toFixed(2)+' 秒';
  el.classList.toggle('ahead',delta!=null&&delta<0);
  el.querySelector('span').textContent=delta==null?'最快影子':'第 '+a.splits.length+' 环';
}
function drawEcho(a){
  const t=a.raceTime,ms=t*1000,e=a.echo;
  if(ms>e.duration)return;
  const {p,bank,pitch,steer}=echoPose(e,ms);
  const dz=-p[2]-gameZ;
  if(dz<-2.17||dz>87)return;
  const gap=hypot(px-p[0],py-p[1]);
  const k=smooth(0,.63,t)*smooth(88,48,dz)*smooth(-2.16,.43,dz)*smooth(.45,2.98,hypot(dz*.39,gap))*smooth(e.duration,e.duration-345,ms);
  if(k<.013)return;
  const V=transform(p,.26*steer,.343+pitch*.72,bank,mobile?.612:.479);
  const pearl=0xfff6fe,shade=0x6937d0,lit=0xdc9eff;
  const tri=(u,v,w,c,viz)=>silk.tri(V(u),V(v),V(w),alpha(c,k*viz));
  const edge=pts=>{
    strip(silk,pts.map(V),.113,alpha(shade,.81*k));
    strip(silk,pts.map(V),.046,alpha(pearl,.98*k));
  };
  for(const s of [-1,1]){
    const flap=.54*sin(t*4.98);
    const lead=[s*.11,.06,-.68],aft=[s*.16,.05,.81],ridge=[s*1.23,.19+flap*.63,-.22],tip=[s*3.19,.29+flap,.67];
    const tail=[s*.32,.36,1.86],body=[0,-.39,.07],neck=[0,1.12,-1.76];
    tri(lead,ridge,aft,shade,.74);tri(ridge,tip,aft,lit,.73);
    tri(lead,aft,body,shade,.82);tri(aft,tail,body,pearl,.74);
    tri(lead,neck,body,lit,.72);tri(lead,[s*.154,.38,-.81],neck,pearl,.72);
    tri([0,.91,-1.48],neck,[0,.92,-2.36],pearl,.79);
    edge([tail,aft,tip,ridge,lead,neck,[0,.92,-2.36]]);
    for(let i=0;i<5;i++){
      const u=i/5,b=lerp(aft,tip,u),c=lerp(aft,tip,u+.21);
      tri(b,c,plus(c,[-s*.19,-.132,.384-.192*u]),lit,.62);
    }
    shine(V(tip),.841,lit,.68*k,9);
    const wake=[V(tip)];
    for(let i=1;i<=10;i++){
      const offset=i*.021,q=echoPose(e,ms-offset*1000);
      wake.push(transform(q.p,.26*q.steer,.34+.72*q.pitch,q.bank,mobile?.612:.479)([s*3.18,.29+.54*sin((t-offset)*4.98),.66]));
    }
    strip(silk,wake,u=>.126*(1-u),u=>alpha(lit,.648*k*(1-u)));
    strip(glow,wake,u=>.322*(1-u),u=>alpha(shade,k*(1-u)*.56),12);
  }
}
