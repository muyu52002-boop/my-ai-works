const {chromium}=require("playwright"),{pathToFileURL}=require('node:url'),path=require("node:path"),assert=require('node:assert/strict');
const file=process.argv[2]||'run.html',prefix=process.argv[3]||'exp',touch=process.argv.includes('touch'),edge=process.argv.includes('edge');
async function main(){
 const browser=await chromium.launch({executablePath:require('./browser-path.cjs')(edge),headless:true,args:['--disable-background-networking','--no-default-browser-check']});
 try{
   const page=await browser.newPage({offline:true,viewport:{width:+process.argv[4]||1320,height:+process.argv[5]||743},isMobile:touch,hasTouch:touch});
   const err=[],net=[];page.on('pageerror',e=>{console.error(e.stack.slice(0,850));err.push(e.message)});page.on('console',m=>{if(m.type()==='error')err.push(m.text().slice(0,470))});page.on('request',r=>{if(/^https?:/.test(r.url()))net.push(r.url())});
   const click=q=>page.locator(q).first().click({timeout:3500}),shot=async n=>{await page.waitForTimeout(63);await page.screenshot({path:prefix+'-'+n+'.jpg',quality:94})};
   const ready=async()=>{await page.waitForFunction(()=>window.ready,null,{timeout:6200});await page.waitForTimeout(442);await page.evaluate(()=>{cancelAnimationFrame(raf);body.classList.add('motionOff');setSound(false,false);clock=0;renderFrame(0)})};
   const check=async expr=>assert.ok(await page.evaluate(expr),expr);
   await page.goto(pathToFileURL(path.resolve(file)).toString());await ready();
   await click('#expedition');await shot('brief');
   await page.evaluate(()=>{Math.random=()=>.2610957});await click('#leavePort');
   const sig=async()=>page.evaluate(()=>JSON.stringify([voyage.seed,route.map(g=>[g.x,g.y,g.d]),trial.hazards.map(h=>[h.i,h.d,h.type]),trial.timer]));
   let data=await sig();console.log('start',data.slice(0,70));
   await page.evaluate(()=>{for(let i=0;i<277;i++)simulate(.01);renderFrame(.035);drawMeter()});
   await page.keyboard.press('Escape');await shot('pause');await click('#restart');assert.equal(await sig(),data);
   await page.evaluate(()=>{for(let i=0;i<294;i++)simulate(.01);renderFrame(.035);drawMeter()});
   await page.keyboard.press('Escape');await click('#quit');
   await check('flying==="home"&&!voyage&&storedVoyage.stage===1');
   await page.reload();await ready();await click('#expedition');await shot('resume');await click('#leavePort');
   assert.equal(await sig(),data);console.log('reload matches original sector');
   const fly=async(stop=-1,drive=true)=>page.evaluate(({stop,drive})=>{
    let j=0;
    while(playing()&&j++<13000&&(stop<0||gameZ<stop)){
      if(drive){
        const a=trial,h=a.hazards[a.next],g=route[nextGate];
        const item=a.hourglasses.find(q=>!q.used);
        if(g){
          const p=g.alt&&a.hp<a.maxHp?g.alt:g;
          targetX=p.x;targetY=p.y;
          if(h&&h.d<g.d){
            const dt=(h.d-gameZ)/Math.max(velocity,1);
            if(h.split){
              if(a.guardCD<=dt){targetX=h.orbX;targetY=h.orbY;}
              else{targetX=-h.side*6.6;targetY=h.orbY;}
            }else if(h.type==='wall'){
              if(h.vertical)targetX=obstaclePose(h,flyingTime+dt);else targetY=obstaclePose(h,flyingTime+dt);
            }else if(h.type==='mine'||h.type==='storm'){targetX=h.x;targetY=h.y}
            if(h.split){if(dt<.111&&splitZone(h,px,py)==='orb')trialGuard();}
            else if(dt<.111&&(h.type==='pearl'||clearance(h,px,py,flyingTime+dt)<.12))trialGuard();
          }else if(item&&item.d<g.d){targetX=item.x;targetY=item.y}
        }
        pressedBoost=true;
      }
      simulate(1/120);
      if(!(j%16)&&playing()){updateCamera(1/8);if(j%240===0)renderFrame(.1)}
    }
    if(playing()){renderFrame(.1);drawMeter()}
    return {flying,chapter,level:voyage.stage,score,build:voyage.build,hp:trial.hp,dmg:trial.damage,hits,perfect,haz:trial.hazards.length,timer:+trial.timer.toFixed(2),items:trial.crystals,kind:dialogKind,err:gl.getError(),reason:trial.reason};
   },{stop,drive});
   const rows=Number(process.env.SECTORS)||12;
   for(let i=1;i<=rows;i++){
     assert.equal(await page.evaluate(()=>voyage.stage),i);
     if(i<=4){
       const seen=await page.evaluate(()=>[trial.hourglasses[0]?.d-13,trial.hazards.find(h=>h.type==='mine')?.d-13]);
       for(const [k,d] of seen.entries())if(d>0){await fly(d);await shot(i+'-'+k)}
     }
     const result=await fly();console.log(i,result.kind,result.score,result.timer,result.hp,result.hits,result.perfect,result.items,result.reason);
     assert.equal(result.kind,'draft');assert.equal(result.err,0);
     if(i<=4||[7,10,18,22,26,28,30,33].includes(i))await shot(i+'-draft');
     if(i===4||i===20){
       const dl=page.waitForEvent('download',{timeout:5800});await click('#saveReport');await(await dl).saveAs(prefix+'-report'+i+'.png');
     }
     if(i===1||i===8){
       const before=await page.evaluate(()=>drawTalents());
       await click('#saveDraft');await page.reload();await ready();await click('#expedition');await click('#leavePort');
       assert.deepEqual(await page.evaluate(()=>drawTalents()),before);
       await check('dialogKind==="draft"&&storedVoyage.draft&&trial===null');
       console.log('resumed choice',before);
     }
     if(i>22&&await page.locator('.charm[data-id="13"]').count())await page.click('.charm[data-id="13"]');
     else if(i%2===0)await page.keyboard.press('Digit2');else await click('.charm');
     assert.equal(await page.evaluate(()=>flying),'launch');
   }
   data=await sig();
   const result=await fly(-1,false);console.log('stranded',result);assert.equal(result.kind,'stranded');
   await check('storedVoyage===null&&voyageBest.depth==='+rows);await shot('defeat');
   await click('#samePath');await check('voyage.stage===1&&voyage.total===0&&voyage.seed===2610956');
   await page.evaluate(()=>{for(let i=0;i<182;i++)simulate(.01);pauseRun()});
   await click('#quit');await click('#expedition');await click('#resetTrip');await check('storedVoyage!==null');await click('#resetTrip');
   await check('voyage.stage===1&&voyage.total===0');
   await fly(-1,false);await click('#toMenu');
   await check('voyage===null&&storedVoyage===null&&!trial&&flying==="home"&&voyageBest.depth==='+rows);
   console.log('errors',err,'network',net);assert.equal(err.length,0);assert.equal(net.length,0);
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
