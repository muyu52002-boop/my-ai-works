"use strict";
const $ = id => document.getElementById(id);
const PI = Math.PI, TAU = PI*2;
const {cos,sin,sqrt,abs,min,max,exp,hypot,pow,floor,atan2} = Math;
const clamp = (t,a=0,b=1) => max(a,min(b,t));
const mix = (a,b,t) => a+(b-a)*t;
const smooth = (a,b,t) => { t=clamp((t-a)/(b-a));return t*t*(3-2*t); };
const ease = t => t*t*t*(t*(t*6-15)+10);
const follow = (a,b,s,dt) => mix(a,b,1-exp(-s*dt));
const plus = (a,b) => [a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const sub = (a,b) => [a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const scale = (a,k) => [a[0]*k,a[1]*k,a[2]*k];
const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const norm = a => scale(a,1/(sqrt(dot(a,a)) || 1));
const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const lerp = (a,b,t) => [mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
const ZERO=[0,0,0],UP=[0,1,0],RIGHT=[1,0,0], WHITE=[1,1,1];
const rgb = c => typeof c==="number"?[(c>>16&255)/255,(c>>8&255)/255,(c&255)/255]:c;
const tint = (c,k) => scale(rgb(c),k);
const blend = (a,b,t) => lerp(rgb(a),rgb(b),t);
const alpha = (c,a=1) => [...rgb(c).slice(0,3),a];
function randomizer(seed) {
  return (a=0,b=1) => {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return a+(b-a)*(seed/4294967296);
  };
}
function spline(a,b,c,d,t){
  return .5*(2*b + t*((c-a)+t*((2*a-5*b+4*c-d)+t*(3*(b-c)+d-a))));
}
function pointCurve(pts,t) {
  const n=pts.length-1,k=clamp(t)*n,i=Math.min(n-1,floor(k)),u=k-i;
  const a=pts[max(0,i-1)],b=pts[i],c=pts[i+1],d=pts[min(i+2,n)];
  return [spline(a[0],b[0],c[0],d[0],u),spline(a[1],b[1],c[1],d[1],u),spline(a[2],b[2],c[2],d[2],u)];
}
function rotated(p,yaw,pitch,bank) {
  const u=p[0]*cos(bank)-p[1]*sin(bank),v=p[1]*cos(bank)+p[0]*sin(bank);
  const w=p[2]*cos(pitch)+v*sin(pitch);
  return [u*cos(yaw)-w*sin(yaw),v*cos(pitch)-p[2]*sin(pitch),u*sin(yaw)+w*cos(yaw)];
}
function transform(pos,yaw,pitch,bank,k=1){
  const a=cos(yaw),b=sin(yaw),d=cos(pitch),e=sin(pitch),g=cos(bank),h=sin(bank);
  return p=>{
    const u=g*p[0]-h*p[1],v=h*p[0]+g*p[1],w=e*v+d*p[2];
    return [pos[0]+k*(a*u-b*w),pos[1]+k*(d*v-e*p[2]),pos[2]+k*(b*u+a*w)];
  };
}
class Camera {
  set(pos,pitch,yaw,roll,fovy,aspect) {
    this.pos=pos; this.aspect=aspect; this.tan=Math.tan(fovy*PI/360);
    this.right=rotated(RIGHT,yaw,pitch,roll);
    this.up=rotated(UP,yaw,pitch,roll);
    this.front=rotated([0,0,-1],yaw,pitch,roll);
    const x=scale(this.right,1/(this.tan*aspect)),y=scale(this.up,1/this.tan),w=this.front;
    const near=.08,far=1700,A=(far+near)/(far-near),B=-2*far*near/(far-near);
    this.vp=new Float32Array([x[0],y[0],A*w[0],w[0],x[1],y[1],A*w[1],w[1],x[2],y[2],A*w[2],w[2],
      -dot(x,pos),-dot(y,pos),B-A*dot(w,pos),-dot(w,pos)]);
  }
  project(p) {
    const q=sub(p,this.pos),z=dot(q,this.front),r=1/(this.tan*z);
    return [.5+dot(q,this.right)*r*.5/this.aspect,.5-dot(q,this.up)*r*.5,z];
  }
  at(u,v,z) {
    return plus(this.pos,plus(scale(this.front,z),plus(scale(this.right,(u-.5)*2*this.tan*z*this.aspect),scale(this.up,(.5-v)*2*this.tan*z))));
  }
}
const camera=new Camera();
const canvas=$('scene');
let gl;
const dataImages = [/*CLOUDS*/];
const chapters=[
  {name:"晴岚屿", en:"Isles of Dawn", line:"长风越海，青山浮在云端。", code:"01", bpm:82,
   sky:[0x084893,0x30a8d9,0xffefd2,0x76adce,0xffeed2,0xffdea0], sun:[.38,.268,-1],
   cloud:[0x3a60a0,0xabcde8,0xfff6dd], shade:[0x9da7d1,0xfff1ce], fog:0xbce0ed,
   leaf:[0x186660,0x5aa877,0x9ec269,0xffd268],bloom:[0xb63229,0xf45329,0xff932f,0xffd868],
   stone:[0x273954,0x54727d,0x8a9a94,0xe0c39c], grass:[0x267065,0x7ca653,0xe0c965],wood:0xbe3823, roofs:0x174b53,
   gate:0xffb841,accent:0xfc5b38, haze:.0072, star:0},
  {name:"落霞关", en:"Ember Passage",line:"夕照染红了归途的千盏灯。",code:"02", bpm:90,
   sky:[0x452976,0xe47478,0xffcb78,0xb56383,0xffe796,0xff9958],sun:[.455,.154,-1],
   cloud:[0x784076,0xed8081,0xffdc86],shade:[0x9975ae,0xffce88],fog:0xf59682,
   leaf:[0x672638,0xbf3630,0xff6630,0xffbb44],bloom:[0x91372e,0xf16824,0xffad1e,0xffe36a],
   stone:[0x342746,0x654159,0xa36761,0xe79c6d],grass:[0xa44834,0xef892d,0xffd35e],wood:0xb92322,roofs:0x41264b,
   gate:0xffdb75,accent:0xffac50,haze:.0079,star:.12},
  {name:"星潮海",en:"Sea of Stars",line:"等鲸群游过，星河就有了回声。",code:"03",bpm:75,
   sky:[0x0d1242,0x25468d,0x83cee6,0x282661,0xccfbff,0x6be1fa],sun:[.41,.303,-1],
   cloud:[0x28235b,0x465aab,0x83e7ed],shade:[0x5e59bf,0x86e7fc],fog:0x5978c7,
   leaf:[0x12396c,0x17659c,0x2da7b4,0x79fbd8],bloom:[0x5b488f,0xc275b6,0xff92c7,0xffcdde],
   stone:[0x101432,0x1f3360,0x395884,0x70b2bf],grass:[0x123566,0x117d83,0x66cace],wood:0x812f4a,roofs:0x223557,
   gate:0x61faff,accent:0x61e5f1,haze:.0065,star:1}
];
let chapter=0,theme=chapters[0];
let W=1,H=1,aspect=1,mobile=false,clock=0,frameId=0;
let detail=1,reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
let mouseX=0,mouseY=0;
const lightDir=norm([.81,1,-.56]);
const U0=[0,0],U1=[1,0],U2=[1,1],U3=[0,1];
class Geo {
  constructor(capacity=3072) {
    this.data=new Float32Array(capacity*10);this.n=0;
    this.buffer=null; this.alloc=0; this.vao=null;
  }
  reset(){this.n=0;return this}
  vert(p,c,kind=0,uv=U0){
    if(this.n>=this.data.length){
      const tmp=new Float32Array(this.data.length*2);
      tmp.set(this.data);this.data=tmp;
    }
    const a=this.data,i=this.n;
    if(typeof c==='number'){
      a[i+3]=(c>>16&255)/255; a[i+4]=(c>>8&255)/255; a[i+5]=(c&255)/255; a[i+6]=1;
    } else {
      a[i+3]=c[0];a[i+4]=c[1];a[i+5]=c[2];a[i+6]=c[3]??1;
    }
    a[i]=p[0];a[i+1]=p[1];a[i+2]=p[2];
    a[i+7]=uv[0];a[i+8]=uv[1];a[i+9]=kind;
    this.n+=10;
  }
  tri(a,b,c,m,kind=0,u=U0,v=U1,w=U2) {
    this.vert(a,m,kind,u);this.vert(b,m,kind,v);this.vert(c,m,kind,w);
  }
  quad(a,b,c,d,m,kind=0,u=U0,v=U1,w=U2,z=U3) {
    this.tri(a,b,c,m,kind,u,v,w);this.tri(c,d,a,m,kind,w,z,u);
  }
  fade(a,b,c,d,m,n,kind=0) {
    this.vert(a,m,kind,U0);this.vert(b,m,kind,U1);this.vert(c,n,kind,U2);
    this.vert(c,n,kind,U2);this.vert(d,n,kind,U3);this.vert(a,m,kind,U0);
  }
  upload(fixed=false){
    if(!this.n)return;
    if(!this.buffer) {
      this.vao=gl.createVertexArray();
      this.buffer=gl.createBuffer();
      gl.bindVertexArray(this.vao);
      gl.bindBuffer(gl.ARRAY_BUFFER,this.buffer);
      const sz=[3,4,2,1];
      for(let i=0,k=0;i<4;k+=sz[i++]) {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i,sz[i],gl.FLOAT,false,40,k*4);
      }
    } else gl.bindBuffer(gl.ARRAY_BUFFER,this.buffer);
    if (fixed){
      gl.bufferData(gl.ARRAY_BUFFER,this.data.subarray(0,this.n),gl.STATIC_DRAW);
      this.data=null;
    }else{
      if(this.alloc<this.n){
        this.alloc=this.data.length;
        gl.bufferData(gl.ARRAY_BUFFER,this.alloc*4,gl.DYNAMIC_DRAW);
      }
      gl.bufferSubData(gl.ARRAY_BUFFER,0,this.data,0,this.n);
    }
    gl.bindVertexArray(null);
  }
  dispose(){
    if(this.vao) gl.deleteVertexArray(this.vao);
    if(this.buffer)gl.deleteBuffer(this.buffer);
    this.vao=this.buffer=null;this.alloc=0;
  }
}
const solid=new Geo(16384), silk=new Geo(12288),glow=new Geo(16384),mist=new Geo(2048);
function billboard(g,p,w,h,c,kind=8,angle=0){
  const r=scale(camera.right,w*cos(angle)*.5),u=scale(camera.up,h*cos(angle)*.5);
  const a=plus(r,scale(camera.up,w*sin(angle)*.5)),b=sub(u,scale(camera.right,h*sin(angle)*.5));
  const l=sub(p,a),k=plus(p,a);
  g.quad(sub(l,b),sub(k,b),plus(k,b),plus(l,b),c,kind);
}
function shine(p,size,c,k,kind=8){billboard(glow,p,size,size,alpha(c,k),kind)}
function strip(g,pts,width,col,kind=1,taper=false){
  let a,b,color;
  for(let i=0;i<pts.length;i++) {
    const t=i/(pts.length-1), p=pts[i];
    const dir=sub(pts[min(i+1,pts.length-1)],pts[max(i-1,0)]);
    const w=typeof width==='function'?width(t):width;
    const u=scale(norm(cross(dir,sub(camera.pos,p))),w*.5);
    const l=sub(p,u),r=plus(p,u),c=typeof col==='function'?col(t):col;
    if(i)g.fade(a,b,r,l,color,c,kind);
    a=l;b=r;color=c;
  }
}

