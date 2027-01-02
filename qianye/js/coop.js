// 多人模式：最多十個人在同一座小鎮。房主在中間，隊友只和房主連線，由房主轉給其他隊友。
// 房主的裝置算殭屍、時間、車流；每個人自己算自己的角色和正在開的車；門窗、櫃子、蓋的東西用「差異」同步。
import * as Ac_ from './acts.js';
import {A,T,prop} from './assets.js';
import {X,fx} from './gfx.js';
import {G,Player,Zombie,rn,clamp,gain,blast,dP,burn,lvl,mates,people,shotSnd,eqv,KN} from './actors.js';
import {body,eject,wear,eqCode} from './rig.js';
import * as Lk from './look.js';
import * as Kit from './kit.js';
import * as Ar from './arms.js';
import * as Bs from './boss.js';
import * as Cm from './carmod.js';
import * as Ec from './echo.js';
import * as Fz from './fresh.js';
import * as Fm from './fam.js';
import * as Fk from './folk.js';
import * as Sw from './sewer.js';
import * as Dg from './dog.js';
import * as Ct from './cast.js';
import {Gd,TN} from './town.js';
import {bldAt,dirty} from './stream.js';
import {Field} from './nav.js';
import * as O from './ops.js';
import * as C from './cars.js';
import * as L from './life.js';
import * as g from './game.js';
import * as Ev from './events.js';
import * as Nw from './news.js';
import * as Rv from './rival.js';
import * as Wh from './wh.js';
import * as Farm from './farm.js';
import * as Lv from './live.js';
import * as Fi from './fish.js';
import * as D from './data.js';
import {sfx,music} from './sfx.js';
import * as Cl from './cloud.js';
import * as Cp from './camp.js';
import * as Rb from './rebuild.js';
import * as Fl from './flr.js';
import {Link,Room,Track,myId,MAXG} from './net.js';
import {RX} from './bus.js';
export const MAX=MAXG+1;
const {WEAPONS,ZT,gs}=D,TY=Object.keys(ZT),VL=[...new Set([...Object.values(ZT).flatMap(t=>t.v),'z1','z2','z3','z4','z5','z6','z7','z8','z9'])];
const now=()=>performance.now(),f2=v=>Math.round(v*100)/100,ui=()=>G.ui;
let N=null;const MB=[0,0,0,0],CB=[0,0,0];

// ---- 隊友的角色：外套換顏色，一眼分得出來。房主藍，之後依序是綠、紫、橘、粉紅、黃、青、紅、白、黑
const NM=['房主','2 號','3 號','4 號','5 號','6 號','7 號','8 號','9 號','10 號'],HUE=[.585,.29,.77,.07,.92,.145,.48,.995,.1,.62],SAT=[[.42,1],[.3,.42],[.26,.38],[.62,.85],[.42,.6],[.6,.8],[.4,.6],[.6,.8],[.02,.06],[.03,.1]],LUM=[1.25,.95,1.25,1.3,1.7,1.7,1.25,1,3.2,.42],LCAP=[.5,.5,.5,.5,.6,.55,.5,.4,.82,.12],COL=[['#dcecf5','#4fa3d8','#2f7fb5','#9fd2f0'],['#e0f2d8','#6fbf5a','#3f8a2f','#b5e6a0'],['#efe2f8','#b07ad8','#7d4aa8','#dcbcf2'],['#fbe6d2','#e88a3a','#b05c14','#f7bf8c'],['#fbe0ec','#e87aae','#b34a7c','#f7b4d2'],['#faf2cc','#e3c02e','#927808','#f2dc78'],['#d8f3ef','#3fb8ab','#1f8076','#96e2d9'],['#fadcd8','#e05448','#a82c22','#f7a69e'],['#f6f4ec','#e8e4d6','#8a8672','#ffffff'],['#e2e2e2','#5a5f66','#2c3036','#c3c8cf']];
// 名字只留文字和數字，拿來顯示才安全
export const clean=s=>String(s??'').normalize('NFKC').replace(/[^\p{L}\p{N}_]/gu,'').slice(0,10);
export const myName=()=>{let n=Cl.me()?.name;if(!n)try{n=localStorage.getItem('qyfx-nm')}catch{}return clean(n)};
export const setName=s=>{try{localStorage.setItem('qyfx-nm',clean(s))}catch{}};
let suit=[];G.hooks.suit=()=>{suit=[];for(const M of G.mates)if(M.lk){M.eqK=null;setEq(M,M.eqc,M.lk)}else dressUp(M.k,M.no)};function dressUp(k,no){if(!suit[no]){const b=A.chars.geo.hero,h=suit[no]=new T.BufferGeometry();for(const a in b.attributes)h.setAttribute(a,b.attributes[a]);h.setIndex(b.index);const s=b.attributes.acol.array,d=new Uint8Array(s),c=new T.Color(),q={};for(let i=0;i<d.length;i+=4){c.setRGB(d[i]/255,d[i+1]/255,d[i+2]/255,'srgb-linear').getHSL(q,'srgb-linear');const skin=q.h>.02&&q.h<.095&&q.s>.2&&q.l>.22;if(skin||q.l<.012)continue;c.setHSL(HUE[no],Math.min(SAT[no][1],Math.max(q.s*.9,SAT[no][0])),Math.min(LCAP[no],q.l*LUM[no]),'srgb-linear');d[i]=c.r*255;d[i+1]=c.g*255;d[i+2]=c.b*255}h.setAttribute('acol',new T.BufferAttribute(d,4,true));h.boundingSphere=b.boundingSphere;h.boundingBox=b.boundingBox;h.userData={...b.userData,hd:{o:'hero',z:0,who:['m05','m11','f01','m12','f08','m09','f13','m20','f12','m07'][no]}}}k.mesh.geometry=suit[no]}
class Mate extends Player{constructor(id,no,l,nm){super();this.name=clean(nm);this.no=no;this.id=id;this.no=no;this.l=l;[this.c0,this.c1,this.c2,this.c3]=COL[no];this.nt=no*.2;this.mt=1;this.on=false;this.wn=null;this.hid=false;this.tr=new Track(4);this.lo=this.up='Idle_Loop';this.ts=1;this.hp=this.mx=100;this.fl=false;this.sl=false;this.away=false;this.drives=false;this.open=null;this.dr=false;this.x=G.P.x;this.z=G.P.z;dressUp(this.k,no);X.scene.add(this.root);this.root.visible=false}
 get nm(){return this.name||(G.mates.length>1?NM[this.no]:'隊友')}
 get far(){return dP(this.x,this.z)}
 wep(){if(!this.wn)return null;if(this.wn!==this.wn_){this.wn_=this.wn;const[a,b]=this.wn.split('|');this.we=WEAPONS[a]?{id:a,m:b||''}:null}return this.we}
 hurt(){}die(){}
 update(dt){const m=this.wm;if(this.car){this.x=this.car.x;this.z=this.car.z}else{const q=this.tr.at(this.l.view(),MB);if(q){this.x=q[0];this.z=q[1];this.ry=q[2];this.y=q[3]}}const vis=this.on&&!this.car;this.root.visible=vis;if(m)m.visible=vis;if(!vis){if(this.on&&this.car?.d.boat&&this.far<90)G.hooks.deck(this,dt);this.setW();if(this.wm)this.wm.visible=false;return}
  if(this.one){this.one.t-=dt;if(this.one.t<=0&&!this.dead)this.one=null}if(!this.dead){const o=this.one;if(!o)this.play(this.lo,this.up,this.ts);else if(!o.lo){const sv=this.cur.up;this.play2(this.lo,this.ts);this.cur.up=sv}}
  this.recoil*=Math.exp(-dt*16);this.blm*=Math.exp(-dt*2);this.pmTick(dt);this.relTick(dt);if(this.far>70){this.root.visible=false;if(m)m.visible=false;return}{const ex=this.x-(this.ox??this.x),ez=this.z-(this.oz??this.z),h=Math.max(dt,.004),q=Math.min(1,dt*9),j=Math.hypot(ex,ez)>2;this.vx+=((j?0:ex/h)-this.vx)*q;this.vz+=((j?0:ez/h)-this.vz)*q;this.ox=this.x;this.oz=this.z}this.rig.pre();this.k.mixer.update(dt);this.rig.post();{const w=this.weapon(),mv=Math.hypot(this.vx,this.vz);let b=null,bd=this.dr?14:9;for(const z of G.Z)if(!z.dead){const d=Math.hypot(z.x-this.x,z.z-this.z);if(d<bd){bd=d;b=z}}body(this,dt,{mv,vx:this.vx,vz:this.vz,drawn:this.dr&&w.t=='gun',back:this.ts<0,aim:b?{x:b.x,z:b.z,y:b.down>0?.3:1.25}:null,hp:this.hp/Math.max(1,this.mx),st:.8,limp:this.hp<this.mx*.25?.4:0,run:this.run,still:!this.dr&&(this.hid||this.one?.lo)||this.dead})}this.root.position.set(this.x,(bldAt(this.x,this.z)?.05:.01+G.gy(this.x,this.z))+(this.y||0),this.z);this.root.rotation.y=this.ry;this.root.updateMatrixWorld(true);if(this.rd!=null&&!this.dead)G.hooks.ridep(this.k.B,this.ry);const w=this.weapon();this.pose(this.dr,w.t=='gun',w)}
 bye(){this.on=false;this.root.removeFromParent();this.wm?.removeFromParent();if(this.lamp){const i=G.lamps.indexOf(this.lamp);if(i>=0)G.lamps.splice(i,1)}}}

// ---- 世界差異：每次掃一小塊，和上次同步的樣子比，不同就送
const row=b=>{const r=g.buildRow(b);r.lit=b.lit>0?1:0;return r};
const W_=['diff','phase','day','rain','gridD','gridH','watD','pw','evac','fogS','fogE','stE','gridB','lq','la','lh','ldg','lr','fe','ff'];
const SEC={cont:()=>G.S.cont,ops:()=>G.S.ops,gone:()=>G.S.gone,fen:()=>G.S.fen,px:()=>G.S.px||(G.S.px={}),off:()=>G.S.off,hs:()=>G.S.hs||(G.S.hs={}),sr:()=>G.S.sr,sw:()=>G.S.sw||(G.S.sw={}),hm:()=>G.S.hm||(G.S.hm={}),rg:()=>G.S.rg,al:()=>G.S.al||(G.S.al={}),fam:()=>G.S.fam||(G.S.fam={}),fz:()=>G.S.fz||(G.S.fz={}),cars:()=>G.S.cars,
 build:()=>Object.fromEntries(G.B.map(b=>[b.id,row(b)])),
 flags:()=>{const o={};for(const k in G.S.flags)if(!g.PFL.has(k))o[k]=G.S.flags[k];return o},
 w:()=>{const o={};for(const k of W_)o[k]=k=='pw'?Math.round(G.S.pw):G.S[k];return o},j:()=>({log:G.S.log,hordes:G.S.hordes,mk:G.S.mk,fr:G.S.fr,fq:G.S.fq,fl:G.S.fl,dog:G.S.dog||0,bc:G.S.bc||[],rv:G.S.rv||0,rv1:G.S.rv1||0,rv2:G.S.rv2||0,rv3:G.S.rv3||0,rv4:G.S.rv4||0,rv5:G.S.rv5||0,rv6:G.S.rv6||0,cps:G.S.cps||0,v7:G.S.v7||0})};
const SK=['cont','ops','w','cont','build','flags','cont','ops','cont','cars','cont','gone','px','j','cont','fen','off','hs','rg','sr','sw','hm','al','fam','fz','j'];
const QK=['r_bat','r_board','r_ant','disc1','disc2','disc3','c4','keyc','can','canred','mre','ramen','potato','flour','jam','pickle','water','soda','hammer','nails','wood'];
function share(){const S=G.S,q={};for(const k of QK)if(S.inv[k]>0)q[k]=S.inv[k];const j=JSON.stringify(q);if(j!==N.qj){N.qj=j;G.ev({e:'qi',d:q})}const eq=eqCode(Lk.shown(S.eq)),lk=Lk.mine();if(eq+'|'+lk!==N.eqj){N.eqj=eq+'|'+lk;G.ev({e:'eq',q:eq,l:lk})}const w=S.way&&!S.way.auto?[S.way.x,S.way.z]:0,v=JSON.stringify(w);if(v!==N.wj){if(w||N.wj)G.ev({e:'wy',a:w});N.wj=v}}
let si=0;
const base=l=>{N.qj=N.wj=N.eqj=null;l.SH={};l.CH={};l.RE={};for(const s in SEC){const o=SEC[s](),h=l.SH[s]=new Map();for(const k in o)h.set(k,JSON.stringify(o[k]))}};
// 先找出這一區變了哪些，再看每位隊友缺哪些。十個人也只整理一次
function scan(){const s=SK[si++%SK.length];if(s=='cont'&&!N.host)return pick();const o=SEC[s](),B=N.GH[s]||(N.GH[s]=new Map()),ch=[];let n=0;for(const k in o){const j=JSON.stringify(o[k]);n++;if(B.get(k)!==j){B.set(k,j);ch.push(k)}}if(B.size>n)for(const k of B.keys())if(!(k in o)){B.delete(k);ch.push(k)}
 for(const l of N.links)if(l.rdy){if(s=='cont'){tell(l,ch,B);continue}const r=l.RE[s];if(ch.length||r?.size)diff(l,s,r?.size?new Set([...ch,...r]):ch,B);if(r)r.clear()}}
// 房主收到一位隊友的改動後，其他人的紀錄還是舊的，下一次掃描就會送過去
// ---- 櫃子、地上的東西。房主那份是總帳。隊友先在自己畫面上拿放，同時把「多了什麼、少了什麼」編號送給房主（kp）；
// 房主照順序記進總帳，再把整份內容和「記到第幾號」送回來（ks）。隊友看到的 = 總帳 + 還沒被記到的那些。
// 每一號只會記一次，斷線重連也會從沒記到的那一號接著送，所以不會少、也不會重複
const sub_=(a,b)=>{const o={};for(const i in a){const n=a[i]-(b[i]||0);if(n)o[i]=n}for(const i in b)if(!(i in a)&&b[i])o[i]=-b[i];return o};
const add_=(a,d)=>{const lack={};for(const i in d){const n=(a[i]||0)+d[i];if(n>0)a[i]=n;else{if(n<0)lack[i]=-n;delete a[i]}}return lack};
const any=o=>{for(const i in o)return true;return false};
const pile=k=>/^d\d+$/.test(k),dropOf=k=>G.S.drops.find(d=>'d'+d.id===k);
// 把一筆拿放算到內容上。e.v 是第一次打開時的整份，e.d 是增減量。回傳新的內容和扣不到的部分
function calc(t,e,k){const f=TN.fur.get(k);let lack=null;if(e.v){O.clean(e.v);if(!t)t={...e.v};else if(f)add_(t,sub_(e.v,O.fresh(f)));else if(pile(k))add_(t,e.v);else/* 兩邊同時打開同一個箱子：取多的那份 */for(const i in e.v)if(!(t[i]>=e.v[i]))t[i]=e.v[i]}else{if(!t)t=f&&!e.x?O.fresh(f):{};lack=add_(t,e.d)}return[t,lack]}
// 內容換成 t。沿用同一個物件，正在翻的人才不會拿到舊的那份
function put_(k,t,at){const S=G.S,c=S.cont[k],op=ui().openId()===k,f=TN.fur.get(k);if(pile(k)&&t&&!any(t)&&!op)t=null;if(!t&&op)t={};
 const was=c?JSON.stringify(c):'';if(!t)delete S.cont[k];else if(c){for(const i in c)if(!(i in t))delete c[i];Object.assign(c,t)}else S.cont[k]=t;
 if(pile(k)){const d=dropOf(k);if(t&&!d)g.reDrop(k.slice(1),at||undefined);else if(!t&&d)g.killDrop(d)}
 if(was!==(t?JSON.stringify(S.cont[k]):'')){if(f){f._g=null;dirty(f.b)}G.src=null;if(op)ui().re()}}
const posOf=k=>{const d=dropOf(k);return d?[d.x,d.z]:g.dropPos(k.slice(1))};
// 隊友：找出自己拿放了什麼，編號送出去
function pick(ks,mute){const S=G.S,B=N.GH.cont||(N.GH.cont=new Map()),L_=[];const one=k=>{const c=S.cont[k],j=c?JSON.stringify(c):undefined,o=B.get(k);if(j===o)return;if(j===undefined)B.delete(k);else B.set(k,j);const kn=N.tr.has(k)||N.pq.some(q=>q.L.some(e=>e.k===k)),e={k};if(!kn&&c){if(pile(k)&&!any(c))return;e.v={...c}}else{e.d=sub_(c||{},o?JSON.parse(o):{});if(!c)e.x=1;if(!any(e.d)&&(c||pile(k)||!o))return}if(pile(k))e.p=posOf(k);else if(!c)e.p=[f2(G.P.x),f2(G.P.z)];L_.push(e)};
 if(ks)for(const k of ks)one(k);else{for(const k in S.cont)one(k);for(const k of[...B.keys()])if(!(k in S.cont))one(k)}
 if(!L_.length)return;/* 食材的期限要先送，房主記帳時才接得上 */if(!N.host)Fz.rec();const q={n:++N.opn,L:L_};N.pq.push(q);N.mt=Math.min(N.mt||6,.12);/* 身上的東西也跟著記，兩邊才對得起來 */if(!mute)N.link.send({e:'kp',o:N.oid,n:q.n,L:L_})}
// 房主：記帳
function book(m,l){l.oid=m.o;l.ak=1;const last=N.seen.get(m.o)||0;if(m.n<=last)return;N.seen.set(m.o,m.n);const S=G.S,RE=l.RE.cont||(l.RE.cont=new Set());for(const e of m.L)try{const k=e.k,c=S.cont[k]?{...S.cont[k]}:null,[t,lack]=calc(c,e,k);if(lack&&any(lack))Wh.owe(k,lack);let r=t;if(e.x&&!pile(k)){/* 櫃子被拆掉了：剛好有別人放進去的東西，留在地上 */if(any(t)&&e.p)g.dropAt(e.p[0],e.p[1],t);r=null}put_(k,r,e.p);RE.add(k)}catch(x){console.error('kp',e.k,x)}ui().hud()}
function tell(l,ks,B){const h=l.SH.cont,L_=[];let n=0;const go=()=>{l.send({e:'ks',a:N.seen.get(l.oid)||0,L:L_.splice(0)});n=0;l.ak=0};const RE=l.RE.cont;for(const k of new Set([...ks,...(RE||[])])){const j=B.get(k);if(h.get(k)===j&&!RE?.has(k))continue;if(j===undefined)h.delete(k);else h.set(k,j);const e=[k,j===undefined?null:JSON.parse(j)];if(pile(k)&&e[1])e.push(posOf(k));L_.push(e);n+=(j?.length||4)+24;if(n>5000)go()}RE?.clear();if(L_.length||l.ak)go()}
// 隊友：收到總帳
function truth(m){pick(m.L.map(e=>e[0]));N.pq=N.pq.filter(q=>q.n>m.a);const B=N.GH.cont;for(const[k,v,at]of m.L)try{if(v)N.tr.set(k,1);else N.tr.delete(k);let t=v;for(const q of N.pq)for(const e of q.L)if(e.k===k){t=calc(t,e,k)[0];if(e.x)t=null}put_(k,t,at||undefined);const c=G.S.cont[k];if(c)B.set(k,JSON.stringify(c));else B.delete(k)}catch(x){console.error('ks',k,x)}ui().hud()}
function diff(l,s,ks,B){const h=l.SH[s],CH=l.CH,out=[];for(const k of ks){if(HO(s,k)&&!N.host)continue;/* 事件留下的東西只由房主送出 */const j=B.get(k);if(j===undefined){if(h.has(k)){h.delete(k);CH[s+k]=now();out.push([s,k,'null'])}}else if(h.get(k)!==j){h.set(k,j);CH[s+k]=now();out.push([s,k,j])}}
 let b=[],n=0;const go=()=>{if(b.length)l.send({e:'w',d:b});b=[];n=0};for(const[s,k,j]of out){b.push([s,k,JSON.parse(j)]);n+=j.length+20;if(n>5000)go()}go()}
// 只由房主決定的東西：事件標記、住在家裡的人
const HO=(s,k)=>s=='fam'||s=='fz'||s=='j'&&/^(mk|fr|fq|fl|dog|bc|rv|v7)$/.test(k);
let opv=0,opm=null,prm=null,fem=null;
const AP={
 ops(k,v){if(!opm||opv!==TN.sv){opv=TN.sv;opm=new Map();for(const b of[...TN.blds,...TN.flr.map(f=>f.b)])for(const o of b.ops)opm.set(o.id,o)}const o=opm.get(k);if(!o||!v)return;const was=[o.hp,o.open,o.glass,o.gone,o.lvl];G.S.ops[k]=v;o.lvl=v[1];o.open=!!v[2];o.lock=!!v[3];o.curt=!!v[4];o.glass=!!v[5];o.gone=!!v[6];o.hp=v[0];const near=Math.hypot(o.x-G.P.x,o.z-G.P.z)<40;O.syncOp(o,false);if(!near)return;
  if(o.k=='win'&&was[2]&&!o.glass||!was[3]&&o.gone){sfx(o.k=='win'?'glass1':o.steel||o.gar?'metal1':'wood1',1,.9,o.x,o.z);O.shards(o);if(o.b.own&&o.hp<=0){G.say(`${o.name}被攻破了！`,1);X.shake=.3}}else if(o.hp<was[0]-1&&o.lvl==was[4]){o.shk=.15;sfx(o.k=='win'&&!o.lvl?'glass2':o.steel||o.gar||o.lvl>2?'metal2':'wood'+(1+(Math.random()*3|0)),.5,rn(.85,1.1),o.x,o.z)}else if(o.lvl>was[4])sfx('build',.6,1,o.x,o.z);else if(o.open!==was[1])sfx(o.gar?'metal1':o.open?'door1':'door2',.5,1,o.x,o.z)},
 gone(k,v){const f=TN.fur.get(k);if(v&&f&&!f.gone)O.dropFur(f);if(v)G.S.gone[k]=v},
 fen(k,v){if(!fem)fem=new Map(TN.fences.map(f=>[String(f.id),f]));const f=fem.get(String(k));if(v&&f&&!f.dead)O.breakFence(f,Math.hypot(f.x-G.P.x,f.z-G.P.z)>40);G.S.fen[k]=v},
 px(k,v){if(!prm)prm=new Map(TN.props.filter(p=>p.soft).map(p=>[String(p.i),p]));const p=prm.get(String(k));if(v&&p&&!p.dead){Gd.unsolid(p.soft);p.dead=true;if(p.mesh){p.mesh.visible=false;X.shd()}}if(v&&k[0]=='c')Farm.synced(k);(G.S.px||(G.S.px={}))[k]=v},
 off(k,v){G.S.off[k]=v;G.ltT=0},
 hs(k,v){if(v)(G.S.hs||(G.S.hs={}))[k]=v|(G.S.hs[k]||0)},
 sw(k,v){const a=G.S.sw||(G.S.sw={});if(v)a[k]=v;else delete a[k]},
 hm(k,v){Rb.recv(k,v)},
 sr(k,v){if(v)G.S.sr[k]=v;else delete G.S.sr[k]},
 rg(k,v){if(v)G.S.rg[k]=v;else delete G.S.rg[k];const f=TN.fur.get(k);if(f){f._g=null;if(v>=1)dirty(f.b)}},
 fam(k,v){const a=G.S.fam||(G.S.fam={});if(v)a[k]=v;else delete a[k]},
 fz(k,v){const a=G.S.fz||(G.S.fz={});if(v)a[k]=v;else delete a[k]},
 al(k,v){const a=G.S.al||(G.S.al={});if(v)a[k]=v;else delete a[k];Lv.sync()},
 cars(k,v){if(!v)return;G.S.cars[k]=v;C.applyCar(k,v)},
 flags(k,v){G.S.flags[k]=v;if(k=='gate'&&v&&!TN.gate.open)O.openGate()},
 w(k,v){const S=G.S;if(k=='phase'){if(S.phase=='prep'&&v!='prep')g.outbreak();return}if(k=='diff'){if(S.diff!==v){S.diff=v;for(const f of TN.fur.values())f._g=null;ui().toast('房主把難度改了')}return}if(k=='day'){const q=v>S.day&&S.day>0;if(q)g.spoil(true);S.day=v;if(q)Nw.morning();return}S[k]=v},
 j(k,v){if(k=='dog'||/^rv\d?$/.test(k))G.S[k]=v||null;else if(v)G.S[k]=v},
 build(k,v){const S=G.S;let b=G.B.find(b=>String(b.id)===k);if(!v){if(b)O.rmBuild(b);return}if(!b){const n={...v,lit:v.lit?150:0};S.build.push(n);O.spawnBuild(n);if(Math.hypot(v.x-G.P.x,v.z-G.P.z)<30){sfx(v.t=='fur'?'drop':'build',.7,1,v.x,v.z);fx.dust(v.x,v.z,4)}return}
  const was=b.hp;if(v.lv!=b.lv){b.lv=v.lv;b.max=b.d.hp*(1+.5*((b.lv||1)-1))}b.hp=v.hp;b.wtr=v.wtr;b.og=v.og;b.gp=v.gp;b.fn=v.fn;b.dr=v.dr;b.fz=v.fz;b.an=v.an;b.fd=v.fd;b.wt=v.wt;b.pr=v.pr;b.mn=v.mn;b.bd=v.bd;b.ex=v.ex;b.us=v.us;b.fu=v.fu>0?Math.max(v.fu,Math.min(b.fu||0,v.fu)):0;if(b.crop!=v.crop||b.grow!=v.grow||b.wet!=v.wet||b.bg!=v.bg){b.crop=v.crop;b.grow=v.grow;b.wet=v.wet;b.bg=v.bg;if(b.pl)O.cropShow(b)}if(v.lit&&!(b.lit>0))b.lit=150;if(!v.lit&&b.lit>3)b.lit=0;if(b.hp<=0&&was>0)O.wreck(b,true);else if(b.hp>0&&was<=0){b.g.rotation.z=0;b.g.position.y=0;b.g.scale.y=1;if(b.c)b.c.off=false;for(const i of b.cl||[])Gd.setBrk(i,b);G.navT=0}else if(b.hp<was-1){b.shk=.15;sfx('wood2',.4,rn(.85,1.1),b.x,b.z)}}};
function applyW(L_,l){const SH=l.SH,CH=l.CH;for(const[s,k,v]of L_){if(!AP[s]||HO(s,k)&&N.host)continue;const j=JSON.stringify(v),h=SH[s];if(h.get(k)===j)continue;
  // 兩邊同時改同一個東西：以房主為準，叫對方改回來
  const cur=SEC[s]()[k];if(N.host&&cur!==undefined&&now()-(CH[s+k]||-1e9)<900&&JSON.stringify(cur)!==j){l.send({e:'w',d:[[s,k,JSON.parse(JSON.stringify(cur))]]});continue}
  try{AP[s](k,v)}catch(e){console.error('sync',s,k,e)}const a=SEC[s]()[k];if(a===undefined)h.delete(k);else h.set(k,JSON.stringify(a));if(s=='w'||s=='flags')h.set(k,j);/* 收到的和實際套用的不同，下次掃描再對一次 */if((a===undefined?undefined:JSON.stringify(a))!==h.get(k))(l.RE[s]||(l.RE[s]=new Set())).add(k)}
 ui().hud()}

// ---- 每次送出的狀態
function myState(){const P=G.P,S=G.S,c=P.car,o={p:[f2(P.x),f2(P.z),f2(P.ry),f2(P.y+(S.rd?G.hooks.rideY():P.sit?(P.sit.y||0)*(P.sit.t||0):0))],h:[Math.round(S.hp),Math.round(g.maxHp())],w:P.wcode(),f:(P.dead?1:0)|(P.crouch?2:0)|(P.run?4:0)|(P.drawn?8:0)|(X.flash.on&&!c?16:0)|(G.sleep?32:0)|(P.busy||P.sit||G.carry?64:0)|(eqv('vis')<1?128:0)};
 const nm=s=>P.cur[s]?.n?.replace(/\|(lo|up)$/,'');const a=nm('lo'),b=nm('up');if(a&&!a.endsWith('!'))N.la=a;if(b&&!b.endsWith('!'))N.lb=b;o.a=[N.la||'Idle_Loop',N.lb||N.la||'Idle_Loop',f2(P.cur.lo?.a.timeScale??1)];
 if(S.ld)o.ld=S.ld.slice(0,2);if(S.rd)o.rd=S.rd[0];if(S.zl)o.zl=S.zl;if(c)o.c=c===G.drv?[c.id,1,f2(c.x),f2(c.z),Math.round(c.r*1000)/1000,f2(c.vx),f2(c.vz),f2(c.fuel),Math.round(c.hp),(c.on?1:0)|(c.lights?2:0)|(c.brl?4:0),c.glass]:[c.id,0];
 const id=ui().openId();if(id)o.o=id;if(N.nq.length){o.n=N.nq.splice(0,8)}
 return o}
// 房主轉送另一位隊友的狀態：位置用房主這邊已經補間好的
const relay=M=>{const r=M.raw,k=M.car,c=r.c&&k?(r.c[1]?[k.id,1,f2(k.x),f2(k.z),Math.round(k.r*1000)/1000,...r.c.slice(5)]:[k.id,0]):undefined;return{i:M.id,p:[f2(M.x),f2(M.z),f2(M.ry),f2(M.y||0)],h:r.h,w:r.w,f:r.f,a:r.a,c,o:r.o,ld:r.ld,rd:r.rd,zl:r.zl}};
// 遠的隊友一秒送一次就好，遠的殭屍隔一次送一次
function hostState(o,l){const S=G.S,M=l.mate,hz=l.hz,q=l.qn=(l.qn||0)+1,ev=Math.round(hz),u=G.mates.filter(m=>m!==M&&m.on&&m.raw&&(Math.hypot(m.x-M.x,m.z-M.z)<72||(q+m.no)%ev==0||m.dead!==m['s'+M.no]&&((m['s'+M.no]=m.dead),true)));if(u.length)o.u=u.map(relay);o.m=f2(S.min);if(N.zz)o.zz=N.zz;if(N.hd)o.hd=1;const sl=N.sl;if(sl&&sl[0])o.sl=sl;const R=M.car?66:54,half=hz>=5&&G.mates.length>2,z_=o.z=[];/* 他在樓上：樓下附近的也要傳給他看 */const Mg=M.z>1278&&M.z<4e3?G.hooks.gz(M.x,M.z):null;for(const z of G.Z){if(z.dead||z.t.hu)continue;const d=Math.hypot(z.x-M.x,z.z-(Mg!=null&&z.z<600?Mg:M.z)),e_=M.ey&&M.ey.t>G.tick-120&&Math.hypot(z.x-M.ey.x,z.z-M.ey.z)<34;if(!e_&&(d>R||half&&d>34&&(z.id+q)%2))continue;z_.push(z.id,Math.round(z.x*20),Math.round(z.z*20),Math.round(z.ry*30),z.ac+z.mode*8+(z.hunt?32:0)+(z.bu>0?64:0)+(z.ble>0?128:0),TY.indexOf(z.type)*64+Math.max(0,VL.indexOf(z.v)),Math.round(z.s*100),Math.max(1,Math.round(z.hp/z.max*100)))}
 if(Fk.V.size)o.fk=Fk.rows(M);if(Dg.live())o.dg=Dg.row();{const q=Rv.rows(M);if(q)o.rv=q}if(l.fx?.length)o.x=l.fx.splice(0,30);o.k=G.atk?[G.atk.n,G.atk.tot,G.atk.h.n]:0;o.e=G.evac?[f2(G.evac.t),G.evac.st]:0;if(S.phase=='prep'){const t=o.t=[];for(const c of G.cars)if(c.ai&&Math.hypot(c.x-M.x,c.z-M.z)<88)t.push([c.id,c.m,c.ti,f2(c.x),f2(c.z),f2(c.r)])}}
// 睡覺快轉：三個人以內要全部睡下；人多時過半就快轉，但是醒著的人旁邊不能有殭屍在追
function sleepy(){const L=people(),n=L.length,z=L.filter(p=>p===G.P?G.sleep:p.sl).length;N.sl=n>3?[z,n]:null;if(!z)return 0;if(n<4)return z==n?1:0;if(z*2<=n)return 0;return L.every(p=>(p===G.P?G.sleep:p.sl)||!p.dead&&!G.Z.some(q=>!q.dead&&q.mode==2&&Math.hypot(q.x-p.x,q.z-p.z)<20))?1:0}
const bothSleep=()=>!!N?.zz;

// ---- 收到對方的狀態
function onState(s,t,l){if(!G.S||G.title||!l.rdy)return;const M=N.host?l.mate:G.mates.find(m=>!m.no);if(!M)return;show(M,s,t,l);if(!N.host){for(const u of s.u||[]){const m=G.mates.find(m=>m.id===u.i);if(m)show(m,u,t,l)}Fk.recvRows(s.fk||(Fk.V.size?[]:null),t);Dg.recvRow(s.dg,t);Rv.recvRows(s.rv,t);guestState(s,t)}}
function show(M,s,t,l){const f=s.f;M.raw=s;if(!M.on){M.on=true;N.on=true;chip();if(!N.host&&!N.met)ui().toast('已經和隊友會合');else if(!M.q)ui().toast(M.nm+'進來了');N.met=1}M.tr.push(t,s.p);
 const dead=!!(f&1);if(dead&&!M.dead){M.dead=true;M.once('Death01',2.2,true);ui().toast(M.nm+'倒下了！靠過去把他扶起來',1);sfx('sting',.7)}else if(!dead&&M.dead){M.dead=false;M.one=null}
 M.crouch=!!(f&2);M.run=!!(f&4);M.dr=!!(f&8);M.fl=!!(f&16);const sl=!!(f&32);if(sl!==M.sl){M.sl=sl;if(!G.sleep&&sl&&G.mates.length<9)ui().toast(M.nm+(G.mates.length>2?'睡了。超過一半的人睡下，時間就會快轉':G.mates.length>1?'睡了。大家都睡下，時間就會快轉':'睡了。你也去睡，時間就會快轉'))}M.hid=!!(f&64);M.vis=f&128?.68:1;M.hp=s.h[0];M.mx=s.h[1];M.wn=s.w||null;if(A.clips[s.a[0]])M.lo=s.a[0];if(A.clips[s.a[1]])M.up=s.a[1];M.ts=s.a[2];M.open=s.o||null;M.ld=s.ld||null;M.rd=s.rd??null;M.zl=s.zl||null;
 // 車子
 const c=s.c;if(c){const k=C.byId(c[0]);if(k&&k!==G.drv){if(c[1]){if(k.rem!==2||k.dm!==M){C.park(k,false);k.rem=2;k.mv=0;k.ct=new Track(3);k.lnk=l;k.dm=M}k.ct.push(t,[c[2],c[3],c[4]]);k.vx=c[5];k.vz=c[6];k.v=Math.hypot(c[5],c[6]);k.fuel=c[7];k.hp=c[8];k.on=!!(c[9]&1);k.lights=!!(c[9]&2);k.brl=!!(c[9]&4);k.glass=c[10]}if(M.car&&M.car!==k)offCar(M);M.car=k;M.drives=!!c[1]}else if(k){M.car=k;M.drives=false}}else if(M.car){offCar(M);M.car=null;M.drives=false}
 if(s.n&&N.host)for(const q of s.n)L.noise(q[0],q[1],q[2],q[3])}
function offCar(M){const k=M.car;if(!k||k.rem!==2||k.dm!==M)return;k.dm=null;const l=k.ct?.b.at(-1);if(l){[k.x,k.z,k.r]=l[1]}k.rem=0;k.vx=k.vz=k.v=0;k.on=k.lights=k.brl=false;C.park(k,true);C.place(k);if(k.pend){const a=k.pend;k.pend=null;C.applyCar(k.id,a)}}
function guestState(s,t){const S=G.S;N.tm={m:s.m,at:now(),r:s.zz?95:s.hd?0:1};N.hd=!!s.hd;if(N.zz!==(s.zz||0)||String(N.sl||'')!==String(s.sl||'')){N.zz=s.zz||0;N.sl=s.sl||null;if(G.sleep)ui().fade(true,N.zz?'睡覺中…':wtx())}const z_=s.z||[];let made=0;for(let i=0;i<z_.length;i+=8){const id=z_[i];if(!id||N.gone.has(id))continue;let z=N.zm.get(id);const x=z_[i+1]/20,y=z_[i+2]/20,r=z_[i+3]/30,cd=z_[i+4];if(!z||z.id!==id){if(made++>7)continue;const tv=z_[i+5];z=Zombie.get(TY[tv>>6]||'walker',x,y,{id,v:VL[tv&63],s:z_[i+6]/100});z.nb=new Track(3);z.ry=r;z.max=100;if(z.t.boss)G.boss=z;G.Z.push(z);N.zm.set(id,z)}
  if(z.dead)continue;z.nb.push(t,[x,y,r]);z.ac=cd&7;z.mode=cd>>3&3;z.hunt=!!(cd&32);if(cd&64)z.bu=.5;if(cd&128)z.ble=.5;z.hp=z_[i+7]*z.max/100;z.seen=N.at}
 if(s.x)for(const[id,c]of s.x){const z=N.zm.get(id);if(z&&z.id===id&&!z.dead){z.m.userData.flash.value=c?.9:.5;fx.blood(z.x,1.15*z.s,z.z,rn(-.5,.5),rn(-.5,.5),c?6:3)}}
 if(s.k){if(!G.atk){G.atk={h:{n:s.k[2]},t:0};music('m_night')}G.atk.n=s.k[0];G.atk.tot=s.k[1]}else if(G.atk)G.atk=null;
 if(s.e){if(!G.evac)G.evac={t:s.e[0],st:0};if(Math.abs(G.evac.t-s.e[0])>.6)G.evac.t=s.e[0]}else if(G.evac){G.evac.h?.removeFromParent();if(G.evac.l){const i=G.lamps.indexOf(G.evac.l);if(i>=0)G.lamps.splice(i,1)}G.evac=null}
 if(s.t)for(const[id,m,ti,x,z,r]of s.t){let c=C.byId(id);if(!c){c=C.ghostCar(id,m,ti,x,z,r);c.ct=new Track(3)}if(c.rem===1){c.ct.push(t,[x,z,r]);c.seen=N.at}}}

// ---- 事件
export const SAY=['來我這裡','小心，有殭屍','救我！','我去搜這裡','上車，走了','等我一下','好','謝謝'];
let sT=0;export function say(i){if(!N?.on||now()-sT<700)return;sT=now();const P=G.P;P.say={t:SAY[i],u:now()+4200};G.ev({e:'q',i,x:f2(P.x),z:f2(P.z)});sfx('click',.6)}
// 隊友身上的任務物品數量。near：要他人在附近才算
export const mq=(k,near)=>{let n=0;for(const M of G.mates)if(M.on&&!(near&&Math.hypot(M.x-G.P.x,M.z-G.P.z)>near))n+=M.qi?.[k]||0;return n};
export const wtx=()=>N?.sl?`${N.sl[0]}/${N.sl[1]} 個人睡了，過半就會快轉…`:G.mates.length>1?'等大家都睡下，時間就會快轉…':'等隊友也睡下，時間就會快轉…';
const pay=(k,n)=>{for(const M of[...mates()].sort((a,b)=>Math.hypot(a.x-G.P.x,a.z-G.P.z)-Math.hypot(b.x-G.P.x,b.z-G.P.z))){const q=Math.min(n,M.qi?.[k]||0);if(q>0){G.ev({e:'tk',to:M.id,d:{[k]:q}});n-=q}}};
// 這些事其他隊友也要知道，房主會轉過去。NEAR 只給附近的人
const NEAR=new Set(['fr','an']);const nr=(l,x,z,r=62)=>!l.mate?.on||Math.hypot(l.mate.x-x,l.mate.z-z)<r;
const setEq=(M,q,l)=>{M.eqc=String(q||'');M.lk=Lk.clean(l);const o=M.mt;M.mt=M.lk?0:1;if(M.mt&&!o)dressUp(M.k,M.no);wear(M,Object.fromEntries(M.eqc.split('.').filter(k=>D.ITEMS[k]?.slot).map(k=>[D.ITEMS[k].slot,k])));M.root.scale.setScalar(Lk.tall(M.lk))};
const FW=new Set(['y7','say','eq','bx','mg','sn','fz','q','qi','wy','an','fr','th','bm','bn','hn','ct','win','goon','fi','sr','cr']);
const EV={
 q(m,M){const t=SAY[m.i];if(!t||!M)return;M.say={t,u:now()+4800};const d=Math.hypot(m.x-G.P.x,m.z-G.P.z);sfx('radio',.6);if(d>11)ui().toast(M.nm+'：'+t,m.i==2);if(m.i<3)G.ping={x:m.x,z:m.z,u:now()+(m.i==1?9000:22000),c:m.i==1?'#ff6a4a':M.c1,d:m.i!=1}},
 qi(m,M){if(M)M.qi=m.d;ui().hud()},eq(m,M){if(M)setEq(M,m.q,m.l)},
 wy(m,M){if(!M)return;M.way=m.a?{x:m.a[0],z:m.a[1]}:null;if(m.a)ui().toast(M.nm+'在地圖上標了一個地點')},
 tk(m){const S=G.S;for(const k in m.d){S.inv[k]=(S.inv[k]||0)-m.d[k];if(S.inv[k]<=0)delete S.inv[k]}ui().hud();ui().toast('隊友用掉了你身上的 C4')},
 w(m,M,l){applyW(m.d,l)},kp(m,M,l){if(N.host)book(m,l)},ks(m){if(!N.host)truth(m)},x7(m,M){RX[m.k]?.(m.d,M)},y7(m,M){RX[m.k]?.(m.d,M)},ev(m){Ev.recv(m)},wh(m){Wh.recv(m)},fk(m,M){Fm.recv(m,M)},dg(m,M){Dg.recv(m,M)},dgs(m){Dg.heard(m)},bc(m){Ct.recv(m)},rvl(m,M){Rv.recv(m.d,M)},fs(m){Fk.heard(m)},fi(m,M){Fi.recv(m,M)},
 say(m){ui().toast(m.t,m.b)},ban(m){ui().banner(m.t,m.s,m.r);if(m.r)sfx('siren',.7)},sto(m){ui().story(m.t,m.x)},
 an(m,M){if(M&&m.n[0]=='@'){if(!M.dead)M.startRel(m.n.slice(1),m.d);return}if(M&&A.clips[m.n]&&!M.dead&&!(m.n=='Death01'))M.once(m.n,m.d,m.b);if(M&&/Attack|Hook|Cross|Regular/.test(m.n))sfx('swing1',.4,1,M.x,M.z)},
 fr(m,M){const s=m.w=='sentry'||m.w=='sgt',wp=s?null:String(m.w).split('|'),w=s?{range:16,s:m.w=='sgt'?'g_shotgun':'g_sentry',muz:0,pel:m.w=='sgt'?7:0}:gs(WEAPONS[wp[0]]?{id:wp[0],m:wp[1]||''}:null);if(!w||w.t=='melee')return;const dx=Math.sin(m.r),dz=Math.cos(m.r),mx=m.x+dx*(s?0:.35+w.muz),mz=m.z+dz*(s?0:.35+w.muz),my=s?1.1:m.c?1:1.36;if(w.fl){if(M)Ar.spray(M,w,false,6);return}if(!w.qt)fx.muzzle(mx,my,mz,dx,dz,w.sil?.35:1);if(s)sfx(w.s,.55,rn(.95,1.05),m.x,m.z);else shotSnd(w,rn(.95,1.05),.8,m.x,m.z);if(!s&&M&&!m.n){M.recoil=1;M.blm=Math.min(2,M.blm+(w.rc||.1));M.kk?.hit(0,rn(-1,1),1.3+(w.rc||.1)*6.5);if(w.act){M.pmp=M.pmD=w.act=='bolt'?.62:w.act=='lever'?.48:.4;M.pmk=0}else eject(M,w)}if(w.nade)return;for(let i=0;i<(w.pel||1);i++){const a=m.r+rn(-1,1)*(w.pel?.12:.03),u=Math.sin(a),v=Math.cos(a);let e=Gd.los(m.x,m.z,u,v,w.range,1);for(const z of G.Z){if(z.dead)continue;const rx=z.x-m.x,rz=z.z-m.z,q=rx*u+rz*v;if(q>0&&q<e&&Math.abs(rx*v-rz*u)<z.rad+.1)e=q}if(w.fly)Ar.fly(w.fly,mx,my,mz,m.x+u*e,1.15,m.z+v*e);else fx.tracer(mx,my,mz,m.x+u*e,1.15,m.z+v*e)}},
 bx(m){Bs.recv(m)},shd(m,M){if(G.auth&&m.d){m.d.nm=M?.nm||'隊友';m.d.ow=M?.id;Ec.add(m.d)}},mg(m){Cm.recv(m)},frz(m){if(G.auth)Fz.gift(m.L)},
 fz(m){Kit.freeze(m.x,m.z,3.8,8)},sn(m){if(G.auth)Kit.stun(m.x,m.z,m.r,m.t)},
 th(m){const[x0,z0,tx,tz]=m.a;const o=prop(D.ITEMS[m.id].i);o.position.set(x0,1.5,z0);X.scene.add(o);G.proj.push({m:o,id:m.id,x0,z0,tx,tz,t:0,d:KN.has(m.id)?.08+Math.hypot(tx-x0,tz-z0)*.03:m.h?.16+Math.hypot(tx-x0,tz-z0)*.025:.45+Math.hypot(tx-x0,tz-z0)*.05,h:m.h?.25:undefined,ro:1})},
 bm(m){fx.boom(m.x,m.z,m.r);sfx('boom',.9,1,m.x,m.z);const P=G.P,q=Math.hypot(P.x-m.x,P.z-m.z);X.shake=Math.max(X.shake,.4*(1-Math.min(1,q/30)));if(m.o){if(G.S.ff&&q<m.r*.85)P.hurt(14+34*(1-q/(m.r*.85)),m.x,m.z,'ff')}else if(q<m.r*.6)P.hurt(12,m.x,m.z,'boom')},
 pd(m,M){const P=G.P;if(!G.S?.ff||P.dead||P.car)return;P.hurt(m.d,m.x,m.z,'ff');if(P.dead)G.ev({e:'say',t:`${myName()||'隊友'}被${M?.nm||'隊友'}打倒了`,b:1})},
 bn(m){burn(m.x,m.z,m.r,m.t,1)},
 bi(m){G.hooks.bite(m.d,{x:m.x,z:m.z,t:{boss:m.b,rat:m.r}})},
 cr(m){if(G.ride?.id!==m.c)return;G.P.inv=0;G.P.hurt(m.d*.7,G.P.x,G.P.z,'crash')},
 cs(m){const c=G.drv;if(!c||c.id!==m.c)return;if(m.h<c.hp)c.hp=m.h;if(m.g<c.glass){c.glass=m.g;sfx('glass1',.8);if(!c.glass)G.say('車窗全破了，牠們抓得到你！',1)}X.shake=Math.max(X.shake,.06);sfx('metal2',.5,rn(.8,1.1),c.x,c.z);if(c.hp<=0&&c.on){c.on=false;G.say('車子被打壞了！',1)}},
 hn(m){sfx('horn',.9,m.m>1.5?.7:1,m.x,m.z)},he(m){G.heli={t:34,a:m.a}},
 ct(m,M){G.count=Ac_.CT;G.S.flags.lab6=1;Ac_.armed()},
 win(m){G.win=null;G.count=0;if(m.w=='evac'&&G.evac){G.evac.h?.removeFromParent();const i=G.lamps.indexOf(G.evac.l);if(i>=0)G.lamps.splice(i,1);G.evac=null}rise(true);ui().close();ui().ending(m.w)},goon(){ui().goOn()},
 // 隊友打到殭屍
 zh(m,M){const z=N.byZ(m.i);if(!z||!M)return;z.by=M.id;if(z.mode<2)z.tg=M;z.damage(m.d,m.x,m.z,m.k,m.c);if(!z.dead)z.by=0},
 sh(m){const z=N.byZ(m.i);if(!z)return;const k=z.t.boss?.6:z.t.fat?2:5.2;z.kx+=m.x*k;z.kz+=m.z*k;z.st=Math.max(z.st,.8);z.pend=0;if(m.dn)z.fall()},
 fa(m){N.byZ(m.i)?.fall()},zf(m){N.byZ(m.i)?.afx({s:m.s,l:m.l,b:m.b,k:m.k})},
 nz(m){L.noise(m.a[0],m.a[1],m.a[2],m.a[3])},
 zd(m){N.gone.add(m.i);if(N.gone.size>400)N.gone.delete(N.gone.values().next().value);const z=N.zm.get(m.i);if(!z||z.id!==m.i||z.dead)return;z.loot=m.l;z.down=z.ac==3?1:0;z.vx=z.vz=0;z.kx=m.x*2;z.kz=m.z*2;z.die(m.x,m.z);if(m.b===N.me&&!z.t.rat){G.hooks.nw?.('kill',{z});G.S.kills++;G.M.kills=(G.M.kills||0)+1;G.S.mood=Math.min(100,G.S.mood+.25)}},
 sr(m){const z=N.host?G.Z.find(z=>z.id===m.i):N.zm.get(m.i)||G.Z.find(z=>z.id===m.i);if(z&&z.id===m.i)z.sr=1},
 rv(m,M){rise(false);ui().toast((m.w||(M?M.nm:'隊友'))+'把你扶起來了')},
 me(m,M,l){if(N.host){(G.S.mates||(G.S.mates={}))[l.key||l.peer]=m.d;if(l.mate)m.d.no=l.mate.no}},
 hi(m,_,l){if(!N.host)return;l.rdy=false;if(l.mate)drop(l.mate);const S=G.S,st=S.mates||(S.mates={}),used=n=>G.mates.some(m=>m.no===n);
  // 用帳號認人，換手機進來角色也在。同一個帳號重複進來的那個改用裝置認
  const u=typeof m.u=='string'&&m.u.length<40&&m.u!==Cl.me()?.id&&!N.links.some(o=>o!==l&&o.key===m.u)?m.u:null;l.key=u||l.peer;if(u&&!st[u]&&st[l.peer]){st[u]=st[l.peer];delete st[l.peer]}
  const no0=st[l.key]?.no,no=no0&&!used(no0)?no0:[1,2,3,4,5,6,7,8,9].find(n=>!used(n))||9;let nm=clean(m.nm);if(nm&&(nm===myName()||G.mates.some(o=>o.name===nm)))nm=nm.slice(0,8)+(no+1);
  l.oid=typeof m.o=='string'?m.o.slice(0,20):'';l.ak=0;base(l);l.big('wd',{W:g.packWorld(),a:N.seen.get(l.oid)||0,me:st[l.key]||null,no,nm,hn:myName(),us:G.mates.map(m=>({id:m.id,no:m.no,nm:m.name,qi:m.qi,way:m.way,eq:m.eqc,lk:m.lk||''}))});G.ev({e:'in',id:l.peer,no,nm});l.mate=newMate(l.peer,no,l,nm);l.rdy=true;ui().toast(l.mate.nm+'正在進來…')},
 in(m){if(!N.host&&!G.mates.some(o=>o.id===m.id))newMate(m.id,m.no,N.link,m.nm)},
 kk(){leave();ui().kicked('房主請你離開了房間')},
 out(m){const M=G.mates.find(o=>o.id===m.id);if(M&&!N.host){ui().toast(M.nm+(m.w=='bye'?'離開了':'斷線了'),1);drop(M);chip()}},
 vc(m,M){G.hooks.vc?.(m,M)},
 wd(m){enter(m.d)}};
function onMsg(m,l){if(!N)return;if(N.host){if(m.e!='hi'&&!l.rdy)return;m.f=l.peer;if(m.to&&m.to!==N.me){const o=N.links.find(o=>o.peer===m.to);if(o?.rdy)o.send(m);return}if(FW.has(m.e))for(const o of N.links)if(o!==l&&o.rdy&&(!NEAR.has(m.e)||!l.mate||nr(o,l.mate.x,l.mate.z)))o.send(m)}else if(m.e!='wd'&&!l.rdy){N.hold?.push(m);return}
 EV[m.e]?.(m,N.host?l.mate:m.f?G.mates.find(o=>o.id===m.f):G.mates.find(o=>!o.no),l)}
const newMate=(id,no,l,nm)=>{const M=new Mate(id,no,l,nm);G.mates.push(M);G.mates.sort((a,b)=>a.no-b.no);return M};
function drop(M){offCar(M);M.car=null;M.bye();const i=G.mates.indexOf(M);if(i>=0)G.mates.splice(i,1);N.on=G.mates.some(m=>m.on)}

// ---- 倒下、扶起、在家醒來
function down(){sfx('sting',.8);N.dn={t:45};document.querySelector('#down').hidden=false}
function rise(q){if(!N.dn&&!G.P.dead)return;N.dn=null;document.querySelector('#down').hidden=true;const P=G.P,S=G.S;P.dead=false;P.one=null;P.inv=2.5;S.hp=Math.max(S.hp,35+(G.sg&&!q?50:0));for(const w of S.wounds){w.band=1;w.b=0}if(S.inf>=60)S.inf=55;S.food=Math.max(S.food,18);S.water=Math.max(S.water,18);S.st=50;if(S.fallk){S.fallk=0;if(!q)Fl.brk(1)}ui().hud()}
function respawn(){if(G.sg){/* 爆發夜：身上的東西都留著，也沒有影子 */const P=G.P,S=G.S,s=Cp.at();rise(true);S.hp=Math.round(g.maxHp()*.8);S.wounds=[];S.inf=Math.min(S.inf,20);P.x=s.x;P.z=s.z;P.vx=P.vz=0;P.inv=6;Sw.sync();ui().fade(true,'……');setTimeout(()=>ui().fade(false),900);ui().banner(`在${s.n}醒來`,'爆發夜裡倒下不會掉東西，繼續守');return}G.hooks.nw?.('fall');const P=G.P,S=G.S,it={...S.inv},sw=Ec.shadow(S.diff==3);for(const w of S.weps){if(w===sw)continue;const k=D.wkey(w);it[k]=(it[k]||0)+1;const am=WEAPONS[w.id].ammo;if(am&&w.mag)it[am]=(it[am]||0)+w.mag}if(Object.keys(it).length)g.dropAt(P.x,P.z,it).me=1;S.inv={};S.weps=[];S.cur=-1;P.setW();rise(true);S.inf=0;S.wounds=[];S.hp=60;S.en=Math.max(S.en,40);S.food=Math.max(S.food,40);S.water=Math.max(S.water,40);S.mood=Math.max(15,S.mood-20);const s=Cp.at();P.x=s.x;P.z=s.z;P.vx=P.vz=0;Sw.sync();ui().fade(true,'……');setTimeout(()=>ui().fade(false),900);ui().banner(`在${s.n}醒來`,sw?`東西掉在倒下的地方，${WEAPONS[sw.id].n}被你的影子拿走了`:'身上的東西掉在倒下的地方')}

// ---- 掛進主迴圈
const tick=dt=>{N.at=now();if(N.host&&!G.title){const z=N.zz,h=String(N.sl||'');N.zz=sleepy();N.hd=held()?1:0;if(z!==N.zz||h!==String(N.sl||'')){if(G.sleep)ui().fade(true,N.zz?'睡覺中…':wtx());else if(N.zz)ui().toast('大部分的人睡了，時間快轉中')}}if(G.ride)G.P.ry=G.ride.r;if(N.host&&!G.title&&G.S?.phase=='live'){/* 全滅保護 */const L=people(),all=L.length>1&&L.every(p=>p.dead);if(all&&!N.wp){N.wp=1;const v=G.S.v7||(G.S.v7={});v.wk=Math.round(G.S.min+720);g.wban('怪物變虛弱了','大家都倒下了。接下來十二個小時，所有怪物的數值少一成',false)}else if(!all)N.wp=0}if(N.host&&!G.title&&G.S?.phase=='live')for(const p of people()){if(!p.dead){p._rs=0;continue}if(p._rs)continue;p._rs=1;Rv.rescue(p,null)}if(N.dn){G.S.hp=0;const any=mates().length,up=mates().some(m=>!m.dead),t=!any?Math.min(N.dn.t,10):!up?Math.min(N.dn.t,8):N.dn.t;N.dn.t=t-dt;const e=document.querySelector('#down');e.children[1].textContent=Math.ceil(Math.max(0,N.dn.t));e.children[2].textContent=up?D.ITEMS[G.S.eq.feet]?.crawl?'可以慢慢爬，等隊友過來扶你':'等隊友過來扶你':'時間到會在家裡醒來';if(N.dn.t<=0)respawn()}
 if(N.on&&N.rdy){scan();if((N.sq=(N.sq||0)-dt)<0){N.sq=.6;share()}if(!N.host){if((N.pg=(N.pg||0)-dt)<0){N.pg=.4;for(let i=G.Z.length-1;i>=0;i--){const z=G.Z[i];if(z.net&&!z.t.hu&&!z.dead&&N.at-z.seen>Math.max(1100,N.link.iv*2.6)){N.zm.delete(z.id);z.remove();G.Z.splice(i,1)}}for(const c of[...G.cars])if(c.rem===1&&N.at-c.seen>Math.max(1500,N.link.iv*3))C.dropCar(c)}{/* 身上的東西一有變，一秒後就讓房主記住，突然斷線才不會少東西 */const q=G.S.weps.length+Object.values(G.S.inv).reduce((a,b)=>a+b,0)*8;if(q!==N.iq){N.iq=q;N.mt=Math.min(N.mt||6,1)}}if((N.mt=(N.mt||6)-dt)<0){N.mt=8;N.link.send({e:'me',d:g.packMe()})}}}
 // 對方的車
 for(const c of G.cars)if(c.rem&&c.ct){const q=c.ct.at((c.rem===2?c.lnk:N.link).view(),CB);if(q){c.x=q[0];c.z=q[1];c.r=q[2];C.place(c)}}};
const late=dt=>{if(!G.over)for(const M of G.mates){M.update(dt);const n=M.on&&!M.car&&M.fl&&G.nt>.3;if(n&&!M.lamp)G.lamps.push(M.lamp={x:0,y:1.6,z:0,i:13,r:8,c:0xfff0d0,always:1,core:1});if(M.lamp){if(n){M.lamp.x=M.x+Math.sin(M.ry)*2.2;M.lamp.z=M.z+Math.cos(M.ry)*2.2}else{const i=G.lamps.indexOf(M.lamp);if(i>=0)G.lamps.splice(i,1);M.lamp=null}}}
 if(N.host&&N.fx.length){for(const l of N.links)if(l.rdy)l.fx=[...(l.fx||[]),...N.fx].slice(-60);N.fx.length=0}
 for(const l of N.links)if(l.ok&&l.rdy&&now()-(l.ac||0)>=1000/l.hz-4){l.ac=now();const o=myState();if(N.host)hostState(o,l);l.flush(o)}if((N.cp=(N.cp||0)-dt)<0){N.cp=.5;chip()}};
// 剛開局先不走時間，等人到齊。有人離開家門口才開始
const held=()=>{if(!N.host||N.go||G.S.phase!='prep'||G.S.min>=481)return false;const h=TN.home;if(people().some(p=>Math.hypot(p.x-h.cx,p.z-h.cz)>30)){N.go=1;return false}return true};
function time(dt){if(N.host&&N.hd)return;if(N.host)return g.tickMin(dt*(bothSleep()?95:1),1);const S=G.S,q=N.tm;if(!q)return;const e=q.m+Math.min(3,(now()-q.at)/1000)*q.r,a=S.min,d=e-a;if(d>30||d<-8)S.min=e;else S.min+=Math.max(0,dt*q.r+d*Math.min(1,dt*3));g.tickMin(G.sg?dt:clamp(S.min-a,0,200),2)}
function nav(dt){if(!N.host)return;for(const M of G.mates){if(!M.on||M.dead)continue;if((M.nt-=dt)<0){M.nt=.45+.05*G.mates.length;(M.nav||(M.nav=new Field())).flow(M.x,M.z);break}}}
function noise(x,z,r,k){if(!N.on)return;const q=[f2(x),f2(z),Math.round(r*10)/10,k];if(r>14)N.link.send({e:'nz',a:q});else if(N.nq.length<8)N.nq.push(q)}

// ---- 開房間、加入、離開
function make(host,code){N={host,code,me:myId(),no:0,on:false,pay,wtx,get links(){return this.room?this.room.links:this.link?[this.link]:[]},get rdy(){return this.links.some(l=>l.rdy)},name:myName(),fx:[],nq:[],GH:{},zz:0,sl:null,zm:new Map(),gone:new Set(),/* 拿放的帳：自己的代號、編到幾號、還沒被記到的、總帳裡有哪些；房主：每個人記到幾號 */oid:Math.random().toString(36).slice(2,12),opn:0,pq:[],tr:new Map(),seen:new Map(),flushOps(){if(!this.host&&this.rdy)pick()},tick,late,time,nav,noise,down,rise,bothSleep,leave,at:now(),byZ:i=>G.Z.find(z=>z.id===i&&!z.dead),get view(){return this.link.view()}};
 const cb={msg:onMsg,state:onState,part:(k,f)=>{if(k=='wd'&&!N?.met)N?.on_?.(null,`正在載入隊友的小鎮 ${f*100|0}%`)},no:w=>N?.fail?.(w),weak:()=>chip(),up:l=>{if(!host){l.rdy=false;N.hold=[];/* 世界還在解壓縮時就會收到後面的改動，先留著 */l.send({e:'hi',nm:myName(),u:Cl.me()?.id,o:N.oid});pump()}chip()},lost:(w,l)=>gone(w,l)};if(host)N.room=new Room(code,cb);else N.link=Link.join(code,cb);G.net=N;G.auth=host;G.ev=m=>{if(N)for(const l of N.links)if(l.rdy&&l.ok&&(!host||(!m.to||m.to===l.peer)&&(!NEAR.has(m.e)||nr(l,G.P.x,G.P.z))&&(m.e!='zd'||m.b===l.peer||nr(l,m.p[0],m.p[1],110))))l.send(m)};return N}
// 還沒進遊戲時也要持續送封包，資料才傳得完
function pump(){if(!N||N.rdy||!N.link.ok)return;N.link.flush();setTimeout(pump,70)}
const newCode=()=>String(Math.floor(100000+Math.random()*900000));
export async function host(start){const n=make(true,self.__rt?.code||newCode());start();chip();try{await n.room.open();if(N===n)ui().toast('房間開好了，把房號告訴隊友')}catch(e){if(N===n){n.bad=1;ui().toast('連不上配對伺服器。確認網路後，到設定重新開放',1)}}chip()}
export async function retry(){if(!N?.host)return;const n=N;n.bad=0;chip();try{await n.room.open()}catch(e){n.bad=1}chip()}
export async function join(code,on){leave();if(shut){/* 上一條連線先收乾淨 */const l=shut;await new Promise(r=>setTimeout(r,500));if(!l.dead)l.close();shut=null;await new Promise(r=>setTimeout(r,450))}const n=make(false,code);n.on_=on;n.fail=w=>{leave();on(w=='full'?`這個房間已經滿了，最多 ${MAX} 個人`:w=='ban'?'房主請你離開過，不能再進這個房間':'遊戲版本不同，大家都更新到最新版再試')};const t=setTimeout(()=>{if(N===n&&!n.rdy){leave();on('找不到這個房間。請確認房號，也確認房主還開著遊戲')}},25000);n.stop=()=>clearTimeout(t);try{await n.link.open();if(N===n&&!n.rdy)on(null,'找房間中…')}catch(e){if(N===n){leave();on('連不上配對伺服器，請檢查網路')}}}
// 隊友端：拿到世界資料，進入遊戲
function enter(d){const re=N.met;N.stop?.();/* 斷線前最後拿放的也算進去 */if(re&&N.GH.cont)try{pick(null,1)}catch(e){console.error(e)}const has=Object.keys(d.W.cont||{});N.pq=N.pq.filter(q=>q.n>(d.a||0));const mine=re?g.packMe():d.me,at=re?[G.P.x,G.P.z]:null;N.zm.clear();N.tm={m:d.W.min,at:now(),r:1};for(const M of G.mates)M.bye();G.mates=[];N.no=d.no;ui().enterCo(()=>{g.joinRun(d.W,mine);if(at&&!Gd.blocked(at[0],at[1])){G.P.x=at[0];G.P.z=at[1]}const l=N.link;N.tr=new Map(has.map(k=>[k,1]));for(const q of N.pq)for(const e of q.L)try{const c=G.S.cont[e.k];put_(e.k,e.x?null:calc(c?{...c}:null,e,e.k)[0],e.p)}catch(x){console.error('pq',x)}N.GH.cont=new Map(Object.entries(G.S.cont).map(([k,c])=>[k,JSON.stringify(c)]));base(l);for(const q of N.pq)l.send({e:'kp',o:N.oid,n:q.n,L:q.L});N.name=clean(d.nm);newMate(l.peer,0,l,d.hn);for(const u of d.us||[]){const M=newMate(u.id,u.no,l,u.nm);M.q=1;M.qi=u.qi;M.way=u.way;if(u.eq||u.lk)setEq(M,u.eq,u.lk)}l.rdy=true;const h=N.hold||[];N.hold=null;h.forEach(m=>onMsg(m,l));chip()},re)}
function gone(why,l){if(!N)return;if(N.host){l.rdy=false;const M=l.mate;if(!M)return chip();const nm=M.nm;drop(M);l.mate=null;G.ev({e:'out',id:M.id,w:why});if(why!='re'&&!G.over)ui().toast(why=='bye'?nm+'離開了':nm+'斷線了，他可以用同一個房號再進來',1);if(G.S&&!G.over)g.save()}else{l.rdy=false;if(G.over)return leave();for(const M of G.mates){offCar(M);M.car=null;M.on=false;M.root.visible=false;if(M.wm)M.wm.visible=false}N.on=false;if(G.ride)C.unride(true);if(why=='bye'){leave();ui().kicked('房主關閉了房間');return}if(!N.met)return;ui().lost()}chip()}
// 切到別的程式、關掉分頁之前，把最後的拿放和身上的東西先送出去
const last_=()=>{if(!N||N.host||!N.rdy||G.title||!N.met)return;try{pick();N.link.send({e:'me',d:g.packMe()});N.link.flush()}catch(e){console.error(e)}};addEventListener('pagehide',last_);document.addEventListener('visibilitychange',()=>{if(document.hidden)last_()});
let shut=null;
export function leave(){G.ping=null;document.querySelector('#talk').hidden=document.querySelector('#say').hidden=true;if(!N)return;const n=N;n.stop?.();if(!n.host&&n.link.ok&&n.rdy){try{pick()}catch(e){}n.link.send({e:'me',d:g.packMe()});n.link.flush();const L_=n.link;L_.on={};clearInterval(L_.beat);let i=0;const f=()=>{if(L_.dead)return;if(L_.q.length&&L_.sid&&i++<9){L_.flush();setTimeout(f,150)}else{L_.close();if(shut===L_)shut=null}};shut=L_;setTimeout(f,60)}else(n.room||n.link).close();for(const M of G.mates)M.bye();G.mates=[];N=null;G.net=null;G.auth=true;G.ev=()=>{};document.querySelector('#down').hidden=true;document.querySelector('#mate').hidden=true}
export const info=()=>{if(!N)return N;const l=N.links[0];return{host:N.host,code:N.code,on:N.on,no:N.no,me:N.name||NM[N.no],n:mates().length+1,way:!!l?.way,rtt:Math.round(l?.rtt||0),bad:N.bad,hd:!!N.hd,rl:N.room?.relays||0,L:N.links.filter(l=>l.rdy).map(l=>({n:N.host?l.mate?.nm:'房主',way:!!l.way,rtt:Math.round(l.rtt)}))}};
const fc=c=>c.slice(0,3)+' '+c.slice(3);
// 距離、狀態的文字
const stx=M=>M.dead?'倒下了！':M.l.weak?'訊號不穩':M.car&&M.car===(G.ride||G.drv)?'同車':Sw.isU(M.z)!==!!G.un||Sw.where(M)!==Sw.where(G.P)?Sw.where(M):(M.far|0)+' 公尺',badM=M=>M.dead||M.l.weak,hpb=M=>`<u class="${M.hp/M.mx<.3?'lo':''}"><i style="width:${clamp(M.hp/M.mx,0,1)*100}%"></i></u>`;
// 名單：完整資料給面板用
export const roster=()=>[...G.mates].sort((a,b)=>b.dead-a.dead||a.far-b.far).map(M=>({id:M.id,n:M.nm,c:M.c1,on:M.on,hp:hpb(M),st:M.on?stx(M):'正在進來…',bad:badM(M),sl:M.sl,net:N.host?`${M.l.way?'直連':'轉送'} ${Math.round(M.l.rtt)} 毫秒`:!M.no?`${M.l.way?'直連':'轉送'} ${Math.round(M.l.rtt)} 毫秒`:'',x:M.x,z:M.z,k:N.host,M}));
export function kick(id){if(!N?.host)return;const l=N.links.find(l=>l.peer===id);if(!l)return;N.room.ban.add(id);l.send({e:'kk'});l.flush();setTimeout(()=>l.lost('kick'),250)}
function chip(){const e=document.querySelector('#mate'),k=document.querySelector('#talk'),tk=!N||G.title||!N.on;if(k.hidden!==tk){k.hidden=tk;if(tk)document.querySelector('#say').hidden=true}if(!N||G.title){e.hidden=true;return}e.hidden=false;const L=G.mates.filter(m=>m.on);let h;const hd=N.hd?`<small>${N.host&&L.length<5?`房號 ${fc(N.code)}・`:''}有人出門才開始計時</small>`:'';
 // 人多時只列最要緊的：倒下的、訊號不穩的，再來是最近的
 if(L.length>1){const S_=[...L].sort((a,b)=>(badM(b)?1:0)-(badM(a)?1:0)||a.far-b.far),m=L.length>4?3:4,T=L.length>4?S_.slice(0,m):L;h=T.map(M=>`<div class="mm"><b data-m="${M.id}" style="color:${M.c3}">${M.nm}</b>${hpb(M)}<small class="${badM(M)?'no':''}">${stx(M)}</small></div>`).join('')+(L.length>m?`<small class="mo">還有 ${L.length-m} 人・${N.hd?'出門才開始計時':'點這裡看名單'}</small>`:hd)}
 else if(L.length){const M=L[0],l=M.l,w=l.weak;h=`<b data-m="${M.id}" style="color:${M.c3}">${M.nm}</b>${hpb(M)}<small class="${badM(M)?'no':''}">${stx(M)}${w?'':`・${l.way?'直連':'轉送'} ${Math.round(l.rtt)}ms`}</small>${hd}`}
 else h=N.host?N.bad?'<b class="no">沒有連上配對伺服器</b><small>設定裡可以重試</small>':`<b>房號 ${fc(N.code)}</b><small>${N.links.some(l=>l.ok)?'隊友正在進來…':N.hd?'等隊友加入，時間先不走':'等隊友加入'}</small>`:'<b class="no">重新連線中…</b>';if(N.ch!==h){N.ch=h;e.innerHTML=h;e.className=L.length>1?'m3':''}const w=e.offsetWidth,q=e.offsetHeight;if(w&&(N.cw!==w||N.cq!==q)){N.cw=w;N.cq=q;const s=e.parentNode.style;s.setProperty('--mw',w+'px');s.setProperty('--mh',q+'px')}e.parentNode.classList.toggle('mm3',L.length>1)}
document.querySelector('#mate').addEventListener('click',()=>{if(N&&!G.paused)ui().open('crew')});
G.hooks.coLeave=leave;
