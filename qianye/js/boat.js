// 5.0 開船出海：霧港碼頭有一艘破漁船，修好就能開。離岸越遠魚越大，霧也越濃、油燒得快，晚上還有東西會爬上船
import {A,T,prop} from './assets.js';
import {X,fx,puff} from './gfx.js';
import {G,rn,pick,lvl,gain,clamp,angd} from './actors.js';
import {TN,Gd,PX0,WW,H,MID} from './town.js';
import {ITEMS} from './data.js';
import {RX,tell} from './bus.js';
import * as C from './cars.js';
import * as O from './ops.js';
import * as g from './game.js';
import * as Wt from './water.js';
import * as Fi from './fish.js';
import {trunk} from './acts.js';
import {sfx,loop} from './sfx.js';
const say=(t,b)=>G.say(t,b),sn=Math.sin,cs=Math.cos,PI=Math.PI,F2=v=>Math.round(v*100)/100;
export const DOCK=[PX0+308,332.75,PI/2],LAND=[PX0+308,329.6];
const DK=.66; // 甲板離水面多高
export const get=()=>G.cars.find(c=>c.d.boat);
export const mine=()=>{const c=G.drv||G.ride;return c?.d.boat?c:null};
export const on=()=>!!mine();
export const ready=()=>{const f=G.S.flags;return !!(f.bt1&&f.bt2&&f.bt3)};
const sea=(x,z)=>Wt.sdb(x,z); // 月牙灣的淺灘太淺，船開不進去
// 離岸多遠：0 近海，1 深海
export const off=(c=mine())=>c?Math.max(0,sea(c.x,c.z)):0;
export const far=(c=mine())=>clamp((off(c)-60)/230,0,1);
export const zone=d=>d<60?'近海':d<190?'外海':'深海';
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
export const fog=()=>{const c=mine();return c?ss(40,320,off(c))*.9:0};
// 從船上看碼頭在哪個方向
const DIR=['南','東南','東','東北','北','西北','西','西南'];
export const home=c=>DIR[Math.round(Math.atan2(DOCK[0]-c.x,DOCK[1]-c.z)/(PI/4)+8)%8];
export const hud=c=>{const d=off(c);return `${zone(d)}　離岸 ${Math.round(d)} 公尺${d>30?`　碼頭在${home(c)}邊`:''}`};

// ---- 新的一局、讀檔：把船放在碼頭
export function init(add){const c=add({m:'boatf',x:DOCK[0],z:DOCK[1],r:DOCK[2]},'boat');c.lock=false;c.alarm=false;c.ti=0;c.p='';if(!G.S.cars.boat){c.fuel=0;c.hp=0;c.key=0}if(!ready()&&!(c.hp>0)||Wt.bay(c.x,c.z)>.2&&Wt.sdb(c.x,c.z)<1.4){c.x=DOCK[0];c.z=DOCK[1];c.r=DOCK[2]}c.glass=3;c.h=2.5;return c}

// ---- 位置和搖晃
const wave=(x,z,t)=>sn(x*.22+z*.09+t*.7)*.5+cs(z*.19-x*.05+t*.55)*.5;
export function place(c){if(!c.g)return;c.plT=G.tick;const t=performance.now()/1000,k=.06+.16*ss(20,200,off(c))+(G.S.rain?.07:0),s=sn(c.r),q=cs(c.r),f=wave(c.x+s*3,c.z+q*3,t),b=wave(c.x-s*3,c.z-q*3,t),l=wave(c.x+q*1.2,c.z-s*1.2,t),r=wave(c.x-q*1.2,c.z+s*1.2,t),ok=ready()&&c.hp>0;c.by=Wt.lv(c.x)+.04+(f+b)*.5*k*.6+(ok?0:-.16);c.bp=-(f-b)*k*.12-(c.pit||0);c.brl_=(l-r)*k*.3+(c.rol||0)+(ok?0:.1);c.gy=c.by;c.g.position.set(c.x,c.by,c.z);c.g.rotation.y=c.r;c.mesh.rotation.x=c.bp;c.mesh.rotation.z=c.brl_;if(c.bl)c.bl.visible=false;if(!ok!==!!c.wk){if(ok){c.wk.removeFromParent();c.wk=null}else{c.wk=prop('boatw');c.mesh.add(c.wk)}X.shd()}}
// 甲板上站的位置：第一個是駕駛
const SP=[[0,.52,0],[1,-2.75,PI/2],[-1,-2.75,-PI/2],[.62,3.1,.5],[-.62,3.1,-.5],[1,-1.2,PI/2],[-1,-1.2,-PI/2]];
const crew=c=>{const L=[];if(G.P.car===c)L.push([String(G.net?.me??''),G.P,G.drv===c]);for(const m of G.mates)if(m.on&&m.car===c)L.push([String(m.id??''),m,m.drives]);return L.sort((a,b)=>(b[2]?1:0)-(a[2]?1:0)||(a[0]<b[0]?-1:a[0]>b[0]?1:0))};
export const aboard=c=>c?crew(c).length:0;
const seat=(c,p)=>{const L=crew(c);let n=L.some(e=>e[2])?0:1;for(const e of L){if(e[1]===p)return SP[Math.min(n,SP.length-1)];n++}return SP[1]};
// 釣魚的時候，駕駛也會走到船邊
const sideOf=(c,p)=>p===G.P&&G.drv===c&&Fi.on()?[fs_*1,-1.9,fs_*PI/2]:seat(c,p);
let fs_=1;
const wp=(c,q)=>{const s=sn(c.r),k=cs(c.r);return[c.x+k*q[0]+s*q[1],c.z-s*q[0]+k*q[1]]};
export const spot=()=>{const c=mine();if(!c)return null;const[x,z]=wp(c,sideOf(c,G.P));return[x,z,c.r]};
// 讓人站在甲板上，不是坐在車裡看不到
const V=new T.Vector3(),E=new T.Euler(0,0,0,'YXZ');
export function deck(p,dt){const c=p.car,q=sideOf(c,p);if(!c||!c.g){p.root.visible=false;return}p.root.visible=p!==G.P||!X.tp||true;V.set(q[0],DK,q[1]).applyEuler(E.set(c.bp||0,c.r,c.brl_||0));const me=p===G.P,fi=me&&Fi.on(),dr=me?G.drv===c&&!fi:p.drives;const ry=fi?p.ry:c.r+q[2];p.root.position.set(c.x+V.x,c.by+V.y,c.z+V.z);p.root.rotation.y=ry;if(!fi&&me)p.ry=ry;const an=p.dead?null:p.busy?.anim||(fi||p.dkF?'Pistol_Idle_Loop':dr?'Idle_TalkingPhone_Loop':'Idle_Loop');if(p.one){p.one.t-=dt;if(p.one.t<=0)p.one=null}if(an&&!p.one)p.play(dr?'Idle_Loop':an,dr?'Push_Loop':an,dr?.15:1);p.k.mixer.update(dt);p.root.updateMatrixWorld(true)}

// ---- 駕駛：船會滑、轉得慢、停得久
export function drive(c,dt){const I=G.input,d=c.d,S=G.S,fi=Fi.on(),s=sn(c.r),k=cs(c.r);let fwd=c.vx*s+c.vz*k,lat=c.vx*k-c.vz*s,th=0,st=0;if(!fi){if(I.touchDrive){const l=Math.hypot(I.mx,I.mz);if(l>.12){const a=cs(X.az),b=sn(X.az),w=Math.atan2(I.mx*a+I.mz*b,-I.mx*b+I.mz*a),e=angd(c.r,w);if(Math.abs(e)>2.3&&fwd<1.5||c.rev&&Math.abs(e)>1.6){c.rev=true;th=-l;st=clamp(-angd(c.r+PI,w)*1.4,-1,1)}else{c.rev=false;th=l*(Math.abs(e)>1.2?.45:1);st=clamp(e*1.7,-1,1)}}}else{th=-I.kz;st=-I.kx}}
 const dry=!(c.on&&c.fuel>0);if(c.on&&c.fuel<=0){c.on=false;say('沒油了，只能用槳慢慢划',1);sfx('mclick',.8)}if(dry){th*=.3;if(Math.abs(th)>.05){if(S.st>3){S.st=Math.max(0,S.st-dt*3.4);if((c.row=(c.row||0)-dt)<0){c.row=1.15;sfx('water',.4,1.1);Wt.ripple(c.x+k*1.6,c.z-s*1.6,1,.5);Wt.ripple(c.x-k*1.6,c.z+s*1.6,1,.5)}}else th*=.35}}
 const hp=.55+.45*Math.min(1,c.hp/55),vm=(dry?2:d.v*hp)*(th<0?.4:1);fwd+=(th*vm-fwd)*Math.min(1,dt*(th?dry?.8:.42:fi?1.1:.5)*(I.brake?3:1));lat*=Math.exp(-dt*1.5);const av=Math.abs(fwd);c.st=(c.st||0)+(st-(c.st||0))*Math.min(1,dt*2.6);const ym=.16+.42*Math.min(1,av/5);c.yaw=(c.yaw||0)+(c.st*ym*(fwd<-.3?-1:1)*(av>.15||th?1:.2)-(c.yaw||0))*Math.min(1,dt*1.6);c.r+=c.yaw*dt;
 const s2=sn(c.r),k2=cs(c.r),wx=s*fwd+k*lat,wz=k*fwd-s*lat,f2=wx*s2+wz*k2,l2=wx*k2-wz*s2;fwd=f2;c.vx=s2*f2+k2*l2;c.vz=k2*f2-s2*l2;if(fi&&av<.4){c.vx*=.96;c.vz*=.96}c.pit=(c.pit||0)+(clamp(fwd*.008,-.02,.07)-(c.pit||0))*Math.min(1,dt*1.5);c.rol=(c.rol||0)+(clamp(c.yaw*fwd*.03,-.12,.12)-(c.rol||0))*Math.min(1,dt*2);
 c.x+=c.vx*dt;c.z+=c.vz*dt;bump(c);c.v=c.vx*s2+c.vz*k2;wake(c,dt,av);
 if(c.on){c.fuel=Math.max(0,c.fuel-(av*dt*d.f*.011+dt*.006)*(lvl('mech')>=6?.85:1));if((c.nz=(c.nz||0)-dt)<0){c.nz=.8;G.nz(c.x,c.z,14+av,'car')}loop('engine',.13+Math.abs(th)*.1,.28+av*.05,700+av*120)}else loop('engine',0);loop('skid',0);place(c)}
// 碰到岸、別的船、邊界
const XM=WW+430,Z0=-300,Z1=H-8;
function bump(c){for(const u of[3.4,0,-3.4]){const px=c.x+sn(c.r)*u,pz=c.z+cs(c.r)*u,R=u?1.25:1.45,d=sea(px,pz);if(d<R&&d>-30){const e=.5;let nx=sea(px+e,pz)-sea(px-e,pz),nz=sea(px,pz+e)-sea(px,pz-e);const l=Math.hypot(nx,nz)||1;nx/=l;nz/=l;c.x+=nx*(R-d);c.z+=nz*(R-d);hit(c,nx,nz,u)}if(px<WW)Gd.near(px,pz,R,q=>{if(q.water||q.off||q.edge)return;const a=px-clamp(px,q.x-q.hw,q.x+q.hw),b=pz-clamp(pz,q.z-q.hd,q.z+q.hd),l=Math.hypot(a,b);if(l>=R||l<.001)return;c.x+=a/l*(R-l);c.z+=b/l*(R-l);hit(c,a/l,b/l,u)})}
 if(c.x>XM||c.z<Z0||c.z>Z1){if(c.x>XM){c.x=XM;c.vx=Math.min(0,c.vx)}if(c.z<Z0){c.z=Z0;c.vz=Math.max(0,c.vz)}if(c.z>Z1){c.z=Z1;c.vz=Math.min(0,c.vz)}if(!(c.edT>G.tick)){c.edT=G.tick+400;say('前面的浪太大，再過去就回不來了',1)}}}
function hit(c,nx,nz,u){const vn=-(c.vx*nx+c.vz*nz);if(vn<=0)return;c.vx+=nx*vn*1.2;c.vz+=nz*vn*1.2;c.yaw+=clamp((nx*cs(c.r)-nz*sn(c.r))*u*.05*vn,-.3,.3);if(vn>1.6&&!(c.crT>G.tick)){c.crT=G.tick+16;c.hp-=vn*vn*.28;X.shake=Math.max(X.shake,Math.min(.4,vn*.06));sfx('wood1',Math.min(1,.3+vn*.1),.7);G.nz(c.x,c.z,16,'crash');if(c.hp<=0)sink(c)}}
function wake(c,dt,av){if(av<1||!c.g)return;c.wkT=(c.wkT||0)-dt;if(c.wkT>0)return;c.wkT=.16;const s=sn(c.r),k=cs(c.r),e=c.v<0?-1:1;Wt.ripple(c.x-s*4.4*e+rn(-.3,.3),c.z-k*4.4*e+rn(-.3,.3),1+av*.14,.4);if(av>3)for(const u of[-1,1]){const x=c.x+s*3.2*e+k*u*1.3,z=c.z+k*3.2*e-s*u*1.3;puff(x,Wt.lv(c.x)+.1,z,{vx:k*u*1.6,vy:rn(.5,1.1)+av*.05,vz:-s*u*1.6,c:0xd8e6e6,a:.4,s0:.16,s1:.5,life:.6,g:4})}}

// ---- 上船下船
export function out(c){let b=null,bd=1e9;for(let i=0;i<32;i++){const a=i*PI/16;for(let q=1.6;q<7;q+=.5){const x=c.x+sn(a)*q,z=c.z+cs(a)*q;if(Gd.blocked(x,z)||Gd.blocked(x+.4,z)||Gd.blocked(x-.4,z)||Gd.blocked(x,z+.4)||Gd.blocked(x,z-.4))continue;const s=sn(c.r),k=cs(c.r),u=Math.abs((x-c.x)*k-(z-c.z)*s)-1.42,w=Math.abs((x-c.x)*s+(z-c.z)*k)-4.3,d=Math.hypot(Math.max(0,u),Math.max(0,w));if(d<bd&&d<2.6){bd=d;b=[x,z]}break}}return b}
export const canOut=()=>{const c=mine();return !!c&&!!out(c)};
export const canFish=()=>{const c=mine();return !!c&&Math.hypot(c.vx||0,c.vz||0)<3.6&&!G.P.dead};
function fishGo(){const c=mine(),P=G.P;if(!c)return;if(Math.hypot(c.vx||0,c.vz||0)>3.2)return say('船還太快，先停下來',1);/* 鏡頭朝哪一邊，就站到哪一邊的船舷 */const look=X.tp?X.az+PI:P.ry,q=sideOf(c,P);fs_=sn(look-c.r)>=0?1:-1;const bow=!G.drv&&Math.abs(q[1])>3?1:0,sd=G.drv?fs_:q[0]>=0?1:-1,a=c.r+sd*PI/2*(bow?.75:1);const f=far(c),d=off(c);Fi.start({id:f>.25?'d':9,k:d>=190?'deep':'sea',n:zone(d),far:f},a,1)}
// 船上的選單
export function rideActs(){const c=mine();if(!c)return null;const A_=[],q=(n,do_,off_)=>A_.push({n,do:do_,off:off_||null});if(CR.length)q('打螃蟹',()=>swing());q('釣魚',fishGo,G.S.inv.rod>0?null:'沒有釣竿');if(G.S.inv.rod>0)q('改釣竿',()=>G.ui.open('rodp'));const o=out(c);if(o)A_.splice(off(c)<12?0:A_.length,0,{n:'下船',do:()=>C.exit(),off:null});else q('下船',()=>C.exit(),'離岸太遠，要靠到碼頭或岸邊');q('船艙',()=>trunk(c));if(G.ride&&!G.mates.some(m=>m.car===c&&m.drives))q('去掌舵',()=>{G.ride=null;C.enter(c)});if(G.S.inv.fuel>0)q(`加油（${c.fuel|0}%）`,()=>fuel(c),c.fuel>95?'油箱是滿的':null);if(c.hp<90)fix(c,q);return{x:c.x,z:c.z,y:2,n:`漁船　${zone(off(c))}`,acts:A_}}
const fuel=c=>g.busy(2.2,'加油',()=>{if(!(G.S.inv.fuel>0)&&!O.has('fuel'))return;O.pay({fuel:1});O.give('jerry');c.fuel=Math.min(100,c.fuel+30);sfx('water',.8);say(`油量 ${c.fuel|0}%`);C.saveCar(c)});
const fix=(c,q)=>q(`補船（船況 ${c.hp|0}%）`,()=>g.busy(3.6-.15*lvl('carp'),'補船',()=>{const b=O.has('cwood');O.pay(b?{cwood:1}:{wood:3,nails:6});c.hp=Math.min(100,c.hp+(b?40:16)+3*lvl('carp'));sfx('build',.8);gain('carp',10);C.saveCar(c);say(`船況 ${c.hp|0}%`)},{anim:'Fixing_Kneeling'}),!O.tool('hammer')?'要有鐵鎚':O.has('cwood')||O.can({wood:3,nails:6})?null:'要 1 船底膠，或木板 3、釘子 6');
// ---- 修船：三個步驟，順序不拘
export const ST=[['bt1','補船底',{wood:8,nails:20,cwood:2},'hammer','carp','船底補好了，不再進水'],['bt2','修引擎',{engine:1,parts:3},'wrench','mech','引擎轉得動了'],['bt3','裝螺旋槳',{metal:6,rope:2},'wrench','mech','螺旋槳裝上去了']];
export function target(c){const S=G.S,A_=[],q=(n,do_,off_)=>A_.push({n,do:do_,off:off_||null});if(c.rem===2){const n=C.riders(c),m=C.seats(c);return{x:c.x,z:c.z,y:1.4,n:`隊友的船　${n}/${m} 人`,acts:[{n:'上船',do:()=>C.enter(c),off:n>=m?'站不下了':null}]}}
 if(S.phase=='prep')return{x:c.x,z:c.z,y:1.4,n:'破漁船',acts:[{n:'看看',do:()=>say('船底破了一個洞，半沉在水裡')}]};
 if(!ready()){const n=ST.filter(e=>S.flags[e[0]]).length;for(const[f,t,k,tl,sk,msg]of ST){if(S.flags[f])continue;q(`${t}（${Object.entries(k).map(([i,n])=>ITEMS[i].n+' '+n).join('、')}）`,()=>g.busy(4.5-.2*lvl(sk),t,()=>{if(!O.can(k)||S.flags[f])return;O.pay(k);S.flags[f]=1;sfx('build',1);sfx('metal3',.5);gain(sk,24);g.tickMin(25);if(ready()){c.hp=Math.max(c.hp,85);c.key=1;c.fuel=Math.max(c.fuel,6);C.saveCar(c);place(c);S.log.push([S.day,'把霧港碼頭那艘破漁船修好了，可以開到外海。']);G.ui.banner('漁船修好了','加滿油再出海。離岸越遠，魚越大',true);sfx('win',.6)}else say(`${msg}。還差 ${3-n-1} 步`);G.ui.hud()},{anim:'Fixing_Kneeling'}),!O.tool(tl)?`要有${ITEMS[tl].n}`:O.can(k)?null:'材料不夠：'+O.costTxt(k))}return{x:c.x,z:c.z,y:1.4,n:`破漁船　修好 ${n}/3`,acts:A_}}
 q('上船',()=>C.enter(c));q('船艙',()=>trunk(c));q(`加油（${c.fuel|0}%）`,()=>fuel(c),O.has('fuel')?c.fuel>95?'油箱是滿的':null:'沒有汽油桶');if(c.fuel>12)q('抽油',()=>g.busy(3,'抽油',()=>{O.pay({jerry:1});O.give('fuel');c.fuel=Math.max(0,c.fuel-30);sfx('water',.7);C.saveCar(c)}),O.has('jerry')?c.fuel<30?'剩下的油不夠一桶':null:'要有空油桶');if(c.hp<96)fix(c,q);return{x:c.x,z:c.z,y:1.4,n:'你的漁船',acts:A_}}
// 船沉了：大家漂回岸邊，船要重新補
function sink(c){const S=G.S;if(c.snk)return;c.snk=1;tell('bsk',{});S.flags.bt1=0;c.hp=0;c.on=false;overb();c.x=DOCK[0];c.z=DOCK[1];c.r=DOCK[2];c.vx=c.vz=c.v=0;const k='c'+c.id,b=S.cont[k];if(b)for(const i in b){b[i]=Math.floor(b[i]/2);if(!b[i])delete b[i]}C.saveCar(c);setTimeout(()=>c.snk=0,2000)}
function overb(){const c=mine();if(!c)return;if(Fi.on())Fi.stop(1);const P=G.P;sfx('crash',.9,.6);sfx('water',1,.6);G.ui.fade?.(true,'船沉了……');P.halt();P.car=null;G.drv=G.ride=null;loop('engine',0);P.x=LAND[0]+rn(-2,2);P.z=LAND[1]-1;P.vx=P.vz=0;CR=[];wipeC();G.hooks.carUI?.();setTimeout(()=>{G.ui.fade?.(false);P.inv=0;P.hurt(Math.min(24,Math.max(0,G.S.hp-6)),P.x,P.z,'crash');G.S.st=0;say('你抓著木板漂回碼頭。船被拖回來了，船底要重新補',1)},1500)}
RX.bsk=()=>{if(mine())overb()};

// ================= 爬上船的東西：大螃蟹 =================
let CR=[],cn=1,ct=40,hitT=0;const CM=new Map();
const RL=[[1.1,-3.4],[-1.1,-3.4],[1.15,-.6],[-1.15,-.6],[1.0,2.2],[-1.0,2.2]];
const wipeC=()=>{for(const m of CM.values())m.removeFromParent();CM.clear()};
RX.bcr=(d,M)=>{if(!mine())return;if(d.a=='add')spawn(d.L);else if(d.a=='hit')dmg(d.i,d.d)};
function spawn(L){for(const e of L)if(!CR.some(q=>q.i===e.i))CR.push({i:e.i,s:e.s,hp:e.h,mx:e.h,t:0,bt:rn(2.2,3.6),sh:0});say(CR.length>1?'船身晃了好幾下，有東西爬上來了！':'船身晃了一下，有東西爬上來了！',1);sfx('wood3',.9,.7);sfx('water',.8,.7);X.shake=Math.max(X.shake,.18)}
function dmg(i,d){const e=CR.find(e=>e.i===i);if(!e)return;e.hp-=d;e.sh=.25;sfx('flesh2',.6,1.5);if(e.hp<=0){CR.splice(CR.indexOf(e),1);const m=CM.get(e.i);if(m){const p=m.getWorldPosition(V);Wt.splash(p.x,p.z,1.6);m.removeFromParent();CM.delete(e.i)}sfx('water',.8,.8)}}
// 手上拿什麼就用什麼打
export function swing(){const P=G.P,S=G.S,c=mine();if(!c||hitT>0||!CR.length||P.dead)return;const w=P.weapon(),e=P.wep();let d=24;const q=sideOf(c,P),t=[...CR].filter(e=>e.t>.8).sort((a,b)=>Math.hypot(RL[a.s][0]-q[0],RL[a.s][1]-q[1])-Math.hypot(RL[b.s][0]-q[0],RL[b.s][1]-q[1]))[0];if(!t)return;if(w.t=='gun'&&e?.mag>0){e.mag--;d=w.dmg*(w.pel?w.pel*.6:1)*(w.rate<.2?1.4:1);hitT=Math.max(.16,w.rate);sfx(w.s||'g_pistol',.7);G.nz(c.x,c.z,w.noise||30,'gun')}else if(w.t=='melee'){d=w.dmg*(1+.03*lvl('melee'));hitT=w.rate;if(w.dur&&e)e.dur=Math.max(1,(e.dur||1)-.6);sfx('swing1',.6);P.once('Sword_Attack',Math.max(.4,w.rate))}else{hitT=.6;sfx('swing2',.5);P.once('Punch_Cross',.5)}gain(w.t=='gun'?'gun':'melee',1);d=Math.round(d);const k=t.hp<=d;dmg(t.i,d);tell('bcr',{a:'hit',i:t.i,d:k?9999:d});if(k){O.give('f_swc',3);if(Math.random()<.35)O.give('f_crb',2);say('把牠打回海裡，掉了幾隻花蟹在甲板上')}G.ui.hud()}
// 由掌舵的人（沒人掌舵就是編號最小的）決定什麼時候爬上來
function crabs(dt,c){const L=crew(c),boss=L[0]?.[1]===G.P,d=off(c),n=L.length;if(hitT>0)hitT-=dt;if(boss&&g.live()&&(ct-=dt)<0){const nt=G.nt>.5;ct=rn(nt?38:75,nt?70:130)/(1+.25*(n-1));if(CR.length<3&&(d>190||d>60&&nt)){const m=Math.min(3-CR.length,1+(nt&&d>190&&Math.random()<.5?1:0)+(n>3?1:0)),us=CR.map(e=>e.s),F=[0,1,2,3,4,5].filter(i=>!us.includes(i)).sort(()=>Math.random()-.5),K=[...Array(m)].map((_,j)=>({i:(G.net?.me||'')+':'+cn++,s:F[j],h:Math.round((110+60*far(c))*[.7,1,1.25,.5][G.S.diff])}));spawn(K);tell('bcr',{a:'add',L:K})}}
 for(const e of CR){e.t+=dt;e.sh-=dt;if(e.t>1.6&&(e.bt-=dt)<0){e.bt=rn(2.4,3.6);e.ac=.4;sfx('wood3',.5,1.6);if(Math.random()<1/n){G.P.inv=0;G.P.hurt(4+3*far(c),c.x,c.z,'crab');if(Fi.on())say('大螃蟹在夾你！先把牠打下去',1)}if(boss){c.hp-=1.6;if(c.hp<=0)return sink(c)}}let m=CM.get(e.i);if(!m){m=prop('gcrab');c.mesh.add(m);CM.set(e.i,m)}const r=RL[e.s],u=clamp(e.t/1.6,0,1),w=e.t*9;m.position.set(r[0]*(1.45-.55*u),DK-.9*(1-u)+(u<1?0:.02*Math.abs(sn(w))),r[1]+sn(e.t*.9+e.s)*.18*u);m.rotation.set(0,(r[0]>0?-1:1)*PI/2+sn(e.t*2.2)*.2,(1-u)*(r[0]>0?-.9:.9)+(e.ac>0?.16:0)+(e.sh>0?sn(e.sh*60)*.12:0));if(e.ac>0)e.ac-=dt}}
export const foes=()=>CR.length;

// ---- 每一格
let was=null,em=0,lz='';
export function tick(dt){const S=G.S;if(!S||G.title)return;if(was!==S){was=S;CR=[];wipeC();ct=40;lz='';em=0}const c=get();if(!c)return;const m=mine();if(c.g){if(c!==G.drv)place(c);if(c.rem)wake(c,dt,Math.hypot(c.vx||0,c.vz||0))}
 if(m){if(G.input.fire&&CR.length&&!Fi.on()&&!G.paused)swing();crabs(dt,m);const z=zone(off(m));if(z!==lz){if(lz&&z!='近海')say(z=='外海'?'進入外海。霧變濃了，記得碼頭在哪個方向':'進入深海。這裡的魚最大，也最危險');lz=z}if(G.drv===m&&G.tick%240==0)C.saveCar(m)}else{if(CR.length||CM.size){CR=[];wipeC()}lz=''}
 /* 船上沒有人、又離岸：過一會兒自己漂回碼頭，不會永遠拿不到 */if(G.auth&&!aboard(c)&&!c.rem){if(!out(c)){if((em+=dt)>6){em=0;c.x=DOCK[0];c.z=DOCK[1];c.r=DOCK[2];c.vx=c.vz=0;C.saveCar(c);place(c);say('海流把漁船推回碼頭了')}}else em=0}}
G.hooks.deck=deck;G.hooks.onBoat=on;
export const dbg=()=>({CR,spawn,sink,set:v=>{ct=v}});
