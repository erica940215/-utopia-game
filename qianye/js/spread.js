// 4.3 屍變的擴散：第一天 19:00 從恆生生技大樓開始往外，每半小時多兩成小鎮，21:30 蓋滿。還沒輪到的地方，人還是人
import {G,clamp,people} from './actors.js';
import {TN,GX,GZ,P,UZ,typ,DENS,inPort} from './town.js';
import {OUTBREAK} from './data.js';
import {ST,bldAt,ruVis} from './stream.js';
import {populate} from './life.js';
import {sfx} from './sfx.js';
export const LEN=150,STEP=5;
// 舊存檔沒有 spr：當成早就蔓延完了
export const frac=()=>{const S=G.S;if(!S||S.phase=='prep')return 0;if(!S.flags.spr||S.day>1)return 1;return clamp((S.min-OUTBREAK)/LEN,0,1)};
export const going=()=>G.S?.phase!='prep'&&frac()<1;
// 把小鎮的格子照離大樓的遠近排好，f 就是「有幾成的小鎮在圈子裡」
let C=null,CL=null;
const cells=()=>{const l=TN.lab;if(CL===l&&C)return C;CL=l;C=[];let w=0;for(let j=0;j<GZ;j++)for(let i=0;i<GX;i++){const x=(i+.5)*P,z=(j+.5)*P;if(inPort(x)||'~b'.includes(typ(i,j)))continue;C.push([Math.hypot(x-l.cx,z-l.cz),DENS[typ(i,j)]||.3])}C.sort((a,b)=>a[0]-b[0]);for(const c of C){w+=c[1];c[2]=w}return C};
export const radius=f=>{if(f>=1)return 1e9;const c=cells(),q=f*(c.length-1),i=Math.floor(q),a=c[i][0],b=c[Math.min(c.length-1,i+1)][0];return Math.max(34,a+(b-a)*(q-i))};
let rF=-1,rR=0,rL=null;
export const R=()=>{const f=frac();if(f!==rF||rL!==TN.lab){rF=f;rL=TN.lab;rR=radius(f)}return rR};
export const infd=(x,z)=>{const r=R();if(r>1e8)return true;if(z>UZ-2)z-=UZ;for(const h of G.hot||[])if((x-h[0])**2+(z-h[1])**2<h[2]*h[2])return true;const l=TN.lab;return (x-l.cx)**2+(z-l.cz)**2<=r*r};
G.hooks.infd=ST.infd=infd;G.hooks.going=going;
// ---- 開始、讀檔
let T0=0,was=null,sp=0,inn=false,vT=0;
export function begin(pop){const S=G.S;S.flags.spr=1;S.flags.spd=0;S.flags.spp=pop;was=S;sp=0;inn=false;T0=0;ruVis()}
export function clear(){was=null}
const pct=n=>n*20;
const near=()=>{const l=TN.lab,P_=G.P,z=P_.z>UZ-2?P_.z-UZ:P_.z;return Math.hypot(P_.x-l.cx,z-l.cz)-R()};
export function tick(dt){const S=G.S;if(!S||G.title)return;if(was!==S){was=S;sp=Math.floor(frac()*STEP+1e-6);inn=S.phase!='prep'&&infd(G.P.x,G.P.z);ruVis();vT=0}
 if(S.phase=='prep'||!S.flags.spr)return;if((T0-=dt)>0)return;T0=.4;const f=frac();if(f>=1&&sp>=STEP&&(!G.auth||S.flags.spd>=1))return;
 // 房主：圈子每大一點，就把新的一圈填上殭屍
 if(G.auth){const d=S.flags.spd||0;if(f-d>=.02||f>=1&&d<1){populate(Math.round((S.flags.spp||900)*ring(d,f)),0,d?radius(d):0,radius(f));S.flags.spd=f}
  for(const p of people()){const b=bldAt(p.x,p.z);if(b&&!b.own&&!S.seen[b.id]&&!infd(b.cx,b.cz))b._sp=G.tick;else if(b&&b._sp>G.tick-90)S.seen[b.id]=1}}
 if((vT-=.4)<=0){vT=1.2;ruVis()}
 const i=infd(G.P.x,G.P.z);if(i&&!inn&&f<1){inn=true;G.ui.banner('屍變到這裡了','這附近的人開始倒下。別待在路上',true);sfx('sting',.6)}inn=i;
 const n=Math.floor(f*STEP+1e-6);if(n>sp){sp=n;const h=OUTBREAK+n*30,t=`${Math.floor(h/60)}:${String(h%60).padStart(2,'0')}　屍變擴散 ${pct(n)}%`,m=Math.round(near()/10)*10;const x=n>=STEP?'整座小鎮都淪陷了。街上已經沒有活人':i?'你在屍變的範圍裡':m>0?`離你還有大約 ${Math.max(10,m)} 公尺`:'';S.log.push([1,`屍變擴散到小鎮的 ${pct(n)}%。`]);G.ui.banner(t,x,true,5200);sfx('siren',.45)}}
const ring=(a,b)=>{const c=cells(),t=c.at(-1)[2],q=f=>f>=1?t:f<=0?0:c[Math.floor(f*(c.length-1))][2];return (q(b)-q(a))/t};
// 地圖上的範圍
export const zone=()=>going()?{x:TN.lab.cx,z:TN.lab.cz,r:R(),f:frac()}:null;
