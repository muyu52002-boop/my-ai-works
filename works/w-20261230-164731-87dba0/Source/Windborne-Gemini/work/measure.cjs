const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),path=require('node:path'),assert=require('node:assert/strict');
async function main(){
 const browser=await chromium.launch({executablePath:require('./browser-path.cjs')(false),headless:true,args:['--disable-background-networking','--no-default-browser-check']});
 try{
  const page=await browser.newPage({offline:true,viewport:{width:900,height:550}});
  page.on("pageerror",e=>console.error(e.stack.slice(0,1200)));
  await page.goto(pathToFileURL(path.resolve(process.argv[2]||'run.html')).toString());
  await page.waitForFunction(()=>window.ready);
  await page.evaluate(()=>{cancelAnimationFrame(raf);setSound(false,false);body.classList.add('motionOff');clock=0});
  const stats=await page.evaluate(()=>{
    const out=[];
    const modes=['idle','rings','rush','safe','intermediate','fast','perfect'];
    const R=randomizer(3344);
    const finish=landed;landed=function(){flying='end';};
    const die=loseTrial;loseTrial=function(reason){trial.reason=reason;trial.won=false;flying='end';trial.ended=true;return false};
    const ev=gateEvent;gateEvent=()=>{};const trigger=spawnBurst;spawnBurst=()=>{};const old=sampleFlight;sampleFlight=()=>{};
    for(let c=0;c<3;c++)for(const hard of [false,true])for(const m of modes){
      let runs=m==='intermediate'?42:1,wins=0,all=[];
      for(let rep=0;rep<runs;rep++){
        if(c!==chapter)prepareScene(c);
        expert=hard;restartFlight(false,true);
        const a=trial;
        let mx=0,ly=0,tx=0,ty=0,err=0,aj=0,before=-1,fall=0;
        const offset=R(.13,.29);
        let i=0,reaction=0;
        while(playing()&&i++<15000){
          const g=route[nextGate],h=a.hazards[a.next];
          const half=m==='intermediate';
          const skilled=['safe','intermediate','fast','perfect'].includes(m);
          if(!half||reaction<=0){
            if(half)reaction=R(.087,.241);
            if(g&&m!=='idle'){
              const u=g.alt&&((a.hp<3&&skilled)||(m!=='rush'&&skilled&&c===1))?g.alt:g;
              const x=u.x,y=u.y;
              tx=x;ty=y;
              if(half&&nextGate!==before){before=nextGate;err=R(-1.4,1.4);aj=R(-1.13,1.13);fall=R()}
              tx+=err;ty+=aj;
              if(h&&h.d<g.d&&skilled){
                const dt=(h.d-gameZ)/max(velocity,.1);
                if(h.type==='wall'&&dt<1.42){
                  const value=obstaclePose(h,flyingTime+dt*(half?.5:1));
                  if(h.vertical)tx=value+err*.8;else ty=value+aj*.8;
                }
                if(h.type==='fire'&&h.locked){
                  if(Math.hypot(tx-h.x,ty-h.y)<h.width+.61){tx=h.x+(h.x<0?1:-1)*(h.width+1.18);ty=h.y}
                }else if((h.type==='pearl'||clearance(h,px,py,flyingTime+dt)<0)&&dt<(m==='perfect'?.123:hard?.326:.45)&&(!half||fall>.128))trialGuard();
              }
            }
            if(c===1&&m!=='rings'&&m!=='idle'&&m!=='safe')pressedBoost=!half||fall>.23;
            if(m==='rush'||m==='fast')pressedBoost=true;
            targetX=tx;targetY=ty;
          }
          if(half)reaction-=1/120;
          simulate(1/120);
          mx=max(mx,abs(gameZ-a.rival));
        }
        if(a.won)wins++;
        all.push([hits,a.damage,a.blocks,a.counters,Math.round(flightLength-a.rival),a.badges.filter(Boolean).length,a.reason]);
      }
      const avg=i=>(all.reduce((v,e)=>v+e[i],0)/runs).toFixed(1);
      out.push([c,hard?'hard':'normal',m.padEnd(12),wins+'/'+runs,avg(0),avg(1),avg(2),avg(3),c===1?avg(4):'-',avg(5),runs>1?'':all[0][6]].join(' '));
    }
    return out
  });
  console.log('idx level pilot win hits dmg block reflects lead stars end');console.log(stats.join('\n'));
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
