// 6.1 結局「死守」的首領：防線。門板、鋼筋、沙包、半台車長在身上的巨人。數值自己算，不跟人數和天數走
import {fx,puff,X} from './gfx.js';
import {G,rn,angd,people} from './actors.js';
import {Gd} from './town.js';
import {sfx} from './sfx.js';
import * as O from './ops.js';
import {later,sp,pw,BA,F2_ as F2,send} from './boss.js';
import {call} from './boss.js';
const sn=Math.sin,cs=Math.cos;
// 傷害：站正中間一下剩不到兩成血，最後一條命更痛。不套用別的首領加成
const dm=z=>z.wp==2?1.18:1;
const S_=(z,k,o)=>send(k,o.d!=null?{...o,d:Math.min(95,Math.round(o.d*dm(z)))}:o);
const wav=(z,t,R,d,v=8)=>later(t,()=>{if(!z.dead&&!z.inv)S_(z,'wave',{x:F2(z.x),z:F2(z.z),R,v,d})});
const los=(z,a,m)=>Math.max(4,Gd.los(z.x,z.z,sn(a),cs(a),m,1));
// 走過的地方都會壞：圍籬、門窗、你蓋的東西
function crushT(z){if((z.crT||0)>G.tick)return;z.crT=G.tick+34;const R=3.1;for(const b of[...G.B])if(b.hp>0&&!b.pg&&!b.d.flat&&Math.hypot(b.x-z.x,b.z-z.z)<R)O.smash(b,70,z);Gd.near(z.x,z.z,R,c=>{const o=c.op||c.fence;if(!o||c.off||!(o.hp>0)||o.dead)return;if(o.fx===undefined&&c.fence){O.breakFence?.(o)}else if(c.op)O.smash(o,45,z)})}
BA.wal=(z,{pd,dx,dz,P,see,df,B2,R})=>{if(z.inv)return true;const a=Math.atan2(dx,dz),K=(B2?.58:.9)*df*(z.wp==2?.88:1),W=B2?1.3:1;crushT(z);
 // 第二階段：叫身上掉下來的殭屍
 if(B2&&(z.sm=(z.sm||0)-1)<0){z.sm=6;let n=0;for(const e of G.Z)if(!e.dead&&!e.t.boss&&!e.t.hu)n++;if(n<9){z.cT=2*K;sp(z,'roar',1.3);S_(z,'roar',{i:z.id,x:F2(z.x),z:F2(z.z),big:1,an:['Zombie_Idle_Loop',1.3]});call(z,4,['walker','armor','runner','walker']);return true}}
 // 兩隻手一起砸下來
 if(pd<7.2&&R<.55){z.cT=rn(2.6,3.4)*K;const n=B2?2:1;sp(z,'cast',1+n*1.05);for(let k=0;k<n;k++)later(k*1+.02,()=>{if(z.dead||z.inv)return;const e=Math.atan2(P.x-z.x,P.z-z.z),l=Math.min(4.2,Math.hypot(P.x-z.x,P.z-z.z));S_(z,'slam',{i:z.id,x:F2(z.x+sn(e)*l),z:F2(z.z+cs(e)*l),r:F2(4.3*W),t:k?.85:1.25,d:80,big:1,an:['TreeChopping_Loop',k?.95:1.4]})});wav(z,1.3,12*W,34,9);if(B2)wav(z,2.05,15,34,10);return true}
 // 跺腳：一圈一圈往外
 if(pd<13&&R<.5){z.cT=rn(3,3.8)*K;const n=B2?4:2;sp(z,'cast',.6+n*.6);S_(z,'an',{i:z.id,an:['Jump_Land',1.1]});for(let k=0;k<n;k++)wav(z,.75+k*.6,16*W,30,7+k*1.4);return true}
 // 手臂橫掃：三道，往旁邊或往後閃
 if(see&&pd<20&&R<.74){z.cT=rn(3,3.8)*K;const n=B2?5:3;sp(z,'cast',1.7);for(let k=0;k<n;k++){const b=a+(k-(n-1)/2)*.42;S_(z,'beam',{i:k?undefined:z.id,x:F2(z.x),z:F2(z.z),r:F2(1.05*W),len:F2(los(z,b,21*W)),a:F2(b),t:1.15+Math.abs(k-(n-1)/2)*.12,d:62,f:'jet',kn:8,q:k?0:1,...(k?{}:{an:['Sword_Attack',1.7]})})}return true}
 // 拔下身上的門板、輪胎丟過來
 if(pd<38){z.cT=rn(2.8,3.6)*K;const n=B2?7:4;sp(z,'cast',1.3);for(const Q of people())if(!Q.dead)for(let k=0;k<n;k++){const r=k?rn(1.5,6):0,q=rn(0,6.3),x=Q.x+(Q.vx||0)*.8+sn(q)*r,y=Q.z+(Q.vz||0)*.8+cs(q)*r;S_(z,'throw',{...(k||Q!==P?{}:{i:z.id,an:['OverhandThrow',1.3]}),x0:F2(z.x),z0:F2(z.z),y0:5.4,x:F2(x),z:F2(y),r:F2(2.5*W),t:1.15+k*.16,d:48,m:['wl_door','wl_tire','cinder'][k%3],s:[1,1,2.4][k%3],h:5})}return true}
 return false};
