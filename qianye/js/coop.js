// 多人模式：兩個人在同一座小鎮。
// 房主的裝置算殭屍、時間、車流；每個人自己算自己的角色和正在開的車；門窗、櫃子、蓋的東西用「差異」同步。
import {A,T,prop} from './assets.js';
import {X,fx} from './gfx.js';
import {G,Player,Zombie,rn,clamp,gain,blast,burn,lvl} from './actors.js';
import {Gd,TN} from './town.js';
import {bldAt,dirty} from './stream.js';
import {Field} from './nav.js';
import * as O from './ops.js';
import * as C from './cars.js';
import * as L from './life.js';
import * as g from './game.js';
import * as Ev from './events.js';
import * as Wh from './wh.js';
import * as D from './data.js';
import {sfx,music} from './sfx.js';
import {Link,Track,myId} from './net.js';
const {WEAPONS,ZT}=D,TY=Object.keys(ZT),VL=[...new Set([...Object.values(ZT).flatMap(t=>t.v),'z1','z2','z3','z4','z5','z6','z7','z8','z9'])];
const now=()=>performance.now(),f2=v=>Math.round(v*100)/100,ui=()=>G.ui;
let N=null;const MB=[0,0,0,0],CB=[0,0,0];

// ---- 隊友的角色：外套換成藍色，一眼分得出來
let suit=null;G.hooks.suit=()=>{suit=null;if(G.mate)dressUp(G.mate.k)};function dressUp(k){if(!suit){const b=A.chars.geo.hero,h=suit=new T.BufferGeometry();for(const a in b.attributes)h.setAttribute(a,b.attributes[a]);h.setIndex(b.index);const s=b.attributes.acol.array,d=new Uint8Array(s),c=new T.Color(),q={};for(let i=0;i<d.length;i+=4){c.setRGB(d[i]/255,d[i+1]/255,d[i+2]/255,'srgb-linear').getHSL(q,'srgb-linear');const skin=q.h>.02&&q.h<.095&&q.s>.2&&q.l>.22;if(skin||q.l<.012)continue;c.setHSL(.585,Math.max(q.s*.9,.42),Math.min(.5,q.l*1.25),'srgb-linear');d[i]=c.r*255;d[i+1]=c.g*255;d[i+2]=c.b*255}h.setAttribute('acol',new T.BufferAttribute(d,4,true));h.boundingSphere=b.boundingSphere;h.boundingBox=b.boundingBox;h.userData=b.userData}k.mesh.geometry=suit}
class Mate extends Player{constructor(){super();this.mt=1;this.on=false;this.wn=null;this.hid=false;this.tr=new Track(4);this.lo=this.up='Idle_Loop';this.ts=1;this.hp=this.mx=100;this.fl=false;this.sl=false;this.away=false;this.drives=false;this.open=null;this.dr=false;this.x=G.P.x;this.z=G.P.z;dressUp(this.k);X.scene.add(this.root);this.root.visible=false}
 wep(){return this.wn?{id:this.wn}:null}
 hurt(){}die(){}
 update(dt){const m=this.wm;if(this.car){this.x=this.car.x;this.z=this.car.z}else{const q=this.tr.at(N.link.view(),MB);if(q){this.x=q[0];this.z=q[1];this.ry=q[2];this.y=q[3]}}const vis=this.on&&!this.car;this.root.visible=vis;if(m)m.visible=vis;if(!vis){this.setW();if(this.wm)this.wm.visible=false;return}
  if(this.one){this.one.t-=dt;if(this.one.t<=0&&!this.dead)this.one=null}if(!this.dead){const o=this.one;if(!o)this.play(this.lo,this.up,this.ts);else if(!o.lo){const sv=this.cur.up;this.play2(this.lo,this.ts);this.cur.up=sv}}
  this.recoil*=Math.exp(-dt*16);this.k.mixer.update(dt);this.root.position.set(this.x,(bldAt(this.x,this.z)?.05:.01)+(this.y||0),this.z);this.root.rotation.y=this.ry;this.root.updateMatrixWorld(true);const w=this.weapon();this.pose(this.dr,w.t=='gun',w)}
 bye(){this.on=false;this.root.removeFromParent();this.wm?.removeFromParent();if(this.lamp){const i=G.lamps.indexOf(this.lamp);if(i>=0)G.lamps.splice(i,1)}}}

// ---- 世界差異：每次掃一小塊，和上次同步的樣子比，不同就送
const row=b=>{const r=g.buildRow(b);r.lit=b.lit>0?1:0;return r};
const W_=['phase','day','rain','gridD','gridH','watD','pw','evac','fogS','fogE','stE','gridB'];
const SEC={cont:()=>G.S.cont,ops:()=>G.S.ops,gone:()=>G.S.gone,fen:()=>G.S.fen,px:()=>G.S.px||(G.S.px={}),off:()=>G.S.off,cars:()=>G.S.cars,
 build:()=>Object.fromEntries(G.B.map(b=>[b.id,row(b)])),drops:()=>Object.fromEntries(G.S.drops.map(d=>[d.id,[d.x,d.z]])),
 flags:()=>{const o={};for(const k in G.S.flags)if(!g.PFL.has(k))o[k]=G.S.flags[k];return o},
 w:()=>{const o={};for(const k of W_)o[k]=k=='pw'?Math.round(G.S.pw):G.S[k];return o},j:()=>({log:G.S.log,hordes:G.S.hordes,mk:G.S.mk})};
const SK=['cont','ops','w','cont','build','flags','cont','ops','drops','cars','cont','gone','px','j','cont','fen','off'];
const QK=['r_bat','r_board','r_ant','disc1','disc2','disc3','c4','can','canred','mre','ramen','potato','flour','jam','pickle','water','soda','hammer','nails','wood'];
function share(){const S=G.S,q={};for(const k of QK)if(S.inv[k]>0)q[k]=S.inv[k];const j=JSON.stringify(q);if(j!==N.qj){N.qj=j;N.link.send({e:'qi',d:q})}const w=S.way&&!S.way.auto?[S.way.x,S.way.z]:0,v=JSON.stringify(w);if(v!==N.wj){if(w||N.wj)N.link.send({e:'wy',a:w});N.wj=v}}
let SH={},CH={},si=0;
const base=()=>{N.qj=N.wj=null;SH={};CH={};for(const s in SEC){const o=SEC[s](),h=SH[s]=new Map();for(const k in o)h.set(k,JSON.stringify(o[k]))}};
function scan(){const s=SK[si++%SK.length],o=SEC[s](),h=SH[s],out=[];for(const k in o){if(k=='mk'&&s=='j'&&!N.host)continue;/* 事件留下的東西只由房主送出 */const j=JSON.stringify(o[k]);if(h.get(k)!==j){h.set(k,j);CH[s+k]=now();out.push([s,k,j])}}if(h.size>Object.keys(o).length)for(const k of h.keys())if(!(k in o)){h.delete(k);CH[s+k]=now();out.push([s,k,'null'])}
 let b=[],n=0;const go=()=>{if(b.length)N.link.send({e:'w',d:b});b=[];n=0};for(const[s,k,j]of out){b.push([s,k,JSON.parse(j)]);n+=j.length+20;if(n>5000)go()}go()}
let opm=null,prm=null,fem=null;
const AP={
 cont(k,v){const S=G.S;if(v)S.cont[k]=v;else delete S.cont[k];const f=TN.fur.get(k);if(f){f._g=null;dirty(f.b)}},
 ops(k,v){if(!opm){opm=new Map();for(const b of TN.blds)for(const o of b.ops)opm.set(o.id,o)}const o=opm.get(k);if(!o||!v)return;const was=[o.hp,o.open,o.glass,o.gone,o.lvl];G.S.ops[k]=v;o.lvl=v[1];o.open=!!v[2];o.lock=!!v[3];o.curt=!!v[4];o.glass=!!v[5];o.gone=!!v[6];o.hp=v[0];const near=Math.hypot(o.x-G.P.x,o.z-G.P.z)<40;O.syncOp(o,false);if(!near)return;
  if(o.k=='win'&&was[2]&&!o.glass||!was[3]&&o.gone){sfx(o.k=='win'?'glass1':o.steel||o.gar?'metal1':'wood1',1,.9,o.x,o.z);O.shards(o);if(o.b.own&&o.hp<=0){G.say(`${o.name}被攻破了！`,1);X.shake=.3}}else if(o.hp<was[0]-1&&o.lvl==was[4]){o.shk=.15;sfx(o.k=='win'&&!o.lvl?'glass2':o.steel||o.gar||o.lvl>2?'metal2':'wood'+(1+(Math.random()*3|0)),.5,rn(.85,1.1),o.x,o.z)}else if(o.lvl>was[4])sfx('build',.6,1,o.x,o.z);else if(o.open!==was[1])sfx(o.gar?'metal1':o.open?'door1':'door2',.5,1,o.x,o.z)},
 gone(k,v){const f=TN.fur.get(k);if(v&&f&&!f.gone)O.dropFur(f);if(v)G.S.gone[k]=v},
 fen(k,v){if(!fem)fem=new Map(TN.fences.map(f=>[String(f.id),f]));const f=fem.get(String(k));if(v&&f&&!f.dead)O.breakFence(f,Math.hypot(f.x-G.P.x,f.z-G.P.z)>40);G.S.fen[k]=v},
 px(k,v){if(!prm)prm=new Map(TN.props.filter(p=>p.soft).map(p=>[String(p.i),p]));const p=prm.get(String(k));if(v&&p&&!p.dead){Gd.unsolid(p.soft);p.dead=true;if(p.mesh)p.mesh.visible=false}(G.S.px||(G.S.px={}))[k]=v},
 off(k,v){G.S.off[k]=v;G.ltT=0},
 cars(k,v){if(!v)return;G.S.cars[k]=v;C.applyCar(k,v)},
 flags(k,v){G.S.flags[k]=v;if(k=='gate'&&v&&!TN.gate.open)O.openGate()},
 w(k,v){const S=G.S;if(k=='phase'){if(S.phase=='prep'&&v!='prep')g.outbreak();return}if(k=='day'){if(v>S.day&&S.day>0)g.spoil(true);S.day=v;return}S[k]=v},
 j(k,v){if(v)G.S[k]=v},
 drops(k,v){const S=G.S,d=S.drops.find(d=>String(d.id)===k);if(v&&!d){const n={id:+k,x:v[0],z:v[1]};S.drops.push(n);S.cont['d'+k]=S.cont['d'+k]||{};g.dropMesh(n)}else if(!v&&d){S.drops.splice(S.drops.indexOf(d),1);G.dropM.get(d.id)?.removeFromParent();G.dropM.delete(d.id)}},
 build(k,v){const S=G.S;let b=G.B.find(b=>String(b.id)===k);if(!v){if(b)O.rmBuild(b);return}if(!b){const n={...v,lit:v.lit?150:0};S.build.push(n);O.spawnBuild(n);if(Math.hypot(v.x-G.P.x,v.z-G.P.z)<30){sfx(v.t=='fur'?'drop':'build',.7,1,v.x,v.z);fx.dust(v.x,v.z,4)}return}
  const was=b.hp;if(v.lv!=b.lv){b.lv=v.lv;b.max=b.d.hp*(1+.5*((b.lv||1)-1))}b.hp=v.hp;b.wet=v.wet;b.wtr=v.wtr;if(b.crop!=v.crop||b.grow!=v.grow){b.crop=v.crop;b.grow=v.grow;if(b.pl)O.cropShow(b)}if(v.lit&&!(b.lit>0))b.lit=150;if(!v.lit&&b.lit>3)b.lit=0;if(b.hp<=0&&was>0)O.wreck(b,true);else if(b.hp>0&&was<=0){b.g.rotation.z=0;b.g.position.y=0;b.g.scale.y=1;if(b.c)b.c.off=false;for(const i of b.cl||[])Gd.setBrk(i,b);G.navT=0}else if(b.hp<was-1){b.shk=.15;sfx('wood2',.4,rn(.85,1.1),b.x,b.z)}}};
function applyW(L_){for(const[s,k,v]of L_){if(!AP[s]||k=='mk'&&s=='j'&&N.host)continue;const j=JSON.stringify(v),h=SH[s];if(h.get(k)===j)continue;
  // 兩邊同時改同一個東西：以房主為準，叫對方改回來
  const cur=SEC[s]()[k];if(N.host&&cur!==undefined&&now()-(CH[s+k]||-1e9)<900&&JSON.stringify(cur)!==j){N.link.send({e:'w',d:[[s,k,JSON.parse(JSON.stringify(cur))]]});continue}
  try{AP[s](k,v)}catch(e){console.error('sync',s,k,e)}const a=SEC[s]()[k];if(a===undefined)h.delete(k);else h.set(k,JSON.stringify(a));if(s=='w'||s=='flags')h.set(k,j)}
 ui().hud()}

// ---- 每次送出的狀態
function myState(){const P=G.P,S=G.S,c=P.car,o={p:[f2(P.x),f2(P.z),f2(P.ry),f2(P.y+(P.sit?(P.sit.y||0)*(P.sit.t||0):0))],h:[Math.round(S.hp),Math.round(g.maxHp())],w:P.wid,f:(P.dead?1:0)|(P.crouch?2:0)|(P.run?4:0)|(P.drawn?8:0)|(X.flash.on&&!c?16:0)|(G.sleep?32:0)|(P.busy||P.sit||G.carry?64:0)};
 const nm=s=>P.cur[s]?.n?.replace(/\|(lo|up)$/,'');const a=nm('lo'),b=nm('up');if(a&&!a.endsWith('!'))N.la=a;if(b&&!b.endsWith('!'))N.lb=b;o.a=[N.la||'Idle_Loop',N.lb||N.la||'Idle_Loop',f2(P.cur.lo?.a.timeScale??1)];
 if(c)o.c=c===G.drv?[c.id,1,f2(c.x),f2(c.z),Math.round(c.r*1000)/1000,f2(c.vx),f2(c.vz),f2(c.fuel),Math.round(c.hp),(c.on?1:0)|(c.lights?2:0)|(c.brl?4:0),c.glass]:[c.id,0];
 const id=ui().openId();if(id)o.o=id;if(N.nq.length){o.n=N.nq.splice(0,8)}
 if(N.host)hostState(o);return o}
function hostState(o){const S=G.S,M=G.mate;o.m=f2(S.min);if(bothSleep())o.zz=1;const R=M.car?66:54,z_=o.z=[];for(const z of G.Z){if(z.dead||Math.hypot(z.x-M.x,z.z-M.z)>R)continue;z_.push(z.id,Math.round(z.x*20),Math.round(z.z*20),Math.round(z.ry*30),z.ac+z.mode*8+(z.hunt?32:0),TY.indexOf(z.type)*64+Math.max(0,VL.indexOf(z.v)),Math.round(z.s*100),Math.max(1,Math.round(z.hp/z.max*100)))}
 if(N.fx.length)o.x=N.fx.splice(0,30);o.k=G.atk?[G.atk.n,G.atk.tot,G.atk.h.n]:0;o.e=G.evac?[f2(G.evac.t),G.evac.st]:0;if(S.phase=='prep'){const t=o.t=[];for(const c of G.cars)if(c.ai&&Math.hypot(c.x-M.x,c.z-M.z)<88)t.push([c.id,c.m,c.ti,f2(c.x),f2(c.z),f2(c.r)])}}
const bothSleep=()=>!!(G.sleep&&(!G.mate?.on||G.mate.sl));

// ---- 收到對方的狀態
function onState(s,t){const M=G.mate;if(!M||!G.S||G.title||!N.rdy)return;const f=s.f;if(!M.on){M.on=true;N.on=true;chip();if(!N.met){N.met=1;ui().toast(N.host?'隊友進來了':'已經和隊友會合')}}M.tr.push(t,s.p);
 const dead=!!(f&1);if(dead&&!M.dead){M.dead=true;M.once('Death01',2.2,true);ui().toast('隊友倒下了！靠過去把他扶起來',1);sfx('sting',.7)}else if(!dead&&M.dead){M.dead=false;M.one=null}
 M.crouch=!!(f&2);M.run=!!(f&4);M.dr=!!(f&8);M.fl=!!(f&16);const sl=!!(f&32);if(sl!==M.sl){M.sl=sl;if(G.sleep)ui().fade(true,bothSleep()?'睡覺中…':'等隊友也睡下，時間就會快轉…');else if(sl)ui().toast('隊友睡了。你也去睡，時間就會快轉')}M.hid=!!(f&64);M.hp=s.h[0];M.mx=s.h[1];M.wn=s.w||null;if(A.clips[s.a[0]])M.lo=s.a[0];if(A.clips[s.a[1]])M.up=s.a[1];M.ts=s.a[2];M.open=s.o||null;
 // 車子
 const c=s.c;if(c){const k=C.byId(c[0]);if(k&&k!==G.drv){if(c[1]){if(k.rem!==2){C.park(k,false);k.rem=2;k.mv=0;k.ct=new Track(3)}k.ct.push(t,[c[2],c[3],c[4]]);k.vx=c[5];k.vz=c[6];k.v=Math.hypot(c[5],c[6]);k.fuel=c[7];k.hp=c[8];k.on=!!(c[9]&1);k.lights=!!(c[9]&2);k.brl=!!(c[9]&4);k.glass=c[10]}if(M.car&&M.car!==k)offCar(M.car);M.car=k;M.drives=!!c[1]}else if(k){M.car=k;M.drives=false}}else if(M.car){offCar(M.car);M.car=null;M.drives=false}
 if(s.n&&N.host)for(const q of s.n)L.noise(q[0],q[1],q[2],q[3]);if(!N.host)guestState(s,t)}
function offCar(k){if(k.rem!==2)return;const l=k.ct?.b.at(-1);if(l){[k.x,k.z,k.r]=l[1]}k.rem=0;k.vx=k.vz=k.v=0;k.on=k.lights=k.brl=false;C.park(k,true);C.place(k);if(k.pend){const a=k.pend;k.pend=null;C.applyCar(k.id,a)}}
function guestState(s,t){const S=G.S;N.tm={m:s.m,at:now(),r:s.zz?95:1};const z_=s.z||[];let made=0;for(let i=0;i<z_.length;i+=8){const id=z_[i];if(!id||N.gone.has(id))continue;let z=N.zm.get(id);const x=z_[i+1]/20,y=z_[i+2]/20,r=z_[i+3]/30,cd=z_[i+4];if(!z||z.id!==id){if(made++>7)continue;const tv=z_[i+5];z=Zombie.get(TY[tv>>6]||'walker',x,y,{id,v:VL[tv&63],s:z_[i+6]/100});z.nb=new Track(3);z.ry=r;z.max=100;if(z.t.boss)G.boss=z;G.Z.push(z);N.zm.set(id,z)}
  if(z.dead)continue;z.nb.push(t,[x,y,r]);z.ac=cd&7;z.mode=cd>>3&3;z.hunt=!!(cd&32);z.hp=z_[i+7]*z.max/100;z.seen=N.at}
 if(s.x)for(const[id,c]of s.x){const z=N.zm.get(id);if(z&&z.id===id&&!z.dead){z.m.userData.flash.value=c?.9:.5;fx.blood(z.x,1.15*z.s,z.z,rn(-.5,.5),rn(-.5,.5),c?6:3)}}
 if(s.k){if(!G.atk){G.atk={h:{n:s.k[2]},t:0};music('m_night')}G.atk.n=s.k[0];G.atk.tot=s.k[1]}else if(G.atk)G.atk=null;
 if(s.e){if(!G.evac)G.evac={t:s.e[0],st:0};if(Math.abs(G.evac.t-s.e[0])>.6)G.evac.t=s.e[0]}else if(G.evac){G.evac.h?.removeFromParent();if(G.evac.l){const i=G.lamps.indexOf(G.evac.l);if(i>=0)G.lamps.splice(i,1)}G.evac=null}
 if(s.t)for(const[id,m,ti,x,z,r]of s.t){let c=C.byId(id);if(!c){c=C.ghostCar(id,m,ti,x,z,r);c.ct=new Track(3)}if(c.rem===1){c.ct.push(t,[x,z,r]);c.seen=N.at}}}

// ---- 事件
export const SAY=['來我這裡','小心，有殭屍','救我！','我去搜這裡','上車，走了','等我一下','好','謝謝'];
let sT=0;export function say(i){if(!N?.on||now()-sT<700)return;sT=now();const P=G.P;P.say={t:SAY[i],u:now()+4200};N.link.send({e:'q',i,x:f2(P.x),z:f2(P.z)});sfx('click',.6)}
// 隊友身上的任務物品數量。near：要他人在附近才算
export const mq=(k,near)=>{const M=G.mate;if(!M?.on||near&&Math.hypot(M.x-G.P.x,M.z-G.P.z)>near)return 0;return M.qi?.[k]||0};
const EV={
 q(m){const M=G.mate,t=SAY[m.i];if(!t)return;M.say={t,u:now()+4800};const d=Math.hypot(m.x-G.P.x,m.z-G.P.z);sfx('radio',.6);if(d>11)ui().toast('隊友：'+t,m.i==2);if(m.i<3)G.ping={x:m.x,z:m.z,u:now()+(m.i==1?9000:22000),c:m.i==1?'#ff6a4a':'#4fa3d8',d:m.i!=1}},
 qi(m){G.mate.qi=m.d;ui().hud()},
 wy(m){G.mate.way=m.a?{x:m.a[0],z:m.a[1]}:null;if(m.a)ui().toast('隊友在地圖上標了一個地點')},
 tk(m){const S=G.S;for(const k in m.d){S.inv[k]=(S.inv[k]||0)-m.d[k];if(S.inv[k]<=0)delete S.inv[k]}ui().hud();ui().toast('隊友用掉了你身上的 C4')},
 w(m){applyW(m.d)},ev(m){Ev.recv(m)},wh(m){Wh.recv(m)},
 say(m){ui().toast(m.t,m.b)},ban(m){ui().banner(m.t,m.s,m.r);if(m.r)sfx('siren',.7)},sto(m){ui().story(m.t,m.x)},
 an(m){const M=G.mate;if(A.clips[m.n]&&!M.dead&&!(m.n=='Death01'))M.once(m.n,m.d,m.f);if(/Attack|Hook|Cross|Regular/.test(m.n))sfx('swing1',.4,1,M.x,M.z)},
 fr(m){const s=m.w=='sentry',w=s?{range:16,s:'g_sentry',muz:0}:WEAPONS[m.w];if(!w)return;const dx=Math.sin(m.r),dz=Math.cos(m.r),mx=m.x+dx*(s?0:.35+w.muz),mz=m.z+dz*(s?0:.35+w.muz),my=s?1.1:m.c?1:1.36;fx.muzzle(mx,my,mz,dx,dz);sfx(w.s,.55,rn(.95,1.05),m.x,m.z);if(!s)G.mate.recoil=1;for(let i=0;i<(w.pel||1);i++){const a=m.r+rn(-1,1)*(w.pel?.12:.03),u=Math.sin(a),v=Math.cos(a);let e=Gd.los(m.x,m.z,u,v,w.range);for(const z of G.Z){if(z.dead)continue;const rx=z.x-m.x,rz=z.z-m.z,q=rx*u+rz*v;if(q>0&&q<e&&Math.abs(rx*v-rz*u)<z.rad+.1)e=q}fx.tracer(mx,my,mz,m.x+u*e,1.15,m.z+v*e)}},
 th(m){const[x0,z0,tx,tz]=m.a;const o=prop(D.ITEMS[m.id].i);o.position.set(x0,1.5,z0);X.scene.add(o);G.proj.push({m:o,id:m.id,x0,z0,tx,tz,t:0,d:.45+Math.hypot(tx-x0,tz-z0)*.05,ro:1})},
 bm(m){fx.boom(m.x,m.z,m.r);sfx('boom',.9,1,m.x,m.z);const P=G.P,q=Math.hypot(P.x-m.x,P.z-m.z);X.shake=Math.max(X.shake,.4*(1-Math.min(1,q/30)));if(q<m.r*.6)P.hurt(12,m.x,m.z,'boom')},
 bn(m){burn(m.x,m.z,m.r,m.t,1)},
 bi(m){G.hooks.bite(m.d,{x:m.x,z:m.z,t:{boss:m.b}})},
 cr(m){G.P.inv=0;G.P.hurt(m.d*.7,G.P.x,G.P.z,'crash')},
 cs(m){const c=G.drv;if(!c)return;if(m.h<c.hp)c.hp=m.h;if(m.g<c.glass){c.glass=m.g;sfx('glass1',.8);if(!c.glass)G.say('車窗全破了，牠們抓得到你！',1)}X.shake=Math.max(X.shake,.06);sfx('metal2',.5,rn(.8,1.1),c.x,c.z);if(c.hp<=0&&c.on){c.on=false;G.say('車子被打壞了！',1)}},
 hn(m){sfx('horn',.9,m.m>1.5?.7:1,m.x,m.z)},he(m){G.heli={t:34,a:m.a}},
 ct(){G.count=75;G.say('隊友啟動了炸彈！75 秒內離開大樓！',1);sfx('siren',.7)},
 win(m){G.win=null;rise(true);ui().close();ui().ending(m.w)},
 // 隊友打到殭屍
 zh(m){const z=N.byZ(m.i);if(!z)return;z.by=1;if(z.mode<2)z.tg=G.mate;z.damage(m.d,m.x,m.z,m.k,m.c);if(!z.dead)z.by=0},
 sh(m){const z=N.byZ(m.i);if(!z)return;const k=z.t.boss?.6:z.t.fat?2:5.2;z.kx+=m.x*k;z.kz+=m.z*k;z.st=Math.max(z.st,.8);z.pend=0;if(m.f)z.fall()},
 fa(m){N.byZ(m.i)?.fall()},
 nz(m){L.noise(m.a[0],m.a[1],m.a[2],m.a[3])},
 zd(m){N.gone.add(m.i);if(N.gone.size>400)N.gone.delete(N.gone.values().next().value);const z=N.zm.get(m.i);if(!z||z.id!==m.i||z.dead)return;z.loot=m.l;z.down=z.ac==3?1:0;z.vx=z.vz=0;z.kx=m.x*2;z.kz=m.z*2;z.die(m.x,m.z);if(m.b){G.S.kills++;G.M.kills=(G.M.kills||0)+1;G.S.mood=Math.min(100,G.S.mood+.25)}},
 sr(m){const z=N.host?G.Z.find(z=>z.id===m.i):N.zm.get(m.i);if(z&&z.id===m.i)z.sr=1},
 rv(){rise(false);ui().toast('隊友把你扶起來了')},
 me(m){if(N.host){(G.S.mates||(G.S.mates={}))[N.link.peer]=m.d}},
 hi(){if(!N.host)return;N.rdy=false;base();N.link.big('wd',{W:g.packWorld(),me:G.S.mates?.[N.link.peer]||null});newMate();N.rdy=true;ui().toast('隊友正在進來…')},
 wd(m){enter(m.d)}};
function onMsg(m){if(!N)return;if(m.e=='wd')N.hold=[];else if(m.e!='hi'&&(!N.rdy||!G.mate)){N.hold?.push(m);return}EV[m.e]?.(m)}
const newMate=()=>{G.mate?.bye();G.mate=new Mate()};

// ---- 倒下、扶起、在家醒來
function down(){sfx('sting',.8);N.dn={t:45};document.querySelector('#down').hidden=false}
function rise(q){if(!N.dn&&!G.P.dead)return;N.dn=null;document.querySelector('#down').hidden=true;const P=G.P,S=G.S;P.dead=false;P.one=null;P.inv=2.5;S.hp=Math.max(S.hp,35);for(const w of S.wounds){w.band=1;w.b=0}if(S.inf>=60)S.inf=55;S.food=Math.max(S.food,18);S.water=Math.max(S.water,18);S.st=50;ui().hud()}
function respawn(){const P=G.P,S=G.S,it={...S.inv};for(const w of S.weps){const k='w:'+w.id+(WEAPONS[w.id].dur?':'+Math.round(w.dur):'');it[k]=(it[k]||0)+1;const am=WEAPONS[w.id].ammo;if(am&&w.mag)it[am]=(it[am]||0)+w.mag}if(Object.keys(it).length)g.dropAt(P.x,P.z,it);S.inv={};S.weps=[];S.cur=-1;P.setW();rise(true);S.inf=0;S.wounds=[];S.hp=60;S.en=Math.max(S.en,40);S.food=Math.max(S.food,40);S.water=Math.max(S.water,40);S.mood=Math.max(15,S.mood-20);const s=TN.start;P.x=s.x;P.z=s.z;P.vx=P.vz=0;ui().fade(true,'……');setTimeout(()=>ui().fade(false),900);ui().banner('在家裡醒來','身上的東西掉在倒下的地方')}

// ---- 掛進主迴圈
const tick=dt=>{N.at=now();if(G.ride)G.P.ry=G.ride.r;if(N.dn){G.S.hp=0;const t=!G.mate?.on?Math.min(N.dn.t,10):G.mate.dead?Math.min(N.dn.t,8):N.dn.t;N.dn.t=t-dt;const e=document.querySelector('#down');e.children[1].textContent=Math.ceil(Math.max(0,N.dn.t));e.children[2].textContent=G.mate?.on&&!G.mate.dead?'等隊友過來扶你':'時間到會在家裡醒來';if(N.dn.t<=0)respawn()}
 if(N.on&&N.rdy){scan();if((N.sq=(N.sq||0)-dt)<0){N.sq=.6;share()}if(!N.host){if((N.pg=(N.pg||0)-dt)<0){N.pg=.4;for(let i=G.Z.length-1;i>=0;i--){const z=G.Z[i];if(z.net&&!z.dead&&N.at-z.seen>1100){N.zm.delete(z.id);z.remove();G.Z.splice(i,1)}}for(const c of[...G.cars])if(c.rem===1&&N.at-c.seen>1500)C.dropCar(c)}if((N.mt=(N.mt||6)-dt)<0){N.mt=8;N.link.send({e:'me',d:g.packMe()})}}}
 // 對方的車
 const v=N.link.view();for(const c of G.cars)if(c.rem&&c.ct){const q=c.ct.at(v,CB);if(q){c.x=q[0];c.z=q[1];c.r=q[2];C.place(c)}}};
const late=dt=>{const M=G.mate;if(M&&!G.over){M.update(dt);const n=M.on&&!M.car&&M.fl&&G.nt>.3;if(n&&!M.lamp)G.lamps.push(M.lamp={x:0,y:1.6,z:0,i:13,r:8,c:0xfff0d0,always:1,core:1});if(M.lamp){if(n){M.lamp.x=M.x+Math.sin(M.ry)*2.2;M.lamp.z=M.z+Math.cos(M.ry)*2.2}else{const i=G.lamps.indexOf(M.lamp);if(i>=0)G.lamps.splice(i,1);M.lamp=null}}}
 if(N.link.ok&&N.rdy&&now()-(N.ac||0)>=1000/N.link.hz-4){N.ac=now();N.link.flush(myState())}if((N.cp=(N.cp||0)-dt)<0){N.cp=.5;chip()}};
const held=()=>N.host&&!N.met&&!G.S.mates&&G.S.phase=='prep'&&G.S.min<481;
function time(dt){if(held())return;if(N.host)return g.tickMin(dt*(bothSleep()?95:1),1);const S=G.S,q=N.tm;if(!q)return;const e=q.m+Math.min(3,(now()-q.at)/1000)*q.r,a=S.min,d=e-a;if(d>30||d<-8)S.min=e;else S.min+=Math.max(0,dt*q.r+d*Math.min(1,dt*3));g.tickMin(clamp(S.min-a,0,200),2)}
function nav(dt){const M=G.mate;if(!N.host||!M?.on||M.dead)return;N.nt=(N.nt||0)-dt;if(N.nt<0){N.nt=.5;G.navM=G.navM||new Field();G.navM.flow(M.x,M.z)}}
function noise(x,z,r,k){if(!N.on)return;const q=[f2(x),f2(z),Math.round(r*10)/10,k];if(r>14)N.link.send({e:'nz',a:q});else if(N.nq.length<8)N.nq.push(q)}

// ---- 開房間、加入、離開
function make(host,code){N={host,code,rdy:false,on:false,fx:[],nq:[],zm:new Map(),gone:new Set(),tick,late,time,nav,noise,down,rise,bothSleep,leave,at:now(),byZ:i=>G.Z.find(z=>z.id===i&&!z.dead),get view(){return this.link.view()}};
 N.link=new Link(host,code,{msg:onMsg,state:onState,part:(k,f)=>{if(k=='wd'&&!N?.met)N?.on_?.(null,`正在載入隊友的小鎮 ${f*100|0}%`)},no:w=>N?.fail?.(w),weak:()=>chip(),up:()=>{if(!host)N.link.send({e:'hi'});if(!host)N.wt=1;chip();if(!host)pump()},lost:w=>gone(w)});G.net=N;G.auth=host;G.ev=m=>{if(N&&N.rdy&&N.link.ok)N.link.send(m)};return N}
// 還沒進遊戲時也要持續送封包，資料才傳得完
function pump(){if(!N||N.rdy||!N.link.ok)return;N.link.flush();setTimeout(pump,70)}
const newCode=()=>String(Math.floor(100000+Math.random()*900000));
export async function host(start){const n=make(true,self.__rt?.code||newCode());start();chip();try{await n.link.open();if(N===n)ui().toast('房間開好了，把房號告訴隊友')}catch(e){if(N===n){n.bad=1;ui().toast('連不上配對伺服器。確認網路後，到設定重新開放',1)}}chip()}
export async function retry(){if(!N?.host)return;const n=N;n.bad=0;chip();try{await n.link.open()}catch(e){n.bad=1}chip()}
export async function join(code,on){leave();const n=make(false,code);n.on_=on;n.fail=w=>{leave();on(w=='full'?'這個房間已經有兩個人了':'兩個人的遊戲版本不同，都更新到最新版再試')};const t=setTimeout(()=>{if(N===n&&!n.rdy){leave();on('找不到這個房間。請確認房號，也確認房主還開著遊戲')}},25000);n.stop=()=>clearTimeout(t);try{await n.link.open();if(N===n&&!n.rdy)on(null,'找房間中…')}catch(e){if(N===n){leave();on('連不上配對伺服器，請檢查網路')}}}
// 隊友端：拿到世界資料，進入遊戲
function enter(d){const re=N.met;N.stop?.();const mine=re?g.packMe():d.me,at=re?[G.P.x,G.P.z]:null;N.zm.clear();N.tm={m:d.W.min,at:now(),r:1};G.mate=null;ui().enterCo(()=>{g.joinRun(d.W,mine);if(at&&!Gd.blocked(at[0],at[1])){G.P.x=at[0];G.P.z=at[1]}base();newMate();N.rdy=true;const h=N.hold||[];N.hold=null;h.forEach(onMsg);chip()},re)}
function gone(why){if(!N)return;if(G.over)return leave();const M=G.mate;if(M?.car){offCar(M.car);M.car=null}if(G.ride&&!N.host)C.unride(true);if(M){M.on=false;M.root.visible=false;if(M.wm)M.wm.visible=false}N.on=false;if(N.host){N.rdy=false;ui().toast(why=='bye'?'隊友離開了':'隊友斷線了，他可以用同一個房號再進來',1);if(G.S)g.save()}else{N.rdy=false;if(why=='bye'){leave();ui().kicked('房主關閉了房間');return}if(!N.met)return;ui().lost()}chip()}
export function leave(){G.ping=null;document.querySelector('#talk').hidden=document.querySelector('#say').hidden=true;if(!N)return;const n=N;n.stop?.();if(!n.host&&n.link.ok&&n.rdy){n.link.send({e:'me',d:g.packMe()});n.link.flush()}n.link.close();G.mate?.bye();G.mate=null;N=null;G.net=null;G.auth=true;G.ev=()=>{};G.navM=null;document.querySelector('#down').hidden=true;document.querySelector('#mate').hidden=true}
export const info=()=>N&&{host:N.host,code:N.code,on:N.on,way:N.link.way,rtt:Math.round(N.link.rtt),bad:N.bad};
const fc=c=>c.slice(0,3)+' '+c.slice(3);
function chip(){const e=document.querySelector('#mate'),k=document.querySelector('#talk'),tk=!N||G.title||!N.on;if(k.hidden!==tk){k.hidden=tk;if(tk)document.querySelector('#say').hidden=true}if(!N||G.title){e.hidden=true;return}e.hidden=false;const M=G.mate;let h;if(N.on&&M){const d=Math.hypot(M.x-G.P.x,M.z-G.P.z)|0;const l=N.link.weak;h=`<b>隊友</b><u class="${M.hp/M.mx<.3?'lo':''}"><i style="width:${clamp(M.hp/M.mx,0,1)*100}%"></i></u><small class="${l||M.dead?'no':''}">${M.dead?'倒下了！':l?'訊號不穩':M.car&&M.car===(G.ride||G.drv)?'同車':d+' 公尺'}${l?'':`・${N.link.way?'直連':'轉送'} ${Math.round(N.link.rtt)}ms`}</small>`}else h=N.host?N.bad?'<b class="no">沒有連上配對伺服器</b><small>設定裡可以重試</small>':`<b>房號 ${fc(N.code)}</b><small>${N.link.ok?'隊友正在進來…':held()?'等隊友加入，時間先不走':'等隊友加入'}</small>`:'<b class="no">重新連線中…</b>';if(N.ch!==h){N.ch=h;e.innerHTML=h}}
G.hooks.coLeave=leave;
