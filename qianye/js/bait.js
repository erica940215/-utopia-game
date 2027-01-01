// 5.1 餌：看得到機率的換餌畫面、自己混餌、撒誘餌粉、找餌；還有切魚、收滿水域的獎勵、海鮮大餐
import {T} from './assets.js';
import {X} from './gfx.js';
import {G,rn,pick,lvl,gain,clamp} from './actors.js';
import {ITEMS,BT,WB,MIXX,MXOK,HID,hidOf,btOf,rarOf,tagsOf,RN5,RC5,fuguP} from './data.js';
import {FI,table,now_,baits,useBait,waters} from './fish.js';
import {RX,ask,tell} from './bus.js';
import * as O from './ops.js';
import * as g from './game.js';
import * as Wt from './water.js';
import * as Ck from './cook.js';
import * as Sw from './sewer.js';
import {sfx} from './sfx.js';
const say=(t,b)=>G.say(t,b),H6=new Set(['lake','wood','park','farm','town']);

// ================= 換餌畫面 =================
const hv=k=>(G.M.fish||{})[k]?.[0]>0,pc=v=>v>=.095?Math.round(v*100)+'%':v>=.0095?(v*100).toFixed(v>=.0295?0:1)+'%':'不到 1%';
const tag=k=>`<em class="rt r${rarOf(k)}">${RN5[rarOf(k)]}</em>`;
export function html({icon,bt},st){const S=G.S,n=now_();let h='';
 if(n){const c=chum(n.l);h+=`<p>${n.l.n}現在會咬的魚。沒釣過的寫「？？？」，時間、天氣、釣竿都算在裡面。${c?`<br><b class="ok">撒過誘餌粉，還有 ${Math.ceil(c)} 分鐘。</b>`:''}</p>`}else h+='<p>拿著釣竿在水邊打開，會列出每種餌能釣到什麼魚、機率多少。</p>';
 h+=`<div class="bts">${bt('open:mixb','自己混餌',{c:'o'})}${n&&S.inv.chum>0?bt('chm',`撒誘餌粉（${S.inv.chum}）`,{d:!!chum(n.l)}):''}</div>`;
 const L=baits(n?.l);for(const k of L){const B=btOf(k),it=ITEMS[k],on=n&&n.b===k,t=n?table(n.l,k):[];const all=st.bo===k,sh=t.slice(0,all?40:5);h+=`<div class="row bw ${on?'on':''}">${k=='none'?'<span class="ic"></span>':icon(k)}<div><b>${k=='none'?'空鉤':(B.lv&&k!='meat'?'活餌：':'')+it.n}${k!='none'&&!B.wb?` ×${S.inv[k]}`:''}${B.re?'<i>不會用掉</i>':''}</b><small>${B.d||it?.d||''}</small>${t.length?`<div class="bo">${sh.map(([f,w])=>`<span class="r${rarOf(f)}">${hv(f)?ITEMS[f].n:'？？？'}<b>${pc(w)}</b></span>`).join('')}${t.length>5?`<button data-a="bom:${k}">${all?'收起來':`還有 ${t.length-5} 種`}</button>`:''}</div>`:''}</div>${n?on?'<span class="dim">用這個</span>':bt('bus:'+k,'換上'):''}</div>`}
 return h+'<p class="dfn">同一種餌用久了不會變差。黃金、白化這些特別的個體，每一種魚都有可能。</p>'}
// ================= 混餌 =================
const stockM=()=>{const o={};for(const s of O.srcOf())for(const k in s)if(s[k]>0&&MXOK(k))o[k]=(o[k]||0)+s[k];return o};
const ky=L=>'b.'+[...L].sort().join('.');
export function mixHtml({icon,bt},L){const S=stockM(),F=G.M.hb||(G.M.hb={});for(let i=L.length-1;i>=0;i--)if(!(S[L[i]]>0))L.splice(i,1);const k=L.length>1?ky(L):null,it=k&&ITEMS[k],hi=k?hidOf(k):null,kn=hi!=null&&F[hi];const nm=x=>MIXX[x]?.[0]||ITEMS[x].n;
 return `<p>挑兩三樣揉在一起，一次做 4 份。有些材料湊對了，會變成有名字的餌。</p><div class="pots">${[0,1,2].map(i=>L[i]?`<button class="cell" data-a="mxr:${i}">${icon(L[i])}<br>${nm(L[i])}</button>`:'<div class="cell e">＋</div>').join('')}</div>${it?`<div class="row on">${icon(hi!=null&&!kn?'b.worm.bread':k)}<div><b>${hi!=null&&!kn?'？？？':it.n} ×4</b><small>${hi!=null&&!kn?'這個味道很特別，做出來看看':it.d}</small></div>${bt('mxg','揉成餌',{c:'r'})}</div>`:''}<h3>材料 <small>身上和旁邊的櫃子</small></h3><div class="grid">${Object.entries(S).map(([x,n])=>`<button class="cell ${L.includes(x)||L.length>2?'dis':''}" data-a="mxa:${x}">${icon(x)}<br>${nm(x)}<b>×${n}</b></button>`).join('')||'<p class="em">沒有能揉的材料。蚯蚓、內臟、吐司、起司、水果、小魚都可以。</p>'}</div><h3>隱藏配方 <small>${Object.keys(F).length}/${HID.length}</small></h3>${HID.map(([c,n,f],i)=>`<div class="row ${F[i]?'':'dim'}">${icon(F[i]?'b.'+[...c].sort().join('.'):'b.worm.bread')}<div><b>${F[i]?n:'？？？'}</b><small>${F[i]?c.map(nm).join('、')+'<br>專釣'+f.map(x=>ITEMS[x].n).join('、'):`${c.length} 種材料，${hv(f[0])?ITEMS[f[0]].n+'會很喜歡':'有一種你沒見過的魚會很喜歡'}`}</small></div></div>`).join('')}`}
export function mix(L){if(L.length<2)return;const k=ky(L);if(!ITEMS[k]||L.some(x=>!(O.exact(x)>0)))return;const fi=now_();const go=()=>{if(L.some(x=>!(O.exact(x)>0)))return;for(const x of L){O.payX(x);if(x=='milk'||x=='fisho')O.give('empty')}O.give(k,4);const i=hidOf(k),F=G.M.hb||(G.M.hb={});gain('fish',4);sfx('cloth',.5,1.2);if(i!=null&&!F[i]){F[i]=1;g.saveMeta();gain('fish',25);sfx('win',.5);G.ui.banner(HID[i][1],'發現隱藏配方！專釣'+HID[i][2].map(f=>ITEMS[f].n).slice(0,3).join('、'))}else say(`做好 ${ITEMS[k].n} ×4`);G.ui.hud()};if(fi){go();return true}G.ui.close();g.busy(2,'揉餌',()=>{go();G.ui.open('mixb')},{anim:'Interact'})}

// ================= 撒誘餌粉：整個水域都有用，隊友也算 =================
const CH=90,ck=l=>'chm_'+l.k;
export const chum=l=>{const t=(G.S?.flags[ck(l)]||0)-G.S.min;return t>0&&t<=CH+1?t:0};
export function spill(){const S=G.S,n=now_();if(!n||!(S.inv.chum>0)||chum(n.l))return;O.take('chum');S.flags[ck(n.l)]=Math.round(S.min+CH);const P=G.P;for(let i=0;i<5;i++)setTimeout(()=>{const a=P.ry+rn(-.5,.5),q=rn(2.4,5);Wt.splash(P.x+Math.sin(a)*q,P.z+Math.cos(a)*q,.5,0xd8b878)},i*160);sfx('water',.5,1.4);sfx('swing1',.4,1.2);say('撒了一把，水面開始有動靜');G.ui.hud()}

// ================= 找餌 =================
export function shoreActs(q,s){const w=s.l.k;if(!H6.has(w))return;const nt=G.nt>.5;q(nt?'抓螢火蟲':'找蚱蜢和田螺',()=>g.busy(3,nt?'抓螢火蟲':'找餌',()=>{const o={};const n=1+Math.floor(Math.random()*2.6+.12*lvl('fish'));if(nt)o.bt_fly=n;else{o.bt_hop=n;if(Math.random()<.65)o.bt_snl=1+(Math.random()*2|0)}if(G.S.rain&&nt){return say('下雨，一隻都沒有飛出來',1)}for(const k in o)O.give(k,o[k]);say('抓到 '+Object.entries(o).map(([k,n])=>ITEMS[k].n+' ×'+n).join('、'));sfx('gstep2',.5);gain('fish',2);g.tickMin(8);G.ui.hud()},{anim:'Fixing_Kneeling'}))}

// ================= 切魚：頭、肉、骨 =================
const bs=k=>ITEMS[k]?.base||k;
export const canCut=k=>!!FI[bs(k)]&&!tagsOf(bs(k)).has('c')&&ITEMS[k].fv>0;
export const cutOut=k=>{const f=ITEMS[k].fv;return{ffl:f,...(f>2?{fhd:f>10?2:1}:{}),fbn:Math.min(8,1+Math.floor(f/2)),...(f>1?{guts:1}:{})}};
export function cut(k){const S=G.S;if(!(S.inv[k]>0)||!canCut(k))return;const o=cutOut(k);O.take(k);for(const i in o)O.give(i,o[i]);sfx('chop',.7);gain('cook',2);say(`切成${Object.entries(o).map(([i,n])=>ITEMS[i].n+' ×'+n).join('、')}`);G.ui.hud()}

// ================= 收滿一個水域 =================
export const prog=w=>{const L=Object.keys(FI).filter(k=>FI[k][w]>0);return[L.filter(hv).length,L.length]};
export function full(id,q){for(const w in WB){if(id&&!(FI[id][w]>0)||G.M.wb?.[w])continue;const[a,b]=prog(w);if(a<b)continue;(G.M.wb||(G.M.wb={}))[w]=1;g.saveMeta();if(!q)setTimeout(()=>{G.ui.banner('收滿'+WB[w][2],`拿到「${WB[w][1]}」，永遠用不完`,true);sfx('win',.8)},1800)}}
export const waterRow=({icon})=>`<h3>收滿水域的獎勵</h3><p>把一個水域的魚全部釣過一次，就送一種只能在那裡用、永遠用不完的餌。</p>${Object.keys(WB).map(w=>{const[a,b]=prog(w),d=G.M.wb?.[w];return `<div class="row ${d?'':'dim'}">${icon(WB[w][0])}<div><b>${WB[w][2]}　${a}/${b}</b><small>${d?`拿到「${WB[w][1]}」了。稀有和傳說的魚多三倍`:`收滿送「${WB[w][1]}」`}</small><u class="pb"><i style="width:${a/b*100}%"></i></u></div></div>`}).join('')}`;

// ================= 釣起來的樣子 =================
const TC={g:[0xffc832,0x5a3c00],w:[0xffffff,0x6a6a66]},MT={};
export function tint(m,v){const c=TC[v];if(!c)return m;m.traverse(o=>{if(!o.isMesh||!o.material)return;const k=v+o.material.uuid;let q=MT[k];if(!q){q=MT[k]=o.material.clone();q.onBeforeCompile=o.material.onBeforeCompile;q.customProgramCacheKey=o.material.customProgramCacheKey;q.color.set(c[0]);q.emissive?.set(c[1])}o.material=q});return m}

// ================= 海鮮大餐：五種不同的魚，大家一起吃 =================
const kinds=()=>{const o={};for(const s of O.srcOf())for(const k in s){if(!(s[k]>0))continue;const b=bs(k);if(!FI[b])continue;if(!o[b]||(ITEMS[k].p||0)<(ITEMS[o[b]].p||0))o[b]=k}return o};
export const feastN=()=>Object.keys(kinds()).length;
const pickF=()=>Object.values(kinds()).sort((a,b)=>(ITEMS[a].p||0)-(ITEMS[b].p||0)).slice(0,5);
export function feastHtml({icon,bt}){const n=feastN(),l=lvl('cook'),L=n>4?pickF():[];return `<div class="row on">${icon('feast')}<div><b>海鮮大餐</b><small>${n>4?'會用掉：'+L.map(k=>ITEMS[k].n).join('、'):`五種不同的魚 <span class="no">${n}/5</span>`}<br><span class="dim">家人和附近的隊友一起吃飽，心情加滿，力量、耐力、好運 3 級，一整天</span>${l<2?'・<span class="no">烹飪 2 級</span>':''}</small></div>${bt('feas','開飯',{d:n<5||l<2})}</div>`}
export function feast(){if(feastN()<5||lvl('cook')<2)return;const L=pickF();G.ui.close();g.busy(6,'煮海鮮大餐',()=>{if(L.some(k=>!(O.exact(k)>0)))return say('食材不夠了',1);const r=L.some(k=>rarOf(bs(k))>3)?1:0;for(const k of L)O.payX(k);gain('cook',45);sfx('pot',1);sfx('win',.5);const d={x:+G.P.x.toFixed(1),z:+G.P.z.toFixed(1),r,n:L.map(k=>ITEMS[k].n).join('、')};RX.fey(d);tell('fey',d);ask('fef',{});g.tickMin(40);G.ui.hud()},{anim:'Interact'})}
RX.fey=d=>{const S=G.S,P=G.P;if(!S||P.dead||Math.hypot(P.x-d.x,P.z-d.z)>60)return;S.food=Math.min(100,S.food+65);S.water=Math.min(100,S.water+25);S.mood=100;S.en=Math.min(100,S.en+30);g.heal?.(25);const l=3+(d.r?1:0);Ck.eat({ef:[['str',l],['sta',l],['luk',l]],h:24});G.ui.banner('海鮮大餐',d.n,false);sfx('eat',.8);G.ui.hud()};
RX.fef=()=>{const F=G.S.fam||{};for(const k in F){const p=F[k];if(p&&p.st!='out'){p.fd=100;p.md=Math.min(100,(p.md||50)+22)}}};
// 河豚：沒處理好會中毒。回傳 true 表示中毒了
export function fugu(){const S=G.S;if(Math.random()<fuguP(lvl('cook'))){say('舌頭有一點點麻……這是這輩子吃過最好吃的東西');sfx('ok2',.7);return false}S.hp=Math.max(1,S.hp-38);S.st=0;S.mood=Math.max(0,S.mood-25);S.pain=0;sfx('hurt',.7);X.shake=.4;say('嘴巴開始發麻，喘不過氣……毒沒有去乾淨！',1);return true}
