// 品質與自由料理：種的、釣的、養的都有機會出優質和極品；挑幾樣食材下鍋，效果看食材，強弱看品質
import {G,lvl,gain,clamp,bf,gset} from './actors.js';
import {ITEMS,ING,BF,QB,QN,bfTxt} from './data.js';
import * as O from './ops.js';
import * as g from './game.js';
import * as Mn from './mini.js';
import {sfx} from './sfx.js';
export const on=()=>!!G.S?.lq;
// ---- 品質。p 是優質以上的機率，其中約四分之一是極品
export function roll(p){if(!on()||p<=0)return 0;p=clamp(p*(1+.25*bf('luk')),0,.88);const r=Math.random();return r<p*.24?2:r<p?1:0}
export const qk=(k,q)=>q&&QB.has(k)?k+'_'+q:k;
// n 個一個一個抽，加進 o
export function rolls(o,k,n,p){for(let i=0;i<n;i++){const j=qk(k,roll(p));o[j]=(o[j]||0)+1}return o}
export const list=o=>Object.entries(o).sort((a,b)=>(ITEMS[b[0]].ql||0)-(ITEMS[a[0]].ql||0)).map(([k,n])=>`${ITEMS[k].n} ×${n}`).join('、');
export const best=o=>Math.max(0,...Object.keys(o).map(k=>ITEMS[k].ql||0));

// ---- 自由料理
const LT=[.9,2.2,3.8,5.6,8],QM=[1,1.6,2.3],CF={wheat:7,flour:12,butter:8,can:12,canred:9,jam:7,cheese:9,pickle:6},RK={m:0,f:1,v:2,u:3,g:4,d:5,e:-1,r:7,s:8};
const lv=p=>{let n=0;for(const t of LT)if(p>=t)n++;return n};
export const base=k=>ITEMS[k]?.base||k;
const cl3=()=>lvl('cook')>=3;
export const can=k=>!!ING[base(k)];
export const trait=k=>{const i=ING[base(k)];return i?BF[i[0]][0]:''};
// 旁邊能拿來煮的食材
export function stock(){const o={};for(const s of G.src||(G.src=O.sources()))for(const k in s)if(s[k]>0&&can(k))o[k]=(o[k]||0)+s[k];return o}
export function plan(L,w){if(!L.length)return null;const P={},B=[],cl=lvl('cook');let food=0,water=0,q=0;const br=L.some(k=>base(k)=='stk')?1.45:1;for(const k of L){const it=ITEMS[k],b=base(k),[t,p]=ING[b],f=QM[it.ql||0]*(b=='stk'?1:br);P[t]=(P[t]||0)+p*f*(1+.04*cl);food+=(CF[b]||it.food||4)*(CF[b]&&it.ql?1.3:1);water+=it.water||0;q+=it.ql||0;if(!B.includes(b))B.push(b)}
 const n=L.length,sv=n>2?2:1,av=q/n,Q=av>=1.5?2:av>=.6?1:0;const r5=(v,a,b)=>clamp(Math.round(v/5)*5,a,b);
 const ef=Object.entries(P).map(([k,p])=>[k,lv(p),p]).filter(e=>e[1]).sort((a,b)=>b[1]-a[1]||b[2]-a[2]).slice(0,2);
 const gs=new Set(B.map(b=>ING[b][2])),h=c=>gs.has(c),only=(...c)=>[...gs].every(x=>c.includes(x));
 const t=w?h('d')?'cream':'soup':h('r')?'rice':B.length>1&&h('s')&&(h('m')||h('f'))?'bbq':B.length>1&&B.includes('lettuce')&&only('v','u','d','s')?'salad':h('g')?'pie':only('u','d')&&h('u')?'fruit':only('d')?'cream':h('m')||h('f')?B.length>1&&(h('v')||h('d')||h('e'))?'stew':h('m')?'meat':'fish':h('e')?'egg':h('d')?'stew':'stir';
 // 主料排前面：炒蛋和煎餅把蛋和麵放後面說
 const rk=b=>t=='egg'?ING[b][2]=='e'?-1:RK[ING[b][2]]:ING[b][2]=='e'?2.5:RK[ING[b][2]];const nz=B.filter(b=>!'rs'.includes(ING[b][2])),nm=[...(nz.length?nz:B)].sort((a,b)=>rk(a)-rk(b)||ING[b][1]-ING[a][1]);
 const hr=Math.round(3+B.length+av*2.5+(w?2:0)+cl*.3);
 const key=['d',t,nm[0],nm[1]||'',Q,...[0,1].map(i=>ef[i]?ef[i][0]+ef[i][1]:''),ef.length?hr:0,r5(food*2.6/sv,10,80),r5((water+(w?46:0))/sv,0,60),r5(4+3*B.length+6*av,5,30)].join('.');
 return{key,n:sv,ef,hr,q:Q,t,B}}
const RC=()=>G.M.rc||(G.M.rc=[]);
export const recent=()=>RC();
// 用現有的食材把做過的菜再排一次，先用品質好的
export function refill(r){const s=stock(),L=[];for(const b of r.s){const k=[b+'_2',b+'_1',b].find(k=>s[k]>0);if(!k)return null;s[k]--;L.push(k)}return L}
export const waterK=()=>O.exact('rawater')>0?'rawater':O.exact('water')>0?'water':null;
// 這鍋最多能煮幾次
const wat=()=>O.exact('rawater')+O.exact('water');
export const canN=(L,w)=>{const c={};for(const k of L)c[k]=(c[k]||0)+1;let n=99;for(const k in c)n=Math.min(n,Math.floor(O.exact(k)/c[k]));return w?Math.min(n,wat()):n};
export function make(L,w,m=1,i=0,pf=0){const need={};for(const k of L)need[k]=(need[k]||0)+1;for(const k in need)if(O.exact(k)<need[k])return false;if(w&&!waterK())return false;const p=plan(L,w),nm=ITEMS[p.key].n;if(!i)G.ui.close();
 g.busy((cl3()?1.5:2.6)*(i?.6:1),'煮'+nm+(m>1?`　${i+1}/${m}`:''),()=>{for(const k in need)if(O.exact(k)<need[k])return g.say('食材不夠了',1);if(w){const k=waterK();if(!k)return g.say('沒有水了',1);O.payX(k);O.give('empty')}for(const k in need)O.payX(k,need[k]);const n=p.n+(Math.random()<(lvl('cook')>=10?1:lvl('cook')*.06)?1:0)+(gset('cook')&&Math.random()<.2?1:0);O.give(p.key+(pf?'_p':''),n);const s=L.map(base).sort(),id=s.join()+(w?1:0),R=RC(),i=R.findIndex(r=>r.id==id);if(i>=0)R.splice(i,1);R.unshift({id,s,w:w?1:0});R.length=Math.min(R.length,8);g.saveMeta();gain('cook',7+2*p.B.length+3*p.q);sfx('pot',.8);if(p.q)sfx('ok2',.4);G.hooks.nw?.('cook',{n:nm});g.tickMin(18);G.ui.hud();if(i+1<m&&!g.nearDanger(10)&&make(L,w,m,i+1,pf))return;g.say(`${pf?'煮得剛剛好！':'煮好了 '}${nm}${n>1?' ×'+n:''}${i?`，共 ${i+1} 鍋`:''}`);G.ui.open('cook')},{no:i?()=>g.say(`先停下來。煮好 ${i} 鍋`):null});return true}
// ---- 吃下去：同一種效果取高的，最多三種
export function eat(it){const S=G.S;if(!on()||!it.ef?.length)return;const B=S.bf||(S.bf={});for(const k in B)if(!(B[k][1]>S.min))delete B[k];const t=Math.round(S.min+it.h*60),nw=[];for(const[k,l]of it.ef){const c=B[k];if(c&&c[0]>l)continue;B[k]=[l,c&&c[0]==l?Math.max(c[1],t):t];nw.push(k)}
 const old=Object.keys(B).filter(k=>!nw.includes(k)).sort((a,b)=>B[a][1]-B[b][1]);while(Object.keys(B).length>3&&old.length)delete B[old.shift()];
 g.say(nw.length?`${nw.map(k=>`${BF[k][0]} ${B[k][0]} 級`).join('、')}，持續 ${it.h} 小時`:'身上已經有更強的效果')}
export const active=()=>{const S=G.S,B=S?.lq&&S.bf||{};return Object.keys(B).filter(k=>B[k][1]>S.min&&BF[k]).map(k=>({k,n:BF[k][0],l:B[k][0],m:B[k][1]-S.min,t:bfTxt(k,B[k][0])}))};

// ---- 5.2 顧火候：煮之前玩一下，顧得完美，效果多一級。可以關掉
export const heatOn=()=>G.M.kf!==0;
export const canHeat=k=>{const b=ITEMS[k];return!!b&&b.cat=='食物'&&b.food>0&&!b.raw&&!ING[k]&&!!ITEMS[k+'_p']};
export function heat(k,pot,go){if(!heatOn()||!canHeat(k)||g.nearDanger(14))return go(0);G.ui.close();Mn.open('heat',{k,pot,lv:lvl('cook'),done:r=>go(r?.pf?1:0)})}
