// Folds have independent paper coordinates so the print follows each wing.
let playerP=ZERO,bank=0,nose=0,steer=0,flapForce=0,wingHistory=[],birdPose;
function crane(t,hero) {
  const {pos,yaw,pitch,roll,size}=birdPose;
  const tr=transform(pos,yaw,pitch,roll,size);
  const trDir=transform(ZERO,yaw,pitch,roll,1);
  const T=(a,b,c,m,kind=3,u=U0,v=U1,w=U2)=>solid.tri(tr(a),tr(b),tr(c),m,kind,u,v,w);
  const Q=(a,b,c,d,m,kind=3,u=U0,v=U1,w=U2,z=U3)=>solid.quad(tr(a),tr(b),tr(c),tr(d),m,kind,u,v,w,z);
  const ivory=0xfff3d2,white=0xfffcf0,cream=0xf3e1c3,gold=0xffce65,red=0xe31e14,crimson=0xc71d1a,dark=0x861129,deep=0x6d0d22;
  const flap=t*2.13+sin(t*.81)+.16;
  const lift=sin(flap)*(.179-.077*hero+.112*flapForce)+.133+.169*hero+.14*flapForce-.142*boost;
  const colorway=skinList[paletteIndex()].colors;
  const foilCol=colorway[3];
  const rear=[0,.04,.84],front=[0,.08,-.70],spine=[0,.58,.15],spineFore=[0,.40,-.28],spineAft=[0,.34,.55],belly=[0,-.30,.04],bellyFore=[0,-.18,-.38],bellyAft=[0,-.16,.44];
  const headLift=.036*sin(t*1.61)+.014*sin(t*3.2);
  const neckSway=steer*.075;
  // Curved 3-segment origami neck with graceful forward S-arch & taper.
  const nStations=[
    {y:.14,z:-.54,w:.140,h:.112,d:.132},
    {y:.50+headLift*.24,z:-.89,w:.102,h:.084,d:.100,x:-neckSway*.35},
    {y:.92+headLift*.60,z:-1.16,w:.080,h:.072,d:.086,x:-neckSway*.7},
    {y:1.25+headLift,z:-1.47,w:.070,h:.066,d:.086,x:-neckSway}
  ];
  const neckPt=(st,sx,ox,oy,oz)=>[sx*(st.w+ox)+(st.x||0),st.y+oy,st.z+oz];
  const headX=-neckSway;
  const wingTips=[];

  // Central sculpted dorsal ridge & ventral keel seam for crisp close-up silhouette.
  metalStrip(tr(spineFore),tr(spine),size*.012,size*.010,foilCol,5);
  metalStrip(tr(spine),tr(spineAft),size*.010,size*.007,foilCol,5);
  metalStrip(tr(bellyFore),tr(belly),size*.010,size*.012,foilCol,5);
  metalStrip(tr(belly),tr(bellyAft),size*.012,size*.008,foilCol,5);

  for(const s of [-1,1]){
    const a=s*steer*.055;
    const theta=lift+a;
    const shoulder=[s*.13,.13,-.59],root=[s*.36,.07,.53],hp=[s*.38,.12,.04];
    const tY=2.88*sin(theta)+.10*sin(flap-.67);
    const sweep=.093*boost+.042*abs(steer)+.027*sin(flap-.79);
    const tip=[s*(2.92-sweep)*cos(theta),tY,.74+.198*cos(flap-.3)+sweep*3.82];
    const fold=lerp(root,tip,.22);fold[1]+=.076;
    const m=lerp(shoulder,tip,.30);m[1]+=.056;
    const mOut=lerp(shoulder,tip,.63);mOut[1]+=.028;mOut[2]-=.012;
    const b=lerp(root,tip,.085);b[1]-=.044;
    const tipLead=lerp(shoulder,tip,.88);tipLead[1]+=.026;tipLead[2]+=.015;
    const shade=s===1?1:.985;

    // Sculpted torso facets (replacing single flat diamond planes).
    T(belly,bellyAft,root,s===1?0x790f1e:0xb91c1d);
    T(bellyAft,rear,root,s===1?deep:dark);
    T(belly,hp,root,0x971225);
    T(belly,bellyFore,hp,s===1?0xc52b22:red);
    T(bellyFore,front,hp,s===1?0xd63424:0xeb3c25);
    T(front,shoulder,hp,ivory);
    T(root,rear,spineAft,s===-1?0xff5630:0xe32c1b);
    T(root,spineAft,spine,s===-1?0xee3f26:0xcf2318);
    T(shoulder,spineFore,front,white);
    T(shoulder,spine,spineFore,s===-1?0xfef6e4:0xffebd2);
    T(shoulder,hp,spine,s===-1?0xfdf2d9:0xffe0c0);
    T(spine,hp,root,s===-1?0xe9c5ac:0xffdbb9);

    // Layered shoulder covert fold bridging body & wing root.
    const covTip=lerp(hp,m,.58);covTip[1]+=.062;covTip[2]+=.02;
    const covBack=lerp(root,fold,.42);covBack[1]+=.058;
    T(shoulder,covTip,hp,s===1?0xffdfbf:0xfff1dc);
    T(hp,covTip,covBack,s===1?0xe63522:0xf54c2e);
    T(covBack,root,hp,s===1?0xb41928:0xcf2226);
    metalStrip(tr(shoulder),tr(covTip),size*.009,size*.005,foilCol,4);
    metalStrip(tr(covTip),tr(covBack),size*.006,size*.004,foilCol,4);

    // Main printed wing surfaces using exact barycentric UV at m = lerp(shoulder, tip, .30)
    // so the procedural wave & circular floral medallion remain undistorted on all 4 skins.
    const uvM=[.30,0];
    T(root,hp,fold,0x9d1831);
    T(shoulder,hp,m,tint(0xff4c28,shade),2,[0,0],[.043,.436],uvM);
    T(m,hp,tip,tint(0xff3e1f,shade),2,uvM,[.043,.436],[1,0]);
    T(hp,tip,fold,tint(0xe51d15,shade),2,[.043,.436],[1,0],[.24,.75]);
    T(hp,fold,root,0xbb1422,2,[.043,.436],[.24,.75],[0,1]);
    // Leading-edge thickness bevel & subtle cambered underside.
    T(shoulder,m,[s*.24,.155,-.43],s===1?0xffc45c:gold);
    T(m,tipLead,[s*.24,.155,-.43],s===1?0xffb84d:0xffcf6a);
    T(shoulder,[s*.16,.063,-.668],m,0xfff4d4);
    T(m,[s*.16,.063,-.668],tip,ivory);
    T(fold,tip,b,0xaa1126,2,[.24,.75],[1,0],[.08,.9]);
    T(root,b,fold,0xeb761f);
    T(root,rear,b,dark);
    T(b,rear,tip,0xffd59d);

    // Delicate trailing folded vanes sweeping cleanly along the wing plane.
    featherFold(tr,s,t,tip,shoulder,root,hero,size);

    // Metallic wing leading spar & upturned wingtip fold trim.
    const leading=lerp(shoulder,tip,.065);
    metalStrip(tr(leading),tr(m),size*.015,size*.011,foilCol,5);
    metalStrip(tr(m),tr(tip),size*.011,size*.003,foilCol,5);
    const edgeA=lerp(shoulder,tip,.92),edgeB=lerp(rear,tip,.90);
    edgeA[1]+=.024;edgeB[1]+=.018;
    T(edgeA,edgeB,tip,gold,18);
    T(tipLead,edgeA,tip,ivory,3);
    metalStrip(tr(tipLead),tr(tip),size*.006,size*.0025,foilCol,4);

    // Layered sweeping origami tail fan (primary spike + inner/outer plumes).
    const tailSway=sin(t*2.2)*.052;
    const tailTip=[s*.032,.67+tailSway,2.19];
    const ta=[s*.175,.09,.41],tb=[s*.048,.18,.52];
    T(ta,tailTip,tb,s===1?ivory:white);
    T(rear,ta,tailTip,0xeb3721);
    T(ta,[0,-.092,.59],tailTip,0xad1b28);
    Q(tb,[0,.25,.50],[0,tailTip[1]+.025,tailTip[2]+.02],tailTip,0xf5aa4b);
    const tailEdge=lerp(ta,tailTip,.72);
    const tailVane=[s*.20,.43+sin(t*2.19)*.046,1.82];
    const tailMid=[s*.31,.26+sin(t*2.16-.4)*.038,1.38];
    T(ta,tailEdge,tailVane,0xd22e1a);
    T(tb,tailEdge,tailVane,0xffc78c);
    T(ta,tailVane,tailMid,s===1?crimson:0xe83b24);
    T(root,ta,tailMid,s===1?dark:0x9e1828);
    metalStrip(tr(ta),tr(tailVane),.012*size,.003*size,foilCol,4);
    metalStrip(tr(tb),tr(tailTip),.009*size,.0025*size,foilCol,4);
    metalStrip(tr(ta),tr(tailMid),.008*size,.002*size,foilCol,4);

    // Articulated 3-segment curved neck with 4 distinct origami facets & subtle shading.
    for(let i=0;i<nStations.length-1;i++){
      const p0=nStations[i],p1=nStations[i+1];
      const d0=neckPt(p0,0,0,p0.h*.68,p0.d*.96),d1=neckPt(p1,0,0,p1.h*.65,p1.d*.94);
      const s0=neckPt(p0,s,0,0,.02),s1=neckPt(p1,s,0,0,.02);
      const v0=neckPt(p0,0,0,-p0.h*.62,-p0.d*.92),v1=neckPt(p1,0,0,-p1.h*.58,-p1.d*.88);
      const fCol=s===1?(i%2?0xec4828:0xd9311d):(i%2?0xff763f:0xf3552d);
      const cCol=s===1?(i%2?0xe8cba8:0xf0d7b8):(i%2?0xfff6e3:0xfae8cd);
      Q(s0,s1,d1,d0,fCol);
      Q(v0,v1,s1,s0,cCol);
      metalStrip(tr(d0),tr(d1),size*(.010-.0016*i),size*(.008-.0015*i),foilCol,4);
      if(i>0)metalStrip(tr(s0),tr(s1),size*.0058,size*.0048,foilCol,4);
    }
    // Delicate folded neck collar joining chest cleanly.
    const cL=neckPt(nStations[0],s,.02,-.01,.01),cF=neckPt(nStations[0],0,0,-.09,-.14),cB=neckPt(nStations[0],0,0,.09,.12);
    T(front,cL,cF,s===1?0xf2e0c4:ivory);
    T(shoulder,cB,cL,s===1?0xd62e1e:0xe93e28);

    // Sculpted crane head with noble red crown crest & backward plume.
    const nt=[headX,1.44+headLift,-1.52];
    const nh=[headX+s*.086,1.35+headLift,-1.60];
    const nh2=[headX,1.21+headLift,-1.56];
    const chin=[headX+s*.068,1.19+headLift,-1.50];
    const cheek=[headX+s*.098,1.26+headLift,-1.40];
    const neckJoin=neckPt(nStations[3],s,0,0,.02);
    const neckTop=neckPt(nStations[3],0,0,nStations[3].h*.62,nStations[3].d*.92);
    const neckBot=neckPt(nStations[3],0,0,-nStations[3].h*.55,-nStations[3].d*.85);
    const cap=[headX+s*.124,1.47+headLift,-1.24];
    const crown=[headX,1.56+headLift,-1.31];
    const plume=[headX+s*.03,1.51+headLift,-1.13];

    Q(neckJoin,neckBot,chin,cheek,s===1?0xffead0:0xfff8e6);
    Q(neckJoin,cheek,nt,neckTop,s===1?0xf1512d:0xff723c);
    T(cheek,nt,nh,red);
    T(cheek,nh,chin,0xc12323);
    T(nh,chin,nh2,0x702035);
    T(neckBot,chin,nh2,0xd78f6d);

    // Red-crowned crane peak & crest plume.
    T(cheek,nt,cap,0xdf2717);
    T(cheek,cap,neckTop,0x951a2e);
    T(nt,crown,cap,0xf23820);
    T(cap,crown,plume,s===1?crimson:0xff512e);
    T(neckTop,cap,plume,gold,18);
    metalStrip(tr(nt),tr(crown),.010*size,.006*size,foilCol,4);
    metalStrip(tr(crown),tr(plume),.007*size,.002*size,foilCol,4);

    // Tapered two-tone beak with crisp gold culmen ridge.
    const beak=[headX,.97+headLift,-2.08];
    const beakSide=[headX+s*.028,1.18+headLift,-1.74];
    T(nh,nt,beakSide,0xff9a44);
    T(nt,beak,beakSide,gold,18);
    T(nh,beakSide,beak,0xff7f2e);
    T(nh,beak,nh2,0x471635);
    metalStrip(tr(nt),tr(beak),.013*size,.002*size,foilCol,5);
    metalStrip(tr(nt),tr(cap),.011*size,.003*size,foilCol,5);

    // Eye socket trim, golden iris & bright pupil glint.
    const eye=[headX+s*.092,1.31+headLift,-1.51];
    const rnd=randomizer(61);
    sphereF(solid,tr(eye),scale([.014,.039,.041],size),0xffca6a,rnd,10,6,18,0);
    const pupil=tr(plus(eye,[s*.012,.001,-.001]));
    sphereF(solid,pupil,scale([.024,.027,.025],size),0x180f23,rnd,10,5,1,0);
    shine(plus(pupil,scale(sub(camera.pos,pupil),size*.0038)),.021*size,0xffffff,.96,10);
    wingTips.push(tr(tip));
  }

  knotwork(tr,hero,t,size);
  const anchor=tr([0,-.10,.53]);
  // Full 3D basis from birdPose so ribbons follow pitch, roll & yaw seamlessly in flight and forge.
  drawRibbons(anchor,trDir,hero,size);
  for(const p of wingTips) {
    shine(p,.23*size,0xffe18d,.46);
    shine(p,.136*size,0xfff8df,.89,9);
  }
  return wingTips;
}
function drawRibbons(anchor,trDir,hero,size){
  const localBack=norm(trDir([0,-.12,1]));
  const localRight=norm(trDir([1,0,0]));
  const localUp=norm(trDir([0,1,0]));
  // Gently blend backward direction toward horizontal world breeze in flight while preserving pitch/roll in forge.
  const blendBack=norm(lerp(localBack,norm([localBack[0],-.18,localBack[2]]),(1-hero)*.35));
  const gold=skinList[paletteIndex()].colors[3];
  // Small golden tail-clasp cap anchoring the twin silk ribbons cleanly.
  metalStrip(sub(anchor,scale(blendBack,.04*size)),plus(anchor,scale(blendBack,.05*size)),.045*size,.032*size,gold,6);
  for(let j=0;j<2;j++){
    const sideSign=j?1:-1;
    let a,b,c,e;
    for(let i=0;i<=56;i++){
      const t=i/56,f=sin(t*11-clock*2.5+j*1.41);
      const len=(j?4.12:5.48)*size*(1-.46*(1-hero))*(forgeOpen?.78:1);
      let p=plus(anchor,scale(blendBack,len*t));
      const w=sin(t*8-clock*1.9+j*1.31);
      const spread=sideSign*(.048+.24*t)*size;
      const swayLat=(w*.27*t-steer*t*t*(1-hero)*.46)*size;
      const swayVert=(.26*t*f-.19*sin(PI*t)-.08*t+hero*.24*t*t+nose*t*t*(1-hero)*.36)*size;
      p=plus(p,plus(scale(localRight,spread+swayLat),scale(localUp,swayVert)));
      const width=(j?.084:.122)*(1-.18*t)*size*(1-smooth(.83,1,t));
      const twist=cos(t*13-clock*2.9+j*1.5)*.45+.22;
      const normal=scale(norm(plus(localRight,scale(localUp,twist))),width);
      const left=sub(p,normal),right=plus(p,normal);
      const edge=lerp(left,right,.10),line=lerp(left,right,.90);
      const col=blend(j?0xc21121:0xa20f1c,j?0xff6539:0xff3723,.54+.46*w);
      if(i) {
        solid.quad(a,c,edge,left,gold,18);
        solid.quad(c,e,line,edge,col,3);
        solid.quad(e,b,right,line,gold,18);
      }
      if(i===52 && hero>.5)shine(p,.15*size,0xffdf66,.85,9);
      a=left;b=right;c=edge;e=line;
    }
  }
}
function trails(tips,dt){
  if(sceneMix>.1 || !dt){ if(sceneMix>.1)wingHistory=[]; }
  else {
    wingHistory.unshift({t:clock,p:tips});
    while(wingHistory.length>1 && clock-wingHistory[wingHistory.length-1].t>.52)wingHistory.pop();
  }
  if(wingHistory.length<2||sceneMix>.1)return;
  for(let i=0;i<2;i++) {
    const pts=wingHistory.map(h=>h.p[i]);
    strip(glow,pts,t=>(.12+.15*boost)*(1-t),t=>alpha(0xffc978,(1-t)*(.3+.35*boost)),12);
    strip(glow,pts,t=>.023*(1-t),t=>alpha(0xfff9bb,(1-t)*.91),7);
  }
}


