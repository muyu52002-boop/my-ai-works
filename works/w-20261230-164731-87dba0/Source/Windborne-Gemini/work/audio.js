// Live score and replay share these instrument voices. Everything is synthesized offline or on the device.
const chords=[
 [[38,45,50,54,59,64],[43,50,54,59,62,69],[35,42,47,50,54,57],[33,40,45,50,52,59],[38,45,49,54,57,64],[43,50,54,57,59,62],[35,42,50,54,57,62],[33,40,45,50,54,59],[38,45,50,54,57,64]],
 [[33,40,45,52,55,60],[41,48,52,57,60,67],[36,43,48,52,55,62],[38,45,50,53,57,60],[31,38,43,50,55,59],[33,40,48,52,55,60],[38,45,50,53,60,65],[41,48,52,57,60,64],[33,40,48,52,55,59],[36,43,48,52,55,62],[33,40,45,48,52,59]],
 [[35,42,47,50,54,61],[38,45,50,54,57,64],[33,40,45,52,57,61],[42,49,52,57,61,66],[38,45,50,54,57,64],[31,38,47,50,54,59],[40,47,50,54,59,62],[35,42,47,50,54,57],[33,40,45,52,57,61],[38,45,50,54,57,61],[40,47,50,54,59,62],[42,49,54,57,61,64],[35,42,47,50,54,61]]
];
let audioOn=true,ac=null,master=null,track=null,windNode=null,musicTimer=0,stageBeat=0,beatStart=0,lastToneAt=0;
let replayer=null,replayToken=0,soundCache=null;
const hz=n=>440*pow(2,(n-69)/12);
function gainNode(ctx,dest,value=1){
  const g=ctx.createGain();g.gain.value=value;g.connect(dest);return g;
}
function glideTo(param,value,at,s=.08){
  param.cancelScheduledValues(at);param.setTargetAtTime(value,at,s);
}
function fxRack(ctx,out){
  const dry=gainNode(ctx,out,.896),fx=gainNode(ctx,out,.17);
  const delay=ctx.createDelay(2);delay.delayTime.value=.329;
  const delay2=ctx.createDelay(2);delay2.delayTime.value=.478;
  const low=ctx.createBiquadFilter();low.type="lowpass";low.frequency.value=2518;
  const fb=gainNode(ctx,delay,.297);
  const send=gainNode(ctx,delay,.201);dry.connect(send);
  delay.connect(low);low.connect(fb);low.connect(out);
  const feed=gainNode(ctx,delay2,.109);dry.connect(feed);delay2.connect(out);
  const cv=ctx.createConvolver(),sr=ctx.sampleRate,samples=floor(sr*2.64);
  const sample=ctx.createBuffer(2,samples,sr),rr=randomizer(33451);
  for(let i=0;i<2;i++){
    const d=sample.getChannelData(i);let prev=0;
    for(let j=0;j<samples;j++){
      prev=rr(-.48,.48)+prev*.514;
      d[j]=prev*(1-exp(-j/sr*75))*pow(1-j/samples,3.41);
    }
  }
  cv.buffer=sample;dry.connect(cv);cv.connect(fx);
  return {ctx,dry,vol:out};
}
function stereo(ctx,dest,pan){
  if(!ctx.createStereoPanner)return dest;
  const q=ctx.createStereoPanner();q.pan.value=clamp(pan,-1,1);q.connect(dest);
  return q;
}
function osc(ctx,dest,type,freq,t,len,detune=0){
  const o=ctx.createOscillator();o.type=type;o.frequency.value=freq;o.detune.value=detune;o.connect(dest);
  o.start(t);o.stop(t+len+.08);
  return o;
}
function pluck(rack,n,t,strength=.11,pan=0,sustain=1,mode=0){
  const {ctx,dry}=rack,F=hz(n),out=stereo(ctx,dry,pan);
  const ratios=[1,2.002,2.993,4.011,6.835];
  const amps=[[1,.378,.151,.078,.034],[1,.541,.224,.127,.027],[1,.293,.133,.144,.084]][mode];
  for(let j=0;j<ratios.length;j++){
    const freq=F*ratios[j];
    if(freq>11300)continue;
    const len=[2.28,1.16,.64,.431,.157][j]*sustain,peak=strength*amps[j]*clamp(1-(n-65)*.013,.48,1.26);
    const k=gainNode(ctx,out,0),a=k.gain;
    a.setValueAtTime(.00001,t);
    a.linearRampToValueAtTime(peak,t+.008+j*.0009);
    a.exponentialRampToValueAtTime(peak*.325,t+len*.136+.011);
    a.exponentialRampToValueAtTime(.00001,t+len);
    const o=osc(ctx,k,'sine',freq,t,len);
    o.frequency.setValueAtTime(freq*(1.007+j*.00084),t);
    o.frequency.exponentialRampToValueAtTime(freq,t+.056);
  }
}
function pad(rack,notes,start,len,vol=1){
  const {ctx,dry}=rack;
  for(let i=0;i<notes.length;i++){
    const t=start+.037*i,vel=vol*(i<2?.041:.0196);
    const target=stereo(ctx,dry,(i%2?1:-1)*(.096+.081*i));
    const v=gainNode(ctx,target,0),freq=hz(notes[i]);
    const a=v.gain;
    a.setValueAtTime(.00001,t);
    a.linearRampToValueAtTime(vel,t+min(.64,len*.281));
    a.linearRampToValueAtTime(vel*.82,t+len*.81);
    a.exponentialRampToValueAtTime(.00001,t+len+1.46);
    osc(ctx,v,i<2?'triangle':'sine',freq,t,len+1.46,i%2?2:-2);
    if(i>=2)osc(ctx,gainNode(ctx,v,.53),'sine',freq,t,len+1.46,i%2?-6:5);
  }
}
function padFor(idx,i){return chords[idx][min(floor(i*.5),chords[idx].length-1)]}
function hitTone(rack,idx,i,n,q,b,t){
  const pan=clamp((itinerary[idx][i]?.[0]||0)/14,-.71,.71);
  pluck(rack,n,t,q===2?.166:.118,pan,1.25,idx);
  pluck(rack,n-12,t+.027,q===2?.071:.043,-pan,.95,idx);
  if(q===2)pluck(rack,n+12,t+.168,.043,pan*.4,1.33,idx);
  if(b)pluck(rack,n+7,t+.075,.04,pan,.53,idx);
}
function windSource(ctx,dest){
  const n=ctx.sampleRate*5,data=ctx.createBuffer(2,n,ctx.sampleRate),rnd=randomizer(2381);
  for(let i=0;i<2;i++){
    const d=data.getChannelData(i);
    let prev=0;
    for(let j=0;j<n;j++) d[j]=prev=.978*prev+rnd(-.063,.063);
  }
  const s=ctx.createBufferSource();s.buffer=data;s.loop=true;
  const lo=ctx.createBiquadFilter();lo.type='bandpass';lo.frequency.value=377;lo.Q.value=.46;
  const v=gainNode(ctx,dest,.067);s.connect(lo);lo.connect(v);s.start();
  return {v,lo};
}
function openAudio(){
  if(!audioOn)return false;
  try{
    if(!ac){
      ac=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});
      const comp=ac.createDynamicsCompressor();
      comp.threshold.value=-14;comp.knee.value=12;comp.ratio.value=3.68;comp.attack.value=.012;comp.release.value=.27;
      comp.connect(ac.destination);
      master=gainNode(ac,comp,.001);
      const bus=gainNode(ac,master,1);
      track=fxRack(ac,bus);windNode=windSource(ac,master);
      musicTimer=setInterval(musicStep,82);
      resetMusic();
    }
    if(ac.state==='suspended')ac.resume().catch(()=>{});
    glideTo(master.gain,.901,ac.currentTime,.087);
    return true;
  }catch(e){return false}
}
function shutAudio(){
  if(!ac)return;
  glideTo(master.gain,0,ac.currentTime,.041);stopReplay();
}
function resetMusic(){
  if(!ac)return;
  beatStart=ac.currentTime+.039;stageBeat=0;lastToneAt=0;
}
function musicStep(){
  if(!ac||!audioOn||ac.state!=='running')return;
  if(document.hidden||paused||replayer||flying==='end')return;
  const t=ac.currentTime;
  const run=playing();
  const i=run?min(nextGate,route.length-1):floor(stageBeat/8)%(2*chords[chapter].length);
  const b=60/theme.bpm/2;
  if(t-beatStart>.4)beatStart=t+.024;
  if(beatStart>t+.141)return;
  const chord=padFor(chapter,i);
  if(stageBeat%12===0)pad(track,chord,beatStart,b*12,run?1.19:.788);
  const seq=[[0,4,-1,5,2,-1,3,-1,1,-1,4,-1],[0,-1,3,2,5,-1,4,3,-1,1,2,-1],[0,-1,3,-1,-1,4,-1,5,2,-1,3,-1]][chapter];
  const n=seq[stageBeat%12];
  if(n>=0){
    const pitch=chord[n]+(n===0||stageBeat%5===1?12:0);
    pluck(track,pitch,beatStart,run?.039:.034,.47*sin(stageBeat),1.39,chapter);
  }
  if(run&&trial){
    if(stageBeat%4===0)drum(beatStart,chapter===2?.146:.098,78+chapter*9);
    if(stageBeat%4===3&&trial.hard)drum(beatStart,.053,124);
    if(chapter===2&&trial.phaseTwo&&stageBeat%2===1)drum(beatStart+.119,.046,116);
  }
  stageBeat++;beatStart+=b;
}
function drum(t,power=.145,freq=122){
  if(!ac||!track||!audioOn)return;
  const env=gainNode(ac,track.dry,.00001);
  env.gain.setValueAtTime(.0001,t);
  env.gain.linearRampToValueAtTime(power,t+.006);
  env.gain.exponentialRampToValueAtTime(.0001,t+.47);
  const o=osc(ac,env,'sine',freq,t,.49);
  o.frequency.setValueAtTime(freq*1.96,t);o.frequency.exponentialRampToValueAtTime(freq*.55,t+.175);
}
function trialSound(which){
  if(!audioOn||!ac||!track||movieActive)return;
  const t=ac.currentTime+.011,base=[62,57,59][chapter];
  if(['hit','roar','lose','perfect'].includes(which))drum(t,.27,which==='roar'?61:104);
  const tones={guard:[7,14],perfect:[0,12,19,24],block:[7,12,19],mend:[12,14,19],graze:[14,19],
    hit:[-12,-19],warn:[-7],danger:[-5,-5],now:[12],roar:[-24,-12,-17],win:[0,12,14,19,24],lose:[0,-5,-12,-24]}[which];
  if(!tones)return;
  const space=which==='danger'?.188:which==='lose'?.163:which==='roar'?.141:.061;
  tones.forEach((v,i)=>pluck(track,base+v,t+space*i,which==='warn'?.045:which==='roar'?.138:.093,0,which==='roar'?1.22:.475,chapter));
}
function liveSound(){
  if(!ac||!audioOn||ac.state!=='running')return;
  const t=ac.currentTime;
  if(t-lastToneAt<.075)return;
  lastToneAt=t;
  const k=playing()?1:0;
  windNode.v.gain.setTargetAtTime(paused?.009:.064+.091*k+.123*boost+.077*abs(steer),t,.147);
  windNode.lo.frequency.setTargetAtTime(281+235*k+428*boost+125*abs(steer),t,.108);
}
function focusAudio(){
  if(!ac)return;
  glideTo(master.gain,document.hidden||!audioOn?0:paused?.15:.901,ac.currentTime,.094);
}
function uiNote(type=0){
  if(!openAudio())return;
  const t=ac.currentTime;
  const notes=type===1?[0,7,12,14,19]:type===2?[7,0]:[0,12];
  notes.forEach((v,i)=>pluck(track,[62,57,59][chapter]+v,t+i*(type===1?.13:.077),i===0?.061:.043,i%2?.18:-.18,.84,chapter));
}
function playRing(r){
  if(!ac||!audioOn)return;
  const t=ac.currentTime+.008;
  if(r.quality)hitTone(track,chapter,r.i,r.note,r.quality,boost>.48,t);
  else pluck(track,padFor(chapter,r.i)[0],t,.036,.14,.56);
}
function endingSound(){
  if(!ac||!audioOn)return;
  const t=ac.currentTime+.01,base=melodies[chapter].at(-1);
  const ns=chapter===0?[-24,-17,-12,-10,-5,0,4,12]:[-24,-17,-12,-5,-2,0,7,12];
  ns.forEach((v,i)=>pluck(track,base+v,t+.119*i,.083,sin(i*2)*.51,1.61,chapter));
}
function arrange(run){
  const idx=run.idx,n=run.events.length;
  const beats=[];let dur=.24,last=0;
  for(let i=0;i<n;i++){
    const rec=run.events[i];
    if(i>0)dur+=clamp((rec.t-last)*.241,.263,.816);
    last=rec.t;beats.push(dur);
  }
  return {beats,dur:dur+3.46};
}
function writeSong(rack,run,start){
  const {beats,dur}=arrange(run),idx=run.idx;
  for(let i=0;i<run.events.length;i++){
    const rec=run.events[i],t=start+beats[i];
    const chord=padFor(idx,i);
    if(!(i%2)){
      pad(rack,chord,t-.114,(beats[i+2]??dur-1.9)-beats[i],.772);
      pluck(rack,chord[0]+12,t-.05,.056,-.33,1.54,idx);
    }
    if(rec.q>0)hitTone(rack,idx,i,rec.n,rec.q,rec.b,t);
    if(i%2===1)pluck(rack,chord[2+(i%4)],t+.223,.033,.41,1.23,idx);
  }
  return dur;
}
async function synthesize(run){
  if(soundCache&&soundCache.run===run)return soundCache.audio;
  const sr=44100;
  const ctx=new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(2,Math.ceil(sr*arrange(run).dur),sr);
  const out=gainNode(ctx,ctx.destination,.925);
  const rack=fxRack(ctx,out);
  writeSong(rack,run,0);
  const buffer=await ctx.startRendering();
  const audio=[buffer.getChannelData(0),buffer.getChannelData(1)];
  let peak=.0001;
  for(let data of audio)for(let j=0;j<data.length;j++)peak=max(peak,abs(data[j]));
  const level=min(1.72,.87/peak);
  for(let data of audio)for(let j=0;j<data.length;j++)data[j]*=level*min(1,(data.length-j)/(sr*.71));
  soundCache={run,audio:buffer};
  return buffer;
}
function encodeSong(buffer){
  const len=buffer.length,mem=new ArrayBuffer(44+len*4),view=new DataView(mem);
  const tag=(o,s)=>{for(let i=0;i<s.length;i++)view.setUint8(o+i,s.charCodeAt(i))};
  const u16=(o,v)=>view.setUint16(o,v,true),u32=(o,v)=>view.setUint32(o,v,true);
  tag(0,'RIFF');u32(4,36+len*4);tag(8,'WAVE');tag(12,'fmt ');u32(16,16);u16(20,1);u16(22,2);
  u32(24,buffer.sampleRate);u32(28,buffer.sampleRate*4);u16(32,4);u16(34,16);tag(36,'data');u32(40,len*4);
  for(let c=0;c<2;c++){
    const a=buffer.getChannelData(c);
    for(let i=0;i<len;i++)view.setInt16(44+i*4+c*2,Math.round(clamp(a[i],-1,1)*32767),true);
  }
  return new Blob([mem],{type:'audio/wav'});
}
function stopReplay(){
  replayToken++;
  if(replayer){
    const r=replayer;replayer=null;
    if(r.node){r.node.onended=null;try{r.node.stop()}catch(e){}}
    if(r.done)r.done();
    if(ac)glideTo(track.vol.gain,1,ac.currentTime,.16);
  }
}
async function startReplay(run,tick,done){
  stopReplay();
  if(!audioOn)setSound(true);
  if(!openAudio()){done();notifyUser('此浏览器暂时无法播放声音');return}
  const token=++replayToken;
  replayer={done};glideTo(track.vol.gain,.022,ac.currentTime,.12);
  try{
    const buffer=await synthesize(run);
    if(!replayer||token!==replayToken)return;
    const node=ac.createBufferSource();node.buffer=buffer;node.connect(master);
    replayer.node=node;node.onended=stopReplay;const start=ac.currentTime+.035;
    node.start(start);
    const {beats}=arrange(run);
    let step=-1;
    const show=()=>{
      if(!replayer||token!==replayToken)return;
      while(step+1<beats.length&&ac.currentTime>=start+beats[step+1])tick(++step);
      requestAnimationFrame(show);
    };show();
  }catch(e){stopReplay();notifyUser('暂时无法重听，请换用 Chrome 或 Edge')}
}
