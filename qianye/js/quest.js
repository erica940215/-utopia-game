// 任務物品：這是做什麼用的、還差多少、附近哪個櫃子裡有
import {G} from './actors.js';
import {ITEMS,FT} from './data.js';
import {TN} from './town.js';
import * as O from './ops.js';
const all=k=>{const S=G.S;let n=S.inv[k]||0;for(const f of TN.home?.fur||[])n+=S.cont[f.id]?.[k]||0;return n+(S.cont.cown?.[k]||0)+(G.net?.mq?.(k)||0)};
// g 屬於哪件事、of 湊齊要哪幾樣、t 用來做什麼、nx 湊齊之後
export const QI={
 r_bat:{g:'撤離',of:['r_bat','r_board','r_ant'],t:'修好無線電、叫直升機要用的零件',nx:'零件齊了！用無線電呼叫撤離（第 5 天起）'},
 disc1:{g:'根除',of:['disc1','disc2','disc3'],t:'恆生生技的資料碟，三片湊齊才能開啟培養槽的門',nx:'資料碟齊了！再帶兩份 C4 去恆生大樓十樓'},
 c4:{g:'根除',n:2,t:'炸掉恆生生技的培養槽要用兩份',nx:'C4 夠了！三片資料碟也齊了就去恆生生技'},
 keyc:{g:'煉油廠',n:1,t:'第九煉油廠大門的門禁卡，裡面是最大的那一隻',nx:'可以去南邊的第九煉油廠刷卡開門了'}};
QI.r_board=QI.r_ant=QI.r_bat;QI.disc2=QI.disc3=QI.disc1;
export const isQ=k=>ITEMS[k]?.cat=='任務';
export function info(k){const q=QI[k]||{g:'故事',t:ITEMS[k]?.d||'故事裡的東西'};const L=q.of?q.of.filter(x=>all(x)).length:Math.min(q.n||1,all(k)),N=q.of?3:q.n||1;return{g:q.g,t:q.t,have:L,need:N,done:L>=N,nx:q.nx}}
// 拿到的瞬間跳出金色的框
let was=null,ws=null;
export function got(){const S=G.S;if(!S||G.title){was=null;return null}const n={};for(const k in S.inv)if(S.inv[k]>0&&isQ(k))n[k]=S.inv[k];if(ws!==S||!was){ws=S;was=n;return null}let r=null;for(const k in n)if(n[k]>(was[k]||0)){r=k;break}was=n;return r}
// 附近還沒拿的任務物品（同一棟屋子裡，或就在旁邊）
let nT=0,nL=[];
export function near(P){const T=performance.now();if(T<nT)return nL;nT=T+400;nL=[];const S=G.S;if(!S||(G.M.qh??1)===0)return nL;const z=G.un?null:1;if(z)for(const b of TN.blds){if(!b.quest&&!b.qx||P.x<b.x0-3||P.x>b.x1+3||P.z<b.z0-3||P.z>b.z1+3)continue;for(const f of b.fur){if(!f.q&&!S.cont[f.id]||f.gone)continue;const c=O.peek(f);const k=c&&Object.keys(c).find(k=>c[k]>0&&isQ(k)&&(f.q||0||Math.hypot(f.x-P.x,f.z-P.z)<9));if(k)nL.push([f.x,(FT[f.t]?.h||f.h||1)+.45,f.z,ITEMS[k].n])}}
 for(const d of S.drops||[]){const it=S.cont['d'+d.id];const k=it&&Object.keys(it).find(k=>it[k]>0&&isQ(k));if(k&&Math.hypot(d.x-P.x,d.z-P.z)<30)nL.push([d.x,.9,d.z,ITEMS[k].n])}return nL}
