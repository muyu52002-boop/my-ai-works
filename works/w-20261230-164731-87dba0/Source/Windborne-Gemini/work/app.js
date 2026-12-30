let images=[],last=0,ok=false,raf=0,dialogKind='',changing=false,queuedChapter=null,queuedRoute=null,secret=false;
let hiddenTimer=0,saveOn=true,toastTimer=0,ticks=0,lowBudget=0;
let perfTime=0,sampleFrames=0,chosenQuality=0,book=[];
const body=document.body,panel=$('panel'),touchDevice=matchMedia('(pointer:coarse)').matches;
const icons=(type)=>`<svg aria-hidden="true"><use href="#i-${type}"/></svg>`;
const setIcon=(id,type,label)=>{const b=$(id);b.querySelector('use')?.setAttribute('href','#i-'+type);if(label)b.setAttribute('aria-label',label)};
const storageKey='windborne-v1.1';
function readStorage(){
  try{
    const d=JSON.parse(localStorage.getItem(storageKey)||'{}');
    audioOn=d.audio!==false;
    reduceMotion=d.reduce??reduceMotion;
    chapter=clamp(Math.round(Number(d.chapter)||0),0,2);
    chosenQuality=[0,1,2].includes(d.quality)?d.quality:0;
    book=Array.isArray(d.book)?d.book.filter(s=>s&&[0,1,2].includes(s.idx)&&Array.isArray(s.events)&&s.events.length===itinerary[s.idx].length&&s.events.every(e=>[0,1,2].includes(e.q)&&Number.isFinite(e.t)&&typeof e.n==='number')&&Number.isFinite(s.time)&&Number.isFinite(s.score)&&Number.isFinite(s.perfect)&&Number.isFinite(s.hits)&&Number.isFinite(s.combo)).slice(0,3):[];
    for(const s of book){if(![0,1,2,3].includes(s.skin))s.skin=0}
    secret=d.secret===true;
    expert=d.expert===true;
    echoEnabled=d.echoEnabled!==false;
    readTrials(d);
    readVoyage(d);
  }catch(e){saveOn=false}
}
function writeStorage(){
  try{
    localStorage.setItem(storageKey,JSON.stringify({book,chapter,audio:audioOn,quality:chosenQuality,reduce:reduceMotion,secret,trialBook,expert,flightSkin,storedVoyage,voyageBest,echoEnabled}));
    saveOn=true;
  }catch(e){saveOn=false}
}
function notifyUser(msg,len=2360){
  const el=$('toast');
  el.textContent=msg;el.classList.add('on');clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>el.classList.remove('on'),len);
}
function setSound(on,update=true){
  audioOn=on;setIcon('sound',on?'sound':'mute',on?'关闭声音':'开启声音');
  $('sound').setAttribute('aria-pressed',on);$('sound').title=(on?'关闭声音':'开启声音')+'  M';
  if(update){
    if(on){if(!openAudio())notifyUser('此浏览器无法播放声音');else uiNote()}
    else shutAudio();
    writeStorage();
  }
}
function lockView(){
  body.classList.toggle('motionOff',reduceMotion);
  detail=chosenQuality===2?0:1;
  scaleFactor=chosenQuality===2?.87:1;
  sampleFrames=perfTime=lowBudget=0;
  if(ok)resize(true);
}
function prepareScene(index){
  chapter=index;theme=chapters[index];document.body.dataset.theme=index;
  document.querySelectorAll('.location').forEach((el,i)=>el.setAttribute('aria-pressed',i===index));
  defineRoute();spawnSky();buildWorld();inhabitants();resetMusic();
  refreshTrialLine();
}
function selectScene(index){
  if(index<0||index>2||flying!=='home'||panel.open)return;
  if(changing){queuedRoute=index;return}
  if(index===chapter)return;
  const curt=$('curtain');
  changing=true;
  curt.animate([{opacity:0},{opacity:.94},{opacity:0}],{duration:reduceMotion?160:488,easing:'ease-in-out'});
  setTimeout(()=>{
    prepareScene(index);writeStorage();uiNote(0);changing=false;
    if(queuedRoute!==null){const dest=queuedRoute;queuedRoute=null;if(dest!==chapter){selectScene(dest);if(changing)return}}
    if(queuedChapter!==null){const a=queuedChapter;queuedChapter=null;if(a==='brief')openTrial();else startRun(a)}
  },reduceMotion?72:217);
}
function stateChanged(){
  body.dataset.state=flying;
  body.classList.toggle('roam',roam);
  body.classList.toggle('trialRun',!!trial);
  body.classList.toggle('voyaging',!!trial?.voyage);
  $('home').inert=flying!=='home';$('flight').inert=flying!=='play';$('tools').inert=flying==='end';
  $('playingRoute').textContent=trial?trialNames[chapter]+' · '+trialModes[+trial.hard]:theme.name+(roam?' · 漫游':'');
  if(trial?.voyage)$('playingRoute').textContent='远征 · 第 '+voyage.stage+' 境';
  $('total').textContent='/ '+route.length;
  if(flying==='play')showPrompt();
}
function showPrompt(){
  const p=$('instructions');
  p.querySelector('span').textContent=roam?'纸鹤自动领航，沿途可拍照留念':touchDevice?'在屏幕上滑动，带纸鹤穿过风环':'移动鼠标或按方向键，穿过风环';
  if(trial)p.querySelector('span').textContent=trial.voyage?voyagePrompt():trialPrompt();
  p.classList.add('on');
}
function drawMeter(){
  const progress=clamp(gameZ/flightLength)*100;
  $('done').style.width=progress+'%';
  $('traveler').style.left=progress+'%';
  if(flyingTime>6.2)$('instructions').classList.remove('on');
  const r=nearestGate(route[nextGate],px,py),g=$('targetGuide');
  if(r&&flying==='play'&&!roam){
    const p=camera.project([r.x,r.y,-r.d]);
    const tooFar=p[0]<.074||p[0]>.926||p[1]<.118||p[1]>.921;
    if(tooFar){
      g.classList.add('on');
      g.style.left=clamp(p[0],.073,.927)*100+'%';g.style.top=clamp(p[1],.122,.88)*100+'%';
      g.style.transform='translate(-50%,-50%) rotate('+atan2(p[1]-.5,(p[0]-.5)*aspect)+'rad)';
    }else g.classList.remove('on');
  }else g.classList.remove('on');
  if(trial)drawTrialHud();
  if(wantBoost()&&(!trial||trial.energy>0))$('surge').classList.add('on');
  else $('surge').classList.remove('on');
}
function drawScore(){
  $('hits').textContent=hits;
  $('score').textContent=String(score).padStart(5,'0');
  $('streak').innerHTML=combo>1?`<em>${combo}</em> 连穿`:'';
}
function gateEvent(r,bonus){
  playRing(r);
  const mark=$('marks').children[r.i];
  if(mark)mark.className=r.quality===2?'pure':r.quality===1?'hit':'lost';
  drawScore();
  if(!roam){
    const el=$('feedback');
    $('resultWord').textContent=!r.quality?'擦肩而过':r.jade?'青玉补给':r.quality===2?'正中环心':'穿环';
    $('added').textContent=r.quality?'+'+bonus+(boost>.48?'  ·  疾风':''):'';
    if(trial&&r.quality)$('added').textContent='+'+bonus+(r.jade?'  ·  风力 +62':chapter===2&&trial.boss?'  ·  龙鳞 −1':boost>.48?'  ·  疾风':'');
    if(trial?.voyage&&r.quality)$('added').textContent='+'+bonus+(r.jade?'  ·  修复补给':'')+'  ·  +'+r.refund.toFixed(1)+' 秒';
    el.classList.toggle('miss',!r.quality);
    el.getAnimations().forEach(a=>a.cancel());
    el.animate([{opacity:0,transform:'translate(-50%,10px)'},{opacity:1,transform:'translate(-50%,0)',offset:.157},{opacity:1,transform:'translate(-50%,-2px)',offset:.677},{opacity:0,transform:'translate(-50%,-10px)'}],{duration:1130,easing:'linear'});
  }
}
function toggleClean(force){
  photoMode=force??!photoMode;
  body.classList.toggle('clean',photoMode);
  if(photoMode)notifyUser(touchDevice?'轻触画面可恢复界面':'按 H 恢复界面，按 P 拍照',2320);
}
function startRun(auto=false,challenge=false){
  if(changing){queuedChapter=auto;return}
  if(!ok)return;
  if(panel.open)closePanel();
  if(document.activeElement?.blur) document.activeElement.blur();
  focusAudio();
  uiNote(1);toggleClean(false);restartFlight(auto,challenge);resetMusic();lastSavedIndex=-1;newTape();sampleFlight(true);
  resetTrialHud();
  $('marks').innerHTML=route.map(g=>`<i style="left:${g.d/flightLength*100}%"></i>`).join('');
  $('instructions').classList.remove('on');$('feedback').getAnimations().forEach(a=>a.cancel());$('toast').classList.remove('on');
  $('pointerGuide').classList.remove('on');
  last=performance.now();sampleFrames=perfTime=lowBudget=0;
  drawScore();drawMeter();stateChanged();
}
function goHome(idx=chapter){
  if(panel.open)closePanel();
  last=performance.now();flying='home';roam=false;paused=false;toggleClean(false);sceneMix=1;trial=null;voyage=null;refreshCarry();
  clearCommands();wingHistory=[];remnants=[];flock=[];score=combo=maxCombo=perfect=nextGate=hits=0;
  steer=nose=boost=flash=flapForce=bank=gameZ=finale=highLight=0;
  if(chapter!==idx){prepareScene(idx);writeStorage()}
  resetMusic();focusAudio();stateChanged();refreshTrialLine();
  $('curtain').animate([{opacity:.7},{opacity:0}],{duration:reduceMotion?98:580});
}
function renderFrame(dt){
  solid.reset();glow.reset();mist.reset();silk.reset();waterVeil.reset();
  updateCamera(dt);
  beginRender();
  paintLand();
  drawClouds();aliveWorld();winds();
  paintRoute(dt);
  const tips=crane(clock,sceneMix);trails(tips,dt);
  endRender();
}
function simulate(dt){
  if(forgeOpen)animateForge(dt);
  clock+=dt*(reduceMotion&&flying==='home'?.156:1);
  highLight*=exp(-3.15*dt);flash*=exp(-4.8*dt);
  flapForce*=exp(-3.6*dt);successTimer=max(0,successTimer-dt);
  if(playing()){updateFlight(dt);if(playing())sampleFlight()}
}
function tick(now){
  raf=requestAnimationFrame(tick);
  if(!ok||document.hidden||movieActive){last=now;return}
  const elapsed=(now-last)*.001;
  if(paused||flying==='end'){last=now;return}
  if(flying==='home'&&elapsed<1/(reduceMotion||panel.open?23:63))return;
  if(playing()&&elapsed<1/126)return;
  const dt=clamp(elapsed,0,.104);
  last=now;
  if(chosenQuality===0&&elapsed<.2&&!panel.open){
    perfTime+=elapsed;sampleFrames++;
    if(perfTime>2.2){
      let actual=sampleFrames/perfTime;
      if(actual<(reduceMotion&&flying==='home'?14:28)&&scaleFactor>.53){
        if(++lowBudget>=2){
          scaleFactor=max(.52,scaleFactor*.812);
          if(scaleFactor<.76)detail=0;
          resize(true);lowBudget=0;
        }
      }else lowBudget=0;
      sampleFrames=perfTime=0;
    }
  }
  const n=max(1,Math.ceil(dt*95));
  for(let i=0;i<n;i++)simulate(dt/n);
  if(flying==='end')return;
  renderFrame(dt);liveSound();
  if(playing()){
    drawMeter();
    const r=route[nextGate];
    if(r&&nextGate>0&&r.d-gameZ>10&&r.d-gameZ<23){
      const rank=shotQuality(r);
      if(rank>shotRank){currentShot=grabFrame();shotRank=rank}
    }
  }
  ticks++;
}
function shotQuality(r){
  if(r.i===lastSavedIndex||r.i<1)return -2;
  lastSavedIndex=r.i;
  const score=records.at(-1)?.q||0;
  const d=hypot(px-r.x,py-r.y);
  return (2-abs(d-1.47))*.16+score*.21+(.34-abs(abs(bank)-.26))+(abs(py)<2.85?.67:0)+sin(14*r.i)*.25;
}
let lastSavedIndex=-1;
function grabFrame(){
  const c=document.createElement('canvas');
  c.width=W;c.height=H;
  const ct=c.getContext('2d',{alpha:false});ct.drawImage(canvas,0,0);
  return c;
}
function saveDownload(blob,filename){
  const uri=URL.createObjectURL(blob),a=document.createElement('a');a.href=uri;a.download=filename;
  document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(uri),30000);
}
function exportCanvas(c,name){
  c.toBlob(blob=>{
    if(!blob){notifyUser('未能保存，请使用浏览器截图功能');return}
    saveDownload(blob,name+'.png');notifyUser('已生成图片');
  },'image/png');
}
function snap(){
  if(!ok||changing||panel.open&&dialogKind!=='pause')return;
  renderFrame(0);
  const shot=grabFrame();
  if(playing()){currentShot=shot;shotRank=Infinity;}
  exportCanvas(shot,'逐风 · '+theme.name+' · '+String(Math.round(gameZ)).padStart(4,'0'));
  if(!reduceMotion)$('curtain').animate([{opacity:.46},{opacity:0}],{duration:253});
}
function resizeAll(){
  if(!ok||movieActive)return;
  resize();
  renderFrame(0);
}
function onFail(e){
  ok=false;body.classList.add('loading');$('reload').hidden=false;
  $('bootMessage').textContent=e.message??String(e);
}
async function begin(){
  readStorage();lockView();
  gl=canvas.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:false,powerPreference:'high-performance'});
  if(!gl)throw Error('需要 WebGL 2 才能起飞。请用新版 Chrome 或 Edge 打开，并启用硬件加速。');
  setSound(audioOn,false);
  images=await Promise.all(dataImages.map(async src=>{const im=new Image();im.src=src;await im.decode();return im}));
  initGL(images);resize(true);prepareScene(chapter);
  ok=true;stateChanged();renderFrame(0);
  last=performance.now();
  body.classList.remove('loading');
  raf=requestAnimationFrame(tick);
  if(!document.fullscreenEnabled&&!document.webkitFullscreenEnabled)$('full').hidden=true;
  window.ready=true;
}
function toggleFull(){
  const d=document;
  const req=d.documentElement.requestFullscreen||d.documentElement.webkitRequestFullscreen;
  const ext=d.exitFullscreen||d.webkitExitFullscreen;
  try{
    const v=(d.fullscreenElement||d.webkitFullscreenElement)?ext?.call(d):req?.call(d.documentElement);
    v?.catch(()=>notifyUser('浏览器没有允许全屏显示'));
  }catch(e){notifyUser('无法切换全屏')}
}
function fullChanged(){
  const on=Boolean(document.fullscreenElement||document.webkitFullscreenElement);
  setIcon('full',on?'restore':'full',on?'退出全屏':'全屏');$('full').title=(on?'退出全屏':'全屏')+'  F';
  resizeAll();
}
function moveMouse(e,manual){
  if(forgeOpen){orbitForge(e);return}
  const u=e.clientX/innerWidth,v=e.clientY/innerHeight;
  mouseX=clamp(2*u-1,-1,1);mouseY=clamp(2*v-1,-1,1);
  if(flying!=='play'||roam||paused||panel.open)return;
  if(e.pointerType==='touch'||e.pointerType==='pen'){
    if(e.pointerId!==pointerId)return;
    targetX=clamp(targetX+(e.clientX-lastX)*bounds[0]/(.3*innerWidth),-bounds[0],bounds[0]);
    targetY=clamp(targetY-(e.clientY-lastY)*bounds[1]/(.22*innerHeight),-bounds[1],bounds[1]);
    lastX=e.clientX;lastY=e.clientY;input='drag';
    return;
  }
  if(!manual&&input!=='mouse'&&abs(e.movementX)+abs(e.movementY)<1)return;
  input='mouse';
  targetX=clamp((u-.5)/.37,-1,1)*bounds[0];
  targetY=clamp(((mobile?.565:.605)-v)/.299,-1,1)*bounds[1];
  const r=mouseGate(route[nextGate],u,v);
  if(r){
    const q=camera.project([r.x,r.y,-r.d]);
    const d=hypot((u-q[0])*aspect,v-q[1]);
    const hitSize=r.radius/(2*q[2]*camera.tan);
    const f=smooth(min(.162,hitSize*1.18+.031),.016,d)*aimScale();
    targetX=mix(targetX,r.x,.905*f);targetY=mix(targetY,r.y,.905*f);
  }
  const guide=$('pointerGuide');
  guide.style.left=100*u+'%';guide.style.top=100*v+'%';guide.classList.add('on');
  clearTimeout(hiddenTimer);hiddenTimer=setTimeout(()=>guide.classList.remove('on'),1460);
}
canvas.addEventListener('pointermove',e=>moveMouse(e,false));
canvas.addEventListener('pointerdown',e=>{
  if(forgeOpen){grabForge(e);return}
  if(!ok||paused||!playing())return;
  if(trial&&e.button===2){trialGuard();e.preventDefault();return}
  if(photoMode&&roam){toggleClean(false);return}
  if(pointerId!=null)return;
  pointerId=e.pointerId;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(pointerId);
  if(e.pointerType==='mouse')moveMouse(e,true);
  else{targetX=px;targetY=py;input='drag'}
  if(audioOn&&ac?.state==='suspended')ac.resume().catch(()=>{});
});
function endDrag(e){
  if(forgeOpen)releaseForge(e);
  if(e.pointerId===pointerId)pointerId=null;
}
for(const ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,endDrag);
$('surge').addEventListener('pointerdown',e=>{
  if(roam||paused||flying!=='play')return;
  if(trial&&e.pointerType==='touch'){
    const now=performance.now();
    if(latchedBoost||now-lastSurgeTap<375){
      lastSurgeTap=-1000;toggleCruise(!latchedBoost);pressedBoost=false;
      return;
    }
    lastSurgeTap=now;
  }
  pressedBoost=true;$('surge').setPointerCapture(e.pointerId);
});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])$('surge').addEventListener(ev,()=>pressedBoost=false);
document.addEventListener('contextmenu',e=>{if(playing()&&e.target===canvas)e.preventDefault()});
$('reload').onclick=()=>location.reload();
$('start').onclick=()=>startRun(false);
$('trialStart').onclick=()=>openTrial();
$('expedition').onclick=openVoyage;
$('shield').addEventListener('pointerdown',e=>{e.preventDefault();trialGuard()});
$('shield').onclick=e=>{if(e.detail===0)trialGuard()};
$('forge').onclick=()=>showForge();
$('exitStudio').onclick=()=>closeForge();
canvas.addEventListener('wheel',e=>{if(forgeOpen){e.preventDefault();zoomForge(e.deltaY)}},{passive:false});
$('relax').onclick=()=>startRun(true);
$('journal').onclick=()=>{uiNote();if(!book.length&&Object.keys(trialBook).length)showTrialBook();else showBook()};
$('sound').onclick=()=>setSound(!audioOn);
$('full').onclick=toggleFull;
$('help').onclick=()=>{uiNote();showHelp()};
$('pauseGame').onclick=()=>pauseRun();
$('hiddenUI').onclick=()=>toggleClean();
$('photo').onclick=snap;
$('dismiss').onclick=()=>leaveDialog();
document.querySelectorAll('.location').forEach((b,i)=>b.onclick=()=>selectScene(i));
panel.addEventListener('cancel',e=>{e.preventDefault();leaveDialog()});
panel.addEventListener('click',e=>{
  const r=panel.getBoundingClientRect();
  if(e.target===panel&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))leaveDialog();
});
window.addEventListener('keydown',e=>{
  if(e.metaKey||e.altKey||e.ctrlKey||!ok||movieActive)return;
  const code=e.code;
  if(forgeOpen){
    if(code==='Escape'){e.preventDefault();closeForge();return}
    if(code==='ArrowLeft'||code==='ArrowRight'){e.preventDefault();chooseSkin((studioSkin+(code==='ArrowLeft'?3:1))%4);return}
    if(code==='Enter'||code==='Space'){e.preventDefault();if(!e.repeat)$('wear').click();return}
    if(!['KeyP','KeyF','KeyM'].includes(code))return;
  }
  if(panel.open){
    if(e.target instanceof HTMLInputElement)return;
    if(dialogKind==='draft'&&/^Digit[123]$/.test(code)){e.preventDefault();if(!e.repeat)panel.querySelectorAll('.charm')[+code.at(-1)-1]?.click();return}
    if(dialogKind==='stranded'&&code==='Space'){e.preventDefault();if(!e.repeat)$('again').click();return}
    if(code==='Space'&&!e.repeat&&['brief','defeat'].includes(dialogKind)){e.preventDefault();startRun(false,true);return}
    if(code==='Space'&&dialogKind==='pause'&&!e.repeat&&!(e.target instanceof HTMLButtonElement)){
      e.preventDefault();resume()
    }
    if(code==='KeyM'&&!e.repeat){if(dialogKind==='pause')$('pausedMute').click();else setSound(!audioOn)}
    return;
  }
  if(code==='KeyM'||code==='KeyF'||code==='KeyP'){
    e.preventDefault();if(e.repeat)return;
    if(code==='KeyM')setSound(!audioOn);
    if(code==='KeyF')toggleFull();
    if(code==='KeyP')snap();
    return;
  }
  if(flying==='home'){
    if(code==='Space'||code==='Enter'){
      if(code==='Enter'&&e.target instanceof HTMLButtonElement)return;
      e.preventDefault();if(!e.repeat)openTrial();
    }else if(['ArrowLeft','ArrowRight','Digit1','Digit2','Digit3'].includes(code)){
      e.preventDefault();let i=(chapter+(code==='ArrowLeft'?2:1))%3;
      if(code.startsWith('Digit'))i=+code.at(-1)-1;selectScene(i);
    }
    return;
  }
  if(!playing()||paused)return;
  if(code==='Escape'||code==='KeyH'){
    e.preventDefault();if(e.repeat)return;
    if(code==='KeyH'&&roam)toggleClean();
    if(code==='Escape'){if(photoMode)toggleClean(false);else pauseRun()}
    return;
  }
  if(roam)return;
  if(trial&&code==='KeyE'){e.preventDefault();if(!e.repeat)trialGuard();return}
  if(/^(Arrow(Left|Right|Up|Down)|Key[ASWD]|Space|ShiftLeft|ShiftRight)$/.test(code)){
    e.preventDefault();
    if(e.repeat)return;
    if(code!=='Space'&&!code.startsWith('Shift')&&input!=='keys'){
      input='keys';targetX=px;targetY=py;
      $('pointerGuide').classList.remove('on');
    }
    keyset.add(code);
  }
});
window.addEventListener('keyup',e=>{keyset.delete(e.code)});
window.addEventListener('blur',()=>{
  clearCommands();
  if(playing()&&!paused&&flying!=='finish')pauseRun();
});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
    if(playing()&&!paused)pauseRun();
    stopReplay();
  }
  last=performance.now();focusAudio();
});
document.addEventListener('fullscreenchange',fullChanged);
document.addEventListener('webkitfullscreenchange',fullChanged);
window.addEventListener('resize',resizeAll);
canvas.addEventListener('webglcontextlost',e=>{
  e.preventDefault();if(playing()&&!paused)pauseRun();onFail(new Error('画面暂时中断，正在恢复…'));
});
canvas.addEventListener('webglcontextrestored',()=>{
  try{
    frames=[];banks=[];porticoBank=null;
    for(let g of [solid,glow,silk,mist,waterVeil]){g.vao=g.buffer=null;g.alloc=0}
    initGL(images);resize(true);buildWorld();inhabitants();ok=true;
    if(flying==='home')stateChanged();
    body.classList.remove('loading');renderFrame(0);last=performance.now();
  }catch(e){onFail(e)}
});
function openPanel(type,html){
  stopReplay();
  dialogKind=type;panel.dataset.view=type;
  $('contents').innerHTML=html;
  $('dismiss').setAttribute('aria-label',['result','defeat','stranded','draft'].includes(type)?'回到首页':type==='pause'?'继续飞行':'关闭');
  if(!panel.open)panel.showModal();
  panel.scrollTop=0;
  const auto=panel.querySelector('[autofocus]');
  if(auto)auto.focus({preventScroll:true});else $('dismiss').focus({preventScroll:true});
}
function closePanel(){
  stopReplay();dialogKind='';panel.close();
}
function leaveDialog(){
  if(movieActive){abortVideo=true;return}
  if(dialogKind==='result')goHome();
  else if(dialogKind==='draft'||dialogKind==='stranded')endVoyage();
  else if(dialogKind==='pause')resume();
  else if(dialogKind==='defeat')goHome();
  else if(dialogKind==='routeCode')openVoyage();
  else closePanel();
}
const primaryButton=(id,icon,txt,extra='')=>`<button id="${id}" class="primary" ${extra}><span class="ins">${icons(icon)}<strong>${txt}</strong></span></button>`;
const btn=(id,icon,label,extra='')=>`<button class="soft" id="${id}" ${extra}>${icons(icon)}<span>${label}</span></button>`;
const head=(small,title)=>`<header><div class="eyebrow"><i></i>${small}<i></i></div><h2 id="modalTitle">${title}</h2></header>`;
function showHelp(){
  const touch=touchDevice||mobile;
  openPanel('guide',`${head('FLIGHT GUIDE','飞行指南')}
  <div class="how">
   <article>${icons('crane')}<section><h3>让纸鹤跟上你</h3><p>${touch?'单指滑动控制方向，按住左下角加速。试炼和远征时，双击持续加速，轻点一次取消。':'移动鼠标、按方向键或 WASD 控制方向。按住空格加速，按 Esc 暂停。'}</p></section></article>
   <article>${icons('shield')}<section><h3>躲机关，反弹龙珠</h3><p>${touch?'点右下角的御风盾':'按 E 或鼠标右键开盾'}。撞击前的最后一瞬开盾会重置冷却。龙息穿盾，立刻移出红圈。青玉环可修复纸鹤。</p></section></article>
   <article>${icons('ring')}<section><h3>试炼争星，远征争秒</h3><p>三条航线各有一场试炼，首次过关可解锁新纸鹤。无尽远征中，穿环和沙漏能延长倒计时，每过一境选一项加持。</p></section></article>
   <article>${icons('note')}<section><h3>带一首曲子回家</h3><p>经典飞行中，穿环得 100 分，正中环心得 180 分。飞到终点可保存旋律，选「随风漫游」可自动飞行和拍照。</p></section></article>
  </div>
  <aside class="options">
    <span>画质</span><div class="choice">${['自动','高清','流畅'].map((v,i)=>`<button data-quality="${i}" aria-pressed="${i===chosenQuality}">${v}</button>`).join('')}</div>
    <button role="switch" id="motion" aria-checked="${reduceMotion}">减少动态效果<i></i></button>
  </aside>
  ${primaryButton('understood','crane','知道了','autofocus')}`);
  $('understood').onclick=closePanel;
  panel.querySelectorAll('[data-quality]').forEach((el,i)=>el.onclick=()=>{
    chosenQuality=i;lockView();writeStorage();
    panel.querySelectorAll('[data-quality]').forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
  });
  $('motion').onclick=()=>{reduceMotion=!reduceMotion;$('motion').setAttribute('aria-checked',reduceMotion);lockView();writeStorage()};
}
function pauseRun(){
  if(paused||!playing())return;
  paused=true;toggleClean(false);clearCommands();focusAudio();
  const msg=roam?'随风漫游':trial?.voyage?'远征第 '+voyage.stage+' 境':`穿环 <b>${hits} / ${route.length}</b>`;
  openPanel('pause',`${head('PAUSED','风中小憩')}
    <div class="pauseInfo"><b>${theme.name}</b><i></i>${msg}</div>
    <div class="pauseTrack"><i style="width:${clamp(gameZ/flightLength)*100}%"></i>${icons('crane')}</div>
    <p>${trial?pauseTrialText():roam?'自动飞行中，随时可以拍照留念。':touchDevice?'单指滑动控制方向，按住加速。':'移动鼠标或按方向键控制方向，按住空格加速。'}</p>
    ${trial?.echo?echoSwitch(trial.echo):''}
    ${primaryButton('resume','play','继续飞行','autofocus')}
    <div class="pauseActions">${btn('restart','loop','重新起飞')}${btn('quit','home','返回首页')}</div>
    <div class="pauseFoot"><button id="pausedShot">${icons('cam')} 保存画面</button><button id="pausedMute">${icons(audioOn?'sound':'mute')} ${audioOn?'关闭声音':'开启声音'}</button></div>`);
  $('resume').onclick=resume;
  $('restart').onclick=()=>startRun(roam,!!trial);
  $('quit').onclick=()=>goHome();
  if(trial?.voyage)voyagePause();
  if(trial?.echo)bindEcho();
  $('pausedShot').onclick=snap;
  $('pausedMute').onclick=()=>{setSound(!audioOn);$('pausedMute').innerHTML=icons(audioOn?'sound':'mute')+(audioOn?' 关闭声音':' 开启声音');focusAudio()};
}
function resume(){
  if(!paused)return;
  closePanel();paused=false;clearCommands();focusAudio();
  if(audioOn&&ac?.state==='suspended')ac.resume().catch(()=>{});
  last=performance.now();
}
function songWave(run){
  const notes=run.events.map((e,i)=>{
    const h=14+(e.n-56)*2.14;
    return `<i class="${e.q===0?'blank':e.q===2?'exact':'good'}" style="--level:${h}%"><b></b></i>`;
  }).join('');
  return `<div class="song" aria-label="航线音符">${notes}</div>`;
}
function attachMusic(run,source){
  const play=$('replay'),download=$('saveSong');
  if(!play||!download)return;
  if(run.track?.length&&movieCanRun()){
    download.insertAdjacentHTML('afterend',btn('clip','film','飞行短片'));
    const clip=$('clip');clip.onclick=()=>makeClip(run,clip);
  }
  const start=()=>{play.innerHTML=icons('play')+'<span>重听旋律</span>';play.setAttribute('aria-pressed','false')};
  const dots=Array.from(source.querySelectorAll('.song i'));
  const reset=()=>{start();dots.forEach(n=>n.classList.remove('playing','sounded'))};
  play.onclick=()=>{
    if(replayer){stopReplay();return}
    play.innerHTML=icons('pause')+'<span>停止播放</span>';play.setAttribute('aria-pressed','true');
    startReplay(run,i=>{
      dots[i-1]?.classList.remove('playing');dots[i]?.classList.add('playing','sounded');
    },reset);
  };
  download.onclick=async()=>{
    if(download.disabled)return;
    download.disabled=true;
    try{
      const buffer=await synthesize(run);
      saveDownload(encodeSong(buffer),'逐风 · '+chapters[run.idx].name+' · 飞行旋律.wav');
      download.innerHTML=icons('note')+'<span>已生成 WAV</span>';
    }catch(e){download.innerHTML=icons('note')+'<span>请更换浏览器</span>'}
    setTimeout(()=>{download.disabled=false;download.innerHTML=icons('note')+'<span>保存音乐</span>'},2214);
  };
}
function formatDate(ms){
  const d=new Date(ms);
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('.');
}
function memento(run,shot){
  const c=document.createElement('canvas');
  const vertical=shot.height>shot.width,w=c.width=vertical?1400:2240,h=c.height=vertical?2220:1520;
  const ctx=c.getContext('2d',{alpha:false}),meta=chapters[run.idx];
  const bg=ctx.createLinearGradient(0,0,w,h);
  bg.addColorStop(0,'#fff8e6');bg.addColorStop(.45,'#fffaeb');bg.addColorStop(1,'#f5e8c9');
  ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
  ctx.strokeStyle='#b0945d';ctx.lineWidth=2;ctx.strokeRect(27,27,w-54,h-54);
  ctx.strokeStyle='#c9b788';ctx.lineWidth=1;ctx.strokeRect(32,32,w-64,h-64);
  const iw=w-116,ih=h-(vertical?498:380);
  const scale=max(iw/shot.width,ih/shot.height);
  ctx.save();ctx.beginPath();ctx.rect(58,58,iw,ih);ctx.clip();
  ctx.drawImage(shot,58+(iw-shot.width*scale)*.5,58+(ih-shot.height*scale)*.5,shot.width*scale,shot.height*scale);
  const vignette=ctx.createLinearGradient(0,58,0,58+ih);
  vignette.addColorStop(0,'rgba(3,24,48,.29)');vignette.addColorStop(.28,'rgba(3,24,48,0)');
  vignette.addColorStop(.64,'rgba(3,24,48,0)');vignette.addColorStop(1,'rgba(3,24,48,.35)');
  ctx.fillStyle=vignette;ctx.fillRect(58,58,iw,ih);ctx.restore();
  const txt=(s,x,y,font,col,align='left',spacing=0)=>{
    ctx.textAlign=align;ctx.fillStyle=col;ctx.font=font;
    if('letterSpacing' in ctx)ctx.letterSpacing=spacing+'px';
    ctx.fillText(s,x,y);
  };
  const ink='#193449',brown='#946231',red='#c4482e',paper='#fff6e2';
  const serif='"Noto Serif SC","Songti SC","SimSun",serif';
  txt('逐风',105,159,'bold 57px '+serif,paper,'left',12);
  txt('W I N D B O R N E',107,196,'25px Georgia',paper,'left',2);
  txt('NO.  '+meta.code,w-110,156,'37px Georgia',paper,'right',4);
  if(run.voyage){
    const v=run.voyage;
    txt('无尽远征',108,ih+160,'bold 78px '+serif,ink,'left',12);
    txt('第 '+v.stage+' 境  ·  '+meta.name+'      '+v.score+' 分',112,ih+221,'bold 38px Georgia,'+serif,brown,'left',3);
    txt('航程 '+v.distance+' 米    穿环 '+v.rings+'    格挡 '+v.returns+'    沙漏 '+v.gems,114,ih+283,'32px '+serif,ink,'left',2);
    const x=vertical?112:1050,y=vertical?ih+386:ih+177;
    txt('航路码',x,y,'bold 42px '+serif,red,'left',6);
    txt(v.code,x+199,y+4,'bold 63px Georgia',ink,'left',10);
    txt('在「无尽远征」中输入此码，挑战同一航路。',x,y+58,'30px '+serif,brown,'left',2);
    txt(formatDate(run.time),w-115,ih+150,'34px Georgia',brown,'right',4);
    return c;
  }
  txt(run.trial?trialNames[run.idx]:meta.name,112,ih+163,'bold 87px '+serif,ink,'left',16);
  txt(run.trial?meta.name+'  ·  '+trialModes[+run.trial.hard]+'  ·  '+run.trial.badges.filter(Boolean).length+' 星':meta.en.toUpperCase(),115,ih+223,'34px Georgia,'+serif,brown,'left',6);
  const sub=run.roam?'随风漫游':(run.score+' 分     '+run.hits+' / '+run.events.length+' 风环     '+run.combo+' 连穿');
  txt(sub,114,ih+279,'32px '+serif,ink,'left',3);
  const lx=vertical?116:904,ly=ih+(vertical?372:189),lw=w-lx-110;
  const line=(x,y,x1,y1,c,d)=>{ctx.lineWidth=d;ctx.strokeStyle=c;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x1,y1);ctx.stroke()};
  for(let i=0;i<5;i++)line(lx,ly-47+i*21,lx+lw,ly-47+i*21,'#bda77a',1.5);
  let prev;
  run.events.forEach((s,i)=>{
    const x=lx+22+(lw-44)*i/(run.events.length-1),y=ly-10-(s.n-70)*3.6;
    if(prev&&s.q>0)line(prev[0],prev[1],x,y,ink,2.7);
    ctx.save();ctx.translate(x,y);ctx.rotate(PI/4);
    if(s.q){
      ctx.fillStyle=s.q===2?red:ink;ctx.fillRect(-8,-8,16,16);
      if(s.q===2){ctx.fillStyle=paper;ctx.fillRect(-3,-3,6,6)}
    }else{ctx.strokeStyle='#a38a65';ctx.lineWidth=2;ctx.strokeRect(-5,-5,10,10)}
    ctx.restore();
    prev=s.q?[x,y]:null;
  });
  txt(formatDate(run.time),w-115,vertical?ih+161:ih+279,'34px Georgia',brown,'right',4);
  if(!vertical)txt(meta.line,lx,ih+279,'32px '+serif,ink,'left',4);
  return c;
}
function titleOf(run){
  if(run.roam)return '云游归来';
  if(!run.hits)return '平安抵达';
  if(run.perfect===run.events.length)return '风神入画';
  if(run.hits===run.events.length)return '一路和鸣';
  if(run.hits>=run.events.length*.655)return '乘风而归';
  return '越过云海';
}
function newBrief(run){
  return `<div class="stats">
    <div><strong>${run.hits}<small> / ${run.events.length}</small></strong><span>穿过风环</span></div>
    <div><strong>${run.perfect}</strong><span>正中环心</span></div>
    <div><strong>${run.combo}</strong><span>最高连穿</span></div>
  </div>`;
}
function landed(){
  if(flying==='end')return;
  flying='end';stateChanged();toggleClean(false);clearCommands();
  sampleFlight(true);
  const run={idx:chapter,origin:recordOrigin,track:traces,events:records.slice(),score,combo:maxCombo,hits,perfect,time:Date.now(),roam,skin:flightSkin};
  if(trial?.voyage){clearSector(run);return}
  if(trial){run.trial=trialRecord();victoryTrial(run);return}
  const old=book.find(x=>x.idx===chapter);
  const best=!roam&&(!old||old.score<score);
  if(best){
    book=book.filter(x=>x.idx!==chapter);book.push(run);$('progressPin').classList.add('new');
  }
  const found=best&&!secret&&book.length===3&&book.every(x=>x.hits>0);
  if(found)secret=true;
  writeStorage();
  const shot=currentShot||(()=>{renderFrame(0);return grabFrame()})();
  const sub=roam?'随风漫游':best?saveOn?'航线新纪录':'本次新纪录':`最佳 ${old.score} 分`;
  const footer=found?'三条航线已集齐，飞行手记中多了一封信。':!roam&&!saveOn?'本机限制存储，请在离开前保存作品。':''; 
  openPanel('result',`
    <div class="souvenir"><canvas id="resultImage" aria-label="航线留影"></canvas><div class="veil"></div>
      <div class="stamp"><span>${theme.name}</span>${theme.en.toUpperCase()}</div>
      <button id="postcard" class="soft">${icons('cam')}保存明信片</button>
    </div>
    <div class="resultText">
      <div class="resultHeading">
        <h2 id="modalTitle">${titleOf(run)}</h2>
        <p>${roam?theme.line:`<em>${score}</em> 分`}</p>
        <span>${sub}</span>
      </div>
      ${roam?'':newBrief(run)}
      ${songWave(run)}
      <div class="songBtns">${btn('replay','play','重听旋律','aria-pressed="false"')}${btn('saveSong','note','保存音乐')}</div>
      ${footer?`<p class="footerMsg">${footer}</p>`:''}
      <div class="nextSteps">${btn('toMenu','home','首页')}${btn('again','loop','再飞一次')}${primaryButton('nextScene','arrow','下一航线','autofocus')}</div>
    </div>`);
  const image=$('resultImage');
  image.width=shot.width;image.height=shot.height;image.getContext('2d').drawImage(shot,0,0);
  $('postcard').onclick=()=>exportCanvas(memento(run,shot),'逐风 · '+theme.name+' · 飞行明信片');
  attachMusic(run,$('contents'));
  $('toMenu').onclick=()=>goHome();
  $('again').onclick=()=>startRun(roam);
  $('nextScene').onclick=()=>{const n=(chapter+1)%3;goHome(n);startRun(run.roam)};
}
function showBook(){
  $('progressPin').classList.remove('new');
  openPanel('book',`${head('FLIGHT LOG','飞行手记')}
  ${bookNav(false)}
  <p class="logText">${saveOn?'每条航线珍藏得分最高的一次飞行。':'本机限制存储，记录仅在当前页面保留。'}</p>
  <div class="logs">${chapters.map((c,i)=>{
    const run=book.find(x=>x.idx===i);
    return `<button class="logEntry location" data-route="${i}" aria-label="${run?'查看':'前往'}${c.name}"><span class="art"></span><span class="logName">${c.name}<small>${run?formatDate(run.time):'未记录'}</small></span>
      <span class="logScore">${run?`<b>${run.score}</b> 分<small>风环 ${run.hits} / ${run.events.length}</small>`:'去飞行'}</span>${icons('next')}</button>`;
  }).join('')}</div>
  ${secret?`<button id="letter" class="letter">${icons('leaf')} 一封风的来信 ${icons('next')}</button>`:`<p class="logSub">三条航线各穿过至少一个风环并抵达终点，收一封风的来信。</p>`}`);
  $('logTrials').onclick=showTrialBook;
  panel.querySelectorAll('.logEntry').forEach((el,i)=>el.onclick=()=>{
    const b=book.find(x=>x.idx===i);
    if(b)showLog(b);else{closePanel();selectScene(i)}
  });
  if(secret)$('letter').onclick=()=>{
    uiNote(1);
    openPanel('letter',`${head('TO THE PILOT','风的来信')}
      <div class="letterPaper"><p>致折纸鹤的人，</p><p>你说，想看一件能拿第一的作品。</p><p>我想了很久，折了一只纸鹤。它学会了翻过山门，记住了你穿过每一阵风的声音。</p><p>等它飞回来，纸上多了一道折痕。摊开一看，正好是一个「一」。</p><p class="sign">陪你飞过云海的<br>Codex</p></div>
      ${btn('backLog','book','返回手记')}`);
    $('backLog').onclick=showBook;
  };
}
function showLog(run){
  const c=chapters[run.idx];
  openPanel('record',`${head('BEST FLIGHT · '+formatDate(run.time),c.name)}
    <h3 class="journalBest">${run.score} 分</h3>${newBrief(run)}${songWave(run)}
    <div class="songBtns">${btn('replay','play','重听旋律','aria-pressed="false"')}${btn('saveSong','note','保存音乐')}</div>
    <div class="nextSteps">${btn('backLog','book','返回手记')}${primaryButton('fromLog','crane','再次起飞')}</div>`);
  attachMusic(run,$('contents'));
  $('backLog').onclick=showBook;
  $('fromLog').onclick=()=>{goHome(run.idx);startRun(false)};
}
begin().catch(e=>{console.error(e);onFail(e)});

