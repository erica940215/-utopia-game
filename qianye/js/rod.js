// 改釣竿：竿身、捲線器、釣線、魚鉤各換各的，每一種都有好有壞
import {G} from './actors.js';
import {ITEMS,RODS} from './data.js';
import * as O from './ops.js';
import {sfx} from './sfx.js';
export const on=()=>G.S.rodp||(G.S.rodp={});
const B0={bt:1,wn:1,tn:1,lm:1,rl:1,sl:1,bg:1,jk:1,cs:1,ql:0,ele:0,wr:0},add=new Set(['ql','ele','wr']);
// 整支竿子加起來的數值
export function st(p=on()){const o={...B0};for(const s in RODS){const m=ITEMS[p[s]]?.rp;if(!m)continue;for(const k in m)if(k in o)if(add.has(k))o[k]+=m[k];else o[k]*=m[k]}return o}
export const parts=()=>Object.values(on()).filter(k=>ITEMS[k]);
export function put(k){const r=ITEMS[k]?.rp,p=on();if(!r||!(G.S.inv[k]>0))return false;O.take(k);if(ITEMS[p[r.s]])O.give(p[r.s]);p[r.s]=k;sfx('latch',.7);sfx('click',.5,1.3);return true}
export function off(s){const p=on(),k=p[s];if(!ITEMS[k])return;O.give(k);delete p[s];sfx('back',.6)}
// 好壞用「平常的幾成」表示。inv：越小越好
const BAR=[['bt','魚上鉤'],['wn','反應時間'],['lm','線能撐多少'],['tn','線繃得慢',1],['rl','收線速度'],['sl','不會脫鉤'],['bg','遇到大魚']];
const pct=(v,i)=>Math.round((i?1/v:v)*100);
const bars=a=>`<div class="rbs">${BAR.map(([k,n,i])=>{const v=pct(a[k],i),d=v-100;return `<span>${n}</span><u><i style="width:${Math.min(100,v/1.7)}%" class="${d>2?'up':d<-2?'dn':''}"></i></u><b class="${d>2?'up':d<-2?'dn':''}">${d?(d>0?'+':'')+d+'%':'—'}</b>`}).join('')}</div>`;
export const DEF={body:'原本的竿子',reel:'原本的捲線器',line:'尼龍線',hook:'普通的鉤子'};
export function html({icon,bt}){const S=G.S,p=on(),has=S.inv.rod>0;return `${has?'':'<p class="no">身上沒有釣竿。零件可以先裝好，有竿子就能用。</p>'}${bars(st())}`+Object.entries(RODS).map(([s,n])=>{const c=p[s],L=Object.keys(S.inv).filter(k=>S.inv[k]>0&&ITEMS[k]?.rp?.s===s);return `<h3>${n}</h3><div class="row on">${icon(c||'rod')}<div><b>${c?ITEMS[c].n:DEF[s]}</b><small>${c?ITEMS[c].d:'沒有特別好，也沒有特別壞'}</small></div>${c?bt('rpo:'+s,'拆下',{c:'o'}):''}</div>`+L.map(k=>`<div class="row">${icon(k)}<div><b>${ITEMS[k].n}</b><small>${ITEMS[k].d}</small></div>${bt('rpi:'+k,'裝上')}</div>`).join('')}).join('')+'<p class="dfn">零件可以在「製作」的「釣具」做，漁具行、碼頭的漁具箱和沉在水底的箱子裡也有。</p>'}
