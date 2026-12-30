const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),path=require('node:path'),assert=require('node:assert/strict');
async function main(){
 const browser=await chromium.launch({executablePath:require('./browser-path.cjs')(false),headless:true,args:['--disable-background-networking','--no-default-browser-check']});
 try{
  for(const [width,height] of [[390,844],[844,390],[360,740]]){
    const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:2,isMobile:true,hasTouch:true,offline:true});
    const cdp=await page.context().newCDPSession(page),errors=[];page.on('pageerror',e=>errors.push(e.message));
    const send=(type,...ps)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:ps.map(([x,y,id])=>({x,y,id,force:.76}))});
    await page.goto(pathToFileURL(path.resolve(process.argv[2]||'run.html')).toString());await page.waitForFunction(()=>window.ready);await page.waitForTimeout(420);
    await page.evaluate(()=>{cancelAnimationFrame(raf);setSound(false,false);prepareScene(2);expert=true;startRun(false,true);for(let i=0;i<210;i++)simulate(.01);renderFrame(0);drawMeter()});
    const center=async(id,n)=>{const b=await page.locator('#'+id).boundingBox();return [b.x+b.width*.5,b.y+b.height*.5,n]};
    const move=[width*.5,height*.55,1],next=[width*.57,height*.492,1],gas=await center('surge',2),shield=await center('shield',3);
    await send('touchStart',move);await send('touchStart',move,gas);await send('touchMove',next,gas);
    const pre=await page.evaluate(()=>{
      while(hazardETA(trial.hazards[0])>.131)simulate(.008);
      renderFrame(.01);drawMeter();
      return [pressedBoost,boost,input,targetX,targetY,trial.hp,document.querySelector('#incoming span').textContent];
    });
    assert(pre[0]&&pre[1]>.82&&pre[2]==='drag'&&pre[3]>1&&pre[4]>1);assert.equal(pre[6],'现在弹反');
    await send('touchStart',next,gas,shield);
    const post=await page.evaluate(()=>{
       const guard=trial.guard;
       for(let i=0;i<29;i++)simulate(.008);
       renderFrame(.01);drawMeter();
       return [pressedBoost,boost,input,trial.counters,trial.blocks,trial.exact,trial.hp,guard,trial.guardCD,gl.getError()];
    });
    console.log({width,height,pre,post,errors});assert.deepEqual(post.slice(3,7),[1,1,1,2]);assert.equal(post[8],0);assert.equal(post[9],0);
    await send('touchEnd');assert.equal(await page.evaluate(()=>pressedBoost),false);
    await page.screenshot({path:'three-'+width+'.jpg',quality:94});assert.equal(errors.length,0);
    await page.close();
  }
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
