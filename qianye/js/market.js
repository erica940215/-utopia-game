// 末日夜市：和廢車場的人交情夠好，他們隔幾天就會辦一次。打氣球、套圈圈、撈金魚、吃烤香腸。
// 燈光和音樂會引來殭屍，中間要一起擋一波
import {A,T,U,prop} from './assets.js';
import {X,fx,puff,isPhone} from './gfx.js';
import {G,rn,pick,clamp,gain,lvl,people,nearP,Zombie} from './actors.js';
import {AO,TN,Gd,UZ} from './town.js';
import {ITEMS} from './data.js';
import * as O from './ops.js';
import * as g from './game.js';
import * as L from './life.js';
import * as C from './cars.js';
import {A0 as Rv} from './rival.js';
import * as Ci from './cinema.js';
import * as Mn from './mini.js';
import {ask,tell,RX,v7} from './bus.js';
import {sfx,loop} from './sfx.js';
const PI=Math.PI,say=(t,b)=>G.say(t,b);
export const C0={x:484,z:482.6},NEED=35,TV=12;
// S.v7.nm = {nd 下一次在哪一天, on 正在辦, w 0 還沒來 1 正在擋 2 擋完了, wt 幾分的時候來, a 上次哪一天, n 辦過幾次, sd 這次的獎品種子}
const st=()=>{const v=v7();return v.nm||(v.nm={nd:0,on:0,w:0,wt:0,a:0,n:0,sd:0})};
export const info=()=>st();
export const on=()=>!!G.S?.v7?.nm?.on;
G.hooks.nmDay=()=>today();
export const today=()=>{const m=G.S?.v7?.nm;return!!m&&(m.on||m.nd===G.S.day)&&ok()};
export const far=(x,z)=>Math.hypot(x-C0.x,z-C0.z);
export const ok=()=>{const r=Rv.st();return!!r&&Rv.here()&&!Rv.hostile()&&(r.rep>=NEED||!!r.al)&&Rv.alive().length>=4};
const hord=d=>(G.S.hordes||[]).some(h=>h.day==d&&!h.done);

// ---- 攤子的位置。r 是攤子面對的方向
export const SL=[{k:'d',m:'nm_st5',x:472.1,z:478.3,r:0,n:'飲料攤',s:'珍珠奶茶・汽水'},{k:'b',m:'nm_st1',x:480.9,z:478.3,r:0,n:'打氣球',s:'打氣球'},{k:'r',m:'nm_st2',x:487.7,z:478.3,r:0,n:'套圈圈',s:'套圈圈'},{k:'p',m:'nm_st6',x:495.8,z:478.3,r:0,n:'兌獎處',s:'換代幣・換獎品'},{k:'f',m:'nm_st4',x:481.2,z:486.9,r:PI,n:'烤香腸',s:'烤香腸・臭豆腐'},{k:'g',m:'nm_st3',x:486.2,z:486.9,r:PI,n:'撈金魚',s:'撈金魚'}];
const TB=[[490.8,487.2],[494.2,488.6],[493.7,484.9]],AR=[472.35,491.2],PO=[[470,481],[479,481],[485.4,481],[493.4,481],[498.1,481],[471,485],[478.9,485],[483.7,485],[488.6,485.2],[497.2,485.2]],LN=[[0,5],[5,1],[1,6],[6,2],[1,7],[7,2],[2,8],[8,3],[3,9],[9,4]],LL=[[0,1],[1,2],[2,3],[3,4]];
const at=(s,x,z)=>{const c=Math.cos(s.r),n=Math.sin(s.r);return[s.x+x*c+z*n,s.z+z*c-x*n]};
// 誰顧哪一攤。原本的人不在了就由別人頂上
export const vend=()=>{const A_=Rv.alive(),o={},use=new Set(),W={p:[1,0,7],b:[4,5,6],r:[5,4,7],f:[6,7,4],g:[7,6,5]};for(const k of'pbrfg'){const i=[...W[k],...A_].find(i=>A_.includes(i)&&!use.has(i)&&i!=3);if(i!=null){use.add(i);o[k]=i}}return o};
let VD=null;
// 隨機小鎮：攤位跟著廢車場搬
const X_=v=>v+AO.y.x,Z_=v=>v+AO.y.z;let O_={x:0,z:0};
export function lay(){const dx=AO.y.x-O_.x,dz=AO.y.z-O_.z;O_={...AO.y};C0.x+=dx;C0.z+=dz;for(const s of SL){s.x+=dx;s.z+=dz}for(const A_ of[TB,PO,WP,[AR]])for(const p of A_){p[0]+=dx;p[1]+=dz}}
const WP=[[474.6,482.6],[479.2,483.7],[484.1,481.7],[488.6,483.5],[492.4,481.9],[472.4,488.7],[483.7,488.9],[490.4,484.4]];
G.hooks.nmJob=r=>{if(!on())return null;if(G.S.v7.nm.w==1){if(r.i==3)return null;const p=WP[(r.i*3+(r.wq=(r.wq||0)+1))%WP.length];return{x:p[0]+rn(-.6,.6),z:p[1]+rn(-.5,.5),ry:rn(0,6.28),lo:'Idle_Loop',t:rn(5,10),arm:1}}const V=VD||(VD=vend()),k=Object.keys(V).find(k=>V[k]===r.i);if(k){const s=SL.find(s=>s.k==k),[x,z]=k=='r'?at(s,-1.92,.95):at(s,rn(-.5,.5),k=='g'?-.86:-.12);return{x,z,ry:s.r+rn(-.3,.3),lo:pick(['Idle_Loop','Idle_Talking_Loop','Idle_FoldArms_Loop']),t:rn(14,30),nm:1,...(k=='f'?{up:'Interact',snd:'pot'}:{})}}
 if(r.i==3)return null;if(r.i==2)return{x:X_(470.6)+rn(-.3,.3),z:Z_(493.4),ry:rn(-.4,.4),lo:'Idle_FoldArms_Loop',t:rn(14,26),arm:1};const t=pick(TB),a=rn(0,6.28);const x=t[0]+Math.sin(a)*1.05,z=t[1]+Math.cos(a)*1.05;return{x,z,ry:Math.atan2(t[0]-x,t[1]-z),lo:pick(['Idle_Talking_Loop','Idle_Loop','Idle_TalkingPhone_Loop']),t:rn(8,18)}};
G.hooks.nmSpots=()=>{if(!on())return null;const w=G.S.v7.nm.w==1;if(w)return[[474.6,499.6,-2],[478,496.8,1],[480.4,500.4,-1.6],[475.6,498,.6]].map(([x,z,a])=>[X_(x),Z_(z),a]);const o=[];for(const[x,z]of TB)for(const a of[.4,2.5,4.4])o.push([x+Math.sin(a)*1.12,z+Math.cos(a)*1.12,a+PI]);for(const s of SL)for(const k of[-.8,.9]){const[x,z]=at(s,k,1.75);o.push([x,z,s.r+PI])}return o};
const shift=()=>{VD=null;for(const r of Rv.R.values())if(r.md=='camp'&&!r.dead){r.act=null;r.path=null;r.t=rn(0,3)}};

// ---- 什麼時候辦（只有房主）
export function hour(h){if(!G.auth||!g.live())return;const S=G.S,m=st();if(m.on&&!(h>=18&&h<23))return end();
 if(h==6){if(!ok())return;if(!m.nd||m.nd<S.day)m.nd=m.n?Math.max(S.day,m.a+4+(Math.random()*2|0)):S.day;while(hord(m.nd))m.nd++;if(m.nd==S.day){m.sd=Math.random()*1e6|0;g.wsay('廢車場的人說，今晚六點到十一點辦夜市');S.log.push([S.day,'廢車場今晚辦夜市。']);G.hooks.nw?.('nmk',{})}}
 if(h==17&&m.nd==S.day&&ok())g.wsay('夜市再一個小時就開始了，地點在廢車場');
 if(h==18&&m.nd==S.day&&ok()&&!G.atk)start()}
export function start(){const S=G.S,m=st();m.on=1;m.w=0;m.a=S.day;m.n=(m.n||0)+1;m.wt=S.min+rn(125,185);if(!m.sd)m.sd=Math.random()*1e6|0;park();shift();tell('nm',{t:'on'});begin()}
function begin(){VD=null;const d=far(G.P.x,G.P.z);if(d<150)G.ui.banner('末日夜市開張','帶東西去兌獎處換代幣，玩到晚上十一點');else say('廢車場那邊亮起來了，夜市開始了')}
function end(q){const S=G.S,m=st();m.on=0;m.w=0;m.nd=0;m.sd=0;shift();if(!q){tell('nm',{t:'end'});closed()}}
function closed(){VD=null;Mn.close();if(['nmk','nmf','nmp'].includes(G.ui.now()))G.ui.close();if(far(G.P.x,G.P.z)<80)say('夜市收攤了。鐵姐：「過幾天再來」')}
// 擋到攤位的車，先幫忙推到旁邊的空地
function park(){for(const c of G.cars){if(c===G.drv||c.rem||G.mates.some(m=>m.car===c)||c.x<X_(468)||c.x>X_(501)||c.z<Z_(475)||c.z>Z_(493))continue;if(![...SL.map(s=>[s.x,s.z]),[AR[0],Z_(488.5)],...[475,484,492].map(x=>[X_(x),Z_(482.8)]),...TB].some(([x,z])=>{const s=Math.sin(c.r),k=Math.cos(c.r),dx=x-c.x,dz=z-c.z,a=dx*s+dz*k,l=dx*k-dz*s;return Math.abs(l)<c.hw+1.35&&Math.abs(a)<c.hl+1.1}))continue;
  a:for(let z=Z_(472.4);z>Z_(463);z-=2.2)for(let x=X_(457);x<X_(505);x+=2.6){if(G.cars.some(o=>o!==c&&Math.hypot(o.x-x,o.z-z)<4.6))continue;for(const dz of[-2,-1,0,1,2])for(const dx of[-1,0,1])if(Gd.blocked(x+dx,z+dz))continue a;C.park?.(c,false);c.x=x;c.z=z;c.r=0;c.vx=c.vz=0;C.park?.(c,true);C.place(c);break a}}}

// ---- 中間那一波
const HN=[8,12,16,6];
function wave(){const S=G.S,m=st(),D=[[449,515],[481,456],[471,521],[522,484]].map(([x,z])=>[X_(x),Z_(z)]).sort(()=>Math.random()-.5).slice(0,S.day>8?3:2),np=people().filter(p=>!p.dead&&far(p.x,p.z)<60).length;let n=Math.round((HN[S.diff]+Math.min(8,S.day*.35))*(1+.35*Math.max(0,np-1)));const room=Math.max(6,(isPhone?26:38)-G.Z.length);n=Math.min(n,room);m.w=1;m.wn=n;m.wk=0;m.we=S.min+190;wl=true;
 for(let i=0;i<n;i++){const d=D[i%D.length],p=L.spot(d[0],d[1],0,9,true)||d,r=Math.random(),t=r<.62?'walker':r<.8?'crawler':r<.95||S.day<9?'runner':S.day>13&&r>.985?'brute':'armor';const z=Zombie.get(t,p[0],p[1],{mode:2,hunt:1});z.nm=1;z.lost=-60;G.Z.push(z)}
 for(const r of Rv.R.values())if(r.md=='camp'){r.act=null;r.path=null;r.t=0}tell('nm',{t:'wv',n});alarm(n)}
function alarm(n){Mn.close();if(['nmk','nmf','nmp'].includes(G.ui.now()))G.ui.close();if(far(G.P.x,G.P.z)>90)return;G.ui.banner('燈光和音樂把牠們引來了',`大約 ${n} 隻，和攤子的人一起擋下來`,true);sfx('siren',.55);const v=[...Rv.R.values()].find(r=>r.i==0&&!r.dead)||[...Rv.R.values()][0];v?.say2?.('客人往中間站！會打的跟我來！')}
function won(ex){const S=G.S,m=st();m.w=2;Rv.bump?.(6);m.sh=S.min;for(const r of Rv.R.values())if(r.md=='camp'){r.act=null;r.path=null;r.t=rn(0,2)}S.log.push([S.day,`在廢車場夜市擋下 ${m.wn} 隻殭屍。`]);G.hooks.nw?.('nmw',{k:m.wn});tell('nm',{t:'win',n:m.wn});prize(m.wn)}
function prize(n){if(far(G.P.x,G.P.z)>90||G.P.dead)return;const k=4+Math.round(n/4);O.give('ntok',k);G.ui.banner('擋下來了！',`夜市繼續。鐵姐多塞給你 ${k} 枚代幣`);sfx('win',.8);G.S.mood=Math.min(100,G.S.mood+8);fwT=.6;fwN=isPhone?9:14}
RX.nm=(d,M)=>{if(d.t=='on')begin();else if(d.t=='end')closed();else if(d.t=='wv')alarm(d.n);else if(d.t=='win')prize(d.n)};
let wT=0,wl=false;
function host(dt){const S=G.S,m=st();if(!m.on)return;if((wT-=dt)>0)return;wT=.6;if(!ok())return end();const nr=people().some(p=>!p.dead&&far(p.x,p.z)<62);
 if(!m.w&&S.min>=m.wt){if(!nr)return void(m.wt=S.min+12);if(S.min%1440>1350){m.w=2;return}wave()}
 else if(m.w==1){if(!wl){m.w=2;return}const L_=G.Z.filter(z=>z.nm&&!z.dead);m.wk=m.wn-L_.length;if(!L_.length)return won();if(!nr&&S.min>m.we-120){for(const z of L_){z.nm=0;z.hunt=0}m.w=2;return}for(const z of L_){if(far(z.x,z.z)>95||S.min>m.we){z.nm=0;continue}if(z.mode!=2){const p=nearP(z.x,z.z);z.wake(far(z.x,z.z)>9?C0.x+rn(-6,6):p.x,far(z.x,z.z)>9?C0.z+rn(-2,2):p.z,20)}}}}

// ---- 代幣、獎品
export const tok=()=>G.S.inv.ntok||0;
const pay=n=>{if(!O.has('ntok',n)&&tok()<n){say(`代幣不夠，要 ${n} 枚`,1);sfx('err',.5);return false}O.pay({ntok:n});sfx('coin',.8);G.ui.hud();return true};
// 拿東西換：[代號, 幾個, 換幾枚]
export function offers(){const M=Rv.mine(),o=[];for(const k in M){if(k=='ntok'||k=='cureS'||/^pz_/.test(k))continue;const v=Rv.buy(k);if(!(v>0))continue;const n=v>=TV?1:Math.ceil(TV/v);if(M[k]<n)continue;const t=Math.floor(n*v/TV+.001);if(t>0)o.push([k,n,t,M[k]])}return o.sort((a,b)=>b[2]/b[1]-a[2]/a[1]).slice(0,48)}
export function swap(k){const o=offers().find(o=>o[0]==k);if(!o)return;Rv.payK(k,o[1]);O.give('ntok',o[2]);sfx('coin',.8);const r=Rv.st();if(G.auth&&r)r.st[k]=(r.st[k]||0)+Math.ceil(o[1]*.5)}
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const PZ=[['s_grape',1,3],['s_pine',2,4],['s_teat',2,4],['s_mango',1,4],['s_shroom',2,3],['aid',1,6],['antib',1,6],['saline',1,4],['fuel',1,3],['parts',2,4],['engine',1,5],['a9',24,3],['a12',10,3],['a556',14,4],['lockpick',1,5],['m_red',1,20],['m_ext',1,15],['m_lamp',1,12],['m_grip',1,13],['cp_net',1,8],['dgl',1,5],['nvg',1,34],['tbox',1,10],['saddle',1,10],['honey',3,4],['gren',1,7],['smokeb',1,5],['wine',2,4],['vsam',1,5],['alcohol',3,4]];
export function goods(){const m=st(),r=rng(m.sd||1),L_=PZ.filter(p=>ITEMS[p[0]]).map(p=>[r(),p]).sort((a,b)=>a[0]-b[0]).slice(0,8).map(p=>p[1]);const own=S_=>G.S.v7?.cin?.r||[0],rl=[1,2,3,4,5].filter(i=>!own().includes(i-1)&&!(G.S.inv['reel'+i]>0));return[['pz_lant',1,6],['pz_bear',1,8],['pz_tank',1,12],...(rl.length?[['reel'+rl[(r()*rl.length)|0],1,6]]:[]),...L_]}
export function take(i){const p=goods()[+i],q=me();if(!p||q.b[i])return;if(!pay(p[2]))return;q.b[i]=1;O.give(p[0],p[1]);say(`換到 ${ITEMS[p[0]].n}${p[1]>1?' ×'+p[1]:''}`);sfx('ok2',.6)}
// 自己買過什麼、第一次來過沒有（每個人分開記）
const me=()=>{const S=G.S,a=st().a;if(!S.nmk)S.nmk={a,b:{},f:0};if(S.nmk.a!==a){S.nmk.a=a;S.nmk.b={}}return S.nmk};
export const sold=i=>!!me().b[i];
export const FOOD={f:[['gsaus',1],['dsaus',2],['stofu',2],['popch',2],['gcorn',1],['tangh',1],['wcake',1],['frys',1]],d:[['boba',2],['mice',2],['soda',1],['coffee',1],['beer',1],['energy',2]]};
export function order(k,i,eat){const p=FOOD[k]?.[i];if(!p||!pay(p[1]))return;O.give(p[0]);sfx('pot',.5);if(eat)g.useItem(p[0]);else say(`${ITEMS[p[0]].n}放進背包了`)}
// 打氣球、撈金魚結束後挑一樣獎品
const TR=[[['candy',2],['popc',1],['soda',1],['nails',12],['tape',1],['lure',1],['cookie',2]],[['parts',1],['smokes',2],['energy',2],['aid',1],['flare',1],['s_sunf',2],['s_grape',1],['a9',15],['dogfd',2],['wool',2],['rope',2],['tangh',2]],[['pz_bear',1],['pz_lant',1],['antib',1],['smokeb',1],['m_fast',1],['fuel',2],['a556',16],['lockpick',1],['saline',2]],[['m_red',1],['m_ext',1],['m_stk',1],['gren',2],['nvg',1],['tbox',1],['medk',1]]];
export const tier=sc=>sc>=16?3:sc>=11?2:sc>=6?1:0;
const three=t=>{const o=[],L_=TR[t].filter(p=>ITEMS[p[0]]);while(o.length<3&&L_.length)o.push(L_.splice(Math.random()*L_.length|0,1)[0]);return o};
const ringSet=()=>{const m=st(),r=rng((m.sd||1)+7),pk=(L_,n)=>L_.filter(k=>ITEMS[k]).map(k=>[r(),k]).sort((a,b)=>a[0]-b[0]).slice(0,n).map(p=>p[1]);return[...pk(['m_red','pz_bear','m_ext','antib','nvg','binoc','wine','watch','gren'],4),...pk(['aid','parts','lure','smokes','flare','repk','honey','s_grape','s_mango','pz_lant'],4),...pk(['candy','choco','soda','cookie','tape','bandage','novel','popc','wire','beer'],4)]};
export function play(k){const c={b:2,r:3,g:2}[k];if(!on()||!pay(c))return;
 if(k=='b')Mn.open('balloon',{done:r=>{if(!r)return;if(r.sc<3){O.give('candy');say(`${r.sc} 分。老闆還是給你一根糖果棒`);return}const t=r.all?3:tier(r.sc);if(t>1)G.hooks.nw?.('nmb',{n:r.sc});G.ui.open('nmp',{t:`${r.sc} 分！挑一樣帶走`,o:three(t)})}});
 else if(k=='r')Mn.open('ring',{items:ringSet(),done:r=>{if(!r)return;if(!r.got.length){O.give('candy');say('一個都沒套中。拿到一根安慰用的糖果棒');return}const n={};for(const q of r.got)n[q]=(n[q]||0)+1;for(const q in n)O.give(q,n[q]);say('帶走 '+Object.entries(n).map(([q,c])=>ITEMS[q].n+(c>1?' ×'+c:'')).join('、'));sfx('win',.5);G.ui.hud()}});
 else Mn.open('gold',{done:r=>{if(!r)return;if(!r.n){O.give('candy');say('紙網破了，老闆給你一根糖果棒');return}O.give('f_gld',r.n);say(`撈到 ${r.n} 隻金魚。家裡擺個魚缸就能養`);sfx('win',.5);if(r.n>=4)O.give('pz_lant');G.ui.hud()}})}
export function pick3(i){const a=G.nmPk;const p=a?.o?.[i];if(!p)return;G.nmPk=null;O.give(p[0],p[1]);say(`${ITEMS[p[0]].n}${p[1]>1?' ×'+p[1]:''} 是你的了`);sfx('ok2',.7);G.ui.hud()}

// ---- 靠近攤子
const LINE={b:['射破越多，獎品越大','別站那麼近，鏢會彈'],r:['後面那排比較難，套中就是你的','手要穩，心要靜'],g:['慢慢來，水裡的紙撐不久','黑的那隻最重'],f:['剛烤好，小心燙','大蒜自己拿'],d:['自己倒，代幣丟桶子裡'],p:['先換代幣，再去玩','東西放桌上，我看看值幾枚']};
export function acts(add){if(!on())return;const P=G.P,m=st();if(P.car||far(P.x,P.z)>30)return;for(const s of SL){const[x,z]=at(s,clamp((P.x-s.x)*Math.cos(s.r)-(P.z-s.z)*Math.sin(s.r),-1.3,1.3),1.5),d=Math.hypot(P.x-x,P.z-z);if(d>1.55)continue;add(d*.5,x,z,-.05,()=>{const o=m.w==1?'先把外面的殭屍擋下來':null,Q=[],q=(n,f,b)=>Q.push({n,do:f,off:o||b||null});const V=VD||(VD=vend()),v=Rv.R.get(V[s.k]);const hi=()=>{if(v&&!v.dead){v.turn=null;v.say2?.(pick(LINE[s.k]))}};
  if(s.k=='b')q('射飛鏢（2 枚代幣）',()=>{hi();play('b')},tok()<2?'代幣不夠':null);else if(s.k=='r')q('套圈圈（3 枚代幣）',()=>{hi();play('r')},tok()<3?'代幣不夠':null);else if(s.k=='g')q('撈金魚（2 枚代幣）',()=>{hi();play('g')},tok()<2?'代幣不夠':null);else if(s.k=='p')q('換代幣、換獎品',()=>{hi();G.ui.open('nmk',{t:'換代幣'})});else q('買東西吃',()=>{hi();G.ui.open('nmf',{k:s.k})});
  if(s.k!='p'&&s.k!='f'&&s.k!='d'&&tok()<3)Q.push({n:'怎麼換代幣',do:()=>say('拿用不到的東西，去紫色棚子的兌獎處換'),off:null});return{x,z,y:1.5,n:s.n+(tok()?`・你有 ${tok()} 枚代幣`:''),acts:Q}})}}

// ---- 場景
let V=null;const M4=new T.Matrix4(),Q4=new T.Quaternion(),E_=new T.Euler();
function build(){const r=new T.Group();X.scene.add(r);const c=[],put=(m,x,z,ry=0,s=1,y=0)=>{const o=prop(m);o.position.set(x,y,z);o.rotation.y=ry;o.scale.setScalar(s);o.castShadow=o.receiveShadow=true;r.add(o);return o};
 const sol=(s,x,z,hw,hd,o)=>{const[a,b]=at(s,x,z);if(!G.cars.some(q=>Math.hypot(q.x-a,q.z-b)<1.2))c.push(Gd.solid(a,b,hw,hd,o||{}))};
 for(const s of SL){put(s.m,s.x,s.z,s.r);if(s.k=='r')sol(s,0,-.08,1.48,.82);else if(s.k=='g')sol(s,0,.22,1.32,.62);else{sol(s,0,.66,1.55,.32,{see:1});if(s.k!='f'&&s.k!='d')sol(s,0,-.84,1.48,.12,{see:1})}const q=Ci.sign(s.s,s.s.length*.36+.5,.5,{b:'#8f2a20',r:'#1f4f78',g:'#1d6a86',f:'#a8481c',d:'#25603f',p:'#5a2a7a'}[s.k],'#fff2c8',{e:.75}),[x,z]=at(s,0,1.5);q.position.set(x,2.86,z);q.rotation.y=s.r;r.add(q);const q2=q.clone();q2.rotation.y=s.r+PI;q2.position.x-=Math.sin(s.r)*.02;q2.position.z-=Math.cos(s.r)*.02;r.add(q2)}
 put('nm_arch',AR[0],AR[1]);for(const s of[-1,1])if(!Gd.blocked(AR[0]+s*2.3,AR[1]))c.push(Gd.solid(AR[0]+s*2.3,AR[1],.28,.28,{see:1}));const a=Ci.sign('末 日 夜 市',3.9,.7,'#8f1f16','#ffe39a',{e:.9});a.position.set(AR[0],3.32,AR[1]+.2);r.add(a);const a2=a.clone();a2.rotation.y=PI;a2.position.z=AR[1]-.2;r.add(a2);
 for(const[x,z]of TB){if(Gd.blocked(x,z))continue;put('nm_tbl',x,z,x);c.push(Gd.solid(x,z,.42,.42,{see:1}));for(let i=0;i<4;i++){const a=i*1.571+x;put('nm_stl',x+Math.sin(a)*.82,z+Math.cos(a)*.82,a)}}for(const[x,z]of PO){if(Gd.blocked(x,z))continue;put('cin_pst',x,z);c.push(Gd.solid(x,z,.1,.1,{see:1}))}
 if(!Gd.blocked(X_(499.4),Z_(482.8))){put('cin_big',X_(499.4),Z_(482.8),-PI/2,.8);c.push(Gd.solid(X_(499.4),Z_(482.8),.42,.5,{see:1}))}
 // 燈泡串和燈籠
 const N=[],W=[],GN=[];const line=(p,q,h,sg,n,o)=>{const a=PO[p],b=PO[q];for(let i=0;i<n;i++){const u=(i+.5)/n;o.push([a[0]+(b[0]-a[0])*u,h-Math.sin(u*PI)*sg,a[1]+(b[1]-a[1])*u,i])}for(let i=0;i<9;i++)for(const u of[i/9,(i+1)/9])W.push(a[0]+(b[0]-a[0])*u,h-Math.sin(u*PI)*sg+.02,a[1]+(b[1]-a[1])*u)};for(const[p,q]of LN)line(p,q,3.36,.35,6,N);for(const[p,q]of LL)line(p,q,3.38,.42,4,GN);
 const bl=new T.InstancedMesh(A.geo.cin_blb,A.mats.prop,N.length);N.forEach((p,i)=>bl.setMatrixAt(i,M4.makeTranslation(p[0],p[1],p[2])));bl.frustumCulled=false;const BC=[0xffffff,0xffb0a0,0xa8e8ff,0xffe08a,0xc8ffb0].map(v=>new T.Color(v));N.forEach((p,i)=>bl.setColorAt(i,BC[i%5]));r.add(bl);const ln=new T.InstancedMesh(A.geo.nm_lan,A.mats.prop,GN.length);ln.frustumCulled=false;ln.castShadow=false;r.add(ln);const wg=new T.BufferGeometry();wg.setAttribute('position',new T.BufferAttribute(new Float32Array(W),3));r.add(new T.LineSegments(wg,new T.LineBasicMaterial({color:0x1c1b18})));
 const lm=[[X_(472.2),2.5,Z_(481.2),0xffd9a0,30,9],[X_(481),2.7,Z_(482.6),0xffc890,44,11],[X_(487.4),2.7,Z_(482.8),0xffd0a0,44,11],[X_(495.6),2.6,Z_(482),0xffc0e0,34,10],[AR[0],3,AR[1]+1.4,0xff8a5a,30,9],[X_(492.6),2.6,Z_(487.2),0xffd9a0,26,9]].map(([x,y,z,c,i,r])=>({x,y,z,i,r,c,always:1,core:1,on:true}));G.lamps.push(...lm);G.navT=0;return{r,c,L:lm,ln,GN,bl}}
function kill(){if(!V)return;for(const l of V.L){const i=G.lamps.indexOf(l);if(i>=0)G.lamps.splice(i,1)}for(const c of V.c)Gd.unsolid(c);V.r.traverse(o=>{if(o.material?.map){o.material.map.dispose();o.material.dispose()}});V.r.removeFromParent();V=null;G.navT=0}
export function clear(){kill();VD=null;loop('m_mkt',0);fwN=0;FW_.length=0;G.nmPk=null}
// 煙火
let fwT=0,fwN=0,smT=0;const FW_=[],FC=[0xff5a4a,0xffd24a,0x5ad0ff,0x8aff7a,0xff8ae0,0xffffff];
function fire(dt){if(fwN>0&&(fwT-=dt)<0){fwN--;fwT=rn(.35,1);FW_.push({x:C0.x+rn(-14,14),y:3,z:C0.z-rn(4,16),vy:rn(15,19),t:rn(.75,1),c:pick(FC)});sfx('whis',.12,2.2)}for(let i=FW_.length-1;i>=0;i--){const f=FW_[i];f.t-=dt;f.y+=f.vy*dt;f.vy-=9*dt;puff(f.x,f.y,f.z,{c:0xffe0a0,a:.8,s0:.22,s1:.04,life:.35,add:true});if(f.t<0){FW_.splice(i,1);const n=isPhone?26:44,c2=pick(FC);for(let j=0;j<n;j++){const a=rn(0,6.28),b=Math.acos(rn(-1,1)),v=rn(6,8.4);puff(f.x,f.y,f.z,{vx:Math.sin(b)*Math.cos(a)*v,vy:Math.cos(b)*v,vz:Math.sin(b)*Math.sin(a)*v,c:j%3?f.c:c2,a:1,s0:.42,s1:.05,life:rn(.9,1.5),g:-2.4,drag:1.6,add:true})}sfx('boom2',.16,1.9);G.flA={x:f.x,z:f.z}}}}
let lT=0;
export function tick(dt){const S=G.S,P=G.P;if(!S||G.title)return;if(G.auth&&g.live())host(dt);const m=S.v7?.nm,o=!!m?.on;G.nmW=o&&m.w==1;const d=far(P.x,P.z),near=o&&d<112&&!G.un;if(fwN>0||FW_.length)fire(dt);
 if(!G.fmk)loop('m_mkt',near&&d<72?(m.w==1?.12:.42)*(1-d/72)**1.4:0,m?.w==1?.86:1);if(!near){if(V&&(!o||d>124||G.un))kill();if(!near)return}if(!V)V=build();
 if(!isPhone||G.tick%2==0){const t=U.time.value;for(let i=0;i<V.GN.length;i++){const p=V.GN[i];E_.set(Math.sin(t*1.1+i)*.07,0,Math.sin(t*.9+i*1.7)*.09);M4.compose(new T.Vector3(p[0],p[1],p[2]),Q4.setFromEuler(E_),new T.Vector3(1,1,1));V.ln.setMatrixAt(i,M4)}V.ln.instanceMatrix.needsUpdate=true}
 if(d<26&&!P.dead)S.mood=Math.min(100,S.mood+dt*.1);if((smT-=dt)<0&&d<34){smT=.22;puff(X_(480.5)+rn(-.5,.5),1.35,Z_(486.3),{vx:.15,vy:rn(.5,1),c:0xd8d0c4,a:.18,s0:.2,s1:.9,life:1.8})}
 if(d<22&&!me().f){me().f=1;O.give('ntok',6);setTimeout(()=>{if(G.S===S)say('第一次來夜市。鐵姐塞給你 6 枚代幣')},1200);sfx('coin',.8)}
 if((lT-=dt)<0&&G.auth&&d<20&&m.w!=1){lT=rn(9,17);const V_=VD||(VD=vend()),ks=Object.keys(V_),k=pick(ks),r=Rv.R.get(V_[k]);if(r&&!r.dead&&!r.path&&r.far<13)r.say2?.(pick(LINE[k]))}}
export const dbg=()=>({V,st,start,end,wave,won,host});
