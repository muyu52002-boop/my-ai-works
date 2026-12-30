const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),path=require('node:path'),assert=require('node:assert/strict');
async function main(){
 const browser=await chromium.launch({executablePath:require('./browser-path.cjs')(false),headless:true,args:['--disable-background-networking','--no-default-browser-check']});
 try{
   const page=await browser.newPage({viewport:{width:1100,height:650},offline:true});
   await page.goto(pathToFileURL(path.resolve(process.argv[2]||'../outputs/逐风.html')).toString());await page.waitForFunction(()=>window.ready);
   const stats=await page.evaluate(()=>{
     cancelAnimationFrame(raf);setSound(false,false);clock=0;
     gateEvent=()=>{};spawnBurst=()=>{};sampleFlight=()=>{};drawScore=()=>{};stateChanged=()=>{};
     loseTrial=reason=>{trial.reason=reason;trial.ended=true;trial.won=false;flying='end';return false};
     const R=randomizer(3920);
     const data={};
     for(let ch=0;ch<3;ch++){
       prepareScene(ch);
       for(let stage of [1,4,9,12,16,31]){
        const fields=data[stage]??={routes:0,win:0,noBoost:0,zero:0,flaws:0,minTimer:1e3,worstHit:0,avg:0,difficulty:0,errors:[]};
        for(let j=0;j<20;j++){
          const seed=floor(R()*10000000),vbuild=[1,1,1,0,0,0,0,0,0,0];
          fields.routes++;
          for(const mode of ['equal','boost','idle']){
            voyage={seed,start:ch,stage,build:vbuild.map((x,i)=>stage<4?0:stage<8?x:stage<14?[1,2,1,1,1,1,1,0,1,1][i]:[3,3,3,2,2,3,3,0,1,2][i]),total:0,risk:0,hp:stage<8?4:stage<14?5:6};
            restartFlight(false,'voyage');const a=trial;
            if(mode==='boost'){
             if(a.thunder&&!a.hazards.some(h=>h.type==='storm'))fields.flaws++;
             if(a.hourglasses.length<2||a.hazards.some((h,i)=>i&&h.d<=a.hazards[i-1].d)||route.some(g=>abs(g.x)>10||abs(g.y)>5.3||g.alt&&abs(g.alt.x)>10))fields.errors.push(seed);
            }
            let i=0;
            while(playing()&&flying!=='finish'&&i++<5400){
              const g=route[nextGate],h=a.hazards[a.next],item=a.hourglasses.find(q=>!q.used);
              pressedBoost=mode==='boost';
              if(g&&mode!=='idle'){
                targetX=g.x;targetY=g.y;
                if(h&&h.d<g.d){
                  const dt=hazardETA(h);
                  if(h.type==='wall'){
                    if(h.vertical)targetX=obstaclePose(h,flyingTime+dt);else targetY=obstaclePose(h,flyingTime+dt);
                  }
                  if(h.type==='mine'||h.type==='storm'){targetX=h.x;targetY=h.y}
                  if(dt<.122&&(h.type==='pearl'||clearance(h,px,py,flyingTime+dt)<0))trialGuard();
                }else if(item&&item.d<g.d){targetX=item.x;targetY=item.y}
              }
              simulate(1/95);
            }
            if(mode==='boost'){
              if(a.won)fields.win++;
              fields.minTimer=min(fields.minTimer,+a.timer.toFixed(2));fields.maxTimer=max(fields.maxTimer||0,+a.timer.toFixed(2));
              fields.worstHit=max(fields.worstHit,a.damage);fields.avg+=a.timer;fields.difficulty+=a.hazards.length;
            }else if(mode==='equal'&&a.won)fields.noBoost++;
            else if(mode==='idle'&&a.won)fields.zero++;
          }
        }
       }
     }
     for(const k in data){const x=data[k];x.avg=+(x.avg/x.routes).toFixed(2);x.difficulty=+(x.difficulty/x.routes).toFixed(1)}
     return data;
   });
   console.log(stats);
   for(const x of Object.values(stats)){assert.equal(x.win,x.routes);assert.equal(x.zero,0);assert.equal(x.errors.length,0)}
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
