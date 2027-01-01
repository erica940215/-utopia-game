// 把牠們治好：做出解藥，殭屍能變回有名字的鎮民，搬回自己家，那條街的燈就會亮。
// 他記得以前的事，也記得你打過他。十二條街都亮起來，就是第四種結局
import {A,T,U,character} from './assets.js';
import {X,fx,puff,isPhone} from './gfx.js';
import {G,rn,pick,clamp,angd,gain,lvl,people,minD,isDn,isHd} from './actors.js';
import {AO,L_,TN,Gd,UZ,onRoad} from './town.js';
import {bldAt} from './stream.js';
import {ITEMS,ZT} from './data.js';
import {Folk,look,route,photo} from './folk.js';
import * as Ld from './lord.js';
import * as O from './ops.js';
import * as g from './game.js';
import * as L from './life.js';
import * as C from './cars.js';
import * as Hs from './stash.js';
import {ask,tell,RX,v7} from './bus.js';
import {sfx} from './sfx.js';
const PI=Math.PI,say=(t,b)=>G.say(t,b),pk=(L_,n)=>L_[((n%L_.length)+L_.length)%L_.length];
// ---- 十二條街
export const STR=[['北山街',192,64,320,128],['學府路',0,64,192,256],['商店街',192,128,320,256],['中央路',320,64,384,320],['醫院街',192,256,320,320],['公園街',0,256,192,384],['東門街',384,64,512,256],['警局街',384,256,512,384],['教堂街',384,384,512,512],['南園路',192,320,384,576],['磚廠街',0,384,192,576],['東湖路',512,192,640,448]];
const STR0=STR.map(s=>s.slice()),MK0=[484,482.6];
export function lay(){const L=L_?L_.str:STR0;STR.forEach((s,i)=>s.splice(0,5,...L[i]));for(const k in HB)delete HB[k];for(const k in SG)delete SG[k];MK[0]=MK0[0]+AO.y.x;MK[1]=MK0[1]+AO.y.z}
export const strAt=(x,z)=>{for(let i=0;i<STR.length;i++){const s=STR[i];if(x>=s[1]&&x<s[3]&&z>=s[2]&&z<s[4])return i}return-1};
const sD=(i,x,z)=>{const s=STR[i];return Math.hypot(Math.max(0,s[1]-x,x-s[3]),Math.max(0,s[2]-z,z-s[4]))+Math.hypot((s[1]+s[3])/2-x,(s[2]+s[4])/2-z)*.01};
// ---- 鎮民：[名字, 女, 職業, 街, 剛醒來說的話, 在家說的話, 每天給你的東西 / 會幫的忙]
export const PPL=[
['林阿嬌',1,'麵店老闆娘',0,'湯還在滾……我的店，門有沒有關？','麵糰發得剛好。你每次都只點小碗，今天給你大碗的。',[['beefn',1],['ramen',2],['dumpl',1]]],
['陳國棟',0,'郵差',0,'我包包裡還有三封信沒送。','這條路我走了二十年。牠們帶我走的那幾個月，也是走這條。',[['s_scal',3],['s_sunf',3],['novel',1]]],
['王淑芬',1,'國小老師',1,'那天在教分數。鐘沒有響，我就一直等。','黑板我擦乾淨了。等孩子們回來，從第八頁開始。','xp'],
['許志豪',0,'體育老師',1,'我一直在跑。想停，腳不聽我的。','早上跑了兩圈。這次是我自己要跑的。',[['energy',1],['vita',1],['banana',3]]],
['蔡金水',0,'雜貨店老闆',2,'冰箱的電……冰棒都化了吧。','架子上的東西隨便拿，記帳就好。開玩笑的，不用記。',[['can',2],['soda',2],['tuna',2]]],
['吳美鈴',1,'美髮師',2,'鏡子給我。……天啊，我的頭髮。','坐下，我幫你剪一剪。你這樣走在路上，人家會以為你才是殭屍。','hair'],
['張福來',0,'你的鄰居',3,'我認得你。你是隔壁那個每天六點掃地的。','你家院子的燈晚上都沒關。我在牠們裡面的時候，一直看著那盞燈。',[['tomato',4],['carrot',4],['gegg',3]]],
['劉小雯',1,'大學生',3,'我手機裡有一則訊息，打到一半。','訊息傳出去了。沒有人回，可是傳出去了。',[['coffee',2],['choco',2],['cookie',3]]],
['沈文欽',0,'醫生',4,'我是第一批被咬的。我應該早一點說。對不起。','診間開著。有傷就過來，不要自己縫。','doc'],
['黃雅婷',1,'護理師',4,'病房的燈一盞一盞暗掉。我想說，再巡一次房就好。','我在整理紗布。你手上那個包得太鬆了，過來。',[['bandage',2],['alcohol',1],['saline',1]]],
['李秀琴',1,'太極拳老師',5,'我的手……還在打那套拳，對不對？','雲手這招，牠們學得比你快。',[['herb',1],['teab',3],['guava',3]]],
['周大同',0,'公園管理員',5,'荷花開了沒有？','池塘我清好了。魚又回來了，你去釣看看。',[['worm',6],['f_shr',4],['s_berry',2]]],
['蕭阿明',0,'修車師傅',6,'那台藍色的我修好了，鑰匙在第二個抽屜。','車開過來我看看。聽聲音就知道你都沒在保養。','car'],
['葉惠珍',1,'裁縫',6,'針還別在布上，我縫到一半。','你衣服上的破洞，我都看見了。布拿去，自己補。',[['cloth',4],['wool',2],['rope',1]]],
['方志遠',0,'巡佐',7,'我開了六槍。第七下沒有聲音。','這條街我來巡。你去睡一覺。',[['a9',8],['a12',3],['flare',1]]],
['鄭佩君',1,'漢堡店店員',7,'歡迎光臨……啊，對不起，習慣了。','今天不收錢。加大也不收錢。',[['burger',1],['frys',1],['soda',2]]],
['何恩典',0,'牧師',8,'我一直聽得見他們，只是沒有辦法回答。','鐘修好了。你聽，這是叫人回家的聲音。','pray'],
['江玉蘭',1,'花店老闆',8,'花都謝了吧……我聞得到土的味道。','種子給你。這種日子，最缺的不是子彈，是花。',[['s_sunf',4],['honey',1],['s_herb',1]]],
['曾木生',0,'木匠',9,'我在做一張搖籃，還差一塊板子。','搖籃做好了。板子有多，你拿去釘窗戶。',[['wood',5],['nails',20],['wood',4]]],
['傅心怡',1,'麵包師傅',9,'四點了，要起來揉麵了。','剛出爐，小心燙。還沒回來的那些人，應該也聞得到吧。',[['bread',2],['wcake',1],['donut',2]]],
['羅大力',0,'建築工',10,'牆砌到一半，我手上還拿著磚。','牆我砌完了，牠們進不來。剩的料你拿去。',[['metal',3],['sand',4],['wire',2]]],
['洪阿春',1,'養雞的',10,'雞餵了沒有？','雞一隻都沒少，是牠們在顧。你說奇不奇怪。',[['gegg',5],['feed',4],['cmeat',1]]],
['邱海生',0,'釣具店老闆',11,'湖水好冷。我在底下看得見月亮。','今天浪小。這條給你，晚上加菜。',[['f_bas',1],['lure',1],['f_tro',1]]],
['潘麗華',1,'電台播音員',11,'這裡是鎮民電台……同一句話，我好像說了好多天。','電台修好了。昨天收到一個訊號，說有個地方藏了東西。','radio']];
const SP={xp:'上一課',hair:'剪頭髮',doc:'看傷口',car:'修車',pray:'聽鐘聲',radio:'聽訊號'};
const HAT={'醫生':['gls'],'護理師':['nur'],'廚師':['chef'],'麵包師傅':['chef','apr'],'麵店老闆娘':['apr'],'修車師傅':['belt'],'木匠':['belt'],'國小老師':['gls'],'建築工':['helm','belt'],'裁縫':['gls'],'雜貨店老闆':['apr']};
const FEM=new Set(['z7','z8','z9','npc1','zb1','zb3','zb4','zb5','zb6','zb10','zb12']);
// ---- 狀態。S.v7.cu = {f 有沒有配方, r 治好的人 [[第幾個人, 模型, 衣服, 被打幾下, 被什麼打, 哪一天, 房子]], l {街:亮燈的時間}, q 還在路上的 [[街, 時間]], d 結局放過沒}
const st=()=>{const v=v7();return v.cu||(v.cu={f:0,r:[],l:{},q:[],d:0})};
export const info=()=>st();
export const known=()=>!!G.S?.v7?.cu?.f;
export const isLit=i=>i>=0&&!!G.S?.v7?.cu?.l?.[i];
export const litN=()=>Object.keys(G.S?.v7?.cu?.l||{}).length;
export const lit=(x,z)=>isLit(strAt(x,z));const MK=[484,482.6];
G.hooks.lit=lit;G.hooks.litAny=()=>litN()>0;
export const rowOf=pi=>st().r.find(w=>w[0]===pi);
const own=b=>b===TN.home||b.own;
const HB={};const houses=i=>HB[i]||(HB[i]=TN.blds.filter(b=>b.kind=='house'&&!own(b)&&strAt(b.cx,b.cz)===i&&b.ops?.some(o=>o.k=='door'&&o.ext)));
const houseOf=pi=>{const i=PPL[pi][3],L_=houses(i);if(!L_.length)return-1;if(i==3){const H=TN.home,q=[...L_].sort((a,b)=>Math.hypot(a.cx-H.cx,a.cz-H.cz)-Math.hypot(b.cx-H.cx,b.cz-H.cz));return q[pi&1].idx}return L_[((pi&1)*3+pi)%L_.length].idx};
const bld=k=>TN.blds.find(b=>b.idx===k);
const door=b=>b&&(b.ops.find(o=>o.front&&o.k=='door')||b.ops.find(o=>o.k=='door'&&o.ext));
// 燈一盞一盞亮起來：離他家越近的越早
const T0={};
export function lampOn(l){const i=strAt(l.x,l.z);if(!isLit(i))return false;const t=T0[i];if(!t)return true;const e=performance.now()-t[0];if(e>9000){delete T0[i];return true}return e>Math.hypot(l.x-t[1],l.z-t[2])*42}
G.hooks.lampOn=lampOn;G.hooks.lampSnd=l=>{const d=Math.hypot(l.x-G.P.x,l.z-G.P.z);if(d<70&&!G.un)sfx('lampz',.5*(1-d/75),rn(.9,1.1),l.x,l.z)};

// ---- 解藥
export const CC={herb:2,vsam:1,alcohol:1};
export const make=()=>{const S=G.S;if(!known())return say('還不知道怎麼做。生技大樓的主培養槽旁邊有研究資料',1);if(!O.can(CC))return say('材料不夠：'+O.costTxt(CC),1);G.ui.close();g.busy(5.5,'調配解藥',()=>{if(!O.can(CC))return;O.pay(CC);const n=Math.random()<lvl('aid')*.06?2:1;O.give('cureS',n);gain('aid',22);sfx('cure',.5);say(n>1?'手很穩，做出兩管解藥':'做出一管解藥');g.tickMin(30);G.ui.hud()},{anim:'Interact',tick:()=>{if(Math.random()<.03)sfx('water',.2,1.8)}})};
export const labActs=q=>{q('做解藥',()=>make(),!known()?'還沒有配方':O.can(CC)?null:`要 ${O.costTxt(CC)}`);q('鎮民名冊',()=>G.ui.open('cure'))};
// 生技大樓：三份資料碟湊齊就能讀出配方
export const coreAct=(q,mq)=>{if(known())return;const d=['disc1','disc2','disc3'].filter(k=>!(G.S.inv[k]>0)&&!mq?.(k,30));q('讀取研究資料',()=>g.busy(4,'讀取資料碟',()=>{ask('cu',{t:'f'});gain('aid',30)},{anim:'Interact'}),d.length?`還缺 ${d.length} 份資料碟`:null)};
const NO=new Set(['boss']);const okZ=z=>!z.dead&&ZT[z.type]&&!z.t.bid&&!z.t.boss&&!z.t.rat&&!z.t.hu&&!z.t.mut&&!NO.has(z.type);
const shot=fn=>g.busy(1.1,'打解藥',()=>{if(!(G.S.inv.cureS>0))return;O.take('cureS');sfx('hiss',.5,1.7);gain('aid',12);G.ui.hud();fn()},{anim:'Interact'});
// 倒在地上、被夾住、還沒發現你的
export function find(add){const S=G.S,P=G.P;if(P.car||!(S.inv.cureS>0)||S.zl)return;for(const z of G.Z){if(!okZ(z))continue;const d=Math.hypot(z.x-P.x,z.z-P.z);if(d>1.8||!(isDn(z)||isHd(z)||z.mode<2))continue;add(d*.3-1,z.x,z.z,0,()=>({x:z.x,z:z.z,y:isDn(z)?.5:1.9,n:z.t.n,acts:[{n:'打一針解藥',do:()=>shot(()=>{if(z.dead)return;if(Math.hypot(z.x-P.x,z.z-P.z)>3)return void O.give('cureS');ask('cu',{t:'z',i:z.id,x:z.x,z:z.z})})}]}))}}
G.hooks.cureHeld=()=>shot(()=>{const S=G.S,d=S.zl;if(!d)return;S.zl=null;const P=G.P;ask('cu',{t:'c',d,x:P.x+Math.sin(P.ry)*1.5,z:P.z+Math.cos(P.ry)*1.5,r:P.ry+PI,h:1})});
G.hooks.cureIn=b=>shot(()=>{ask('cu',{t:'b',b:b.id})});
// 換誰回來：先找離這裡最近、還沒亮的街
function who(x,z,fem){const c=st(),done=new Set(c.r.map(w=>w[0])),busy=new Set((c.q||[]).map(q=>q[0]));let b=-1,m=1e9;PPL.forEach((p,i)=>{if(done.has(i))return;const s=p[3],n=isLit(s)||busy.has(s)?900:0,d=sD(s,x,z)+n+((p[1]?1:0)===(fem?1:0)?0:n?20:140)+(!n&&strAt(x,z)===s?-200:0);if(d<m){m=d;b=i}});return b}
// d=[種類, 模型, 體型, 血量, 被打幾下, 被什麼打]
function turn(d,x,z,ry,held){const S=G.S,c=st(),i=who(x,z,FEM.has(d[1]));if(i<0){g.wsay('他醒過來了，說要去鎮外找家人。');return}const w=[i,d[1],i%3,d[4]||0,d[5]||'',S.day,houseOf(i),Math.round((d[3]??1)*100),held?1:0];c.r=[...c.r,w];const s=PPL[i][3];if(!isLit(s)&&!(c.q||[]).some(q=>q[0]===s))c.q=[...(c.q||[]),[s,Math.round(S.min+34),i]];const o={t:'n',w,x:+x.toFixed(2),z:+z.toFixed(2),r:+ry.toFixed(2)};tell('cu',o);born(o);S.log.push([S.day,`治好了${PPL[i][2]}${PPL[i][0]}。`]);G.hooks.nw?.('cure',{n:PPL[i][0],j:PPL[i][2],f:PPL[i][1],k:c.r.length})}
RX.cu=(d,M)=>{const S=G.S;if(!S)return;if(d.t=='n')return born(d);if(d.t=='li')return shine(d.s,d.i);if(d.t=='gv'){O.give('cureS');return}if(d.t=='fs'){if(!G.auth)say('解藥的配方讀出來了');return}if(!G.auth)return;
 if(d.t=='f'){const c=st();if(c.f)return;c.f=1;g.wban('讀出解藥的配方了','做一張實驗桌，就能把牠們治好');S.log.push([S.day,'在生技大樓讀出解藥的配方。']);G.hooks.nw?.('form',{});tell('cu',{t:'fs'})}
 else if(d.t=='z'){const z=G.Z.find(z=>z.id===d.i);if(!z||z.dead){if(M)G.ev({e:'y7',k:'cu',d:{t:'gv'},to:M.id});else O.give('cureS');return}const r=[z.type,z.v,z.s,z.hp/z.max,z.hn||0,z.hw||''],x=z.x,y=z.z,ry=z.ry;z.dead=true;z.remove();const i=G.Z.indexOf(z);if(i>=0)G.Z.splice(i,1);turn(r,x,y,ry,0)}
 else if(d.t=='c')turn(d.d,d.x,d.z,d.r,1);else if(d.t=='b'){const b=G.B.find(b=>b.id==d.b),e=b?.ex;if(!e?.z)return;const r=e.z;b.ex={...e,z:0,a:0};const f=b.r*PI/2,x=b.x+Math.sin(f)*2.1,z=b.z+Math.cos(f)*2.1;const p=Gd.blocked(x,z)?L.spot(b.x,b.z,1.6,4,false)||[x,z]:[x,z];turn(r,p[0],p[1],f,1)}};

// ---- 剛醒來要說的話
const HIT=(w,n)=>{const h=w[3],q=w[4],s=w[0];if(!h)return w[8]?'你一路牽著我，沒有動手。我記得。謝謝你。':pk(['你沒有打我。我記得，你的手在抖。','你看了我很久，沒有開槍。我都記得。'],s);if(q=='car')return'你開車撞過我。對，就是那一台，我認得車牌。';if(q=='gun')return pk(['這個洞是你開的吧。沒關係，我那時候也想咬你。','你槍法很準。我寧願你那天沒有那麼準。'],s);if(h>3)return pk([`你打了我 ${h} 下。我一下一下都記得。`,`${h} 下。你打我的時候，我數過。`],s);return pk(['你打過我。這裡，現在還會痛。','那一下是你打的。我沒有怪你。'],s)};
const HOME=w=>w[3]?pk(['傷口快好了。就是你打的那個。','看到你手上那個東西，我還是會縮一下。','我跟街坊說你人不錯，就是下手重。'],w[0]):pk(['那天你沒有動手，我跟每個人都講過了。','我記得你的眼睛。你那時候看起來比我還怕。'],w[0]);
const MKT=['好久沒有逛夜市了。','這個香腸，我在外面走的時候聞到過，走不進來。','那隻金魚看我的眼神，好像認識我。','等一下牠們要是來了，拜託，打輕一點。','人多的地方，我還是會怕自己。','你要不要套那隻熊？我幫你加油。'];
const GEN=['晚上有燈，真好。','昨天睡了一整晚，沒有被叫醒。','外面還有人沒回來。你看到他們，先不要開槍。','我有時候半夜會自己走起來，走到門口才想到不用再走了。','聲音我都聽得見，只是那時候嘴巴不是我的。','肚子會餓，是好事。'];

// ---- 人。每台裝置各自演，只有「誰治好了」由房主記
const V=new Map();let R_=null;const Man=()=>R_||(R_=class extends Folk{
 constructor(w,md){const p=PPL[w[0]];super({id:'cu'+w[0],i:w[2],v:A.chars.geo[w[1]]?w[1]:'z1',f:p[1],j:'guard',t:'hot',st:'fol',w:null,h:HAT[p[2]]||[],n:p[0],hp:100,ij:0,md:70,fd:70});this.w_=w;this.pi=w[0];this.md=md;this.tm_=0;this.stp_=0;this.gone=0;this.hid=true;this.q=[];this.m0=G.S.min}
 say2(t,s=4.6){this.say={t,u:performance.now()+s*1000}}
 bit(){}
 update(dt){this.mvw=0;this.ox=this.x;this.oz=this.z;this.tm_+=dt;if(this.md=='new')this.wake_(dt);else if(this.md=='walk')this.back(dt);else this.yard(dt);if(!this.path&&!this.sit)this.push(dt);if(!G.auth){this.pose_();this.y=0}this.draw(dt)}
 face(p,dt){this.ry+=angd(this.ry,Math.atan2(p.x-this.x,p.z-this.z))*Math.min(1,dt*5)}
 wake_(dt){const t=this.tm_,S=[[3.1,()=>this.say2(PPL[this.pi][4])],[7.9,()=>this.say2(HIT(this.w_))],[12.4,()=>this.say2(pk(['我想回家。','我家在'+STR[PPL[this.pi][3]][0]+'，我認得路。','我要回去把燈打開。'],this.pi))]];if(t<2.4){if(Math.random()<dt*26)puff(this.x+rn(-.3,.3),rn(.1,1.6),this.z+rn(-.3,.3),{vy:rn(.4,1.2),c:pick([0x8ae0ff,0xc8f4ff,0xffffff]),a:.8,s0:.12,s1:.02,life:rn(.5,1),add:true});this.act={lo:'Crouch_Idle_Loop'};this.on_=1}else{this.act={lo:t>6&&t<7.6?'Idle_No_Loop' in A.clips?'Idle_No_Loop':'Idle_Loop':'Idle_Talking_Loop'};this.on_=1;const P=people().filter(p=>!p.dead).sort((a,b)=>Math.hypot(a.x-this.x,a.z-this.z)-Math.hypot(b.x-this.x,b.z-this.z))[0];if(P)this.face(P,dt)}
  if(this.stp_<S.length&&t>S[this.stp_][0]){S[this.stp_][1]();this.stp_++}if(t>16){this.md='walk';this.tm_=0;this.act=null;this.on_=0}}
 // 往家的方向走，走出視線就算到家
 back(dt){const b=bld(this.w_[6]),o=door(b),tx=o?o.x+(o.ax?0:o.out*1.4):320,tz=o?o.z+(o.ax?o.out*1.4:0):288,D=Math.hypot(tx-this.x,tz-this.z);if(D<(this.bd??1e9)-.25){this.bd=D;this.ar_=0}else this.ar_=(this.ar_||0)+dt;if(D<2.2||D<9&&this.ar_>1.6||this.ar_>14||G.S.min-this.m0>150){/* 到家：白天留在門口，晚上進屋 */const h=(G.S.min/60)%24;if(D<9)sfx('door2',.3,1,this.x,this.z);if(h>=7&&h<19&&isLit(PPL[this.pi][3])){this.md='home';this.act=null;this.path=null;this.sp_=spots(b);this.t=0}else this.gone=1;return}if(this.tm_>70||this.far>34&&!this.root.visible||this.far>52){this.gone=1;return}if(this.path){this.walk_(dt);return}if((this.rt=(this.rt||0)-dt)>0)return;this.rt=.5;const a=Math.atan2(tx-this.x,tz-this.z),r=Math.min(26,D);for(const q of[0,.5,-.5,1,-1,1.7,-1.7]){const x=this.x+Math.sin(a+q)*r,z=this.z+Math.cos(a+q)*r;if(q||D>26){if(Gd.blocked(x,z)||bldAt(x,z))continue}this.path=route(this.x,this.z,q?x:D<=26?tx:x,q?z:D<=26?tz:z);this.at=0;if(this.path)return}this.rt=2.5}
 // 白天在自己家門口
 yard(dt){const a=this.act;if(this.turn&&!this.path){this.face(this.turn[0],dt);if((this.turn[1]-=dt)<0)this.turn=null;return}if(this.path){if(this.walk_(dt))this.on_=0;return}if(!a||(this.t-=dt)<0){const L_=this.sp_||(this.sp_=spots(bld(this.w_[6])));if(!L_.length){this.gone=1;return}const p=pick(L_);this.act={x:p[0],z:p[1],ry:p[2]+rn(-.8,.8),lo:pick(['Idle_Loop','Idle_FoldArms_Loop','Idle_Talking_Loop','Idle_Loop']),up:Math.random()<.3?'Farm_Watering':undefined};this.t=rn(7,18);this.on_=0;if(!this.act.up)delete this.act.up;if(Math.hypot(p[0]-this.x,p[1]-this.z)>.3){this.path=route(this.x,this.z,p[0],p[1]);this.at=0;if(!this.path){this.x=p[0];this.z=p[1]}}return}this.on_=1;if(a.ry!=null)this.ry+=angd(this.ry,a.ry)*Math.min(1,dt*5)}});
function spots(b){const o=door(b),r=[];if(!o)return r;for(let i=0;i<40&&r.length<5;i++){const d=rn(1.5,4.6),s=rn(-3.6,3.6),x=o.ax?o.x+s:o.x+o.out*d,z=o.ax?o.z+o.out*d:o.z+s;if(!bldAt(x,z)&&[[0,0],[.35,0],[-.35,0],[0,.35],[0,-.35]].every(([a,c])=>!Gd.blocked(x+a,z+c)))r.push([x,z,o.ax?(o.out>0?0:PI):(o.out>0?PI/2:-PI/2)])}return r}
function born(d){const m=new(Man())(d.w,'new');const p=Gd.blocked(d.x,d.z)?L.spot(d.x,d.z,.4,3,false)||[d.x,d.z]:[d.x,d.z];m.x=m.px=p[0];m.z=m.pz=p[1];m.ry=d.r;V.get(d.w[0])?.kill();V.set(d.w[0],m);const e=Math.hypot(p[0]-G.P.x,p[1]-G.P.z);if(e<60){sfx('cure',.8,1,p[0],p[1]);for(let i=0;i<(isPhone?26:46);i++){const a=rn(0,6.28),v=rn(.6,2.6);puff(p[0],rn(.3,1.5),p[1],{vx:Math.sin(a)*v,vy:rn(.3,2.2),vz:Math.cos(a)*v,c:pick([0x7ad8ff,0xbff2ff,0xffffff,0xffe9a8]),a:.9,s0:.2,s1:.03,life:rn(.6,1.4),add:true})}const q=PPL[d.w[0]];setTimeout(()=>{if(G.S&&!G.title)G.ui.banner(q[0],`${q[2]}・${STR[q[3]][0]}`)},2600);G.S.mood=Math.min(100,G.S.mood+12)}}
// 街亮起來
function shine(s,i){const b=bld(st().r.find(w=>w[0]===i)?.[6]),o=door(b);T0[s]=[performance.now(),o?.x??320,o?.z??288];const n=litN(),p=PPL[i];G.ui.banner(STR[s][0]+(G.nt>.3?'的燈亮了':'有人回家了'),`${p[0]}到家了。${n<12?`亮燈的街：${n}/12`:'整座鎮都回來了'}`);sfx('ok2',.6);if(HL)HL=0}
let HL=0,hT=0,zT=0,eT=0,sT=0;
function host(dt){const S=G.S,c=st();if((hT-=dt)>0)return;hT=.7;if(c.q?.length){const k=c.q.filter(q=>S.min>=q[1]);if(k.length){c.q=c.q.filter(q=>S.min<q[1]);for(const[s,,i]of k){if(c.l[s])continue;c.l={...c.l,[s]:S.day};tell('cu',{t:'li',s,i});shine(s,i);S.log.push([S.day,`${STR[s][0]}的燈亮了。`]);G.hooks.nw?.('lit',{s:STR[s][0],n:PPL[i][0],f:PPL[i][1],k:litN()});for(let j=G.mz.length-1;j>=0;j--){const m=G.mz[j];if(!m.u&&m.t!='boss'&&strAt(m.x,m.z)===s)G.mz.splice(j,1)}for(const h of S.hordes||[])if(!h.done)h.size=Math.max(4,Math.round(h.size*.96))}}}
 if((zT-=.7)<0){zT=3;if(litN())for(let j=G.mz.length-1;j>=0;j--){const m=G.mz[j];if(!m.u&&!m.tm&&m.t!='boss'&&m.z<UZ-2&&lit(m.x,m.z)&&minD(m.x,m.z)>26)G.mz.splice(j,1)}}
 // 十二條街都亮了：等天黑、旁邊沒有殭屍再放結局
 if(litN()>=12&&!c.d&&!G.atk&&!G.over){eT+=.7;if((G.nt>.45||eT>90)&&eT>9&&!G.P.dead&&!G.Z.some(z=>!z.dead&&z.mode==2&&z.pd<14)){c.d=1;G.win='cure'}}}
export const hour=h=>{};
// 亮著的街：每戶門口一盞小燈，晚上走過去就看得到
const PL=new Map();let pT=0,PM=null;const M4=new T.Matrix4();
function porch(dt){if((pT-=dt)>0)return;pT=.6;const P=G.P,nt=G.nt>.3&&!G.un,L_=[];if(nt&&litN())for(const b of TN.blds){if(own(b)||b.kind=='shed'||b.kind=='barn'||!isLit(strAt(b.cx,b.cz)))continue;const d=Math.hypot(b.cx-P.x,b.cz-P.z);if(d>86)continue;const o=door(b);if(o)L_.push([d,b.idx,o])}
 const s=new Set();for(const[d,i,o]of L_){if(d>34)continue;s.add(i);if(!PL.has(i)){const l={x:o.x+(o.ax?0:o.out*.7),y:2.25,z:o.z+(o.ax?o.out*.7:0),i:17,r:8,c:0xffc27a,always:1,core:1,on:true};PL.set(i,l);G.lamps.push(l)}}for(const[i,l]of PL)if(!s.has(i)){const k=G.lamps.indexOf(l);if(k>=0)G.lamps.splice(k,1);PL.delete(i)}
 if(!L_.length){if(PM)PM.visible=false;return}if(!PM||PM.instanceMatrix.count<L_.length){if(PM){PM.removeFromParent();PM.dispose()}PM=new T.InstancedMesh(A.geo.cin_blb,A.mats.prop,Math.max(24,L_.length+8));PM.frustumCulled=false;X.scene.add(PM)}if(!PM.parent)X.scene.add(PM);PM.visible=true;PM.count=L_.length;L_.forEach(([d,i,o],n)=>{const w=(o.w||1)/2+.32;M4.makeScale(1.7,1.7,1.7);M4.setPosition(o.x+(o.ax?w:o.out*.2),2.12,o.z+(o.ax?o.out*.2:w));PM.setMatrixAt(n,M4)});PM.instanceMatrix.needsUpdate=true}
// 街坊在路上拉起燈串：路兩邊立柱子，一條一條橫過馬路
let FS=null,fT=0,GT=null;const SG={};const glow=()=>{if(GT)return GT;const k=document.createElement('canvas');k.width=k.height=128;const c=k.getContext('2d'),q=c.createRadialGradient(64,64,2,64,64,63);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.35,'rgba(255,255,255,.55)');q.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=q;c.fillRect(0,0,128,128);return GT=new T.CanvasTexture(k)};const segs=i=>{if(SG[i])return SG[i];const[,x0,z0,x1,z1]=STR[i],o=[],xs=[],zs=[];for(let x=x0+64;x<x1;x+=64)xs.push(x);if(!xs.length)xs.push(x0>=512?x0:x1);for(let z=z0+64;z<z1;z+=64)zs.push(z);for(const x of xs)for(let z=z0;z<z1;z+=64)if([20,32,44].every(d=>onRoad(x,z+d)))o.push([0,x,z+18]);for(const z of zs)for(let x=x0;x<x1;x+=64)if([20,32,44].every(d=>onRoad(x+d,z)))o.push([1,z,x+18]);return SG[i]=o};
function festK(){if(!FS)return;FS.r.removeFromParent();for(const m of FS.im)m.dispose();FS.g.dispose();for(const c of FS.c)Gd.unsolid(c);for(const l of FS.l){const k=G.lamps.indexOf(l);if(k>=0)G.lamps.splice(k,1)}FS=null;G.navT=0}
function fest(dt){if((fT-=dt)>0)return;fT=1.1;const P=G.P,L_=[];if(!G.un)for(const i in G.S.v7?.cu?.l||{})for(const s of segs(+i)){const cx=s[0]?s[2]+14:s[1],cz=s[0]?s[1]:s[2]+14,d=Math.hypot(cx-P.x,cz-P.z);if(d<(FS?.k.has(s)?112:98))L_.push(s)}const k=new Set(L_);if(FS&&k.size===FS.k.size&&L_.every(s=>FS.k.has(s))){const nt=G.nt>.25;for(const l of FS.l)l.on=nt;FS.im[2].material.opacity=clamp((G.nt-.22)*1.9,0,1)*.34;FS.im[2].visible=nt;return}festK();if(!L_.length)return;
 const r=new T.Group(),B=[],W=[],Q=[],c=[],l=[],PG=[];for(const s of L_){const at=(u,v)=>s[0]?[s[2]+v,s[1]+u]:[s[1]+u,s[2]+v],p=[];for(let n=0;n<4;n++)for(const q of[-1,1]){const[x,z]=at(q*8.35,n*9.3),ok=!Gd.blocked(x,z);p.push([x,z,ok]);if(ok){Q.push([x,z]);c.push(Gd.solid(x,z,.1,.1,{see:1}))}}
  const line=(a,b)=>{if(!a[2]||!b[2])return;const H=4.62,sg=.85,n=12,f=u=>H-Math.sin(u*PI)*sg;for(let i=0;i<n;i++){const u=(i+.5)/n;B.push([a[0]+(b[0]-a[0])*u,f(u),a[1]+(b[1]-a[1])*u])}for(let i=0;i<8;i++)for(const u of[i/8,(i+1)/8])W.push(a[0]+(b[0]-a[0])*u,f(u)+.03,a[1]+(b[1]-a[1])*u)};for(let n=0;n<4;n++){line(p[n*2],p[n*2+1]);if(n<3)line(p[n*2+1],p[n*2+2])}
  PG.push([...at(0,14),s[0]]);for(const v of[5,23]){const[x,z]=at(0,v);const o={x,y:3.9,z,i:62,r:17,c:0xffc983,always:1,core:1,on:G.nt>.25};l.push(o);G.lamps.push(o)}}
 const bl=new T.InstancedMesh(A.geo.cin_blb,A.mats.prop,Math.max(1,B.length)),ps=new T.InstancedMesh(A.geo.cin_pst,A.mats.prop,Math.max(1,Q.length)),C_=[0xffffff,0xffc9a0,0xffe9a0,0xffb8b0].map(v=>new T.Color(v));B.forEach((p,i)=>{M4.makeScale(2.3,2.3,2.3);M4.setPosition(p[0],p[1]+.05,p[2]);bl.setMatrixAt(i,M4);bl.setColorAt(i,C_[i%4])});Q.forEach((p,i)=>{M4.makeScale(1.1,1.38,1.1);M4.setPosition(p[0],0,p[1]);ps.setMatrixAt(i,M4)});bl.count=B.length;ps.count=Q.length;bl.frustumCulled=ps.frustumCulled=false;ps.castShadow=!isPhone;const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(W),3));const ln=new T.LineSegments(g,new T.LineBasicMaterial({color:0x1c1b18}));ln.frustumCulled=false;const pl=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),new T.MeshBasicMaterial({map:glow(),color:0xffb45e,transparent:true,opacity:clamp((G.nt-.22)*1.9,0,1)*.34,blending:T.AdditiveBlending,depthWrite:false}),Math.max(1,PG.length));PG.forEach((p,i)=>{M4.makeScale(p[2]?44:24,1,p[2]?24:44);M4.setPosition(p[0],.075,p[1]);pl.setMatrixAt(i,M4)});pl.count=PG.length;pl.frustumCulled=false;pl.renderOrder=3;r.add(bl,ps,ln,pl);X.scene.add(r);FS={r,k,im:[bl,ps,pl],g,c,l};G.navT=0}
export function clear(){festK();for(const l of PL.values()){const k=G.lamps.indexOf(l);if(k>=0)G.lamps.splice(k,1)}PL.clear();if(PM){PM.removeFromParent();PM.dispose();PM=null}for(const m of V.values())m.kill();V.clear();for(const k in HB)delete HB[k];for(const k in T0)delete T0[k];eT=0;HL=0}
export function tick(dt){const S=G.S,P=G.P;if(!S||G.title)return;const c=S.v7?.cu;if(!c){if(V.size)clear();return}if(G.auth&&g.live())host(dt);
 if((sT-=dt)<0){sT=.8;const h=(S.min/60)%24,day=h>=7&&h<19&&!S.rain;const mk=G.hooks.nmSpots?.(),mn=mk&&!G.un&&Math.hypot(P.x-MK[0],P.z-MK[1])<60;if(mn){let n=0;for(const m of V.values())if(m.md=='mkt'){n++;m.sp_=mk;if(G.nmW!==m.nw){m.nw=G.nmW;m.act=null;m.path=null;m.t=0}}for(const w of c.r){if(n>=(isPhone?3:5))break;if(V.has(w[0]))continue;const p=pick(mk),m=new(Man())(w,'mkt');m.sp_=mk;m.nw=G.nmW;m.x=m.px=p[0];m.z=m.pz=p[1];m.ry=p[2];V.set(w[0],m);n++}}
  for(const w of c.r){const m=V.get(w[0]);if(m?.md=='mkt'){if(!mn){m.kill();V.delete(w[0])}continue}if(m){if(m.gone||m.md=='home'&&(!day||m.far>64||G.un)){m.kill();V.delete(w[0])}continue}if(!day||G.un||!isLit(PPL[w[0]][3])||V.size>=(isPhone?4:6))continue;const b=bld(w[6]);if(!b||Math.hypot(b.cx-P.x,b.cz-P.z)>52)continue;const m2=new(Man())(w,'home'),L_=spots(b);if(!L_.length){m2.kill();continue}m2.sp_=L_;m2.x=m2.px=L_[0][0];m2.z=m2.pz=L_[0][1];m2.ry=L_[0][2];V.set(w[0],m2)}}
 porch(dt);fest(dt);for(const m of V.values())m.update(dt)}

// ---- 跟鎮民說話
const mine=()=>{const S=G.S;if(!S.cug||S.cug.d!==S.day)S.cug={d:S.day,g:{}};return S.cug.g};
export const got=pi=>!!(G.S.cug?.d===G.S.day&&G.S.cug.g[pi]);
function gift(m){const S=G.S,p=PPL[m.pi],q=p[6],o=mine();if(o[m.pi])return m.say2('今天給過了，明天再來。');m.turn=[G.P,7];
 if(typeof q!='string'){const[k,n]=q[(S.day+m.pi)%q.length];o[m.pi]=1;if(!ITEMS[k])return;O.give(k,n);sfx('pack',.6);say(`${p[0]}給你 ${ITEMS[k].n} ×${n}`);m.say2(p[5]);S.mood=Math.min(100,S.mood+4);return G.ui.hud()}
 const done=t=>{o[m.pi]=1;say(t);m.say2(p[5]);S.mood=Math.min(100,S.mood+4);G.ui.hud()};
 if(q=='doc'){const n=S.wounds.length;return g.busy(3,'讓醫生看傷口',()=>{for(const w of S.wounds){w.band=1;w.b=0;w.cl=1;w.sep=0;w.t*=.4}S.hp=Math.min(g.maxHp(),S.hp+45);if(S.inf>0)S.inf=Math.max(0,S.inf-25);done(n||S.inf>0?'傷口重新處理過了，好得會快很多':'醫生說你很健康，就是睡太少')},{anim:'Idle_Loop' in A.clips?'Idle_Loop':'Interact'})}
 if(q=='car'){const c=G.cars.filter(c=>!c.ai&&Math.hypot(c.x-G.P.x,c.z-G.P.z)<16).sort((a,b)=>Math.hypot(a.x-G.P.x,a.z-G.P.z)-Math.hypot(b.x-G.P.x,b.z-G.P.z))[0];if(!c)return m.say2('把車開過來，停在旁邊就好。');return g.busy(4,'修車',()=>{c.hp=Math.min(100,c.hp+45);c.glass=Math.max(c.glass||0,3);C.saveCar?.(c);done(`車修好了，車況 ${Math.round(c.hp)}%`)},{tick:()=>{if(Math.random()<.05)sfx('metal3',.4,rn(.9,1.2))}})}
 if(q=='hair'){return g.busy(4,'剪頭髮',()=>{S.mood=Math.min(100,S.mood+18);done('頭髮剪好了，整個人輕了一點')},{anim:'Idle_Loop' in A.clips?'Idle_Loop':'Interact'})}
 if(q=='pray'){S.en=Math.min(100,S.en+18);S.mood=Math.min(100,S.mood+12);sfx('ok2',.4,.5);return done('鐘聲很遠，可是聽得很清楚')}
 if(q=='xp'){const ks=['carp','mech','cook','aid','farm','fish','sneak','gun'].filter(k=>lvl(k)<9).sort((a,b)=>lvl(a)-lvl(b)),k=ks[(Math.random()*Math.min(3,ks.length))|0];if(k){gain(k,34);return done('老師幫你上了一課')}return done('老師說你已經畢業了')}
 if(q=='radio'){const r=Hs.reveal?.(1);return done('訊號裡提到一個藏東西的地方，記在地圖上了')}}
export function acts(add){if(!V.size)return;const P=G.P;if(P.car)return;for(const m of V.values()){if(!m.root.visible||m.md!='home'&&m.md!='mkt')continue;const d=Math.hypot(m.x-P.x,m.z-P.z);if(d>1.9)continue;const p=PPL[m.pi],q=p[6];add(d*.5,m.x,m.z,-.08,()=>({x:m.x,z:m.z,y:1.95,n:`${p[0]}・${p[2]}`,acts:[...(m.md=='mkt'?[]:[{n:typeof q=='string'?SP[q]:'拿今天的東西',do:()=>gift(m),off:got(m.pi)?'今天來過了':null}]),{n:'聊聊',do:()=>{m.turn=[P,7];m.cq=(m.cq||0)+1;m.say2(Ld.gossip(.4)||(m.md=='mkt'?pick(MKT):m.cq%3==1?p[5]:m.cq%3==2?HOME(m.w_):pick(GEN)));sfx('click',.3)},off:null}]}))}}
export const names=()=>{const o=[];for(const m of V.values())if(m.root.visible&&m.far<8&&!(m.say?.u>performance.now()))o.push([m.x,1.98,m.z,PPL[m.pi][0],0]);return o};
export const says=()=>{const o=[],t=performance.now();for(const m of V.values())if(m.say?.u>t&&m.root.visible)o.push([m.x,m.md=='new'&&m.tm_<2.4?1.5:2.05,m.z,m.say.t,0]);return o};
export const pic=w=>photo('cu'+w[0]+w[1]+A.vk,(sc,cam)=>{const p={n:PPL[w[0]][0],f:PPL[w[0]][1],v:A.chars.geo[w[1]]?w[1]:'z1',i:w[2],h:HAT[PPL[w[0]][2]]||[],ij:0,j:'guard'},k=character(p.v),o=look(k,p);k.act('Idle_Loop').play();k.mixer.update(.4);k.root.rotation.y=.3;sc.add(k.root);k.root.updateMatrixWorld(true);const h=k.B.Head.getWorldPosition(new T.Vector3());cam.position.set(h.x+.05,h.y+.08,h.z+1.6);cam.lookAt(h.x,h.y+.01,h.z);return()=>{o.off();k.root.removeFromParent();k.mesh.skeleton.dispose()}});
// 地圖上：亮著的街
export const marks=()=>{const o=[];for(const i in G.S?.v7?.cu?.l||{})o.push(STR[i]);return o};
export const dbg=()=>({V,st,turn,shine,host,houses,houseOf,spots,who,T0,door});
