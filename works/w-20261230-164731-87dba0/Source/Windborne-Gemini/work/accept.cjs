const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const root=path.resolve(process.argv[2]||'../outputs/逐风.html');
const edge=process.argv.includes('edge'),thumb=process.argv.includes('thumb');
async function check(){
 const browser=await chromium.launch({executablePath:require('./browser-path.cjs')(edge),headless:true,args:['--disable-background-networking','--no-default-browser-check','--disable-component-update']});
 try{
  const page=await browser.newPage({offline:true,viewport:{width:1338,height:764},acceptDownloads:true});
  const errors=[],net=[],warning=[];
  page.on('pageerror',m=>errors.push(m.stack?.slice(0,500)));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500));if(m.type()==='warning'&&!m.text().match(/GPU stall|GL Driver Message/))warning.push(m.text().slice(0,250))});
  page.on('request',r=>{if(r.url().match(/^https?:/))net.push(r.url())});
  const ready=async()=>{await page.waitForFunction(()=>window.ready);await page.waitForTimeout(460)};
  const assertState=async expected=>{assert.ok(await page.evaluate(expected),expected)}
  const press=code=>page.keyboard.press(code),click=id=>page.click('#'+id,{timeout:3500});
  const screen=async name=>{await page.waitForTimeout(386);await page.screenshot({path:name+'.png'})};
  await page.goto(pathToFileURL(root).toString());await ready();
  console.log('scene initialized',await page.evaluate(()=>[W,H,detail,images.length,gl.getError()]));
  await assertState('chapter===0&&!movieActive&&audioOn&&flying==="home"');
  await press('m');await assertState('audioOn===false');
  await click('help');
  await page.click('[data-quality="2"]');await assertState('chosenQuality===2&&detail===0');
  await click('motion');await assertState('reduceMotion');
  await click('motion');await page.click('[data-quality="1"]');await assertState('chosenQuality===1&&detail===1&&!reduceMotion');
  await click('understood');
  await click('full');await page.waitForFunction(()=>document.fullscreenElement!==null,null,{timeout:3300});
  await press('f');await page.waitForFunction(()=>document.fullscreenElement===null);
  await click('journal');await assertState('dialogKind==="book"&&book.length===0');
  await page.click('.logEntry[data-route="1"]');await page.waitForFunction(()=>chapter===1);
  await page.keyboard.press('Digit3');await page.waitForFunction(()=>chapter===2);
  await page.keyboard.press('ArrowRight');await page.waitForFunction(()=>chapter===0);
  console.log('fullscreen, sound, settings, journal and keyboard routes passed');
  await click('start');await page.waitForFunction(()=>flying==='play');
  await page.keyboard.down('ArrowRight');await page.waitForTimeout(281);await page.keyboard.up('ArrowRight');
  await assertState('input==="keys"&&px>1.26');
  await page.keyboard.down('KeyW');await page.waitForTimeout(247);await page.keyboard.up('KeyW');
  await assertState('py>1.06');
  await press('Escape');await page.waitForFunction(()=>paused&&panel.open);
  await page.waitForTimeout(340);
  const snap=page.waitForEvent('download',{timeout:4600});
  await click('pausedShot');await(await snap).saveAs('acc-cam.png');
  await click('restart');await assertState('!paused&&flying==="launch"&&nextGate===0&&records.length===0');
  console.log('photo, key axes, pause and restart passed');
  const drive=async(auto,miss=false)=>page.evaluate(({auto,miss})=>{
   cancelAnimationFrame(raf);
   let i=0,seen=0,faces=0,mx=0;
   while(playing()&&i++<14000){
     const g=route[nextGate];
     if(g&&!auto){
       const quality=g.i%3;
       const s=g.x>0?-1:1;
       targetX=miss?10.1:g.x+(quality===1?.66*g.radius*s:quality===2?1.32*g.radius*s:0);
       targetY=miss?5.68:g.y;
     }
     simulate(1/120);
     if(i%12===0&&playing()){
       updateCamera(.1);
       const p=camera.project(birdPose.pos);
       mx=Math.max(mx,Math.max(Math.abs(p[0]-.5),Math.abs(p[1]-.5)));
       if(i%60===0){renderFrame(.1);faces++;if(!currentShot&&flying==='play')currentShot=grabFrame()}
     }
   }
   if(flying==='end')renderFrame(0);
   return {route:route.length,t:Math.round(flyingTime),frames:faces,hits,perfect,combo:maxCombo,score,book:book.length,total:records.length,unlock:secret,webgl:gl.getError(),peakOffset:mx,kind:dialogKind,memory:localStorage.getItem(storageKey)?.length};
  },{auto,miss});
  for(let i=0;i<3;i++){
    const data=await drive(false);
    console.log('stage',i,data);
    assert.equal(data.hits,Math.ceil(data.route*2/3));assert.equal(data.total,data.route);
    assert.equal(data.perfect,Math.ceil(data.route/3));assert.equal(data.combo,2);assert.equal(data.book,i+1);
    assert.equal(data.unlock,i===2);assert.equal(data.webgl,0);
    await page.waitForTimeout(380);
    if(i<2)await click('nextScene');
  }
  await screen('acc-win');
  const clip='#clip';
  await page.click(clip);await page.waitForSelector('.encode button',{timeout:5500});
  await page.click('.encode button');await page.waitForFunction(()=>!movieActive);
  await assertState('dialogKind==="result"&&flying==="end"&&!$("clip").disabled&&!$("again").disabled');
  console.log('cancel export and restore dialog passed');
  await click('again');const missed=await drive(false,true);
  assert.equal(missed.hits,0);assert.equal(missed.book,3);
  await assertState('book.find(x=>x.idx===2).score>score');
  await click('toMenu');await page.reload();await ready();await click('journal');
  await assertState('secret&&book.length===3&&!audioOn&&chosenQuality===1');
  await screen('acc-log');
  await click('letter');await screen('acc-secret');
  await assertState('dialogKind==="letter"');
  await click('backLog');await page.click('.logEntry[data-route="1"]');
  await assertState('dialogKind==="record"&&chapter===2');
  await click('replay');await page.waitForSelector('.song .playing',{timeout:6000});
  await assertState('audioOn&&ac.state==="running"');
  await click('replay');await assertState('!replayer');
  await screen('acc-track');
  console.log('failure path, best score retained, reload, hidden letter and replay passed');
  const mp4=page.waitForEvent('download',{timeout:40000});
  await click('clip');const dl=await mp4;await dl.saveAs('acc-film.mp4');
  await page.waitForFunction(()=>!movieActive);
  const mm=await page.evaluate(()=>[dialogKind,chapter,gl.getError(),document.querySelectorAll('button:disabled').length]);
  console.log('journal film',fs.statSync('acc-film.mp4').size,mm);assert.deepEqual(mm,['record',2,0,0]);
  await click('fromLog');await page.waitForFunction(()=>flying==='play');
  await assertState('chapter===1&&!paused&&!roam&&flying==="play"');
  await click('pauseGame');await click('quit');await click('relax');await page.waitForFunction(()=>flying==='play');
  await page.keyboard.press('h');await assertState('photoMode===true');
  await press('Escape');await assertState('!paused&&!photoMode');
  await press('m');const relax=await drive(true);
  await assertState('roam===true&&book.find(x=>x.idx===1).score<score');
  assert.equal(relax.perfect,relax.route);
  console.log('automatic flight finished and rankings unchanged');
  console.log('errors',errors,'net',net.length,'warnings',warning.slice(0,2));assert.equal(errors.length,0);assert.equal(net.length,0);
 }finally{await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
