function readTrials(d){
  trialBook={};
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){
    const id=trialKey(i,j),b=d.trialBook?.[id];
    if(b?.echo&&!validEcho(b.echo,i))delete b.echo;
    if(b&&[b.stars,b.score,b.wins,b.time].every(Number.isFinite)&&b.stars>=1&&b.stars<=3&&b.time>0&&b.wins>0)trialBook[id]=b;
  }
  flightSkin=[0,1,2,3].includes(d.flightSkin)&&skinReady(d.flightSkin)?d.flightSkin:0;
}
function refreshTrialLine(){
  const sub=$('missionLine');
  if(!sub)return;
  const m=trialBook[trialKey(chapter,expert)];
  sub.innerHTML=`<b>${trialTag[chapter]}</b><i></i>${trialNames[chapter]}${m?medals(m.stars):''}`;
  document.querySelector('#seasons .pickerLabel span').innerHTML='选择航线<em> · '+trialNames[chapter]+'</em>';
  document.querySelectorAll('#locations .location').forEach((el,i)=>{
    let seal=el.querySelector('.seal');
    const n=max(trialBook[trialKey(i,0)]?.stars||0,trialBook[trialKey(i,1)]?.stars||0);
    if(!n)seal?.remove();
    else{
      if(!seal){seal=document.createElement('span');seal.className='seal';el.appendChild(seal)}
      seal.innerHTML=medals(n);
    }
  });
}
function medals(n){
  return '<span class="starRow" aria-label="'+n+' 星">'+[0,1,2].map(i=>'<i class="'+(n>i?'goldStar':'')+'">'+icons('medal')+'</i>').join('')+'</span>';
}
function difficultyBar(){
  return `<div class="levels" aria-label="选择难度">
    <button data-hard="0" aria-pressed="${!expert}">破阵<span>四翼</span></button>
    <button data-hard="1" aria-pressed="${expert}">天险<span>双翼</span></button>
  </div>`;
}
function bindDifficulty(change){
  panel.querySelectorAll('[data-hard]').forEach(b=>b.onclick=()=>{
    const hard=b.dataset.hard==='1';
    if(expert===hard)return;
    expert=hard;uiNote();writeStorage();refreshTrialLine();change();
  });
}
function trialBrief(){
  const hp=expert?2:4,shield=expert?'0.48':'0.72';
  const controls=touchDevice?'左下长按加速，双击可锁定，右下开盾':'按住空格加速，按 E 或右键开盾';
  const task=[
    `穿过至少 <em>${expert?15:12} / 18</em> 个风环，活着抵达终点。`,
    `抢在 <em>青鸾</em> 前冲过终点，撞上机关会减速。`,
    `击碎苍龙的 <em>${expert?42:33}</em> 片龙鳞，再飞过终点。`
  ][chapter];
  const how=[
    '从青色缺口钻过闸门，绕开旋刃。快要撞上时开盾，挡下伤害。',
    '穿环补风，直线加速。跟在青鸾身后的青色尾流里，可以借风提速、恢复风力。',
    '穿环击碎 1 片龙鳞，开盾反弹龙珠击碎 3 片。遇雷幕对准中央星标。龙息穿盾，飞出红圈。'
  ][chapter];
  const special=expert?'动态风环更小，机关更密':'最后一瞬弹反，立即重置护盾';
  return `<div class="taskCard">
    <h3>${task}</h3><p>${how}</p>
    <div class="taskLine">${icons('shield')}<p>${controls}。护盾持续 ${shield} 秒，${special}。</p></div>
    <div class="taskLine">${icons('heart')}<p>起飞有 ${hp} 点耐久，青色补给环能修复 1 点。${touchDevice?'单指滑动控制方向。':'移动鼠标或按方向键控制纸鹤。'}</p></div>
  </div>`;
}
function openTrial(){
  if(!ok||forgeOpen||flying!=='home')return;
  if(changing){queuedChapter='brief';return}
  const old=trialBook[trialKey(chapter,expert)];
  const s=trialStars({goal:expert?15:12,hard:expert});
  const cap=skinReady(chapter+1)?'已获得':'首胜解锁';
  openPanel('brief',`
    <div class="trialCover location" data-route="${chapter}">
      <div class="art"></div>
      <div class="sigil">${trialEmblem(chapter)}</div>
      <div class="trialInk"><div>${theme.code}   /   ${theme.name}   ·   ${trialTag[chapter]}</div><h2 id="modalTitle">${trialNames[chapter]}</h2></div>
    </div>
    <div class="briefBody">
      ${difficultyBar()}
      ${trialBrief()}
      ${old?.echo?echoSwitch(old.echo):''}
      <div class="starList">${s.map((text,i)=>`<span>${icons('medal')}${i===0?'通关':text}</span>`).join('')}</div>
      <div class="beginLine"><div class="reward">${old?medals(old.stars)+'<b>最佳 '+old.score+' 分</b>':icons('feather')+'<span>'+cap+'<b>'+skinList[chapter+1].name+'</b></span>'}</div>
      ${primaryButton('embark','crane','迎风出发','autofocus')}</div>
    </div>`);
  $('embark').onclick=()=>startRun(false,true);
  bindDifficulty(openTrial);
  bindEcho();
}
function trialEmblem(i){
  return `<svg viewBox="-50 -50 100 100" class="emblem" aria-hidden="true">
   <circle r="46" stroke-width=".6"/><circle r="41" stroke-width="1" stroke-dasharray="1 4.367"/>
   <g stroke-width="1.4">${[
     [0,90,180,270].map(d=>`<g transform="rotate(${d})"><path d="M-5-8-10-26 0-38 7-27 2-12Z"/><path d="M-5-8 0-38 2-12Z" fill="currentColor"/></g>`).join('')+'<circle r="6"/>',
     '<path d="M-34-15-7-5 0 5 14-14 24-19 32-13 23-15 7 10 5 20-8 13ZM-16-28 3-3-7-5ZM-30 21-5 10M-18 23 4 16"/><path d="M-34-15-7-5 7 10-8 13Z" fill="currentColor"/>',
     '<path d="M-32-25-16-21-12-31-4-15 0-18 4-15 12-31 16-21 32-25 18-9 30-12 22 4 30 12 12 13 5 24 0 27-5 24-12 13-30 12-22 4-30-12-18-9ZM0-11 4-4 0 4-4-4ZM-11 13-4 10 0 13 4 10 11 13M-6 18H6"/><path fill="currentColor" d="M-22-6-7 1-9 5-16 3ZM22-6 7 1 9 5 16 3Z"/>'
    ][i]}</g></svg>`;
}
function trialPrompt(){
  return [touchDevice?'滑动穿环 · 走青色缺口':'穿环集印 · 躲开红色机关',touchDevice?'按住加速，抢先冲线':'按住空格加速，抢先冲线',touchDevice?'龙珠逼近时，点右下角开盾':'龙珠逼近时，按 E 或右键弹反'][chapter];
}
function pauseTrialText(){
  if(trial.voyage)return voyagePauseText();
  return `${trialTag[chapter]} · ${trialStars(trial)[0]}<br>${touchDevice?'左下加速，右下开盾。':'空格加速，E 或右键开盾。'}青玉环能修复纸鹤。<br>极限弹反会重置护盾。`;
}
function resetTrialHud(){
  $('echoHud').hidden=true;
  document.querySelector('#road .echoPin')?.remove();
  $('feedback').classList.remove('special');$('feedback').style.opacity='';delete $('feedback').dataset.tone;
  $('instructions').classList.remove('shelve');$('marks').classList.remove('race');
  document.querySelector('#road .opponent')?.remove();
  if(!trial)return;
  if(trial.echo)$('road').insertAdjacentHTML('beforeend','<b class="echoPin" hidden>'+icons('crane')+'</b>');
  $('wingHealth').innerHTML=Array.from({length:trial.maxHp},()=>icons('heart')).join('');
  $('sealMeter').hidden=chapter!==2&&!trial.voyage;
  $('incoming').hidden=$('supplyTag').hidden=$('rivalTag').hidden=true;
  $('impact').style.opacity='0';$('feedback').classList.remove('special');
  $('instructions').classList.remove('shelve');
  $('marks').classList.toggle('race',chapter===1);
  if(racing(trial))$('road').insertAdjacentHTML('beforeend','<b class="opponent">'+icons('crane')+'</b>');
}
function mouseGate(g,u,v){
  if(!g?.alt)return g;
  const d=o=>{const p=camera.project([o.x,o.y,-o.d]);return hypot((p[0]-u)*aspect,p[1]-v)};
  return d(g)<d(g.alt)?g:g.alt;
}
function aimScale(){
  if(!trial)return 1;
  const h=trial.hazards[trial.next],g=route[nextGate];
  if(h&&g&&h.d<g.d&&h.type!=='pearl'&&h.d-gameZ<18)return .08;
  return trial.hard?.835:1;
}
function drawTrialHud(){
  const a=trial;if(!a)return;
  const msg=$('missionText'),meter=$('sealMeter');
  const lead=Math.round(gameZ-a.rival);
  msg.textContent=chapter===0?('风印  '+hits+' / '+a.goal+(hits>=a.goal?'  ·  冲线':'  ·  抵达终点')):
    chapter===1?(lead>=0?'领先青鸾  '+lead+' 米':'落后青鸾  '+(-lead)+' 米'):a.boss>0?'苍龙  ·  '+a.boss+' / '+a.bossMax+'  龙鳞':'苍龙已降  ·  抵达终点';
  if(a.drafting)msg.textContent+='  ·  借风';
  msg.classList.toggle('drafting',!!a.drafting);
  msg.classList.toggle('behind',chapter===1&&lead<0&&!a.drafting);
  if(chapter===1){
    const icon=document.querySelector('#road .opponent');
    if(icon)icon.style.left=clamp(a.rival/flightLength)*100+'%';
  }
  if(chapter===2)meter.firstElementChild.style.width=a.boss/a.bossMax*100+'%';
  const life=$('wingHealth');
  for(let i=0;i<a.maxHp;i++)life.children[i].classList.toggle('dead',i>=a.hp);
  life.classList.toggle('danger',a.hp===1);
  const guard=$('shield');
  guard.classList.toggle('raised',a.guard>0);
  guard.classList.toggle('empty',a.guardCD>0&&!a.guard);
  guard.querySelector('span').textContent=a.guard>0?'护盾中':a.guardCD>0?(Math.ceil(a.guardCD*10)/10).toFixed(1)+' 秒':'御风盾';
  guard.style.setProperty('--cd',clamp(1-a.guardCD/a.cooldown)*100+'%');
  $('surge').classList.toggle('empty',a.energy<=.01);
  $('guardian').querySelector('b').textContent='风力  '+Math.ceil(a.energy);
  $('guardian').querySelector('i').style.width=a.energy+'%';
  const inc=$('incoming'),haz=a.hazards[a.next],time=haz?hazardETA(haz):99;
  const limit=haz?.type==='pearl'?1.95:1.42;
  const visible=haz&&time>=0&&time<limit&&(haz.type!=='pearl'||a.boss)&&(haz.type!=='fire'||haz.locked&&a.boss);
  inc.hidden=!visible;
  $('instructions').classList.toggle('shelve',!!visible||flyingTime>4.6);
  if(visible){
    const pearl=haz.type==='pearl'&&!haz.split,prompt=time<=(a.window-.048);
    if(haz.split){
      const zone=splitZone(haz,px,py);
      if(zone==='safe'){
        inc.className='safe';
        inc.querySelector('b').textContent='◇';
        inc.querySelector('span').textContent='已入安全区';
      }else if(zone==='flame'){
        inc.className='danger';
        inc.querySelector('b').textContent='⊗';
        inc.querySelector('span').textContent=haz.side>0?'向左避焰':'向右避焰';
      }else{
        inc.className=prompt?'alert':'danger';
        inc.querySelector('b').textContent='◎';
        inc.querySelector('span').textContent=a.guard>0&&a.guard>=time?'护盾生效':prompt&&a.guardCD<=0?'现在弹反':'迎击破绽珠';
      }
      inc.querySelector('strong').textContent=(Math.ceil(time*10)/10).toFixed(1)+'s';
      inc.querySelector('i').style.width=clamp(time/limit)*100+'%';
    }else{
    const clear=!pearl&&clearance(haz,px,py,flyingTime+time)>.074;
    const action=a.guard>0&&a.guard>=time?'护盾生效':prompt&&a.guardCD<=0?'现在弹反':pearl?'龙珠锁定':haz.type==='mine'?'避开双星':haz.type==='rotor'?'避开旋刃':haz.type==='storm'?'穿过雷幕':haz.vertical?'左右闪避':'上下闪避';
    inc.className=clear?'safe':prompt?'alert':'danger';
    inc.querySelector('b').textContent=clear?'◇':pearl?'◎':haz.type==='mine'?'✦':haz.type==='rotor'?'✧':haz.vertical?'↔':'↕';
    inc.querySelector('span').textContent=haz.type==='fire'?clear?'已脱离龙息':'飞出红圈':clear?haz.type==='mine'?'已避开双星':'已对准缺口':action;
    if(haz.type==='fire')inc.querySelector('b').textContent=clear?'◇':'⊗';
    if(haz.type==='storm')inc.querySelector('b').textContent=clear?'◇':'ϟ';
    inc.querySelector('strong').textContent=(Math.ceil(time*10)/10).toFixed(1)+'s';
    inc.querySelector('i').style.width=clamp(time/limit)*100+'%';
    }
  }
  const info=$('feedback');
  if(a.notice>0&&flying==='play'){
    info.getAnimations().forEach(x=>x.cancel());
    info.classList.add('special');
    info.dataset.tone=a.tone;
    info.style.opacity=clamp(a.notice*4);
    $('resultWord').textContent=a.message;$('added').textContent=a.sub;
  }else if(info.classList.contains('special')){
    info.classList.remove('special');info.style.opacity='';delete info.dataset.tone;
  }
  $('impact').style.opacity=reduceMotion?'0':clamp(a.hurt*1.05)*.86;
  const rival=$('rivalTag'),supply=$('supplyTag');
  rival.hidden=true;supply.hidden=true;
  const pin=(el,point,raise)=>{
    const p=camera.project(point);
    if(p[2]<4||p[0]<.061||p[0]>.938||p[1]<.14||p[1]>.87)return;
    el.hidden=false;el.style.left=p[0]*100+'%';el.style.top=(p[1]-raise)*100+'%';
  };
  if(racing(a)&&abs(lead)<75)pin(rival,rivalPosition(),.065);
  const g=route[nextGate];
  if(g?.alt&&g.d-gameZ>8&&(!visible||haz?.d>g.d))pin(supply,[g.alt.x,g.alt.y+g.alt.radius*1.47,-g.d],.013);
  if(a.voyage)voyageMeter();
  if(a.echo)echoMeter(a);
}
function bookNav(trials){
  return `<div class="bookNav"><button id="logClassic" aria-pressed="${!trials}">经典飞行</button><button id="logTrials" aria-pressed="${trials}">破阵试炼</button></div>`;
}
function showTrialBook(){
  $('progressPin').classList.remove('new');
  const sum=Object.values(trialBook).reduce((n,v)=>n+v.stars,0);
  openPanel('book',`${head('FLIGHT LOG','飞行手记')}${bookNav(true)}
   <div class="trialSum">${difficultyBar()}<div>${icons('medal')} ${sum} / 18</div></div>
   <div class="logs">${chapters.map((c,i)=>{
    const b=trialBook[trialKey(i,expert)];
    return `<button class="logEntry location" data-route="${i}"><span class="art"></span><span class="logName">${trialNames[i]}<small>${c.name} · ${trialTag[i]}</small></span>
      <span class="logScore">${b?medals(b.stars)+`<small>${b.score} 分 · ${b.wins} 胜</small>`:'去挑战'}</span>${icons('next')}</button>`;
   }).join('')}</div><p class="logSub">${saveOn?'每关分别记录最高分与单局最高星级。':'当前环境只能在本页面保存记录。'}</p>`);
  $('logClassic').onclick=showBook;
  bindDifficulty(showTrialBook);
  panel.querySelectorAll('.logEntry').forEach((b,i)=>b.onclick=()=>{goHome(i);openTrial()});
}
function showDefeat(){
  const a=trial;
  const stats=chapter===1?['落后距离',max(0,Math.round(a.rival-gameZ))+' m']:chapter===2?['剩余龙鳞',a.boss]:['已集风印',hits+' / '+a.goal];
  openPanel('defeat',`<div class="loseEmblem">${trialEmblem(chapter)}</div>${head('TRY AGAIN',a.reason)}
    <p class="lostChapter">${theme.name}  ·  ${trialNames[chapter]}  ·  ${trialModes[+a.hard]}</p>
    <div class="stats"><div><strong>${Math.floor(clamp(gameZ/flightLength)*100)}%</strong><span>航程</span></div>
    <div><strong>${stats[1]}</strong><span>${stats[0]}</span></div><div><strong>${a.blocks}</strong><span>成功格挡</span></div></div>
    <p id="failureTip">${a.tip}</p>
    <div class="nextSteps">${btn('toMenu','home','首页')}${btn('reBrief','ring','换难度')}${primaryButton('again','loop','再战一次','autofocus')}</div>`);
  $('again').onclick=()=>startRun(false,true);
  $('toMenu').onclick=()=>goHome();
  $('reBrief').onclick=()=>{goHome();openTrial()};
}
function victoryTrial(run){
  const a=trial,{best,unlocked,fastest,previous}=saveTrial(run),meta=trialStars(a),shot=currentShot||(()=>{renderFrame(0);return grabFrame()})();
  const extra=chapter===1?['领先距离',max(0,run.trial.margin)+' m']:chapter===2?['反弹龙珠',a.counters]:['成功格挡',a.blocks];
  openPanel('result',`
    <div class="souvenir trialSouvenir"><canvas id="resultImage" aria-label="试炼留影"></canvas><div class="veil"></div>
    <div class="stamp"><span>${trialNames[chapter]}</span>${theme.name} · ${trialModes[+a.hard]}</div>
    <button id="postcard" class="soft">${icons('cam')}保存明信片</button></div>
    <div class="resultText trialResult">
      <div class="resultHeading"><h2 id="modalTitle">${['破阵而出','快过青鸾','苍龙归海'][chapter]}</h2>
      <p><em>${score}</em> 分</p><span>${best?'试炼新纪录':'试炼通过'}</span></div>
      <div class="starList won">${meta.map((text,i)=>`<span class="${a.badges[i]?'active':''}">${icons('medal')}${i===0?'通关':text}</span>`).join('')}</div>
      <div class="stats"><div><strong>${hits}<small> / ${route.length}</small></strong><span>穿环</span></div><div><strong>${extra[1]}</strong><span>${extra[0]}</span></div><div><strong>${a.exact}</strong><span>完美弹反</span></div><div><strong>${a.damage}</strong><span>受伤</span></div></div>
      <div class="paceLine">${icons('dial')} ${a.raceTime.toFixed(2)} 秒　·　${previous?fastest?'刷新纪录　快了 '+max(0,previous/1000-a.raceTime).toFixed(2)+' 秒':'个人最快 '+(previous/1000).toFixed(2)+' 秒':'已记录影子，可与自己竞速'}</div>
      ${unlocked?`<button id="newSkin">${icons('feather')} 解锁新纸鹤「${skinList[chapter+1].name}」 · 去试穿 ${icons('next')}</button>`:''}
      ${songWave(run)}
      <div class="songBtns">${btn('replay','play','重听旋律','aria-pressed="false"')}${btn('saveSong','note','保存音乐')}</div>
      ${saveOn?'':'<p class="footerMsg">本机限制存储，离开前请保存作品。</p>'}
      <div class="nextSteps">${btn('toMenu','home','首页')}${btn('again','loop','再战一次')}${primaryButton('nextScene','arrow',chapter<2?'下一试炼':a.hard?'试炼手记':'挑战天险','autofocus')}</div>
    </div>`);
  const image=$('resultImage');
  image.width=shot.width;image.height=shot.height;image.getContext('2d').drawImage(shot,0,0);
  $('postcard').onclick=()=>exportCanvas(memento(run,shot),'逐风 · '+trialNames[chapter]+' · 试炼明信片');
  attachMusic(run,$('contents'));
  $('toMenu').onclick=()=>goHome();$('again').onclick=()=>startRun(false,true);
  if(unlocked)$('newSkin').onclick=()=>{goHome();showForge(chapter+1)};
  $('nextScene').onclick=()=>{
    if(chapter===2&&a.hard){goHome();showTrialBook();return}
    if(chapter===2)expert=true;
    goHome((chapter+1)%3);openTrial();
  };
}
