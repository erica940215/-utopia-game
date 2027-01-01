// 聚落：第 3 天起，鎮上會出現二到四群倖存者（廢車場一定有）。可以交易、幫忙、結盟、請他們支援，也可以搶他們。他們會記仇，半夜來你家拿回去
// 6.0 起每一群是 mk(K) 做出來的一份，K 是那一群的設定（在哪裡、有誰、賣什麼、講什麼話）
// 人和打鬥由房主算，隊友照著演。S.rv：rep 交情 -100～100、gr 記的仇、al 結盟、hs 翻臉到幾時、m 每個人死在哪天（0 活著）、gn 第幾任、st 攤子的貨、q 委託、rd 今晚要來的時間
import {A,T,prop} from './assets.js';
import {X,fx,puff} from './gfx.js';
import {G,rn,pick,clamp,angd,minD,people,gain} from './actors.js';
import {AO,TN,Gd,W,H,OW,P as PT_,RW} from './town.js';
import {THEMES,YARD} from './camps.js';
import {bldAt} from './stream.js';
import {ITEMS,WEAPONS,FT} from './data.js';
import {Folk,V as FV,route,photo,look} from './folk.js';
import {Field} from './nav.js';
import {Track} from './net.js';
import * as F from './fam.js';
import * as Ld from './lord.js';
import * as O from './ops.js';
import * as Wh from './wh.js';
import * as L from './life.js';
import * as Bs from './boss.js';
import * as Dg from './dog.js';
import * as U_ from './dogup.js';
import * as Df from './def.js';
import * as Hs from './stash.js';
import * as Sw from './sewer.js';
import * as Bm from './base.js';
import * as Kit from './kit.js';
import * as Wt from './water.js';
import * as g from './game.js';
import {character} from './assets.js';
import {sfx} from './sfx.js';
const PI=Math.PI,HP=PI/2,F2=v=>Math.round(v*100)/100;
// 聚落的人有哪幾種狀態（多人傳的是編號）；SUP 是出來救人、支援的
const MD=['camp','raid','aid','go','help','esc','vis'],SUP=new Set(['aid','help','esc','vis']);
export const DAY0=3;
// 爆發夜的集合：on 集合中、vis 代表來訪、t 全部倒下之後什麼時候再出來
export const RL={on:false,vis:false,t:[]};
export const CP=[];
function mk(K){const C=K.C,ID='rv'+(K.ix?K.ix+'_':''),yard=()=>K.yard(),others=()=>CP.filter(c=>c.K!==K);
// ---- 八個人。死了會有新的人補上，名字往下換
const RO=K.RO;
const DM=[.85,1,1.2,.6];
const name=i=>{const r=RO[i],q=G.S?.[K.key]?.gn?.[i]||0;return r.n[q%r.n.length]};
const man=i=>{const r=RO[i];return{id:ID+i,d:0,fo:'H',i:r.i+(G.S?.[K.key]?.gn?.[i]||0)*2,v:r.v,f:r.f,j:'guard',t:'hard',st:'fol',w:r.w,h:r.h,n:name(i),hp:100,ij:0,md:60,fd:60}};
const pic=i=>photo(ID+(K.t||'')+i+'_'+(G.S?.[K.key]?.gn?.[i]||0)+A.vk,(sc,cam)=>{const p=man(i),k=character(p.v),o=look(k,p);k.act('Idle_FoldArms_Loop').play();k.mixer.update(.4);k.root.rotation.y=.32;sc.add(k.root);k.root.updateMatrixWorld(true);const h=k.B.Head.getWorldPosition(new T.Vector3());cam.position.set(h.x+.05,h.y+.1,h.z+1.7);cam.lookAt(h.x,h.y+.02,h.z);return()=>{o.off();k.root.removeFromParent();k.mesh.skeleton.dispose()}});

// ---- 狀態
const st=()=>G.S?.[K.key];
const here=()=>{const S=G.S,r=st();return!!(r&&K.on&&!r.ax&&S.lr!==0&&S.phase!='prep')};
const alive=()=>{const r=st();return r?RO.map((_,i)=>i).filter(i=>!r.m[i]):[]};
const war=()=>(st()?.rep??0)<=-30;
const hostile=()=>{const r=st();return!!r&&(war()||r.hs>G.S.min)};
// 真的會動手：最近被你惹火。只是交情差的話，不會看到你就開槍
const ang=()=>{const r=st();return!!r&&r.hs>G.S.min};
// 1 友好　0 中立　-1 敵對
const att=()=>{const r=st();return!r||hostile()?-1:r.al||r.rep>=20?1:0};
const LV=[[-100,'仇人'],[-30,'不信任你'],[0,'點頭之交'],[20,'熟客'],[50,'信得過的人'],[70,'自己人']];
const lvN=()=>{const r=st();if(r.al)return'盟友';let t='';for(const[v,n]of LV)if(r.rep>=v)t=n;return r.rep<=-30?'仇人':t};
// 誰出來談、誰顧攤子。死了就由別人頂
const chief=()=>alive().includes(0)?0:alive().filter(i=>i!=1&&i!=3)[0]??alive()[0];
const seller=()=>alive().includes(1)?1:chief();
const log=t=>{const S=G.S;S.log.push([Math.max(0,S.day),t]);if(S.log.length>90)S.log.splice(1,1)};
const send=d=>{if(G.net)G.ev({e:'rvl',d:{...d,c:K.ix}})};
const news=(k,d={})=>{d={...d,w:K.kn};G.hooks.nw?.(k,d);send({a:'nw',k,d})};
const say=(t,b)=>g.wsay(t,b);
function rep(n){const r=st(),a=r.rep;r.rep=clamp(Math.round(a+n),-100,100);if(r.al&&r.rep<40){r.al=0;say(`${K.n}說，之前講好的不算了`,1);log(`和${K.n}不再是盟友。`)}if(a>-30&&r.rep<=-30){r.hs=0;say(`${K.n}把你當成敵人了`,1);log(`和${K.n}結下樑子。`);news('rvwar',{n:name(chief()??0)})}}
const grudge=n=>{const r=st();r.gr=clamp(Math.round(r.gr+n),0,100)};
const fresh=(q)=>({d:G.S.day,rep:(K.rep||0)+(q?-5:0),gr:0,al:0,hs:0,m:RO.map(()=>0),gn:RO.map((_,i)=>q?(q.gn[i]||0)+1:0),st:{},q:null,qd:G.S.day,rd:null,ld:-9,met:0,ax:0,pt:0,ms:0,tp:0,nq:1});
function appear(q){const S=G.S;S[K.key]=fresh(q);restock(1);for(let i=0;i<3;i++)fillBox(i,1);S.flags.clr=S.flags.clr||{};if(yard())S.flags.clr[yard()]=1;sweep();newQ();say(q?`${K.kn}又有人住進去了，換了一批人`:`${K.kn}那邊冒著煙，好像有人住進去了`);log(q?`${K.kn}換了一批人。`:`${K.kn}來了一群人，有攤子可以換東西。`);sfx('radio',.4,.9)}
const sweep=()=>{for(let i=G.mz.length-1;i>=0;i--){const m=G.mz[i];if(!m.u&&Math.hypot(m.x-C.x,m.z-C.z)<34)G.mz.splice(i,1)}};

// ---- 價錢：他們賣得比較貴，交情越好越便宜
const CV={食物:9,材料:6,醫療:20,工具:15,裝備:260,投擲:45,彈藥:2,其他:4,種子:6,書:16,配件:150,車件:170,狗用品:30};
const val=k=>{const i=O.itm(k);if(i.wp){const w=WEAPONS[i.wp];let v=i.p||w.p||320;if(w.dur&&i.dur!=null)v*=.35+.65*Math.min(1,i.dur/w.dur);return v}return i.p||CV[i.cat]||4};
const W0=new Set('fuel aid antib antib suture saline can canred mre jerky dfish engine a556 a308 powder rice'.split(' '));
const mk=()=>{const r=st();return r.al?1.05:r.rep>=50?1.15:r.rep>=20?1.3:r.rep>=0?1.45:1.8};
const sell=k=>val(k)*mk();
const buy=k=>val(k)*((K.want||W0).has(k)?.85:.62);
const okK=k=>{const i=O.itm(k);return!!i?.n&&!i.live&&i.cat!='任務'&&k!='empty'&&k!='rawater'&&!/^(tr_|trophy|core|sp_|ntok)/.test(k)&&!(i.wp&&(i.wp=='fist'||!WEAPONS[i.wp]))};
// 便宜又小的一次算一把
const pack=k=>ITEMS[k]?.cat=='彈藥'&&k!='a40'?k=='a9'||k=='a556'?10:5:k=='nails'?20:1;
const SP=[['a9',40,30,.8],['a12',12,12,.55],['a556',24,24,.45],['a308',8,8,.2],['bolt',8,7,.25],['arrow',10,10,.4],['tkn',2,3,.2],['harp',1,2,.12],['bandage',3,3,.9],['bandaid',4,4,.6],['salve',2,2,.5],['aid',1,1,.45],['antib',1,1,.35],['pills',2,3,.5],['suture',1,1,.3],['alcohol',1,2,.4],['can',4,5,.9],['water',5,5,.8],['mre',2,2,.4],['fuel',2,2,.65],['engine',1,1,.4],['parts',3,4,.6],['metal',5,5,.5],['wire',3,4,.4],['powder',2,3,.4],['rope',2,2,.3],['tape',2,3,.4],['nails',60,60,.5],['gren',1,2,.25],['flashb',1,1,.2],['dogfd',3,2,.4],['smokes',2,2,.5],['lockpick',1,1,.3],['wine',1,1,.3],['kneep',1,0,.2],['tglov',1,0,.15],['boots',1,0,.2],['kevlar',1,0,.1],['gasm',1,0,.12],['dgv1',1,0,.3]];
const GN=['smg','apistol','shotgun','sawed','ak','katana','xbow','combat','pdw','magnum','machete:70','axe:80','m4','dmr','bow','cbow','lever','dbl','tommy','flareg','harpg','nailg','taser:60','scythe:60','shieldw:200','golf:45'],CP=()=>Object.keys(ITEMS).filter(k=>ITEMS[k].cat=='車件'&&ITEMS[k].p>0),MP=()=>Object.keys(ITEMS).filter(k=>ITEMS[k].cat=='配件'&&ITEMS[k].p>0);
function restock(all){const r=st(),o=r.st;/* 每天早上換掉一部分 */for(const k in o)if(all||Math.random()<.4)delete o[k];for(const[k,a,b,p]of[...SP,...(K.sp||[])])if(!o[k]&&ITEMS[k]&&Math.random()<p*(all?1:.55))o[k]=a+Math.round(Math.random()*b);const sp=c=>Object.keys(o).some(c);if(!sp(k=>k[1]==':')&&Math.random()<.55)o['w:'+pick(GN)]=1;if(!sp(k=>ITEMS[k]?.cat=='車件')&&Math.random()<.5)o[pick(CP())]=1;if(!sp(k=>ITEMS[k]?.cat=='配件')&&Math.random()<.5)o[pick(MP())]=1;
 const L_=Object.keys(o);while(L_.length>22)delete o[L_.splice(Math.floor(Math.random()*L_.length),1)[0]]}

// ---- 攤子：把你要給的、想要的放上來，兩邊的價錢自己會算
const T_={g:{},t:{},m:''};
const clearT=m=>{T_.g={};T_.t={};T_.m=m||''};
function mine(){const o={};if(!G.S)return o;/* 請求支援可以直接從家裡的倉庫付 */const far=T_.m=='sup';for(const w of G.S.weps)if(!w.lk){const k=wk(w);if(okK(k))o[k]=(o[k]||0)+1}for(const s of O.sources(far||undefined))for(const k in s)if(s[k]>0&&okK(k))o[k]=(o[k]||0)+s[k];return o}
const wk=e=>{const w=WEAPONS[e.id],d=w.dur?Math.round(e.dur):'';return'w:'+e.id+(e.m?`:${d}:${e.m}`:d!==''?':'+d:'')};
function add(s,k,n){const have=s=='g'?mine()[k]||0:st().st[k]||0,q=T_[s],v=clamp((q[k]||0)+n*pack(k),0,have);if(v)q[k]=v;else delete q[k]}
const sum=()=>{let a=0,b=0;for(const k in T_.g)a+=buy(k)*T_.g[k];for(const k in T_.t)b+=sell(k)*T_.t[k];return[Math.floor(a+.01),Math.ceil(b-.01)]};
const peaceN=()=>{const r=st();return Math.round(50+Math.max(0,-r.rep)*3+r.gr*2)};
const payK=(k,n)=>{const S=G.S;if(k[1]==':'){while(n>0){const i=S.weps.findIndex(w=>!w.lk&&wk(w)===k);if(i<0)break;const w=S.weps[i],am=WEAPONS[w.id].ammo;if(am&&w.mag)S.inv[am]=(S.inv[am]||0)+w.mag;S.weps.splice(i,1);if(S.cur==i)S.cur=-1;else if(S.cur>i)S.cur--;G.P.setW();n--}}if(n>0)O.payX(k,n)};
function deal(){const S=G.S,r=st(),[a,b]=sum(),M=mine(),pc=T_.m=='peace',gf=T_.m=='gift',su=T_.m=='sup';if(!Object.keys(T_.g).length&&!Object.keys(T_.t).length)return false;for(const k in T_.g)if(!(M[k]>=T_.g[k]))return g.say('東西不夠了',1),clearT(T_.m),false;for(const k in T_.t)if(!(r.st[k]>=T_.t[k]))return g.say('那樣東西剛剛賣掉了',1),clearT(T_.m),false;
 if(pc?a<peaceN():su?a<supN():!gf&&a<b)return g.say(pc||su?'他們說這樣還不夠':'還差一點，他們不肯換',1),false;for(const k in T_.g)payK(k,T_.g[k]);if(!pc&&!gf&&!su)for(const k in T_.t)O.give(k,T_.t[k]);G.src=null;sfx('pack',.7);sfx('coin',.4);const d=gf?{a:'gift',v:a}:su?{a:'sup',...T_.s}:{a:pc?'peace':'deal',g:T_.g,t:T_.t,v:a-b};run(d);if(!pc&&!gf&&!su)G.hooks.nw?.('rvdeal');clearT(T_.m);G.ui.hud();return true}

// ---- 委託
const QI=[['fuel',2],['antib',1],['aid',1],['a12',20],['a9',60],['can',8],['wire',4],['engine',1],['cloth',12],['powder',3],['bandage',6],['parts',5],['wood',15],['water',10],['jerky',4]];
const QR=[{a9:60},{a12:20},{a556:40},{aid:1},{antib:1},{fuel:3},{gren:2},{mre:4},{parts:8},{powder:5},{m_red:1},{m_ext:1},{cp_rack:1},{cp_off:1},{kevlar:1}];
function newQ(){const r=st();r.qd=G.S.day;const n=r.nq=(r.nq||0)+1;if(Math.random()<.62){const[k,c]=pick(QI);r.q={t:'it',k,n:c,o:0,id:n,rw:pick(QR.filter(q=>!q[k]))}}else r.q={t:'zk',n:Math.round(rn(10,18)*[.8,1,1.2,.6][G.S.diff]),c:0,o:0,id:n,rw:pick(QR)}}
const qText=q=>q.t=='it'?`帶${ITEMS[q.k].n} ×${q.n} 過來`:`清掉${K.kn}附近的殭屍 ${q.n} 隻`;
const qWhy=q=>q.t=='it'?{fuel:'發電機快沒油了。',antib:'有個小的在發燒，不能再拖。',aid:'昨天有人被鐵皮割到，很深。',can:'倉庫剩三天的量，我不想跟大家講。',engine:'那台貨車只差這個就能動了。',water:'水塔裡面有東西。別問是什麼。',wood:'圍牆東邊那段快倒了。',cloth:'有人縫東西縫到沒布了。'}[q.k]||'我們這邊快用完了。':'牠們晚上一直來撞圍欄，大家都沒睡好。你在這附近看到就順手清一清。';
const qOk=()=>{const q=st()?.q;return!!q&&(q.t=='it'?(mine()[q.k]||0)>=q.n:q.c>=q.n)};
function turnIn(){const q=st().q;if(!q||!qOk())return;if(q.t=='it')payK(q.k,q.n);for(const k in q.rw)O.give(k,q.rw[k]);sfx('win',.5);g.say(name(chief())+'說話算話：'+Object.entries(q.rw).map(([k,n])=>`${O.itm(k).n} ×${n}`).join('、'));run({a:'qdone',id:q.id});G.ui.hud()}
const rvk=z=>{const r=st();if(!here()||!G.auth||z.t.rat||z.t.hu)return;const q=r.q;if(q?.t=='zk'&&q.o&&q.c<q.n&&Math.hypot(z.x-C.x,z.z-C.z)<95){q.c++;if(q.c==q.n)say(`${K.kn}附近清得差不多了，可以回去找他們`)}};

// ---- 你做的事（隊友的由房主執行）
const bump=n=>rep(n);
const run=d=>{if(G.auth)exec(d,G.P);else G.ev({e:'rvl',d:{...d,c:K.ix}})};
function recv(d,M){if(!d)return;if(!G.auth){const r=R.get(d.i);switch(d.a){case'say':r?.say2(d.t);break;case'nw':G.hooks.nw?.(d.k,d.d);break;case'wk':alarm(d.t,d.s,1);break;case'die':if(r&&!r.dead)r.dead_();if(r){r.zp.loot=d.l||{};r.inZ(1)}break;case'an':r?.once(d.n,d.d);break;case'hb':G.ui.banner(d.t,d.s);sfx('radio',.5);break;case'to':if(d.to===G.net?.me)g.say(d.t,d.b);break}return}if(M)exec(d,M)}
function exec(d,M){const r=st(),S=G.S;if(!r)return;switch(d.a){
 case'deal':{for(const k in d.t){r.st[k]=(r.st[k]||0)-d.t[k];if(!(r.st[k]>0))delete r.st[k]}for(const k in d.g)if(k[1]!=':'||Math.random()<.6)r.st[k]=(r.st[k]||0)+Math.ceil(d.g[k]*.6);/* 多給的會記在心裡，一天最多 8 分 */const q=Math.min(8-r.pt,1+Math.floor(Math.max(0,d.v)/22));if(q>0){r.pt+=q;rep(q);if(d.v>=44)talkAs(seller(),pick(['多的我記著，謝了','你這人可以']))}else talkAs(seller(),pick(['成交','慢走，看路']));break}
 case'peace':r.rep=Math.max(r.rep,-5);r.gr=0;r.hs=0;for(const q of R.values())if(q.md=='camp')q.calm();say(`${K.n}把東西收下了，這件事算過去了`);log(`送東西給${K.n}，和解了。`);news('rvpeace',{n:name(chief())});break;
 case'acc':if(r.q)r.q.o=1;break;
 case'qdone':if(r.q?.id===d.id){r.q=null;r.qd=S.day;rep(14);grudge(-20);log(`幫了${K.n}一個忙。`)}break;
 case'ally':if(r.rep>=70&&!r.al){r.al=1;r.gr=0;g.wban(`和${K.kn}結盟了`,'價錢便宜，屍群來的晚上會派人幫忙');sfx('win',.8);log(`和${K.n}結盟。`);news('rvally',{n:name(chief())})}break;
 case'tip':if(r.tp!==S.day){r.tp=S.day;Hs.reveal(1);say('他們說了一個藏東西的地方，記在地圖上了')}break;
 case'met':if(!r.met){r.met=1;news('rvmeet',{n:name(chief())})}break;
 case'gift':{/* 送物資：改善關係，一天最多 30 */r.gp=r.gd===S.day?r.gp||0:0;r.gd=S.day;const a=r.rep,q=clamp(Math.round(d.v/11),1,Math.max(0,30-r.gp));if(q>0){r.gp+=q;rep(q);grudge(-q)}talkAs(chief(),pick(q>0?a<=-30?['算你有誠意','東西我收，話先說在前面']:['這個我們用得上，謝了','你這人不錯']:['今天夠多了，留著自己用吧']));if(a<=-30&&r.rep>-30){r.hs=0;for(const q of R.values())if(q.md=='camp')q.calm();say(`${K.n}不再把你當敵人了`);log(`送了物資，和${K.n}的關係好轉了。`)}break}
 case'sup':sup(d,M);break;
 case'bye':if(r.sp?.k=='go'&&r.sp.by===(M===G.P?'H':M.id)||r.sp&&M===G.P)endSup('done');break;
 case'rev':{const q=R.get(d.i);if(q?.dead){const n=q.md=='camp'&&!q.pk;q.rise_();if(n)rep(6);q.say2(pick(['我還以為完了…謝謝','欠你一次']))}break}
 case'hit':R.get(d.i)?.hurtBy(Math.min(400,d.d),d.x,d.z,.5,0,M);break}}
const talkAs=(i,t)=>R.get(i)?.say2(t,1);

// ---- 每個整點（只有房主）
function hour(h){const S=G.S;let r=st();if(!K.on)return;if(!g.live()||!G.auth||S.lr===0)return;if(!r){if(S.day>=DAY0+K.ix&&h>=7&&h<20)appear();return}
 if(r.ax){if(S.day>=r.ax&&h>=8&&h<20)appear(r);return}
 if(h==6)morning();if(h==12&&r.rep<0&&r.rep>-30)rep(2);if(h%3==0&&minD(C.x,C.z)>70)sweep();if(h==21)plan()}
function morning(){const S=G.S,r=st();r.pt=0;restock();if(S.day%2==0)for(let i=0;i<3;i++)fillBox(i);
 if(alive().length<=1)return disband();
 const i=r.m.findIndex(d=>d&&S.day-d>=2);if(i>=0){r.m[i]=0;r.gn[i]=(r.gn[i]||0)+1}
 if(!r.q&&S.day>r.qd)newQ();else if(r.q&&!r.q.o&&S.day-r.qd>=2)newQ()}
function disband(){const r=st();if(!r||r.ax)return;r.ax=G.S.day+4;r.al=0;r.rd=null;r.q=null;say(`${K.kn}剩下的人連夜走了`);log(`${K.n}散了。`);for(const q of R.values())if(!q.dead&&q.md=='camp')q.leave_()}
// 三個箱子
const BX=i=>'rvs'+(K.ix?K.ix+'_':'')+i;
function fillBox(i,all){const S=G.S,o=S.cont[BX(i)]||(S.cont[BX(i)]={});if(!all&&Object.keys(o).length>5)return;const sd=ID+i+'.'+S.day+'.'+(st().gn[0]||0);const A_=O.roll(['armory','tools','ward'][i],sd,1.4),B_=O.roll(['drawer','kitchen','kitchen'][i],sd+'b',1.2);for(const q of[A_,B_])for(const k in q)if(ITEMS[k]?.cat!='任務')o[k]=(o[k]||0)+q[k];bv=null}
let bv=null;

// ---- 據點的樣子。離得夠近才擺出來
const PR=K.PR,BXP=K.BXP;
let P_=null,smk=0;
function build(){const s=new T.Group();P_={s,c:[],l:null};for(const[m0,x,z,r,hw,hd,see]of PR){const m=m0=='rv_flag'&&K.fl?K.fl:m0,a=A.geo[m]?m:A.geo['u_'+m]?'u_'+m:null;if(!a)continue;if(hw&&G.cars.some(c=>Math.hypot(c.x-x,c.z-z)<2.4))continue;const o=prop(a);o.position.set(x,m=='u_radio'?.86:0,z);o.rotation.y=r;o.castShadow=o.receiveShadow=true;s.add(o);if(hw&&!Gd.blocked(x,z))P_.c.push(Gd.solid(x,z,hw,hd,see?{see:1}:{}))}
 const l=P_.l={x:K.p.fire[0],y:1.2,z:K.p.fire[1],i:24,r:11,c:0xff8a3a,always:1,flick:1,core:1};G.lamps.push(l);X.scene.add(s);G.navT=0}
function unbuild(){if(!P_)return;P_.s.removeFromParent();for(const c of P_.c)Gd.unsolid(c);const i=G.lamps.indexOf(P_.l);if(i>=0)G.lamps.splice(i,1);P_=null}

// ---- 平常在做什麼
const fr=(x,z)=>[[0,0],[.32,0],[-.32,0],[0,.32],[0,-.32]].every(([a,b])=>!Gd.blocked(x+a,z+b));
const act=(x,z,ry,lo,t,o)=>({x,z,ry,lo,t,...o});
let q_=0;
function job(r){const nj=!K.ix&&G.hooks.nmJob?.(r);if(nj)return nj;const k=RO[r.i].k,h=(g.now()/60)|0,nt=h>=22||h<6;const sp=(L_=>{L_=L_.filter(q=>fr(q[0],q[1]));if(!L_.length)return K.p.meet;const f=L_.filter(q=>![...R.values()].some(e=>e!==r&&!e.dead&&e.act&&Math.hypot(e.act.x-q[0],e.act.z-q[1])<.7));return pick(f.length?f:L_)});
 if(r.i===3&&r.i!==chief())return act(K.p.tower[0],K.p.tower[1],K.p.tower[2]+rn(-.9,.9),'Idle_FoldArms_Loop',rn(6,14),{tw:1,arm:1});
 if(r.i===seller())return act(K.p.stall[0]+K.p.sv[0]*(q_=rn(-.3,.3)),K.p.stall[1]+K.p.sv[1]*q_,K.p.stall[2],pick(['Idle_FoldArms_Loop','Idle_Loop','Idle_TalkingPhone_Loop']),rn(10,22));
 if(k=='gate')return Math.random()<.75?act(K.p.gate[0]+K.p.gv[0]*(q_=rn(-1.4,1.8)),K.p.gate[1]+K.p.gv[1]*q_,K.p.gate[2]+rn(-.5,.5),'Idle_FoldArms_Loop',rn(14,30),{arm:1}):act(...K.p.gate2,'Idle_Loop',rn(8,14),{arm:1});
 if(r.i===chief())return Math.random()<.6?(q=>act(q[0],q[1],q[2],'Idle_FoldArms_Loop',rn(12,26)))(sp(K.FP)):act(...K.p.meet,'Idle_FoldArms_Loop',rn(10,18));
 const c=Math.random();if(k=='fix'&&!nt&&c<.65)return act(...K.p.fix,'Idle_Loop',rn(14,28),{up:'Interact',tool:'wrench',snd:'metal3'});
 if(nt||c<.45){const q=sp(K.FP);return act(q[0],q[1],q[2],pick(['Idle_FoldArms_Loop','Idle_Talking_Loop','Idle_Loop']),rn(12,30))}
 const q=sp(K.PT);return act(q[0],q[1],rn(0,6.28),pick(['Idle_FoldArms_Loop','Idle_Loop','Idle_No_Loop']),rn(6,16),{arm:1})}
const{HI,HIA,HIN}=K;

// ---- 給其他程式看的「殭屍外殼」：翻臉時放進 G.Z，自動瞄準、陷阱、狗、家人、車子才會認得他
const ZH={hu:1,get n(){return K.n},hp:100,dmg:10,rate:1,v:[],s:1,xp:8,spd:3};
class Shell{constructor(r){this.r=r;this.id=ID+r.i;this.cp=K.ix;this.t=ZH;this.type='hu';this.s=1;this.rad=.34;this.arm=0;this.loot=null;this.sr=0;this.by=0;this.kx=this.kz=this.vx=this.vz=0;this.st=0;this.down=0;this.hold=0;this.bu=0;this.dt=0;this.net=!G.auth;this.m={userData:{flash:{value:0}}};this.lit=false;this.hunt=false;this.ac=0;this.mt=0;this.voice=1;this.home=null}
 get x(){return this.r.x}set x(v){this.r.x=v}get z(){return this.r.z}set z(v){this.r.z=v}get ry(){return this.r.ry}set ry(v){this.r.ry=v}
 get hp(){return this.r.hp}set hp(v){this.r.hp=v}get max(){return this.r.max}set max(v){}get dead(){return this.r.dead}set dead(v){}get mode(){return this.r.saw>0?2:1}set mode(v){}
 get vis(){return this.r.root.visible}set vis(v){}get pd(){return Math.hypot(this.r.x-G.P.x,this.r.z-G.P.z)||.01}set pd(v){}get root(){return this.r.root}get k(){return this.r.k}get bi(){return bldAt(this.r.x,this.r.z)}set bi(v){}
 update(dt){if(this.r.gone)return false;if(this.r.dead){this.dt+=dt;return this.dt<180&&this.pd<80}return this.r.inz}
 damage(d,dx=0,dz=0,kn=.5,crit){if(this.r.dead)return;if(this.net){G.ev({e:'zh',i:this.id,d:+d.toFixed(1),x:+dx.toFixed(2),z:+dz.toFixed(2),k:+kn.toFixed(2),c:crit?1:0});fx.blood(this.x,1.2,this.z,dx,dz,4);return}const M=this.by&&G.mates.find(m=>m.id===this.by);this.r.hurtBy(d,dx,dz,kn,crit,M||null)}
 fall(){if(this.net){G.ev({e:'fa',i:this.id});return}this.r.stn=Math.max(this.r.stn,1.3);this.r.once('Hit_Chest',.7,true)}
 afx(o){if(this.r.dead)return;if(this.net){G.ev({e:'zf',i:this.id,...o});return}if(o.s)this.st=Math.max(this.st,o.s);if(o.b)this.bu=Math.max(this.bu,o.b);if(o.l)this.r.hurtBy(o.l*2,0,0,0,0,null);if(o.k)this.fall()}
 flinch(){}wake(){}alert(){}anim(){}go(){}look(){}sense(){}dress(){}undress(){}
 remove(){this.r.inz=false;if(this.r.dead)this.r.gone=1}}

// ---- 一個人
const R=new Map();let aimN=0,Ra=null,FO=null,O_={x:0,z:0,out:0};
const SHT={sg:[1,20,.85,9.5],ar:[3,6,.34,17],smg:[4,5,.34,13],pis:[2,8,.3,14],xb:[1,19,.3,17],bow:[1,18,.3,17],sr:[1,24,.3,19],nail:[4,4,.32,9]};
let K_=null;const Man=()=>K_||(K_=class extends Folk{
 constructor(i,md='camp'){super(man(i));this.i=i;this.hu=1;this.cp=CAMP;this.md=md;/* 出來救人、支援時血量 +200% */this.max=this.hp=RO[i].hp*DM[G.S.diff]*(1+.012*Math.min(20,G.S.day))*(SUP.has(md)?G.sgc||md=='aid'&&G.S.v7?.sg?.ga?4:3:1);this.zp=new Shell(this);this.inz=false;this.saw=0;this.stn=0;this.cT=rn(.6,1.8);this.sd=Math.random()<.5?1:-1;this.t=rn(0,2);this.kx=this.kz=0;this.tw=0;this.gone=0;this.bag={}}
 load(w){return w.mag}
 kill(){this.inZ(0);super.kill()}
 inZ(v){if(v&&!this.inz){this.inz=true;if(!G.Z.includes(this.zp))G.Z.push(this.zp)}else if(!v&&this.inz){this.inz=false;const i=G.Z.indexOf(this.zp);if(i>=0)G.Z.splice(i,1)}}
 say2(t,near){if(near&&this.far>16)return;this.say={t,u:performance.now()+3400};if(G.net&&G.auth)send({a:'say',i:this.i,t})}
 calm(){this.saw=0;this.aimq=null;this.act=null;this.path=null;this.t=rn(.5,2);this.inZ(0)}
 // 被殭屍咬：平常不會因為這樣死掉
 bit(d,z){if(this.dead)return;this.hurtFx(0,0);const fl=this.md=='raid'||SUP.has(this.md)?0:this.max*.25;this.hp=Math.max(fl,this.hp-d*.6);if(this.hp<=0)this.die_(null)}
 hurtFx(dx,dz){fx.blood(this.x,1.2+(this.tw||0),this.z,dx,dz,5);this.fl_?.hit(rn(-3,3),0,rn(2,5));if(Math.random()<.6)sfx('hurt',.42,this.p.f?1.35:.95,this.x,this.z)}
 hurtBy(d,dx,dz,kn,crit,M){if(this.dead||!G.auth||SUP.has(this.md))return;/* 救助、支援時是自己人，打不到 */const P=M||G.P;this.pk=1;if(this.md=='camp'&&!ang()&&!offend('shot',this,P)){this.hurtFx(dx,dz);this.hp=Math.max(this.max*.4,this.hp-d*.4);return}this.hurtFx(dx,dz);this.hp-=d;this.saw=Math.max(this.saw,9);this.lx=P.x;this.lz=P.z;const k=Math.min(3,kn||0);this.kx+=(dx||0)*k*2;this.kz+=(dz||0)*k*2;if(d>30&&!this.tw&&Math.random()<.5){this.stn=.35;this.aimq=null}if(this.hp<=0)this.die_(M);else if(this.md=='raid'&&this.hp<this.max*.3&&Math.random()<.6)this.run_()}
 dead_(){this.dead=true;this.dn=0;this.path=null;this.act=null;this.aimq=null;this.tool('');if(this.sit)this.stand();this.once('Death01',2,true);sfx('zdie',.3,this.p.f?1.5:1.2,this.x,this.z);fx.pool(this.x+rn(-.2,.2),this.z+rn(-.2,.2),rn(.4,.6))}
 die_(M){if(this.dead)return;this.hp=0;const w=WEAPONS[this.p.w.split(':')[1]],l={...this.bag};this.bag={};if(Math.random()<.55)l[this.p.w]=1;if(w.ammo)l[w.ammo]=(l[w.ammo]||0)+Math.round(rn(6,18)*(w.ammo=='a12'?.5:1));const q=O.roll('corpse',Math.random());for(const k in q)if(ITEMS[k]?.cat!='任務')l[k]=(l[k]||0)+q[k];if(this.tw){this.tw=0;this.x+=rn(-1.4,-1.1)}this.dead_();this.zp.loot=l;this.inZ(1);const r=st();if(r)r.m[this.i]=G.S.day||1;send({a:'die',i:this.i,l});if(Ra&&this.md=='raid')Ra.k++;if(r&&this.md=='camp'&&this.pk){rep(-14);grudge(16)}if(SUP.has(this.md)){this.zp.loot={};if(squad().every(q=>q.dead)){allDown();return}}if(this.i===0&&this.md=='camp'){say(this.p.n+'倒下了',1);for(const q of R.values())if(!q.dead&&q.md=='camp')q.saw=Math.max(q.saw,8)}
  if(alive().length<=1&&r)disband()}
 pose_(){super.pose_();const a=this.act;this.hid=!(this.saw>0||this.dr||a?.arm||this.md!='camp')||!!this.sit}
 puppet(dt){super.puppet(dt)}
 update(dt){this.mvw=0;if(G.auth){this.ox=this.x;this.oz=this.z;this.p.hp=Math.max(1,this.hp/this.max*100);if(this.dead)this.dn+=dt;else{if(this.saw>0)this.saw-=dt;const z=this.zp;if(z.st>0){this.stn=Math.max(this.stn,Math.min(1.6,z.st));z.st=0}if(z.kx||z.kz){this.kx+=z.kx*.5;this.kz+=z.kz*.5;z.kx=z.kz=0}if(z.bu>0){z.bu-=dt;this.hp-=9*dt;if(Math.random()<dt*9)fx.fire(this.x,this.z,.5);if(this.hp<=0)this.die_(null)}
   if(this.stn>0){this.stn-=dt;this.dr=false}else if(this.md=='raid')this.raid(dt);else if(this.md=='aid')this.aid(dt);else if(this.md=='help')this.help(dt);else if(this.md=='esc')this.esc(dt);else if(this.md=='vis')this.vis_(dt);else if(this.md=='go')this.off_(dt);else if(ang())this.defend(dt);else this.camp(dt);
   if(!this.dead){if(!this.tw){this.traps(dt);this.slide(dt);this.push(dt);for(const q of R.values())if(q!==this&&!q.dead&&!q.tw){const dx=this.x-q.x,dz=this.z-q.z,d=Math.hypot(dx,dz);if(d<.6&&d>.01){const m=(.6-d)*Math.min(1,dt*6);this.mv(dx/d*m,dz/d*m)}}}}}}else this.puppet(dt);this.draw(dt)}
 mv(x,z){const b=Gd.blocked(this.x,this.z);if(b||!Gd.blocked(this.x+x,this.z))this.x+=x;if(b||!Gd.blocked(this.x,this.z+z))this.z+=z}
 slide(dt){if(!this.kx&&!this.kz)return;this.mv(this.kx*dt,this.kz*dt);const q=Math.exp(-dt*7);this.kx*=q;this.kz*=q;if(Math.abs(this.kx)+Math.abs(this.kz)<.05)this.kx=this.kz=0}
 traps(dt){if(this.md=='camp'||SUP.has(this.md))return;const tr=G.trap.get(Gd.i(this.x,this.z));if(!tr||!(tr.hp>0))return;const b=tr.d;if(b.trap=='mine')G.hooks.mine(tr);else if(b.trap=='bear'||b.trap=='cans'){if(b.trap=='cans'&&Ra)Ra.al||alarm('外面有罐子的聲音','有人在院子裡');const h=Kit.step(this.zp,tr);if(h)this.stn=Math.max(this.stn,Math.min(2.4,h))}else if(b.dps&&(b.trap!='fire'||tr.lit>0)&&(!b.power||G.powered)){this.hp-=b.dps*dt*.7;tr.hp-=1.6*dt;if(Math.random()<dt*4)this.hurtFx(0,0);if(this.hp<=0)this.die_(null)}}
 step_(dt,u,v,sp,face=true){this.mv(u*sp*dt,v*sp*dt);this.mvw=sp;if(face)this.ry+=angd(this.ry,Math.atan2(u,v))*Math.min(1,dt*10)}
 // 沿著流場走。前面有門窗擋著就打壞
 to(dt,fd,sp){const br=fd.dir(this.x,this.z,O_);let u=O_.x,v=O_.z;if(br&&br.hp>0&&!br.open){this.ry+=angd(this.ry,Math.atan2(br.x-this.x,br.z-this.z))*Math.min(1,dt*10);if((this.smT=(this.smT??.2)-dt)<=0){this.smT=.92;this.sk=0;this.swing(.8);if(Ra&&br.b?.own)Ra.al||alarm('有人在撬你家的門窗！',K.n+'來了');G.hooks.smash(br,[17,24,30,12][G.S.diff],this.zp)}return}
  if(O_.out&&Gd.blocked(this.x+u*.8,this.z+v*.8)){if(!(this.daT>0)){this.daT=1;for(const a of[.8,-.8,1.5,-1.5,2.3,-2.3]){const c=Math.cos(a*this.sd),s=Math.sin(a*this.sd),x=u*c+v*s,z=v*c-u*s;if(!Gd.blocked(this.x+x*.9,this.z+z*.9)){this.da=a*this.sd;break}}}}if(this.daT>0){this.daT-=dt;const c=Math.cos(this.da),s=Math.sin(this.da);[u,v]=[u*c+v*s,v*c-u*s]}this.step_(dt,u,v,sp)}
 swing(d){this.once('Sword_Attack',d);sfx('swing1',.35,1,this.x,this.z);send({a:'an',i:this.i,n:'Sword_Attack',d})}
 // 看得到的人：玩家和你的家人
 enemy(r){let b=null,bd=r;const ck=(q,k)=>{if(q.dead||Sw.isU(q.z)!==Sw.isU(this.z))return;const d=Math.hypot(q.x-this.x,q.z-this.z);if(d>=bd||d>r*k)return;if(d>1.2&&Gd.los(this.x,this.z,(q.x-this.x)/d,(q.z-this.z)/d,d)<d-.5)return;bd=d;b=q};for(const q of people())ck(q,q.crouch&&!(this.saw>0)?.5:1);if(this.md=='raid')for(const q of FV.values())if(q.root.visible||q.far<60)ck(q,1);return b}
 // 打架：拿槍的先瞄準（地上會有紅線），再開槍；沒槍的衝上來揮
 fight(dt,P){const c=P.car,px=c?c.x:P.x,pz=c?c.z:P.z,dx=px-this.x,dz=pz-this.z,d=Math.hypot(dx,dz)||.01,w=this.weapon(),gun=w.t=='gun',df=[1.25,1,.82,1.6][G.S.diff];this.dr=true;this.aP={x:px,z:pz,y:1.25};this.lx=px;this.lz=pz;const q=this.aimq;this.cT-=dt;
  if(q){q.t-=dt;this.ry+=angd(this.ry,q.a)*Math.min(1,dt*12);if(q.t<=0){this.aimq=null;if(q.m){const x=this.x+Math.sin(this.ry)*.9,z=this.z+Math.cos(this.ry)*.9;Bs.send('hit',{x:F2(x),z:F2(z),r:1.15,d:Math.min(15,8+w.dmg*.12),kn:3,w:.16,s:'rv'});for(const f of FV.values())if(!f.dead&&Math.hypot(f.x-x,f.z-z)<1.15)f.bit(10,this)}else this.fire(w,q)}return}
  if(gun){const see=d<16&&Gd.los(this.x,this.z,dx/d,dz/d,d,1)>=d-.6;this.ry+=angd(this.ry,Math.atan2(dx,dz))*Math.min(1,dt*9);if(see&&d>1.4&&this.cT<=0&&aimN<[1,2,3,1][G.S.diff]&&G.tick>aimT){aimN++;aimT=G.tick+[60,34,22,80][G.S.diff];const s=SHT[w.cl]||SHT.pis,ld=rn(0,.6),a=Math.atan2(dx+(P.vx||0)*ld,dz+(P.vz||0)*ld),len=Math.min(s[3]+(this.tw?6:0),Gd.los(this.x,this.z,Math.sin(a),Math.cos(a),s[3]+6,1)),t=rn(.8,1)*(G.S.diff==3?1.25:1);this.aimq={a,len,t};this.cT=rn(2.2,3.6)*df;Bs.send('line',{x:F2(this.x),z:F2(this.z),r:s[2],len:F2(len),a:F2(a),t:F2(t)});return}
   if(this.tw)return;if(!see)return this.to(dt,P.nav||G.nav,3.6);/* 邊打邊移動 */let u=0,v=0;if(d<5.5){u=-dx/d;v=-dz/d}else if(d>11){u=dx/d;v=dz/d}if((this.sdT=(this.sdT||0)-dt)<0){this.sdT=rn(.9,2.2);this.sd=Math.random()<.5?1:-1}u+=dz/d*this.sd*.8;v-=dx/d*this.sd*.8;const m=Math.hypot(u,v)||1;u/=m;v/=m;if(Gd.blocked(this.x+u*.6,this.z+v*.6)){this.sd=-this.sd;this.sdT=.8}else this.step_(dt,u,v,2.3,false);return}
  if(d<1.75){this.ry+=angd(this.ry,Math.atan2(dx,dz))*Math.min(1,dt*12);if(this.cT<=0&&G.tick>melT){melT=G.tick+[60,36,24,80][G.S.diff];this.cT=rn(1.4,2.1)*df;this.aimq={m:1,a:Math.atan2(dx,dz),t:.46*(G.S.diff==3?1.3:1)};this.swing(.9)}return}
  if(d<4&&Gd.los(this.x,this.z,dx/d,dz/d,d)>=d-.4)this.step_(dt,dx/d,dz/d,4);else this.to(dt,P.nav||G.nav,4)}
 fire(w,q){const s=SHT[w.cl]||SHT.pis,id=this.p.w.split(':')[1];this.recoil=.8;this.kk?.hit(0,rn(-1,1),1.8);Bs.send('shot',{x:F2(this.x),z:F2(this.z),a:F2(q.a),len:F2(q.len),n:s[0],d:s[1],r:s[2],w:id,s:'rv',y:this.tw||0});const u=Math.sin(q.a),v=Math.cos(q.a);for(const f of FV.values()){if(f.dead||f.car)continue;const a=(f.x-this.x)*u+(f.z-this.z)*v,l=Math.abs((f.x-this.x)*v-(f.z-this.z)*u);if(a>0&&a<q.len+.4&&l<s[2]+.2)f.bit(s[0]*s[1]*.55,this)}L.noise(this.x,this.z,16,'gun')}
 // 平常在據點
 camp(dt){this.inZ(0);if(this.hp<this.max)this.hp=Math.min(this.max,this.hp+dt*1.2);const a=this.act;if(this.foe(dt)){this.on_=0;return}if(this.dodge(dt)||this.med_(dt))return;
  if(this.turn&&!this.path){this.ry+=angd(this.ry,Math.atan2(this.turn[0].x-this.x,this.turn[0].z-this.z))*Math.min(1,dt*6);if((this.turn[1]-=dt)<0)this.turn=null;return}
  if(!a){if((this.t-=dt)<0)this.next();return}if(this.path){if(this.walk_(dt,!!G.nmW)){this.on_=0}return}
  if(!this.on_){this.on_=1;this.t=a.t;this.tw=a.tw?2.72:0}if(a.ry!=null)this.ry+=angd(this.ry,a.ry)*Math.min(1,dt*6);
  if(a.snd&&(this.kb-=dt)<0){this.kb=rn(.7,1.6);if(this.far<16)sfx(a.snd,.14,rn(.9,1.1),this.x,this.z)}
  if((this.t-=dt)<0)this.next()}
 next(){const a=job(this),same=this.tw&&a.tw;this.act=a;this.on_=0;if(same){this.path=null;return}if(a.tw||this.tw){/* 上下瞭望台 */this.tw=0;if(a.tw){this.x=a.x;this.z=a.z;this.path=null;this.tw=2.72;return}this.x=K.p.lad[0];this.z=K.p.lad[1]}if(Math.hypot(a.x-this.x,a.z-this.z)<.3){this.path=null;return}this.path=route(this.x,this.z,a.x,a.z);this.at=0;if(!this.path){if(a.nm||this.far>18||!this.root.visible){this.x=a.x;this.z=a.z}else{this.act=null;this.t=rn(2,4)}}}
 place(){const a=this.act=job(this);this.x=a.x;this.z=a.z;this.path=null;this.on_=0;this.tw=a.tw?2.72:0;this.ry=a.ry||0;this.t=a.t}
 // 車子衝過來就跳開。被撞到會生氣
 dodge(dt){if(this.tw)return false;for(const c of G.cars){const v=Math.hypot(c.vx||0,c.vz||0);if(v<2.5||Math.hypot(c.x-this.x,c.z-this.z)>7)continue;const s=Math.sin(c.r),k=Math.cos(c.r),dx=this.x-c.x,dz=this.z-c.z,a=dx*s+dz*k,l=dx*k-dz*s;if(Math.abs(l)<c.hw+.7&&a>-c.hl-.3&&a<c.hl+v*.7){const q=l>=0?1:-1;this.step_(dt,k*q,-s*q,5.2,false);if(v>4&&Math.abs(l)<c.hw+.2&&Math.abs(a)<c.hl+.3&&!(this.hcT>G.tick)){this.hcT=G.tick+60;const P=people().find(p=>p.car===c)||G.P;offend('car',this,P);this.stn=1;this.hurtFx(s,k);this.once('Hit_Chest',.7,true);sfx('flesh2',.6,1,this.x,this.z)}return true}}return false}
 // 翻臉以後守據點
 defend(dt){const e=this.enemy(this.saw>0?24:17);if(e){if(!(this.saw>0)&&(!warnT||warnT<G.tick)){warnT=G.tick+400;this.say2(pick(['就是他！','你還敢來！','別讓他跑了！']),1)}this.saw=7;for(const q of R.values())if(q!==this&&!q.dead&&q.md=='camp'&&Math.hypot(q.x-this.x,q.z-this.z)<26)q.saw=Math.max(q.saw,5)}const near=minD(this.x,this.z)<46;this.inZ(near?1:0);
  if(e){this.act=null;this.path=null;if(e!==G.P&&!e.nav)e.nav=null;return this.fight(dt,e)}this.dr=false;
  if(this.saw>0&&this.lx!=null&&!this.tw){const d=Math.hypot(this.lx-this.x,this.lz-this.z);if(d>2.2&&Math.hypot(this.x-C.x,this.z-C.z)<38){const P=people().find(p=>!p.dead)||G.P;return this.to(dt,P.nav||G.nav,3.2)}}
  const a=this.act;if(this.foe(dt))return;if(!a){if((this.t-=dt)<0)this.next();return}if(this.path){this.walk_(dt);return}if(!this.on_){this.on_=1;this.t=a.t}if(a.ry!=null)this.ry+=angd(this.ry,a.ry)*Math.min(1,dt*6);if((this.t-=dt)<0)this.next()}
 // 半夜來你家
 raid(dt){const q=Ra;this.saw=Math.max(this.saw,.5);this.inZ(1);if(!q){this.md='go';return}if(this.fle){this.dr=false;if(!FO||FO.tk!==q){FO=new Field();FO.tk=q;FO.flow(q.fx,q.fz)}if((this.flT=(this.flT||0)+dt)>45||this.flT>5&&minD(this.x,this.z)>34||minD(this.x,this.z)>48){this.gone=1;return}const e=this.enemy(2);if(e&&this.cT<-1)return this.fight(dt,e);this.cT-=dt;if(this.fp||Math.hypot(this.x-q.fx,this.z-q.fz)<6){/* 出了院子就一路往外跑 */this.fp=1;const H=TN.home,d=Math.hypot(this.x-H.cx,this.z-H.cz)||1;let u=(this.x-H.cx)/d,v=(this.z-H.cz)/d;for(const a of[0,.7,-.7,1.4,-1.4,2.2]){const c=Math.cos(a),s=Math.sin(a),x=u*c+v*s,z=v*c-u*s;if(!Gd.blocked(this.x+x*.8,this.z+z*.8)){u=x;v=z;break}}return this.step_(dt,u,v,4.4)}return this.to(dt,FO,4.4)}
  /* 追了半天打不到就算了，先拿東西 */if(this.ign>0)this.ign-=dt;const e=this.ign>0?null:this.enemy(15);if(e&&this.ftT>6){this.ftT=0;this.ign=9}else if(e&&!this.aimq&&this.mvw<.1)this.ftT=(this.ftT||0)+dt;if(e){q.see=1;q.al||alarm('有人闖進來了！',K.n+'來了');if(this.rl=='cov'||Math.hypot(e.x-this.x,e.z-this.z)<5||this.hp<this.max*.8)return this.fight(dt,e)}this.dr=false;
  if(Math.hypot(this.x-TN.home.cx,this.z-TN.home.cz)<13&&!q.nr){q.nr=1;if(q.wt)alarm(q.wt[0],q.wt[1])}
  const s=q.tg[this.ti%q.tg.length];if(!s)return this.run_();const fd=this.fd||(this.fd=new Field());if((this.fT=(this.fT||0)-dt)<0||fd.s!==s){this.fT=1.6;fd.s=s;fd.flow(s.x,s.z)}const at=fd.at(this.x,this.z),sd=Math.hypot(s.x-this.x,s.z-this.z);/* 擠不過去：夠近就伸手拿，太遠就換一個櫃子 */if(!this.gA&&(this.skT=(this.skT??1.6)-dt)<0){this.skT=1.6;const m=Math.hypot(this.x-(this.sx??99),this.z-(this.sz??99));this.sx=this.x;this.sz=this.z;this.sk=m<.7&&!(this.smT>0)?(this.sk||0)+1:0;if(this.sk>2&&sd>3.4){this.ti++;this.sk=0;return}}
  if(at<16||sd<1.6||this.sk>0&&sd<3.4){this.ry+=angd(this.ry,Math.atan2(s.x-this.x,s.z-this.z))*Math.min(1,dt*8);if(this.rl!='loot')return;if((this.gT=(this.gT??2.4)-dt)>0){if(!this.gA){this.gA=1;this.once('Interact',2.2);send({a:'an',i:this.i,n:'Interact',d:2.2});sfx('open',.4,1,this.x,this.z)}return}this.gT=null;this.gA=0;const L_=swipe(s.c,1);for(const[k,n]of L_){this.bag[k]=(this.bag[k]||0)+n;q.got[k]=(q.got[k]||0)+n}this.nG=(this.nG||0)+1;this.ti++;this.sk=0;if(this.nG>=[1,2,3,1][G.S.diff]){this.run_();for(const r of R.values())if(r.md=='raid'&&r.rl=='cov'&&[...R.values()].filter(o=>o.md=='raid'&&o.rl=='loot'&&!o.dead&&!o.fle).length==0)r.run_()}return}
  this.to(dt,fd,Math.hypot(this.x-TN.home.cx,this.z-TN.home.cz)<18?2.5:3.8)}
 run_(){if(this.md!='raid'||this.fle)return;this.fle=1;this.aimq=null;if(Ra&&!Ra.rn){Ra.rn=1;this.say2(pick(['走了走了！','撤！','東西拿了就走！']))}}
 // 屍群來的晚上，盟友過來幫忙
 // 聚落代表：站在門口等你來談
 vis_(dt){if(this.foe(dt))return;if(this.path){this.walk_(dt);return}const q=this.vp;if(q&&Math.hypot(q[0]-this.x,q[1]-this.z)>1.2&&this.go(q[0],q[1]))return;const P=G.P,d=Math.hypot(P.x-this.x,P.z-this.z);this.ry+=angd(this.ry,d<12?Math.atan2(P.x-this.x,P.z-this.z):q?.[2]||0)*Math.min(1,dt*5);if(d<7&&!this.hey_&&G.auth){this.hey_=1;if(!K.ix)this.say2('有事跟你商量，關於那一晚')}}
 aid(dt){if(!G.atk&&!RL.on){this.md='go';this.say2(pick(['收工','下次換你請客']),1);return}if(this.foe(dt)||this.med_(dt))return;const H=TN.home;if(this.path){this.walk_(dt,true);return}if((this.t-=dt)>0)return;this.t=rn(3,7);const z=G.Z.filter(z=>!z.dead&&!z.t.hu&&z.mode==2&&Math.hypot(z.x-H.cx,z.z-H.cz)<24).sort((a,b)=>Math.hypot(a.x-this.x,a.z-this.z)-Math.hypot(b.x-this.x,b.z-this.z))[0];const p=z?[this.x+clamp(z.x-this.x,-6,6)*.5,this.z+clamp(z.z-this.z,-6,6)*.5]:L.spot(H.cx,H.z1+5,1,8,true);if(p)this.go(p[0],p[1])}
 // 倒下的人：附近的同伴過去救，玩家也可以
 med_(dt){let q=this.rq;if(q&&(!q.dead||q.gone||q.dn>175)){q.by_=null;this.rq=q=null}if(!q){if((this.rT=(this.rT??1)-dt)>0)return false;this.rT=1.3;q=[...R.values()].find(e=>e!==this&&e.dead&&!e.gone&&e.md!='raid'&&e.dn>4&&(!e.by_||e.by_.dead||e.by_.gone)&&Math.hypot(e.x-this.x,e.z-this.z)<24);if(!q||this.tw)return false;q.by_=this;this.rq=q;this.path=null;this.act=null;this.rk=0}
  const d=Math.hypot(q.x-this.x,q.z-this.z);if(d>1.15){if(!this.path&&!this.go(q.x,q.z)){const u=(q.x-this.x)/d,v=(q.z-this.z)/d;this.step_(dt,u,v,3)}else this.walk_(dt,true);return true}
  this.path=null;this.ry+=angd(this.ry,Math.atan2(q.x-this.x,q.z-this.z))*Math.min(1,dt*9);if(!this.rk){this.rk=5;this.once('Fixing_Kneeling',5);send({a:'an',i:this.i,n:'Fixing_Kneeling',d:5})}if((this.rk-=dt)<=0){q.rise_();this.rq=null;q.by_=null;this.rk=0;q.say2(pick(['還活著…','謝了兄弟']),1);this.t=1}return true}
 rise_(){if(!this.dead)return;this.dead=false;this.one=null;this.hp=this.max*.5;this.pk=0;this.saw=0;this.zp.loot=null;this.zp.dt=0;this.inZ(0);this.act=null;this.path=null;this.t=1.5;const r=st();if(r)r.m[this.i]=0;sfx('cloth',.5,1,this.x,this.z)}
 // 去救倒下的玩家：一個人扶，其他人把殭屍引開
 help(dt){const q=Hp;if(!q){this.md='go';this.flT=0;return}const P=q.P;if(q.ok){if(this.foe(dt))return;this.t-=dt;return}
  const d=Math.hypot(P.x-this.x,P.z-this.z)||.01;if(this===q.med){if(d>1.3){this.rk=0;if((this.pT=(this.pT||0)-dt)<0||!this.path&&d>3){this.pT=1.6;if(!this.go(P.x,P.z)){this.np=(this.np||0)+1.6;if(this.np>3.5){const s=L.spot(P.x,P.z,.7,1.5)||[P.x+.7,P.z];this.x=s[0];this.z=s[1];this.np=0;this.path=null}}}if(this.path)this.walk_(dt,true);else this.step_(dt,(P.x-this.x)/d,(P.z-this.z)/d,3.8);return}
   this.path=null;this.ry+=angd(this.ry,Math.atan2(P.x-this.x,P.z-this.z))*Math.min(1,dt*9);if(!this.rk){this.rk=3.4;this.once('Fixing_Kneeling',3.4);send({a:'an',i:this.i,n:'Fixing_Kneeling',d:3.4});this.say2(pick(['撐住，我扶你','別睡，看著我']))}if((this.rk-=dt)<=0){this.rk=0;raise()}return}
  if(this.foe(dt))return;let z=null,m=20;for(const e of G.Z){if(e.dead||e.t.hu)continue;const k=Math.hypot(e.x-P.x,e.z-P.z);if(k<m){m=k;z=e}}if((this.pT=(this.pT||0)-dt)<0){this.pT=rn(.9,1.6);const a=z?Math.atan2(z.x-P.x,z.z-P.z):this.sd*1.5+this.i,s=L.spot(P.x+Math.sin(a)*Math.min(8,z?m-1.5:4),P.z+Math.cos(a)*Math.min(8,z?m-1.5:4),0,2.5);if(s)this.go(s[0],s[1]);if(z&&z.alert)z.alert(this.x,this.z);if(Math.random()<.25)this.say2(pick(['這邊！看這邊！','來啊！','把牠們引開！']),1)}if(this.path)this.walk_(dt,true)}
 // 陪玩家去一個地方：路上跟著走，到了那附近才動手
 inZn(){const q=st()?.sp;return!!q&&q.k=='go'&&Math.hypot(this.x-q.x,this.z-q.z)<46}
 foe(dt){if(this.md=='esc'&&!this.inZn())return false;return super.foe(dt)}
 esc(dt){const q=st()?.sp;if(!q||q.k!='go'){this.md='go';this.flT=0;return}this.p.fo=q.by;const P=this.lead();if(!P)return;const d=Math.hypot(P.x-this.x,P.z-this.z);/* 車子坐不下、跟丟了：自己想辦法跟上 */if(!this.car&&d>34&&Math.hypot(P.car?.vx||0,P.car?.vz||0)<2.5&&!Sw.isU(P.z)){const s=L.spot(P.x,P.z,5,10,true);if(s){this.x=s[0];this.z=s[1];this.trail.length=0;this.path=null}}if(!this.car&&this.med_(dt))return;this.fol(dt)}
 leave_(){if(this.dead)return;this.md='go';this.inZ(0);this.act=null;this.path=null;this.tw=0}
 off_(dt){this.dr=false;this.inZ(0);const P=G.P,d=Math.hypot(this.x-P.x,this.z-P.z)||1;if((this.flT=(this.flT||0)+dt)>30||this.flT>4&&minD(this.x,this.z)>32){this.gone=1;return}let u=(this.x-P.x)/d,v=(this.z-P.z)/d;for(const a of[0,.7,-.7,1.4,-1.4,2.2]){const c=Math.cos(a),s=Math.sin(a),x=u*c+v*s,z=v*c-u*s;if(!Gd.blocked(this.x+x*.8,this.z+z*.8)){u=x;v=z;break}}this.step_(dt,u,v,3.6)}});
let warnT=0,aimT=0,melT=0;

// ---- 得罪他們。回傳 true 表示真的翻臉
function offend(k,r,P){const s=st(),t=G.S.min;if(!s)return true;if(k=='shot'||k=='car'){if(!(s.wn>t-120)){s.wn=t;rep(-6);r?.say2(k=='car'?'會不會開車啊！':'喂！看好你的槍！');say(`${K.n}警告你，再一次就翻臉`,1);return false}}rep(k=='steal'?-22:-16);grudge(k=='steal'?30:20);s.hs=t+300;s.al=0;for(const q of R.values())if(!q.dead&&q.md=='camp'){q.saw=8;q.lx=P?.x;q.lz=P?.z;q.act=null;q.path=null}sfx('mad1',.6,1,r?.x,r?.z);say(`他們翻臉了！離開${K.kn}，或把他們打倒`,1);return true}
// 拿了據點裡的東西。被看到會翻臉；沒被看到他們也會發現少了東西，好感度照樣扣，只是扣得比較少
const LOW=-20;
function theft(v,q,P){const s=st();if(!P||ang())return;let w=null;for(const r of R.values()){if(r.dead||r.md!='camp')continue;const dx=P.x-r.x,dz=P.z-r.z,d=Math.hypot(dx,dz)||.01;if(d>(P.crouch?8.5:13)+(r.tw?5:0))continue;const f=Math.sin(r.ry)*dx/d+Math.cos(r.ry)*dz/d;if(d>2.6&&f<-.1)continue;if(d>1.2&&Gd.los(r.x,r.z,dx/d,dz/d,d)<d-.5)continue;w=r;break}
 if(w){w.say2('小偷！');offend('steal',w,P);news('rvsteal',{n:w.p.n});return}const n=Math.min(12,Math.max(2,Math.round(v/22)));grudge(n*.7);rep(-n);say(`沒有人看到，但他們會發現東西少了。好感度 −${n}（現在 ${s.rep}）${s.rep<=LOW?'。太低了，他們會去你家算帳':''}`,1)}
// 據點裡每一個能放東西的地方：三個箱子、辦公室和院子裡的櫃子
let YF=null,YT=null;const yardF=()=>{if(YT===TN.fur&&YF)return YF;YT=TN.fur;YF=[];const y=TN.byId.get(yard());for(const f of TN.fur.values())if(FT[f.t]?.cap&&(f.b===y&&y||!K.ix&&Math.hypot(f.x-C.x,f.z-C.z)<24))YF.push(f);return YF};
const vals=()=>{const m=new Map(),sm=c=>{let v=0;for(const k in c||{})if(c[k]>0&&ITEMS[k.startsWith('w:')?'':k]?.cat!='任務')v+=val(k)*c[k];return v};for(let i=0;i<3;i++)m.set(BX(i),[sm(G.S.cont[BX(i)]),BXP[i][0],BXP[i][1]]);for(const f of yardF())if(!f.gone)m.set(f.id,[sm(O.peek(f)),f.x,f.z]);return m};
function watch(){const V=vals();if(bv)for(const[k,q]of V){const o=bv.get(k);if(!o||q[0]>=o[0]-.5)continue;const P=people().filter(p=>!p.dead).sort((a,b)=>Math.hypot(a.x-q[1],a.z-q[2])-Math.hypot(b.x-q[1],b.z-q[2]))[0];if(P&&Math.hypot(P.x-q[1],P.z-q[2])<5)theft(o[0]-q[0],q,P)}bv=V;
 /* 第一次靠近他們的櫃子：先講清楚 */if(!G.S.flags.rvw&&!ang()&&!G.P.dead)for(const q of V.values())if(Math.hypot(G.P.x-q[1],G.P.z-q[2])<1.9){G.S.flags.rvw=1;g.ui_.toast('這裡的東西是'+K.n+'的。拿了會扣好感度，太低他們會去攻擊你家',1);break}}

// ---- 夜襲
function plan(){const S=G.S,r=st(),n=alive().length,w=war(),low=r.rep<=LOW;if(others().some(c=>c.st()?.rd||c.raiding()))return;/* 一個晚上最多一群人來 */if(n<3||S.day-r.ld<2||r.al||r.rd)return;if((S.hordes||[]).some(q=>!q.done&&q.day==S.day)||G.atk)return;if(!(r.gr>=25||low))return;/* 好感度太低：隔一晚就來一次，幾乎一定會來。只是記仇的話看機率 */if(Math.random()>(low?[.92,1,1,.75][S.diff]:.3+r.gr/130))return;r.rd={t:Math.round(S.min+rn(low?70:150,low?300:385)),n:clamp((low?3:2)+(w?1:0)+Math.floor(r.gr/28)+(S.day>10?1:0)-(S.diff==3?1:0),2,Math.min(6,n-1)),w:low?1:0};if(low){say(`${K.n}今晚在收拾傢伙，像是要去什麼地方。把門窗顧好`,1);log(`${K.n}對你很不滿，今晚可能會打過來。`)}}
// 從櫃子裡抓一把最值錢的。任務物品、擺出來的收藏不會動
function swipe(c,m){const L_=Object.keys(c).filter(k=>c[k]>0&&okK(k)).map(k=>{const v=val(k)*Math.min(c[k],pack(k)*2);return[k,(v>220?v*.3:v)*rn(.5,1.5)]}).sort((a,b)=>b[1]-a[1]).slice(0,m),o=[];for(const[k]of L_){const n=clamp(Math.ceil([45,70,100,30][G.S.diff]/val(k)),1,Math.min(c[k],Math.max(1,Math.floor(7/(O.itm(k).w||.01)))));c[k]-=n;if(c[k]<=0)delete c[k];o.push([k,n])}G.src=null;return o}
const spots=()=>Wh.spots().map(s=>({c:s.c,x:s.x,z:s.z,v:Object.keys(s.c).reduce((a,k)=>a+(okK(k)?val(k)*Math.min(s.c[k],12):0),0)})).filter(s=>s.v>8).map(s=>({...s,q:s.v*rn(.4,1.6)})).sort((a,b)=>b.q-a.q);
const lst=o=>{const L_=Object.entries(o).sort((a,b)=>val(b[0])*b[1]-val(a[0])*a[1]);return L_.slice(0,3).map(([k,n])=>`${O.itm(k).n} ×${n}`).join('、')+(L_.length>3?` 等 ${L_.length} 樣`:'')};
function guards(){const d=G.S.dog,H=TN.home,dh=d&&G.S.ldg&&d.st!='down'&&(d.st=='home'||Math.hypot((Dg.pos()?.x??d.x)-H.cx,(Dg.pos()?.z??d.z)-H.cz)<26);return{d:dh?d:null,k:dh&&U_.knows('guard'),w:F.on()?F.watch():0}}
function strike(n){const r=st(),S=G.S,H=TN.home;r.rd=null;r.ld=S.day;const who=people().filter(p=>!p.dead&&!Sw.isU(p.z)&&Math.hypot(p.x-H.cx,p.z-H.cz)<46);if(!who.length)return away(n);const a=Math.atan2(C.x-H.cx,C.z-H.cz)+rn(-.8,.8),L_=alive().filter(i=>i!=1&&i!=3&&(i!=0||war()||r.rep<=LOW)),o=[];while(o.length<n&&L_.length)o.push(L_.splice(Math.floor(Math.random()*L_.length),1)[0]);if(!o.length)return;
 /* 東西在地下室的話，走到地板門那裡去拿 */const hat=Bm.hb()?.hat,tg=spots().map(s=>Sw.isU(s.z)?hat?{...s,x:hat.x,z:hat.z}:null:s).filter(Boolean).slice(0,5);if(!tg.length)tg.push({c:{},x:H.cx,z:H.cz,v:0});Ra={t:0,k:0,n:o.length,got:{},tg,al:0,fx:H.cx+Math.sin(a)*31,fz:H.cz+Math.cos(a)*31};const G_=guards(),fm=F.on()?F.home().find(p=>p.ij<2&&F.task(p)=='guard'):null;if(G_.w)Ra.wn=[`${fm?.n||'守夜的人'}：外面有人影！`,K.n+'來了'];else if(G_.k)Ra.wn=[`${G_.d.n}對著外面叫個不停`,'有人靠近你家'];else if(G_.d)Ra.wt=[`${G_.d.n}突然站起來叫`,'有人在外面'];
 o.forEach((i,j)=>{const p=L.spot(H.cx+Math.sin(a)*43,H.cz+Math.cos(a)*43,0,9,true)||[H.cx+Math.sin(a)*40,H.cz+Math.cos(a)*40];const q=R.get(i);if(q){q.kill();R.delete(i)}const m=new(Man())(i,'raid');m.x=m.px=p[0];m.z=m.pz=p[1];m.rl=j<(o.length>3?3:Math.max(1,o.length-1))?'loot':'cov';m.ti=j%Math.max(1,Math.min(tg.length,3));R.set(i,m);m.inZ(1)});if(Ra.wn)setTimeout(()=>{if(Ra)alarm(...Ra.wn)},900)}
function alarm(t,s,net){if(!net){if(!Ra||Ra.al)return;Ra.al=1;send({a:'wk',t,s})}G.hooks.wake?.(t);G.ui.banner(t,s,true);sfx('sting',.7);if(G.S.dog&&Dg.live())sfx('bark1',.6,1,Dg.pos()?.x,Dg.pos()?.z)}
function finish(){const q=Ra,r=st();Ra=null;FO=null;if(!r)return;for(const m of R.values())if(m.md=='raid'&&m.dead&&!m.cnt)m.cnt=1;const lost=Object.keys(q.got).length;if(lost){const t=lst(q.got);grudge(-32);rep(2);g.wban('他們跑了','被拿走 '+t,true);log(`${K.n}半夜闖進來，拿走 ${t}。`);news('raid',{r:'lose',t,k:q.k})}else{grudge(-14);g.wban('把他們趕走了',q.k?`${q.k} 個人沒有回去`:'什麼都沒被拿走');log(`${K.n}半夜來過，被趕走了。`);sfx('win',.6);for(const p of people())if(p===G.P)G.S.mood=Math.min(100,G.S.mood+6);news('raid',{r:'win',k:q.k})}}
// 家裡沒有人：看門窗、守夜的人和狗擋不擋得住
function away(n){const G_=guards(),d=Df.rate(true)?.p??40,p=clamp(.86-d/100*.3-G_.w*.13-(G_.k?.22:G_.d?.1:0)+(n-3)*.05,.08,.9),r=st();if(Math.random()<p){const got={};let m=n;for(const s of spots().slice(0,6)){if(m--<=0)break;for(const[k,c]of swipe(s.c,1))got[k]=(got[k]||0)+c}if(!Object.keys(got).length)return;const o=TN.home.ops.filter(o=>o.ext&&!o.gone&&o.hp>0&&o.k!='gap').sort(()=>Math.random()-.5)[0];if(o)O.breakOp(o,1);const t=lst(got);grudge(-32);say(`你不在家的時候有人闖進去，拿走 ${t}`,1);log(`不在家時被${K.n}闖空門，少了 ${t}。`);news('raid',{r:'lose',t,k:0})}
 else{grudge(-14);const w=G_.k?`${G_.d.n}把他們趕跑了`:G_.w?'守夜的人把他們趕跑了':'門窗擋住了';say(`半夜有人想闖進你家，${w}`);log(`${K.n}想闖空門，${w}。`);news('raid',{r:'win',k:0})}}
const raiding=()=>!!Ra;

// ---- 盟友在屍群來時過來
let aidT=0,aidK=null;
function helpers(dt){const r=st(),hz=r?.sp?.k=='hz';if(!G.atk){if(aidK&&hz)endSup('done');aidK=null;return}if(!r?.al&&!hz||aidK===G.atk)return;if((aidT+=dt)<14)return;aidT=0;aidK=G.atk;const L_=hz?team(r.sp.n):alive().filter(i=>i!=1&&i!=3&&i!=0).slice(0,2),H=TN.home;if(!L_.length||minD(H.cx,H.cz)>46)return;for(const i of L_){const p=L.spot(H.cx,H.z1+8,3,12,true);if(!p)continue;const q=R.get(i);if(q){q.kill();R.delete(i)}const m=new(Man())(i,'aid');m.x=m.px=p[0];m.z=m.pz=p[1];R.set(i,m)}say(L_.length>3?`${K.n}來了 ${L_.length} 個人，和你一起守`:`${L_.map(name).join('和')}來幫忙了`);news('rvhelp',{k:L_.length})}

// ================= 6.0 救助和支援 =================
// Hp：正在救的那個人。r.sp：答應的支援（go 陪你去一個地方／hz 守屍潮）。r.sf 上次免費支援是哪一天，r.bk 派出去的人幾點回來
let Hp=null;
const squad=()=>[...R.values()].filter(r=>SUP.has(r.md));
// 派誰：攤子和瞭望台要留人
const team=n=>{const A_=alive().filter(i=>i!=seller()&&i!=3),c=chief();return[...A_.filter(i=>i!=c),...A_.filter(i=>i==c)].slice(0,n)};
const spawnM=(i,md,x,z)=>{const q=R.get(i);if(q){q.kill();R.delete(i)}const m=new(Man())(i,md);m.x=m.px=x;m.z=m.pz=z;m.ry=rn(0,6.28);R.set(i,m);return m};
// 派出去的人全部倒下：大家都撿回一條命，自己回聚落，這次就到此為止
function allDown(){const r=st();if(RL.on){/* 爆發夜：在你家重新站起來，再回去打 */for(const q of squad()){r.m[q.i]=0;q.gone=1}RL.t[K.ix]=G.tick+600;if(Hp&&!Hp.ok)Hp.no?.();Hp=null;say(`${K.n}全部倒下了，在屋裡包紮一下，馬上再出來`,1);return}for(const q of squad()){r.m[q.i]=0;q.gone=1}const h=Hp;Hp=null;if(r.sp){r.sp=null;say(`${K.n}撐不住了，互相扶著退回${K.kn}`,1);log(`${K.n}來支援，全部倒下後退回去了。`)}if(h&&!h.ok)h.no?.();r.bk=G.S.min+180}
// 玩家倒下的時候：看關係決定來不來。友好大概率，中立低一點，敵對不會
const odds=()=>{const a=att();return!here()||alive().length<4||ang()||squad().length||(st().bk||0)>G.S.min||st().rd&&G.S.min>st().rd.t-30?0:a>0?.85:a==0?.45:0};
function rescue(P,no){if(!G.auth||Sw.isU(P.z))return false;const L_=team(att()>0?5:4);if(L_.length<2)return false;const a0=rn(0,6.28),p0=L.spot(P.x+Math.sin(a0)*17,P.z+Math.cos(a0)*17,0,6,true)||L.spot(P.x,P.z,10,18,true);if(!p0)return false;Hp={P,no,t:0,ok:0};L_.forEach((i,j)=>{const s=L.spot(p0[0],p0[1],0,2.5,true)||p0,m=spawnM(i,'help',s[0],s[1]);if(!j)Hp.med=m});st().bk=G.S.min+120;if(G.sgc)st().bk=0;const t=`${K.n}趕來了`,s=`${name(L_[0])}過來扶${P===G.P?'你':P.nm||'隊友'}，其他人把殭屍引開`;G.ui.banner(t,s);sfx('radio',.5);send({a:'hb',t,s});log(`你倒下的時候，${K.n}趕來救人。`);return true}
function raise(){const q=Hp;if(!q||q.ok)return;q.ok=1;q.t=0;const P=q.P;if(P===G.P)G.hooks.upP?.();else G.ev({e:'rv',to:P.id,w:K.n});q.med?.say2(pick(['好了，站得起來嗎','欠我們一次','走，先離開這裡']));news('rvresc',{n:name(q.med?.i??chief())})}
function rescT(dt){const q=Hp;if(!q)return;q.t+=dt;if(q.ok){if(q.t>(RL.on?1:7)){Hp=null;if(RL.on){for(const m of R.values())if(m.md=='help')m.md='aid'}else st().bk=G.S.min+120}return}if(!q.P.dead){q.ok=1;q.t=0;return}if(q.med?.dead||q.med?.gone)q.med=squad().find(r=>!r.dead)||null;if(q.t>42||!q.med){const f=q.no;Hp=null;if(RL.on)for(const m of R.values())if(m.md=='help')m.md='aid';f?.()}}
// 爆發夜合作：離得最近、站著的那個直接過來扶
const nearAid=P=>{let b=null,d=70;for(const m of R.values())if(!m.dead&&m.md=='aid'){const q=Math.hypot(m.x-P.x,m.z-P.z);if(q<d){d=q;b=m}}return b?[d,b]:null};
function aidResc(P,m,no){if(Hp)return false;Hp={P,no,t:0,ok:0,med:m};m.md='help';m.path=null;m.rk=0;m.say2('撐住，我過來了！');return true}
// 暫時變成最友好，過後還原。add：撐過去之後多的好感
function hold(){const r=st();if(!r||r.ax||r.sv)return;r.sv=[r.rep,r.hs,r.gr,r.al];r.rep=100;r.hs=0;r.gr=0;r.rd=null;for(const q of R.values())if(q.md=='camp')q.calm()}
function unhold(add=0){const r=st();if(!r?.sv)return;const[a,h,g_,al]=r.sv,d=Math.min(0,r.rep-100);r.sv=null;r.rep=clamp(a+d+add,-100,100);r.hs=add?0:h;r.gr=add?0:g_;r.al=r.rep>=40?al:0}
// 集合到你家。k：最多幾個
function rally(on,k){if(!on){for(const q of[...R.values()])if(q.md=='aid'||q.md=='help'&&!Hp){if(q.dead){const r=st();if(r)r.m[q.i]=0;q.gone=1}else{q.md='go';q.flT=0}}return 0}const r=st();if(!here()||(RL.t[K.ix]||0)>G.tick)return 0;if(r.sp)endSup('lost');const H=TN.home;let n=0;for(const i of alive().slice(0,k)){const q=R.get(i);if(q&&(q.md=='aid'||q.md=='help')){if(!q.gone){n++;continue}}const p=L.spot(H.cx,H.cz,8,17,true);if(!p)continue;spawnM(i,'aid',p[0],p[1]);n++}return n}
function visit(on,j){const q=R.get(chief());if(!on){for(const m of R.values())if(m.md=='vis'){m.md='go';m.flT=0;m.path=null}return}const H=TN.home,o=H.ops.find(o=>o.front)||{x:H.cx,z:H.z1,ax:1,out:1},u=(j-1)*1.5,x=o.x+(o.ax?u:o.out*3.6),z=o.z+(o.ax?o.out*3.6:u);if(q?.md=='vis'&&!q.gone)return;const s=Gd.blocked(x,z)?L.spot(x,z,.3,3,true):[x,z];if(!s)return;const m=spawnM(chief(),'vis',s[0],s[1]);m.vp=[...s,o.ax?(o.out>0?0:PI):o.out*HP]}
// 支援的價錢。友好每十天有一次免費
const free=()=>{const r=st();return att()>0&&(r.sf==null||G.S.day-r.sf>=10)};
const supN=()=>{const a=att(),d=Math.min(40,G.S.day);return a>0?free()?0:Math.round(110+d*4):Math.round(260+d*9)};
const supM=()=>att()>0?6:3;
const supWhy=()=>{const r=st();return!here()?'沒有人在':att()<0?'他們不會幫敵人':r.sp?'已經答應過一次了':(r.bk||0)>G.S.min?'派出去的人還沒回來':team(2).length<2?'他們人手不夠':Ra?'現在不行':''};
const setS=o=>{T_.s=o};
function sup(d,M){const r=st(),S=G.S,w=supWhy(),to=(t,b)=>M===G.P?g.say(t,b):send({a:'to',to:M.id,t,b});if(w)return to(w,1);const fr_=free();if(fr_)r.sf=S.day;const by=M===G.P?'H':M.id,n=Math.min(supM(),team(8).length);
 if(d.k=='hz'){r.sp={k:'hz',n,t:Math.round(S.min)};talkAs(chief(),'屍潮來的那晚，我們會到');say(`${K.n}答應了，下一波屍潮會派 ${n} 個人過來`);log(`${K.n}答應幫你守下一波屍潮。`)}
 else{r.sp={k:'go',x:d.x,z:d.z,nm:d.nm,by,n,t:Math.round(S.min),ar:0};squadGo(M);talkAs(chief(),pick(['走吧，跟緊一點','早去早回']));say(`${K.n}派了 ${n} 個人，陪你去${d.nm}`);log(`${K.n}派人陪你去${d.nm}。`)}if(r.rep<20&&!r.al)rep(3);news('rvsup',{n,t:d.k=='hz'?'守屍潮':'去'+(d.nm||'外面')})}
function squadGo(M){const r=st();for(const i of team(r.sp.n)){const q=R.get(i),near=q&&!q.dead&&Math.hypot(q.x-M.x,q.z-M.z)<40?[q.x,q.z]:L.spot(M.x,M.z,3,9,true)||[M.x+1,M.z];const m=spawnM(i,'esc',near[0],near[1]);m.p.fo=r.sp.by;m.gi=0}let k=0;for(const q of squad())q.gi=k++}
function endSup(w){const r=st(),q=r?.sp;if(!q)return;r.sp=null;r.bk=G.S.min+120;if(q.k=='go'){say(w=='lost'?`${K.n}先回去了`:`${K.n}的人回去了`);for(const m of squad())if(!m.dead){m.md='go';m.flT=0;if(m.car)m.off()}}for(const m of squad())if(m.dead){r.m[m.i]=0;m.gone=1}}
// 陪你去的那一趟：到了、離開了、拖太久
function supT(){const r=st(),q=r.sp;if(!q||q.k!='go')return;const P=q.by=='H'?G.P:G.mates.find(m=>m.id===q.by&&m.on);if(!P){if(G.S.min-q.t>90)endSup('lost');return}if(!squad().length)return squadGo(P);const d=Math.hypot(P.x-q.x,P.z-q.z);if(!q.ar&&d<38){q.ar=Math.round(G.S.min);for(const m of squad())if(!m.dead){m.say2('到了。這裡交給我們，你去找東西');break}}if(q.ar&&d>80||q.ar&&G.S.min-q.ar>300||!q.ar&&G.S.min-q.t>600)endSup('done')}
const supInfo=()=>{const q=st()?.sp;return q?q.k=='hz'?`下一波屍潮會派 ${q.n} 個人過來`:`正陪人去${q.nm}${q.ar?'，已經到了':''}`:''};

// ---- 每一格
let wT=0,was=null,vT=0,grT=0;
function clear(){for(const r of R.values())r.kill();R.clear();unbuild();Ra=null;FO=null;bv=null;was=null;aidK=null;Hp=null;warnT=aimT=melT=0}
function tick(dt){const S=G.S;if(!K.on&&!R.size)return;if(!S||G.title){if(R.size||P_)clear();return}if(was!==S){clear();was=S}
 const on=here(),D_=minD(C.x,C.z);
 if((wT-=dt)<0){wT=.5;const nb=on&&Math.hypot(G.P.x-C.x,G.P.z-C.z)<(P_?125:112)||on&&G.auth&&D_<100;if(G.auth&&on)supT();if(G.auth&&RL.vis&&D_>=66){/* 代表在你家，不用靠近聚落也要顧著 */}if(nb&&!P_)build();else if(!nb&&P_)unbuild();
  if(G.auth&&g.live()){const r=st();if(on&&r.rd&&S.min>=r.rd.t){if(S.min>r.rd.t+200||G.atk)r.rd=null;else strike(r.rd.n)}
   for(let i=0;i<RO.length;i++){const q=R.get(i),w=on&&!r.m[i]&&D_<66;if(w&&!q){const m=new(Man())(i);m.place();m.px=m.x;m.pz=m.z;R.set(i,m)}else if(q&&(q.gone||q.md=='camp'&&!q.dead&&(!on||D_>74))){q.kill();R.delete(i)}else if(q?.dead&&!q.inz&&q.dn>180){q.kill();R.delete(i)}}
   if(on&&D_<34)watch();else bv=null}}
 aimN=0;for(const r of R.values())if(r.aimq&&!r.aimq.m)aimN++;
 for(const r of R.values())r.update(dt);
 if(Ra){Ra.t+=dt;const L_=[...R.values()].filter(r=>r.md=='raid'),up=L_.filter(r=>!r.dead&&!r.gone);if(Ra.t>170||Ra.k>=Math.ceil(Ra.n*.6))for(const r of up)r.run_();if(!up.length)finish()}
 if(G.auth){helpers(dt);rescT(dt)}
 // 燒東西的煙
 if(P_&&D_<80&&(smk-=dt)<0){smk=.28;puff(K.p.fire[0]+rn(-.1,.1),1.1,K.p.fire[1]+rn(-.1,.1),{vx:.3,vy:rn(1,1.7),c:0x5a5650,a:.3,s0:.25,s1:1.5,life:2.6});if(D_<40)puff(K.p.fire[0]+rn(-.12,.12),.9,K.p.fire[1]+rn(-.12,.12),{vy:rn(.8,1.4),c:0xff9a3a,a:.7,s0:.22,s1:.05,life:.5,add:true})}
 if(on&&(grT-=dt)<0){grT=2;greet()}
 if(P_)G.lampsD=1}
// 第一次靠近、平常路過
let gT=0;function greet(){const r=st(),P=G.P;if(P.dead||ang())return;let b=null,bd=11;for(const q of R.values())if(!q.dead&&q.md=='camp'&&q.far<bd&&q.i!=3){bd=q.far;b=q}if(!b)return;if(!r.met){run({a:'met'});b.say2(war()?'你還敢來。手放好，有話快說':K.hey||'站住。要換東西可以，手放在看得到的地方');b.turn=[P,5];g.ui_.toast(war()?'他們把你當敵人，但是不會先動手。找帶頭的人送東西，可以改善關係':'攤子可以換東西，找帶頭的人可以談事情',0);return}if(performance.now()<gT||bd>5)return;gT=performance.now()+rn(14e3,26e3);if(Math.random()<.6&&G.auth){b.say2(pick(r.al?HIA:r.rep<0?HIN:HI));if(!b.path)b.turn=[P,3]}}

// ---- 靠近時能做的事
function acts(add){if(!here())return;const P=G.P;for(const r of R.values()){if(!r.root.visible)continue;if(r.dead){if(r.md=='raid'||ang()&&r.md=='camp')continue;const d=Math.hypot(r.x-P.x,r.z-P.z);if(d<1.8)add(d*.5-.3,r.x,r.z,-.2,()=>({x:r.x,z:r.z,y:.6,n:r.p.n+'倒下了',acts:[{n:'救治',do:()=>g.busy(3.4,'救治'+r.p.n,()=>{if(r.dead){run({a:'rev',i:r.i});gain('aid',10);sfx('cloth',.8)}},{anim:'Fixing_Kneeling'}),off:null}]}));continue}if(r.md=='vis'){const d=Math.hypot(r.x-P.x,r.z-P.z);if(d<2.2)add(d*.5-.2,r.x,r.z,-.2,()=>({x:r.x,z:r.z,y:1.95,n:`${r.p.n}・${K.kn}的代表`,acts:[{n:'談爆發夜的事',do:()=>G.ui.open('sgt'),off:null}]}));continue}if(r.md=='esc'){const d=Math.hypot(r.x-P.x,r.z-P.z);if(d<1.7)add(d*.9+.6,r.x,r.z,.3,()=>({x:r.x,z:r.z,y:1.95,n:r.p.n+'・來支援的',acts:[{n:'到這裡就好，謝謝你們',do:()=>run({a:'bye'}),off:null}]}));continue}if(ang()||r.md!='camp'||r.tw)continue;const d=Math.hypot(r.x-P.x,r.z-P.z),sh=r.i===seller(),ch=r.i===chief();if(d>(sh?2.9:1.9))continue;add(d*(sh?.4:.6),r.x,r.z,-.1,()=>{const A_=[],n=(n,f,off)=>A_.push({n,do:()=>{r.turn=[P,6];f()},off:off||null});if(sh)n('換東西',()=>{clearT();G.ui.open('rv',{t:'trade',c:K.ix})},war()?'他們不跟敵人換東西。找帶頭的人送物資，關係好轉就能換':null);if(ch)n('談事情',()=>G.ui.open('rv',{t:'talk',c:K.ix}));n('聊聊',()=>{r.say2(Ld.gossip(.3)||pick(st().al?HIA:st().rep<0?HIN:HI));sfx('click',.3)});return{x:r.x,z:r.z,y:1.95,n:r.p.n+(ch?'・帶頭的':sh?'・攤子':''),acts:A_}})}
 if(P_)BXP.forEach(([x,z,n],i)=>{const d=Math.hypot(x-P.x,z-P.z);if(d<1.7)add(d*.7,x,z,0,()=>({x,z,y:.7,n:`他們的${n}`,acts:[{n:hostile()?'搜刮':'偷翻',do:()=>g.busy(hostile()?1.2:2.2,'翻箱子',()=>{G.S.cont[BX(i)]=G.S.cont[BX(i)]||{};G.ui.open('cont',{id:BX(i),n:'他們的'+n,cap:200});sfx('latch',.6)},{anim:'Fixing_Kneeling'}),off:null}]}))})}
const names=()=>{const o=[];for(const r of R.values())if(r.root.visible&&!r.dead&&r.far<(r.i==0||r.i==1?9:6.5)&&!(r.say?.u>performance.now()))o.push([r.x,1.98+(r.tw||0),r.z,r.p.n,hostile()||r.md=='raid'?2:st()?.al||r.md=='aid'?0:1]);return o};
const says=()=>{const o=[],t=performance.now();for(const r of R.values())if(r.say?.u>t&&r.root.visible&&!r.dead)o.push([r.x,2.15+(r.tw||0),r.z,r.say.t,0]);return o};
const hush=(n,d,dx,dz)=>{if(G.auth)n.hurtBy(d,dx,dz,.5,0,null);else{if(SUP.has(n.md))return;G.ev({e:'rvl',d:{a:'hit',c:K.ix,i:n.i,d:+d.toFixed(1),x:F2(dx),z:F2(dz)}});fx.blood(n.x,1.2,n.z,dx,dz,4)}};

// ---- 多人：看得到的人送給隊友
let cl_=null;const CL=()=>cl_||(cl_=Object.keys(A.clips));const TL=['','wrench'];
function rows(M){if(!R.size)return null;const o=[],c=CL();for(const r of R.values()){if(r.gone||Math.hypot(r.x-M.x,r.z-M.z)>66)continue;o.push([r.i+K.ix*16,Math.round(r.x*20),Math.round(r.z*20),Math.round(r.ry*30),Math.round((r.tw||0)*50),c.indexOf(r.lo),c.indexOf(r.up),Math.round(r.ts*20),(r.dr?1:0)|(r.hid?2:0)|(r.dead?4:0)|(r.inz?8:0)|(r.saw>0?16:0)|(MD.indexOf(r.md)<<5),TL.indexOf(r.tn||''),Math.max(0,Math.round(r.hp/r.max*100)),r.aP&&r.dr?Math.round(r.aP.x*10):0,r.aP&&r.dr?Math.round(r.aP.z*10):0])}return o.length?o:null}
function recvRows(L_,t){if(!G.S)return;const c=CL(),sn=new Set();for(const q of L_||[]){const qi=q[0]-K.ix*16;sn.add(qi);let r=R.get(qi);const x=q[1]/20,z=q[2]/20,f=q[8],n=name(qi);if(r&&(r.p.n!==n||r.dead&&!(f&4))){r.kill();R.delete(qi);r=null}if(!r){r=new(Man())(qi);r.tr=new Track(3);r.x=r.px=x;r.z=r.pz=z;R.set(qi,r)}r.sn=performance.now();r.tr.push(t,[x,z,q[3]/30]);r.tw=q[4]/50;if(f&4&&!r.dead)r.dead_();r.lo=c[q[5]]||'Idle_Loop';r.up=c[q[6]]||r.lo;r.ts=q[7]/20;r.dr=!!(f&1);r.hidN=!!(f&2);r.saw=f&16?1:0;r.md=MD[f>>5&7]||'camp';if(!r.dead)r.inZ(f&8?1:0);else r.inZ(SUP.has(r.md)?0:1);r.tool(TL[q[9]]||'');r.hp=q[10]*r.max/100;r.aP=r.dr?{x:q[11]/10,z:q[12]/10,y:1.25}:null;r.hid=r.hidN}
 for(const[i,r]of R)if(!sn.has(i)&&performance.now()-(r.sn||0)>1500){r.kill();R.delete(i)}}
const mark=()=>here()?{x:C.x,z:C.z,c:hostile()?'#b5342a':att()>0?'#2f8f6a':'#8a5a1c',nm:!K.ix&&G.hooks.nmDay?.()?1:0,n:!K.ix&&G.hooks.nmDay?.()?'今晚有夜市':hostile()?`${K.n}（敵對）`:st().al?`${K.n}（盟友）`:att()>0?`${K.n}（友好）`:K.n}:null;
const dbg=()=>({RO,Ra,plan,morning,appear,offend,theft,away,vals,watch,rep,grudge,newQ,restock,build,P_});
const CAMP={K,C,BXP,name,pic,st,here,alive,war,hostile,ang,att,LV,lvN,chief,seller,val,mk,sell,buy,okK,pack,clearT,mine,add,sum,peaceN,payK,deal,qText,qWhy,qOk,turnIn,rvk,bump,run,recv,hour,disband,born:()=>{if(!st())appear()},dropH:()=>{if(Hp){Hp.ok=1;Hp.t=0}},R,LOW,strike,raiding,odds,rescue,nearAid,aidResc,hold,unhold,rally,visit,free,supN,supM,supWhy,setS,endSup,supInfo,clear,tick,acts,names,says,hush,rows,recvRows,mark,dbg,get T_(){return T_}};return CAMP}

// ================= 每一群的設定 =================
const fill=(a,L)=>{a.length=0;a.push(...L)};
const blank=ix=>({ix,key:'rv'+(ix||''),on:0,C:{x:0,z:0,n:''},RO:[],PR:[],BXP:[],FP:[],PT:[],HI:[],HIA:[],HIN:[],p:{},rep:0,yard:()=>null});
const dress_=(K,t)=>{K.t=t.k;K.kn=t.kn;K.n=K.C.n=t.kn+'的人';K.rep=t.rep||0;K.hey=t.hey;K.fl=t.fl;K.sp=t.sp;K.want=t.want?new Set(t.want.split(' ')):null;for(const k of['RO','HI','HIA','HIN'])fill(K[k],t[k])};
for(let i=0;i<7;i++)CP.push(mk(blank(i)));
export const A0=CP[0];
// 廢車場：座標寫死，隨機小鎮時跟著平移
{const K=A0.K;dress_(K,YARD);K.on=1;K.yard=()=>TN.blds.find(b=>b.name=='廢車場辦公室')?.id||'b174'}
export function lay(){const K=A0.K,x=AO.y.x,z=AO.y.z,Y=YARD;K.C.x=478+x;K.C.z=497+z;const m=(L,i=0)=>L.map(p=>{const q=p.slice();q[i]+=x;q[i+1]+=z;return q});fill(K.PR,m(Y.PR,1));fill(K.BXP,m(Y.BXP));K.p={};for(const k in Y.p)K.p[k]=k=='sv'||k=='gv'?Y.p[k]:m([Y.p[k]])[0];fill(K.FP,Y.FP.map(([a,b])=>[a+x,b+z,Math.atan2(K.p.fire[0]-a-x,K.p.fire[1]-b-z)]));fill(K.PT,m(Y.PT));for(const c of CP)if(c.K.ix){c.clear();c.K.on=0}}
lay();
// 其他幾群：同一套擺法（16×11 公尺），找一塊空地轉個方向放下去。e＝[主題, x, z, 方向, 房子]
const HP_=Math.PI/2;
const LY={PR:[['rv_flag',-6.9,5,0,.16,.16],['rv_wall',-5.2,5.2,.03,1.15,.12,1],['rv_wall',-2.85,5.25,-.02,1.15,.12,1],['rv_wall',2.9,5.2,.04,1.15,.12,1],['rv_wall',5.25,5.25,-.03,1.15,.12,1],['rv_wall',-7.6,3.7,HP_,.12,1.15,1],['rv_wall',7.6,3.7,HP_+.04,.12,1.15,1],['rv_stall',5.1,1.5,-HP_,.55,1.15],['rv_fire',.4,-.6,.4,.32,.32],['rv_tower',6.5,-3.7,0,.86,.86],['tcrate',-6.3,-.6,HP_,.4,.55],['scrate',-3.9,2.9,.5,.45,.45],['tcrate',3.5,-4.7,.3,.55,.45],['u_radio',5.75,2.2,-1.2],['camptent',-5.5,-3.9,HP_,1.8,1.3,1],['camptent',-.6,-4.5,HP_+.02,1.8,1.25,1]],BXP:[[-6.3,-.6,'鐵箱'],[-3.9,2.9,'木箱'],[3.5,-4.7,'鐵箱']],
 p:{fire:[.4,-.6],meet:[-1.5,1.7,.2],tower:[6.5,-3.7,.4],lad:[5.1,-3.5],stall:[6.45,1.5,-HP_],gate:[0,4.5,0],gate2:[-2.3,3.9,.2],fix:[2.5,-3.7,2.4]},FP:[[-.1,.9],[1.5,.7],[2,-.7],[1.2,-2],[-1.1,-.4]],PT:[[-5.8,1.9],[-2.9,-1.6],[2.7,3.6],[4,-1.7],[0,2.9],[6.6,3.9],[-1.5,8],[4.5,8]]};
function seat(K,e){const[ti,cx,cz,r,bid,hero]=e,c=[1,0,-1,0][r],n=[0,1,0,-1][r],m=(u,v)=>[cx+u*c+v*n,cz-u*n+v*c],a=r*HP_;dress_(K,THEMES[ti]);if(hero){/* 死守之後搬來的：把你當英雄 */K.rep=100;K.hey='是你！守住那一晚的人。進來坐，想要什麼儘管說';fill(K.HI,HERO);fill(K.HIA,HERO)}K.C.x=cx;K.C.z=cz;K.yard=()=>bid;fill(K.PR,LY.PR.map(([g,u,v,ry,hw,hd,see])=>{const[x,z]=m(u,v);return[g,x,z,ry+a,...(hw?r%2?[hd,hw]:[hw,hd]:[]),...(see?[1]:[])]}));fill(K.BXP,LY.BXP.map(([u,v,t])=>[...m(u,v),t]));K.p={sv:[n,c],gv:[c,-n]};for(const k in LY.p){const[u,v,ry]=LY.p[k];K.p[k]=[...m(u,v),...(ry==null?[]:[ry+a])]}fill(K.FP,LY.FP.map(([u,v])=>{const[x,z]=m(u,v);return[x,z,Math.atan2(K.p.fire[0]-x,K.p.fire[1]-z)]}));fill(K.PT,LY.PT.map(([u,v])=>m(u,v)));K.on=1}
// 在一棟房子旁邊找空地。擋到東西、壓到馬路、在水裡都不行
function site(b,crop,w_=17,tol=6){const bad=(x,z)=>{if(x<4||z<4||x>OW-4||z>H-4)return 9;const a=Math.abs(x-Math.round(x/PT_)*PT_),e=Math.abs(z-Math.round(z/PT_)*PT_);if(a<RW+1.6||e<RW+1.6)return 3;if(bldAt(x,z))return 6;if(Wt.lakeAt(x,z,3))return 9;return Gd.blocked(x,z)?2:crop.has((x|0)+','+(z|0))?1:0};const x0=Math.floor(b.x0-w_),z0=Math.floor(b.z0-w_),w=Math.ceil(b.x1-b.x0+w_*2),h=Math.ceil(b.z1-b.z0+w_*2),I=new Float32Array((w+1)*(h+1));for(let j=0;j<h;j++)for(let i=0;i<w;i++)I[(j+1)*(w+1)+i+1]=bad(x0+i+.5,z0+j+.5)+I[j*(w+1)+i+1]+I[(j+1)*(w+1)+i]-I[j*(w+1)+i];
 let B=null,m=99;for(const[p,q]of[[17,14],[14,17]])for(let j=0;j+q<=h;j++)for(let i=0;i+p<=w;i++){const v=I[(j+q)*(w+1)+i+p]-I[j*(w+1)+i+p]-I[(j+q)*(w+1)+i]+I[j*(w+1)+i],cx=x0+i+p/2,cz=z0+j+q/2,d=Math.hypot(cx-b.cx,cz-b.cz)*.05;if(v>tol||v+d>=m)continue;m=v+d;/* 大門朝外：背對房子那一邊 */const r=p>q?cz>b.cz?0:2:cx>b.cx?1:3,o=1.3;B=[cx-[0,1,0,-1][r]*o,cz-[1,0,-1,0][r]*o,r]}return B}
const HERO=['你就是守住那一晚的人','我們是聽到你的事才搬過來的','小孩都在學你怎麼釘門','有你在，晚上睡得著了','那個東西真的比電線桿還高嗎','下次換我們站在前面'];
// 死守成功：再多幾群
export function addHeroes(n){const S=G.S,o=S.cps||[],l=o.length,q=choose(o,Math.min(n,6-l));if(q.length===l)return 0;for(const e of q.slice(l))e[5]=1;S.cps=q;const k=q.length-l;setup();for(let i=l;i<q.length;i++){const c=CP[i+1];S[c.K.key]=null;c.born?.()}return k}
function choose(had,more){const S=G.S,A=A0.K.C,o=[...(had||[])],ok=(x,z,r)=>o.every(e=>Math.hypot(e[1]-x,e[2]-z)>r)&&Math.hypot(A.x-x,A.z-z)>r&&Math.hypot(TN.home.cx-x,TN.home.cz-z)>85,sh=L=>L.map(v=>[Math.random(),v]).sort((a,b)=>a[0]-b[0]).map(e=>e[1]);const crop=new Set(TN.props.filter(p=>p.crop).map(p=>(p.x|0)+','+(p.z|0)));const n=had?o.length+more:1+Math.floor(Math.random()*3);for(const r of had?[120,80,50]:[120,80])for(const ti of sh(THEMES.map((_,i)=>i))){if(o.length>=n)break;if(o.some(e=>e[0]==ti))continue;const T=THEMES[ti];for(const b of sh(TN.blds.filter(b=>b.x1<OW&&!b.port&&!b.own&&T.at(b))).slice(0,7)){if(!ok(b.cx,b.cz,r))continue;const q=site(b,crop,T.w,T.tol);if(q&&ok(q[0],q[1],r-20)){o.push([ti,...q.map(v=>Math.round(v*10)/10),b.id]);break}}}return o}
let was=null,cu=0,wc='';
// 開始一輪：這個世界有哪幾群（房主決定一次，存在 S.cps）
function setup(){const S=G.S;if(!S.cps&&G.auth&&TN.blds.length)S.cps=choose();if(!S.cps)return false;wc=JSON.stringify(S.cps);CP.forEach((c,i)=>{if(!i)return;const e=S.cps[i-1];c.clear();c.K.on=0;if(e)seat(c.K,e)});return true}

// ================= 給其他程式用的：所有聚落合在一起 =================
export const cur=()=>CP[cu]||A0;
export const sel=i=>{cu=+i||0};
export const any=()=>CP.some(c=>c.st());
export const live=()=>CP.filter(c=>c.K.on&&c.st());
export const camps=()=>CP.filter(c=>c.K.on);
export const hour=h=>{for(const c of CP)c.hour(h)};
export function clear(){was=null;RL.on=RL.vis=false;RL.t=[];for(const c of CP)c.clear();G.hu=null}
export function tick(dt){const S=G.S;if(!S||G.title){if(was){clear()}return}if(was!==S||G.tick%64==0&&JSON.stringify(S.cps)!==wc){if(!setup()){A0.tick(dt);return}was=S}for(const c of CP)c.tick(dt);const M=[];for(const c of CP)for(const r of c.R.values())M.push(r);
 if(G.auth){const L_=M.filter(r=>!r.dead&&!r.tw&&!r.car);const base=F.on()&&S.lh!==0?(G.fkA||[]).filter(f=>!f.hu):[];G.fkA=L_.length||base.length?[...base,...L_]:null}
 G.hu=M.length?M.filter(r=>!r.dead&&!r.inz&&r.md!='raid'&&!r.car):null}
const all=f=>{const o=[];for(const c of CP)if(c.R.size)o.push(...f(c));return o};
export const acts=add=>{for(const c of CP)if(c.K.on)c.acts(add)};
export const names=()=>all(c=>c.names());
export const says=()=>all(c=>c.says());
export const marks=()=>CP.filter(c=>c.K.on).map(c=>c.mark()).filter(Boolean);
export const rows=M=>{const o=all(c=>c.rows(M)||[]);return o.length?o:null};
export const recvRows=(L_,t)=>{const o=CP.map(()=>[]);for(const q of L_||[])o[q[0]>>4]?.push(q);CP.forEach((c,i)=>{if(o[i].length||c.R.size)c.recvRows(o[i],t)})};
export const recv=(d,M)=>{if(d)CP[d.c||0]?.recv(d,M)};
// 爆發夜：所有人到你家集合／代表在門口等。畫面上的人太多會卡，手機最多 10 個、電腦最多 26 個，其他人在旁邊輪替
export function rally(on){if(!on){if(RL.on){RL.on=false;for(const c of CP)c.rally(false)}return}RL.on=true;const H=TN.home;if(minD(H.cx,H.cz)>90)return;const L_=camps().filter(c=>c.here()),m=G.maxZ<30?10:26;let n=m;L_.forEach((c,i)=>{n-=c.rally(true,Math.max(1,Math.min(8,Math.ceil(n/(L_.length-i)))))})}
export function reps(on){if(!on){if(RL.vis){RL.vis=false;for(const c of CP)c.visit(false)}return}RL.vis=true;if(minD(TN.home.cx,TN.home.cz)>70)return;camps().filter(c=>c.here()&&c.alive().length).forEach((c,i)=>c.visit(true,i))}
// 有人倒下：交情最好的先問，願意來的第一群就來
export function rescue(P,no){if(!G.S||G.S.lr===0||G.S.phase=='prep')return false;if(RL.on&&G.sgc){let b=null;for(const c of CP){const q=c.K.on&&c.nearAid(P);if(q&&(!b||q[0]<b[0]))b=[...q,c]}if(b&&b[2].aidResc(P,b[1],no))return true;if(!b)return false}for(const c of CP.filter(c=>c.K.on&&c.st()).sort((a,b)=>b.st().rep-a.st().rep)){const o=c.odds();if(o&&Math.random()<o&&c.rescue(P,no))return true}return false}
G.hooks.rvk=z=>{for(const c of CP)if(c.K.on)c.rvk(z)};
G.hooks.campnear=(x,z,r=30)=>CP.some(c=>c.K.on&&c.st()&&!c.st().ax&&Math.hypot(c.C.x-x,c.C.z-z)<r);
// 沒有打中殭屍的子彈、拳頭、爆炸
G.hooks.hush=(n,d,dx,dz)=>n.cp.hush(n,d,dx,dz);
G.hooks.rmelee=w=>{const P=G.P;for(const n of G.hu||[]){if(SUP.has(n.md))continue;const dx=n.x-P.x,dz=n.z-P.z,d=Math.hypot(dx,dz)||.01;if(n.tw||d>(w.range||1.6)+.3||Math.abs(angd(P.ry,Math.atan2(dx,dz)))>(w.arc||.8))continue;G.hooks.hush(n,w.dmg,dx/d,dz/d);sfx('flesh1',.6,1,n.x,n.z);return true}return false};
G.hooks.rblast=(x,z,r,d)=>{if(!G.auth)return;for(const n of[...(G.hu||[])]){const q=Math.hypot(n.x-x,n.z-z);if(q<r+.3){const s=n.cp.st();if(s)s.wn=G.S.min;n.hurtBy(d*(1-.6*q/r),(n.x-x)/(q||1),(n.z-z)/(q||1),3,0,null)}}};
export const dbg=()=>({setup,choose,seat,site,A0,CP});
