// 騎馬：裝上馬鞍就能騎。比跑步快一倍、沒有引擎聲、不用汽油。馬被打太多下會把人甩下來跑走
import {A,T,animal,prop} from './assets.js';
import {X,fx,puff,isPhone} from './gfx.js';
import {G,rn,clamp,angd,gain,lvl} from './actors.js';
import {Gd,TN,onRoad,W,H} from './town.js';
import {bldAt} from './stream.js';
import * as O from './ops.js';
import * as Lv from './live.js';
import * as g from './game.js';
import {sfx} from './sfx.js';
const say=(t,b)=>G.say(t,b);
export const TK=9; // 動物紀錄的第 9 格：裝了馬鞍
// S.rd = [花色, 動物的紀錄, 力氣, 體力]
export const on=()=>G.S?.rd||null;
export const off=a=>a&&!Lv.grown(a)?'還太小，長大才能騎':G.S.ld&&G.S.ld[2]!==a?'手上還牽著別的動物':a?.[TK]||O.tool('saddle')?null:'要有馬鞍。工作台可以做，穀倉也找得到';
export const act=a=>({n:'騎上去',do:()=>{const S=G.S;if(!S.ld)return;const o=off(S.ld[2]);if(o)return say(o,1);const[k,s,r]=S.ld,p=Lv.me_()||G.P;S.ld=null;mount(s,r,p.x,p.z,p.ry)},off:off(a)});
export function mount(s,a,x,z,ry){const S=G.S,P=G.P;if(!a[TK]){if(!O.payX('saddle',1))return say('要有馬鞍',1);a[TK]=1;gain('rear',8)}S.ld=null;S.rd=[s,a,100,clamp(40+(a[Lv.care]||30)*.6,40,100)];G.hooks.nw?.('ride',{});P.stand?.();P.crouch=false;P.x=x;P.z=z;if(ry!=null)P.ry=ry;P.vx=P.vz=0;P.once('Sitting_Enter',.4,true);sfx('cloth',.7);Lv.voice('horse',x,z,.5);Lv.sync();if(!G.M.fh){G.M.fh=1;g.saveMeta();say('按住衝刺就會全速跑。騎著牠進不了房子和下水道，按「下馬」就能下來')}G.ui.hud()}
export function dismount(q){const S=G.S,P=G.P;if(!S.rd)return;const[s,a]=S.rd;const id=Lv.loose('horse',s,P.x,P.z,1,a);Lv.FC[id]=P.ry;S.rd=null;P.vx=P.vz=0;for(const d of[-1,1,-1.6,1.6]){const x=P.x-Math.cos(P.ry)*d,z=P.z+Math.sin(P.ry)*d;if(!Gd.blocked(x,z)&&!bldAt(x,z)){P.x=x;P.z=z;break}}Lv.sync();if(!q){sfx('cloth',.6);G.ui.hud()}}
// 馬替你挨一部分。撐不住就把人甩下來，自己跑回農場
export function hurt(d){const S=G.S,r=S.rd,P=G.P;if(!r)return;r[3]-=d*.8;if(Math.random()<.4)Lv.voice('horse',P.x,P.z,.8);if(r[3]>0)return;const[s,a]=r;S.rd=null;a[Lv.care]=Math.max(5,(a[Lv.care]||30)-15);let b=null,m=1e9;for(const e of TN.blds)if(e.kind=='barn'){const q=Math.hypot(e.cx-P.x,e.cz-P.z);if(q<m){m=q;b=e}}const t=b&&Lv.spotNear(b.cx,b.cz)||[P.x,P.z];Lv.loose('horse',s,t[0],t[1],1,a);P.vx=P.vz=0;P.once('Death01',.9,true);X.shake=.4;Lv.voice('horse',P.x,P.z,1);say('馬受了驚，把你甩下來，自己跑回農場了',1);G.ui.hud()}
// ---- 吹口哨叫馬
let wT=-99;
const mine=()=>{const S=G.S,P=G.P;let b=null,m=140;for(const k in S.al||{}){const r=S.al[k];if(r[0]!='horse'||!r[5]?.[TK])continue;const d=Math.hypot(r[2]-P.x,r[3]-P.z);if(d<m){m=d;b=[k,r,d]}}return b};
export const whis=add=>{const S=G.S,P=G.P;if(S.rd||S.ld||P.car||G.un||bldAt(P.x,P.z)||P.sit)return;const h=mine();if(!h||h[2]<7)return;add(2.6,P.x,P.z,1.2,()=>({x:P.x,z:P.z,y:2.1,n:Lv.names(h[1][5])+'在附近',acts:[{n:'吹口哨叫牠過來',do:()=>call(h)}]}))};
function call([id,r,d]){const P=G.P,t=performance.now();if(t-wT<2500)return;wT=t;sfx('whis',.8);G.nz(P.x,P.z,14,'step');P.once('Interact',.6);if(d>34){const s=Lv.spotNear(P.x,P.z,26,33);if(s){r[2]=s[0];r[3]=s[1];Lv.sync()}}Lv.CL[id]=1;gain('rear',2)}
// 聽到口哨跑過來。到了回傳 false
export function come(e,dt){const P=G.P,dx=P.x-e.x,dz=P.z-e.z,d=Math.hypot(dx,dz);if(d<2.3||P.car||G.un)return 0;const w=Math.atan2(dx,dz),v=d>9?8:d>4?4:2;let a=null;for(const k of[0,.5,-.5,1,-1,1.6,-1.6]){const q=w+k,x=e.x+Math.sin(q)*1.1,z=e.z+Math.cos(q)*1.1;if(!Gd.blocked(x,z)&&!bldAt(x,z)){a=q;break}}e.stk=(e.stk||0)+dt;if(d<(e.bd??1e9)-.6){e.bd=d;e.stk=0}if(a==null||e.stk>2.6){const s=Lv.spotNear(P.x,P.z,6,10);e.stk=0;e.bd=1e9;if(s){e.x=s[0];e.z=s[1]}return v}e.ry+=angd(e.ry,a)*Math.min(1,dt*6);e.x+=Math.sin(e.ry)*v*dt;e.z+=Math.cos(e.ry)*v*dt;return v}
// ---- 畫面
// 驢子背上的兩個大籃子
export function pack(b){if(b.sad)return;put(b,'dpack',1.17,.02,.94)}
export function tack(b){if(!b.sad)put(b,'saddle',1.565,0)}
function put(b,n,h,z0,s){const q=b.sad=prop(n),bn=b.B.Torso2,k=1/b.k;b.root.updateMatrixWorld(true);const p=new T.Vector3(),r=new T.Quaternion(),rq=new T.Quaternion();bn.getWorldQuaternion(r);b.root.getWorldQuaternion(rq);q.quaternion.copy(r.invert().multiply(rq));const w=b.root.localToWorld(new T.Vector3(0,h,z0));bn.worldToLocal(w);q.position.copy(w);s?q.scale.setScalar(k*s):q.scale.set(k*1.66,k*1.12,k*1.08);bn.add(q)}
class Mount{constructor(s){this.s=s;this.b=animal('horse',s);this.ry=null;this.hf=0;this.y=1.02;X.scene.add(this.b.root);tack(this.b)}
 // M 是騎的人
 up(dt,M,mv){const r=this.b.root;if(this.ry==null)this.ry=M.ry;this.ry+=angd(this.ry,mv>.6?Math.atan2(M.vx,M.vz):M.ry)*(1-Math.exp(-dt*(mv>5?6:4)));r.position.set(M.x-Math.sin(this.ry)*.2,.01+G.gy(M.x,M.z),M.z-Math.cos(this.ry)*.2);r.rotation.y=this.ry;const a=mv>5.2?'run':mv>.25?'walk':'idle';this.b.update(dt,a,a=='run'?clamp(mv/7.4,.75,1.35):Math.max(.7,mv/1.7),0);r.visible=M.root.visible;const p=V1;this.b.B.Torso2.getWorldPosition(p);this.y+=((p.y-G.gy(M.x,M.z)-.01)-.22-this.y)*Math.min(1,dt*14);
  // 馬蹄聲
  if(mv>.5&&(this.hf-=mv*dt)<0){this.hf=mv>5.2?1.55:.95;const rd=onRoad(M.x,M.z);sfx('hoof'+(1+(Math.random()*2|0)),(mv>5.2?.5:.28)*(rd?1:.55),rn(.92,1.08)*(rd?1:.8),M.x,M.z);if(mv>5.2&&!rd)fx.dust(M.x-Math.sin(this.ry)*.9,M.z-Math.cos(this.ry)*.9,2)}}
 kill(){this.b.root.removeFromParent();this.b.mesh.skeleton.dispose()}}
const V1=new T.Vector3(),Q1=new T.Quaternion(),Q2=new T.Quaternion(),Q3=new T.Quaternion(),AX=new T.Vector3();
let me=null;const MT=new Map();
export const RY=()=>me?me.y:1.02;
function wr(b,x,y,z,a){b.parent.getWorldQuaternion(Q2);AX.set(x,y,z);Q3.copy(Q2).invert().multiply(Q1.setFromAxisAngle(AX,a)).multiply(Q2);b.quaternion.premultiply(Q3);b.updateMatrixWorld(true)}
// 兩腿跨在馬的兩側
G.hooks.rideY=()=>RY();G.hooks.rideH=d=>hurt(d);
G.hooks.ridep=(B,ry)=>{const s=Math.sin(ry),c=Math.cos(ry);for(const[U_,L,d]of[[B.UpperLegL,B.LowerLegL,1],[B.UpperLegR,B.LowerLegR,-1]]){if(!U_)continue;wr(U_,c,0,-s,.5);wr(U_,s,0,c,d*.62);wr(U_,0,1,0,d*.2);wr(L,s,0,c,-d*.42);wr(L,c,0,-s,-.12)}};
export function clear(){me?.kill();me=null;for(const m of MT.values())m.kill();MT.clear()}
export function tick(dt){const S=G.S,P=G.P;if(!S)return;const r=S.rd;
 if(r){if(P.dead||G.un){dismount(1)}else{const mv=Math.hypot(P.vx,P.vz);if(!me||me.s!==r[0]){me?.kill();me=new Mount(r[0])}me.up(dt,P,mv);r[2]=clamp(r[2]+dt*(mv>6?-3.4:mv>.5?4:9),0,100);if(r[2]<1&&!r.tr){r.tr=1;say('馬喘不過氣了，讓牠慢慢走一會')}if(r[2]>30)r.tr=0;if(mv>4)gain('rear',dt*.12);const a=r[1];if(a)a[Lv.full]=clamp((a[Lv.full]??70)-dt*(mv>6?.05:.015),0,100)}}
 else if(me){me.kill();me=null}
 for(const M of G.mates){let m=MT.get(M);if(M.rd==null||!M.on||M.car){if(m){m.kill();MT.delete(M)}continue}if(!m||m.s!==M.rd){m?.kill();MT.set(M,m=new Mount(M.rd))}m.up(dt,M,Math.hypot(M.vx,M.vz))}
 for(const[M,m]of MT)if(!G.mates.includes(M)){m.kill();MT.delete(M)}}
// 騎著的時候只能下馬
export const acts=add=>{const P=G.P;add(-2,P.x,P.z,-3,()=>({x:P.x,z:P.z,y:2.5,n:Lv.names(G.S.rd[1])+`（馬）`,acts:[{n:'下馬',do:()=>dismount()}]}))};
