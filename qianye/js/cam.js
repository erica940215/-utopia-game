// 第三人稱鏡頭：跟在人物背後，滑鼠（或右半邊螢幕）轉視角，右鍵瞄準。
// 從上往下看的舊鏡頭還在 gfx.js，設定裡可以換回去
import {A,T} from './assets.js';
import {X,CUT,FC,shSun,tpv,isPhone} from './gfx.js';
import {G,angd,clamp} from './actors.js';
import {TN,Gd,W,H,UZ,WW,CW,FZ} from './town.js';
import {ST,bldAt} from './stream.js';
import * as Bm from './base.js';
import * as Fi from './fish.js';
import {hAt} from './rebuild.js';
const PI=Math.PI;
// ---- 要不要用第三人稱：標題畫面不用
export const want=()=>!(G.M?.cam===1);
export const sync=()=>{const w=want();if(X.tp!==w){tpv(w);S.snap=1;CUT.on.value=w?0:1;if(w&&!G.title)behind();document.body.classList.toggle('tpv',w)}return w};
const S={d:3,snap:1,ey:1.58,by:0,sh:.5,a:0,fov:56,lk:0,ox:0,oy:0,oz:0,px:0,py:0,pz:0,car:null,hid:false,near:9};export const st=S;
export const snap=()=>{S.snap=1};
// 轉動視角（弧度）
export function look(a,b){X.az-=a;X.pi=clamp(X.pi+b,-.8,1.28);S.lk=G.S?performance.now():0}
// 滑鼠靈敏度：設定 0.3～2.5，瞄準時照視野縮小
export const sens=()=>(G.M.ms||1)*(S.fov<50?S.fov/62:1);
// 進遊戲、醒來時站到人物背後
export const behind=()=>{const P=G.P;if(P){X.az=P.ry+PI;X.pi=.2;S.snap=1}};

// ---- 鏡頭和人之間有沒有東西擋著。回傳能退多遠
const BL=[];
const tan36=Math.tan(.36);
const roofY=(b,x,z)=>{if(b.fk)return 99;if(b.flat)return b.h+(b.up||0)*3.05+.62;const r=b.r0||[b.x0,b.z0,b.x1,b.z1];if(b.r0&&(x<r[0]-.5||x>r[2]+.5||z<r[1]-.5||z>r[3]+.5))return b.at(x,z)>=0?2.72:0;const al=r[2]-r[0]>=r[3]-r[1],s=(al?r[3]-r[1]:r[2]-r[0])/2+.55;return b.h+(b.f2&&!b.up?3.05:0)+tan36*(s-Math.abs(al?z-b.cz:x-b.cx))+.1};
// 這一段每一格都要跑兩次，中間不產生任何暫時的物件，手機才不會一直停下來清垃圾
const pad=(u,a)=>Math.max(0,u-.2/Math.max(.24,a)),CSL=[];let FS=new Float64Array(5*96),fn=0;const KS=new Map(),kst=(a,b)=>{const k=a*4096+b;let s=KS.get(k);if(!s)KS.set(k,s=a+','+b);return s};
const ne=(x,z,hw,hd,h,px,pz,max)=>{if(!(h>1.05))return;const a=Math.abs(x-px),b=Math.abs(z-pz);if(!(a<max+hw&&b<max+hd)||a<hw&&b<hd)return;if(fn+5>FS.length){const o=FS;FS=new Float64Array(o.length*2);FS.set(o)}FS[fn]=x;FS[fn+1]=z;FS[fn+2]=hw+.12;FS[fn+3]=hd+.12;FS[fn+4]=h+.1;fn+=5};
export function sweep(px,py,pz,dx,dy,dz,max,skip){let t=max;const fl=pz>FZ-2,un=pz>UZ-2&&!fl,ax=Math.abs(dx),az=Math.abs(dz);
 BL.length=0;if(fl){const b=bldAt(px,pz);if(b)BL.push(b)}else if(!un){const B=TN.blds;for(let i=0;i<B.length;i++){const b=B[i];if(!b.hid&&px>b.x0-8&&px<b.x1+8&&pz>b.z0-8&&pz<b.z1+8)BL.push(b)}}
 // 門窗：窗戶一律擋，門框上面那段牆也要擋
 for(let n=0;n<BL.length;n++){const b=BL[n],Q=b.ops;for(let i=0;i<Q.length;i++){const o=Q[i],a=o.ax?dz:dx;if(Math.abs(a)<1e-4)continue;const u=((o.ax?o.z-pz:o.x-px))/a;if(u<.01||u-.2>t)continue;const l=o.ax?px+dx*u-o.x:pz+dz*u-o.z;if(Math.abs(l)>o.w/2+.06)continue;const y=py+dy*u;if(y>b.h)continue;if(o.k=='win'||y>(o.gar||o.k=='gap'&&o.w>2.5?2.36:2.02)||o.k=='door'&&!o.open&&!o.gone)t=Math.min(t,pad(u,Math.abs(a)))}}
 // 牆（都在整數線上）
 if(ax>1e-4){const s=dx>0?1:-1;for(let k=dx>0?Math.floor(px)+1:Math.ceil(px)-1;;k+=s){const u=(k-px)/dx;if(u-.2>t||k<0||k>WW)break;const q=Math.floor((pz+dz*u)*2);if(q<0)break;if(Gd.vx[q*(WW+1)+k]&&py+dy*u<3.2){t=Math.min(t,pad(u,ax));break}}}
 if(az>1e-4){const s=dz>0?1:-1;for(let k=dz>0?Math.floor(pz)+1:Math.ceil(pz)-1;;k+=s){const u=(k-pz)/dz;if(u-.2>t||k<0)break;const q=Math.floor((px+dx*u)*2);if(q<0||q>=CW)break;if(Gd.hz[k*CW+q]&&py+dy*u<3.2){t=Math.min(t,pad(u,az));break}}}
 const here=un?null:bldAt(px,pz);
 if(dy>0&&(here||un&&!pit(px,pz)))t=Math.min(t,Math.max(0,((un?2.6:hAt(here,px,pz))-.17-py)/dy));if(dy<0)t=Math.min(t,Math.max(.2,(py-gnd(px+dx*t,pz+dz*t)-.2)/-dy));
 CSL.length=0;{const C=G.cars;for(let i=0;i<C.length;i++){const c=C[i];if(c!==skip&&Math.abs(c.x-px)<9&&Math.abs(c.z-pz)<9&&!inCar(c,px,py,pz))CSL.push(c)}}
 // 家具：比鏡頭高的才擋
 fn=0;{const bu=un?Bm.unitAt(px,pz):here;if(bu){const F=bu.fur;for(let i=0;i<F.length;i++){const f=F[i];if(!f.gone&&!(f.y>.2))ne(f.x,f.z,f.hw,f.hd,f.h||0,px,pz,max)}const Q=bu.box;if(Q)for(let i=0;i<Q.length;i++){const q=Q[i];ne(q[0],q[1],q[2],q[3],q[4],px,pz,max)}}{const B=G.B;for(let i=0;i<B.length;i++){const b=B[i];if(b.hp>0&&!b.d.flat)ne(b.x,b.z,b.hw,b.hd,b.d.h||(b.d.block?1.4:0),px,pz,max)}}
  // 街上的大東西：井、水塔、貨櫃、垃圾車
  if(!un&&!fl&&ST.D){const m=max+1.2;for(let a=Math.floor((px-m)/32);a<=Math.floor((px+m)/32);a++)for(let b=Math.floor((pz-m)/32);b<=Math.floor((pz+m)/32);b++){const D=ST.D.get(kst(a,b));if(D){const L=D.props;for(let i=0;i<L.length;i++){const p=L[i];if(p.hw>.4&&p.hd>.3&&!p.hid&&!p.dead&&!(p.y>.6)&&Math.abs(p.x-px)<max+p.hw&&Math.abs(p.z-pz)<max+p.hd)ne(p.x,p.z,p.hw,p.hd,(A.size[p.m]?.[1]||0)*(typeof p.s=='number'?p.s:p.s?.[1]||1),px,pz,max)}}}}}
 for(let u=.3;u<t;u+=.15){const x=px+dx*u,y=py+dy*u,z=pz+dz*u;let hit=false;
  if(y<1.95){const i=Gd.i(x,z);if(i>=0&&Gd.see[i]&&(here||un||Gd.see[Gd.i(x+dx*.6,z+dz*.6)]))hit=true}
  if(!hit&&!un)for(let i=0;i<BL.length;i++){const b=BL[i];if(b!==here&&x>b.x0-.5&&x<b.x1+.5&&z>b.z0-.5&&z<b.z1+.5&&y>b.h-.25&&y<roofY(b,x,z)){hit=true;break}}
  if(!hit)for(let i=0;i<fn;i+=5)if(y<FS[i+4]&&Math.abs(x-FS[i])<FS[i+2]&&Math.abs(z-FS[i+1])<FS[i+3]){hit=true;break}
  if(!hit)for(let i=0;i<CSL.length;i++)if(inCar(CSL[i],x,y,z)){hit=true;break}
  if(hit){t=Math.max(0,u-.24);break}}
 return t}
const pit=(x,z)=>TN.pits?.some(p=>x>p[0]-.2&&x<p[2]+.2&&z-UZ>p[1]-.2&&z-UZ<p[3]+.2);
const gnd=(x,z)=>G.gy?.(x,z)||0;
const inCar=(c,x,y,z)=>{const a=x-c.x,b=z-c.z,s=Math.sin(c.r),k=Math.cos(c.r);return Math.abs(a*k-b*s)<c.hw+.14&&Math.abs(a*s+b*k)<c.hl+.14&&y<(c.h||1.6)+.14+(c.gy||0)};

// ---- 每格更新
const E=new T.Euler(0,0,0,'YXZ');
export function tick(dt,P,c,ind){if(S.t){S.t=0;behind()}if(X.snap){S.snap=1;X.snap=0}if(X.shift){S.by+=X.shift;X.shift=0}const I=G.input,cam=X.cam,port=X.H>X.W,un=G.un,w=P.weapon(),gun=w.t=='gun'&&!c&&!P.dead,mg=c&&I.fire&&I.gun;
 const e=(k,q)=>S.snap?q:1-Math.exp(-dt*k)*1;const L=(a,b,k)=>S.snap?b:a+(b-a)*(1-Math.exp(-dt*k));
 // 開車時自己跟到車尾；剛轉過視角就先不動
 if(c&&!(c.d.boat&&Fi.on())){const v=c.vx*Math.sin(c.r)+c.vz*Math.cos(c.r),idle=performance.now()-S.lk;if((idle>1100||S.snap)&&!mg){const k=S.snap?1:1-Math.exp(-dt*Math.min(3.4,.5+Math.abs(v)*.28));X.az+=angd(X.az,c.r+PI)*(S.snap||v>-1.5?k:0);X.pi+=((un?.07:.2)-X.pi)*k*.6}}
 const fi=Fi.on()&&Fi.look();
 S.a=L(S.a,I.adsOn?1:0,13);const A=S.a;
 // 支點：頭的右後方
 const lay=P.dead?.55:P.sit?(P.sit.lay?.95:1.28):P.crouch?1.14:1.58;S.ey=L(S.ey,lay,9);S.by=L(S.by,c?(c.gy||0):P.root.position.y,12);
 let bx=P.x,by=S.by+S.ey,bz=P.z,D,sh,fov;const vf=(P.run?4:0);
 if(c){by=S.by+(c.h||1.6)*(un?.86:1)+(un?0:.28);D=(c.hl*2+3.1)*Math.sqrt(X.zoom)*(un?.72:1);sh=0;fov=60+Math.min(11,Math.hypot(c.vx||0,c.vz||0)*.42);if(c.d.boat&&fi){by=S.by+2.1;D=5.4*X.zoom;sh=port?.3:.9;fov=58}}
 else{D=(fi?3.6:ind?2.45:un?2.7:P.crouch?2.9:3.35)*X.zoom;sh=fi?port?.5:.95:P.dead?0:P.sit?.36:port?.34:.5;fov=57+vf;if(A>.01){const ad=gun?1.42:2.3;D+=(ad-D)*A;sh+=((port?.4:.52)-sh)*A;const f2=gun?w.sc2?24:w.scp?33:43:52;fov+=(f2-fov)*A}}
 if(port)fov=Math.min(88,Math.max(fov,Math.atan(Math.tan((A>.5?17:22)*PI/180)/cam.aspect)*360/PI));
 // 換到車上、下車：從原本的位置滑過去
 if(S.car!==c||Math.abs(bx-S.px)+Math.abs(bz-S.pz)>6){const far=Math.abs(bx-S.px)+Math.abs(bz-S.pz)>9;if(far)S.ox=S.oy=S.oz=0;else{S.ox+=S.px-bx;S.oy+=S.py-by;S.oz+=S.pz-bz}S.car=c}
 if(S.snap)S.ox=S.oy=S.oz=0;S.px=bx;S.py=by;S.pz=bz;{const k=Math.exp(-dt*6.5);S.ox*=k;S.oy*=k;S.oz*=k}bx+=S.ox;by+=S.oy;bz+=S.oz;
 const sa=Math.sin(X.az),ca=Math.cos(X.az),sp=Math.sin(X.pi),cp=Math.cos(X.pi);
 if(sh){const q=Math.max(0,sweep(bx,by,bz,ca,0,-sa,sh+.24)-.24);sh=Math.min(sh,q)}S.sh=sh<S.sh?sh:L(S.sh,sh,8);bx+=ca*S.sh;bz-=sa*S.sh;
 S.fov=L(S.fov,fov,10);
 const m=sweep(bx,by,bz,sa*cp,sp,ca*cp,D+.1,c);if(m<S.d)S.d=Math.max(.06,m);else S.d=L(S.d,Math.min(D,m),A>.1?14:5);if(S.d>D)S.d=L(S.d,D,10);
 cam.position.set(bx+sa*cp*S.d,by+sp*S.d,bz+ca*cp*S.d);let kx=0,ky=0;if(X.shake>.001){kx=(Math.random()-.5)*X.shake*.05;ky=(Math.random()-.5)*X.shake*.05;X.shake*=Math.exp(-dt*7)}
 cam.quaternion.setFromEuler(E.set(-X.pi+kx,X.az+ky,0));if(Math.abs(cam.fov-S.fov)>.02){cam.fov=S.fov;cam.updateProjectionMatrix()}cam.updateMatrixWorld();
 // 退不開時（貼著牆、在小房間裡）把人物藏起來，不然會看到身體裡面
 S.hid=!c&&S.d<.62;if(S.hid)P.root.visible=false;
 FC.set(P.x,0,P.z);CUT.pl.value.set(P.x,0,P.z);CUT.dir.value.set(sa,ca);CUT.on.value=0;if(X.sky)X.sky.visible=!un||!!Bm.now();S.snap=0;shSun()}

// 標題畫面：傍晚站在院子裡看著家，慢慢左右晃
export function title(t){const h=TN.home,cam=X.cam,port=X.H>X.W,a=Math.sin(t)*.42+.2,r=port?21:16.5;const cx=h.cx+(port?.5:2.4),cz=h.z1-1;cam.position.set(cx+Math.sin(a)*r,2.5+.5*Math.sin(t*.7),cz+Math.cos(a)*r);cam.quaternion.setFromEuler(E.set(port?-.24:-.05,a+(port?0:.1),0));const f=port?60:44;if(cam.fov!==f){cam.fov=f;cam.updateProjectionMatrix()}cam.updateMatrixWorld();FC.set(cx,0,cz+4);CUT.on.value=0;for(const r of CUT.rc.value)r.set(0,0,0,0);if(X.sky)X.sky.visible=true;S.snap=1;S.t=1;shSun()}
// ---- 準星指到哪裡：殭屍、人、牆、地面，看誰最近
const V={x:0,y:0,z:0,t:0,o:null,hd:false};
export function aim(){const P=G.P,cam=X.cam;if(!P)return null;const o=cam.position,sa=Math.sin(X.az),ca=Math.cos(X.az),cp=Math.cos(X.pi),fx=-sa*cp,fy=-Math.sin(X.pi),fz=-ca*cp;const I=G.input;
 const t0=Math.max(.05,(P.x-o.x)*fx+(P.z-o.z)*fz+.25);let t=64,ob=null,hd=false;const x0=o.x+fx*t0,z0=o.z+fz*t0;
 if(fy<-.001){const g=gnd(o.x+fx*6,o.z+fz*6);t=Math.min(t,(o.y-g)/-fy)}
 if(cp>.05){const l=Gd.los(x0,z0,-sa,-ca,64,1)/cp+t0,y=o.y+fy*l;if(l<t&&y<3.1)t=l;
  const chk=(z,r,h)=>{const a=z.x-o.x,b=z.z-o.z,q=(a*-sa+b*-ca)/cp;if(q<t0||q>t+.5)return;const p=Math.abs(a*-ca+b*sa);if(p>r+.06)return;const y=o.y+fy*q-(gnd(z.x,z.z));if(y<-.1||y>h+.06)return;t=q;ob=z;hd=y>h-.34&&p<.2};
  for(const z of G.Z)if(!z.dead&&z.root.visible)chk(z,z.rad,topOf(z));for(const L of[G.npc,G.hu,G.wl])if(L)for(const n of L)if(!n.dead)chk(n,n.rad||.35,n.wl?1.1:1.75)}
 V.x=o.x+fx*t;V.y=o.y+fy*t;V.z=o.z+fz*t;V.t=t;V.o=ob;V.hd=hd;
 // 手指沒有滑鼠準，準星附近的殭屍會自動對上去
 if(!I.mouse&&!ob){let b=null,bs=1e9;const rg=P.weapon().t=='gun'?P.weapon().range:4.5;for(const z of G.Z){if(z.dead||!z.vis)continue;const a=z.x-P.x,c=z.z-P.z,d=Math.hypot(a,c);if(d>rg)continue;const w=Math.abs(angd(X.az+PI,Math.atan2(a,c)));if(w>(d<3?1.1:.3))continue;const s=w*9+d*.22+(z.t.boss?-1:0);if(s<bs&&(d<1.2||Gd.los(P.x,P.z,a/d,c/d,d,1)>=d-.5)){bs=s;b=z}}if(b){V.x=b.x;V.z=b.z;V.y=topOf(b)*.68;V.o=b;V.lock=1;return V}}V.lock=0;return V}
export const topOf=z=>z.t?.rat?.35:z.t?.dog?.72:z.t?.low?.55:z.down>0?.55:1.82*(z.s||1);
