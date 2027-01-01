// 倉庫：把家裡所有櫃子當成一個整體來看、來放、來整理
import {G,clamp} from './actors.js';
import {TN} from './town.js';
import {bldAt,dirty} from './stream.js';
import {ITEMS,WEAPONS,BUILD,FT,COOK,wkey,gs} from './data.js';
import * as O from './ops.js';
import * as g from './game.js';
import * as Bm from './base.js';
import {sfx} from './sfx.js';
import {rot} from './fresh.js';
// 類別和順序。整理時照這個順序放，會壞的先搶冰箱
export const GR={fresh:'生鮮',med:'藥品',gun:'武器彈藥',tool:'工具',food:'乾糧',drink:'飲水',book:'書',wear:'裝備',misc:'雜物',mat:'材料'};
export function group(k){const i=O.itm(k);if(i.wp||i.cat=='彈藥'||i.cat=='投擲'||i.cat=='配件')return'gun';if(i.cat=='車件'||i.cat=='釣具')return'tool';if(i.cat=='食物')return i.rot?'fresh':(i.water||0)>(i.food||0)?'drink':'food';return{醫療:'med',工具:'tool',材料:k=='empty'?'drink':'mat',裝備:'wear',書:'book'}[i.cat]||'misc'}
// 每種家具負責哪一類
const ROLE={fridge:'fresh',cooler:'fresh',kd:'food',kc2:'food',kup:'food',ktable:'food',cbox:'food',vegb:'food',vegb2:'food',vegb3:'food',ksink:'drink',shelfn:'drink',bsink:'med',medcab:'med',night:'med',locker:'gun',lockera:'gun',lockers:'gun',gsafe:'gun',acrate:'gun',grack:'gun',wbench:'tool',fshelf:'tool',shelf:'mat',tcrate:'mat',scrate:'mat',tirer:'tool',winer:'drink',barl:'drink',cansh:'food',wardrobe:'wear',dresser:'wear',books:'book',desk:'misc',desk2:'misc',tvst:'misc',tvst2:'misc',radio:'misc',altar:'misc'};
// 沒地方放才會用到：床底、沙發、烤箱、洗衣機、垃圾桶
const LOW=new Set(['bed','bedk','bunk','sofa','sofa3','stovek','washer','bin','binl','dump','mail','sdesk','vend']);
const NEXT={fresh:['food','drink','misc'],med:['misc','wear','food'],gun:['tool','misc','mat','wear'],tool:['mat','misc','wear'],food:['misc','drink','mat','wear'],drink:['food','misc','mat','wear'],book:['misc','wear'],wear:['misc','mat','book'],misc:['book','wear','mat'],mat:['tool','misc','wear','gun','food']};
export const label=t=>GR[ROLE[t]]||'';
const inH=(x,z,r)=>{if(Bm.mine(x,z))return true;const b=TN.home;return x>b.x0-r&&x<b.x1+r&&z>b.z0-r&&z<b.z1+r};
// 屋裡和地下室的家具
export const homeFur=()=>{const u=Bm.hb()?.u;return u?[...TN.home.fur,...u.fur]:TN.home.fur};
export const atHome=()=>!!(G.S&&TN.home&&inH(G.P.x,G.P.z,G.drv?14:7));
// 家裡所有能放東西的地方，包含搬動過的家具和自己做的儲物箱
export function spots(){const S=G.S,L=[];for(const f of homeFur()){const d=FT[f.t];if(f.gone||!d?.cap)continue;L.push({id:f.id,t:f.t,n:d.n,r:ROLE[f.t],low:LOW.has(f.t),cap:O.capOf(f),x:f.x,z:f.z,cold:d.cold,f,c:O.cont(f)})}
 for(const b of G.B){if(b.hp<=0||!inH(b.x,b.z,12))continue;if(b.t=='crate'){const id='B'+b.id;L.push({id,t:'crate',n:BUILD.crate.n,r:'mat',cap:BUILD.crate.box,x:b.x,z:b.z,c:S.cont[id]||(S.cont[id]={})})}else if(b.t=='fur'&&FT[b.ft]?.cap&&b.fid){const d=FT[b.ft];L.push({id:b.fid,t:b.ft,n:d.n,r:ROLE[b.ft],low:LOW.has(b.ft),cap:d.cap,x:b.x,z:b.z,cold:d.cold,c:S.cont[b.fid]||(S.cont[b.fid]={})})}}return L}
// 停在家旁邊、後車廂有東西的車
export const trunks=()=>G.cars.filter(c=>!c.ai&&!c.rem&&Math.abs(c.v||0)<.5&&inH(c.x,c.z,14)&&(c.own||c.key||G.S.cont['c'+c.id])&&Object.keys(goods(G.S.cont['c'+c.id])).length);
// 後車廂裡的動物不算貨
export const goods=c=>{const o={};for(const k in c||{})if(!ITEMS[k]?.live)o[k]=c[k];return o};
const free=L=>{for(const s of L)s.free=s.cap-O.wt(s.c);return L};
// 把 n 個 k 分進櫃子。put 決定真的放還是只試算
function place(L,k,n,put){const gr=group(k),w=O.itm(k).w||.001;const R=rot(k);const sc=s=>{if(R&&s.cold)return(g.powered(s.x,s.z)?-9:-5)-(s.c[k]?.5:0);let v=s.low?40:s.r==gr?0:1+NEXT[gr].indexOf(s.r);if(!s.low&&v==0&&s.r!=gr)v=20;if(s.r=='fresh'&&gr!='fresh')v=gr=='drink'||gr=='food'?18:60;return v-(s.c[k]?.5:0)-s.cap*.0005};
 for(const s of L.map(s=>[sc(s),s]).sort((a,b)=>a[0]-b[0])){const q=s[1],m=Math.min(n,Math.floor(q.free/w+1e-6));if(m<=0)continue;q.free-=m*w;if(put)q.c[k]=(q.c[k]||0)+m;n-=m;if(n<=0)break}return n}
const ord=Object.keys(GR),byG=o=>Object.keys(o).filter(k=>o[k]>0).sort((a,b)=>(rot(a)||999)-(rot(b)||999)||ord.indexOf(group(a))-ord.indexOf(group(b))||(O.itm(b).w||0)-(O.itm(a).w||0));
// 會壞的先進冰箱：冰箱滿了就把不會壞的移到別的櫃子，再把放在外面的搬進來，最快壞的先搬。回傳還有幾個沒冰到
function chill(L){const C=L.filter(s=>s.cold),H=L.filter(s=>!s.cold),W=k=>O.itm(k).w||.001,R=[];for(const s of H)for(const k in s.c)if(rot(k)&&s.c[k]>0)R.push([k,s]);if(!R.length)return 0;const all=()=>R.reduce((a,[k,s])=>a+(s.c[k]||0),0);if(!C.length)return all();
 const need=R.reduce((a,[k,s])=>a+W(k)*s.c[k],0),room=()=>C.reduce((a,s)=>a+Math.max(0,s.free),0);for(const s of C)for(const k of Object.keys(s.c).filter(k=>!rot(k)).sort((a,b)=>W(b)*s.c[b]-W(a)*s.c[a])){if(room()>=need)break;const n=s.c[k],r=place(H,k,n,1);s.free+=(n-r)*W(k);if(r>0)s.c[k]=r;else delete s.c[k]}
 for(const[k,s]of R.sort((a,b)=>rot(a[0])-rot(b[0]))){const n=s.c[k],r=place(C,k,n,1);s.free+=(n-r)*W(k);if(r>0)s.c[k]=r;else delete s.c[k]}return all()}
export let warmN=0;
const clean=L=>{for(const s of L){for(const k in s.c)if(!(s.c[k]>0))delete s.c[k];if(s.f)s.f._g=null}G.src=null;dirty(TN.home);if(Bm.hb())dirty(Bm.hb().u);G.ui.hud()};

// ---- 哪些東西留在身上。設定跟著這台裝置走，每一輪都有效
const DEF={bandage:3,bandaid:3,salve:3,alcohol:3,flash:99,lighter:99,lockpick:99,molo:99,gren:99,bait:99};
const kp=()=>G.M.keep||(G.M.keep={...DEF});
export const keepOf=k=>kp()[k]||0;
export function cycleKeep(k){const K=kp(),v=K[k]||0;const n=ITEMS[k].one?(v?0:99):v==0?3:v<99?99:0;if(n)K[k]=n;else delete K[k];g.saveMeta();return n}
export const keepTxt=k=>{const v=keepOf(k);return ITEMS[k].cat=='任務'?'':!v?'入庫：收走':v<99?`入庫：留 ${v} 個`:'入庫：留著'};
// 武器：手上那把、鎖住的，再加上另一類最好的一把
export function keptW(){const S=G.S,K=new Set();S.weps.forEach((w,i)=>{if(w.lk||i==S.cur)K.add(i)});for(const t of['gun','melee']){if([...K].some(i=>WEAPONS[S.weps[i].id].t==t))continue;let b=-1,v=-1;S.weps.forEach((w,i)=>{const x=gs(w);if(x.t!=t)return;const q=x.dmg*(x.pel||1)/x.rate*(t=='gun'&&!(S.inv[x.ammo]>0||w.mag)?.2:1);if(q>v){v=q;b=i}});if(b>=0)K.add(b)}return K}
export function stay(k,n,K=keptW()){const it=ITEMS[k];if(!it||it.cat=='任務')return n;let q=Math.min(n,keepOf(k));if(it.cat=='彈藥')for(const i of K){const x=WEAPONS[G.S.weps[i].id];if(x.ammo==k)q=Math.max(q,Math.min(n,Math.max(30,x.mag*4)))}return q}
// 背包裡會被收走的東西
export function out(){const S=G.S,K=keptW(),it={},wi=[];for(const k in S.inv){if(ITEMS[k]?.live)continue;const n=S.inv[k]-stay(k,S.inv[k],K);if(n>0)it[k]=n}S.weps.forEach((w,i)=>{if(K.has(i))return;wi.push(i);const k=wkey(w);it[k]=(it[k]||0)+1});return{it,wi,K}}
export const outW=()=>O.wt(out().it);

// ---- 真的動手。多人時由房主執行，兩邊才不會同時搬同一個櫃子
const busyC=s=>G.mates.some(m=>m.on&&m.open===s.id)||G.net&&G.ui.openId?.()===s.id;
function exec(m){const S=G.S,L=free(spots().filter(s=>!busyC(s)));
 if(m.a=='in'){const lost={};for(const k of byG(m.it||{})){const r=place(L,k,m.it[k],1);if(r>0)lost[k]=r}if(Object.keys(lost).length)g.dropAt(m.x,m.z,lost);let left=0;for(const id of m.tr||[]){const c=S.cont[id];if(!c)continue;for(const k of byG(goods(c))){const r=place(L,k,c[k],1);if(r>0){c[k]=r;left+=r}else delete c[k]}}warmN=chill(L);clean(L);return left}
 // 整理：全部拿出來，照類別重新放
 const all={};for(const s of L){for(const k in s.c){all[k]=(all[k]||0)+s.c[k];delete s.c[k]}s.free=s.cap}
 for(const k of byG(all)){const r=place(L,k,all[k],1);if(r>0){const s=L.reduce((a,b)=>b.free>a.free?b:a);s.c[k]=(s.c[k]||0)+r;s.free-=r*O.itm(k).w}}warmN=chill(L);clean(L);return 0}
export function recv(m){if(G.auth)exec(m)}
const run=m=>{if(G.auth)return exec(m);/* 先把剛剛的拿放送出去，房主才不會用到舊的 */G.net?.flushOps?.();G.ev({e:'wh',...m});return 0};

// mode：bag 背包、car 後車廂、both 兩個一起、tidy 整理
export function start(mode){const S=G.S,P=G.P,ui=G.ui;if(G.drv)return g.say('先下車',1);if(P.busy)return;if(!atHome())return g.say('回到家才能用',1);const bag=mode=='bag'||mode=='both',car=mode=='car'||mode=='both';ui.close();ui.hideMore?.();
 if(mode=='tidy')return g.busy(4,'整理櫃子',()=>{if(!atHome())return;run({a:'tidy'});sfx('pack',.8);g.say(`整理好了，會壞的先放冰箱${G.auth&&warmN?`。冰箱放不下，有 ${warmN} 個在外面`:''}`)});
 const w=(bag?outW():0)+(car?trunks().reduce((s,c)=>s+O.wt(goods(S.cont['c'+c.id])),0):0);if(w<=0)return g.say(car&&!bag?'後車廂是空的':'沒有要收的東西');
 g.busy(clamp(2.6+w*.05,3,8),car?'把東西搬進家裡':'把東西收進櫃子',()=>{if(!atHome())return;let left=0,kinds=0,sent={};const L=free(spots().filter(s=>!busyC(s)));
  if(bag){const o=out();const T=trial(L,o.it);const got={};for(const k in o.it){const n=o.it[k]-(T[k]||0);if(n>0){got[k]=n;kinds++}left+=T[k]||0}
   const cw=S.weps[S.cur],dead=new Set(),q={...got};for(const i of o.wi){const e=S.weps[i],x=WEAPONS[e.id],k=wkey(e);if(!(q[k]>0))continue;q[k]--;dead.add(e);if(x.ammo&&e.mag)O.give(x.ammo,e.mag)}S.weps=S.weps.filter(e=>!dead.has(e));S.cur=cw?S.weps.indexOf(cw):-1;P.setW();for(const k in got)if(!k.startsWith('w:'))O.take(k,got[k]);sent=got}
  const tr=car?trunks():[];for(const c of tr)kinds+=Object.keys(goods(S.cont['c'+c.id])).length;let r;if(G.auth)r=run({a:'in',it:sent,tr:tr.map(c=>'c'+c.id),x:P.x,z:P.z});else{r=0;for(const c of tr){const T=trial(L,goods(S.cont['c'+c.id]));for(const k in T)r+=T[k]}run({a:'in',it:sent,tr:tr.map(c=>'c'+c.id),x:+P.x.toFixed(1),z:+P.z.toFixed(1)})}
  left+=r;sfx('drop',.8);sfx('pack',.6);g.say(left?`${kinds} 種東西入庫。櫃子滿了，還有 ${left} 個放不下`:`${kinds} 種東西入庫了${G.auth&&warmN?`。冰箱放不下，有 ${warmN} 個會壞的在外面`:''}`,left>0);G.hooks.did?.('store');ui.hud();ui.carUI?.()})}
// 試算：放不下的會剩多少。會用掉 L 的 free
function trial(L,it){const T={};for(const k of byG(it)){const r=place(L,k,it[k],0);if(r>0)T[k]=r}return T}

// 多人：有人從這個櫃子拿走了 o，但東西剛好被整理到別的櫃子去了，從別處扣
export function owe(id,o){if(!TN.home)return;const L=spots();if(!L.some(s=>s.id===id))return;for(const k in o){let n=o[k];for(const s of L){if(n<=0)break;const q=Math.min(n,s.c[k]||0);if(q>0){s.c[k]-=q;if(s.c[k]<=0)delete s.c[k];n-=q;if(s.f)s.f._g=null}}}}
// ---- 住在家裡的人自己拿、自己放（只在房主那邊執行）
export function pull(k,n=1){let m=0;const L=spots().filter(s=>s.c[k]>0&&!busyC(s)).sort((a,b)=>(a.cold?1:0)-(b.cold?1:0)||a.c[k]-b.c[k]);for(const s of L){const q=Math.min(n-m,s.c[k]);if(q<=0)break;s.c[k]-=q;if(s.c[k]<=0)delete s.c[k];if(s.f)s.f._g=null;m+=q}if(m)G.src=null;return m}
export function stow(it){const L=free(spots().filter(s=>!busyC(s))),lost={};for(const k of byG(it)){const r=place(L,k,it[k],1);if(r>0)lost[k]=r}chill(L);clean(L);return lost}
// 家裡所有東西加總
export function sum(){const o={};for(const s of spots())for(const k in s.c)if(s.c[k]>0)o[k]=(o[k]||0)+s.c[k];return o}

// ---- 給畫面看的數字
export function stock(){const L=spots(),o={};let used=0,cap=0;for(const s of L){cap+=s.cap;used+=O.wt(s.c);for(const k in s.c){if(!(s.c[k]>0))continue;const e=o[k]||(o[k]={n:0,at:[]});e.n+=s.c[k];const a=e.at.find(a=>a[0]==s.n);if(a)a[1]+=s.c[k];else e.at.push([s.n,s.c[k]])}}return{o,used,cap,L}}
export function total(k){let n=0;for(const f of TN.home?homeFur():[])if(!f.gone)n+=G.S.cont[f.id]?.[k]||0;for(const b of G.B)if(b.t=='crate'||b.fid)n+=G.S.cont[b.fid||'B'+b.id]?.[k]||0;return n}
export let mouths=()=>0;export const setMouths=f=>mouths=f;
export function days(st){let f=0,w=0;for(const k in st.o){const i=ITEMS[k];if(!i||i.cat!='食物')continue;f+=(i.food||0)*st.o[k].n;w+=(i.water||0)*st.o[k].n}const k=[.8,1,1.15,.65][G.S.diff]*1440*.85*(1+G.mates.length+mouths());return[f/(.042*k),w/(.056*k)]}
// 沒有放在通電的冰箱裡、會壞的東西
export function spoil(st){const o={};for(const s of st.L){if(s.cold&&g.powered(s.x,s.z))continue;for(const k in s.c)if(ITEMS[k]?.rot)o[k]=(o[k]||0)+s.c[k]}return Object.entries(o).sort((a,b)=>ITEMS[a[0]].rot-ITEMS[b[0]].rot)}
export function take(k,n){let m=0;const w=O.itm(k).w||.001;const L=spots().filter(s=>s.c[k]>0).sort((a,b)=>(a.cold?1:0)-(b.cold?1:0)||a.c[k]-b.c[k]);n=Math.min(n,Math.floor((O.bagCap()*1.5-O.bagW())/w+1e-6));for(const s of L){const q=Math.min(n-m,s.c[k]);if(q<=0)break;s.c[k]-=q;m+=q}if(m)O.give(k,m);clean(L);return m}
// 第一次帶東西回家時提醒一次
let ht=0;
export function hint(){if(G.M.hw||G.paused||G.drv||G.title||performance.now()-ht<1500)return;ht=performance.now();if(!atHome()||G.P.busy)return;if(outW()+trunks().reduce((s,c)=>s+O.wt(goods(G.S.cont['c'+c.id])),0)<14)return;G.M.hw=1;g.saveMeta();g.say('按倉庫鈕，可以一次把背包和車上的東西收進櫃子')}
// 倉庫總覽的分類：食材和做好的料理分開，近戰、遠程、彈藥分開
const RAWP=new Set(['flour','feed','sugar','tofu','cloth','cheese','butter','jam','pickle','kimch','bacon','ham','noodl']);let CKS=null;
export function kind(k){const g=group(k),i=O.itm(k);if(g=='gun'){if(i.wp)return WEAPONS[i.wp].t=='gun'?'range':'melee';return i.cat=='投擲'?'range':'ammo'}if(g=='fresh'||g=='food'){if(k.startsWith('d.')||i.dish)return'dish';if(!CKS)CKS=new Set(COOK.map(c=>c.id).filter(c=>!RAWP.has(c)));const b=i.base||k;return CKS.has(b)&&!i.raw?'dish':'ing'}return g=='book'?'misc':g}
