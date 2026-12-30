// Each symbol is a hazard between two consecutive gates. The same plane and pose drive
// the visible blades, collision and countdown, including during acceleration.
let trial=null,expert=false,trialBook={},flightSkin=0;
const trialNames=['风车峡','追青鸾','伏苍龙'];
const trialModes=['破阵','天险'];
const trialTag=['机关生存','双翼竞速','云龙决战'];
const trialCharts=[
 ['.V.H.RV.RH.VR.HVR.', '.VRH.RVHRH.VRHHVR.'],
 ['..V.R..H.V.R.H.V..R.H.', '.HV.RV.HRVRR.H.VRHRVH.'],
 ['.P..P..P..P.FP.RP.TPFP..P.', '.P.VP.RP.HPFTPFRPFHPFP.TP.']
];
const trialKey=(idx,hard)=>idx+'-'+Number(hard);
const racing=a=>chapter===1&&(!a.voyage||a.mission);
function nearestGate(g,x,y){
  if(!g?.alt)return g;
  const a=g.alt;
  return hypot(x-a.x,y-a.y)/a.radius < hypot(x-g.x,y-g.y)/g.radius?a:g;
}
function setupTrial(hard){
  const chart=trialCharts[chapter][+hard],hazards=[];
  const power=hard?2:4,seal=hard?42:33;
  const jadeIndices=[[4,9,14],[3,7,11,15,19],[5,11,17,22]][chapter];
  let gap=0,blade=0;
  for(let i=0;i<route.length;i++){
    const g=route[i];
    g.radius=(i===0?3.44:[2.72,2.55,2.48][chapter]-.22*i/route.length)*(hard?.776:1);
    g.ox=g.x;g.oy=g.y;
    if(jadeIndices.includes(i)){
      const x=g.x>0?max(-7.45,g.x-7.75):min(7.45,g.x+7.75);
      g.alt={...g,x,y:clamp(-.5*g.y+sin(5*i),-3.18,3.18),radius:g.radius*.907,jade:true};
    }
    const code=chart[i],b=route[i+1];
    if(!b||!code||code==='.')continue;
    const d=mix(g.d,b.d,code==='P'?.65:.524);
    const s=(i%2?1:-1),phase=i*1.97+chapter;
    let h={i,d,phase,done:false,result:0,at:0,s};
    if(code==='T'){
      makeStorm(h,g,b,hard?1:.07);
    }else if(code==='R'){
      h.type='rotor';h.x=clamp((g.x+b.x)*.38,-3.15,3.15);h.y=(g.y+b.y)*.286;
      h.arms=hard?5:4;h.width=hard?.67:.58;
      h.rate=(blade++%2?1:-1)*(hard?1.18:.789);
    }else if(code==='F'){
      h.type='fire';h.width=hard?3.42:2.97;h.locked=false;
    }else if(code==='P'){
      h.type='pearl';
    }else{
      h.type='wall';h.vertical=code==='V';
      const v=h.vertical;
      const mid=v?(g.x+b.x)*.5:(g.y+b.y)*.5;
      const dir=(gap++%2?1:-1);
      h.mid=clamp(mid*.52+dir*(v?2.48:1.48),v?-5.05:-2.74,v?5.05:2.74);
      h.travel=(v?1.32:.76)*(hard?1.32:.84);
      h.room=(v?3.08:2.21)*(hard?.68:1);
    }
    hazards.push(h);
  }
  const pace=[22,23.5,24][chapter]+(hard?2.4:0);
  const opponent=hard?37.45:32.22;
  return {hard,hazards,maxHp:power,hp:power,energy:88,guard:0,guardCD:0,window:hard?.48:.72,
    cooldown:hard?3.64:3.31,pace,opponent,rival:0,raceTime:0,goal:hard?15:12,
    hurt:0,slow:0,damage:0,blocks:0,counters:0,exact:0,graze:0,healed:0,attacks:[],signals:[],
    boss:seal,bossMax:seal,defeat:0,damagedAt:-5,phaseTwo:false,splitCount:0,rot:0,message:'',sub:'',tone:'',notice:0,
    active:false,won:false,reason:'',tip:'',badges:[],next:0,flared:false,ended:false,
    windSpent:0,bodyHit:0,passed:0,broken:0,shieldColor:0,drafting:0,stream:0,rivalStart:null,splits:[],startT:null};
}
function obstaclePose(h,time=flyingTime){
  if(h.type==='wall')return h.mid+h.travel*sin(h.phase+time*(trial.hard?1.5:1.12));
  return h.phase+time*h.rate;
}
// Integrate the decays used by updateFlight so a boost ending before impact
// doesn't tell the pilot to spend a short shield too early.
function hazardETA(h){
  const a=trial,distance=h.d-gameZ;
  if(distance<=0)return 0;
  if(distance>110)return distance/max(a.pace,velocity);
  const until=wantBoost()?a.energy/31.5:0;
  const tail=a.voyage?voyage.build[0]*1.77:0;
  const after=1+(boost-1)*exp(-6.8*until);
  const step=.054;
  let dist=0;
  for(let i=0;i<41;i++){
    const t=(i+.5)*step;
    const gas=t<until?1+(boost-1)*exp(-6.8*t):after*exp(-6.8*(t-until));
    const pace=(a.pace+14.8*gas)*(1+.12*highLight*exp(-3.15*t));
    const speed=pace*(1-.48*clamp((a.slow-t)*1.8))+tail*gas+a.stream*3.29;
    const next=dist+step*speed;
    if(next>=distance)return i*step+(distance-dist)/speed;
    dist=next;
  }
  return step*41+(distance-dist)/a.pace;
}
function splitZone(h,x,y){
  if(h.side*(x-h.flameEdge)>0)return 'flame';
  if(h.orbX!=null&&hypot(x-h.orbX,y-h.orbY)<=h.orbR)return 'orb';
  return 'safe';
}
function clearance(h,x,y,time){
  if(h.split){
    const dFlame=-h.side*(x-h.flameEdge);
    const dOrb=h.orbX!=null?hypot(x-h.orbX,y-h.orbY)-h.orbR:99;
    return min(dFlame,dOrb);
  }
  if(h.type==='storm'){
    const t=obstaclePose(h,time);
    return h.room-abs((x-h.x)*sin(t)-(y-h.y)*cos(t));
  }
  if(h.type==='fire')return hypot(x-h.x,y-h.y)-h.width;
  if(h.type==='mine')return min(...minePoints(h,time).map(p=>hypot(x-p[0],y-p[1])))-h.width;
  const a=obstaclePose(h,time);
  if(h.type==='wall')return h.room-abs((h.vertical?x:y)-a);
  const u=x-h.x,v=y-h.y,r=hypot(u,v);
  const m=TAU/h.arms;
  const ang=atan2(v,u)-a;
  const edge=abs(sin(ang-Math.round(ang/m)*m))*r;
  return min(r-1.36,edge-h.width);
}
function trialMotion(t){
  if(!trial)return;
  for(let g of route){
    if(!g.i||g.i===route.length-1||g.alt)continue;
    const k=trial.hard?1:chapter===1?.66:chapter===2?.79:.5;
    if(!trial.hard&&g.i%3!==1)continue;
    if(g.passed&&g.passed<clock-.01)continue;
    g.x=g.ox+k*1.32*sin(t*1.29+g.i*1.78);
    g.y=g.oy+k*.89*cos(t*1.67+g.i*.77);
  }
}
function notifyTrial(title,sub='',tone='gold',len=.98){
  if(!trial)return;
  trial.message=title;trial.sub=sub;trial.tone=tone;trial.notice=len;
}
function trialGuard(){
  const a=trial;
  if(!a||paused||flying!=='play'||a.guardCD>0||a.ended)return false;
  a.guard=a.window;a.lastGuard=flyingTime;a.guardCD=a.cooldown;a.shieldColor=0;
  a.signals.push({t:flyingTime,type:'guard',life:a.window,start:playerP.slice()});
  trialSound('guard');
  return true;
}
function prepareTrial(dt,thrust){
  const a=trial;
  for(const field of ['guard','guardCD','hurt','slow','notice','bodyHit'])a[field]=max(0,a[field]-dt);
  if(flying!=='play')return;
  trialMotion(flyingTime);
  if(thrust){
    const spent=min(a.energy,dt*31.5);
    a.energy-=spent;a.windSpent+=spent;
  }
  if(a.startT===null)a.startT=flyingTime-dt;
  a.raceTime+=dt;
  if(racing(a)){
    if(a.rivalStart===null)a.rivalStart=gameZ;
    const last=a.rival;
    a.rival=rivalCourse(a.raceTime,a);
    const gap=a.rival-gameZ;
    const pos=rivalPosition(gameZ);
    a.drafting=gap>3.4&&gap<58&&hypot(px-pos[0],py-pos[1])<2.41;
    a.stream=follow(a.stream,a.drafting?1:0,7.4,dt);
    a.energy=min(100,a.energy+dt*a.stream*(a.hard?10.94:15.3));
    if(a.rival>=flightLength&&last<flightLength)a.crossing=clamp((flightLength-last)/(a.rival-last));
  }
}
function rivalCourse(t,a){
  const launch=10*(1-exp(-.677*t));
  const lap=2.881*sin(t*1.216)-2.4*sin(t*.731);
  return (a.rivalStart||0)+a.opponent*t+launch+lap;
}
function trialSignal(type,h,life=.72){
  trial.signals.push({t:flyingTime,type,life,start:playerP.slice(),d:h?.d??gameZ,i:h?.i});
}
function hitDragon(amount,parry=false){
  const a=trial;
  if(!a.boss||chapter!==2)return;
  a.boss=max(0,a.boss-amount);a.damagedAt=flyingTime;
  a.attacks.push({t:flyingTime,p:playerP.slice(),power:parry?3:1,remaining:a.boss});
  if(a.boss<=a.bossMax*.5&&!a.phaseTwo&&a.boss>0){
    a.phaseTwo=true;flash=.55;highLight=.75;trialSound('roar');
    notifyTrial('龙鳞碎裂',a.voyage?'苍龙虚弱 · 裂息双择':'第二阶段 · 避开半场红焰，迎击破绽珠','alarm',1.72);
  }
  if(!a.boss){
    a.defeat=flyingTime;trialSound('win');
    notifyTrial('苍龙已降','守住纸鹤，飞向终点','jade',2.4);
    score+=1000;
  }
}
function trialGate(r,bonus){
  const a=trial;
  if(!r.quality)return 0;
  const gain=r.jade?62:r.quality===2?20:13;
  a.energy=min(100,a.energy+gain);
  if(r.jade){
    a.healed++;const heal=a.hp<a.maxHp;
    a.hp=min(a.hp+1,a.maxHp);
    notifyTrial('青玉补给',heal?'修复一翼 · 风力 +62':'风力 +62','jade');
    trialSignal('mend',r);trialSound('mend');
    bonus=Math.round(bonus*.62);
  }else if(r.alt)bonus+=165;
  if(chapter===2&&a.boss)hitDragon(1);
  if(a.voyage)bonus=sectorGate(r,bonus);
  return bonus;
}
function dangerName(h){
  if(h.type==='storm')return '雷幕';
  return h.type==='pearl'?'龙珠':h.type==='fire'?'龙息':h.type==='mine'?'双星':h.type==='rotor'?'旋刃':h.vertical?'竖闸':'横闸';
}
function resolveHazard(h,before,x0,y0,dt){
  const a=trial,pearl=h.type==='pearl'&&!h.split;
  const k=clamp((h.d-before)/(gameZ-before||1));
  const x=mix(x0,px,k),y=mix(y0,py,k),time=flyingTime-(1-k)*dt;
  h.done=true;h.at=flyingTime;
  if((pearl||h.split)&&!a.boss)return;
  if(h.split){
    const zone=splitZone(h,x,y);
    const shieldLeft=a.lastGuard==null?0:a.window-(time-a.lastGuard);
    if(zone==='safe'){
      h.result=1;a.passed++;
      if(a.voyage)a.timer=min(a.clockCap,a.timer+.35);
      if(clearance(h,x,y,time)<.68){
        a.graze++;score+=125;a.energy=min(100,a.energy+9);
        notifyTrial('擦焰而过','+125  ·  风力 +9'+(a.voyage?'  ·  +0.35 秒':''),'gold',.81);
        trialSound('graze');drawScore();
      }else if(a.voyage){
        notifyTrial('稳健避焰','+0.35 秒','jade',.72);
      }
      return;
    }
    if(zone==='orb'&&shieldLeft>0){
      const precise=a.window-shieldLeft<=(a.hard?.16:.225);
      a.guard=0;a.lastGuard=null;a.blocks++;a.counters++;a.shieldColor=1;h.result=precise?4:3;
      if(precise){a.exact++;a.guardCD=0}
      else a.guardCD=min(a.guardCD,1.82);
      a.energy=min(100,a.energy+(precise?32:20));
      const bonus=precise?600:450,power=4+(a.voyage?2*voyage.build[9]:0),total=bonus+(a.voyage?280*voyage.build[9]:0);
      score+=total;
      trialSignal('parry',h);trialSound('perfect');
      highLight=1;flash=.68;flapForce=1;
      notifyTrial(precise?'极限破绽反击':'破绽反击','龙鳞 −'+power+'  ·  +'+total,'jade',1.15);
      hitDragon(power,true);
      if(a.voyage)sectorBlock(precise);
      drawScore();return;
    }
    if(!a.hurt){
      h.result=-1;a.damage++;a.hp--;a.hurt=1.04;a.slow=.91;a.bodyHit=.5;
      a.energy=max(0,a.energy-9);combo=0;
      if(a.voyage)sectorDamage();
      trialSignal('hit',h);trialSound('hit');
      notifyTrial(zone==='flame'?'撞上裂息龙焰':'撞上破绽龙珠','折损一翼 · 连穿中断','alarm',1.08);
      if(a.hp<=0)loseTrial('羽翼折尽',zone==='flame'?'半场红焰会击穿护盾，请提前飞向青色安全区。':'迎击破绽珠时请在提示变红后开盾弹反，或直接绕入安全区。');
    }
    drawScore();return;
  }
  const room=pearl?-1:clearance(h,x,y,time);
  const shieldLeft=a.lastGuard==null?0:a.window-(time-a.lastGuard);
  const blocked=shieldLeft>0&&h.type!=='fire';
  if(room>0&&!pearl){
    h.result=1;a.passed++;
    if(room<.68){
      a.graze++;score+=125;a.energy=min(100,a.energy+9);
      notifyTrial('擦刃而过','+125  ·  风力 +9','gold',.81);
      trialSound('graze');drawScore();
    }
    return;
  }
  if(blocked){
    const precise=a.window-shieldLeft<=(a.hard?.16:.225);
    a.guard=0;a.lastGuard=null;a.blocks++;a.shieldColor=1;h.result=precise?4:3;
    if(precise){a.exact++;a.guardCD=0}
    else a.guardCD=min(a.guardCD,pearl?1.91:2.42);
    a.energy=min(100,a.energy+(precise?27:16));
    const bonus=precise?350:175;score+=bonus;
    trialSignal('parry',h);trialSound(precise?'perfect':'block');
    highLight=.8;flash=.42;flapForce=1;
    const power=3+(a.voyage?2*voyage.build[9]:0),total=bonus+(a.voyage?280*voyage.build[9]:0);
    notifyTrial(precise?'完美弹反':pearl?'反弹龙珠':'御风破阵',pearl?'龙鳞 −'+power+'  ·  +'+total:(precise?'护盾重置  ·  ':'')+'+'+total,'jade',.99);
    if(pearl){a.counters++;hitDragon(power,true)}
    if(a.voyage)sectorBlock(precise);
  }else if(!a.hurt){
    h.result=-1;a.damage++;a.hp--;a.hurt=1.04;a.slow=.91;a.bodyHit=.5;
    a.energy=max(0,a.energy-9);combo=0;
    if(a.voyage)sectorDamage();
    trialSignal('hit',h);trialSound('hit');
    notifyTrial('撞上'+dangerName(h),'折损一翼 · 连穿中断','alarm',1.08);
    if(a.hp<=0)loseTrial('羽翼折尽',pearl?'龙珠会追踪纸鹤。等提示变成「现在弹反」再开盾。':h.type==='fire'?'龙息会击穿护盾。看到脚下红圈时，立刻向圈外飞。':h.type==='rotor'?'靠近旋刃外圈，留在两片刀刃之间。危险时用御风盾。':h.type==='storm'?'两片雷幕之间有一道会旋转的青色缺口。对准它中央的星标，或在撞击前开盾。':h.type==='mine'?'绕开红色双星，试着朝两颗星的中点飞。':'沿着两条青色边线之间的空隙通过，或在撞击前开盾。');
  }
  drawScore();
}
function stepTrial(dt,before,x0,y0){
  const a=trial;
  if(!a.active){
    a.active=true;
    if(chapter===2)trialSound('roar');
  }
  if(a.voyage&&!stepSector(dt,before,x0,y0))return;
  while(a.next<a.hazards.length){
    const h=a.hazards[a.next];
    if((h.type==='pearl'||h.type==='fire')&&!a.boss){h.done=true;a.next++;continue}
    if(h.d>gameZ){
      const eta=hazardETA(h);
      if(h.type==='pearl'&&a.phaseTwo&&a.boss>0&&!h.splitInit&&eta<=1.85){
        h.splitInit=true;
        if((a.splitCount++%2)===0){
          h.split=true;h.side=h.i%2?1:-1;
          h.flameEdge=-h.side*(a.hard?1.05:.15);
          h.orbX=-h.side*3.15;h.orbY=clamp(py*.25,-1.55,1.55);
          h.orbR=a.hard?1.85:2.15;h.trigger=h.d-gameZ;h.locked=flyingTime;
          trialSound('roar');
          notifyTrial('裂息双择',(h.side>0?'左移避焰':'右移避焰')+'  ·  或迎珠弹反破 4 鳞','alarm',1.18);
        }
      }
      if(h.type==='fire'&&eta<=1.38&&!h.locked){
        h.locked=flyingTime;h.x=px;h.y=py;h.trigger=h.d-gameZ;
        trialSound('roar');notifyTrial('龙息锁定','立即飞出红圈','alarm',.92);
      }
      if(!h.warned&&eta<(h.type==='pearl'?1.51:.94)){
        h.warned=true;trialSound(h.type==='pearl'?'danger':'warn');
      }
      if(h.type==='pearl'&&!h.urgent&&eta<a.window-.048){h.urgent=true;trialSound('now')}
      break;
    }
    a.next++;
    resolveHazard(h,before,x0,y0,dt);
    if(a.ended)return;
  }
  if((!a.voyage||a.mission)&&gameZ>=flightLength){
    const part=clamp((flightLength-before)/(gameZ-before||1));
    a.raceTime-=dt*(1-part);
    if(chapter===1)a.rival=rivalCourse(a.raceTime,a);
  }
  if(racing(a)&&a.rival>=flightLength){
    loseTrial('青鸾先行','穿过风环补充风力。利用直线加速，青色补给环可恢复 62 点风力。');
  }
}
function trialStars(a,idx=chapter){
  return [
    ['穿过 '+a.goal+' 环并抵达','正中 '+(a.hard?13:10)+' 次','全程无伤'],
    ['率先冲线','领先 '+(a.hard?25:50)+' 米','连穿 '+(a.hard?17:12)+' 环'],
    ['击破龙鳞并抵达','反弹 '+(a.hard?7:5)+' 颗龙珠','全程无伤']
  ][idx];
}
function trialFinish(){
  const a=trial;
  if(a.voyage&&!a.mission){a.won=true;a.ended=true;a.guard=0;return true}
  if(chapter===0&&hits<a.goal)return loseTrial('风印未齐','本次穿过 '+hits+' 环，还需 '+(a.goal-hits)+' 环。松开加速能留出更多转向时间。');
  if(chapter===1&&a.rival>=flightLength)return loseTrial('惜败青鸾','尽量保持连穿，利用补给环和直线加速反超。');
  if(chapter===2&&a.boss>0)return loseTrial('苍龙未伏','还剩 '+a.boss+' 片龙鳞。穿过风环击碎 1 片，反弹一颗龙珠击碎 3 片。');
  if(a.voyage){a.won=true;a.ended=true;a.guard=0;return true}
  a.ended=true;a.won=true;
  a.badges=[true,...[
    [perfect>=(a.hard?13:10),a.damage===0],
    [flightLength-a.rival>=(a.hard?25:50),maxCombo>=(a.hard?17:12)],
    [a.counters>=(a.hard?7:5),a.damage===0]
  ][chapter]];
  score+=a.hp*130+(chapter===1?max(0,Math.round((flightLength-a.rival)*6)):0);
  a.guard=0;a.guardCD=0;return true;
}
function loseTrial(title,tip){
  if(!trial||trial.ended)return false;
  trial.reason=title;trial.tip=tip;trial.ended=true;trial.won=false;
  trialSound('lose');flying='end';stateChanged();clearCommands();
  renderFrame(0);if(trial.voyage)endSector();else showDefeat();return false;
}
function trialRecord(){
  const a=trial;
  return {hard:a.hard,hp:a.hp,maxHp:a.maxHp,badges:a.badges,damage:a.damage,counters:a.counters,blocks:a.blocks,
    exact:a.exact,graze:a.graze,margin:Math.round(flightLength-a.rival),duration:+a.raceTime.toFixed(2),healed:a.healed,
    signals:a.signals,attacks:a.attacks,defeat:a.defeat,rivalStart:a.rivalStart,outcomes:a.hazards.map(h=>[h.at,h.result,h.locked,h.x,h.y,h.trigger])};
}
function saveTrial(run){
  const key=trialKey(chapter,trial.hard),old=trialBook[key],count=trial.badges.filter(Boolean).length;
  const unlocked=!skinReady(chapter+1);
  const best=!old||old.score<score;
  const fastest=!old?.echo||trial.raceTime*1000<old.echo.duration-.5;
  const echo=fastest?recordEcho(run):old.echo;
  trialBook[key]={score:max(score,old?.score||0),stars:max(count,old?.stars||0),wins:(old?.wins||0)+1,
    time:min(old?.time||1e6,run.trial.duration),clean:trial.damage===0||!!old?.clean,echo};
  $('progressPin').classList.add('new');
  writeStorage();
  return {best,unlocked,fastest,previous:old?.echo?.duration};
}
