const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),path=require('node:path'),assert=require('node:assert/strict');
async function main(){
 const browser=await chromium.launch({executablePath:require('./browser-path.cjs')(true),headless:true,args:['--disable-background-networking','--no-default-browser-check']});
 try{
  const file=process.argv[2]||'run.html',tag=process.argv[3]||'echo',touch=process.argv.includes('touch');
  const page=await browser.newPage({offline:true,viewport:touch?{width:390,height:844}:{width:1440,height:810},hasTouch:touch,isMobile:touch});
  const error=[];page.on('pageerror',e=>error.push(e.stack.slice(0,650)));
  const click=async q=>page.locator(q).first().click({timeout:4100});
  const shot=async n=>{await page.waitForTimeout(280);await page.screenshot({path:tag+'-'+n+'.jpg',quality:93})};
  const go=async()=>{await page.goto(pathToFileURL(path.resolve(file)).toString());await page.waitForFunction(()=>window.ready);await page.waitForTimeout(372);await page.evaluate(()=>{cancelAnimationFrame(raf);setSound(false,false);body.classList.add('motionOff');clock=0;renderFrame(0)})};
  await go();await click('#trialStart');await click('#embark');
  const travel=async(stop,sprint)=>page.evaluate(({stop,sprint})=>{
    const a=trial;
    while(playing()&&gameZ<stop){
      const g=route[nextGate],h=a.hazards[a.next];
      if(g){
        targetX=g.x;targetY=g.y;
        if(h&&h.d<g.d){
          const dt=hazardETA(h);
          if(h.type==='wall'){
            if(h.vertical)targetX=obstaclePose(h,flyingTime+dt);else targetY=obstaclePose(h,flyingTime+dt);
          }else if(dt<.116&&clearance(h,px,py,flyingTime+dt)<=.12)trialGuard();
        }
      }
      pressedBoost=nextGate>=sprint;
      simulate(1/120);
    }
    if(playing()){renderFrame(.03);drawMeter()}
    const e=trialBook['0-0']?.echo;
    return [flying,a.won,a.raceTime,e?.duration,e?.points?.length,e?.splits?.length,!!e&&validEcho(e,chapter),$('echoHud').hidden,$('echoTime').textContent,gl.getError(),localStorage.getItem(storageKey).length];
  },{stop,sprint});
  let r=await travel(3000,1);console.log('first',r);assert.ok(r[1]&&r[6]&&r[9]===0);assert.equal(r[5],18);
  const first=r[3];
  await shot('success');await click('#toMenu');await go();
  await click('#journal');assert.equal(await page.evaluate(()=>document.querySelector('#logTrials')?.getAttribute('aria-pressed')),'true');
  await click('.logEntry');await shot('brief');await click('#echoSwitch');
  assert.equal(await page.evaluate(()=>echoEnabled),false);await click('#embark');
  r=await travel(86,88);assert.equal(r[7],true);
  await page.keyboard.press('Escape');await shot('paused');await click('#echoSwitch');await click('#resume');
  r=await travel(96,88);assert.equal(r[7],false);await shot('live');console.log(r);
  r=await travel(141,88);await shot('live2');console.log(r);
  r=await travel(3000,88);assert.equal(r[3],first);await shot('second');console.log('slower',r);
  await click('#again');r=await travel(3000,0);console.log('faster',r);assert.ok(r[3]<first);assert.equal(r[1],true);
  await click('#toMenu');await go();await click('#trialStart');await click('[data-hard="1"]');
  assert.equal(await page.locator('#echoSwitch').count(),0);await click('[data-hard="0"]');assert.equal(await page.locator('#echoSwitch').count(),1);
  await click('#dismiss');await click('#start');await page.evaluate(()=>{for(let i=0;i<234;i++)simulate(.01);renderFrame(0)});assert.equal(await page.evaluate(()=>trial),null);console.log('errors',error);assert.equal(error.length,0);
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
