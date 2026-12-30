// Expeditions persist only at the boundary of a sector. The seed and perks reproduce
// its gates on resume, without storing transient physics or advancing the timer.
let voyage=null,storedVoyage=null,voyageBest={depth:0,score:0};
const talents=[
 ['feather','风羽','提速','每次穿环多回 7 点风力，加速额外提速。',3],
 ['shield','回澜','防守','御风盾持续时间延长 0.12 秒，冷却缩短 0.32 秒。',3],
 ['dial','流光','时间','每穿一环额外获得 0.15 秒。',3],
 ['gem','引星','收集','吸取沙漏的范围扩大 60%，每枚多得 180 分。',2],
 ['heart','朱砂','修复','耐久上限提高 1 点，立刻修复 1 点。',2],
 ['star','乘胜','得分','穿环分数提高 25%，下一境少 2 秒。',3],
 ['ring','清音','准度','风环半径增大 10%，更容易正中环心。',3],
 ['crane','归羽','恢复','下一境开始时修复全部耐久。',99],
 ['leaf','春风','续航','每连续正中 3 环，修复 1 点耐久。',1],
 ['swords','惊雷','反击','一次格挡多得 280 分，反弹龙珠额外击碎 2 片。',2]
];
function readVoyage(d){
  const v=d.storedVoyage,b=d.voyageBest;
  if(v&&[v.stage,v.hp,v.total,v.seed,v.start,v.distance,v.rings,v.returns,v.gems].every(Number.isSafeInteger)&&v.stage>=1&&v.hp>0&&v.hp<=6&&v.start>=0&&v.start<3&&Array.isArray(v.build)&&v.build.length===talents.length&&v.build.every((x,i)=>Number.isInteger(x)&&x>=0&&x<=talents[i][4])){
    v.risk=[0,-4,2].includes(v.risk)?v.risk:0;
    v.wager=v.wager===true&&v.risk===2;
    storedVoyage=v;
  }
  if(b&&Number.isSafeInteger(b.depth)&&Number.isSafeInteger(b.score))voyageBest=b;
  refreshCarry();
}
function refreshCarry(){
  $('carryStar').textContent=storedVoyage?'· '+storedVoyage.stage:'';
}
function checkpoint(){
  storedVoyage=voyage?{...voyage,build:[...voyage.build]}:null;
  writeStorage();refreshCarry();
}
function beginVoyage(seed){
  voyage={seed:seed??Math.floor(Math.random()*9999999),stage:1,hp:4,total:0,risk:0,start:chapter,build:talents.map(()=>0),distance:0,rings:0,returns:0,gems:0};
  checkpoint();enterSector();
}
function resumeVoyage(){
  if(!storedVoyage)return;
  voyage={...storedVoyage,build:[...storedVoyage.build]};
  if(voyage.draft){
    const c=(voyage.start+voyage.stage-1)%3;
    if(c!==chapter)prepareScene(c);
    trial=null;currentShot=null;flying='end';sceneMix=1;stateChanged();renderFrame(0);showDraft();
  }else enterSector();
}
function enterSector(){
  if(panel.open)closePanel();
  const idx=(voyage.start+voyage.stage-1)%3;
  if(idx!==chapter)prepareScene(idx);
  voyage.draft=false;
  startRun(false,'voyage');
}
function endVoyage(){
  const home=voyage?.start??chapter;
  goHome(home);
}
function sectorRand(salt=0){return randomizer(voyage.seed+Math.imul(voyage.stage,18437)+salt*7297)}
function sectorName(idx,num){
  return (num>=4?['集印','竞速','伏龙'][idx]:'生存')+(num%3===0?' · 雷暴':'');
}
function sealGoal(num){
  return Math.ceil((10+min(6,floor(num/2)))*min(.84,.535+.017*num));
}
function sectorDescription(idx,num){
  if(num<4)return num===3?'雷暴将至，穿过雷幕中央的星标。':'在倒计时结束前飞抵终点。';
  return ['穿过至少 '+sealGoal(num)+' 环，再飞抵终点。','穿环补风，开加速抢在青鸾前冲线。','穿环、反弹龙珠，击碎全部龙鳞再冲线。'][idx]+(num%3===0?' 注意雷暴。':'');
}
function configureSector(){
  const v=voyage,b=v.build,num=v.stage,level=min(12,num-1),R=sectorRand(),hard=num>=5;
  const count=10+min(6,floor(num/2));
  let x=0,y=0,d=47;
  for(let i=0;i<count;i++){
    const r=route[i];
    if(i){
      d+=R(46.5,55.2);
      const dir=abs(x)>4.78?-Math.sign(x):R()>.5?1:-1;
      x=clamp(x+dir*R(2.67,6.19),-7.41,7.41);
      const sy=abs(y)>1.9?-Math.sign(y):R()>.56?1:-1;
      y=clamp(y+sy*R(1.71,4.26),-3.65,3.65);
    }
    Object.assign(r,{x,y,d,radius:2.78-.048*level,ox:x,oy:y});
  }
  route.length=count;flightLength=d+36;
  trial=setupTrial(hard);
  const a=trial;
  a.voyage=true;a.hp=v.hp;a.maxHp=4+b[4];
  a.mission=num>=4;
  a.goal=sealGoal(num);
  a.opponent=23.12+.704*level+4.94+.319*level+min(2.65,.186*max(0,num-14));
  a.window=.693-.017*level+.12*b[1];a.cooldown=3.45-.32*b[1];
  a.pace=23.12+.704*level;a.energy=75;
  a.hazards=[];a.hourglasses=[];a.crystals=0;a.streak=0;
  a.boss=a.bossMax=chapter===2?12+min(14,num):0;
  a.thunder=num%3===0;
  a.late=min(1,max(0,(num-12)/14));
  a.timeMax=a.timer=max(5.45,(flightLength/a.pace)*(.573-.023*level)-a.late*1.42)-v.risk;
  a.clockCap=a.timer+3.5;
  a.level=level;
  let storms=0;
  let previous='none',pearl=0;
  for(let i=0;i<route.length;i++){
    const r=route[i],g=route[i+1];
    r.radius=(i===0?3.08:2.61-.059*level)*(1+b[6]*.1);
    if(r.alt)delete r.alt;
    if((i===4||i===count-3)&&i%2===num%2||i===Math.floor(count*.53)){
      r.alt={...r,x:r.x<0?r.x+6.87:r.x-6.87,y:-r.y*.54,radius:r.radius*.9,jade:true};
    }
    if(!g)break;
    const d=mix(r.d,g.d,R(.455,.588));
    if(i===0||i===floor(count*.57)||R()<.089&&a.hourglasses.length<3){
      const angle=R(0,TAU);
      const item={i,d,x:clamp((r.x+g.x)*.5+cos(angle)*2.09,-8,8),y:clamp((r.y+g.y)*.5+sin(angle)*1.38,-4,4),used:0,hit:false};
      a.hourglasses.push(item);continue;
    }
    const s=R()>.5?1:-1,phase=R(0,TAU);let type=R();
    if(chapter===2&&(i%3===1||i===count-2&&pearl<3)&&previous!=='pearl'){
      a.hazards.push({i,d,phase,s,type:'pearl'});previous='pearl';pearl++;continue;
    }
    if(a.thunder&&(previous!=='storm'&&(i%3===2||i>=count-4&&!storms))){
      const h={i,d,phase,s};makeStorm(h,r,g,level/12);
      a.hazards.push(h);previous='storm';storms++;continue;
    }
    if(type<.28&&previous!=='mine'){
      const x=clamp((r.x+g.x)*.5,-4.87,4.87),y=clamp((r.y+g.y)*.5,-2.88,2.88);
      a.hazards.push({type:'mine',i,d,x,y,phase,s,width:1.43+.033*level,rate:s*R(.75,1.27),reach:R(2.37,3.41)});
      previous='mine';
    }else if(type<.54&&previous!=='rotor'){
      a.hazards.push({type:'rotor',i,d,phase,s,x:(r.x+g.x)*.31,y:(r.y+g.y)*.26,arms:hard?5:4,width:.56+.014*level,rate:s*R(.733,.96)*(1+.029*level)});
      previous='rotor';
    }else{
      const vertical=R()>.5;
      const mid=vertical?(r.x+g.x)*.47:(r.y+g.y)*.45;
      a.hazards.push({type:'wall',i,d,phase,s,vertical,mid:mid+s*(vertical?1.43:.97),room:(vertical?2.69:2.07)*(1-.025*level),travel:vertical?1.47:.84});
      previous='wall';
    }
  }
  if(chapter===2){
    const target=a.mission?count-2+3*Math.ceil(pearl*(.35+.021*level)):a.boss;
    a.boss=a.bossMax=min(target,count+pearl*3);
  }
  score=v.total;
}
function sectorGate(r,bonus){
  const a=trial,b=voyage.build;
  r.refund=(r.quality===2?.96:.72)-.026*a.level+.15*b[2]-.206*a.late;
  a.timer=min(a.clockCap,a.timer+r.refund);
  a.energy=min(100,a.energy+7*b[0]);
  a.streak=r.quality===2?a.streak+1:0;
  if(b[8]&&a.streak>0&&a.streak%3===0&&a.hp<a.maxHp){
    a.hp++;trialSound('mend');notifyTrial('春风复羽','连中三环 · 耐久 +1','jade');
  }
  return Math.round(bonus*(1+.25*b[5]));
}
function sectorBlock(precise){
  const b=voyage.build;score+=280*b[9];
  trial.timer=min(trial.clockCap,trial.timer+(precise?.58:.23));
}
function sectorDamage(){trial.streak=0}
function stepSector(dt,before,x0,y0){
  const a=trial,b=voyage.build;
  if(gameZ<flightLength)a.timer-=dt;
  else a.timer-=dt*clamp((flightLength-before)/(gameZ-before||1));
  if(a.timer<=0){
    a.timer=0;
    return loseTrial('流光耗尽','多穿环延时，沿途收集沙漏。直线上有风力时尽量加速。');
  }
  for(let item of a.hourglasses){
    if(item.used||gameZ<item.d)continue;
    const k=clamp((item.d-before)/(gameZ-before||1));
    const q=hypot(mix(x0,px,k)-item.x,mix(y0,py,k)-item.y);
    item.used=flyingTime;
    if(q<=1.49*(1+b[3]*.6)){
      item.hit=true;a.crystals++;a.timer=min(a.clockCap,a.timer+2.5);const extra=240+180*b[3];score+=extra;
      a.energy=min(100,a.energy+24);
      notifyTrial('拾取沙漏','+2.5 秒  ·  +'+extra,'jade');
      drawScore();trialSound('mend');
    }
  }
  return true;
}
function minePoints(h,t){
  const ang=obstaclePose(h,t);
  return [1,-1].map(s=>[h.x+s*h.reach*cos(ang),h.y+s*min(2.42,h.reach)*sin(ang),-h.d]);
}
function paintMine(h,alphaK){
  const a=minePoints(h,flyingTime),R=randomizer(h.i+382);
  const col=0xff6448;
  for(const p of a){
    const V=transform(p,flyingTime,.24*cos(flyingTime),-.34,1);
    const r=h.width;
    sphereF(solid,p,[r*.83,r*.83,r*.83],0x351c3f,R,10,5,0,.042);
    for(let i=0;i<14;i++){
      const ang=TAU*(i%7)/7,t=i<7?-.58:.53;
      const n=[cos(ang)*.85,t,sin(ang)*.85];
      const u=V(scale(n,r*.57)),v=V(scale(n,r*1.05));
      beam(solid,u,v,r*.24,.006,0xda3827,6,1);shine(v,r*.41,col,alphaK*.82,9);
    }
    const obj={x:p[0],y:p[1],d:h.d};
    orbit(silk,obj,r,.078,0,TAU,alpha(col,alphaK),44,.03);
    orbit(glow,obj,r,.45,0,TAU,alpha(col,.7*alphaK),44,.03,14);
    // Brass polar collar band around each spiked iron star.
    beam(solid,V([0,-.14*r,0]),V([0,.14*r,0]),.90*r,.90*r,0xdba04a,12,18);
    const gem=plus(p,[0,0,r*.93]);
    setGem(transform(gem,0,PI/2,0),ZERO,r*.33,.68,1,col);
    shine(gem,r*2.3,col,.74*alphaK);
  }
  // Glowing tether + cyan safe-midpoint reticle guiding players through the gap.
  strip(glow,[a[0],a[1]],.18,alpha(0xff844c,.46*alphaK),12);
  for(let i=0;i<17;i++){
    const p=lerp(a[0],a[1],i/16);
    shine(p,.148,0xffbb8b,.63,9);
  }
  const midP={x:h.x,y:h.y,d:h.d};
  orbit(silk,midP,.72,.048,0,TAU,alpha(0x70ffe8,.74*alphaK),28,.08);
  shine([h.x,h.y,-h.d+.08],1.15,0x64ffe8,.58*alphaK,9);
}
function sectorItems(){
  for(let item of trial.hourglasses){
    const dz=item.d-gameZ;if(dz<0||dz>92||item.used)continue;
    const p=[item.x,item.y,-item.d],time=flyingTime,k=smooth(92,59,dz);
    const V=transform(p,time*2.1,.169,.134*sin(time*3.45),k);
    const color=0xffe28e;
    for(const s of [-1,1]){
      beam(solid,V([0,0,0]),V([0,s*.583,0]),.054*k,.39*k,0x41ece7,8,1);
      beam(solid,V([0,s*.585,0]),V([0,s*.72,0]),.448*k,.477*k,color,10,18);
      for(let j=0;j<4;j++){
        const phi=TAU*j/4;
        const point=y=>V([.388*cos(phi),y,.388*sin(phi)]);
        beam(solid,point(-.61),point(.61),.027*k,.027*k,color,4,18);
      }
    }
    const rad=1.49*(1+voyage.build[3]*.6);
    for(let i=0;i<8;i++){
      const phi=time+i*TAU/8;
      orbit(silk,item,rad,.05,phi,phi+.536,alpha(0x43fff2,k),8,.035);
    }
    shine(p,3.91,0x28eadf,.71*k);
    shine([p[0],p[1],p[2]+.435],.809,0xffeb92,k,9);
  }
}
function voyageMeter(){
  const a=trial,clock=$('missionText'),bar=$('sealMeter');
  clock.className=a.timer<5?'urgentTime':'';
  const delta=Math.round(gameZ-a.rival);
  const goal=a.mission?['风印 '+hits+' / '+a.goal,(delta>=0?'领先 ':'落后 ')+abs(delta)+' 米'+(a.drafting?' · 借风':''),a.boss?'龙鳞 '+a.boss+' / '+a.bossMax:'苍龙已降'][chapter]:theme.name;
  clock.textContent=a.timer.toFixed(1)+' 秒  ·  '+goal;
  bar.firstElementChild.style.width=clamp(a.timer/a.clockCap)*100+'%';
  $('crystalTip').textContent='沙漏 × '+a.crystals;
}
function voyagePrompt(){
  if(trial.mission)return ['穿过 '+trial.goal+' 环，按时抵达',touchDevice?'双击加速，抢先冲线':'空格加速，抢先冲线','反弹龙珠，击碎全部龙鳞'][chapter];
  if(trial.thunder)return '雷暴 · 对准雷幕中央的星标';
  return chapter===2?'弹反龙珠 · 穿环延时':'穿环延时 · 沙漏增加 2.5 秒';
}
function voyagePauseText(){
  return sectorDescription(chapter,voyage.stage)+(chapter===2&&!trial.mission?'开盾反弹龙珠，击退苍龙可得额外分。':'')+'<br>本境加持 · '+buildLine(voyage)+'<br>航路码　'+journeyCode(voyage);
}
function voyagePause(){
  $('restart').querySelector('span').textContent='重开本境';
  $('quit').querySelector('span').textContent='保存离开';
  $('restart').onclick=enterSector;
  $('quit').onclick=()=>{checkpoint();endVoyage();notifyUser(saveOn?'已保存至本境起点':'本次进度保留至关闭页面')};
}
function buildLine(v){
  return v.build.map((n,i)=>n&&i!==7?talents[i][1]+(n>1?'×'+n:''):'').filter(Boolean).join('、')||'尚无';
}
function updateVoyageBest(completed){
  const v=voyage;
  const n=completed?v.stage:v.stage-1;
  const better=score>voyageBest.score;
  voyageBest={depth:max(n,voyageBest.depth),score:max(score,voyageBest.score)};
  return better;
}
function clearSector(run){
  const a=trial,v=voyage;
  const wager=v.wager?3000:0;
  v.total=score+Math.floor(a.timer*18)+a.hp*40+wager;score=v.total;
  v.hp=a.hp;v.distance+=Math.round(flightLength);v.rings+=hits;v.returns+=a.blocks;v.gems+=a.crystals;
  v.draft=true;v.risk=0;v.wager=false;v.lastWager=wager;
  updateVoyageBest(true);
  checkpoint();showDraft();
}
function drawTalents(){
  const R=sectorRand(71),v=voyage;
  const options=talents.map((c,i)=>({i,r:R()})).filter(o=>v.build[o.i]<talents[o.i][4]&&(o.i!==7||v.hp<4+v.build[4]));
  options.sort((a,b)=>b.r-a.r);
  if(v.hp===1&&options.some(o=>o.i===7))options.unshift(...options.splice(options.findIndex(o=>o.i===7),1));
  const ids=options.slice(0,3).map(o=>o.i);
  for(const id of [11,12,v.hp<4+v.build[4]?10:13])if(ids.length<3)ids.push(id);
  return ids;
}
const endlessTalents=[['heart','甘霖','修复','立刻恢复 2 点耐久。'],['dial','借时','续航','下一境额外获得 4 秒。'],['gem','藏金','得分','立刻获得 1200 分。'],['swords','孤注','挑战','下一境减少 2 秒，过关额外获得 3000 分。']];
function pickTalent(id){
  const v=voyage;
  if(!v?.draft||!drawTalents().includes(id))return;
  if(id<10)v.build[id]=min(talents[id][4],v.build[id]+1);
  if(id===4)v.hp++;
  if(id===7)v.hp=4+v.build[4];
  if(id===5)v.risk=2;
  if(id===10)v.hp=min(4+v.build[4],v.hp+2);
  if(id===11)v.risk=-4;
  if(id===12)v.total+=1200;
  if(id===13){v.risk=2;v.wager=true}
  v.stage++;v.draft=false;
  checkpoint();enterSector();
}
function showDraft(){
  const v=voyage;
  if(!v)return;
  const ids=drawTalents(),next=(v.start+v.stage)%3;
  openPanel('draft',`${head('A GIFT OF WIND','择一加持')}
    <p>第 ${v.stage} 境已过  ·  ${v.total} 分  ·  耐久 ${v.hp} / ${4+v.build[4]}${v.lastWager?'  ·  孤注 +3000':''}</p>
    ${reportActions(v)}
    <div class="charms">${ids.map((id,k)=>{
      const [icon,name,kind,desc]=talents[id]||endlessTalents[id-10];
      return `<button class="charm" data-id="${id}" ${!k?'autofocus':''}><i>${icons(icon)}</i><div><small>${kind}　/　0${k+1}</small><strong>${name}</strong><p>${desc}</p></div></button>`;
    }).join('')}</div>
    <div class="draftFoot"><button id="saveDraft">${icons('book')} 保存离开</button><span>下一境 · ${chapters[next].name} · ${sectorName(next,v.stage+1)}</span></div>
    <p class="nextObjective">${sectorDescription(next,v.stage+1)}</p>`);
  panel.querySelectorAll('.charm').forEach((b,i)=>b.onclick=()=>pickTalent(ids[i]));
  bindReport(v,true);
  $('saveDraft').onclick=()=>{endVoyage();notifyUser(saveOn?'已保存加持选择进度':'进度仅在此页面保留')};
}
function endSector(){
  const v=voyage,a=trial,best=updateVoyageBest(false),seed=v.seed;
  const travel=v.distance+Math.floor(gameZ),scoreTag=best?'远征新纪录':'本次得分';
  const stage=v.stage;
  storedVoyage=null;writeStorage();refreshCarry();
  openPanel('stranded',`${head('END OF THE VOYAGE',a.reason)}
    <p class="lostChapter">远征第 ${stage} 境  ·  ${theme.name}  ·  ${travel} 米</p>
    <div class="stats"><div><strong>${score}</strong><span>${scoreTag}</span></div><div><strong>${v.rings+hits}</strong><span>穿环</span></div>
    <div><strong>${v.returns+a.blocks}</strong><span>格挡</span></div></div>
    <p id="failureTip">${a.tip}</p><p class="logSub buildInfo">加持 · ${buildLine(v)}</p>
    ${reportActions(v)}
    <div class="nextSteps">${btn('toMenu','home','首页')}${btn('samePath','loop','重走此路')}${primaryButton('again','arrow','全新远征','autofocus')}</div>`);
  $('toMenu').onclick=endVoyage;
  bindReport(v,false);
  $('again').onclick=()=>{prepareScene(v.start);beginVoyage()};
  $('samePath').onclick=()=>{prepareScene(v.start);beginVoyage(seed)};
}
function openVoyage(){
  if(changing||flying!=='home'||forgeOpen)return;
  const v=storedVoyage;
  openPanel('voyage',`<div class="waveMark">${icons('loopSky')}</div>${head('ENDLESS VOYAGE','无尽远征')}
    <p class="expRecord">已过 ${voyageBest.depth} 境　·　最高 ${voyageBest.score} 分</p>
    <div class="journeyRules">
      <article>${icons('dial')}<section><h3>追着时间飞</h3><p>在倒计时归零前抵达终点。穿环补时间，正中环心补得更多。沙漏增加 2.5 秒。${touchDevice?'长按加速，双击锁定，轻点取消。':'按住空格加速。'}</p></section></article>
      <article>${icons('shield')}<section><h3>留住四点耐久</h3><p>躲避旋刃、双星和闸门。${touchDevice?'点右下角':'按 E 或右键'}开盾抵挡撞击、反弹龙珠。青玉环可修复纸鹤。</p></section></article>
      <article>${icons('gem')}<section><h3>每过一境，三选一</h3><p>耐久与加持带入下一境。每三境有雷暴，第四境起还要集印、竞速或伏龙。每境起点自动保存，失败则远征结束。</p></section></article>
    </div>
    ${v?`<p class="carryInfo">上次停在第 ${v.stage} 境${v.draft?' · 待选加持':''}　/　${v.total} 分</p>`:''}
    <div class="voyageStart">${v?btn('resetTrip','loop','另起一程'):''}${primaryButton('leavePort','crane',v?'继续远征':'开始远征','autofocus')}</div>
    <button id="chooseCode">${icons('dial')}输入航路码 ${icons('next')}</button>
    <p class="tinyRun">${saveOn?v?'可从保存处继续。':'首境 · '+theme.name:'本机限制存储，关闭页面后进度会丢失。'}</p>`);
  $('leavePort').onclick=()=>v?resumeVoyage():beginVoyage();
  $('chooseCode').onclick=openCode;
  if(v)$('resetTrip').onclick=()=>{
    const reset=$('resetTrip');
    reset.querySelector('span').textContent='确认重新开始';
    panel.querySelector('.tinyRun').textContent='重新开始会覆盖之前的进度。';
    reset.onclick=()=>beginVoyage();
  };
}
