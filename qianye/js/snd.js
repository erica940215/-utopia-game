// 4.0 聲音的細節：人在哪種空間、動作進行中的聲音、殭屍拖著腳走、心跳和喘氣
import {G} from './actors.js';
import {X} from './gfx.js';
import {sfx,ear} from './sfx.js';
import {bldAt} from './stream.js';
const WK=[[/^(吃|餵)/,'eat',.72,.55],[/喝/,'gulp',1.25,.7],[/翻|搜|整理/,'rumm',.95,.75],[/剪/,'snip',.62,.5],[/洗|取水|舀水|裝水|加水|水/,'water',1.3,.45],[/抽油|加油|裝汽油/,'water',1.3,.4],[/包紮|傷口|點滴|綁|撕|穿|換/,'cloth',.6,.6],[/煮|燉|烤/,'pot',1.7,.3],[/鎖|密碼|保險箱|槍櫃/,'keys',1.05,.4],[/撬/,'creak',.85,.6],[/修|升級|安裝|拆|保養|重做|接線/,'tool',1.5,.4],[/挖|播種|採收|翻土|埋/,'dig',.78,.55],[/讀|看書|寫/,'page',2.1,.4],[/釘|敲|蓋/,'build',1,.4]];
export const work=l=>{const w=WK.find(w=>w[0].test(l||''));return w?{k:w[1],d:w[2],v:w[3],t:.08}:null};
let zt=0,ht=0,bt=0,et=0;
export function tick(dt,P){const S=G.S;if(!S)return;
 if((et-=dt)<0){et=.25;const b=G.un?null:bldAt(P.x,P.z);let e='out';if(G.un)e=ear.up?'room':'cave';else if(b)e=(b.x1-b.x0)*(b.z1-b.z0)>260||b.big?'hall':'room';ear.env=e;G.wet=b||G.un?0:X.wet||0}
 if(G.paused||P.dead||G.title)return;
 // 正在做的事
 const b=P.busy;if(b){if(b.wk===undefined)b.wk=b.snd===0?null:work(b.label);const w=b.wk;if(w&&(w.t-=dt)<0&&b.t>.12){w.t=w.d*(.88+Math.random()*.24);sfx(w.k,w.v)}}
 // 殭屍拖著腳走：每次只挑一隻近的，不會吵成一片
 if((zt-=dt)<0){zt=.2;let q=null,n=0;for(const z of G.Z){if(z.dead||!(z.mv>.25||Math.hypot(z.vx||0,z.vz||0)>.25))continue;const d=Math.hypot(z.x-P.x,z.z-P.z);if(d>11)continue;n++;if(Math.random()<1/n)q=z}if(q)sfx('shuf',.3,(q.t?.sp||1)>3?1.25:1,q.x,q.z)}
 const lo=S.hp<26&&S.hp>0;if(lo&&(ht-=dt)<0){ht=.62+S.hp*.018;sfx('heart',.55*(1-S.hp/40),1)}
 if(S.st<14&&!P.car&&(bt-=dt)<0){bt=1.25;sfx('brth',.4,1)}}
