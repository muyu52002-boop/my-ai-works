const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),path=require('node:path'),assert=require('node:assert/strict');
async function main(){
 const browser=await chromium.launch({executablePath:require('./browser-path.cjs')(false),headless:true,args:['--disable-background-networking','--no-default-browser-check']});
 let expect;
 try{
  for(const [width,height] of [[1440,810],[390,844],[844,390]]){
    const touch=width<1000;
    const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,isMobile:touch,hasTouch:touch,offline:true,acceptDownloads:true});
    const errors=[],net=[];page.on('pageerror',e=>errors.push(e.stack.slice(0,460)));page.on('request',r=>{if(/^https?:/.test(r.url()))net.push(r.url())});
    const click=async id=>page.locator('#'+id).click({timeout:3200});
    const shot=async tag=>{await page.waitForTimeout(174);await page.screenshot({path:'code-'+width+'-'+tag+'.jpg',quality:94})};
    const ready=async()=>{await page.waitForFunction(()=>window.ready);await page.waitForTimeout(401);await page.evaluate(()=>{cancelAnimationFrame(raf);setSound(false,false);body.classList.add('motionOff');renderFrame(0)})};
    await page.goto(pathToFileURL(path.resolve(process.argv[2]||'run.html')).toString());await ready();
    await click('expedition');await shot('start');await click('chooseCode');await shot('field');
    await page.fill('#courseInput','553 INVALID');
    await click('codeStart');assert.equal(await page.evaluate(()=>dialogKind),'routeCode');
    await page.fill('#courseInput','１-２６１０９５６');await page.keyboard.press('Enter');
    const sig=()=>page.evaluate(()=>JSON.stringify([chapter,journeyCode(voyage),route.map(g=>[g.x,g.y,g.d]),trial.hazards.map(h=>[h.i,h.d,h.type]),trial.hourglasses,trial.timer]));
    const now=await sig();if(!expect)expect=now;else assert.equal(now,expect);
    assert.equal(JSON.parse(now)[1],'12610956');
    await page.evaluate(()=>{for(let i=0;i<220;i++)simulate(.01);renderFrame(.016);pauseRun()});
    await click('quit');await page.reload();await ready();
    await click('expedition');await click('leavePort');assert.equal(await sig(),expect);
    await page.evaluate(()=>{for(let i=0;i<210;i++)simulate(.01);renderFrame(.016);pauseRun()});
    await click('quit');await click('expedition');await click('chooseCode');await page.fill('#courseInput','30000418');
    await click('codeStart');assert.equal(await page.evaluate(()=>journeyCode(storedVoyage)),'12610956');
    await click('codeStart');assert.equal(await page.evaluate(()=>journeyCode(storedVoyage)),'30000418');
    await page.evaluate(()=>{let i=0;while(playing()&&i++<6400){simulate(.01);if(!(i%40)){renderFrame(.03);if(nextGate===2&&!currentShot)currentShot=grabFrame()}}});
    assert.equal(await page.evaluate(()=>dialogKind),'stranded');
    await shot('lost');const dl=page.waitForEvent('download',{timeout:5400});await click('saveReport');const d=await dl;
    await d.saveAs(path.resolve('report-'+width+'.png'));
    assert.ok(d.suggestedFilename().includes('30000418'));
    await click('samePath');assert.equal(await page.evaluate(()=>journeyCode(voyage)),'30000418');
    assert.equal(await page.evaluate(()=>gl.getError()),0);assert.equal(errors.length,0);assert.equal(net.length,0);
    console.log(width,'valid, invalid, reload, overwrite, re-run, export, network, WebGL and deterministic layout OK');await page.close();
  }
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
