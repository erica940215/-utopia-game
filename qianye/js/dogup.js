// 狗會成長：等級、穿的東西、學會的本事。狀態都放在 S.dog：xp 經驗、eq {v 背心, c 項圈燈}、sk 每種本事學了幾次、tc 今天教過幾次
import {A,T,prop} from './assets.js';
import {X} from './gfx.js';
import {G,rn,clamp} from './actors.js';
import {ITEMS} from './data.js';
import * as F from './fam.js';
import {sfx} from './sfx.js';
// ---- 等級
export const XP=[0,45,130,270,480],LN=['剛認識','熟了','好搭檔','老練','最好的朋友'];
export const lv=d=>{let l=1;while(l<5&&(d?.xp||0)>=XP[l])l++;return l};
export const mh=d=>85+15*lv(d);
export const bite=d=>12+4*lv(d);
export const size=d=>.84+.05*lv(d);
export const bar=d=>{const l=lv(d);return l>=5?1:((d.xp||0)-XP[l-1])/(XP[l]-XP[l-1])};
const tell=(t,b)=>F.on()?F.tell(t,1,b):G.hooks.dgsay?.(t,b);
export function xp(n){const d=G.S?.dog;if(!d||!G.auth)return;const a=lv(d);d.xp=Math.round(((d.xp||0)+n)*10)/10;const b=lv(d);if(b>a){d.hp=Math.min(mh(d),d.hp+20);tell(`${d.n}長大了，現在是「${LN[b-1]}」${Object.values(SK).some(s=>s.lv==b)?'，可以學新的本事':''}`);G.S.log.push([G.S.day,`${d.n}長大了（${LN[b-1]}）。`]);sfx('ok2',.8);G.hooks.nw?.('dlv',{n:d.n,l:LN[b-1]})}}

// ---- 本事。每種要教三次
export const SK={
 fetch:{n:'叼東西回來',lv:1,d:'把地上的東西、殭屍身上的東西叼回來給你'},
 guard:{n:'守門',lv:2,d:'待在家裡時，有東西靠近門口就衝上去咬，也比較不會讓人摸進來偷東西'},
 track:{n:'找人',lv:3,d:'帶你去找受傷倒下的家人，也會找到躲起來等人救的人'}};
export const NEED=3,DAY=2;
export const knows=k=>(G.S?.dog?.sk?.[k]||0)>=NEED;
export const taught=d=>d.tc?.[0]===G.S.day?d.tc[1]:0;
export function learn(d,k){const s=d.sk||(d.sk={});s[k]=Math.min(NEED,(s[k]||0)+1);d.tc=[G.S.day,taught(d)+1];xp(6);if(s[k]>=NEED){tell(`${d.n}學會「${SK[k].n}」了！`);G.S.log.push([G.S.day,`${d.n}學會${SK[k].n}了。`]);sfx('win',.45);G.hooks.nw?.('dsk',{n:d.n,s:SK[k].n})}}

// ---- 穿的東西
export const arm=d=>ITEMS[d?.eq?.v]?.arm||0;
export const SL={v:['dgv1','dgv2'],c:['dgl']};
export const sig=d=>`${d.eq?.v||''}|${d.eq?.c||''}`;
const VG=new Map();
// 背心直接從狗自己的身體長出來：取軀幹那一段，往外撐一點，跟著同一副骨架動
function vest(h,k){const key=h.kd+k;if(VG.has(key))return VG.get(key);const g=A.geo[h.kd],K=A.live[h.kd],P=g.attributes.position,N=g.attributes.normal,J=g.attributes.skinIndex,W=g.attributes.skinWeight,ix=g.index,B_=new Set(K.j.map((j,i)=>/^(Torso|Torso2|Back)$/.test(j.n)?i:-1)),b3=K.j.findIndex(j=>j.n=='Torso3');const n=P.count,w=new Float32Array(n);
 for(let i=0;i<n;i++)for(let e=0;e<4;e++){const j=J.array[i*4+e];w[i]+=(B_.has(j)?1:j==b3?.55:0)*W.array[i*4+e]/(W.array instanceof Uint8Array?255:1)}
 let z0=1e9,z1=-1e9,y0=1e9,y1=-1e9;for(let i=0;i<n;i++)if(w[i]>.5){const z=P.getZ(i),y=P.getY(i);z0=Math.min(z0,z);z1=Math.max(z1,z);y0=Math.min(y0,y);y1=Math.max(y1,y)}/* 後腰露出來，前面到肩膀。超出去的點拉回邊線上，邊才會是直的 */const zb=z0+(z1-z0)*.3,zf=z0+(z1-z0)*.93,yl=y0+(y1-y0)*.1;
 const M=new Map(),I=[],id=i=>{let v=M.get(i);if(v===undefined)M.set(i,v=M.size);return v};for(let t=0;t<ix.count;t+=3){const L=[ix.getX(t),ix.getX(t+1),ix.getX(t+2)],Z=L.map(i=>P.getZ(i));if(L.every(i=>w[i]>.12)&&L.some(i=>w[i]>.4)&&Math.max(...Z)>zb+1e-3&&Math.min(...Z)<zf-1e-3)I.push(...L.map(id))}
 const L=[...M.keys()],q=new T.BufferGeometry(),off=(k=='dgv2'?.045:.026)/K.k;const pos=new Float32Array(L.length*3);L.forEach((i,j)=>{pos[j*3]=P.getX(i)+N.getX(i)*off;pos[j*3+1]=Math.max(yl,P.getY(i)+N.getY(i)*off);pos[j*3+2]=clamp(P.getZ(i)+N.getZ(i)*off*.5,zb,zf)});q.setAttribute('position',new T.BufferAttribute(pos,3));
 for(const a in g.attributes){if(a=='position')continue;const s=g.attributes[a],C=s.array.constructor,z=new C(L.length*s.itemSize);L.forEach((i,j)=>{for(let e=0;e<s.itemSize;e++)z[j*s.itemSize+e]=s.array[i*s.itemSize+e]});q.setAttribute(a,new T.BufferAttribute(z,s.itemSize,s.normalized))}
 // 上色：前後滾邊、側面口袋或護板
 const cl=q.attributes.acol,mr=q.attributes.mr,c=(i,r,g_,b,ro)=>{cl.array[i*4]=r;cl.array[i*4+1]=g_;cl.array[i*4+2]=b;cl.array[i*4+3]=0;if(mr){mr.array[i*2]=ro;mr.array[i*2+1]=0}};const D=zf-zb;for(let i=0;i<L.length;i++){const z=pos[i*3+2],y=pos[i*3+1],u=(z-zb)/D,v=(y-y0)/(y1-y0),ed=u<.06||u>.94;if(k=='dgv2'){const pl=v>.34&&v<.8&&u>.2&&u<.78;ed?c(i,30,34,28,220):pl?c(i,92,102,80,170):c(i,58,66,52,235)}else ed?c(i,170,46,38,235):v>.82?c(i,150,118,80,240):c(i,122,90,58,240)}
 q.setIndex(I);VG.set(key,q);return q}
export function dress(h,d){const s=sig(d);if(h.gs===s)return;h.gs=s;for(const m of h.gm||[])m.removeFromParent();h.gm=[];const k=1/A.live[h.kd].k,B=h.B;
 if(d.eq?.v&&A.geo[h.kd].index){const m=new T.SkinnedMesh(vest(h,d.eq.v),A.mats.prop);m.bind(h.mesh.skeleton,new T.Matrix4());m.frustumCulled=false;m.castShadow=false;m.receiveShadow=true;h.root.add(m);h.gm.push(m)}
 if(d.eq?.c&&B.Neck1){const o=new T.Group(),r=prop('dg_col'),l=prop('dg_lamp');r.scale.set(1.02,1.1,1.06);l.position.set(0,-.005,-.128);l.rotation.set(.2,Math.PI,0);o.add(r,l);o.scale.setScalar(k);o.position.set(0,.13,.02);o.rotation.x=.1;B.Neck1.add(o);h.gm.push(o);h.lp_=l}else h.lp_=null}
// 項圈燈：晚上、下水道裡會亮
let L_=null;const V=new T.Vector3();
export function light(h,d){const on=h&&d?.eq?.c&&d.lo!==0&&!h.hid&&h.root.visible&&(G.nt>.45||G.un);if(!on){if(L_){const i=G.lamps.indexOf(L_);if(i>=0)G.lamps.splice(i,1);L_=null}return}if(!L_){L_={x:0,y:.7,z:0,i:15,r:9.5,c:0xfff0cc,always:1,core:1};G.lamps.push(L_)}const s=Math.sin(h.ry),c=Math.cos(h.ry);L_.x=h.x+s*.55;L_.z=h.z+c*.55;L_.y=.75+(h.y||0)}
export function dark(){if(L_){const i=G.lamps.indexOf(L_);if(i>=0)G.lamps.splice(i,1);L_=null}}
// 嘴裡叼著的小袋子
export function sack(h,on){if(!!h.sk_===!!on)return;if(on){const m=prop('dg_sack'),k=1/A.live[h.kd].k;m.scale.setScalar(k*.62);m.position.set(0,.5,-.2);m.rotation.x=-1.5;h.B.Head.add(m);h.sk_=m}else{h.sk_.removeFromParent();h.sk_=null}}
