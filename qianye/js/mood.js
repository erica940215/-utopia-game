// 氣氛：接觸陰影、路燈光錐、窗光、日光束、飄塵、螢火蟲、落葉、薄霧、飛鳥、烏鴉、閃電
import * as Up from './upper.js';
import {A,T,U,prop} from './assets.js';
import {X,CUT,cutIn,isPhone,softEdge} from './gfx.js';
const PI=Math.PI,H_=PI/2,rn=(a=1,b)=>b==null?Math.random()*a:a+Math.random()*(b-a),cl=(v,a,b)=>v<a?a:v>b?b:v;
export const M_={on:true};
// ---- 貼圖都是現場畫的
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
const px=(w,h,f)=>cv(w,h,(x)=>{const d=x.createImageData(w,h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const[r,g,b,a]=f((i+.5)/w*2-1,(j+.5)/h*2-1);const k=(j*w+i)*4;d.data[k]=r;d.data[k+1]=g;d.data[k+2]=b;d.data[k+3]=a*255}x.putImageData(d,0,0)});
const ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
let R=null;function res(){if(R)return R;const flat=(w,d,y=0)=>{const g=new T.PlaneGeometry(w,d);g.rotateX(-H_);g.translate(0,y,0);return g};
 const dark=(t,o)=>new T.MeshBasicMaterial({map:t,color:0,transparent:true,opacity:o,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,toneMapped:false});
 const add=(t,c,o=1,x={})=>new T.MeshBasicMaterial({map:t,color:c,transparent:true,opacity:o,depthWrite:false,fog:false,blending:T.AdditiveBlending,...x});
 const round=px(64,64,(x,y)=>[0,0,0,(1-ss(.1,1,Math.hypot(x,y)))**1.3]),box=px(64,64,(x,y)=>[0,0,0,(1-ss(.45,1,Math.abs(x)))*(1-ss(.45,1,Math.abs(y)))]),strip=px(8,64,(x,y)=>[0,0,0,(1-ss(-1,1,y))**2.2]);
 const fogT=(()=>{const N=9,G=[...Array(N*N)].map(()=>Math.random());const n=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=ss(0,1,x-i),h=ss(0,1,y-j),g=(a,b)=>G[(a%N+N)%N+((b%N+N)%N)*N];return (g(i,j)*(1-f)+g(i+1,j)*f)*(1-h)+(g(i,j+1)*(1-f)+g(i+1,j+1)*f)*h};return px(128,128,(x,y)=>[255,255,255,(1-ss(.15,1,Math.hypot(x,y)))*(.35+.65*(n(x*3+4,y*3+4)*.65+n(x*7+3,y*7+3)*.35))])})();
 const glow=px(128,128,(x,y)=>[255,255,255,(1-ss(0,1,Math.hypot(x,y)))**2]),beam=px(4,64,(x,y)=>[255,255,255,(ss(-1,1,-y))**1.6]),win=px(32,32,(x,y)=>[255,255,255,.75+.25*(1-ss(.2,1.2,Math.hypot(x,y)))]);
 const cone=new T.CylinderGeometry(.16,3.5,5.5,20,1,true);cone.translate(0,2.8,0);
 // 燈光灑在窗外地上的梯形
 const spill=new T.BufferGeometry();spill.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,1.15,0,2.6,-1.15,0,2.6],3));spill.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,1,0,0,0],2));spill.setIndex([0,3,1,1,3,2]);spill.computeVertexNormals();
 const wg=add(win,0xffb766,.0);wg.side=T.DoubleSide;wg.onBeforeCompile=cutIn;wg.customProgramCacheKey=()=>'cutb';
 return R={flat,g:{aoR:flat(1,1),aoB:flat(1,1),aoW:flat(1,1),cone,pool:flat(1,1),halo:new T.PlaneGeometry(1,1),win:new T.PlaneGeometry(1,1),spill},m:{aoR:dark(round,.5),aoB:dark(box,.5),aoW:dark(strip,.42),cone:softEdge(add(beam,0xffc27a,0,{side:T.DoubleSide})),pool:add(glow,0xffb060,0),win:wg,spill:add(beam,0xffb060,0,{side:T.DoubleSide}),head:add(beam,0xfff0cc,0,{side:T.DoubleSide})},t:{round,box,glow,beam,fogT}}}
export const aoKit=()=>res();
// 給 stream 用：每次開局重建實例池
export function pools(Pool,Pl){const r=res();const mk=(k,g,m,cap)=>{Pl[k]=new Pool(r.g[g],r.m[m],cap,{cast:false,grow:1,show:200});Pl[k].ro=k.startsWith('ao')?1:4};mk('aoR','aoR','aoR',512);mk('aoB','aoB','aoB',1024);mk('aoW','aoW','aoW',2048);mk('lcone','cone','cone',128);mk('lpool','pool','pool',128);mk('wglow','win','win',512);mk('wspill','spill','spill',512)}
const LV=()=>X.q;// 0 流暢 1 均衡 2 高畫質

// ---- 會動的東西的接觸陰影
let dynR,dynB,moon;const M4=new T.Matrix4(),QQ=new T.Quaternion(),EU=new T.Euler(),V=new T.Vector3(),S3=new T.Vector3();
const inst=(g,m,n,ro)=>{const o=new T.InstancedMesh(g,m,n);o.frustumCulled=false;o.count=0;o.renderOrder=ro;o.instanceMatrix.setUsage(T.DynamicDrawUsage);X.scene.add(o);return o};
const at=(o,x,y,z,ry,sx,sy,sz)=>{if(o.count>=o.instanceMatrix.count)return;M4.compose(V.set(x,y,z),QQ.setFromEuler(EU.set(0,ry,0)),S3.set(sx,sy,sz));o.setMatrixAt(o.count++,M4)};

// ---- 場景層級的物件
let D=null;export function start(){const r=res(),s=X.scene;D={};dynR=inst(r.g.aoR,r.m.aoR,90,1);dynB=inst(r.g.aoB,r.m.aoB,70,1);
 {const g=new T.CylinderGeometry(.12,2.3,9,14,1,true);g.rotateX(-H_);g.translate(0,0,4.5);D.head=inst(g,r.m.head,12,4)}
 // 飄塵、落葉、螢火蟲：位置全在顯示卡上算，會跟著鏡頭繞回來
 {const n=isPhone?150:260,g=new T.BufferGeometry(),a=new Float32Array(n*3),b=new Float32Array(n*2);for(let i=0;i<n;i++){a[i*3]=Math.random();a[i*3+1]=Math.random();a[i*3+2]=Math.random();b[i*2]=Math.random();b[i*2+1]=i<n*.62?0:i<n*.8?1:2}g.setAttribute('position',new T.BufferAttribute(a,3));g.setAttribute('k',new T.BufferAttribute(b,2));
  const m=D.dm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{f:{value:new T.Vector3()},t:U.time,h:{value:600},a:{value:new T.Vector3()},c:{value:new T.Color(1,1,1)}},vertexShader:`attribute vec2 k;uniform vec3 f,a;uniform float t,h;varying vec4 v;varying float r;uniform vec3 c;
   void main(){float L=k.y>.5&&k.y<1.5?26.:22.,T=t*(k.y<.5?.25:k.y<1.5?1.:.35);vec3 w=k.y<.5?vec3(.5,-.06,.22):k.y<1.5?vec3(.9,-.85,.4):vec3(.3,.0,.2);vec3 s=position*vec3(L,k.y<.5?4.5:k.y<1.5?9.:2.6,L);vec3 p=s+w*T+vec3(sin(t*.7+k.x*40.),sin(t*.9+k.x*70.)*.35,cos(t*.6+k.x*50.))*(k.y>1.5?1.3:.45);
   vec3 q;q.xz=mod(p.xz-f.xz+L*.5,L)-L*.5+f.xz;float H=k.y<.5?4.5:k.y<1.5?9.:2.6;q.y=mod(p.y,H)+.15;vec4 m=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*m;
   float e=smoothstep(L*.5,L*.3,length(q.xz-f.xz));if(k.y<.5){v=vec4(c*.9,.5)*a.x*e*(.35+.65*fract(k.x*17.));v.a*=.25;gl_PointSize=min((.035+.03*k.x)*h/-m.z,h*.0065);}
   else if(k.y<1.5){vec3 lc=mix(vec3(.42,.36,.10),vec3(.55,.24,.07),fract(k.x*9.))*c;float on=step(.45,fract(k.x*23.));v=vec4(lc,1.)*a.y*e*on;gl_PointSize=(.11+.05*k.x)*h/-m.z;}
   else{float bl=pow(max(0.,sin(t*(1.1+k.x)+k.x*60.)),6.);v=vec4(vec3(.75,1.,.25)*1.6,0.)*a.z*e*bl;gl_PointSize=.1*h/-m.z;}v*=smoothstep(.8,2.6,-m.z);gl_PointSize=min(gl_PointSize,h*.021);r=k.y<1.5&&k.y>.5?t*2.+k.x*30.:-1.;}`,
   fragmentShader:`varying vec4 v;varying float r;void main(){vec2 p=gl_PointCoord-.5;float d;if(r>=0.){float s=sin(r),c=cos(r);p=vec2(p.x*c-p.y*s,(p.x*s+p.y*c)*(1.6+sin(r*1.7)*.9));d=step(abs(p.y)+p.x*p.x*1.6,.36);}else d=smoothstep(.5,.08,length(p));if(d<.02||v.a+v.r<.004)discard;gl_FragColor=v*d;\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`});const o=new T.Points(g,m);o.frustumCulled=false;o.renderOrder=6;s.add(o)}
 // 貼地的薄霧
 D.mist=[];for(let i=0;i<(isPhone?7:12);i++){const m=new T.Mesh(r.g.aoR,new T.MeshBasicMaterial({map:r.t.fogT,transparent:true,opacity:0,depthWrite:false,fog:false}));m.scale.set(rn(12,20),1,rn(9,15));m.rotation.y=rn(6.3);m.userData={x:rn(40),z:rn(40),y:rn(.5,1.7),k:rn(.6,1)};m.renderOrder=5;m.visible=false;s.add(m);D.mist.push(m)}
 // 日光束：最多八扇窗
 {const g=new T.BufferGeometry();D.sp=new Float32Array(8*4*4*3);D.sc=new Float32Array(8*4*4*3);g.setAttribute('position',new T.BufferAttribute(D.sp,3));g.setAttribute('color',new T.BufferAttribute(D.sc,3));{const uv=new Float32Array(8*4*4*2);for(let i=0;i<32;i++)uv.set([0,0,1,0,1,1,0,1],i*8);g.setAttribute('uv',new T.BufferAttribute(uv,2))}const ix=[];for(let i=0;i<32;i++)ix.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3);g.setIndex(ix);D.shaft=new T.Mesh(g,new T.MeshBasicMaterial({map:px(64,4,x=>[255,255,255,(1-Math.abs(x)**2.2)**1.5]),vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false,side:T.DoubleSide}));D.shaft.frustumCulled=false;D.shaft.renderOrder=4;s.add(D.shaft)}
 // 飛鳥與烏鴉
 D.bird=[];D.crow=[];D.bT=rn(8,20);D.cT=0;D.wT=0;D.fl=0}

const wing=(s=1)=>{const g=new T.Group(),m=D.bm||(D.bm=new T.MeshStandardMaterial({color:0x17181b,roughness:.8,side:T.DoubleSide}));const b=new T.Mesh(D.bg||(D.bg=(()=>{const g=new T.SphereGeometry(.09,7,5);g.scale(.8,.75,1.9);return g})()),m);const h=new T.Mesh(D.hg||(D.hg=new T.SphereGeometry(.06,6,5)),m);h.position.set(0,.07,.17);const wg=D.wg||(D.wg=(()=>{const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute([0,0,.12,.42,0,.02,.34,0,-.12,0,0,-.12],3));q.setIndex([0,1,2,0,2,3]);q.computeVertexNormals();return q})());const l=new T.Mesh(wg,m),r=new T.Mesh(wg,m);r.scale.x=-1;g.add(b,h,l,r);g.scale.setScalar(s);b.castShadow=true;g.userData={l,r};X.scene.add(g);return g};
const flap=(g,a)=>{g.userData.l.rotation.z=a;g.userData.r.rotation.z=-a};

// ---- 每幀更新。o 帶著目前狀態：focus、nt、rain、ind、power、day、fog、cars、chars…
export function tick(dt,o){if(!D)return;const{G,ST,TN,p,nt,rain,ind,power,live,sfx,Gd}=o,q=LV(),r=R,t=U.time.value;
 // 風雲與濕度
 const W=X.uW;W[0]=t;W[1]=q?((1-nt)*.85*(1-rain*.6)+.12*nt)*(X.tp?.62:1):0;const wt=rain?1:0;X.wet=(X.wet??wt)+cl(wt-(X.wet??wt),-dt/160,dt/18);W[2]=X.wet;W[3]=rain;if(o.un){W[1]=0;W[2]=.8;W[3]=0}
 // 接觸陰影
 dynR.count=dynB.count=0;const near=(x,z,d)=>Math.abs(x-p.x)<d&&Math.abs(z-p.z)<d;
 const ch=(e,y=0)=>{if(e&&e.root.visible&&near(e.x,e.z,26))at(dynR,e.x,.055+y,e.z,0,1.15*(e.s||1),1,1.15*(e.s||1))};if(!o.car)ch(G.P);for(const m of G.mates)if(m.on&&!m.car)ch(m);for(const z of G.Z)ch(z);for(const n of G.npc||[])ch(n);dynR.instanceMatrix.needsUpdate=true;
 for(const c of G.cars)if(c.g&&near(c.x,c.z,34))at(dynB,c.x,.056,c.z,c.r,c.hw*2+.9,1,c.hl*2+.9);dynB.instanceMatrix.needsUpdate=true;
 // 車頭燈的光柱
 D.head.count=0;if(nt>.25)for(const c of G.cars)if(c.g&&(c.lights&&(c===G.drv||c.rem===2)&&c.fuel>0||c.ai&&nt>.35)&&near(c.x,c.z,34))for(const s of[-1,1]){const cs=Math.cos(c.r),sn=Math.sin(c.r),u=s*c.hw*.62;at(D.head,c.x+sn*c.hl+cs*u,.72,c.z+cs*c.hl-sn*u,c.r,1,1,1)}D.head.instanceMatrix.needsUpdate=true;r.m.head.opacity=.11*cl(nt*1.4,0,1);
 // 路燈與窗光
 const any=!power&&!!G.hooks.litAny?.(),L=power||any?cl((nt-.22)*1.9,0,1):0,fk=o.flick&&power?(Math.sin(t*31)*Math.sin(t*17.3)>.2?1:.25):1;r.m.cone.opacity=.085*L*fk;r.m.pool.opacity=.34*L*fk;r.m.win.opacity=.85*L*fk;r.m.spill.opacity=.3*L*fk;for(const k of['lcone','lpool','wglow','wspill'])if(ST.pools[k])ST.pools[k].m.visible=L>.01&&ST.pools[k].m.count>0;
 Up.litUp(power&&!o.un?L*fk:0);
 if((D.lT=(D.lT||0)-dt)<0){D.lT=any?.12:.5;const lv=X.lampV=power?null:l=>any&&!!G.hooks.lampOn(l);for(const l of ST.lamps){const v=power||lv(l);if(l.vs===v)continue;const was=l.vs;l.vs=v;const c=ST.pools.lcone,q=ST.pools.lpool;if(v){if(l.y>5&&l.ci!=null)c.set(l.ci,l.x,0,l.z,0);if(l.pi!=null){const s=any?16:11;q.set(l.pi,l.x,.068,l.z,0,s,1,s)}if(any&&was===false&&L>.05)G.hooks.lampSnd?.(l)}else{if(l.y>5&&l.ci!=null)c.hide(l.ci);if(l.pi!=null)q.hide(l.pi)}}}
 if((D.wT-=dt)<0){D.wT=.8;for(const e of ST.bl.values()){const b=e.b;if(!e.roof||!b.ops||!b.segs)continue;const lt=any||power?!!G.hooks.lit?.(b.cx,b.cz):false,on=L>.01&&!b.fk&&!G.S.off[b.id]&&(b.lab&&live?G.S.flags.labp:power?b.own||!live||lt||(b.idx*7)%5<=1:lt);if(e.wl===on&&!e.wd)continue;e.wl=on;e.wd=0;for(const w of b.ops){if(w.k!='win'||w.wg==null)continue;const g=ST.pools.wglow,s=ST.pools.wspill;if(on&&w.glass!==false&&!(w.lvl>1)){const n=w.out*.02,dim=w.curt?.55:1;g.set(w.wg,w.x+(w.ax?0:n),1.45,w.z+(w.ax?n:0),w.ax?0:H_,w.w-.08,1.14*dim,1);if(!w.curt)s.set(w.ws,w.x+(w.ax?0:w.out*.12),.058,w.z+(w.ax?w.out*.12:0),w.ax?(w.out>0?0:PI):(w.out>0?H_:-H_),w.w,1,1);else s.hide(w.ws)}else{g.hide(w.wg);s.hide(w.ws)}}}}
 // 日光束
 {const g=D.shaft,day=1-nt,k=q&&ind&&!rain?cl(day*1.2-.1,0,1):0;let n=0;if(k>.02&&X.sunDir){const d=X.sunDir,c=X.sun.color;for(const w of ind.ops){if(n>=8)break;if(w.k!='win'||w.curt||w.lvl>1)continue;const face=(w.ax?d.z:d.x)*w.out;if(face<.12)continue;const h=.5*w.w,y1=1.98,y0=.9,ln=y=>y/d.y;const A4=[[w.x-(w.ax?h:0),w.z-(w.ax?0:h)],[w.x+(w.ax?h:0),w.z+(w.ax?0:h)]];const top=A4.map(([x,z])=>[x,y1,z]),bot=A4.map(([x,z])=>[x,y0,z]);const dn=([x,y,z])=>[x-d.x*ln(y-.06),.06,z-d.z*ln(y-.06)];const md=A4.map(([x,z])=>[x,1.62,z]),m2=A4.map(([x,z])=>[x,1.26,z]);const F=[top,md,m2,bot].map(q=>[q[0],q[1],dn(q[1]),dn(q[0])]);const e=.17*k*face*(w.glass?1:1.15);for(const f of F){for(let j=0;j<4;j++){D.sp.set(f[j],(n*16+F.indexOf(f)*4+j)*3);const a=j<2?e:e*.2;D.sc.set([c.r*a,c.g*a,c.b*a],(n*16+F.indexOf(f)*4+j)*3)}}n++}}g.visible=n>0;g.geometry.setDrawRange(0,n*24);if(n){g.geometry.attributes.position.needsUpdate=true;g.geometry.attributes.color.needsUpdate=true}}
 // 飄塵等
 {const u=D.dm.uniforms;u.f.value.set(p.x,0,p.z);u.h.value=X.H*X.r.getPixelRatio()*1.6;const day=1-nt;u.a.value.set(q?(ind?.9*day:.42*day)*(X.tp?ind?.45:.22:1)*(1-rain):0,ind||G.hooks.onBoat?.()?0:(.55+.45*day)*(q?1:.5),ind||rain||G.hooks.onBoat?.()?0:nt*(q?1:0));u.c.value.copy(X.sun.color).multiplyScalar(.35+.75*day)}
 // 薄霧
 {const f=(o.fog||0),k=ind?0:cl((nt>.3?.55*nt:0)+(o.hour>4.5&&o.hour<8?.7:0)+f*1.6+rain*.25,0,1.6)*(q?1:0);for(const m of D.mist){const u=m.userData;const v=k*.1*u.k;m.visible=v>.004;if(!m.visible)continue;u.x+=dt*.55*u.k;u.z+=dt*.22;const L=44;m.position.set(((u.x-p.x)%L+L*1.5)%L-L/2+p.x,u.y,((u.z-p.z)%L+L*1.5)%L-L/2+p.z);if(X.tp){/* 平視時立起來面向鏡頭 */m.rotation.set(H_,X.az,0,'YXZ');m.position.y=1.5;m.scale.set(15*u.k+4,1,4.6)}else if(m.rotation.x){m.rotation.set(0,u.k*6,0);m.scale.set(16,1,12)}const cd=X.tp?ss(3,9,Math.hypot(m.position.x-X.cam.position.x,m.position.z-X.cam.position.z))*1.3:1;m.material.opacity=v*cd*(1-ss(13,22,Math.hypot(m.position.x-p.x,m.position.z-p.z)));m.material.color.copy(X.scene.fog.color).lerp(new T.Color(1,1,1),.25)}}
 // 鳥群飛過
 if((D.bT-=dt)<0&&!D.bird.length&&nt<.4&&!rain&&!ind){D.bT=rn(35,80);const a=rn(6.3),n=4+rn(6)|0;for(let i=0;i<n;i++){const g=wing(rn(1.1,1.5));g.userData.v=[Math.sin(a)*7,Math.cos(a)*7];g.userData.f=rn(9);g.rotation.y=a;const s=(i%2?1:-1)*(i+1>>1)*1.3,b=Math.abs(s)*.9;{const r=(X.tp?85:30)+b;g.position.set(p.x-Math.sin(a)*r+Math.cos(a)*s,(X.tp?15:7.5)+rn(1.2),p.z-Math.cos(a)*r-Math.sin(a)*s)};D.bird.push(g)}}
 for(let i=D.bird.length-1;i>=0;i--){const g=D.bird[i],u=g.userData;g.position.x+=u.v[0]*dt;g.position.z+=u.v[1]*dt;flap(g,Math.sin(t*9+u.f)*.7);if(Math.hypot(g.position.x-p.x,g.position.z-p.z)>(X.tp?110:46)){g.removeFromParent();D.bird.splice(i,1)}}
 // 地上的烏鴉，走近會飛走
 if(live&&nt<.75&&!o.un&&(D.cT-=dt)<0){D.cT=rn(5,11);if(D.crow.length<(isPhone?5:8)&&!ind){for(let k=0;k<8;k++){const a=rn(6.3),d=X.tp?rn(20,34):rn(11,20),x=p.x+Math.sin(a)*d,z=p.z+Math.cos(a)*d;if(Gd.blocked(x,z)||o.bldAt(x,z))continue;const n=1+rn(3)|0;for(let i=0;i<n;i++){const g=wing(.95);g.position.set(x+rn(-.9,.9),.1,z+rn(-.9,.9));g.rotation.y=rn(6.3);g.userData.h=rn(3);flap(g,1.35);D.crow.push(g)}break}}}
 for(let i=D.crow.length-1;i>=0;i--){const g=D.crow[i],u=g.userData,d=Math.hypot(g.position.x-p.x,g.position.z-p.z);if(!u.v){u.h-=dt;if(u.h<0){u.h=rn(.4,2.6);if(rn()<.5){g.rotation.y+=rn(-1,1);g.position.x+=Math.sin(g.rotation.y)*.16;g.position.z+=Math.cos(g.rotation.y)*.16}else u.pk=.35}if(u.pk>0){u.pk-=dt;g.rotation.x=.55*Math.sin(u.pk*9)}else g.rotation.x=0;if(d<(o.loud?9:4.2)||nt>.8){const a=Math.atan2(g.position.x-p.x,g.position.z-p.z)+rn(-.5,.5);u.v=[Math.sin(a)*rn(4,6),rn(2.6,3.6),Math.cos(a)*rn(4,6)];u.f=rn(9);g.rotation.set(-.2,a,0);if(!(D.cs>t)){D.cs=t+rn(18,40);sfx('crow',.32,rn(.9,1.15),g.position.x,g.position.z)}}}else{g.position.x+=u.v[0]*dt;g.position.y+=u.v[1]*dt;g.position.z+=u.v[2]*dt;flap(g,Math.sin(t*16+u.f)*.95)}if(d>(X.tp?62:34)||g.position.y>(X.tp?26:12)){g.removeFromParent();D.crow.splice(i,1)}}
 // 閃電
 if(D.fl>0){D.fl-=dt;const b=D.fl>.32||D.fl<.2&&D.fl>.05?1:0;X.sun.intensity+=b*5;X.hemi.intensity+=b*1.6}}
export function bolt(){if(D)D.fl=.42}
export const flashing=()=>D?.fl>0;
