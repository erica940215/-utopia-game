// 廢車場的人：第 3 天起，另一群倖存者佔住廢車場。可以交易、幫忙、結盟，也可以搶他們。他們會記仇，半夜來你家拿回去
// 人和打鬥由房主算，隊友照著演。S.rv：rep 交情 -100～100、gr 記的仇、al 結盟、hs 翻臉到幾時、m 每個人死在哪天（0 活著）、gn 第幾任、st 攤子的貨、q 委託、rd 今晚要來的時間
import {A,T,prop} from './assets.js';
import {X,fx,puff} from './gfx.js';
import {G,rn,pick,clamp,angd,minD,people} from './actors.js';
import {AO,TN,Gd} from './town.js';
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
import * as g from './game.js';
import {character} from './assets.js';
import {sfx} from './sfx.js';
const PI=Math.PI,HP=PI/2,F2=v=>Math.round(v*100)/100;
export const C={x:478,z:497,n:'廢車場的人'};
export const DAY0=3;
// 隨機小鎮：整個據點跟著廢車場搬
const X_=v=>v+AO.y.x,Z_=v=>v+AO.y.z;let OF={x:0,z:0};
export function lay(){const dx=AO.y.x-OF.x,dz=AO.y.z-OF.z;OF={...AO.y};C.x+=dx;C.z+=dz;for(const p of PR){p[1]+=dx;p[2]+=dz}for(const A_ of[BXP,FP,PT])for(const p of A_){p[0]+=dx;p[1]+=dz}}
// 廢車場的那間辦公室
const yard=()=>TN.blds.find(b=>b.name=='廢車場辦公室')?.id||'b174';

// ---- 八個人。死了會有新的人補上，名字往下換
const RO=[
 {k:'boss',n:['鐵姐','紅姐','蘭姐'],v:'z7',f:1,i:3,h:['mask0','band','pad'],w:'w:shotgun',hp:165},
 {k:'shop',n:['老算盤','財叔','福伯'],v:'npc4',f:0,i:1,h:['gls','band'],w:'w:pistol',hp:95},
 {k:'gate',n:['大熊','石頭','阿虎'],v:'za',f:0,i:2,h:['mask2','band'],w:'w:bat:60',hp:150},
 {k:'tower',n:['鷹眼','阿準','瞇瞇'],v:'zadv',f:0,i:0,h:['mask','band'],w:'w:rifle',hp:85},
 {k:'',n:['火柴','小四','阿丁'],v:'z3',f:0,i:4,h:['mask','band'],w:'w:pistol',hp:100},
 {k:'',n:['阿刺','小寒','阿梅'],v:'z8',f:1,i:2,h:['mask2','band'],w:'w:smg',hp:95},
 {k:'',n:['小刀','阿刃','瘦皮'],v:'z2',f:0,i:5,h:['mask','band'],w:'w:machete:60',hp:110},
 {k:'fix',n:['阿彬','扳手','油條'],v:'z1',f:0,i:3,h:['helm','band'],w:'w:axe:70',hp:120}];
const DM=[.85,1,1.2,.6];
export const name=i=>{const r=RO[i],q=G.S.rv?.gn?.[i]||0;return r.n[q%r.n.length]};
const man=i=>{const r=RO[i];return{id:'rv'+i,i:r.i+(G.S.rv?.gn?.[i]||0)*2,v:r.v,f:r.f,j:'guard',t:'hard',st:'fol',w:r.w,h:r.h,n:name(i),hp:100,ij:0,md:60,fd:60}};
export const pic=i=>photo('rv'+i+'_'+(G.S.rv?.gn?.[i]||0)+A.vk,(sc,cam)=>{const p=man(i),k=character(p.v),o=look(k,p);k.act('Idle_FoldArms_Loop').play();k.mixer.update(.4);k.root.rotation.y=.32;sc.add(k.root);k.root.updateMatrixWorld(true);const h=k.B.Head.getWorldPosition(new T.Vector3());cam.position.set(h.x+.05,h.y+.1,h.z+1.7);cam.lookAt(h.x,h.y+.02,h.z);return()=>{o.off();k.root.removeFromParent();k.mesh.skeleton.dispose()}});

// ---- 狀態
export const st=()=>G.S?.rv;
export const here=()=>{const S=G.S,r=S?.rv;return!!(r&&!r.ax&&S.lr!==0&&S.phase!='prep')};
export const alive=()=>{const r=st();return r?RO.map((_,i)=>i).filter(i=>!r.m[i]):[]};
export const war=()=>(st()?.rep??0)<=-30;
export const hostile=()=>{const r=st();return!!r&&(war()||r.hs>G.S.min)};
export const LV=[[-100,'仇人'],[-30,'不信任你'],[0,'點頭之交'],[20,'熟客'],[50,'信得過的人'],[70,'自己人']];
export const lvN=()=>{const r=st();if(r.al)return'盟友';let t='';for(const[v,n]of LV)if(r.rep>=v)t=n;return r.rep<=-30?'仇人':t};
// 誰出來談、誰顧攤子。死了就由別人頂
export const chief=()=>alive().includes(0)?0:alive().filter(i=>i!=1&&i!=3)[0]??alive()[0];
export const seller=()=>alive().includes(1)?1:chief();
const log=t=>{const S=G.S;S.log.push([Math.max(0,S.day),t]);if(S.log.length>90)S.log.splice(1,1)};
const send=d=>{if(G.net)G.ev({e:'rvl',d})};
const news=(k,d={})=>{G.hooks.nw?.(k,d);send({a:'nw',k,d})};
const say=(t,b)=>g.wsay(t,b);
function rep(n){const r=st(),a=r.rep;r.rep=clamp(Math.round(a+n),-100,100);if(r.al&&r.rep<40){r.al=0;say('廢車場的人說，之前講好的不算了',1);log('和廢車場的人不再是盟友。')}if(a>-30&&r.rep<=-30){r.hs=0;say('廢車場的人把你當成敵人了',1);log('和廢車場的人結下樑子。');news('rvwar',{n:name(chief()??0)})}}
const grudge=n=>{const r=st();r.gr=clamp(Math.round(r.gr+n),0,100)};
const fresh=(q)=>({d:G.S.day,rep:q?-5:0,gr:0,al:0,hs:0,m:RO.map(()=>0),gn:RO.map((_,i)=>q?(q.gn[i]||0)+1:0),st:{},q:null,qd:G.S.day,rd:null,ld:-9,met:0,ax:0,pt:0,ms:0,tp:0,nq:1});
function appear(q){const S=G.S;S.rv=fresh(q);restock(1);for(let i=0;i<3;i++)fillBox(i,1);S.flags.clr=S.flags.clr||{};S.flags.clr[yard()]=1;sweep();newQ();say(q?'廢車場又有人住進去了，換了一批人':'廢車場那邊冒著煙，好像有人住進去了');log(q?'廢車場換了一批人。':'廢車場來了一群人，有攤子可以換東西。');sfx('radio',.4,.9)}
const sweep=()=>{for(let i=G.mz.length-1;i>=0;i--){const m=G.mz[i];if(!m.u&&Math.hypot(m.x-C.x,m.z-C.z)<34)G.mz.splice(i,1)}};

// ---- 價錢：他們賣得比較貴，交情越好越便宜
const CV={食物:9,材料:6,醫療:20,工具:15,裝備:260,投擲:45,彈藥:2,其他:4,種子:6,書:16,配件:150,車件:170,狗用品:30};
export const val=k=>{const i=O.itm(k);if(i.wp){const w=WEAPONS[i.wp];let v=i.p||w.p||320;if(w.dur&&i.dur!=null)v*=.35+.65*Math.min(1,i.dur/w.dur);return v}return i.p||CV[i.cat]||4};
const WANT=new Set('fuel aid antib antib suture saline can canred mre jerky dfish engine a556 a308 powder rice'.split(' '));
export const mk=()=>{const r=st();return r.al?1.05:r.rep>=50?1.15:r.rep>=20?1.3:r.rep>=0?1.45:1.8};
export const sell=k=>val(k)*mk();
export const buy=k=>val(k)*(WANT.has(k)?.85:.62);
export const okK=k=>{const i=O.itm(k);return!!i?.n&&!i.live&&i.cat!='任務'&&k!='empty'&&k!='rawater'&&!/^(tr_|trophy|core|sp_|ntok)/.test(k)&&!(i.wp&&(i.wp=='fist'||!WEAPONS[i.wp]))};
// 便宜又小的一次算一把
export const pack=k=>ITEMS[k]?.cat=='彈藥'&&k!='a40'?k=='a9'||k=='a556'?10:5:k=='nails'?20:1;
const SP=[['a9',40,30,.8],['a12',12,12,.55],['a556',24,24,.45],['a308',8,8,.2],['bolt',8,7,.25],['arrow',10,10,.4],['tkn',2,3,.2],['harp',1,2,.12],['bandage',3,3,.9],['bandaid',4,4,.6],['salve',2,2,.5],['aid',1,1,.45],['antib',1,1,.35],['pills',2,3,.5],['suture',1,1,.3],['alcohol',1,2,.4],['can',4,5,.9],['water',5,5,.8],['mre',2,2,.4],['fuel',2,2,.65],['engine',1,1,.4],['parts',3,4,.6],['metal',5,5,.5],['wire',3,4,.4],['powder',2,3,.4],['rope',2,2,.3],['tape',2,3,.4],['nails',60,60,.5],['gren',1,2,.25],['flashb',1,1,.2],['dogfd',3,2,.4],['smokes',2,2,.5],['lockpick',1,1,.3],['wine',1,1,.3],['kneep',1,0,.2],['tglov',1,0,.15],['boots',1,0,.2],['kevlar',1,0,.1],['gasm',1,0,.12],['dgv1',1,0,.3]];
const GN=['smg','apistol','shotgun','sawed','ak','katana','xbow','combat','pdw','magnum','machete:70','axe:80','m4','dmr','bow','cbow','lever','dbl','tommy','flareg','harpg','nailg','taser:60','scythe:60','shieldw:200','golf:45'],CP=()=>Object.keys(ITEMS).filter(k=>ITEMS[k].cat=='車件'&&ITEMS[k].p>0),MP=()=>Object.keys(ITEMS).filter(k=>ITEMS[k].cat=='配件'&&ITEMS[k].p>0);
function restock(all){const r=st(),o=r.st;/* 每天早上換掉一部分 */for(const k in o)if(all||Math.random()<.4)delete o[k];for(const[k,a,b,p]of SP)if(!o[k]&&ITEMS[k]&&Math.random()<p*(all?1:.55))o[k]=a+Math.round(Math.random()*b);const sp=c=>Object.keys(o).some(c);if(!sp(k=>k[1]==':')&&Math.random()<.55)o['w:'+pick(GN)]=1;if(!sp(k=>ITEMS[k]?.cat=='車件')&&Math.random()<.5)o[pick(CP())]=1;if(!sp(k=>ITEMS[k]?.cat=='配件')&&Math.random()<.5)o[pick(MP())]=1;
 const L_=Object.keys(o);while(L_.length>22)delete o[L_.splice(Math.floor(Math.random()*L_.length),1)[0]]}

// ---- 攤子：把你要給的、想要的放上來，兩邊的價錢自己會算
export const T_={g:{},t:{},m:''};
export const clearT=m=>{T_.g={};T_.t={};T_.m=m||''};
export function mine(){const o={};if(!G.S)return o;for(const w of G.S.weps)if(!w.lk){const k=wk(w);if(okK(k))o[k]=(o[k]||0)+1}for(const s of O.sources())for(const k in s)if(s[k]>0&&okK(k))o[k]=(o[k]||0)+s[k];return o}
const wk=e=>{const w=WEAPONS[e.id],d=w.dur?Math.round(e.dur):'';return'w:'+e.id+(e.m?`:${d}:${e.m}`:d!==''?':'+d:'')};
export function add(s,k,n){const have=s=='g'?mine()[k]||0:st().st[k]||0,q=T_[s],v=clamp((q[k]||0)+n*pack(k),0,have);if(v)q[k]=v;else delete q[k]}
export const sum=()=>{let a=0,b=0;for(const k in T_.g)a+=buy(k)*T_.g[k];for(const k in T_.t)b+=sell(k)*T_.t[k];return[Math.floor(a+.01),Math.ceil(b-.01)]};
export const peaceN=()=>{const r=st();return Math.round(50+Math.max(0,-r.rep)*3+r.gr*2)};
export const payK=(k,n)=>{const S=G.S;if(k[1]==':'){while(n>0){const i=S.weps.findIndex(w=>!w.lk&&wk(w)===k);if(i<0)break;const w=S.weps[i],am=WEAPONS[w.id].ammo;if(am&&w.mag)S.inv[am]=(S.inv[am]||0)+w.mag;S.weps.splice(i,1);if(S.cur==i)S.cur=-1;else if(S.cur>i)S.cur--;G.P.setW();n--}}if(n>0)O.payX(k,n)};
export function deal(){const S=G.S,r=st(),[a,b]=sum(),M=mine(),pc=T_.m=='peace';if(!Object.keys(T_.g).length&&!Object.keys(T_.t).length)return false;for(const k in T_.g)if(!(M[k]>=T_.g[k]))return g.say('東西不夠了',1),clearT(T_.m),false;for(const k in T_.t)if(!(r.st[k]>=T_.t[k]))return g.say('那樣東西剛剛賣掉了',1),clearT(T_.m),false;
 if(pc?a<peaceN():a<b)return g.say(pc?'他們說這樣還不夠':'還差一點，他們不肯換',1),false;for(const k in T_.g)payK(k,T_.g[k]);if(!pc)for(const k in T_.t)O.give(k,T_.t[k]);G.src=null;sfx('pack',.7);sfx('coin',.4);const d={a:pc?'peace':'deal',g:T_.g,t:T_.t,v:a-b};run(d);if(!pc)G.hooks.nw?.('rvdeal');clearT(T_.m);G.ui.hud();return true}

// ---- 委託
const QI=[['fuel',2],['antib',1],['aid',1],['a12',20],['a9',60],['can',8],['wire',4],['engine',1],['cloth',12],['powder',3],['bandage',6],['parts',5],['wood',15],['water',10],['jerky',4]];
const QR=[{a9:60},{a12:20},{a556:40},{aid:1},{antib:1},{fuel:3},{gren:2},{mre:4},{parts:8},{powder:5},{m_red:1},{m_ext:1},{cp_rack:1},{cp_off:1},{kevlar:1}];
function newQ(){const r=st();r.qd=G.S.day;const n=r.nq=(r.nq||0)+1;if(Math.random()<.62){const[k,c]=pick(QI);r.q={t:'it',k,n:c,o:0,id:n,rw:pick(QR.filter(q=>!q[k]))}}else r.q={t:'zk',n:Math.round(rn(10,18)*[.8,1,1.2,.6][G.S.diff]),c:0,o:0,id:n,rw:pick(QR)}}
export const qText=q=>q.t=='it'?`帶${ITEMS[q.k].n} ×${q.n} 過來`:`清掉廢車場附近的殭屍 ${q.n} 隻`;
export const qWhy=q=>q.t=='it'?{fuel:'發電機快沒油了。',antib:'有個小的在發燒，不能再拖。',aid:'昨天有人被鐵皮割到，很深。',can:'倉庫剩三天的量，我不想跟大家講。',engine:'那台貨車只差這個就能動了。',water:'水塔裡面有東西。別問是什麼。',wood:'圍牆東邊那段快倒了。',cloth:'有人縫東西縫到沒布了。'}[q.k]||'我們這邊快用完了。':'牠們晚上一直來撞圍欄，大家都沒睡好。你在這附近看到就順手清一清。';
export const qOk=()=>{const q=st()?.q;return!!q&&(q.t=='it'?(mine()[q.k]||0)>=q.n:q.c>=q.n)};
export function turnIn(){const q=st().q;if(!q||!qOk())return;if(q.t=='it')payK(q.k,q.n);for(const k in q.rw)O.give(k,q.rw[k]);sfx('win',.5);g.say('鐵姐說話算話：'.replace('鐵姐',name(chief()))+Object.entries(q.rw).map(([k,n])=>`${O.itm(k).n} ×${n}`).join('、'));run({a:'qdone',id:q.id});G.ui.hud()}
G.hooks.rvk=z=>{const r=st();if(!here()||!G.auth||z.t.rat||z.t.hu)return;const q=r.q;if(q?.t=='zk'&&q.o&&q.c<q.n&&Math.hypot(z.x-C.x,z.z-C.z)<95){q.c++;if(q.c==q.n)say('廢車場附近清得差不多了，可以回去找他們')}};

// ---- 你做的事（隊友的由房主執行）
export const bump=n=>rep(n);
export const run=d=>{if(G.auth)exec(d,G.P);else G.ev({e:'rvl',d})};
export function recv(d,M){if(!d)return;if(!G.auth){const r=R.get(d.i);switch(d.a){case'say':r?.say2(d.t);break;case'nw':G.hooks.nw?.(d.k,d.d);break;case'wk':alarm(d.t,d.s,1);break;case'die':if(r&&!r.dead)r.dead_();if(r){r.zp.loot=d.l||{};r.inZ(1)}break;case'an':r?.once(d.n,d.d);break}return}if(M)exec(d,M)}
function exec(d,M){const r=st(),S=G.S;if(!r)return;switch(d.a){
 case'deal':{for(const k in d.t){r.st[k]=(r.st[k]||0)-d.t[k];if(!(r.st[k]>0))delete r.st[k]}for(const k in d.g)if(k[1]!=':'||Math.random()<.6)r.st[k]=(r.st[k]||0)+Math.ceil(d.g[k]*.6);/* 多給的會記在心裡，一天最多 8 分 */const q=Math.min(8-r.pt,1+Math.floor(Math.max(0,d.v)/22));if(q>0){r.pt+=q;rep(q);if(d.v>=44)talkAs(seller(),pick(['多的我記著，謝了','你這人可以']))}else talkAs(seller(),pick(['成交','慢走，看路']));break}
 case'peace':r.rep=Math.max(r.rep,-5);r.gr=0;r.hs=0;for(const q of R.values())if(q.md=='camp')q.calm();say('廢車場的人把東西收下了，這件事算過去了');log('送東西給廢車場的人，和解了。');news('rvpeace',{n:name(chief())});break;
 case'acc':if(r.q)r.q.o=1;break;
 case'qdone':if(r.q?.id===d.id){r.q=null;r.qd=S.day;rep(14);grudge(-20);log('幫了廢車場的人一個忙。')}break;
 case'ally':if(r.rep>=70&&!r.al){r.al=1;r.gr=0;g.wban('和廢車場結盟了','價錢便宜，屍群來的晚上會派人幫忙');sfx('win',.8);log('和廢車場的人結盟。');news('rvally',{n:name(chief())})}break;
 case'tip':if(r.tp!==S.day){r.tp=S.day;Hs.reveal(1);say('他們說了一個藏東西的地方，記在地圖上了')}break;
 case'met':if(!r.met){r.met=1;news('rvmeet',{n:name(chief())})}break;
 case'hit':R.get(d.i)?.hurtBy(Math.min(400,d.d),d.x,d.z,.5,0,M);break}}
const talkAs=(i,t)=>R.get(i)?.say2(t,1);

// ---- 每個整點（只有房主）
export function hour(h){const S=G.S;let r=S.rv;if(!g.live()||!G.auth||S.lr===0)return;if(!r){if(S.day>=DAY0&&h>=7&&h<20)appear();return}
 if(r.ax){if(S.day>=r.ax&&h>=8&&h<20)appear(r);return}
 if(h==6)morning();if(h==12&&r.rep<0&&r.rep>-30)rep(2);if(h%3==0&&minD(C.x,C.z)>70)sweep();if(h==21)plan()}
function morning(){const S=G.S,r=st();r.pt=0;restock();if(S.day%2==0)for(let i=0;i<3;i++)fillBox(i);
 if(alive().length<=1)return disband();
 const i=r.m.findIndex(d=>d&&S.day-d>=2);if(i>=0){r.m[i]=0;r.gn[i]=(r.gn[i]||0)+1}
 if(!r.q&&S.day>r.qd)newQ();else if(r.q&&!r.q.o&&S.day-r.qd>=2)newQ()}
export function disband(){const r=st();if(!r||r.ax)return;r.ax=G.S.day+4;r.al=0;r.rd=null;r.q=null;say('廢車場剩下的人連夜走了');log('廢車場的人散了。');for(const q of R.values())if(!q.dead&&q.md=='camp')q.leave_()}
// 三個箱子
const BX=i=>'rvs'+i;
function fillBox(i,all){const S=G.S,o=S.cont[BX(i)]||(S.cont[BX(i)]={});if(!all&&Object.keys(o).length>5)return;const sd='rv'+i+'.'+S.day+'.'+(st().gn[0]||0);const A_=O.roll(['armory','tools','ward'][i],sd,1.4),B_=O.roll(['drawer','kitchen','kitchen'][i],sd+'b',1.2);for(const q of[A_,B_])for(const k in q)if(ITEMS[k]?.cat!='任務')o[k]=(o[k]||0)+q[k];bv=null}
let bv=null;

// ---- 據點的樣子。離得夠近才擺出來
const PR=[['rv_flag',467.2,503.6,0,.16,.16],['rv_wall',476.6,503.9,.04,1.15,.12,1],['rv_wall',479,504,-.03,1.15,.12,1],['rv_wall',465.2,501.2,HP+.05,.12,1.15,1],['rv_wall',465.1,498.8,HP,.12,1.15,1],['rv_stall',481.4,500.9,-HP,.55,1.15],['rv_fire',477.6,498.6,.4,.32,.32],['rv_tower',484.1,502.6,0,.86,.86],['tcrate',485.6,498.4,HP,.4,.55],['scrate',472.6,496.2,.5,.45,.45],['tcrate',485.5,490.6,.3,.55,.45],['u_radio',482.05,501.6,-1.2]];
export const BXP=[[485.6,498.4,'鐵箱'],[472.6,496.2,'木箱'],[485.5,490.6,'鐵箱']];
let P_=null,smk=0;
function build(){const s=new T.Group();P_={s,c:[],l:null};for(const[m,x,z,r,hw,hd,see]of PR){const a=A.geo[m]?m:A.geo['u_'+m]?'u_'+m:null;if(!a)continue;if(hw&&G.cars.some(c=>Math.hypot(c.x-x,c.z-z)<2.4))continue;const o=prop(a);o.position.set(x,m=='u_radio'?.86:0,z);o.rotation.y=r;o.castShadow=o.receiveShadow=true;s.add(o);if(hw&&!Gd.blocked(x,z))P_.c.push(Gd.solid(x,z,hw,hd,see?{see:1}:{}))}
 const l=P_.l={x:X_(477.6),y:1.2,z:Z_(498.6),i:24,r:11,c:0xff8a3a,always:1,flick:1,core:1};G.lamps.push(l);X.scene.add(s);G.navT=0}
function unbuild(){if(!P_)return;P_.s.removeFromParent();for(const c of P_.c)Gd.unsolid(c);const i=G.lamps.indexOf(P_.l);if(i>=0)G.lamps.splice(i,1);P_=null}

// ---- 平常在做什麼
const FP=[[477.1,500.1],[478.7,499.9],[479.2,498.5],[478.4,497.2],[476.1,500.4]].map(([x,z])=>[x,z,Math.atan2(477.6-x,498.6-z)]);
const PT=[[462.5,503],[458.8,497.5],[463.2,489.6],[471,490.8],[480.5,489.8],[470.5,482.5],[478.5,482.6]];
const fr=(x,z)=>[[0,0],[.32,0],[-.32,0],[0,.32],[0,-.32]].every(([a,b])=>!Gd.blocked(x+a,z+b));
const act=(x,z,ry,lo,t,o)=>({x,z,ry,lo,t,...o});
function job(r){const nj=G.hooks.nmJob?.(r);if(nj)return nj;const k=RO[r.i].k,h=(g.now()/60)|0,nt=h>=22||h<6;const sp=(L_=>{L_=L_.filter(q=>fr(q[0],q[1]));if(!L_.length)return[X_(474.4),Z_(500.8),-.9];const f=L_.filter(q=>![...R.values()].some(e=>e!==r&&!e.dead&&e.act&&Math.hypot(e.act.x-q[0],e.act.z-q[1])<.7));return pick(f.length?f:L_)});
 if(r.i===3&&r.i!==chief())return act(X_(484.1),Z_(502.6),-.6+rn(-.9,.9),'Idle_FoldArms_Loop',rn(6,14),{tw:1,arm:1});
 if(r.i===seller())return act(X_(482.75),Z_(500.9)+rn(-.3,.3),-HP,pick(['Idle_FoldArms_Loop','Idle_Loop','Idle_TalkingPhone_Loop']),rn(10,22));
 if(k=='gate')return Math.random()<.75?act(X_(470.1)+rn(-1.4,1.8),Z_(503.6),rn(-.5,.5),'Idle_FoldArms_Loop',rn(14,30),{arm:1}):act(X_(474.6),Z_(501.6),-1.2,'Idle_Loop',rn(8,14),{arm:1});
 if(r.i===chief())return Math.random()<.6?(q=>act(q[0],q[1],q[2],'Idle_FoldArms_Loop',rn(12,26)))(sp(FP)):act(X_(474.4),Z_(500.8),-.9,'Idle_FoldArms_Loop',rn(10,18));
 const c=Math.random();if(k=='fix'&&!nt&&c<.65)return act(X_(478.3),Z_(488.2),-1.9,'Idle_Loop',rn(14,28),{up:'Interact',tool:'wrench',snd:'metal3'});
 if(nt||c<.45){const q=sp(FP);return act(q[0],q[1],q[2],pick(['Idle_FoldArms_Loop','Idle_Talking_Loop','Idle_Loop']),rn(12,30))}
 const q=sp(PT);return act(q[0],q[1],rn(0,6.28),pick(['Idle_FoldArms_Loop','Idle_Loop','Idle_No_Loop']),rn(6,16),{arm:1})}
const HI=['天氣不錯，就是有點臭','別碰那台車，我修三天了','晚上圍欄那邊會有聲音','你家在鎮中心對吧','有菸嗎','這裡以前一台車賣三千塊','我們人不多，但是記性很好','小心腳邊，都是玻璃','要換東西找攤子那邊'];
const HIA=['自己人來了','今天有什麼好消息','屍群來的話，喊一聲','攤子那邊有留東西給你','上次那把槍還好用嗎'],HIN=['你又來了','站遠一點','有話快說','我盯著你'];

// ---- 給其他程式看的「殭屍外殼」：翻臉時放進 G.Z，自動瞄準、陷阱、狗、家人、車子才會認得他
const ZH={hu:1,n:'廢車場的人',hp:100,dmg:10,rate:1,v:[],s:1,xp:8,spd:3};
class Shell{constructor(r){this.r=r;this.id='rv'+r.i;this.t=ZH;this.type='hu';this.s=1;this.rad=.34;this.arm=0;this.loot=null;this.sr=0;this.by=0;this.kx=this.kz=this.vx=this.vz=0;this.st=0;this.down=0;this.hold=0;this.bu=0;this.dt=0;this.net=!G.auth;this.m={userData:{flash:{value:0}}};this.lit=false;this.hunt=false;this.ac=0;this.mt=0;this.voice=1;this.home=null}
 get x(){return this.r.x}set x(v){this.r.x=v}get z(){return this.r.z}set z(v){this.r.z=v}get ry(){return this.r.ry}set ry(v){this.r.ry=v}
 get hp(){return this.r.hp}set hp(v){this.r.hp=v}get max(){return this.r.max}set max(v){}get dead(){return this.r.dead}set dead(v){}get mode(){return this.r.saw>0?2:1}set mode(v){}
 get vis(){return this.r.root.visible}set vis(v){}get pd(){return Math.hypot(this.r.x-G.P.x,this.r.z-G.P.z)||.01}set pd(v){}get root(){return this.r.root}get k(){return this.r.k}get bi(){return bldAt(this.r.x,this.r.z)}set bi(v){}
 update(dt){if(this.r.gone)return false;if(this.r.dead){this.dt+=dt;return this.dt<75&&this.pd<75}return this.r.inz}
 damage(d,dx=0,dz=0,kn=.5,crit){if(this.r.dead)return;if(this.net){G.ev({e:'zh',i:this.id,d:+d.toFixed(1),x:+dx.toFixed(2),z:+dz.toFixed(2),k:+kn.toFixed(2),c:crit?1:0});fx.blood(this.x,1.2,this.z,dx,dz,4);return}const M=this.by&&G.mates.find(m=>m.id===this.by);this.r.hurtBy(d,dx,dz,kn,crit,M||null)}
 fall(){if(this.net){G.ev({e:'fa',i:this.id});return}this.r.stn=Math.max(this.r.stn,1.3);this.r.once('Hit_Chest',.7,true)}
 afx(o){if(this.r.dead)return;if(this.net){G.ev({e:'zf',i:this.id,...o});return}if(o.s)this.st=Math.max(this.st,o.s);if(o.b)this.bu=Math.max(this.bu,o.b);if(o.l)this.r.hurtBy(o.l*2,0,0,0,0,null);if(o.k)this.fall()}
 flinch(){}wake(){}alert(){}anim(){}go(){}look(){}sense(){}dress(){}undress(){}
 remove(){this.r.inz=false;if(this.r.dead)this.r.gone=1}}

// ---- 一個人
export const R=new Map();let aimN=0,Ra=null,FO=null,O_={x:0,z:0,out:0};
const SHT={sg:[1,20,.85,9.5],ar:[3,6,.34,17],smg:[4,5,.34,13],pis:[2,8,.3,14],xb:[1,19,.3,17],bow:[1,18,.3,17],sr:[1,24,.3,19],nail:[4,4,.32,9]};
let K_=null;const Man=()=>K_||(K_=class extends Folk{
 constructor(i,md='camp'){super(man(i));this.i=i;this.hu=1;this.md=md;this.max=this.hp=RO[i].hp*DM[G.S.diff]*(1+.012*Math.min(20,G.S.day));this.zp=new Shell(this);this.inz=false;this.saw=0;this.stn=0;this.cT=rn(.6,1.8);this.sd=Math.random()<.5?1:-1;this.t=rn(0,2);this.kx=this.kz=0;this.tw=0;this.gone=0;this.bag={}}
 load(w){return w.mag}
 kill(){this.inZ(0);super.kill()}
 inZ(v){if(v&&!this.inz){this.inz=true;if(!G.Z.includes(this.zp))G.Z.push(this.zp)}else if(!v&&this.inz){this.inz=false;const i=G.Z.indexOf(this.zp);if(i>=0)G.Z.splice(i,1)}}
 say2(t,near){if(near&&this.far>16)return;this.say={t,u:performance.now()+3400};if(G.net&&G.auth)send({a:'say',i:this.i,t})}
 calm(){this.saw=0;this.aimq=null;this.act=null;this.path=null;this.t=rn(.5,2);this.inZ(0)}
 // 被殭屍咬：平常不會因為這樣死掉
 bit(d,z){if(this.dead)return;this.hurtFx(0,0);const fl=this.md=='raid'?0:this.max*.25;this.hp=Math.max(fl,this.hp-d*.6);if(this.hp<=0)this.die_(null)}
 hurtFx(dx,dz){fx.blood(this.x,1.2+(this.tw||0),this.z,dx,dz,5);this.fl_?.hit(rn(-3,3),0,rn(2,5));if(Math.random()<.6)sfx('hurt',.42,this.p.f?1.35:.95,this.x,this.z)}
 hurtBy(d,dx,dz,kn,crit,M){if(this.dead||!G.auth)return;const P=M||G.P;if(this.md=='camp'&&!hostile()&&!offend('shot',this,P)){this.hurtFx(dx,dz);this.hp=Math.max(this.max*.4,this.hp-d*.4);return}this.hurtFx(dx,dz);this.hp-=d;this.saw=Math.max(this.saw,9);this.lx=P.x;this.lz=P.z;const k=Math.min(3,kn||0);this.kx+=(dx||0)*k*2;this.kz+=(dz||0)*k*2;if(d>30&&!this.tw&&Math.random()<.5){this.stn=.35;this.aimq=null}if(this.hp<=0)this.die_(M);else if(this.md=='raid'&&this.hp<this.max*.3&&Math.random()<.6)this.run_()}
 dead_(){this.dead=true;this.dn=0;this.path=null;this.act=null;this.aimq=null;this.tool('');if(this.sit)this.stand();this.once('Death01',2,true);sfx('zdie',.3,this.p.f?1.5:1.2,this.x,this.z);fx.pool(this.x+rn(-.2,.2),this.z+rn(-.2,.2),rn(.4,.6))}
 die_(M){if(this.dead)return;this.hp=0;const w=WEAPONS[this.p.w.split(':')[1]],l={...this.bag};this.bag={};if(Math.random()<.55)l[this.p.w]=1;if(w.ammo)l[w.ammo]=(l[w.ammo]||0)+Math.round(rn(6,18)*(w.ammo=='a12'?.5:1));const q=O.roll('corpse',Math.random());for(const k in q)if(ITEMS[k]?.cat!='任務')l[k]=(l[k]||0)+q[k];if(this.tw){this.tw=0;this.x+=rn(-1.4,-1.1)}this.dead_();this.zp.loot=l;this.inZ(1);const r=st();if(r)r.m[this.i]=G.S.day||1;send({a:'die',i:this.i,l});if(Ra&&this.md=='raid')Ra.k++;if(r&&this.md!='raid'){rep(-14);grudge(16)}if(this.i===0&&this.md=='camp'){say(this.p.n+'倒下了',1);for(const q of R.values())if(!q.dead&&q.md=='camp')q.saw=Math.max(q.saw,8)}
  if(alive().length<=1&&r)disband()}
 pose_(){super.pose_();const a=this.act;this.hid=!(this.saw>0||this.dr||a?.arm||this.md!='camp')||!!this.sit}
 puppet(dt){super.puppet(dt)}
 update(dt){this.mvw=0;if(G.auth){this.ox=this.x;this.oz=this.z;this.p.hp=Math.max(1,this.hp/this.max*100);if(this.dead)this.dn+=dt;else{if(this.saw>0)this.saw-=dt;const z=this.zp;if(z.st>0){this.stn=Math.max(this.stn,Math.min(1.6,z.st));z.st=0}if(z.kx||z.kz){this.kx+=z.kx*.5;this.kz+=z.kz*.5;z.kx=z.kz=0}if(z.bu>0){z.bu-=dt;this.hp-=9*dt;if(Math.random()<dt*9)fx.fire(this.x,this.z,.5);if(this.hp<=0)this.die_(null)}
   if(this.stn>0){this.stn-=dt;this.dr=false}else if(this.md=='raid')this.raid(dt);else if(this.md=='aid')this.aid(dt);else if(this.md=='go')this.off_(dt);else if(hostile())this.defend(dt);else this.camp(dt);
   if(!this.dead){if(!this.tw){this.traps(dt);this.slide(dt);this.push(dt);for(const q of R.values())if(q!==this&&!q.dead&&!q.tw){const dx=this.x-q.x,dz=this.z-q.z,d=Math.hypot(dx,dz);if(d<.6&&d>.01){const m=(.6-d)*Math.min(1,dt*6);this.mv(dx/d*m,dz/d*m)}}}}}}else this.puppet(dt);this.draw(dt)}
 mv(x,z){const b=Gd.blocked(this.x,this.z);if(b||!Gd.blocked(this.x+x,this.z))this.x+=x;if(b||!Gd.blocked(this.x,this.z+z))this.z+=z}
 slide(dt){if(!this.kx&&!this.kz)return;this.mv(this.kx*dt,this.kz*dt);const q=Math.exp(-dt*7);this.kx*=q;this.kz*=q;if(Math.abs(this.kx)+Math.abs(this.kz)<.05)this.kx=this.kz=0}
 traps(dt){if(this.md=='camp'||this.md=='aid')return;const tr=G.trap.get(Gd.i(this.x,this.z));if(!tr||!(tr.hp>0))return;const b=tr.d;if(b.trap=='mine')G.hooks.mine(tr);else if(b.trap=='bear'||b.trap=='cans'){if(b.trap=='cans'&&Ra)Ra.al||alarm('外面有罐子的聲音','有人在院子裡');const h=Kit.step(this.zp,tr);if(h)this.stn=Math.max(this.stn,Math.min(2.4,h))}else if(b.dps&&(b.trap!='fire'||tr.lit>0)&&(!b.power||G.powered)){this.hp-=b.dps*dt*.7;tr.hp-=1.6*dt;if(Math.random()<dt*4)this.hurtFx(0,0);if(this.hp<=0)this.die_(null)}}
 step_(dt,u,v,sp,face=true){this.mv(u*sp*dt,v*sp*dt);this.mvw=sp;if(face)this.ry+=angd(this.ry,Math.atan2(u,v))*Math.min(1,dt*10)}
 // 沿著流場走。前面有門窗擋著就打壞
 to(dt,fd,sp){const br=fd.dir(this.x,this.z,O_);let u=O_.x,v=O_.z;if(br&&br.hp>0&&!br.open){this.ry+=angd(this.ry,Math.atan2(br.x-this.x,br.z-this.z))*Math.min(1,dt*10);if((this.smT=(this.smT??.2)-dt)<=0){this.smT=.92;this.sk=0;this.swing(.8);if(Ra&&br.b?.own)Ra.al||alarm('有人在撬你家的門窗！','廢車場的人來了');G.hooks.smash(br,[17,24,30,12][G.S.diff],this.zp)}return}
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
 camp(dt){this.inZ(0);if(this.hp<this.max)this.hp=Math.min(this.max,this.hp+dt*1.2);const a=this.act;if(this.foe(dt)){this.on_=0;return}if(this.dodge(dt))return;
  if(this.turn&&!this.path){this.ry+=angd(this.ry,Math.atan2(this.turn[0].x-this.x,this.turn[0].z-this.z))*Math.min(1,dt*6);if((this.turn[1]-=dt)<0)this.turn=null;return}
  if(!a){if((this.t-=dt)<0)this.next();return}if(this.path){if(this.walk_(dt,!!G.nmW)){this.on_=0}return}
  if(!this.on_){this.on_=1;this.t=a.t;this.tw=a.tw?2.72:0}if(a.ry!=null)this.ry+=angd(this.ry,a.ry)*Math.min(1,dt*6);
  if(a.snd&&(this.kb-=dt)<0){this.kb=rn(.7,1.6);if(this.far<16)sfx(a.snd,.14,rn(.9,1.1),this.x,this.z)}
  if((this.t-=dt)<0)this.next()}
 next(){const a=job(this),same=this.tw&&a.tw;this.act=a;this.on_=0;if(same){this.path=null;return}if(a.tw||this.tw){/* 上下瞭望台 */this.tw=0;if(a.tw){this.x=a.x;this.z=a.z;this.path=null;this.tw=2.72;return}this.x=X_(482.6);this.z=Z_(502.2)}if(Math.hypot(a.x-this.x,a.z-this.z)<.3){this.path=null;return}this.path=route(this.x,this.z,a.x,a.z);this.at=0;if(!this.path){if(a.nm||this.far>18||!this.root.visible){this.x=a.x;this.z=a.z}else{this.act=null;this.t=rn(2,4)}}}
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
  /* 追了半天打不到就算了，先拿東西 */if(this.ign>0)this.ign-=dt;const e=this.ign>0?null:this.enemy(15);if(e&&this.ftT>6){this.ftT=0;this.ign=9}else if(e&&!this.aimq&&this.mvw<.1)this.ftT=(this.ftT||0)+dt;if(e){q.see=1;q.al||alarm('有人闖進來了！','廢車場的人來了');if(this.rl=='cov'||Math.hypot(e.x-this.x,e.z-this.z)<5||this.hp<this.max*.8)return this.fight(dt,e)}this.dr=false;
  if(Math.hypot(this.x-TN.home.cx,this.z-TN.home.cz)<13&&!q.nr){q.nr=1;if(q.wt)alarm(q.wt[0],q.wt[1])}
  const s=q.tg[this.ti%q.tg.length];if(!s)return this.run_();const fd=this.fd||(this.fd=new Field());if((this.fT=(this.fT||0)-dt)<0||fd.s!==s){this.fT=1.6;fd.s=s;fd.flow(s.x,s.z)}const at=fd.at(this.x,this.z),sd=Math.hypot(s.x-this.x,s.z-this.z);/* 擠不過去：夠近就伸手拿，太遠就換一個櫃子 */if(!this.gA&&(this.skT=(this.skT??1.6)-dt)<0){this.skT=1.6;const m=Math.hypot(this.x-(this.sx??99),this.z-(this.sz??99));this.sx=this.x;this.sz=this.z;this.sk=m<.7&&!(this.smT>0)?(this.sk||0)+1:0;if(this.sk>2&&sd>3.4){this.ti++;this.sk=0;return}}
  if(at<16||sd<1.6||this.sk>0&&sd<3.4){this.ry+=angd(this.ry,Math.atan2(s.x-this.x,s.z-this.z))*Math.min(1,dt*8);if(this.rl!='loot')return;if((this.gT=(this.gT??2.4)-dt)>0){if(!this.gA){this.gA=1;this.once('Interact',2.2);send({a:'an',i:this.i,n:'Interact',d:2.2});sfx('open',.4,1,this.x,this.z)}return}this.gT=null;this.gA=0;const L_=swipe(s.c,1);for(const[k,n]of L_){this.bag[k]=(this.bag[k]||0)+n;q.got[k]=(q.got[k]||0)+n}this.nG=(this.nG||0)+1;this.ti++;this.sk=0;if(this.nG>=[1,2,3,1][G.S.diff]){this.run_();for(const r of R.values())if(r.md=='raid'&&r.rl=='cov'&&[...R.values()].filter(o=>o.md=='raid'&&o.rl=='loot'&&!o.dead&&!o.fle).length==0)r.run_()}return}
  this.to(dt,fd,Math.hypot(this.x-TN.home.cx,this.z-TN.home.cz)<18?2.5:3.8)}
 run_(){if(this.md!='raid'||this.fle)return;this.fle=1;this.aimq=null;if(Ra&&!Ra.rn){Ra.rn=1;this.say2(pick(['走了走了！','撤！','東西拿了就走！']))}}
 // 屍群來的晚上，盟友過來幫忙
 aid(dt){if(!G.atk){this.md='go';this.say2(pick(['收工','下次換你請客']),1);return}if(this.foe(dt))return;const H=TN.home;if(this.path){this.walk_(dt,true);return}if((this.t-=dt)>0)return;this.t=rn(3,7);const z=G.Z.filter(z=>!z.dead&&!z.t.hu&&z.mode==2&&Math.hypot(z.x-H.cx,z.z-H.cz)<24).sort((a,b)=>Math.hypot(a.x-this.x,a.z-this.z)-Math.hypot(b.x-this.x,b.z-this.z))[0];const p=z?[this.x+clamp(z.x-this.x,-6,6)*.5,this.z+clamp(z.z-this.z,-6,6)*.5]:L.spot(H.cx,H.z1+5,1,8,true);if(p)this.go(p[0],p[1])}
 leave_(){if(this.dead)return;this.md='go';this.inZ(0);this.act=null;this.path=null;this.tw=0}
 off_(dt){this.dr=false;this.inZ(0);const P=G.P,d=Math.hypot(this.x-P.x,this.z-P.z)||1;if((this.flT=(this.flT||0)+dt)>30||this.flT>4&&minD(this.x,this.z)>32){this.gone=1;return}let u=(this.x-P.x)/d,v=(this.z-P.z)/d;for(const a of[0,.7,-.7,1.4,-1.4,2.2]){const c=Math.cos(a),s=Math.sin(a),x=u*c+v*s,z=v*c-u*s;if(!Gd.blocked(this.x+x*.8,this.z+z*.8)){u=x;v=z;break}}this.step_(dt,u,v,3.6)}});
let warnT=0,aimT=0,melT=0;

// ---- 得罪他們。回傳 true 表示真的翻臉
function offend(k,r,P){const s=st(),t=G.S.min;if(!s)return true;if(k=='shot'||k=='car'){if(!(s.wn>t-120)){s.wn=t;rep(-6);r?.say2(k=='car'?'會不會開車啊！':'喂！看好你的槍！');say('廢車場的人警告你，再一次就翻臉',1);return false}}rep(k=='steal'?-22:-16);grudge(k=='steal'?30:20);s.hs=t+300;s.al=0;for(const q of R.values())if(!q.dead&&q.md=='camp'){q.saw=8;q.lx=P?.x;q.lz=P?.z;q.act=null;q.path=null}sfx('mad1',.6,1,r?.x,r?.z);say('他們翻臉了！離開廢車場，或把他們打倒',1);return true}
// 拿了據點裡的東西。被看到會翻臉；沒被看到他們也會發現少了東西，好感度照樣扣，只是扣得比較少
export const LOW=-20;
function theft(v,q,P){const s=st();if(!P||hostile())return;let w=null;for(const r of R.values()){if(r.dead||r.md!='camp')continue;const dx=P.x-r.x,dz=P.z-r.z,d=Math.hypot(dx,dz)||.01;if(d>(P.crouch?8.5:13)+(r.tw?5:0))continue;const f=Math.sin(r.ry)*dx/d+Math.cos(r.ry)*dz/d;if(d>2.6&&f<-.1)continue;if(d>1.2&&Gd.los(r.x,r.z,dx/d,dz/d,d)<d-.5)continue;w=r;break}
 if(w){w.say2('小偷！');offend('steal',w,P);news('rvsteal',{n:w.p.n});return}const n=Math.min(12,Math.max(2,Math.round(v/22)));grudge(n*.7);rep(-n);say(`沒有人看到，但他們會發現東西少了。好感度 −${n}（現在 ${s.rep}）${s.rep<=LOW?'。太低了，他們會去你家算帳':''}`,1)}
// 據點裡每一個能放東西的地方：三個箱子、辦公室和院子裡的櫃子
let YF=null,YT=null;const yardF=()=>{if(YT===TN.fur&&YF)return YF;YT=TN.fur;YF=[];const y=TN.blds.find(b=>b.name=='廢車場辦公室');for(const f of TN.fur.values())if(FT[f.t]?.cap&&(f.b===y&&y||Math.hypot(f.x-C.x,f.z-C.z)<24))YF.push(f);return YF};
const vals=()=>{const m=new Map(),sm=c=>{let v=0;for(const k in c||{})if(c[k]>0&&ITEMS[k.startsWith('w:')?'':k]?.cat!='任務')v+=val(k)*c[k];return v};for(let i=0;i<3;i++)m.set(BX(i),[sm(G.S.cont[BX(i)]),BXP[i][0],BXP[i][1]]);for(const f of yardF())if(!f.gone)m.set(f.id,[sm(O.peek(f)),f.x,f.z]);return m};
function watch(){const V=vals();if(bv)for(const[k,q]of V){const o=bv.get(k);if(!o||q[0]>=o[0]-.5)continue;const P=people().filter(p=>!p.dead).sort((a,b)=>Math.hypot(a.x-q[1],a.z-q[2])-Math.hypot(b.x-q[1],b.z-q[2]))[0];if(P&&Math.hypot(P.x-q[1],P.z-q[2])<5)theft(o[0]-q[0],q,P)}bv=V;
 /* 第一次靠近他們的櫃子：先講清楚 */if(!G.S.flags.rvw&&!hostile()&&!G.P.dead)for(const q of V.values())if(Math.hypot(G.P.x-q[1],G.P.z-q[2])<1.9){G.S.flags.rvw=1;g.ui_.toast('這裡的東西是廢車場的人的。拿了會扣好感度，太低他們會去攻擊你家',1);break}}

// ---- 夜襲
function plan(){const S=G.S,r=st(),n=alive().length,w=war(),low=r.rep<=LOW;if(n<3||S.day-r.ld<2||r.al||r.rd)return;if((S.hordes||[]).some(q=>!q.done&&q.day==S.day)||G.atk)return;if(!(r.gr>=25||low))return;/* 好感度太低：隔一晚就來一次，幾乎一定會來。只是記仇的話看機率 */if(Math.random()>(low?[.92,1,1,.75][S.diff]:.3+r.gr/130))return;r.rd={t:Math.round(S.min+rn(low?70:150,low?300:385)),n:clamp((low?3:2)+(w?1:0)+Math.floor(r.gr/28)+(S.day>10?1:0)-(S.diff==3?1:0),2,Math.min(6,n-1)),w:low?1:0};if(low){say('廢車場的人今晚在收拾傢伙，像是要去什麼地方。把門窗顧好',1);log('廢車場的人對你很不滿，今晚可能會打過來。')}}
// 從櫃子裡抓一把最值錢的。任務物品、擺出來的收藏不會動
function swipe(c,m){const L_=Object.keys(c).filter(k=>c[k]>0&&okK(k)).map(k=>{const v=val(k)*Math.min(c[k],pack(k)*2);return[k,(v>220?v*.3:v)*rn(.5,1.5)]}).sort((a,b)=>b[1]-a[1]).slice(0,m),o=[];for(const[k]of L_){const n=clamp(Math.ceil([45,70,100,30][G.S.diff]/val(k)),1,Math.min(c[k],Math.max(1,Math.floor(7/(O.itm(k).w||.01)))));c[k]-=n;if(c[k]<=0)delete c[k];o.push([k,n])}G.src=null;return o}
const spots=()=>Wh.spots().map(s=>({c:s.c,x:s.x,z:s.z,v:Object.keys(s.c).reduce((a,k)=>a+(okK(k)?val(k)*Math.min(s.c[k],12):0),0)})).filter(s=>s.v>8).map(s=>({...s,q:s.v*rn(.4,1.6)})).sort((a,b)=>b.q-a.q);
const lst=o=>{const L_=Object.entries(o).sort((a,b)=>val(b[0])*b[1]-val(a[0])*a[1]);return L_.slice(0,3).map(([k,n])=>`${O.itm(k).n} ×${n}`).join('、')+(L_.length>3?` 等 ${L_.length} 樣`:'')};
function guards(){const d=G.S.dog,H=TN.home,dh=d&&G.S.ldg&&d.st!='down'&&(d.st=='home'||Math.hypot((Dg.pos()?.x??d.x)-H.cx,(Dg.pos()?.z??d.z)-H.cz)<26);return{d:dh?d:null,k:dh&&U_.knows('guard'),w:F.on()?F.watch():0}}
export function strike(n){const r=st(),S=G.S,H=TN.home;r.rd=null;r.ld=S.day;const who=people().filter(p=>!p.dead&&!Sw.isU(p.z)&&Math.hypot(p.x-H.cx,p.z-H.cz)<46);if(!who.length)return away(n);const a=Math.atan2(C.x-H.cx,C.z-H.cz)+rn(-.8,.8),L_=alive().filter(i=>i!=1&&i!=3&&(i!=0||war()||r.rep<=LOW)),o=[];while(o.length<n&&L_.length)o.push(L_.splice(Math.floor(Math.random()*L_.length),1)[0]);if(!o.length)return;
 /* 東西在地下室的話，走到地板門那裡去拿 */const hat=Bm.hb()?.hat,tg=spots().map(s=>Sw.isU(s.z)?hat?{...s,x:hat.x,z:hat.z}:null:s).filter(Boolean).slice(0,5);if(!tg.length)tg.push({c:{},x:H.cx,z:H.cz,v:0});Ra={t:0,k:0,n:o.length,got:{},tg,al:0,fx:H.cx+Math.sin(a)*31,fz:H.cz+Math.cos(a)*31};const G_=guards(),fm=F.on()?F.home().find(p=>p.ij<2&&F.task(p)=='guard'):null;if(G_.w)Ra.wn=[`${fm?.n||'守夜的人'}：外面有人影！`,'廢車場的人來了'];else if(G_.k)Ra.wn=[`${G_.d.n}對著外面叫個不停`,'有人靠近你家'];else if(G_.d)Ra.wt=[`${G_.d.n}突然站起來叫`,'有人在外面'];
 o.forEach((i,j)=>{const p=L.spot(H.cx+Math.sin(a)*43,H.cz+Math.cos(a)*43,0,9,true)||[H.cx+Math.sin(a)*40,H.cz+Math.cos(a)*40];const q=R.get(i);if(q){q.kill();R.delete(i)}const m=new(Man())(i,'raid');m.x=m.px=p[0];m.z=m.pz=p[1];m.rl=j<(o.length>3?3:Math.max(1,o.length-1))?'loot':'cov';m.ti=j%Math.max(1,Math.min(tg.length,3));R.set(i,m);m.inZ(1)});if(Ra.wn)setTimeout(()=>{if(Ra)alarm(...Ra.wn)},900)}
function alarm(t,s,net){if(!net){if(!Ra||Ra.al)return;Ra.al=1;send({a:'wk',t,s})}G.hooks.wake?.(t);G.ui.banner(t,s,true);sfx('sting',.7);if(G.S.dog&&Dg.live())sfx('bark1',.6,1,Dg.pos()?.x,Dg.pos()?.z)}
function finish(){const q=Ra,r=st();Ra=null;FO=null;if(!r)return;for(const m of R.values())if(m.md=='raid'&&m.dead&&!m.cnt)m.cnt=1;const lost=Object.keys(q.got).length;if(lost){const t=lst(q.got);grudge(-32);rep(2);g.wban('他們跑了','被拿走 '+t,true);log(`廢車場的人半夜闖進來，拿走 ${t}。`);news('raid',{r:'lose',t,k:q.k})}else{grudge(-14);g.wban('把他們趕走了',q.k?`${q.k} 個人沒有回去`:'什麼都沒被拿走');log('廢車場的人半夜來過，被趕走了。');sfx('win',.6);for(const p of people())if(p===G.P)G.S.mood=Math.min(100,G.S.mood+6);news('raid',{r:'win',k:q.k})}}
// 家裡沒有人：看門窗、守夜的人和狗擋不擋得住
function away(n){const G_=guards(),d=Df.rate(true)?.p??40,p=clamp(.86-d/100*.3-G_.w*.13-(G_.k?.22:G_.d?.1:0)+(n-3)*.05,.08,.9),r=st();if(Math.random()<p){const got={};let m=n;for(const s of spots().slice(0,6)){if(m--<=0)break;for(const[k,c]of swipe(s.c,1))got[k]=(got[k]||0)+c}if(!Object.keys(got).length)return;const o=TN.home.ops.filter(o=>o.ext&&!o.gone&&o.hp>0&&o.k!='gap').sort(()=>Math.random()-.5)[0];if(o)O.breakOp(o,1);const t=lst(got);grudge(-32);say(`你不在家的時候有人闖進去，拿走 ${t}`,1);log(`不在家時被廢車場的人闖空門，少了 ${t}。`);news('raid',{r:'lose',t,k:0})}
 else{grudge(-14);const w=G_.k?`${G_.d.n}把他們趕跑了`:G_.w?'守夜的人把他們趕跑了':'門窗擋住了';say(`半夜有人想闖進你家，${w}`);log(`廢車場的人想闖空門，${w}。`);news('raid',{r:'win',k:0})}}
export const raiding=()=>!!Ra;

// ---- 盟友在屍群來時過來
let aidT=0,aidK=null;
function helpers(dt){const r=st();if(!G.atk){aidK=null;return}if(!r?.al||aidK===G.atk)return;if((aidT+=dt)<14)return;aidT=0;aidK=G.atk;const L_=alive().filter(i=>i!=1&&i!=3&&i!=0).slice(0,2),H=TN.home;if(!L_.length||minD(H.cx,H.cz)>46)return;for(const i of L_){const p=L.spot(H.cx,H.z1+8,3,12,true);if(!p)continue;const q=R.get(i);if(q){q.kill();R.delete(i)}const m=new(Man())(i,'aid');m.x=m.px=p[0];m.z=m.pz=p[1];R.set(i,m)}say(`${L_.map(name).join('和')}來幫忙了`);news('rvhelp',{k:L_.length})}

// ---- 每一格
let wT=0,was=null,vT=0,grT=0;
export function clear(){for(const r of R.values())r.kill();R.clear();unbuild();Ra=null;FO=null;bv=null;was=null;aidK=null;G.hu=null;warnT=aimT=melT=0}
export function tick(dt){const S=G.S;if(!S||G.title){if(R.size||P_)clear();return}if(was!==S){clear();was=S}
 const on=here(),D_=minD(C.x,C.z);
 if((wT-=dt)<0){wT=.5;const nb=on&&Math.hypot(G.P.x-C.x,G.P.z-C.z)<(P_?125:112)||on&&G.auth&&D_<100;if(nb&&!P_)build();else if(!nb&&P_)unbuild();
  if(G.auth&&g.live()){const r=st();if(on&&r.rd&&S.min>=r.rd.t){if(S.min>r.rd.t+200||G.atk)r.rd=null;else strike(r.rd.n)}
   for(let i=0;i<RO.length;i++){const q=R.get(i),w=on&&!r.m[i]&&D_<66;if(w&&!q){const m=new(Man())(i);m.place();m.px=m.x;m.pz=m.z;R.set(i,m)}else if(q&&(q.gone||q.md=='camp'&&!q.dead&&(!on||D_>74))){q.kill();R.delete(i)}else if(q?.dead&&!q.inz&&q.dn>70){q.kill();R.delete(i)}}
   if(on&&D_<34)watch();else bv=null}}
 aimN=0;for(const r of R.values())if(r.aimq&&!r.aimq.m)aimN++;
 for(const r of R.values())r.update(dt);
 if(Ra){Ra.t+=dt;const L_=[...R.values()].filter(r=>r.md=='raid'),up=L_.filter(r=>!r.dead&&!r.gone);if(Ra.t>170||Ra.k>=Math.ceil(Ra.n*.6))for(const r of up)r.run_();if(!up.length)finish()}
 if(G.auth){const L_=[...R.values()].filter(r=>!r.dead&&!r.tw);const base=F.on()&&S.lh!==0?(G.fkA||[]).filter(f=>!f.hu):[];G.fkA=L_.length||base.length?[...base,...L_]:null;helpers(dt)}
 G.hu=R.size?[...R.values()].filter(r=>!r.dead&&!r.inz&&r.md!='raid'):null;
 // 燒東西的煙
 if(P_&&D_<80&&(smk-=dt)<0){smk=.28;puff(X_(477.6)+rn(-.1,.1),1.1,Z_(498.6)+rn(-.1,.1),{vx:.3,vy:rn(1,1.7),c:0x5a5650,a:.3,s0:.25,s1:1.5,life:2.6});if(D_<40)puff(X_(477.6)+rn(-.12,.12),.9,Z_(498.6)+rn(-.12,.12),{vy:rn(.8,1.4),c:0xff9a3a,a:.7,s0:.22,s1:.05,life:.5,add:true})}
 if(on&&(grT-=dt)<0){grT=2;greet()}
 if(P_)G.lampsD=1}
// 第一次靠近、平常路過
let gT=0;function greet(){const r=st(),P=G.P;if(P.dead||hostile())return;let b=null,bd=11;for(const q of R.values())if(!q.dead&&q.md=='camp'&&q.far<bd&&q.i!=3){bd=q.far;b=q}if(!b)return;if(!r.met){run({a:'met'});b.say2('站住。要換東西可以，手放在看得到的地方');b.turn=[P,5];g.ui_.toast('攤子可以換東西，找帶頭的人可以談事情',0);return}if(performance.now()<gT||bd>5)return;gT=performance.now()+rn(14e3,26e3);if(Math.random()<.6&&G.auth){b.say2(pick(r.al?HIA:r.rep<0?HIN:HI));if(!b.path)b.turn=[P,3]}}

// ---- 靠近時能做的事
export function acts(add){if(!here())return;const P=G.P;if(!hostile())for(const r of R.values()){if(r.dead||r.md!='camp'||!r.root.visible||r.tw)continue;const d=Math.hypot(r.x-P.x,r.z-P.z),sh=r.i===seller(),ch=r.i===chief();if(d>(sh?2.9:1.9))continue;add(d*(sh?.4:.6),r.x,r.z,-.1,()=>{const A_=[],n=(n,f,off)=>A_.push({n,do:()=>{r.turn=[P,6];f()},off:off||null});if(sh)n('換東西',()=>{clearT();G.ui.open('rv',{t:'trade'})});if(ch)n('談事情',()=>G.ui.open('rv',{t:'talk'}));n('聊聊',()=>{r.say2(Ld.gossip(.3)||pick(st().al?HIA:st().rep<0?HIN:HI));sfx('click',.3)});return{x:r.x,z:r.z,y:1.95,n:r.p.n+(ch?'・帶頭的':sh?'・攤子':''),acts:A_}})}
 if(P_)BXP.forEach(([x,z,n],i)=>{const d=Math.hypot(x-P.x,z-P.z);if(d<1.7)add(d*.7,x,z,0,()=>({x,z,y:.7,n:`他們的${n}`,acts:[{n:hostile()?'搜刮':'偷翻',do:()=>g.busy(hostile()?1.2:2.2,'翻箱子',()=>{G.S.cont[BX(i)]=G.S.cont[BX(i)]||{};G.ui.open('cont',{id:BX(i),n:'他們的'+n,cap:200});sfx('latch',.6)},{anim:'Fixing_Kneeling'}),off:null}]}))})}
export const names=()=>{const o=[];for(const r of R.values())if(r.root.visible&&!r.dead&&r.far<(r.i==0||r.i==1?9:6.5)&&!(r.say?.u>performance.now()))o.push([r.x,1.98+(r.tw||0),r.z,r.p.n,hostile()||r.md=='raid'?2:st()?.al||r.md=='aid'?0:1]);return o};
export const says=()=>{const o=[],t=performance.now();for(const r of R.values())if(r.say?.u>t&&r.root.visible&&!r.dead)o.push([r.x,2.15+(r.tw||0),r.z,r.say.t,0]);return o};
// 沒有打中殭屍的子彈、拳頭、爆炸
G.hooks.hush=(n,d,dx,dz)=>{if(G.auth)n.hurtBy(d,dx,dz,.5,0,null);else{G.ev({e:'rvl',d:{a:'hit',i:n.i,d:+d.toFixed(1),x:F2(dx),z:F2(dz)}});fx.blood(n.x,1.2,n.z,dx,dz,4)}};
G.hooks.rmelee=w=>{const P=G.P;for(const n of G.hu||[]){const dx=n.x-P.x,dz=n.z-P.z,d=Math.hypot(dx,dz)||.01;if(n.tw||d>(w.range||1.6)+.3||Math.abs(angd(P.ry,Math.atan2(dx,dz)))>(w.arc||.8))continue;G.hooks.hush(n,w.dmg,dx/d,dz/d);sfx('flesh1',.6,1,n.x,n.z);return true}return false};
G.hooks.rblast=(x,z,r,d)=>{if(!G.auth)return;for(const n of[...(G.hu||[])]){const q=Math.hypot(n.x-x,n.z-z);if(q<r+.3){const s=st();if(s)s.wn=G.S.min;n.hurtBy(d*(1-.6*q/r),(n.x-x)/(q||1),(n.z-z)/(q||1),3,0,null)}}};

// ---- 多人：看得到的人送給隊友
let cl_=null;const CL=()=>cl_||(cl_=Object.keys(A.clips));const TL=['','wrench'];
export function rows(M){if(!R.size)return null;const o=[],c=CL();for(const r of R.values()){if(r.gone||Math.hypot(r.x-M.x,r.z-M.z)>66)continue;o.push([r.i,Math.round(r.x*20),Math.round(r.z*20),Math.round(r.ry*30),Math.round((r.tw||0)*50),c.indexOf(r.lo),c.indexOf(r.up),Math.round(r.ts*20),(r.dr?1:0)|(r.hid?2:0)|(r.dead?4:0)|(r.inz?8:0)|(r.saw>0?16:0)|({camp:0,raid:1,aid:2,go:3}[r.md]<<5),TL.indexOf(r.tn||''),Math.max(0,Math.round(r.hp/r.max*100)),r.aP&&r.dr?Math.round(r.aP.x*10):0,r.aP&&r.dr?Math.round(r.aP.z*10):0])}return o.length?o:null}
export function recvRows(L_,t){if(!G.S)return;const c=CL(),sn=new Set();for(const q of L_||[]){sn.add(q[0]);let r=R.get(q[0]);const x=q[1]/20,z=q[2]/20,f=q[8],n=name(q[0]);if(r&&(r.p.n!==n||r.dead&&!(f&4))){r.kill();R.delete(q[0]);r=null}if(!r){r=new(Man())(q[0]);r.tr=new Track(3);r.x=r.px=x;r.z=r.pz=z;R.set(q[0],r)}r.sn=performance.now();r.tr.push(t,[x,z,q[3]/30]);r.tw=q[4]/50;if(f&4&&!r.dead)r.dead_();r.lo=c[q[5]]||'Idle_Loop';r.up=c[q[6]]||r.lo;r.ts=q[7]/20;r.dr=!!(f&1);r.hidN=!!(f&2);r.saw=f&16?1:0;r.md=['camp','raid','aid','go'][f>>5&3];if(!r.dead)r.inZ(f&8?1:0);else r.inZ(1);r.tool(TL[q[9]]||'');r.hp=q[10]*r.max/100;r.aP=r.dr?{x:q[11]/10,z:q[12]/10,y:1.25}:null;r.hid=r.hidN}
 for(const[i,r]of R)if(!sn.has(i)&&performance.now()-(r.sn||0)>1500){r.kill();R.delete(i)}}
export const mark=()=>here()?{x:C.x,z:C.z,c:hostile()?'#b5342a':st().al?'#2f8f6a':'#8a5a1c',nm:G.hooks.nmDay?.()?1:0,n:G.hooks.nmDay?.()?'今晚有夜市':hostile()?'廢車場的人（敵對）':st().al?'盟友':'廢車場的人'}:null;
export const dbg=()=>({RO,Ra,plan,morning,appear,offend,theft,away,vals,watch,rep,grudge,newQ,restock,build,P_});
