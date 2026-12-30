const {chromium}=require("playwright"),{pathToFileURL}=require('node:url'),path=require('node:path'),fs=require('fs'),assert=require('node:assert/strict')
async function go(){
 const browser=await chromium.launch({executablePath:require('./browser-path.cjs')(false),headless:true,args:['--disable-background-networking','--no-default-browser-check']})
 try{
 const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true,offline:true,acceptDownloads:true});
 const page=await ctx.newPage(),cdp=await ctx.newCDPSession(page),errors=[];
 page.on('pageerror',e=>errors.push(e.stack.slice(0,600)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,1200))})
 const touch=async(type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y,id])=>({x,y,id,force:.83}))});
 await page.goto(pathToFileURL(path.resolve(process.argv[2]||"run.html")).toString());
 await page.waitForFunction(()=>window.ready);await page.waitForTimeout(460);
 await page.tap('.location[data-route="2"]');await page.waitForFunction(()=>chapter===2&&!changing);
 await page.tap('#start');await page.waitForFunction(()=>flying==='play');
 let res=await page.evaluate(()=>[mobile,touchDevice,W,H]);console.log('mobile',res);assert(res[1]);
 const gates=await page.evaluate(()=>route.map(x=>[x.x,x.y]));
 const accel=await page.locator('#surge').boundingBox();
 const boost=[accel.x+accel.width*.5,accel.y+accel.height*.5,2];
 let skip=false,zero=0;
 for(let i=0;i<gates.length;i++){
    if(i===5){
      await page.tap('#pauseGame'); await page.waitForSelector('#resume');
      const before=await page.evaluate(()=>gameZ);
      await page.waitForTimeout(532);
      assert.equal(before,await page.evaluate(()=>gameZ));
      await page.screenshot({path:'touch-pause.jpg',quality:92});
      await page.tap('#resume');
    }
    const from=await page.evaluate(()=>[px,py]),to=gates[i];
    const start=[210,380,1];
    await touch('touchStart',[start]);
    const gas=i>=1&&i<=5;
    if(gas)await touch('touchStart',[start,boost]);
    const xDist=(to[0]-from[0])*117/10.1,yDist=-(to[1]-from[1])*185.68/5.68;
    for(let k=1;k<=5;k++){
      const cur=[start[0]+k/5*xDist,start[1]+k/5*yDist,1];
      await touch('touchMove',gas?[cur,boost]:[cur])
    }
    if(i%6===0||i===3){
      await page.waitForFunction(()=>route[nextGate]?.d-gameZ<21||flying==='end');
      await page.screenshot({path:'touch-'+i+'.jpg',quality:91});
    }
    await page.waitForFunction(n=>nextGate>n,i,{timeout:14000});
    let st=await page.evaluate(()=>[hits,perfect,+boost.toFixed(2),Math.round(gameZ),W,H,input,gl.getError()]);
    if(!gas&&st[0]===i+1)zero++;
    console.log('gate',i+1,JSON.stringify(st));
    assert(st[7]===0);
    if(gas)assert(st[2]>.82);
    await touch('touchEnd',[]);
 }
 await page.waitForSelector('#postcard');await page.waitForTimeout(522);
 const score=await page.evaluate(()=>[hits,perfect,route.length,window.innerWidth,innerHeight]);
 console.log('finish',score,'errors',errors);
 await page.screenshot({path:'touch-finish.jpg',quality:92});
 assert(score[0]===score[2]);assert.equal(errors.length,0);
 const saved=page.waitForEvent('download');
 await page.tap('#postcard');const picture=await saved;await picture.saveAs('touch-postcard.png');
 await page.tap('#nextScene');await page.waitForFunction(()=>flying==='play');
 assert.equal(await page.evaluate(()=>chapter),0);
 await page.tap('#pauseGame');await page.tap('#quit');
 await page.tap('#relax');await page.waitForSelector('#hiddenUI');
 await page.tap('#hiddenUI');assert(await page.evaluate(()=>photoMode));
 await page.touchscreen.tap(107,280);
 assert.equal(await page.evaluate(()=>photoMode),false);
 await page.setViewportSize({width:844,height:390});
 await page.waitForTimeout(450);
 await page.screenshot({path:'touch-rotate.jpg',quality:92});
 console.log('orientation, auto hide, restore, next route passed.',await page.evaluate(()=>[W,H,roam,gl.getError()]));
 }finally{await browser.close()}
}
go().catch(e=>{console.error(e);process.exitCode=1})
