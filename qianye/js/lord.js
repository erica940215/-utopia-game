// 水域霸主：每個水域有一條有名字的大魚。先打聽牠什麼時候出現、吃什麼，再去找牠
import {G,rn,pick,lvl} from './actors.js';
import {ITEMS} from './data.js';
import * as O from './ops.js';
import * as g from './game.js';
import {sfx} from './sfx.js';
// n 名字 f 哪一種魚 kg 幾公斤 h 幾點到幾點 b 吃什麼 sc 多大 g 肚子裡或嘴邊拿到的東西 k 三個階段的難度：衝、鑽、拖
export const LD={
 lake:{n:'老鐵嘴',w:'南湖',f:'f_stu',kg:[128,182],h:[4.5,8],ht:'清晨四點半到八點',b:'f_cru',bn:'活鯽魚',sc:1.75,g:{rh_iron:1},k:[1,.95,1.15],
  q:['牠只吃活的鯽魚。用蚯蚓的人坐一整個月也等不到。','天快亮的時候，湖面會自己鼓起一條線，那就是牠。太陽一高牠就走了。','牠嘴邊掛了一整排別人的鉤子，晃起來叮叮噹噹的。拉起來像在拖一台車，要靠腳站穩。']},
 wood:{n:'白鬚',w:'林中水潭',f:'f_mrm',kg:[24,38],h:[21,3],ht:'晚上九點到凌晨三點',b:'f_lch',bn:'泥鰍',sc:1.7,g:{rl_hair:1},k:[.85,1.25,.85],
  q:['泥鰍放到潭邊，第二天只剩頭。白鬚就愛那個味道。','那條鰻只有半夜出來，月亮到頭頂的時候最兇。','咬了鉤牠一定往石縫和水草裡鑽。一鑽就要趕快連拉好幾下，不然線會斷在裡面。']},
 park:{n:'錦繡',w:'公園荷花池',f:'f_gko',kg:[9,15],h:[11,14],ht:'中午十一點到下午兩點',b:'bread',bn:'吐司',sc:1.9,g:{ring:1,watch:2},k:[.8,.85,.7],
  q:['以前小朋友都拿吐司餵牠，牠記得。','中午太陽照進池子，牠才會浮上來曬，金色的一大片。','牠活了四十年，很精。看起來不動了，其實是在等你鬆手。']},
 farm:{n:'泥王',w:'灌溉水塘',f:'f_cat',kg:[46,72],h:[17,20],ht:'傍晚五點到八點',b:'guts',bn:'魚內臟',sc:2,g:{rr_drag:1,s_melon:6},k:[.9,1.15,1.1],
  q:['殺魚的水倒進塘裡，整個塘底都會動。牠吃內臟。','太陽下山到天全黑，這段時間不要讓小狗靠近水塘。','牠會整條躺到泥裡裝死。這時候硬拉沒有用。']},
 town:{n:'房東',w:'社區魚塘',f:'f_snk',kg:[22,34],h:[14,17],ht:'下午兩點到五點',b:'f_gam',bn:'大肚魚',sc:1.9,g:{rr_fast:1,watch:1,wine:2},k:[1.15,.9,.85],
  q:['整塘的大肚魚都是牠養的，養來自己吃。','下午大家睡午覺的時候，牠就出來收房租。','牠一上鉤就衝，連衝三四次。線繃到底就放手，不要跟牠拼。']},
 sewer:{n:'十六號',w:'下水道',f:'f_mut',kg:[20,33],h:[0,24],ht:'什麼時候都在',b:'meat',bn:'生肉',sc:2,g:{core:1,chem:3},k:[1,1.05,1],
  q:['牠要吃生肉，越多血越好。','下面沒有白天晚上，牠隨時都醒著。','背鰭上有一塊鋁牌，寫著十六。是從實驗室流出來的。']},
 sea:{n:'黑船長',w:'霧港外海',f:'f_grp',kg:[150,230],h:[0,5],ht:'半夜十二點到清晨五點',b:'f_squ',bn:'小卷',sc:2.3,g:{rr_cap:1},k:[.9,1.1,1.25],
  q:['船底下有一條黑的，比船還寬。牠只追小卷。','牠半夜才離開石洞，船上的燈一照就看得到影子。','有人被牠拖進海裡，鞋子還在岸邊。腳要先站穩，牠停下來的時候再收線。']},
 deep:{n:'守夜人',w:'深海',f:'f_shk',kg:[260,420],h:[20,4],ht:'晚上八點到凌晨四點',b:'f_tun',b2:['f_bet2','f_mah','f_amb'],bn:'大條的鮪魚、鬼頭刀或紅魽',sc:2.7,g:{rb_bone:1},k:[1.25,1,1.3],
  q:['小魚牠看不上眼。要一整條鮪魚、鬼頭刀或紅魽掛下去。','要開船到看不到岸的地方，晚上八點以後，把燈關掉等。','牠會繞著船轉三圈，第四圈才咬。然後整條船都會跟著牠走。']}};
export const WK=Object.keys(LD);
const W=()=>G.S.lord||(G.S.lord={});
export const st=k=>W()[k]||{};
const set=(k,o)=>{W()[k]={...st(k),...o}};
const CD=12; // 釣起來之後幾天，又會有一條住進來
export const away=k=>{const d=st(k).d;return d!=null&&G.S.day-d<CD};
const inH=(h,[a,b])=>a<b?h>=a&&h<b:h>=a||h<b;
export const time=k=>inH(g.now()/60%24,LD[k].h);
export const eats=(k,b)=>LD[k]&&(LD[k].b===b||LD[k].b2?.includes(b)||!!ITEMS[b]?.mx?.includes(LD[k].b));
// 這一下會不會是牠。知道得越多越容易遇到
export function roll(k,b){const l=LD[k];if(!l||away(k)||!eats(k,b)||!time(k))return false;const q=st(k).q||0,n=(q&1)+(q>>1&1)+(q>>2&1);return Math.random()<.42+.1*n+.02*lvl('fish')}
export const isBait=k=>WK.some(w=>eats(w,k));
// ---- 打聽消息
const TP=['吃什麼','什麼時候','怎麼對付'];
const open=()=>{const o=[];for(const k of WK){if(away(k)||k=='deep'&&!G.S.flags.bt3)continue;const q=st(k).q||0;for(let i=0;i<3;i++)if(!(q>>i&1))o.push([k,i,(q?2.5:1)*(k=='sea'||k=='deep'?.6:1)])}return o};
export const more=()=>open().length>0;
function next(){const L=open();if(!L.length)return null;let r=Math.random()*L.reduce((s,e)=>s+e[2],0);for(const e of L)if((r-=e[2])<=0)return e;return L[0]}
export function learn(k,i,q){const s=st(k);if((s.q||0)>>i&1)return false;set(k,{q:(s.q||0)|1<<i});if(!q)G.say(`關於「${LD[k].n}」的消息，記在任務的「水域霸主」裡了`);G.S.log.push([Math.max(0,G.S.day),`聽說${LD[k].w}有一條叫「${LD[k].n}」的大魚。${LD[k].q[i]}`]);return true}
// 紙條：老釣客的日記
const DY=['「{w}，第三次。」','「撕下來夾在釣具箱裡的一頁。」','「我兒子說我瘋了。他沒看過牠。」','「{n}，你等著。」'];
export function note(){if(Math.random()>.45)return false;const e=next();if(!e)return false;const[k,i]=e,l=LD[k];sfx('page',.8);learn(k,i,1);G.ui.story('釣客的日記',`${pick(DY).replace('{w}',l.w).replace('{n}',l.n)}<br><br>${l.q[i]}<br><br>寫的是<b>${l.w}</b>的<b>「${l.n}」</b>。線索抄在任務的「水域霸主」裡了。`);return true}
// 廣播：房主挑一段，大家聽到都算知道
export const air=()=>{const e=next();if(!e)return null;const[k,i]=e,l=LD[k];return{fl:[k,i],L_:[pick(['「……各位老朋友晚安，這裡是釣魚台，還有人在聽嗎？」','「釣魚台，今天也是我一個人在播。」']),`「有人問起${l.w}那條『${l.n}』。」`,`「${l.q[i]}」`,'「明天同一時間……如果還有明天的話。」']}};
// 跟人聊天時聽到的
export function gossip(p=.3){const S=G.S;if(!S||S.phase=='prep'||S.flags.lgo===S.day||Math.random()>p)return null;const e=next();if(!e)return null;S.flags.lgo=S.day;const[k,i]=e,l=LD[k];learn(k,i);return pick([`你會釣魚嗎？${l.w}有一條叫${l.n}的。`,`${l.w}那條${l.n}，你聽過沒有？`])+l.q[i]}
G.hooks.clue=(k,i)=>{if(LD[k])learn(k,i)};
// ---- 結果
export const kg=k=>{const[a,b]=LD[k].kg;return a+(b-a)*Math.random()**1.4};
export const esc=k=>st(k).e||0;
export function lost(k){set(k,{e:esc(k)+1})}
export function win(k,w){const S=G.S,l=LD[k],R=G.M.fish||(G.M.fish={}),r=R['L'+k]||(R['L'+k]=[0,0]);r[0]++;r[1]=Math.max(r[1],+w.toFixed(1));set(k,{d:S.day,e:0,q:7});O.give('sp_L'+k);O.give('fish',Math.round(6+w*.07));O.give('guts',4);const o=[];for(const i in l.g)if(ITEMS[i]){O.give(i,l.g[i]);o.push(ITEMS[i].n+(l.g[i]>1?' ×'+l.g[i]:''))}S.mood=100;S.log.push([S.day,`在${l.w}釣起了「${l.n}」，${w.toFixed(0)} 公斤。`]);g.saveMeta();G.hooks.nw?.('fish',{n:l.n,kg:w,r:1});return o}
// ---- 任務頁
export function html({icon}){const S=G.S;return '<p>每個水域都有一條有名字的大魚。紙條、廣播、跟人聊天都會聽到一點消息。時間對、餌也對，牠才會來。</p>'+WK.map(k=>{const l=LD[k],s=st(k),q=s.q||0,r=(G.M.fish||{})['L'+k],kn=q||r||s.e;return `<div class="row lrd ${kn?'':'dim'}">${icon('sp_L'+k)}<div><b>${kn?l.n:'？？？'}<i>${l.w}</i></b><small>${kn?[0,1,2].map(i=>q>>i&1?`<em>${TP[i]}</em>${i==0?l.bn:i==1?l.ht:l.q[2]}`:`<em>${TP[i]}</em>還不知道`).join('<br>'):'還沒有人跟你提過'}${s.e?`<br><span class="no">跑掉 ${s.e} 次，你的鉤子還掛在牠嘴邊</span>`:''}${away(k)?`<br>釣起來了。大約 ${CD-(S.day-s.d)} 天後又會有一條住進來`:''}</small></div>${r?.[0]?`<b class="kg">${r[1].toFixed(0)} 公斤<small>釣過 ${r[0]} 條</small></b>`:''}</div>`}).join('')}
