// 7.0 學校的教師、牢房的囚犯、恆生大樓二到十樓的首領
import {fx,puff,isPhone,X} from './gfx.js';
import {G,Zombie,rn,pick,angd,people,clamp} from './actors.js';
import {Gd} from './town.js';
import {sfx} from './sfx.js';
import * as g from './game.js';
import {later,sp,sb,wv,call,me,BA,mrx,tele,send,F2_ as F2} from './boss.js';
import {BC,show,line,toss,aim,los,near_,away,go} from './boss2.js';
import * as Po from './poison.js';
const PI=Math.PI,H=PI/2,sn=Math.sin,cs=Math.cos;
G.hooks.bme=me;
// ---- 新的直線：冰、教鞭、雷射
BC.ice=0xa8ecff;BC.whip=0xe0b070;BC.lasr=0xff2a3a;
const al=(m,n,f)=>{const s=sn(m.a),c=cs(m.a);for(let i=0;i<n;i++){const u=(i+Math.random())/n*m.len;f(m.x+s*u,m.z+c*u,s,c)}};
show.ice=m=>{al(m,isPhone?8:16,(x,z,s,c)=>puff(x+rn(-1,1)*m.r*.6,rn(.3,1.5),z+rn(-1,1)*m.r*.6,{vx:s*rn(2,6),vz:c*rn(2,6),vy:rn(0,.7),c:Math.random()<.4?0xffffff:0xa8e4f8,a:.6,s0:.2,s1:1.1,life:rn(.4,.8)}));if(m.q!==0)sfx('hiss',.7,1.5,m.x,m.z)};
show.whip=m=>{fx.tracer(m.x,1.5,m.z,m.x+sn(m.a)*m.len,1,m.z+cs(m.a)*m.len,0xe8c898);fx.dust(m.x+sn(m.a)*m.len,m.z+cs(m.a)*m.len,4);if(m.q!==0)sfx('g_sling',.7,1.7,m.x,m.z)};
show.lasr=m=>{const s=sn(m.a),c=cs(m.a);for(let i=0;i<3;i++)fx.tracer(m.x,1.2+i*.05,m.z,m.x+s*m.len,1.1+i*.05,m.z+c*m.len,0xff3a3a);fx.spark(m.x+s*m.len,1.1,m.z+c*m.len,3);if(m.q!==0)sfx('g_arc',.5,1.6,m.x,m.z)};
// 冰凍的圈：踩到會變慢
mrx.frz=m=>tele(m.x,m.z,m.r,m.t,{c:0x8adfff,fn(){for(let i=0;i<(isPhone?8:18);i++){const a=i*.37;puff(m.x+sn(a)*m.r*.5,.2,m.z+cs(a)*m.r*.5,{vx:sn(a)*m.r*1.6,vz:cs(a)*m.r*1.6,vy:rn(.4,1.8),c:i%2?0xffffff:0x9ae4ff,a:.6,s0:.3,s1:1,life:.6,drag:3})}sfx('glass2',.7,.8,m.x,m.z);if(me(m.x,m.z,m.r,m.d,{kn:2}))G.P.slowT=Math.max(G.P.slowT||0,2.6)}});
// 一輪一輪做，中間死了就停
const seq=(z,P,n,gap,f,t0=.02)=>{for(let k=0;k<n;k++)later(t0+k*gap,()=>{if(!z.dead&&!P.dead&&!(z.S=='stun'))f(k)})};
const slam=(z,P,r,t,d,an,l=1.2,o={})=>{const a=Math.atan2(P.x-z.x,P.z-z.z);sb(z,'slam',{i:z.id,x:F2(z.x+sn(a)*l),z:F2(z.z+cs(a)*l),r,t,d,an,...o})};
const roar=(z,t,msg)=>{sp(z,'roar',t);sb(z,'roar',{i:z.id,x:F2(z.x),z:F2(z.z),an:['Zombie_Idle_Loop',t]});if(msg)g.wsay(msg,1)};
const leapAt=(z,P,{r=2.2,d=24,t=.8,h=2.6,l=11}={})=>{const dx=P.x-z.x,dz=P.z-z.z,pd=Math.hypot(dx,dz)||1,q=Math.min(pd,l);let x=z.x+dx/pd*q+(P.vx||0)*.3,y=z.z+dz/pd*q+(P.vz||0)*.3;if(Gd.blocked(x,y)){x=P.x;y=P.z}z.ry=Math.atan2(dx,dz);sb(z,'jump',{i:z.id,x0:F2(z.x),z0:F2(z.z),x:F2(x),z:F2(y),r,t,h,d,an:['NinjaJump_Start',t]})};
const wind=(z,pd,dx,dz,t,r=.95)=>{z.ca=Math.atan2(dx,dz);sp(z,'wind',t);sb(z,'line',{i:z.id,x:F2(z.x),z:F2(z.z),r,len:F2(Math.min(15,pd+5)),a:F2(z.ca),t,an:['Idle_Shield_Loop',t]})};
Object.assign(BA,{
 // 教師：丟粉筆、甩教鞭。偏弱
 tea(z,{pd,dx,dz,P,see,near,df,B2,R}){const a=Math.atan2(dx,dz);
  if((z.sm=(z.sm??1)-1)<0&&near_(z,22)<5){z.sm=5;z.cT=2.4*df;roar(z,1.2,'「點名了！」有幾個學生站了起來');call(z,B2?3:2,['walker','runner','walker']);return true}
  if(near&&R<.6){z.cT=2.8*df;sp(z,'cast',1);slam(z,P,2.1,.8,14,['Sword_Attack',1]);return true}
  if(see&&pd<8&&R<.55){z.cT=rn(3,4)*df;const n=B2?3:1;sp(z,'cast',.6+n*.5);seq(z,P,n,.5,k=>{const e=Math.atan2(P.x-z.x,P.z-z.z);line(z,{r:.5,len:los(z,e,8.5),a:e,t:.75,d:13,f:'whip',o:{w:.1,an:['Sword_Attack',.8]}})});return true}
  if(see&&pd<16){z.cT=rn(2.8,3.8)*df;const n=B2?5:3;sp(z,'cast',.5+n*.22);seq(z,P,n,.22,k=>{const p=aim(P,.5,k?rn(.3,2):0);toss(z,...p,{...(k%2?{}:{i:z.id,an:['OverhandThrow',.6]}),r:1.2,t:.8,d:9,kn:2,m:'cinder',s:.5,h:1})});return true}return false},
 // 囚犯：空手。連續重拳、衝過來、砸地。不會離開牢房
 pri(z,{pd,dx,dz,P,see,near,df,B2,R}){const q=B2?.8:1;
  if(pd<4.4&&R<.62){const n=B2?4:3;z.cT=rn(2.2,3)*df*q;sp(z,'cast',.5+n*.52);seq(z,P,n,.52,k=>slam(z,P,k==n-1?3:2.2,k?.5:.72,k==n-1?30:20,[k%2?'Punch_Jab':'Punch_Cross',k?.52:.75],k==n-1?1.9:1.4));if(B2)wv(z,.4+n*.52,8,16);return true}
  if(near){z.cT=rn(2.8,3.6)*df*q;sp(z,'cast',1.4);for(let k=0;k<(B2?3:2);k++)wv(z,.75+k*.5,9,18,7+k*1.2);sb(z,'an',{i:z.id,an:['Jump_Land',1.2]});return true}
  if(see&&pd>4&&pd<17&&R<.55){z.cT=rn(3.4,4.4)*df*q;wind(z,pd,dx,dz,.8,1);return true}
  if(pd>3&&pd<14){z.cT=rn(3,4)*df*q;sp(z,'jump',.85);leapAt(z,P,{r:2.6,d:27,t:.85});if(B2)wv(z,.9,9,16);return true}return false},
 // 2 樓 保全主任：電擊棒連擊、十字電網、叫保全
 l2(z,{pd,dx,dz,P,see,near,df,B2,R}){const a=Math.atan2(dx,dz);
  if((z.sm=(z.sm??1)-1)<0&&near_(z,24)<(B2?6:4)){z.sm=5;z.cT=2.4*df;sfx('whis',.9,.9,z.x,z.z);roar(z,1.2,'牠按下了對講機，有保全過來了');call(z,B2?4:2,['armor','walker','armor']);return true}
  if(pd<4.2&&R<.6){z.cT=rn(2.6,3.4)*df;const n=B2?3:2;sp(z,'cast',.5+n*.6);seq(z,P,n,.6,k=>{const e=Math.atan2(P.x-z.x,P.z-z.z);line(z,{r:1,len:5,a:e,t:k?.55:.8,d:21,f:'zap',o:{sl:1.2,an:['Sword_Attack',.7]}})});return true}
  if(pd<16){z.cT=rn(3.2,4.2)*df;const m=B2?2:1;sp(z,'cast',.9+m*.8);seq(z,P,m,.8,q=>{const b=a+q*PI/4;for(let k=0;k<4;k++){const e=b+k*H;line(z,{r:.75,len:los(z,e,15),a:e,t:.95,d:19,f:'zap',o:{q:k?0:1,sl:1,...(k||q?{}:{an:['Idle_No_Loop',1.5,.7]})}})}});return true}return false},
 // 3 樓 藤蔓園丁：藤蔓從腳下追過來、孢子、圍成一圈
 l3(z,{pd,dx,dz,P,see,near,df,B2,R}){const a=Math.atan2(dx,dz);
  if(near){z.cT=rn(2.6,3.4)*df;sp(z,'cast',1.1);for(let k=0;k<8;k++){const e=k*PI/4;sb(z,'tent',{...(k?{}:{i:z.id,an:['TreeChopping_Loop',1.1]}),x:F2(z.x+sn(e)*2.4),z:F2(z.z+cs(e)*2.4),r:1.1,t:.85,d:21,s:.8})}return true}
  if(R<.42&&pd<18){z.cT=rn(3.4,4.4)*df;sp(z,'cast',1.4);const n=10,r=B2?3:3.4,x=P.x,y=P.z;for(let k=0;k<n;k++){const e=k/n*6.283;if(k%5==0)continue;sb(z,'tent',{...(k==1?{i:z.id,an:['Hit_Chest',1.3]}:{}),x:F2(x+sn(e)*r),z:F2(y+cs(e)*r),r:1,t:.95,d:18,s:.9})}later(B2?.8:1.1,()=>{if(!z.dead)sb(z,'tent',{x:F2(x),z:F2(y),r:2.2,t:.85,d:24,s:1.3})});return true}
  if(see&&pd<15&&R<.68){z.cT=rn(3,4)*df;sp(z,'cast',1.2);for(let k=-1;k<2;k++){const e=a+k*.4;line(z,{r:.8,len:los(z,e,14),a:e,t:1,d:17,f:'spo',o:{sl:1.4,q:k?0:1,...(k?{}:{an:['Hit_Chest',1.2]})}})}if(B2)later(.9,()=>{if(!z.dead)sb(z,'gas',{x:F2(P.x),z:F2(P.z),r:2.6,t:7})});return true}
  if(pd<20){z.cT=rn(2.6,3.6)*df;const n=B2?8:5;sp(z,'cast',.6+n*.12);for(let k=0;k<n;k++){const u=(k+1)/n,l=pd+1.5;sb(z,'tent',{...(k?{}:{i:z.id,an:['OverhandThrow',1]}),x:F2(z.x+sn(a)*l*u),z:F2(z.z+cs(a)*l*u),r:1.1,t:.6+k*.13,d:18,s:.8})}if(B2)seq(z,P,3,.4,()=>{const p=aim(P,.5);sb(z,'tent',{x:F2(p[0]),z:F2(p[1]),r:1.1,t:.75,d:18,s:.8})},.9);return true}return false},
 // 4 樓 馴獸員：放狗、長鞭。狗越少牠自己打得越勤
 l4(z,{pd,dx,dz,P,see,near,df,B2,R}){const a=Math.atan2(dx,dz),dg=G.Z.filter(e=>!e.dead&&e.t.dog&&Math.hypot(e.x-z.x,e.z-z.z)<30).length,K=dg?1.15:.9;
  if((z.sm=(z.sm||0)-1)<0&&dg<(B2?4:2)){z.sm=B2?4:5;z.cT=2.2*df;sfx('whis',1,1.25,z.x,z.z);roar(z,1.1,'口哨聲。籠子打開了，狗衝出來了！');for(let i=0;i<(B2?4:3);i++){const p=away(z,z,2.5,6);if(!p)continue;const e=Zombie.dog(p[0],p[1],{mode:2});e.lost=-20;G.Z.push(e);fx.dust(p[0],p[1],4)}return true}
  if(see&&pd<11&&R<.66){z.cT=rn(2.6,3.6)*df*K;const n=B2?4:2;sp(z,'cast',.6+n*.5);seq(z,P,n,.5,k=>{const e=Math.atan2(P.x-z.x,P.z-z.z);for(const q of B2&&k==n-1?[-.5,0,.5]:[0])line(z,{r:.55,len:los(z,e+q,11),a:e+q,t:.72,d:18,f:'whip',o:{w:.2,q:q?0:1,...(q?{}:{an:['Sword_Attack',.75]})}})});return true}
  if(near){z.cT=2.6*df*K;sp(z,'cast',1);slam(z,P,2.6,.75,20,['Sword_Attack',1]);if(B2)wv(z,.8,7,13);return true}
  if(pd>5&&see){z.cT=rn(3,4)*df*K;sp(z,'jump',.8);leapAt(z,P,{r:2,d:20,t:.8});return true}return false},
 // 5 樓 冷凍技師：冰柱、結冰的圈。被冰到會變慢
 l5(z,{pd,dx,dz,P,see,near,df,B2,R}){const a=Math.atan2(dx,dz);
  if(near){z.cT=rn(2.8,3.6)*df;sp(z,'cast',1.1);sb(z,'frz',{i:z.id,x:F2(z.x),z:F2(z.z),r:B2?4.6:3.8,t:.9,d:20,an:['Hit_Chest',1.1]});return true}
  if(see&&pd<15&&R<.55){z.cT=rn(3,4)*df;const n=B2?2:1;sp(z,'cast',.7+n*.75);seq(z,P,n,.75,q=>{const e0=Math.atan2(P.x-z.x,P.z-z.z)+(q?.2:0);for(let k=-1;k<2;k++){const e=e0+k*.38;line(z,{r:.75,len:los(z,e,15),a:e,t:.95,d:17,f:'ice',o:{sl:2.4,q:k?0:1,...(k?{}:{an:['Pistol_Idle_Loop',1]})}})}});return true}
  if(pd<18){z.cT=rn(3,4)*df;const n=B2?9:5;sp(z,'cast',1);for(let k=0;k<n;k++){const p=aim(P,.5,k?rn(1.8,6):0);sb(z,'frz',{...(k?{}:{i:z.id,an:['OverhandThrow',1]}),x:F2(p[0]),z:F2(p[1]),r:1.7,t:.95+k*.16,d:16})}return true}return false},
 // 6 樓 電機工程師：一排一排的電、連鎖放電
 l6(z,{pd,dx,dz,P,see,near,df,B2,R}){const a=Math.atan2(dx,dz);
  if(near&&R<.6){z.cT=rn(2.6,3.4)*df;sp(z,'cast',1);slam(z,P,2.8,.8,24,['Punch_Cross',1]);wv(z,.85,B2?10:7,15,8);return true}
  if(R<.55&&pd<20){z.cT=rn(3.6,4.6)*df;const n=B2?2:1;sp(z,'cast',.8+n*1.05);if(!z.gwr){z.gwr=1;g.wsay('地板通電了，站在兩條藍線中間！',1)}const cx=P.x,cz=P.z;seq(z,P,n,1.05,q=>{for(let k=-3;k<4;k++){const o=k*3.1+(q?1.55:0),ax=(q+(z.x4||0))%2;const x=ax?cx-11:cx+o,y=ax?cz+o:cz-11;line(z,{x,z:y,r:.72,len:22,a:ax?H:0,t:1.15,d:20,f:'zap',o:{q:k?0:1,sl:.8,...(k||q?{}:{an:['Idle_No_Loop',1.7,.6]})}})}});z.x4=(z.x4||0)+1;return true}
  if(see&&pd<17){z.cT=rn(2.8,3.8)*df;const n=B2?5:3;sp(z,'cast',.5+n*.3);seq(z,P,n,.3,k=>{const e=Math.atan2(P.x+(P.vx||0)*.35-z.x,P.z+(P.vz||0)*.35-z.z);line(z,{r:.5,len:los(z,e,17),a:e,t:.7,d:16,f:'zap',o:{sl:.8,...(k?{}:{an:['OverhandThrow',1]})}})});return true}return false},
 // 7 樓 零號病人：很快、會連續撲。血少的時候會自己長回來，要一直打
 l7(z,{pd,dx,dz,P,see,near,df,B2,R}){
  if(z.hp<z.max*.72&&!(z.rgT>G.tick)&&pd>3.5&&R<.3){z.rgT=G.tick+1500;z.cT=1.6*df;z.brk_=1;z.heal=1;sp(z,'cast',2.4);sb(z,'an',{i:z.id,an:['Crouch_Idle_Loop',2.4]});g.wsay('牠蹲下來，傷口在長回去。快打斷牠！',1);seq(z,z,4,.5,()=>{if(z.S=='cast'&&z.brk_){z.hp=Math.min(z.max*.9,z.hp+z.max*.022);for(let i=0;i<5;i++)puff(z.x+rn(-.4,.4),rn(.4,2),z.z+rn(-.4,.4),{c:0xff4a5a,a:.5,vy:1,s0:.1,s1:.4,life:.6})}},.4);return true}z.brk_=0;
  if(pd<4.6&&R<.62){const n=B2?5:3;z.cT=rn(1.8,2.6)*df;sp(z,'cast',.35+n*.34);seq(z,P,n,.34,k=>slam(z,P,1.9,k?.42:.62,15,['Zombie_Scratch',.36],1.3));return true}
  if(pd>2.6&&pd<14&&see){z.cT=rn(2,3)*df;z.jn=0;const n=B2?3:2;sp(z,'jump',n*.78);seq(z,P,n,.78,()=>leapAt(z,P,{r:1.8,d:19,t:.56,h:1.8}));return true}
  if(pd<16){z.cT=rn(2.6,3.4)*df;sp(z,'cast',.9);for(let k=0;k<(B2?5:3);k++){const p=aim(P,.6,k?rn(1.4,4):0);sb(z,'acid',{x0:F2(z.x),z0:F2(z.z),x:F2(p[0]),z:F2(p[1]),r:1.5,t:.7+k*.1,d:13,...(k?{}:{i:z.id,an:['Hit_Chest',.9]})})}return true}return false},
 // 8 樓 系統管理員：雷射轉一圈、瞬移、鎖定
 l8(z,{pd,dx,dz,P,see,near,df,B2,R}){const a=Math.atan2(dx,dz);
  if((near||(z.sm=(z.sm||0)-1)<0)&&R<.6){z.sm=2;const p=away(z,P,6,10);if(p){z.cT=.5*df;sp(z,'cast',.5);go(z,p,0x4ac8ff);return true}}
  if(pd<20&&R<.52){z.cT=rn(3.6,4.6)*df;const n=B2?8:6,m=B2?4:3,d=Math.random()<.5?1:-1;sp(z,'cast',m*.62+.5);seq(z,P,m,.62,q=>{for(let k=0;k<n;k++){const e=a+PI/n+k*6.283/n+d*q*.3;line(z,{r:.42,len:los(z,e,17),a:e,t:.72,d:16,f:'lasr',o:{q:k?0:1,...(k||q?{}:{an:['Idle_No_Loop',1.9,.6]})}})}});return true}
  if(see&&pd<19){z.cT=rn(2.6,3.6)*df;const n=B2?6:4;sp(z,'cast',.5+n*.26);for(const Q of people())if(!Q.dead)seq(z,Q,n,.26,k=>{const e=Math.atan2(Q.x+(Q.vx||0)*(k%2?.55:.1)-z.x,Q.z+(Q.vz||0)*(k%2?.55:.1)-z.z);line(z,{r:.4,len:los(z,e,19),a:e,t:.62,d:15,f:'lasr',o:k?{}:{an:['Pistol_Idle_Loop',1.2]}})});return true}
  if(near){z.cT=2.4*df;sp(z,'cast',.9);slam(z,P,2.4,.7,19,['Punch_Cross',.9]);return true}return false},
 // 9 樓 基因兵器：衝撞、連砸、胸口放射。撞到牆會暈
 l9(z,{pd,dx,dz,P,see,near,df,B2,R}){const a=Math.atan2(dx,dz);
  if(pd<5.6&&R<.66){z.cT=rn(2.6,3.4)*df;const n=B2?3:2;sp(z,'cast',.5+n*.8);seq(z,P,n,.8,k=>slam(z,P,k==n-1?3.8:3,k?.7:.95,k==n-1?31:25,['TreeChopping_Loop',k?.8:1.05],1.9,{big:k==n-1?1:0}));wv(z,.25+n*.8,B2?12:9,17,8.5);return true}
  if(see&&pd>5&&pd<18&&R<.5){z.cT=rn(3.4,4.4)*df;wind(z,pd,dx,dz,.9,1.3);return true}
  if(pd<16&&R<.75){z.cT=rn(3.2,4.2)*df;const n=B2?12:8;sp(z,'cast',1.3);for(let k=0;k<n;k++){const e=a+k*6.283/n;line(z,{r:.6,len:los(z,e,14),a:e,t:1.05,d:19,f:'ndl',o:{w:.2,...(k?{}:{an:['Hit_Chest',1.3]})}})}if(B2)later(.75,()=>{if(!z.dead)for(let k=0;k<n;k++){const e=a+(k+.5)*6.283/n;line(z,{r:.6,len:los(z,e,14),a:e,t:.85,d:19,f:'ndl'})}});return true}
  if(pd>3){z.cT=rn(3,4)*df;sp(z,'jump',.95);leapAt(z,P,{r:3,d:29,t:.95,h:3.2});if(B2)wv(z,1,10,16);return true}return false},
 // 10 樓 博士：三個階段
 l10(z,{pd,dx,dz,P,see,near,df,B2,R}){const a=Math.atan2(dx,dz);
  if(B2&&!z.p3&&z.hp<z.max*.3){z.p3=1;z.cT=.6;sp(z,'roar',1.8);sb(z,'dr3',{i:z.id,x:F2(z.x),z:F2(z.z),an:['Zombie_Idle_Loop',1.8]});return true}
  const p3=!!z.p3,W=B2?1.15:1,K=(B2?.72:1)*df*1.06,one=()=>{z.ci=((z.ci??(Math.random()*5|0))+1)%5;return z.ci},mix=()=>{const i=one();return p3?[i,(i+1+(Math.random()*4|0))%5]:[i]};
  if(near&&R<.7){z.cT=rn(2.8,3.6)*K;sp(z,'cast',1.1);sb(z,'ppud',{i:z.id,x:F2(z.x),z:F2(z.z),r:F2(3.3*W),t:.85,c:mix(),l:5,an:['Hit_Chest',1.1]});sb(z,'slam',{x:F2(z.x),z:F2(z.z),r:F2(3.3*W),t:.85,d:19});return true}
  if(see&&pd<17&&R<.36){z.cT=rn(2.8,3.8)*K;const n=B2?5:3,c0=one();sp(z,'cast',1.1);for(let k=0;k<n;k++){const e=a+(k-(n-1)/2)*.3;sb(z,'pdart',{...(k?{}:{i:z.id,an:['OverhandThrow',1.1]}),x:F2(z.x),z:F2(z.z),r:F2(.48*W),len:F2(los(z,e,16)),a:F2(e),t:.9,d:15,c:p3?(c0+k)%5:c0,q:k?0:1})}return true}
  if(p3&&R<.62){z.cT=rn(3.6,4.4)*K;sp(z,'cast',1.5);for(let k=0;k<9;k++){const p=k<2?aim(P,.5,k*2.2):[z.x+rn(-11,11),z.z+rn(-6,6)];if(Gd.blocked(p[0],p[1]))continue;sb(z,'ppud',{...(k?{}:{i:z.id,an:['Idle_No_Loop',1.5,.6]}),x:F2(p[0]),z:F2(p[1]),r:F2(1.9*W),t:1+k*.07,c:mix(),l:6.5})}return true}
  if(pd<20){z.cT=rn(2.8,3.8)*K;const n=p3?3:B2?3:2;sp(z,'cast',.9);for(const Q of people())if(!Q.dead&&Math.hypot(Q.x-z.x,Q.z-z.z)<24)for(let k=0;k<n;k++){const p=aim(Q,.7,k?rn(2.2,4.4):0);if(Gd.blocked(p[0],p[1]))continue;sb(z,'pthr',{...(k||Q!==P?{}:{i:z.id,an:['OverhandThrow',.9]}),x0:F2(z.x),z0:F2(z.z),x:F2(p[0]),z:F2(p[1]),r:F2(2*W),t:.95+k*.14,d:14,c:mix(),l:7,q:k?0:1})}return true}return false}
});
mrx.dr3=(m,z)=>{if(z)z.p3=1;sfx('roar2',1,.7,m.x,m.z);sfx('boss',.7,.7,m.x,m.z);X.shake=Math.max(X.shake,.6);for(let i=0;i<5;i++)puff(m.x,1+i*.4,m.z,{c:Po.PSN[i][1],a:.5,s0:.6,s1:6+i*1.6,life:.6+i*.12,add:true});g.ui_.banner('博士：第三階段','毒液混在一起了，一灘有兩種效果。看字，別踩進去',true,2600)};
// 進場說明一次：五種顏色各是什麼
export const intro=()=>Po.PSN.map(p=>`${p[0]}＝${p[2]}`).join('　');
