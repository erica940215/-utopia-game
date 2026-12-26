// 狗：整個世界只養一隻。流浪狗很少見，要先餵幾次才肯跟你走。
// 會聞到還沒看見的殭屍、找出藏起來的東西、幫你引開敵人；會餓、會受傷。房主算，隊友照著演
import {A,T,U,prop} from './assets.js';
import {X,fx,puff,seen} from './gfx.js';
import {G,rn,pick,clamp,angd,minD,people,gain} from './actors.js';
import {TN,Gd,UZ} from './town.js';
import {bldAt} from './stream.js';
import {ITEMS} from './data.js';
import {Field} from './nav.js';
import {Track} from './net.js';
import * as O from './ops.js';
import * as C from './cars.js';
import * as g from './game.js';
import * as L from './life.js';
import * as F from './fam.js';
import * as Fk from './folk.js';
import * as Wh from './wh.js';
import * as Ev from './events.js';
import * as Hs from './stash.js';
import * as Sw from './sewer.js';
import * as U_ from './dogup.js';
import {sfx} from './sfx.js';
const PI=Math.PI,F2=v=>Math.round(v*100)/100,isU=z=>z>UZ-2,ui=()=>G.ui;
export const LK=[{k:'husky',a:0,n:'灰白色的哈士奇'},{k:'husky',a:1,n:'紅棕色的哈士奇'},{k:'shiba',a:0,n:'赤柴'},{k:'shiba',a:1,n:'黑柴'}];
export const NMS='來福 小黑 阿福 旺財 豆豆 麻糬 黑糖 可樂 布丁 栗子 地瓜 毛毛 球球 阿寶 將軍 胖丁'.split(' ');
const D8=['南邊','東南邊','東邊','東北邊','北邊','西北邊','西邊','西南邊'],dir=(x,z,P=G.P)=>D8[Math.round(Math.atan2(x-P.x,z-P.z)/(PI/4)+8)%8];
export const D=()=>G.S?.dog||null;

// ---- 身體：骨架、動作、搖尾巴、轉頭
const AC=['idle','idle2','sniff','walk','run','eat','bite','die','jump','hit'];
export class Hound{constructor(v){const q=LK[v]||LK[0],K=A.live[q.k];this.v=v;this.kd=q.k;const bs=K.j.map(j=>{const b=new T.Bone();b.name=j.n.replace('.','');b.position.fromArray(j.t);b.quaternion.fromArray(j.q);return b});const root=this.root=new T.Group(),arm=new T.Group();arm.scale.setScalar(K.k);/* 腳掌的骨頭不掛在身體底下，要一起放進來 */K.j.forEach((j,i)=>(j.p>=0?bs[j.p]:arm).add(bs[i]));root.add(arm);const g_=A.geo[q.k],m=this.mesh=new T.SkinnedMesh(q.a&&g_.userData.alt||g_,A.mats.prop);m.bind(new T.Skeleton(bs,K.inv),new T.Matrix4());m.castShadow=m.receiveShadow=true;m.frustumCulled=false;root.add(m);const B=this.B={};for(const b of bs)B[b.name]=b;
  this.mx=new T.AnimationMixer(root);this.ac={};for(const n in K.an)this.ac[n]=this.mx.clipAction(K.an[n]);this.tl=['Tail1','Tail2','Tail3','Tail4'].map(n=>B[n]).filter(Boolean).map(b=>[b,b.quaternion.clone()]);this.nk=['Neck1','Neck2','Head'].map(n=>B[n]).filter(Boolean).map(b=>[b,b.quaternion.clone()]);this.er=['Ear1L','Ear1R'].map(n=>B[n]).filter(Boolean).map(b=>[b,b.quaternion.clone()]);
  this.x=this.z=0;this.y=0;this.ry=rn(0,6.28);this.vx=this.vz=0;this.wag=.3;this.lk=0;this.ear=0;this.s=.62;this.one=0;this.cur=null;this.ts=1;this.dead=false;this.jy=0;X.scene.add(root);this.play('idle')}
 play(n,ts=1,f=.18){this.ts=ts;if(this.n===n){if(this.cur)this.cur.timeScale=ts;return}const a=this.ac[n];if(!a)return;this.n=n;a.reset().setEffectiveWeight(1);a.timeScale=ts;if(n=='die'){a.setLoop(T.LoopOnce);a.clampWhenFinished=true}else a.setLoop(T.LoopRepeat);a.play();if(this.cur)this.cur.crossFadeTo(a,f,false);this.cur=a}
 // 播一次就回到原本的動作
 once(n,ts=1){const a=this.ac[n];if(!a)return;this.play(n,ts,.08);this.one=a.getClip().duration/ts-.05}
 draw(dt){const r=this.root;const v=seen(this.x,.5,this.z,1.2)&&!this.hid&&Math.hypot(this.x-G.P.x,this.z-G.P.z)<58;r.visible=v;if(this.one>0)this.one-=dt;if(!v)return;for(const L_ of[this.tl,this.nk,this.er])for(const[b,o]of L_)b.quaternion.copy(o);this.mx.update(dt);const q=Q1,t=U.time.value;
  // 疊在動作上面：尾巴、耳朵、看著某個方向
  for(const L_ of[this.tl,this.nk,this.er])for(const e of L_)e[1].copy(e[0].quaternion);if(this.n!='die'){const w=Math.sin(t*(6+this.wag*9))*this.wag*.42;for(const[b]of this.tl)b.quaternion.multiply(q.setFromAxisAngle(ZA,w));if(this.lt){const a=clamp(angd(this.ry,Math.atan2(this.lt.x-this.x,this.lt.z-this.z)),-1.25,1.25);this.lk+=(a-this.lk)*Math.min(1,dt*6)}else this.lk+=(0-this.lk)*Math.min(1,dt*4);for(const[b]of this.nk)tw(b,this.lk*.34)}
  r.position.set(this.x,(bldAt(this.x,this.z)?.05:.01+Math.max(-.22,G.gy(this.x,this.z)))+this.y+this.jy,this.z);r.rotation.y=this.ry;if(this.sz_&&r.scale.x!==this.sz_)r.scale.setScalar(this.sz_)}
 kill(){this.root.removeFromParent();this.mesh.skeleton.dispose()}}
const Q1=new T.Quaternion(),Q2=new T.Quaternion(),Q3=new T.Quaternion(),ZA=new T.Vector3(0,0,1),YA=new T.Vector3(0,1,0);
// 以世界的上下軸轉一根骨頭
function tw(b,a){if(Math.abs(a)<.004)return;b.parent.getWorldQuaternion(Q2);Q3.copy(Q2).invert().multiply(Q1.setFromAxisAngle(YA,a)).multiply(Q2);b.quaternion.premultiply(Q3)}
const bark=(x,z,v=.7,r=1)=>sfx(Math.random()<.6?'bark1':'bark2',v,rn(.92,1.08)*r,x,z);

// ---- 房主：現在在做什麼
let H=null,was=null,sT=0,kT=0,qT=0,al=null,alT=0,tT=0,skip=new Set(),auT=20,bdT=0,sayL=[],XT=0;
const say=(t,b)=>g.wsay(t,b);
const lead=()=>{const f=D()?.fo;if(!G.net||f=='H'||f===G.net.me)return G.P;return G.mates.find(m=>m.id===f&&m.on)||null};
const vol=o=>{if(G.net&&G.auth)G.ev({e:'dgs',...o});heard(o)};
export function heard(o){const h=H;if(o.k=='b'){bark(o.x,o.z,o.v||.75);sayL=[{t:o.t||'汪！',u:performance.now()+1500}]}else if(o.k=='g')sfx('growl',.34,rn(.92,1.05),o.x,o.z);else if(o.k=='w')sfx('whine',.4,rn(.95,1.05),o.x,o.z);else if(o.k=='p')sfx('pant',.22,1,o.x,o.z);else if(o.k=='s')sfx('snif',.3,rn(.9,1.1),o.x,o.z);else if(o.k=='al'){G.dgA={x:o.x,z:o.z,n:o.n,u:performance.now()+3800}}if(h&&o.a)h.once(o.a,o.ts||1)}
export const says=()=>{const t=performance.now();sayL=sayL.filter(e=>e.u>t);return H&&!H.hid?sayL.map(e=>[H.x,H.y+1.25,H.z,e.t,0]):[]};
const spd=()=>D()?.ij?.55:1;
const okC=(x,z)=>{const c=Gd.i(x,z);return c>=0&&!Gd.base[c]};
// 往某個點走。回傳還剩多遠；走不到回傳 -1
function goTo(h,x,z,v,dt,stop=.25){const d=Math.hypot(x-h.x,z-h.z);h.want=0;if(d<=stop){h.path=null;return 0}h.rT=(h.rT||0)-dt;const mvd=!h.pt||Math.hypot(h.pt[0]-x,h.pt[1]-z)>1.1;if(!h.path||mvd&&h.rT<0||h.at>=h.path.length){if(h.rT>0&&!h.path&&!mvd)return-1;h.rT=.45;h.pt=[x,z];if(Fk.line(h.x,h.z,x,z)){h.path=[[x,z]];h.at=0}else{h.path=Fk.route(h.x,h.z,x,z);h.at=0;if(!h.path){h.rT=1;return-1}}}
 let w=h.path[h.at];if(!w)return d;let dx=w[0]-h.x,dz=w[1]-h.z,l=Math.hypot(dx,dz);const o=w[2]||h.path[h.at+1]?.[2];if(o&&!o.open&&!o.gone&&l<.9){o.fl=o.ax?Math.sign(h.z-o.z):Math.sign(o.x-h.x);O.setOpen(o,true,1);sfx('door1',.25,1.1,o.x,o.z);if(o.b?.own)(h.shut||(h.shut=[])).push(o)}
 v*=spd();const s=Math.min(l,v*dt);if(l<Math.max(.12,v*dt)){h.at++;if(h.at>=h.path.length)h.path=null}if(l>.001){const nx=h.x+dx/l*s,nz=h.z+dz/l*s;h.x=nx;h.z=nz;h.wr=Math.atan2(dx,dz);h.ry+=angd(h.ry,h.wr)*Math.min(1,dt*(v>3?11:7))}h.want=v;return d}
const shut=h=>{if(!h.shut)return;for(let i=h.shut.length-1;i>=0;i--){const o=h.shut[i];if(Math.hypot(o.x-h.x,o.z-h.z)<1.3||[...people(),...Fk.V.values()].some(q=>Math.hypot(q.x-o.x,q.z-o.z)<.9))continue;h.shut.splice(i,1);if(o.open&&!o.gone&&!G.Z.some(z=>!z.dead&&Math.hypot(z.x-o.x,z.z-o.z)<.8)){O.setOpen(o,false,1);sfx('door2',.2,1.1,o.x,o.z)}}if(!h.shut.length)h.shut=null};
// 鼻子：你還沒看到、可是正在靠近的東西
function sense(d,h,P){const R=22+d.bd*.16+U_.lv(d)*2.4,L_=[];const lay=isU(P.z);for(const z of G.Z){if(z.dead||isU(z.z)!==lay)continue;const q=Math.hypot(z.x-P.x,z.z-P.z);if(q>R||q<4)continue;const aw=z.mode>0;if(z.vis&&q<17&&P===G.P)continue;if(!aw&&q>13)continue;L_.push([q,z.x,z.z])}
 for(const m of G.mz){if(isU(m.z)!==lay)continue;const q=Math.hypot(m.x-P.x,m.z-P.z);if(q>R+16)continue;if(m.u||m.h=='tr'||m.tm>0&&Math.hypot(m.tx-P.x,m.tz-P.z)<15)L_.push([q,m.x,m.z])}
 if(!L_.length)return null;L_.sort((a,b)=>a[0]-b[0]);const[q,x,z]=L_[0],n=L_.filter(e=>Math.hypot(e[1]-x,e[2]-z)<9).length;return{x,z,d:q,n}}
// 還沒被發現的東西：藏匿點、埋起來的補給、下水道裡沒開過的箱子
function hidden(P,R){const o=[],lay=isU(P.z);if(!lay){for(const c of Hs.left()){const q=Math.hypot(c.x-P.x,c.z-P.z);if(q<R&&!skip.has('h'+c.i))o.push({q,x:c.x+c.nx*.5,z:c.z+c.nz*.5,c,b:c.b||null,id:'h'+c.i})}for(const m of G.S.mk||[])if(m.k=='cache'&&!m.o&&!m.nz){const q=Math.hypot(m.x-P.x,m.z-P.z);if(q<R*1.6&&q>5&&!skip.has('m'+m.id))o.push({q,x:m.x+.9,z:m.z,m,b:null,id:'m'+m.id})}}
 else for(const c of Sw.dbg().CT){const q=Math.hypot(c.x-P.x,c.z+UZ-P.z);if(q<R*1.2&&q>3.5&&!G.S.cont[c.id]&&!skip.has(c.id))o.push({q,x:c.r?c.r.dx+(c.x-c.r.dx)*.6:c.x,z:(c.r?c.r.dz+(c.z-c.r.dz)*.6:c.z)+UZ,w:c,b:null,id:c.id})}return o.sort((a,b)=>a.q-b.q)}
function seek(d,h,P,R,cmd){const hb=bldAt(P.x,P.z)||null;for(const e of hidden(P,R)){if(e.b&&e.b!==hb){/* 在別人家裡：只能站在門口盯著看 */const o=e.b.ops.find(o=>o.front&&o.k!='win')||e.b.ops.find(o=>o.ext&&o.k!='win');if(!o)continue;const x=o.x+(o.ax?0:o.out*1.5),z=o.z+(o.ax?o.out*1.5:0);if(!cmd&&Math.hypot(x-P.x,z-P.z)>13)continue;h.act={k:'seek',e,x,z,t:40,pt:1};skip.add(e.id+'d')}else h.act={k:'seek',e,x:e.x,z:e.z,t:50};h.path=null;h.rT=0;const a=h.act;if(!Fk.line(h.x,h.z,a.x,a.z)&&!Fk.route(h.x,h.z,a.x,a.z)){h.act=null;if(a.pt)skip.add(e.id);continue}vol({k:'b',x:h.x,z:h.z,t:'汪汪！'});say(a.pt?`${d.n}一直盯著旁邊那棟房子，裡面好像藏了東西`:`${d.n}聞到東西了，跟著牠走`);return true}return false}
function found(d,h,e,P){skip.add(e.id);if(e.c){if(P===G.P)Hs.nose(e.c);else{Hs.nose(e.c,1);say(`${d.n}找到藏東西的地方了`)}}else if(e.m)Ev.set(e.m,{nz:1});d.bd=Math.min(100,d.bd+2);U_.xp(12);G.hooks.nw?.('dfind',{n:d.n});vol({k:'b',x:h.x,z:h.z,t:'汪！'});h.wag=1.6}

// 地上的東西、還沒搜的屍體
const there=o=>o.t=='d'?Object.keys(G.S.cont['d'+o.id]||{}).length:o.ref.dead&&!o.ref.sr&&o.ref.id===o.id;
function loose(P,h,R){const o=[],lay=isU(P.z);for(const d of G.S.drops){if(isU(d.z)!==lay)continue;const q=Math.hypot(d.x-P.x,d.z-P.z);if(q<2.2||q>R||skip.has('f'+d.id)||!Object.keys(G.S.cont['d'+d.id]||{}).length)continue;o.push({t:'d',id:d.id,x:d.x,z:d.z,q})}for(const z of G.Z){if(!z.dead||z.sr||!z.loot||!Object.keys(z.loot).length||isU(z.z)!==lay)continue;const q=Math.hypot(z.x-P.x,z.z-P.z);if(q>1.6&&q<R&&!skip.has('f'+z.id))o.push({t:'z',id:z.id,x:z.x,z:z.z,q:q+3,ref:z})}return o.sort((a,b)=>a.q-b.q)}
function grab(o){const c=o.t=='d'?G.S.cont['d'+o.id]:o.ref.loot,L_={};let w=0,n=0;for(const k of Object.keys(c).sort((a,b)=>(O.itm(b).p||0)-(O.itm(a).p||0))){const i=O.itm(k);if(i.live||n>=3)continue;const m=Math.min(c[k],Math.floor((5-w)/(i.w||.01)+.001));if(m<=0)continue;L_[k]=m;w+=m*(i.w||0);n++;c[k]-=m;if(c[k]<=0)delete c[k]}if(o.t=='d'){const e=G.S.drops.find(e=>e.id===o.id);if(e)g.cleanDrop(e)}else if(!Object.keys(c).length){o.ref.sr=1;G.ev({e:'sr',i:o.id})}return n?L_:(skip.add('f'+o.id),null)}
const drop_=h=>{if(h.mo){g.dropAt(h.x,h.z,h.mo);h.mo=null}U_.sack(h,0);if(h.act?.k=='fetch')h.act=null};
function hand(d,P,L_,h){if(!L_)return;const t=Object.entries(L_).map(([k,n])=>O.itm(k).n+(n>1?` ×${n}`:'')).join('、');if(P===G.P){const over={};for(const k in L_){const w=O.itm(k).w||0;let m=L_[k];while(m>0&&O.wt(G.S.inv)+w*m>O.bagCap()*1.15)m--;if(m)O.give(k,m);if(L_[k]-m)over[k]=L_[k]-m}if(Object.keys(over).length)g.dropAt(h.x,h.z,over);ui().hud()}else g.dropAt(P.x+.5,P.z+.3,L_);say(`${d.n}叼回來：${t}`);h.wag=1.8;d.bd=Math.min(100,d.bd+1);U_.xp(4);sfx('pack',.5,1,h.x,h.z);G.hooks.nw?.('dfetch',{n:d.n})}
// 要找的人：先找倒下的家人，再找躲起來等人救的
function lost(P){const L_=[];for(const p of F.all())if(p.st=='down')L_.push({f:p.id,n:p.n,x:p.x,z:p.z,q:Math.hypot(p.x-P.x,p.z-P.z)-1000});for(const m of G.S.mk||[])if(m.k=='hide'&&!m.o&&!m.kn){const q=Math.hypot(m.x-P.x,m.z-P.z);if(q<190)L_.push({m:m.id,n:'',x:m.x,z:m.z,q})}return L_.sort((a,b)=>a.q-b.q)[0]||null}
// 很遠的地方：一段一段往前帶
function lead2(h,x,z,v,dt){const d=Math.hypot(x-h.x,z-h.z);if(d<27){const q=goTo(h,x,z,v,dt,1.6);if(q>=0)return q}const w=h.wp;if(!w||Math.hypot(w[0]-h.x,w[1]-h.z)<1.2||(h.wT=(h.wT||0)-dt)<0){h.wp=null;h.wT=9;const a=Math.atan2(x-h.x,z-h.z);for(const r of[22,15,9]){for(const o of[0,.35,-.35,.7,-.7,1.1,-1.1,1.6,-1.6]){const u=h.x+Math.sin(a+o)*r,s=h.z+Math.cos(a+o)*r;if(!okC(u,s)||bldAt(u,s))continue;if(Fk.line(h.x,h.z,u,s)||Fk.route(h.x,h.z,u,s)){h.wp=[u,s];break}}if(h.wp)break}h.path=null;h.rT=0}if(h.wp&&goTo(h,h.wp[0],h.wp[1],v,dt,1)<=0)h.wp=null;return d}

// 引開敵人：先衝到牠們面前叫，再往遠的地方跑
const chasing=(P,r)=>G.Z.filter(z=>!z.dead&&!z.t.rat&&z.mode==2&&isU(z.z)===isU(P.z)&&Math.hypot(z.x-P.x,z.z-P.z)<r);
function spotAway(h,P,Zs){let cx=0,cz=0;for(const z of Zs){cx+=z.x;cz+=z.z}cx/=Zs.length||1;cz/=Zs.length||1;const a0=Math.atan2(cx-P.x,cz-P.z);let b=null,bs=-1e9;for(let i=0;i<16;i++){const a=i*PI/8+rn(-.15,.15),r=rn(15,24),x=h.x+Math.sin(a)*r,z=h.z+Math.cos(a)*r;if(!okC(x,z)||bldAt(x,z))continue;const far=Math.hypot(x-P.x,z-P.z),s=far*.12+Math.cos(a-a0)*1.1-Zs.reduce((s,q)=>s+(Math.hypot(q.x-x,q.z-z)<6?.8:0),0)+rn(0,.6);if(s<=bs)continue;if(!Fk.line(h.x,h.z,x,z)&&!Fk.route(h.x,h.z,x,z))continue;bs=s;b=[x,z]}return b}
export function bait(d,h,P,cmd){const Zs=chasing(P,18);if(!Zs.length){if(cmd)say('旁邊沒有殭屍在追',0);return false}if(d.ij){if(cmd)say(`${d.n}受傷了，跑不動`,1);return false}if(d.fd<8){if(cmd)say(`${d.n}餓到沒力氣跑`,1);return false}if(bdT>0){if(cmd)say(`${d.n}還在喘，等一下`,1);return false}Zs.sort((a,b)=>Math.hypot(a.x-h.x,a.z-h.z)-Math.hypot(b.x-h.x,b.z-h.z));h.act={k:'bait',p:0,z:Zs[0],t:11+d.bd*.07+U_.lv(d),hop:0};U_.xp(5);G.hooks.nw?.('dbait',{n:d.n});h.path=null;if(!h.nav)h.nav=new Field();say(cmd?`${d.n}衝出去了，趁現在快走！`:`${d.n}看你被圍住，自己衝出去引開牠們！`);vol({k:'b',x:h.x,z:h.z,t:'汪汪汪！',v:.9});return true}
function endBait(h){for(const z of G.Z)if(z.dgt){z.dgt=0;if(z.mode==2&&!z.hunt){z.mode=1;z.tx=h.x+rn(-2,2);z.tz=h.z+rn(-2,2);z.tm=14;z.lost=0}}G.dogB=null;bdT=26;if(h.act?.k=='bait')h.act=null;h.path=null}
// 在下水道邊緣、門口卡住時，直接回到你旁邊
function hop(h,P){for(let i=0;i<14;i++){const a=rn(0,6.28),r=rn(.7,1.7),x=P.x+Math.sin(a)*r,z=P.z+Math.cos(a)*r;if(!Gd.blocked(x,z)&&(bldAt(x,z)||null)===(bldAt(P.x,P.z)||null)){h.x=x;h.z=z;h.path=null;h.stk=0;return true}}h.x=P.x;h.z=P.z;return false}
function ai(dt){const S=G.S,d=D(),h=H;if(bdT>0)bdT-=dt;h.want=0;shut(h);
 if(d.st=='down'){h.dead=true;h.lt=null;if((qT-=dt)<0){qT=rn(4,8);vol({k:'w',x:h.x,z:h.z})}return}h.dead=false;
 const P=d.st=='home'?null:lead();if(d.st=='fol'&&!P){if((h.nl=(h.nl||0)+dt)>6){h.nl=0;d.fo=G.net?.me||'H'}return}
 // 上下車
 if(P){const c=P.car;if(c){if(h.car===c){h.x=c.x;h.z=c.z;return}if(Math.hypot(P.x-h.x,P.z-h.z)<13&&Math.hypot(c.vx||0,c.vz||0)<3.5||(h.cw=(h.cw||0)+dt)>5&&Math.hypot(c.vx||0,c.vz||0)<1){h.car=c;h.cw=0;h.act=null;if(G.dogB)endBait(h);if(P===G.P)g.say(`${d.n}跳上車了`);return}}else{h.cw=0;if(h.car){const q=C.out(h.car,-1);h.x=q[0];h.z=q[1];h.ry=h.car.r;h.car=null;h.path=null}}
  if(isU(P.z)!==isU(h.z)){/* 你爬上爬下，牠過一下就跟到 */if((h.lw=(h.lw||0)+dt)>1.1){h.lw=0;h.act=null;if(G.dogB)endBait(h);hop(h,P)}return}h.lw=0;if(P.dead&&!h.act){goTo(h,P.x+.6,P.z,5,dt,.9);return}}
 else if(h.car)h.car=null;
 const at=P||{x:TN.home.cx,z:TN.home.cz+3},D_=Math.hypot(at.x-h.x,at.z-h.z);
 // 自己先躲開貼上來的殭屍
 let nz=null,nd=2.6;for(const z of G.Z)if(!z.dead&&!z.t.rat&&z.mode==2){const q=Math.hypot(z.x-h.x,z.z-h.z);if(q<nd){nd=q;nz=z}}
 let a=h.act;
 if(a){a.t-=dt;if(a.t<=0){if(a.k=='bait')endBait(h);else if(a.k=='seek')skip.add(a.e.id);h.act=a=null}}if(h.mo&&a?.k!='fetch')drop_(h);
 if(a?.k=='bait'){G.dogB=a.p?h:null;h.lt=null;if((a.f=(a.f||0)-dt)<0){a.f=.38;h.nav.flow(h.x,h.z,900)}if((a.b=(a.b||0)-dt)<0){a.b=rn(.7,1.5);vol({k:'b',x:h.x,z:h.z,v:.85});L.noise(h.x,h.z,20,'voice')}
  if(!a.p){const z=a.z;if(z.dead){const N=chasing(at,16)[0];if(!N){endBait(h);return}a.z=N}if(goTo(h,z.x,z.z,6.4,dt,3.4)<=0){a.p=1;h.path=null}return}
  const Zs=G.Z.filter(z=>!z.dead&&z.dgt);const cl=Zs.reduce((m,z)=>Math.min(m,Math.hypot(z.x-h.x,z.z-h.z)),99);if(!a.g||cl<3.6&&a.r||nz&&!a.run){if(a.hop>3){endBait(h);return}const q=spotAway(h,at,Zs.length?Zs:[a.z]);if(!q){if(++a.hop>3)endBait(h);return}a.g=q;a.hop++;a.r=0;a.run=1;h.path=null}
  if(!a.r){/* 跑太快牠們會跟丟，等一下 */const v=cl>13?0:cl>8?3.2:6.2;if(v===0){h.ry+=angd(h.ry,Math.atan2((Zs[0]||at).x-h.x,(Zs[0]||at).z-h.z))*Math.min(1,dt*8);if((a.w=(a.w||0)+dt)>3)endBait(h)}else{a.w=0;const q=goTo(h,a.g[0],a.g[1],v,dt,.5);if(q<=0){a.r=1;a.run=0;h.path=null;if(q<0)a.g=null}}}else{h.want=0;if(Zs[0])h.ry+=angd(h.ry,Math.atan2(Zs[0].x-h.x,Zs[0].z-h.z))*Math.min(1,dt*8);if(!Zs.length&&(a.w=(a.w||0)+dt)>2.5)endBait(h)}return}
 G.dogB=null;
 // 守門：靠近屋子的先咬
 if(d.st=='home'&&U_.knows('guard')&&!d.ij&&d.hp>25&&!a&&(h.gT=(h.gT||0)-dt)<0){h.gT=1.5;let b=null,m=11;for(const z of G.Z)if(!z.dead&&!z.t.boss&&z.mode==2&&F.inH(z.x,z.z,7)){const q=Math.hypot(z.x-h.x,z.z-h.z);if(q<m&&(q<2||Fk.line(h.x,h.z,z.x,z.z))){m=q;b=z}}if(b){h.act=a={k:'rat',z:b,t:4,big:1};h.path=null;h.lay=0;if(!(h.gb>G.tick)){h.gb=G.tick+500;vol({k:'b',x:h.x,z:h.z,t:'汪汪汪！',v:.9});U_.xp(2)}}}
 if(nz&&!(a?.k=='rat')){/* 閃開 */const u=h.x-nz.x,w=h.z-nz.z,l=Math.hypot(u,w)||1;for(const s of[0,.8,-.8,1.5,-1.5]){const c=Math.cos(s),k=Math.sin(s),p=(u*c+w*k)/l,q=(w*c-u*k)/l;if(!Gd.blocked(h.x+p*.9,h.z+q*.9)){h.x+=p*4.6*dt;h.z+=q*4.6*dt;h.ry+=angd(h.ry,Math.atan2(p,q))*Math.min(1,dt*10);h.want=4.6;h.path=null;return}}}
 // 咬老鼠；有殭屍抓著你就撲上去
 if(!d.ij&&(kT-=dt)<0&&!(h.one>0)){kT=.25;if(!a||a.k!='rat'){let b=null,m=6.5;for(const z of G.Z)if(!z.dead&&z.t.rat&&z.mode){const q=Math.hypot(z.x-h.x,z.z-h.z);if(q<m&&Math.hypot(z.x-at.x,z.z-at.z)<9){m=q;b=z}}if(b){h.act=a={k:'rat',z:b,t:5};h.path=null}else if(P&&!P.dead&&d.hp>45&&(h.jT||0)<G.tick){for(const z of G.Z)if(!z.dead&&!z.t.rat&&!z.t.boss&&z.mode==2&&Math.hypot(z.x-P.x,z.z-P.z)<1.35&&Math.hypot(z.x-h.x,z.z-h.z)<4){h.jT=G.tick+420;h.act=a={k:'rat',z,t:3,big:1};h.path=null;break}}}}
 if(a?.k=='rat'){const z=a.z;if(z.dead){h.act=null;return}const q=Math.hypot(z.x-h.x,z.z-h.z);if(q>(a.big?1:.75)){h.x+=(z.x-h.x)/q*Math.min(q,6.2*spd()*dt);h.z+=(z.z-h.z)/q*Math.min(q,6.2*spd()*dt);h.ry+=angd(h.ry,Math.atan2(z.x-h.x,z.z-h.z))*Math.min(1,dt*14);h.want=6}else{vol({k:'g',x:h.x,z:h.z,a:'bite',ts:1.7});h.act=null;const u=(z.x-h.x)/(q||1),w=(z.z-h.z)/(q||1);if(a.big){if(z.t.hu)G.hooks.rvb?.(z);z.damage(U_.bite(d),u,w,2.4);U_.xp(.6);if(!z.dead){z.st=Math.max(z.st,1.3);z.pend=0;if(Math.random()<.5)z.fall()}}else{z.damage(9,u,w,1.6);U_.xp(.3)}d.bd=Math.min(100,d.bd+.3)}return}
 if(a?.k=='fetch'){h.lt=null;if(a.p==0){const o=a.o;if(!there(o)){h.act=null;return}const q=goTo(h,o.x,o.z,5.4,dt,.55);if(q<0&&(a.bad=(a.bad||0)+dt)>1.6){skip.add('f'+o.id);h.act=null;return}if(q===0){if(!a.w){a.w=.55;h.once('bite',1.3)}else if((a.w-=dt)<=.05){h.mo=grab(o);a.p=1;h.path=null;h.rT=0;if(!h.mo){h.act=null;return}U_.sack(h,1);sfx('pick',.35,1,h.x,h.z)}}}
  else{const q=goTo(h,at.x,at.z,D_>5?5.6:3,dt,1.3);if(q===0||D_<1.7){const L_=h.mo,n=(a.n||0)+1;h.mo=null;h.act=null;U_.sack(h,0);hand(d,P||G.P,L_,h);/* 附近還有就再跑一趟，一次最多跑六趟 */const o=n<6&&d.fd>=8&&P&&!P.car?loose(P,h,18)[0]:null;if(o){h.act={k:'fetch',o,p:0,t:45,n};h.path=null;h.rT=0}}else if(q<0&&(a.bad=(a.bad||0)+dt)>2.5)hop(h,at)}return}
 if(a?.k=='track'){const o=a.f?F.get(a.f):(S.mk||[]).find(m=>m.id===a.m&&!m.o);if(!o||a.f&&o.st!='down'){h.act=null;return}const q=Math.hypot(a.x-h.x,a.z-h.z);h.sn=0;if(q<2.3){h.lt={x:a.x,z:a.z};if((a.b=(a.b??0)-dt)<0){a.b=rn(3,5);vol({k:'b',x:h.x,z:h.z,t:'汪！'})}if(!a.ok){a.ok=1;U_.xp(10);if(a.m){Ev.set(o,{kn:1});say(`${d.n}找到人了！`)}else say(`${d.n}找到${a.n}了，快去包紮！`)}if(D_<3.5&&a.m)h.act=null;return}
  h.lt=null;if(D_>12){h.want=0;h.ry+=angd(h.ry,Math.atan2(at.x-h.x,at.z-h.z))*Math.min(1,dt*6);if((a.bk=(a.bk??1)-dt)<0){a.bk=rn(3,5);vol({k:'b',x:h.x,z:h.z})}return}lead2(h,a.x,a.z,D_>8?2.2:4.6,dt);return}
 // 聞
 if((sT-=dt)<0){sT=.6;const e=P&&!P.car?sense(d,h,P):d.st=='home'&&minD(TN.home.cx,TN.home.cz)<26?sense(d,h,at):null;if(e){h.al=e;h.aT=1.4;const nw=!al||Math.hypot(al.x-e.x,al.z-e.z)>16;if(alT<=0||nw&&alT<14){alT=24;al=e;const t=isU(at.z)&&e.d<30&&G.Z.some(z=>z.t.rat&&Math.hypot(z.x-e.x,z.z-e.z)<2)?'有老鼠':e.n>7?'有一大群':e.n>2?'有好幾隻':'有東西';say(`${d.n}對著${dir(e.x,e.z,at)}低吼，大約 ${Math.max(5,Math.round(e.d/5)*5)} 公尺外${t}`,1);vol({k:'g',x:h.x,z:h.z})}vol({k:'al',x:F2(e.x),z:F2(e.z),n:e.n});if(G.sleep&&e.d<30&&(P===G.P||d.st=='home')){vol({k:'b',x:h.x,z:h.z,v:1,t:'汪汪汪！'});G.hooks.wake(`${d.n}把你叫醒：外面有東西靠近！`)}}}
 alT-=.0;if(alT>0)alT-=dt;if(h.aT>0)h.aT-=dt;else h.al=null;
 // 被圍住：自己決定衝出去
 if(P&&!a&&d.bd>=25&&!d.ij&&bdT<=0&&(XT-=dt)<0){XT=1;const n=chasing(P,6.5).length,hp=P===G.P?S.hp:P.hp;if(n>=(hp<45?2:5)&&bait(d,h,P))return}
 // 帶你去找藏起來的東西
 if(a?.k=='seek'){const q=goTo(h,a.x,a.z,D_>13?0:D_>8?1.5:3.2,dt,.45);h.lt=null;if(q<0&&(a.bad=(a.bad||0)+dt)>2){skip.add(a.e.id);h.act=null;return}if(D_>13){h.want=0;h.ry+=angd(h.ry,Math.atan2(at.x-h.x,at.z-h.z))*Math.min(1,dt*6)}else if(q===0){a.on=1;h.sn=1;if((a.b=(a.b??0)-dt)<0){a.b=rn(3.5,6);vol({k:a.n?'s':'b',x:h.x,z:h.z});a.n=!a.n}if(a.pt){if((bldAt(at.x,at.z)||null)===a.e.b){h.act=null;h.path=null;auT=2}}else if(D_<3.4){found(d,h,a.e,P||G.P);h.act=null;h.sn=0}}if((a.bk=(a.bk??2.5)-dt)<0&&D_>9){a.bk=rn(4,7);vol({k:'b',x:h.x,z:h.z})}return}
 h.sn=0;if(P&&!a&&!h.al&&d.fd>18&&(auT-=dt)<0){auT=rn(16,30);if(!G.atk&&!chasing(P,20).length&&seek(d,h,P,14+d.bd*.1))return}
 if(a?.k=='eat'){h.eat=1;return}h.eat=0;
 // 平常：跟著，或在家裡走動
 if(P){const mv=Math.hypot(P.vx||0,P.vz||0);h.sd=h.sd||1;if((h.sT_=(h.sT_||0)-dt)<0){h.sT_=rn(4,9);h.sd=Math.random()<.5?-1:1}const s=Math.sin(P.ry),k=Math.cos(P.ry),tx=P.x-s*1.25+k*h.sd*.95,tz=P.z-k*1.25-s*h.sd*.95;let gx=tx,gz=tz;if(Gd.blocked(tx,tz)||(bldAt(tx,tz)||null)!==(bldAt(P.x,P.z)||null)){gx=P.x;gz=P.z}if(D_>46){hop(h,P);return}const go=D_>2.4||mv>.4&&D_>1.9||h.mvn&&Math.hypot(gx-h.x,gz-h.z)>.6;h.mvn=go;if(go){const q=goTo(h,gx,gz,D_>7?6.6:D_>3.6?4.6:Math.max(1.5,Math.min(mv*1.12,5.6)),dt,.45);if(q<0){if((h.stk=(h.stk||0)+dt)>3.5)hop(h,P)}else h.stk=0;if(q===0)h.mvn=0}
  h.lt=h.al||(D_<5?{x:P.x,z:P.z}:null);if(h.al&&!go)h.ry+=angd(h.ry,Math.atan2(h.al.x-h.x,h.al.z-h.z))*Math.min(1,dt*5)}
 else roam(d,h,dt)}
// 在家：白天走走、聞一聞，晚上睡在門邊
function roam(d,h,dt){const hr=g.now()/60;h.lt=h.al||null;if(h.al){h.ry+=angd(h.ry,Math.atan2(h.al.x-h.x,h.al.z-h.z))*Math.min(1,dt*5);h.lay=0;return}if(!F.inH(h.x,h.z,14)){const o=TN.home.ops.find(o=>o.front),x=o?o.x+(o.ax?0:o.out*1.8):TN.home.cx,z=o?o.z+(o.ax?o.out*1.8:0):TN.home.cz;if(goTo(h,x,z,3,dt,.8)<0){h.x=x;h.z=z}return}
 if((h.t=(h.t??1)-dt)<0){h.t=rn(5,14);h.lay=(hr>=23||hr<6||d.ij)&&Math.random()<.85?1:0;h.gl=null;h.sn=0;if(h.lay)h.t=rn(20,50);else if(Math.random()<.72)for(let i=0;i<24;i++){const b=TN.home,x=rn(b.x0-2,b.x1+2),z=rn(b.z0-2,b.z1+3);if(!Gd.blocked(x,z)&&[[.4,0],[-.4,0],[0,.4],[0,-.4]].every(([a,c])=>!Gd.blocked(x+a,z+c))&&Fk.route(h.x,h.z,x,z)){h.gl=[x,z];break}}else h.sn=Math.random()<.6?1:0}
 if(h.gl&&!h.lay){const q=goTo(h,h.gl[0],h.gl[1],1.3,dt,.3);if(q<=0)h.gl=null}}
// 依狀態挑動作
function pose(h,d,dt){if(h.hid=!!h.car)return;const mv=h.want||0;if(h.dead){h.wag=0;h.play('die',1.2);return}if(h.one>0)return;h.wag+=((h.al||d.ij||d.fd<15?.05:h.act?.k=='seek'?1.2:d.bd>60?.8:.4)-h.wag)*Math.min(1,dt*1.5);const S_=h.kd=='husky'?1.08:1;if(h.lay){h.play('die',.9,.4);return}if(mv>2.7)h.play('run',clamp(mv/(5.3*S_),.55,1.5));else if(mv>.1)h.play('walk',clamp(mv/(1.25*S_),.6,2.1));else if(h.eat)h.play('eat');else if(h.sn)h.play('sniff');else h.play(h.al?'idle':h.id2?'idle2':'idle',h.al?1.3:1);if((h.iT=(h.iT||0)-dt)<0){h.iT=rn(4,9);h.id2=Math.random()<.4;if(!mv&&Math.random()<.35&&!h.al&&Math.hypot(h.x-G.P.x,h.z-G.P.z)<9)sfx('pant',.16,1,h.x,h.z)}}

// ---- 每小時
const RT=[.75,1,1.12,.6],WHY=[.5,.72,.9,.32];
export const FD=k=>{const i=ITEMS[k];if(!i||i.live)return 0;if(k=='dogfd')return 46;if(i.mv)return 30;if(i.fv)return 22;if(/^(jerky|dfish)$/.test(k))return 26;if(/^(can|canred|mre|hmeal|steak|stew|gfish|burger|egg|eggs|fsaus|fham|ftuna|fbacon|spam)$/.test(k))return k=='mre'||k=='steak'||k=='stew'?36:24;if(i.dish&&i.food)return 28;return 0};
const tell=(t,b)=>F.on()?F.tell(t,1,b):say(t,b);
export function hour(h){const S=G.S,d=D();if(!g.live()||!G.auth)return;if(!d){stray(h);return}if(!S.ldg)return;d.fd=F2(Math.max(0,d.fd-2.7*RT[S.diff]));d.hp=F2(Math.min(U_.mh(d),d.hp+(d.fd>25?1.2:.2)*(d.tr?2:1)));if(d.st=='fol'&&h%4==0)U_.xp(1.5);if(d.ij&&d.hp>=62){d.ij=0;d.tr=0;tell(`${d.n}的傷好了`)}
 if((h==8||h==18)&&d.fd<62&&H&&F.inH(H.x,H.z,16)&&d.st!='down'){const o=Wh.sum(),k=Object.keys(o).filter(k=>o[k]>0&&FD(k)).sort((a,b)=>rk(a)-rk(b))[0];if(k&&Wh.pull(k)){d.fd=Math.min(100,d.fd+FD(k));tell(`${d.n}在家吃了 1 份${O.itm(k).n}`)}}
 if(d.fd<=0){d.hn=(d.hn||0)+1;d.bd=Math.max(0,d.bd-1.5);if(d.hn==3||d.hn==18)tell(`${d.n}很久沒吃東西了，再不餵牠會走掉`,1);if(d.hn>32){tell(`${d.n}餓太久，自己跑出去找吃的，沒有再回來`,1);S.log.push([S.day,`${d.n}離開了。`]);S.dog=null;S.flags.dgn=S.day;return}}else{d.hn=0;if(d.fd<22&&d.hw!==S.day){d.hw=S.day;tell(`${d.n}肚子餓了`)}}
 // 倒在外面：過幾個小時會自己走回家
 if(d.st=='down'&&S.min-d.it>480){d.st='home';d.ij=1;d.hp=Math.max(d.hp,30);if(H){H.x=TN.home.cx;H.z=TN.home.z1+1.6;H.path=null}tell(`${d.n}自己一拐一拐走回家了，傷還沒好`,1)}}
const rk=k=>k=='dogfd'?0:(ITEMS[k].rot?ITEMS[k].rot*.4:20)+(ITEMS[k].dish?30:0)+(k=='mre'?20:0)+(k=='jerky'?8:0);
// 流浪狗：第 4 天起才有，每天早上只有一點點機會
function stray(h){const S=G.S;for(let i=S.mk.length-1;i>=0;i--){const m=S.mk[i];if(m.k=='dog'&&(m.o||S.min>m.d&&minD(m.x,m.z)>45))S.mk.splice(i,1)}if(!S.ldg||h!==9||S.day<4||S.mk.some(m=>m.k=='dog'))return;if(S.flags.dgn&&S.day-S.flags.dgn<4)return;const n=S.day-(S.flags.dg0||4);if(Math.random()<Math.min(.32,.08+.028*n))spawn()}
export function spawn(kn){const S=G.S,P=G.P,z0=Sw.fz(P.z),B=TN.blds.filter(b=>!b.own&&!b.port&&(b.kind=='house'||b.kind=='shop'||b.kind=='barn')&&(q=>q>62&&q<210)(Math.hypot(b.cx-P.x,b.cz-z0)));for(let t=0;t<20&&B.length;t++){const b=pick(B),p=L.spot(b.cx,b.cz,8,15,true);if(!p||minD(p[0],p[1])<40)continue;const v=Math.random()*4|0,m=Ev.mark('dog',F2(p[0]),F2(p[1]),{d:Math.round(S.min+1440*rn(2,3)),dg:{v,n:pick(NMS)},tr:0,...(kn?{kn:1}:{})});S.flags.dg0=S.day+1;return m}return null}

// ---- 還沒收養的流浪狗（每個人自己算牠怎麼走動）
export const build=(m)=>{const h=new Hound(m.dg.v);h.x=m.x;h.z=m.z;h.t=1;return h};
export function wild(e,m,dt){const h=e.h,P=G.P;if(m.o){h.root.visible=false;return}const d=Math.hypot(P.x-h.x,P.z-h.z),run=P.run||P.car;h.want=0;h.lt=d<16?{x:P.x,z:P.z}:null;
 if((e.bk=(e.bk??3)-dt)<0){e.bk=rn(9,20);if(d<85){bark(h.x,h.z,d>26?1.1:.55);if(d>26&&d<85){sfx('bark2',.16*(1-d/90)+.03,.95);if(!e.hr){e.hr=1;g.say(`${dir(h.x,h.z)}傳來狗叫聲，好像有流浪狗`)}}}}
 if(d<40&&!m.kn&&Gd.los(P.x,P.z,(h.x-P.x)/d,(h.z-P.z)/d,d)>d-1)Ev.set(m,{kn:1});
 if(e.ft>0){/* 吃你丟的東西 */if(goTo(h,e.fx,e.fz,2.6,dt,.35)<=0){h.play('eat');e.ft-=dt;h.wag=1;if(e.ft<=0)h.play('idle')}else h.play('walk',1.8);h.draw(dt);return}
 const far=Math.hypot(h.x-m.x,h.z-m.z);if(m.tr<2&&d<(run?8:m.tr?1.3:2.6)&&!P.crouch){e.fl=1.4;if(!e.sc||e.sc<G.tick){e.sc=G.tick+300;sfx('whine',.35,1,h.x,h.z);if(m.tr<1)g.say('牠很怕人。蹲下來慢慢靠近，丟點吃的給牠')}}
 if((e.fl=(e.fl||0)-dt)>0&&far<13){let u=h.x-P.x,w=h.z-P.z;const l=Math.hypot(u,w)||1;for(const s of[0,.7,-.7,1.4,-1.4]){const c=Math.cos(s),k=Math.sin(s),p=(u*c+w*k)/l,q=(w*c-u*k)/l;if(!Gd.blocked(h.x+p*.8,h.z+q*.8)){h.x+=p*5*dt;h.z+=q*5*dt;h.ry+=angd(h.ry,Math.atan2(p,q))*Math.min(1,dt*9);h.want=5;break}}}
 else if(m.tr>=2&&d<9&&d>2)goTo(h,P.x,P.z,2.2,dt,1.7);else if((h.t-=dt)<0){h.t=rn(3,8);h.sn=Math.random()<.45;h.gl=null;if(!h.sn)for(let i=0;i<8;i++){const a=rn(0,6.28),r=rn(1,6),x=m.x+Math.sin(a)*r,z=m.z+Math.cos(a)*r;if(!Gd.blocked(x,z)&&!bldAt(x,z)&&Fk.line(h.x,h.z,x,z)){h.gl=[x,z];break}}}else if(h.gl&&goTo(h,h.gl[0],h.gl[1],1.2,dt,.3)<=0)h.gl=null;
 h.wag+=((m.tr>=2?1.2:m.tr?.5:.05)-h.wag)*Math.min(1,dt*2);h.play(h.want>2.7?'run':h.want>.1?'walk':h.sn?'sniff':'idle',h.want>2.7?h.want/5.3:h.want>.1?h.want/1.25:1);h.draw(dt)}
export const foods=()=>{const o={};for(const s of G.src||(G.src=O.sources()))for(const k in s)if(s[k]>0&&FD(k))o[k]=(o[k]||0)+s[k];return Object.keys(o).sort((a,b)=>rk(a)-rk(b))};
export function wildAct(add,m,e){const h=e?.h,P=G.P;if(!h||m.o)return;const d=Math.hypot(h.x-P.x,h.z-P.z);if(d>5.5)return;const f=foods()[0];add(d*.12,h.x,h.z,-.2,()=>{const A_=[];if(m.tr>=2)A_.push({n:'帶牠走',do:()=>run({a:'join',i:m.id,x:F2(h.x),z:F2(h.z)}),off:d>2.4?'再靠近一點':D()?'已經有一隻狗了':null});A_.push({n:f?`丟${O.itm(f).n}給牠`:'丟吃的給牠',do:()=>{const k=foods()[0];if(!k)return;P.ry=Math.atan2(h.x-P.x,h.z-P.z);g.busy(.7,'丟過去',()=>{if(!O.payX(k))return;const q=Math.max(.8,d-1.5)/d;e.fx=P.x+(h.x-P.x)*q;e.fz=P.z+(h.z-P.z)*q;e.ft=2.6;const t=m.tr+(P.crouch?1.2:1);setTimeout(()=>{const k_=G.S.mk.find(q=>q.id===m.id);if(!k_)return;Ev.set(k_,{tr:t});sfx('pack',.3);g.say(t>=2?'牠搖起尾巴，不怕你了':'牠吃完了，但是還有點怕你。再餵一次')},2600);ui().hud()},{anim:'OverhandThrow',walk:1})},off:e.ft>0?'牠還在吃':f?null:'要有肉、魚、罐頭或狗糧'});return{x:h.x,z:h.z,y:1.15,n:'流浪狗・'+LK[m.dg.v].n,acts:A_}})}

// ---- 你能叫牠做的事。隊友按的也交給房主
const run=m=>{m.by=G.net?.me||'H';if(G.auth)exec(m);else G.ev({e:'dg',m})};
export function recv(m,M){if(G.auth&&m.m&&M){m.m.by=M.id;exec(m.m)}}
function exec(m){const S=G.S,d=D();if(m.a=='join'){const k=S.mk.find(q=>q.id===m.i);if(!k||k.o||d)return;k.o=1;k.e=Math.round(S.min);S.dog={n:k.dg.n,v:k.dg.v,hp:100,fd:55,bd:18,st:'fol',fo:m.by,x:m.x,z:m.z,ij:0,d:S.day,it:0};S.log.push([S.day,`${LK[k.dg.v].n}跟著你走了，叫${k.dg.n}。`]);g.wban(`${k.dg.n}跟你走了`,'會提前聞到殭屍，也會找藏起來的東西。記得餵牠');sfx('ok2',.8);S.mood=Math.min(100,S.mood+12);G.hooks.nw?.('dog',{n:k.dg.n,b:LK[k.dg.v].n});return}
 if(!d)return;const P=m.by==='H'||m.by===G.net?.me?G.P:G.mates.find(q=>q.id===m.by)||G.P;
 switch(m.a){case'pet':if(d.pt!==S.day){d.pt=S.day;d.bd=Math.min(100,d.bd+9);U_.xp(5)}else d.bd=Math.min(100,d.bd+.5);if(H){H.wag=1.8;H.act=null;H.lt={x:P.x,z:P.z}}return;
 case'feed':if(d.fd<75)U_.xp(2);d.fd=Math.min(100,d.fd+m.v);d.bd=Math.min(100,d.bd+(m.k=='dogfd'?6:4));if(H){H.act={k:'eat',t:2.6};H.path=null}return;
 case'heal':d.tr=1;d.hp=Math.min(U_.mh(d),d.hp+(m.k=='aid'?48:20));if(d.st=='down'){d.st='fol';d.fo=m.by;d.ij=1;d.hp=Math.max(36,d.hp);if(H){H.dead=false;H.play('idle')}tell(`${d.n}站起來了`)}if(d.hp>=62)d.ij=0;return;
 case'fol':if(d.st!='down'){d.st='fol';d.fo=m.by;if(H)H.act=null}return;
 case'home':if(d.st!='down'){d.st='home';if(H){H.act=null;H.lay=0}}return;
 case'bait':if(H&&d.st=='fol'&&H.act?.k!='bait')bait(d,H,P,1);return;
 case'seek':if(H&&d.st=='fol'){if(d.fd<8)return say(`${d.n}餓到不想動`,1);H.act=null;if(!seek(d,H,P,30+d.bd*.25,1)){vol({k:'s',x:H.x,z:H.z});H.sn=1;say(`${d.n}聞了一圈，附近沒有藏東西`)}}return;
 case'call':if(H){if(G.dogB)endBait(H);H.act=null;d.st=d.st=='down'?'down':'fol';d.fo=m.by}return;
 case'fetch':if(H&&d.st=='fol'){if(!U_.knows('fetch'))return;if(d.fd<8)return say(`${d.n}餓到不想動`,1);const o=loose(P,H,26)[0];if(!o)return say(`附近沒有${d.n}能叼的東西`);H.act={k:'fetch',o,p:0,t:45};H.path=null;H.rT=0;say(`${d.n}跑去叼東西了`)}return;
 case'track':if(H){if(!U_.knows('track'))return;const o=lost(P);if(!o)return say(`${d.n}聞了一圈，附近沒有人`);if(d.st=='home'){d.st='fol';d.fo=m.by}H.act={k:'track',...o,t:400};H.path=null;H.wp=null;say(o.f?`${d.n}聞到${o.n}的味道了，跟著牠走！`:`${d.n}好像聞到有人，跟著牠走`);vol({k:'b',x:H.x,z:H.z,t:'汪！'})}return;
 case'teach':if(U_.SK[m.s]&&U_.taught(d)<U_.DAY){U_.learn(d,m.s);d.bd=Math.min(100,d.bd+2);if(H)H.wag=1.6}return;
 case'eq':{const s=ITEMS[m.k]?.dog;if(!s)return;const e=d.eq||(d.eq={}),o=e[s];e[s]=m.k;if(o)back(P,o);return}
 case'uneq':{const o=d.eq?.[m.s];if(!o)return;delete d.eq[m.s];back(P,o);return}
 case'lamp':d.lo=d.lo===0?1:0;return;
 case'name':{const i=NMS.indexOf(d.n);d.n=NMS[(i+1)%NMS.length];return}}}
// 脫下來的東西還給你；隊友叫的就放在他腳邊
function back(P,k){if(P===G.P){O.give(k);ui().hud()}else g.dropAt(P.x+.4,P.z+.4,{[k]:1})}
const near1=()=>H&&!H.hid?Math.hypot(H.x-G.P.x,H.z-G.P.z):99;
export const cmd={fetch:()=>run({a:'fetch'}),track:()=>run({a:'track'}),lamp:()=>run({a:'lamp'}),eq:k=>{const d=D();if(near1()>2.8)return g.say('離牠太遠了',1);if(!O.payX(k))return;run({a:'eq',k});sfx('cloth',.7);g.say(`幫${d.n}穿上${ITEMS[k].n}`)},uneq:s=>{if(near1()>2.8)return g.say('離牠太遠了',1);run({a:'uneq',s});sfx('cloth',.6)},
 teach:s=>{const d=D(),q=U_.SK[s],k=foods()[0];if(near1()>2.6)return g.say('離牠太遠了',1);if(U_.lv(d)<q.lv)return g.say(`${d.n}要再長大一點才學得會`,1);if(d.fd<15)return g.say(`${d.n}太餓了，沒心情學`,1);if(U_.taught(d)>=U_.DAY)return g.say('今天教夠了，明天再教',1);if(!k)return g.say('要有零食：肉、罐頭、肉乾或狗糧',1);G.P.ry=Math.atan2(H.x-G.P.x,H.z-G.P.z);g.busy(3,`教${d.n}${q.n}`,()=>{if(!O.payX(k))return;run({a:'teach',s});gain('rear',4);sfx('bark1',.5,1.05,H?.x,H?.z);const n=Math.min(U_.NEED,(d.sk?.[s]||0)+(G.auth?0:1));if(n<U_.NEED)g.say(`${d.n}好像懂了一點（${n}/${U_.NEED}）`);ui().hud()},{anim:'Farm_PlantSeed'})},
 bait:()=>run({a:'bait'}),seek:()=>run({a:'seek'}),call:()=>{sfx('swing1',.2,2);run({a:'call'});g.say(`你吹了聲口哨叫${D().n}回來`)},home:()=>{run({a:'home'});g.say(`${D().n}會待在家裡`)},fol:()=>{run({a:'fol'});g.say(`${D().n}跟著你`)},name:()=>run({a:'name'}),
 pet:()=>{const d=D();if(near1()>2.2)return g.say('離牠太遠了',1);G.P.ry=Math.atan2(H.x-G.P.x,H.z-G.P.z);g.busy(1.2,'摸摸'+d.n,()=>{run({a:'pet'});const S=G.S;if(S.flags.pdg!==S.day){S.flags.pdg=S.day;S.mood=Math.min(100,S.mood+10)}else S.mood=Math.min(100,S.mood+1);sfx('pant',.35,1,H?.x,H?.z);for(let i=0;i<5;i++)puff(H.x+rn(-.2,.2),.9,H.z+rn(-.2,.2),{vy:rn(.4,.8),c:0xe87a86,a:.8,s0:.07,s1:.12,life:.9});ui().hud()},{anim:'Farm_PlantSeed'})},
 feed:k=>{const d=D();if(near1()>2.6)return g.say('離牠太遠了',1);k=k||foods()[0];if(!k)return g.say('沒有狗能吃的東西。肉、魚、罐頭或狗糧都可以',1);if(d.fd>94)return g.say(`${d.n}很飽了`);g.busy(.8,'餵'+d.n,()=>{if(!O.payX(k))return;run({a:'feed',k,v:FD(k)});gain('rear',2);sfx('pack',.5);g.say(`${d.n}吃了${O.itm(k).n}`);ui().hud()},{anim:'Farm_PlantSeed'})},
 heal:()=>{const d=D(),k=O.exact('bandage')?'bandage':O.exact('aid')?'aid':null;if(!k)return g.say('要有繃帶或急救箱',1);if(near1()>2.4)return g.say('離牠太遠了',1);g.busy(2.2,'幫'+d.n+'包紮',()=>{if(!O.payX(k))return;run({a:'heal',k});gain('aid',8);sfx('cloth',.8);g.say(`幫${d.n}包紮好了`);ui().hud()},{anim:'Fixing_Kneeling'})}};
// 一個按鍵：有殭屍在追就引開，沒有就找東西；牠不在身邊就叫回來
export function quick(){const d=D();if(!d||!G.S.ldg)return;if(d.st=='down')return g.say(`${d.n}倒下了，要用繃帶救牠`,1);const P=G.P;if(d.st=='home')return F.inH(P.x,P.z,16)?cmd.fol():g.say(`${d.n}在家裡`);if(P.car)return;if(G.Z.some(z=>!z.dead&&!z.t.rat&&z.mode==2&&z.pd<18))return cmd.bait();if(near1()>14)return cmd.call();if(U_.knows('fetch')&&loose(P,H,15).length)return cmd.fetch();cmd.seek()}
export function acts(add){const d=D(),P=G.P;if(!d||!H||H.hid||!G.S.ldg)return;const q=near1();if(q>1.75)return;const dn=d.st=='down';/* 今天摸過、又沒什麼事的話，不要一直擋住別的動作 */if(d.st=='fol'&&!G.P.crouch&&d.pt===G.S.day&&d.fd>=45&&!(d.ij&&!d.tr))return;add(q*.6+(dn?-.9:.35),H.x,H.z,.1,()=>{const A_=[],n=(t,f,o)=>A_.push({n:t,do:f,off:o||null});if(dn||d.ij&&!d.tr)n('包紮',cmd.heal,O.exact('bandage')||O.exact('aid')?null:'要有繃帶或急救箱');if(!dn){n('摸摸牠',cmd.pet);if(d.fd<90)n(`餵牠（肚子 ${Math.round(d.fd)}%）`,()=>cmd.feed(),foods().length?null:'要有肉、魚、罐頭或狗糧');if(d.fd<30&&A_.length>1&&!d.ij)A_.unshift(A_.pop());n('去找東西',cmd.seek);if(U_.knows('fetch'))n('去叼東西',cmd.fetch);if(U_.knows('track'))n('去找人',cmd.track);n('去引開殭屍',cmd.bait);if(d.st=='fol')n('回家待著',cmd.home,F.inH(P.x,P.z,16)?null:'要先回到家');else n('跟我走',cmd.fol)}n('看狀況',()=>G.ui.open('dog'));return{x:H.x,z:H.z,y:1.1,n:d.n+(dn?'（倒下了）':d.ij?d.tr?'（養傷中）':'（受傷）':''),acts:A_}})}

// ---- 每一格
export function clear(){U_.dark();if(H)H.kill();H=null;was=null;G.dogB=null;G.dgA=null;al=null;alT=0;skip=new Set();auT=20;bdT=0;sayL=[]}
function mk(d){H=new Hound(d.v);H.fk=1;H.on=true;H.r=.24;H.crouch=false;H.run=true;H.vis=1;H.bit=bit;H.x=d.st=='home'?TN.home.cx:d.x??G.P.x;H.z=d.st=='home'?TN.home.z1+1.6:d.z??G.P.z;if(d.st=='down')H.play('die');H.st_=d.st}
function bit(d_,z){const d=D(),h=H;if(!d||d.st=='down')return;d.hp-=d_*WHY[G.S.diff]*(1-U_.arm(d))*(d.st=='home'&&U_.knows('guard')?.7:1);if(h.act?.k=='fetch')drop_(h);fx.blood(h.x,.5,h.z,(h.x-z.x)*.5,(h.z-z.z)*.5,4);vol({k:'w',x:h.x,z:h.z,a:'hit',ts:1.2});if(d.hp<=0){d.hp=4;d.st='down';d.ij=1;d.tr=0;d.it=Math.round(G.S.min);d.x=F2(h.x);d.z=F2(h.z);if(G.dogB)endBait(h);h.act=null;tell(`${d.n}被咬傷，倒下了！用繃帶可以救牠`,1);sfx('sting',.4)}else if(d.hp<42&&!d.ij){d.ij=1;d.tr=0;if(G.dogB)endBait(h);tell(`${d.n}受傷了，走路一拐一拐`,1)}}
export function tick(dt){const S=G.S,d=D();if(!S||G.title||!d||!S.ldg||!g.live()){if(H)clear();return}if(was!==S){clear();was=S}if(H&&H.v!==d.v)clear(),was=S;if(!H){mk(d)}const h=H;h.ox=h.x;h.oz=h.z;
 if(G.auth){ai(dt);if(H!==h)return;if(!G.dogB)for(const z of G.Z)if(z.dgt)z.dgt=0;if((tT-=dt)<0){tT=2;if(Math.abs((d.x||0)-h.x)>1||Math.abs((d.z||0)-h.z)>1){d.x=F2(h.x);d.z=F2(h.z)}}pose(h,d,dt)}
 else{const q=h.tr?.at(G.net.view,MB);if(q){h.x=q[0];h.z=q[1];h.ry=q[2]}h.lt=G.dgA&&G.dgA.u>performance.now()?G.dgA:null;if(!(h.one>0))h.play(AC[h.nA||0],h.nT||1)}
 h.sz_=U_.size(d);U_.dress(h,d);h.draw(dt);U_.light(h,d);if(G.dgA&&G.dgA.u<performance.now())G.dgA=null}
const MB=[0,0,0];
export const live=()=>!!(H&&D());
export const row=()=>[Math.round(H.x*20),Math.round(H.z*20),Math.round(H.ry*30),Math.max(0,AC.indexOf(H.n)),Math.round(H.ts*20),H.hid?1:0,H.sk_?1:0];
export function recvRow(r,t){if(!r||!H)return;if(!H.tr){H.tr=new Track(3);H.x=r[0]/20;H.z=r[1]/20}H.tr.push(t,[r[0]/20,r[1]/20,r[2]/30]);H.nA=r[3];H.nT=r[4]/20;H.hid=!!r[5];U_.sack(H,r[6])}
export const pos=()=>H;
// 屍群、殭屍會不會被牠引走（actors.js 用）
G.hooks.dgf=z=>{const b=G.dogB;if(!b||z.t.bid||z.t.rat)return null;const d=Math.hypot(b.x-z.x,b.z-z.z);if(d<(z.dgt?26:z.mode==2?15:9)){if(!z.dgt){z.dgt=1;if(z.mode<2)z.mode=2}return b}z.dgt=0;return null};
// 面板上的照片
export const pic=v=>Fk.photo('dog'+v,(sc,cam)=>{const h=new Hound(v);h.root.removeFromParent();h.mx.update(.3);h.root.rotation.y=.55;h.root.position.set(0,0,0);h.root.visible=true;sc.add(h.root);h.root.updateMatrixWorld(true);const q=h.B.Head.getWorldPosition(new T.Vector3());cam.position.set(q.x+.1,q.y+.12,q.z+1.42);cam.lookAt(q.x-.03,q.y+.0,q.z);return()=>{h.root.removeFromParent();h.mesh.skeleton.dispose()}});
export const dbg=()=>({H,skip,sense,seek,hidden,spotAway,chasing,ai});
G.hooks.dgsay=(t,b)=>say(t,b);
