// 5.2 退潮：霧港月牙灣的海水每天退兩次，露出淺灘和海蝕洞。漲潮前沒離開，會被沖回岸上，或困在洞裡
import {A,T,prop} from './assets.js';
import {X,fx,puff,isPhone} from './gfx.js';
import {G,rn,pick,lvl,gain,clamp,angd} from './actors.js';
import {TN,Gd,PX0,inPort} from './town.js';
import {ITEMS} from './data.js';
import {RX,ask,v7} from './bus.js';
import * as O from './ops.js';
import * as g from './game.js';
import * as C from './cars.js';
import * as Wt from './water.js';
import * as Ck from './cook.js';
import {sfx} from './sfx.js';
const say=(t,b)=>G.say(t,b),PI=Math.PI,sn=Math.sin,cs=Math.cos;
// 一天兩次：早上六點到九點半、傍晚五點半到九點（分鐘）
export const LOW=[[360,570],[1050,1260]],RMP=30;
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const md=()=>((G.S?.min||0)%1440+1440)%1440;
export const fAt=m=>{let f=0;for(const[a,b]of LOW)f=Math.max(f,ss(a,a+RMP,m)*(1-ss(b-RMP,b,m)));return f};
export const isOpen=()=>fAt(md())>=.5;
// 還有幾分鐘關、幾分鐘開
export const left=()=>{const m=md();for(const[a,b]of LOW)if(m>=a+RMP/2&&m<b-RMP/2)return b-RMP/2-m;return 0};
export const next=()=>{const m=md();let b=1e9;for(const[a]of LOW){let d=a+RMP/2-m;if(d<0)d+=1440;b=Math.min(b,d)}return b};
const hm=n=>{n=Math.ceil(n);return n>=60?`${n/60|0} 小時${n%60?` ${n%60} 分`:''}`:`${n} 分鐘`};
export const txt=()=>isOpen()?`月牙灣退潮中　還有 ${hm(left())}漲潮`:`月牙灣漲潮中　${hm(next())}後退潮`;
const tid=()=>Math.floor((G.S.min-LOW[0][0])/1440)*2+(md()>=LOW[1][0]||md()<LOW[0][0]?1:0);
// S.v7.td = {k 第幾次退潮, d 已經挖過的}
const st=()=>{const v=v7();return v.td||(v.td={k:-9,d:[]})};
const dug=i=>{const t=G.S?.v7?.td;return!!t&&t.k===tid()&&t.d.includes(i)};
RX.tdd=d=>{const t=st();if(t.k!==d.k){t.k=d.k;t.d=[]}if(!t.d.includes(d.i))t.d=[...t.d,d.i]};

// ---- 海蝕洞：燈塔岬北邊，洞口朝西
export const CV={x:PX0+294,z:445,r:5.1};
const LG=[CV.x+3,CV.z,1.5,2.5]; // 裡面的岩台
const ROCK=[];
export const inCave=(x,z)=>Math.hypot(x-CV.x,z-CV.z)<CV.r;
export const onLedge=(x,z)=>Math.abs(x-LG[0])<LG[2]&&Math.abs(z-LG[1])<LG[3];
Wt.TD.gy=(x,z)=>{if(!inCave(x,z))return null;const b=Wt.bed(x,z),q=Math.max(Math.abs(x-LG[0])-LG[2],Math.abs(z-LG[1])-LG[3]);const f=Math.max(Wt.WL-Wt.TD.y-.3,b);return q<=0?.42:q<1?.42+(f-.42)*q:f};
// 困在洞裡的時候，可以釣洞裡的魚
const CL={id:'cv',k:'deep',n:'海蝕洞裡的水',far:.75};
Wt.TD.cv=(x,z)=>{if(!inCave(x,z))return null;if(isOpen())return{};const a=Math.atan2(CV.x-2.2-x,CV.z-z);return{l:CL,a}};
const BOX=[['cv0',CV.x+3.4,CV.z-1.7,-PI/2+.5],['cv1',CV.x+3.4,CV.z+1.7,-PI/2-.5]];

// 生成霧港之後：清掉擋到的東西，放石頭的碰撞
let FLO=[];
export function gen(){ROCK.length=0;for(const p of TN.props)if(!p.hid&&Math.hypot(p.x-CV.x,p.z-CV.z)<8.6){p.hid=1;const c=p.c||p.soft;if(c){Gd.unsolid(c);p.soft=null;p.c=null}}
 for(let i=0;i<17;i++){const a=-PI/2+.62+i*(2*PI-1.24)/16,r=6.1;ROCK.push(Gd.solid(CV.x+sn(a)*r,CV.z+cs(a)*r,1.15,1.15,{see:1}))}
 /* 岸邊停的漁船、浮標改成自己畫，才會跟著海面上下 */FLO=[];for(const p of TN.props)if(p.sea&&p.y===-.28&&!p.hid){p.hid=1;FLO.push([p.m,p.x,p.z,p.r])}SPT=null}

// ---- 沙灘上能挖的東西：每次退潮位置都不一樣，每台電腦算出來都一樣
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const N=26,KD=['h','h','h','h','h','r','r','o','o','p','p','h','r','o','h','p','h','h','r','h','o','h','p','h','g','g'];
let SPT=null;
export function spots(){const k=tid();if(SPT&&SPT.k===k)return SPT.L;const r=rng(k*7919+(G.S.seed||0)+17),L=[];let c=0;while(L.length<N&&c++<4000){const x=PX0+262+r()*52,z=350+r()*104,d=Wt.sd(Wt.SEA,x,z);if(d<2.2||d>15.5||Wt.bay(x,z)<.97||Math.hypot(x-CV.x,z-CV.z)<9.5||L.some(q=>Math.hypot(q.x-x,q.z-z)<3.2)||FLO.some(f=>Math.hypot(f[1]-x,f[2]-z)<3.6))continue;L.push({i:L.length,t:KD[L.length],x,z,r:r()*6.28})}
 /* 洞裡固定有三塊長滿生蠔的礁石 */for(const[a,q]of[[2.6,3.6],[.5,3.7],[-2.4,3.4]])L.push({i:L.length,t:'o',x:CV.x+sn(a)*q,z:CV.z+cs(a)*q,r:a,cv:1});SPT={k,L};return L}
const TN_={h:['td_hole','有洞在冒泡'],r:['td_razr','鑰匙孔形狀的洞'],o:['td_oyr','長滿生蠔的礁石'],p:['td_pool','水窪'],g:['td_gl','沙裡有東西在發亮']};
const give=(o,x,z)=>{const L={};for(const k in o)if(o[k]>0){O.give(k,o[k]);L[k]=o[k]}say(Object.keys(L).length?'拿到 '+Ck.list(L):'什麼都沒有');sfx('pick',.6);G.ui.hud()};
function dig(s){const S=G.S,sh=O.tool('shovel')||S.weps.some(w=>w.id=='shovel'),k=tid(),f=.05*lvl('fish');const fin=o=>{if(dug(s.i))return say('被別人挖走了',1);ask('tdd',{k,i:s.i});give(o);gain('fish',6);g.tickMin(4);G.hooks.nw?.('tide',{})};const gone=()=>!isOpen()&&!s.cv?(say('水漲上來了',1),1):0;
 if(s.t=='h')g.busy(sh?1.1:2.2,'挖蛤蜊',()=>{if(!gone())fin({clam:2+(Math.random()*3+f|0),...(Math.random()<.1?{star:1}:{})})},{anim:'Fixing_Kneeling',tick:()=>{if(Math.random()<.07)sfx('dig',.35,1.2)}});
 else if(s.t=='r')g.busy(sh?.9:1.6,'挖竹蟶',()=>{if(gone())return;if(Math.random()<(sh?.9:.6)+f)return fin({razr:1+(Math.random()*2.4|0)});ask('tdd',{k,i:s.i});say('縮回去了，挖太慢')},{anim:'Fixing_Kneeling',tick:()=>{if(Math.random()<.09)sfx('dig',.35,1.3)}});
 else if(s.t=='o')g.busy(2.4,'撬生蠔',()=>{if(gone())return;const o={oyst:2+(Math.random()*2.5+f|0)};if(Math.random()<.14){o.pearl=1;G.ui.banner('珍珠！','撬開的時候掉出來的',false);sfx('win',.5)}if(Math.random()<.4)o.kelp=1;fin(o)},{anim:'Interact',tick:()=>{if(Math.random()<.06)sfx('stone',.35,1.3)}});
 else if(s.t=='p')g.busy(1.6,'翻水窪',()=>{if(gone())return;const o={};for(let i=0;i<2+(Math.random()<.5?1:0);i++){const k=pick(['urch','urch','kelp','star','f_shr','f_crb','f_hom','f_shr','kelp','f_oct']);o[k]=(o[k]||0)+1}fin(o)},{anim:'Fixing_Kneeling',tick:()=>{if(Math.random()<.08)sfx('drip',.5)}});
 else g.busy(1.4,'挖出來',()=>{if(gone())return;const r=Math.random();fin(r<.45?{pearl:1}:r<.7?{ring:1}:r<.85?{watch:1}:{bt_glo:3,lure:1})},{anim:'Fixing_Kneeling'})}
// 洞裡的箱子：三天會再有東西
const boxOk=k=>{const d=G.S.flags['cvb_'+k];return d==null||G.S.day-d>=3};
function box(k){const S=G.S;if(boxOk(k)){S.flags['cvb_'+k]=S.day;const o={};for(const[t,m]of k=='cv0'?[['gearf',1.3],['stash',1]]:[['stash',1.3],['guns',.8]]){const r=O.roll(t,'cv'+k+S.day,m);for(const i in r)if(i!='note'&&(ITEMS[i]||i.startsWith('w:')))o[i]=(o[i]||0)+r[i]}if(k=='cv0')o.pearl=(o.pearl||0)+1;S.cont[k]=o;sfx('creak',.6);gain('srch',12)}G.ui.open('cont',{id:k,n:'潮水沖進來的箱子',cap:60})}

// ---- 沙灘上的螃蟹：靠近就橫著跑，每個人看到的不一樣
let CR=[],crT=0;
function crabs(dt){const P=G.P,n=isPhone?4:7;if((crT-=dt)<0){crT=1.2;if(CR.length<n){for(let i=0;i<12;i++){const x=P.x+rn(-22,22),z=P.z+rn(-22,22),d=Wt.sd(Wt.SEA,x,z);if(d<1.5||d>15||Wt.bay(x,z)<.95||Math.hypot(x-P.x,z-P.z)<8||inCave(x,z))continue;const m=prop(ITEMS.f_crb.i),s=A.size[ITEMS.f_crb.i],l=Math.max(...s);m.scale.setScalar(.34/l);const q=new T.Group();q.add(m);X.scene.add(q);CR.push({g:q,x,z,a:rn(0,6.28),v:0,t:rn(.5,3),l:0});break}}}
 for(let i=CR.length-1;i>=0;i--){const c=CR[i],dx=c.x-P.x,dz=c.z-P.z,d=Math.hypot(dx,dz);c.t-=dt;if(d>38){c.g.removeFromParent();CR.splice(i,1);continue}if(d<3.6&&c.t<0&&!(c.rs>0)){c.b=Math.atan2(dx,dz)+rn(-.9,.9);c.v=rn(3.1,4.2);c.t=rn(.5,1);c.l++}else if(c.t<0){if(c.v>0){c.v=0;c.t=c.l>3?rn(1,1.8):rn(.3,.7);if(c.l>3)c.l=0}else{c.b=rn(0,6.28);c.v=d<3.6?0:rn(.4,.9);c.t=rn(.6,2.2)}}
  if(c.v>0){const nx=c.x+sn(c.b)*c.v*dt,nz=c.z+cs(c.b)*c.v*dt,q=Wt.sd(Wt.SEA,nx,nz);if(q>1&&q<16.5&&Wt.bay(nx,nz)>.9&&!inCave(nx,nz)&&!Gd.blocked(nx,nz)){c.x=nx;c.z=nz}else{c.b+=PI*.7}c.a+=angd(c.a,c.b+PI/2)*Math.min(1,dt*9)}
  c.g.position.set(c.x,Wt.bed(c.x,c.z)+Math.abs(sn(c.x*9+c.z*9))*.012,c.z);c.g.rotation.y=c.a}}
const noCrab=()=>{for(const c of CR)c.g.removeFromParent();CR=[]};

// ---- 靠近能做什麼
export function acts(add){const P=G.P;if(G.un||P.car||!inPort(P.x)||Wt.bay(P.x,P.z)<.2)return;const o=isOpen(),ic=inCave(P.x,P.z);
 if(o||ic)for(const s of spots()){if(!!s.cv&&!ic||dug(s.i)||!o&&!s.cv)continue;const d=Math.hypot(s.x-P.x,s.z-P.z);if(d>1.7)continue;add(d*.6,s.x,s.z,.05,()=>({x:s.x,z:s.z,y:Wt.bed(s.x,s.z)+.6,n:TN_[s.t][1],acts:[{n:{h:'挖蛤蜊',r:'挖竹蟶',o:'撬生蠔',p:'翻翻看',g:'挖出來'}[s.t],do:()=>dig(s),off:s.t=='o'&&!O.blade()?'要有刀子、斧頭或鋸子':null}]}))}
 if(o)for(const c of CR){const d=Math.hypot(c.x-P.x,c.z-P.z);if(d<1.35)add(d*.4-.2,c.x,c.z,.02,()=>({x:c.x,z:c.z,y:Wt.bed(c.x,c.z)+.4,n:'花蟹',acts:[{n:'抓住',do:()=>{const i=CR.indexOf(c);if(i<0)return;if(Math.hypot(c.x-P.x,c.z-P.z)>2)return say('跑掉了');CR.splice(i,1);c.g.removeFromParent();P.once?.('PickUp_Table',.3);O.give('f_crb');gain('fish',4);sfx('pick',.7);say('抓到一隻花蟹');G.ui.hud()},off:null}]}))}
 if(ic){for(const[k,x,z]of BOX){const d=Math.hypot(x-P.x,z-P.z);if(d<1.7)add(d*.5,x,z,0,()=>({x,z,y:1,n:'潮水沖進來的箱子',acts:[{n:boxOk(k)?'打開':'再看看',do:()=>box(k),off:null}]}))}
  if(!o){const x=CV.x-4.4,z=CV.z,d=Math.hypot(x-P.x,z-P.z);const A_=[{n:'游出去',do:swim,off:G.S.st<50?'體力不夠，先休息一下':null}];if(!G.net)A_.push({n:`等到退潮（${hm(next())}）`,do:()=>wait(),off:g.nearDanger(12)?'附近有殭屍':G.atk?'屍群在找你':null});add(d<2.4?.1:1.5,x,z,.3,()=>({x,z,y:1.2,n:'海水漲上來了，走不出去',acts:A_}))}}}
function wait(){const n=next()+4;g.pass(n,'等海水退下去',()=>{G.S.en=Math.min(100,G.S.en+n*.07);say('水退了，可以走出去了')},{anim:'Sitting_Idle_Loop',d:5})}
// 游出去：很累，會弄丟一樣東西
function swim(){const S=G.S,P=G.P;if(!inCave(P.x,P.z)||isOpen())return;G.ui.fade(true,'憋一口氣，游出去……');sfx('splash1',.8);setTimeout(()=>{if(G.S!==S||P.dead)return G.ui.fade(false);P.x=PX0+268.5;P.z=436;P.vx=P.vz=0;S.st=0;S.hp=Math.max(6,S.hp-12);S.en=Math.max(0,S.en-15);const L=Object.keys(S.inv).filter(k=>S.inv[k]>0&&['食物','材料','彈藥'].includes(ITEMS[k]?.cat)&&!ITEMS[k].one);let t='全身濕透，冷得發抖';if(L.length){const k=pick(L),n=Math.ceil(S.inv[k]*.5);O.take(k,n);t=`${ITEMS[k].n} ×${n} 被浪捲走了`}P.inv=Math.max(P.inv,2);g.tickMin(12);sfx('splash1',.7,.8);G.ui.fade(false);say('游上岸了。'+t,1);G.ui.hud()},1500)}

// ---- 漲潮：還在沙灘上的，一路被推回岸上
const grad=(x,z)=>{const e=.6,a=Wt.sd(Wt.SEA,x+e,z)-Wt.sd(Wt.SEA,x-e,z),b=Wt.sd(Wt.SEA,x,z+e)-Wt.sd(Wt.SEA,x,z-e),l=Math.hypot(a,b)||1;return[-a/l,-b/l]};
// 搬到岸上：順著坡往岸邊走，找一塊空地
const ashore=(o,m)=>{let x=o.x,z=o.z;for(let i=0;i<90;i++){const[a,b]=grad(x,z);x+=a*.5;z+=b*.5;if(Wt.sd(Wt.SEA,x,z)<-m&&[[0,0],[m*.5,0],[-m*.5,0],[0,m*.5],[0,-m*.5]].every(([u,v])=>!Gd.blocked(x+u,z+v))){o.x=+x.toFixed(2);o.z=+z.toFixed(2);return}}};
let psh=0;
function push(dt){const P=G.P;if(P.car||P.dead||inCave(P.x,P.z)||!Wt.tidal(P.x,P.z)||Wt.sd(Wt.SEA,P.x,P.z)<-.35){if(psh){psh=0;const S=G.S;S.hp=Math.max(4,S.hp-6);S.en=Math.max(0,S.en-8);say('被浪推回岸上，全身濕透',1);sfx('splash1',.7)}return}
 if(!psh){psh=1;G.P.halt?.();if(P.busy){P.busy=null;G.ui.busy(null)}P.stand?.();sfx('splash1',.8,.8)}const[a,b]=grad(P.x,P.z),v=5.4*dt;P.x+=a*v;P.z+=b*v;if(Math.random()<dt*9)Wt.splash(P.x+rn(-.5,.5),P.z+rn(-.5,.5),.9);X.shake=Math.max(X.shake||0,.03)}
function sweep(){const S=G.S,tr=(x,z)=>x>PX0+240&&Wt.tidal(x,z)&&!inCave(x,z);if(G.auth){for(let i=G.Z.length-1;i>=0;i--){const z=G.Z[i];if(z.net||!tr(z.x,z.z))continue;/* 殭屍會被捲走 */Wt.splash(z.x,z.z,1.5);z.remove();G.Z.splice(i,1)}for(let i=G.mz.length-1;i>=0;i--)if(tr(G.mz[i].x,G.mz[i].z))G.mz.splice(i,1)}
 for(const d of S.drops||[])if(tr(d.x,d.z)){ashore(d,1.2);G.dropM?.get(d.id)?.position.set(d.x,.02,d.z)}for(const c of G.cars)if(!c.d.boat&&tr(c.x,c.z)){C.park?.(c,false);ashore(c,3);c.vx=c.vz=0;if(c!==G.drv)C.park?.(c,true);C.place(c)}}

// ---- 畫面
let V=null,pf=-1,wo=null,w1=0,hT=0,bT=0;
function build(){const r=new T.Group();X.scene.add(r);const put=(m,x,y,z,ry=0)=>{const o=prop(m);o.position.set(x,y,z);o.rotation.y=ry;o.castShadow=o.receiveShadow=true;r.add(o);return o};put('cavef',CV.x,-.5,CV.z);const top=put('cavet',CV.x,-.3,CV.z);put('cavel',LG[0]+.3,0,LG[1]);const bx=BOX.map(([k,x,z,a])=>({k,o:null,x,z,a}));const fl=FLO.map(f=>({f,o:put(f[0],f[1],0,f[2],f[3])}));
 const lp={x:CV.x+1,y:1.9,z:CV.z,i:13,r:8,c:0x5af0c8,always:1,core:1,on:true};G.lamps.push(lp);return{r,top,bx,fl,lp,sp:new Map(),put}}
function kill(){if(!V)return;const i=G.lamps.indexOf(V.lp);if(i>=0)G.lamps.splice(i,1);V.r.removeFromParent();V=null;noCrab()}
export function clear(){kill();Wt.level(0);pf=-1;wo=null;psh=0;SPT=null}
function look(dt){const P=G.P,f=Wt.TD.f;const t=performance.now()/1000;for(const e of V.fl){const[m,x,z,r]=e.f,b=Wt.bed(x,z),w=Wt.WL-Wt.TD.y-.08,y=Math.max(b+(m=='pb_buoy'?-.05:.06),w);const gd=b>w-.02;e.o.position.y=y+(gd?0:sn(t*1.1+x)*.03);e.o.rotation.z=gd&&m!='pb_buoy'?.13*(x%2>1?1:-1)*clamp((b-w)*3,0,1):sn(t*.9+z)*.02}
 V.top.visible=!(X.tp&&X.pi>.5&&Math.hypot(P.x-CV.x,P.z-CV.z)<10);for(const b of V.bx){const o=boxOk(b.k)?0:1;if(b.s!==o){b.o?.removeFromParent();b.s=o;b.o=V.put('cvbox'+o,b.x,.4,b.z,b.a)}}
 if((hT-=dt)<0){hT=.5;const on=f>.3;const k=on?tid():null;if(V.k!==k){V.k=k;for(const m of V.sp.values())m.removeFromParent();V.sp.clear();if(on)for(const s of spots())V.sp.set(s.i,V.put(TN_[s.t][0],s.x,Wt.bed(s.x,s.z)-.02,s.z,s.r))}for(const[i,m]of V.sp){const v=!dug(i);if(m.visible!==v)m.visible=v}}
 /* 蛤蜊會噴水，看到噴水就知道下面有東西 */if(f>.6&&(bT-=dt)<0){bT=rn(.25,.9);const L=spots().filter(s=>(s.t=='h'||s.t=='r')&&!dug(s.i)&&Math.hypot(s.x-P.x,s.z-P.z)<22);if(L.length){const s=pick(L),y=Wt.bed(s.x,s.z)+.05;for(let i=0;i<4;i++)puff(s.x+rn(-.03,.03),y,s.z+rn(-.03,.03),{vx:rn(-.2,.2),vy:rn(1.1,2),vz:rn(-.2,.2),c:0xdfeaec,a:.7,s0:.05,s1:.03,life:rn(.3,.5),g:6});if(Math.hypot(s.x-P.x,s.z-P.z)<9)sfx('drip',.25,1.5,s.x,s.z)}}}
export function tick(dt){const S=G.S,P=G.P;if(!S||G.title||!TN.tcar)return;const pt=inPort(P.x)&&!G.un,f=fAt(md()),o=f>=.5;
 if(Math.abs(f-pf)>(pt?.0015:.02)||f!==pf&&(f==0||f==1)){pf=f;Wt.level(f)}
 if(o!==wo){const a=wo;wo=o;Wt.gate(o);G.navT=0;if(!o&&a!=null)sweep();if(a!=null&&pt){if(o){say('海水退下去了，月牙灣的沙灘露出來了');sfx('plash',.5)}else if(Wt.bay(P.x,P.z)>.2){say(inCave(P.x,P.z)?'海水漲上來，洞口被淹住了':'漲潮了！',1);sfx('splash1',.7)}}w1=0}
 if(!o)push(dt);else if(pt&&Wt.tidal(P.x,P.z)){const l=left();if(l<60&&w1<1){w1=1;G.ui.banner('再一個小時漲潮','記得在那之前走回岸上',true);sfx('bell',.5)}else if(l<20&&w1<2){w1=2;say('水開始漲了，往岸上走',1);sfx('plash',.7);sfx('bell',.5)}}
 const d=pt?Math.hypot(P.x-(PX0+290),P.z-400):1e9;if(d<130){if(!V)V=build();look(dt);if(o&&d<80)crabs(dt);else if(CR.length)noCrab()}else if(V&&d>150)kill();
 if(pt&&d<70&&!S.flags.td0){S.flags.td0=1;G.ui.banner('月牙灣',o?'正在退潮。沙灘上可以挖蛤蜊、抓螃蟹':'每天早上六點和傍晚五點半會退潮，沙灘會露出來',false,4600);S.log.push([S.day,'霧港的月牙灣每天退潮兩次：早上六點到九點半，傍晚五點半到九點。可以挖蛤蜊、抓螃蟹，燈塔旁邊還有一個海蝕洞。'])}}
// 地圖上的標記
export const marks=()=>G.S?.flags.td0?[[PX0+276,400,isOpen()?'退潮中':'月牙灣淺灘'],[CV.x,CV.z,'海蝕洞']]:[];
export const dbg=()=>({V,CR,st,spots,dig,box,swim,sweep,tid,wait,push,FLO});
