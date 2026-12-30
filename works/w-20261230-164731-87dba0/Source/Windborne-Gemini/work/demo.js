let pics,filmViewport=null;
async function init(){
  gl=canvas.getContext("webgl2",{alpha:false,antialias:false,preserveDrawingBuffer:false,powerPreference:"high-performance"});
  if(!gl)throw Error('请用支持 WebGL 2 的浏览器打开');
  pics=await Promise.all(dataImages.map(async s=>{const im=new Image();im.src=s;await im.decode();return im;}));
  initGL(pics);
  resize(true);
  change(0);
  window.addEventListener('resize',()=>{resize();render()});
  window.ready=true; document.body.classList.remove('loading'); if($('boot'))$('boot').remove()
  render();
}
function change(idx){
  chapter=idx;theme=chapters[idx];document.body.dataset.theme=idx;document.querySelectorAll('.location').forEach((el,i)=>el.setAttribute('aria-pressed',i===idx));spawnSky();
  if(typeof buildWorld==="function") buildWorld();inhabitants();
}
function pose(){
  camera.set([0,0,0],-.04,0,0,mobile?60:49,aspect);
  birdPose={pos:camera.at(mobile?.52:.637,mobile?.487:.478,8.14), yaw:1.047,pitch:.137,roll:-.594,size:mobile?min(aspect*1.54,.86):min(1.04,aspect*.77)};
}
function render(){
  if(playing())updateCamera(.015);else pose();solid.reset();glow.reset();mist.reset();silk.reset();
  beginRender();
  if(typeof paintLand==="function") paintLand();
  drawClouds();aliveWorld();winds();
  crane(clock,sceneMix);paintRoute(.015);
  endRender();
}
function test(t=1.8,n=0,cb){
  clock=t;
  if(chapter!==n)change(n);
  if(cb)cb();
  render();
}
function fly(d,n=0,x=0,y=0,turn=0,tip=.067){
   document.body.dataset.state='play';
   $('home')?.setAttribute('hidden','');
   $('tools')?.setAttribute('hidden','');
   $('shade')?.setAttribute('hidden','');
   change(n);restartFlight(false);flying='play';sceneMix=0;
   gameZ=d;clock=5.2+d/20;px=camX=x;py=camY=y;steer=turn;bank=-.73*turn;nose=tip;nextGate=route.filter(r=>r.d<gameZ).length;
   render()
}
init().catch(e=>{document.body.innerHTML=e.stack;console.error(e.stack)})
