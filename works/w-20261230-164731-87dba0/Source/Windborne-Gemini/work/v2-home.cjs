const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),path=require('node:path'),fs=require('node:fs');
async function home(){
 const browser=await chromium.launch({executablePath:require('./browser-path.cjs')(false),headless:true,args:['--disable-background-networking','--no-default-browser-check']});
 try{
  const page=await browser.newPage({offline:true,viewport:{width:+process.argv[3]||1600,height:+process.argv[4]||900},hasTouch:process.argv.includes('touch')});
  page.on("pageerror",e=>console.error(e.stack.slice(0,1200)));
  page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,1200))});
  await page.goto(pathToFileURL(path.resolve(process.argv[2]||'run.html')).toString());
  await page.waitForFunction(()=>window.ready,null,{timeout:7000});
  await page.waitForTimeout(550);
  await page.evaluate(()=>{cancelAnimationFrame(raf);clock=.61;body.classList.add('motionOff');setSound(false);renderFrame(0)});
  const shot=async name=>{await page.waitForTimeout(106);await page.screenshot({path:'v2-'+(process.argv[5]||'desk')+'-'+name+'.jpg',quality:95})};
  await shot('menu');await page.click('#forge');
  for(let i=0;i<4;i++){
    await page.evaluate(i=>{chooseSkin(i);clock=.61;turntable.yaw=[.95,-.27,-1,1.56][i];renderFrame(0)},i);
    await shot('skin'+i);
  }
  await page.click('#exitStudio');await page.evaluate(()=>{renderFrame(0);openTrial()});
  await shot('brief');await page.click('[data-hard="1"]');await shot('hard');
  console.log(await page.evaluate(()=>[innerWidth,innerHeight,gl.getError(),solid.n/30,panel.scrollHeight,panel.clientHeight]));
 }finally{await browser.close()}
}
home().catch(e=>{console.error(e);process.exitCode=1})
