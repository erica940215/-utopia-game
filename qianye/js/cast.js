// 廣播：不定時收到一段無線電。有真的求救、有人留下的補給，也有騙人的陷阱。
// 內容裡有破綻，也可以回話追問，去不去自己決定。房主產生，存在 S.bc，會存檔也會同步
import {G,rn,pick,minD,people,late,gain} from './actors.js';
import {TN} from './town.js';
import * as g from './game.js';
import * as Ev from './events.js';
import * as L from './life.js';
import * as F from './fam.js';
import * as Hs from './stash.js';
import * as Sw from './sewer.js';
import * as Dg from './dog.js';
import * as O from './ops.js';
import * as Ld from './lord.js';
import {X,fx,puff} from './gfx.js';
import {sfx} from './sfx.js';
const F2=v=>Math.round(v*100)/100,ri=(a,b)=>Math.floor(rn(a,b+1));
const NM=[['阿良','志明','大頭','老周','國華','阿德'],['小雯','阿滿','淑惠','玉珍','佩佩','美雲']],JOB=['水電工','國小老師','超市店員','計程車司機','便利商店店長','送貨員','會計','廚房阿姨'];
export const get=i=>(G.S?.bc||[]).find(b=>b.i===i);
export const list=()=>[...(G.S?.bc||[])].reverse();
const near=m=>Ev.zone(m.x,m.z)+'附近';
// ---- 台詞。{w} 地點 {n} 名字 {j} 工作 {c} 幾隻
const T={
 help:[['「……有人嗎？我躲在{w}，外面都是牠們……」','「我叫{n}，以前是{j}。門用櫃子擋著，不知道能撐多久。」','「我只剩半瓶水。聽到的話，拜託來一趟……」'],['「喂？喂？這台不知道會不會通……」','「我在{w}，腳被玻璃割到，走不快。」','「來的時候小聲一點，門口有 {c} 隻在晃。」'],['「求求你們……我在{w}。」','「我會敲牆壁，你聽到聲音就是我。」','「電池快沒電了，我先關掉省電。」'],['「有人在嗎？我是{n}。」','「我本來跟兩個人一起，他們出去找吃的，沒有回來。」','「我在{w}，現在不敢動。拜託了。」']],
 surv:[['「有沒有人！我在{w}的車頂上！」','「牠們圍著車子，{c} 隻，我下不去！」','「快一點，我快抓不住了！」'],['「我在{w}，爬到車子上面了。」','「下面有 {c} 隻，一直在抓車門。」','「我手機要沒電了，拜託……」']],
 late:[['「我在{w}搭了帳篷，這邊還算安靜。」','「手臂被抓了一下，應該沒事，只是有點發燒。」','「有人聽到的話，來跟我一起過夜吧。一個人好可怕。」'],['「我叫{n}，在{w}。」','「我一直覺得很冷，傷口的顏色怪怪的。」','「可以……帶點藥來嗎……」']],
 cache:[['「我撐不下去了。東西都埋在{w}，土堆上插著木條。」','「有罐頭，還有一些藥。」','「給聽到的人。別讓它爛在土裡。」'],['「如果有人聽到：我們一家人今晚要走路離開鎮上。」','「帶不走的都藏在{w}，上面插了木條做記號。」','「希望你用得到。保重。」'],['「我是{n}，之前在{w}埋了一箱東西。」','「我被咬了，今天晚上就會變成牠們。」','「你拿去吧。幫我多活幾天。」']],
 trap:[['「這裡有食物、有藥、有槍，全部免費。」','「地點在{w}。很安全，一隻殭屍都沒有。」','「快來。一個人來就好，不用帶武器。」'],['「救命，救救我，我在{w}。」','「救命，救救我，我在{w}。」','（同一句話又放了一次，連喘氣的地方都一模一樣）'],['「軍方救援站設在{w}，今天晚上關閉。」','「請把武器留在家裡，帶全家人過來。」','（說話的人後面，有很低的呻吟聲）'],['「有人嗎？我受傷了，在{w}。」','「外面沒有殭屍，你直接走過來就好。」','「快一點，天黑以前一定要到。」'],['「我在{w}整理出一個倉庫，東西多到搬不完。」','「想分給附近的人，自己來拿就好。」','「來的時候按喇叭，我就知道你到了。」']],
 dog:[['「有沒有人看到一隻{dk}？牠叫{dn}，在{w}跟我走散了。」','「牠很怕生。要蹲著慢慢靠近，帶一點肉。」','「我回不去了……如果你找到牠，請對牠好一點。」']]};
// 追問：[問題, 真的會怎麼答, 陷阱會怎麼答, 陷阱裝得像的答法]
const ASK=[['你叫什麼名字？','「{n}。我以前是{j}。我會幫忙做事的，不會白吃白喝。」','「名字不重要。你快過來。」','「我叫{n}，開水電行的。」'],['外面有幾隻殭屍？','「我從縫裡看，大概 {c} 隻。有一隻跑得很快，你小心。」','「沒有，一隻都沒有。這裡很安全，很安全。」','「有兩三隻吧，不多。」'],['為什麼要告訴我？','「因為只有你回我……前面喊了一整天，都沒有人。」','「因為我們人很好。你一個人來就可以了。」','「多一個人多一份力量嘛。」']];
const ASK3=['只有你一個人嗎？','「對，就我一個。昨天晚上還聽得到外面有人在喊……現在沒有了。」','「對，一個人。你也一個人來就好，不要帶別人。」','「對，只剩我了。」'];
const ASC=[['為什麼不自己留著？','「我被咬了，手已經沒有知覺。留著也沒用。」'],['那邊安全嗎？','「我埋的時候沒看到牠們。可是都過好幾天了，你還是小心。」'],['裡面有什麼？','「罐頭、水、一點藥。沒有什麼好東西，但是能活命。」']];
const fmt=(s,v)=>s.replace(/\{(\w+)\}/g,(_,k)=>v[k]??'');
const nc=()=>(G.S.bc||(G.S.bc=[]));

// ---- 產生一段
const roomy=()=>F.on()&&!F.full();
const K={
 help(){if(!roomy()){const m=Ev.E_.surv(1);return m?{m,k:'surv'}:null}const w=(G.S.mk||[]).filter(m=>m.k=='hide'&&!m.o&&!m.kn&&!m.dr&&!m.bc).sort((a,b)=>minD(a.x,a.z)-minD(b.x,b.z))[0]||F.spawn();return w?{m:w,k:'help',v:{n:w.f.n,j:F.JB[w.f.j].n},f:w.f.f}:null},
 cache(){const m=Ev.buried(60,150);return m?{m}:null},
 trap(){const p=Ev.open_(62,150,4.6);if(!p)return null;return{m:Ev.mark('trap',p[0],p[1],{r:F2(rn(0,6.28))})}},
 late(){const p=Ev.soil(56,140,2.6);if(!p)return null;const S=G.S,m=Ev.mark('camp',p[0],p[1],{r:F2(rn(0,6.28))});Ev.loot_(m,[['closet',1],['kitchen',.8],['ward',.6]],1);G.mz.push({x:p[0]+rn(-1.4,1.4),z:p[1]+rn(1.2,1.8),t:'walker',h:'cp'});return{m}},
 dog(){const m=Dg.spawn();return m?{m,v:{dn:m.dg.n,dk:Dg.LK[m.dg.v].n}}:null},
 self(){const S=G.S,h=S.hordes.filter(h=>!h.done&&h.day>=S.day).sort((a,b)=>a.day-b.day)[0],c=Hs.left().filter(c=>!Hs.dbg().st(c))[0];if(c)Hs.dbg().set(c,1);const L_=['「……喂。聽得到嗎？這是你。」'];if(h)L_.push(`「第 ${h.day} 天晚上十點，${h.n}會來，大概 ${h.size} 隻。你先把窗戶釘好。」`);if(c)L_.push(`「還有，${Hs.where(c)}藏著東西。我上次死之前才發現。」`);L_.push('（是你自己的聲音。訊號斷了）');return{L_}}};
K.fish=()=>Ld.air();
export function cast(k){const S=G.S,r=K[k]?.();if(!r)return null;const kk=r.k||k,f=r.f??ri(0,1),v={n:pick(NM[f]),j:pick(JOB),c:ri(3,6),...r.v},m=r.m;if(m){m.bc=1;m.kn=0;m.sn=0;v.w=kk=='help'?F.where(m):near(m)}
 const tr=kk=='trap',L_=r.L_||pick(T[kk]).map(s=>fmt(s,v));let q=[];if(kk=='cache')q=ASC.map(([a,b])=>[a,fmt(b,v)]);else if(!/^(dog|self|fish)$/.test(kk)){const good=tr&&Math.random()<.24?ri(0,2):-1;q=(Math.random()<.5?ASK:[ASK[0],ASK[1],ASK3]).map(([a,b,c,d],i)=>[a,fmt(tr?i==good?d:c:b,v)]);if(!tr&&Math.random()<.22)q[ri(0,2)][1]='「……什麼？聽不清楚……訊號……」'}
 const b={i:S.bid++,k:kk,d:S.day,t:Math.round(S.min),f,p:F2(rn(.92,1.1)),L:L_,q,a:0,st:0,m:m?.id||0,x:m?.x||0,z:m?.z||0,w:v.w||'',...(r.fl?{fl:r.fl,w:'釣魚台'}:{})};nc().push(b);while(S.bc.length>7)S.bc.shift();S.bck=[...(S.bck||[]).slice(-2),kk];return b}
const wt=()=>{const S=G.S,ls=S.bck||[],w={help:3.2,trap:S.flags.bc0?2.7:0,cache:1.8,late:S.flags.bc0?1.1:0,dog:S.ldg&&!S.dog&&S.day>4&&!S.mk.some(m=>m.k=='dog')?.45:0,self:G.M.loops>0&&!S.flags.bself?.5:0,fish:S.day>1&&Ld.more()?1:0};for(const k of ls.slice(-1))if(w[k])w[k]*=.25;if(ls.length>1&&ls.at(-1)===ls.at(-2)&&w[ls.at(-1)])w[ls.at(-1)]=0;return w};
function roll(){const S=G.S,w=wt();for(let t=0;t<4;t++){let s=0;for(const k in w)s+=w[k];if(s<=0)return;let r=Math.random()*s;for(const k in w){r-=w[k];if(r<=0&&w[k]>0){const b=cast(k);if(b){S.flags.bc0=1;if(k=='self')S.flags.bself=1;return b}w[k]=0;break}}}}

// ---- 每一格：排程、收到時跳出小卡片、陷阱
let seen=new Set(),cd=0,cur=0,sT=1,was=null,TS=new Map();
export function clear(){seen=new Set((G.S?.bc||[]).map(b=>b.i));cur=0;cd=0;TS=new Map();card()}
export const now=()=>cur&&get(cur)?.st===0?cur:0;
function card(){const e=document.querySelector('#cast');if(!e)return;const b=cur&&get(cur);if(!b){e.hidden=true;return}e.hidden=false}
export function tick(dt){const S=G.S;if(!S)return;if(was!==S){was=S;clear()}if(cd>0&&(cd-=dt)<=0){cur=0;card()}if((sT-=dt)>0)return;sT=.5;
 for(const b of S.bc||[])if(!seen.has(b.i)){seen.add(b.i);if(b.st===0&&!G.un){cur=b.i;cd=26;sfx('stat',.55);G.ui.castCard(b);card()}}
 const c=cur&&get(cur);if(cur&&(!c||c.st!==0)){cur=0;card()}
 if(!G.auth||!g.live()||G.over||G.net&&!G.net.on)return;
 for(const b of S.bc||[])if(b.st===0&&S.min-b.t>330)b.st=5;
 traps();
 if(S.bcn==null)S.bcn=S.day<2?1440+rn(560,640):S.min+rn(60,200);if(S.min<S.bcn)return;const h=g.now()/60;if(G.sleep||G.atk||G.evac||G.count||G.P.dead||people().every(p=>Sw.isU(p.z))||h>22.5||h<6.2||g.nearDanger(12)){S.bcn=S.min+rn(12,30);return}
 roll();S.bcn=S.min+rn(9,17)*60}
export function traps(){const S=G.S;for(const m of S.mk){if(m.k!='trap'||m.tg||m.o)continue;const p=people().filter(p=>!p.dead).sort((a,b)=>Math.hypot(a.x-m.x,a.z-m.z)-Math.hypot(b.x-m.x,b.z-m.z))[0];if(!p||Math.hypot(p.x-m.x,p.z-m.z)>(p.car?9:6.2))continue;spring(m)}
 for(let i=S.mk.length-1;i>=0;i--){const m=S.mk[i];if((m.k=='trap'||m.k=='camp')&&(S.min-m.t>2600&&minD(m.x,m.z)>60||m.o&&minD(m.x,m.z)>70)){delete S.cont['m'+m.id];S.mk.splice(i,1)}}}
function spring(m){const S=G.S,k=[.65,1,1.3,.4][S.diff],n=Math.round((rn(7,10)+late()*.35)*k);Ev.set(m,{tg:1,sn:1,kn:1});Ev.loot_(m,[['armory',.8],['ward',.8],['kitchen',.7],['ammo',.4]],1,{can:2});for(let i=0;i<n;i++){const p=L.spot(m.x,m.z,15,25,true);if(p)G.mz.push({x:p[0],z:p[1],t:Math.random()<.22?'runner':'walker',tx:m.x+rn(-1,1),tz:m.z+rn(-1,1),tm:60})}L.noise(m.x,m.z,40,'horn');Ev.fire_({k:'trap',x:m.x,z:m.z});G.hooks.nw?.('trap',{w:near(m)});g.wban('這是陷阱！','箱子上的喇叭把附近的殭屍都叫過來了',true);S.log.push([S.day,`${near(m)}的廣播是陷阱，有人用錄音把人騙過去。`]);const b=(S.bc||[]).find(b=>b.m===m.id);if(b){b.st=4;b.o='是陷阱'}for(const p of people())if(p===G.P)S.mood=Math.max(0,S.mood-6)}
// 到了現場、救到人之後，紀錄寫上結果
export function outcome(id,o){const b=(G.S.bc||[]).find(b=>b.m===id);if(b&&b.st!==4){b.st=4;b.o=o;if(b.k=='help'||b.k=='surv')G.hooks.nw?.('rescue');if(b.k=='late')G.hooks.nw?.('camp')}}

// ---- 你的回應。隊友按的交給房主
const run=m=>{if(G.auth)exec(m);else G.ev({e:'bc',m})};
export const recv=m=>{if(G.auth&&m.m)exec(m.m)};
function exec(m){const b=get(m.i);if(!b)return;if(m.a=='q')b.a|=1<<m.n;else if(m.a=='hear'){if(b.st===0)b.st=1}else if(m.a=='go'){b.st=2;const k=G.S.mk.find(q=>q.id===b.m);if(k){k.kn=1;if(k.d&&k.k!='surv')k.d=Math.max(k.d,G.S.min+1900)}}else if(m.a=='no')b.st=3}
export const hear=i=>{const b=get(i);if(b?.fl)G.hooks.clue?.(...b.fl);if(b&&b.st===0)run({a:'hear',i})},ask=(i,n)=>{run({a:'q',i,n});const b=get(i);if(b)b.a|=1<<n},go=i=>{const b=get(i);if(!b)return;run({a:'go',i});b.st=2;if(b.m){G.S.way={x:Math.round(b.x),z:Math.round(b.z)};g.say('地點標在地圖上了，跟著箭頭走')}},no=i=>{run({a:'no',i});const b=get(i);if(b)b.st=3};
export const voice=(b,n=0)=>sfx(b.k=='self'?'rvo1':(b.f?'rvo3':'rvo1').replace(/\d/,d=>+d+n%2),.5,b.p||1);
// 錄音帶的陷阱兩句會一模一樣
export const loopy=b=>b.k=='trap'&&b.L[0]===b.L[1];
export const ST=b=>b.o?b.o:['還沒聽','聽過了','打算過去看看','決定不去','','錯過了'][b.st]||'';
