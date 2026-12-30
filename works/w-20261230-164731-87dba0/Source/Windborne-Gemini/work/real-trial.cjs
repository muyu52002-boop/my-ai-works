const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const root=process.argv[2]||'run.html',c=Number(process.argv[3]),prefix=process.argv[4]||'test-real',edge=process.argv.includes('edge'),touch=process.argv.includes('touch'),hard=process.argv.includes('hard'),keys=process.argv.includes('keys'),film=process.argv.includes('film');
async function main(){
 const browser=await chromium.launch({executablePath:require('./browser-path.cjs')(edge),headless:true,args:['--disable-background-networking','--no-default-browser-check']});
 try{
  const wide=process.argv.includes('wide'),w=touch?(wide?844:393):1440,h=touch?(wide?390:852):810;
  const page=await browser.newPage({offline:true,viewport:{width:w,height:h},deviceScaleFactor:touch?2:1,hasTouch:touch,isMobile:touch,acceptDownloads:true});
  const err=[],net=[];page.on('pageerror',e=>{console.error(e.stack.slice(0,1150));err.push(e.message)});page.on('console',m=>{if(m.type()==='error')err.push(m.text().slice(0,450))});page.on('request',r=>{if(/^https?:/.test(r.url()))net.push(r.url())});
  const press=q=>page.keyboard.press(q),click=q=>page.locator(q).first()[touch?'tap':'click']({timeout:4000}),shot=async n=>page.screenshot({path:prefix+'-'+n+'.jpg',quality:95});
  const cdp=await page.context().newCDPSession(page);
  const finger=async (type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y,id])=>({x,y,id,force:.79}))});
  await page.goto(pathToFileURL(path.resolve(root)).toString());await page.waitForFunction(()=>window.ready);await page.waitForTimeout(481);
  if(c)await click('#locations [data-route="'+c+'"]');
  await page.waitForFunction(idx=>chapter===idx&&!changing,c);
  await click('#trialStart');if(hard)await click('[data-hard="1"]');await page.waitForTimeout(370);await shot('brief');
  await click('#embark');await page.waitForFunction(()=>flying==='play');
  const center=async name=>{const r=await page.locator('#'+name).boundingBox();return [r.x+r.width*.5,r.y+r.height*.5]};
  const guard=await center('shield'),gas=await center('surge');
  let turns=0,prev=-1,sign=-1,hold=false,steerX='',steerY='',blocks=0,shields=0,act=0,last=0;
  let anchor=null,holding=false,comboInputs=0;
  const time0=Date.now(),frames0=await page.evaluate(()=>ticks);
  while(Date.now()-time0<145000){
    const state=await page.evaluate(()=>{
      const g=route[nextGate],h=trial.hazards[trial.next],a=trial;
      if(flying==='end'||flying==='finish')return {finish:true};
      const dt=h?(h.d-gameZ)/Math.max(velocity,1):99;
      let p=g?.alt&&(chapter===1||a.hp<a.maxHp)?g.alt:g;
      if(!p)p={x:0,y:0,d:flightLength};
      let x=p.x,y=p.y,real=false,sh=false;
      if(h&&h.d<p.d&&dt<1.54){
        if(h.split){
          if(a.guardCD<=dt){x=h.orbX;y=h.orbY;}
          else{x=-h.side*6.6;y=h.orbY;}
          real=true;
        }else if(h.type==='wall'){
          const v=obstaclePose(h,flyingTime+dt);
          if(h.vertical)x=v;else y=v;real=true;
        }
        if(h.type==='fire'&&h.locked&&hypot(x-h.x,y-h.y)<h.width+.75){
          x=h.x+(h.x<0?1:-1)*(h.width+1.29);y=h.y;real=true;
        }
        if(h.type==='storm'){x=h.x;y=h.y;real=true}
        if(h.split){if(dt<.261&&splitZone(h,px,py)==='orb')sh=a.guardCD<=0;}
        else if(h.type!=='fire'&&dt<.261&&(h.type==='pearl'||clearance(h,px,py,flyingTime+dt)<.45))sh=a.guardCD<=0;
      }
      const screen=camera.project([x,y,-p.d]);
      return {x,y,real,tx:targetX,ty:targetY,sx:screen[0],sy:screen[1],px,py,boost:chapter===1&&nextGate>0,
        index:nextGate,t:flyingTime,dist:p.d-gameZ,hzd:h?.type,eta:dt,sh,energy:a.energy,c:a.counters,hp:a.hp,b:a.blocks,shields:a.guardCD,gl:gl.getError(),z:gameZ};
    });
    if(state.finish)break;
    assert.equal(state.gl,0);turns++;
    const s=state;
    if(s.index!==prev){
      console.log('ring #',s.index,'hp',s.hp,'blocks',s.b,'energy',s.energy.toFixed(0),'elapsed',s.t.toFixed(1));prev=s.index;
    }
    if(touch&&process.argv.includes('multi')){
      if(!anchor){
        anchor=[.5*w+s.px*.3*w/10.1,.5*h-s.py*.22*h/5.68,1];
        await finger('touchStart',[anchor]);holding=false;
      }
      const r=[...gas,2],move=[.5*w+s.x*.3*w/10.1,.5*h-s.y*.22*h/5.68,1];
      if(s.boost&&!holding){await finger('touchStart',[anchor,r]);holding=true}
      const mods=holding?[r]:[];
      await finger('touchMove',[move,...mods]);anchor=move;
      if(holding&&s.sh)comboInputs++;
      if(s.sh){
        await finger('touchStart',[move,...mods,[...guard,3]]);
        await finger('touchEnd',[]);anchor=null;holding=false;shields++;
      }
    }else if(touch){
      const dx=(s.x-s.px)*.30*w/10.1,dy=-(s.y-s.py)*.22*h/5.68;
      const p=[.53*w-dx*.45,.48*h-dy*.45,1];
      const move=[p[0]+dx,p[1]+dy,1],q=[...guard,2],r=[...gas,3];
      const mod=s.boost?[r]:[];
      await finger('touchStart',[p]);
      if(s.boost)await finger('touchStart',[p,...mod]);
      await finger('touchMove',[move,...mod]);
      if(s.sh){await finger('touchStart',[move,...mod,q]);shields++}
      await finger('touchEnd',[]);
    }else{
      if(keys){
        const direction=async(delta,a,b,old)=>{
          const next=Math.abs(delta)>.31?(delta>0?a:b):'';
          if(old&&old!==next)await page.keyboard.up(old);
          if(next&&old!==next)await page.keyboard.down(next);
          return next;
        }
        steerX=await direction(s.x-s.tx,'ArrowRight','ArrowLeft',steerX);
        steerY=await direction(s.y-s.ty,'ArrowUp','ArrowDown',steerY);
      }else{
        const x=s.real?.5+.37*s.x/10.1:s.sx,y=s.real?.605-.299*s.y/5.68:s.sy;
        await page.mouse.move(w*Math.min(.965,Math.max(.035,x)),h*Math.min(.944,Math.max(.056,y)));
      }
      if(s.boost!==hold){hold=s.boost;await page.keyboard[hold?'down':'up']('Space')}
      if(s.sh){
        if(shields%2===0)await press('KeyE');else {await page.mouse.down({button:'right'});await page.mouse.up({button:'right'})}
        shields++;
      }
    }
    if(s.eta<.877&&s.eta>.541&&sign!==s.index&&turns>6&&s.t-last>3){
      sign=s.index;last=s.t;await shot(s.index+'-'+s.hzd);
    }
    await page.waitForTimeout(touch?36:keys?33:49);
  }
  if(anchor)await finger('touchEnd',[]);
  console.log('3 fingers in use',comboInputs);
  await page.waitForFunction(()=>flying==='end',null,{timeout:8000});await page.waitForTimeout(441);
  await shot('result');
  const data=await page.evaluate(()=>({won:trial.won,reason:trial.reason,stars:trial.badges,score,hits,perfect,dash:trial.windSpent,blocks:trial.blocks,reflected:trial.counters,lost:trial.damage,hp:trial.hp,elapsed:flyingTime,err:gl.getError(),ticks,quality:scaleFactor,record:trialBook[trialKey(chapter,trial.hard)],storage:localStorage.getItem(storageKey)?.length,kind:dialogKind,sound:ac?.state,events:trial.hazards.map(h=>[h.type,h.result])}));
  console.log('result',data,'fps',(1000*(data.ticks-frames0)/(Date.now()-time0)).toFixed(1),'loops',turns,'errors',err,'network',net);
  assert(data.won);assert.equal(data.err,0);assert.equal(err.length,0);assert.equal(net.length,0);assert.equal(data.sound,'running');
  if(film){
    for(const [id,ext] of [['postcard','png'],['saveSong','wav'],['clip','mp4']]){
      const download=page.waitForEvent('download',{timeout:68000});await click('#'+id);const dl=await download;
      await dl.saveAs(prefix+'-saved.'+ext);
      console.log(dl.suggestedFilename(),fs.statSync(prefix+'-saved.'+ext).size);
    }
    await page.waitForFunction(()=>!movieActive);assert.equal(await page.evaluate(()=>gl.getError()),0);
  }
  await click('#newSkin');await page.waitForFunction(()=>forgeOpen);await click('#wear');await page.waitForTimeout(476);
  assert.equal(await page.evaluate(()=>flightSkin),c+1);await shot('wear');await page.reload();await page.waitForFunction(()=>window.ready);
  assert.equal(await page.evaluate(()=>flightSkin),c+1);
  console.log('control, unlock and storage verified',err,net);
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
