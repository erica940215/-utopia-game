// 4.2 頭目的新招式、第二階段、暴君的打法，還有霧港六隻新頭目的腦袋
import {A,T,prop as mesh} from './assets.js';
import {X,fx,puff,isPhone} from './gfx.js';
import {G,Zombie,rn,pick,clamp,angd,burn,people,minD} from './actors.js';
import {Gd} from './town.js';
import {ZT} from './data.js';
import {sfx} from './sfx.js';
import * as Ar from './arms.js';
import * as L from './life.js';
import * as g from './game.js';
import {mrx,me,tele,later,sp,sb,ph2,wv,call,play,BA,DEF,F2_ as F2} from './boss.js';
const PI=Math.PI,H=PI/2,sn=Math.sin,cs=Math.cos;
export const los=(z,a,m)=>Math.min(m,Gd.los(z.x,z.z,sn(a),cs(a),m,1));
const open=(x,z)=>!Gd.blocked(x,z)&&!Gd.blocked(x+.6,z)&&!Gd.blocked(x-.6,z)&&!Gd.blocked(x,z+.6)&&!Gd.blocked(x,z-.6);

// ---- 直線：針筒、燈光、鉤子、電、水柱、紙牌。先畫線，時間到才打
export const BC={ndl:0x9adf4a,lit:0xffe08a,hook:0xff3a20,zap:0x6ac8ff,wat:0x5ac8e8,card:0xff5ad0,spo:0xb0e04a};
const along=(m,n,f)=>{const s=sn(m.a),c=cs(m.a);for(let i=0;i<n;i++){const u=(i+Math.random())/n*m.len;f(m.x+s*u,m.z+c*u,s,c,u)}};
export const show={
 ndl(m){for(let i=0;i<3;i++){const o=rn(-.3,.3)*m.r;fx.tracer(m.x+cs(m.a)*o,1.3,m.z-sn(m.a)*o,m.x+sn(m.a)*m.len+cs(m.a)*o,1.1,m.z+cs(m.a)*m.len-sn(m.a)*o,0xc8ff8a)}sfx('g_sling',.35,1.5,m.x,m.z)},
 lit(m){along(m,isPhone?8:14,(x,z)=>puff(x,rn(.5,2),z,{c:0xffe6a0,a:.5,s0:m.r*.8,s1:m.r*2.2,life:rn(.25,.45),add:true}));sfx('fbang',.22,1.6,m.x,m.z)},
 hook(m){Ar.bolt(m.x,1.4,m.z,m.x+sn(m.a)*m.len,1.1,m.z+cs(m.a)*m.len,0x9a9488);fx.spark(m.x+sn(m.a)*m.len,1,m.z+cs(m.a)*m.len,6);sfx('metal1',.8,1.2,m.x,m.z)},
 zap(m){const s=sn(m.a),c=cs(m.a);for(let k=0;k<(isPhone?2:3);k++){const o=rn(-1,1)*m.r*.7;Ar.bolt(m.x+c*o,.35+k*.3,m.z-s*o,m.x+s*m.len+c*o,.3+k*.3,m.z+c*m.len-s*o)}if(m.q!==0)sfx('g_arc',.6,rn(.8,1.1),m.x,m.z)},
 wat(m){along(m,isPhone?12:24,(x,z,s,c)=>puff(x+rn(-1,1)*m.r*.7,rn(.1,1.2),z+rn(-1,1)*m.r*.7,{vx:s*rn(3,7),vz:c*rn(3,7),vy:rn(.5,2.6),c:0xbfe4ea,a:.6,s0:.4,s1:1.7,life:rn(.4,.8),g:5}));if(m.q!==0){sfx('plash',1,.6,m.x+sn(m.a)*m.len*.5,m.z+cs(m.a)*m.len*.5);sfx('slam',.5,.8,m.x,m.z)}X.shake=Math.max(X.shake,.25)},
 card(m){const c=pick([0xff5a5a,0xffe05a,0x5ae0ff,0xff8af0]);fx.tracer(m.x,1.4,m.z,m.x+sn(m.a)*m.len,1.1,m.z+cs(m.a)*m.len,c);along(m,4,(x,z)=>puff(x,rn(.8,1.5),z,{c,a:.8,s0:.12,s1:.1,life:.5,g:2}));sfx('g_bow',.3,rn(1.3,1.6),m.x,m.z)},
 spo(m){along(m,isPhone?7:12,(x,z)=>puff(x,rn(.3,1.4),z,{c:0x9ac04a,a:.45,s0:.4,s1:1.4,life:rn(.5,.9)}));sfx('hiss',.6,1.2,m.x,m.z)}};
mrx.beam=m=>tele(m.x,m.z,m.r,m.t,{len:m.len,a:m.a,c:BC[m.f],fn(){show[m.f]?.(m);const P=G.P;if(P.dead)return;const s=sn(m.a),c=cs(m.a),dx=P.x-m.x,dz=P.z-m.z,f=dx*s+dz*c,l=Math.abs(dx*c-dz*s);if(f<-.3||f>m.len+.35||l>m.r+(P.car?1:.26))return;
 if(!me(P.x-s*.8,P.z-c*.8,2.4,m.d,{kn:m.kn||0,w:m.w,s:'boss'})||P.car)return;if(m.sl)P.slowT=Math.max(P.slowT||0,m.sl);if(m.f=='lit')G.flashT=Math.max(G.flashT||0,.55);if(m.pull&&!P.dead){P.stand();P.kbT=.62;P.kbx=-s*m.pull;P.kbz=-c*m.pull;P.once('Hit_Knockback',.6,true);sfx('chn',.8,1,P.x,P.z)}if(m.f=='zap')fx.zap?.(P.x,P.z)}});

// ---- 震波：往外跑的一圈。往外退，或翻滾穿過去
const WV=[];let rg=null;const ringG=()=>rg||(rg=(()=>{const q=new T.RingGeometry(.9,1,48);q.rotateX(-H);return q})());
mrx.wave=m=>{const o=new T.Mesh(ringG(),new T.MeshBasicMaterial({color:m.c||0xffa050,transparent:true,opacity:.75,depthWrite:false,blending:T.AdditiveBlending}));o.position.set(m.x,.11,m.z);o.scale.setScalar(.8);X.scene.add(o);WV.push({o,m,r:.8,h:0,k:0});sfx('slam',.7,.7,m.x,m.z)};

// ---- 從地下竄出來的觸手
const TN_=[];mrx.tent=m=>{tele(m.x,m.z,m.r,m.t,{c:0xb0e04a,fn(){const o=mesh('pb_tent');o.position.set(m.x,-3,m.z);o.rotation.y=rn(0,6.3);o.scale.setScalar((m.s||1)*rn(.9,1.1));X.scene.add(o);TN_.push({o,t:0,s:o.scale.x});fx.dust(m.x,m.z,8,0x6a5a3a);sfx('flesh2',.7,.7,m.x,m.z);X.shake=Math.max(X.shake,Math.hypot(G.P.x-m.x,G.P.z-m.z)<12?.2:0);me(m.x,m.z,m.r,m.d,{kn:4,w:.25})}})};

// ---- 換位置：燈塔的霧、小丑的煙
mrx.blink=(m,z)=>{for(const[x,y]of[[m.x0,m.z0],[m.x,m.z]])for(let i=0;i<(isPhone?6:12);i++)puff(x+rn(-.7,.7),rn(.2,2.2),y+rn(-.7,.7),{vy:rn(.2,1),c:m.c||0xd8dcd8,a:.6,s0:.6,s1:2.2,life:rn(.6,1.1),drag:1});sfx('hiss',.6,1.5,m.x,m.z);if(z){z.x=m.x;z.z=m.z;z.nb?.clear?.()}};
mrx.ph2=(m,z)=>{if(z)z.ph2=1;sfx(m.big?'roar1':'roar2',1,.85,m.x,m.z);sfx('boss',.7,.8,m.x,m.z);const d=Math.hypot(G.P.x-m.x,G.P.z-m.z);X.shake=Math.max(X.shake,d<34?.7:0);for(let i=0;i<3;i++)puff(m.x,1.4+i*.6,m.z,{c:0xff3a1a,a:.5,s0:.8,s1:8+i*3,life:.6+i*.15,add:true});for(let i=0;i<(isPhone?8:16);i++){const a=i*.39;puff(m.x,.3,m.z,{vx:sn(a)*8,vz:cs(a)*8,vy:rn(.3,1.5),c:0x8a2a1a,a:.6,s0:.4,s1:1.4,life:.6,drag:3})}if(d<44&&z){const e=DEF.find(q=>q.id==z.t.bid);g.ui_.banner((z.nm||z.t.n)+'：第二階段',z.t.p2?'丟得更快，每一灘也更大':e?.t2||(z.t.bid=='echo'?'牠會連開兩輪。看到紅線就一直閃':'砸地會有震波，還會叫幫手'),true,2000)}};

// ---- 每一格：震波往外跑、觸手收回去、第二階段的紅光
let aT=0;
export function tick(dt){const P=G.P;
 for(let i=WV.length-1;i>=0;i--){const w=WV[i],m=w.m;w.r+=m.v*dt;w.o.scale.setScalar(w.r);w.o.material.opacity=.8*(1-w.r/m.R)+.1;w.k-=dt;if(w.k<0){w.k=.05;const n=isPhone?3:6;for(let k=0;k<n;k++){const a=rn(0,6.283);puff(m.x+sn(a)*w.r,.15,m.z+cs(a)*w.r,{vx:sn(a)*2,vz:cs(a)*2,vy:rn(.5,1.6),c:m.dc||0x9a8c74,a:.45,s0:.3,s1:1,life:.4,drag:2})}}
  if(!w.h&&!P.dead){const d=Math.hypot(P.x-m.x,P.z-m.z);if(Math.abs(d-w.r)<.5){w.h=1;if(P.roT>0){sfx('swing1',.5,1.4)}else if(d<1.2||Gd.los(m.x,m.z,(P.x-m.x)/d,(P.z-m.z)/d,d,1)>=d-.6)me(m.x,m.z,w.r+1,m.d,{kn:4.5})}}
  if(w.r>=m.R){w.o.removeFromParent();w.o.material.dispose();WV.splice(i,1)}}
 for(let i=TN_.length-1;i>=0;i--){const q=TN_[i];q.t+=dt;const u=q.t,y=u<.14?-3+3*(u/.14):u<1?0:-3*Math.min(1,(u-1)/.45);q.o.position.y=y;q.o.rotation.z=Math.sin(u*9)*.12;q.o.rotation.x=Math.cos(u*7)*.1;if(u>1.5){q.o.removeFromParent();TN_.splice(i,1)}}
 if((aT-=dt)<0){aT=isPhone?.16:.09;for(const z of G.Z){if(!z.t.boss||z.dead)continue;if(z.net&&!z.ph2&&z.max&&z.hp<z.max*.49)z.ph2=1;if(z.ph2&&z.pd<34&&z.root.visible)puff(z.x+rn(-.4,.4)*z.s,rn(.3,1.7)*z.s,z.z+rn(-.4,.4)*z.s,{vy:rn(.6,1.6),c:pick([0xff4a1a,0xd8280a,0xff8a3a]),a:.5,s0:.1*z.s,s1:.32*z.s,life:rn(.35,.7),add:true})}}}
G.hooks.b2r=reset;G.hooks.b2t=tick;
export function reset(){for(const w of WV){w.o.removeFromParent();w.o.material.dispose()}WV.length=0;for(const q of TN_)q.o.removeFromParent();TN_.length=0}

// ---- 暴君：以前只會直衝。現在會砸地，第二階段砸完有震波、會跳過來、會叫幫手
G.hooks.tyr=(z,dt,pd,dx,dz,P)=>{z.cT=(z.cT??2)-dt;if(!z.woke){if(z.mode<2)return false;z.woke=1;z.cT=1.5}if(ph2(z))return true;const df=[1.15,1,.85,1.45][G.S.diff]*(z.ph2?.85:1);
 if(z.S){z.sT_-=dt;if(z.S=='roar'||z.S=='cast')z.ry+=angd(z.ry,Math.atan2(dx,dz))*(1-Math.exp(-dt*5));if(z.sT_<=0){if(z.S=='jump'){z.S='land';z.sT_=.7;z.weak=1;sb(z,'an',{i:z.id,an:['NinjaJump_Land',.7,.7]});return true}z.S=null;z.weak=0;z.bT=0}return true}
 if(z.sn>0||z.mode<2||P.dead||z.cT>0)return false;
 if(z.ph2&&pd>5&&pd<13&&!P.car&&Math.random()<.5){z.cT=rn(4,5.5)*df;let x=P.x+(P.vx||0)*.4,y=P.z+(P.vz||0)*.4;if(Gd.blocked(x,y)){x=P.x;y=P.z}sp(z,'jump',.95);sb(z,'jump',{i:z.id,x0:F2(z.x),z0:F2(z.z),x:F2(x),z:F2(y),r:3,t:.95,d:30,h:3.4,an:['NinjaJump_Start',.95]});wv(z,.98,9,16);return true}
 if(pd<3.6){z.cT=rn(3.2,4.6)*df;sp(z,'cast',1.2);sb(z,'slam',{i:z.id,x:F2(z.x+dx/pd*1.2),z:F2(z.z+dz/pd*1.2),r:3.4,t:.95,d:28,big:1,an:['TreeChopping_Loop',1.2]});if(z.ph2){wv(z,1,9,15);if((z.sm=(z.sm||0)-1)<0){z.sm=2;later(.4,()=>z.dead||call(z,3,['runner','walker']))}}return true}
 return false};

// ==== 霧港的六隻
export const line=(z,o)=>sb(z,'beam',{i:z.id,x:F2(o.x??z.x),z:F2(o.z??z.z),r:o.r,len:F2(o.len),a:F2(o.a),t:o.t,d:o.d,f:o.f,...o.o});
// 往某個方向找得到空位的地方
export const away=(z,P,r0,r1)=>{for(let k=0;k<30;k++){const a=rn(0,6.283),r=rn(r0,r1),x=P.x+sn(a)*r,y=P.z+cs(a)*r;if(open(x,y)&&Gd.los(P.x,P.z,sn(a),cs(a),r,1)>=r-.4)return[x,y]}return null};
export const go=(z,p,c)=>{sb(z,'blink',{i:z.id,x0:F2(z.x),z0:F2(z.z),x:F2(p[0]),z:F2(p[1]),c})};
export const toss=(z,x,y,o)=>sb(z,'throw',{x0:F2(z.x),z0:F2(z.z),y0:2.1,x:F2(x),z:F2(y),...o});
export const aim=(P,t,r=0)=>{const a=rn(0,6.3);return[P.x+(P.vx||0)*t+sn(a)*r,P.z+(P.vz||0)*t+cs(a)*r]};
export const near_=(z,r)=>G.Z.filter(e=>!e.dead&&!e.t.boss&&Math.hypot(e.x-z.x,e.z-z.z)<r).length;
Object.assign(BA,{
 // 守燈人：掃燈光、丟油燈。第二階段躲進霧裡換位置，燈光變成十字
 lit(z,{pd,dx,dz,P,see,near,df,B2,R}){const a=Math.atan2(dx,dz);
  if(near&&R<.6){z.cT=2.6*df;sp(z,'cast',1);sb(z,'slam',{i:z.id,x:F2(z.x+dx/pd*1.1),z:F2(z.z+dz/pd*1.1),r:2.7,t:.75,d:20,an:['Sword_Attack',1]});return true}
  if(B2&&(z.sm=(z.sm||0)-1)<0){z.sm=2;const p=away(z,P,5,9);if(p){z.cT=.35;sp(z,'cast',.5);go(z,p,0xcfd6d2);z.x4=1;return true}}
  if(see&&pd<16&&R<.62||z.x4){z.x4=0;z.cT=rn(3,4.2)*df;sp(z,'cast',1.5);if(B2){const b=a+rn(-.2,.2);for(let q=0;q<2;q++)for(let k=0;k<4;k++){const e=b+q*PI/4+k*H,o={r:.85,len:los(z,e,15),a:e,t:.95,d:20,f:'lit',o:{sl:1.2,...(!q&&!k?{an:['Idle_No_Loop',1.5,.7]}:{})}};q?later(.75,()=>z.dead||line(z,o)):line(z,o)}}else for(let k=-1;k<2;k++){const e=a+k*.42;line(z,{r:.85,len:los(z,e,16),a:e,t:1,d:19,f:'lit',o:{sl:1.2,...(k?{}:{an:['Idle_No_Loop',1.5,.7]})}})}return true}
  if(pd<18){z.cT=rn(2.8,3.8)*df;sp(z,'cast',.95);for(let k=0;k<(B2?3:1);k++){const p=aim(P,.6,k?rn(2.4,4.4):0);toss(z,...p,{...(k?{}:{i:z.id,an:['OverhandThrow',.95]}),r:2.5,t:1.05+k*.15,d:15,fire:1,m:'lantern',s:1.5,h:3})}return true}return false},
 // 罐頭屠夫：丟鎖鏈鉤把人拉過去，再一刀。第二階段甩著鏈子轉圈，還把罐頭踢得滿天飛
 but(z,{pd,dx,dz,P,see,near,df,B2,R}){const a=Math.atan2(dx,dz);
  if(z.S2==='pull'){z.S2=null;if(pd<5.5){z.cT=2.6*df;sp(z,'cast',1.05);sb(z,'slam',{i:z.id,x:F2(z.x+dx/pd*1.4),z:F2(z.z+dz/pd*1.4),r:2.9,t:.72,d:30,an:['TreeChopping_Loop',1.05]});return true}}
  if(near){z.cT=rn(2.6,3.6)*df;if(B2&&R<.55){sp(z,'cast',2.1);z.weak=0;for(let k=0;k<3;k++)wv(z,.35+k*.55,7.5,14,8.5);sb(z,'an',{i:z.id,an:['Sword_Attack',2.1,3]});return true}sp(z,'cast',1.05);sb(z,'slam',{i:z.id,x:F2(z.x+dx/pd*1.2),z:F2(z.z+dz/pd*1.2),r:2.8,t:.8,d:26,an:['TreeChopping_Loop',1.05]});return true}
  if(see&&pd>3.4&&pd<14&&R<.6){z.cT=.15;z.S2='pull';const n=B2?3:1;sp(z,'cast',1.15);for(let k=0;k<n;k++){const e=a+(k==1?.3:k==2?-.3:0);line(z,{r:.55,len:los(z,e,14),a:e,t:.85,d:11,f:'hook',o:{pull:13,...(k?{}:{an:['OverhandThrow',1.1]})}})}return true}
  if(B2&&R<.8){z.cT=rn(3.4,4.4)*df;sp(z,'cast',1.5);for(let k=0;k<8;k++){const p=aim(P,.3,k?rn(1.6,6):0);toss(z,...p,{...(k?{}:{i:z.id,an:['OverhandThrow',1.4]}),r:1.6,t:.95+k*.11,d:14,m:'can',s:2.6,h:3.6})}return true}
  if(pd>5&&see){z.cT=rn(4,5)*df;z.ca=a;sp(z,'wind',.85);sb(z,'line',{i:z.id,x:F2(z.x),z:F2(z.z),r:1,len:F2(Math.min(15,pd+4)),a:F2(a),t:.85,an:['Idle_Shield_Loop',.85]});return true}return false},
 // 典獄長：電擊槍、地上通電、叫囚犯。第二階段橫的直的輪流通電
 war(z,{pd,dx,dz,P,see,near,df,B2,R}){const a=Math.atan2(dx,dz);
  if((z.sm=(z.sm||0)-1)<0&&near_(z,24)<(B2?9:6)){z.sm=B2?3:4;z.cT=2.2*df;sp(z,'roar',1.2);sfx('whis',1,1,z.x,z.z);sb(z,'roar',{i:z.id,x:F2(z.x),z:F2(z.z),an:['Zombie_Idle_Loop',1.2]});call(z,B2?6:4,['walker','walker','armor','runner']);return true}
  if(near&&R<.6){z.cT=2.5*df;sp(z,'cast',.95);sb(z,'slam',{i:z.id,x:F2(z.x+dx/pd),z:F2(z.z+dz/pd),r:2.5,t:.68,d:23,an:['Sword_Attack',.95]});if(B2)wv(z,.75,7,13);return true}
  if(R<.5&&pd<18){z.cT=rn(3.6,4.8)*df;sp(z,'cast',1.4);const grid=(b,t0,an)=>{const o=rn(-1.4,1.4),s=sn(b),c=cs(b),f=()=>{for(let k=-3;k<4;k++){const u=k*3.1+o,x=P.x+c*u-s*13,y=P.z-s*u-c*13;line(z,{x,z:y,r:.62,len:26,a:b,t:1.15,d:21,f:'zap',o:{sl:.9,q:k?0:1,...(k==0&&an?{an}:{i:undefined})}})}};t0?later(t0,()=>z.dead||P.dead||f()):f()};const b=pick([0,H]);grid(b,0,['Idle_No_Loop',1.4,.8]);if(B2)grid(H-b,.95);return true}
  if(see&&pd<15){z.cT=rn(2.2,3.2)*df;sp(z,'cast',.95);const n=B2?3:1;for(let k=0;k<n;k++){const e=a+(k?(k==1?.26:-.26):0);line(z,{r:.55,len:los(z,e,14),a:e,t:.72,d:17,f:'zap',o:{sl:1.5,q:k?0:1,...(k?{}:{an:['Pistol_Idle_Loop',.95]})}})}return true}return false},
 // 小丑團長：撒紙牌、丟彈跳炸彈、變出分身。第二階段滿場下炸彈
 clo(z,{pd,dx,dz,P,see,near,df,B2,R}){const a=Math.atan2(dx,dz);
  if((z.sm=(z.sm||0)-1)<0){z.sm=B2?4:5;const n=G.Z.filter(e=>!e.dead&&e.type=='clod').length,p=away(z,P,6,11);if(n<3&&p){z.cT=1.1*df;sp(z,'cast',.7);const x=z.x,y=z.z;go(z,p,0xff8ad8);for(let i=0;i<(B2?4:2);i++){const q=i?away(z,P,5,11):[x,y];if(!q)continue;const e=Zombie.get('clod',q[0],q[1],{mode:2,s:z.s});e.lost=-30;G.Z.push(e);if(i)sb(z,'blink',{x0:F2(q[0]),z0:F2(q[1]),x:F2(q[0]),z:F2(q[1]),c:0x8ad8ff})}g.wsay('牠變出分身了！打中會消失的是假的');return true}}
  if(near&&R<.5){z.cT=2.4*df;sp(z,'cast',.9);sb(z,'slam',{i:z.id,x:F2(z.x+dx/pd),z:F2(z.z+dz/pd),r:2.4,t:.65,d:19,an:['Punch_Cross',.9]});return true}
  if(B2&&R<.36){z.cT=rn(3.6,4.6)*df;sp(z,'cast',1.7);sfx('mad1',.6,.6,z.x,z.z);for(const Q of people())if(!Q.dead)for(let k=0;k<7;k++){const p=aim(Q,.3,k?rn(1.8,7):0);toss(z,...p,{...(k||Q!==P?{}:{i:z.id,an:['OverhandThrow',1.6]}),r:2,t:1.1+k*.18,d:18,m:'pb_ball',s:1,h:7})}return true}
  if(see&&pd<14&&R<.7){z.cT=rn(2.6,3.4)*df;sp(z,'cast',1);const n=B2?4:3;for(let k=-n;k<=n;k++){const e=a+k*(B2?.24:.27);line(z,{r:.36,len:los(z,e,13),a:e,t:.8,d:13,f:'card',o:{w:.12,...(k?{}:{an:['OverhandThrow',1]})}})}return true}
  z.cT=rn(2.8,3.8)*df;sp(z,'cast',1);{/* 一顆球一路彈過來 */const n=B2?5:4,q=Math.max(3,pd+2);for(let k=1;k<=n;k++){const u=k/n*q;toss(z,z.x+dx/pd*u+rn(-.4,.4),z.z+dz/pd*u+rn(-.4,.4),{...(k==1?{i:z.id,an:['OverhandThrow',1]}:{}),r:2,t:.5+k*.27,d:18,m:'pb_ball',s:1,h:1.6+k*.4})}return true}},
 // 孢子母體：走得很慢，觸手會從你腳下冒出來。第二階段觸手圍成一圈
 spo(z,{pd,dx,dz,P,near,df,B2,R}){
  if((z.sm=(z.sm||0)-1)<0&&near_(z,26)<(B2?10:7)){z.sm=3;z.cT=2.4*df;sp(z,'cast',1.4);sb(z,'gas',{i:z.id,x:F2(z.x),z:F2(z.z),r:4.2,t:5,an:['Hit_Chest',1.4]});call(z,B2?6:4,['crawler','crawler','walker','runner']);return true}
  if(pd<4.5&&R<.55){z.cT=2.8*df;sp(z,'cast',1.2);sb(z,'slam',{i:z.id,x:F2(z.x),z:F2(z.z),r:4.4,t:.95,d:24,an:['TreeChopping_Loop',1.2]});wv(z,1,B2?11:8,14);return true}
  if(R<.3){z.cT=rn(3,4)*df;sp(z,'cast',1);const n=B2?6:3,b=rn(0,6.3);for(let k=0;k<n;k++){const a=b+k*6.283/n,r=Math.min(pd,7);const x=P.x+sn(a)*2.6,y=P.z+cs(a)*2.6;toss(z,x,y,{...(k?{}:{i:z.id,an:['OverhandThrow',1]}),r:2.3,t:1+k*.08,gas:7,m:'pb_pod',s:.8,h:3.4})}return true}
  if(B2&&R<.62){z.cT=rn(3.4,4.4)*df;sp(z,'cast',1.7);const b=rn(0,6.3),n=11;for(let k=0;k<n;k++){const a=b+k*.5236;sb(z,'tent',{x:F2(P.x+sn(a)*3.7),z:F2(P.z+cs(a)*3.7),r:1.15,t:.85,d:20,s:1.1,...(k?{}:{i:z.id,an:['Idle_No_Loop',1.7,.8]})})}const x=P.x,y=P.z;later(.8,()=>z.dead||sb(z,'tent',{x:F2(x),z:F2(y),r:2.3,t:.8,d:24,s:1.6}));return true}
  z.cT=rn(2.6,3.6)*df;sp(z,'cast',1.6);const n=B2?7:5;for(let k=0;k<n;k++)later(k*.3+.02,()=>{if(z.dead||P.dead)return;const p=aim(P,.45);sb(z,'tent',{x:F2(p[0]),z:F2(p[1]),r:1.5,t:.72,d:19,...(k?{}:{i:z.id,an:['Idle_No_Loop',1.6,.8]})})});return true},
 // 潮汐巨獸：砸船錨、噴水柱、從海上捲浪進來。浪和浪中間有空隙
 lev(z,{pd,dx,dz,P,see,near,df,B2,R}){const a=Math.atan2(dx,dz);
  const tide=(o,t0)=>{const f=()=>{for(let k=-4;k<5;k++)if((k+o)%2==0)line(z,{x:z.hx+19,z:z.hz+k*3.3,r:1.5,len:42,a:-H,t:1.45,d:25,f:'wat',o:{kn:7,q:Math.abs(k)<2?1:0}})};t0?later(t0,()=>z.dead||f()):f()};z.hx??=z.x;z.hz??=z.z;
  if(B2&&(z.sm=(z.sm||0)-1)<0){z.sm=4;z.cT=2.6*df;sp(z,'roar',1.5);sb(z,'roar',{i:z.id,x:F2(z.x),z:F2(z.z),big:1,an:['Zombie_Idle_Loop',1.5]});call(z,5,['walker','walker','armor','brute']);return true}
  if(near||pd<6.4&&R<.5){z.cT=rn(2.8,3.8)*df;sp(z,'cast',1.35);sb(z,'slam',{i:z.id,x:F2(z.x+dx/pd*1.6),z:F2(z.z+dz/pd*1.6),r:B2?6:5.2,t:1.05,d:34,big:1,an:['TreeChopping_Loop',1.35]});if(B2)wv(z,1.08,13,18);return true}
  if(R<.34){z.cT=rn(4,5.2)*df;sp(z,'cast',B2?2.6:1.7);sb(z,'an',{i:z.id,an:['Idle_No_Loop',B2?2.6:1.7,.7]});sfx('plash',1,.5,z.x+10,z.z);tide(R<.17?0:1);if(B2)tide(R<.17?1:0,1.15);return true}
  if(see&&R<.66){z.cT=rn(3,4)*df;const n=B2?5:3;sp(z,'cast',.9+n*.32);for(let k=0;k<n;k++)later(k*.32+.02,()=>{if(z.dead||P.dead)return;const e=Math.atan2(P.x+(P.vx||0)*.35-z.x,P.z+(P.vz||0)*.35-z.z);line(z,{r:1,len:los(z,e,22),a:e,t:.8,d:20,f:'wat',o:{kn:6,...(k?{}:{an:['Hit_Chest',1.6]})}})});return true}
  if(see&&pd>7&&R<.82){z.cT=rn(4,5.4)*df;z.ca=a;sp(z,'wind',1.1);sb(z,'line',{i:z.id,x:F2(z.x),z:F2(z.z),r:1.7,len:F2(Math.min(24,pd+8)),a:F2(a),t:1.1,an:['Hit_Chest',1.1]});return true}
  z.cT=rn(3,4)*df;sp(z,'cast',1.1);for(let k=0;k<(B2?4:2);k++){const p=aim(P,.6,k?rn(2.5,5):0);toss(z,...p,{...(k?{}:{i:z.id,an:['OverhandThrow',1.1]}),y0:3.6,r:2.9,t:1.2+k*.15,d:24,m:k%2?'pb_buoy':'pb_anch',s:k%2?.8:1.1,h:4.2})}return true}
});
