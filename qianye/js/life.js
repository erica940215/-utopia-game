// 整座鎮的活物：殭屍群（遠的只記座標）、災變前的居民、聲音傳播、屍群來襲
import {A,T,character,prop} from './assets.js';
import {X,fx,puff,isPhone,seen} from './gfx.js';
import {G,Zombie,rn,pick,angd,clamp,collide,lvl,nearP,minD,people,late,PX} from './actors.js';
import {TN,Gd,P,GX,GZ,W,H,UZ,typ,DENS,roadV,roadH,lx,inX,inPort,PXI,PXE} from './town.js';
import * as Sw from './sewer.js';
import {bldAt} from './stream.js';
import {rng} from './ops.js';
import {ZT,HORDES,ZDRESS} from './data.js';
import * as Sr from './search.js';
import {sfx} from './sfx.js';
import * as Mu from './mut.js';
const TY=Object.keys(ZT),df=()=>[.72,1,1.35,.5][G.S.diff];
export const mz=()=>G.mz;
const mixPick=(day,inn)=>{if(Math.random()<Mu.chance(day)){const k=Mu.roll(day,inn||G.nt>.5);if(k)return k}const r=Math.random();if(r<.02+day*.006)return'brute';if(r<.055+day*.012)return'runner';if(r<.06+day*.016)return'armor';if(r<.065+day*.019)return'scream';return r<.24?'crawler':'walker'};
const free=(x,z)=>inX(x,1)&&z>1&&z<H-1&&!Gd.blocked(x,z);
export function spot(x,z,r0,r1,out){for(let i=0;i<24;i++){const a=rn(0,6.283),r=rn(r0,r1),u=x+Math.sin(a)*r,v=z+Math.cos(a)*r;if(free(u,v)&&(!out||!bldAt(u,v)))return[u,v]}return null}
// 玩家分成幾群（45 公尺內算同一群）。分開走時，每一群身邊都要有殭屍
const crowd=PL=>{const n=PL.length;if(n<2)return 1;const C=[];for(const p of PL)if(!C.some(c=>Math.hypot(c.x-p.x,c.z-p.z)<45))C.push(p);const k=C.length;return Math.min(1+.55*(k-1)+.3*(n-k),(isPhone?80:150)/G.maxZ)};
// 人最多的那一群的中心，屍群往那裡走
const top_=p=>p.z>UZ-2?{x:p.x,z:p.z-UZ}:p;
const hub=()=>{const PL=people();if(PL.length<3)return top_(G.P);let b=G.P,m=-1;for(const p of PL){const n=PL.filter(q=>Math.hypot(q.x-p.x,q.z-p.z)<40).length;if(n>m){m=n;b=p}}return top_(b)};
// 災變時把整座鎮填滿。住宅區和商店街最密
// 小鎮上有幾隻（不算霧港的）
export const townN=()=>{let n=0;for(const m of G.mz)if(!inPort(m.x))n++;return n};
export function populate(n,i0=0){const cs=[];let tot=0;for(let j=0;j<GZ;j++)for(let i=i0;i<GX;i++){const w=DENS[typ(i,j)]||.3;tot+=w;cs.push([i,j,tot])}const Pl=G.P;let k=0;while(k<n){let r=Math.random()*tot;const c=cs.find(c=>r<=c[2]);const x=(c[0]+Math.random())*P,z=(c[1]+Math.random())*P;const d=minD(x,z);k++;if(d<(G.S.day>1?80:30)||!free(x,z)||bldAt(x,z)||G.hooks.lit?.(x,z))continue;const h=TN.home;if(Math.hypot(x-h.cx,z-h.cz)<34&&Math.random()<.8)continue;{const t=mixPick(G.S.day);G.mz.push({x,z,t});/* 狗是一群一群的 */if(t=='zdog')for(let i=0,n=1+(Math.random()*2|0);i<n;i++){const u=x+rn(-2,2),v=z+rn(-2,2);if(free(u,v)&&!bldAt(u,v))G.mz.push({x:u,z:v,t})}}}}
// 霧港：各區的密度照 DENS，不放在玩家旁邊和頭目的場地裡
export function portPop(n){const cs=[];let tot=0;for(let j=0;j<GZ;j++)for(let i=PXI;i<PXE;i++){const w=DENS[typ(i,j)]||0;if(!w)continue;tot+=w;cs.push([i,j,tot])}for(let k=0,t=0;k<n&&t<n*6;t++){const r=Math.random()*tot,c=cs.find(c=>r<=c[2]),x=(c[0]+Math.random())*P,z=(c[1]+Math.random())*P;if(minD(x,z)<46||!free(x,z)||bldAt(x,z)||G.hooks.arena?.(x,z))continue;G.mz.push({x,z,t:mixPick(G.S.day+2)});k++}}
// 房子裡的殭屍：第一次靠近才決定
const IN={house:[.4,1,3],shop:[.12,2,5],public:[0,6,12],barn:[.4,1,3],shed:[.8,1,1],motel:[.2,2,4]},IP={hosp:16,school:13,police:8,ware:7,lab:15,hangar:8,church:7,mart:9,hsch:14,term:12,stat:9,mkt:11,dept:16,cine:11,temp:5,bank:6,post:5,fire:6,offc:6,gymh:5,ap:4,cann:10,pris:15,qlab:7,pstat:4,poff:5};
function fill(b){const S=G.S;S.seen[b.id]=1;if(b.own||S.flags.clr?.[b.id]||G.hooks.lit?.(b.cx,b.cz))return;const q=IN[b.kind]||IN.house;if(!IP[b.plan]&&Math.random()<q[0])return;let n=IP[b.plan]?IP[b.plan]*rn(.75,1.15):rn(q[1],q[2]+.99);if(Sr.again(b))n*=.5;/* 清過的房子，後來晃進去的少一些 */n=Math.max(1,Math.floor(n*[.6,.82,1.1,.38][S.diff]*(1+late()*.025)));for(let i=0;i<n;i++){for(let t=0;t<12;t++){const x=rn(b.x0+.6,b.x1-.6),z=rn(b.z0+.6,b.z1-.6);if(bldAt(x,z)!==b||Gd.blocked(x,z)||minD(x,z)<5)continue;const ty=b.plan=='lab'?pick(['armor','walker','runner','walker','brute']):b.plan=='police'||b.plan=='hangar'?(Math.random()<.35?'armor':'walker'):mixPick(S.day,1);G.mz.push({x,z,t:ty=='zdog'?'walker':ty,h:b.id});break}}if(b.plan=='lab'&&!S.flags.boss){const c=b.core;G.mz.push({x:c.x,z:c.z+3,t:'boss',h:b.id})}}
// 在哪種房子裡，就穿哪種衣服
const look=m=>{if(m.t!='walker'||!m.h||Math.random()>.6)return;const L=ZDRESS[TN.byId.get(m.h)?.plan];return L&&pick(L)};
const rec=z=>({x:z.x,z:z.z,t:z.type,h:z.home,hp:z.hp,v:z.v,u:z.hunt?1:0,...(z.t.boss?{mx:z.max,p2:z.ph2}:{}),...(z.mode&&((z.mode==2?(z.tg||G.P).z:z.tz)>UZ-2)===(z.z>UZ-2)?{tx:z.mode==2?(z.tg||G.P).x:z.tx,tz:z.mode==2?(z.tg||G.P).z:z.tz,tm:14}:{})});
export function life(dt){if(!G.auth){npcs(dt);return}const S=G.S,Pl=G.P,P0=people();if(G.tick%30==1||!G.mzN)G.mzN=Math.round(G.maxZ*crowd(P0));const PL=PX.length?[...P0,...PX]:P0;const maxZ=G.mzN;G.lT=(G.lT||0)-dt;const px=Pl.x,pz=Pl.z,L=G.mz;const live=S.phase!='prep';
 if(live&&G.lT<0){G.lT=.25;for(const b of TN.blds)if(!S.seen[b.id]){for(const p of PL)if(Math.hypot(Math.max(0,b.x0-p.x,p.x-b.x1),Math.max(0,b.z0-p.z,p.z-b.z1))<34){fill(b);break}}
  const R=PL.some(p=>p.car)?X.tp?74:62:isPhone?X.tp?52:44:X.tp?68:50;let act=0;for(let i=G.Z.length-1;i>=0;i--){const z=G.Z[i];if(z.dead||z.t.bid||z.t.hu)continue;if(minD(z.x,z.z)>R+14){L.push(rec(z));z.remove();G.Z.splice(i,1)}else act++}
  const c=[];for(let i=0;i<L.length;i++){const m=L[i],d=PL.length>1?Math.min(...PL.map(p=>(m.x-p.x)**2+(m.z-p.z)**2)):(m.x-px)**2+(m.z-pz)**2;if(d<R*R)c.push([d-(m.u?900:0),i])}c.sort((a,b)=>a[0]-b[0]);
  // 滿了就把最遠、沒注意到你的換出去
  if(act>=maxZ&&c.length){const fd=z=>minD(z.x,z.z);const far=G.Z.filter(z=>!z.dead&&z.mode<2&&!z.t.bid&&!z.t.hu).sort((a,b)=>fd(b)-fd(a))[0];if(far&&fd(far)**2>c[0][0]+260){L.push(rec(far));far.remove();G.Z.splice(G.Z.indexOf(far),1);act--}}
  const rm=[];for(const[,i]of c){if(act>=maxZ||rm.length>=(PL.length>3?6:2))break;const m=L[i];/* 只記座標的那些是直線走的，會穿牆。冒出來時不能直接在屋子裡 */if(m.z>UZ-2){if(Gd.blocked(m.x,m.z)){const p=Sw.snap(m.x,m.z);if(!p){rm.push(i);continue}m.x=p[0];m.z=p[1]}}else{const inn=!m.h&&m.t!='boss'&&bldAt(m.x,m.z);if(inn||!free(m.x,m.z)){const p=inn?spot(m.x,m.z,3,16,true):spot(m.x,m.z,.5,4,!m.h);if(!p){m.x+=rn(-3,3);m.z+=rn(-3,3);continue}m.x=p[0];m.z=p[1]}}const z=Zombie.get(m.t,m.x,m.z,{home:m.h,hp:m.hp,v:m.v||look(m),hunt:m.u,mode:m.u?2:m.tm>0?1:0,tx:m.tx,tz:m.tz});if(m.tm>0)z.tm=m.tm;if(m.mx){z.max=m.mx;z.ph2=m.p2||0}G.Z.push(z);if(z.t.boss)G.boss=z;act++;rm.push(i)}rm.sort((a,b)=>b-a).forEach(i=>{L[i]=L[L.length-1];L.pop()})}
 // 遠方的群體慢慢移動
 const k=G.tick%12;const e=dt*12;for(let i=k;i<L.length;i+=12){const m=L[i];if(m.u){const p=PL.length>1?nearP(m.x,m.z,1):Pl;m.tx=p.x;m.tz=p.z;m.tm=9;/* 一個在地面、一個在下水道：先走到正上方（正下方） */if(p.z>UZ-2!==m.z>UZ-2)m.tz+=m.z>UZ-2?UZ:-UZ}else if(m.z>UZ-2&&!(m.tm>0))continue;if(m.h&&!(m.tm>0))continue;if(m.tm>0){m.tm-=e;const dx=m.tx-m.x,dz=m.tz-m.z,d=Math.hypot(dx,dz);if(m.u&&d<30)continue;/* 場上滿了的先在外圍等，不能直接走進屋裡 */if(d<4){m.tm=0;continue}const v=(m.u?1.7:.95)*e;m.x+=dx/d*Math.min(v,d);m.z+=dz/d*Math.min(v,d);m.h=null}else{m.x=lx(m.x+rn(-.5,.5)*e,2,m.x);m.z=clamp(m.z+rn(-.5,.5)*e,2,H-2)}}
 npcs(dt)}
// ---- 聲音。r 是能聽到的半徑，牆會擋掉一部分
export function noise(x,z,r,kind){if(!G.S||G.S.phase=='prep')return;if(!G.auth){G.net?.noise(x,z,r,kind);return}if(G.S.stE>G.S.min&&kind!='horn'&&kind!='boom')r*=.55;const bi=bldAt(x,z);let any=false;for(const m of G.Z){if(m.dead||m.mode==2)continue;const d=Math.hypot(m.x-x,m.z-z);let q=r*(m.bi!==bi?(kind=='step'?.4:.72):1);if(d<q){m.wake(x+rn(-1,1)*d*.12,z+rn(-1,1)*d*.12,8+r*.25);any=true}}
 if(any&&(G.n2T||0)<G.tick){G.n2T=G.tick+(r>20?18:30);G.nav2.flow(x,z,900)}if(r>12)for(const m of G.mz){if(m.u)continue;const d=Math.hypot(m.x-x,m.z-z);const q=r*(m.h?.55:1)*(kind=='car'?1:1.25);if(d<q&&(kind!='car'||Math.random()<.25)){m.tx=x+rn(-4,4);m.tz=z+rn(-4,4);m.tm=12+d*.9;if(m.h&&m.z<UZ-2)m.h=null}}}
// ---- 屍群：從某個方向走過來，會一直追著你
export function horde(h){const Pl=hub(),np=people().length,a=rn(0,6.283);let n=0;const mix=Object.entries(h.mix),tot=mix.reduce((s,[,v])=>s+v,0);const add=t=>{const p=spot(Pl.x+Math.sin(a)*66,Pl.z+Math.cos(a)*66,0,20,true);const q=p||[lx(Pl.x+Math.sin(a)*60,4,Pl.x),clamp(Pl.z+Math.cos(a)*60,4,H-4)];G.mz.push({x:q[0]+rn(-2,2),z:q[1]+rn(-2,2),t,u:1});n++};for(let i=0;i<h.size*(1+.3*Math.min(3,np-1)+.18*Math.max(0,np-4));i++){let r=Math.random()*tot;for(const[k,v]of mix){r-=v;if(r<=0){const q=Mu.horde(k,G.S.day);add(q);break}}}if(h.boss)add('boss');G.atk={h,tot:n,a};return n}
export const hunters=()=>{let n=0;for(const m of G.mz)if(m.u)n++;for(const z of G.Z)if(!z.dead&&z.hunt)n++;return n};
export const TYB=i=>TY[i]=='boss';export const packMz=()=>{const o=[];for(const m of G.mz)o.push([Math.round(m.x*2),Math.round(m.z*2),TY.indexOf(m.t),m.h||0,m.u||0]);for(const z of G.Z)if(!z.dead&&!z.t.bid&&!z.t.hu)o.push([Math.round(z.x*2),Math.round(z.z*2),TY.indexOf(z.type),z.home||0,z.hunt?1:0]);return o};
export const unpackMz=a=>(a||[]).map(m=>({x:m[0]/2,z:m[1]/2,t:TY[m[2]]||'walker',h:m[3]||null,u:m[4]||0}));

// ---- 災變前的居民
const SAY=['今天天氣真好。','你也是來囤貨的嗎？我只是買晚餐。','聽說醫院今天很多人發燒。','我家的狗一直對著地下水道叫。','晚上七點要準時看新聞。','你臉色不太好，昨晚沒睡？','我老公在恆生生技上班，三天沒回家了。','警察局今天門口停了好多車。','超市的罐頭怎麼突然缺貨？','剛剛有台救護車開得好快。','軍營那邊晚上一直有聲音。','借過，我趕時間。'],CL=['歡迎光臨，慢慢看。','需要袋子嗎？','今天生意特別好。','我們七點打烊。','先生，買這麼多是要去露營嗎？'];
const dr={};
// 同一款衣服換幾種顏色，街上的人才不會都一樣
export const regeo=()=>{for(const k in dr)delete dr[k]};
export function dress(v,g,i=Math.random()*3|0){if(!i)return g;const k=v+i;if(dr[k])return dr[k];const h=new T.BufferGeometry();for(const a in g.attributes)h.setAttribute(a,g.attributes[a]);h.setIndex(g.index);const s=g.attributes.acol.array,d=new Uint8Array(s),C=new T.Color(),q={},sh=i==1?.38:.62;for(let j=0;j<d.length;j+=4){C.setRGB(d[j]/255,d[j+1]/255,d[j+2]/255,'srgb-linear').getHSL(q,'srgb-linear');const skin=q.h>.02&&q.h<.11&&q.s<.62&&q.l>.3;if(skin||q.s<.18)continue;C.setHSL((q.h+sh)%1,q.s*.75,q.l,'srgb-linear');d[j]=C.r*255;d[j+1]=C.g*255;d[j+2]=C.b*255}h.setAttribute('acol',new T.BufferAttribute(d,4,true));h.boundingSphere=g.boundingSphere;h.boundingBox=g.boundingBox;h.userData=g.userData;return dr[k]=h}
class Npc{constructor(x,z,st){const v=this.v=pick(['z1','z2','z3','z6','z7','z8','z9','npc1','npc2','npc3','npc4']);const k=this.k=character(v);const g=A.chars.geo[v];k.mesh.geometry=dress(v,g.userData.alt||g);this.root=k.root;this.x=x;this.z=z;this.ry=rn(0,6.3);this.st=st;this.w=1;this.wp=0;this.spd=rn(1.05,1.5);const s=rn(.96,1.04);k.root.scale.setScalar(s);this.a=null;X.scene.add(k.root);this.go(st?pick(['Idle_Loop','Idle_FoldArms_Loop','Idle_Talking_Loop']):'Walk_Formal_Loop');k.mixer.update(rn(0,2))}
 go(n,ts=1){if(this.n===n)return;this.n=n;const a=this.k.act(n);a.reset().play();a.timeScale=ts;if(this.a)this.a.crossFadeTo(a,.25,false);this.a=a}
 faint(){this.dn=this.st=1;this.n='Death01';const a=this.k.act('Death01');a.reset();a.setLoop(T.LoopOnce);a.clampWhenFinished=true;a.play();if(this.a)this.a.crossFadeTo(a,.2,false);this.a=a}
 talk(){if(this.dn)return G.say('他全身發燙，脖子上有一圈牙印。',1);G.say(`「${pick(this.st?CL:SAY)}」`);this.ry=Math.atan2(G.P.x-this.x,G.P.z-this.z);this.tk=2.4;this.go(pick(['Idle_Talking_Loop','Idle_FoldArms_Loop']))}
 jump(c){const s=Math.sign((this.x-c.x)*Math.cos(c.r)-(this.z-c.z)*Math.sin(c.r))||1;this.x+=Math.cos(c.r)*s*.25;this.z-=Math.sin(c.r)*s*.25;if(!this.jt||this.jt<G.tick){this.jt=G.tick+120;G.say('「開車看路啊！」',1)}}
 shot(){if(!this.sh){this.sh=1;G.S.mood=Math.max(0,G.S.mood-25);G.say('你差點打中鄰居。大家都嚇跑了。',1)}this.flee=8}
 update(dt){const d=Math.hypot(this.x-G.P.x,this.z-G.P.z);this.tk=(this.tk||0)-dt;if(!this.st&&!(this.tk>0)){if(!this.tx||Math.hypot(this.tx-this.x,this.tz-this.z)<.7||(this.sT=(this.sT||0)+dt)>60)this.next();const dx=this.tx-this.x,dz=this.tz-this.z,l=Math.hypot(dx,dz)||1;const w=Math.atan2(dx,dz)+(this.dv||0);this.ry+=angd(this.ry,w)*Math.min(1,dt*5);const sp=this.flee>0?(this.flee-=dt,4.6):this.spd;this.go(this.flee>0?'Sprint_Loop':'Walk_Formal_Loop',sp/1.3);const ox=this.x,oz=this.z;this.x+=Math.sin(this.ry)*sp*dt;this.z+=Math.cos(this.ry)*sp*dt;collide(this,.3);const mv=Math.hypot(this.x-ox,this.z-oz);if(mv<sp*dt*.5)this.dv=1.3;else this.dv=(this.dv||0)*Math.exp(-dt*2)}
  if(d<34||G.tick%3==0)this.k.mixer.update(d<34?dt:dt*3);this.root.position.set(this.x,bldAt(this.x,this.z)?.045:.02,this.z);this.root.rotation.y=this.ry;const b=bldAt(this.x,this.z);this.root.visible=(!b||b===bldAt(G.P.x,G.P.z)||d<14)&&seen(this.x,1,this.z,1.4);return d<78}
 next(){this.sT=0;const i=Math.round((this.x-5)/P*1),k=Math.round(this.x/P),m=Math.round(this.z/P),sx=this.x>k*P?1:-1,sz=this.z>m*P?1:-1;const o=[];if(roadV(k,sz>0?m:m-1))o.push([k*P+sx*5,(sz>0?m+1:m-1)*P-sz*5]);if(roadH(sx>0?k:k-1,m))o.push([(sx>0?k+1:k-1)*P-sx*5,m*P+sz*5]);if(Math.random()<.35)o.push([k*P-sx*5,m*P+sz*5]);if(Math.random()<.35)o.push([k*P+sx*5,m*P-sz*5]);const t=o.length?pick(o):[this.x+rn(-9,9),this.z+rn(-9,9)];this.tx=t[0];this.tz=t[1]}
 remove(){this.root.removeFromParent();this.k.mesh.skeleton.dispose()}}
function npcs(dt){const S=G.S,Pl=G.P,L=G.npc;if(S.phase=='prep'){G.npT=(G.npT||0)-dt;const cap=isPhone?9:15;const w=L.filter(n=>!n.st).length;if(G.npT<0){G.npT=.35;if(w<cap){const a=rn(0,6.283),r=rn(26,60),x=Pl.x+Math.sin(a)*r,z=Pl.z+Math.cos(a)*r;const k=Math.round(x/P),m=Math.floor(z/P);let q=null;if(roadV(k,m)&&Math.random()<.5)q=[k*P+pick([-5,5]),z];else{const i=Math.floor(x/P),n=Math.round(z/P);if(roadH(i,n))q=[x,n*P+pick([-5,5])]}if(q&&Math.hypot(q[0]-Pl.x,q[1]-Pl.z)>24&&free(q[0],q[1])&&!bldAt(q[0],q[1]))L.push(new Npc(q[0],q[1]))}
   for(const b of TN.blds)if((b.kind=='shop'||b.kind=='public')&&!b._ck){const d=Math.hypot(Math.max(0,b.x0-Pl.x,Pl.x-b.x1),Math.max(0,b.z0-Pl.z,Pl.z-b.z1));if(d<34){b._ck=1;const f=b.fur.find(f=>f.main||f.t=='counter');if(f){const s=Math.sin(f.r),c=Math.cos(f.r);for(const e of[-1,1]){const x=f.x+s*e*.95,z=f.z+c*e*.95;if(!Gd.base[Gd.i(x,z)]){const n=new Npc(x,z,1);n.ry=f.r+(e<0?0:Math.PI);n.b=b;L.push(n);break}}}}}}}
 for(let i=L.length-1;i>=0;i--){const n=L[i];if(!n.update(dt)||(S.phase!='prep'&&(n.tn=(n.tn??rn(.5,16))-dt)<0)){if(G.auth&&S.phase!='prep'&&Math.hypot(n.x-Pl.x,n.z-Pl.z)<70){const z=Zombie.get('walker',n.x,n.z,{v:n.v[0]=='z'?n.v:undefined,home:n.b?.id});z.ry=n.ry;z.fall();z.down=rn(3,5);G.Z.push(z);sfx('zdie',.4,1.2,n.x,n.z);fx.blood(n.x,1.3,n.z,0,0,6)}if(n.b)n.b._ck=0;n.remove();L.splice(i,1)}else if(S.phase!='prep')n.flee=3}}
export function clearLife(){for(const z of G.Z){z.root.removeFromParent()}G.Z=[];Zombie.flush();for(const n of G.npc)n.remove();G.npc=[];for(const b of TN.blds)b._ck=0;G.mz=[];G.atk=null;G.boss=null}
