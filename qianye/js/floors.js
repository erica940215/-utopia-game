// 7.0 樓上（和警局的地下牢房）：排平面圖、找樓梯的位置。這裡只算資料，走上走下、畫面在 flr.js
// 每一層是一塊獨立的平面，x 和地面上一樣，z 搬到 FZ 之後。原本的房子、家具編號都不動，全部排在最後才做
import {FT} from './data.js';
import {TN,Gd,PL,FX,building,seed,rnd,rr,pick,addFur,clearWay,CW,WW,FZ,FD,TS,flMark,dims} from './town.js';
export const FH=3.05,BY=-3.4;
const PI=Math.PI,H=PI/2;
Object.assign(PL,{
 hosp2:[['W8 W8 P7 W8 O7',7],['H38',3],['W8 S5 Y12 W8 T5',8]],hosp3:[['O7 Z10 S5 W8 W8',7],['H38',3],['W8 P5 Y12 O8 T5',8]],
 school2:[['C10 C10 U10 C10',8],['H40',3],['C10 O8 C10 T5 S7',8]],hsch2:[['C9 C9 U12 C9 C9',7],['H48',3],['C9 O8 Y14 S8 C9',7]],
 police2:[['O8 R10 O8',6],['H26',3],['S8 O7 T4 O7',6]],policeb:[['Q5 Q6 Q6 Q6 Q6 Q5',5],['E34',16]],
 lab2:[['O8 E14 O8',16],['H30',3],['O11 S8 O11',8],['Y18 T5 S7',7]],lab3:[['E30',16],['H30',3],['Z11 O8 Z11',8],['Y18 T5 S7',7]],lab4:[['S7 E16 S7',16],['H30',3],['Z11 S8 Z11',8],['Y18 T5 S7',7]],
 lab5:[['E30',16],['H30',3],['S11 O8 Z11',8],['Y18 T5 S7',7]],lab6:[['E20 R10',16],['H30',3],['S11 O8 S11',8],['Y18 T5 S7',7]],lab7:[['W7 E16 W7',16],['H30',3],['W11 P8 W11',8],['Y18 T5 S7',7]],
 lab8:[['E30',16],['H30',3],['O11 S8 O11',8],['Y18 T5 S7',7]],lab9:[['Z8 E14 Z8',16],['H30',3],['Z11 R8 Z11',8],['Y18 T5 S7',7]],lab10:[['E30',16],['H30',3],['O11 P8 Z11',8],['Y18 T5 S7',7]]});
export const LABN={1:'一樓培養室',2:'二樓保全與行政',3:'三樓溫室',4:'四樓動物實驗室',5:'五樓冷凍庫',6:'六樓機電室',7:'七樓隔離病房',8:'八樓資料中心',9:'九樓特種研究室',10:'十樓博士研究室'};
const NU=['','一','二','三','四','五','六','七','八','九','十'];export const fn=k=>k<0?'地下室':NU[k]+'樓';

// ---- 家具
const rep_=(w,t,n,o)=>{for(let i=0;i<n;i++)w(t,o)};
// 中間留一塊空地給頭目打
const arena=(r,p,hw,hd)=>p.u.push([(r.x0+r.x1)/2,(r.z0+r.z1)/2,hw,hd]);
const lab=(fill,hw=6.5,hd=4.6)=>(b,r,p,w)=>{arena(r,p,Math.min(hw,(r.x1-r.x0)/2-1.9),hd);fill(b,r,p,w)};
Object.assign(FX,{
 hosp2H(b,r,p,w){rep_(w,'gurney',3);rep_(w,'bench',3);w('vend');w('plantb')},hosp2S(b,r,p,w){rep_(w,'medcab',3);w('scrate');w('cbox')},hosp2Y(b,r,p,w){w('counter',{o:{main:1}});rep_(w,'bench',3);w('plantb');w('vend')},
 hosp3Z(b,r,p,w){rep_(w,'labd',3);rep_(w,'medcab',2);w('server');p.mid('gurney')},
 school2H(b,r,p,w){rep_(w,'lockers',13)},hsch2H(b,r,p,w){rep_(w,'lockers',16)},hsch2Y(b,r,p,w){rep_(w,'lockers',5);rep_(w,'bench',3);w('vend');w('plantb')},school2S(b,r,p,w){rep_(w,'lockers',4);rep_(w,'cbox',3);w('shelf')},hsch2S(b,r,p,w){rep_(w,'lockers',4);rep_(w,'cbox',3);w('shelf')},
 police2R(b,r,p,w){rep_(w,'pvl',4);rep_(w,'pvb',3);w('gsafe');w('grack');w('wbench')},police2H(b,r,p,w){rep_(w,'bench',2);rep_(w,'locker',3);w('plantb')},police2S(b,r,p,w){rep_(w,'locker',5);w('bench');w('cbox')},
 policebE(b,r,p,w){rep_(w,'bench',3);w('desk2');w('locker')},policebQ(b,r,p,w){w('bunk');w('toilet')},
 lab2E:lab((b,r,p,w)=>{rep_(w,'desk2',4);rep_(w,'locker',3);w('books');w('vend')},4.6,4.6),lab2H:hall,lab3H:hall,lab4H:hall,lab5H:hall,lab6H:hall,lab7H:hall,lab8H:hall,lab9H:hall,lab10H:hall,
 lab3E:lab((b,r,p,w)=>{rep_(w,'plantb',9);rep_(w,'plant',5);rep_(w,'labd',4);rep_(w,'fshelf',2)}),
 lab4E:lab((b,r,p,w)=>{rep_(w,'hay',4);rep_(w,'labd',3);rep_(w,'scrate',3);w('medcab')},5.4,4.6),lab4S(b,r,p,w){rep_(w,'scrate',3);rep_(w,'hay',3);w('shelf');w('labd')},
 lab5E:lab((b,r,p,w)=>{rep_(w,'cooler',9);rep_(w,'scrate',3);rep_(w,'labd',2)}),
 lab6E:lab((b,r,p,w)=>{rep_(w,'server',4);rep_(w,'tcrate',3);rep_(w,'shelf',3);w('wbench')},5.4,4.6),lab6R(b,r,p,w){b.pan=[r.x1-.16,(r.z0+r.z1)/2];p.u.push([r.x1-1,(r.z0+r.z1)/2,1,1.5]);rep_(w,'server',3);rep_(w,'tcrate',2)},
 lab7E:lab((b,r,p,w)=>{rep_(w,'gurney',5);rep_(w,'medcab',3);w('labd')},5.2,4.6),
 lab8E:lab((b,r,p,w)=>{rep_(w,'server',14);rep_(w,'desk2',3)}),
 lab9E:lab((b,r,p,w)=>{rep_(w,'labd',4);rep_(w,'server',2);rep_(w,'lockera',2)},4.6,4.6),lab9R(b,r,p,w){rep_(w,'pvl',2);w('gsafe');w('acrate')},
 lab10E:lab((b,r,p,w)=>{const cx=(r.x0+r.x1)/2,f=p.put('tank',cx,r.z0+1.5,0,{core:1});b.core=f;if(f)b.lights.push({x:f.x,y:2,z:f.z+1.3,i:34,r:12,c:0xff5a3a,room:r.i,n:9,glow:1});for(const s of[-1,1])for(const k of[4.2,8.4,12.2]){const t=p.put('tank',cx+s*k,r.z0+1.5,0);if(t)b.lights.push({x:t.x,y:1.6,z:t.z+1,i:12,r:7,c:[0x6cff9a,0xb06cff,0x6cc8ff][k/4.2|0]||0x6cff9a,room:r.i,n:9,glow:1})}rep_(w,'labd',5);rep_(w,'server',3);rep_(w,'medcab',2)},7,4.4)
});
function hall(b,r,p,w){w('plantb');rep_(w,'bench',2);w('vend')}
for(let k=2;k<=10;k++)FX['lab'+k+'Y']=(b,r,p,w)=>{rep_(w,'bench',3);w('plantb');w('plantb');if(k%3==0)w('vend')};

// ---- 幫忙算的
const ovl=(a,b,m=0)=>a[0]<b[2]+m&&a[2]>b[0]-m&&a[1]<b[3]+m&&a[3]>b[1]-m;
const rmFur=(b,f)=>{if(FT[f.t].c)(TN.rmf||(TN.rmf=[])).push({id:f.id,x:f.x,z:f.z});if(f.c)Gd.unsolid(f.c);f.c=null;b.fur.splice(b.fur.indexOf(f),1);TN.fur.delete(f.id)};
const fr=f=>[f.x-f.hw,f.z-f.hd,f.x+f.hw,f.z+f.hd];
const KEEP=f=>FT[f.t].c||f.q||f.core||/bed|toilet|bath|shower|fire|phone|radio|mapt/.test(f.t);
// 樓梯靠著牆：ax 沿著 x 走，d 往哪一邊爬。rect 是樓梯、ft 腳下、tp 上面出來的地方、ld 兩頭要空出來的範圍
export const mkS=(ax,d,c,o,L,W)=>{const h=L/2,w=W/2,R=ax?[c-h,o-w,c+h,o+w]:[o-w,c-h,o+w,c+h],pt=u=>ax?{x:c+d*u,z:o}:{x:o,z:c+d*u},pad=(a,b)=>{const p=pt(a),q=pt(b);return ax?[Math.min(p.x,q.x),o-w,Math.max(p.x,q.x),o+w]:[o-w,Math.min(p.z,q.z),o+w,Math.max(p.z,q.z)]};return{ax,d,rect:R,ft:pt(-h-.5),tp:pt(h+.5),lf:pad(-h-1.15,-h),lt:pad(h,h+1.05),L,W}};
const shift=(r,dz)=>[r[0],r[1]+dz,r[2],r[3]+dz];
// 在一樓找得到的位置。R 只找哪幾種房間、walls 只靠哪幾面牆
function findS(b,{L=3,W=1.1,R=null,walls='NSWE',up=b,cut=0,one=0}={}){const C=[];for(const r of b.rooms){if(R?!R.includes(r.k):'GQR'.includes(r.k))continue;for(const s of walls){const ax=s=='N'||s=='S',a=ax?r.x0:r.z0,e=ax?r.x1:r.z1,o=s=='N'?r.z0+.13+W/2:s=='S'?r.z1-.13-W/2:s=='W'?r.x0+.13+W/2:r.x1-.13-W/2;
   if((ax?r.z1-r.z0:r.x1-r.x0)<W+1)continue;for(let c=a+L/2+.15;c<=e-L/2-.15;c+=.25)for(const d of[1,-1]){const q=mkS(ax,d,c,o,L,W),F=q.lf,T_=q.lt;if(F[0]<r.x0+.02||F[1]<r.z0+.02||F[2]>r.x1-.02||F[3]>r.z1-.02)continue;if(!one&&(T_[0]<up.x0+.02||T_[1]<up.z0+.02||T_[2]>up.x1-.02||T_[3]>up.z1-.02))continue;
    let bad=0,sc=0;const all=[Math.min(q.rect[0],F[0]),Math.min(q.rect[1],F[1]),Math.max(q.rect[2],F[2]),Math.max(q.rect[3],F[3])];
    for(const o1 of b.ops){if(o1.ra!==r.i&&o1.rb!==r.i)continue;const w=o1.w/2,z=o1.ax?[o1.x-w-.15,o1.z-1.1,o1.x+w+.15,o1.z+1.1]:[o1.x-1.1,o1.z-w-.15,o1.x+1.1,o1.z+w+.15];if(o1.k=='win'){const z2=o1.ax?[o1.x-w,o1.z-.5,o1.x+w,o1.z+.5]:[o1.x-.5,o1.z-w,o1.x+.5,o1.z+w];if(ovl(z2,q.rect))sc+=3}else if(ovl(z,all)){bad=1;break}}
    if(bad)continue;const M=[];for(const f of b.fur){if(f.gone||FT[f.t].flat||!ovl(fr(f),all,-.04))continue;if(KEEP(f)&&cut<2){bad=1;break}M.push(f);sc+=cut?4:99}if(bad||M.length&&!cut)continue;
    sc+=({H:0,L:1,Y:1,M:2,N:2,K:3,D:3,B:4}[r.k]??3);C.push([sc+((c*7+o*13)%1)*.3,q,M])}}}
 C.sort((a,b)=>a[0]-b[0]);return C}
// 擺下去、確認每個房間還走得到；不行就還原
function setS(b,q,M,st){const col=Gd.solid((q.rect[0]+q.rect[2])/2,(q.rect[1]+q.rect[3])/2,(q.rect[2]-q.rect[0])/2,(q.rect[3]-q.rect[1])/2,{see:1,stair:1}),off=M.filter(f=>f.c);for(const f of off)Gd.unsolid(f.c);
 const ok=clearWay(b,st,1)!==false&&reach(b,q.ft,st);if(ok){for(const f of off)f.c=null;for(const f of M)rmFur(b,f);return col}
 Gd.unsolid(col);for(const f of off)f.c=Gd.solid(f.c.x,f.c.z,f.c.hw,f.c.hd,{f,see:f.c.see});return null}
// 從門口走不走得到某一點
function reach(b,p,st){const w=(b.x1-b.x0)*2,h=(b.z1-b.z0)*2,X=b.x0*2,Z=b.z0*2,f0=st||b.ops.find(o=>o.front)||b.ops.find(o=>o.ext&&o.k!='win');if(!f0)return true;const sx=Math.floor((st?st.x:f0.x-(f0.ax?0:f0.out*.7))*2)-X,sz=Math.floor((st?st.z:f0.z-(f0.ax?f0.out*.7:0))*2)-Z,tx=Math.floor(p.x*2)-X,tz=Math.floor(p.z*2)-Z,S=new Uint8Array(w*h),Q=[sz*w+sx];S[Q[0]]=1;while(Q.length){const c=Q.pop(),i=c%w,j=c/w|0;if(i===tx&&j===tz)return true;for(const[a,e]of[[1,0],[-1,0],[0,1],[0,-1]]){const u=i+a,v=j+e;if(u<0||v<0||u>=w||v>=h||S[v*w+u])continue;const g=(Z+v)*CW+X+u;if(Gd.base[g]||Gd.wn.has(g))continue;S[v*w+u]=1;Q.push(v*w+u)}}return false}

// ---- 找空的 z：每一欄往下疊
let sky=null;const place=(x0,x1,d,gap)=>{const a=Math.max(0,x0-3),e=Math.min(WW-1,x1+3);let z=0;for(let x=a;x<=e;x++)z=Math.max(z,sky[x]);if(z+d+4>FD)return null;for(let x=a;x<=e;x++)sky[x]=z+d+gap;return FZ+2+z};
export const top=()=>Math.max(...sky);
// 住家留給以後加蓋用的位置（7.1）
export const HOMEN=7,HOMEP=64;export let homeZ=FZ+2;
function carve(x0,z0,x1,z1){for(let z=z0*2;z<z1*2;z++){const o=z*CW;Gd.base.fill(0,o+x0*2,o+x1*2);Gd.see.fill(0,o+x0*2,o+x1*2)}}
// 蓋一層。keep 是樓梯口、電梯口，門窗家具都要避開
function floor(gb,k,plan,o){const w=o.w||gb.x1-gb.x0,d=o.d||gb.z1-gb.z0,x0=o.x0??gb.x0,g0=o.z0??gb.z0,z0=place(x0,x0+w,d,o.gap||16);if(z0==null)return null;const dz=z0-g0,id=gb.id+(k<0?'_b':'_'+k);carve(x0,z0,x0+w,z0+d);seed(hash(id)%99991+k*977);
 const keep=(o.keep||[]).map(r=>shift(r,dz)),b=building(plan,x0+w/2,z0+d/2,0,{id,fk:k,gb,keep,nb:1,nw:k<0,kind:o.kind||(gb.kind=='house'?'house':'public'),name:o.name||gb.name+'　'+fn(k),ext:gb.ext,col:gb.col,inn:gb.inn,trim:gb.trim,rcol:gb.rcol,roof:'flat',h:2.9});
 const f={id,k,b,gb,dz,y:k<0?BY:gb.h+(k-2)*FH+.07,x0:b.x0,z0:b.z0,x1:b.x1,z1:b.z1,lk:[]};b.fl=f;b.idx=6000+TN.flr.length;TN.flr.push(f);flMark(f);(gb.fls||(gb.fls=[])).push(f);return f}
// 接兩層。lo、up：null 是地面那一層
export function link(gb,lo,up,q,t='st'){const L={i:TN.lnk.length,t,gb,lo,up,q,a:{x:q.ft.x,z:q.ft.z+(lo?.dz||0)},b:{x:q.tp.x,z:q.tp.z+(up?.dz||0)}};TN.lnk.push(L);for(const f of[lo,up])if(f)f.lk.push(L);(gb.lk||(gb.lk=[])).push(L);
 const lb=lo?lo.b:gb,ub=up?up.b:gb,lr=shift(q.rect,lo?.dz||0),ur=shift(q.rect,up?.dz||0);(lb.sts||(lb.sts=[])).push({L,up:1,r:lr});(ub.sts||(ub.sts=[])).push({L,up:0,r:ur});if(t=='st'){(lb.chol||(lb.chol=[])).push(lr);(ub.hol||(ub.hol=[])).push(ur)}return L}
export const solidS=(q,dz)=>Gd.solid((q.rect[0]+q.rect[2])/2,(q.rect[1]+q.rect[3])/2+dz,(q.rect[2]-q.rect[0])/2,(q.rect[3]-q.rect[1])/2,{stair:1,see:0});
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0};
const KU=q=>[q.rect,q.lt],KL=q=>[q.rect,q.lf];

// ---- 民宅的二樓：走道包住樓梯口，兩邊隔房間
const SETS=['BTDB','DBTB','BDTB','TBDB'];
export function h2plan(w,d,q,x0,z0,n){const ax=q.ax,W=ax?w:d,D=ax?d:w,a=ax?q.rect[1]-z0:q.rect[0]-x0,e=ax?q.rect[3]-z0:q.rect[2]-x0;let s0=Math.max(0,Math.floor(a+.05)),s1=Math.min(D,Math.ceil(e-.05));while(s1-s0<3&&(s0>0||s1<D)){if(D-s1>=s0&&s1<D)s1++;else if(s0>0)s0--;else s1++}if(s0<3)s0=0;if(D-s1<3)s1=D;
 const g=Array.from({length:D},()=>Array(W).fill('H'));let m=n%4;const S=SETS[m];let i=0;const side=(r0,r1)=>{if(r1<=r0)return;const c=Math.max(1,Math.round(W/4.6));let last='';for(let k=0;k<c;k++){const u0=Math.round(W*k/c),u1=Math.round(W*(k+1)/c);let t=S[i++%4];if(t===last)t=S[i++%4];last=t;for(let r=r0;r<r1;r++)for(let u=u0;u<u1;u++)g[r][u]=t}};side(0,s0);side(s1,D);if(s0==0&&s1==D){/* 太窄，只放得下一間：當成閣樓起居室 */for(const r of g)r.fill('L')}
 if(ax)return g.map(r=>r.join(''));return Array.from({length:d},(_,z)=>Array.from({length:w},(_,x)=>g[x][z]).join(''))}
// 每一棟民宅有一半的機會。放不下樓梯的（很小的房子）就沒有
export const PH=.5;export const stats={n:0,ok:0,try:0};
function houses(){const L=TN.blds.filter(b=>b.kind=='house'&&!b.own&&!b.ad&&b.x1-b.x0>=7&&b.z1-b.z0>=6);stats.n=L.length;stats.ok=stats.try=0;
 for(const b of L){if((hash(b.id+'#'+TS)%1000)/1000>=PH)continue;stats.try++;let done=0;for(const[cut,L,W]of[[0,3,1.1],[1,3,1.1],[2,3,1.1],[0,2.4,.95],[1,2.4,.95],[2,2.4,.95],[2,2.1,.9]]){for(const[,q,M]of findS(b,{cut,L,W}).slice(0,16)){const c=setS(b,q,M,null);if(!c)continue;const w=b.x1-b.x0,d=b.z1-b.z0;PL.h2=h2plan(w,d,q,b.x0,b.z0,hash(b.id));const f=floor(b,2,'h2',{keep:KU(q),gap:14});if(!f){Gd.unsolid(c);break}
   const L_=link(b,null,f,q);solidS(q,f.dz);clearWay(f.b,L_.b);b.f2=1;done=1;stats.ok++;break}if(done)break}}}
// 大型建築：走道裡放樓梯
function big(b,plans,o={}){if(!b)return null;let q=null;for(const cut of[0,1,2]){for(const[,s,M]of findS(b,{cut,R:'H',walls:o.walls||'NS',L:3.2,W:1.15}).slice(0,24)){if(setS(b,s,M)){q=s;break}}if(q)break}if(!q)return null;
 const out=[];let lo=null,cur=q;for(let i=0;i<plans.length;i++){const k=i+2,nx=i+1<plans.length?mir(b,cur):null;const f=floor(b,k,plans[i],{keep:[...KU(cur),...(nx?KL(nx):[]),...(o.lift?[o.lift.rect,o.lift.fr]:[])],gap:30});if(!f)break;const l=link(b,lo,f,cur);solidS(cur,f.dz);if(nx)solidS(nx,f.dz);if(o.lift)liftAt(o.lift,f);clearWay(f.b,l.b);out.push(f);lo=f;cur=nx}return out}
// 下一座樓梯在走道的另一頭
const mir=(b,q)=>{const c=b.x0+b.x1;const r=q.rect;return mkS(q.ax,-q.d,c-(r[0]+r[2])/2,(r[1]+r[3])/2,q.L,q.W)};
// ---- 電梯：每一層同一個位置。rect 井、fr 門口
export const mkLift=(x,z,d)=>({x,z,d,rect:[x-1,z-1,x+1,z+1],fr:d=='E'?[x+1,z-1,x+2.3,z+1]:[x-1,z+1,x+1,z+2.3],ft:d=='E'?{x:x+1.5,z}:{x,z:z+1.5},fs:[]});
export function liftAt(l,f){const dz=f?f.dz:0;Gd.solid(l.x,l.z+dz,1,1,{stair:1,see:1});l.fs.push(f)}
function lift(b,x,z,d){const l=mkLift(x,z,d),R=[l.rect[0],l.rect[1],Math.max(l.rect[2],l.fr[2]),Math.max(l.rect[3],l.fr[3])];for(const f of[...b.fur])if(!FT[f.t].flat&&ovl(fr(f),R,-.03))rmFur(b,f);for(let i=b.ops.length-1;i>=0;i--){const o=b.ops[i];if(o.k=='win'&&ovl([o.x-.9,o.z-.9,o.x+.9,o.z+.9],l.rect,-.1)){o.cov=1}}liftAt(l,null);l.b=b;(TN.lifts||(TN.lifts=[])).push(l);b.lift=l;return l}

export function gen(){TN.rmf=[];TN.flr.length=0;TN.lnk.length=0;TN.lifts=[];for(const b of TN.blds){delete b.fls;delete b.lk;delete b.sts;delete b.chol;delete b.hol;delete b.lift}sky=new Int16Array(WW);{const o=FZ*2*CW;Gd.base.fill(255,o);Gd.see.fill(1,o)}
 {const h=TN.home,a=Math.max(0,Math.floor(h.cx)-31),e=Math.floor(h.cx)+31;for(let x=a;x<=e;x++)sky[x]=HOMEN*HOMEP}
 const B=p=>TN.blds.find(b=>b.plan==p);const lb=TN.lab,hs=B('hosp'),sc=B('school'),h8=B('hsch'),pl=B('police');
 if(lb){const l=lift(lb,lb.x0+1.16,lb.z0+28.2,'E');const F=big(lb,[2,3,4,5,6,7,8,9,10].map(k=>'lab'+k),{lift:l});if(F){lb.up=9;lb.st=2;for(const f of F){f.b.name='恆生生技大樓　'+LABN[f.k];f.b.lab=1;f.lab=1;if(f.k==6){const r=f.b.rooms.find(r=>r.k=='R');for(const o of f.b.ops)if(o.k=='door'&&(o.ra===r.i||o.rb===r.i)){o.sk6=1;o.max=o.hp=1e9;o.base=1e9;o.n=o.name='配電室的鐵門'}}}}}
 if(hs){const l=lift(hs,hs.x0+15,hs.z0+11.14,'S');const F=big(hs,['hosp2','hosp3'],{lift:l});if(F)hs.up=2}
 if(sc&&big(sc,['school2']))sc.up=1;if(h8)big(h8,['hsch2']);
 if(pl){if(big(pl,['police2'],{walls:'S'}))pl.up=1;/* 地下牢房：走道北牆的一扇鐵門 */let q=null;for(const cut of[0,1,2]){for(const[,s,M]of findS(pl,{cut,R:'H',walls:'N',L:1.5,W:1,one:1}).slice(0,24))if(setS(pl,door(s),M)){q=door(s);break}if(q)break}
  if(q){const f=floor(pl,-1,'policeb',{w:34,d:21,x0:Math.round(pl.cx)-17,z0:pl.z0+1,keep:KL(q),gap:30,name:'警察局　地下牢房'});if(f){const l=link(pl,null,f,q,'dr');solidS(q,f.dz);clearWay(f.b,l.b)}}}
 houses();for(const f of TN.flr)TN.all.push(f.b);for(const f of TN.flr)f.r={x0:f.b.x0,z0:f.b.z0,x1:f.b.x1,z1:f.b.z1}}
// 鐵門：門朝走道，站在門前面
const door=s=>{const r=s.rect,cx=(r[0]+r[2])/2,p={x:cx,z:r[3]+.55};return{...s,ft:p,tp:p,lf:[r[0],r[3],r[2],r[3]+1.2],lt:[r[0],r[3],r[2],r[3]+1.2]}};
