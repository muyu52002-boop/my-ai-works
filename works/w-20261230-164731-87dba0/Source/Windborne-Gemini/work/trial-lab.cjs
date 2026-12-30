const {chromium}=require("playwright"),{pathToFileURL}=require('node:url'),path=require('node:path'),fs=require('fs'),assert=require('node:assert/strict');
const file=process.argv[2]||'run.html',prefix=process.argv[3]||'tst',touch=process.argv.includes('touch'),all=process.argv.includes('all');
async function main(){
 const browser=await chromium.launch({executablePath:require('./browser-path.cjs')(false),headless:true,args:['--disable-background-networking','--no-default-browser-check']});
 try{
  const page=await browser.newPage({offline:true,viewport:{width:+process.argv[4]||1440,height:+process.argv[5]||810},hasTouch:touch,isMobile:touch});
  const errors=[];page.on("pageerror",e=>errors.push(e.stack.slice(0,900)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,850))});
  await page.goto(pathToFileURL(path.resolve(file)).toString());
  await page.waitForFunction(()=>window.ready,null,{timeout:5600});
  await page.waitForTimeout(537);await page.evaluate(()=>{cancelAnimationFrame(raf);body.classList.add('motionOff');setSound(false,false);clock=0;renderFrame(0)});
  const shot=async name=>{await page.waitForTimeout(59);await page.screenshot({path:prefix+'-'+name+'.jpg',quality:94})};
  for(const hard of all?[false,true]:[false])for(let chapter=0;chapter<3;chapter++){
    await page.evaluate(({chapter:c,hard})=>{goHome(c);clock=0;expert=hard;openTrial()}, {chapter,hard});
    const k=chapter+(hard?'h':'');
    await shot(k+'-brief');await page.click('#embark');
    const stops=[[.5,1.31,1.51,1.9,2.6,2.87,3.37,4.04,4.12,5.26,6.37,8.9,12.3],[.53,1.1,1.64,2.34,3.01,3.33,3.92,5.16,6.38,8.29,12.3],[.43,.66,.89,1.12,1.31,1.49,1.553,1.636,1.84,2.21,4.13,6.17,9.7,14.17,17.91,21.7]][chapter];
    if(chapter===2)stops.push(...[11.02,11.33,11.405,12.055,12.31,12.46,14.396,16.14,17.237].filter(x=>!stops.includes(x)));
    for(const z of [...stops.sort((a,b)=>a-b),50]){
      const state=await page.evaluate(({z})=>{
        let j=0;const a=trial;
        const stopAt=route[Math.floor(z)]?.d+((route[Math.floor(z)+1]?.d??flightLength)-route[Math.floor(z)]?.d)*(z%1)||1e5;
        while(playing()&&gameZ<stopAt&&j++<12000){
          const g=route[nextGate],h=a.hazards[a.next];
          if(g){
            const aim=g.alt&&chapter===1?g.alt:g;
            targetX=aim.x;targetY=aim.y;
            pressedBoost=chapter===1&&nextGate>1;
            if(h&&h.d<g.d){
              const d=h.d-gameZ,dt=d/Math.max(velocity,.1);
              if(h.type==='wall'&&dt<1.4){
                if(h.vertical)targetX=obstaclePose(h,flyingTime+dt);
                else targetY=obstaclePose(h,flyingTime+dt);
              }
              if(h.split){
                if(a.guardCD<=dt){targetX=h.orbX;targetY=h.orbY;}
                else{targetX=-h.side*6.6;targetY=h.orbY;}
              }else if(h.type==='fire'&&h.locked){
                if(Math.hypot(targetX-h.x,targetY-h.y)<h.width+.47){
                  targetX=h.x+(h.x<0?1:-1)*(h.width+1.18);
                  targetY=h.y;
                }
              }
              if(!h.split&&h.type!=='fire'&&dt<.111&&(h.type==='pearl'||clearance(h,px,py,flyingTime+dt)<0))trialGuard();
              else if(h.split&&dt<.111&&splitZone(h,px,py)==='orb')trialGuard();
            }
          }else pressedBoost=chapter===1;
          simulate(1/120);
          if(!(j%8))updateCamera(1/15);
          if(!(j%25)&&playing()&&z<=4){
            renderFrame(.208);
            if(!currentShot&&nextGate>1)currentShot=grabFrame();
          }
        }
        if(playing()){
          renderFrame(0);drawMeter();
          if(z>1.1&&z<2.05||z>3.3&&z<3.45)currentShot=grabFrame();
        }
        return {nextGate,flying,score,combo,hits,perfect,t:flyingTime.toFixed(2),z:Math.round(gameZ),vel:Math.round(velocity),hp:a.hp,dmg:a.damage,blocks:a.blocks,graze:a.graze,counters:a.counters,rival:a.rival.toFixed(0),boss:a.boss,kind:dialogKind,win:a.won,reason:a.reason,err:gl.getError(),stars:a.badges,geo:solid.n/30};
      },{z});
      if(z===50||state.flying==='end'||state.err)console.log(k,z,state);
      await shot(k+'-'+(state.flying==='end'?'end':z));
      if(state.flying==='end')break;
    }
  }
  console.log('errors',errors);assert.equal(errors.length,0);
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
