// 7.1 從陽台、頂樓往下開槍和丟東西，還有頂樓的迫擊炮
import {prop} from './assets.js';
import {X,CUT,fx,puff} from './gfx.js';
import {G,rn,clamp,angd,lvl,gain,blast,perk,bf,eqv,eqh} from './actors.js';
import {Gd,TN} from './town.js';
import {ITEMS} from './data.js';
import * as Hf from './hf.js';
import * as Fl from './flr.js';
import * as O from './ops.js';
import * as g from './game.js';
import {sfx} from './sfx.js';
import {RX,ask} from './bus.js';
const V={x:0,y:0,z:0};
// 每高一層，命中少 25%。二樓 75%、三樓 50%、四樓 25%，再高最低 8%
export const acc=k=>clamp(1-.25*(k-1),.08,1);
// 鏡頭看的方向
const fwd=()=>{const e=X.cam.matrixWorld.elements;return[-e[8],-e[9],-e[10]]};
// 從欄杆上面看不看得到地上那一點（太靠近牆邊會被地板擋住）
function clearD(P,f,x,z){const gz=P.z-f.dz,dx=x-P.x,dz=z-gz,d=Math.hypot(dx,dz)||1,H=f.y+1.4-.9;let u=0;for(;u<d;u+=.3)if(!f.cell(P.x+dx/d*u,P.z+dz/d*u))break;if(u>=d)return false;/* 從室內那一側射出去要沒有牆 */if(Gd.los(P.x,P.z,dx/d,dz/d,Math.min(d,u+.2),1)<u-.25)return false;return 1.4-H*(u/d)>.12}
// 準星附近、地面上的那一隻
export function target(range){const P=G.P,f=Hf.openAt(P.x,P.z);if(!f)return null;const gz=P.z-f.dz;let b=null,bs=1e9;const F=fwd(),c=X.cam.position;for(const z of G.Z){if(z.dead||z.z>600)continue;const dx=z.x-P.x,dz=z.z-gz,d=Math.hypot(dx,dz);if(d>range||d<1.5)continue;let s;if(X.tp){const ax=z.x-c.x,ay=1-(c.y+f.y),az=z.z+f.dz-c.z,l=Math.hypot(ax,ay,az),co=(ax*F[0]+ay*F[1]+az*F[2])/l,a=Math.acos(clamp(co,-1,1)),w=.035+.75/l;if(a>w)continue;s=a}else{const a=Math.abs(angd(P.ry,Math.atan2(dx,dz)));if(a>.5)continue;s=d+a*8}if(s>=bs)continue;if(!clearD(P,f,z.x,z.z))continue;bs=s;b=z}return b&&{z:b,f,gz}}
// 開槍：每一發自己算有沒有中
G.hooks.dn=(P,w,mx,my,mz)=>{if(P!==G.P||w.t!='gun'||w.nade)return false;const q=target(w.range*1.25);if(!q)return false;const f=q.f,z=q.z,n=w.pel||1,ac=acc(f.k)*(w.sc2?1.12:1),gl=lvl('gun'),x0=mx,y0=my+f.y,z0=mz-f.dz;let hit=0;const dx=z.x-P.x,dz=z.z-q.gz,d=Math.hypot(dx,dz)||1;let dm=0;for(let i=0;i<n;i++){const ok=Math.random()<ac,o=ok?.12:rn(.6,1.5)*(Math.random()<.5?-1:1),o2=ok?.1:rn(-1,1),tx=z.x+o*(ok?rn(-1,1):1),tz=z.z+o2,ty=ok?rn(.7,1.5)*z.s:.03;if(i<4)fx.tracer(x0,y0,z0,tx,ty,tz,w.trc||undefined);if(ok){hit++;dm+=w.dmg*eqv('dmg')*(1+.08*perk('gun')+.03*gl+.05*bf('gun'))*(P.psn?.[3]>0?.6:1)}else if(i<3){fx.dust(tx,tz,2);puff(tx,.08,tz,{c:0x9a8c74,a:.5,vy:1.4,s0:.08,s1:.3,life:.4})}}
 if(hit){const hd=n===1&&Math.random()<.12+.01*gl+eqh('hsc');z.damage(dm*(hd?2*eqv('hsd'):1),dx/d,dz/d,.5,hd);if(w.ign)z.afx?.({b:4});gain('gun',.6)}return true};
// 丟東西、榴彈：落點換到地面
G.hooks.dnp=(P,mx)=>{if(P!==G.P)return null;const f=Hf.openAt(P.x,P.z);if(!f)return null;const gz=P.z-f.dz;let x,z;if(X.tp){const F=fwd(),c=X.cam.position;if(F[1]>-.03){x=P.x+Math.sin(P.ry)*mx;z=gz+Math.cos(P.ry)*mx}else{const t0=c.y/-F[1];if(f.cell(c.x+F[0]*t0,c.z+F[2]*t0))return null;const t=(c.y+f.y)/-F[1];x=c.x+F[0]*t;z=c.z-f.dz+F[2]*t}}else{const q=target(mx);if(q){x=q.z.x;z=q.z.z}else{x=P.x+Math.sin(P.ry)*9;z=gz+Math.cos(P.ry)*9}}
 const d=Math.hypot(x-P.x,z-gz)||1;if(d>mx){x=P.x+(x-P.x)/d*mx;z=gz+(z-gz)/d*mx}if(f.cell(x,z+f.dz))return null;return{x0:P.x,z0:gz,tx:x,tz:z,y0:f.y,d}};
// 隊友打的：只看得到，傷害由他自己算
RX.mey=(d,M)=>{if(M)M.ey={x:d.x,z:d.z,t:G.tick}};
RX.mor=d=>fire(...d,true);
let tT=0;
export function tick(dt){mor(dt);if((tT-=dt)>0)return;tT=.1;const P=G.P;G.dnT=null;if(M||!P||P.dead||P.tr||!G.fl?.home||G.build)return;const w=P.weapon();if(w.t!='gun')return;const q=target(w.range*1.25);if(q)G.dnT=[q.z,Math.round(acc(q.f.k)*100)]}

// ================= 迫擊炮 =================
let M=null,RM=null;
export const on=()=>!!M;
export const RL=5,R_=[9,72];
const shells=()=>O.cnt('mshl');
export function open(b){if(M||G.P.tr)return;const f=Hf.floors().at(-1),h=TN.home;if(!f)return;const P=G.P;P.stand?.();P.halt?.();const a=P.ry;let x=b.x+Math.sin(a)*24,z=b.z-f.dz+Math.cos(a)*24;M={b,x,z,cx:x,cz:z,gx:b.x,gz:b.z-f.dz,f,az:X.az,pi:X.pi,tp:X.tp,rl:b.rl>G.tick?(b.rl-G.tick)/60:0,was:null};P.tr={hold:1,t:0,T:1e9,j:0,L:null,w:1};X.gv=null;X.vreset?.();G.input.fire=false;M.fd=1;G.cine=cam;document.body.classList.add('mor');sfx('metal1',.5,1.2);G.near=null}
export function close(){if(!M)return;const m=M;M=null;G.eye=null;m.b.rl=G.tick+m.rl*60;if(G.cine===cam)G.cine=null;X.az=m.az;X.pi=m.pi;const P=G.P;if(P.tr?.hold)P.tr=null;G.input.fire=false;document.body.classList.remove('mor');Fl.relayer();X.snap=1;G.near=null}
// 從正上方稍微斜著看
function cam(){if(!M)return;const c=X.cam,port=X.H>X.W,h=port?46:36;CUT.on.value=0;c.position.set(M.cx,h,M.cz+h*.34);c.lookAt(M.cx,0,M.cz);c.updateMatrixWorld()}
function mor(dt){const m=M;if(!m)return;const P=G.P,I=G.input;if(P.dead||!G.fl?.roof||!G.B.includes(m.b)||m.b.hp<=0||G.title)return close();
 G.eye={x:m.cx,z:m.cz};if(G.net&&!G.auth&&(m.ey=(m.ey||0)-dt)<0){m.ey=.4;ask('mey',{x:+m.cx.toFixed(1),z:+m.cz.toFixed(1)})}
 m.rl=Math.max(0,m.rl-dt);if(m.rl<=0&&m.was){m.was=0;sfx('magin',.8,.7)}
 // 瞄準：搖桿、方向鍵推著走；滑鼠和手指拖曳也可以
 let dx=(I.mx||0)*26*dt,dz=(I.mz||0)*26*dt;if(X.tp){const a=angd(m.az,X.az),p=X.pi-m.pi;X.az=m.az;X.pi=m.pi;dx-=a*26;dz+=p*26}else if(I.mouse&&I.aimP&&!I.touchDrive){/* 俯視時滑鼠直接指 */m.x=I.aimP.x;m.z=I.aimP.z;m.cx+=(I.mx||0)*24*dt;m.cz+=(I.mz||0)*24*dt;dx=dz=0}
 m.x+=dx;m.z+=dz;let ax=m.x-m.gx,az=m.z-m.gz,d=Math.hypot(ax,az)||1;const q=clamp(d,R_[0],R_[1]);m.x=m.gx+ax/d*q;m.z=m.gz+az/d*q;P.ry=Math.atan2(ax,az);if(m.b.g)m.b.g.rotation.y=P.ry;
 if(X.tp||I.touchDrive||!I.mouse){const k=1-Math.exp(-dt*7);m.cx+=(m.x-m.cx)*k;m.cz+=(m.z-m.cz)*k}else{const l=Math.hypot(m.cx-m.gx,m.cz-m.gz);if(l>R_[1]){m.cx=m.gx+(m.cx-m.gx)/l*R_[1];m.cz=m.gz+(m.cz-m.gz)/l*R_[1]}}
 if(!I.fire)m.fd=0;else if(!m.fd){m.fd=1;shot(m,q)}}
function shot(m,d){if(m.rl>0){sfx('mclick',.4);return G.say(`還在裝彈，再 ${m.rl.toFixed(1)} 秒`)}if(!(shells()>0))return G.say('沒有迫擊炮彈了',1);O.pay({mshl:1});m.rl=RL;m.was=1;sfx('boom',.6,1.5,G.P.x,G.P.z);sfx('slam',.8,1.3,G.P.x,G.P.z);X.shake=Math.max(X.shake,.3);G.nz(m.gx,m.gz,46,'gun');const s=rn(0,1.1)*(1-.05*lvl('mech')),a=rn(0,6.3);fire(m.gx,m.gz,m.x+Math.sin(a)*s,m.z+Math.cos(a)*s,m.f.y);if(G.net)G.ev({e:'y7',k:'mor',d:[m.gx,m.gz,m.x,m.z,m.f.y].map(v=>+v.toFixed(1))});gain('mech',1.5)}
// 炮彈：往上飛、落下來，爆炸範圍接近手榴彈
export const MR=4.6,MD=230;
const SHL=[];export function fire(x0,z0,x,z,y0,ro){const o=prop('mshl');X.scene.add(o);const d=Math.hypot(x-x0,z-z0),T_=1.5+d*.014;for(let i=0;i<10;i++)puff(x0+rn(-.3,.3),y0+1.4+rn(0,.6),z0+rn(-.3,.3),{c:0xb8b0a4,a:.5,vy:rn(1,3),s0:.3,s1:1.4,life:.8});SHL.push({o,x0,z0,x,z,y0,t:0,T:T_,h:14+d*.16,ro})}
export function fly(dt){for(let i=SHL.length-1;i>=0;i--){const s=SHL[i];s.t+=dt/s.T;const u=Math.min(1,s.t),y=(s.y0+1.5)*(1-u)+Math.sin(u*Math.PI)*s.h;s.o.position.set(s.x0+(s.x-s.x0)*u,y,s.z0+(s.z-s.z0)*u);s.o.rotation.set(u<.5?0:Math.PI,0,0);if(Math.random()<dt*40)puff(s.o.position.x,y,s.o.position.z,{c:0x9a958c,a:.35,s0:.1,s1:.5,life:.6});if(u>=1){s.o.removeFromParent();SHL.splice(i,1);if(s.ro)fx.boom(s.x,s.z,MR);else blast(s.x,s.z,MR,MD,true)}}}
export const reset=()=>{G.eye=null;if(M)close();for(const s of SHL)s.o.removeFromParent();SHL.length=0;G.dnT=null};
// 畫面上的瞄準圈和裝彈（ui.js 每格呼叫）
export const hud=()=>M&&{x:M.x,z:M.z,r:MR,rl:M.rl,n:shells(),d:Math.hypot(M.x-M.gx,M.z-M.gz)};
// 操控時只剩「離開」
export const only=()=>M?{x:M.x,z:M.z,y:.5,n:'迫擊炮',acts:[{n:'離開迫擊炮',do:close,off:null}]}:null;
