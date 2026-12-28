// 野外的動物：森林裡的鹿、半夜來偷雞的狐狸。森林和水邊也長著藥草、蘑菇、野草莓
import {A,T,animal} from './assets.js';
import {X,fx,puff} from './gfx.js';
import {G,rn,pick,clamp,angd,gain,lvl,mates} from './actors.js';
import {TN,Gd,onRoad,blockAt,W,H,gw,inX} from './town.js';
import {bldAt} from './stream.js';
import * as O from './ops.js';
import * as Ck from './cook.js';
import * as Wt from './water.js';
import * as g from './game.js';
import * as Lv from './live.js';
import * as Ci from './cinema.js';
import {tell,RX} from './bus.js';
import {sfx} from './sfx.js';
const say=(t,b)=>G.say(t,b);
const R0=s=>()=>{s.v=(s.v*16807)%2147483647;return(s.v-1)/2147483646};
const frst=(x,z)=>String(blockAt(x,z)||' ')[0]=='f'&&!(Math.abs(x-Ci.C.x)<30&&Math.abs(z-Ci.C.z)<30);
const open=(x,z,r=.7)=>!Gd.blocked(x,z)&&!bldAt(x,z)&&!onRoad(x,z)&&!Wt.lakeAt(x,z,1.2)&&[[r,0],[-r,0],[0,r],[0,-r]].every(([a,b])=>!Gd.blocked(x+a,z+b));
// ---- 長在野外的東西。小鎮生成完才加在最後面，編號不會變
// 東區的野草、蘑菇和鹿：接在後面
export function gen2(){const S=[...SP];gen(640);SP.unshift(...S);SP.forEach((s,i)=>s.i=i)}
export function gen(X0=0){const r=R0({v:77123+X0}),L=[['herb4','herb',X0?34:64,1.05],['shroom4','shroom',X0?20:46,1.1],['sberry4','berry',X0?10:20,.8]];for(const[m,it,n,s]of L)for(let k=0,t=0;k<n&&t<4000;t++){const x=X0+6+r()*(gw()-X0-12),z=6+r()*(H-12);const lk=it=='herb'&&k%3==0?Wt.lakeAt(x,z,9):null;if(!(lk||frst(x,z))||!open(x,z,.5)||TN.props.some(p=>p.wild&&Math.hypot(p.x-x,p.z-z)<5))continue;TN.props.push({i:TN.props.length,m,x,z,r:r()*6.28,s:s*(.85+.3*r()),y:0,tint:null,k:1,wild:1,it,veg:1});k++}
 // 鹿群住的地方
 SP.length=0;const q=R0({v:5511+X0});for(let t=0;SP.length<(X0?4:9)&&t<6000;t++){const x=X0+14+q()*(gw()-X0-28),z=14+q()*(H-28);if(!frst(x,z)||!open(x,z,1.5)||SP.some(s=>Math.hypot(s.x-x,s.z-z)<62)||[[14,0],[-14,0],[0,14],[0,-14]].some(([a,b])=>onRoad(x+a,z+b)))continue;const n=2+(q()*3|0),i=SP.length;SP.push({i,x,z,n,st:q()<.55})}}
const SP=[];export const spots=()=>SP;
// 鹿群的地方後來蓋了別的（煉油廠、新街區）：那一群就不出現。只做記號，編號不變
export function clean(bad){let n=0;for(const s of SP){s.no=bad(s.x,s.z)||bldAt(s.x,s.z)||onRoad(s.x,s.z)||TN.pads.some(p=>!p.y&&(p.m=='concrete'||p.m=='asphalt')&&Math.abs(s.x-p.x)<p.w/2&&Math.abs(s.z-p.z)<p.d/2)?1:0;n+=s.no}return n}
const BACK=6; // 打到的鹿幾天後又有新的
const alive=(i,j)=>{const v=G.S.px?.['w'+i+'_'+j];return!v||G.S.day-v>=BACK};
// ---- 一隻野生動物
class Wild{constructor(k,s,x,z,id){this.k=k;this.id=id;this.b=animal(k,s);this.x=x;this.z=z;this.hx=x;this.hz=z;this.ry=rn(0,6.28);this.st='idle';this.t=rn(1,5);this.hp={deer:46,stag:78,fox:24}[k];this.rad=k=='fox'?.34:.5;this.wl=1;this.dead=false;this.e=0;this.b.root.scale.setScalar(k=='deer'&&s?.72:1);X.scene.add(this.b.root)}
 kill(){this.b.root.removeFromParent();this.b.mesh.skeleton.dispose()}
 shot(d,dx,dz){if(this.dead)return;this.hp-=d;fx.blood(this.x,.9,this.z,dx,dz,4);sfx('flesh2',.5,1.2,this.x,this.z);if(this.hp<=0){tell('wild',{t:'k',id:this.id,x:+this.x.toFixed(1),z:+this.z.toFixed(1),r:+this.ry.toFixed(2)});this.fall()}else this.flee(this.x-dx*5,this.z-dz*5)}
 fall(){this.dead=true;this.b.die();this.dT=0;if(this.id[0]=='w')(G.S.px||(G.S.px={}))[this.id]=G.S.day}
 flee(x,z){if(this.dead)return;let a=Math.atan2(this.x-x,this.z-z);for(const k of[0,.5,-.5,1,-1,1.5,-1.5,2.2]){const q=a+k;if(!Gd.blocked(this.x+Math.sin(q)*3,this.z+Math.cos(q)*3)){a=q;break}}this.st='run';this.t=rn(3.2,5.2);this.a=a}
 update(dt){const P=G.P;let mv=0;if(this.dead){this.b.update(dt,'idle',1,0);this.dT+=dt;this.put();return}this.t-=dt;
  if(this.k!='fox')for(const M of [P,...mates()]){if(M.dead)continue;const d=Math.hypot(M.x-this.x,M.z-this.z),c=M.car;if(d<(c?26:M.crouch?(Math.sin(this.ry)*(M.x-this.x)+Math.cos(this.ry)*(M.z-this.z)>0&&this.st!='eat'?4.4:1.5):Math.hypot(M.vx||0,M.vz||0)>4||M.rd!=null||M===P&&G.S.rd?16:11)&&(this.st!='run'||this.t<.6)){if(this.st!='run'&&d<24&&!al){al=1;setTimeout(()=>al=0,900)}this.flee(M.x,M.z)}}
  if(this.st=='run'){const v=this.k=='fox'?7:8.6;let q=this.a;if(Gd.blocked(this.x+Math.sin(q)*1.6,this.z+Math.cos(q)*1.6)){for(const k of[.6,-.6,1.2,-1.2,2,-2])if(!Gd.blocked(this.x+Math.sin(q+k)*1.8,this.z+Math.cos(q+k)*1.8)){this.a=q=q+k;break}}this.ry+=angd(this.ry,q)*Math.min(1,dt*7);const x=this.x+Math.sin(this.ry)*v*dt,z=this.z+Math.cos(this.ry)*v*dt;if(!Gd.blocked(x,z)&&inX(x,3)&&z>3&&z<H-3){this.x=x;this.z=z}else this.a+=1.4*dt*6;mv=v;if(this.t<0){this.st='idle';this.t=rn(2,5);this.hx=this.x;this.hz=this.z}}
  else if(this.st=='walk'){const dx=this.tx-this.x,dz=this.tz-this.z,d=Math.hypot(dx,dz);if(d<.4||this.t<0||Gd.blocked(this.x+dx/d*.7,this.z+dz/d*.7)){this.st=Math.random()<.65?'eat':'idle';this.t=rn(3,9)}else{const a=angd(this.ry,Math.atan2(dx,dz));this.ry+=clamp(a,-dt*2.2,dt*2.2);mv=.9*Math.max(0,1-Math.abs(a)*.8);this.x+=Math.sin(this.ry)*mv*dt;this.z+=Math.cos(this.ry)*mv*dt}}
  else if(this.t<0){const a=rn(0,6.28),r=rn(1,9);this.tx=this.hx+Math.sin(a)*r;this.tz=this.hz+Math.cos(a)*r;this.st='walk';this.t=9}
  this.b.update(dt,mv>3?'run':mv>.05?'walk':'idle',mv>3?1.15:1,this.st=='eat'?1:0);this.put()}
 put(){const r=this.b.root;r.position.set(this.x,.01+G.gy(this.x,this.z),this.z);r.rotation.y=this.ry}}
let al=0;const AC=new Map();let sT=0,fox=null,F_=null;
export function clear(){for(const e of AC.values())e.kill();AC.clear();fox?.a.kill();fox=null;G.wl=[];sT=0}
export function tick(dt){const S=G.S,P=G.P;if(!S||G.title)return;if(G.un){G.wl=[];return}
 if((sT-=dt)<=0){sT=.6;const see=new Set();for(const s of SP){if(s.no||Math.hypot(s.x-P.x,s.z-P.z)>86)continue;for(let j=0;j<s.n;j++){const id='w'+s.i+'_'+j;const e=AC.get(id);if(e){if(!e.dead||e.dT<150)see.add(id);continue}if(!alive(s.i,j)||G.phase=='prep')continue;const a=j*2.4+s.i,r=2+j*1.6;let x=s.x+Math.sin(a)*r,z=s.z+Math.cos(a)*r;if(Gd.blocked(x,z)){x=s.x;z=s.z}AC.set(id,new Wild(j==0&&s.st?'stag':'deer',j>1?1:0,x,z,id));see.add(id)}}
  for(const[id,e]of AC)if(!see.has(id)&&Math.hypot(e.x-P.x,e.z-P.z)>60||e.gone){e.kill();AC.delete(id)}}
 G.wl=[];for(const e of AC.values()){const d=Math.hypot(e.x-P.x,e.z-P.z);e.b.root.visible=d<70;if(d<90){e.ac=(e.ac||0)+dt;if(d>30&&e.ac<.08)continue;e.update(e.ac);e.ac=0}if(!e.dead)G.wl.push(e)}
 foxTick(dt);if(fox&&!fox.a.dead)G.wl.push(fox.a)}
// 槍聲會把鹿嚇跑
export const scare=(x,z,r)=>{if(r<20)return;for(const e of AC.values())if(!e.dead&&Math.hypot(e.x-x,e.z-z)<Math.min(60,r*1.1))e.flee(x,z);if(fox&&fox.st!='out'&&Math.hypot(fox.a.x-x,fox.a.z-z)<30)foxOff(1)};
// 自動瞄準：沒有殭屍的時候才瞄鹿
G.hooks.wtgt=(P,r)=>{let b=null,m=1e9;for(const e of G.wl||[]){const dx=e.x-P.x,dz=e.z-P.z,d=Math.hypot(dx,dz);if(d>r||e.dead||r<5)continue;const a=Math.abs(angd(P.ry,Math.atan2(dx,dz)));if(a>1.1)continue;const s=d+a*3;if(s<m&&Gd.los(P.x,P.z,dx/(d||1),dz/(d||1),d,1)>d-.4){m=s;b=e}}return b};
const meatOf=e=>e.k=='fox'?{cloth:2}:Ck.rolls({},'vmeat',e.k=='stag'?6:4,.1+.03*lvl('rear')+.02*lvl('sneak'));
const carve=e=>g.busy(3.4,e.k=='fox'?'剝皮':'取鹿肉',()=>{if(e.gone)return;e.gone=1;tell('wild',{t:'t',id:e.id});const o=meatOf(e);if(e.k=='stag')o.antler=1;for(const k in o)O.give(k,o[k]);sfx('chop',.8);gain('cook',2);gain('rear',4);g.tickMin(12);say('得到 '+Ck.list(o));G.ui.hud()},{anim:'Fixing_Kneeling'});
// 蹲著從背後慢慢靠近，摸得到就能一刀解決，接著直接取肉
function slay(e){const P=G.P,dx=e.x-P.x,dz=e.z-P.z,d=Math.hypot(dx,dz)||1;if(e.dead||d>3)return say('牠跑掉了',1);P.ry=Math.atan2(dx,dz);P.once?.('Sword_Attack',.6);sfx('swing1',.4,.9);e.shot(9999,dx/d,dz/d);gain('sneak',6);gain('rear',3);setTimeout(()=>{if(e.dead&&!e.gone&&!P.dead&&Math.hypot(e.x-P.x,e.z-P.z)<3.2)carve(e)},650)}
export function acts(add){const P=G.P;if(P.car)return;for(const e of[...AC.values(),...(fox?[fox.a]:[])]){if(!e.dead){const d=Math.hypot(e.x-P.x,e.z-P.z);if(d<2.5)add(d*.4,e.x,e.z,0,()=>({x:e.x,z:e.z,y:1,n:{deer:'鹿',stag:'公鹿',fox:'狐狸'}[e.k],acts:[{n:'直接宰殺',do:()=>slay(e),off:O.blade()?null:'要有刀、斧頭或鋸子'}]}));continue}if(e.gone||e.dT<.8)continue;const d=Math.hypot(e.x-P.x,e.z-P.z);if(d<1.5)add(d*.6,e.x,e.z,0,()=>({x:e.x,z:e.z,y:.7,n:{deer:'鹿',stag:'公鹿',fox:'狐狸'}[e.k],acts:[{n:e.k=='fox'?'剝皮':'取肉',do:()=>carve(e),off:O.blade()?null:'要有刀、斧頭或鋸子'}]}))}}
// ---- 狐狸：半夜跑來禽舍叼一隻走。有鵝、有狗、有人靠近就會跑
const SM=['hen','duck','rabbit'];
const prey=b=>(b.an||[]).filter(a=>SM.includes(a[0]));
export function hour(h){const S=G.S;if(!G.auth||!S.la||S.day<3||!(h>=22||h<4))return;if(S.flags.foxd===S.day||Math.random()>.12)return;const L=G.B.filter(b=>b.t=='coop'&&b.hp>0&&prey(b).length);if(!L.length)return;S.flags.foxd=S.day;const b=pick(L),nr=[G.P,...mates()].some(M=>!M.dead&&Math.hypot(M.x-b.x,M.z-b.z)<62);
 if((b.an||[]).some(a=>a[0]=='goose'&&Lv.grown(a))){g.wsay('半夜鵝叫了一陣，把狐狸趕跑了');return}
 if(!nr||G.sleep){if(S.dog&&S.ldg&&S.dog.st!='down'){g.wsay(`${S.dog.nm||'狗'}把狐狸趕跑了`);return}if(Math.random()<.75)steal(b);return}
 const a=rn(0,6.28);let x=b.x+Math.sin(a)*26,z=b.z+Math.cos(a)*26;const d={t:'f',b:b.id,x:+x.toFixed(1),z:+z.toFixed(1)};tell('wild',d);foxIn(d)}
function steal(b){const L=prey(b);if(!L.length)return;const a=pick(L);b.an.splice(b.an.indexOf(a),1);Lv.sync();g.wsay(`狐狸叼走了${Lv.names(a)}（${Lv.K[a[0]].n}）。養鵝或養狗就不怕`,1);G.hooks.nw?.('fox',{n:Lv.names(a)})}
function foxIn(d){const b=G.B.find(b=>b.id==d.b);if(!b)return;fox?.a.kill();const a=new Wild('fox',Math.random()<.3?1:0,d.x,d.z,'fx');fox={a,b,st:'in',t:0};sfx('v_fox',.8,1,d.x,d.z);if(Math.hypot(b.x-G.P.x,b.z-G.P.z)<45)say('外面有狐狸的聲音，牠想進禽舍',1)}
function foxOff(tl){if(!fox||fox.st=='out')return;fox.st='out';fox.t=0;fox.a.flee(G.P.x,G.P.z);fox.a.t=6;if(tl)tell('wild',{t:'o'})}
function foxTick(dt){if(!fox)return;const a=fox.a,b=fox.b,P=G.P;fox.t+=dt;if(a.dead){a.update(dt);if(a.dT>120||a.gone){a.kill();fox=null}return}
 if(fox.st=='in'){const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);if(d<2.3||fox.t>20){fox.st='dig';fox.t=0}else{a.ry+=angd(a.ry,Math.atan2(dx,dz))*Math.min(1,dt*5);const v=4.6*dt;a.x+=Math.sin(a.ry)*v;a.z+=Math.cos(a.ry)*v;a.b.update(dt,'run',.8,0)}}
 else if(fox.st=='dig'){a.b.update(dt,'idle',1,1);if(Math.random()<dt*5)fx.dust(a.x+Math.sin(a.ry)*.4,a.z+Math.cos(a.ry)*.4,1,0x5b4129);if(fox.t>11){if(G.auth&&b.hp>0){steal(b);tell('wild',{t:'o'})}foxOff()}}
 else{a.update(dt);if(fox.t>7||Math.hypot(a.x-P.x,a.z-P.z)>55){a.kill();fox=null;return}}
 a.put();if(fox.st!='out'&&!P.dead&&Math.hypot(a.x-P.x,a.z-P.z)<(P.crouch?1.5:5)){foxOff(1);gain('rear',4);say('狐狸被你嚇跑了')}}
RX.wild=d=>{if(d.t=='k'){const e=AC.get(d.id)||(d.id=='fx'&&fox?.a);if(e&&!e.dead){e.x=d.x;e.z=d.z;e.ry=d.r;e.fall()}else if(!e&&d.id[0]=='w')(G.S.px||(G.S.px={}))[d.id]=G.S.day}else if(d.t=='t'){const e=AC.get(d.id)||(d.id=='fx'&&fox?.a);if(e)e.gone=1}else if(d.t=='f')foxIn(d);else if(d.t=='o'){if(fox&&fox.st!='out'){fox.st='out';fox.t=0;fox.a.flee(fox.b.x,fox.b.z);fox.a.t=6}}};
export const dbg=()=>({SP,AC,fox,foxIn});
