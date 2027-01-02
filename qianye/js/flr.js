// 7.0 樓上（執行）：走樓梯、搭電梯、從窗戶跳下去、殭屍追上樓、樓上的殭屍和新招式、窗外看到的小鎮
// 樓上那一層的座標在別的地方，畫的時候先把鏡頭移到地面上真正的高度畫一次小鎮，再畫這一層，兩張共用深度
import {A,T} from './assets.js';
import {X,cutMat,fx,camShift} from './gfx.js';
import {G,rn,pick,clamp,angd,people,PX} from './actors.js';
import {TN,Gd,FZ,flAt,gz} from './town.js';
import {ST,bldAt} from './stream.js';
import {LABN} from './floors.js';
import * as Up from './upper.js';
import {Field} from './nav.js';
import * as g from './game.js';
import {sfx} from './sfx.js';
const PI=Math.PI,H=PI/2,say=(t,b)=>G.say(t,b);
export const cur=()=>G.fl;
const at=p=>p.z>FZ-2?flAt(p.x,p.z):null;
// 在地面上看到的位置（x 不變）
export const gp=p=>p.z>FZ-2?{x:p.x,z:gz(p.x,p.z)}:p;
G.hooks.gz=(x,z)=>gz(x,z);
export const labP=()=>!!G.S?.flags.labp;

// ================= 換層 =================
// 人在哪一層：切換鏡頭要看的小鎮、旁邊要先準備好的樓層
function layer(f,snap){const o=G.fl;G.fl=f;X.gv=f&&f.k>0?{y:f.y,z:-f.dz}:null;ST.gb=f&&f.k>0?f.gb:null;X.vreset?.();G.un_=f&&f.k<0;if(o!==f||snap){if(f)ST.now(f.b);G.navT=0;G.nav.flow(G.P.x,G.P.z);G.near=null;G.ltT=0;X.shd(1)}}
// 從 a 層走到 b 層，同一個真實位置。鏡頭跟著平移，畫面不會跳
function swap(P,to,x,z,y){const f=at(P),o=f?f.y:0,n=to?to.y:0,dz=(z-P.z);P.x=x;P.z=z;P.y=y;if(P===G.P){camShift(dz,o-n);layer(to)}}
const Y=f=>f?f.y:0;
// 我家的樓上重蓋之後：人所在的那一層換成新的
export const relayer=()=>{const f=at(G.P);G.fl=null;was=null;layer(f,1)};
// 樓梯上走到 u（0 樓下、1 樓上）的真實位置
function pos(L,u){const q=L.q,a=q.ft,b=q.tp,l=q.L+1,s=u*l,h=clamp((s-.5)/q.L,0,1);return{x:a.x+(b.x-a.x)*u,z:a.z+(b.z-a.z)*u,y:Y(L.lo)+(Y(L.up)-Y(L.lo))*h}}
export function climb(L,up){const P=G.P;if(P.tr||P.dead||P.busy)return;P.halt?.();P.stand();P.rel=0;G.build&&!G.carry&&G.ui.endBuild();if(L.t=='dr')return doorway(L,up);P.tr={L,up,t:0,T:(L.q.L+1)/(P.crouch?1.5:2.3),x0:P.x,z0:P.z,k:0};P.inv=Math.max(P.inv,.5);follow(L,up)}
G.hooks.trp=(P,dt)=>{const t=P.tr;t.t+=dt;if(t.hold){P.vx=P.vz=0;return}if(t.j)return fall(P,t,dt);const k=Math.min(1,t.t/t.T),u=t.up?k:1-k,q=pos(t.L,u),top=u>.5,f=top?t.L.up:t.L.lo;P.nzT=.3;
 if(!!t.top!==top||t.top==null){const first=t.top==null;t.top=top;if(!first)swap(P,f,q.x,q.z+(f?.dz||0),q.y-Y(f))}
 P.x=q.x+(k<.2?(t.x0-(t.up?t.L.a.x:t.L.b.x))*(1-k*5):0);P.z=q.z+(f?.dz||0)+(k<.2?(t.z0-(t.up?t.L.a.z:t.L.b.z))*(1-k*5):0);P.y=q.y-Y(f);const a=t.L.a,b=t.L.b,dx=(t.L.q.tp.x-t.L.q.ft.x),dz=(t.L.q.tp.z-t.L.q.ft.z),l=Math.hypot(dx,dz),s=t.up?1:-1,v=(t.L.q.L+1)/t.T;P.vx=dx/l*s*v;P.vz=dz/l*s*v;P.ry+=angd(P.ry,Math.atan2(P.vx,P.vz))*(1-Math.exp(-dt*12));if((t.st=(t.st||0)-dt)<0){t.st=.36;sfx('step',.3,rn(.9,1.1))}
 if(k>=1){P.tr=null;P.y=0;const w=t.up?b:a;P.x=w.x;P.z=w.z;P.vx=P.vz=0;if(P===G.P)arrive(t.up?t.L.up:t.L.lo)}};
// 鐵門：開門、黑一下、到另一邊
function doorway(L,up){const P=G.P,S=G.S;follow(L,up);P.busy=null;G.ui.fade(true,up?(L.up.k<0?'往地下走……':'上樓……'):(L.up.k<0?'回一樓……':'下樓……'));sfx('metal1',.5,.9);P.tr={L,w:1,t:0,T:9,j:0,hold:1};setTimeout(()=>{if(G.S!==S||P!==G.P||P.dead){G.ui.fade(false);if(P.tr?.hold)P.tr=null;return}P.tr=null;const f=up?L.up:L.lo,q=up?L.b:L.a;P.x=q.x;P.z=q.z;P.y=0;P.vx=P.vz=0;P.inv=Math.max(P.inv,1.2);P.ry=0;X.az=PI;X.snap=1;layer(f,1);G.ui.fade(false);sfx('door2',.5,.8);arrive(f)},520)}
function arrive(f){const S=G.S;G.near=null;if(!f)return;const k='fv'+f.id;if(!S.flags['fv1']&&f.k>1){S.flags.fv1=1;say('二樓以上的窗戶可以翻出去跳下樓，越高摔得越重')}if(f.lab&&!VS.has(k)){VS.add(k);G.ui.banner(LABN[f.k],f.k==10?'這一層只有一個人':f.k%3==0?'這一層的氣息特別重':'小心，這層也有首領',f.k%3==0||f.k==10,2600)}else if(f.k<0&&!VS.has(k)){VS.add(k);G.ui.banner('地下牢房','只有一間的門是從裡面被撞壞的',true,2600)}}
const VS=new Set();

// ================= 摔落 =================
export const FALL={2:'會擦傷',3:'扣 20 血，可能骨折',4:'扣 50 血，一定骨折、流血',5:'扣 70 血，嚴重骨折'};
export const fallT=k=>FALL[k]||'一定倒地';
// 窗外的落點：往外一公尺多，找最近的空地
function land(o,f){const nx=o.ax?0:o.out,nz=o.ax?o.out:0,x0=o.x,z0=o.z-f.dz;for(const d of[1.3,1.8,2.4,3.2,1])for(const s of[0,.7,-.7,1.5,-1.5,2.4,-2.4]){const x=x0+nx*d+(o.ax?s:0),z=z0+nz*d+(o.ax?0:s);if(!Gd.blocked(x,z)&&!Gd.blocked(x+.25,z)&&!Gd.blocked(x-.25,z)&&!Gd.blocked(x,z+.25)&&!Gd.blocked(x,z-.25)&&!bldAt(x,z))return{x,z}}return null}
export function jump(o){const P=G.P,f=G.fl;if(!f||P.tr||P.dead)return;const q=land(o,f);if(!q)return say('下面被擋住了，跳下去會卡住',1);P.stand();P.tr={j:1,t:0,T:.42,f,o,x0:P.x,z0:P.z,x1:o.x+(o.ax?0:o.out*.75),z1:o.z+(o.ax?o.out*.75:0),q,k:f.k,h:f.y,v:0};P.ry=Math.atan2(P.tr.x1-P.x,P.tr.z1-P.z);P.once('ClimbUp_1m',.5,true);sfx('cloth',.7)}
function fall(P,t,dt){if(t.j==5)return slide(P,t,dt);if(t.j==1){const u=Math.min(1,t.t/t.T);P.x=t.x0+(t.x1-t.x0)*u;P.z=t.z0+(t.z1-t.z0)*u;P.y=Math.sin(u*PI*.8)*.95;P.vx=P.vz=0;if(u<1)return;t.j=2;t.t=0;const y=P.y+t.h;swap(P,null,P.x,P.z-t.f.dz,y);t.x0=P.x;t.z0=P.z;t.v=.6;t.T=Math.sqrt(2*t.h/15);P.play('Jump_Loop' in A.clips?'Jump_Loop':'Idle_Loop');return}
 t.v-=15*dt;P.y+=t.v*dt;const u=Math.min(1,t.t/t.T);P.x=t.x0+(t.q.x-t.x0)*u;P.z=t.z0+(t.q.z-t.z0)*u;P.vx=P.vz=0;if(P.y>0)return;P.y=0;P.x=t.q.x;P.z=t.q.z;P.tr=null;P.inv=0;hitG(t.k)}
// 滑索：抓著滑到地上，不會受傷
export function zip(z,q){const P=G.P,f=G.fl;if(!f||P.tr||P.dead||!q)return;P.stand();follow(null);P.tr={j:5,t:0,T:.5+Math.hypot(q.x-z.gx,q.z-z.gz,f.y)/9,f,x0:P.x,z0:P.z,q,h:f.y,z,s:0};P.ry=Math.atan2(q.x-z.gx,q.z-z.gz);P.once('ClimbUp_1m',.5,true);sfx('cloth',.7);sfx('chn',.5,1.4)}
function slide(P,t,dt){P.inv=Math.max(P.inv,.4);if(!t.s){const u=Math.min(1,t.t/.45);P.y=Math.sin(u*PI*.5)*.5;P.vx=P.vz=0;if(u<1)return;t.s=1;t.t=0;swap(P,null,P.x,P.z-t.f.dz,P.y+t.h);t.x0=P.x;t.z0=P.z;t.y0=P.y;P.play('Jump_Loop' in A.clips?'Jump_Loop':'NinjaJump_Idle_Loop');return}
 const u=Math.min(1,t.t/t.T),v=u*u*(1.6-.6*u);P.x=t.x0+(t.q.x-t.x0)*v;P.z=t.z0+(t.q.z-t.z0)*v;P.y=Math.max(0,t.y0*(1-v)-Math.sin(v*PI)*.3);P.vx=P.vz=0;if((t.sd=(t.sd||0)-dt)<0){t.sd=.14;sfx('chn',.25,1.6)}if(u<1)return;P.y=0;P.x=t.q.x;P.z=t.q.z;P.tr=null;P.once('Jump_Land' in A.clips?'Jump_Land':'NinjaJump_Land',.4,true);fx.dust(P.x,P.z,4)}
export const askJump=o=>{const f=G.fl;if(f.k>=4&&(!JW||Math.hypot(JW.x-o.x,JW.z-o.z)>1)){const j=JW=o;setTimeout(()=>{if(JW===j)JW=null},4000);return say(`這裡是 ${f.k} 樓高，跳下去${fallT(f.k)}。真的要跳就再按一次`,1)}JW=null;jump(o)};
const LEG=['左腿','右腿'];
export function hitG(k){const P=G.P,S=G.S;sfx('slam',.5,1.3,P.x,P.z);fx.dust(P.x,P.z,10);X.shake=Math.max(X.shake,.15+.12*Math.min(4,k-2));G.nz(P.x,P.z,9+k*2,'bang');if(G.god&&!G.fallT)return;
 const hp=d=>{S.hp=Math.max(k>=6?0:1,S.hp-d);G.hurtFx=.9;S.why='fall'};
 if(k>=6){S.fallk=1;S.why='fall';S.hp=0;G.hurtFx=1;P.die();G.ui.hud();return}
 if(k==2)graze();else if(k==3){hp(20);graze();if(Math.random()<.5)brk(0)}else if(k==4){hp(50);brk(0);g.wound('cut','摔傷',LEG)}else{hp(70);brk(1);graze()}
 if(!P.dead)P.once('Jump_Land' in A.clips?'Jump_Land':'NinjaJump_Land',.6,true);sfx('hurt',.7);G.ui.hud()}
const graze=()=>g.wound('graze','摔傷',['左手臂','右手臂',...LEG]);
export function brk(sv){const S=G.S,L=S.wounds.find(w=>w.fr),k=sv?'frac2':'frac';if(L){if(sv&&L.k!='frac2'){L.k='frac2';L.t=g.WK.frac2.t;L.spl=0}return L}const w={p:pick(LEG),k,b:0,t:g.WK[k].t,band:1,cl:1,sep:0,a:0,fr:1};S.wounds.push(w);sfx('rip',.5,.6);say(sv?`${w.p}嚴重骨折了。要用縫合包、夾板或軍用急救包，在那之前幾乎走不動`:`${w.p}骨折了。用縫合包、夾板或軍用急救包固定，不然好不了`,1);return w}

// ================= 電梯 =================
const near=(x,z,r)=>Math.hypot(G.P.x-x,G.P.z-z)<r;
export const liftOn=l=>l.b.plan=='lab'?labP():g.gridOn()||!!G.hooks.lit?.(l.b.cx,l.b.cz);
const lk=l=>'le'+l.b.id,lat=l=>G.S.flags[lk(l)]||(l.b.plan=='lab'?6:1);
export function ride(l,k){const P=G.P,S=G.S,from=G.fl?.k||1,w=Math.abs(lat(l)-from);const go=()=>{if(P.dead)return;const n=Math.abs(k-from),f=l.fs.find(q=>(q?.k||1)==k)||null;S.flags[lk(l)]=k;follow(null);P.tr={hold:1,t:0,T:1e9,j:0,L:null,w:1};G.ui.fade(true,`${k>from?'上':'下'}樓中……${k} 樓`);sfx('metal2',.4,.7);setTimeout(()=>{P.tr=null;if(G.S!==S||P!==G.P||P.dead){G.ui.fade(false);return}P.x=l.ft.x;P.z=l.ft.z+(f?.dz||0);P.y=0;P.vx=P.vz=0;P.inv=Math.max(P.inv,1);P.ry=l.d=='E'?H:0;X.az=P.ry+PI;X.snap=1;layer(f,1);G.ui.fade(false);sfx('ok',.5,1.3);arrive(f)},500+n*260)};
 if(w)g.busy(.6+w*.5,`等電梯（在 ${lat(l)} 樓）`,()=>{S.flags[lk(l)]=from;sfx('ok',.45,1.2);go()},{anim:'Idle_Loop'});else go()}

// ================= 能做的事 =================
const nmL=(L,up)=>{const f=up?L.up:L.lo,k=f?f.k:1;return k<0?'地下牢房':k+' 樓'};
export function acts(add){const P=G.P,S=G.S;if(P.car||P.tr)return;const f=G.fl,b=f?f.b:bldAt(P.x,P.z);if(!b)return;
 for(const s of b.sts||[]){const q=s.up?s.L.a:s.L.b,d=Math.hypot(q.x-P.x,q.z-P.z);if(d>1.5)continue;const up=!!s.up,dr=s.L.t=='dr';add(d*.35,q.x,q.z,-.35,()=>({x:q.x,z:q.z,y:1.3,n:dr?(up?'往牢房的鐵門':'往一樓的鐵門'):'樓梯',acts:[{n:dr?(up?'下去地下牢房':'回一樓'):(up?'上':'下')+'樓（'+nmL(s.L,up)+'）',do:()=>climb(s.L,up),off:why(s,up)}]}))}
 const l=b.lift||f?.gb.lift;if(l){const dz=f?.dz||0,d=Math.hypot(l.ft.x-P.x,l.ft.z+dz-P.z);if(d<1.5&&l.fs.some(q=>q===f)){const on=liftOn(l),k=f?f.k:1;add(d*.35,l.ft.x,l.ft.z+dz,-.3,()=>({x:l.x,z:l.z+dz,y:1.4,n:'電梯',acts:[{n:'搭電梯',do:()=>G.ui.open('lift',{b:l.b.id,k}),off:!g.live()&&l.b.plan=='lab'?'警衛不讓你搭':on?null:l.b.plan=='lab'?'沒有電。六樓的配電室才有總電閘':'停電了，電梯不會動'}]}))}}
 if(f?.b.pan){const[x,z]=f.b.pan,d=near(x-.6,z,1.5);if(d&&Gd.los(P.x,P.z,Math.sign(x-P.x)||1,0,.3)>=.2)add(.2,x-.5,z,-.4,()=>({x:x-.1,z,y:1.3,n:'總電閘',acts:[{n:labP()?'電閘已經拉上了':'拉上電閘',do:()=>{if(labP())return say('整棟大樓都有電了');g.busy(2.2,'拉電閘',()=>{S.flags.labp=1;S.flags['le'+f.gb.id]=6;sfx('metal1',1,.6);sfx('zap',.8);G.ltT=0;X.shake=.15;g.wban('大樓恢復供電','電梯就停在六樓，可以搭了',false);G.ev({e:'say',t:'大樓的電恢復了，電梯可以搭了'})},{anim:'Interact'})}}]}))}}
const why=(s,up)=>{if(G.S.ld)return'牽著動物爬不了樓梯';if(G.S.rd)return'先下來才能走';if(G.carry)return null;if(!g.live()&&s.L.gb.kind!='house')return'現在不讓外人上去';if(!g.live()&&!s.L.gb.own)return'別人家的樓上，不能隨便上去';return null};
// 窗戶：樓上的可以跳
export const winAct=(o,q)=>{const f=o.b.fl;if(!f||f.k<0)return;const fr=o.lvl==0&&(o.open||!o.glass);q(`翻出去跳下樓（${f.k} 樓：${fallT(f.k)}）`,()=>{if(f.k>=4&&JW!==o){JW=o;setTimeout(()=>{if(JW===o)JW=null},4000);return say(`這裡是 ${f.k} 樓，跳下去${fallT(f.k)}。真的要跳就再按一次`,1)}JW=null;jump(o)},fr?null:o.lvl?'釘了木板，先拆掉':'先打開窗戶')};let JW=null;

// ================= 殭屍追上樓、追下樓 =================
export const nvClear=()=>NV.clear();
const NV=new Map();const tgt=(L,up)=>{const k=L.i*2+(up?1:0);let q=NV.get(k);if(!q){const p=up?L.a:L.b;q={x:p.x,z:p.z,nav:new Field(),dead:false,car:null,r:.3,inv:0,crouch:false,run:false,vis:1,vx:0,vz:0,L,up,t:0,tgF:1};NV.set(k,q)}if(!(q.t>G.tick)){q.t=G.tick+120;q.nav.flow(q.x,q.z)}return q};
// 從這一層要去那一層，下一段樓梯
function next(a,b,gb){const ka=a?a.k:1,kb=b?b.k:1;if(ka===kb)return null;if(ka<0)return[a.lk[0],false];if(kb<0&&ka===1)return[gb.lk.find(L=>L.up===b),true];const up=kb>ka;const L=gb.lk.find(L=>L.t=='st'&&(up?L.lo===a:L.up===a));return L?[L,up]:null}
G.hooks.flT=z=>{const p=z.tg;/* 已經在爬了：不要重新開始 */if(z.tr)return z.tg;if(!p||p.tgF)return null;const a=at(z),b=at(p);if(a===b||!a&&!b)return null;let gb=b?.gb;if(a&&(!b||b.gb!==a.gb))gb=a.gb;if(!a){const d=Math.hypot(Math.max(0,gb.x0-z.x,z.x-gb.x1),Math.max(0,gb.z0-z.z,z.z-gb.z1));if(d>46&&!z.hunt)return null}else if(!b&&!(z.fo>G.tick)&&!z.hunt)return null;
 const n=next(a,a&&b&&b.gb!==a.gb?null:b,gb);if(!n||!n[0])return null;const q=tgt(...n);if(!z.hunt&&!(z.fo>G.tick)&&Math.hypot(z.x-q.x,z.z-q.z)>24)return null;if(Math.hypot(z.x-q.x,z.z-q.z)<1.5&&!(q.bs>G.tick)){q.bs=G.tick+34;z.tr={L:n[0],up:n[1],t:0,T:n[0].t=='dr'?1.2:(n[0].q.L+1)/clamp(z.spd*.9,.9,2.4)};z.pend=0;z.fo=G.tick+500}if(z.fo>G.tick&&z.lost>0)z.lost=0;return q};
// 你上下樓的時候，正在追你的會跟過去
function follow(L,up){if(!G.auth)return;const P=G.P,me=at(P);for(const z of G.Z)if(!z.dead&&z.mode==2&&!z.t.boss&&!z.t.hu&&Math.hypot(z.x-P.x,z.z-P.z)<22&&at(z)===me){z.fo=G.tick+2700;z.lost=-8}}
G.hooks.trz=(z,dt)=>{const t=z.tr,L=t.L;t.t+=dt;z.fo=Math.max(z.fo,G.tick+200);const k=Math.min(1,t.t/t.T),u=t.up?k:1-k,f=u>.5?L.up:L.lo,r=z.k?.root;let y=0;if(L.t=='dr'){const q=k>.5===!!t.up?L.b:L.a;z.x=q.x;z.z=q.z}else{const q=pos(L,u),a=L.q.ft,b=L.q.tp,s=t.up?1:-1;z.x=q.x;z.z=q.z+(f?.dz||0);y=q.y-Y(f);z.ry+=angd(z.ry,Math.atan2((b.x-a.x)*s,(b.z-a.z)*s))*(1-Math.exp(-dt*8))}z.vx=z.vz=0;z.kx=z.kz=0;z.ac=1;if(r){z.go?.(z.walkA,1.3);z.acc+=dt;z.anim?.(dt,true,false);r.position.set(z.x,y+.04,z.z);r.rotation.y=z.ry;r.visible=at(z)===G.fl}z.bi=bldAt(z.x,z.z);if(k>=1){z.tr=null;const q=t.up?L.b:L.a;z.x=q.x+rn(-.2,.2);z.z=q.z+rn(-.2,.2);z.lost=-3;z.tg=G.P}return true};
// 記錄裡的殭屍卡在牆裡時，找同一層的空地
G.hooks.flS=(x,z)=>{const f=flAt(x,z);if(!f)return null;for(let i=0;i<40;i++){const u=rn(f.x0+.6,f.x1-.6),v=rn(f.z0+.6,f.z1-.6);if(!Gd.blocked(u,v)&&f.b.at(u,v)>=0)return[u,v]}return null};

// ================= 樓上的殭屍 =================
const df=()=>[.72,1,1.3,.45][G.S.diff];
const put=(f,t,min=5)=>{for(let i=0;i<30;i++){const x=rn(f.x0+.6,f.x1-.6),z=rn(f.z0+.6,f.z1-.6);if(Gd.blocked(x,z)||f.b.at(x,z)<0)continue;if(people().some(p=>Math.hypot(p.x-x,p.z-z)<min))continue;G.mz.push({x,z,t,h:f.id});return true}return false};
const mixU=()=>pick(['walker','walker','walker','crawler','runner','walker']);
function fill(f){const S=G.S,pl=f.gb.plan;S.seen[f.id]=1;if(f.b.own||f.gb.own||f.k<0||G.hooks.lit?.(f.gb.cx,f.gb.cz))return;const day=S.day,n=(a,b)=>Math.max(0,Math.round(rn(a,b)*df()));
 if(pl=='hosp'){for(let i=n(6,10);i-->0;)put(f,mixU());for(let i=1+Math.floor(Math.random()*4);i-->0;)put(f,'spit',7)}
 else if(pl=='school'||pl=='hsch'){for(let i=n(4,7);i-->0;)put(f,mixU());for(let i=2+n(1,3);i-->0;)put(f,'stud',7)}
 else if(pl=='police'){for(let i=n(3,5);i-->0;)put(f,pick(['armor','walker','walker']));for(let i=2+n(0,2);i-->0;)put(f,'zgun',8)}
 else if(pl=='lab'){if(f.k==10)return;for(let i=n(4,7);i-->0;)put(f,pick(['walker','walker','haz','armor','runner',f.k>4?'spit':'walker',f.k>6?'brute':'walker']),7)}
 else{if(Math.random()<.4)return;for(let i=Math.max(1,n(1,3.6));i-->0;)put(f,mixU())}}

// ================= 每一格 =================
let hT=0,fc=null,was=null;
export function load(){NV.clear();VS.clear();fc=null;was=null;JW=null;G.fl=null;X.gv=null;const S=G.S,p=S.pos;/* 存檔時在樓上：照樓層編號放回去 */if(p?.f){const f=TN.flr.find(q=>q.id===p.f);if(f){p.x=f.x0+p.fx;p.z=f.z0+p.fz;if((f.home?!f.cell(p.x,p.z):f.b.at(p.x,p.z)<0)||Gd.blocked(p.x,p.z)){if(!f.lk.length){S.pos=null;return}const L=f.lk[0];p.x=L.up===f?L.b.x:L.a.x;p.z=L.up===f?L.b.z:L.a.z}}}else if(p&&p.z>FZ-2)S.pos=null;
 /* 樓梯是後來才加的：剛好站在上面、或東西放在上面，挪到樓梯口 */if(!S.fl7){S.fl7=1;for(const L of TN.lnk){if(L.lo)continue;const r=L.q.rect,in_=o=>o&&o.x>r[0]-.3&&o.x<r[2]+.3&&o.z>r[1]-.3&&o.z<r[3]+.3;for(const o of[S.pos,...S.drops||[]])if(in_(o)){o.x=L.a.x;o.z=L.a.z}for(const o of[...S.build||[]])if(in_(o)){if(o.fid&&S.cont?.[o.fid])continue;o.x=L.a.x+rn(-.3,.3);o.z=L.a.z+rn(-.3,.3)}}
  /* 讓位給樓梯的櫃子裡如果有東西，留在樓梯口 */for(const r of TN.rmf||[]){const c=S.cont?.[r.id];if(c&&Object.keys(c).length&&!S.gone?.[r.id]){delete S.cont[r.id];let a=null,d=1e9;for(const L of TN.lnk)if(!L.lo){const q=Math.hypot(L.a.x-r.x,L.a.z-r.z);if(q<d){d=q;a=L.a}}LO.push([a?a.x:r.x,a?a.z:r.z,c])}}}}
const LO=[];
export const savePos=(p,P)=>{const f=at(P);if(f){p.f=f.id;p.fx=+(P.x-f.x0).toFixed(2);p.fz=+(P.z-f.z0).toFixed(2)}return p};
export function start(){const f=at(G.P);G.fl=null;if(f)layer(f,1);while(LO.length){const[x,z,c]=LO.pop();g.dropAt(x,z,c)}}
export function tick(dt){const S=G.S,P=G.P;if(!S)return;const f=at(P);if(f!==G.fl&&!P.tr)layer(f,1);
 // 樓上的人：地面上的東西照樣在動
 for(let i=PX.length-1;i>=0;i--)if(PX[i].ph)PX.splice(i,1);for(const p of people()){const q=at(p);if(q&&q.k>0)PX.push({x:p.x,z:p.z-q.dz,ph:1})}
 if(G.auth&&g.live()&&(hT-=dt)<0){hT=.4;for(const p of people()){const q=at(p);if(q&&!S.seen[q.id]&&G.hooks.infd(q.gb.cx,q.gb.cz))fill(q)}}
 /* 俯視：把腳下幾層的外牆畫出來 */const w=f&&(f.home||!X.tp)&&f.k>2?f:null;if(w!==was){was=w;if(fc){fc.removeFromParent();fc.traverse(o=>o.geometry?.dispose());fc=null}if(w?.home){fc=G.hooks.hfb(w);ST.root.add(fc)}else if(w){const R=new T.Group(),b=w.gb,j=Up.tower({...b,up:w.k-2,np:1},R,Math.random,cutMat(b.trim));while(!j.next().done);for(const c of R.children)c.visible=true;fc=R;ST.root.add(R)}}}
// 站在旁邊、準備要上下樓的那幾層先做好
ST.want=()=>{const P=G.P,f=G.fl,o=[];if(f){o.push([f.b,0]);for(const L of f.lk)for(const q of[L.lo,L.up])if(q&&q!==f)o.push([q.b,9])}else{const b=bldAt(P.x,P.z);if(b?.lk)for(const L of b.lk)if(!L.lo)o.push([L.up.b,7])}return o};

// ================= 模型：樓梯、樓梯口、電梯 =================
const SM={};const mt=(k,f)=>SM[k]||(SM[k]=f());
const M_=()=>({step:cutMat('concrete',{color:0xb4b0a6}),wood:cutMat('wood',{color:0xb99a72}),side:cutMat('#6b6f72',{roughness:.5,metalness:.5}),rail:cutMat('#3c4043',{roughness:.4,metalness:.7}),dark:mt('dk',()=>new T.MeshBasicMaterial({color:0x07080a})),lift:cutMat('#8f979c',{roughness:.3,metalness:.75}),door:cutMat('#b4bcc0',{roughness:.25,metalness:.85}),frame:cutMat('#3a3f44',{roughness:.5,metalness:.5})});
const signs={};function sign(t,c='#2f5f54'){const k=t+c;if(signs[k])return signs[k];const e=document.createElement('canvas');e.width=256;e.height=96;const x=e.getContext('2d');x.fillStyle=c;x.fillRect(0,0,256,96);x.strokeStyle='rgba(255,255,255,.6)';x.lineWidth=4;x.strokeRect(6,6,244,84);x.fillStyle='#fff8e6';x.font='900 52px "Qianye TC","Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(t,128,52,232);const q=new T.CanvasTexture(e);q.colorSpace=T.SRGBColorSpace;q.anisotropy=4;return signs[k]=cutMat('#ffffff',{map:q,roughness:.6,emissive:0xffffff,emissiveMap:q,emissiveIntensity:.35},'fs'+k)}
const plane=(g,m,w,h,x,y,z,ry)=>{const q=new T.Mesh(new T.PlaneGeometry(w,h),m);q.position.set(x,y,z);q.rotation.y=ry;q.castShadow=false;g.add(q)};
// 外殼重做的時候一起蓋（stream.js 呼叫）
ST.extra=(b,B,G_)=>{if(!b.sts&&!b.lift&&!b.fl?.gb.lift)return;const M=M_(),fl=b.fl,dz=fl?.dz||0,home=b.kind=='house';b.box=[];
 for(const s of b.sts||[]){const L=s.L,q=L.q,r=s.r,cx=(r[0]+r[2])/2,cz=(r[1]+r[3])/2,ax=q.ax,d=q.d,ln=q.L,w=q.W,bx=(m,l,h,t,u,y,v)=>B.box(m,ax?l:t,h,ax?t:l,ax?cx+d*u:cx+v,y,ax?cz+v:cz+d*u,0,2);
  if(L.t=='dr'){const ww=r[2]-r[0],dd=r[3]-r[1],z1=r[3];B.box(M.frame,ww,2.3,dd,cx,1.15,cz,0,2);b.box.push([cx,cz,ww/2,dd/2,2.3]);B.add('doorg',cx,.03,z1+.03,0,[(ww-.35)/A.size.doorg[0],1,1]);plane(G_,sign(s.up?'牢房 B1':'1F',s.up?'#7a2c24':'#2f5f54'),.9,.34,cx,2.02,z1+.1,0);continue}
  if(s.up){/* 往上的樓梯 */const rise=(L.up.y-Y(L.lo)),n=Math.max(8,Math.round(rise/.2)),t=ln/n,m=home?M.wood:M.step;for(let i=0;i<n;i++){const h=rise*(i+1)/n,u=-ln/2+(i+.5)*t;if(h>b.h+.35)break;bx(m,t+.02,.07,w-.04,u,h-.035,0);bx(m,.05,rise/n,w-.06,u-t/2+.02,h-rise/n/2,0);if(h>.22)bx(M.side,t+.005,Math.min(h-.07,.32),.06,u,h-.07-Math.min(h-.07,.32)/2,(w/2-.03));if(h>.22)bx(M.side,t+.005,Math.min(h-.07,.32),.06,u,h-.07-Math.min(h-.07,.32)/2,-(w/2-.03))}
   for(const e of[-1,1])for(let i=1;i<n-2;i+=3){const h=rise*(i+1)/n;if(h+.8>b.h)break;bx(M.rail,.04,.85,.04,-ln/2+(i+.5)*t,h+.42,e*(w/2-.05))}b.box.push([cx,cz,(r[2]-r[0])/2,(r[3]-r[1])/2,1.6]);
   plane(G_,sign(`↑ ${L.up.k}F`),.7,.27,ax?cx-d*(ln/2-.1):cx,2.25,ax?cz+((b.roomAt?.(cx,cz+1.2))?w/2+.02:-w/2-.02):cz-d*(ln/2-.1),ax?0:0)}
  else{/* 往下的樓梯口：井壁、往下的階梯、欄杆 */const rise=Y(fl)-Y(L.lo),n=Math.max(8,Math.round(rise/.2)),t=ln/n,m=home?M.wood:M.step;for(let i=0;i<n;i++){const h=rise*(i+1)/n-rise,u=-ln/2+(i+.5)*t;if(h<-2.2)continue;bx(m,t+.02,.07,w-.04,u,h-.035+.04,0);bx(m,.05,rise/n,w-.06,u-t/2+.02,h-rise/n/2+.04,0)}
   for(const e of[-1,1])bx(M.side,ln,2.4,.05,0,-1.17,e*(w/2+.0));bx(M.side,.05,2.4,w,-ln/2,-1.17,0);{const q_=new T.Mesh(new T.PlaneGeometry(ax?ln:w,ax?w:ln),M.dark);q_.rotation.x=-H;q_.position.set(cx,-2.3,cz);G_.add(q_)}
   const R=(l,t_,u,v)=>{bx(M.rail,l,.05,t_,u,.98,v);bx(M.rail,l,.04,t_,u,.55,v)};for(const e of[-1,1]){const o=e*(w/2+.02),c=ax?[cx,cz+o+e*.35]:[cx+o+e*.35,cz];if(!b.roomAt||b.at(c[0],c[1])<0)continue;if(Gd.los(cx,cz,ax?0:e,ax?e:0,w/2+.3)<w/2+.28)continue;R(ln,.045,0,o);for(let k=0;k<=3;k++)bx(M.rail,.045,.98,.045,-ln/2+ln*k/3,.49,o)}R(.045,w,-ln/2,0);b.box.push([cx,cz,(r[2]-r[0])/2,(r[3]-r[1])/2,1.06])}}
 const l=b.lift||fl?.gb.lift;if(l&&l.fs.some(f=>f===(fl||null))){const x=l.x,z=l.z+dz,E=l.d=='E',h=Math.min(b.h,2.9)-.02;B.box(M.frame,2,h,2,x,h/2,z,0,2);const fx_=E?1.02:0,fz_=E?0:1.02;for(const s of[-1,1])B.box(M.door,E?.05:.62,2.06,E?.62:.05,x+fx_+(E?0:s*.32),1.06,z+fz_+(E?s*.32:0),0,2);B.box(M.lift,E?.04:1.5,.12,E?1.5:.04,x+fx_,2.16,z+fz_,0,2);plane(G_,sign(`電梯 ${fl?fl.k:1}F`,'#2c3a46'),.95,.35,x+(E?1.08:0),2.45,z+(E?0:1.08),E?H:0);b.box.push([x,z,1,1,h])}
 if(b.pan){const[x,z]=b.pan;B.box(M.frame,.18,1.5,1.1,x-.02,1.35,z,0,2);B.box(M.lift,.04,1.3,.9,x-.13,1.35,z,0,2);B.box(cutMat('#b8352a',{roughness:.5}),.14,.34,.09,x-.2,1.45,z+.18,0,2);plane(G_,sign('總電閘','#8a5a12'),.8,.3,x-.16,2.35,z,-H)}};
