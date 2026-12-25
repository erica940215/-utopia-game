// 家裡的防禦夠不夠：把門窗撐多久、槍和子彈、陷阱加起來，跟下一波屍群比
import {G,SM,lvl,perk,late} from './actors.js';
import {TN} from './town.js';
import {bldAt} from './stream.js';
import * as O from './ops.js';
import * as D from './data.js';
import * as Wh from './wh.js';
import * as Fm from './fam.js';
const {ZT,WEAPONS,BUILD}=D,HP=[.8,1,1.25,.5];
export const ext=b=>b.ops.filter(o=>o.ext&&(o.k!='gap'||o.hole));
// 下一波（多人時人越多，屍群也越大）
export const next=()=>G.S.hordes.filter(h=>!h.done&&(h.day>G.S.day||h.day==G.S.day)).sort((a,b)=>a.day-b.day)[0];
export function foe(h){const S=G.S,E=Object.entries(h.mix),t=E.reduce((s,[,v])=>s+v,0),n=h.size*[1,1.3,1.6][G.mates.length]||h.size,k=HP[S.diff]*(1+.03*Math.max(0,late(h.day)-1));let hp=0,d=0;for(const[z,v]of E){const q=ZT[z];hp+=v/t*q.hp/(1-(q.arm||0)*.6);d+=v/t*q.dmg/q.rate}hp=hp*n*k;if(h.boss)hp+=ZT.boss.hp*HP[S.diff];return{n:Math.round(n)+(h.boss?1:0),hp,dps:d*SM[S.diff]}}
// 一扇門窗大約撐幾秒（最多三隻使得上力）。開著的先當成晚上會關好，另外提醒
export const hold=(o,f)=>o.gone||o.hp<=0?0:o.hp/(f.dps*(o.gar?5:3));
export function guns(){const S=G.S,A={};const own={};for(const w of S.weps)own[w.id]=1;for(const f of TN.home.fur)if(!f.gone)for(const k in S.cont[f.id]||{})if(k.startsWith('w:'))own[k.split(':')[1]]=1;for(const b of G.B){const c=S.cont[b.fid||(b.t=='crate'?'B'+b.id:'')];for(const k in c||{})if(k.startsWith('w:'))own[k.split(':')[1]]=1}
 let dps=0,am=0,rd=0,id=null;const by={};for(const k in own){const w=WEAPONS[k];if(w?.t!='gun')continue;const n=(S.inv[w.ammo]||0)+Wh.total(w.ammo)+S.weps.reduce((s,e)=>s+(e.id==k?e.mag||0:0),0);if(!n)continue;const one=w.dmg*(w.pel?w.pel*.7:1)*(1+.08*perk('gun')+.03*lvl('gun')),d=one/(w.rate+w.rel/w.mag);const q=by[w.ammo];if(!q||one>q.one)by[w.ammo]={one,n};if(d>dps){dps=d;id=k}}for(const a in by){am+=by[a].one*by[a].n;rd+=by[a].n}return{dps,am,rd,id}}
export function traps(b){let d=0,n=0,w=0;for(const q of G.B){if(q.hp<=0||Math.hypot(Math.max(0,b.x0-q.x,q.x-b.x1),Math.max(0,b.z0-q.z,q.z-b.z1))>14||bldAt(q.x,q.z)===b)continue;const t=BUILD[q.t];if(!t)continue;if(t.trap=='mine'){d+=300;n++}else if(t.trap=='fire'){d+=400;n++}else if(t.dps&&(!t.power||G.powered)){d+=Math.min(900,t.dps*14*(q.lv?1+.45*(q.lv-1):1));n++}else if(q.t=='sentry'){d+=900;n++}else if(q.t=='sgt'){d+=O.has('a12')?700:0;n++}else if(q.t=='flmt'){d+=q.fu>0||O.has('fuel')?900:0;n++}else if(q.t=='bear'){d+=q.us?0:110;n++}else if(t.block&&(q.t=='sandbag'||q.t=='wallw'||q.t=='wallm'||q.t=='wallst')){w+=q.hp;n++}}return{d,n,w}}
export function feat(b,h){const f=foe(h),L=ext(b).map(o=>({o,t:hold(o,f)})),ts=L.map(e=>e.t),mn=Math.min(...ts),av=ts.reduce((s,v)=>s+v,0)/ts.length,g=guns(),t=traps(b);return{f,L,mn,av,g,t,k:Fm.power()}}
// ---- 換成好懂的數字。係數是拿四百多場屍群模擬對出來的：模擬裡 K/N=1 時約八成撐得住，60% 約一半一半。真人操作會有失誤，所以打八五折再顯示
const cap=(F,T)=>{const m=G.mates.filter(m=>m.on).length,gd=F.g.dps,ga=F.g.am;const fire=(1/(1/(.2116*gd*(T+.94)+1)+1/(1.77*ga+1)))*(1+.6*m);return 915*(1+.8*m)+fire+.152*F.t.d+.05*F.t.w+(F.k?.v||0)};
const need=F=>F.f.hp*Math.pow(F.f.dps/SM[G.S.diff]/6,.669);
const span=ts=>.5*Math.min(...ts)+.5*ts.reduce((s,v)=>s+v,0)/ts.length;
let R=null,rT=-1;
export function rate(force){const h=next(),b=TN.home;if(!h||!b||!G.S)return null;if(!force&&R&&R.s===G.S&&R.h===h&&G.tick-rT<70&&G.tick>=rT)return R;rT=G.tick;const F=feat(b,h);const N=need(F),ts=F.L.map(e=>e.t),pc=k=>Math.max(1,Math.min(150,Math.round(85*k/N))),K=cap(F,span(ts)),p=pc(K);
 for(const e of F.L){e.lv=e.o.gone||e.o.hp<=0?-1:e.o.lvl;e.c=e.t<22?0:e.t<60?1:2;e.n=name(b,e.o);e.open=e.o.open&&!e.o.gone;e.dm=e.o.hp>0&&e.o.hp<e.o.max*.8}
 return R={s:G.S,h,F,p,N,K,v:p>=100?2:p>=60?1:0,open:F.L.filter(e=>e.open).length,curt:F.L.filter(e=>e.o.curt&&e.o.k=='win').length,pc}}
export const VT=['不夠','有點勉強','夠了'];
const RN={A:'加蓋的房間',B:'臥室',T:'浴室',G:'工作間',H:'走廊',L:'客廳',K:'廚房'};
const name=(b,o)=>o.hole?(RN[b.rooms[Math.max(b.at(o.x+(o.ax?0:.5),o.z+(o.ax?.5:0)),b.at(o.x-(o.ax?0:.5),o.z-(o.ax?.5:0)))]?.k]||'')+'牆上的洞':o.k!='win'?o.name:(RN[b.rooms[Math.max(o.ra,o.rb)]?.k]||'')+'窗戶';
const UP=[{wood:2,nails:4},{wood:4,nails:8},{metal:4,nails:6}],LN=['沒釘木板','釘了 1 層','釘了 2 層','焊了鋼板'];
export const lname=e=>e.o.hole?'還沒補':e.lv<0?(e.o.k=='win'?'破掉了':'門板沒了'):(e.o.k=='win'||e.lv?LN[e.lv]:'沒加固');
// ---- 該補什麼：每一項都試算補了會多幾 %
export function tips(r=rate(1)){const F=r.F,S=G.S,o=[];const T0=F.L.map(e=>e.t);const add=(k,t,s)=>{const d=r.pc(k)-r.p;if(d>0)o.push({d,t,s})};
 const hs=F.L.filter(e=>e.o.hole);if(hs.length){const t=F.L.filter(e=>!e.o.hole).map(e=>e.t);add(cap(F,t.length?span(t):600),`把牆上的 ${hs.length} 個洞補起來`,`靠近洞口就能補：木板 ${hs.length*4}、釘子 ${hs.length*6}`)}
 const lo=Math.min(...F.L.filter(e=>!e.o.hole).map(e=>Math.max(0,e.lv)));if(lo<3){const L=F.L.filter(e=>!e.o.hole&&Math.max(0,e.lv)<=lo),c={};for(const e of L){const u=O.costOf(UP[lo]);for(const k in u)c[k]=(c[k]||0)+u[k]}const f=F.f,ts=F.L.map(e=>L.includes(e)?(O.BD[lo+1]+(e.o.k=='win'?0:e.o.base))/(f.dps*3):e.t);add(cap(F,span(ts)),`${L.length>9?'全部門窗':L.length>2?`還有 ${L.length} 扇門窗`:L.map(e=>e.n).join('、')}${['釘上木板','加到 2 層','焊上鋼板'][lo]}`,Object.entries(c).map(([k,n])=>`${D.ITEMS[k].n} ${Wh.total(k)+(S.inv[k]||0)}/${n}`).join('、'))}
 if(!F.g.dps){add(cap({...F,g:{dps:100,am:26*90}},span(T0)),'找一把槍和 90 發子彈','獵人用品店、警察局、民宅衣櫃都可能有')}
 else{add(cap({...F,g:{...F.g,am:F.g.am+WEAPONS[F.g.id].dmg*(WEAPONS[F.g.id].pel?WEAPONS[F.g.id].pel*.7:1)*60}},span(T0)),`再多 60 發 ${D.ITEMS[WEAPONS[F.g.id].ammo].n}`,`現在能用的有 ${F.g.rd} 發`);if(F.g.dps<150)add(cap({...F,g:{dps:182,am:Math.max(F.g.am,34*150)}},span(T0)),'換一把步槍','軍營和警察局比較找得到')}
 add(cap({...F,t:{...F.t,d:F.t.d+24*14*4}},span(T0)),'在門窗外面放 4 個尖刺路障',`每個木板 4。家裡有 ${Wh.total('wood')+(S.inv.wood||0)}`);
 return o.sort((a,b)=>b.d-a.d).slice(0,4)}
// ---- 平面圖：門窗的顏色就是撐不撐得住
export const COL=['#c2391f','#d9a441','#5f8a3c'];
export function plan(c,r){const b=TN.home,q=c.getBoundingClientRect(),dp=Math.min(2,devicePixelRatio||1);c.width=q.width*dp;c.height=q.height*dp;const x=c.getContext('2d');x.scale(dp,dp);const m=5,W=b.x1-b.x0+m*2,H=b.z1-b.z0+m*2,s=Math.min(q.width/W,q.height/H),ox=(q.width-W*s)/2+(m-b.x0)*s,oz=(q.height-H*s)/2+(m-b.z0)*s,X=v=>ox+v*s,Z=v=>oz+v*s;
 x.fillStyle='#8e9668';x.fillRect(0,0,q.width,q.height);for(const g of b.rooms){x.fillStyle='#e6dcc0';x.fillRect(X(g.x0),Z(g.z0),(g.x1-g.x0)*s,(g.z1-g.z0)*s)}x.strokeStyle='#25271d55';x.lineWidth=1.5;for(const g of b.rooms)x.strokeRect(X(g.x0),Z(g.z0),(g.x1-g.x0)*s,(g.z1-g.z0)*s);x.strokeStyle='#25271d';x.lineWidth=4;x.strokeRect(X(b.x0),Z(b.z0),(b.x1-b.x0)*s,(b.z1-b.z0)*s);
 x.textAlign='center';x.textBaseline='middle';x.fillStyle='#25271d99';x.font='700 12px "Qianye TC",sans-serif';for(const g of b.rooms)if((g.x1-g.x0)*s>34)x.fillText(RN[g.k]||'',X((g.x0+g.x1)/2),Z((g.z0+g.z1)/2));
 for(const t of G.B){const d=BUILD[t.t];if(!d||t.hp<=0||d.k!='防禦'&&t.t!='wallw'||t.x<b.x0-m||t.x>b.x1+m||t.z<b.z0-m||t.z>b.z1+m)continue;x.fillStyle=d.trap?'#6b2c1c':'#4b4a36';x.fillRect(X(t.x-t.hw),Z(t.z-t.hd),t.hw*2*s,t.hd*2*s)}
 r.F.L.forEach((e,i)=>{const o=e.o,l=o.w*s/2;x.strokeStyle=COL[e.c];x.lineWidth=8;x.beginPath();if(o.ax){x.moveTo(X(o.x)-l,Z(o.z));x.lineTo(X(o.x)+l,Z(o.z))}else{x.moveTo(X(o.x),Z(o.z)-l);x.lineTo(X(o.x),Z(o.z)+l)}x.stroke();const u=X(o.x)+(o.ax?0:o.out*15),v=Z(o.z)+(o.ax?o.out*15:0);x.fillStyle=COL[e.c];x.beginPath();x.arc(u,v,10,0,7);x.fill();x.fillStyle='#fff';x.font='800 12px "Qianye Num",sans-serif';x.fillText(i+1,u,v+.5)});
 const P=G.P;if(P&&P.x>b.x0-m&&P.x<b.x1+m&&P.z>b.z0-m&&P.z<b.z1+m){x.fillStyle='#25271d';x.strokeStyle='#fff';x.lineWidth=2;x.beginPath();x.arc(X(P.x),Z(P.z),5,0,7);x.fill();x.stroke()}}
