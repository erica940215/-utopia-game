// 倖存者搬進家裡：誰是誰、會做什麼、每小時吃飯做事、心情、吵架、受傷。
// 只有房主在算，結果放在 S.fam（一人一筆）、S.fr（兩人的交情）、S.fq（正在吵的架）、S.fl（家裡的消息），會存檔也會同步
import {G,rn,pick,clamp,minD,lvl,gain,people} from './actors.js';
import {TN,Gd} from './town.js';
import {ITEMS,WEAPONS,ING,FT,gs,wkey} from './data.js';
import {bldAt} from './stream.js';
import * as O from './ops.js';
import * as C from './cars.js';
import * as g from './game.js';
import * as Ev from './events.js';
import * as Wh from './wh.js';
import * as Farm from './farm.js';
import * as Lv from './live.js';
import * as Ck from './cook.js';
import * as Hs from './stash.js';
import {sfx} from './sfx.js';
const F1=v=>+v.toFixed(1),F2=v=>+v.toFixed(2),ri=(a,b)=>Math.floor(rn(a,b+1)),uid=()=>'p'+Date.now().toString(36)+(Math.random()*1296|0).toString(36);
export const MAX=6,TEAM=2;
// ---- 專長。t 照專長時做的事，v 長相（模型、是不是女生），hat 身上的東西，w 自己帶來的武器
export const JB={
 cook:{n:'廚師',t:'cook',d:'同樣的食材能多煮快一半，傍晚常多做一道有效果的菜留給你',v:[['z6',0],['z7',1]],h:['chef','apr'],w:'cleaver'},
 nurse:{n:'護士',t:'heal',d:'傷患好得快一倍。你回家時會幫你包紮、消毒',v:[['z7',1],['z2',0]],h:['nur','med']},
 hunter:{n:'獵人',t:'hunt',d:'出門打獵，帶肉和魚回來，不容易受傷',v:[['zadv',0],['npc1',1]],h:['bag'],w:'xbow',a:{bolt:12}},
 farmer:{n:'農夫',t:'farm',d:'澆水、抓蟲、收成、餵動物，一個人抵兩個人',v:[['npc2',0],['z5',0]],h:[],w:'shovel'},
 carp:{n:'木匠',t:'fix',d:'修門窗又快又省料，有材料就會把窗戶釘起來',v:[['z3',0],['z9',1]],h:['belt'],w:'hammerw'},
 mech:{n:'技師',t:'fix',d:'會修車、修陷阱，還會把廢金屬做成釘子',v:[['z2',0],['za',0]],h:['belt'],w:'wrenchw'},
 guard:{n:'保全',t:'guard',d:'守夜時槍打得準，屍群來的時候最可靠',v:[['npc1',1],['z1',0]],h:['helm','vest'],w:'pistol',a:{a9:24}},
 teach:{n:'老師',t:'help',d:'每天可以幫你上一堂課，也很會勸架',v:[['npc3',1],['npc4',0]],h:['gls']},
 music:{n:'樂手',t:'help',d:'晚上會彈吉他，大家聽了心情都會變好',v:[['za',0],['z8',1]],h:[],w:'guitar'}};
export const TK={auto:'照專長',cook:'煮飯',farm:'種田',fix:'修東西',guard:'守夜',hunt:'出門找東西',heal:'照顧傷患',rest:'休息'};
export const TKD={auto:'做他最拿手的事',cook:'把生的食材煮成家常菜，大家吃了心情比較好',farm:'澆水、抓蟲、收成、補種，也會餵動物',fix:'修門窗和陷阱，用掉木板、釘子、廢金屬',guard:'晚上在窗邊守著，屍群來時會開槍。給他槍，家裡要有子彈',hunt:'早上出門，下午帶東西回來，有機會受傷',heal:'幫受傷的人換藥，大家好得比較快',rest:'什麼都不用做，心情會慢慢變好'};
export const TR={hard:{n:'勤勞',d:'做事多兩成五'},lazy:{n:'懶散',d:'做事少兩成五，但很少跟人吵架'},loud:{n:'大嗓門',d:'講話很大聲，常跟人吵起來'},shy:{n:'膽小',d:'出門比較不會受傷，但是槍打不準'},kind:{n:'好心',d:'有他在，大家心情都好一點'},eat:{n:'貪吃',d:'吃得比別人多四成'},hot:{n:'暴躁',d:'容易吵架，但打起殭屍很兇'},calm:{n:'沉穩',d:'不太跟人吵，遇到事情也不慌'}};
const NMS=[['阿明','志豪','建宏','國雄','家豪','俊傑','柏翰','阿坤','文彬','正雄','冠宇','阿土'],['淑芬','美玲','雅婷','怡君','佳蓉','阿芳','秀英','小琪','惠雯','欣怡','靜宜','婉如']];

export const on=()=>!!G.S?.lh;
export const all=()=>Object.values(G.S?.fam||{}).sort((a,b)=>a.o-b.o);
export const get=id=>G.S?.fam?.[id];
export const home=()=>all().filter(p=>p.st=='home');
export const lives=()=>all().filter(p=>p.st=='home'||p.st=='out');
export const full=()=>all().length>=MAX;
const at=()=>people().some(p=>inH(p.x,p.z,3));
// 第二棟房子（放了信標的那一棟），由 camp.js 填
export const H2={b:null},inB=(b,x,z,r=0)=>!!b&&x>b.x0-r&&x<b.x1+r&&z>b.z0-r&&z<b.z1+r,hOf=p=>p?.h2&&H2.b||TN.home;
export const inH=(x,z,r=0)=>{const b=TN.home;return x>b.x0-r&&x<b.x1+r&&z>b.z0-r&&z<b.z1+r};
export function init(S){Wh.setMouths(()=>on()?lives().reduce((s,p)=>s+(p.t=='eat'?1.35:1),0):0);S.lh??=G.M.lh??1;S.fam=S.fam||{};S.fr=S.fr||{};S.fq=S.fq||{};S.fl=S.fl||[];S.fe=S.fe||0}

// ---- 產生一個人：專長盡量不重複
export function make(job){const S=G.S,A_=[...all(),...(S.mk||[]).map(m=>m.f).filter(Boolean)],uj=new Set(A_.map(p=>p.j)),un=new Set(A_.map(p=>p.n)),uv=new Set(A_.map(p=>p.v+p.i));const js=Object.keys(JB),fr=js.filter(j=>!uj.has(j));const j=job||pick(fr.length&&Math.random()<.9?fr:js),J=JB[j];const vf=J.v.filter(e=>!uv.has(e[0]+'0'));const[v,f]=pick(vf.length?vf:J.v);let i=/^(za|z1|z6|z8)$/.test(v)?ri(0,2):0;/* 其他人換色頭髮會很怪，撞臉才換 */for(let k=0;k<3&&uv.has(v+i);k++)i=(i+1)%3;const ns=NMS[f].filter(n=>!un.has(n));const tr=pick(Object.keys(TR));
 const r=Math.random(),ij=r<.24?1:0;return{id:uid(),n:pick(ns.length?ns:NMS[f]),v,i,f,j,t:tr,hp:ij?ri(48,60):ri(75,100),fd:ri(25,60),md:ri(45,65),ij,tr:0,it:0,w:J.w&&Math.random()<.8?'w:'+J.w+':'+(WEAPONS[J.w].dur?Math.round(WEAPONS[J.w].dur*rn(.4,.8)):0)+':':'',k:'auto',st:'wait',xp:0,ln:ri(0,3),
  // 要先給他什麼才肯走
  nd:ij&&Math.random()<.7?'bandage':Math.random()<.45?'food':''}}
export const ta=p=>p?.f?'她':'他';

// ---- 家裡的消息
export function tell(t,big,bad){const S=G.S;S.fl.push([S.day,Math.round(S.min%1440),t]);if(S.fl.length>16)S.fl.splice(0,S.fl.length-16);if(big)g.wsay(t,bad)}
const log=t=>{const S=G.S;S.log.push([Math.max(0,S.day),t]);if(S.log.length>90)S.log.splice(1,1)};
const once=(k,t,bad)=>{const S=G.S;if(S.flags['f_'+k]===S.day)return;S.flags['f_'+k]=S.day;tell(t,1,bad)};

// ---- 床：玩家自己留一張（多人就多留幾張），其他給家人
export function furn(h=TN.home){const L=[];for(const f of h.fur)if(!f.gone)L.push({id:f.id,t:f.t,x:f.x,z:f.z,r:f.r,hw:f.hw,hd:f.hd});for(const b of G.B)if(b.t=='fur'&&b.hp>0&&inB(h,b.x,b.z,1))L.push({id:b.fid||'b'+b.id,t:b.ft,x:b.x,z:b.z,r:b.r*Math.PI/2,hw:b.hw,hd:b.hd});return L}
export function beds(L=furn(),h=TN.home){const o=[];for(const f of L){const s=FT[f.t]?.sleep;if(!s)continue;const n=f.t=='bedk'||f.t=='bunk'?2:1;for(let i=0;i<n;i++)o.push({f,s,i})}o.sort((a,b)=>b.s-a.s||(a.f.id<b.f.id?-1:1));const own=o.findIndex(b=>b.f.id.startsWith(TN.home.id));/* 原本那張床是你的 */if(h!==TN.home)return o;if(own>0)o.unshift(...o.splice(own,1));return o.slice(1+G.mates.length)}
export const bedAll=()=>{const q=lives(),a=beds().length,b=H2.b?beds(furn(H2.b),H2.b).length:0,n=q.filter(p=>p.h2&&H2.b).length;return{n:a+b,lack:Math.max(0,q.length-n-a)+Math.max(0,n-b)}};
export function bedOf(p,L){const h=hOf(p),b=beds(L||furn(h),h),i=lives().filter(q=>hOf(q)===h).indexOf(p);return i>=0?b[i]||null:null}

// ---- 能力。專長的事 2 倍
export const task=p=>{if(p.k!='auto')return p.k;const t=JB[p.j].t;if(t!='help')return t;const L=home();return L.some(q=>q!==p&&task1(q)=='cook')?'farm':'cook'};
const task1=q=>q.k!='auto'?q.k:JB[q.j].t;
export const skl=(p,t=task(p))=>(JB[p.j].t==t?2:1)*(p.t=='hard'?1.25:p.t=='lazy'?.75:1)*(p.ij?.5:1)*(p.md<30?.75:1)*(1+Math.min(.3,p.xp*.004));
export const fit=p=>p.st=='home'&&p.ij<2;
const on1=t=>home().filter(p=>p.ij<2&&task(p)==t);
const key=(a,b)=>a<b?a+'_'+b:b+'_'+a;
export const rel=(a,b)=>G.S.fr[key(a.id,b.id)]||0;
const relAdd=(a,b,v)=>{const k=key(a.id,b.id);G.S.fr[k]=Math.round(clamp((G.S.fr[k]||0)+v,-100,100))};

// ---- 吃飯
const fval=k=>({wheat:7,flour:12,butter:8,rice:14,oil:6}[k]||ITEMS[k].food||4);
const canEat=(k,any)=>{const i=ITEMS[k];return i&&i.cat=='食物'&&!i.live&&!i.raw&&i.food>=5&&!i.ql&&!i.ef?.length&&(any||!G.S.fe||k=='hmeal'||i.rot&&i.rot<30)};
const rank=k=>{const i=ITEMS[k];return(k=='hmeal'?-20:i.rot||60)+(k=='mre'?40:0)+(/choco|candy|cookie|cake/.test(k)?25:0)};
export const larder=()=>{let f=0;const o=Wh.sum();for(const k in o)if(canEat(k,1))f+=ITEMS[k].food*o[k];else if(ING[k]&&!ITEMS[k]?.ql)f+=fval(k)*o[k];return f};
function drink(){if(g.waterOn())return true;const r=G.B.find(b=>b.t=='rain'&&b.hp>0&&b.wtr>0&&inH(b.x,b.z,14));if(r){r.wtr--;return true}for(const k of['water','rawater','soda','juice'])if(Wh.pull(k)){Wh.stow({empty:1});return true}return false}
function meals(){const S=G.S,L=home();if(!L.length)return;let hungry=0,dry=0;L.sort((a,b)=>a.fd-b.fd);for(const p of L){let n=0,ck=0;const goal=p.t=='eat'?96:88;const o=Wh.sum();while(p.fd<goal&&n<4){const ks=Object.keys(o).filter(k=>o[k]>0&&canEat(k,p.fd<26)&&(ITEMS[k].food*.45<goal-p.fd||!n)).sort((a,b)=>rank(a)-rank(b));const k=ks[0];if(!k||!Wh.pull(k))break;o[k]--;p.fd=Math.min(100,p.fd+ITEMS[k].food*(p.t=='eat'?.72:1));if(k=='hmeal'||ITEMS[k].mood>=6){ck=1}n++}
  if(ck){p.md=Math.min(100,p.md+5);p.ck=S.day}if(!n&&p.fd<45)hungry++;if(!drink()){dry++;p.hp=Math.max(8,p.hp-5);p.md=Math.max(0,p.md-7)}}
 if(hungry)once('food',`家裡沒東西吃了，${hungry} 個人餓著肚子`,1);if(dry)once('dry','家裡沒有水可以喝了',1);Wh.stow({})}

// ---- 煮飯：把生的食材變成家常菜
function cookUp(p,h){const S=G.S;if(!hot()){once('stove','沒電，爐子不會熱。放一個營火，家人才能煮飯',1);return}const o=Wh.sum(),k_=p.j=='cook'?1.45:1;let v=0,n=0,used=0;const want=Math.min(Math.round((p.j=='cook'?7:4)*(p.ij?.6:1)),home().length+people().length)-(o.hmeal||0);
 const L=()=>Object.keys(o).filter(k=>o[k]>0&&ITEMS[k]&&!ITEMS[k].ql&&(ING[k]||ITEMS[k].fv||ITEMS[k].mv)&&k!='butter'&&k!='cheese'&&!ITEMS[k].live).sort((a,b)=>(ITEMS[a].rot||60)-(ITEMS[b].rot||60));
 while(n<want&&used<24){const k=L()[0];if(!k||!Wh.pull(k))break;o[k]--;used++;v+=fval(k)*(ITEMS[k].raw?2.1:1.15)*(ITEMS[k].fv||1)*k_*(p.t=='hard'?1.1:p.t=='lazy'?.92:1);while(v>=34&&n<want){v-=34;n++}}
 if(v>15&&n<want)n++;if(n){Wh.stow({hmeal:n});p.xp+=n;tell(`${p.n}煮了 ${n} 份家常菜`)}
 if(p.j=='cook'&&h>12&&S.lq&&Math.random()<.8){const q=Wh.sum(),B=Object.keys(q).filter(k=>ING[k]&&!ITEMS[k].ql&&q[k]>1&&!ITEMS[k].live).sort((a,b)=>ING[b][1]-ING[a][1]),T_=[];for(const k of B)if(T_.length<3&&!T_.some(t=>ING[t][0]==ING[k][0]&&T_.length>1))T_.push(k);if(T_.length>1&&T_.every(k=>Wh.pull(k))){const d=Ck.plan(T_,0);Wh.stow({[d.key]:1});tell(`${p.n}多做了一份${ITEMS[d.key].n}放在冰箱，是留給你的`,1)}}}
export const hot=()=>g.powered(TN.home.cx,TN.home.cz)||G.B.some(b=>b.t=='fire'&&b.hp>0&&inH(b.x,b.z,14))&&(Wh.pull('wood')||0)>0;

// ---- 種田和動物
const near=(b,r=45)=>Math.hypot(b.x-TN.home.cx,b.z-TN.home.cz)<r;
function water(n){if(g.waterOn())return n;let m=0;for(const r of G.B)if(r.t=='rain'&&r.hp>0&&inH(r.x,r.z,18))while(r.wtr>0&&m<n){r.wtr--;m+=4}return Math.min(n,m)}
export const chores=()=>{const S=G.S;return G.B.some(b=>near(b)&&b.hp>0&&(Farm.bed(b)&&b.crop||Lv.isPen(b)&&S.la&&b.an?.length))};
function farmUp(p){const S=G.S,got={};let u=Math.round(skl(p,'farm')*3),w=0,did=0;const lv=p.j=='farmer'?4:1,B=G.B.filter(b=>Farm.bed(b)&&b.hp>0&&near(b));
 for(const q of B){if(u<=0)break;if(q.bg){Farm.debug1(q);u--;did++}if(u>0&&Farm.isRipe(q)){const c=q.crop,s='s_'+c;if(Farm.reap(q,got,lv)){u--;did++;if(!q.crop&&(got[s]>0||Wh.pull(s))){if(got[s]>0&&--got[s]<=0)delete got[s];Farm.sow1(q,c)}}}}
 const D_=B.filter(Farm.dryB).slice(0,Math.max(0,u*2));w=water(D_.length);for(const q of D_.slice(0,w)){Farm.wet1(q);u-=.5;did++}if(D_.length&&!w)once('fwat','停水了，家人沒有水可以澆菜。放幾個集雨桶會有幫助',1);
 if(S.la)for(const b of G.B){if(u<=0)break;if(!Lv.isPen(b)||!(b.hp>0)||!near(b)||!b.an?.length)continue;const C_=Lv.P_[b.t];if((b.fd||0)<C_.feed*.5){const o=Wh.sum();for(const k of['feed','wheat','corn','carrot','lettuce','spud','potato']){while((b.fd||0)<C_.feed-2&&o[k]>(k=='feed'||k=='wheat'?0:6)&&Wh.pull(k)){o[k]--;b.fd=F2((b.fd||0)+Lv.FEED(k))}if(b.fd>=C_.feed*.7)break}u--;did++}if((b.wt||0)<C_.water*.5&&water(3)){b.wt=C_.water;u--;did++}if(Lv.ready(b)){for(const k in b.pr)got[k]=(got[k]||0)+b.pr[k];b.pr={};u--;did++}if((b.mn||0)>=2){const n=Math.floor(b.mn);b.mn=F2(b.mn-n);got.fert=(got.fert||0)+n;u--;did++}for(const a of b.an)a[Lv.care]=F1(Math.min(100,a[Lv.care]+1))}
 if(Object.keys(got).length){Wh.stow(got);tell(`${p.n}收了 ${Ck.list(got)}`)}p.xp+=did*.5}

// ---- 修東西
const UP=[{wood:2,nails:4},{wood:4,nails:8}];
function fixUp(p){const S=G.S,o=Wh.sum(),wood=p.j=='carp';let u=p.j=='carp'?4:p.j=='mech'?3:1.5;u*=p.t=='hard'?1.25:p.t=='lazy'?.75:1;if(p.ij)u*=.5;const got=[],use=(k,n)=>o[k]>=n&&(Wh.pull(k,n),o[k]-=n,1);const d=TN.home.ops.filter(o=>o.ext&&o.k!='gap');
 for(const q of d.filter(q=>q.gone)){if(u<1)break;if(o.nails>=6&&o.wood>=4&&use('wood',4)&&use('nails',6)){q.gone=false;q.lvl=0;q.open=false;q.hp=q.max=O.omax(q);O.syncOp(q);u-=2;got.push('重做了'+q.name)}}
 for(const q of d.filter(q=>!q.gone&&q.hp>0&&q.hp<q.max*.92).sort((a,b)=>a.hp/a.max-b.hp/b.max)){if(u<=0)break;if(!use('wood',1))break;q.hp=Math.min(q.max,q.hp+(wood?260:130));O.saveOp(q);u-=1;if(!got.includes('修了門窗'))got.push('修了門窗')}
 for(const b of G.B.filter(b=>b.d.trap!='mine'&&b.t!='fur'&&!Farm.bed(b)&&b.hp<b.max*.9&&near(b,24))){if(u<=0)break;const c=b.d.cost||{},m=c.metal||c.parts?'metal':c.wire?'wire':c.sand?'sand':'wood';if(!use(m,1))continue;O.fixBuild(b);u-=1;if(!got.includes('修了'+b.d.n))got.push('修了'+b.d.n)}
 // 先補破掉的，再把窗戶一層一層釘起來。留一些材料給你
 if(u>=1&&(wood||Math.random()<.5)){const q=d.filter(q=>q.k=='win'&&q.lvl<2&&!q.open).sort((a,b)=>a.lvl-b.lvl||a.hp-b.hp)[0];if(q){const c=UP[q.lvl];if((o.wood||0)>=c.wood+(wood?2:8)&&(o.nails||0)>=c.nails+(wood?8:20)){use('wood',c.wood);use('nails',c.nails);q.lvl++;q.max=O.omax(q);q.bs=-q.out;q.hp=q.max;O.syncOp(q);u-=2;got.push(q.lvl>1?'加釘了一扇窗戶':'釘了一扇窗戶')}}}
 if(p.j=='mech'&&u>0){const c=G.cars.find(c=>!c.ai&&!c.wreck&&!c.rem&&c!==G.drv&&c.hp<85&&(c.own||c.key)&&near(c,30));if(c&&use('metal',2)){c.hp=Math.min(100,c.hp+22);C.saveCar(c);got.push('修了'+(c.own?'皮卡':c.d.n))}else if((o.nails||0)<60&&(o.metal||0)>=10&&use('metal',2)){Wh.stow({nails:16});if(!got.length)got.push('用廢金屬做了 16 根釘子')}}
 if(got.length){p.xp+=got.length;tell(`${p.n}${got.slice(0,2).join('，也')}`);Wh.stow({})}}

// ---- 出門打獵、找東西
const HR=[.75,1,1.3,.35];
function leave(p){const S=G.S;p.st='out';p.bk=Math.round(S.min+rn(6.5,8.5)*60);p.dn=0;tell(`${p.n}出門${p.j=='hunter'?'打獵':'找東西'}了`)}
function back(p){const S=G.S;p.st='home';const w=p.w&&WEAPONS[p.w.split(':')[1]];const r=(p.j=='hunter'?.09:.18)*(p.t=='shy'?.5:1)*(w?.t=='gun'?.65:w?.85:1)*(S.rain?1.2:1)*HR[S.diff]*(p.ij?1.5:1);const hit=Math.random()<r,it={};
 if(p.j=='hunter'){const n=Math.round(rn(2,4)*(p.t=='hard'?1.25:p.t=='lazy'?.75:1)*(S.rain?.7:1));for(let i=0;i<n;i++){const k=pick(['cmeat','cmeat','pmeat','mmeat','f_cru','f_til','f_bas']);it[k]=(it[k]||0)+1}if(Math.random()<.3)it.shroom=ri(1,3);if(Math.random()<.35)it.berry=ri(2,4);p.xp+=2}
 else{const T_=['kitchen','kitchen','drawer','tools','ward','ammo'],m=p.t=='lazy'?1:p.t=='hard'?3:2;for(let i=0;i<m;i++){const r=O.roll(pick(T_),'fs'+p.id+S.day+i,.55);for(const k in r)if(!/^(r_|disc|c4|keyc)/.test(k))it[k]=(it[k]||0)+r[k]}p.xp+=1}
 if(hit)for(const k in it){it[k]=Math.ceil(it[k]/2)}const L=Object.keys(it).length;if(L)Wh.stow(it);p.fd=Math.max(0,p.fd-8);const txt=L?`，帶回${Object.entries(it).slice(0,4).map(([k,n])=>`${O.itm(k).n}${n>1?' ×'+n:''}`).join('、')}${L>4?'…':''}`:'，什麼都沒找到';
 if(hit){hurt(p,Math.random()<.24?2:1,1);tell(`${p.n}受傷回來了${txt}`,1,1)}else tell(`${p.n}回來了${txt}`,1)}

// ---- 受傷。1 輕傷會自己好；2 重傷躺床上，兩天內沒有包紮就撐不過去
export function hurt(p,lv,q){const S=G.S;p.ij=Math.max(p.ij,lv);p.tr=0;p.it=Math.round(S.min);p.hp=Math.min(p.hp,lv>1?ri(14,24):ri(42,56));p.md=Math.max(0,p.md-(lv>1?16:8));if(!q&&lv>1)tell(`${p.n}受了重傷，要快點包紮`,1,1)}
function care1(){const S=G.S,H=on1('heal'),nu=H.some(p=>p.j=='nurse')?2.2:H.length?1.4:1;for(const p of lives()){if(p.st!='home')continue;if(p.ij){const nurse=H.find(q=>q!==p)||H.find(q=>q.j=='nurse'&&p.ij<2);if(!p.tr&&nurse&&Wh.pull('bandage')){p.tr=1;p.hp=Math.min(100,p.hp+10);nurse.xp+=2;tell(`${nurse.n}幫${nurse===p?'自己':p.n}包紮好了`)}
   if(!p.tr&&p.ij>1&&S.diff!=3){if(S.min-p.it>2880)return die(p,'傷得太重，沒有撐過去');if(S.min-p.it>1500)once('inj'+p.id,`${p.n}的傷一直沒有處理，快撐不住了`,1);p.hp=Math.max(3,p.hp-.2)}else p.hp=Math.min(100,p.hp+(p.fd>30?.75:.3)*(p.tr?1.5:.8)*nu*(p.j=='nurse'&&!H.length?1.2:1))
   if(p.ij>1&&p.hp>=46){p.ij=1;tell(`${p.n}可以下床走動了`,1)}else if(p.ij==1&&p.hp>=78){p.ij=0;p.tr=0;tell(`${p.n}的傷好了`,1)}}
  else p.hp=Math.min(100,p.hp+(p.fd>30?1.1:0));if(p.fd<=0){p.hp=Math.max(5,p.hp-.8)}}}
export function die(p,why){const S=G.S;delete S.fam[p.id];if(S.fq.a==p.id||S.fq.b==p.id)S.fq={};for(const q of all())q.md=Math.max(0,q.md-(22+Math.max(0,rel(p,q))*.15));for(const k in S.fr)if(k.includes(p.id))delete S.fr[k];S.fg=Math.round(S.min+2880);tell(`${p.n}${why}`,1,1);log(`${p.n}（${JB[p.j].n}）${why}。`);for(const q of people())if(q===G.P)S.mood=Math.max(0,S.mood-15);sfx('sting',.5);G.hooks.nw?.('fdie',{n:p.n});G.hooks.famgone?.(p.id)}

// ---- 心情：慢慢往目標靠過去
export function wants(p,bd=bedOf(p)){const S=G.S,L=home(),o=[];const a=(v,t)=>{if(v)o.push([Math.round(v),t])};a(p.ck>=S.day-1?10:0,'吃到熱的家常菜');a(p.fd<30?-30:p.fd<50?-8:0,p.fd<30?'一直餓著肚子':'吃得不夠');a(bd?bd.s>=.9?9:3:-14,bd?bd.s>=.9?'有自己的床':'有地方睡':'沒有床可以睡');a(p.ij?-10:0,'身上有傷');a(L.some(q=>q!==p&&q.t=='kind')?5:0,'家裡有好心的人');a(S.fm===S.day||S.fm===S.day-1&&S.min%1440<720?9:0,'聽了吉他');a(S.fg>S.min?-18:0,'有人走了');const R=L.filter(q=>q!==p).map(q=>rel(p,q));if(R.length){const m=R.reduce((s,v)=>s+v,0)/R.length;a(m*.16,m>0?'跟大家處得來':'跟人處不好')}a(p.k=='rest'?8:0,'最近在休息');a(Math.min(8,furn().filter(f=>FT[f.t].deco||FT[f.t].plant||FT[f.t].tv).length*2),'家裡布置得不錯');return o}
export const goal=p=>clamp(52+wants(p).reduce((s,e)=>s+e[0],0),0,100);
function moods(){const S=G.S;for(const p of home()){p.md=F1(clamp(p.md+(goal(p)-p.md)*.055,0,100));if(p.md>=32)p.wl=0}}
function leaving(){const S=G.S;for(const p of home()){if(p.md>=22||p.ij>1)continue;if(!p.wl){p.wl=S.day+2;tell(`${p.n}說${ta(p)}想離開。找${ta(p)}聊聊，讓${ta(p)}吃好、睡好`,1,1)}else if(S.day>=p.wl){gone(p);tell(`${p.n}收拾好東西，一早就走了`,1,1);log(`${p.n}（${JB[p.j].n}）離開了。`)}}}
function gone(p){const S=G.S;delete S.fam[p.id];if(S.fq.a==p.id||S.fq.b==p.id)S.fq={};for(const k in S.fr)if(k.includes(p.id))delete S.fr[k];G.hooks.famgone?.(p.id)}

// ---- 吵架
const WHY=[['p','誰把最後一罐水蜜桃吃掉了'],['p','半夜打呼太大聲'],['p','碗到底該誰洗'],['p','誰又忘了關門'],['p','電視要看哪一台'],['p','誰用掉了熱水'],['f','誰多拿了一份吃的'],['b','今天換誰睡床'],['g','守夜的時候誰睡著了'],['s','垃圾要不要丟進堆肥桶']];
export const quarrel=()=>{const q=G.S?.fq;return q?.a&&get(q.a)&&get(q.b)?q:null};
function brawl(h){const S=G.S;const q=quarrel();if(q){if(S.min>=q.e)blow(q);return}if(q!==null||S.fq.a)S.fq={};if(![9,13,17,20].includes(h)||G.atk)return;const L=home().filter(p=>p.ij<2&&!p.h2);if(L.length<2)return;const av=L.reduce((s,p)=>s+p.md,0)/L.length;let c=.07+(av<42?.16:av<55?.05:0)-(L.some(p=>p.j=='teach')?.04:0);
 const T_=[];for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j],n=t=>(a.t==t?1:0)+(b.t==t?1:0);T_.push([1+n('hot')*1.6+n('loud')*1.2-n('calm')*.45-n('lazy')*.4+Math.max(0,-rel(a,b))*.03,a,b])}c*=Math.min(2.2,Math.max(...T_.map(t=>t[0]))*.7)*[.8,1,1.15,.45][S.diff];if(Math.random()>c)return;let r=Math.random()*T_.reduce((s,t)=>s+Math.max(.1,t[0]),0),P_=T_[0];for(const t of T_){r-=Math.max(.1,t[0]);if(r<=0){P_=t;break}}const[,a,b]=P_;start(a,b)}
export function start(a,b){const S=G.S,av=(a.fd+b.fd)/2;const w=pick(WHY.filter(w=>w[0]=='p'||w[0]=='f'&&av<55||w[0]=='b'&&(!bedOf(a)||!bedOf(b))||w[0]=='g'&&(task(a)=='guard'||task(b)=='guard')));S.fq={a:a.id,b:b.id,w:w[1],t:Math.round(S.min),e:Math.round(S.min+170)};tell(`${a.n}和${b.n}吵起來了，為了${w[1]}`,1,1);G.hooks.nw?.('fight',{a:a.n,b:b.n,w:w[1]})}
function blow(q){const S=G.S,a=get(q.a),b=get(q.b);S.fq={};relAdd(a,b,-18);for(const p of[a,b])p.md=Math.max(0,p.md-10);const tc=home().find(p=>p.j=='teach'&&p!==a&&p!==b);if(tc&&Math.random()<.6){relAdd(a,b,14);return tell(`${tc.n}勸了很久，${a.n}和${b.n}總算不吵了`)}if(Math.random()<(rel(a,b)<-40?.45:.12)+(a.t=='hot'||b.t=='hot'?.2:0)&&S.diff!=3){const l=a.t=='hot'?b:b.t=='hot'?a:pick([a,b]);if(!l.ij)hurt(l,1,1);return tell(`${a.n}和${b.n}打起來了，${l.n}受了點傷`,1,1)}tell(`${a.n}和${b.n}吵完了，誰也不理誰`)}

// ---- 每小時
export function hour(h){const S=G.S;if(!on()||!g.live()||!G.auth)return;const F=[.8,1,1.12,.65][S.diff];for(const p of all()){if(p.st=='down'){if(S.min-p.it>360)die(p,'倒在外面，沒有等到人來');continue}p.fd=F1(Math.max(0,p.fd-2.5*F*(p.st=='out'?1.15:1)))}
 for(const p of all())if(p.st=='out'&&S.min>=p.bk&&!G.atk)back(p);
 if(h==7||h==17)for(const p of on1('cook'))cookUp(p,h);if(h==8||h==18)meals();if([6,9,16].includes(h))for(const p of on1('farm'))farmUp(p);if(h>8&&h<19&&h%2)for(const p of on1('fix'))fixUp(p);
 if(h==8&&!g.tonight()&&!G.atk)for(const p of on1('hunt'))if(p.hp>45&&!quarrel())leave(p);
 care1();moods();if(h==9)leaving();brawl(h);
 // 在家做事也會有小意外
 if(h==14&&!G.atk)for(const p of home())if(!p.ij&&p.k!='rest'&&Math.random()<.016*[.8,1,1.1,.4][S.diff]*(p.t=='calm'?.5:1)){hurt(p,1,1);tell(`${p.n}${{cook:'切菜時切到手',farm:'種田時扭到腳',fix:'被鐵鎚敲到手',heal:'被玻璃瓶割傷',guard:'從梯子上摔下來',hunt:'在院子裡絆倒',rest:'撞到桌角'}[task(p)]}了`,1)}
 if(h==19&&home().some(p=>p.j=='music'&&p.ij<2)&&!G.atk){S.fm=S.day;for(const p of home())p.md=Math.min(100,p.md+4)}
 if(h==20&&home().length&&!G.atk){let n=0;for(const o of TN.home.ops)if(o.ext&&o.open&&!o.gone&&!people().some(p=>Math.hypot(p.x-o.x,p.z-o.z)<2.5)){O.setOpen(o,false,1);n++}if(n)once('shut','天黑了，家人把門窗關好了')}
 if(h==6){const L=home();for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++)relAdd(L[i],L[j],rel(L[i],L[j])<0?2:1.4+(L[i].t=='kind'||L[j].t=='kind'?1.5:0))}
 scout(h)}
// 守夜的人在，睡覺比較不會被摸進來
export const watch=()=>home().filter(p=>p.ij<2&&task(p)=='guard').length;
// 屍群來時，家人能打掉多少血（給防禦評估用）
export function power(){const S=G.S;if(!on())return{n:0,v:0};const o=Wh.sum();let v=0,n=0;for(const p of home()){if(p.ij>1)continue;const w=p.w&&gs(w4(p.w));if(!w||w.t!='gun'){if(task(p)=='guard'){v+=90;n++}continue}if(task(p)!='guard')continue;const am=o[w.ammo]||0;if(!am){v+=60;n++;continue}const one=w.dmg*(w.pel?w.pel*.6:1)*acc(p),d=one/(w.rate*(w.auto?4.2:2.8)+w.rel*1.5/w.mag);v+=Math.min(d*60,am*one*.8);n++}return{n,v}}
export const acc=p=>(p.j=='guard'?.64:p.j=='hunter'?.58:.4)*(p.t=='shy'?.7:p.t=='calm'?1.1:1)*(p.ij?.8:1);
export const w4=k=>{const[,id,dur,m]=k.split(':');return{id,dur:+dur||0,m:m||''}};

// ---- 外面等人救的人
const waits=()=>(G.S.mk||[]).filter(m=>m.f&&!m.o);
function scout(h){const S=G.S,W_=waits();for(let i=S.mk.length-1;i>=0;i--){const m=S.mk[i];if(m.k!='hide')continue;if(m.o||S.min>m.d&&minD(m.x,m.z)>(m.dr?5:30)){S.mk.splice(i,1);if(!m.o&&m.kn)tell(m.dr?`${m.f.n}等不到人，走了`:`${Ev.zone(m.x,m.z)}附近那個求救的聲音停了`,!m.dr,!m.dr)}}
 if(G.atk||S.day<1)return;if(!S.flags.fam0){S.flags.fam0=1;for(let i=0;i<3;i++)spawn()}const n=all().length+W_.length;
 if(h==10&&S.day>1&&W_.length<3&&n<MAX+2&&Math.random()<(all().length<2?.85:.5))spawn();
 // 收音機報位置：一天最多一個
 if(h==11&&S.day>1&&!S.bcn){const m=waits().filter(m=>!m.kn&&m.k=='hide').sort((a,b)=>minD(a.x,a.z)-minD(b.x,b.z))[0];if(m&&(!all().length||S.day%2==0)){m.kn=1;m.d=Math.max(m.d,S.min+2200);sfx('radio',.8);g.wsay(`收音機：「……我躲在${Ev.zone(m.x,m.z)}附近的${bn(m)}，外面都是牠們，有人聽到嗎……」`);log(`收音機裡有人求救，躲在${Ev.zone(m.x,m.z)}附近的${bn(m)}。地圖上有標記。`)}}
 if(h>7&&h<18&&S.day>2&&!full()&&at()&&S.day-(S.flags.kd||0)>2&&Math.random()<.09&&!waits().some(m=>m.dr))knock()}
const bn=m=>{const b=TN.blds.find(b=>b.id===m.b);return b?b.kind=='house'?'民宅裡':b.name+'裡':'房子裡'};
export const where=m=>m.dr?'你家門口':m.k=='surv'?Ev.zone(m.x,m.z)+'附近的車頂上':(w=>bn(m)==w+'裡'?bn(m):w+'附近的'+bn(m))(Ev.zone(m.x,m.z));
export function knock(){const S=G.S,o=TN.home.ops.find(o=>o.front);if(!o)return;const z=o.z+(o.ax?o.out*1.15:0),x=o.x+(o.ax?0:o.out*1.15);if(Gd.blocked(x,z))return;S.flags.kd=S.day;const f=make();f.nd='';Ev.mark('hide',F2(x),F2(z),{y:.02,d:Math.round(S.min+180),r:o.ax?(o.out>0?Math.PI:0):-o.out*Math.PI/2,f,kn:1,dr:1});sfx('wood3',.8);g.wsay('有人在敲你家的門')}
const PL_=new Set(['lab','police','hosp','hangar','school','church']);
export function spawn(kn,job){const S=G.S,H=TN.home,R=Math.min(340,105+S.day*24),us=new Set(S.mk.map(m=>m.b)),B=TN.blds.filter(b=>{if(b.own||b.port||PL_.has(b.plan)||!['house','shop','motel','public'].includes(b.kind)||us.has(b.id)||S.flags.clr?.[b.id])return false;const d=Math.hypot(b.cx-H.cx,b.cz-H.cz);return d>42&&d<R&&minD(b.cx,b.cz)>36});
 for(let t=0;t<14&&B.length;t++){const b=pick(B),rs=b.rooms.filter(r=>'TBSOKDRP'.includes(r.k));const r=pick(rs.length?rs:b.rooms);for(let i=0;i<30;i++){const x=rn(r.x0+.5,r.x1-.5),z=rn(r.z0+.5,r.z1-.5);if([[0,0],[.4,0],[-.4,0],[0,.4],[0,-.4]].some(([a,c])=>Gd.blocked(x+a,z+c))||b.ops.some(o=>o.k!='win'&&Math.hypot(o.x-x,o.z-z)<1.1)||bldAt(x,z)!==b)continue;
   const m=Ev.mark('hide',F2(x),F2(z),{y:.045,d:Math.round(S.min+1440*rn(3.5,6)),r:F2(rn(0,6.28)),b:b.id,f:make(job),...(kn?{kn:1}:{})});const d=b.ops.find(o=>o.ext&&o.k!='win')||b.ops[0];Ev.zs(d.x+(d.ax?0:d.out*3),d.z+(d.ax?d.out*3:0),Math.max(1,Math.round(ri(2,4)*[.7,1,1.3,.45][S.diff])),['walker','walker','runner'],3.5,900);return m}}return null}

// ---- 你能對他們做的事。隊友按的也交給房主執行
const run=m=>{m.by=G.net?.me||'H';if(G.auth)exec(m);else G.ev({e:'fk',m})};
export function recv(m,M){if(G.auth&&m.m&&M){m.m.by=M.id;exec(m.m)}}
const mk=id=>(G.S.mk||[]).find(m=>m.id===id);
function exec(m){const S=G.S,p=get(m.i);switch(m.a){
 case'join':{const k=mk(m.i);if(!k?.f||k.o||full())return;const p=k.f;k.o=1;k.jn=1;k.e=Math.round(S.min);p.st='fol';p.fo=m.by;p.x=F2(m.x??k.x);p.z=F2(m.z??k.z);p.o=S.bid++;p.nd='';p.md=Math.max(p.md,55);S.fam[p.id]=p;if(k.k=='hide')S.mk.splice(S.mk.indexOf(k),1);if(k.dr)return arrive(p);log(`在${where(k)}救到${p.n}，${JB[p.j].n}。`);G.hooks.famsync?.();return}
 case'give':{const k=mk(m.i);if(!k?.f)return;if(k.f.nd=='bandage'){k.f.tr=1;k.f.hp=Math.min(100,k.f.hp+15)}else k.f.fd=Math.min(100,k.f.fd+40);k.f.nd='';return}
 case'sent':{const k=mk(m.i);if(k)S.mk.splice(S.mk.indexOf(k),1);return}
 case'task':if(p&&TK[m.k])p.k=m.k;return;
 case'wep':if(p){if(p.w&&!m.keep)Wh.stow({[p.w]:1});p.w=m.k||''}return;
 case'talk':if(p){p.md=Math.min(100,p.md+7);p.tk=S.day}return;
 case'gift':if(p){p.md=Math.min(100,p.md+m.v);p.gf=S.day}return;
 case'heal':if(p){p.tr=1;p.hp=Math.min(100,p.hp+(m.k=='aid'?40:14));if(m.k=='aid'&&p.ij>1)p.ij=1;if(p.st=='down'){p.st='fol';p.fo=m.by;p.ij=1;p.hp=Math.max(p.hp,34)}}return;
 case'fol':if(p&&p.st=='home'){p.st='fol';p.fo=m.by;p.x=F2(m.x);p.z=F2(m.z);G.hooks.famsync?.()}return;
 case'stay':if(p&&p.st=='fol'){p.st='home';p.h2=m.h?1:0;if(p.d==null){p.st='fol';arrive(p)}G.hooks.famsync?.()}return;
 case'mvh':if(p&&p.st=='home'&&(H2.b||p.h2)){p.h2=p.h2?0:1;if(S.fq.a==p.id||S.fq.b==p.id)S.fq={};G.hooks.famgone?.(p.id);G.hooks.famsync?.();tell(`${p.n}搬到${p.h2?'第二棟房子':'住家'}了`,1)}return;
 case'kick':if(p){for(const q of home())if(q!==p)q.md=Math.max(0,q.md-6-Math.max(0,rel(p,q))*.1);tell(`${p.n}離開了`);log(`你請${p.n}（${JB[p.j].n}）離開了。`);gone(p)}return;
 case'calm':{const q=quarrel();if(!q)return;const a=get(q.a),b=get(q.b);S.fq={};if(m.k=='both'){if(m.ok){relAdd(a,b,10);a.md=Math.min(100,a.md+6);b.md=Math.min(100,b.md+6);tell(`你把${a.n}和${b.n}勸開了`)}else{relAdd(a,b,-6);a.md-=3;b.md-=3;tell(`${a.n}和${b.n}閉嘴了，但是還在生氣`)}}else{const w=m.k=='a'?a:b,l=m.k=='a'?b:a;w.md=Math.min(100,w.md+9);l.md=Math.max(0,l.md-11);relAdd(a,b,-7);tell(`你站在${w.n}這邊，${l.n}氣沖沖走開`)}return}
 case'eat':S.fe=m.v?1:0;return}}
// 真的把人帶到家
export function arrive(p){const S=G.S;if(p.st!='fol')return;p.st='home';const nw=p.d==null;if(nw){p.d=S.day;const a=JB[p.j].a;if(a&&p.w&&!p.w0){p.w0=1;Wh.stow({...a})}S.mood=Math.min(100,S.mood+10);tell(`${p.n}搬進來了`);log(`${p.n}搬進你家。`);G.hooks.nw?.('fam',{n:p.n,j:JB[p.j].n,c:lives().length+1});sfx('ok2',.8);g.wban(`${p.n}搬進來了`,`${JB[p.j].n}・${TR[p.t].n}。按房子按鈕的「家人」可以分配工作`)}G.hooks.famsync?.()}

export const act={
 join(m,x,z){run({a:'join',i:m.id,x,z});m.o=1;sfx('ok2',.8);gain('aid',8);G.S.mood=Math.min(100,G.S.mood+8);if(!m.dr)g.say(`${m.f.n}會跟著你走。帶${ta(m.f)}回家，或讓${ta(m.f)}上車`)},
 // 給他要的東西。食物從身上和旁邊的車拿
 give(m){const f=m.f;if(f.nd=='bandage'){if(!O.exact('bandage'))return g.say('沒有繃帶',1);O.payX('bandage')}else{const L=foods();if(L.length<2)return g.say('要 2 份能直接吃的東西',1);for(const k of L.slice(0,2))O.payX(k)}run({a:'give',i:m.id});f.nd='';sfx('pack',.7);G.ui.hud()},
 // 敲門的人：給點吃的請他走
 send(m){const L=foods();if(L.length<2)return g.say('要 2 份能直接吃的東西',1);for(const k of L.slice(0,2))O.payX(k);run({a:'sent',i:m.id});m.o=1;G.S.mood=Math.min(100,G.S.mood+5);if(Hs.reveal(1)||1)g.say(`「謝謝。我跟你說一個藏東西的地方。」寫在任務的隱藏物資裡`);G.ui.close();G.ui.hud()},
 shut(m){run({a:'sent',i:m.id});m.o=1;G.S.mood=Math.max(0,G.S.mood-4);g.say('腳步聲慢慢走遠了')},
 task(p,k){p.k=k;run({a:'task',i:p.id,k})},
 weap(p,i){const S=G.S,P=G.P,w=S.weps[i];if(!w)return;const old=p.w,cw=S.weps[S.cur];const am=WEAPONS[w.id].ammo;if(am&&w.mag)O.give(am,w.mag);S.weps.splice(i,1);S.cur=cw&&cw!==w?S.weps.indexOf(cw):-1;P.setW();p.w=wkey(w);if(old)O.give(old);run({a:'wep',i:p.id,k:p.w,keep:1});sfx('pack',.7);G.ui.hud()},
 unarm(p){if(!p.w)return;O.give(p.w);p.w='';run({a:'wep',i:p.id,k:'',keep:1});sfx('pack',.6);G.ui.hud()},
 heal(p,k){if(!O.exact(k))return g.say(`沒有${ITEMS[k].n}`,1);const ui=G.ui;ui.close();g.busy(k=='aid'?2.2:1.6,`幫${p.n}包紮`,()=>{if(!O.exact(k)||!get(p.id))return;O.payX(k);p.tr=1;run({a:'heal',i:p.id,k});gain('aid',k=='aid'?12:8);sfx('cloth',.8);g.say(`${p.n}：「謝謝，好多了。」`);ui.hud()},{anim:'Fixing_Kneeling'})},
 talk(p){const S=G.S,nw=p.tk!==S.day;if(nw){p.tk=S.day;run({a:'talk',i:p.id});S.mood=Math.min(100,S.mood+2)}return line(p)},
 gift(p,k){const v=giftV(k);if(!O.exact(k))return;O.payX(k);p.gf=G.S.day;run({a:'gift',i:p.id,v});sfx('pack',.6);g.say(`${p.n}：「${pick(['真的要給我嗎？','好久沒看到這個了。','你還記得我喜歡這個。'])}」`);G.ui.hud()},
 follow(p,x,z){if(all().filter(q=>q.st=='fol'&&q.fo==(G.net?.me||'H')).length>=TEAM)return g.say(`一次最多帶 ${TEAM} 個人`,1);run({a:'fol',i:p.id,x,z});g.say(`${p.n}跟著你走`)},
 stay(p){const h=inB(H2.b,G.P.x,G.P.z,4)&&!inH(G.P.x,G.P.z,4)?1:0;run({a:'stay',i:p.id,h});g.say(`${p.n}留在${h?'第二棟房子':'家裡'}`)},mvh(p){run({a:'mvh',i:p.id})},
 kick(p){run({a:'kick',i:p.id})},
 calm(k){const q=quarrel();if(!q)return;const L=home(),ok=Math.random()<.5+.045*lvl('aid')+(L.some(p=>p.j=='teach')?.2:0)+(G.S.mood>70?.1:0);run({a:'calm',k,ok});gain('aid',5);const a=get(q.a)?.n,b=get(q.b)?.n;g.say(k!='both'?`你站在${k=='a'?a:b}這邊`:ok?'兩個人都冷靜下來了':'兩個人不講話了，臉還是很臭',k=='both'&&!ok);sfx(ok?'ok2':'click',.6)},
 eat(v){G.S.fe=v?1:0;run({a:'eat',v})},
 // 老師上課
 lesson(p){const S=G.S;if(S.flags.lsn===S.day)return g.say('今天上過課了，明天再來');const k=['carp','mech','cook','aid','farm','gun'].sort((a,b)=>lvl(a)-lvl(b))[0];G.ui.close();g.pass(40,`跟${p.n}上課`,()=>{S.flags.lsn=S.day;gain(k,34);g.say(`${p.n}教了你一些${({carp:'木工',mech:'機械',cook:'烹飪',aid:'急救',farm:'農耕',gun:'射擊'})[k]}的事`)},{anim:G.P.sit?'Sitting_Idle_Loop':'Idle_FoldArms_Loop',sit:1})}};
export const foods=()=>{const o={};for(const s of O.sources())for(const k in s)if(s[k]>0&&canEat(k,1))o[k]=(o[k]||0)+s[k];return Object.entries(o).sort((a,b)=>rank(a[0])-rank(b[0])).flatMap(([k,n])=>Array(Math.min(2,n)).fill(k))};
export const giftV=k=>{const i=ITEMS[k];return Math.round(Math.min(18,4+(i.mood||0)*1.1))};
export const gifts=()=>{const o={};for(const s of O.sources())for(const k in s){const i=ITEMS[k];if(s[k]>0&&i&&!i.live&&(k=='novel'||k=='smokes'||i.cat=='食物'&&i.mood>=5&&k!='hmeal'))o[k]=(o[k]||0)+s[k]}return Object.entries(o).sort((a,b)=>giftV(a[0])-giftV(b[0])||0)};

// ---- 他們說的話
const INTRO={cook:['我以前開熱炒店，火還在我就能煮。','給我一口鍋，我不會讓大家餓肚子。'],nurse:['我在第三天就離開醫院了，裡面沒有人了。','你身上有傷嗎？讓我看看。'],hunter:['山上的動物還是正常的，至少我看到的都是。','我會打獵。給我一點時間，我會帶肉回來。'],farmer:['我的田都沒了，但是我的手還記得怎麼種。','有土就有得吃，你有沒有地？'],carp:['你家的窗戶是誰釘的？我可以釘得更牢。','我做木工三十年，門窗交給我。'],mech:['車子還能動嗎？我聽得出引擎哪裡不對。','給我一把扳手，什麼都修得好。'],guard:['我本來在賣場上夜班，熬夜我最會。','給我一把槍和一扇窗，你可以安心睡。'],teach:['學校的孩子都接走了，只剩我沒有走。','我教了十二年書，吵架我看多了。'],music:['吉他我一直背著，丟不下手。','你家晚上會不會太安靜？']};
const NEED={food:'可是我兩天沒吃東西了，走不動。給我一點吃的好嗎？',bandage:'我被玻璃割傷了，一動就流血。你有沒有繃帶？'};
const CHAT={cook:['冰箱裡有什麼，我心裡都有數。','生的肉要先煮，放兩天就壞了。','等停電了，記得弄個營火給我。'],nurse:['繃帶要留三捲，這是底線。','傷口有沒有消毒？沒有就過來。'],hunter:['今天風向不錯。','河邊有腳印，明天我去看看。'],farmer:['菜有沒有缺水，看葉子就知道。','再種一排地瓜吧，好種又會飽。'],carp:['客廳那扇窗有點鬆，我會去看。','木板不要用光，留一點給我。'],mech:['那台車的聲音不太對，有空我看看。','廢金屬別丟，都有用。'],guard:['昨晚很安靜，安靜得有點怪。','睡吧，外面我看著。'],teach:['想學什麼？我都可以教一點。','記得寫日記，以後會有人想看。'],music:['晚上想聽哪一首？','弦快斷了，省著彈。']};
const BY={hun:['我肚子好餓……','今天有東西吃嗎？'],sad:['我有時候會想，走了會不會比較好。','我昨晚又夢到我家人。'],hurt:['痛……沒事，我可以的。','傷口有點燙。'],bed:['地板好硬，我腰快斷了。','可不可以幫我做一張床？'],good:['好久沒有這麼像家的地方了。','謝謝你那天停下來。','今天的飯很好吃。'],night:['你也睡不著？','外面好安靜。'],rain:['下雨了，記得接水。','雨聲蓋掉了好多聲音。']};
export const intro=p=>`${INTRO[p.j][p.ln%INTRO[p.j].length]}${p.nd?NEED[p.nd]:''}`;
export function line(p){const S=G.S,L=[];if(p.fd<32)L.push(...BY.hun,...BY.hun);if(p.ij)L.push(...BY.hurt);if(p.md<34)L.push(...BY.sad,...BY.sad);if(p.st=='home'&&!bedOf(p))L.push(...BY.bed);if(p.md>66)L.push(...BY.good);if(S.rain)L.push(BY.rain[S.day%2]);if(S.min%1440>1290||S.min%1440<300)L.push(...BY.night);L.push(...CHAT[p.j]);return pick(L)}
