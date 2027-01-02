// 搜過的房子：記下翻過哪些櫃子，地圖和門口做記號；過幾天沒人在附近時，翻過的櫃子會再有一些東西，記號跟著消失
import {G,minD} from './actors.js';
import {TN} from './town.js';
import {bldAt,dirty} from './stream.js';
import * as O from './ops.js';
import {FT} from './data.js';
// S.sr[房子]＝最後一次翻新櫃子的時間。S.rg[櫃子]＝補過幾次；正數表示補過之後還沒翻，負數表示翻過了；.5 是災變前逛店看過
export const days=()=>Math.max(1,[3,4,5,2][G.S.diff]-(G.mates.length>2?1:0)-(G.mates.length>5?1:0)); // 人多，東西補得快一點
const box=f=>{const d=FT[f.t];return!!(d?.c&&d.cap&&d.m!='tankb')},main=f=>box(f)&&FT[f.t].c!='trash'&&!f.gone;
export const opened=f=>!!G.S.cont[f.id]&&!(G.S.rg?.[f.id]>0);
const mine=f=>f.b&&!f.b.own&&TN.fur.get(f.id)===f;
let C=new Map(),cT=-1;
// 一棟房子翻了幾個、總共幾個。沙發、床這種不算
export function stat(b){const e=C.get(b);if(e&&e.t>G.tick-24&&e.t<=G.tick&&e.s===G.S)return e;let n=0,m=0;for(const f of b.fur)if(main(f)){m++;if(opened(f))n++}const r={b,n,m,t:G.tick,s:G.S,ok:m>0&&n>=m,at:G.S.sr?.[b.id]};C.set(b,r);return r}
let bm=null,bs=null;const byId=id=>{if(bs!==TN.blds){bs=TN.blds;bm=new Map([...TN.blds,...TN.bms||[],...TN.flr.map(f=>f.b)].map(b=>[String(b.id),b]))}return bm.get(String(id))};
export function list(){const o=[];if(G.S.phase=='prep')return o;for(const id in G.S.sr||{}){const b=byId(id);if(!b||b.fk)continue;const e=stat(b);if(e.n)o.push(e)}return o}
const dOf=b=>b.lab?7:days();
// 大約還要幾天
export const left=e=>Math.max(1,Math.ceil((e.at+days()*1440-G.S.min)/1440));
// 翻開一個櫃子。buy：災變前在店裡買東西，不算搜過
export function open(f,buy){const S=G.S;if(!mine(f)||!box(f))return;const v=S.rg[f.id]||0;if(buy){if(!v)S.rg[f.id]=.5;return}if(v>0)S.rg[f.id]=-v;S.sr[f.b.id]=Math.round(S.min);C.delete(f.b);const e=stat(f.b);if(e.ok&&main(f))return e}
// ---- 房主每個整點檢查一次
export function hour(){const S=G.S;if(!S.sr||S.phase=='prep')return 0;let n=0;for(const id in S.sr){const b=byId(id);if(!b){delete S.sr[id];continue}if(b.own||b.gb?.own)continue;if(S.min-S.sr[id]<dOf(b)*1440)continue;const x=(b.x0+b.x1)/2,z=(b.z0+b.z1)/2,r=Math.max(b.x1-b.x0,b.z1-b.z0)/2;if(minD(x,z)<r+42||G.B.some(q=>q.hp>0&&bldAt(q.x,q.z)===b))continue;/* 有人在附近、或有人在裡面蓋了東西就先不動 */refill(b);n++}return n}
export function refill(b){const S=G.S;for(const f of b.fur){if(f.gone||!box(f)||!opened(f))continue;const k=Math.floor(Math.abs(S.rg[f.id]||0))+1,c=S.cont[f.id];S.rg[f.id]=k;f._g=null;if(!Object.keys(c).length){delete S.cont[f.id];continue}
  // 你留在裡面的東西不會不見，只會多出來
  const o=O.reroll(f,k),cap=O.capOf(f);let w=O.wt(c);for(const i in o){const u=O.itm(i).w*o[i];if(w+u>cap)continue;w+=u;c[i]=(c[i]||0)+o[i]}}delete S.sr[b.id];delete S.seen[b.id];if(b.lab&&!b.fk)S.flags.boss=0;C.delete(b);dirty(b)}
// 舊存檔：已經翻過的房子從現在開始算
export function load(){const S=G.S;C.clear();if(S.sr&&S.rg)return;S.sr=S.sr||{};S.rg=S.rg||{};if(S.phase=='prep')return;for(const b of TN.blds)if(!b.own&&b.fur.some(f=>main(f)&&S.cont[f.id]))S.sr[b.id]=Math.round(S.min)}
export const again=b=>b.fur.some(f=>G.S.rg?.[f.id]>=1);
// 還沒翻的櫃子（人在同一間房子裡才標出來）
export function rest(b){return b.fur.filter(f=>main(f)&&!opened(f))}
