// 7.1 家具：新的實用家具，還有每一樣家具使用時人站在哪裡、面向哪邊、做什麼動作
import {G,rn,gain,lvl} from './actors.js';
import {FT,SKILLS,WEAPONS} from './data.js';
import {Gd,TN,FZ} from './town.js';
import {bldAt} from './stream.js';
import {puff} from './gfx.js';
import {sfx} from './sfx.js';
import * as O from './ops.js';
import * as g from './game.js';
const PI=Math.PI;
// 使用時的位置：d 離家具中心往前幾公尺、r 相對家具轉多少（PI＝面向家具）、y 高度、a 動作、lay 躺著
const ST_={piano:{d:.62,r:PI,y:.02,a:'Driving_Loop'},tread:{d:.05,r:PI,y:.2,a:'Jog_Fwd_Loop',ts:1.15},dumb:{d:1,r:PI,a:'Push_Loop'},bpres:{d:.3,r:0,y:.42,lay:1},arcm:{d:.78,r:PI,a:'Push_Loop'},claw:{d:.86,r:PI,a:'Push_Loop'},drumb:{d:.95,r:PI,a:'Sword_Regular_A'},plankt:{d:0,r:1.5708,y:.12,a:'Crouch_Fwd_Loop',ts:.7},bellt:{d:0,r:1.5708,y:0,a:'Crouch_Fwd_Loop',ts:.7},pbagt:{d:.72,r:PI,a:'Punch_Cross'},
 n_mass:{d:.12,r:0,y:.02,a:'Sitting_Idle_Loop'},n_tub:{d:0,r:0,y:-.2,a:'Sitting_Idle_Loop'},n_yoga:{d:0,r:0,y:.03,a:'Crouch_Idle_Loop'},n_study:{d:.66,r:PI,y:.04,a:'Driving_Loop'},n_dart:{d:2.1,r:PI,a:'OverhandThrow'},n_tele:{d:-.62,r:0,a:'Idle_Torch_Loop'},n_rep:{d:.66,r:PI,a:'Farm_Harvest'},n_cafe:{d:.62,r:PI,a:'Interact'},n_bbq:{d:.66,r:PI,a:'Farm_Harvest'},n_juke:{d:.7,r:PI,a:'Interact'}};
// acts.js 按下動作前先記住是哪一件家具；busy 開始時照上面的表把人擺好
let cur=null;
export const on=(f,fn)=>{cur=f;try{fn()}finally{cur=null}};
G.hooks.stn=(o,b)=>{const f=cur,P=G.P;if(!f||o.sit||P.sit)return;const s=!o.fr&&ST_[f.t],a=f.r;if(!s){b.fr=Math.atan2(f.x-P.x,f.z-P.z);return}const x=f.x+Math.sin(a)*s.d,z=f.z+Math.cos(a)*s.d;/* 前面被擋住就站在原地，面向家具 */if(s.d>(f.hd||.4)+.14&&Math.abs(s.d)>.5&&Gd.blocked(x,z)){b.fr=Math.atan2(f.x-P.x,f.z-P.z);return}P.seat(x,z,a+s.r,s.y||0,s.lay?{lay:1}:{anim:s.a,ts:s.ts});b.stn=1;if(s.a)b.anim=s.a;const fn=b.fn,no=b.no;b.fn=()=>{P.stand();fn?.()};b.no=()=>{P.stand();no?.()}};
const day=(k,n)=>{const S=G.S;if(S.flags['pl_'+k]!=S.day){S.flags['pl_'+k]=S.day;S.mood=Math.min(100,S.mood+n);return true}return false},say=(t,b)=>G.say(t,b);
const snd=(n,t,v=.4,p0=1,p1=1)=>{let q=0;return dt=>{if((q-=dt)<0){q=t;sfx(n,v,rn(p0,p1))}}};
// 新家具能做的事（east.js 的 play 會呼叫）
G.hooks.fplay=(d,f,q,pw,tr)=>{const S=G.S,P=G.P,hp=n=>{S.hp=Math.min(100,S.hp+n);G.ui.hud()};
 if(d.play=='mass')q('按摩',()=>g.busy(5,'按摩',()=>{if(day('mass',10)){S.en=Math.min(100,S.en+14);S.st=100;say('肩膀整個鬆開了。精神 +14')}else say('很舒服，不過今天效果差不多了')},{tick:snd('chg',.5,.06,1.6,1.9)}),pw?null:'沒電');
 if(d.play=='tub'){const w=g.waterOn();q('泡澡（木板 1）',()=>g.busy(7,'泡澡',()=>{if(!O.has('wood'))return;O.pay({wood:1});let n=0;for(const e of S.wounds)if(!e.cl){e.cl=1;n++}if(day('tub',14)){hp(18);say('泡得全身發燙。血量 +18，心情變好了')}else say('又泡了一次，水有點涼了');if(n)say('傷口也洗乾淨了')},{tick:dt=>{if(Math.random()<dt*9)puff(f.x+rn(-.5,.5),.7,f.z+rn(-.5,.5),{c:0xf0f4f4,a:.28,vy:.6,s0:.2,s1:.9,life:1.5});f._pt=(f._pt||0)-dt;if(f._pt<0){f._pt=1.3;sfx('water',.25,rn(.8,1.1))}}}),!w&&!S.rain?'停水了':O.has('wood')?null:'要 1 木板燒水')}
 if(d.play=='med')q('躺下休養（繃帶 1）',()=>{G.hooks.layOn(f);g.busy(6,'休養',()=>{P.stand();if(!O.has('bandage'))return;O.take('bandage');S.flags.pl_med=S.day;for(const e of S.wounds){e.b*=.3;if(!e.band&&!e.fr){e.band=1}}hp(34);say('躺了一會兒，血量 +34')},{anim:'Idle_Loop',sit:1,no:()=>P.stand()})},S.flags.pl_med===S.day?'今天休養過了':S.hp>96?'身體很好，不用休養':O.has('bandage')?null:'要 1 繃帶');
 if(d.play=='yoga')tr('yoga','伸展',6,'fit',5,3,['筋拉開了。體能進步了','呼吸跟得上動作了。體能進步了','今天伸展夠了，整個人很輕'],{});
 if(d.play=='study'){const L=Object.keys(SKILLS).filter(k=>lvl(k)<10).sort((a,b)=>lvl(a)-lvl(b)),k=L[(S.day+(S.trn?.d===S.day?S.trn.T_st||0:0))%Math.min(4,L.length||1)];if(k)tr('study','讀書筆記',7,k,9,4,Array(3).fill(SKILLS[k]+'進步了。把重點抄在本子上'),{tick:snd('cloth',1.7,.2,1.2,1.5)})}
 if(d.play=='dart')tr('dart','射飛鏢',5,'gun',5,2,['三支都上靶了。射擊進步了','其中一支很靠近紅心。射擊進步了','紅心！今天手感很好'],{tick:dt=>{f._pt=(f._pt??.5)-dt;if(f._pt<0){f._pt=1.1;P.once?.('OverhandThrow',.7);setTimeout(()=>sfx('wood3',.3,1.5,f.x,f.z),260)}}});
 if(d.play=='cafe')q('煮一杯咖啡',()=>g.busy(3,'煮咖啡',()=>{if(!O.has('coffee'))return;O.pay({coffee:1});S.en=Math.min(100,S.en+40);S.mood=Math.min(100,S.mood+(S.flags.pl_cafe===S.day?2:8));S.flags.pl_cafe=S.day;S.water=Math.min(100,S.water+8);sfx('pot',.5);say('現煮的就是不一樣。精神 +40');G.ui.hud()},{tick:snd('hiss',.9,.14,1.3,1.6)}),!pw?'沒電':O.has('coffee')?null:'要有咖啡');
 if(d.play=='juke')q('放音樂',()=>{g.busy(1.4,'挑一首歌',()=>{const n=day('juke',9);f._jk=G.tick+60*40;sfx('beep',.3,1.3);say(n?'喇叭傳出很老的歌，腳不自覺跟著動':'同一張唱片又轉了一圈');G.nz(f.x,f.z,14,'step')},{})},pw?null:'沒電');
 if(d.play=='tele')q('看看四周',()=>g.busy(3,'看望遠鏡',()=>look(f),{}),bldAt(f.x,f.z)?'在屋裡看不到外面，搬到頂樓或院子':G.nt>.75?'太暗了，什麼都看不到':null);
 if(d.play=='rep'){const e=P.wep(),w=e&&WEAPONS[e.id],mx=w?.dur;q('修手上的武器（廢金屬 2）',()=>g.busy(4,'修武器',()=>{const e=P.wep(),w=e&&WEAPONS[e.id];if(!w?.dur||!O.can({metal:2}))return;O.pay({metal:2});const a=e.dur;e.dur=Math.min(w.dur,e.dur+w.dur*(.35+.03*lvl('mech')));gain('mech',5);sfx('build',.6);say(`${w.n}修好了一些（${Math.round(a/w.dur*100)}% → ${Math.round(e.dur/w.dur*100)}%）`);G.ui.hud()},{tick:dt=>{f._pt=(f._pt||0)-dt;if(f._pt<0){f._pt=.7;sfx('metal3',.3,rn(1.1,1.5),f.x,f.z)}}}),!mx?'手上要拿著會磨損的武器':e.dur>=mx*.98?'還很新，不用修':O.can({metal:2})?null:'要 2 廢金屬')}};
// 望遠鏡：附近每個方向有多少，最近的一群在哪裡
function look(f){const S=G.S,gz=f.z>FZ-2?G.hooks.gz(f.x,f.z):f.z,D=['北','東北','東','東南','南','西南','西','西北'],c=Array(8).fill(0);let n=0;const add=(x,z)=>{if(z>600)return;const dx=x-f.x,dz=z-gz,d=Math.hypot(dx,dz);if(d>150||d<4)return;n++;c[(Math.round(Math.atan2(dx,-dz)/(PI/4))+8)%8]++};for(const z of G.Z)if(!z.dead)add(z.x,z.z);for(const m of G.mz)add(m.x,m.z);const o=c.map((v,i)=>[v,i]).filter(e=>e[0]).sort((a,b)=>b[0]-a[0]).slice(0,3);if(day('tele',4))gain('srch',8);G.ui.banner(n?`附近大約 ${n} 隻`:'附近很安靜',o.length?o.map(([v,i])=>`${D[i]}邊 ${v}`).join('、')+(c.some(v=>!v)?'　'+D.filter((_,i)=>!c[i]).slice(0,2).join('、')+'邊比較安全':''):'150 公尺內沒有看到牠們',false,4200)}
