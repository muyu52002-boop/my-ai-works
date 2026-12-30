// Compact MP4 writer for an in-memory, constant frame rate AVC and AAC recording.
function packMovie(video,sound){
  const u8=(...n)=>Uint8Array.from(n);
  const u32=(...n)=>u8(...n.flatMap(v=>[v>>>24,v>>>16,v>>>8,v]));
  const u16=(...n)=>u8(...n.flatMap(v=>[v>>>8,v]));
  const ascii=s=>u8(...[...s].map(v=>v.charCodeAt(0)));
  const pad=n=>new Uint8Array(n);
  function cat(...chunks){
    const a=new Uint8Array(chunks.reduce((v,b)=>v+b.byteLength,0));
    let len=0;
    for(const b of chunks){a.set(b,len);len+=b.byteLength}
    return a;
  }
  function box(name,...content){
    return cat(u32(8+content.reduce((v,b)=>v+b.byteLength,0)),ascii(name),...content);
  }
  const full=(name,flags,...content)=>box(name,u32(flags),...content);
  const matrix=u32(65536,0,0,0,65536,0,0,0,1073741824);
  const type=box('ftyp',ascii('isom'),u32(512),ascii('isomiso2avc1mp41'));
  const time=60000;
  const duration=Math.round(time*video.frames.length/video.fps);
  const header=full('mvhd',0,u32(0,0,time,duration,65536),u16(256,0),pad(8),matrix,pad(24),u32(3));
  const avc=box('avc1',pad(6),u16(1),pad(16),u16(video.w,video.h),u32(72*65536,72*65536,0),u16(1),pad(32),u16(24,65535),box('avcC',video.config));
  const tag=(id,...content)=>{
    const buf=cat(...content);
    return cat(u8(id,buf.length),buf);
  };
  const asc=sound.config||u8(0x12,0x10);
  const es=tag(3,u16(2),u8(0),tag(4,u8(0x40,0x15,0,6,0),u32(192000,160000),tag(5,asc)),tag(6,u8(2)));
  const aac=box('mp4a',pad(6),u16(1),pad(8),u16(2,16,0,0),u32(sound.rate*65536),full('esds',0,es));
  function trak(src,offset,picture){
    const samples=src.frames.length,id=picture?1:2;
    const tkhd=full('tkhd',7,u32(0,0,id,0,duration),pad(8),u16(0,0,picture?0:256,0),matrix,u32(picture?video.w*65536:0,picture?video.h*65536:0));
    const sampling=picture?time:sound.rate,delta=picture?time/src.fps:1024;
    const mdhd=full('mdhd',0,u32(0,0,sampling,samples*delta),u16(0x55c4,0));
    const hdlr=full('hdlr',0,u32(0),ascii(picture?'vide':'soun'),pad(12),ascii(picture?'Windborne Video':'Windborne Music'),u8(0));
    const info=picture?full('vmhd',1,pad(8)):full('smhd',0,pad(4));
    const dinf=box('dinf',full('dref',0,u32(1),full('url ',1)));
    const stsd=full('stsd',0,u32(1),picture?avc:aac);
    const stts=full('stts',0,u32(1,samples,delta));
    const stsc=full('stsc',0,u32(1,1,samples,1));
    const stss=picture?full('stss',0,u32(src.keys.length,...src.keys)):pad(0);
    const stsz=full('stsz',0,u32(0,samples,...src.frames.map(v=>v.byteLength)));
    const stco=full('stco',0,u32(1,offset));
    const stbl=box('stbl',stsd,stts,stss,stsc,stsz,stco);
    const minf=box('minf',info,dinf,stbl);
    return box('trak',tkhd,box('mdia',mdhd,hdlr,minf));
  }
  const len=src=>src.frames.reduce((v,b)=>v+b.byteLength,0);
  const moov=pos=>box('moov',header,trak(video,pos,true),trak(sound,pos+len(video),false));
  const idx=moov(0).length+type.length+8;
  const mdat=cat(u32(8+len(video)+len(sound)),ascii('mdat'));
  return new Blob([type,moov(idx),mdat,...video.frames,...sound.frames],{type:'video/mp4'});
}
const idleTick=()=>new Promise(r=>setTimeout(r,0));
async function filmEncoder(w,h,fps,rate,bitrate=5600000){
  if(typeof VideoEncoder==='undefined'||typeof AudioEncoder==='undefined')throw Error('本浏览器不支持离线视频编码');
  const movie={w,h,fps,frames:[],keys:[]},audio={rate,frames:[],keys:[]};
  let problem=null,videoEncoder,audioEncoder;
  function writer(src){
    return {output:(c,meta)=>{
      if(meta?.decoderConfig?.description)src.config=new Uint8Array(meta.decoderConfig.description);
      if(c.type==='key')src.keys.push(src.frames.length+1);
      const data=new Uint8Array(c.byteLength);c.copyTo(data);
      if(src.last!==undefined&&src.last>=c.timestamp)problem=Error('当前编码器无法按顺序生成画面');
      src.last=c.timestamp;
      src.frames.push(data);
    },error:e=>{problem=e}};
  }
  const videoCfg={codec:'avc1.42002a',width:w,height:h,bitrate,framerate:fps,latencyMode:'realtime',avc:{format:'avc'}};
  const audioCfg={codec:'mp4a.40.2',sampleRate:rate,numberOfChannels:2,bitrate:160000};
  const a=await AudioEncoder.isConfigSupported(audioCfg),v=await VideoEncoder.isConfigSupported(videoCfg);
  if(!a.supported||!v.supported)throw Error('此浏览器不支持 MP4 编码，请使用桌面版 Chrome 或 Edge');
  const close=()=>{if(videoEncoder&&videoEncoder.state!=='closed')videoEncoder.close();if(audioEncoder&&audioEncoder.state!=='closed')audioEncoder.close()};
  try{
    videoEncoder=new VideoEncoder(writer(movie));videoEncoder.configure(videoCfg);
    audioEncoder=new AudioEncoder(writer(audio));audioEncoder.configure(audioCfg);
  }catch(e){close();throw e}
  return {
    close,
    async music(buffer){
      const L=buffer.getChannelData(0),R=buffer.getChannelData(1);
      for(let i=0;i<buffer.length;i+=1024){
        if(problem)throw problem;
        const data=new Float32Array(2048);
        data.set(L.subarray(i,i+1024));data.set(R.subarray(i,i+1024),1024);
        const frame=new AudioData({format:'f32-planar',sampleRate:rate,numberOfChannels:2,numberOfFrames:1024,timestamp:Math.round(i*1e6/rate),data});
        audioEncoder.encode(frame);frame.close();
        if(audioEncoder.encodeQueueSize>48)await audioEncoder.flush();
      }
      await audioEncoder.flush();
    },
    async frame(canvas,i){
      if(problem)throw problem;
      const frame=new VideoFrame(canvas,{timestamp:Math.round(i*1e6/fps),duration:Math.round(1e6/fps),alpha:'discard'});
      videoEncoder.encode(frame,{keyFrame:i%(fps*2)===0});frame.close();
      while(videoEncoder.encodeQueueSize>8){if(problem)throw problem;await idleTick()}
    },
    async finish(){
      await videoEncoder.flush();
      if(problem)throw problem;
      if(!movie.config||!audio.frames.length)throw Error('无法写入视频，请重试');
      return packMovie(movie,audio);
    }
  };
}
let traces=[],lastSample=-1,recordOrigin=0;
function newTape(){
  traces=[];lastSample=-1;recordOrigin=clock;
}
function sampleFlight(force=false){
  if(!force&&flyingTime-lastSample<1/24)return;
  lastSample=flyingTime;
  const quantized=[flyingTime,gameZ,px,py,camX,camY,nose,steer,bank,boost,flapForce,highLight,sceneMix,finale].map(x=>Math.round(x*1000));
  if(trial)quantized.push(...[trial.guard,trial.rival,trial.stream].map(x=>Math.round(x*1000)));
  traces.push(quantized);
}
function samplePlayback(run,t){
  const arr=run.track;
  let a=0,b=arr.length-1;
  const ms=t*1000;
  while(a+1<b){const i=(a+b)>>1;if(arr[i][0]<=ms)a=i;else b=i}
  const k=clamp((ms-arr[a][0])/(arr[b][0]-arr[a][0]||1));
  const data=arr[a].map((v,i)=>mix(v,arr[b][i],k)*.001);
  [flyingTime,gameZ,px,py,camX,camY,nose,steer,bank,boost,flapForce,highLight,sceneMix,finale]=data;
  clock=run.origin+flyingTime;
  if(trial){
    trial.guard=data[14]||0;trial.rival=data[15]||0;trial.stream=data[16]||0;
    trial.signals=run.trial.signals.filter(e=>e.t<=t);
    trial.attacks=run.trial.attacks.filter(e=>e.t<=t);
    trial.boss=trial.attacks.at(-1)?.remaining??trial.bossMax;
    trial.damagedAt=trial.attacks.at(-1)?.t??-5;
    trial.phaseTwo=trial.boss<=trial.bossMax*.5;
    trial.defeat=t>=run.trial.defeat?run.trial.defeat:0;
    for(const [k,h] of trial.hazards.entries()){
      if(h.type!=='fire')continue;
      const [,,stamp,x,y,trigger]=run.trial.outcomes[k];
      h.locked=stamp&&t>=stamp?stamp:0;h.x=x;h.y=y;h.trigger=trigger;
    }
    trialMotion(t);
  }
  let count=0;
  for(let i=0;i<run.events.length;i++){
    const event=run.events[i],r=route[i];
    r.quality=event.a?0:event.q;
    r.passed=event.t<=t?run.origin+event.t:0;
    if(r.alt){
      r.alt.passed=r.passed;
      r.alt.quality=event.a?event.q:0;
      r.selected=event.a?r.alt:null;
    }
    if(trial&&r.passed&&r.ox!==undefined){
      if(event.x!=null)r.x=event.x;
      if(event.y!=null)r.y=event.y;
    }
    if(r.passed)count++;
  }
  nextGate=count;
  flash=count>0&&run.events[count-1].q?.62*exp(-4.8*(flyingTime-run.events[count-1].t)):0;
}
function interpolateClock(src,dest,t){
  let i=0;
  while(i<src.length-2&&src[i+1]<t)i++;
  const x=clamp((t-src[i])/(src[i+1]-src[i]));
  const b=dest[i],c=dest[i+1],left=max(0,i-1),right=min(i+2,src.length-1);
  const m=(c-dest[left])/(src[i+1]-src[left])*(src[i+1]-src[i]);
  const n=(dest[right]-b)/(src[right]-src[i])*(src[i+1]-src[i]);
  return (2*x*x*x-3*x*x+1)*b+(x*x*x-2*x*x+x)*m+(-2*x*x*x+3*x*x)*c+(x*x*x-x*x)*n;
}
const movieCanRun=()=>!!(window.VideoEncoder&&window.AudioEncoder&&window.AudioData&&window.VideoFrame);
let movieActive=false,abortVideo=false,filmViewport=null;
function credit(ctx,line,x,y,font,alignment='center',color='#fff3cc',opacity=1){
  ctx.save();ctx.font=font;ctx.textAlign=alignment;ctx.globalAlpha=opacity;ctx.fillStyle=color;
  ctx.shadowColor='#071f3bd9';ctx.shadowBlur=10;ctx.shadowOffsetY=2;ctx.fillText(line,x,y);ctx.restore();
}
function movieTitles(ctx,run,t,dur,beats){
  const w=ctx.canvas.width,h=ctx.canvas.height;
  const ink=ctx.createLinearGradient(0,0,0,h);
  ink.addColorStop(0,'#0620334a');ink.addColorStop(.24,'#06203300');ink.addColorStop(.72,'#06203300');ink.addColorStop(1,'#06203380');
  ctx.fillStyle=ink;ctx.fillRect(0,0,w,h);
  const s=h/720;
  const opacity=smooth(.02,.49,t)*(1-smooth(1.37,2.34,t)),fin=smooth(dur-2.14,dur-.84,t);
  const serif='"Noto Serif SC","Songti SC","SimSun",serif',meta=chapters[run.idx];
  if(opacity>0){
    credit(ctx,(run.trial?trialNames[run.idx]:meta.name).split('').join(' '),w*.25,h*(.47-.025*opacity),'600 '+56*s+'px '+serif,'center','#fffde4',opacity);
    credit(ctx,'逐  风     /     W I N D B O R N E',w*.25,h*.518,'500 '+19*s+'px Georgia,'+serif,'center','#ffe9b7',opacity);
  }
  let left=w*.048,right=w*.952;
  const amount=run.events.length;
  const y=h*.916;
  ctx.save();
  ctx.lineWidth=s;
  ctx.strokeStyle='#fdf2d078';
  ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(right,y);ctx.stroke();
  for(let i=0;i<amount;i++){
    const x=mix(left,right,i/(amount-1)),d=t-beats[i];
    const q=run.events[i].q;
    ctx.save();
    ctx.translate(x,y);ctx.rotate(PI/4);
    const k=d<0?4:!q?3:5+5*exp(-d*8);
    ctx.fillStyle=d<0?'#fffbdd70':q===2?'#ffe184':q?'#ffffdf':'#123042';
    if(d>=0&&q){
      ctx.shadowColor='#ffe395';ctx.shadowBlur=15;
      ctx.globalAlpha=.86;
    }
    ctx.fillRect(-k*s,-k*s,k*2*s,k*2*s);ctx.restore();
  }
  ctx.restore();
  if(fin>0){
    const line=run.roam?meta.line:run.trial?trialModes[+run.trial.hard]+'     ·     '+run.trial.badges.filter(Boolean).length+' 星     ·     '+run.score+' 分':run.hits+' 次穿环     ·     '+run.combo+' 次连穿     ·     '+run.score+' 分';
    credit(ctx,line,w*.5,h*.833,'600 '+24*s+'px '+serif,'center','#fff5da',fin);
  }
  if(t>dur-.49){
    ctx.fillStyle='rgba(6,22,42,'+smooth(dur-.49,dur,t)+')';ctx.fillRect(0,0,w,h);
  }
}
function prepareMovie(run){
  if(chapter!==run.idx)prepareScene(run.idx);
  else defineRoute();
  trial=run.trial?setupTrial(run.trial.hard):null;
  flightSkin=run.skin||0;
  remnants=[];wingHistory=[];flock=[];
  const {beats,dur}=arrange(run);
  const intro=2.88,length=intro+dur,marks=beats.map(b=>b+intro);
  const to=[0,min(1.36,run.events[0].t*.54),...run.events.map(e=>e.t),run.track.at(-1)[0]/1000];
  const from=[0,1.58,...marks,length-.23];
  const was=flying;flying='play';roam=run.roam;
  celebrate(true);
  flying=was;
  let lastFlight=0,passed=0;
  return {intro,marks,length,draw(ctx,t){
    const dt=interpolateClock(from,to,t);
    samplePlayback(run,dt);
    const diff=max(0,flyingTime-lastFlight);
    lastFlight=flyingTime;
    const active=flying;
    flying=finale>0?'finish':'play';
    updateCamera(0);
    solid.reset();glow.reset();mist.reset();silk.reset();waterVeil.reset();
    beginRender();paintLand();drawClouds();aliveWorld();winds();
    while(passed<nextGate){const g=route[passed].selected||route[passed];if(g.quality)spawnBurst(g);passed++}
    paintRoute(diff);
    const tips=crane(clock,sceneMix);trails(tips,diff);
    endRender();flying=active;
    ctx.drawImage(canvas,0,0,ctx.canvas.width,ctx.canvas.height);
    movieTitles(ctx,run,t,length,marks);
  }};
}
async function makeClip(run,el){
  if(movieActive||!run.track?.length)return;
  stopReplay();movieActive=true;abortVideo=false;body.classList.add('recording');
  const parent=el.closest('.songBtns');
  const label=el.innerHTML;
  const restore={
    chapter,clock,flying,roam,mouseX,mouseY,driftX,driftY,sceneMix,boost,flash,highLight,trial,flightSkin,
    px,py,camX,camY,bank,nose,steer,flapForce,gameZ,flyingTime,finale,nextGate,route,flock
  };
  parent.hidden=true;
  const progress=document.createElement('div');
  progress.className='encode';
  progress.innerHTML='<label>生成飞行短片 <b>0%</b></label><progress max="100" value="0"></progress><button type="button">取消</button>';
  parent.after(progress);
  const bar=progress.querySelector('progress'),txt=progress.querySelector('b');
  const buttons=[...panel.querySelectorAll('button'),$('dismiss')].filter(b=>!progress.contains(b)&&!b.disabled);
  buttons.forEach(b=>b.disabled=true);
  progress.querySelector('button').onclick=()=>{abortVideo=true};
  const w=1280,h=720,fps=30,rate=44100;
  let encoder;
  try{
    encoder=await filmEncoder(w,h,fps,rate);
    const out=document.createElement('canvas');out.width=w;out.height=h;
    const ctx=out.getContext('2d',{alpha:false});
    filmViewport={w,h};resize(true);
    mouseX=mouseY=driftX=driftY=0;
    const film=prepareMovie(run);
    const frames=Math.ceil(film.length*fps);
    const audio=new OfflineAudioContext(2,Math.ceil(frames*rate/fps),rate);
    const bus=gainNode(audio,audio.destination,1.54);
    const rack=fxRack(audio,bus);
    writeSong(rack,run,film.intro);
    pad(rack,padFor(run.idx,0),0,2.78,1.21);
    windSource(audio,bus);
    for(const [i,p] of padFor(run.idx,0).slice(1).entries())pluck(rack,p+12,.213+i*.271,.045,.107*i,1.57,run.idx);
    bus.gain.setValueAtTime(1.54,film.length-.972);bus.gain.linearRampToValueAtTime(0,film.length);
    const music=await audio.startRendering();
    await encoder.music(music);
    for(let i=0;i<frames;i++){
      if(abortVideo)return;
      film.draw(ctx,i/fps);
      await encoder.frame(out,i);
      if(i%5===0){
        const k=Math.round(i/frames*100);bar.value=k;txt.textContent=k+'%';await idleTick();
      }
    }
    const blob=await encoder.finish();
    if(!abortVideo){
      saveDownload(blob,'逐风 · '+chapters[run.idx].name+' · 飞行短片.mp4');
      el.innerHTML=icons('play')+'<span>已生成 MP4</span>';
    }
  }catch(e){
    el.innerHTML=icons('play')+'<span>暂不支持</span>';
    console.warn(e.message);
    const hint=document.createElement('p');hint.className='footerMsg';hint.textContent='当前环境无法生成 MP4，可在桌面 Chrome 或 Edge 中重试。';parent.after(hint);
    setTimeout(()=>hint.remove(),4900);
  }finally{
    encoder?.close();
    if(chapter!==restore.chapter)prepareScene(restore.chapter);
    ({chapter,clock,flying,roam,mouseX,mouseY,driftX,driftY,sceneMix,boost,flash,highLight,trial,flightSkin,
      px,py,camX,camY,bank,nose,steer,flapForce,gameZ,flyingTime,finale,nextGate,route,flock}=restore);
    wingHistory=[];remnants=[];filmViewport=null;movieActive=false;body.classList.remove('recording');
    resize(true);renderFrame(0);
    buttons.forEach(b=>b.disabled=false);
    parent.hidden=false;progress.remove();last=performance.now();
    setTimeout(()=>el.innerHTML=label,2483);
  }
}
