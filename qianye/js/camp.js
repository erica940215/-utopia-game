// 6.0 野外的落腳處：帳篷、庇護所信標、重生點
// 帳篷和信標都是 S.build 裡的一筆（t: tent / beacon），所以存檔、多人同步都跟著據點的東西走。
// 信標所在的那一棟會暫時變成自己的房子（b.own、b.bc），收起信標就還回去。重生點每個人自己記（S.rsp）
import {G,rn,people} from './actors.js';
import {TN,Gd} from './town.js';
import {bldAt,dirty} from './stream.js';
import {ITEMS} from './data.js';
import {H2} from './fam.js';
import * as O from './ops.js';
import * as g from './game.js';
import * as L from './life.js';
import * as Sr from './search.js';
import * as Sw from './sewer.js';
import {sfx} from './sfx.js';
const say=(t,b)=>G.say(t,b);
const NO=new Set(['lab','police','hosp','hangar','school','church']);
// ---- 可以當第二棟房子的
export function whyH(b){if(!b)return'要走進一棟房子裡才能放';if(b===TN.home||b.own)return'這裡已經是你的房子了';if(b.under)return'地下室裡收不到信號，到地面上放';if(b.port||NO.has(b.plan)||!['house','shop','motel'].includes(b.kind))return'這棟太大、太雜了，找一般的民宅或店面';if(G.hooks.lit?.(b.cx,b.cz))return'鎮民已經搬回來住了，找沒人的房子';if(G.hooks.campnear?.(b.cx,b.cz))return'這裡是別人的聚落';if(G.S.mk?.some(m=>m.b===b.id&&!m.o))return'裡面好像有人躲著，先找到他';return''}
export const has=t=>G.B.find(b=>b.t===t&&b.hp>0);
// 放下去之前先看看行不行
G.hooks.campwhy=(t,x,z)=>{if(!g.live())return'災變還沒發生，現在用不到';if(G.un)return'要在地面上放';if(t=='tent'){if(bldAt(x,z))return'帳篷要搭在外面';if(G.S.rv&&G.hooks.campnear?.(x,z,-4))return'別人的聚落裡不能搭';return''}const b=has('beacon');if(b)return'已經放了一個信標，先去收回來';const q=bldAt(x,z),y=whyH(q);if(y)return y;if(G.Z.some(z=>!z.dead&&z.x>q.x0&&z.x<q.x1&&z.z>q.z0&&z.z<q.z1))return'屋子裡還有殭屍，先清乾淨';return''};
G.hooks.camped=n=>{G.hooks.nw?.(n.t,{});const b=G.B.find(q=>q.id===n.id);sync();if(n.t=='beacon'){const h=cur;G.ui.banner('第二棟房子',`${h?.name||'這棟房子'}現在也是你的家。可以改建、蓋東西，也能讓人搬進來`);G.S.log.push([Math.max(0,G.S.day),`你在${h?.name||'一棟房子'}放了庇護所信標，多了一個家。`])}if(b)G.ui.open('camp',{id:b.id})};

// ---- 第二棟房子
let cur=null,was=null,t_=0;
export const house2=()=>cur;
function setH(b){if(cur===b)return;const o=cur;cur=b;if(o){o.own=false;o.bc=0;const S=G.S;if(G.auth){if(S.sr&&o.fur.some(f=>Sr.opened(f)))S.sr[o.id]=Math.round(S.min);for(const k in S.fam||{})if(S.fam[k].h2)S.fam[k].h2=0;G.hooks.famsync?.()}}if(b){b.own=true;b.bc=1;if(G.auth&&G.S.sr)delete G.S.sr[b.id]}H2.b=b;G.src=null;G.hooks.mapd?.()}
export function sync(){const q=has('beacon'),b=q&&bldAt(q.x,q.z);setH(b&&b!==TN.home&&(!b.own||b===cur)?b:null)}
export function clear(){if(cur){cur.own=false;cur.bc=0;cur=null}H2.b=null;was=null;t_=0}
export function tick(dt){const S=G.S;if(!S)return;if(was!==S||(t_-=dt)<0){was=S;t_=.5;sync();if(S.rsp&&S.rsp!='home'&&!spot_(S.rsp)){S.rsp='home';say('重生點不在了，改回住家',1)}}}

// ---- 重生點
const key=b=>'B'+b.id,spot_=k=>G.B.find(b=>(b.t=='tent'||b.t=='beacon')&&key(b)===k);
export const list=()=>[{k:'home',n:'住家',d:'預設的重生點'},...G.B.filter(b=>b.t=='tent'||b.t=='beacon').map(b=>({k:key(b),n:b.t=='tent'?'帳篷':bldAt(b.x,b.z)?.name||'第二棟房子',d:`${b.t=='tent'?'野外的帳篷':'放了信標的房子'}・離住家 ${Math.round(Math.hypot(b.x-TN.home.cx,b.z-TN.home.cz))} 公尺`,b}))];
export const now=()=>{const k=G.S?.rsp;return k&&k!='home'&&spot_(k)?k:'home'};
export function setR(k){G.S.rsp=k;sfx('ok',.6);say(k=='home'?'倒下之後會在住家醒來':'倒下之後會在這裡醒來')}
// 倒下之後在哪裡醒來：座標、名字、要清空的範圍
export function at(){const H=TN.home,d={x:TN.start.x,z:TN.start.z,n:'家裡',H};const b=now()!='home'&&spot_(now());if(!b)return d;const r=b.t=='tent'?1.9:.5,q=L.spot(b.x,b.z,r,r+2.2)||[b.x,b.z+(b.t=='tent'?b.hd+.6:0)];const h=b.t=='beacon'&&bldAt(b.x,b.z);return{x:q[0],z:q[1],n:b.t=='tent'?'帳篷':'第二棟房子',H:h||{x0:b.x-3,x1:b.x+3,z0:b.z-3,z1:b.z+3}}}

// ---- 靠近時能做的事
export const isC=b=>b.t=='tent'||b.t=='beacon';
const cont=b=>{const S=G.S,id=key(b);S.cont[id]=S.cont[id]||{};return{id,n:b.d.n,cap:b.d.box}};
export function pack(b){const S=G.S,c=S.cont[key(b)],n=c&&Object.keys(c).length;if(people().some(p=>p!==G.P&&p.sl&&Math.hypot(p.x-b.x,p.z-b.z)<4))return say('有人正在睡覺',1);const w=c?O.wt(c):0;
 g.busy(2.2,'收起'+b.d.n,()=>{if(!G.B.includes(b))return;if(n){let all=1;for(const k in c){if(O.bagW()+O.itm(k).w*c[k]<=O.bagCap()){O.give(k,c[k]);delete c[k]}else all=0}if(!all){g.dropAt(b.x,b.z,c);say('背包裝不下的東西留在地上',1)}}delete S.cont[key(b)];const t=b.t;O.rmBuild(b);O.give(t,1);sfx('pack',.8);sync();say(t=='tent'?'帳篷收好了，放回背包':'信標收起來了，這棟房子不再是你的');G.ui.hud()},{anim:'Fixing_Kneeling'})}
export function acts(b,q){const S=G.S,k=key(b);
 if(b.t=='tent'){q('打開儲物',()=>G.ui.open('cont',cont(b)));q('睡覺',()=>G.hooks.sleep(.92,null));q('煮東西',()=>G.ui.open('cook'));q('製作台',()=>G.ui.open('craft'))}
 else q('看這棟房子',()=>G.ui.open('camp',{id:b.id}));
 q(now()===k?'已經是重生點':'設為重生點',()=>setR(k),now()===k?'倒下之後就在這裡醒來':null);
 if(b.t=='beacon')q('換房間的樣子',()=>G.ui.open('room'));q('收起來',()=>pack(b))}
export const marks=()=>G.S?G.B.filter(isC).map(b=>[b.x,b.z,b.t=='tent'?'帳篷':'第二棟房子']):[];
export const info=b=>{const h=bldAt(b.x,b.z),F=Object.values(G.S.fam||{}).filter(p=>p.h2&&(p.st=='home'||p.st=='out'));return{h,F,k:key(b),on:now()===key(b)}};
