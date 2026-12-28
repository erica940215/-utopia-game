// 畜牧：農場的動物、牽回家、雞舍和畜欄、餵養、收成、繁殖
import {A,T,U,beast,animal,prop} from './assets.js';
import {X,fx,puff} from './gfx.js';
import {G,rn,pick,lvl,gain,clamp,angd,mates} from './actors.js';
import {TN,Gd,onRoad} from './town.js';
import {bldAt} from './stream.js';
import {ITEMS} from './data.js';
import * as O from './ops.js';
import * as g from './game.js';
import * as Wt from './water.js';
import * as Ck from './cook.js';
import {sfx} from './sfx.js';
import * as Rd from './ride.js';
const say=(t,b)=>G.say(t,b),H=Math.PI/2;
// it 物品 w 佔幾格 $ 災變前的價錢 grow 幾天長大 eat、drink 一天吃喝幾份 r 半徑 v 走路速度 st 一步的速度
export const K={
 hen:{n:'雞',b:'小雞',it:'a_hen',pen:'coop',w:1,$:25,grow:2,eat:.4,drink:.3,muck:.3,br:.4,r:.16,v:.42,meat:{cmeat:2},out:'一天生 1 顆蛋',yh:.35},
 sheep:{n:'羊',b:'小羊',it:'a_sheep',pen:'pen',w:1,$:90,grow:2,eat:1.4,drink:.8,muck:.45,br:.24,r:.5,v:.42,st:.47,graze:1,meat:{mmeat:4,wool:1},out:'一天擠 1 瓶奶，每 3 天剪一次毛',yh:.95},
 pig:{n:'豬',b:'小豬',it:'a_pig',pen:'pen',w:1,$:80,grow:2,eat:1.8,drink:1,muck:.7,br:.34,r:.5,v:.36,st:.33,meat:{pmeat:6},out:'會拱出蘑菇，長得快、肉多',yh:.75},
 cow:{n:'牛',b:'小牛',it:'a_cow',pen:'pen',w:2,$:170,grow:2,eat:2.6,drink:2,muck:1,br:.2,r:.95,v:.46,st:.58,graze:1,meat:{steakr:8},out:'一天擠 2 瓶奶',yh:1.45},
 // 2.7。an 用新的骨架；bird 小隻的，身體、頭、腳分開
 duck:{n:'鴨',b:'小鴨',it:'a_duck',pen:'coop',w:1,$:30,grow:2,eat:.5,drink:.6,muck:.35,br:.36,r:.17,v:.38,bird:1,meat:{dmeat:2},out:'一天生 1 顆鴨蛋，下雨天多一顆',yh:.36},
 goose:{n:'鵝',b:'小鵝',it:'a_goose',pen:'coop',w:1,$:45,grow:2,eat:.7,drink:.6,muck:.45,br:.26,r:.24,v:.42,bird:1,meat:{gomeat:3},out:'有殭屍靠近會大叫，也會趕走狐狸',yh:.6},
 rabbit:{n:'兔子',b:'小兔子',it:'a_rabbit',pen:'coop',w:1,$:20,grow:2,eat:.35,drink:.25,muck:.25,br:.7,r:.15,v:.62,bird:1,meat:{rabm:2,cloth:1},out:'生得很快，每 3 天梳一次毛，可以做布',yh:.3},
 alpaca:{n:'羊駝',b:'小羊駝',it:'a_alpaca',pen:'pen',w:1,$:160,grow:2,eat:1.4,drink:.8,muck:.5,br:.2,r:.42,v:.42,st:.5,an:1,graze:1,meat:{mmeat:3,wool:2},out:'每 2 天剪一次毛。會對靠近的殭屍吐口水',yh:1.55},
 donkey:{n:'驢子',b:'小驢子',it:'a_donkey',pen:'pen',w:2,$:150,grow:2,eat:1.8,drink:1.2,muck:.8,br:.16,r:.6,v:.46,st:.55,an:1,graze:1,meat:{steakr:4},out:'牽著牠的時候，可以多帶 45 公斤',yh:1.45},
 horse:{n:'馬',b:'小馬',it:'a_horse',pen:'pen',w:2,$:320,grow:2,eat:2.4,drink:2,muck:1,br:.14,r:.75,v:.5,st:.75,an:1,graze:1,meat:{steakr:5},out:'有馬鞍就能騎。跑得快、安靜、不用汽油',yh:1.9}};
// 抱得動的小動物
export const SMALL=new Set(['hen','duck','goose','rabbit']);
const BR={hen:{b:'henb',h:'henh',l:'henl',hy:.262,hz:.1,lx:.042,ly:.147,k:2},duck:{b:'dukb',h:'dukh',l:'dukl',hy:.23,hz:.135,lx:.045,ly:.115,k:2},goose:{b:'goob',h:'gooh',l:'gool',hy:.31,hz:.19,lx:.055,ly:.15,k:2},rabbit:{b:'rabb',h:'rabh',hy:.135,hz:.125}};
const UN={hen:'隻',duck:'隻',goose:'隻',rabbit:'隻',horse:'匹',cow:'頭'};
export const un=k=>UN[k]||'隻';
export const P_={coop:{cap:10,feed:18,water:18},pen:{cap:8,feed:48,water:48}};
export const NM='花花 阿福 豆豆 米米 胖胖 黑糖 布丁 麻糬 湯圓 芋頭 可可 毛毛 小虎 大白 阿寶 妞妞 栗子 奶茶 年糕 花生 饅頭 石頭 球球 圓圓 阿土 春捲 紅豆 綠豆 地瓜 丸子 旺旺 來福 阿嬌 小黑 金寶 樂樂'.split(' ');
export const on=()=>!!G.S?.la;
// b.an 裡一隻動物的欄位
export const k_=0,s_=1,age=2,care=3,full=4,nm=5,pd=6,wool=7,zero=8;
export const isPen=b=>b.t=='coop'||b.t=='pen';
export const grown=a=>a[age]>=K[a[k_]].grow;
export const used=b=>(b.an||[]).reduce((s,a)=>s+K[a[k_]].w,0);
export const room=(b,k)=>b.hp>0&&K[k].pen==b.t&&used(b)+K[k].w<=P_[b.t].cap;
const near=b=>Math.hypot(b.x-G.P.x,b.z-G.P.z);
const grownIn=(b,k)=>(b.an||[]).some(a=>a[k_]==k&&grown(a));
// 鵝看到殭屍會叫、羊駝會吐口水
let gT=0,gA=-999,sT=0;
function guard(dt){if((gT-=dt)>0)return;gT=1.1;if(!on()||!g.live()||G.un)return;const S=G.S,now=S.min;for(const b of G.B){if(!isPen(b)||!(b.hp>0)||!b.an?.length||near(b)>70)continue;if(b.t=='coop'&&now-gA>22&&grownIn(b,'goose')&&G.nt<=1){const z=G.Z.find(z=>!z.dead&&!z.t.rat&&Math.hypot(z.x-b.x,z.z-b.z)<24);if(z){gA=now;voice('goose',b.x,b.z,1);setTimeout(()=>voice('goose',b.x,b.z,.9),620);say('鵝在大叫，有東西靠近了！',1);G.hooks.ping?.(z.x,z.z)}}
  if(b.t=='pen'&&G.auth&&(sT-=1.1)<=0&&grownIn(b,'alpaca')){const z=G.Z.find(z=>!z.dead&&!z.t.boss&&!(z.down>0)&&Math.hypot(z.x-b.x,z.z-b.z)<6.5);if(z){sT=7;const e=actorsOf(b).find(e=>e.k=='alpaca');if(e){e.ry=Math.atan2(z.x-e.x,z.z-e.z)-b.r*H;for(let i=0;i<9;i++)puff(e.x,1.4,e.z,{vx:(z.x-e.x)*rn(1.3,1.8),vy:rn(.8,1.8),vz:(z.z-e.z)*rn(1.3,1.8),c:0xb9c88a,a:.8,s0:.06,s1:.12,life:.55,g:5})}voice('alpaca',b.x,b.z,.8);z.fall?.()}}}}
const fix=(v,n=1)=>+v.toFixed(n);
const newA=(k,s,a=9)=>{const L=new Set(G.B.flatMap(b=>(b.an||[]).map(a=>a[nm])));let n=NM.length*Math.random()|0;for(let i=0;i<NM.length&&L.has(n);i++)n=(n+1)%NM.length;return[k,s,a,30,70,n,0,0,0]};

// ---- 每小時：吃、喝、心情；早上六點結算生蛋、擠奶、生小孩
export const qual=a=>.04+.5*(a[care]/100)**2+.015*lvl('rear');
export function hour(h){if(!on())return;const S=G.S,bad=new Set();
 for(const b of G.B){if(!isPen(b)||!(b.hp>0))continue;const C=P_[b.t],L=b.an||(b.an=[]);if(S.rain)b.wt=fix(Math.min(C.water,(b.wt||0)+1.5));
  if(h==5&&(b.wt||0)<C.water*.7)for(const r of G.B)if(r.t=='rain'&&r.hp>0&&Math.hypot(r.x-b.x,r.z-b.z)<8)while(r.wtr>0&&b.wt<C.water-1){r.wtr--;b.wt=fix((b.wt||0)+2)}
  if(!L.length)continue;let e=0,d=0;for(const a of L){const q=K[a[k_]],y=grown(a)?1:.5;if(!(q.graze&&h>7&&h<18&&!S.rain))e+=q.eat*y/(q.graze?13:24)*(lvl('rear')>=10?.7:1);d+=q.drink*y/24}
  const f=(b.fd||0)>0,w=(b.wt||0)>0;b.fd=fix(Math.max(0,(b.fd||0)-e),2);b.wt=fix(Math.max(0,(b.wt||0)-d),2);b.mn=fix(Math.min(9,(b.mn||0)+L.reduce((s,a)=>s+K[a[k_]].muck,0)/24),2);if(!(b.fd>0)&&f)bad.add('fd');if(!(b.wt>0)&&w)bad.add('wt');
  for(let i=L.length-1;i>=0;i--){const a=L[i],gz=K[a[k_]].graze&&h>7&&h<18;a[full]=clamp(a[full]+((f||gz)&&w?6:f||w||gz?-2.5:-5),0,100);a[zero]=a[full]<=0?a[zero]+1:0;a[age]=fix(a[age]+(a[full]>20?1/24:0),3);a[care]=fix(clamp(a[care]+(a[full]<25?-1.2:a[full]>60?.12:0)-(b.mn>4?.3:0),0,100));
   if(a[zero]>60){L.splice(i,1);g.wsay(`${NM[a[nm]]}餓太久，從${b.d.n}跑掉了`,1)}}
  if(h==6)daily(b,L);breed(b,L)}
 if(h==7){const o=Object.entries(all());if(o.length)g.wsay('牲畜今天有東西可以收：'+Ck.list(Object.fromEntries(o)))}
 if(bad.size)g.wsay(`牲畜沒${[...bad].map(k=>k=='fd'?'飼料':'水').join('和')}了`,1);
 if(h==5&&S.day>0&&S.day%5==0&&Object.keys(S.al||{}).length<12)stray()}
const all=()=>{const o={};for(const b of G.B)if(isPen(b)&&b.hp>0)for(const k in b.pr||{})o[k]=(o[k]||0)+b.pr[k];return o};
export const ready=b=>Object.values(b.pr||{}).reduce((s,n)=>s+n,0);
function daily(b,L){const p=b.pr||(b.pr={});for(const a of L){if(!grown(a)||a[full]<30)continue;if(ready(b)>=L.length*6)break;const q=qual(a),c=a[care],k=a[k_];for(let rr=lvl('rear')>=6&&Math.random()<.25?2:1;rr--;)
  if(k=='hen'){if(Math.random()<.6+.004*c)Ck.rolls(p,'gegg',c>80&&Math.random()<.3?2:1,q)}else if(k=='duck'){if(Math.random()<.6+.004*c)Ck.rolls(p,'degg',G.S.rain||c>85&&Math.random()<.3?2:1,q)}else if(k=='goose'){if(Math.random()<.3)Ck.rolls(p,'degg',1,q)}else if(k=='rabbit'||k=='alpaca'){a[wool]=(a[wool]||0)+1;if(a[wool]>=(k=='rabbit'?3:2)){a[wool]=0;const m=k=='rabbit'?'cloth':'wool';p[m]=(p[m]||0)+(k=='rabbit'?1:2)+(c>70?1:0)}}else if(k=='donkey'||k=='horse'){}else if(k=='cow')Ck.rolls(p,'milk',c>75?3:2,q);else if(k=='pig'){if(Math.random()<.5+.004*c)Ck.rolls(p,'shroom',c>70?2:1,q)}
  else{Ck.rolls(p,'smilk',c>75?2:1,q);a[wool]=(a[wool]||0)+1;if(a[wool]>=3){a[wool]=0;p.wool=(p.wool||0)+1+(c>70?1:0)}}}}
// 生小孩：同一間有兩隻以上同品種、長大的，最多四天一定會生。餓著的時候先不算
const BD={rabbit:2,hen:2.5,duck:2.5,goose:3,pig:3,sheep:3.5,alpaca:3.8,cow:4,donkey:4,horse:4};
function breed(b,L){const B=b.bd||(b.bd={});for(const k in K){if(K[k].pen!=b.t)continue;const A_=L.filter(a=>a[k_]==k&&grown(a));if(A_.length<2){delete B[k];continue}const T=(BD[k]||3.5)*(1-.02*lvl('rear'));if(B[k]==null)B[k]=fix(Math.random()*.25*T,2);if(A_.filter(a=>a[full]>=20).length<2)continue;B[k]=fix(B[k]+1/24,3);if(B[k]<T)continue;
  if(!room(b,k)){if(G.S.flags['pf'+b.id]!==G.S.day){G.S.flags['pf'+b.id]=G.S.day;g.wsay(`${b.d.n}滿了，${K[k].n}生不出小的。再蓋一間，或搬幾隻走`,1)}continue}
  B[k]=0;const c=newA(k,pick(A_)[s_],0);c[care]=50;L.push(c);G.S.flags['pf'+b.id]=0;gain('rear',6);g.wsay(`${b.d.n}多了一隻${K[k].b}，叫${NM[c[nm]]}。兩天就會長大`)}if(!Object.keys(B).length)delete b.bd}
// 還要幾天會生：給圍欄的說明用
export const due=b=>{const o=[];for(const k in b.bd||{}){const T=(BD[k]||3.5)*(1-.02*lvl('rear'));o.push(`${K[k].n}再 ${Math.max(.1,T-b.bd[k]).toFixed(1)} 天會生${K[k].b}`)}return o}

// ---- 圍欄：能做的事
const wcan=()=>G.S.flags.wcan||0;
export const need=b=>!b.an?.length?null:!(b.wt>0)?'沒水了':!(b.fd>0)?'沒飼料了':ready(b)?'可以收了':b.mn>=4?'該清理了':null;
export const title=b=>{const n=b.an?.length||0,t=need(b);return`${b.d.n}（${n?n+' 隻':'空的'}）${t?'・'+t:''}`};
export function acts(b,q){const S=G.S;if(!on())return q('查看',()=>say('畜牧關掉了。到設定的「生活玩法」可以打開'));const L=b.an||[];const ld=S.ld&&room(b,S.ld[0]);
 if(ld)q(`把${K[S.ld[0]].n}放進來`,()=>{if(!S.ld||!room(b,S.ld[0]))return;const[k,s,a0]=S.ld;S.ld=null;(b.an||(b.an=[])).push(a0||newA(k,s));voice(k,b.x,b.z);sfx('latch',.6);gain('rear',6);say(`${a0?NM[a0[nm]]+'回到':K[k].n+'住進'}${b.d.n}了${a0?'':'，叫'+NM[b.an.at(-1)[nm]]}`);sync(b)});
 const n=ready(b);if(n)q(`收成（${n}）`,()=>collect(b));q('照顧動物',()=>G.ui.open('pen',b));
 if(L.length&&(b.wt||0)<P_[b.t].water*.6)q('加水',()=>water(b));if(L.some(a=>a[pd]!==S.day+1))q('摸一摸',()=>pet(b))}
export function collect(b){const n=ready(b);if(!n)return;g.busy(.8+Math.min(2.4,n*.15),b.t=='coop'?'撿蛋':'擠奶、收東西',()=>{const p=b.pr||{};if(!ready(b))return;b.pr={};for(const k in p)O.give(k,p[k]);gain('rear',3+n*1.5);sfx('pack',.7);if(Ck.best(p))sfx('ok2',.4);say('收到 '+Ck.list(p));G.ui.hud()},{anim:'Farm_Harvest'})}
export function pet(b){const S=G.S,L=(b.an||[]).filter(a=>a[pd]!==S.day+1);if(!L.length)return say('今天都摸過了');g.busy(1+.35*L.length,'摸一摸',()=>{for(const a of L){a[pd]=S.day+1;a[care]=fix(Math.min(100,a[care]+(9+.6*lvl('rear'))*(lvl('rear')>=3?1.5:1)))}S.mood=Math.min(100,S.mood+2+L.length);gain('rear',2*L.length);const a=pick(L);voice(a[k_],b.x,b.z);say(L.length>1?'牠們看起來很開心':`${NM[a[nm]]}看起來很開心`);for(const q of actorsOf(b))q.joy=1.2;G.ui.hud()},{anim:'Farm_PlantSeed'})}
export function water(b){const S=G.S,C=P_[b.t].water,m=C-(b.wt||0);if(m<1)return say('水槽是滿的');const can=S.inv.watering>0&&wcan()>0?wcan():0,bt=(S.inv.rawater||0)+(S.inv.water||0);if(!can&&!bt)return say(S.inv.watering>0?'水桶空了。到水龍頭、集雨桶或水邊裝滿':'要有水。帶水桶去裝，或倒瓶裝水',1);
 g.busy(1.2,'加水',()=>{if(can){const n=Math.min(can,Math.ceil(m/1.5));S.flags.wcan=can-n;b.wt=fix(Math.min(C,(b.wt||0)+n*1.5))}else for(let i=0;i<3;i++){const k=S.inv.rawater>0?'rawater':S.inv.water>0?'water':0;if(!k||b.wt>=C-1)break;O.take(k);O.give('empty');b.wt=fix(Math.min(C,(b.wt||0)+2))}sfx('water',.8);gain('rear',2);G.ui.hud();if(G.ui.which()=='pen')G.ui.re()},{anim:'Farm_Watering'})}
// 能當飼料的東西，一個抵幾份
export const FEED=k=>{const i=ITEMS[k];if(!i||i.live)return 0;if(k=='feed')return 2;if(k=='wheat')return .8;if(i.base=='soy'||k=='soy'||k=='cane'||i.base=='cane')return .9;const b=i.base||k;return i.cat=='食物'&&!i.raw&&i.food&&(/^(tomato|carrot|corn|pumpkin|lettuce|spud|melon|potato|bread|flour|cookie|chips|berry|shroom)$/.test(b)||i.dish)?fix(Math.max(.4,i.food/7)):0};
export function feedList(){const o={};for(const s of G.src||(G.src=O.sources()))for(const k in s)if(s[k]>0&&FEED(k))o[k]=(o[k]||0)+s[k];return Object.entries(o).sort((a,b)=>(b[0]=='feed')-(a[0]=='feed')||(ITEMS[a[0]].ql||0)-(ITEMS[b[0]].ql||0)||(ITEMS[a[0]].rot||99)-(ITEMS[b[0]].rot||99))}
export function feed(b,k,n){const C=P_[b.t].feed,v=FEED(k);n=Math.min(n,Math.ceil((C-(b.fd||0))/v-1e-6),O.exact(k));if(n<=0)return say('食槽滿了',1);O.payX(k,n);b.fd=fix(Math.min(C,(b.fd||0)+n*v),2);sfx('drop',.5);gain('rear',1)}
export const muck=b=>Math.floor(b.mn||0);
export function clean(b){const n=muck(b);if(!n)return say('還很乾淨');G.ui.close();g.busy(1+.4*n,'清理',()=>{b.mn=fix(b.mn-n,2);O.give('fert',n);for(const a of b.an||[])a[care]=fix(Math.min(100,a[care]+2));sfx('gstep3',.7);gain('rear',2+n);say(`清乾淨了，拿到肥料 ×${n}`);G.ui.hud()},{anim:'Farm_Harvest'})}
// 身上、旁邊後車廂裡活的動物，能不能放進這裡
const cars=(x,z,r)=>G.cars.filter(c=>!c.ai&&!c.wreck&&!c.rem&&Math.hypot(c.x-x,c.z-z)<r);
const bags=b=>[G.S.inv,...cars(b.x,b.z,15).map(c=>G.S.cont['c'+c.id]).filter(Boolean)];
export function waiting(b){const o={};for(const s of bags(b))for(const k in K)if(K[k].pen==b.t&&s[K[k].it]>0)o[k]=(o[k]||0)+s[K[k].it];return o}
export function put(b,k){if(!room(b,k))return say(`${b.d.n}滿了`,1);for(const s of bags(b))if(s[K[k].it]>0){if(--s[K[k].it]<=0)delete s[K[k].it];(b.an||(b.an=[])).push(newA(k,Math.random()<.35?1:0));voice(k,b.x,b.z);gain('rear',6);say(`${K[k].n}住進${b.d.n}了，叫${NM[b.an.at(-1)[nm]]}`);sync(b);return}}
export function out(b,i){const S=G.S,a=b.an?.[i];if(!a)return;const q=K[a[k_]];if(SMALL.has(a[k_])){if(O.bagW()+ITEMS[q.it].w>O.bagCap()*1.5)return say('背不動了',1);O.give(q.it)}else{if(S.ld)return say('手上已經牽了一隻',1);if(!O.tool('rope'))return say('要有繩子才能牽',1);S.ld=[a[k_],a[s_],a];trail=[]}b.an.splice(i,1);sync(b);voice(a[k_],b.x,b.z);sfx('latch',.6);say(SMALL.has(a[k_])?'抱起來了':`牽著${NM[a[nm]]}`)}
export function meat(b,i){const a=b.an?.[i];if(!a)return;if(a[9])O.give('saddle');const q=K[a[k_]],m=NM[a[nm]];if(!O.blade())return say('要有刀、斧頭或鋸子',1);G.ui.close();g.busy(3,'宰殺',()=>{const j=b.an.indexOf(a);if(j<0)return;b.an.splice(j,1);const o={},y=grown(a)?1:.4;for(const k in q.meat){const n=Math.max(1,Math.round(q.meat[k]*y*(a[full]<30?.7:1)));if(k=='wool')o.wool=(o.wool||0)+n;else Ck.rolls(o,k,n,qual(a))}for(const k in o)O.give(k,o[k]);G.S.mood=Math.max(0,G.S.mood-(a[care]>55?6:3));sfx('chop',.8);gain('rear',6);gain('cook',2);sync(b);g.tickMin(15);say('得到 '+Ck.list(o)+(a[care]>55?`。${m}陪了你很久`:''));G.ui.hud()},{anim:'Fixing_Kneeling'})}
// 圍欄被拆毀：一部分跑掉，剩下的躲在旁邊，修好就回來
export function broke(b){if(!G.auth||!b.an?.length)return;const n=b.an.length;b.an=b.an.filter(()=>Math.random()<.6);const l=n-b.an.length;if(l)g.wsay(`${b.d.n}破了，跑掉 ${l} 隻`,1)}
// 拆掉圍欄：動物留在原地
export function letGo(b){for(const a of b.an||[])loose(a[k_],a[s_],b.x+rn(-1.2,1.2),b.z+rn(-1.2,1.2),1,a);b.an=[]}

// ---- 還沒有主人的動物：S.al = {編號:[種類,花色,x,z,買下了沒]}
const free=(x,z)=>!Gd.blocked(x,z)&&!bldAt(x,z)&&!onRoad(x,z)&&!Wt.lakeAt(x,z,1.5)&&[[.8,0],[-.8,0],[0,.8],[0,-.8]].every(([a,b])=>!Gd.blocked(x+a,z+b));
const spotR=(R,cx,cz,a,b)=>{for(let i=0;i<40;i++){const t=R()*6.283,d=a+R()*(b-a),x=cx+Math.sin(t)*d,z=cz+Math.cos(t)*d;if(x>6&&z>6&&free(x,z))return[+x.toFixed(1),+z.toFixed(1)]}return null};
export function loose(k,s,x,z,own,a){const S=G.S,id='r'+S.bid++;(S.al||(S.al={}))[id]=[k,s,+x.toFixed(1),+z.toFixed(1),own?1:0,...(a?[a]:[])];return id}
const HERD=[['cow','sheep','hen','duck','horse'],['pig','goose','goose','hen','donkey'],['cow','hen','duck','duck'],['sheep','alpaca','alpaca','pig'],['pig','pig','hen','rabbit'],['cow','donkey','hen','goose'],['sheep','horse','hen','rabbit','rabbit']];
export function load(){for(const e of act.values())e.kill();act.clear();lT=0;trail=[];const S=G.S;more();if(S.al||!G.auth)return;S.al={};const R=O.rng('herd');let n=0;const add=(k,p)=>{if(p)S.al['f'+n++]=[k,R()<.35?1:0,p[0],p[1],0]};const B=TN.blds.filter(b=>b.kind=='barn'),o=R()*7|0;B.forEach((b,i)=>{for(const k of HERD[(i+o)%7])add(k,spotR(R,b.cx,b.cz,8,15))});
 // 家附近有幾戶人家在後院養雞
 const h=TN.home,N=TN.blds.filter(b=>b.kind=='house'&&!b.own).map(b=>[Math.hypot(b.cx-h.cx,b.cz-h.cz),b]).filter(e=>e[0]>25&&e[0]<130).sort((a,b)=>a[0]-b[0]);for(let i=0;i<4&&N.length;i++){const[,b]=N.splice(R()*Math.min(9,N.length)|0,1)[0];for(let j=0;j<1+(R()*2|0);j++)add(i==1?'rabbit':i==3?'duck':'hen',spotR(R,b.cx,b.cz,7,12))}S.lv7=1}
// 舊的存檔：補上 2.7 新的動物
function more(){const S=G.S;if(S.lv7||!S.al||!G.auth)return;S.lv7=1;const B=TN.blds.filter(b=>b.kind=='barn'),R=O.rng('herd7');let n=0;['horse','duck','goose','rabbit','donkey','alpaca','horse','duck','goose','rabbit'].forEach((k,i)=>{const b=B[i%B.length],p=b&&spotR(R,b.cx,b.cz,8,15);if(p)S.al['g'+n++]=[k,R()<.4?1:0,p[0],p[1],0]})}
// 過幾天，農場附近又會出現沒人顧的動物
function stray(){const b=pick(TN.blds.filter(b=>b.kind=='barn')),k=pick(['hen','hen','sheep','pig','cow','duck','goose','rabbit','rabbit','alpaca','donkey','horse']),p=b&&spotR(Math.random,b.cx,b.cz,8,15);if(p){loose(k,Math.random()<.35?1:0,p[0],p[1]);G.S.log.push([G.S.day,`${near2(b)}那邊的農場傳來${K[k].n}叫聲。`])}}
const near2=b=>{let z=null,m=1e9;for(const q of TN.zones){const d=Math.hypot(q.x-b.cx,q.z-b.cz);if(d<m){m=d;z=q}}return z?.n||'鎮外'};
const carRoom=k=>{const w=ITEMS[K[k].it].w;let c=null,m=1e9;for(const q of cars(G.P.x,G.P.z,11)){if(q.lock||g.live()===false&&!q.own)continue;const f=q.d.c-O.wt(G.S.cont['c'+q.id]||{}),d=Math.hypot(q.x-G.P.x,q.z-G.P.z);if(f>=w&&d<m){m=d;c=q}}return c};
export const names=a=>a?NM[a[nm]]:'';
// FC 下馬後馬頭朝哪裡、CL 被口哨叫的馬
export const FC={},CL={};
export const me_=()=>me;
// 圍欄外面的一塊空地
export const outSpot=b=>{const P=G.P;if(!Gd.blocked(P.x,P.z))return[P.x,P.z];return spotNear(b.x,b.z,3,6)||[P.x,P.z]};
export const spotNear=(x,z,a=7,b=14)=>spotR(Math.random,x,z,a,b);
const toCar=(k,c)=>{const o=G.S.cont['c'+c.id]||(G.S.cont['c'+c.id]={});o[K[k].it]=(o[K[k].it]||0)+1;voice(k,c.x,c.z);sfx('metal3',.5);say(`${K[k].n}上車了。開到圍欄旁邊就能放進去`)};
const lead=(k,s,a)=>{G.S.ld=a?[k,s,a]:[k,s];trail=[];sfx('cloth',.6)};
export function find(add){const S=G.S,P=G.P;if(!on()||P.car)return;
 for(const[id,e]of act){if(!e.lo||e.hid)continue;const d=Math.hypot(e.x-P.x,e.z-P.z)-e.K.r*.6;if(d>1.35)continue;const r=S.al?.[id];if(!r)continue;add(Math.max(0,d)*.7,e.x,e.z,-.05,()=>looseT(id,r,e))}
 if(S.ld&&me){const d=Math.hypot(me.x-P.x,me.z-P.z)-me.K.r*.6;if(d<1.3)add(Math.max(0,d),me.x,me.z,.55,()=>{const k=S.ld[0],c=carRoom(k),L=[{n:'趕上車',do:()=>{if(!S.ld)return;S.ld=null;toCar(k,c)},off:c?null:'旁邊沒有裝得下的車。皮卡、貨車才行'},{n:'放開繩子',do:()=>release()}];if(!c)L.reverse();if(k=='horse')L.unshift(Rd.act(S.ld[2]));return{x:me.x,z:me.z,y:K[k].yh+.3,n:S.ld[2]?NM[S.ld[2][nm]]+`（${K[k].n}）`:'牽著的'+K[k].n,acts:L}})}}
const looseT=(id,r,e)=>{const S=G.S,k=r[0],q=K[k],L=[],prep=!g.live(),ok=()=>S.al[id]===r,gone=()=>{delete S.al[id]};const n=(a,d,o)=>L.push({n:a,do:d,off:o||null});
 if(prep&&!r[4])n(`買下（$${q.$}）`,()=>{if(!ok())return;if(S.money<q.$)return say('錢不夠',1);S.money-=q.$;S.al[id]=[...r.slice(0,4),1];sfx('coin',.8);say(SMALL.has(k)?`買到一隻${q.n}，抱回家吧`:`買到一${un(k)}${q.n}。用繩子牽，或把皮卡開過來載`);G.ui.hud()});
 else if(SMALL.has(k))n('抱起來',()=>g.busy(.9,'抓'+q.n,()=>{if(!ok())return;if(O.bagW()+ITEMS[q.it].w>O.bagCap()*1.5)return say('背不動了',1);gone();O.give(q.it);voice(k,e.x,e.z);gain('rear',3);say(`抱起一隻${q.n}。帶回家放進禽舍`);G.ui.hud()},{anim:'Farm_Harvest'}));
 else{const c=carRoom(k);if(c)n('趕上車',()=>g.busy(2,'趕上車',()=>{if(!ok())return;gone();gain('rear',4);toCar(k,c)},{anim:'Push_Loop'}));if(k=='horse')n('騎上去',()=>{if(!ok())return;if(Rd.off())return say(Rd.off(),1);gone();Rd.mount(r[1],r[5]||newA(k,r[1]),e.x,e.z)},Rd.off());n('用繩子牽',()=>g.busy(1,'綁繩子',()=>{if(!ok()||S.ld)return;gone();lead(k,r[1],r[5]);gain('rear',3);say(`牽著${q.n}慢慢走。上車前要先趕上車或放開`)},{anim:'Farm_Harvest'}),S.ld?'手上已經牽了一隻':O.tool('rope')?null:'要有繩子')}
 if(!(prep&&!r[4]))n('直接宰殺',()=>cull(id,r,e),O.blade()?null:'要有刀、斧頭或鋸子');
 n('摸一摸',()=>{voice(k,e.x,e.z);e.joy=1.2;if(S.flags.pt!==S.day){S.flags.pt=S.day;S.mood=Math.min(100,S.mood+3)}});return{x:e.x,z:e.z,y:q.yh+.3,n:(prep&&!r[4]?'農家的':'')+(r[5]?NM[r[5][nm]]:k=='hen'?r[1]?'白雞':'土雞':q.n),acts:L}};
// 在野外直接宰殺，不用先帶回家
function cull(id,r,e){const S=G.S,k=r[0],q=K[k],x=e.x,z=e.z;g.busy(SMALL.has(k)?1.6:3.2,'宰殺'+q.n,()=>{if(S.al?.[id]!==r)return say('牠跑掉了',1);delete S.al[id];if(r[5]?.[9])O.give('saddle');const o={};for(const m in q.meat){const n=q.meat[m];if(m=='wool'||m=='cloth')o[m]=(o[m]||0)+n;else Ck.rolls(o,m,n,.06+.015*lvl('rear'))}for(const m in o)O.give(m,o[m]);S.mood=Math.max(0,S.mood-2);sfx('chop',.8);fx.blood(x,.5,z,0,1,5);gain('rear',5);gain('cook',2);g.tickMin(12);G.nz(x,z,8,'hit');say('得到 '+Ck.list(o));G.ui.hud()},{anim:'Fixing_Kneeling'})}
export function release(q){const S=G.S;if(!S.ld)return;const p=me||G.P;loose(S.ld[0],S.ld[1],p.x,p.z,1,S.ld[2]);S.ld=null;if(!q)say('放開了，牠會留在這附近')}
// 從背包放下雞
export function free1(n=1,k='hen'){for(let i=0;i<n;i++)loose(k,Math.random()<.35?1:0,G.P.x+rn(-1,1),G.P.z+rn(-1,1),1)}

// ---- 叫聲
let vT=0;export function voice(k,x,z,v=.6){const t=performance.now();if(t-vT<250)return;vT=t;const n={hen:'v_hen'+(1+(Math.random()*2|0)),sheep:'v_sheep',pig:'v_pig',cow:'v_cow',duck:'v_duck'+(1+(Math.random()*2|0)),goose:'v_goose',horse:'v_horse',donkey:'v_donk',alpaca:'v_alp'}[k];if(n)sfx(n,v*(k=='horse'||k=='donkey'?.7:1),rn(.9,1.12),x,z)}

// ---- 畫面：在圍欄裡、野外、車斗上、跟在後面的動物
const act=new Map();let lT=0,trail=[],me=null;
class An{constructor(k,s,z=1){this.k=k;this.K=K[k];this.s=s;this.sc=z;this.x=this.z=0;this.ry=rn(0,6.28);this.vy=0;this.st='idle';this.t=rn(.5,4);this.e=0;this.w=0;this.ph=rn(0,6);this.joy=0;this.hid=false;const r=this.root=new T.Group();if(BR[k])this.hen(s);else{this.b=(this.K.an?animal:beast)(k,s);r.add(this.b.root)}r.scale.setScalar(z);X.scene.add(r)}
 hen(s){const q=this.q=BR[this.k],y=this.sc<.7,i=y&&q.k?q.k:s,m=n=>{const q=prop(n);this.root.add(q);return q};this.bd=m(q.b+i);this.hd=m(q.h+i);this.hd.position.set(0,q.hy,q.hz);this.lg=q.l?[m(q.l),m(q.l)]:[];if(q.l){this.lg[0].position.set(q.lx,q.ly,0);this.lg[1].position.set(-q.lx,q.ly,0)}}
 kill(){this.root.removeFromParent()}
 // mv：這一格走了多快。eat：低頭吃東西
 pose(dt,mv,eat,y=.012){this.root.position.set(this.x,y,this.z);this.root.rotation.y=this.ry;this.e+=((eat?1:0)-this.e)*Math.min(1,dt*4);if(this.joy>0){this.joy-=dt;if(Math.random()<dt*7)puff(this.x+rn(-.2,.2),this.K.yh*this.sc+.25,this.z+rn(-.2,.2),{vy:rn(.4,.8),c:0xe87a86,a:.8,s0:.07,s1:.12,life:.8})}
  if(this.b){const rn_=this.K.an&&mv>2.2;this.b.update(dt,mv>.05?rn_?'run':'walk':'idle',rn_?clamp(mv/5.2,.7,1.7):Math.max(.4,mv/(this.K.st*this.sc*(this.K.an?1.7:1))),this.e);return}
  if(!this.lg.length)return this.hop(dt,mv);const Q=this.q;
  this.ph+=dt*(mv>.05?mv*22:0);const a=mv>.05?Math.sin(this.ph)*.62:0;this.lg[0].rotation.x=a;this.lg[1].rotation.x=-a;const k=U.time.value+this.w,pk=this.e*Math.max(0,Math.sin(k*7+this.t)*.5+.5);this.hd.position.z=Q.hz+(mv>.05?Math.sin(this.ph*2)*.018:0)+this.e*.035;this.hd.position.y=Q.hy-this.e*.055-pk*.045;this.hd.rotation.x=this.e*(1.25+pk*.55);this.hd.rotation.y=this.e>.3||mv>.05?0:Math.round(Math.sin(k*.9))*.55;this.bd.rotation.x=this.e*.3}
 // 兔子：一跳一跳
 hop(dt,mv){const Q=this.q,t=U.time.value+this.w;this.ph+=dt*(mv>.05?6.5+mv*3:0);const s=mv>.05?Math.abs(Math.sin(this.ph)):0,c=mv>.05?Math.cos(this.ph)*Math.sign(Math.sin(this.ph)):0;this.bd.position.y=s*.085;this.bd.rotation.x=-c*.28+this.e*.12;this.hd.position.set(0,Q.hy+s*.085+c*.02-this.e*.055,Q.hz+this.e*.02);this.hd.rotation.x=this.e*(.7+.12*Math.sin(t*13))+(mv>.05?0:.05*Math.sin(t*9)*Math.max(0,Math.sin(t*.7)));this.hd.rotation.y=this.e>.3||mv>.05?0:Math.round(Math.sin(t*.8)*1.1)*.45}}
const actorsOf=b=>[...act.values()].filter(e=>e.pen===b);
// 圍欄裡能走動的範圍（圍欄自己的座標）
const AREA={coop:[.02,1.28,-.72,.72],pen:[-2.25,2.25,-1.15,1.25]};
export const sync=()=>{lT=0};
export function drop(b){for(const[k,e]of act)if(e.pen===b){e.kill();act.delete(k)}}
const BED={pickup:[0,.78,-1.35,.62],pickupa:[0,.82,-1.35,.62],flat:[0,.95,-1.4,.7],truck:[0,1.15,-1.6,.8],trucka:[0,1.15,-1.6,.8]};
function scan(){const S=G.S,P=G.P,ok=on(),seen=new Set(),get=(id,k,s,z)=>{seen.add(id);let e=act.get(id);if(e&&(e.k!==k||e.s!==s||Math.abs(e.sc-z)>.04)){const o=e;e.kill();e=null;act.delete(id);const n=new An(k,s,z);n.x=o.x;n.z=o.z;n.ry=o.ry;n.lx=o.lx;n.lz=o.lz;n.pen=o.pen;act.set(id,n);return n}if(!e){e=new An(k,s,z);e.nw=1;act.set(id,e)}return e};
 if(ok)for(const b of G.B)if(isPen(b)&&b.hp>0&&b.an?.length&&near(b)<52)b.an.forEach((a,i)=>{const q=K[a[k_]],z=grown(a)?1:.45+.5*Math.min(1,a[age]/q.grow),e=get('p'+b.id+'.'+a[nm]+a[k_],a[k_],a[s_],+z.toFixed(2));e.pen=b;e.a=a;if(e.nw){e.nw=0;const R=box(b,e);e.lx=rn(R[0],R[1]);e.lz=rn(R[2],R[3])}});
 if(ok)for(const id in S.al||{}){const r=S.al[id];if(Math.hypot(r[2]-P.x,r[3]-P.z)>46)continue;const e=get(id,r[0],r[1],1);e.lo=r;if(e.nw){e.nw=0;e.x=r[2];e.z=r[3];if(FC[id]!=null){e.ry=FC[id];delete FC[id]}}if(CL[id]){delete CL[id];e.call=1}if(r[5]?.[9]&&e.b?.k)Rd.tack(e.b)}
 for(const c of G.cars){const d=BED[c.m],o=d&&c.g&&S.cont['c'+c.id];if(!o||!ok||Math.hypot(c.x-P.x,c.z-P.z)>46)continue;let big=0,hn=0;for(const k of['horse','cow','donkey','alpaca','sheep','pig','hen','duck','goose','rabbit'])for(let i=0;i<Math.min(3,o[K[k].it]||0);i++){const h=SMALL.has(k);if(!h&&big>2)break;const e=get('c'+c.id+'.'+k+i,k,0,h?1:.86);e.car=c;e.bi=[d,h?hn++:big++,0]}for(const e of act.values())if(e.car===c)e.bi[2]=big}
 if(ok&&S.ld&&!P.car){me=get('me',S.ld[0],S.ld[1],1);me.tr=trail;if(me.k=='donkey'&&me.b?.k)Rd.pack(me.b);if(S.ld[2]?.[9]&&me.b?.k)Rd.tack(me.b);if(me.nw){me.nw=0;me.x=P.x-Math.sin(P.ry)*1.4;me.z=P.z-Math.cos(P.ry)*1.4}}else me=null;
 for(const M of mates())if(ok&&M.ld&&!M.car&&Math.hypot(M.x-P.x,M.z-P.z)<52){const e=get('m'+M.id,M.ld[0],M.ld[1],1);e.mt=M;if(!M.tr_)M.tr_=[];e.tr=M.tr_;if(e.nw){e.nw=0;e.x=M.x;e.z=M.z+1.2}}
 for(const[k,e]of act)if(!seen.has(k)){e.kill();act.delete(k)}}
const box=(b,e)=>{const[a,c,d,f]=AREA[b.t],r=e.K.r*e.sc,l=e.K.pen=='coop'?r*.6:r*1.05;return[Math.min(a+l,0),Math.max(c-l,.05),Math.min(d+l*.8,-.05),Math.max(f-l*.8,.05)].map((v,i)=>b.t=='coop'?[a+l,c-l,d+l,f-l][i]:v)};
// 走到目標；到了就停下來吃東西或發呆
function wander(e,dt,x,z,T_,ok){const nt=G.nt>.72;e.t-=dt;let mv=0;if(e.st=='walk'){const dx=e.tx-x,dz=e.tz-z,d=Math.hypot(dx,dz);if(d<.12||e.t<0||!ok(x+dx/d*.3,z+dz/d*.3)){e.st=Math.random()<.68&&!nt?'eat':'idle';e.t=rn(3,nt?16:9)}else{const w=Math.atan2(dx,dz),a=angd(e.ry,w);e.ry+=clamp(a,-dt*2.4,dt*2.4);mv=e.K.v*e.sc**.5*Math.max(0,1-Math.abs(a)*.9);x+=Math.sin(e.ry)*mv*dt;z+=Math.cos(e.ry)*mv*dt}}else if(e.t<0){const p=T_();if(p){e.tx=p[0];e.tz=p[1];e.st='walk';e.t=9}else e.t=2;if(Math.random()<.16&&!nt)voice(e.k,e.x,e.z,.4)}return[x,z,mv]}
function follow(e,dt,P){const L=e.tr,l=L.at(-1);if(!l||Math.hypot(l[0]-P.x,l[1]-P.z)>.28)L.push([P.x,P.z]);while(L.length>70)L.shift();const gap_=1.1+e.K.r;const D=Math.hypot(P.x-e.x,P.z-e.z);let mv=0;if(D>18){e.x=P.x-Math.sin(P.ry)*gap_;e.z=P.z-Math.cos(P.ry)*gap_;L.length=0}
 else if(D>gap_){while(L.length>1&&Math.hypot(L[0][0]-e.x,L[0][1]-e.z)<.4)L.shift();const t=L[0]||[P.x,P.z],dx=t[0]-e.x,dz=t[1]-e.z,d=Math.hypot(dx,dz)||1;mv=clamp((D-gap_)*3.2,.5,4.2);const s=Math.min(d,mv*dt);e.x+=dx/d*s;e.z+=dz/d*s;e.ry+=angd(e.ry,Math.atan2(dx,dz))*Math.min(1,dt*7)}e.pose(dt,mv,0,bldAt(e.x,e.z)?.05:.012+G.gy(e.x,e.z));rope(e,P)}
// 牽繩
let rM;function rope(e,P){if(!e.rp){rM=rM||new T.LineBasicMaterial({color:0xc9b27a});e.rp=new T.Line(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(27),3)),rM);e.rp.frustumCulled=false;X.scene.add(e.rp);const k=e.kill;e.kill=()=>{e.rp.removeFromParent();e.root.removeFromParent()}}const a=e.rp.geometry.attributes.position,h=e.K.yh*.86,f=e.K.r*.95,x0=P.x+Math.cos(P.ry)*-.22,z0=P.z+Math.sin(P.ry)*.22,x1=e.x+Math.sin(e.ry)*f,z1=e.z+Math.cos(e.ry)*f;for(let i=0;i<9;i++){const u=i/8;a.setXYZ(i,x0+(x1-x0)*u,.92+(h-.92)*u-Math.sin(u*Math.PI)*.22,z0+(z1-z0)*u)}a.needsUpdate=true}
export function tick(dt){const S=G.S,P=G.P;lT-=dt;
 // 上車：牽著的動物裝得下就趕上去，裝不下就留在原地
 if(S.ld&&P.car){const c=P.car,k=S.ld[0],f=c.d.c-O.wt(S.cont['c'+c.id]||{});if(!c.rem&&f>=ITEMS[K[k].it].w){S.ld=null;toCar(k,c)}else{release(1);say(`這台車載不下${K[k].n}，牠留在原地`,1)}lT=0}
 if(S.ld&&P.dead)release(1);guard(dt);
 if(lT<=0){lT=.4;scan()}const cw=U.time.value;
 for(const[id,e]of act){const far=Math.hypot(e.x-P.x,e.z-P.z);if(e.tr){follow(e,dt,e.mt||P);continue}
  if(e.car){const c=e.car,[d,i,n]=e.bi;/* 大隻的一隻直著站，兩隻以上橫著並排；雞站在後面兩個角 */if(!c.g){e.root.visible=false;continue}const s=Math.sin(c.r),k=Math.cos(c.r),hen=SMALL.has(e.k),u=hen?(i%2-.5)*1.05:0,w=d[2]+(hen?(i>>1)*.55-.62:n>1?(i-(n-1)/2)*.72-.1:.1);e.root.visible=true;e.x=c.x+k*u+s*w;e.z=c.z-s*u+k*w;e.ry=c.r+(hen?i*1.9:n>1?H*(i%2?1:-1):0);e.pose(dt,0,0,d[1]+(c.bob||0));continue}
  // 遠的動物少動幾次，省手機電力
  e.ac=(e.ac||0)+dt;if(far>24&&e.ac<.09)continue;const dt_=e.ac;e.ac=0;
  if(e.pen){const b=e.pen,nt=G.nt>.75&&b.t=='coop';e.hid=nt;e.root.visible=!nt;if(nt)continue;const R=box(b,e),inb=(x,z)=>x>=R[0]-.05&&x<=R[1]+.05&&z>=R[2]-.05&&z<=R[3]+.05;const oth=[...act.values()].filter(o=>o.pen===b&&o!==e);const cl=(x,z)=>oth.every(o=>Math.hypot(o.lx-x,o.lz-z)>(o.K.r*o.sc+e.K.r*e.sc)*.62||Math.hypot(o.lx-x,o.lz-z)>Math.hypot(o.lx-e.lx,o.lz-e.lz));
    const q=b.r*H,c=Math.cos(q),s=Math.sin(q),ry=e.ry;let mv=0;[e.lx,e.lz,mv]=wander(e,dt_,e.lx,e.lz,()=>[rn(R[0],R[1]),rn(R[2],R[3])],(x,z)=>inb(x,z)&&cl(x,z));e.lx=clamp(e.lx,R[0],R[1]);e.lz=clamp(e.lz,R[2],R[3]);
    // 太擠就互相讓開一點
    for(const o of oth){const dx=e.lx-o.lx,dz=e.lz-o.lz,d=Math.hypot(dx,dz)||.01,m=(o.K.r*o.sc+e.K.r*e.sc)*.62;if(d<m){e.lx+=dx/d*(m-d)*dt_*1.5;e.lz+=dz/d*(m-d)*dt_*1.5}}
    e.x=b.x+e.lx*c+e.lz*s;e.z=b.z-e.lx*s+e.lz*c;const l=e.ry;e.ry+=q;e.pose(dt_,mv,e.st=='eat',.03);e.ry=l;continue}
  if(e.lo){if(far>46){e.root.visible=false;continue}e.root.visible=true;const r=e.lo;let mv;if(e.call){const v=Rd.come(e,dt_);if(v){r[2]=+e.x.toFixed(1);r[3]=+e.z.toFixed(1);e.pose(dt_,v,0,.012+G.gy(e.x,e.z));continue}e.call=0;e.st='idle';e.t=6}{const m=P.car?1.9:.28+e.K.r*.6;if(far<m&&far>.01){const u=(m-far)/far*Math.min(1,dt*8),x=e.x+(e.x-P.x)*u,z=e.z+(e.z-P.z)*u;if(!Gd.blocked(x,z)){e.x=x;e.z=z}}}[e.x,e.z,mv]=wander(e,dt_,e.x,e.z,()=>{for(let i=0;i<5;i++){const a=rn(0,6.283),d=rn(.8,3.4),x=r[2]+Math.sin(a)*d,z=r[3]+Math.cos(a)*d;if(free(x,z))return[x,z]}return null},(x,z)=>!Gd.blocked(x,z));e.pose(dt_,mv,e.st=='eat',.012+G.gy(e.x,e.z))}}}
// 地圖上標出哪一帶有動物
export const herds=()=>{const L=[];for(const k in G.S.al||{}){const r=G.S.al[k];if(SMALL.has(r[0])&&k[0]=='f'&&!TN.blds.some(b=>b.kind=='barn'&&Math.hypot(b.cx-r[2],b.cz-r[3])<20))continue;const e=L.find(e=>Math.hypot(e[0]-r[2],e[1]-r[3])<34);if(e){e[0]=(e[0]*e[2]+r[2])/(e[2]+1);e[1]=(e[1]*e[2]+r[3])/(e[2]+1);e[2]++}else L.push([r[2],r[3],1])}return L};
export const seen=()=>{for(const e of act.values())if(e.lo&&e.root.visible&&Math.hypot(e.x-G.P.x,e.z-G.P.z)<13)return true;return false};
// 走近時，圍欄上面寫著要做什麼
export const dbg=()=>act.values();
export const tags=()=>{if(!on())return[];const L=[];for(const b of G.B)if(isPen(b)&&b.hp>0&&near(b)<16){const t=need(b);if(t)L.push([b.x,b.t=='coop'?2.1:2.4,b.z,t])}return L};
