// 6.1 感染爆發夜：每三十天一次。時間停住，一批一批屍群攻向家裡；過三個階段之後可以挑戰結局「死守」
// 狀態放在 S.v7.sg（房主算，大家同步）：n 下一次是第幾天　st 第幾階段　on 進行中　w 第幾批　ws 在做什麼（fight 打／wait 等下一批／ask 問要不要死守／wall 打「防線」）
//   co 聚落合作（1 答應 -1 拒絕 0 還沒談）　ce 合作效果到幾時　hd 聚落暫時變最友好　tk 代表在家裡等　wp 「防線」第幾條命　ds 全員倒下幾次　k 已經成功幾次
// G.sg 進行中（每一台都有），G.sgc 有聚落合作
import {G,Zombie,rn,pick,clamp,people,minD} from './actors.js';
import {TN,Gd} from './town.js';
import {ITEMS,WEAPONS,BPW,BPE} from './data.js';
import {tell,ask,RX,v7} from './bus.js';
import {X,fx,CUT} from './gfx.js';
import * as D from './data.js';
import * as O from './ops.js';
import * as L from './life.js';
import * as C from './cars.js';
import * as Rv from './rival.js';
import * as F from './fam.js';
import {V as FV} from './folk.js';
import * as Bs from './boss.js';
import * as Pm from './perm.js';
import * as Cp from './camp.js';
import * as g from './game.js';
import {sfx,music} from './sfx.js';
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),PI2=6.283;
export const EVERY=30,NM='感染爆發夜';
// 各批：小怪加多少、首領加多少、幾隻首領、剩多少的時候首領出來
const WV=[null,{m:.4,b:.3,n:1,at:.5},{m:.4,b:.3,n:1,at:.5},{m:.4,b:.3,n:1,at:.5},{m:.5,b:.4,n:2,at:.5},{m:.6,b:.45,n:3,at:.1}];
export const waves=()=>2+st().st;
export const st=()=>{const v=v7();return v.sg||(v.sg={n:0,st:1,k:0})};
const say=(t,b)=>g.wsay(t,b);
const log=t=>{const S=G.S;S.log.push([Math.max(0,S.day),t]);if(S.log.length>90)S.log.splice(1,1)};
const H=()=>TN.home,front=()=>{const h=H(),o=h.ops.find(o=>o.front);return o?[o.x+(o.ax?0:o.out*2.6),o.z+(o.ax?o.out*2.6:0),o]:[h.cx,h.z1+3,null]};
// ---- 什麼時候來
const next=d=>{let n=EVERY;while(n<d+5)n+=EVERY;return n};
function ready(){const q=st();if(!q.n)q.n=next(Math.max(0,G.S.day));return q}
export const info=()=>{const q=G.S?.v7?.sg;return q?.n?{...q,left:q.n-G.S.day,waves:2+q.st}:null};
const camps=()=>Rv.camps().filter(c=>c.here()&&c.alive().length);
// 每個整點（房主）
export function hour(h){const S=G.S;if(!g.live()||!G.auth||G.sg)return;const q=ready(),d=q.n-S.day;
 if(d<0){q.n=next(S.day);q.co=0;return}
 if(h==6&&(d==5||d==1)){say(d==5?`小鎮日報：五天後的晚上是${NM}`:`明天晚上就是${NM}`,1);if(d==5)log(`小鎮日報說，第 ${q.n} 天晚上會有${NM}。`)}
 // 前三天：聚落派代表來談
 if(d<=3&&!q.hd&&!q.co&&h>=8&&h<21&&camps().length){q.hd=1;q.tk=1;for(const c of Rv.camps())c.hold();g.wban('聚落的代表來了',`他們在你家門口，想談${NM}的事`);sfx('radio',.5);log(`各聚落派代表來，想一起撐過${NM}。`)}
 if(q.tk&&d<=0&&h>=18){q.tk=0;q.co=-1;q.ce=Math.round(S.min+720);say('等不到你的答覆，聚落的代表先回去了')}
 // 開始前三小時集合
 if(d==0&&h>=19&&q.co==1&&!q.ga){q.ga=1;say('各聚落的人到齊了，在你家外面準備');log('聚落的人來到你家集合。');S.hordes.forEach(e=>{if(!e.done&&e.day==S.day)e.done=1})}
 if(d==0)for(const e of S.hordes)if(!e.done&&e.day==S.day)e.done=1;
 if(d==0&&h==22)start()}
// 聚落的關係借來的，時間到還回去
function expire(){const q=st();if(q.hd&&!q.tk&&!G.sg&&q.ce&&G.S.min>=q.ce){const add=q.win?35:0;for(const c of Rv.camps())c.unhold(add);q.hd=0;q.ce=0;q.ga=0;q.win=0;say(add?'聚落的關係恢復平常，但是他們記得這一晚':'聚落的關係恢復成原本的樣子')}}
RX.sga=(d,M)=>{const q=st();if(!q.tk)return;q.tk=0;q.co=d.v?1:-1;if(!d.v)q.ce=Math.round(G.S.min+720);say(d.v?`和所有聚落說好了，${NM}一起守`:'你拒絕了，代表們準備回去');log(d.v?`答應和聚落一起守${NM}。`:'拒絕了聚落的合作。')};
export const answer=v=>ask('sga',{v});

// ================= 開始、每一批 =================
let sq=[],wt=0,ck=0,wm='',lw=0,ups=null;
const norm=()=>{const S=G.S,k=[.65,1,1.35,.35][S.diff],l=Math.max(0,S.day-14);return Math.max(68,(14+l*.5)*1.6)*k};
export function start(){const S=G.S,q=st();if(G.sg)return;q.on=1;q.w=0;q.ws='wait';q.t0=6;q.ds=0;q.wp=0;q.tk=0;q.win=0;if(!q.co)q.co=-1;G.sg=q;G.sgc=q.co==1;G.atk=null;for(let i=G.mz.length-1;i>=0;i--)if(G.mz[i].u)G.mz.splice(i,1);g.wban(NM,`第 ${q.st} 階段，一共 ${waves()} 批。時間停下來了`,true);tell('sgb',{k:'on'});begin();wt=6;log(`${NM}開始了。`)}
function wave(w){const q=st(),W_=WV[w],n=norm()*1.15,S=G.S,a=rn(0,PI2);q.w=w;q.ws='fight';q.bs=0;q.bn=0;let tot=0;const mix=w<2?{walker:7,runner:3,armor:2,brute:1}:w<4?{walker:6,runner:4,armor:3,brute:2,scream:1}:{walker:4,runner:5,armor:4,brute:3,scream:1};for(let i=0;i<3;i++)tot+=L.horde({n:NM,size:n/3,mix,nk:W_.m,at:{x:H().cx,z:H().cz},a:a+(i-1)*(1.1+rn(0,.5))});G.atk={h:{n:NM,size:tot},tot,n:tot,a};q.tot=tot;sq=[];g.wban(`第 ${w} 批`,`${tot} 隻從${w>3?'四面八方':'外面'}過來了`,true);sfx('scrm',.7,.7);tell('sgb',{k:'wave'})}
const BT=['boss','b_doc','b_cap','b_que','b_hun','b_bld','b_cmd','b_pe','b_pil','b_but','b_war','b_clo','b_col'];
function bosses(w){const q=st(),W_=WV[w],P_=BT.filter(t=>t!='b_col'||w>3).sort(()=>Math.random()-.5),h=H();q.bs=1;const nm=[];for(let i=0;i<W_.n;i++){const a=rn(0,PI2),p=L.spot(h.cx+Math.sin(a)*34,h.cz+Math.cos(a)*34,0,14,true)||[h.cx+Math.sin(a)*32,h.cz+Math.cos(a)*32],z=spawnB(P_[i],p[0],p[1],W_.b);nm.push(z.t.n)}q.bn=sq.length;g.wban(nm.join('、')+'出現了',W_.n>1?`一次 ${W_.n} 隻，先打倒一隻`:'打倒牠，這一批就快結束了',true);sfx('roar1',.9,.9)}
function spawnB(t,x,z,nk){const b=Zombie.get(t,x,z,{hunt:1,mode:2,nk});b.sgb=1;b.hunt=true;b.woke=1;b.S=null;b.cT=2.5;b.weak=0;b.p2=b.p3=b.ph2=b.jn=b.ch2=b.x4=0;b.S2=null;b.sm=3;b.bT=0;b.jp=null;b.bA=null;b.brk_=0;b.lost=-9999;G.Z.push(b);sq.push(b);return b}
const left=()=>{let n=0;for(const m of G.mz)if(m.u)n++;for(const z of G.Z)if(!z.dead&&z.hunt&&!z.t.boss&&!z.t.hu)n++;return n};
// 首領、「防線」倒下。回傳 true 表示不照平常的首領戰利品算
G.hooks.sgk=z=>{if(!z.sgb)return false;const i=sq.indexOf(z);if(i>=0)sq.splice(i,1);z.loot={};const q=st();if(q){q.bn=sq.length;if(z.t.bid=='wal'){wallDead(z);return true}}if(!z.by)G.M.kills=(G.M.kills||0)+1;g.dropAt(z.x+rn(-.6,.6),z.z+rn(-.6,.6),{core:1,...O.roll('mini','sg'+G.tick,.8)});g.wban(z.t.n+'倒下了',sq.length?`還有 ${sq.length} 隻`:'');sfx('win',.5);return true};
function fight(dt){const q=st(),n=left();q.lf=n;if(G.atk)G.atk.n=n+sq.length;const W_=WV[q.w];
 if(!q.bs&&n<=Math.max(1,q.tot*W_.at))bosses(q.w);
 for(let i=sq.length-1;i>=0;i--)if(sq[i].dead||!G.Z.includes(sq[i])){if(!sq[i].dead){/* 被換出去了：放回來 */G.Z.push(sq[i]);continue}sq.splice(i,1)}q.bn=sq.length;
 if(!q.bs||sq.length)return;
 if(q.w<waves()){q.ws='wait';wt=120;g.wban(`第 ${q.w} 批的首領倒下了`,'兩分鐘後下一批。趕快修門窗、補子彈');tell('sgb',{k:'wait',t:120});return}
 // 最後一批：全部打完才算
 if(n>0){if(n<=4&&(lw+=dt)>25){lw=0;const h=H();for(const m of G.mz)if(m.u){const p=L.spot(h.cx,h.cz,16,26,true);if(p){m.x=p[0];m.z=p[1]}}for(const z of G.Z)if(!z.dead&&z.hunt&&!z.t.hu&&minD(z.x,z.z)>45){const p=L.spot(h.cx,h.cz,16,26,true);if(p){z.x=p[0];z.z=p[1]}}say(`還剩 ${n} 隻，往家裡這邊來了`)}return}
 if(q.st>=3){q.ws='ask';g.wban('最後一批也撐過去了','但是地面還在震。要不要死守，由你決定');tell('sgb',{k:'ask'});if(!G.net||G.auth)G.ui.open('sgp',{ask:1});return}
 win()}

// ================= 結束 =================
const GIFT=[null,{core:6,serum:2,aid:6,antib:3,suture:3,a556:120,a9:150,a12:45,a308:20,gren:4,parts:15,metal:25,powder:8,engine:1,tag:10,fuel:4,mre:8},{core:12,serum:4,aid:10,antib:5,medk:3,a556:240,a9:200,a12:90,a308:50,gren:8,parts:28,metal:45,powder:16,engine:2,tag:20,fuel:8,mre:14,adren:3},{core:22,serum:7,aid:16,antib:8,medk:6,a556:420,a9:300,a12:150,a308:100,gren:14,parts:45,metal:70,powder:30,engine:4,tag:40,fuel:14,mre:22,adren:6,c4:1}];
const GW=[[],['ak','m4','dmr','shotgun'],['svd','lmg','amr','scar'],['gpmg','minig','rpg','gauss']];
function gift(s){const o={};for(const k in GIFT[s])if(ITEMS[k])o[k]=GIFT[s][k];const B=[...BPW,...BPE].map(k=>'bp_'+k).filter(k=>!G.S.flags[k]);for(let i=0;i<s+1&&B.length;i++)o[B.splice(ri(0,B.length-1),1)[0]]=1;const w=GW[s].filter(k=>WEAPONS[k]);for(let i=0;i<s&&w.length;i++)o['w:'+w.splice(ri(0,w.length-1),1)[0]]=1;const p=front(),n=people().length;for(let i=0;i<n;i++)g.dropAt(p[0]+(i%4)*1.5-1.5*Math.min(1.5,(n-1)/2),p[1]+(i>>2)*1.5,{...o});return o}
// 打贏了：倒著的人都站起來
function upAll(){for(const p of people())if(p.dead){if(p===G.P)G.hooks.upP?.();else G.ev({e:'rv',to:p.id,w:'大家'})}for(const c of Rv.CP)c.dropH?.()}
function off(){const q=st();q.on=0;q.ws='';q.w=0;q.bn=0;G.atk=null;for(let i=G.mz.length-1;i>=0;i--)if(G.mz[i].u)G.mz.splice(i,1);for(let i=G.Z.length-1;i>=0;i--){const z=G.Z[i];if(z.sgb||z.hunt&&!z.t.hu){if(!z.dead){z.remove();G.Z.splice(i,1)}}}sq=[];q.n+=EVERY;while(q.n<G.S.day+5)q.n+=EVERY;q.ga=0;if(q.co==1){q.ce=Math.round(G.S.min+720)}q.c0=q.co;q.co=0;end()}
function win(ex){upAll();const q=st(),s=q.st;q.win=q.co==1?1:0;q.k=(q.k||0)+1;gift(s);const up=s<3;if(up)q.st=s+1;off();tell('sgb',{k:'off',w:1});G.M.pts=(G.M.pts||0)+s*4;g.wban('撐過去了',`${NM}結束，時間又開始走了。獎勵在家門口${up?`。下一次是第 ${q.st} 階段`:''}`);log(`撐過第 ${s} 階段的${NM}。`);G.hooks.nw?.('sgwin',{s});sfx('win',.9);G.S.mood=100;g.save()}
export function fail(wall){const q=st();if(!q.on)return;const s=q.st;off();tell('sgb',{k:'off',w:0});g.wban(wall?'死守失敗':NM+'失敗了',`你撐不住了。十二個小時後，街上才安靜下來${s>1?`。下一次還是第 ${s} 階段`:''}`,true);log(wall?'「死守」失敗了。':`第 ${s} 階段的${NM}失敗了。`);G.hooks.nw?.('sgfail',{s});Pm.pass(G.S.min+720);g.save()}
RX.sgq=(d,M)=>{const q=st();if(!q.on)return;if(d.a=='quit')return fail(q.ws=='wall');if(q.ws=='ask'){if(d.a=='wall')wall();else if(d.a=='no')win()}};
export const act=a=>ask('sgq',{a});

// ================= 結局「死守」：防線 =================
let wz=null,rT=0;
const BASE=D.ZT.boss;
function wall(){const q=st();q.ws='wall';q.wp=1;q.ds=0;q.bn=1;wt=7;wz=null;g.wban('死守','牠往這裡走過來了。整座小鎮的門板、鋼筋、沙包，都長在牠身上',true);tell('sgb',{k:'wall'});sfx('roar1',1,.55);X.shake=.8}
const crew_=()=>1+.5*(people().length-1);
function bornW(){const h=H(),a=rn(0,PI2),p=L.spot(h.cx+Math.sin(a)*38,h.cz+Math.cos(a)*38,0,16,true)||[h.cx,h.z1+34];sq=[];const z=spawnB('b_wal',p[0],p[1],0);z.ck=z.hk=1;z.max=z.hp=Math.round(BASE.hp*5*crew_());z.wp=1;wz=z;G.atk={h:{n:'防線',size:1},tot:1,n:1};g.wban('防線','牠比房子還高。別站在牠正前方',true);X.shake=1;sfx('roar1',1,.5)}
// 第一次打倒：躺一下又站起來，血滿、數值兩倍
G.hooks.walUp=z=>{const q=st();if(z.net||!q.on||z.wp!==1)return false;z.wp=2;q.wp=2;z.hp=1;z.inv=1;z.S='stun';z.sT_=5.5;z.weak=0;z.ph2=0;rT=4.6;Bs.send('an',{i:z.id,an:['Death01',4.4]});g.wban('防線倒下了','……地上的鋼筋還在動');sfx('slam',1,.6,z.x,z.z);X.shake=1;return true};
function wallT(dt){const q=st();if(q.wp==1&&!wz){if(wt>0)return;return bornW()}const z=wz;if(!z)return;if(rT>0){rT-=dt;z.inv=1;if(Math.random()<dt*14)fx.dust(z.x+rn(-2,2),z.z+rn(-2,2),2);if(rT<=0){z.inv=0;z.max=z.hp=Math.round(BASE.hp*5*crew_())*2;z.S=null;z.cT=1.2;z.ph2=0;Bs.send('roar',{i:z.id,x:z.x,z:z.z,big:1,an:['Zombie_Idle_Loop',1.7]});g.wban('牠又站起來了','最後一次。所有數值都變成兩倍',true);sfx('roar1',1,.45);X.shake=1.2}}
 if(!z.dead&&!G.Z.includes(z))G.Z.push(z);q.hp=z.hp/z.max}
function wallDead(z){upAll();const q=st();wz=null;G.hooks.nw?.('wallwin',{});const f=!G.S.flags.e_hold;const s=3;gift(s);const p=front();for(let i=0;i<people().length;i++)g.dropAt(p[0]+i*1.4-1,p[1]+1.6,{wlbdg:1,['w:beam:'+WEAPONS.beam.dur]:1});q.win=q.co==1?1:0;q.k=(q.k||0)+1;heroes();off();tell('sgb',{k:'off',w:1});log('「防線」倒下了。這一晚，沒有人再往後退。');tell('sgb',{k:'film',x:z.x,z:z.z});film(z.x,z.z,()=>{if(G.S&&!G.title)G.win='hold'})}
// 結局動畫：從倒下的「防線」慢慢拉高，繞過你家，最後停在門口
function film(x,z,then){const S0=G.S,t0=performance.now(),h=H(),T=11.5,c=X.cam,a0=Math.atan2(x-h.cx,z-h.cz),T_=[[.4,'牠倒下了'],[3.4,'這一次，沒有再站起來'],[6.8,'街上第一次這麼安靜'],[9.4,'天快亮了']];let k=0;G.ui.close();document.body.classList.add('film');let e=document.querySelector('#sgf');if(!e){e=document.createElement('div');e.id='sgf';document.body.append(e)}e.textContent='';e.hidden=false;music(null);G.P.inv=T+6;const fin=()=>{G.cine=null;document.body.classList.remove('film');e.hidden=true;if(c.fov!==f0){c.fov=f0;c.updateProjectionMatrix()}music('m_day');if(G.S===S0)then?.()},f0=c.fov;
 G.cine=()=>{const t=(performance.now()-t0)/1000,u=Math.min(1,t/T),q=u*u*(3-2*u);if(G.S!==S0||G.title||t>=T)return fin();const n=T_[k];if(n&&t>=n[0]){k++;e.textContent=n[1];e.classList.remove('on');void e.offsetWidth;e.classList.add('on')}const a=a0+.5-q*2.2,r=12.5+q*8,y=2.6+q*7.2,m=Math.min(1,q*1.6),tx=x+(h.cx-x)*m,tz=z+(h.cz-z)*m;CUT.on.value=0;if(c.fov!==52){c.fov=52;c.updateProjectionMatrix()}c.position.set(tx+Math.sin(a)*r,y,tz+Math.cos(a)*r);c.lookAt(tx,2.4-q*1.2,tz);c.updateMatrixWorld()}}
// 打倒之後，鎮上多幾群把你當英雄的人
function heroes(){const S=G.S,n=Rv.addHeroes?.(ri(2,3));if(n)S.log.push([S.day,`聽到消息，又有 ${n} 群人搬進鎮上。`])}
// 全員倒下算一次
function wipes(){const q=st();if(q.ws!='wall')return;const L_=people(),all=L_.every(p=>p.dead);if(all&&!q.wd){q.wd=1;q.ds++;if(q.ds>=10)return fail(1);say(`全員倒下 ${q.ds} 次，到 10 次就失敗`,1)}else if(!all)q.wd=0}

// ================= 每個人身上的效果 =================
// 武器不會壞、子彈九成不會少、車子不會壞：每一格拿上一格的數字來比
let wd=new WeakMap(),wg=new WeakMap(),cd_=new WeakMap(),ijT=new Map(),mdM=new Map(),amT=0,hd=0;
function begin(){wd=new WeakMap();wg=new WeakMap();cd_=new WeakMap();ijT.clear();mdM.clear();G.sg=st();G.sgc=G.sg.co==1;music('m_night');const P=G.P;if(G.sleep)G.hooks.wake?.('外面的聲音不對');if(P.car&&nearH(P))C.exit(true)}
function end(){G.sg=null;G.sgc=false;music('m_day');wm='';chip()}
const nearH=(p,r=46)=>{const h=H();return Math.hypot(p.x-h.cx,p.z-h.cz)<r};
// 治療、吃東西、煮、修理：九成不用掉材料
export const save9=()=>!!G.sg&&Math.random()<.9;
const HEAL=/包紮|繃帶|藥|消毒|縫|點滴|急救|止血|注射|傷口|吸入器|冰敷|解藥|夾板|貼|敷/,EAT=/^(吃|喝)|煮|烤|料理|炒|燉/,FIX=/^(修|重做|加固)|修復/;
G.hooks.sgB=(d,l,fn)=>{const hl=HEAL.test(l)&&!/^(製作|做)/.test(l),rs=/^(扶起|救治)/.test(l),fxx=FIX.test(l);if(!hl&&!rs&&!fxx&&!EAT.test(l))return null;const f=()=>{const S=G.S,b=Math.random()<.9&&!rs?[{...S.inv},O.sources(true).slice(1).map(c=>[c,{...c}])]:null;fn();if(b){for(const k in b[0])if(!(S.inv[k]>=b[0][k]))S.inv[k]=b[0][k];for(const[c,o]of b[1])for(const k in o)if(!(c[k]>=o[k]))c[k]=o[k]}if(hl&&Math.random()<.7)share();G.ui.hud()};return[rs?d/3:hl?d/1.5:fxx?d*.4:d,f]};
function share(){const P=G.P;let n=0;for(const M of G.mates)if(M.on&&!M.dead&&Math.hypot(M.x-P.x,M.z-P.z)<7){G.ev({e:'y7',k:'sgh',d:{to:M.id}});n++}ask('sgf',{x:P.x,z:P.z});if(n)g.say('旁邊的隊友也一起治療了')}
RX.sgh=d=>{if(d.to!==G.net?.me)return;const S=G.S,w=S.wounds.find(w=>!w.band)||S.wounds[0];if(w){w.band=1;w.b=0;w.cl=1;w.sep=0}S.hp=Math.min(g.maxHp(),S.hp+20);g.say('隊友順手幫你處理了傷口')};
RX.sgf=d=>{for(const f of FV.values())if(!f.dead&&Math.hypot(f.x-d.x,f.z-d.z)<7){f.p.hp=100;f.p.ij=0;f.p.tr=0}for(const c of Rv.CP)for(const r of c.R.values())if(!r.dead&&Math.hypot(r.x-d.x,r.z-d.z)<7)r.hp=Math.min(r.max,r.hp+r.max*.35)};
function mine(dt){const S=G.S,P=G.P;
 for(const w of S.weps){const o=wd.get(w);if(w.dur>0||o>0){if(o==null||w.dur>o)wd.set(w,w.dur);else if(w.dur<o)w.dur=o}const m=wg.get(w);if(w.mag!=null){if(m!=null&&w.mag<m&&m-w.mag<4){let k=0;for(let i=0;i<m-w.mag;i++)if(Math.random()<.9)k++;w.mag+=k}wg.set(w,w.mag)}}
 for(const c of G.cars){const o=cd_.get(c);if(!o||c.hp>o[0]||c.glass>o[1])cd_.set(c,[c.hp,c.glass]);else if(c.hp<o[0]||c.glass<o[1]){c.hp=o[0];c.glass=o[1]}}
 if(P.car&&nearH(P)){C.exit(true);g.say('爆發夜裡，家附近不能開車',1)}
 // 聚落的人丟子彈給你
 if(G.sgc&&(amT-=dt)<0){amT=1.5;const e=P.wep?.(),w=e&&WEAPONS[e.id];if(w?.t=='gun'&&w.ammo&&!(e.mag>0)&&!(S.inv[w.ammo]>0)&&!P.dead){let b=null,d=22;for(const c of Rv.CP)for(const r of c.R.values())if(!r.dead&&r.md=='aid'){const q=Math.hypot(r.x-P.x,r.z-P.z);if(q<d){d=q;b=r}}if(b){const n=Math.max(4,Math.min(90,(w.mag||6)*3));O.give(w.ammo,n);b.say2?.('接著！');g.say(`${b.p.n}丟給你 ${ITEMS[w.ammo].n} ×${n}`);sfx('pack',.7);amT=12}}}}
// 家人：三十秒就恢復，心情不會掉
function fam(dt){if(!F.on())return;for(const p of F.all()){const m=mdM.get(p.id);if(m==null||p.md>m)mdM.set(p.id,p.md);else p.md=m;const v=FV.get(p.id);if(p.ij||v?.dead||p.st=='down'){const t=(ijT.get(p.id)||0)+dt;ijT.set(p.id,t);if(t>=30){ijT.delete(p.id);p.ij=0;p.hp=100;p.tr=0;if(p.st=='down')p.st='fol';if(v?.dead)v.up_();F.tell(`${p.n}休息好了，又回來幫忙`)}}else ijT.delete(p.id)}}
// 倒下也不會掉東西
export const keep=()=>!!G.sg;

// ================= 畫面上的一小條 =================
let el=null;
function chip(){if(!el){el=document.createElement('button');el.id='sgc';el.addEventListener('click',()=>{if(G.sg)G.ui.open('sgp')});document.querySelector('#hud')?.append(el)}const q=G.sg;if(!q){if(!el.hidden)el.hidden=true;return}el.hidden=false;const t=q.ws=='wait'?q.w?`第 ${q.w+1}/${waves()} 批　${Math.floor(Math.max(0,wt)/60)}:${String(Math.floor(Math.max(0,wt)%60)).padStart(2,'0')}`:'準備':q.ws=='ask'?'要不要死守？':q.ws=='wall'?`死守　${q.wp==2?'最後一次　':''}倒下 ${q.ds||0}/10`:`第 ${q.w}/${waves()} 批　剩 ${G.atk?.n??q.lf??'?'}${q.bn?`　首領 ${q.bn}`:''}`;if(el.textContent!==t)el.textContent=t}
RX.sgb=d=>{if(G.auth)return;if(d.k=='on')begin();else if(d.k=='off'){end();if(d.w){G.S.mood=100;G.M.pts=(G.M.pts||0)+4}}else if(d.k=='wait')wt=d.t;else if(d.k=='film')film(d.x,d.z)};
// 每一格
export function clear(){G.sg=null;G.sgc=false;sq=[];wz=null;wt=0;rT=0;if(el)el.hidden=true}
export function load(){clear();const q=G.S?.v7?.sg;if(q?.on&&G.auth){/* 打到一半存的檔：這一批重來 */G.sg=q;G.sgc=q.co==1;begin();if(q.ws=='fight'){q.w--;q.ws='wait';wt=8}else if(q.ws=='wall'){q.wp=1;wt=6}else if(q.ws=='wait')wt=20;for(let i=G.mz.length-1;i>=0;i--)if(G.mz[i].u)G.mz.splice(i,1)}}
let reps=0;
export function tick(dt){const S=G.S;if(!S||G.title)return;const q=S.v7?.sg;if(!q)return;if(!G.auth){if(q.on&&!G.sg)begin();else if(!q.on&&G.sg)end();else if(G.sg){G.sg=q;G.sgc=q.co==1}}
 if(G.auth&&(hd-=dt)<0){hd=1;expire();Rv.reps?.(!!q.tk);Rv.rally?.(!!(q.ga&&q.co==1||G.sgc))}
 if(!G.sg)return;
 if(wt>0)wt-=dt;
 if(G.auth){if(q.ws=='wait'&&wt<=0)wave(q.w+1);else if(q.ws=='fight'&&(ck-=dt)<0){ck=.5;fight(.5)}else if(q.ws=='wall')wallT(dt);wipes();fam(dt)}
 if(G.sg){mine(dt);if(G.tick%8==0)chip()}}
// 早報：前五天開始講
G.hooks.sgn=day=>{const q=G.S?.v7?.sg;if(!q?.n)return null;const d=q.n-day;if(d<1||d>5)return null;const s=['','第一次','更兇的','最兇的'][q.st]||'';return d==5?{h:`五天後，${NM}`,b:`本報接到多方消息：第 ${q.n} 天晚上十點，鎮外的屍群會一起往住宅區移動，規模遠超過平常。老一輩說，那一晚時鐘會停。請趁這幾天囤子彈、釘門窗、多放陷阱。`}:d==3?{h:'各聚落派人串門子，要一起守夜',b:`離${NM}還有三天。據了解，鎮上幾個聚落難得意見一致，決定派代表去找老兵談合作。平常見面不說話的，今天也點了頭。`}:d==1?{h:`就是明天晚上`,b:`${NM}倒數一天。本報明天照常出刊，但是不保證有人送。請把門窗再檢查一次，把想說的話今天說完。`}:{h:`${NM}倒數 ${d} 天`,b:`五金行的鐵釘已經賣完，鎮上到處聽得到敲木板的聲音。${q.st>1?`上一次撐過去的人說，這次會是${s}一次。`:'沒有人知道那一晚會來多少。'}`}};
export const dbg=()=>({wave,bosses,win,fail,wall,sq,set:t=>{wt=t},left,heroes,wz:()=>wz});
