// The two screen passes share a full screen triangle.
const panelVert=`
out vec2 uv;
void main(){
  uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  gl_Position=vec4(uv*2.-1.,0.,1.);
}`;
const waterVeil=new Geo();
const skyFrag=`
in vec2 uv;
out vec4 frag;
uniform vec3 right,up,front,sun,zen,mid,low,sea,disc,rays;
uniform float night,time,aspect;
uniform sampler2D noiseTex;
float noise(vec2 p) {return texture(noiseTex,p/256.).x-.5;}
float fbm(vec2 p) {
  mat2 m=mat2(1.56,1.24,-1.24,1.56);
  return noise(p)*.55+noise(m*p)*.25+noise(m*m*p)*.135+noise(m*m*m*p)*.065;
}
vec3 stars(vec2 p){
  vec2 b=floor(p), f=fract(p)-.5;
  vec3 k=texture(noiseTex,(b+.5)/256.).rgb;
  float s=smoothstep(.924,1.,k.z);
  float d=length(f-(k.xy-.5)*.66);
  return vec3(.83,.94,1.)*(1.-smoothstep(.0,.135*s+.005,d))*s*(.74+.25*cos(k.x*390.+time*2.));
}
void main(){
  vec3 rd=normalize((uv.x*2.-1.)*right+(uv.y*2.-1.)*up+front);
  float a=rd.y;
  vec3 color=mix(low,mid,smoothstep(-.073,.196,a));
  color=mix(color,zen,smoothstep(.054,.436,a));
  color=mix(color,sea,smoothstep(.015,.37,-a));
  vec2 v=rd.xy/(.5-rd.z)*1.5;
  float d=length(sun-rd);
  vec2 q=rd.xz/max(.07,a+.125);
  float cir=fbm(q*vec2(1.1,4.2)+vec2(time*.043,0.))+.28*fbm(q*vec2(1.1,15.));
  color+=max(0.,cir-.04)*.43*smoothstep(.025,.32,a)*(1.-night*.85);
  if(night>.001){
    float u=v.x*2.64-.3*sin(v.y*3.4+time*.15)+time*.022;
    float band=.36+.104*sin(u*2.)+.06*sin(u*3.3+.4)+.07*fbm(vec2(u*2.,time*.2+3.));
    float k=exp(-abs(v.y-band)*6.)*smoothstep(band-.05,band+.068,v.y);
    k*=.6+fbm(vec2(u*5.,time*.12))*.58+noise(vec2(u*85.,v.y*5.))*.18;
    color+=k*mix(vec3(.37,.17,.4),vec3(.08,.63,.49),sin(u*2.+time*.16)*.5+.5)*night;
    color+=(stars(v*118.)*.83+stars(v*56.+55.)*.73)*night*smoothstep(-.06,.23,a);
    color+=vec3(.22,.09,.25)*night*max(0.,fbm(v*5.+32.)+.21)*exp(-abs(v.y-.2+.29*v.x)*5.);
  }
  float discs=mix(.046,.066,night);
  float halo=exp(-d*3.96);
  color=mix(color,low,halo*.42*(1.-night));
  color=mix(color,rays,exp(-d*6.)*.514*(1.-night));
  color+=rays*(.021*exp(-d*2.1)+.243*exp(-d*9.)+.143*exp(-abs(d-discs)*43.))*(1.-night*.58);
  float sunD=1.-smoothstep(discs-.0015,discs+.0008,d);
  float moon=night*.125*(fbm(v*90.)+.5);
  color=mix(color,disc*1.1-moon,sunD);
  color+=vec3(1.,.93,.78)*.025*exp(-abs(d-.186)*400.);
  float lower=smoothstep(.06,.38,-a);
  if(lower>0.){
    vec2 fc=rd.xz/(-a)*4.+vec2(.01*time,-time*.03);
    float val=fbm(fc*2.)+fbm(fc*6.)*.42;
    color=mix(color,mid,lower*.27);
    color+=vec3(.85,1.,1.)*(val+.22)*.26*lower*(1.-night*.66);
  }
  frag=vec4(color,1.);
}`;
const objVert=`
layout(location=0) in vec3 pos;
layout(location=1) in vec4 color;
layout(location=2) in vec2 st;
layout(location=3) in float kind;
uniform mat4 vp;
uniform vec4 instance;
uniform vec3 eye;
uniform float time;
out vec4 C;
out vec2 uv;
out vec3 world;
out float dep;
flat out int K;
void main(){
  K=int(kind+.5);
  vec3 v=pos;
  if(K==29||K==30){
    float t=time*(K==29?.392:-.237)+instance.z*.327;
    mat2 turn=mat2(cos(t),sin(t),-sin(t),cos(t));
    if(K==29)v.xy=turn*v.xy;
    else v.xz=turn*v.xz;
  }
  world=instance.xyz+v*instance.w;
  if(K==4){
    world.x+=.053*sin(1.05*time+world.x+world.y*.42+world.z*.94);
    world.y+=.045*sin(1.27*time+world.x*1.77+world.z*.34);
  }
  if(K==5){
    world.x+=sin(2.07*time+2.6*world.y+world.z*.86)*st.y*.17;
    world.z+=cos(time*2.4+2.2*world.y+world.x)*st.y*.27;
  }
  C=color; uv=st;
  gl_Position=vp*vec4(world,1.);
  dep=gl_Position.w;
}`;
const objFrag=`
in vec4 C;
in vec2 uv;
in vec3 world;
in float dep;
flat in int K;
out vec4 frag;
uniform vec3 fog,sun,eye,lit,shadowHi,cloudLo,cloudMid,cloudHi,hazeGlow;
uniform vec3 pigmentLo,pigmentMid,pigmentHi,foil;
uniform float palette;
uniform float time,haze,night,hero;
uniform sampler2DArray clouds;
uniform sampler2D noiseTex;
float n(vec2 p){return texture(noiseTex,p/256.).r;}
float wavePrint(vec2 st) {
  vec2 a=st*vec2(8.,8.);
  vec2 cell=floor(a),p=fract(a);
  p.x=fract(p.x+cell.y*.5)-.5;
  float r=length(p*vec2(1.,.63));
  if(r>.51) r=length(vec2(abs(p.x)-.5,p.y*.63-.63));
  float k=(1.-smoothstep(.10,.175,abs(fract(r*6.)-.5)))*smoothstep(.025,.16,r);
  return k*(1.-smoothstep(.03,.13,fwidth(st.y)));
}
void main(){
  vec4 c=C;
  vec3 rd=normalize(world-eye);
  float dist=max(0.,dep-6.);
  float al=clamp(1.-length(rd-sun)*1.27,0.,1.);
  float f=1.-exp(-pow(max(.0001,dist*haze),1.42));
  vec3 sky=mix(fog,hazeGlow,al*al*.65);
  if(K>=20&&K<27){
    vec4 tex=texture(clouds,vec3(uv,float(K-20)));
    float value=tex.r*.858+tex.g*.396;
    float back=al*al*al;
    vec3 base=mix(cloudLo,cloudMid,clamp((value-.065)*1.47,0.,1.));
    base=mix(base,cloudHi,smoothstep(.569,1.115,value));
    base+=hazeGlow*(back*(.06+tex.g*.06)+smoothstep(.90,1.20,value)*.012);
    base+=hazeGlow*(1.-tex.a)*back*.72;
    c.rgb=mix(base,sky,f*.22)*C.rgb;
    c.a*=tex.a;
    frag=c;
    return;
  }
  if(K==31||K==32){
    vec3 normal=normalize(cross(dFdx(world),dFdy(world)));
    float rim=pow(1.-clamp(abs(dot(rd,normal)),0.,1.),3.);
    float lum=max(dot(reflect(rd,normal),normalize(vec3(.6,.81,.23))),0.);
    vec2 scaled=uv*vec2(57.,15.);
    float band=fract(scaled.x);
    float angle=fract(scaled.y+floor(scaled.x)*.5)-.5;
    float label=band+angle*angle*.91;
    float detail=1.-smoothstep(.32,.96,max(fwidth(scaled.x),fwidth(scaled.y)));
    if(K==31){
      float border=abs(label-.91);
      float flank=smoothstep(.4,.92,label);
      float fleck=.5+.5*sin(time*3.56-42.*uv.x+uv.y*8.);
      c.rgb*=1.-.17*(1.-flank)*detail;
      c.rgb+=vec3(.45,.84,.86)*(.38*rim+.576*pow(lum,14.));
      c.rgb+=vec3(.67,.79,.61)*(1.-smoothstep(.01,.121,border))*(.34+.31*fleck)*detail;
    }else{
      float segment=fract(scaled.x+.936*sin(uv.y*6.283));
      c.rgb*=1.-.245*detail*(1.-smoothstep(.04,.167,segment));
      c.rgb+=.061*detail*smoothstep(.81,.938,segment)+rim*.23;
    }
  }
  if(K==27){
    float wood=n(uv*vec2(15.,78.)+vec2(4.*sin(uv.x*1.1+uv.y*2.),0.));
    float grain=n(uv*vec2(3.,17.)+vec2(3.*sin(uv.x*.48+uv.y),0.));
    float knot=pow(.5+.5*cos(uv.y*2.83+sin(uv.x*.89)*1.2),6.);
    float border=abs(fract(uv.y*.451)-.5);
    vec2 tile=uv*vec2(1.,1.32);
    vec2 cell=floor(tile),st=fract(tile);
    st=fract(st+vec2(cell.y*.5,.03))-.5;
    float arc=length(st*vec2(1.,.91));
    float gilt=(1.-smoothstep(.011,.029,abs(arc-.26)))+(1.-smoothstep(.01,.03,abs(arc-.39)));
    gilt*=.7+.3*sin(uv.y*.8+time*.61);
    c.rgb*=.78+.16*grain+.066*wood+.092*knot;
    c.rgb+=vec3(.092,.036,.013)*gilt;
    c.rgb*=1.-.39*smoothstep(.456,.50,border);
    c.rgb=mix(c.rgb,vec3(.986,.548,.165),.55*(1.-smoothstep(.014,.032,abs(border-.399))));
    c.rgb+=vec3(.117,.035,.023)*max(0.,sin(uv.x*.92-2.2*time));
  }
  if(K==28){
    vec2 tile=uv*vec2(2.6,4.7);
    float rib=pow(.5+.5*cos(tile.x*6.283),8.);
    float seam=abs(fract(tile.y)-.5);
    c.rgb*=.79+.23*rib+.098*n(world.xz*23.)+.17*smoothstep(.29,.41,seam);
    c.rgb+=vec3(.055,.11,.09)*rib;
  }
  if(K==8 || K==9 || K==10 || K==11 || K==12){
    vec2 q=uv*2.-1.;
    float d=length(q);
    if(K==8) c.a*=max(0.,exp(-d*d*4.6)-.011);
    if(K==9) c.a*=sqrt(max(0.,1.-d))*(.16+exp(-19.*abs(q.x*q.y)*7.)*.87)+exp(-60.*d*d);
    if(K==10) c.a*=1.-smoothstep(.16,.99,d);
    if(K==11) c.a*=exp(-abs(q.x)*5.)*(1.-smoothstep(.5,1.,abs(q.y)));
    if(K==12) c.a*=1.-smoothstep(.1,1.,abs(q.x));
    frag=c;
    return;
  }
  if(K==0 || K==4 || K==5 || K==13 || K==29){
    vec3 ambient=mix(shadowHi,lit,clamp(.15+c.g*.93,0.,1.));
    c.rgb*=mix(vec3(1.),ambient,night*.43+.15);
    if(K==5) {
      vec2 p=abs(uv-.5);
      float pat=1.-smoothstep(.016,.027,abs(p.x-.36));
      pat+=1.-smoothstep(.013,.023,abs(p.y-.39));
      pat+=1.-smoothstep(.03,.06,abs(p.x+p.y*3.-.245));
      c.rgb=mix(c.rgb,vec3(1.,.85,.45),min(.86,pat));
    }
    if(K==13) {
      float k=sin(world.y*5.+world.x*2.+world.z*3.);
      c.rgb*=.982+.013*k+.026*n(world.xy*2.1+world.z);
    }
  }
  if(K==2||K==3||K==18||K==19){
    vec2 t=uv;
    float flecks=n(t*245.)-.5;
    float grain=n(t*vec2(73.,201.))-.5;
    vec3 paper=normalize(cross(dFdx(world),dFdy(world)));
    float rim=pow(1.-clamp(abs(dot(rd,paper)),0.,1.),3.);
    float shine=clamp(dot(reflect(rd,paper),normalize(vec3(.42,.78,.38))),0.,1.);
    float facet=abs(dot(paper,vec3(.54,.68,-.49)));
    if(K==18){
      c.rgb*=.87+.21*facet;
      c.rgb+=vec3(.49,.47,.36)*(.11+pow(shine,8.)+.49*rim);
    }else if(K==19){
      c.rgb+=vec3(.5,.78,.75)*(.59*rim+.16*facet+pow(shine,8.));
    }else{
    float dye=smoothstep(.12,.52,c.r-c.g)*smoothstep(.03,.42,c.r-c.b);
    vec3 ink0=mix(mix(pigmentLo,pigmentMid,smoothstep(.34,.9,c.r)),pigmentHi,smoothstep(.07,.42,c.g));
    if(palette>.5)c.rgb=mix(c.rgb,ink0,dye);
    c.rgb*=1.+flecks*.065+grain*.05;
    c.rgb*=.857+.179*facet;
    c.rgb+=.039*rim+.065*pow(shine,9.);
    if(K==2) {
      float ink=wavePrint(t)*(.165+.22*smoothstep(.32,.98,t.x))*smoothstep(.08,.27,t.x);
      float border=abs(t.x-.735);
      ink+=.96*(1.-smoothstep(.004,.007,border));
      ink+=.93*(1.-smoothstep(.0015,.004,abs(t.x-.701)));
      ink+=.94*(1.-smoothstep(.003,.006,abs(t.y-.038)));
      vec2 pt=(t-vec2(.45,.223))*vec2(1.,.435);
      float r=length(pt),phi=atan(pt.y,pt.x);
      float aa=max(.00088,fwidth(r));
      float petals=palette<.5?5.:palette<1.5?3.:palette<2.5?7.:8.;
      float floral=.047+.012*cos(phi*petals);
      ink*=smoothstep(.081,.085,r);
      ink+=.86*(1.-smoothstep(.001,.0035+aa,abs(r-.079)));
      ink+=.94*(1.-smoothstep(.0007,.002+aa,abs(r-.07)));
      ink+=.94*(1.-smoothstep(.001,.0035+aa,abs(r-floral)));
      ink+=.84*(1.-smoothstep(.001,.0025+aa,abs(r-.62*floral)));
      ink+=.91*(1.-smoothstep(.008,.014+aa,r));
      float diamond=abs(fract(t.y*28.+.5)-.5)*.031+abs(t.x-.718);
      ink+=.85*(1.-smoothstep(.01,.013+aa,diamond));
      float burnish=.78+.17*facet+.32*pow(shine,6.)+.19*rim+.14*cos(world.z*3.+time*.87);
      c.rgb=mix(c.rgb,foil*burnish+vec3(.055,.043,.023),clamp(ink,0.,1.));
    }
    c.rgb+=vec3(.032,.027,.013)*al;
    c.rgb*=mix(vec3(1.),lit*1.2,night*.45);
    }
  }
  if(K==6){
    float q=uv.x+.028*sin(uv.y*19.+time*3.);
    float fall=n(vec2(q*40.,uv.y*5.-time*3.5));
    float fo=n(vec2(q*114.,uv.y*7.-time*6.));
    c.rgb+=vec3(.18,.14,.1)*fall+vec3(.17,.15,.11)*smoothstep(.47,.88,fo);
    c.a*=clamp(1.-uv.y*uv.y*1.15,0.,1.)*(.95-.34*fall)*smoothstep(0.,.11,min(q,1.-q));
  }
  if(K==14) {
    float stripe=sin(uv.x*6.283*54.+sin(uv.y*6.283*5.)*1.4+time*1.7);
    c.rgb+=vec3(.16,.18,.14)*(.5+.5*stripe);
    c.a*=smoothstep(0.,.29,min(uv.y,1.-uv.y));
  }
  if(K==15) {
    float a=atan(uv.y-.5,uv.x-.5),r=length(uv*2.-1.);
    float l=sin(r*54.-time*2.6+.34*sin(a*14.+time));
    c.a*=(.08+.05*l+pow(max(0.,r),6.)*.27)*(1.-smoothstep(.97,1.,r));
  }
  if(K==16) {
    c.rgb+=vec3(.045,.07,.08)*(n(uv*244.)-.5);
    float t=smoothstep(.84,.97,n(uv*144.));
    c.rgb+=vec3(.23,.53,.58)*t;
  }
  if(K!=17){
    if(K==1||K==14||K==15)f*=.73;
    if(K==7) f*=.49;
    if(K==1)f=mix(f,1.,smoothstep(132.,345.,dist));
    c.rgb=mix(c.rgb,sky,f);
    c.a*=1.-smoothstep(388.,558.,dep);
    if(K==7)c.a=C.a;
  }
  frag=c;
}`;
const downFrag=`
in vec2 uv;
out vec4 frag;
uniform sampler2D scene;
uniform vec2 px;
void main(){
 vec3 c=texture(scene,uv+px).rgb+texture(scene,uv-px).rgb+
        texture(scene,uv+vec2(px.x,-px.y)).rgb+texture(scene,uv+vec2(-px.x,px.y)).rgb;
 c*=.25;
 float s=max(max(dot(c,vec3(.31,.58,.11)),min(c.r,c.g)),max(c.g,c.r)*.8);
 frag=vec4(c*smoothstep(.765,1.,s),1.);
}`;
const blurFrag=`
in vec2 uv;
out vec4 frag;
uniform sampler2D img;
uniform vec2 dir;
void main(){
 vec3 c=texture(img,uv).rgb*.227027;
 c+=(texture(img,uv+dir*1.384615).rgb+texture(img,uv-dir*1.384615).rgb)*.316216;
 c+=(texture(img,uv+dir*3.230769).rgb+texture(img,uv-dir*3.230769).rgb)*.070270;
 frag=vec4(c,1.);
}`;
const filmFrag=`
in vec2 uv;
out vec4 frag;
uniform sampler2D image,bloom,broad;
uniform float sprint,blink,night,hero;
uniform vec2 light;
uniform float ratio;
float noise(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))))-.5;}
void main(){
 vec2 t=uv-.5;
 float d=dot(t,t);
 vec3 c=texture(image,uv).rgb;
 if(sprint>.001){
    vec2 e=sprint*t*max(0.,d-.022)*.029;
    c=(c*2.+texture(image,uv+e).rgb+texture(image,uv+e*2.).rgb+texture(image,uv+e*3.).rgb)*.2;
    c.r=mix(c.r,texture(image,uv+e*.65).r,.48);
    c.b=mix(c.b,texture(image,uv-e*.52).b,.5);
 }
 vec3 b=texture(bloom,uv).rgb*.073+texture(broad,uv).rgb*.187;
 c+=b*(1.-c*.87)*(1.0+.44*night);
 float lum=dot(c,vec3(.299,.587,.114));
 c=mix(vec3(lum),c,1.083);
 c=(c-.5)*1.037+.5;
 vec2 f=(uv-light)*vec2(ratio,1.);
 float gl=length(f);
 vec2 a=(light-.5)*vec2(ratio,1.);
 vec2 h=t*vec2(ratio,1.);
 float flare=.043*exp(-length(h+a*.51)*18.)+.043*exp(-abs(length(h+a*1.32)-.052)*140.);
 c+=vec3(.69,.83,.71)*flare*(1.-night);
 c*=1.-.39*d;
 c+=blink*vec3(1.,.88,.52)*(.16+d*.7);
 c+=noise(gl_FragCoord.xy)*.014;
 frag=vec4(c,1.);
}`;
let skyShader,objectShader,downShader,blurShader,filmShader,emptyVAO;
let noiseTexture,cloudTexture;
let sceneRT,msRT,smallA,smallB,broadA,broadB,frames=[],scaleFactor=1,msaa=0;
function shaderProgram(vertex,fragment) {
  const program=gl.createProgram();
  function compile(src,type){
    let shader=gl.createShader(type);
    gl.shaderSource(shader,"#version 300 es\nprecision highp float;\nprecision highp int;\nprecision highp sampler2DArray;\n"+src);
    gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  compile(vertex,gl.VERTEX_SHADER);compile(fragment,gl.FRAGMENT_SHADER);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  const u={};
  for(let i=0;i<gl.getProgramParameter(program,gl.ACTIVE_UNIFORMS);i++){
    const name=gl.getActiveUniform(program,i).name;
    u[name]=gl.getUniformLocation(program,name);
  }
  return {program,u};
}
function bindTex(i,t,target=gl.TEXTURE_2D) {
  gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(target,t);
}
function initGL(images) {
  emptyVAO=gl.createVertexArray();
  skyShader=shaderProgram(panelVert,skyFrag);
  objectShader=shaderProgram(objVert,objFrag);
  downShader=shaderProgram(panelVert,downFrag);
  blurShader=shaderProgram(panelVert,blurFrag);
  filmShader=shaderProgram(panelVert,filmFrag);
  cloudTexture=gl.createTexture();bindTex(1,cloudTexture,gl.TEXTURE_2D_ARRAY);
  const w=images[0].width,h=images[0].height;
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY,Math.floor(Math.log2(w))+1,gl.RGBA8,w,h,images.length);
  const c=document.createElement("canvas");c.width=w;c.height=h;
  const ct=c.getContext('2d');
  images.forEach((im,i)=>{
    ct.clearRect(0,0,w,h);ct.drawImage(im,0,0,w,h);
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,w,h,1,gl.RGBA,gl.UNSIGNED_BYTE,c);
  });
  gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  const rnd=randomizer(2535),bytes=new Uint8Array(256*256*4);
  for(let i=0;i<bytes.length;i++)bytes[i]=floor(rnd(0,256));
  noiseTexture=gl.createTexture();bindTex(0,noiseTexture);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,256,256,0,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.generateMipmap(gl.TEXTURE_2D);
}
function target(w,h,samples=0){
  w=max(1,floor(w));h=max(1,floor(h));
  const rt={w,h,fbo:gl.createFramebuffer(),rbs:[]};
  gl.bindFramebuffer(gl.FRAMEBUFFER,rt.fbo);
  function rb(fmt,attach){
    const b=gl.createRenderbuffer();
    rt.rbs.push(b);
    gl.bindRenderbuffer(gl.RENDERBUFFER,b);
    if(samples>1)gl.renderbufferStorageMultisample(gl.RENDERBUFFER,samples,fmt,w,h);
    else gl.renderbufferStorage(gl.RENDERBUFFER,fmt,w,h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,attach,gl.RENDERBUFFER,b);
  }
  if(samples>1)rb(gl.RGBA8,gl.COLOR_ATTACHMENT0);
  else{
    rt.tex=gl.createTexture();bindTex(0,rt.tex);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,rt.tex,0);
  }
  if(samples>0)rb(gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT);
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('无法建立绘图缓冲区');
  frames.push(rt);
  return rt;
}
function resize(force=false) {
  const oldW=W,oldH=H;
  aspect=filmViewport?filmViewport.w/filmViewport.h:innerWidth/max(1,innerHeight);mobile=aspect<.9;
  const ratio=min(devicePixelRatio,2,Math.sqrt((detail>0?2840000:1200000)/(innerWidth*innerHeight)))*scaleFactor;
  W=max(2,Math.round(innerWidth*ratio));H=max(2,Math.round(innerHeight*ratio));
  if(filmViewport){W=filmViewport.w;H=filmViewport.h}
  if(!force&&oldW===W&&oldH===H&&frames.length)return;
  canvas.width=W; canvas.height=H;
  frames.forEach(f=>{gl.deleteFramebuffer(f.fbo);f.rbs.forEach(b=>gl.deleteRenderbuffer(b));if(f.tex)gl.deleteTexture(f.tex)});
  frames=[];
  msaa=detail>0&&scaleFactor>.74?min(4,gl.getParameter(gl.MAX_SAMPLES)):1;
  sceneRT=target(W,H,msaa>1?0:1);
  msRT=msaa>1?target(W,H,msaa):sceneRT;
  smallA=target(W/4,H/4);smallB=target(W/4,H/4);broadA=target(W/12,H/12);broadB=target(W/12,H/12);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
}
function screen(rt=null) {
  gl.bindFramebuffer(gl.FRAMEBUFFER,rt?rt.fbo:null);
  gl.viewport(0,0,rt?rt.w:W,rt?rt.h:H);
}
function startPass(shader) {
  gl.useProgram(shader.program); gl.bindVertexArray(emptyVAO);return shader.u;
}
const v3=(loc,val)=>gl.uniform3fv(loc,rgb(val));
const fullscreen=()=>gl.drawArrays(gl.TRIANGLES,0,3);
let sunVector,skyLight,sceneMix=1,boost=0,flash=0;
function beginRender(){
  screen(msRT);
  gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.depthMask(true);
  gl.clear(gl.DEPTH_BUFFER_BIT);
  const s=theme.sky;
  const u=startPass(skyShader);
  bindTex(0,noiseTexture);gl.uniform1i(u.noiseTex,0);
  sunVector=norm([theme.sun[0]*min(aspect/1.55,1.14),theme.sun[1]-.038*mobile*sceneMix,theme.sun[2]]);
  skyLight=camera.project(plus(camera.pos,sunVector));
  v3(u.right,scale(camera.right,camera.tan*aspect));v3(u.up,scale(camera.up,camera.tan));v3(u.front,camera.front);v3(u.sun,sunVector);
  v3(u.zen,s[0]);v3(u.mid,s[1]);v3(u.low,s[2]);v3(u.sea,s[3]);v3(u.disc,s[4]);v3(u.rays,s[5]);
  gl.uniform1f(u.time,clock);gl.uniform1f(u.night,theme.star);
  fullscreen();
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
  const o=startPass(objectShader);
  const idx=paletteIndex(),colors=skinList[idx].colors;
  v3(o.pigmentLo,colors[0]);v3(o.pigmentMid,colors[1]);v3(o.pigmentHi,colors[2]);v3(o.foil,colors[3]);gl.uniform1f(o.palette,idx);
  gl.uniformMatrix4fv(o.vp,false,camera.vp);v3(o.eye,camera.pos);
  gl.uniform1f(o.haze,theme.haze);gl.uniform1f(o.time,clock);gl.uniform1f(o.night,theme.star);
  v3(o.fog,theme.fog);v3(o.sun,sunVector);v3(o.lit,theme.shade[1]); v3(o.shadowHi,theme.shade[0]);
  v3(o.cloudLo,theme.cloud[0]);v3(o.cloudMid,theme.cloud[1]);v3(o.cloudHi,theme.cloud[2]);
  v3(o.hazeGlow,theme.sky[4]);gl.uniform1i(o.noiseTex,0);gl.uniform1i(o.clouds,1);
}
function drawGeo(geo,x=0,y=0,z=0,s=1,dynamic=false){
  if(!geo.n)return;
  if(dynamic)geo.upload();
  gl.uniform4f(objectShader.u.instance,x,y,z,s);
  gl.bindVertexArray(geo.vao);
  gl.drawArrays(gl.TRIANGLES,0,geo.n/10);
}
function endRender(){
  drawGeo(solid,0,0,0,1,true);
  gl.enable(gl.BLEND);gl.depthMask(false);
  gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  drawGeo(waterVeil,0,0,0,1,true);waterVeil.reset();
  drawGeo(mist,0,0,0,1,true);
  drawGeo(silk,0,0,0,1,true);
  gl.blendFunc(gl.SRC_ALPHA,gl.ONE);
  drawGeo(glow,0,0,0,1,true);
  gl.depthMask(true);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
  if(msaa>1){
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,msRT.fbo);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,sceneRT.fbo);
    gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT,gl.NEAREST);
  }
  screen(smallA);
  let u=startPass(downShader);bindTex(0,sceneRT.tex);gl.uniform1i(u.scene,0);
  gl.uniform2f(u.px,1/W,1/H);
  fullscreen();
  u=startPass(blurShader);gl.uniform1i(u.img,0);
  for(const [from,to,x,y] of [[smallA,smallB,1.13,0],[smallB,smallA,0,1.13],[smallA,broadB,1.56,0],[broadB,broadA,0,1.56]]){
    screen(to);bindTex(0,from.tex);gl.uniform2f(u.dir,x/to.w,y/to.h);fullscreen();
  }
  screen();
  u=startPass(filmShader);
  bindTex(0,sceneRT.tex);gl.uniform1i(u.image,0);
  bindTex(2,smallA.tex);gl.uniform1i(u.bloom,2);
  bindTex(3,broadA.tex);gl.uniform1i(u.broad,3);
  gl.uniform1f(u.night,theme.star);gl.uniform1f(u.sprint,reduceMotion?0:boost);
  gl.uniform1f(u.blink,reduceMotion?0:flash);gl.uniform1f(u.ratio,aspect);
  gl.uniform2f(u.light,skyLight[0],1-skyLight[1]);fullscreen();
}
