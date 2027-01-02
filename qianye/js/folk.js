// 倖存者的身體：走路、開門、坐下、睡覺、做事、守窗戶開槍、跟著你出門。房主這邊算，隊友那邊照著演
import {A,T,U,character,prop} from './assets.js';
import {HD} from './hd.js';
import * as Hd from './hd.js';
import {X,fx,seen} from './gfx.js';
import {G,Player,rn,pick,clamp,angd,minD,people,shoot,shotSnd,carDist,lobAt} from './actors.js';
import {attach,wear,body,dressGun,eject} from './rig.js';
import {TN,Gd,CW,CH as CH_,UZ} from './town.js';
import {bldAt} from './stream.js';
import * as Ar from './arms.js';
import {FT,WEAPONS,SEAT,LAY,ITEMS} from './data.js';
import * as Ld from './lord.js';
import * as O from './ops.js';
import * as C from './cars.js';
import * as g from './game.js';
import * as L from './life.js';
import * as F from './fam.js';
import * as Farm from './farm.js';
import * as Lv from './live.js';
import * as Wh from './wh.js';
import * as Ev from './events.js';
import {Track} from './net.js';
import * as Sw from './sewer.js';
import * as Bm from './base.js';
import {sfx,loop} from './sfx.js';
const PI=Math.PI,HP=PI/2,F2=v=>Math.round(v*100)/100,MB=[0,0,0,0];
export const V=new Map();let lT=0,sT=0,cT=9,was=null,fT=0,FU=[];

// ---- 長相：模型加上專長的東西
export const HATS={chef:[['Head','h_chef',0,1.748,.032,-.1,0,0,1.05]],nur:[['Head','h_nur',0,1.752,.058,-.16,0,0,1.12]],gls:[['Head','h_gls',0,1.702,.163,.04,0,0,1]],helm:[['Head','mhelm',0,1.652,.04,-.06,0,0,.88]],apr:[['Hips','h_apr',0,.985,0,0,0,0,1]],belt:[['Hips','h_belt',0,.955,0,0,0,0,1.02]],mask0:[['Neck','rv_mask',0,1.5,.03,0,0,0,1.12]],mask:[['Head','rv_mask',0,1.63,.046,0,0,0,[1.16,1.18,1.3]]],mask2:[['Head','rv_mask2',0,1.63,.046,0,0,0,[1.16,1.18,1.3]]],band:[['UpperArmL','rv_band',.235,1.44,.054,0,0,0,[1.1,1.12,1.12]]],pad:[['UpperArmR','rv_pad',-.2,1.46,-.01,0,0,0,1]],med:[['Hips','h_med',.2,.93,-.02,0,.35,0,1]]},EQ={vest:'vest',bag:'bag1'};
export function look(k,p){const geo=A.chars.geo[p.v];k.mesh.geometry=L.dress(p.v,geo.userData.alt||geo,p.i);const o={k,mt:1,eqM:[],eqK:null,x:[]};const J=p.h||F.JB[p.j].h||[];Hd.person_(k,p,J.some(h=>/chef|nur|helm|gdc|sta|bun|plt/.test(h)));for(const h of J)for(const e of HATS[h]||[])o.x.push(attach(k,...e));const q=J.filter(h=>EQ[h]).map(h=>EQ[h]);if(q.length)wear(o,Object.fromEntries(q.map((e,i)=>[i,e])));if(o.eqM.length)k.mesh.geometry=L.dress(p.v,geo.userData.alt||geo,p.i);
 o.bd=[attach(k,'Head','h_ban',0,1.752,.042,-.1,0,0,1.14),attach(k,'LowerArmL','h_arm',.43,1.433,.068,0,0,0,1)];for(const m of o.bd)m.visible=p.ij>0;o.off=()=>{for(const m of[...o.x,...o.eqM,...o.bd])m.removeFromParent()};return o}

// 正在算哪一棟房子的事：住家，或放了信標的第二棟。每個人更新之前先切過去
let HB=null;const CX=new Map(),hm=()=>HB||TN.home;const fr_=b=>b.ops.find(o=>o.front)||b.ops.find(o=>o.ext&&o.k=='door')||b.ops[0];
function use(b){const c=HB||TN.home;if(b===c)return;CX.set(c,{FU,RG,rx,rz});HB=b===TN.home?null:b;const q=CX.get(b);if(q){FU=q.FU;RG=q.RG;rx=q.rx;rz=q.rz}else{FU=F.furn(b);RG=new Uint8Array(RW_*RW_);flood()}}
// ---- 尋路：半公尺一格。自己家的門會開，其他擋住的繞過去
const N=132,Gs=new Uint16Array(N*N),Pr=new Int16Array(N*N),St=new Uint16Array(N*N),HI=new Int32Array(N*N*2),HF=new Uint16Array(N*N*2);let sn=0;
const DX=[1,-1,0,0,1,1,-1,-1],DZ=[0,0,1,-1,1,-1,1,-1];
const pass=c=>{if(Gd.base[c])return 0;const t=G.trap.get(c);if(t&&t.hp>0&&t.d?.trap!='camp'&&t.d?.trap!='cans')return 0;if(!Gd.bf[c])return 1;const o=Gd.brk.get(c);return o&&o.k=='door'&&!o.gone&&(o.b?.own||!o.lock)?2:0};
export function route(x0,z0,x1,z1){const CH=CH_,a0=Math.floor(x0*2),b0=Math.floor(z0*2);let a1=Math.floor(x1*2),b1=Math.floor(z1*2);const ox=Math.min(a0,a1)-22,oz=Math.min(b0,b1)-22;if(Math.max(a0,a1)-ox>=N-2||Math.max(b0,b1)-oz>=N-2||ox<0||oz<0||Math.max(a0,a1)+22>=CW||Math.max(b0,b1)+22>=CH)return null;
 if(!pass(b1*CW+a1)){let q=null,m=9;for(let i=-3;i<4;i++)for(let j=-3;j<4;j++){const d=Math.hypot(i,j);if(d<m&&pass((b1+j)*CW+a1+i)==1){m=d;q=[a1+i,b1+j]}}if(!q)return null;[a1,b1]=q}
 sn=sn>65000?(St.fill(0),1):sn+1;let n=0;const push=(i,f)=>{let k=n++;while(k){const p=k-1>>1;if(HF[p]<=f)break;HI[k]=HI[p];HF[k]=HF[p];k=p}HI[k]=i;HF[k]=f},pop=()=>{const r=HI[0],i=HI[--n],f=HF[n];let k=0;for(;;){let c=k*2+1;if(c>=n)break;if(c+1<n&&HF[c+1]<HF[c])c++;if(HF[c]>=f)break;HI[k]=HI[c];HF[k]=HF[c];k=c}HI[k]=i;HF[k]=f;return r};
 const s=(b0-oz)*N+a0-ox,e=(b1-oz)*N+a1-ox,h=i=>{const u=Math.abs(i%N-(a1-ox)),v=Math.abs((i/N|0)-(b1-oz));return(u+v)*10-6*Math.min(u,v)};Gs[s]=0;St[s]=sn;Pr[s]=-1;push(s,h(s));let it=0,ok=0;
 while(n&&it++<9000){const c=pop();if(c===e){ok=1;break}const i=c%N,j=c/N|0,g0=Gs[c];for(let d=0;d<8;d++){const a=i+DX[d],b=j+DZ[d];if(a<1||b<1||a>=N-1||b>=N-1)continue;const w=(b+oz)*CW+a+ox,p=pass(w);if(!p)continue;if(d>3&&(pass(w-DX[d])!=1||pass(w-DZ[d]*CW)!=1))continue;let q=g0+(d>3?14:10)+(p>1?14:0);if(Gd.base[w+1]||Gd.base[w-1]||Gd.base[w+CW]||Gd.base[w-CW])q+=5;const m=b*N+a;if(St[m]!==sn||q<Gs[m]){St[m]=sn;Gs[m]=q;Pr[m]=c;push(m,q+h(m))}}}
 if(!ok)return null;const R=[];for(let c=e;c>=0&&c!==s;c=Pr[c])R.push([(c%N+ox+.5)/2,((c/N|0)+oz+.5)/2]);R.reverse();if(!R.length)return[[x1,z1]];
 // 穿過門的地方對準門中間走；其他地方能直走就直走
 const o_=[];let u=x0,v=z0;const D=hm().ops.filter(o=>o.k=='door');const doorAt=(a,b,c,d)=>D.find(o=>o.ax?(b-o.z)*(d-o.z)<=0&&b!==d&&Math.abs((a+c)/2-o.x)<o.w/2+.2:(a-o.x)*(c-o.x)<=0&&a!==c&&Math.abs((b+d)/2-o.z)<o.w/2+.2);
 for(const[a,b]of R){const o=doorAt(u,v,a,b);if(o&&!o_.some(p=>p[2]===o)){const k=o.ax?Math.sign(b-v):Math.sign(a-u);const y=o.w>1.5?[u,v]:null;if(o.ax){const x=y?clamp(a,o.x-o.w/2+.4,o.x+o.w/2-.4):o.x;o_.push([x,o.z-k*.6],[x,o.z,o],[x,o.z+k*.62])}else{const z=y?clamp(b,o.z-o.w/2+.4,o.z+o.w/2-.4):o.z;o_.push([o.x-k*.6,z],[o.x,z,o],[o.x+k*.62,z])}}else if(!o)o_.push([a,b]);u=a;v=b}
 const r=[];let c=[x0,z0],i=0;while(i<o_.length){let j=i;if(!o_[i][2])while(j+1<o_.length&&j-i<14&&!o_[j+1][2]&&!o_[j][2]&&line(c[0],c[1],o_[j+1][0],o_[j+1][1]))j++;c=o_[j];r.push(c);i=j+1}return r}
export function line(x0,z0,x1,z1){const d=Math.hypot(x1-x0,z1-z0)||.01,u=(x1-x0)/d,v=(z1-z0)/d,n=Math.ceil(d/.22);for(let i=0;i<=n;i++){const t=d*i/n,x=x0+u*t,z=z0+v*t;for(const s of[0,.26,-.26]){const c=Gd.i(x-v*s,z+u*s);if(c<0||pass(c)!=1)return false}}return true}

// 從大門走得到的範圍。被家具圍住的角落不會有人想過去
const RW_=92;let RG=new Uint8Array(RW_*RW_),rx=0,rz=0,rT=0;
function flood(){const o=fr_(hm()),b=hm();rx=Math.floor((b.cx-RW_/4)*2);rz=Math.floor((b.cz-RW_/4)*2);RG.fill(0);const s=[],put=(i,j)=>{if(i<0||j<0||i>=RW_||j>=RW_||RG[j*RW_+i])return;const a=i+rx,c=j+rz;if(a<0||c<0||a>=CW||c>=CH_||!pass(c*CW+a))return;RG[j*RW_+i]=1;s.push(i,j)};for(const d of[1.2,2,-.8])put(Math.floor((o.x+(o.ax?0:o.out*d))*2)-rx,Math.floor((o.z+(o.ax?o.out*d:0))*2)-rz);while(s.length){const j=s.pop(),i=s.pop();put(i+1,j);put(i-1,j);put(i,j+1);put(i,j-1)}}
const rch=(x,z)=>{const i=Math.floor(x*2)-rx,j=Math.floor(z*2)-rz;return i>=0&&j>=0&&i<RW_&&j<RW_&&RG[j*RW_+i]===1};
const ok1=(x,z)=>{const c=Gd.i(x,z);return c>=0&&pass(c)==1&&rch(x,z)};

// ---- 家裡能待的地方
const taken=(f,me)=>[...V.values()].some(q=>q!==me&&q.act&&(q.act.f===f.id||q.act.f===f.id+'0'));
// 站在家具前面（面向它）
function front(f){const s=Math.sin(f.r),c=Math.cos(f.r),d=Math.abs(s)*f.hw+Math.abs(c)*f.hd+.34,e=Math.abs(c)*f.hw+Math.abs(s)*f.hd+.34;for(const[a,b]of[[s*d,c*d],[c*e,-s*e],[-c*e,s*e],[-s*d,-c*d]]){const x=f.x+a,z=f.z+b;if(ok1(x,z))return[x,z,Math.atan2(-a,-b)]}return null}
function seatOf(f,me){const q=SEAT[f.t];if(!q)return null;const s=Math.sin(f.r),c=Math.cos(f.r),z=q.f-.1;const S_=q.s.map((u,i)=>[u,i]).filter(([,i])=>!taken({id:f.id+'s'+i},me));if(!S_.length)return null;const[u,i]=pick(S_);const fr=front(f);return fr&&{f:f.id+'s'+i,x:fr[0],z:fr[1],sit:[f.x+u*c+z*s,f.z-u*s+z*c,f.r,q.h-.43],lo:'Sitting_Idle_Loop'}}
function bedAct(p,me){const b=F.bedOf(p,FU);if(b){const f=b.f,q=LAY[f.t]||[0,0,.42,0],s=Math.sin(f.r),c=Math.cos(f.r),r=f.r+(q[3]?HP:0),fr=front(f);const u=f.t=='bedk'?(b.i?.36:-.36):q[0],y=f.t=='bunk'&&b.i?1.42:f.t=='bedr'?(A.size.u_bedr?.[1]||.25)*.92:q[2];if(fr)return{f:f.id+'l'+b.i,x:fr[0],z:fr[1],sit:[f.x+u*c+q[1]*s,f.z-u*s+q[1]*c,r,y,1],t:rn(300,600),lay:1}}
 // 沒有床：睡地板
 const q=room('LGK');return q&&{x:q[0],z:q[1],sit:[q[0],q[1],q[2],.02,1],t:rn(300,600),lay:1}}
function room(ks){const R=hm().rooms.filter(r=>ks.includes(r.k));for(let i=0;i<26&&R.length;i++){const r=pick(R),x=rn(r.x0+.6,r.x1-.6),z=rn(r.z0+.6,r.z1-.6);if([[0,0],[.35,0],[-.35,0],[0,.35],[0,-.35]].every(([a,b])=>ok1(x+a,z+b))&&!hm().ops.some(o=>o.k!='win'&&Math.hypot(o.x-x,o.z-z)<1)&&![...V.values()].some(q=>q.act&&Math.hypot(q.act.x-x,q.act.z-z)<.9))return[x,z,rn(0,6.28)]}return null}
// 守的位置：門窗裡面，人往外看
function posts(D=.62,k){return hm().ops.filter(o=>o.ext&&o.k!='gap'&&(!k||o.k==k)).map(o=>{const s=o.out*D,x=o.x-(o.ax?0:s),z=o.z-(o.ax?s:0);return{o,x,z,ry:o.ax?(o.out>0?0:PI):o.out*HP,ox:o.x+(o.ax?0:o.out*.32),oz:o.z+(o.ax?o.out*.32:0)}}).filter(p=>ok1(p.x,p.z))}

// ---- 選下一件事
const work={
 cook(p,m,h){const f=pick(FU.filter(f=>(FT[f.t]?.cook||/^(ksink|kc2|ktable)$/.test(f.t))&&!taken(f,m)));if(!f)return null;const q=front(f);const on=[6,7,11,12,16,17].includes(h);return q&&{f:f.id+'0',x:q[0],z:q[1],ry:q[2],lo:'Idle_Loop',up:'Interact',t:rn(on?9:5,on?20:9),tool:on&&FT[f.t].cook?'pan':'',snd:on?'pot':0}},
 farm(p,m){const B=G.B.filter(b=>b.hp>0&&(Farm.bed(b)&&b.crop||Lv.isPen(b)&&b.an?.length)&&Math.hypot(b.x-hm().cx,b.z-hm().cz)<42);if(!B.length||G.nt>.6)return null;const b=pick(B),a=rn(0,6.28),r=Lv.isPen(b)?2.7:1.25;for(let i=0;i<8;i++){const q=a+i*.785,x=b.x+Math.sin(q)*r,z=b.z+Math.cos(q)*r;if(ok1(x,z)){const k=Farm.bed(b)?pick(['Farm_Watering','Farm_Harvest','Farm_PlantSeed']):'Farm_Harvest';return{f:'b'+b.id,x,z,ry:Math.atan2(b.x-x,b.z-z),lo:k,t:rn(6,13),tool:k=='Farm_Watering'?'bucket':''}}}return null},
 fix(p,m){if(Math.random()<.3&&p.j=='mech'){const c=G.cars.find(c=>!c.ai&&c.g&&c!==G.drv&&!c.rem&&F.inH(c.x,c.z,12)&&(c.own||c.key));if(c){const s=Math.sin(c.r),k=Math.cos(c.r),x=c.x+s*(c.hl+.45),z=c.z+k*(c.hl+.45);if(ok1(x,z))return{f:'c'+c.id,x,z,ry:c.r+PI,lo:'Idle_Loop',up:'Interact',t:rn(12,24),tool:'wrench',snd:'metal3'}}}const w=FU.find(f=>f.t=='wbench'&&!taken(f,m));if(w&&Math.random()<.35){const q=front(w);if(q)return{f:w.id+'0',x:q[0],z:q[1],ry:q[2],lo:'Idle_Loop',up:'Interact',t:rn(9,18),tool:'hammer',snd:'wood3'}}
  const P_=posts().filter(q=>!taken({id:q.o.id},m)),q=P_.sort((a,b)=>a.o.hp/a.o.max-b.o.hp/b.o.max+rn(-.3,.3))[0];return q&&{f:q.o.id+'0',x:q.x,z:q.z,ry:q.ry,lo:'Idle_Loop',up:'Interact',t:rn(7,14),tool:'hammer',snd:'wood3'}},
 heal(p,m){const s=F.home().find(q=>q!==p&&q.ij&&!q.h2==!p.h2&&V.get(q.id));if(s){const v=V.get(s.id),a=rn(0,6.28);for(let i=0;i<8;i++){const x=v.x+Math.sin(a+i*.785)*.95,z=v.z+Math.cos(a+i*.785)*.95;if(ok1(x,z))return{x,z,ry:Math.atan2(v.x-x,v.z-z),lo:'Fixing_Kneeling',t:rn(6,12)}}}const f=FU.find(f=>/medcab|bsink|ksink/.test(f.t)&&!taken(f,m)),q=f&&front(f);return q&&{f:f.id+'0',x:q[0],z:q[1],ry:q[2],lo:'Idle_Loop',up:'Interact',t:rn(6,12)}},
 guard(p,m){/* 站遠一點，手伸進來才抓不到 */const L_=[...posts(1.2,'win'),...posts(.7,'win')].filter((q,i,L)=>!taken({id:q.o.id},m)&&L.findIndex(r=>r.o===q.o)==i&&Gd.los(q.x,q.z,Math.sin(q.ry),Math.cos(q.ry),1)>.5),z=near(hm().cx,hm().cz,40);const q=z?L_.sort((a,b)=>Math.hypot(a.ox-z.x,a.oz-z.z)-Math.hypot(b.ox-z.x,b.oz-z.z))[0]:pick(L_);return q&&{f:q.o.id+'0',x:q.x,z:q.z,ry:q.ry,lo:'Idle_Loop',up:p.w?'Idle_Loop':'Idle_FoldArms_Loop',t:rn(24,60),post:q,arm:1}}};
function idle(p,m){const r=Math.random(),h=g.now()/60;if(r<.52){const L_=FU.filter(f=>SEAT[f.t]&&f.t!='toilet'&&FT[f.t].sit).sort(()=>Math.random()-.5);for(const f of L_){const a=seatOf(f,m);if(a){a.t=rn(16,42);a.up=[8,18].includes(h|0)&&/chair/.test(f.t)?'Consume':undefined;return a}}}
 // 找人聊天
 if(r<.8){const o=[...V.values()].find(q=>q!==m&&!q.path&&q.act&&!q.act.lay&&!q.act.post&&q.p.st=='home'&&Math.random()<.7);if(o){const a=rn(0,6.28);for(let i=0;i<8;i++){const x=o.x+Math.sin(a+i*.785)*1.15,z=o.z+Math.cos(a+i*.785)*1.15;if(ok1(x,z)&&bldAt(x,z)===bldAt(o.x,o.z)&&Gd.los(x,z,(o.x-x)/1.15,(o.z-z)/1.15,1.1)>1)return{x,z,ry:Math.atan2(o.x-x,o.z-z),lo:'Idle_Talking_Loop',t:rn(7,15),chat:o}}}}
 if(r<.9){const f=pick(FU.filter(f=>/books|radio|tvst|dresser|fridge|desk|plant/.test(f.t)&&!taken(f,m))),q=f&&front(f);if(q)return{f:f.id+'0',x:q[0],z:q[1],ry:q[2],lo:f.t=='books'?'Idle_TalkingPhone_Loop':'Idle_FoldArms_Loop',t:rn(7,16)}}const q=room('LKLG');return q&&{x:q[0],z:q[1],ry:q[2],lo:pick(['Idle_FoldArms_Loop','Idle_Loop','Idle_No_Loop']),t:rn(8,18)}}
function next(m){const p=m.p,S=G.S,h=(g.now()/60)|0,t=F.task(p),q=F.quarrel();
 if(p.ij>1)return bedAct(p,m);
 if(q&&(q.a==p.id||q.b==p.id)){const c=arena(q),a=q.a==p.id;return{x:c[0]+(a?-c[2]:c[2])*.62,z:c[1]+(a?-c[3]:c[3])*.62,ry:Math.atan2(a?c[2]:-c[2],a?c[3]:-c[3]),lo:'Idle_Talking_Loop',t:rn(9,14),mad:1}}
 const al=G.atk||danger();if(al){/* 傷得重就先躲起來 */if((t=='guard'||p.w&&G.atk)&&p.hp>=34){const a=work.guard(p,m);if(a){a.t=rn(8,16);return a}}const r=room('TB')||room('GH');return r&&{x:r[0],z:r[1],ry:r[2],lo:'Crouch_Idle_Loop',t:rn(12,22),hide:1}}
 if(t=='guard'){if(h>=20||h<6)return work.guard(p,m);if(h>=7&&h<13)return bedAct(p,m)}else if(h>=23||h<6)return bedAct(p,m);
 if(p.j=='music'&&(h==19||h==20)&&p.w0!==2){const r=room('L');if(r)return{x:r[0],z:r[1],ry:r[2],lo:'Idle_Loop',up:'Idle_Torch_Loop',t:rn(40,70),tool:'guitar',mus:1}}
 if(h>=19||h<7||[8,12,18].includes(h)&&Math.random()<.6)return idle(p,m);
 if(Math.random()<(p.t=='lazy'?.45:p.t=='hard'?.88:.7)&&work[t]&&t!='rest'&&t!='hunt'){const a=work[t](p,m,h);if(a)return a}return idle(p,m)}
// 吵架的地方：客廳中間找一塊空的
function arena(q){if(q.c&&q.k===q.t)return q.c;for(let i=0;i<40;i++){const r=room('LK');if(!r)break;const u=Math.sin(r[2]),v=Math.cos(r[2]);if([-.62,-.3,.3,.62].every(d=>pass(Gd.i(r[0]+u*d,r[1]+v*d))==1)){Object.defineProperty(q,'c',{value:[r[0],r[1],u,v],configurable:true});Object.defineProperty(q,'k',{value:q.t,configurable:true});return q.c}}return[hm().cx,hm().cz+2,1,0]}
const danger=()=>G.Z.some(z=>!z.dead&&z.mode==2&&F.inB(hm(),z.x,z.z,7));
const near=(x,z,r)=>{let b=null,m=r;for(const q of G.Z)if(!q.dead){const d=Math.hypot(q.x-x,q.z-z);if(d<m){m=d;b=q}}return b};

// ---- 一個人
const TOOL=['','bucket','hammer','pan','guitar','wrench'],TP={bucket:['bucket',-.73,1.06,.02,0,0,0,.8],hammer:['hammer',-.73,1.33,.06,1.57,0,0,1],wrench:['wrench',-.73,1.33,.06,1.57,0,0,1],pan:['pan',-.73,1.3,.08,1.57,0,0,1],guitar:null};
export class Folk extends Player{constructor(p){super();this.mt=1;this.fk=1;this.on=true;this.p=p;this.id=p.id;this.lk=look(this.k,p);this.lt=A.lite;this.hid=true;this.sp=rn(1.25,1.5);this.lo=this.up='Idle_Loop';this.ts=1;this.act=null;this.path=null;this.at=0;this.t=0;this.dn=0;this.bk=rn(3,12);this.trail=[];this.tl=0;this.mag=0;this.kb=0;const s=p.f?.97:rn(.985,1.02);this.root.scale.setScalar(s);X.scene.add(this.root)}
 get far(){return Math.hypot(this.x-G.P.x,this.z-G.P.z)}
 wep(){const k=this.p.w;if(!k)return null;if(k!==this.wk_){this.wk_=k;this.we=F.w4(k)}return this.we}
 hurt(){}die(){}
 kill(){this.root.removeFromParent();this.wm?.removeFromParent();this.lk.off();this.tm?.removeFromParent();this.k.mesh.skeleton.dispose()}
 // 被殭屍打到
 bit(d,z){const p=this.p;if(this.dead)return;p.hp-=d*(G.sg?.25:1)*[.55,.75,.9,.35][G.S.diff]*(this.lk.eqM.length?.75:1);this.hf=1;fx.blood(this.x,1.2,this.z,(this.x-z.x)*.5,(this.z-z.z)*.5,4);sfx('hurt',.45,p.f?1.35:1,this.x,this.z);this.fl_?.hit(rn(-3,3),0,rn(2,5));if(p.hp<=0){F.hurt(p,2,1);p.hp=3;this.fall()}else if(p.hp<48&&!p.ij){F.hurt(p,1,1);F.tell(`${p.n}被抓傷了`,1,1)}}
 fall(){const p=this.p;this.dead=true;this.dn=0;this.stop();this.once('Death01',2.2,true);F.tell(`${p.n}倒下了！`,1,1);sfx('sting',.5);if(p.st=='fol'){p.st='down';p.x=F2(this.x);p.z=F2(this.z);p.it=Math.round(G.S.min)}}
 up_(){this.dead=false;this.one=null}
 stop(){this.path=null;this.act=null;if(this.sit)this.stand()}
 say_(t,s=3.6){this.say={t,u:performance.now()+s*1000};if(G.net&&G.auth)G.ev({e:'fs',i:this.id,t})}
 tool(n){if(this.tn===n)return;this.tn=n;this.tm?.removeFromParent();this.tm=null;const q=TP[n];if(q&&A.geo[q[0]])this.tm=attach(this.k,'HandR',...q);else if(n=='guitar')this.tm=attach(this.k,'Chest','guitar',-.02,1.08,.2,0,HP,1.15,1)}
 // 走向目標。到了回傳 true
 go(x,z){const r=route(this.x,this.z,x,z);this.path=r;this.at=0;this.stk=0;return!!r}
 walk_(dt,run){const L_=this.path;if(!L_)return true;const w=L_[this.at];if(!w){this.path=null;return true}const dx=w[0]-this.x,dz=w[1]-this.z,d=Math.hypot(dx,dz);const o=w[2]||L_[this.at+1]?.[2];if(o&&!o.open&&!o.gone&&d<(w[2]?.8:.5)){o.fl=o.ax?Math.sign(this.z-o.z):Math.sign(o.x-this.x);O.setOpen(o,true,1);sfx(o.gar?'metal1':'door1',.2,1,o.x,o.z);(this.shut||(this.shut=[])).push(o)}
  const v=run?4.4:this.sp*(this.p.ij?.75:1);if(d<Math.max(.09,v*dt*1.1)){this.x=w[0];this.z=w[1];this.at++;if(!L_[this.at]){this.path=null;return true}return false}const s=Math.min(d,v*dt);this.x+=dx/d*s;this.z+=dz/d*s;this.ry+=angd(this.ry,Math.atan2(dx,dz))*Math.min(1,dt*9);this.mvw=v;return false}
 doors(){if(!this.shut)return;for(let i=this.shut.length-1;i>=0;i--){const o=this.shut[i];if(Math.hypot(o.x-this.x,o.z-this.z)<1.15)continue;this.shut.splice(i,1);if(!o.open||o.gone)continue;if([...people(),...V.values()].some(q=>q!==this&&Math.hypot(q.x-o.x,q.z-o.z)<.9)||G.Z.some(z=>!z.dead&&Math.hypot(z.x-o.x,z.z-o.z)<.8)){if(o.ext)this.shut.push(o);continue}O.setOpen(o,false,1);sfx(o.gar?'metal1':'door2',.18,1,o.x,o.z)}if(!this.shut.length)this.shut=null}
 // 從椅子、床上起來要一點時間
 set(a,tp){if(this.sit&&!tp&&this.root.visible&&!this.dead){this.nx=a;this.lvS=1;return}this.lvS=0;if(this.sit)this.stand();this.act=a;this.t=0;this.on_=0;if(!a){this.t=rn(2,5);return}if(tp){this.x=a.x;this.z=a.z;this.path=null}else if(!this.go(a.x,a.z)){/* 走不到：沒人看著就直接過去 */if(this.far>16||!this.root.visible)[this.x,this.z]=[a.x,a.z];else{this.act=null;this.t=rn(1.5,3);/* 被圍住了：往走得到的地方靠 */if(!rch(this.x,this.z))for(let r=.5;r<2.6;r+=.5)for(let i=0;i<8;i++){const u=this.x+Math.sin(i*.785)*r,v=this.z+Math.cos(i*.785)*r;if(ok1(u,v)){this.path=[[u,v]];this.at=0;this.act={x:u,z:v,lo:'Idle_Loop',t:.5};return}}}}}
 // 在家
 home(dt){const p=this.p;if(this.dead){this.dn+=dt;if(this.dn>9&&!danger()&&!G.atk){this.up_();this.set(bedAct(p,this),1)}return}
  if(this.car)this.off();if(this.lvS){if(!this.sit)this.lvS=0;else if(this.sit.t>.02)return;else{const n=this.nx;this.stand();this.set(n);return}}const a=this.act;this.doors();const z=this.foe(dt);if(z)return;
  const al=G.atk||danger();if(al&&a&&!a.hide&&!a.post&&!(p.ij>1)&&!this.alr){this.alr=1;this.set(next(this));return}if(!al)this.alr=0;
  if(!a){if((this.t-=dt)<0)this.set(next(this));return}
  if(this.path){this.walk_(dt,al);return}
  if(!this.on_){this.on_=1;this.t=a.t;if(a.ry!=null)this.wr=a.ry;if(a.sit){const[x,q,r,y,lay]=a.sit;this.sit={x,z:q,r,y,fx:this.x,fz:this.z,t:0,lay};if(!lay)this.once('Sitting_Enter',.5,true)}if(a.chat)a.chat.turn=[this,4]}
  if(this.sit)return this.t-=dt,this.t<0&&!(a.lay&&this.keep(p))?this.set(next(this)):0;if(a.chat){a.ry=Math.atan2(a.chat.x-this.x,a.chat.z-this.z);if(Math.hypot(a.chat.x-this.x,a.chat.z-this.z)>2.2)this.t=0}if(a.ry!=null)this.ry+=angd(this.ry,a.ry)*Math.min(1,dt*7);if(this.turn&&!a.f){this.ry+=angd(this.ry,Math.atan2(this.turn[0].x-this.x,this.turn[0].z-this.z))*Math.min(1,dt*5);if((this.turn[1]-=dt)<0)this.turn=null}
  if(a.snd&&(this.kb-=dt)<0){this.kb=rn(.7,1.6);if(this.far<16)sfx(a.snd,a.snd=='pot'?.14:.16,rn(.9,1.1),this.x,this.z)}
  if((this.t-=dt)<0&&!(a.mad&&F.quarrel()&&(this.t=5)))this.set(next(this))}
 keep(p){const h=g.now()/60;if(p.ij>1||(F.task(p)=='guard'?h>7&&h<13:h>=23||h<6)){this.t=30;return true}return false}
 // 跟著你
 lead(){const f=this.p.fo;if(f=='H'||!G.net)return G.P;if(f===G.net.me)return G.P;return G.mates.find(m=>m.id===f&&m.on)||null}
 off(){const c=this.car,q=C.out(c,-1);this.car=null;this.x=q[0]+rn(-.2,.2);this.z=q[1]+rn(-.2,.2);this.ry=c.r;this.trail.length=0}
 fol(dt){const p=this.p,P=this.lead();if(!P){/* 帶他的隊友離線了，改跟房主 */if((this.nl=(this.nl||0)+dt)>6){this.nl=0;p.fo=G.net?.me||'H';if(this.car)this.off()}return}if(this.sit)this.stand();this.act=null;const c=P.car;
  if(c){if(this.car===c){this.x=c.x;this.z=c.z;return}if(this.car)this.off();if(Math.hypot(P.x-this.x,P.z-this.z)<11&&Math.hypot(c.vx||0,c.vz||0)<3&&C.riders(c)+[...V.values()].filter(q=>q.car===c).length<C.seats(c)){this.car=c;this.trail.length=0;this.x=c.x;this.z=c.z;if(P===G.P)g.say(`${p.n}上車了`);return}if((this.nc=(this.nc||0)-dt)<0){this.nc=12;if(P===G.P&&Math.hypot(P.x-this.x,P.z-this.z)>14)g.say(`${p.n}沒有跟上車`,1)}return this.foe(dt)}
  if(this.car)this.off();
  // 到家了：第一次來的就住下
  if(p.d==null&&F.inB(F.H2.b,this.x,this.z,1)&&F.inB(F.H2.b,P.x,P.z,2)){p.h2=1;use(F.H2.b);F.arrive(p);this.trail.length=0;this.set(next(this));return}if(p.d==null&&F.inH(this.x,this.z,1)&&F.inH(P.x,P.z,4)){p.h2=0;F.arrive(p);this.trail.length=0;this.set(next(this));return}
  if(Sw.isU(this.z)!==Sw.isU(P.z)){/* 你爬梯子，他跟著爬 */if((this.ldt=(this.ldt||0)+dt)>1.3){this.ldt=0;this.trail.length=0;const q=L.spot(P.x,P.z,.8,2.6)||beside(P)||[P.x,P.z];this.x=q[0];this.z=q[1];sfx('metal1',.35,.8,this.x,this.z)}this.mvw=0;return}this.ldt=0;const L_=this.trail,l=L_.at(-1);if(!l||Math.hypot(l[0]-P.x,l[1]-P.z)>.35)L_.push([P.x,P.z]);while(L_.length>240)L_.shift();const D=Math.hypot(P.x-this.x,P.z-this.z),i=[...V.values()].filter(q=>q.p.st=='fol'&&q.p.fo===p.fo).indexOf(this),gp=1.55+(this.gi??i)*(this.gi!=null?.8:1.15);
  if(D<12&&this.foe(dt))return;
  if(D>42&&!P.car){const q=L.spot(P.x,P.z,7,12)||Sw.isU(P.z)&&L.spot(P.x,P.z,1,4);if(q){this.x=q[0];this.z=q[1];L_.length=0}return}
  if(D>gp+(this.mvw?0:.7)){while(L_.length>1&&Math.hypot(L_[0][0]-this.x,L_[0][1]-this.z)<.5)L_.shift();let n=0;for(let k=Math.min(L_.length-1,26);k>0;k--)if(line(this.x,this.z,L_[k][0],L_[k][1])){n=k;break}if(n)L_.splice(0,n);const t=L_[0]||[P.x,P.z],dx=t[0]-this.x,dz=t[1]-this.z,d=Math.hypot(dx,dz)||1,v=clamp((D-gp)*2.4,.8,p.ij?4:5.5),s=Math.min(d,v*dt);this.x+=dx/d*s;this.z+=dz/d*s;this.mvw=v;this.ry+=angd(this.ry,Math.atan2(dx,dz))*Math.min(1,dt*10)}else this.mvw=0}
 // 打殭屍。守窗戶的從窗口往外打，跟著你的看到就打
 foe(dt){const p=this.p,a=this.act,ps=a?.post&&this.on_?a.post:null,w=this.wep()?this.weapon():null,gun=w?.t=='gun';this.cd-=dt;this.dr=false;
  if(p.ij>1||!ps&&p.st=='home'&&!this.tgz&&(G.tick+(this.sq||(this.sq=Math.random()*9|0)))%9)return false;const x=ps?ps.ox:this.x,z=ps?ps.oz:this.z,R=gun?Math.min(w.range,ps?20:12):w?Math.max(1.75,Math.min(2.6,w.range+.15)):1.75;let b=null,bd=R;for(const q of G.Z){if(q.dead||this.hu&&q.t.hu)continue;const d=Math.hypot(q.x-x,q.z-z);if(d>=bd||q.mode<2&&(!ps||d>9)&&d>4)continue;if(d>.6&&Gd.los(x,z,(q.x-x)/d,(q.z-z)/d,d,1)<d-.45)continue;bd=d;b=q}
  this.tgz=b;if(!b)return false;const dx=b.x-this.x,dz=b.z-this.z,d=Math.hypot(dx,dz)||.01;this.dr=true;this.aP={x:b.x,z:b.z,y:b.down>0?.3:1.25};this.ry+=angd(this.ry,Math.atan2(dx,dz))*Math.min(1,dt*12);this.mvw=0;if(this.sit)this.stand();
  if(gun&&!this.dry&&!(this.rel>0)){if(this.mag<=0){const n=this.load(w);if(!n){this.dry=1;setTimeout(()=>{this.dry=0},20000);if(p.st=='home'){if(G.S.flags.f_am!==G.S.day){G.S.flags.f_am=G.S.day;F.tell(`${p.n}沒有子彈了。家裡要放 ${ITEMS[w.ammo].n}`,1,1)}}else this.say_('我沒子彈了！');return false}this.mag=n;this.startRel(w.rl,w.rel*1.5);return true}
   if(w.fl){if(this.cd<=0&&Math.abs(angd(this.ry,Math.atan2(dx,dz)))<.3){this.mag--;this.cd=w.rate*1.3;this.recoil=.2;Ar.spray(this,w,true);if(G.net&&this.mag%4==0)G.ev({e:'fr',n:1,fk:p.id,w:'flamet',x:F2(this.x),z:F2(this.z),r:F2(this.ry),c:0})}return true}
   if(this.cd<=0&&Math.abs(angd(this.ry,Math.atan2(dx,dz)))<.2){this.mag--;this.cd=w.rate*(w.auto?4.2:2.8)+rn(.05,.35);const ac=F.acc(p),e=Math.atan2(b.x-x,b.z-z)+rn(-1,1)*(1-ac)*.2,u=Math.sin(e),v=Math.cos(e),mx=this.x+Math.sin(this.ry)*(.35+w.muz),mz=this.z+Math.cos(this.ry)*(.35+w.muz);this.recoil=.8;this.kk?.hit(0,rn(-1,1),1.8);shotSnd(w,rn(.94,1.04),.75,this.x,this.z);eject(this,w);if(!w.qt)fx.muzzle(mx,1.36,mz,Math.sin(this.ry),Math.cos(this.ry),w.sil?.35:.9);if(w.nade)lobAt(w,mx,mz,b.x+rn(-.6,.6),b.z+rn(-.6,.6),.85);else for(let i=0;i<(w.pel||1);i++){const q=e+rn(-1,1)*(w.pel?.05:.008);shoot(x,z,mx,1.36,mz,Math.sin(q),Math.cos(q),w.range,w.dmg*(this.hu?G.sgc?2:1:G.sg?2:1)*(p.j=='guard'?1:.85),w.pierce||1,false,w)}if(!this.hu)L.noise(x,z,(w.noise||30)*(ps?.4:.7),'gun');if(G.net)G.ev({e:'fr',n:1,w:p.w.split(':')[1]+(this.we.m?'|'+this.we.m:''),x:F2(x),z:F2(z),r:F2(e),c:0});this.sh_=(this.sh_||0)+1}return true}
  if(!gun||this.dry){const rg=w&&!gun?Math.max(1.75,Math.min(2.6,w.range+.15)):1.75;if(d<rg&&this.cd<=0){const m=w&&!gun?w:WEAPONS.fist;this.cd=m.rate*1.45;this.once(m===WEAPONS.fist||m===WEAPONS.knuck||m.arc<.7?pick(['Punch_Cross','Punch_Jab']):m.grd?'Shield_Dash':pick(['Sword_Attack','Sword_Regular_A']),m.rate*1.1);sfx('swing1',.35,1,this.x,this.z);const q=b;setTimeout(()=>{if(!q.dead&&!this.dead&&Math.hypot(q.x-this.x,q.z-this.z)<rg+.35){q.damage(m.dmg*(this.hu?G.sgc?2:1:G.sg?2:1)*(p.t=='hot'?1.2:.9)*(p.ij?.7:1),dx/d,dz/d,m.kn||1.8);Ar.after(q,m);sfx('flesh'+(1+(Math.random()*3|0)),.5,1,q.x,q.z)}},m.rate*420)}return d<rg+.15}return true}
 load(w){const L_=this.lead?.(),n=w.mag;if(this.p.st=='home')return Wh.pull(w.ammo,n);if(L_===G.P){const S=G.S,m=Math.min(n,S.inv[w.ammo]||0);if(m){S.inv[w.ammo]-=m;if(S.inv[w.ammo]<=0)delete S.inv[w.ammo];G.ui.hud()}return m}return Math.min(n,8)}
 // 每一格
 update(dt){const p=this.p;this.mvw=0;if(G.auth){this.ox=this.x;this.oz=this.z;if(p.st=='fol')this.fol(dt);else if(p.st=='down'){this.dead=true}else if(p.st=='out')this.leave(dt);else this.home(dt);if(!this.car&&!this.sit&&!this.dead)this.push(dt)}else this.puppet(dt);this.draw(dt)}
 leave(dt){if(!this.lv){this.lv=1;if(this.sit)this.stand();const o=fr_(hm());this.act=null;if(!this.go(o.x,o.z+7))this.lv=2}this.sp=1.9;if(this.lv==1&&this.walk_(dt))this.lv=2;this.doors();if(this.lv==2&&!this.shut)this.gone=1}
 push(dt){for(const q of[...people(),...V.values()]){if(q===this||q.car||q.dead||q.sit)continue;const dx=this.x-q.x,dz=this.z-q.z,d=Math.hypot(dx,dz);if(d>=.52||d<.01)continue;const m=(.52-d)*Math.min(1,dt*6),x=this.x+dx/d*m,z=this.z+dz/d*m,c=Gd.i(x,z);if(c>=0&&pass(c)==1){this.x=x;this.z=z}}}
 puppet(dt){const q=this.tr?.at(G.net.view,MB);if(q){this.x=q[0];this.z=q[1];this.ry=q[2];this.y=q[3]}}
 pose_(){const a=this.act,on=this.on_&&!this.path&&a,mv=Math.hypot(this.vx,this.vz);const lay=this.sit?.lay;let lo=mv>4?'Sprint_Loop':mv>1.9?'Jog_Fwd_Loop':mv>.22?'Walk_Loop':'Idle_Loop',up=lo,ts=lo=='Sprint_Loop'?mv/5.6:lo=='Jog_Fwd_Loop'?mv/3.3:lo=='Walk_Loop'?mv/1.35:1;const gun=this.wep()&&this.weapon().t=='gun';if(this.dr&&gun){up='Pistol_Idle_Loop';if(mv<.25)lo=up}else if(this.dr&&this.wid=='shieldw')up='Idle_Shield_Loop';else if(this.sit){lo=up=lay?'LayToIdle':'Sitting_Idle_Loop';if(!lay&&a?.up)up=a.up;if(lay)ts=.0001}else if(on&&mv<.25){lo=a.lo||lo;up=a.up||lo}this.lo=lo;this.up=up;this.ts=ts;
  // 沒在守夜、沒跟著你時，武器收起來
  this.hid=!(this.p.w&&(this.p.st=='fol'||a?.arm||this.dr))||!!this.sit;this.tool(on&&a.tool||'')}
 draw(dt){const p=this.p,m=this.wm;if(A.lite!==this.lt){this.lt=A.lite;this.lk.off();this.lk=look(this.k,p)}for(const b of this.lk.bd)b.visible=p.ij>0;if(this.car){this.root.visible=false;this.setW();if(this.wm)this.wm.visible=false;return}
  if(this.sit){const q=this.sit;q.t=clamp((q.t||0)+dt/(this.lvS?-.38:.45),0,1);const e=q.t*q.t*(3-2*q.t);if(G.auth){this.x=q.fx+(q.x-q.fx)*e;this.z=q.fz+(q.z-q.fz)*e;this.ry+=angd(this.ry,q.r)*Math.min(1,dt*10);this.y=q.y*e}}else if(G.auth)this.y=0;
  {const h=Math.max(dt,.004),ex=this.x-(this.px??this.x),ez=this.z-(this.pz??this.z),q=Math.min(1,dt*10),j=Math.hypot(ex,ez)>1.5||this.sit;this.vx+=((j?0:ex/h)-this.vx)*q;this.vz+=((j?0:ez/h)-this.vz)*q;this.px=this.x;this.pz=this.z}if(G.auth)this.pose_();
  const b=bldAt(this.x,this.z),mb=bldAt(G.P.x,G.P.z),d=this.far;if((this.vT_=(this.vT_||0)-dt)<0){this.vT_=.2;this.vs=!b||b===mb||d<1.5||!mb&&d<7&&Gd.los(G.P.x,G.P.z,(this.x-G.P.x)/d,(this.z-G.P.z)/d,d)>=d-.4}const vis=this.vs&&d<62&&seen(this.x,1,this.z,1.6);this.root.visible=vis;if(!vis){if(m)m.visible=false;this.sk=(this.sk||0)+dt;return}
  if(this.one){this.one.t-=dt;if(this.one.t<=0&&!this.dead)this.one=null}if(!this.dead){const o=this.one;if(!o)this.play(this.lo,this.up,this.ts);else if(!o.lo){const sv=this.cur.up;this.play2(this.lo,this.ts);this.cur.up=sv}}
  this.recoil*=Math.exp(-dt*16);this.blm*=Math.exp(-dt*2);this.pmTick(dt);this.relTick(dt);this.rig.pre();this.k.mixer.update(dt);this.rig.post();const mv=Math.hypot(this.vx,this.vz),w=this.weapon(),gun=w.t=='gun';if(!this.sit?.lay)body(this,dt,{mv,vx:this.vx,vz:this.vz,drawn:this.dr&&gun,aim:this.dr?this.aP:this.turn?{x:this.turn[0].x,z:this.turn[0].z,y:1.5}:null,hp:this.dead?1:Math.max(.4,p.hp/100),st:.85,limp:p.ij&&mv>.25?.45:0,run:mv>4,still:!!(this.sit||this.tn||this.one?.lo||this.act?.up)||this.dead});
  this.root.position.set(this.x,(b?.05:.01+G.gy(this.x,this.z))-(this.dip||0)+(this.y||0)+(this.tw||0),this.z);this.root.rotation.y=this.ry;this.root.updateMatrixWorld(true);this.pose(this.dr,gun,w);
  if(mv>.6&&d<20){this.stp=(this.stp||0)+mv*dt;if(this.stp>1.45){this.stp=0;sfx((b?'wstep':'gstep')+(1+(Math.random()*3|0)),.09,rn(.9,1.1),this.x,this.z)}}
}}

// ---- 誰該出現在畫面上
// 地底下：在旁邊找一塊站得下的地方
function beside(P){for(let i=0;i<16;i++){const a=rn(0,6.28),r=rn(.8,2.2),x=P.x+Math.sin(a)*r,z=P.z+Math.cos(a)*r;if(!Gd.blocked(x,z)&&(bldAt(x,z)||null)===(bldAt(P.x,P.z)||null))return[x,z]}return null}
function want(p){if(p.st=='home')return Math.min(...people().map(q=>Math.hypot(q.x-hm().cx,(Bm.mine(q.x,q.z)?Sw.fz(q.z,q.x):Sw.fz(q.z,q.x))-hm().cz)))<52;if(p.st=='fol')return true;if(p.st=='down')return minD(p.x,p.z)<64;return false}
function scan(){const fl=(rT-=.6)<0;if(fl)rT=2.4;if(F.H2.b){use(F.H2.b);FU=F.furn(F.H2.b);if(fl)flood()}use(TN.home);FU=F.furn();if(fl)flood();for(const p of F.all()){use(F.hOf(p));let f=V.get(p.id);const w=want(p)||p.st=='out'&&f&&!f.gone;if(w&&!f){f=new Folk(p);V.set(p.id,f);if(p.st=='home')f.set(next(f),1);else{f.x=p.x??hm().cx;f.z=p.z??hm().cz}if(p.st=='down'){f.dead=true;f.once('Death01',.05,true)}f.px=f.x;f.pz=f.z}else if(!w&&f){f.kill();V.delete(p.id)}else if(f){if(f.p!==p)f.p=p;if(f.dead&&p.st=='fol')f.up_();if(p.st!='out'&&f.lv){f.lv=0;f.gone=0;f.sp=1.35}}}for(const[id,f]of V)if(!F.get(id)){f.kill();V.delete(id)}use(TN.home)}
export function clear(){loop('gtr',0);for(const f of V.values())f.kill();V.clear();G.fkA=null;lT=0;rT=0;was=null}
G.hooks.famgone=id=>{const f=V.get(id);if(f){f.kill();V.delete(id)}};G.hooks.famsync=()=>{lT=0};
export function tick(dt){const S=G.S;if(!S||!F.on()||G.title){if(V.size)clear();return}if(was!==S){clear();was=S}
 if(G.auth){if((lT-=dt)<0){lT=.6;scan();if((sT-=.6)<0){sT=2;for(const f of V.values())if(f.p.st=='fol'&&(Math.abs((f.p.x||0)-f.x)>1||Math.abs((f.p.z||0)-f.z)>1)){f.p.x=F2(f.x);f.p.z=F2(f.z)}}}
  // 睡醒之後，大家直接在該在的地方
  if(G.sleep)fT=1;else if(fT){fT=0;for(const f of V.values())if(f.p.st=='home'&&!f.dead){use(F.hOf(f.p));f.set(next(f),1)}use(TN.home)}}
 for(const f of V.values()){use(F.hOf(f.p));f.update(dt)}use(TN.home);G.fkA=G.auth?[...V.values()].filter(f=>!f.dead&&!f.car&&f.p.st!='out'):null;
 chat(dt);nurse(dt);{/* 吉他聲：離彈的人越近越大聲 */let v=0;for(const f of V.values())if(f.tn=='guitar'&&!f.path&&!f.dead)v=Math.max(v,.62*Math.max(0,1-f.far/24)**1.4);loop('gtr',G.paused&&!G.net?0:v)}}
// 殭屍撲向最近的人
G.hooks.fkt=z=>{let b=null,m=z.mode==2?4.2:3;const p=z.tg||G.P,d0=Math.hypot(p.x-z.x,p.z-z.z);for(const f of G.fkA){const d=Math.hypot(f.x-z.x,f.z-z.z);if(d<m&&d<d0&&(d<.6||Gd.los(z.x,z.z,(f.x-z.x)/d,(f.z-z.z)/d,d)>=d-.35)){m=d;b=f}}return b};

// ---- 說話：靠近時偶爾講一句，吵架時大聲講
const MAD=['你每次都這樣！','你講話小聲一點！','我忍你很久了！','那你自己來啊！','關我什麼事！','你再說一次！'];
function chat(dt){if(!G.auth||(cT-=dt)>0)return;cT=rn(1.4,2.4);const q=F.quarrel();if(q){const f=V.get(Math.random()<.5?q.a:q.b);if(f&&f.on_&&f.act?.mad){f.say_(pick(MAD),2.2);if(f.far<26)sfx(f.p.f?'mad2':'mad1',.3,rn(.95,1.08),f.x,f.z);return}}if(Math.random()>.13||G.atk)return;const L_=[...V.values()].filter(f=>f.far<9&&f.root.visible&&!f.sit?.lay&&!f.dead&&!f.car);if(L_.length){const f=pick(L_);f.say_(F.line(f.p))}}
export const says=()=>{const o=[],t=performance.now();for(const f of V.values())if(f.say?.u>t&&f.root.visible)o.push([f.x,(f.sit?1.5:2)+(f.y||0),f.z,f.say.t,f.act?.mad]);return o};
// 名字：靠近才顯示
export const names=()=>{const o=[];for(const f of V.values())if(f.root.visible&&f.far<6.5&&!(f.say?.u>performance.now()))o.push([f.x,(f.dead||f.sit?.lay?.9:f.sit?1.5:1.95)+(f.y||0)*.8,f.z,f.p.n,f.p.ij>1||f.dead?2:f.p.ij||f.p.md<25||f.p.fd<20?1:0]);return o};
// 護士在家，你身上的傷會有人處理
let nT=4;function nurse(dt){if((nT-=dt)>0)return;nT=6;const S=G.S,P=G.P;if(!S.wounds.length||P.busy||P.dead||P.car||G.atk||G.paused&&!G.net||!F.inH(P.x,P.z,0))return;const f=[...V.values()].find(f=>f.p.st=='home'&&f.p.ij<2&&f.p.j=='nurse'&&f.far<9);if(!f)return;const w=S.wounds.find(w=>!w.band)||S.wounds.find(w=>!w.cl);if(!w)return;const k=!w.band?'bandage':'alcohol';if(!O.exact(k))return;O.payX(k);if(k=='bandage'){w.band=1;w.b=0}else{w.cl=1;w.sep=0}sfx('cloth',.6);g.say(`${f.p.n}幫你${k=='bandage'?'包紮':'消毒'}${w.p}`);G.ui.hud()}

// ---- 靠近時能做的事
export function acts(add){if(!F.on())return;const P=G.P,me=G.net?.me||'H';for(const f of V.values()){if(f.car||!f.root.visible)continue;const d=Math.hypot(f.x-P.x,f.z-P.z),p=f.p;if(d>1.9)continue;/* 跟在身邊的人，面向他才會跳出選項 */if(p.st=='fol'&&!f.dead&&(d>1.5||Math.abs(angd(P.ry,Math.atan2(f.x-P.x,f.z-P.z)))>.95))continue;const q=F.quarrel(),mad=q&&(q.a==p.id||q.b==p.id);
  add(d*.7+(mad||f.dead?-.6:f.sit?.lay?.5:.1),f.x,f.z,0,()=>{const A_=[],n=(n,do_,off)=>A_.push({n,do:do_,off:off||null});
   if(p.st=='down'||f.dead){n('用繃帶包紮',()=>F.act.heal(p,'bandage'),O.exact('bandage')?null:'沒有繃帶');n('用急救箱',()=>F.act.heal(p,'aid'),O.exact('aid')?null:'沒有急救箱');return{x:f.x,z:f.z,y:.7,n:p.n+'・倒下了',acts:A_}}
   if(mad){const a=F.get(q.a),b=F.get(q.b);n('叫兩個都冷靜',()=>F.act.calm('both'));n(`幫${a.n}說話`,()=>F.act.calm('a'));n(`幫${b.n}說話`,()=>F.act.calm('b'));return{x:f.x,z:f.z,y:2,n:`${a.n}和${b.n}在吵${q.w}`,acts:A_}}
   if(p.ij&&!p.tr&&O.exact('bandage'))n(`幫${F.ta(p)}包紮`,()=>F.act.heal(p,'bandage'));
   n('聊聊',()=>{const t0=F.act.talk(p),t=Ld.gossip(.3)||t0;f.say_(t,4.2);f.turn=[P,4]});
   if(p.st=='fol'){if(p.d!=null){const t2=F.inB(F.H2.b,P.x,P.z,3);n(t2?'留在這棟房子':'留在家裡',()=>F.act.stay(p),t2||F.inH(P.x,P.z,3)?null:`回到家才能讓${F.ta(p)}留下`)}else if(F.inH(P.x,P.z,6))n('住下來',()=>F.arrive(p))}
   else{if(p.j=='teach'&&p.ij<2)n(`請${F.ta(p)}上課`,()=>F.act.lesson(p),G.S.flags.lsn===G.S.day?'今天上過了':null);n('分配工作',()=>G.ui.open('fam',{id:p.id}));if(F.H2.b)n(p.h2?'搬回住家':'搬到第二棟房子',()=>F.act.mvh(p));n('跟我出門',()=>F.act.follow(p,f.x,f.z),p.ij>1?`${F.ta(p)}受了重傷，走不動`:null)}
   if(p.st=='fol')n('看狀況',()=>G.ui.open('fam',{id:p.id}));return{x:f.x,z:f.z,y:f.sit?1.4:1.95,n:`${p.n}・${F.JB[p.j].n}`,acts:A_}})}}

// ---- 還在外面等的人（畫面由 events.js 建立）
export function dressUp(k,p){return look(k,p)}
export function wait(e,m,d,dt){const P=G.P,k=e.ch,same=bldAt(m.x,m.z)===bldAt(P.x,P.z);k.root.visible=m.dr||same||d<4;const near_=d<3.4&&(same||m.dr),n=m.dr?'Idle_Talking_Loop':near_?'Idle_Talking_Loop':'Crouch_Idle_Loop';if(e.n!==n)e.go(n);if(k.root.visible)k.mixer.update(dt);if(near_||m.dr)k.root.rotation.y+=clamp(angd(k.root.rotation.y,Math.atan2(P.x-m.x,P.z-m.z)),-3*dt,3*dt);
 if((e.h=(e.h??1.2)-dt)<0){e.h=rn(5,9);if(d<30&&!near_){sfx(m.dr?'wood3':'wood2',Math.max(.12,.5*(1-d/32)),rn(.9,1.1),m.x,m.z);if(d<22||m.dr){e.say=performance.now()+2600;e.txt=m.dr?'有人在家嗎？':pick(['有人嗎……','我在裡面！','別出聲，牠們在外面……'])}if(!m.kn&&d<26){Ev.set(m,{kn:1});g.say('這附近的房子裡，有人在敲牆壁')}}}}

// ---- 多人：房主把看得到的人送給隊友
const CL=()=>was_||(was_=Object.keys(A.clips));let was_=null;
export function rows(M){const o=[];for(const f of V.values()){if(Math.hypot(f.x-M.x,f.z-M.z)>58)continue;const c=CL();o.push([f.id,Math.round(f.x*20),Math.round(f.z*20),Math.round(f.ry*30),Math.round((f.y||0)*50),c.indexOf(f.dead?'Death01':f.lo),c.indexOf(f.up),Math.round(f.ts*20),(f.dr?1:0)|(f.hid?2:0)|(f.dead?4:0)|(f.car?8:0)|(f.sit?.lay?16:f.sit?32:0),TOOL.indexOf(f.tn||''),f.aP&&f.dr?Math.round(f.aP.x*10):0,f.aP&&f.dr?Math.round(f.aP.z*10):0])}return o}
export function recvRows(L_,t){if(!L_||!F.on())return;const sn=new Set(),c=CL();for(const r of L_){const p=F.get(r[0]);if(!p)continue;sn.add(r[0]);let f=V.get(r[0]);const x=r[1]/20,z=r[2]/20,ry=r[3]/30,y=r[4]/50,fl=r[8];if(!f){f=new Folk(p);f.tr=new Track(4);f.x=f.px=x;f.z=f.pz=z;V.set(r[0],f)}f.p=p;f.sn=performance.now();f.tr.push(t,[x,z,ry,y]);const dead=!!(fl&4);if(dead&&!f.dead){f.dead=true;f.once('Death01',2.2,true)}else if(!dead&&f.dead)f.up_();f.lo=c[r[5]]||'Idle_Loop';f.up=c[r[6]]||f.lo;f.ts=r[7]/20;if(fl&16)f.ts=.0001;f.dr=!!(fl&1);f.hid=!!(fl&2);f.sit=fl&48?{lay:fl&16?1:0,t:1,y,x,z,r:ry}:null;f.tool(TOOL[r[9]]||'');f.aP=f.dr?{x:r[10]/10,z:r[11]/10,y:1.25}:null;f.car=fl&8?{}:null}
 for(const[id,f]of V)if(!sn.has(id)&&performance.now()-(f.sn||0)>1500){f.kill();V.delete(id)}}
export function heard(m){const f=V.get(m.i);if(f&&typeof m.t=='string')f.say={t:m.t.slice(0,40),u:performance.now()+3600}}

// ---- 大頭照
const PC=new Map();let rt=null,sc=null;
export function photo(key,mk){if(PC.has(key))return PC.get(key);const hc=HD.cam;HD.cam=null;HD.fr++;try{const S_=168,r=X.r;if(!rt){rt=new T.WebGLRenderTarget(S_,S_,{samples:4});sc=new T.Scene();const a=new T.DirectionalLight(0xfff2dc,2.6);a.position.set(1.5,2.6,3);const b=new T.DirectionalLight(0x9fc4ff,1);b.position.set(-3,1.5,-1.5);sc.add(a,b,new T.AmbientLight(0xffffff,.55))}sc.environment=X.scene?.environment||null;sc.environmentIntensity=.7;const cam=new T.PerspectiveCamera(24,1,.05,20),end=mk(sc,cam);
 const c0=r.getClearColor(new T.Color()),a0=r.getClearAlpha(),sh=r.shadowMap.enabled,tg=r.getRenderTarget();r.setRenderTarget(rt);r.setClearColor(0x2b3026,1);r.shadowMap.enabled=false;r.clear();r.render(sc,cam);const px=new Uint8Array(S_*S_*4);r.readRenderTargetPixels(rt,0,0,S_,S_,px);r.setRenderTarget(tg);r.setClearColor(c0,a0);r.shadowMap.enabled=sh;end();const cv=document.createElement('canvas');cv.width=cv.height=S_;const x=cv.getContext('2d'),im=x.createImageData(S_,S_),lut=v=>{v/=255;v=v<.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055;return Math.min(255,v*265)};for(let j=0;j<S_;j++)for(let i=0;i<S_;i++){const s=((S_-1-j)*S_+i)*4,d=(j*S_+i)*4;for(let q=0;q<3;q++)im.data[d+q]=lut(px[s+q]);im.data[d+3]=255}x.putImageData(im,0,0);const u=cv.toDataURL('image/jpeg',.86);PC.set(key,u);return u}catch(e){console.error(e);return''}finally{HD.cam=hc;HD.fr++}}
export const pic=p=>photo(p.v+p.i+p.j+A.vk,(sc,cam)=>{const k=character(p.v),o=look(k,{...p,ij:0});k.act('Idle_Loop').play();k.mixer.update(.4);k.root.rotation.y=.32;sc.add(k.root);k.root.updateMatrixWorld(true);const h=k.B.Head.getWorldPosition(new T.Vector3());cam.position.set(h.x+.05,h.y+.14,h.z+1.62);cam.lookAt(h.x,h.y+.045,h.z);return()=>{o.off();k.root.removeFromParent();k.mesh.skeleton.dispose()}});
