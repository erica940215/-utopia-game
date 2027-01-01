// 物品欄：下面那 8 格。S.hb 每格放一個代號：w3 是第 3 號武器（每把武器有自己的編號 u），其他是物品名稱。S.hi 是選到第幾格
import {G,rn} from './actors.js';
import {X} from './gfx.js';
import {A,prop} from './assets.js';
import {ITEMS,WEAPONS,gs} from './data.js';
import * as g from './game.js';
import * as Kit from './kit.js';
import {sfx} from './sfx.js';
export const N=8;
const THR=new Set(['molo','gren','bait','smokeb','flashb','flare','pipeb','gutb']);
export const bar=()=>{const S=G.S;if(!Array.isArray(S.hb)||S.hb.length!=N){S.hb=Array(N).fill(null);S.hi=0;S.hk={}}if(!S.hk)S.hk={};return S.hb};
const uid=w=>w.u||(w.u=(G.S.wu=(G.S.wu||0)+1));
export const wref=w=>'w'+uid(w);
export const wepOf=r=>r&&/^w\d+$/.test(r)?G.S.weps.find(w=>w.u==+r.slice(1))||null:null;
export const cnt=r=>r?wepOf(r)?1:G.S.inv[r]||0:0;
const isW=r=>!!r&&/^w\d+$/.test(r);
// 這格現在是什麼：{r,w 武器,k 物品,n 數量}
export const at=i=>{const r=bar()[i];if(!r)return null;const w=wepOf(r);return w?{r,w,k:null,n:1}:isW(r)?null:{r,w:null,k:r,n:G.S.inv[r]||0}};
let lastC=null,lastS=null;
const free=()=>{const b=bar();let i=b.indexOf(null);if(i<0)i=b.findIndex(r=>!cnt(r));return i};
// 每次畫面更新時整理：不在了的武器清掉，新拿到的武器、投擲物、繃帶自動放進空格
export function norm(){const S=G.S;if(!S)return;const b=bar();if(lastS!==S){lastS=S;lastC=null}for(let i=0;i<N;i++)if(isW(b[i])&&!wepOf(b[i]))b[i]=null;
 for(const w of S.weps){const r=wref(w);if(w.nb||b.includes(r))continue;const i=!b[S.hi]&&S.cur<0?S.hi:free();if(i<0)break;b[i]=r;if(i==S.hi&&S.cur<0){S.cur=S.weps.indexOf(w);G.P?.setW()}}
 for(const k in S.inv)if(!S.hk[k]&&S.inv[k]>0&&(THR.has(k)||k=='bandage'||k=='aid')){S.hk[k]=1;if(!b.includes(k)){/* 不放進現在選到的那一格，不然下一次按攻擊就用掉了 */const i=b.findIndex((r,i)=>r===null&&i!==S.hi);if(i>=0&&b.filter(r=>!r).length>1)b[i]=k}}
 // 別的地方換了武器（背包、沒子彈自動換）：選到的格子跟著走
 const w=S.weps[S.cur],r=w?wref(w):null;if(r!==lastC){lastC=r;if(r&&b[S.hi]!==r){let i=b.indexOf(r);if(i<0){i=!cnt(b[S.hi])?S.hi:free();if(i<0)i=S.hi;b[i]=r;delete w.nb}S.hi=i}else if(!r&&isW(b[S.hi])){const i=b.indexOf(null);if(i>=0)S.hi=i}}}
export const held=()=>{const S=G.S;if(!S||S.cur>=0)return null;const e=at(S.hi);return e&&e.k&&e.n>0?e.k:null};
export function select(i,q){const S=G.S,P=G.P;if(!S||P.dead||G.carry)return;i=(i%N+N)%N;const b=bar();const e=at(i);S.hi=i;const c=e?.w?S.weps.indexOf(e.w):-1;if(c!=S.cur){S.cur=c;P.rel=0;P.blm=0;P.setW();P.aimT=1;P.held=true;if(!q){const w=P.weapon();if(w.t=='gun')sfx('slide',.3,1.1);else if(/knife|machete|katana|sword|axe|sickle|cleaver|spear/.test(w.m||''))sfx('blade',.4);else sfx('pack',.42)}}else if(!q)sfx('click',.28);lastC=e?.w?e.r:null;G.ui.hud();G.ui.hbName?.()}
export const cycle=d=>select(G.S.hi+d);
// 換下一把武器：跳過空格和物品
export function nextW(d=1){const b=bar(),S=G.S;for(let k=1;k<=N;k++){const i=((S.hi+d*k)%N+N)%N;if(wepOf(b[i]))return select(i)}if(S.cur>=0){const i=b.indexOf(null);if(i>=0)select(i)}}
// 放進某一格：r 是代號；從別格拖過來就兩格互換
export function put(i,r){const b=bar(),S=G.S,j=b.indexOf(r);if(j==i)return;const o=b[i];b[i]=r;if(j>=0)b[j]=o;else if(o&&wepOf(o))wepOf(o).nb=1;const w=wepOf(r);if(w)delete w.nb;else if(r)S.hk[r]=1;select(S.hi,1)}
export function clear(i){const b=bar(),w=wepOf(b[i]);if(w)w.nb=1;b[i]=null;select(G.S.hi,1)}
export const putFree=r=>{const b=bar();if(b.includes(r))return b.indexOf(r);let i=free();if(i<0)i=G.S.hi;put(i,r);return i};
// 按攻擊鍵：手上拿的是物品就用它
export function use(){const S=G.S,k=held();if(!k)return false;const it=ITEMS[k];if(!it)return false;if(it.cat=='投擲'){G.P.throw_(k);return true}if(k=='flash'){G.ui.lightsT();return true}if(it.car||it.mod||it.seed||!g.usable(k)){g.say(it.seed?`${it.n}：走到翻好的土旁邊播種`:it.mod?'到背包點槍，按「改槍」裝上去':it.car?'走到車旁邊按「改車」安裝':`${it.n}不能直接用`);sfx('click',.3);return true}g.useItem(k);return true}
// ---- 拿在手上的樣子
let hm=null,hk=null;const MC={};
export function tick(){const P=G.P;const k=!G.title&&P&&!P.dead&&!P.car&&!G.carry&&!P.busy&&!P.sit?held():null;if(k!==hk){hk=k;if(hm)hm.removeFromParent();hm=null;if(k){const id=ITEMS[k].hm||ITEMS[k].i;if(id&&(MC[id]||A.geo[id]))hm=MC[id]||(MC[id]=mk(id));if(hm)X.scene.add(hm)}}if(hm){if(hm.parent!==X.scene)X.scene.add(hm);const h=P.k.B.WrR;h.getWorldPosition(hm.position);hm.position.y-=hm.userData.dy;hm.position.x+=Math.sin(P.ry)*.05;hm.position.z+=Math.cos(P.ry)*.05;hm.rotation.set(0,P.ry,0);hm.visible=P.root.visible}}
function mk(id){const m=prop(id),z=A.size[id]||[.3,.3,.3],s=Math.min(1,.24/Math.max(...z));m.scale.multiplyScalar(s);m.userData={...m.userData,dy:z[1]*s*.35};return m}
export const reset=()=>{hm?.removeFromParent();hm=null;hk=null;lastC=null;lastS=null};
