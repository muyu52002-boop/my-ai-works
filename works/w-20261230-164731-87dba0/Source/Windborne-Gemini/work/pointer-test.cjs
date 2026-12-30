const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),path=require('node:path'),assert=require('node:assert/strict')
async function main(){
 const browser=await chromium.launch({executablePath:require('./browser-path.cjs')(false),headless:true,args:['--disable-background-networking','--no-default-browser-check']});
 try{
  const page=await browser.newPage({offline:true,viewport:{width:1312,height:738}});
  await page.goto(pathToFileURL(path.resolve(process.argv[2]||'../outputs/逐风.html')).toString());
  await page.waitForFunction(()=>window.ready);
  const data=await page.evaluate(()=>{
   cancelAnimationFrame(raf);setSound(false);
   const out=[];
   for(let i=0;i<3;i++)for(let mode=0;mode<4;mode++){
     goHome(i);startRun(false);
     let mouse=[.22,.54],n=0,old=-1,dead=0,dist=[],peak=0,mouseError=[];
     while(playing()&&n++<1800){
       for(let j=0;j<6;j++)simulate(1/120);
       updateCamera(.05);
       let g=route[nextGate];
       if(!g||flying!=='play')continue;
       if(old!==nextGate){old=nextGate;dead=8;}
       let screen=camera.project([g.x,g.y,-g.d]);
       dead--;
       let target=screen.slice(0,2);
       if(mode===1||mode===2){
         target[0]+=.018*sin(n*.279);
         target[1]+=.031*cos(n*.159);
       }
       if(dead<=0&&(mode===0||mode===1||dead>-9)){
         let [u,v]=mouse;
         const k=dead<=-7?.481:.278;
         u=mix(u,target[0],k);v=mix(v,target[1],k);
         moveMouse({clientX:u*innerWidth,clientY:v*innerHeight,pointerType:'mouse',movementX:u-mouse[0],movementY:v-mouse[1]},true);
         mouse=[u,v];
       }
       const off=hypot(g.x-px,g.y-py);
       peak=Math.max(peak,off);
       if(g.d>gameZ&&g.d-gameZ<1.37)dist.push(off);
     }
     out.push({i,mode,hits,perfect,length:route.length,mean:+(dist.reduce((s,x)=>s+x,0)/dist.length).toFixed(2),max:+Math.max(...dist).toFixed(2)});
   }
   return out
  });
  console.table(data);
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
