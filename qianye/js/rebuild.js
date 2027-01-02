// 3.0 改建：敲牆、補牆、裝門窗、加蓋房間、挖地下室。
// 全部記在 S.hm：小鎮原本的資料不動，載入時再一條一條套上去，所以怎麼改都能還原，多人也只要傳這幾條
//   w.房子.x或z.線.格 = 1 洞　2 門　3 窗　　r.x0.z0.x1.z1 = 第幾個加蓋的　　d.x0.z0.x1.z1 = 第幾個挖的
import {A,T,surf} from './assets.js';
import {X,cutMat,fx,puff} from './gfx.js';
import {G,rn,gain,lvl,people} from './actors.js';
import {TN,Gd,W,H,UZ,P,RW,wallUp,wallDown,opInit,WW} from './town.js';
import {ST,bldAt,lift,settle,reGround} from './stream.js';
import {BUILD,ITEMS} from './data.js';
import * as O from './ops.js';
import * as g from './game.js';
import * as Bm from './base.js';
import {RL} from './looks.js';
export {RL};
import * as Hs from './stash.js';
import {tell,RX} from './bus.js';
import {sfx} from './sfx.js';
const say=(t,b)=>G.say(t,b),ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const thud=(x,z)=>{sfx('gstep'+ri(1,3),1,rn(.62,.78),x,z);sfx('metal3',.28,rn(.7,.85),x,z)};
export const HM=()=>G.S.hm||(G.S.hm={});
const HA=2.45;// 加蓋的房間矮一點，屋頂剛好塞進原本的屋簷下
const mn=k=>k.split('.').slice(1).map(Number);
const rk=(c,r)=>c+'.'+r.join('.');
const lst=c=>Object.entries(HM()).filter(([k])=>k[0]===c).sort((a,b)=>a[1]-b[1]).map(([k])=>mn(k));
export const rooms=()=>lst('r');export const roomsOf=b=>b===TN.home?rooms():Object.entries(HM()).filter(([k])=>k.startsWith('R.'+b.id+'.')).sort((a,c)=>a[1]-c[1]).map(([k])=>k.split('.').slice(2).map(Number));const rKey=(b,r)=>b===TN.home?rk('r',r):`R.${b.id}.${r.join('.')}`;export const dug=()=>lst('d');

// ================= 套用到房子 =================
const B0=new Map(),MO=new Map();// 原本的樣子、自己裝的門窗
function plain(b){const q=B0.get(b);if(!q){const n={segs:b.segs.slice(),so:b.segs.map(s=>s.ops.slice()),ops:b.ops.slice(),ex:b.ops.map(o=>o.ext),rooms:b.rooms.slice(),lights:b.lights.slice(),r:[b.x0,b.z0,b.x1,b.z1],at:b.at};B0.set(b,n);return n}
 for(const s of b.segs)wallDown(s);for(const o of b.ops)if(o.mk)off(o);for(const f of b.und||[])f();b.und=[];
 if(b.ad&&b.idx!=null)for(const r of b.ad)for(let z=r[1];z<r[3];z++)for(let x=r[0];x<r[2];x++)if(ST.bmap[z*WW+x]===b.idx+1)ST.bmap[z*WW+x]=0;
 b.segs=q.segs.slice();b.segs.forEach((s,i)=>{s.ops=q.so[i].slice()});b.ops=q.ops.slice();b.ops.forEach((o,i)=>{o.ext=q.ex[i]});b.rooms=q.rooms.slice();b.lights=q.lights.slice();[b.x0,b.z0,b.x1,b.z1]=q.r;b.at=q.at;b.ad=null;b.r0=null;for(const s of b.segs)wallUp(s);return q}
const off=o=>{if(o.c)Gd.rmCol(o.c);for(const i of o.cells||[]){Gd.clrBrk(i,o);if(o.k=='win')Gd.wn.delete(i)}};
// 加蓋的地方壓到的小東西、樹、草：先藏起來，拆掉房間時會回來
function cover(r){const U=[],in_=(x,z,m=.15)=>x>r[0]-m&&x<r[2]+m&&z>r[1]-m&&z<r[3]+m;for(const p of TN.props)if(!p.hid&&in_(p.x,p.z)&&!(p.y>1.5)){const c=p.c||p.soft,dead=p.dead;p.hid=1;if(c&&!dead)Gd.unsolid(c);U.push(()=>{p.hid=0;if(c&&!dead){const n=Gd.solid(c.x,c.z,c.hw,c.hd,{see:c.see,...(p.soft?{soft:p}:{})});if(p.soft)p.soft=n;if(p.c)p.c=n}})}
 for(const t of TN.trees)if(!t.hid&&in_(t.x,t.z,.5)){t.hid=1;const c=t.c;if(c)Gd.unsolid(c);U.push(()=>{t.hid=0;if(c)t.c=Gd.solid(c.x,c.z,c.hw,c.hd,{tree:1})})}
 for(const k of['decals','ruin'])for(const d of TN[k])if(!d.hid&&in_(d.x,d.z,.6)){d.hid=1;U.push(()=>{d.hid=0})}return U}
function addRoom(b,r,q){const i=b.rooms.length,[x0,z0,x1,z1]=r,at0=b.at;const push=(ax,p,a,e,n)=>{b.segs.push({ax,p,q0:a,q1:e,a:n<0?-1:i,b:n<0?i:-1,ext:true,out:n<0?-1:1,ops:[],h:HA});wallUp(b.segs[b.segs.length-1])};
 for(const[ax,p,a,e,n]of[[true,z0,x0,x1,-1],[true,z1,x0,x1,1],[false,x0,z0,z1,-1],[false,x1,z0,z1,1]]){let s=null;for(let v=a;v<=e;v++){const o=v<e?(ax?at0(v+.5,p+n*.5):at0(p+n*.5,v+.5))>=0:true;if(o){if(s!=null)push(ax,p,s,v,n);s=null;if(v<e){/* 這一段本來就有牆：從外牆變成隔間 */for(const w of b.ops)if(w.ax===ax&&(ax?w.z:w.x)===p&&w.at>v&&w.at<v+1)w.ext=false}}else if(s==null)s=v}}
 b.rooms.push({k:'A',i,x0,z0,x1,z1,b,h:HA,add:1});b.r0=q.r;(b.ad||(b.ad=[])).push([x0,z0,x1,z1,i]);b.at=(x,z)=>{const n=at0(x,z);return n>=0?n:x>=x0&&x<x1&&z>=z0&&z<z1?i:-1};
 b.x0=Math.min(b.x0,x0);b.z0=Math.min(b.z0,z0);b.x1=Math.max(b.x1,x1);b.z1=Math.max(b.z1,z1);const w=x1-x0,d=z1-z0,n=Math.max(1,Math.round(w*d/18)),l=w>d;for(let k=0;k<n;k++)b.lights.push({x:l?x0+w*(k+.5)/n:(x0+x1)/2,z:l?(z0+z1)/2:z0+d*(k+.5)/n,y:2.05,r:9,i:13,c:0xffcf98,room:i,n:k,h:HA});
 b.und.push(...cover(r));if(b.idx!=null)for(let z=z0;z<z1;z++)for(let x=x0;x<x1;x++)ST.bmap[z*WW+x]=b.idx+1}
export const segAt=(b,ax,p,q)=>b.segs.find(s=>s.ax===ax&&s.p===p&&s.q0<=q&&s.q1>=q+1);
function opening(b,ax,p,q,v){const s=segAt(b,ax,p,q);if(!s||s.ops.some(o=>Math.abs(o.at-q-.5)<(o.w+1)/2-.01))return;const id=`${b.id}.h${ax?'x':'z'}${p}_${q}`;let o;const pos={w:1,at:q+.5,ax,x:ax?q+.5:p,z:ax?p:q+.5,ext:b.at(ax?q+.5:p-.5,ax?p-.5:q+.5)<0||b.at(ax?q+.5:p+.5,ax?p+.5:q+.5)<0,ra:s.a,rb:s.b,out:s.out};
 if(v===1)o={id,b,k:'gap',hole:1,...pos,name:'牆上的洞',hp:0,max:0,lvl:0,gone:true,key:[ax,p,q]};
 else{const m=id+v;o=MO.get(m);if(!o){o={id,b,mk:v,k:v===2?'door':'win',m:v===2?(pos.ext?'door5':'door'):undefined,n:v===2?(pos.ext?'自己裝的門':'房門'):undefined,...pos,key:[ax,p,q]};opInit(o);o.base=o.max;o.fl=1;o.shk=0;MO.set(m,o)}else{Object.assign(o,pos);Gd.addCol(o.c);if(o.k=='win')for(const i of o.cells)Gd.wn.add(i)}
  // 狀態：存過的就照存的
  const e=G.S.ops[id];o.lvl=e?e[1]:0;o.open=!!e?.[2];o.lock=!!e?.[3];o.curt=!!e?.[4];o.glass=e?!!e[5]:o.k=='win';o.gone=!!e?.[6];o.hp=e?e[0]:O.omax(o)}
 s.ops.push(o);b.ops.push(o);return s}
function put(b){const q=plain(b);b.und=[];const H=HM(),D=new Set();for(const r of roomsOf(b))addRoom(b,r,q);const pre='w.'+b.id+'.';for(const k in H)if(k.startsWith(pre)){const[,,a,p,n]=k.split('.');const ax=a=='x',s=segAt(b,ax,+p,+n);if(!s)continue;if(!D.has(s)){D.add(s);wallDown(s)}opening(b,ax,+p,+n,H[k])}for(const s of D)wallUp(s);b.sv=(b.sv||0)+1;TN.sv=(TN.sv||0)+1}
const digAll=()=>{const m=Bm.hb();if(m)Bm.dig(m,dug())};
// 換一座小鎮：記著的原樣都不算了
export function wipe(){B0.clear();MO.clear();DM.clear();CK.length=0;PC=null}
// 載入存檔：先全部還原，再照這份存檔改
export function load(){for(const b of B0.keys()){plain(b);b.sv=(b.sv||0)+1}TN.sv=(TN.sv||0)+1;MO.clear();DM.clear();CK.length=0;G.hooks.mapd?.();const S=new Set(Object.keys(HM()).map(k=>k[0]=='w'||k[0]=='l'||k[0]=='R'?k.split('.')[1]:k[0]=='r'?'home':''));for(const id of S){const b=id&&TN.byId.get(id);if(b)put(b)}digAll()}
// 改幾條，馬上生效
function live(L){const B=new Set(),R=[];let d=0,hf=0;for(const[k]of L){if(k[0]=='w'||k[0]=='l')B.add(k.split('.')[1]);else if(k[0]=='r'){B.add('home');R.push(mn(k))}else if(k[0]=='R'){B.add(k.split('.')[1]);R.push(k.split('.').slice(2).map(Number))}else if(k[0]=='h')hf=1;else d=1;if(k[0]=='r')hf=1}for(const id of B){const b=TN.byId.get(id);if(!b)continue;lift(b);put(b);for(const o of b.ops)if(o.k!='gap')O.syncOp(o,false);settle(b)}for(const r of R)reGround(...r);if(hf)G.hooks.hf?.();if(d)digAll();DM.clear();for(const c of CK)c.m.visible=false;G.navT=0;G.ltT=0;G.hooks.mapd?.()}
const write=L=>{const H=HM();for(const[k,v]of L)v?H[k]=v:delete H[k]};
export function set(L){write(L);live(L);tell('hm',{L})}
RX.hm=d=>{if(!G.S||!Array.isArray(d.L))return;const H=HM(),L=d.L.filter(([k,v])=>typeof k=='string'&&(H[k]||0)!==(v||0));if(!L.length)return;write(L);live(L);const[k]=L[0];if(k[0]!='d'){const b=k[0]=='r'?TN.home:TN.byId.get(k.split('.')[1]);if(k[0]!='l'&&b&&Math.hypot(b.cx-G.P.x,b.cz-G.P.z)<34)sfx('wood1',.8,.8,b.cx,b.cz)}};
// 多人：房主定時對一次
export const recv=(k,v)=>{const H=HM();if((H[k]||0)===(v||0))return;write([[k,v]]);live([[k,v]])};

// ================= 敲牆 =================
// 每把工具敲牆、挖土的力道
const TL={hammerw:[100,30],pickax:[60,80],shovel:[0,40]};export const canHit=id=>!!TL[id];
const DM=new Map(),CK=[];
function wallAt(x,z,ry,max=1.75){const dx=Math.sin(ry),dz=Math.cos(ry),t=Gd.los(x,z,dx,dz,max);if(t>=max||Gd.hv!==1)return null;const u=x+dx*t,v=z+dz*t;const T_=Math.abs(v-Math.round(v))<Math.abs(u-Math.round(u))?[true,false]:[false,true];for(const ax of T_){const p=Math.round(ax?v:u),q=Math.floor((ax?u:v)+1e-6);for(const s of[-.5,.5]){const b=ax?bldAt(q+.5,p+s):bldAt(p+s,q+.5);if(!b||b.under||b.fk)continue;const e=segAt(b,ax,p,q);if(e)return{b,s:e,ax,p,q,x:ax?q+.5:p,z:ax?p:q+.5}}}return null}
const STR=/^(lab|hangar|police|hosp|ware)$/;
const need=w=>w.s.h?170:STR.test(w.b.plan)||'RQI'.includes(w.b.rooms[Math.max(w.s.a,w.s.b)]?.k)?900:w.s.ext?380:240;
// 這一格為什麼不能敲
function why(w){const{b,s,ax,p,q}=w;if(s.ops.some(o=>Math.abs(o.at-q-.5)<(o.w+1)/2-.01))return'旁邊就是門窗，往旁邊挪一點再敲';if(b.fur.some(f=>!f.gone&&f.y>.2&&Math.abs(f.x-w.x)<(ax?.5+f.hw:.6)&&Math.abs(f.z-w.z)<(ax?.6:.5+f.hd)))return'牆上還掛著櫃子，先拆下來';if(Hs.active().some(c=>c.b===b&&(c.k=='safe'||c.k=='vent')&&Math.hypot(c.x-w.x,c.z-w.z)<.95))return'這面牆敲起來聲音不一樣，裡面好像藏了東西。先看看牆上';return''}
let whT=0;
export function hit(w,e){const id=e?.id,t=TL[id],P_=G.P;if(!t){if((id=='axe'||id=='crow'||id=='wrenchw')&&wallAt(P_.x,P_.z,P_.ry,1.3)&&whT<G.tick){whT=G.tick+3600;say('要大鐵鎚才敲得動牆')}return false}
 const use=()=>{e.dur-=.8;if(e.dur<=0){G.S.weps.splice(G.S.weps.indexOf(e),1);G.S.cur=-1;P_.setW();say(`${w.n}斷了！`,1)}};
 if(G.un){const m=Bm.here();if(!m)return false;const dx=Math.sin(P_.ry),dz=Math.cos(P_.ry);let c=null;for(let u=.2;u<1.9;u+=.1){const x=Math.floor(P_.x+dx*u),z=Math.floor(P_.z+dz*u-UZ);if(!Bm.at(x+.5,z+.5+UZ)||!m.u.at||m.u.at(x+.5,z+.5+UZ)<0){c=[x,z,x+1,z+1];break}}if(!c)return false;if(!m.own){say('別人家的地下室挖了也沒用，回自己家挖');return true}if(!t[1])return false;
  const y=Bm.canDig(m,c);if(y){if(whT<G.tick){whT=G.tick+90;say(y,1)}return true}if(area()+1>MAXD){say(`最多挖 ${MAXD} 平方公尺，再挖會塌`,1);return true}const k=rk('d',c),h=(DM.get(k)??240)-t[1],x=c[0]+.5,z=c[1]+.5+UZ;use();X.shake=Math.max(X.shake,.12);thud(x,z);G.nz(x,z,13,'hammer');for(let i=0;i<5;i++)puff(x-dx*.55+rn(-.3,.3),rn(.5,1.7),z-dz*.55+rn(-.3,.3),{vx:-dx*rn(.4,1.6),vy:rn(0,1.6),vz:-dz*rn(.4,1.6),c:0x6d5d45,a:.8,s0:.12,s1:.3,life:.8,g:6});if(h>0){DM.set(k,h);return true}
  set([[k,Date.now()%1e9]]);fx.dust(x,z,6);sfx('metal2',.35,.5,x,z);if(Math.random()<.55)O.give('stone',1);gain('carp',2);gain('fit',1);tip1();G.ui.hud();return true}
 const q=wallAt(P_.x,P_.z,P_.ry);if(!q||!t[0])return false;if(!g.live()&&!q.b.own){say('現在砸東西會被報警',1);return true}const y=why(q);if(y){if(whT<G.tick){whT=G.tick+90;say(y,1)}return true}
 const k=`w.${q.b.id}.${q.ax?'x':'z'}.${q.p}.${q.q}`,n=need(q),h=(DM.get(k)??n)-t[0]*(1+.05*lvl('fit'));use();X.shake=Math.max(X.shake,.16);const sx=Math.sign(q.ax?0:P_.x-q.p),sz=Math.sign(q.ax?P_.z-q.p:0),hx=q.ax?q.q+.5:q.p+sx*.15,hz=q.ax?q.p+sz*.15:q.q+.5;sfx(n>800?'metal2':'wood'+ri(1,3),.9,rn(.6,.8),hx,hz);sfx('chop',.6,.6,hx,hz);G.nz(hx,hz,20,'bang');for(let i=0;i<5;i++)puff(hx+rn(-.35,.35)*(q.ax?1:0),rn(.6,1.7),hz+rn(-.35,.35)*(q.ax?0:1),{vx:sx*rn(.4,2)+rn(-.4,.4),vy:rn(0,2),vz:sz*rn(.4,2)+rn(-.4,.4),c:0xb8ad98,a:.8,s0:.1,s1:.26,life:.7,g:7});
 if(h>0){DM.set(k,h);crack(q,1-h/n);return true}
 set([[k,1]]);boom(q);const st=/brick|plaster|corr/.test(q.b.ext)||n>800;if(st)O.give('stone',n>800?3:2);else O.give('wood',1);gain('carp',5);gain('fit',2);if(!G.S.flags.hm1){G.S.flags.hm1=1;say('牆打通了。靠近洞口可以補起來，也可以裝門或裝窗')}else say(st?`撿到 ${n>800?3:2} 塊石塊`:'撿到 1 塊木板');G.hooks.nw?.('wall',{b:q.b});G.ui.hud();return true}
const boom=q=>{fx.dust(q.x,q.z,12);sfx('wood1',1,.62,q.x,q.z);sfx('metal2',.4,.45,q.x,q.z);X.shake=Math.max(X.shake,.34);G.nz(q.x,q.z,27,'break');for(let i=0;i<14;i++)puff(q.x+rn(-.45,.45),rn(.2,2),q.z+rn(-.45,.45),{vx:rn(-2,2),vy:rn(.5,3),vz:rn(-2,2),c:i%3?0xa89c86:0x6d5236,a:.95,s0:rn(.1,.22),s1:.05,life:.9,g:9})};
const tip1=()=>{const S=G.S;if(S.flags.hm2)return;S.flags.hm2=1;say('一格一格往外挖。想一次挖整間，到「製作 → 改建」')};
// 牆上的裂痕
let CM=null;export const crackMat=()=>{if(CM)return CM;const c=document.createElement('canvas');c.width=128;c.height=192;const x=c.getContext('2d');x.strokeStyle='#14100c';x.lineCap='round';let s=9;const r=()=>(s=(s*16807)%2147483647,(s-1)/2147483646);const go=(a,b,t,l,w)=>{x.lineWidth=w;x.beginPath();x.moveTo(a,b);for(let i=0;i<l;i++){t+=(r()-.5)*1.1;a+=Math.cos(t)*7;b+=Math.sin(t)*7;x.lineTo(a,b);if(r()<.22&&w>1.4){x.stroke();go(a,b,t+(r()<.5?.9:-.9),l-i>>1,w*.6);x.lineWidth=w;x.beginPath();x.moveTo(a,b)}}x.stroke()};for(let i=0;i<9;i++)go(64+(r()-.5)*14,96+(r()-.5)*20,i/9*6.28,9+r()*5,3.4);x.fillStyle='#14100c';for(let i=0;i<16;i++){x.beginPath();x.arc(64+(r()-.5)*44,96+(r()-.5)*56,1+r()*4,0,7);x.fill()}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return CM=cutMat('#ffffff',{map:t,transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-2},'crack')};
function crack(q,v){const k=`${q.ax}${q.p},${q.q}`;let c=CK.find(c=>c.k===k&&c.m.parent===X.scene);if(!c){c=CK.length>7?CK.shift():null;if(!c||c.m.parent!==X.scene)c={m:new T.Group()};if(!c.m.children.length)for(const s of[-1,1]){const p=new T.Mesh(new T.PlaneGeometry(1,1.5),crackMat());p.position.z=s*.122;p.rotation.y=s>0?0:Math.PI;c.m.add(p)}c.k=k;X.scene.add(c.m);CK.push(c)}c.m.visible=true;c.m.position.set(q.x,1.25,q.z);c.m.rotation.y=q.ax?0:Math.PI/2;c.m.scale.set(.45+v*.5,.45+v*.5,1)}

// ================= 補牆、裝門窗 =================
const C_={fill:{wood:4,nails:6},stone:{stone:3},door:{wood:4,nails:6,parts:1},win:{wood:3,nails:4,parts:1}};
// ================= 6.0 房間的樣子 =================
const rkey=(b,q,k)=>k=='e'?`l.${b.id}.0_0.e`:`l.${b.id}.${q.x0}_${q.z0}.${k}`;
// 給 stream.js 用：這個房間的牆、地、天花板換成什麼。沒有換過就回傳 null
const LM=new Map();
export const lkMat=(b,i,k)=>{if(b.hu&&k=='e')b=b.gb;const q=k=='e'?{}:b.rooms[i];if(!q)return null;const v=G.S?.hm?.[rkey(b,q,k)];const e=v&&RL[k][v-1];if(!e)return null;const id=k+v;let m=LM.get(id);if(!m){const c={color:parseInt(e[2].slice(1),16)};m=k=='f'||k=='c'?surf(e[1],e[1]=='concrete'?{...c,wet:'.7'}:c):cutMat(e[1],c);LM.set(id,m)}return m};
ST.lk=lkMat;
export const lkOf=(b,i,k)=>(G.S?.hm?.[rkey(b,k=='e'?{}:b.rooms[i],k)]||0)-1;
export const RN={L:'客廳',B:'臥室',D:'飯廳',H:'走道',K:'廚房',T:'廁所',S:'倉庫',O:'辦公室',G:'車庫',M:'大廳',A:'加蓋的房間',R:'保管室',U:'大廳',X:'工作間',N:'餐廳',Y:'大廳',E:'大廳'};
// 換樣子。all：整棟一起換
export function setLk(b,i,k,v,all){const L=[];if(k=='e')L.push([rkey(b,{},k),v+1]);else for(const q of all?b.rooms:[b.rooms[i]])L.push([rkey(b,q,k),v+1]);set(L);sfx('cloth',.5,1.2)}
// 可以改的房子：自己家，和放了信標的那一棟。取離自己最近的
export const houses=()=>[TN.home,...TN.blds.filter(b=>b.own&&b!==TN.home)];
export const HQ=()=>{const P_=G.P,L=houses();if(G.fl?.home&&G.fl.b.rooms.length)return G.fl.b;return L.length<2?L[0]:L.sort((a,b)=>Math.hypot(Math.max(0,a.x0-P_.x,P_.x-a.x1),Math.max(0,a.z0-P_.z,P_.z-a.z1))-Math.hypot(Math.max(0,b.x0-P_.x,P_.x-b.x1),Math.max(0,b.z0-P_.z,P_.z-b.z1)))[0]};
// 直接在牆上裝門、裝窗：指到哪裡就貼到最近的那一格牆
function wallNear(x,z){const b=HQ();let m=null,d=2.2;for(const s of b.segs)for(let v=s.q0;v<s.q1;v++){const u=s.ax?v+.5:s.p,w=s.ax?s.p:v+.5,e=Math.hypot(u-x,w-z);if(e<d){d=e;m={b,s,ax:s.ax,p:s.p,q:v,x:u,z:w}}}return m}
const opWhy=w=>{if(!w)return'指著自己家的牆';const y=why(w);if(y)return y.replace('再敲','');const t=[-.6,.6].some(k=>Gd.blocked(w.x+(w.ax?0:k),w.z+(w.ax?k:0)));return t?'牆的前後要空著，先把家具移開':body(w)?'有人擋著':''};
const key=o=>`w.${o.b.id}.${o.key[0]?'x':'z'}.${o.key[1]}.${o.key[2]}`;
const have=c=>Object.entries(c).map(([k,n])=>`${ITEMS[k].n} ${n}`).join('、');
function fit(o,v,c,lb,nm,tl){return{n:`${nm}（${have(c)}）`,do:()=>g.busy(3,lb,()=>{if(HM()[key(o)]!==1||!O.can(c))return;if(!v&&body(o))return say('洞口有人擋著',1);O.pay(c);delete G.S.ops[o.id];MO.delete(o.id+v);set([[key(o),v]]);if(v){const n=o.b.ops.find(e=>e.id===o.id);if(n)O.saveOp(n)}sfx('build',1);fx.dust(o.x,o.z,5);gain('carp',8);g.tickMin(8);G.ui.hud()},{anim:'Fixing_Kneeling',tick:()=>{if(Math.random()<.05){sfx('build',.5,rn(.9,1.1));G.nz(o.x,o.z,12,'hammer')}}}),off:!O.tool('hammer')?'要有鐵鎚':tl&&!O.tool('saw')?'要有鋸子':O.can(c)?null:'材料不夠'}}
const body=o=>people().some(p=>Math.abs(p.x-o.x)<.72&&Math.abs(p.z-o.z)<.72)||G.Z.some(z=>!z.dead&&Math.abs(z.x-o.x)<.7&&Math.abs(z.z-o.z)<.7);
export function acts(add){const P_=G.P;if(P_.car||G.un)return;const B=new Set();for(const[a,e]of[[0,0],[1.1,0],[-1.1,0],[0,1.1],[0,-1.1]]){const b=bldAt(P_.x+a,P_.z+e);if(b?.sv)B.add(b)}
 for(const b of B)for(const o of b.ops){if(!o.hole)continue;const d=Math.hypot(P_.x-o.x,P_.z-o.z);if(d<1.35)add(d*.6+.1,o.x,o.z,.05,()=>({x:o.x,z:o.z,y:1.2,n:'牆上的洞',acts:[fit(o,0,C_.fill,'補牆','用木板補起來'),fit(o,0,C_.stone,'砌牆','用石塊砌起來'),fit(o,2,C_.door,'裝門','裝門',1),fit(o,3,C_.win,'裝窗戶','裝窗戶',1)]}))}}
// 自己裝的門窗：可以拆下來，變回一個洞
export const unfit=o=>o.mk?{n:o.k=='win'?'把窗戶拆下來':'把門拆下來',do:()=>g.busy(2,'拆下來',()=>{if(HM()[key(o)]!==o.mk)return;delete G.S.ops[o.id];MO.delete(o.id+o.mk);set([[key(o),1]]);O.give('wood',2);sfx('wood1',.8,1.1);G.ui.hud()},{anim:'Fixing_Kneeling'}),off:O.tool('hammer')?null:'要有鐵鎚'}:null;

// ================= 加蓋房間 =================
let PC=null;const small=p=>(A.size[p.m]?.[1]||9)*(typeof p.s=='number'?p.s:1)<1.5&&!/^(slight|tlight|upole|hydrant)/.test(p.m);
const ovl=(r,x,z,hw,hd,m=0)=>x+hw>r[0]-m&&x-hw<r[2]+m&&z+hd>r[1]-m&&z-hd<r[3]+m;
export function okRoom(r){const b=HQ(),[x0,z0,x1,z1]=r;let sh=0;for(let z=z0;z<z1;z++)for(let x=x0;x<x1;x++){if(bldAt(x+.5,z+.5))return'和房子重疊了';const a=Math.abs(x+.5-Math.round(x/P)*P),e=Math.abs(z+.5-Math.round(z/P)*P);if(a<RW+2.1||e<RW+2.1)return'太靠近馬路了';if(x==x0||x==x1-1||z==z0||z==z1-1)for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1]])if(b.at(x+u+.5,z+v+.5)>=0)sh++}
 if(sh<2)return'要貼著自己家蓋';if(TN.pits.some(p=>ovl(r,(p[0]+p[2])/2,(p[1]+p[3])/2,(p[2]-p[0])/2,(p[3]-p[1])/2,.3))||Bm.BM.some(m=>ovl(r,m.rx,m.zt-m.dz*2.5,2,2.5)))return'會擋到地下室的車道';if(b.ops.some(o=>o.front&&ovl(r,o.x+(o.ax?0:o.out*.7),o.z+(o.ax?o.out*.7:0),.4,.4)))return'會擋住大門';
 for(const q of G.B)if(q.hp>0&&ovl(r,q.x,q.z,q.hw,q.hd))return`先把${q.name||'你蓋的東西'}移走`;if(G.cars.some(c=>ovl(r,c.x,c.z,c.hl*.8,c.hl*.8)))return'有車停在這裡';if(G.Z.some(z=>!z.dead&&ovl(r,z.x,z.z,.3,.3)))return'這裡還有殭屍';if(!PC)PC=new Map(TN.props.filter(p=>p.c||p.soft).map(p=>[p.c||p.soft,p]));let w='';
 Gd.near((x0+x1)/2,(z0+z1)/2,Math.max(x1-x0,z1-z0)/2+.3,c=>{if(c.off||c.w||c.op||c.ref||!ovl(r,c.x,c.z,c.hw,c.hd))return;if(c.tree)return;if(c.fence)return w='圍籬擋著';if(c.f)return w=c.f.b?.own&&!c.f.yard?'':'門口的信箱或垃圾桶擋著';const p=PC.get(c)||c.soft;if(p&&small(p))return;if(c.bm)return;w='有東西擋著'});return w}
// 指到哪裡，就在附近找一個放得下的位置
const near=(x,z,w,d,ok)=>{const L=[];for(let a=-3;a<=3;a++)for(let e=-3;e<=3;e++){const x0=Math.round(x-w/2)+a,z0=Math.round(z-d/2)+e;L.push([Math.hypot(x0+w/2-x,z0+d/2-z),x0,z0])}L.sort((a,b)=>a[0]-b[0]);let y=null;for(const[,x0,z0]of L){const r=[x0,z0,x0+w,z0+d],q=ok(r);if(!q)return{r,why:''};if(y==null)y={r,why:q}}return y};
export const RC_=13,UZ_=UZ;
export function aim(b){const d=BUILD[b.t];if(d.op){if(G.un)return{r:[0,0,1,1],why:'要在地面上的房子裝'};const w=wallNear(b.px_,b.pz_);return{w,r:w?w.ax?[w.q,w.p-.18,w.q+1,w.p+.18]:[w.p-.18,w.q,w.p+.18,w.q+1]:[b.px_-.5,b.pz_-.2,b.px_+.5,b.pz_+.2],why:opWhy(w)}}const s=d.room||d.dig,q=b.r%2,w=s[q?1:0],e=s[q?0:1];if(d.room){if(G.un)return{r:[0,0,w,e],why:'房間要在地面上蓋'};return near(b.px_,b.pz_,w,e,okRoom)}const m=Bm.hb();if(!G.un||Bm.here()!==m)return{r:[0,0,w,e],un:1,why:'要在自己家的地下室裡挖'};return{...near(b.px_,b.pz_-UZ,w,e,r=>Bm.canDig(m,r)||(Bm.cells_(m,r)<w*e*.6?'位置和挖好的地方重疊太多':'')),un:1}}
const MAXD=220;export const area=()=>{const m=Bm.hb();let n=0;for(const r of m?.st||[])n+=(r[2]-r[0])*(r[3]-r[1]);return n};
export const tools=d=>d.op||d.room?[['hammer','鐵鎚'],['saw','鋸子']]:[['pick','十字鎬或鐵鏟']];
const hasT=k=>k=='pick'?G.S.weps.some(w=>w.id=='pickax'||w.id=='shovel')||O.has('w:pickax')||O.has('w:shovel'):O.tool(k);
export const lack=d=>tools(d).filter(([k])=>!hasT(k)).map(e=>e[1]);
export function place(){const b=G.build,d=BUILD[b.t],q=aim(b),err=t=>{say(t,1);sfx('err',.5);return false};if(q.why)return err(q.why);const L=lack(d);if(L.length)return err(`要有${L.join('和')}`);const c=O.costOf(d.cost);if(!O.can(c,1))return err('材料不夠：'+O.costTxt(c));const r=q.r,cx=(r[0]+r[2])/2,cz=(r[1]+r[3])/2+(q.un?UZ:0);if(Math.hypot(cx-G.P.x,cz-G.P.z)>RC_)return err('太遠了，走近一點');if(d.op)return putOp(q.w,d,c);const n=d.dig?Bm.cells_(Bm.hb(),r):(r[2]-r[0])*(r[3]-r[1]);if(d.dig&&area()+n>MAXD)return err(`最多挖 ${MAXD} 平方公尺，再挖會塌`);
 const pk=d.dig&&!G.S.weps.some(w=>w.id=='pickax')&&!O.has('w:pickax');G.ui.endBuild();g.busy(d.dig?Math.min(13,2.5+n*.42)*(pk?1.5:1):3.5+n*.28,d.dig?'往外挖':'加蓋房間',()=>{const y=d.dig?Bm.canDig(Bm.hb(),r):okRoom(r);if(y)return say(y,1);if(!O.can(c,1))return say('材料不夠',1);O.pay(c,1);const t=Date.now()%1e9;if(d.dig){set([[rk('d',r),t]]);const s=Math.round(n*.45);O.give('stone',s);fx.dust(cx,cz,10);thud();say(`挖好了，挖出 ${s} 塊石塊`);gain('fit',6);if(!G.S.flags.hm2)G.S.flags.hm2=1}
  else{const L=[[rKey(HQ(),r),t]],o=way(r);if(o)L.push([o.k,1]);set(L);fx.dust(cx,cz,12);sfx('build',1);say(o?o.f?'蓋好了，也打通了。家具擋在洞口，搬開就能走':'蓋好了，也和屋子打通了':o===0?'蓋好了。兩間中間本來就有門':'蓋好了。中間還隔著牆，用大鐵鎚打通')}gain('carp',10+n);G.nz(cx,cz,16,'hammer');G.hooks.nw?.(d.dig?'dig':'room',{n});g.tickMin(12+n*1.5);G.ui.hud()},{anim:d.dig?'TreeChopping_Loop':'Fixing_Kneeling',tick:()=>{if(Math.random()<.06){const u=rn(r[0],r[2]),v=rn(r[1],r[3])+(q.un?UZ:0);d.dig?thud(u,v):sfx('build',.6,rn(.8,1.1),u,v);G.nz(G.P.x,G.P.z,d.dig?11:15,'hammer');fx.dust(G.P.x+Math.sin(G.P.ry)*.8,G.P.z+Math.cos(G.P.ry)*.8,2)}}});return false}
function putOp(w,d,c){G.ui.endBuild();const k=`w.${w.b.id}.${w.ax?'x':'z'}.${w.p}.${w.q}`;g.busy(3.4,d.op==2?'開牆裝門':'開牆裝窗',()=>{const y=opWhy(w);if(y)return say(y,1);if(!O.can(c,1))return say('材料不夠',1);O.pay(c,1);const id=`${w.b.id}.h${w.ax?'x':'z'}${w.p}_${w.q}`;delete G.S.ops[id];MO.delete(id+d.op);set([[k,d.op]]);const n=w.b.ops.find(e=>e.id===id);if(n)O.saveOp(n);fx.dust(w.x,w.z,8);sfx('build',1);gain('carp',10);G.nz(w.x,w.z,16,'hammer');g.tickMin(10);say(d.op==2?'門裝好了。靠近可以拆下來':'窗戶裝好了。靠近可以釘木板、裝窗簾，或拆下來');G.ui.hud()},{anim:'Fixing_Kneeling',tick:()=>{if(Math.random()<.06){sfx(Math.random()<.5?'build':'wood2',.6,rn(.85,1.1),w.x,w.z);fx.dust(w.x,w.z,2)}}});return false}
// 新房間和屋子之間開一個口：挑中間、兩邊都沒東西擋的那一格
function way(r){const b=HQ(),L=[];for(const[ax,p,a,e,n]of[[true,r[1],r[0],r[2],-1],[true,r[3],r[0],r[2],1],[false,r[0],r[1],r[3],-1],[false,r[2],r[1],r[3],1]])for(let v=a;v<e;v++){const x=ax?v+.5:p+n*.5,z=ax?p+n*.5:v+.5;if(b.at(x,z)<0)continue;const s=segAt(b,ax,p,v);if(s?.ops.some(o=>o.k!='win'&&o.at>v&&o.at<v+1))return 0;if(!s||why({b,s,ax,p,q:v,x:ax?v+.5:p,z:ax?p:v+.5}))continue;const f=[.3,.7].some(d=>[-.25,.25].some(c=>Gd.blocked(ax?v+.5+c:p+n*d,ax?p+n*d:v+.5+c)));L.push([Math.abs(v+.5-(a+e)/2)+(f?20:0),`w.${b.id}.${ax?'x':'z'}.${p}.${v}`])}L.sort((a,b)=>a[0]-b[0]);return L[0]?{k:L[0][1],f:L[0][0]>=20}:null}

// ================= 拆掉加蓋的、填回挖開的 =================
const SD=['北','東','南','西'];const side=(r,b)=>{const dx=(r[0]+r[2])/2-b[0],dz=(r[1]+r[3])/2-b[1];return Math.abs(dx)>Math.abs(dz)?dx>0?SD[1]:SD[3]:dz>0?SD[2]:SD[0]};
const linked=(L,base)=>{const S=new Set(),q=[];const K=(x,z)=>z*W+x;const A_=new Set();for(const r of L)for(let z=r[1];z<r[3];z++)for(let x=r[0];x<r[2];x++)A_.add(K(x,z));for(const k of A_){const x=k%W,z=k/W|0;if(base(x+.5,z+.5)||[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>base(x+a+.5,z+b+.5))){S.add(k);q.push(k)}}while(q.length){const k=q.pop();for(const n of[k+1,k-1,k+W,k-W])if(A_.has(n)&&!S.has(n)){S.add(n);q.push(n)}}return S.size===A_.size};
export function list(){const o=[],b=HQ(),m=Bm.hb();for(const r of roomsOf(b))o.push({k:rKey(b,r),n:`加蓋的房間 ${r[2]-r[0]}×${r[3]-r[1]}`,d:`在屋子的${side(r,[b.cx,b.cz])}邊`,r});for(const r of dug())if((r[2]-r[0])*(r[3]-r[1])>1)o.push({k:rk('d',r),n:`挖出來的房間 ${r[2]-r[0]}×${r[3]-r[1]}`,d:`在地下室的${side(r,m?[(m.r0[0][0]+m.r0[0][2])/2,(m.r0[0][1]+m.r0[0][3])/2]:[0,0])}邊`,r,dig:1});return o}
export function undo(k){const dg=k[0]=='d',b=k[0]=='R'?TN.byId.get(k.split('.')[1]):TN.home,r=k[0]=='R'?k.split('.').slice(2).map(Number):mn(k),m=Bm.hb(),zo=dg?UZ:0;if(!HM()[k])return;const has=id=>G.S.weps.some(w=>w.id==id)||O.has('w:'+id);if(dg?!has('shovel'):!has('hammerw'))return say(dg?'要有鐵鏟才能填回去':'要有大鐵鎚才能拆',1);const cx=(r[0]+r[2])/2,cz=(r[1]+r[3])/2+zo;if(Math.hypot(cx-G.P.x,cz-G.P.z)>16)return say('走到旁邊才能動手',1);
 const chk=()=>{const o=(x,z,h=.3,e=.3)=>ovl(r,x,z-zo,h,e,.1)&&(z>UZ-2)===dg;if(people().some(p=>o(p.x,p.z)))return'裡面還有人，先出來';if(G.B.some(q=>o(q.x,q.z,q.hw,q.hd)))return'裡面還有東西，先搬走';if(G.cars.some(c=>o(c.x,c.z,1,1)))return'裡面停著車';const L=(dg?dug():roomsOf(b)).filter(q=>q.join()!==r.join());if(!linked(L,dg?(x,z)=>Bm.inR(m.r0,x,z):B0.get(b).at))return'還有別的房間連在它後面，先拆那一間';return''};const y=chk();if(y)return say(y,1);const n=(r[2]-r[0])*(r[3]-r[1]);
 g.busy(3+n*.2,dg?'填回去':'拆房間',()=>{const y=chk();if(y)return say(y,1);const L=[[k,0]];if(!dg){/* 只屬於這一間的門窗、破洞一起清掉；和屋子之間打通的口也補回來 */for(const e in HM()){if(e.startsWith('l.'+b.id+'.'+r[0]+'_'+r[1]+'.')){L.push([e,0]);continue}if(!e.startsWith('w.'+b.id+'.'))continue;const[,,a,p,q]=e.split('.'),x=a=='x'?+q+.5:+p,z=a=='x'?+p:+q+.5;if(ovl(r,x,z,.05,.05)){L.push([e,0]);delete G.S.ops[`${b.id}.h${a}${p}_${q}`]}}O.give('wood',Math.round(n*.5))}set(L);fx.dust(cx,cz,12);dg?thud():sfx('wood1',1,.7);say(dg?'填回去了':'拆掉了，拿回一些木板');g.tickMin(10+n);G.ui.hud()},{anim:'TreeChopping_Loop'})}
// 畫面上的房間高度（給鏡頭用）
export const hAt=(b,x,z)=>{for(const r of b.ad||[])if(x>=r[0]&&x<r[2]&&z>=r[1]&&z<r[3])return HA;return b.h};
