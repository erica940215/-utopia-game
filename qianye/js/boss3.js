// 4.4 小鎮的四隻新首領：拆樓工頭（建材倉庫）、重裝士官（廢棄軍營）、體育老師（前夜高中）、末班機長（前夜機場）
import {fx,puff,isPhone,X} from './gfx.js';
import {G,Zombie,rn,pick,angd,people} from './actors.js';
import {Gd} from './town.js';
import {sfx} from './sfx.js';
import * as g from './game.js';
import {later,sp,sb,wv,call,BA,F2_ as F2} from './boss.js';
import {BC,show,line,toss,aim,los,near_} from './boss2.js';
const PI=Math.PI,H=PI/2,sn=Math.sin,cs=Math.cos;
// ---- 兩種新的直線：機槍彈道、跑道燈（引擎噴流）
BC.gun=0xff5a2a;BC.jet=0xffb040;
show.gun=m=>{const s=sn(m.a),c=cs(m.a);for(let i=0;i<(isPhone?4:7);i++){const o=rn(-1,1)*m.r*.8,u=rn(.1,.5)*m.len;fx.tracer(m.x+s*u*.2+c*o*.3,1.5,m.z+c*u*.2-s*o*.3,m.x+s*m.len+c*o,rn(.3,1.4),m.z+c*m.len-s*o,0xffc060)}for(let i=0;i<4;i++)puff(m.x+s*rn(1,m.len),.1,m.z+c*rn(1,m.len),{vy:rn(.6,1.8),c:0x9a8c74,a:.5,s0:.15,s1:.7,life:.5,g:3});if(m.q!==0)sfx('g_mini',.8,rn(.95,1.05),m.x,m.z)};
show.jet=m=>{const s=sn(m.a),c=cs(m.a),n=isPhone?14:30;for(let i=0;i<n;i++){const u=(i+Math.random())/n*m.len,o=rn(-1,1)*m.r*.75;puff(m.x+s*u+c*o,rn(.2,1.5),m.z+c*u-s*o,{vx:s*rn(5,11),vz:c*rn(5,11),vy:rn(-.2,.8),c:i%3?0xffd9a0:0xff8a30,a:.55,s0:.35,s1:1.7,life:rn(.25,.55),add:true})}if(m.q!==0){sfx('flame',.9,.7,m.x+s*m.len*.5,m.z+c*m.len*.5);X.shake=Math.max(X.shake,.2)}};
Object.assign(BA,{
 // 拆樓工頭：舉起混凝土大錘砸地、甩鐵球轉圈、丟磚塊。第二階段連砸三下，每下都有震波
 bld(z,{pd,dx,dz,P,see,near,df,B2,R}){const a=Math.atan2(dx,dz);
  if(near||pd<4.6&&R<.7){if(R<.38){z.cT=rn(2.8,3.8)*df;sp(z,'cast',1.7);sfx('chn',.8,.8,z.x,z.z);sb(z,'an',{i:z.id,an:['Sword_Attack',1.7,2.2]});wv(z,.7,B2?7.5:6,15,8);if(B2)wv(z,1.25,9,14,9);return true}
   z.cT=rn(3,4)*df;const n=B2?3:1;sp(z,'cast',.5+n*.95);for(let k=0;k<n;k++)later(k*.9+.02,()=>{if(z.dead||P.dead)return;const e=Math.atan2(P.x-z.x,P.z-z.z);sb(z,'slam',{i:z.id,x:F2(z.x+sn(e)*1.9),z:F2(z.z+cs(e)*1.9),r:3.1,t:k?.75:1.15,d:32,an:['TreeChopping_Loop',k?.85:1.25]});if(B2)wv(z,k?.78:1.18,8,13)});return true}
  if(see&&pd<15&&R<.62){z.cT=rn(2.8,3.8)*df;sp(z,'cast',1.1);const n=B2?6:3;for(let k=0;k<n;k++){const p=aim(P,.6,k?rn(1.6,4.6):0);toss(z,...p,{...(k?{}:{i:z.id,an:['OverhandThrow',1.1]}),r:1.9,t:.95+k*.13,d:17,m:'cinder',s:1.5,h:3})}return true}
  if(pd>6&&see){z.cT=rn(3.4,4.6)*df;sp(z,'jump',1);const l=Math.min(pd,10);let x=z.x+sn(a)*l,y=z.z+cs(a)*l;if(Gd.blocked(x,y)){x=P.x;y=P.z}sb(z,'jump',{i:z.id,x0:F2(z.x),z0:F2(z.z),x:F2(x),z:F2(y),r:2.7,t:1,d:28,h:3.2,an:['NinjaJump_Start',1]});if(B2)wv(z,1.05,9,14);return true}return false},
 // 重裝士官：迷你砲掃射（一排彈道）、火箭彈。第二階段呼叫砲擊、叫士兵
 cmd(z,{pd,dx,dz,P,see,near,df,B2,R}){const a=Math.atan2(dx,dz);
  if((z.sm=(z.sm||0)-1)<0&&near_(z,24)<(B2?8:5)){z.sm=4;z.cT=2.4*df;sp(z,'roar',1.2);sfx('whis',.9,.8,z.x,z.z);sb(z,'roar',{i:z.id,x:F2(z.x),z:F2(z.z),an:['Zombie_Idle_Loop',1.2]});call(z,B2?5:3,['armor','walker','armor','runner']);return true}
  if(near){z.cT=2.6*df;sp(z,'cast',1);sb(z,'slam',{i:z.id,x:F2(z.x+dx/pd*1.1),z:F2(z.z+dz/pd*1.1),r:2.6,t:.72,d:24,an:['Punch_Cross',1]});if(B2)wv(z,.8,7,12);return true}
  if(B2&&R<.36){z.cT=rn(4,5)*df;sp(z,'cast',1.3);sb(z,'an',{i:z.id,an:['Idle_TalkingPhone_Loop',1.3]});g.wsay('牠在呼叫砲擊，別停下來！',1);for(const Q of people())if(!Q.dead)for(let k=0;k<7;k++)later(k*.42,()=>{if(z.dead||Q.dead)return;const p=aim(Q,.7,k%2?rn(.5,2):0);sb(z,'throw',{x0:F2(p[0]+rn(-6,6)),z0:F2(p[1]-14),y0:18,x:F2(p[0]),z:F2(p[1]),r:2.6,t:1.05,d:24,fire:k%3==2?1:0,m:'pb_ammo',s:.6,h:2})});return true}
  if(see&&pd<18&&R<.72){z.cT=rn(3,4)*df;const n=B2?3:2;sp(z,'cast',.7+n*.62);for(let k=0;k<n;k++)later(k*.6+.02,()=>{if(z.dead||P.dead)return;const e=Math.atan2(P.x+(P.vx||0)*.4-z.x,P.z+(P.vz||0)*.4-z.z);for(let q=-1;q<2;q++){const b=e+q*(k%2?.36:.24);line(z,{r:.55,len:los(z,b,18),a:b,t:.78,d:17,f:'gun',o:{w:.1,q:q?0:1,...(q?{}:{an:['Pistol_Idle_Loop',.95]})}})}});return true}
  if(pd<20){z.cT=rn(3,4)*df;sp(z,'cast',1);for(let k=0;k<(B2?3:1);k++){const p=aim(P,.7,k?rn(2.6,4.6):0);toss(z,...p,{...(k?{}:{i:z.id,an:['Pistol_Idle_Loop',1]}),r:3,t:1.15+k*.18,d:26,fire:1,m:'gren',s:3,h:4})}return true}return false},
 // 體育老師：吹哨子叫學生、衝刺、丟球。第二階段來回衝三趟
 pe(z,{pd,dx,dz,P,see,near,df,B2,R}){const a=Math.atan2(dx,dz);
  if((z.sm=(z.sm||0)-1)<0&&near_(z,24)<(B2?9:6)){z.sm=B2?3:4;z.cT=2*df;sp(z,'roar',1.1);sfx('whis',1,1.1,z.x,z.z);sb(z,'roar',{i:z.id,x:F2(z.x),z:F2(z.z),an:['Zombie_Idle_Loop',1.1]});g.wsay('牠吹哨子了，有一群學生跑過來！');call(z,B2?6:4,['runner','walker','runner','crawler']);return true}
  if(near&&R<.55){z.cT=2.3*df;sp(z,'cast',.9);sb(z,'slam',{i:z.id,x:F2(z.x+dx/pd),z:F2(z.z+dz/pd),r:2.4,t:.62,d:20,an:['Punch_Cross',.9]});if(B2)wv(z,.68,7,12);return true}
  if(see&&pd>3&&pd<17&&R<.6){const n=B2?3:1;z.cT=rn(3.2,4.2)*df;z.S2=n-1;z.ca=a;sp(z,'wind',.75);sb(z,'line',{i:z.id,x:F2(z.x),z:F2(z.z),r:.95,len:F2(Math.min(15,pd+6)),a:F2(a),t:.75,an:['Idle_Shield_Loop',.75]});return true}
  if(pd<18){z.cT=rn(2.4,3.4)*df;const n=B2?6:3;sp(z,'cast',.5+n*.24);for(let k=0;k<n;k++)later(k*.24+.02,()=>{if(z.dead||P.dead)return;const p=aim(P,.55,k?rn(.4,2.4):0);toss(z,...p,{...(k%2?{}:{i:z.id,an:['OverhandThrow',.6]}),r:1.6,t:.72,d:15,kn:5,m:'pb_ball',s:.9,h:1.1})});return true}return false},
 // 末班機長：揮指揮棒，一整條跑道亮起來。第二階段兩條交叉，行李箱從天上掉
 pil(z,{pd,dx,dz,P,see,near,df,B2,R}){const a=Math.atan2(dx,dz);
  if((z.sm=(z.sm||0)-1)<0&&near_(z,24)<(B2?7:4)){z.sm=5;z.cT=2.2*df;sp(z,'roar',1.2);sb(z,'roar',{i:z.id,x:F2(z.x),z:F2(z.z),an:['Zombie_Idle_Loop',1.2]});call(z,B2?5:3,['walker','runner','walker','armor']);return true}
  if(near&&R<.55){z.cT=2.4*df;sp(z,'cast',.95);sb(z,'slam',{i:z.id,x:F2(z.x+dx/pd),z:F2(z.z+dz/pd),r:2.5,t:.66,d:21,an:['Sword_Attack',.95]});if(B2)wv(z,.72,7.5,13);return true}
  if(B2&&R<.32){z.cT=rn(3.6,4.6)*df;sp(z,'cast',1.6);for(const Q of people())if(!Q.dead)for(let k=0;k<8;k++){const p=aim(Q,.4,k?rn(1.6,6.5):0);sb(z,'throw',{...(k||Q!==P?{}:{i:z.id,an:['Idle_No_Loop',1.6,.8]}),x0:F2(p[0]+rn(-3,3)),z0:F2(p[1]+rn(-3,3)),y0:15,x:F2(p[0]),z:F2(p[1]),r:1.8,t:1.05+k*.17,d:18,m:'pb_case',s:1.3,h:.5})}return true}
  if(pd<20&&R<.78){z.cT=rn(3.2,4.4)*df;sp(z,'cast',1.6);const way=(b,t0,n)=>{const f=()=>{const x=P.x+(P.vx||0)*.35,y=P.z+(P.vz||0)*.35;for(let k=0;k<n;k++){const o=(k-(n-1)/2)*5.4,s=sn(b),c=cs(b);line(z,{x:x+c*o-s*15,z:y-s*o-c*15,r:1.65,len:30,a:b,t:1.2,d:27,f:'jet',o:{kn:7,q:k?0:1,...(!t0&&!k?{an:['Idle_No_Loop',1.6,.8]}:{i:undefined})}})}};t0?later(t0,()=>z.dead||P.dead||f()):f()};const b=pick([0,H,PI/4,-PI/4]);way(b,0,B2?2:1);if(B2)way(b+H,.85,2);else if(R<.4)way(b+H,1,1);return true}
  if(see){z.cT=rn(2.4,3.2)*df;sp(z,'cast',.95);for(let k=0;k<(B2?3:1);k++){const p=aim(P,.6,k?rn(2,4):0);toss(z,...p,{...(k?{}:{i:z.id,an:['OverhandThrow',.95]}),r:2,t:.95+k*.14,d:18,m:'pb_case',s:1.3,h:3})}return true}return false}
});
// 體育老師的第二、第三趟
export const again=(z,P)=>{if(!(z.S2>0)||z.dead||P.dead||z.t.bid!='pe')return false;z.S2--;const a=z.ca=Math.atan2(P.x-z.x,P.z-z.z),d=Math.hypot(P.x-z.x,P.z-z.z);sp(z,'wind',.6);sb(z,'line',{i:z.id,x:F2(z.x),z:F2(z.z),r:.95,len:F2(Math.min(15,d+6)),a:F2(a),t:.6,an:['Idle_Shield_Loop',.6]});return true};
G.hooks.peA=again;
