// 湖和池塘：形狀、地形、水面、碼頭，還有水邊的動靜
import {A,T,surf} from './assets.js';
import {X,fx,puff,isPhone} from './gfx.js';
import {G,rn,clamp} from './actors.js';
import {TN,Gd,W,H,onRoad,inX,PX0,WW,MID} from './town.js';
import {sfx} from './sfx.js';
// k 哪一種水域（決定有什麼魚）；dk 碼頭方向：0 南 1 東 2 北 3 西（從岸邊往水裡走的反方向）
const DEF=[{id:0,k:'lake',n:'南湖',x:588,z:508,rx:36,rz:32,p:[.7,2.1,4],a:[.13,.08,.04],dk:[[3,-.15],[2,.2]],boat:2,lily:26,reed:34,rock:15,will:7},{id:1,k:'wood',n:'林中水潭',x:64,z:64,rx:19,rz:15,p:[2.4,.4,1],a:[.15,.1,.04],dk:[[1,0]],boat:0,lily:14,reed:20,rock:13,will:2},{id:2,k:'park',n:'公園荷花池',x:112.5,z:369.5,rx:9.4,rz:7.6,p:[.3,1.4,2],a:[.1,.05,.03],dk:[],boat:0,lily:17,reed:7,rock:12,will:2},{id:3,k:'farm',n:'灌溉水塘',x:603,z:322,rx:13,rz:5.8,p:[0,.8,3],a:[.06,.05,.03],dk:[],boat:0,lily:5,reed:15,rock:5,will:1},{id:4,k:'town',n:'社區魚塘',x:300,z:492.5,rx:9.4,rz:8.6,p:[1.2,3,.5],a:[.08,.07,.03],dk:[[0,.34]],boat:1,lily:8,reed:10,rock:7,will:2}];
export const LK=DEF,WL=-.2;
// 4.2 霧港的海：不是一圈一圈的湖，用陸地的形狀反過來算。u、v 是霧港裡面的座標
const bxd=(u,v,a,b,c,d,r)=>{const x=Math.abs(u-(a+c)/2)-(c-a)/2+r,z=Math.abs(v-(b+d)/2)-(d-b)/2+r;return Math.hypot(Math.max(0,x),Math.max(0,z))+Math.min(0,Math.max(x,z))-r};
const QU=[180,118,327,331],quay=(u,v)=>bxd(u,v,...QU,.5);
const seaD=(x,z)=>{const u=x-PX0,v=z;const n=Math.min(bxd(u,v,-600,-600,268,500,14),bxd(u,v,-600,400,202,526,12),bxd(u,v,-600,480,122,1200,20),Math.hypot(u-300,v-479)-28,bxd(u,v,230,461,306,496,8))+1.5*Math.sin(v*.07+1)+1.1*Math.sin(v*.16+u*.05)+.9*Math.sin(u*.13+2)+.5*Math.sin(u*.31+v*.27);return Math.min(n,quay(u,v))};
export const SEA={id:9,k:'sea',n:'霧港外海',sea:1,x:PX0+300,z:300,rx:100,rz:300,docks:[]};
export const onQuay=(x,z)=>quay(x-PX0,z)<0;
// 5.2 潮汐：月牙灣東邊的淺灘退潮會露出來。f 退了多少（0～1），y 海面降了多少，s 換算成離岸的深度
const sst0=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
export const TD={f:0,y:0,s:0,cv:null,gy:null},DROP=.85,UTD={value:0},FLAT=20;
export const bay=(x,z)=>{const u=x-PX0;return u<250||u>326||z<340||z>466?0:sst0(340,352,z)*(1-sst0(458,466,z))*(1-sst0(316,326,u))};
// 淺灘的坡很緩：把離岸距離換成「深度用的距離」
const dpt=(x,z,d)=>{if(d<=0)return d;const b=bay(x,z);if(!b)return d;return d+((d<FLAT?d*.16:FLAT*.16+(d-FLAT))-d)*b};
export const lv=x=>x>MID?WL-TD.y:WL;
export const tidal=(x,z)=>{const b=bay(x,z);if(b<.5)return false;const d=seaD(x,z);return d>-.6&&d<FLAT};
export const sdb=(x,z)=>seaD(x,z)-(FLAT+.5)*bay(x,z);
export const bed=(x,z)=>{const d=seaD(x,z);return d<-1.5?0:hgt(dpt(x,z,d))};
// 4.1 隨機小鎮：水域跟著地圖搬。形狀不變，只換位置、名字、碼頭朝哪邊
const DF0=DEF.map(d=>({x:d.x,z:d.z,n:d.n,dk:d.dk}));
export function lay(L){const si=LK.indexOf(SEA);if(si>=0)LK.splice(si,1);DEF.forEach((d,i)=>Object.assign(d,DF0[i]));if(!L)return;const[l,w,p,f,t]=DEF;Object.assign(l,{x:L.lake.x,z:L.lake.z,n:L.lake.n,dk:L.lake.dk});w.x=L.wood[0]*64+32;w.z=L.wood[1]*64+32;p.x=L.k[0]*64+48.5;p.z=L.k[1]*64+49.5;f.z=(L.farm+1)*64+2;t.x=L.pond[0]*64+44;t.z=L.pond[1]*64+44.5}
const rad=(l,t)=>1+l.a[0]*Math.sin(2*t+l.p[0])+l.a[1]*Math.sin(3*t+l.p[1])+l.a[2]*Math.sin(5*t+l.p[2]);
// 到水邊的距離，水裡是正的
export const sd=(l,x,z)=>{if(l.sea)return seaD(x,z);const u=(x-l.x)/l.rx,v=(z-l.z)/l.rz,q=Math.hypot(u,v);if(q<1e-4)return Math.min(l.rx,l.rz);const t=Math.atan2(v,u);const s=Math.hypot(Math.cos(t)*l.rx,Math.sin(t)*l.rz);return(rad(l,t)-q)*s*.96};
const box=(l,x,z,m)=>l.sea?x>PX0+90&&(x>PX0+170||z>470):Math.abs(x-l.x)<l.rx*1.3+m&&Math.abs(z-l.z)<l.rz*1.3+m;
const sdt=(l,x,z)=>l.sea?seaD(x,z)-18*TD.f*bay(x,z):sd(l,x,z);
export const lakeAt=(x,z,m=3)=>{for(const l of LK)if(box(l,x,z,m)&&sdt(l,x,z)>-m)return l;return null};
const sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
// 岸邊往下斜，水下再往深處走
const hgt=d=>d<-1.5?0:d<0?WL*sst(-1.5,.05,d):WL-1.35*sst(-.2,5,d);
export const ground=(x,z)=>{for(const l of LK){if(!box(l,x,z,2))continue;if(l.sea&&onQuay(x,z))return .02;for(const k of l.docks||[])if(Math.abs(x-k.x)<k.hw+.1&&Math.abs(z-k.z)<k.hd+.1)return .1;const d=sd(l,x,z);if(d<-1.5)return 0;if(l.sea){const q=TD.gy?.(x,z);if(q!=null)return q;return Math.max(WL-TD.y+(bay(x,z)>.3?-.3:.02),hgt(dpt(x,z,d)))}return Math.max(WL+.02,hgt(d))}return 0};
const onDock=(l,x,z,m=0)=>(l.docks||[]).some(k=>Math.abs(x-k.x)<k.hw+m&&Math.abs(z-k.z)<k.hd+m);
export const wet=(x,z)=>{const l=lakeAt(x,z,0);return l&&sdt(l,x,z)>.15&&!onDock(l,x,z)?l:null};
// 站在這裡能不能碰到水：回傳水域和朝水的方向
export function shore(x,z,ry=0,r=2.3){if(TD.cv){const q=TD.cv(x,z);if(q)return q.l?q:null}const l=lakeAt(x,z,r+.4);if(!l)return null;let b=null,bs=-1;for(let i=0;i<16;i++){const a=i*Math.PI/8;for(const q of[r*.6,r]){const u=x+Math.sin(a)*q,v=z+Math.cos(a)*q;const d=sdt(l,u,v);if(d<.2||onDock(l,u,v,.05))continue;let e=Math.abs(((a-ry)%6.28318+9.42478)%6.28318-3.14159);const s=Math.min(2.5,sd(l,x+Math.sin(a)*6,z+Math.cos(a)*6))*.55+(3.2-e)*.5-(q>r*.8?.5:0);if(s>bs){bs=s;b=a}}}return b==null?null:{l,a:b}}

let sdv=1;const rnd=()=>{sdv=(sdv*16807)%2147483647;return(sdv-1)/2147483646},rr=(a,b)=>a+rnd()*(b-a);
// 在小鎮生成完之後才挖：只清掉水裡的樹和雜物，其他編號都不動
export function gen(){const P=(m,x,z,r=0,o={})=>{const q={i:TN.props.length,m,x,z,r,s:o.s||1,y:o.y||0,tint:o.tint||null,k:1};TN.props.push(q);if(o.c)q.c=Gd.solid(x,z,o.c,o.c,{});return q};
 for(const l of LK){sdv=l.id*7919+4711;const R=Math.max(l.rx,l.rz)*1.35;const inn=(x,z,m)=>Math.abs(x-l.x)<R+3&&Math.abs(z-l.z)<R+3&&sd(l,x,z)>-m;
  TN.trees=TN.trees.filter(t=>{if(!inn(t.x,t.z,t.t=='bush'?1.2:1.6))return true;if(t.c)Gd.unsolid(t.c);if(t.q)Gd.unsolid(t.q);return false});
  for(const p of TN.props)if(!p.hid&&inn(p.x,p.z,1.5+(p.hw||.4))){p.hid=1;const c=p.c||p.soft;if(c){Gd.unsolid(c);p.soft=null}}
  TN.fences=TN.fences.filter(f=>{if(!inn(f.x,f.z,1.4)||f.gate)return true;for(const i of f.cells)Gd.clrBrk(i,f);Gd.rmCol(f.c);return false});
  TN.decals=TN.decals.filter(d=>!inn(d.x,d.z,1.4));TN.ruin=TN.ruin.filter(d=>!inn(d.x,d.z,.9));
  for(const f of[...TN.fur.values()])if(f.yard&&inn(f.x,f.z,1.2)){if(f.c)Gd.unsolid(f.c);TN.fur.delete(f.id);f.b.fur.splice(f.b.fur.indexOf(f),1)}
  // 碼頭
  l.docks=[];for(const[dir,off]of l.dk){const ax=dir%2,sg=dir==0||dir==1?1:-1;let e=0;for(let q=0;q<R;q+=.1){const x=ax?l.x+sg*q:l.x+off*l.rx,z=ax?l.z+off*l.rz:l.z+sg*q;if(sd(l,x,z)<-.75){e=q;break}}const L=6.8,c=e-L/2;const k={x:ax?l.x+sg*c:l.x+off*l.rx,z:ax?l.z+off*l.rz:l.z+sg*c,hw:ax?L/2:1,hd:ax?1:L/2,r:ax?Math.PI/2:0,dir};l.docks.push(k);P('dock',k.x,k.z,k.r,{y:.02});k.tip=ax?[k.x-sg*2.9,k.z]:[k.x,k.z-sg*2.9];k.post=ax?[k.x-sg*1.2,k.z+1.12]:[k.x+1.12,k.z-sg*1.2];
   // 碼頭入口清出一塊空地，樹和電線桿不要擋住人
   const cl=(x,z)=>ax?Math.abs(z-k.z)<3.4&&(x-k.x)*sg>-3.4&&(x-k.x)*sg<9:Math.abs(x-k.x)<3.4&&(z-k.z)*sg>-3.4&&(z-k.z)*sg<9;TN.trees=TN.trees.filter(t=>{if(!cl(t.x,t.z))return true;if(t.c)Gd.unsolid(t.c);if(t.q)Gd.unsolid(t.q);return false})}
  // 走不進去的範圍，半公尺一格，併成長條
  let run=[];const x0=Math.floor((l.x-R)*2)/2,x1=l.x+R,z0=Math.floor((l.z-R)*2)/2,z1=l.z+R;const open=new Map();const shut=(k,q)=>{Gd.solid((q.a+q.b)/2,(q.z0+q.z1)/2,(q.b-q.a)/2,(q.z1-q.z0)/2,{water:1});open.delete(k)};
  for(let z=z0;z<z1+.5;z+=.5){const row=[];let s=null;for(let x=x0;x<=x1+.5;x+=.5){const v=sd(l,x+.25,z+.25)>-.4&&!onDock(l,x+.25,z+.25);if(v&&s==null)s=x;if(!v&&s!=null){row.push([s,x]);s=null}}const seen=new Set();for(const[a,b]of row){const k=a+','+b;seen.add(k);const q=open.get(k);if(q)q.z1=z+.5;else open.set(k,{a,b,z0:z,z1:z+.5})}for(const[k,q]of[...open])if(!seen.has(k))shut(k,q)}for(const[k,q]of[...open])shut(k,q);
  // 水邊的植物和石頭
  const at=(t,m)=>{const q=rad(l,t);let x=l.x+Math.cos(t)*l.rx*q,z=l.z+Math.sin(t)*l.rz*q;const n=Math.hypot(Math.cos(t)*l.rx,Math.sin(t)*l.rz);x-=Math.cos(t)*l.rx/n*m;z-=Math.sin(t)*l.rz/n*m;return[x,z]};const clr=(x,z,m)=>!onDock(l,x,z,m);
  for(let i=0;i<l.reed;i++){const t=rr(0,6.283),m=rr(.05,1.1);const[x,z]=at(t,m);if(clr(x,z,1.3))for(let k=0;k<2;k++)P('reed',x+rr(-.5,.5),z+rr(-.5,.5),rnd()*6,{y:-.5+rr(0,.12),s:rr(.85,1.2)})}
  for(let i=0;i<l.lily;i++){const t=rr(0,6.283),m=rr(1.6,Math.min(l.rx,l.rz)*(l.k=='park'?.95:.45));const[x,z]=at(t,m);if(clr(x,z,1))P('lily',x,z,rnd()*6,{y:WL+.004,s:rr(.7,1.25)})}
  for(let i=0;i<l.rock;i++){const t=rr(0,6.283),m=rr(-.35,.6);const[x,z]=at(t,m);if(clr(x,z,1.6))P(['mrock3','mrock5','mrock3'][i%3],x,z,rnd()*6,{y:-.42+rr(0,.1),s:rr(.4,.85)})}
  for(let i=0,n=0;i<l.will*6&&n<l.will;i++){const[x,z]=at(rr(0,6.283),-rr(1.9,3));if(!clr(x,z,3.6)||Gd.blocked(x,z)||onRoad(x,z)||Gd.blocked(x+1,z)||Gd.blocked(x-1,z)||TN.pads.some(p=>Math.abs(p.x-x)<p.w/2+.4&&Math.abs(p.z-z)<p.d/2+.4&&p.m!='dirt'&&p.m!='ground'))continue;P('willow',x,z,rnd()*6,{s:rr(.5,.72),c:.24});n++}
  for(let i=0;i<l.boat;i++){const k=l.docks[i%Math.max(1,l.docks.length)];if(k){const s=i%2?-1:1;const x=k.hw>k.hd?k.x+rr(-.8,.4):k.x+s*2.15,z=k.hw>k.hd?k.z+s*2.15:k.z+rr(-.8,.4);if(sd(l,x,z)>1)P('boat',x,z,(k.hw>k.hd?Math.PI/2:0)+rr(-.08,.08),{y:WL-.16})}}
  TN.zones.push({k:'w_'+l.k,n:l.n,x:l.x,z:l.z,w:1})}}

// ---- 地面往下挖：和水域重疊的區塊改用有高低的網格
const bank={};export function bankMat(base){if(bank[base.uuid])return bank[base.uuid];const m=base.clone(),f=base.onBeforeCompile;m.defines={...base.defines};m.onBeforeCompile=s=>{f(s);s.uniforms.uMud={value:A.tex.ground};s.uniforms.uSnd={value:A.tex.plaster};s.fragmentShader='uniform sampler2D uMud,uSnd;float bkW=0.;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>',`{float q=n2(vG.xz*1.9)*.055+n2(vG.xz*6.)*.02;float w=smoothstep(-.012,-.085,vG.y+q-.035);vec3 mud=texture2D(uMud,vG.xz/2.6).rgb*vec3(.47,.43,.35);float by=step(${MID}.,vG.x);/* 海邊是濕的沙，有波浪留下的紋路 */float rp=sin(vG.x*6.5+n2(vG.xz*.7)*9.+vG.z*1.7)*smoothstep(-.16,-.3,vG.y);vec3 snd=texture2D(uSnd,vG.xz/4.).rgb*vec3(.552,.418,.216);mud=mix(mud,snd*vec3(.74,.7,.64)*(1.+.07*rp),by);diffuseColor.rgb=mix(diffuseColor.rgb,mud,w);diffuseColor.rgb*=mix(1.,mix(.5,.9,by),smoothstep(-.1,-.21,vG.y+q*.4));diffuseColor.rgb*=mix(1.,mix(.55,.72,by),smoothstep(-.3,-1.2,vG.y));bkW=w*by;}\n#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.34,bkW*.8);`)};m.customProgramCacheKey=()=>'bank'+base.customProgramCacheKey();return bank[base.uuid]=m}
export function chunkGround(x0,z0,S,mat,uv){const L=x0>MID?LK.filter(l=>l.sea):LK.filter(l=>!l.sea&&l.x+l.rx*1.3+2>x0&&l.x-l.rx*1.3-2<x0+S&&l.z+l.rz*1.3+2>z0&&l.z-l.rz*1.3-2<z0+S);if(!L.length)return null;const n=isPhone&&X.q<2?32:44,k=n+1,P=new Float32Array(k*k*3),U=new Float32Array(k*k*2),N=new Float32Array(k*k*3);const h=(x,z)=>{for(const l of L){const d=sd(l,x,z);if(d>-1.5)return hgt(l.sea?dpt(x,z,d):d)}return 0};let any=0;
 for(let j=0;j<k;j++)for(let i=0;i<k;i++){const x=x0+i*S/n,z=z0+j*S/n,q=j*k+i,y=h(x,z);if(y)any=1;P[q*3]=x;P[q*3+1]=y;P[q*3+2]=z;U[q*2]=x/uv;U[q*2+1]=-z/uv;const e=.25,a=y||h(x+.6,z)||h(x-.6,z)?h(x-e,z)-h(x+e,z):0,b=y||h(x,z+.6)||h(x,z-.6)?h(x,z-e)-h(x,z+e):0,m=Math.hypot(a,2*e,b);N[q*3]=a/m;N[q*3+1]=2*e/m;N[q*3+2]=b/m}if(!any)return null;
 const I=[];for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*k+i;I.push(a,a+k,a+1,a+1,a+k,a+k+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setIndex(I);const m=new T.Mesh(g,bankMat(mat));m.receiveShadow=true;m.matrixAutoUpdate=false;return m}

// ---- 水面
const mats={};function wmat(k='lake'){if(mats[k])return mats[k];const mat=mats[k]=new T.MeshStandardMaterial({color:0xffffff,roughness:.3,metalness:0,transparent:true,depthWrite:false,envMapIntensity:.22});mat.onBeforeCompile=s=>{s.uniforms.uTd=k=='sea'?UTD:{value:0};s.vertexShader='attribute float aD;uniform float uTd;varying float vD;varying vec3 vP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvD=aD-uTd;vP=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader='varying float vD;varying vec3 vP;\n'+s.fragmentShader.replace('#include <map_fragment>',`float tm=uW.x;vec2 p=vP.xz;float dp=smoothstep(.0,3.6,vD);
vec2 w1=vec2(wn(p*.9+vec2(tm*.32,tm*.11)),wn(p*.9+vec2(31.-tm*.17,tm*.27)))-.5,w2=vec2(wn(p*2.7+vec2(-tm*.5,tm*.33)),wn(p*2.7+vec2(17.+tm*.41,-tm*.36)))-.5;vec2 gw=w1*.21+w2*.15;
${k=='sea'?'vec3 sh=vec3(.09,.15,.12),de=vec3(.010,.040,.055);gw*=1.7;gw+=vec2(sin(p.x*.22+p.y*.09+tm*.7),cos(p.y*.19-p.x*.05+tm*.55))*.07;':'vec3 sh=vec3(.105,.125,.07),de=vec3(.012,.034,.036);'}diffuseColor.rgb=mix(sh,de,dp);diffuseColor.a=mix(.34,.95,smoothstep(-.1,2.3,vD));
float ed=vD-.1-.09*sin(tm*.9+wn(p*1.3)*6.);float fo=smoothstep(.16,.0,abs(ed))*(.35+.65*wn(p*4.+tm*.3));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.5,.54,.47),fo*.42);diffuseColor.a=max(diffuseColor.a,fo*.5)*smoothstep(-.42,-.12,vD);
if(uW.w>.01){vec2 rp=p*2.6,rc=floor(rp);float rt=fract(wh(rc)+tm*1.1);vec2 rd=fract(rp)-.5-.25*(vec2(wh(rc+3.),wh(rc+7.))-.5);float rl=length(rd);float rg=sin((rl-rt*.5)*40.)*smoothstep(.13,.0,abs(rl-rt*.5))*(1.-rt)*uW.w;gw+=rd/max(rl,.02)*rg*.32;}`).replace('#include <normal_fragment_maps>','normal=normalize(mat3(viewMatrix)*normalize(vec3(gw.x,1.,gw.y)));').replace('#include <emissivemap_fragment>',`
#ifdef USE_FOG
{float fr=.05+.95*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.2);totalEmissiveRadiance+=fogColor*fr*(.58+.3*gw.x)*mix(.4,1.,dp);}
#endif`)};mat.customProgramCacheKey=()=>'water'+k;return mat}
let V=[],JF=[],RI=[],rT=0,jT=6;
function surface(l){if(l.sea)return seaSurf();const nA=84,nR=9,P=[],D=[],I=[];for(let j=0;j<=nR;j++)for(let i=0;i<nA;i++){const t=i/nA*6.28318,u=Math.pow(j/nR,.62),q=rad(l,t);const n=Math.hypot(Math.cos(t)*l.rx,Math.sin(t)*l.rz);const x=Math.cos(t)*(l.rx*q*u+(j==nR?l.rx/n*.5:0)),z=Math.sin(t)*(l.rz*q*u+(j==nR?l.rz/n*.5:0));P.push(x,0,z);D.push(sd(l,l.x+x,l.z+z))}for(let j=0;j<nR;j++)for(let i=0;i<nA;i++){const a=j*nA+i,b=j*nA+(i+1)%nA;I.push(a,b,a+nA,b,b+nA,a+nA)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(P.map((_,i)=>i%3==1?1:0),3));g.setAttribute('aD',new T.Float32BufferAttribute(D,1));g.setIndex(I);const m=new T.Mesh(g,wmat());m.position.set(l.x,WL,l.z);m.receiveShadow=true;m.renderOrder=2;m.updateMatrix();m.matrixAutoUpdate=false;return m}
// 海面：靠岸的地方格子細一點，外面用大塊的
function seaSurf(){const st=isPhone?4:3,x0=PX0+96,x1=WW+36,z0=-48,z1=H+66,nx=Math.ceil((x1-x0)/st),nz=Math.ceil((z1-z0)/st),P=[],D=[],I=[],id=new Int32Array((nx+1)*(nz+1)).fill(-1),v=(i,j)=>{const k=j*(nx+1)+i;if(id[k]<0){id[k]=D.length;const x=x0+i*st,z=z0+j*st;P.push(x,0,z);D.push(Math.min(9,dpt(x,z,seaD(x,z))))}return id[k]};for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){if(seaD(x0+(i+.5)*st,z0+(j+.5)*st)<-st*1.2)continue;const a=v(i,j),b=v(i+1,j),c=v(i,j+1),d=v(i+1,j+1);I.push(a,c,b,b,c,d)}
 const q=(a,b,c,d)=>{const n=D.length;P.push(a,0,b,a,0,d,c,0,b,c,0,d);D.push(9,9,9,9);I.push(n,n+1,n+2,n+2,n+1,n+3)};q(x0+nx*st,-420,WW+520,H+460);q(PX0+268,-420,x0+nx*st,z0);q(PX0+122,z0+nz*st,x0+nx*st,H+460);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(P.map((_,i)=>i%3==1?1:0),3));g.setAttribute('aD',new T.Float32BufferAttribute(D,1));g.setIndex(I);const m=new T.Mesh(g,wmat('sea'));m.position.y=WL;m.frustumCulled=false;m.receiveShadow=true;m.renderOrder=2;m.updateMatrix();m.matrixAutoUpdate=false;m.visible=false;return m}
// 挖海：清掉水裡的東西，把走不進去的地方擋起來
export function genSea(){const l=SEA;if(!LK.includes(l))LK.push(l);const inn=(x,z,m)=>x>MID&&seaD(x,z)>-m;
 TN.trees=TN.trees.filter(t=>{if(!inn(t.x,t.z,t.t=='bush'?1.4:2))return true;if(t.c)Gd.unsolid(t.c);if(t.q)Gd.unsolid(t.q);return false});for(const p of TN.props)if(!p.hid&&!p.sea&&inn(p.x,p.z,.7+Math.min(1.5,p.hw||.4))){p.hid=1;const c=p.c||p.soft;if(c){Gd.unsolid(c);p.soft=null}}
 TN.decals=TN.decals.filter(d=>!inn(d.x,d.z,1.6));TN.ruin=TN.ruin.filter(d=>!inn(d.x,d.z,.9));TN.fences=TN.fences.filter(f=>{if(!inn(f.x,f.z,1.2)||f.gate)return true;for(const i of f.cells)Gd.clrBrk(i,f);Gd.rmCol(f.c);return false});
 for(const f of[...TN.fur.values()])if(f.yard&&inn(f.x,f.z,1)){if(f.c)Gd.unsolid(f.c);TN.fur.delete(f.id);f.b.fur.splice(f.b.fur.indexOf(f),1)}
 const open=new Map(),shut=(k,q)=>{Gd.solid((q.a+q.b)/2,(q.z0+q.z1)/2,(q.b-q.a)/2,(q.z1-q.z0)/2,{water:1});open.delete(k)},ed=(x,z)=>onQuay(x,z)||quay(x-PX0,z)<.8?-.1:-.35,rgn=(x,z)=>x>PX0+252&&x<PX0+330&&z>338&&z<468;
 for(let z=0;z<H;z+=.5){const row=[];let s=null;for(let x=PX0+90;x<WW;){const d=seaD(x+.25,z+.25),v=d>ed(x,z)&&!(rgn(x,z)&&tidal(x+.25,z+.25));if(v&&s==null)s=x;if(!v&&s!=null){row.push([s,x]);s=null}x+=z>337&&z<469&&x>PX0+240&&x<PX0+332?.5:Math.max(.5,Math.floor((Math.abs(d)-1.5)*.7*2)/2)}if(s!=null)row.push([s,WW]);const seen=new Set();for(const[a,b]of row){const k=a+','+b;seen.add(k);const q=open.get(k);if(q)q.z1=z+.5;else open.set(k,{a,b,z0:z,z1:z+.5})}for(const[k,q]of[...open])if(!seen.has(k))shut(k,q)}for(const[k,q]of[...open])shut(k,q);
 /* 淺灘：跟上面一樣併成長條，但是自己一組 */TS=[];TC=null;{const op=new Map();for(let z=338;z<468.5;z+=.5){const row=[];let s=null;if(z<468)for(let x=PX0+252;x<PX0+331;x+=.5){const v=rgn(x,z)&&tidal(x+.25,z+.25)&&seaD(x+.25,z+.25)>ed(x,z);if(v&&s==null)s=x;if(!v&&s!=null){row.push([s,x]);s=null}}const seen=new Set();for(const[a,b]of row){const k=a+','+b;seen.add(k);const q=op.get(k);if(q)q.z1=z+.5;else op.set(k,{a,b,z0:z,z1:z+.5})}for(const[k,q]of[...op])if(!seen.has(k)){TS.push(q);op.delete(k)}}}TD.f=TD.y=TD.s=UTD.value=0;gate(false);
 TN.zones.push({k:'w_sea',n:l.n,x:PX0+345,z:230,w:1})}
let TS=[],TC=null;
// 淺灘能不能走。開關的時候只動這一組
export function gate(open){if(open){if(TC)for(const c of TC)Gd.unsolid(c);TC=null}else if(!TC)TC=TS.map(q=>Gd.solid((q.a+q.b)/2,(q.z0+q.z1)/2,(q.b-q.a)/2,(q.z1-q.z0)/2,{water:1}))}
export const gateOpen=()=>!TC;
// 海面高低
export function level(f){if(Math.abs(f-TD.f)<1e-4)return;TD.f=f;TD.y=DROP*f;let a=-.2,b=5;for(let i=0;i<18;i++){const m=(a+b)/2;if(1.35*sst(-.2,5,m)<TD.y)a=m;else b=m}TD.s=UTD.value=f>0?a:0;const m=V[LK.indexOf(SEA)];if(m){m.position.y=WL-TD.y;m.updateMatrix()}}
export function start(){V=LK.map(l=>{const m=surface(l);X.scene.add(m);return m});JF=[];const rg=new T.RingGeometry(.86,1,28);rg.rotateX(-Math.PI/2);RI=[...Array(12)].map(()=>{const m=new T.Mesh(rg,new T.MeshBasicMaterial({color:0xcfe0dc,transparent:true,opacity:0,depthWrite:false}));m.visible=false;m.renderOrder=3;m.t=0;X.scene.add(m);return m})}
export function ripple(x,z,s=1,a=.5){const m=RI[rT++%RI.length];if(!m)return;m.position.set(x,lv(x)+.02,z);m.t=m.d=1.1+s*.35;m.s=s;m.a=a;m.visible=true}
export function splash(x,z,k=1,c=0xcfe0e0){for(let i=0;i<7*k;i++)puff(x+rn(-.1,.1),lv(x)+.05,z+rn(-.1,.1),{vx:rn(-1,1)*k,vy:rn(1.2,2.8)*Math.sqrt(k),vz:rn(-1,1)*k,c,a:c==0xcfe0e0?.55:.85,s0:.1,s1:.05,life:rn(.35,.6),g:9});ripple(x,z,.9*k,.65);ripple(x,z,1.6*k,.35)}
const FISH=['fcru','ftil','fbas','ftro'];
export function tick(dt,p){let nr=null;LK.forEach((l,i)=>{const d=Math.hypot(Math.max(0,Math.abs(p.x-l.x)-l.rx),Math.max(0,Math.abs(p.z-l.z)-l.rz));if(V[i])V[i].visible=l.sea?p.x>MID&&p.z<H+60:d<72;if(l.sea?p.x>MID&&sd(l,p.x,p.z)>-24:d<22)nr=l});
 for(const m of RI)if(m.visible){m.t-=dt;const u=1-m.t/m.d;m.scale.setScalar(.12+m.s*u);m.material.opacity=m.a*(1-u)*(1-u*.4);if(m.t<=0)m.visible=false}
 if(nr&&(jT-=dt)<0){jT=rn(1.2,4.5);const a=rn(0,6.283),q=Math.sqrt(Math.random())*.86,x=nr.sea?p.x+rn(-26,26):nr.x+Math.cos(a)*nr.rx*q,z=nr.sea?p.z+rn(-26,26):nr.z+Math.sin(a)*nr.rz*q;if(sdt(nr,x,z)>.9&&!onDock(nr,x,z,.4)){if(Math.random()<.22&&Math.hypot(x-p.x,z-p.z)>3){const m=new T.Mesh(A.geo[FISH[Math.random()*4|0]],A.mats.prop);m.castShadow=true;X.scene.add(m);JF.push({m,x,z,a:rn(0,6.283),t:0});splash(x,z,.7);sfx('water',.18,1.5,x,z)}else ripple(x,z,rn(.5,1.1),.3)}}
 for(let i=JF.length-1;i>=0;i--){const f=JF[i];f.t+=dt/.75;const u=f.t;f.m.position.set(f.x+Math.sin(f.a)*u*1.1,lv(f.x)-.1+Math.sin(Math.min(1,u)*Math.PI)*.75,f.z+Math.cos(f.a)*u*1.1);f.m.rotation.set(-1+u*2,f.a,0,'YXZ');if(u>=1){f.m.removeFromParent();splash(f.x+Math.sin(f.a)*1.1,f.z+Math.cos(f.a)*1.1,.8);JF.splice(i,1)}}}
// 畫在地圖上
export function draw(x){for(const l of LK){if(l.sea)continue;x.beginPath();for(let i=0;i<=60;i++){const t=i/60*6.28318,q=rad(l,t),a=l.x+Math.cos(t)*l.rx*q,b=l.z+Math.sin(t)*l.rz*q;i?x.lineTo(a,b):x.moveTo(a,b)}x.closePath();x.fillStyle='#7fa9b0';x.fill();x.strokeStyle='#5d8790';x.lineWidth=1;x.stroke();for(const k of l.docks||[]){x.fillStyle='#8a6a44';x.fillRect(k.x-k.hw,k.z-k.hd,k.hw*2,k.hd*2)}}}
// 舊存檔裡剛好站在水裡的人、車、東西，搬到岸上
export function dry(o,m=1.6){const l=lakeAt(o.x,o.z,m);if(!l||onDock(l,o.x,o.z))return false;const a=Math.atan2(o.x-l.x,o.z-l.z);for(let q=0;q<60;q+=.5){const x=o.x+Math.sin(a)*q,z=o.z+Math.cos(a)*q;if(sd(l,x,z)<-m&&!Gd.blocked(x,z)&&inX(x,3)&&z>3&&z<H-3){o.x=+x.toFixed(2);o.z=+z.toFixed(2);return true}}return false}
