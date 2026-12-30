const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),path=require('node:path'),fs=require('fs');
const resolutions=[[320,568],[360,640],[375,812],[430,932],[600,860],[820,1040],[970,1060],[1024,990],[1040,800],[1024,768],[1280,720],[1920,1080],[2560,1080],[667,375],[568,320],[932,430],[688,568],[1160,590]];
async function main(){
 const browser=await chromium.launch({executablePath:require('./browser-path.cjs')(false),headless:true,args:['--disable-background-networking','--no-default-browser-check']});
 try{
   const page=await browser.newPage({offline:true,hasTouch:false,viewport:{width:1050,height:720}});
   page.on("pageerror",e=>console.error(e.stack.slice(0,1200)));
   await page.goto(pathToFileURL(path.resolve('run.html')).toString());
   await page.waitForFunction(()=>window.ready);
   await page.waitForTimeout(525);await page.evaluate(()=>{freezeTime();clock=.72;body.classList.add('motionOff');setSound(false);});
   for(const [i,[w,h]] of resolutions.entries()){
     await page.setViewportSize({width:w,height:h});
     await page.evaluate(()=>{resizeAll();clock=1.21;renderFrame(0)});
     const info=await page.evaluate(()=>{
       const bbox=id=>{
         const r=document.querySelector(id).getBoundingClientRect();return [r.left,r.right,r.top,r.bottom];
       }
       const buttons=['#journal','#forge','#tools','h1','.english','#start','#trialStart','.shortcut','#expedition','#relax','#seasons'];
       const issues=[];
       for(let i=0;i<buttons.length;i++){
         const a=bbox(buttons[i]);if(!a[1])continue;
         if(a[0]<0||a[1]>innerWidth||a[3]>innerHeight||a[2]<0)issues.push('offscreen '+buttons[i]);
         for(let j=0;j<i;j++){
           const b=bbox(buttons[j]);if(!b[1])continue;
           if(Math.min(a[1],b[1])-Math.max(a[0],b[0])>0&&Math.min(a[3],b[3])-Math.max(a[2],b[2])>0)issues.push('overlap '+buttons[i]+' '+buttons[j]);
         }
       }
       return issues
     });
     console.log(w,h,info)
     await page.screenshot({path:'layout'+i+'.jpg',quality:92});
   }
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
