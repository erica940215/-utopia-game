// 殭屍發電機：用捕捉桿套住一隻殭屍，關進跑步機，前面吊一塊肉，牠就會一直跑，替家裡發電
// 肉吃完沒換，牠會開始撞籠子，最後自己出來
import {A,T,U,prop} from './assets.js';
import {X,fx,puff,isPhone} from './gfx.js';
import {G,rn,pick,clamp,angd,gain,lvl,Zombie,mates,isDn,isHd} from './actors.js';
import {Gd,UZ} from './town.js';
import {bldAt} from './stream.js';
import {ZT,ITEMS} from './data.js';
import * as O from './ops.js';
import * as g from './game.js';
import {ask,tell,RX} from './bus.js';
import {sfx,loop} from './sfx.js';
const say=(t,b)=>G.say(t,b);
// 每種殭屍一小時發幾度電、籠子一小時磨損多少
export const KW={walker:[5,.35],crawler:[2.5,.2],runner:[9,.8],armor:[7,.9],brute:[13,2]};
const NMZ={walker:'遊蕩者',crawler:'蹣跚者',runner:'奔跑者',armor:'重裝殭屍',brute:'巨漢'};
export const MEAT=22,MMAX=66,BREAK=10; // 一塊肉撐幾小時、最多掛多少、餓幾小時會衝出來
const hasP=()=>O.tool('cpole');
export const canCap=z=>!z.dead&&KW[z.type]&&!z.t.hu&&!z.ep;
// 現在套得住嗎：倒在地上、被夾住、還沒發現你
const easy=z=>isDn(z)||isHd(z)||z.mode<2;
// S.zl = [種類, 長相, 大小, 血量比例]
export const held=()=>G.S?.zl||null;

// ---- 套住、放開
let hz=null,wob=0;
export function cap(z){const S=G.S;if(!z||z.dead||S.zl)return;if(!easy(z))return say('牠正盯著你。先把牠推倒，或繞到背後',1);g.busy(isDn(z)?.8:1.15,'套住牠',()=>{if(z.dead||S.zl)return;if(Math.hypot(z.x-G.P.x,z.z-G.P.z)>3)return say('沒套到');const ch=isDn(z)||isHd(z)?1:.82+.03*lvl('sneak');if(Math.random()>ch){z.net?ask('td',{t:'al',i:z.id}):z.alert();return say('牠掙脫了！',1)}ask('td',{t:'cap',i:z.id})},{anim:'Interact'})}
function got(d){const S=G.S;S.zl=d.z;S.zlx=[d.x,d.y];sfx('cloth',.8);sfx('z2',.6,1.1);gain('sneak',8);say('套住了！慢慢走，帶回去關進跑步機。被打到可能會鬆手');G.ui.hud()}
const mkZ=(d,x,z,o={})=>Zombie.get(d[0],x,z,{v:d[1],s:d[2],...o});
export function free(calm){const S=G.S,P=G.P,d=S.zl;if(!d)return;const x=hz?hz.x:P.x+Math.sin(P.ry)*1.7,z=hz?hz.z:P.z+Math.cos(P.ry)*1.7;S.zl=null;drop();ask('td',{t:'put',z:d,x:+x.toFixed(2),y:+z.toFixed(2),c:calm?1:0})}
function drop(){if(hz){hz.remove();hz=null}pole&&(pole.visible=false)}
RX.td=(d,M)=>{const S=G.S,me=G.net?.me??0,to=M?M.id:me;
 if(d.t=='cap'){const z=G.Z.find(z=>z.id==d.i&&!z.dead);if(!z||z.net)return;const e=[z.type,z.v,+z.s.toFixed(3),+(z.hp/z.max).toFixed(2),z.hn||0,z.hw||''],r={t:'got',to,z:e,x:+z.x.toFixed(2),y:+z.z.toFixed(2)};G.Z.splice(G.Z.indexOf(z),1);z.remove();if(M)tell('td',r);else got(r)}
 else if(d.t=='got'){if(d.to===G.net?.me)got(d)}
 else if(d.t=='al'){const z=G.Z.find(z=>z.id==d.i);z&&!z.net&&z.alert()}
 else if(d.t=='put'){if(!G.auth)return;let[x,y]=[d.x,d.y];if(Gd.blocked(x,y)){const p=near(x,y);if(p)[x,y]=p}const z=mkZ(d.z,x,y,{});z.hp=z.max*clamp(d.z[3]||1,.2,1);z.hold=d.c?1.8:.9;if(!d.c)z.alert();G.Z.push(z)}
 else if(d.t=='in'){const b=G.B.find(b=>b.id==d.b);if(!b||b.ex?.z)return;b.ex={...b.ex,z:d.z,m:b.ex?.m||0,a:0,d:S.day};sfx('metal1',.7,1,b.x,b.z);G.hooks.nw?.('tread',{})}
 else if(d.t=='mt'){const b=G.B.find(b=>b.id==d.b);if(b){b.ex={...b.ex,m:Math.min(MMAX,(b.ex?.m||0)+d.n*MEAT),a:0};sfx('flesh1',.6,1,b.x,b.z)}}
 else if(d.t=='sm'){const b=G.B.find(b=>b.id==d.b);if(b)b.ex={...b.ex,s:S.day+1}}
 else if(d.t=='out'){const b=G.B.find(b=>b.id==d.b);if(b)burst(b,1)}
 else if(d.t=='fx'){const b=G.B.find(b=>b.id==d.b);if(b)boom(b)}};
const near=(x,z)=>{for(let r=1;r<4;r+=.6)for(let i=0;i<10;i++){const a=i*.628,u=x+Math.sin(a)*r,v=z+Math.cos(a)*r;if(!Gd.blocked(u,v))return[u,v]}return null};
const front=(b,k=1)=>{const a=b.r*Math.PI/2;return[b.x+Math.sin(a)*2.1*k,b.z+Math.cos(a)*2.1*k]};

// ---- 每小時：發電、吃肉、餓了就撞
export function hour(h){const S=G.S;if(!G.auth)return;for(const b of G.B){if(b.t!='tread'||!(b.hp>0)||!b.ex?.z)continue;const e={...b.ex},[kw,wr]=KW[e.z[0]]||KW.walker;if(e.m>0){e.m=Math.max(0,e.m-1);e.a=0;S.pw=Math.min(180,S.pw+kw);b.hp=Math.max(1,b.hp-wr);if(!e.m)g.wsay('跑步機上的肉吃完了。再不換，牠會自己出來',1)}else{e.a=(e.a||0)+1;if(e.a<4)S.pw=Math.min(180,S.pw+kw*.3);b.hp=Math.max(1,b.hp-(e.a>3?8:2)*(e.z[0]=='brute'?1.6:1));if(e.a==4){g.wsay('關在跑步機裡的殭屍開始撞籠子了',1);sfx('metal2',.6,1,b.x,b.z)}else if(e.a==BREAK-2)g.wsay('籠子快撐不住了！',1)}b.ex=e;if(e.a>=BREAK||b.hp<=1)burst(b)}}
function boom(b){sfx('metal1',1,.8,b.x,b.z);fx.dust(b.x,b.z,10);for(let i=0;i<8;i++)fx.spark(b.x+rn(-.7,.7),rn(.5,2),b.z+rn(-1,1),2);if(Math.hypot(b.x-G.P.x,b.z-G.P.z)<30)X.shake=.4}
function burst(b,on){const e=b.ex;if(!e?.z)return;const d=e.z,p=near(...front(b))||front(b);b.ex={...e,z:0,a:0};if(!on){b.hp=Math.max(12,b.hp*.4);boom(b);tell('td',{t:'fx',b:b.id})}
 const z=mkZ(d,p[0],p[1],{});z.hp=z.max*(on?.9:1.25);if(!on)z.rage=14;z.alert();G.Z.push(z);if(!on){g.wsay('跑步機上的殭屍衝出來了！',1);g.wban('牠跑出來了','跑步機的肉吃完太久，籠子被撞開了',true);if(G.sleep)G.hooks.wake?.('家裡有殭屍！');G.nz(b.x,b.z,26,'bang');G.hooks.nw?.('tesc',{})}}

// ---- 能做的事
export const kw=b=>b.ex?.z&&b.ex.m>0?KW[b.ex.z[0]]?.[0]||0:0;
export const title=b=>{const e=b.ex;if(!e?.z)return'空的跑步機';return`${NMZ[e.z[0]]}・${e.m>0?`每小時 ${kw(b)} 度・肉剩 ${e.m} 小時`:`沒有肉了${e.a>3?'，正在撞籠子':''}`}`};
export const urgent=b=>b.ex?.z&&!(b.ex.m>6);
export function acts(b,q){const S=G.S,e=b.ex||{};if(S.zl&&!e.z)q('關進去',()=>{const d=S.zl;if(!d||b.ex?.z)return;g.busy(1.4,'關進跑步機',()=>{if(!S.zl||b.ex?.z)return;S.zl=null;drop();ask('td',{t:'in',b:b.id,z:d});gain('mech',10);say(`${NMZ[d[0]]}開始跑了。記得掛肉，一塊可以跑 ${MEAT} 小時`);G.ui.hud()})});
 if(e.z||!S.zl)q(`掛一塊肉${e.m>0?`（剩 ${e.m} 小時）`:''}`,()=>{const k=O.alts('meat').find(k=>O.exact(k)>0);if(!k)return;g.busy(1,'掛肉',()=>{if(!O.payX(k,1))return say('沒有生肉了');ask('td',{t:'mt',b:b.id,n:1});say(`掛上${ITEMS[k].n}，牠跑得更起勁了`);G.ui.hud()})},(e.m||0)>MMAX-MEAT?'還有很多肉':O.alts('meat').some(k=>O.exact(k)>0)?null:'要有生肉。雞、豬、鹿、兔子的都可以');
 if(e.z){q('抽一管血',()=>g.busy(1.8,'抽血',()=>{if(b.ex?.s===S.day+1)return;ask('td',{t:'sm',b:b.id});O.give('vsam');sfx('hiss',.4,1.6);gain('aid',8);say('拿到病毒樣本');G.ui.hud()},{anim:'Interact'}),e.s===S.day+1?'今天抽過了，明天再來':null);
  if(S.inv.cureS>0&&G.hooks.cureIn)q('打一針解藥',()=>G.hooks.cureIn(b));
  q('打開籠子',()=>g.busy(.8,'開鎖',()=>ask('td',{t:'out',b:b.id})))}
 q('查看電量',()=>say(`家裡存著 ${Math.round(S.pw)} 度電${kw(b)?`，這台每小時補 ${kw(b)} 度，晚上也不會停`:''}`))}
export function find(add){const S=G.S,P=G.P;if(P.car)return;if(S.zl){add(1.6,P.x+Math.sin(P.ry),P.z+Math.cos(P.ry),.2,()=>({x:hz?hz.x:P.x,z:hz?hz.z:P.z,y:1.9,n:'套住的'+NMZ[S.zl[0]],acts:[...(S.inv.cureS>0&&G.hooks.cureHeld?[{n:'打一針解藥',do:()=>G.hooks.cureHeld()}]:[]),{n:'放開牠',do:()=>free(1)}]}));return}
 let hp_=0;for(const z of G.Z){const d=Math.hypot(z.x-P.x,z.z-P.z);if(d>1.9||!canCap(z)||!easy(z))continue;if(!hp_&&!(hp_=hasP()?1:2))continue;if(hp_>1)return;add(d*.3-.9,z.x,z.z,0,()=>({x:z.x,z:z.z,y:isDn(z)?.5:1.9,n:NMZ[z.type],acts:[{n:'用捕捉桿套住',do:()=>cap(z)}]}))}}
G.hooks.zlHurt=()=>{const S=G.S;if(S.zl&&Math.random()<.34){say('手一鬆，牠跑掉了！',1);free()}};

// ---- 畫面
let pole=null;const V1=new T.Vector3(),V2=new T.Vector3(),FZ=new T.Vector3(0,0,1),VW=new Map(),PM=new Map();
// 一隻只拿來看的殭屍
function show(z,dt,mv,run,y,hid){z.pd=Math.hypot(z.x-G.P.x,z.z-G.P.z);z.pdT=z.pd;z.vis=!hid;z.k.root.visible=!hid;if(hid)return;z.mode=2;const a=run?z.walkA:mv>.12?z.slowA:z.idleA;z.go(a,run?clamp(mv/2.7,.8,1.7):mv>.12?clamp(mv/.85,.7,2.4):1);z.acc+=dt;const f=z.m.userData.flash;f.value*=Math.exp(-dt*12);z.anim(dt,true,z.pd<14);z.k.root.position.set(z.x,y,z.z);z.k.root.rotation.y=z.ry}
function lead(dt,M,d,z,pl){const a=M.ry,L=1.72;wob+=dt;const s=Math.sin(wob*2.3+M.x*.3)*.16+Math.sin(wob*5.1)*.06,w=a+s,x=M.x+Math.sin(w)*L,y=M.z+Math.cos(w)*L;const q=1-Math.exp(-dt*9);let nx=z.x+(x-z.x)*q,nz=z.z+(y-z.z)*q;if(Math.hypot(nx-M.x,nz-M.z)<1.2){nx=M.x+Math.sin(w)*1.3;nz=M.z+Math.cos(w)*1.3}const mv=Math.hypot(nx-z.x,nz-z.z)/Math.max(dt,.004);z.x=nx;z.z=nz;const back=Math.sin(wob*.6)>.78;z.ry+=angd(z.ry,back?a+Math.PI:a+s*1.5)*Math.min(1,dt*5);show(z,dt,Math.max(mv,.0),false,(bldAt(nx,nz)?.04:G.gy(nx,nz)),!M.root.visible);
 // 桿子：從手到脖子
 const h=M.k.B.WrR,n=z.k.B.Neck||z.k.B.Head;z.bones();h.getWorldPosition(V1);n.getWorldPosition(V2);pl.visible=M.root.visible;const dir=V2.sub(V1),l=dir.length();pl.position.copy(V1);pl.quaternion.setFromUnitVectors(FZ,dir.normalize());pl.scale.z=clamp(l/1.55,.6,1.25)}
class Mill{constructor(b){this.b=b;const g_=this.g=new T.Group();g_.position.set(b.x,b.g.position.y,b.z);g_.rotation.y=b.r*Math.PI/2;X.scene.add(g_);const n=this.n=16;this.s=new T.InstancedMesh(A.geo.trslat,A.mats.prop,n);this.s.frustumCulled=false;this.s.receiveShadow=true;g_.add(this.s);this.mt=prop('trmeat');this.mt.position.set(0,2.32,1.55);g_.add(this.mt);this.bl=prop('trbulb');this.bl.position.set(1.02,1.35,.3);g_.add(this.bl);this.p=0;this.v=0;this.z=null;this.gr=rn(6,14);this.lp={x:b.x,y:1.5,z:b.z,i:0,r:8,c:0xffcf8a,always:1,core:1};G.lamps.push(this.lp);this.belt()}
 belt(){const m=M4;for(let i=0;i<this.n;i++){const u=((i/this.n+this.p)%1+1)%1;m.makeTranslation(0,.222,1.13-u*2.26);this.s.setMatrixAt(i,m)}this.s.instanceMatrix.needsUpdate=true}
 tick(dt,d){const b=this.b,e=b.ex||{},on=e.z&&e.m>0,ang=e.z&&!on&&e.a>3,q=e.z?KW[e.z[0]]:null;const vt=on?e.z[0]=='runner'?3.1:e.z[0]=='crawler'?.55:1.25:e.z&&!ang?.4:0;this.v+=(vt-this.v)*Math.min(1,dt*1.6);this.p+=this.v*dt/2.26;if(this.v>.02)this.belt();this.mt.visible=!!(e.m>0);this.mt.rotation.x=Math.sin(U.time.value*2.1)*.09*(1+this.v*.3);this.mt.rotation.z=Math.sin(U.time.value*1.5)*.07;const lit=this.v>.3;this.lp.i=lit?15*(.9+.1*Math.sin(U.time.value*9)):0;this.lp.on=lit;this.bl.visible=lit;
  if(e.z){const k=e.z.join();if(this.k!==k){this.z?.remove();this.z=mkZ(e.z,b.x,b.z);this.k=k}const z=this.z,a=b.r*Math.PI/2,s=Math.sin(a),c=Math.cos(a);let lx=Math.sin(U.time.value*.9)*.08,lz=.12+Math.sin(U.time.value*.7)*.1,ry=a;if(ang){const t=U.time.value*.45,w=Math.floor(t)%3,u=Math.abs(Math.sin(t*Math.PI*3));lx=[.28,-.28,0][w]*u;lz=w==2?-.6*u:.35*u;ry=a+[1.5,-1.5,3.1][w];if((this.bt=(this.bt||0)-dt)<0){this.bt=rn(1.4,3);sfx('metal2',.5,rn(.75,1),b.x,b.z);b.g.position.x=b.x+rn(-.03,.03);z.fl_.hit(rn(-5,5),2,6);G.auth&&G.nz(b.x,b.z,13,'bang')}}z.x=b.x+lx*c+lz*s;z.z=b.z-lx*s+lz*c;z.ry+=angd(z.ry,ry)*Math.min(1,dt*6);show(z,dt,on?Math.max(this.v,.6):ang?.9:.3,on&&(e.z[0]=='runner'),b.g.position.y+.2,d>38);
   if((this.gr-=dt)<0){this.gr=rn(14,30);if(d<20)sfx('z'+(1+(Math.random()*4|0)),.22,rn(.8,1.1),b.x,b.z)}}
  else if(this.z){this.z.remove();this.z=null;this.k=''}}
 kill(){this.z?.remove();this.g.removeFromParent();const i=G.lamps.indexOf(this.lp);if(i>=0)G.lamps.splice(i,1)}}
const M4=new T.Matrix4();
export function clear(){drop();for(const m of VW.values())m.kill();VW.clear();for(const m of PM.values()){m.z.remove();m.p.removeFromParent()}PM.clear();if(pole){pole.removeFromParent();pole=null}loop('belt',0)}
export function tick(dt){const S=G.S,P=G.P;if(!S)return;
 if(S.zl){if(P.dead||P.car||G.un){if(P.car)say('車子載不了牠，牠掙脫了',1);free()}else{if(!pole){pole=prop('cpole');X.scene.add(pole)}if(!hz){const[x,y]=S.zlx||[P.x+Math.sin(P.ry)*1.7,P.z+Math.cos(P.ry)*1.7];hz=mkZ(S.zl,x,y);S.zlx=null;hz.ry=P.ry}lead(dt,P,S.zl,hz,pole);if((S.zlT=(S.zlT||6)-dt)<0){S.zlT=rn(6,13);sfx('z'+(1+(Math.random()*4|0)),.35,rn(.85,1.1),hz.x,hz.z)}}}else if(hz)drop();
 for(const M of G.mates){let m=PM.get(M);if(!M.zl||!M.on||M.car){if(m){m.z.remove();m.p.removeFromParent();PM.delete(M)}continue}if(!m){m={z:mkZ(M.zl,M.x,M.z),p:prop('cpole')};X.scene.add(m.p);PM.set(M,m)}lead(dt,M,M.zl,m.z,m.p)}
 let bd=1e9,bv=0;for(const b of G.B){if(b.t!='tread')continue;const d=Math.hypot(b.x-P.x,b.z-P.z);let m=VW.get(b);if(d>52||!(b.hp>0)||G.un){if(m){m.kill();VW.delete(b)}continue}if(!m)VW.set(b,m=new Mill(b));m.tick(dt,d);if(m.v>.2&&d<bd){bd=d;bv=m.v}}
 for(const[b,m]of VW)if(!G.B.includes(b)){m.kill();VW.delete(b)}
 loop('belt',bd<15?.2*(1-bd/15):0,.7+.16*bv)}
export const dbg=()=>({VW,hz,burst,cap});
