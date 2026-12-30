const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
async function main(){
 const [source='export.mp4',prefix='clip',mode=''] = process.argv.slice(2);
 const browser=await chromium.launch({executablePath:require('./browser-path.cjs')(mode==='edge'),headless:true,args:['--disable-background-networking','--no-default-browser-check']});
 try{
   const page=await browser.newPage({offline:true,viewport:{width:768,height:432}});
   page.on('pageerror',e=>console.error(e));
   await page.setContent('<body style="margin:0"><input type=file hidden><video width="768" height="432" muted></video>');
   await page.locator('input').setInputFiles(path.resolve(source));
   const result=await page.evaluate(async()=>{
     const file=document.querySelector('input').files[0];
     const el=document.querySelector('video');
     const loaded=new Promise((r,fail)=>{el.onloadeddata=r;el.onerror=()=>fail(Error(el.error.message))});
     el.src=URL.createObjectURL(file);
     await loaded;
     const ctx=new OfflineAudioContext(2,4096,44100);
     const data=await ctx.decodeAudioData(await file.arrayBuffer());
     const samples=data.getChannelData(0);
     let peak=0,energy=0;
     for(const x of samples){peak=Math.max(peak,Math.abs(x));energy+=x*x}
     return {w:el.videoWidth,h:el.videoHeight,dur:el.duration,audio:data.duration,sample:data.sampleRate,channels:data.numberOfChannels,peak,db:10*Math.log10(energy/data.length)};
   });
   console.log(result);assert(Math.abs(result.audio-result.dur)<.13);assert(result.peak>.02);assert(result.db>-45);
   const times=Array.from({length:16},(_,i)=>.59+i*(result.dur-1.218)/15);
   const frames=await page.evaluate(async(times)=>{
     const v=document.querySelector('video');
     const c=document.createElement('canvas');
     const w=486,h=274;c.width=w*4;c.height=h*4;
     const ctx=c.getContext('2d');
     for(let [i,t] of times.entries()){
       await new Promise(r=>{v.onseeked=r;v.currentTime=t});
       ctx.drawImage(v,w*(i%4),h*Math.floor(i/4),w,h);
     }
     return c.toDataURL('image/jpeg',.913)
   },times);
   fs.writeFileSync(prefix+'-grid.jpg',Buffer.from(frames.split(',')[1],'base64'));
   console.log('decoded 16 video frames and audio');
   if(mode){
     await page.evaluate(async()=>{let v=document.querySelector('video');v.currentTime=0;v.playbackRate=1.75;await v.play()});
     await page.waitForFunction(()=>document.querySelector('video').ended,null,{timeout:55000});
     console.log('completed playback',await page.evaluate(()=>{let r=document.querySelector('video').getVideoPlaybackQuality();return [r.totalVideoFrames,r.droppedVideoFrames]}))
   }
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
