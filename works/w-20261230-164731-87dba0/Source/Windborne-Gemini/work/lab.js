function freezeTime(){cancelAnimationFrame(raf);last=performance.now();}
function forward(dt){
  const n=Math.ceil(dt*120);
  for(let i=0;i<n;i++){
    if(flying==='end')break;
    simulate(dt/n)
    if(playing()&&i%12===0&&route[nextGate]&&route[nextGate].d-gameZ<=19&&shotRank===-1){
      renderFrame(0);currentShot=grabFrame();shotRank=0;
    }
  }
  if(playing())drawMeter();
  renderFrame(0);
}
function setDemo(n,t=0,isAuto=true){
  freezeTime();if(panel.open)closePanel();goHome(n);startRun(isAuto);
  clock=0;forward(t);
}
