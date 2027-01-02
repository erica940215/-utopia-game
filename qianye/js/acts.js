// 每一種家具、門窗、車子能做什麼
import {mq} from './coop.js';
import {G,rn,pick,lvl,gain,carDist,clamp,angd,shotSnd} from './actors.js';
import {extraP} from './sk.js';
import {Gd,TN,onRoad} from './town.js';
import * as Sh from './show.js';
import * as Nw from './news.js';
import * as Rv from './rival.js';
import {bldAt,dirty} from './stream.js';
import * as O from './ops.js';
import * as C from './cars.js';
import * as L from './life.js';
import {ITEMS,WEAPONS,BUILD,FT,CROPS,SEAT,LAY} from './data.js';
import * as g from './game.js';
import {sfx} from './sfx.js';
import {X,fx} from './gfx.js';
import {T} from './assets.js';
import * as Ev from './events.js';
import * as Wh from './wh.js';
import * as Farm from './farm.js';
import * as Lv from './live.js';
import * as Fi from './fish.js';
import * as Bs from './boss.js';
import * as Pt from './port.js';
import * as Cm from './carmod.js';
import * as Ec from './echo.js';
import * as Fk from './folk.js';
import * as Hs from './stash.js';
import * as Sr from './search.js';
import * as Sw from './sewer.js';
import * as Dg from './dog.js';
import * as Rd from './ride.js';
import * as Wi from './wild.js';
import * as Td from './tread.js';
import * as Ci from './cinema.js';
import * as Ti from './tide.js';
import * as Aq from './aqua.js';
import * as Fm2 from './fmarket.js';
import * as Mk from './market.js';
import * as Hy from './homey.js';
import * as Cu from './cure.js';
import * as Cp from './camp.js';
import * as Rb from './rebuild.js';
import * as Ea from './east.js';
import * as Sy from './story.js';
import * as Sb from './stab.js';
import * as Sv from './salvage.js';
import * as Fx from './fixall.js';
import * as An from './angle.js';
import * as Bo from './boat.js';
import * as Fl from './flr.js';
import * as Hf from './hf.js';
import * as Fu from './furn.js';
import * as Dn from './down.js';
const say=(t,b)=>G.say(t,b);const S_=()=>G.S;
const near=(b)=>{const P=G.P;const nx=clamp(P.x,b.x-b.hw,b.x+b.hw),nz=clamp(P.z,b.z-b.hd,b.z+b.hd);return[Math.hypot(P.x-nx,P.z-nz),nx,nz]};
const see=(x,z,slack=.35)=>{const P=G.P,d=Math.hypot(x-P.x,z-P.z);return d<.25||Gd.los(P.x,P.z,(x-P.x)/d,(z-P.z)/d,d)>=d-slack};
export function find(){const P=G.P,S=G.S,c=[];/* 翻到一半不能再按，不然會從圍籬中間重新翻一次 */if(P.vault>0)return null;if(S.rd){let t=null;Rd.acts((d,x,z,b,f)=>t=f());return t}const add=(d,x,z,bias,mk,bx)=>{const a=d<.05?0:Math.abs(angd(X.tp?X.az+Math.PI:P.ry,Math.atan2(x-P.x,z-P.z)));c.push([d+a*.42+bias,mk,bx,x,z,bias])};const fbx=(f,h)=>({x:f.x,z:f.z,hw:f.hw||.3,hd:f.hd||.3,y0:f.y||0,h:(f.y||0)+(h||f.h||.9)});const here=bldAt(P.x,P.z);
 Gd.near(P.x,P.z,1.95,q=>{if(q.f&&!q.f.gone){const[d,x,z]=near(q.f);if(d<1.02&&see(x,z,.12)){const e=FT[q.f.t];if(!e.wt||e.wn||e.phone||e.radio||e.map||e.cap||e.sit||e.sleep||e.cook||e.water||e.tv||e.craft||e.light||e.plant||d<.5)add(d,x,z,(e.cap&&!e.sleep&&!e.sit&&!e.cook&&!e.water&&!e.craft&&!e.radio&&S.cont[q.f.id]&&!Object.keys(S.cont[q.f.id]).length&&!q.f.b?.own?.4:0)+(e.phone&&S.phase=="prep"&&!S.flags.loan?-.9:e.phone||e.radio||e.map?-.12:e.cap||e.sit||e.sleep||e.cook||e.pump||e.water||e.toilet||e.tv||e.craft||e.pray||q.f.core?0:.8),()=>furT(q.f),fbx(q.f))}}
  if(q.op){const o=q.op;const d=Math.hypot(P.x-o.x,P.z-o.z);if(d<1.3+(o.w>2?.7:0)+(o.k=='win'&&here===o.b?.6:0)&&see(o.x,o.z,.5))add(d*(o.k=='win'?.8:.65),o.x,o.z,o.k=='win'?.3:G.Z.some(z=>!z.dead&&z.mode==2&&z.pd<12)?-.7:-.15,()=>opT(o),{x:o.x,z:o.z,hw:o.ax?(o.w||1)/2:.12,hd:o.ax?.12:(o.w||1)/2,y0:o.k=='win'?.9:0,h:o.k=='win'?2:2.15})}
  if(q.fence&&!q.fence.dead&&!q.fence.open){const f=q.fence;const[d,x,z]=near({x:f.x,z:f.z,hw:q.hw,hd:q.hd});if(d<.75&&see(x,z))add(d,x,z,.35,()=>fenceT(f))}});
 if(here)for(const f of here.fur)if(!f.gone&&FT[f.t].top){const[d,x,z]=near(f);if(d<1&&see(x,z,.3))add(d,x,z,.4,()=>furT(f),fbx(f))}
 for(const b of G.B){if(b.d.till){const d=Math.hypot(b.x-P.x,b.z-P.z);if(d<1.75)add(d*.45,b.x,b.z,Farm.urgent(b)?.12:.75,()=>bldT(b));continue}const[d,x,z]=near(b);if(b.t=='tent'){if(d<1.25)add(d*.6,x,z,.1,()=>bldT(b));continue}if(d<1.02&&see(x,z))add(d,x,z,b.d.block?0:.35,()=>b.t=='fur'?furT({id:b.fid,t:b.ft,x:b.x,z:b.z,r:b.r*Math.PI/2,hw:b.hw,hd:b.hd,h:b.d.h,y:b.d.yo?O.hang(b.d,b.x,b.z,b.r):0},b):bldT(b),fbx(b,b.d.h))}
 for(const k of G.cars){if(k.ai||Math.abs(k.x-P.x)>6||Math.abs(k.z-P.z)>6)continue;const d=carDist(P,k);if(d<(k.d.boat?2.2:1.15)&&(k.d.boat||see(k.x,k.z,1.4)))add(k.d.boat?d*.5:d,k.x,k.z,k.d.boat?-.3:.1,()=>carT(k),{x:k.x,z:k.z,hw:Math.max(k.hw,Math.abs(Math.sin(k.r))*k.hl),hd:Math.max(k.hw,Math.abs(Math.cos(k.r))*k.hl),y0:0,h:1.5})}
 for(const z of G.Z)if(z.dead&&z.dt>.8&&Math.hypot(z.x-P.x,z.z-P.z)<1.35&&!z.sr)add(Math.hypot(z.x-P.x,z.z-P.z),z.x,z.z,.3,()=>corpseT(z));
 for(const d of S.drops)if(Math.hypot(d.x-P.x,d.z-P.z)<1.3)add(Math.hypot(d.x-P.x,d.z-P.z)*.6,d.x,d.z,-.1,()=>({x:d.x,z:d.z,y:.4,n:'地上的東西',acts:[{n:'查看',do:()=>G.ui.open('cont',{id:'d'+d.id,n:'地上',cap:999,drop:d})}]}));
 for(const n of G.npc)if(Math.hypot(n.x-P.x,n.z-P.z)<1.6)add(Math.hypot(n.x-P.x,n.z-P.z),n.x,n.z,.5,()=>({x:n.x,z:n.z,y:1.9,n:n.dn?'昏倒的人':'鎮民',acts:[{n:n.dn?'查看':'交談',do:()=>n.talk()}]}));
 Nw.acts(add);Rv.acts(add);Sw.acts(add);Ev.acts(add);Bs.acts(add);Pt.acts(add);Ec.acts(add);Fk.acts(add);Dg.acts(add);Hs.acts(add);Farm.wild(add);Fi.acts(add);An.acts(add);Lv.find(add);Td.find(add);Ci.acts(add);Mk.acts(add);Ti.acts(add);Aq.acts(add);Fm2.acts(add);Cu.find(add);Cu.acts(add);Sy.acts(add);Wi.acts(add);Rd.whis(add);Rb.acts(add);Sb.acts(add);Fl.acts(add);Hf.acts(add);
 for(const M of G.mates)if(M.on&&M.dead&&!M.car){const d=Math.hypot(M.x-P.x,M.z-P.z);if(d<1.7)add(d*.3-1.2,M.x,M.z,0,()=>({x:M.x,z:M.z,y:.6,n:M.nm,acts:[{n:'扶起來',do:()=>g.busy(3,'扶起'+M.nm,()=>{if(M.dead){G.ev({e:'rv',to:M.id});gain('aid',12);sfx('cloth',.8)}},{anim:'Fixing_Kneeling'}),off:null}]}))}
 if(!c.length)return null;c.sort((a,b)=>a[0]-b[0]);
 // 準心（第三人稱）或滑鼠（俯視）指到誰就選誰；都沒指到才選最近、最正面的
 const R=ptr();if(R&&c.length>1){for(const e of c)e[6]=e[0]*.4+aimAt(R,e[2]||{x:e[3],z:e[4],hw:.3,hd:.3,y0:0,h:1.1});c.sort((a,b)=>a[6]-b[6])}
 const T_=[];for(const e of c.slice(0,7)){const t=e[1]();if(t&&t.acts.length&&T_.length<4){t.bx=e[2]||null;T_.push(t)}}if(!T_.length)return null;T_[0].others=T_.slice(1);return T_[0]}
const RY={o:new T.Vector3(),d:new T.Vector3()};
function ptr(){const I=G.input,cam=X.cam;if(X.tp){RY.o.copy(cam.position);cam.getWorldDirection(RY.d);return RY}if(!I.mouse||G.ui.touch||I.sx==null)return null;RY.o.copy(cam.position);RY.d.set(I.sx/X.W*2-1,1-I.sy/X.H*2,.5).unproject(cam).sub(RY.o).normalize();return RY}
// 視線和一個方塊的關係：打中是負的（越近越前面），沒打中就看差幾度
function aimAt(R,b){const p=.05,lo=[b.x-b.hw-p,b.y0,b.z-b.hd-p],hi=[b.x+b.hw+p,b.h+p,b.z+b.hd+p],o=[R.o.x,R.o.y,R.o.z],d=[R.d.x,R.d.y,R.d.z];let t0=0,t1=1e9;for(let i=0;i<3;i++){if(Math.abs(d[i])<1e-6){if(o[i]<lo[i]||o[i]>hi[i])t1=-1;continue}let a=(lo[i]-o[i])/d[i],c=(hi[i]-o[i])/d[i];if(a>c)[a,c]=[c,a];t0=Math.max(t0,a);t1=Math.min(t1,c)}if(t1>=t0)return -1.3+t0*.03-(b.hw*b.hd<.12?.12:0);
 let m=9;for(const y of[b.y0+.15,(b.y0+b.h)/2,b.h]){const x=clamp(o[0]+d[0]*2,lo[0],hi[0]),z=clamp(o[2]+d[2]*2,lo[2],hi[2]);for(const[u,v]of[[b.x,b.z],[x,z]]){const q=[u-o[0],y-o[1],v-o[2]],k=q[0]*d[0]+q[1]*d[1]+q[2]*d[2];if(k<=.1)continue;m=Math.min(m,Math.atan2(Math.hypot(q[0]-d[0]*k,Math.hypot(q[1]-d[1]*k,q[2]-d[2]*k)),k))}}return Math.min(2.4,m*3.2)}

// ---- 容器
// 搜索技能：第一次翻開時，有機會多拿到一些
const more=f=>{if(f.b?.own)return;gain('srch',1.2);if(Math.random()>=extraP(lvl('srch')))return;const c=O.cont(f),L=Object.keys(c).filter(k=>c[k]>0&&!k.startsWith('w:')&&ITEMS[k]&&!ITEMS[k].one&&ITEMS[k].cat!='任務'&&!ITEMS[k].car&&!ITEMS[k].mod);if(!L.length)return;const k=pick(L);c[k]+=Math.max(1,Math.round(c[k]*.4))};
const openC=(f,n,cap,o={})=>{const S=G.S;const nw=!Sr.opened(f);const go=()=>{O.cont(f);const e=nw||o.buy?Sr.open(f,o.buy):0;if(nw&&!o.buy)G.hooks.did?.('bld',f);if(nw&&!o.buy)more(f);if(e)say(`${f.b.n||'這棟'}搜完了。大約 ${Sr.days()} 天後，可能又會有東西`);G.ui.open('cont',{id:f.id,n,cap,f,...o})};if(!nw||o.buy)return go();g.busy(.95*(1-.04*lvl('srch'))*(lvl('srch')>=3?.6:1),'翻找'+n,()=>{go();sfx('open',.5)},{anim:'Interact'})};
const lights=(b)=>{const S=G.S;S.off[b.id]=S.off[b.id]?0:1;G.ltT=0;sfx('click',.7);say(S.off[b.id]?'關燈':g.powered(G.P.x,G.P.z)?'開燈':'沒電，燈不會亮')};
function furT(f,m){const d=FT[f.t],S=G.S,P=G.P,b=f.b||bldAt(f.x,f.z),L_=[],prep=!g.live();const q=(n,do_,off)=>L_.push({n,do:()=>Fu.on(f,do_),off:off||null});const pw=g.powered(f.x,f.z),mine=!!m||b?.own,pub=prep&&!mine;const c=S.cont[f.id];const emp=c&&!Object.keys(c).length;
 const sit=()=>{sitOn(f);say('坐下休息。往任何方向走就會站起來')};
 if(b?.lab&&d.m=='tankb')return coreT(f,b);
 if(d.map)q('看地圖',()=>G.ui.open('map'));if(d.craft)q('製作',()=>G.ui.open('craft'));if(d.phone)q('打電話',()=>prep?G.ui.open('phone'):say('只剩忙音。'));if(d.radio)q('使用無線電',()=>G.ui.open('radio'));
 if(d.pump)q(prep?'加油（30 元）':'加滿油桶',()=>{if(prep){const car=G.cars.filter(c=>!c.ai&&Math.hypot(c.x-f.x,c.z-f.z)<7&&(c.own||c.key)).sort((a,b)=>Math.hypot(a.x-f.x,a.z-f.z)-Math.hypot(b.x-f.x,b.z-f.z))[0];if(!car)return say('把車開到加油機旁邊',1);if(S.money<30)return say('錢不夠',1);g.busy(2.5,'加油',()=>{S.money-=30;car.fuel=Math.min(100,car.fuel+50/car.d.tk);sfx('water',.8);C.saveCar(car);say(`油量 ${car.fuel|0}%`)});return}
   const car=G.cars.filter(c=>!c.ai&&!c.wreck&&Math.hypot(c.x-f.x,c.z-f.z)<6.5).sort((a,b)=>carDist(P,a)-carDist(P,b))[0];if(S.inv.jerry>0)return g.busy(1.8,'裝汽油',()=>{O.take('jerry');O.give('fuel');sfx('water',.8);g.tickMin(3)});if(car)return g.busy(3.2,'加油',()=>{car.fuel=100;C.saveCar(car);sfx('water',.9);say('油加滿了');g.tickMin(6)});say('要有空油桶，或把車停到旁邊',1)},!pw?'停電了，加油機抽不出油':null);
 if(d.vend&&prep)q('投幣買汽水（5 元）',()=>{if(S.money<5)return say('錢不夠',1);S.money-=5;O.give('soda');sfx('coin',.8);sfx('drop',.6)});
 const locked=d.lock&&!S.flags['u'+f.id]&&!m;if(d.vault&&!Bs.vault())return{x:f.x,z:f.z,y:.8,n:d.n,acts:[{n:'打開',do:()=>{},off:'鎖著。打倒煉油廠的首領，鎖才會開'}]};
 if(d.cap&&!locked&&!(d.vend&&prep)&&!(d.till&&pub)){if(pub){if(b?.kind=='shop')q('選購',()=>openC(f,d.n,d.cap,{buy:1}));else q('翻找',()=>{},'現在拿別人的東西會被報警')}else if(d.vend&&!S.flags['u'+f.id])q('砸開販賣機',()=>g.busy(2,'砸開',()=>{S.flags['u'+f.id]=1;sfx('glass1',1);G.nz(f.x,f.z,30,'break');openC(f,d.n,d.cap)}));else q((c&&Sr.opened(f)?'打開':'翻找')+(emp?'（空）':''),()=>openC(f,d.n,d.cap))}
 if(locked){if(pub)q('鎖著的槍櫃',()=>{},'老闆說這櫃不賣');else{q('開鎖',()=>g.busy(4.5-.3*lvl('mech'),'撬鎖',()=>{if(Math.random()<.45+.09*lvl('mech')){S.flags['u'+f.id]=1;gain('mech',14);sfx('latch',.9);openC(f,d.n,d.cap)}else{say('失敗了',1);gain('mech',4);if(lvl('mech')<3&&Math.random()<.3){O.take('lockpick');say('開鎖工具斷了',1)}}}),S.inv.lockpick>0?null:'要有開鎖工具');const cr=S.weps.some(w=>w.id=='crow'||w.id=='axe')||S.inv.cutter>0;q('硬撬開（很吵）',()=>g.busy(5,'硬撬槍櫃',()=>{S.flags['u'+f.id]=1;sfx('metal1',1);G.nz(f.x,f.z,32,'break');openC(f,d.n,d.cap)},{tick:()=>{if(Math.random()<.05){sfx('metal2',.7);G.nz(f.x,f.z,22,'bang')}}}),cr?null:'要有撬棍、斧頭或破壞剪')}}
 if(d.sleep&&!pub){const a={n:'睡覺',do:()=>sleep(d.sleep,f),off:null};S.en<62?L_.unshift(a):L_.push(a)}
 if(P.sit)L_.unshift({n:'站起來',do:()=>P.stand(),off:null});else if(d.sit){if(pub||mine&&!(S.en<62&&d.sleep))L_.unshift({n:'坐下',do:sit,off:null});else q('坐下',sit)}
 if(d.cook&&!pub){const w=d.fire;q('煮東西',()=>{if(w&&!pw&&0)return;if(w){if(!(S.flags['f'+f.id]>S.day*1440+g.now())){if(!O.has('wood'))return say('壁爐要 1 木板當柴火',1);O.pay({wood:1});S.flags['f'+f.id]=S.day*1440+g.now()+240;S.mood=Math.min(100,S.mood+6);sfx('g_shotgun',0);G.lamps.push({x:f.x,y:.7,z:f.z+.4,i:20,r:8,c:0xff9a4a,always:1,flick:1,core:1})}}G.ui.open('cook')},w||pw?null:'沒電，爐子不會熱。可以用營火')}
 if(d.water&&!pub){const wo=g.waterOn();q('喝水',()=>g.busy(.8,'喝水',()=>{S.water=Math.min(100,S.water+38);sfx('water',.7);G.ui.hud()},{anim:'Consume'}),wo?null:'停水了');q('裝水',()=>{const n=S.inv.empty||0;g.busy(.8+n*.35,'裝水',()=>{O.take('empty',n);O.give('water',n);sfx('water',.8);say(`裝了 ${n} 瓶水`);G.ui.hud()})},!wo?'停水了':S.inv.empty>0?null:'要有空瓶');if(wo)Farm.fillAct(q)}
 if(d.water&&!pub&&S.water<72&&g.waterOn()){const i=L_.findIndex(a=>a.n=='喝水');if(i>0)L_.unshift(...L_.splice(i,1))}
 if(d.wash&&!pub)q('清洗',()=>g.busy(2.2,'清洗',()=>{let n=0;for(const w of S.wounds)if(!w.cl&&Math.random()<.6){w.cl=1;n++}S.mood=Math.min(100,S.mood+(S.flags.wash==S.day?1:7));S.flags.wash=S.day;sfx('water',.8);say(n?'洗掉傷口上的髒東西':'清爽多了')}),g.waterOn()?null:'停水了');
 if(d.toilet&&!pub){q('上廁所',()=>{sitOn(f);g.busy(2.4,'上廁所',()=>{const k=S.day*24+g.now()/60;if(k-(S.flags.wc||-9)>5){S.flags.wc=k;S.mood=Math.min(100,S.mood+5)}sfx('water',.6);say('神清氣爽');P.stand()},{anim:'Sitting_Idle_Loop',sit:1,no:()=>P.stand()})});if(!g.waterOn())q('舀水箱的水',()=>g.busy(1.4,'舀水',()=>{if(S.flags['t'+f.id])return say('水箱空了',1);S.flags['t'+f.id]=1;O.take('empty');O.give('water');say('水箱裡的水是乾淨的。裝了 1 瓶')}),S.inv.empty>0?null:'要有空瓶')}
 if(d.tv&&!pub)q('看電視',()=>tv(f),pw?null:'沒電');if(d.pc&&!pub)q('用電腦',()=>pc(),pw?null:'沒電');
 if((d.light||d.lamp)&&b&&!pub)q(S.off[b.id]?'開燈':'關燈',()=>lights(b));
 if(d.mir)q('照鏡子',()=>G.ui.open('health'));if(d.plant)q('澆花',()=>{if(S.flags['pl'+f.id]==S.day)return say('土還是濕的');if(!g.waterOn()&&!(S.inv.water>0))return say('沒有水',1);if(!g.waterOn()){O.take('water');O.give('empty')}S.flags['pl'+f.id]=S.day;S.mood=Math.min(100,S.mood+4);gain('farm',2);sfx('water',.5);say('葉子好像比較有精神了')});
 if(d.pray)q(d.pray>1?'上香':'禱告',()=>g.busy(3,d.pray>1?'上香':'禱告',()=>{if(S.flags.pray!=S.day){S.flags.pray=S.day;S.mood=Math.min(100,S.mood+14)}say(d.pray>1?'香煙慢慢往上飄，心裡安定了一點':'教堂裡很安靜')},{anim:'Idle_Loop'}));if(d.play&&!pub)Ea.play(d,f,q,pw);
 if(d.tank&&m)Hy.tank(m,q);if(d.lab)Cu.labActs(q);
 if(d.disp&&m){const n=Sh.items(m).length;q(n?'看收藏':'擺東西上去',()=>Sh.look(m))}
 if(d.deco)q('看一看',()=>{const k='dc'+f.t;say(d.deco>5?'是你把牠打倒的。':'看著看著，心情好一點');if(S.flags[k]!=S.day){S.flags[k]=S.day;S.mood=Math.min(100,S.mood+d.deco)}});if(d.tgt)q('練習射擊（6 發）',()=>{const w=P.weapon();if(w.t!='gun')return say('先把槍拿在手上',1);if(!(S.inv[w.ammo]>=6))return say('子彈不夠',1);if(g.nearDanger(24))return say('附近有殭屍，先別練',1);g.busy(3.2,'練習射擊',()=>{O.take(w.ammo,6);gain('gun',5);say('手感好多了')},{anim:'Pistol_Idle_Loop',tick:dt=>{P.prT=(P.prT||0)-dt;if(P.prT<0){P.prT=.5;shotSnd(w,rn(.95,1.05));G.nz(P.x,P.z,w.noise,'gun')}}})});
 if(f.t=='board')q('看黑板',()=>say(pick(['黑板上寫著：「校外教學延期，恆生生技暫停參觀。」','黑板上寫著：「今日值日生：小安。」','黑板上寫著：「放學請直接回家。」'])));
 if(!pub){if(d.wt&&!f.core){q('搬動',()=>g.pickup(f,m));if(!d.flat)q('轉方向',()=>g.turnFur(f,m))}if(d.dis&&Object.keys(d.dis).length)q('拆解',()=>g.dismantle(f,m))}
 if(m&&m.hp<m.max*.9)q('修理（木板 1）',()=>g.busy(1.4,'修理',()=>{O.pay({wood:1});O.fixBuild(m)}),O.has('wood')?null:'要 1 木板');
 if(L_[0]?.off){const i=L_.findIndex(a=>!a.off&&a.n!='搬動'&&a.n!='拆解'&&a.n!='轉方向');if(i>0)L_.unshift(...L_.splice(i,1))}
 return{x:f.x,z:f.z,y:Math.min(1.6,(f.h||1)*.7+(f.y||0)),n:d.n+(b?.own&&d.cap&&Wh.label(f.t)?'・'+Wh.label(f.t):''),acts:L_,emp}}
function coreT(f,b){const A_=[],ten=f.b?.fk==10;if(f.core&&!ten&&g.live())Cu.coreAct((n,d,o)=>A_.push({n,do:d,off:o||null}),mq);const t=coreT0(f,b,ten);t.acts=[...A_,...t.acts];return t}
// 炸藥裝在十樓的主反應槽。裝好之後六樓的配電室會打開，拉上電閘才有電梯
export const CT=240;
function coreT0(f,b,ten){const S=G.S;if(!f.core)return{x:f.x,z:f.z,y:1.5,n:'培養槽',acts:[{n:'查看',do:()=>say('玻璃後面有東西在動。編號：H-'+(f.id.length*37%90+10))}]};
 if(!ten)return{x:f.x,z:f.z,y:1.6,n:'主培養槽',acts:[{n:'查看',do:()=>say('管線一路往上，通到十樓的主反應槽。要炸就要炸那裡')}]};
 return{x:f.x,z:f.z,y:1.6,n:'十樓主反應槽',acts:[{n:G.count?'炸彈已經啟動':'安裝 C4',do:()=>{if(G.count)return say('快走！先到六樓拉電閘',1);const T_=30,d=['disc1','disc2','disc3'].filter(k=>!(S.inv[k]>0)&&!mq(k,T_));if(d.length)return say(d.every(k=>mq(k))?'資料碟在隊友身上，等他過來':`還缺 ${d.length} 份資料碟，解不開安全鎖`,1);if((S.inv.c4||0)+mq('c4',T_)<2)return say((S.inv.c4||0)+mq('c4')>=2?'C4 在隊友身上，等他過來':'需要 2 顆 C4',1);g.busy(4,'安裝 C4',()=>{const a=Math.min(2,S.inv.c4||0);if(a)O.take('c4',a);if(a<2)G.net?.pay('c4',2-a);G.c4n=2;S.flags.lab6=1;G.count=CT;G.ev({e:'ct'});armed();G.nz(f.x,f.z,70,'boom')},{anim:'Fixing_Kneeling',hold:1})},off:g.live()?null:'警衛盯著你看'}]}}
export const armed=()=>{const on=Fl.labP();G.ui.banner(`炸彈啟動，${CT/60} 分鐘`,on?'電梯有電，搭到一樓就往外跑，越遠越好':'六樓配電室的門開了。走樓梯到六樓拉上電閘，再搭電梯到一樓',true,5200);say(on?'搭電梯下樓，離大樓越遠越好！':'走樓梯到六樓，拉上配電室的電閘！',1);sfx('siren',.7)};
// 對準座位：挑離自己最近的一格坐下
export function sitOn(f){const P=G.P,q=SEAT[f.t];if(!q)return;let r=f.r;/* 沒有椅背的長椅：從哪一側走過來就面向哪一側 */if(f.t=='bench'&&(P.x-f.x)*Math.sin(r)+(P.z-f.z)*Math.cos(r)<-.05&&!Gd.blocked(f.x-Math.sin(r)*.75,f.z-Math.cos(r)*.75))r+=Math.PI;const s=Math.sin(r),c=Math.cos(r),z=q.f-.1;let b=null,bd=1e9;for(const u of q.s){const x=f.x+u*c+z*s,y=f.z-u*s+z*c,d=Math.hypot(x-P.x,y-P.z);if(d<bd){bd=d;b=[x,y]}}P.seat(b[0],b[1],r,q.h-.43)}
G.hooks.layOn=f=>layOn(f);
export function layOn(f){const P=G.P,q=LAY[f.t];if(!q)return;const s=Math.sin(f.r),c=Math.cos(f.r);const r=f.r+(q[3]?Math.PI/2:0);const u=Math.abs((P.x-f.x)*c-(P.z-f.z)*s)>.01&&q[0]?Math.sign((P.x-f.x)*c-(P.z-f.z)*s)*Math.abs(q[0]):q[0];P.seat(f.x+u*c+q[1]*s+Math.sin(r)*LYO,f.z-u*s+q[1]*c+Math.cos(r)*LYO,r,q[2],{lay:1})}
const LYO=0;G.hooks.sleep=(q,f)=>sleep(q,f);
export function sleep(q,f,c){const S=G.S;if(!g.live())return say('沒時間睡。晚上七點，一切就會開始。',1);if(g.nearDanger(20))return say('附近有殭屍，睡不著',1);if(G.atk)return say('屍群就在外面！',1);if(S.en>85)return say('還不睏',1);if(S.wounds.some(w=>!w.band&&w.b>.04))return say('先包紮傷口，睡著會流血過多',1);if(f)layOn(f);if(c&&G.ride!==c)C.ride(c);G.sleep={q,car:c?1:0};G.ui.fade(true,G.net?.on&&!G.net.bothSleep()?G.net.wtx():'睡覺中…')}
const NEWS=['主播：「醫院表示急診不尋常地擁擠，民眾請多喝水。」','主播：「恆生生技否認實驗室外洩，股價下跌四成。」','氣象：「今晚七點過後有霧，請減速慢行。」','快訊：「第三小學球場今晚作為軍方直升機臨時起降點。」'];
function tv(f){const S=G.S,h=Math.floor(g.now()/60);const l={x:f.x,y:1.1,z:f.z,i:9,r:6,c:0x9fc4ff,always:1,flick:1,core:1};G.lamps.push(l);const end=()=>{const i=G.lamps.indexOf(l);if(i>=0)G.lamps.splice(i,1)};g.pass(30,'看電視',()=>{end();S.mood=Math.min(100,S.mood+8);if(!g.live())return say(pick(NEWS));const p={9:['cook','烹飪節目'],10:['cook','烹飪節目'],13:['carp','木工時間'],14:['carp','木工時間'],17:['farm','農村曲'],18:['farm','農村曲'],20:['aid','急救教室'],21:['mech','黑手人生']}[h];if(p&&S.flags.tv!=S.day*100+h){S.flags.tv=S.day*100+h;gain(p[0],22);say(`重播的${p[1]}。學到一些東西`)}else say('緊急廣播：「請留在室內，等待救援。」')},{anim:G.P.sit?'Sitting_Idle_Loop':'Idle_FoldArms_Loop',no:end,sit:1})}
function pc(){const S=G.S;g.pass(45,'用電腦',()=>{const k=pick(['carp','mech','cook','aid','farm']);if((S.flags.pc||0)>=(S.day+1)*3)return say('眼睛好痠，今天看夠了');S.flags.pc=Math.max(S.day*3,S.flags.pc||0)+1;gain(k,14);say(g.live()?'網路斷了，不過硬碟裡存著教學影片':pick(['論壇有人說：槍店保險櫃裡有 C4，老闆退伍前是工兵。','地圖顯示第三小學的球場夠讓直升機降落。','有人上傳影片：醫院地下室抬出來的人又站了起來。']))},{anim:G.P.sit?'Sitting_Idle_Loop':'Interact',sit:1})}

// ---- 門窗
const UP=[{wood:2,nails:4},{wood:4,nails:8},{metal:4,nails:6}];
function opT(o){const S=G.S,P=G.P,L_=[],b=o.b,prep=!g.live(),mine=b.own;const q=(n,do_,off)=>L_.push({n,do:do_,off:off||null});const ins=bldAt(P.x,P.z)===b;const pub=prep&&!mine;const side=o.ax?Math.sign(P.z-o.z)||1:Math.sign(P.x-o.x)||1;const wt=o.b.name;if(o.sk6&&!o.open){const ok=S.flags.lab6;return{x:o.x,z:o.z,y:1.2,n:'配電室的鐵門',acts:[{n:'開門',do:()=>{o.lock=false;O.setOpen(o,true);G.nz(o.x,o.z,6,'step')},off:ok?null:'電子鎖鎖死了，撬不開也撞不開'}],op:o}}
 const board=()=>{if(o.lvl>=3||pub)return;const c=O.costOf(UP[o.lvl]);q(`${['釘木板','加釘木板','焊鋼板'][o.lvl]}（${Object.entries(c).map(([k,v])=>ITEMS[k].n+' '+v).join('、')}）`,()=>g.busy(2.6-.14*lvl('carp'),'加固'+o.name,()=>{if(!O.can(c))return;O.pay(c);o.lvl++;if(o.k=='win')o.open=false;o.max=O.omax(o);o.bs=ins?-(o.out)*1:o.out;o.hp=o.max;O.syncOp(o);sfx('build',1);G.nz(o.x,o.z,15,'hammer');gain('carp',7);g.tickMin(8);G.ui.hud()},{anim:'Interact',tick:()=>{if(Math.random()<.06)sfx('wood3',.5)}}),!O.tool('hammer')?'要有鐵鎚':O.can(c)?null:'材料不夠：'+O.costTxt(c))};
 const fix=()=>{if(o.hp<o.max-1&&o.hp>0&&!pub)q('修理（木板 1）',()=>g.busy(1.3,'修理'+o.name,()=>{O.pay({wood:1});o.hp=lvl('carp')>=10?o.max:Math.min(o.max,o.hp+110+20*lvl('carp'));O.saveOp(o);sfx('build',.8);gain('carp',3)}),O.has('wood')?null:'要 1 木板');if(o.lvl>0&&!pub)q('拆掉木板',()=>g.busy(1.6,'拆木板',()=>{O.give('wood',o.lvl==3?1:o.lvl);if(o.lvl==3)O.give('metal',2);o.lvl=0;o.hp=Math.min(o.hp,O.omax(o));O.syncOp(o);sfx('wood1',.7);G.nz(o.x,o.z,10,'hammer')}))};
 if(o.k=='win'){const cl=()=>{const tx=o.ax?o.x:o.x-side*.95,tz=o.ax?o.z-side*.95:o.z;if(Gd.blocked(tx,tz))return say('另一邊被擋住了',1);const gl=!o.glass&&!S.flags['cl'+o.id];P.va={x0:P.x,z0:P.z,x1:tx,z1:tz,d:1,fn:()=>{if(gl&&Math.random()<.22)g.wound('glass','碎玻璃')}};P.vault=1;P.ry=Math.atan2(tx-P.x,tz-P.z);P.spend(5);sfx('cloth',.7);G.nz(o.x,o.z,5,'step')};
  const free=o.lvl==0&&(o.open||!o.glass);if(b.fk>0){if(!pub)Fl.winAct(o,q)}else if(free&&!pub)q('爬過去',cl);if(o.glass&&o.lvl==0&&!pub){if(ins||o.open||!o.lk2)q(o.open?'關上窗戶':'打開窗戶',()=>{if(!ins&&!o.open&&Math.random()<.45&&!o.lk){o.lk2=1;return say('從裡面鎖住了',1)}o.lk=1;O.setOpen(o,!o.open)})}
  if(ins||mine)q(o.curt?'拉開窗簾':'拉上窗簾',()=>{o.curt=!o.curt;O.syncOp(o);sfx('cloth',.6);if(o.curt)say('外面看不到裡面了')});
  if(o.glass&&o.lvl==0&&!pub)q('打破玻璃',()=>g.busy(.6,'打破玻璃',()=>{O.breakOp(o)}));if(!o.glass&&!S.flags['cl'+o.id]&&o.lvl==0&&!pub)q('清掉碎玻璃',()=>g.busy(1.4,'清玻璃',()=>{S.flags['cl'+o.id]=1;sfx('glass2',.5)}));board();fix();if(o.mk&&!o.lvl)L_.push(Rb.unfit(o));if(pub)L_.length=0;return{x:o.x,z:o.z,y:1.5,n:o.glass?'窗戶':'破窗',acts:L_,op:o}}
 if(o.gone){if(!pub)q('重做門板（木板 4、釘子 6）',()=>g.busy(3,'重做門板',()=>{if(!O.can({wood:4,nails:6}))return;O.pay({wood:4,nails:6});o.gone=false;o.lvl=0;o.open=false;o.hp=o.max=O.omax(o);O.syncOp(o);sfx('build',1);gain('carp',10)}),O.tool('hammer')?O.can({wood:4,nails:6})?null:'材料不夠':'要有鐵鎚');return{x:o.x,z:o.z,y:1.2,n:'門框',acts:L_,op:o}}
 if(o.open)q('關門',()=>{if(Math.abs(o.ax?P.z-o.z:P.x-o.x)<.42&&Math.abs(o.ax?P.x-o.x:P.z-o.z)<o.w/2+.2){const k=.45;if(o.ax)P.z=o.z+side*k;else P.x=o.x+side*k}for(const z of G.Z)if(!z.dead&&Math.hypot(z.x-o.x,z.z-o.z)<.7)return say('被東西卡住了',1);O.setOpen(o,false)});
 else if(!o.lock)q('開門',()=>{o.fl=o.ax?Math.sign(P.z-o.z):Math.sign(o.x-P.x);O.setOpen(o,true);G.nz(o.x,o.z,P.crouch?2:5,'step')});
 else if(ins||mine)q('打開門鎖',()=>{o.lock=false;O.saveOp(o);sfx('latch',.8)});
 else if(pub)q('敲門',()=>{sfx('wood3',.7);say(b.kind=='house'?pick(['「我們不需要推銷。」','沒有人應門。','裡面傳來電視的聲音。','「誰啊？我在洗澡！」']):'這扇門鎖著')});
 else{const lp=S.inv.lockpick>0;const pry=S.weps.some(w=>w.id=='crow');q(lp?'開鎖':pry?'撬開':'撞門',()=>{if(lp)return g.busy(3.2-.2*lvl('mech'),'開鎖',()=>{if(Math.random()<.5+.08*lvl('mech')){o.lock=false;O.setOpen(o,true);gain('mech',8)}else{say('沒打開',1);gain('mech',3);if(lvl('mech')<3&&Math.random()<.22){O.take('lockpick');say('開鎖工具斷了',1)}}});if(pry)return g.busy(1.8,'撬門',()=>{o.lock=false;o.hp*=.6;O.setOpen(o,true);sfx('wood1',.8);G.nz(o.x,o.z,18,'break')});if(S.st<15)return say('喘不過氣了',1);g.busy(.55,'撞門',()=>{P.spend(11);o.hp-=o.steel?12:34+4*lvl('fit');sfx('wood2',.9);G.nz(o.x,o.z,20,'bang');if(o.hp<=0)O.breakOp(o);else{O.saveOp(o);say(o.steel?'鐵門撞不太動，找工具':'門快撐不住了')}},{anim:'Push_Loop'})});if(lp||pry)q('撞門',()=>{if(S.st<15)return say('喘不過氣了',1);g.busy(.55,'撞門',()=>{P.spend(11);o.hp-=o.steel?12:34;sfx('wood2',.9);G.nz(o.x,o.z,20,'bang');if(o.hp<=0)O.breakOp(o);else O.saveOp(o)},{anim:'Push_Loop'})})}
 if(!o.open&&!o.lock&&(ins||mine)&&!pub)q('鎖門',()=>{o.lock=true;O.saveOp(o);sfx('latch',.8);say('鎖上了。你自己從裡面隨時能開')});
 board();fix();if(o.mk&&!o.lvl)L_.push(Rb.unfit(o));return{x:o.x,z:o.z,y:1.2,n:o.name,acts:L_,op:o}}
function fenceT(f){const P=G.P,S=G.S;const s=f.ax?Math.sign(P.z-f.z)||1:Math.sign(P.x-f.x)||1;if(f.gate)return{x:f.x,z:f.z,y:1.2,n:'軍營大門',acts:[{n:'剪開鎖鏈',do:()=>g.busy(3,'剪開鎖鏈',()=>{O.openGate();say('大門打開了');G.nz(f.x,f.z,20,'break')}),off:O.tool('cutter')?null:'要有破壞剪，五金行有賣。或者開重車撞開'}]};const t=f.k=='chainl';return{x:f.x,z:f.z,y:.9,n:f.name,acts:[{n:'翻過去',do:()=>{const tx=f.ax?P.x:f.x-s*.7,tz=f.ax?f.z-s*.7:P.z;if(Gd.blocked(tx,tz))return say('另一邊被擋住了',1);if(S.st<12)return say('喘不過氣了',1);const d=t?1.7:.95;P.va={x0:P.x,z0:P.z,x1:tx,z1:tz,d,fn:()=>{if(t&&Math.random()<.1)g.wound('scratch','鐵絲網')}};P.vault=d;P.ry=Math.atan2(tx-P.x,tz-P.z);P.spend(t?14:7);sfx(t?'metal3':'cloth',.5);G.nz(f.x,f.z,t?9:4,'step')}},...(t&&O.tool('cutter')?[{n:'剪開鐵絲網',do:()=>g.busy(2,'剪開',()=>O.breakFence(f))}]:[])]}}

// ---- 車子
// 後車廂。坐在車上也能開，自己開車時要先停下來
export function trunk(c=G.drv||G.ride){if(!c)return;if(c===G.drv&&Math.hypot(c.vx,c.vz)>1.2)return say('先停車，才拿得到後面的東西',1);const S=G.S,id='c'+c.id;if(!S.cont[id])S.cont[id]=c.own?{}:O.roll('trunk',id,1);G.ui.open('cont',{id,n:c.d.n+'後車廂',cap:c.d.c,car:c.id})}
function carT(c){if(c.d.boat)return Bo.target(c);const S=G.S,P=G.P,L_=[],prep=!g.live();const q=(n,do_,off)=>L_.push({n,do:do_,off:off||null});const pub=prep&&!c.own;const f={id:'c'+c.id,t:'_car',b:null};
 if(c.rem===2){const n=C.riders(c),m=C.seats(c);return{x:c.x,z:c.z,y:1.7,n:`隊友的車　${n}/${m} 人`,acts:[{n:'坐上車',do:()=>C.enter(c),off:n>=m?'坐滿了':null}]}}
 if(pub)return{x:c.x,z:c.z,y:1.7,n:c.d.n,acts:[{n:'查看',do:()=>say('別人的車。現在開走會被報警。')}]};
 if(c.wreck){q('拆零件',()=>g.busy(4-.2*lvl('mech'),'拆零件',()=>{if(S.flags['w'+c.id])return;S.flags['w'+c.id]=1;const o=Sv.wreckY(c);for(const k in o)O.give(k,o[k]);say('拆下 '+Sv.list(o));gain('mech',10);sfx('metal1',.8);G.nz(c.x,c.z,14,'hammer')},{anim:'Fixing_Kneeling'}),S.flags['w'+c.id]?'能拆的都拆光了':O.tool('wrench')?null:'要有扳手');return{x:c.x,z:c.z,y:1.6,n:'報廢的'+c.d.n,acts:L_}}
 if(c.lock){const br=()=>g.busy(.8,'打破車窗',()=>{c.lock=false;c.glass=Math.max(0,c.glass-1);sfx('glass1',.9);G.nz(c.x,c.z,18,'break');if(c.alarm)C.alarm(c);if(Math.random()<.08)g.wound('glass','車窗');C.saveCar(c)});if(S.inv.lockpick>0)q('開車鎖',()=>g.busy(2.8-.2*lvl('mech'),'開車鎖',()=>{if(Math.random()<.55+.08*lvl('mech')){c.lock=false;gain('mech',7);sfx('latch',.8);C.saveCar(c)}else{gain('mech',2);say('沒打開',1);if(c.alarm&&Math.random()<.4)C.alarm(c)}}));q('打破車窗',br)}
 else{q('上車',()=>C.enter(c));q('後車廂',()=>trunk(c));Cm.acts(c,q);if(Cm.can(c))q('改車',()=>G.ui.open('car',{c:c.id}));if(Wh.atHome()&&Object.keys(S.cont[f.id]||{}).length)q('卸貨入庫',()=>Wh.start('car'))}
 q(`加油（${c.fuel|0}%）`,()=>g.busy(2.2,'加油',()=>{O.pay({fuel:1});O.give('jerry');c.fuel=Math.min(100,c.fuel+30/c.d.tk);sfx('water',.8);say(`油量 ${c.fuel|0}%`);C.saveCar(c)}),O.has('fuel')?c.fuel>95?'油箱是滿的':null:'沒有汽油桶');
 if(c.fuel>12/c.d.tk&&!c.lock)q('抽油',()=>g.busy(3,'抽油',()=>{O.pay({jerry:1});O.give('fuel');c.fuel=Math.max(0,c.fuel-30/c.d.tk);sfx('water',.7);C.saveCar(c)}),O.has('jerry')?c.fuel<30/c.d.tk?'剩下的油不夠一桶':null:'要有空油桶');
 if(c.hp<96)q(`修理（車況 ${c.hp|0}%）`,()=>{const e=O.has('engine');g.busy(4.2-.22*lvl('mech'),'修車',()=>{O.pay(e?{engine:1}:{metal:2});c.hp=lvl('mech')>=10?100:Math.min(100,c.hp+(e?45:14)+4*lvl('mech'));c.glass=Math.max(c.glass,1);sfx('metal3',.8);gain('mech',e?14:8);say(`車況 ${c.hp|0}%`);C.saveCar(c);g.tickMin(20)},{anim:'Fixing_Kneeling'})},!O.tool('wrench')?'要有扳手':O.has('engine')||O.has('metal',2)?null:'要 1 引擎零件，或 2 廢金屬');
 if(Sv.canStrip(c)&&!prep&&!c.lock)q('拆掉這台車',()=>G.ui.open('strip',{c:c.id}),Sv.carWhy(c));
 return{x:c.x,z:c.z,y:1.7,n:c.own?'你的皮卡':c.d.n,acts:L_}}
export function hotwire(){const c=G.drv,S=G.S;if(!c)return;if(c.key){if(c.fuel<=0)return say('油箱是空的',1);if(c.hp<=0)return say('引擎壞了',1);c.on=!c.on;sfx(c.on?'crank':'click',.7);return}if(!O.tool('sdriver')&&lvl('mech')<2)return say('接線要螺絲起子（或機械 2 級）',1);G.P.busy=null;g.busy(3.4-.22*lvl('mech'),'接線發動',()=>{if(!G.drv)return;if(Math.random()<.5+.1*lvl('mech')){c.key=2;gain('mech',12);if(c.fuel>0&&c.hp>0){c.on=true;sfx('crank',.8)}say('發動了！');C.saveCar(c)}else{gain('mech',4);say('火花一閃，沒接上。再試一次',1);G.nz(c.x,c.z,8,'step');if(c.alarm&&Math.random()<.5)C.alarm(c)}G.ui.carUI()},{hold:1})}

// ---- 自己蓋的東西
function bldT(b){const S=G.S,L_=[],d=b.d;const q=(n,do_,off)=>L_.push({n,do:do_,off:off||null});if(d.camp){Cp.acts(b,q);return{x:b.x,z:b.z,y:1,n:b.t=='beacon'?'庇護所信標':'帳篷',acts:L_}}
 if(b.t=='bear'&&b.us)q('重新打開',()=>g.busy(1.6,'打開捕獸夾',()=>{b.us=0;b.uso=null;sfx('latch',.8);gain('mech',2)},{anim:'Fixing_Kneeling'}));if(b.t=='flmt')q(b.fu>0?`看油量（還能噴 ${Math.ceil(b.fu)} 秒）`:'加一桶汽油',()=>{if(b.fu>30)return say('還夠用');O.pay({fuel:1});O.give('jerry');b.fu=(b.fu||0)+60;sfx('water',.8);say('噴火塔加滿了')},b.fu>30||O.has('fuel')?null:'要一桶汽油');
 if(b.hp<b.max*.95&&b.t!='mine'){const m=d.cost.metal||d.cost.parts?'metal':d.cost.wire?'wire':d.cost.sand?'sand':'wood';q(`修理（${ITEMS[m].n} 1）`,()=>g.busy(1.4,'修理'+d.n,()=>{O.pay({[m]:1});O.fixBuild(b);gain('carp',3);G.ui.hud()},{anim:'Fixing_Kneeling'}),O.has(m)?null:`要 1 ${ITEMS[m].n}`)}
 if(d.k=='防禦'){const e=Fx.groups().find(e=>e.t==b.t);if(e&&(e.L.length>1||e.L[0]!==b))q(Fx.btnTxt(e),()=>Fx.run(b.t),O.has1(e.m)?null:`要有${ITEMS[e.m].n}`)}
 if(b.t=='crate')q('打開',()=>{S.cont['B'+b.id]=S.cont['B'+b.id]||{};G.ui.open('cont',{id:'B'+b.id,n:d.n,cap:d.box})});
 if(b.t=='rain')q(`取水（${b.wtr||0} 瓶）`,()=>{const n=Math.min(b.wtr||0,S.inv.empty||0);if(!n){if(b.wtr>0){b.wtr--;S.water=Math.min(100,S.water+34);sfx('water',.7);return say('捧著喝了一瓶的量')}return say('桶子是空的',1)}g.busy(1,'取水',()=>{b.wtr-=n;O.take('empty',n);O.give('water',n);sfx('water',.8);say(`裝了 ${n} 瓶水`)})});if(b.t=='rain'&&b.wtr>=2)Farm.fillAct(q,()=>{if(!(b.wtr>=2))return false;b.wtr-=2;return true});if(b.t=='compost')Farm.compost(b,q);if(b.t=='sprink')q('查看',()=>say(g.waterOn()?'每天早上五點自動灑水':G.B.some(r=>r.t=='rain'&&r.wtr>0&&Math.hypot(r.x-b.x,r.z-b.z)<6)?'停水了，現在用旁邊集雨桶的水':'停水了。在 6 公尺內放集雨桶就能繼續灑'));
 if(b.t=='fire'){const on=b.lit>0;q(on?'煮東西':'點火（木板 1）',()=>{if(on)return G.ui.open('cook');O.pay({wood:1});b.lit=150;sfx('zap',.2);say('火點起來了')},on?null:!O.has('wood')?'要 1 木板':S.inv.lighter>0||O.has('lighter')?null:'要有打火機');if(on)q('取暖',()=>{G.P.seat(G.P.x,G.P.z,Math.atan2(b.x-G.P.x,b.z-G.P.z),0,{anim:'Crouch_Idle_Loop'});S.mood=Math.min(100,S.mood+4)})}
 if(b.t=='genr')q(`查看（電 ${S.pw|0} 度）`,()=>{S.flags.genoff=S.flags.genoff?0:1;say(S.flags.genoff?'發電機關掉了':'發電機開著。停電後會自動燒汽油')});if(b.t=='mortar'&&b.hp>0)q('操作迫擊炮',()=>Dn.open(b),!g.live()?'現在用不到':G.fl?.roof?null:'要在頂樓才能用');if(b.t=='solar')q(`查看（電 ${S.pw|0} 度）`,()=>say('白天每小時充 4 度'));
 An.bldActs(b,q);if(Farm.bed(b))Farm.acts(b,q);if(b.t=='hive'&&b.hp>0)Farm.hiveActs(b,q);if(b.t=='tread'&&b.hp>0)Td.acts(b,q);if(Lv.isPen(b)&&b.hp>0)Lv.acts(b,q);
 const up=['wire','spikes','elec','saw','sentry','sandbag','mine','trench','decoy','wallw','wallm','wallst','bear','sgt','flmt'].includes(b.t),lv=b.lv||1;if(up&&lv<3){const c=O.costOf(Object.fromEntries(Object.entries(d.cost).map(([k,v])=>[k,Math.ceil(v*lv)])));q(`升級到 Lv.${lv+1}（${Object.entries(c).map(([k,v])=>ITEMS[k].n+' '+v).join('、')}）`,()=>g.busy(2.4,'升級'+d.n,()=>{if(!O.can(c))return;O.pay(c);b.lv=lv+1;b.max=d.hp*(1+.5*(b.lv-1));b.hp=b.max;sfx('build',1);sfx('ok',.5);gain('carp',10)}),O.can(c)?null:'材料不夠：'+O.costTxt(c))}
 q(d.till?'填平'+d.n:'拆除（回收一半）',()=>g.busy(1.6,(d.till?'填平':'拆除')+d.n,()=>{for(const k in d.cost){const n=Math.floor(d.cost[k]/2);if(n)O.give(k,n)}const c=S.cont['B'+b.id];if(c&&Object.keys(c).length)g.dropAt(b.x,b.z,c);delete S.cont['B'+b.id];if(b.d.live)Lv.letGo(b);O.rmBuild(b);sfx('metal3',.7)}));
 if(b.t=='tread'){const i=L_.findIndex(a=>!a.off&&/^(掛|關)/.test(a.n));if(i>0&&Td.urgent(b)||S.zl&&i>0)L_.unshift(...L_.splice(i,1))}
 return{x:b.x,z:b.z,y:d.till?.5:1.2,n:b.t=='pond'&&b.hp>0?An.title(b):Farm.bed(b)?Farm.title(b):b.t=='hive'&&Farm.honey(b)?`蜂箱・可以收蜂蜜了`:b.t=='tread'&&b.hp>0?Td.title(b):Lv.isPen(b)&&Lv.on()?Lv.title(b):d.n+(lv>1?` Lv.${lv}`:''),acts:L_}}
function corpseT(z){return{x:z.x,z:z.z,y:.4,n:'屍體',acts:[{n:'搜屍體',do:()=>g.busy(.8,'搜屍體',()=>{if(z.sr)return say('隊友搜過了');z.sr=1;G.ev({e:'sr',i:z.id});const L=Object.entries(z.loot||{});if(!L.length)return say('身上什麼都沒有');for(const[k,n]of L){O.give(k,n);say(`＋ ${O.itm(k).n} ×${n}`)}sfx('pack',.6);G.ui.hud()},{anim:'Fixing_Kneeling'})}]}}
