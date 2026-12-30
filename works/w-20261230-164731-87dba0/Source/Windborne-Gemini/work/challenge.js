function journeyCode(v){return String(v.start+1)+String(v.seed).padStart(7,'0')}
function reportActions(v){
  return `<div class="routeNumber">航路码 <b>${journeyCode(v)}</b><i></i><button id="saveReport">${icons('cam')} 保存战报</button></div>`;
}
function bindReport(v,completed){
  const code=journeyCode(v);
  const result={stage:v.stage,score:completed?v.total:score,code,
    distance:v.distance+(completed?0:Math.floor(gameZ)),rings:v.rings+(completed?0:hits),
    returns:v.returns+(completed?0:trial.blocks),gems:v.gems+(completed?0:trial.crystals)};
  $('saveReport').onclick=()=>{
    if(!currentShot){renderFrame(0);currentShot=grabFrame()}
    const card=memento({idx:chapter,voyage:result,time:Date.now()},currentShot);
    exportCanvas(card,'逐风 · 远征第 '+v.stage+' 境 · '+code);
  };
}
function openCode(){
  openPanel('routeCode',`${head('CHALLENGE A FRIEND','输入航路码')}
    <p>输入战报上的八位数字，重现同一起点、机关和风环。每境结束后，都能保存自己的战报。</p>
    <form id="courseForm">
      <input autocomplete="off" type="text" inputmode="numeric" maxlength="12" id="courseInput" placeholder="8 位航路码" aria-label="八位航路码" autofocus>
      <p id="courseHint" aria-live="polite">${storedVoyage?'开始后将替换当前远征进度。':'试试 12610956，从晴岚屿出发。'}</p>
      <div class="voyageStart"><button type="button" class="soft" id="backToVoyage">返回</button>${primaryButton('codeStart','crane','开始挑战')}</div>
    </form>`);
  const field=$('courseInput'),note=$('courseHint'),go=$('codeStart').querySelector('strong');
  let confirm=false;
  const parse=()=>field.value.normalize('NFKC').replace(/[\s-]/g,'');
  const valid=code=>/^[123][0-9]{7}$/.test(code);
  field.oninput=()=>{
    confirm=false;go.textContent='开始挑战';
    const code=parse();
    note.textContent=valid(code)?'第一境 · '+chapters[+code[0]-1].name+(storedVoyage?'　/　已有远征存档':''):'请输入以 1、2 或 3 开头的八位数字。';
  };
  $('courseForm').onsubmit=e=>{
    e.preventDefault();
    const code=parse();
    if(!valid(code)){note.textContent='航路码无效，请核对八位数字。';field.focus();return}
    if(storedVoyage&&!confirm){
      note.textContent='将覆盖旧远征，再按一次确认。';go.textContent='确认替换';confirm=true;return;
    }
    const idx=+code[0]-1;
    if(chapter!==idx)prepareScene(idx);
    beginVoyage(Number(code.slice(1)));
  };
  $('backToVoyage').onclick=openVoyage;
}
