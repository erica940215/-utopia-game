// 7.1 我家的樓上：二樓、更高的樓層、頂樓、陽台、樓梯、電梯、滑索。牆面一格一格自己排
// 全部記在 S.hm（改建的同一張表），鑰匙都用 h. 開頭：
//   h.n = 一樓上面蓋了幾層（不含頂樓）　h.w.層.x或z.線.格 = 1 牆　2 門　3 窗　4 空的
//   h.b.層.x0.z0.x1.z1 = 陽台　h.s.層 = 從這一層往上的樓梯（字串）　h.e = 電梯　h.z.層.x或z.線.格 = 滑索
import {A,T,Batch,surf} from './assets.js';
import {X,cutMat} from './gfx.js';
import {G,rn} from './actors.js';
import {TN,Gd,CW,WW,FZ,wallUp,wallDown,opInit,flSet,flAt} from './town.js';
import {ST,bldAt,lift as lift_,settle} from './stream.js';
import {FH,mkS,link,solidS,mkLift,liftAt,h2plan,homeZ,fn} from './floors.js';
import {BUILD,FT} from './data.js';
import * as Fl from './flr.js';
import * as O from './ops.js';
export const MAXN=6,SP=64,W0=62;
const HM=()=>G.S.hm||(G.S.hm={});
const home=()=>TN.home;
export const org=()=>{const h=home();return[Math.max(0,Math.floor(h.cx)-31),Math.floor(h.cz)-31]};
export const n_=()=>G.S?.hm?.['h.n']||0;
export const on=()=>n_()>0;
export const roofK=()=>n_()+2;
let FLS=[],SOL=[],oldN=0;
export const floors=()=>FLS;
export const isRoof=f=>!!f?.roof;
export const mine=f=>!!f?.home;
// 人在自己家樓上的哪裡都算在家
export const inHome=(x,z)=>z>FZ-2&&!!flAt(x,z)?.home;

// ================= 讀設定 =================
// 格子：1 室內、2 陽台、3 頂樓
export function grid(k,H_=HM(),n=n_()){const[ox,oz]=org(),h=home(),g=new Uint8Array(W0*W0),roof=k===n+2;for(let z=0;z<W0;z++)for(let x=0;x<W0;x++)if(h.at(ox+x+.5,oz+z+.5)>=0)g[z*W0+x]=roof?3:1;if(k>1&&!roof)for(const key in H_)if(key.startsWith(`h.b.${k}.`)){const[,,,x0,z0,x1,z1]=key.split('.').map(Number);for(let z=z0;z<z1;z++)for(let x=x0;x<x1;x++){const i=(z-oz)*W0+x-ox;if(x>=ox&&x<ox+W0&&z>=oz&&z<oz+W0&&!g[i])g[i]=2}}return g}
const wkey=(k,ax,p,q)=>`h.w.${k}.${ax?'x':'z'}.${p}.${q}`;export{wkey};
// 這一格牆是什麼。外牆沒設定過就是牆，每四格一扇窗；室內沒設定過就是空的
export function edge(g,k,ax,p,q,H_=HM()){const[ox,oz]=org(),at=(x,z)=>{x-=ox;z-=oz;return x<0||z<0||x>=W0||z>=W0?0:g[z*W0+x]},a=ax?at(q,p-1):at(p-1,q),b=ax?at(q,p):at(p,q);if(a!==1&&b!==1)return{a,b,v:0};const v=H_[wkey(k,ax,p,q)];if(a===1&&b===1)return{a,b,v:v&&v<4?v:0,in:1};const h=home(),m=(((q-(ax?h.x0:h.z0))%4)+4)%4;return{a,b,ext:1,v:v||(m===2?3:1),def:!v}}
const pst=s=>{const[ax,d,c,o,L,W]=String(s).split(',').map(Number);return mkS(!!ax,d,c,o,L||3,W||1.1)};
export const stairQ=(k,H_=HM())=>H_['h.s.'+k]?pst(H_['h.s.'+k]):null;
export const liftQ=(H_=HM())=>{const v=H_['h.e'];if(!v)return null;const[x,z,d]=String(v).split(',');return mkLift(+x,+z,d)};
// 一堆格子切成幾個長方形
function rects(has,x0=0,z0=0,x1=W0,z1=W0){const u=new Uint8Array(W0*W0),o=[];for(let z=z0;z<z1;z++)for(let x=x0;x<x1;x++){if(u[z*W0+x]||!has(x,z))continue;let w=1;while(x+w<x1&&!u[z*W0+x+w]&&has(x+w,z))w++;let d=1;for(;z+d<z1;d++){let ok=1;for(let i=0;i<w;i++)if(u[(z+d)*W0+x+i]||!has(x+i,z+d)){ok=0;break}if(!ok)break}for(let b=0;b<d;b++)for(let a=0;a<w;a++)u[(z+b)*W0+x+a]=1;o.push([x,z,x+w,z+d])}return o}

// ================= 蓋起來、拆掉 =================
function down(){if(FLS.length&&TN.flr.includes(FLS[0])){for(const f of FLS){const b=f.b;for(const s of b.segs)wallDown(s);for(const o of b.ops){if(o.c)Gd.rmCol(o.c);for(const i of o.cells||[]){Gd.clrBrk(i,o);if(o.k=='win')Gd.wn.delete(i)}}ST.gone?.(b);TN.byId.delete(b.id);TN.all.splice(TN.all.indexOf(b),1);flSet(0,f.x0,f.z0,f.x1,f.z1);cells(f.z0,null)}for(const c of SOL)Gd.unsolid(c);TN.flr=TN.flr.filter(f=>!f.home);TN.lnk=TN.lnk.filter(L=>!L.home);TN.lifts=(TN.lifts||[]).filter(l=>!l.home)}
 SOL=[];FLS=[];const h=home();if(h){delete h.sts;delete h.chol;delete h.lk;delete h.lift;h.hf=null;h.box=null}Fl.nvClear()}
// 把某一層的地板挖出來（g 是 null 就全部填回去）。上面還擺著東西的格子不動
function cells(pz,g){const[ox]=org();for(let z=0;z<W0;z++)for(let x=0;x<W0;x++){const v=g?g[z*W0+x]:0;for(let b=0;b<2;b++)for(let a=0;a<2;a++){const i=((pz+z)*2+b)*CW+(ox+x)*2+a;Gd.base[i]=v&&!Gd.cb[i]?0:255;if(!Gd.cs[i])Gd.see[i]=v?0:1}}}
const rail=(ax,p,q,dz,n=1)=>{const c=ax?Gd.solid(q+n/2,p+dz,n/2,.07,{rail:1}):Gd.solid(p,q+n/2+dz,.07,n/2,{rail:1});SOL.push(c)};
function unit(k,n){const H_=HM(),h=home(),[ox,oz]=org(),roof=k===n+2,g=grid(k,H_,n),pz=homeZ+(k-2)*SP,dz=pz-oz,f={id:roof?'hfr':'hf'+k,k,home:1,roof,dz,y:h.h+(k-2)*FH+.07,x0:ox,z0:pz,x1:Math.min(WW,ox+W0),z1:pz+W0,gb:h,lk:[],g,ed:new Map()};
 let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(let z=0;z<W0;z++)for(let x=0;x<W0;x++)if(g[z*W0+x]){x0=Math.min(x0,ox+x);z0=Math.min(z0,pz+z);x1=Math.max(x1,ox+x+1);z1=Math.max(z1,pz+z+1)}
 const b=f.b={id:f.id,plan:'hfl',hu:1,x0,z0,x1,z1,cx:(x0+x1)/2,cz:(z0+z1)/2,rot:0,kind:'house',name:roof?'我家　頂樓':'我家　'+fn(k),ext:h.ext,col:h.col,roof:'flat',rcol:h.rcol,flat:true,h:2.9,rooms:[],segs:[],ops:[],fur:[],lights:[],own:true,shop:null,trim:h.trim,inn:h.inn,sign:null,fk:k,gb:h,keep:[],fl:f,idx:7000+k,sv:(h.sv||0)+1000*(++VSN)};
 // 房間：沒有牆隔開的都算同一間
 const rid=new Int16Array(W0*W0).fill(-1),E=(ax,p,q)=>{const key=(ax?1:0)+'.'+p+'.'+q;let e=f.ed.get(key);if(!e)f.ed.set(key,e=edge(g,k,ax,p,q,H_));return e};
 if(!roof)for(let i=0;i<W0*W0;i++){if(g[i]!==1||rid[i]>=0)continue;const r=b.rooms.length,Q=[i];rid[i]=r;let a0=1e9,c0=1e9,a1=-1,c1=-1;while(Q.length){const c=Q.pop(),x=c%W0,z=c/W0|0;a0=Math.min(a0,x);a1=Math.max(a1,x+1);c0=Math.min(c0,z);c1=Math.max(c1,z+1);const go=(u,v,e)=>{if(u<0||v<0||u>=W0||v>=W0)return;const j=v*W0+u;if(g[j]===1&&rid[j]<0&&!E(...e).v){rid[j]=r;Q.push(j)}};go(x+1,z,[false,ox+x+1,oz+z]);go(x-1,z,[false,ox+x,oz+z]);go(x,z+1,[true,oz+z+1,ox+x]);go(x,z-1,[true,oz+z,ox+x])}
  const rc=rects((x,z)=>rid[z*W0+x]===r,a0,c0,a1,c1).map(q=>[ox+q[0],pz+q[1],ox+q[2],pz+q[3]]);b.rooms.push({k:'A',i:r,x0:ox+a0,z0:pz+c0,x1:ox+a1,z1:pz+c1,b,rc});
  let m=0;for(const[x0,z0,x1,z1]of rc){const w=x1-x0,d=z1-z0;if(w*d<4&&rc.length>1)continue;const c=Math.max(1,Math.round(w*d/24)),l=w>d;for(let t=0;t<c;t++)b.lights.push({x:l?x0+w*(t+.5)/c:(x0+x1)/2,z:l?(z0+z1)/2:z0+d*(t+.5)/c,y:2.3,r:9,i:13,c:0xffcf98,room:r,n:m++})}}
 const R=(x,z)=>x<0||z<0||x>=W0||z>=W0?-1:rid[z*W0+x];
 b.at=(x,z)=>{const u=Math.floor(x)-ox,v=Math.floor(z)-pz;return u<0||v<0||u>=W0||v>=W0?-1:rid[v*W0+u]};b.roomAt=(x,z)=>{const r=b.at(x,z);return r<0?null:b.rooms[r]};f.cell=(x,z)=>{const u=Math.floor(x)-ox,v=Math.floor(z)-pz;return u<0||v<0||u>=W0||v>=W0?0:g[v*W0+u]};
 cells(pz,g);flSet(TN.flr.length+1,f.x0,f.z0,f.x1,f.z1);TN.flr.push(f);FLS.push(f);TN.byId.set(b.id,b);TN.all.push(b);
 // 牆
 f.rails=[];for(const ax of[true,false])for(let p=0;p<=W0;p++){let s=null;const end=()=>{if(s){b.segs.push(s);s=null}};for(let q=0;q<W0;q++){const wp=(ax?oz:ox)+p,wq=(ax?ox:oz)+q,e=E(ax,wp,wq),a=e.a,c=e.b;
   if((a>1)!==(c>1)&&(a===0||c===0)||e.ext&&e.v===4&&(a===0||c===0)){const l=f.rails.at(-1);if(l&&l.ax===ax&&l.p===wp&&l.q1===wq&&l.out===(a===0?-1:1))l.q1++;else f.rails.push({ax,p:wp,q0:wq,q1:wq+1,out:a===0?-1:1})}
   if(!(e.v>0&&e.v<4)){end();continue}const ra=ax?R(q,p-1):R(p-1,q),rb=ax?R(q,p):R(p,q),pp=ax?wp+dz:wp,qq=ax?wq:wq+dz;if(!s||s.a!==ra||s.b!==rb){end();s={ax,p:pp,q0:qq,q1:qq+1,a:ra,b:rb,ext:ra<0||rb<0,out:ra<0?-1:1,ops:[]}}else s.q1=qq+1;
   if(e.v>1){const o={id:`${b.id}.h${ax?'x':'z'}${wp}_${wq}`,b,k:e.v===2?'door':'win',m:e.v===2?(s.ext?'door5':'door'):undefined,n:e.v===2?(s.ext?'陽台門':'房門'):undefined,w:1,at:qq+.5,ax,x:ax?qq+.5:pp,z:ax?pp:qq+.5,ext:s.ext,ra,rb,out:s.out};s.ops.push(o);b.ops.push(o)}}end()}
 for(const s of b.segs)wallUp(s);for(const o of b.ops){opInit(o);o.base=o.max;o.fl=1;o.shk=0;o.pi=o.pi2=o.pc=null;o.pb=[];st(o)}for(const r of f.rails)rail(r.ax,r.p,r.q0,dz,r.q1-r.q0);
 // 滑索
 f.zip=[];for(const key in H_)if(key.startsWith(`h.z.${k}.`)){const[,,,a,p,q]=key.split('.'),ax=a=='x',e=E(ax,+p,+q);if(!(e.a===0||e.b===0)||e.a===e.b)continue;const out=e.a===0?-1:1;f.zip.push({ax,out,key,k,x:ax?+q+.5:+p,z:(ax?+p:+q+.5)+dz,gx:ax?+q+.5:+p,gz:ax?+p:+q+.5,b})}
 return f}
let VSN=0;
const st=o=>{const e=G.S.ops[o.id];o.lvl=e?e[1]:0;o.open=!!e?.[2];o.lock=!!e?.[3];o.curt=!!e?.[4];o.glass=e?!!e[5]:o.k=='win';o.gone=!!e?.[6];o.hp=e?e[0]:O.omax(o)};
function up(){const n=n_();oldN=n;if(!n||!home())return;const h=home(),H_=HM();for(let k=2;k<=n+2;k++)unit(k,n);
 for(let k=1;k<=n+1;k++){const q=stairQ(k);if(!q)continue;const lo=k===1?null:FLS[k-2],hi=FLS[k-1];if(!fits(k,q,true))continue;const L=link(h,lo,hi,q);L.home=1;L.i=900+k;const c=(f)=>SOL.push(Gd.solid((q.rect[0]+q.rect[2])/2,(q.rect[1]+q.rect[3])/2+(f?.dz||0),(q.rect[2]-q.rect[0])/2,(q.rect[3]-q.rect[1])/2,{see:f===lo?1:0,stair:1}));c(lo);c(hi)}
 const l=liftQ();if(l&&fitL(l,true)){l.home=1;for(const f of[null,...FLS]){const dz=f?f.dz:0;SOL.push(Gd.solid(l.x,l.z+dz,1,1,{stair:1,see:1}));l.fs.push(f)}l.b=h;h.lift=l;(TN.lifts||(TN.lifts=[])).push(l)}
 h.hf=FLS;h.sv=(h.sv||0)+1}
// 腳下都是地板、中間沒有隔牆
const gAt=(k,x,z,n)=>{if(k===1)return home().at(x,z)>=0?1:0;const[ox,oz]=org();x=Math.floor(x)-ox;z=Math.floor(z)-oz;return x<0||z<0||x>=W0||z>=W0?0:grid_(k,n)[z*W0+x]};
let GC=null;const grid_=(k,n)=>{const sg=k+'|'+n+'|'+JSON.stringify(Object.keys(HM()).filter(q=>q.startsWith('h.b.')))+(home().sv||0);if(!GC||GC.size>20)GC=new Map();let g=GC.get(sg);if(!g)GC.set(sg,g=grid(k,HM(),n));return g};
const floorAll=(k,r,n)=>{for(let x=r[0]+.05;x<r[2];x+=.45)for(let z=r[1]+.05;z<r[3];z+=.45)if(!gAt(k,x,z,n))return false;return!!(gAt(k,r[0]+.05,r[1]+.05,n)&&gAt(k,r[2]-.05,r[3]-.05,n)&&gAt(k,r[2]-.05,r[1]+.05,n)&&gAt(k,r[0]+.05,r[3]-.05,n))};
const uni=(a,b)=>[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[2],b[2]),Math.max(a[3],b[3])],ov=(a,b,m=0)=>a[0]<b[2]+m&&a[2]>b[0]-m&&a[1]<b[3]+m&&a[3]>b[1]-m;
const fits=(k,q)=>floorAll(k,uni(q.rect,q.lf),n_())&&floorAll(k+1,uni(q.rect,q.lt),n_());
const fitL=l=>{for(let k=1;k<=n_()+2;k++)if(!floorAll(k,uni(l.rect,l.fr),n_()))return false;return true};
// 這一塊在某一層有沒有被擋住。ig：自己原本的位置不算
function busyAt(k,r,ig){const f=k===1?null:FLS[k-2],dz=f?f.dz:0;if(k>1&&!f)return'';const R=[r[0],r[1]+dz,r[2],r[3]+dz],cx=(R[0]+R[2])/2,cz=(R[1]+R[3])/2;let w='';Gd.near(cx,cz,Math.max(R[2]-R[0],R[3]-R[1])/2+.1,c=>{if(c.off||c.p||ig?.(c)||!ov([c.x-c.hw,c.z-c.hd,c.x+c.hw,c.z+c.hd],R,-.05))return;w=c.stair?'和別的樓梯或電梯撞在一起':c.rail?'卡到欄杆':c.w||c.op?'中間有牆或門窗':'有東西擋住，先搬開';return true});if(w)return w;
 const b=f?f.b:home();for(const o of b.ops){if(o.k=='win')continue;const q=o.w/2,z=o.ax?[o.x-q-.05,o.z-1,o.x+q+.05,o.z+1]:[o.x-1,o.z-q-.05,o.x+1,o.z+q+.05];if(ov(z,R))return'會擋到門'}
 if(!G.B?.length)for(const e of G.S.build||[]){const d=e.t=='fur'?O.furSpec(e.ft):BUILD[e.t];if(!d?.s||d.flat)continue;const[hw,hd]=O.size(d,e.r||0);if(ov([e.x-hw,e.z-hd,e.x+hw,e.z+hd],R,-.05))return'有東西擋住，先搬開'}return''}
export function okStair(k,q){if(!floorAll(k,uni(q.rect,q.lf),n_()))return'樓下的地板不夠大';if(!floorAll(k+1,uni(q.rect,q.lt),n_()))return'樓上的地板不夠大';const me=stairQ(k),ig=c=>c.stair&&me&&Math.abs(c.x-(me.rect[0]+me.rect[2])/2)<.01&&Math.abs(c.z-(c.z>FZ-2?flAt(c.x,c.z)?.dz||0:0)-(me.rect[1]+me.rect[3])/2)<.01;const a=busyAt(k,uni(q.rect,q.lf),ig);if(a)return(k===1?'一樓':fn(k))+a;const b=busyAt(k+1,uni(q.rect,q.lt),ig);if(b)return(k===n_()+1?'頂樓':fn(k+1))+b;/* 上下兩座的出入口不能互相壓到 */for(const d of[-1,1]){const o=stairQ(k+d);if(o&&ov(d<0?uni(o.rect,o.lt):uni(o.rect,o.lf),d<0?uni(q.rect,q.lf):uni(q.rect,q.lt),-.02))return'和別層的樓梯口撞在一起'}return''}
export function okLift(l){for(let k=1;k<=n_()+2;k++){const r=uni(l.rect,l.fr);if(!floorAll(k,r,n_()))return(k===n_()+2?'頂樓':fn(k))+'的地板不夠大';const me=liftQ(),w=busyAt(k,r,c=>c.stair&&me&&Math.abs(c.x-me.x)<.01&&c.hw===1);if(w)return(k===n_()+2?'頂樓':fn(k))+w}return''}
// 自己找一個放得下的位置：靠著牆、先找走道和客廳
const gR=(k,x,z)=>{if(k===1)return home().at(x,z);const f=FLS[k-2];return f?f.b.at(x,z+f.dz):-1};
export function findStair(k,LW=[[3,1.1],[2.6,1]]){const h=home(),SC={H:0,L:1,Y:1,A:1,K:3,D:3,B:4,S:4,O:4,G:6,T:9},C=[];for(const[L,W]of LW){for(let x=h.x0;x<=h.x1;x++)for(let z=h.z0;z<=h.z1;z++)for(const ax of[true,false])for(const s of[1,-1]){const p=ax?z:x,o=p+s*(.13+W/2);for(const d of[1,-1]){const q=mkS(ax,d,(ax?x:z)+.25,o,L,W),m=[(q.rect[0]+q.rect[2])/2,(q.rect[1]+q.rect[3])/2];if(!gAt(k,...m,n_()))continue;/* 背後要有牆 */let bk=0;if(k===1){const u=ax?[m[0],p-s*.5]:[p-s*.5,m[1]],r0=h.at(...m),r1=h.at(...u);bk=r0!==r1}else{const f=FLS[k-2];bk=f?f.b.at(m[0],m[1]+f.dz)!==f.b.at(ax?m[0]:p-s*.5,(ax?p-s*.5:m[1])+f.dz):1}/* 沒有靠牆的位置排後面，離牆越遠越後面 */let pn=0;if(!bk){const r0=gR(k,...m);pn=12;for(let j=1;j<6;j++){const a=ax?[m[0],m[1]+j]:[m[0]+j,m[1]],b=ax?[m[0],m[1]-j]:[m[0]-j,m[1]];if(gR(k,...a)!==r0||gR(k,...b)!==r0)break;pn+=2}}const rk=k===1?h.roomAt?.(...m)?.k||h.rooms[h.at(...m)]?.k:'A';C.push([(SC[rk]??5)+pn+((x*7+z*13+d)%11)*.02,q,[ax?1:0,d,+((ax?x:z)+.25).toFixed(2),+o.toFixed(3),L,W].join()])}}C.sort((a,b)=>a[0]-b[0]);for(const[,q,s]of C)if(!okStair(k,q))return s;C.length=0}return null}

// ================= 第一次：二樓、頂樓、樓梯 =================
function first(){const H_=HM();if(H_['h.n']!=null||G.S.hfx)return;G.S.hfx=1;H_['h.n']=1;const s=findStair(1);if(!s){H_['h.n']=1;down();up();G.S.hfx=2;return}H_['h.s.1']=s;part(pst(s));down();up();const t=findStair(2);if(t){H_['h.s.2']=t;down();up()}else G.S.hfx=3}
// 二樓一開始隔成走道和幾間房
function part(q){const h=home(),H_=HM(),w=h.x1-h.x0,d=h.z1-h.z0;let g;try{g=h2plan(w,d,q,h.x0,h.z0,1)}catch(e){return}const at=(x,z)=>x<0||z<0||x>=w||z>=d||h.at(h.x0+x+.5,h.z0+z+.5)<0?' ':g[z][x],E=[];for(let z=0;z<=d;z++)for(let x=0;x<w;x++){const a=at(x,z-1),b=at(x,z);if(a!==b&&a!==' '&&b!==' ')E.push([true,h.z0+z,h.x0+x,a,b])}for(let x=0;x<=w;x++)for(let z=0;z<d;z++){const a=at(x-1,z),b=at(x,z);if(a!==b&&a!==' '&&b!==' ')E.push([false,h.x0+x,h.z0+z,a,b])}
 const R=uni(uni(q.rect,q.lt),q.lf),runs=new Map();for(const e of E){H_[wkey(2,...e.slice(0,3))]=1;if((e[3]==='H')===(e[4]==='H'))continue;const k=e[0]+'.'+e[1]+'.'+e[3]+e[4];let L=runs.get(k);if(!L)runs.set(k,L=[]);const l=L.at(-1);if(l&&l.at(-1)[2]===e[2]-1)l.push(e);else L.push([e])}
 for(const L of runs.values())for(const r of L){const ok=r.filter(([ax,p,c])=>!ov(ax?[c-.1,p-1.1,c+1.1,p+1.1]:[p-1.1,c-.1,p+1.1,c+1.1],R)),e=ok[ok.length>>1];if(e)H_[wkey(2,...e.slice(0,3))]=2}}

// 舊的存檔第一次打開：告訴他家裡多了樓上；找不到地方放樓梯的也要說
const news=()=>{const S=G.S,v=S.hfx;if(v===4||!S.day||S.day<2&&v===1)return;S.hfx=4;setTimeout(()=>{if(G.S!==S||G.title)return;G.say(v===2?'你家加蓋了二樓和頂樓，可是一樓沒有地方放樓梯。到「製作」的「改建」打開「房屋結構」，自己選一個位置':v===3?'你家現在有二樓和頂樓了。往頂樓的樓梯還沒有位置，到「製作」的「改建」打開「房屋結構」放一座':'你家現在有二樓和頂樓了。到「製作」的「改建」打開「房屋結構」，可以改牆、加蓋樓層')},4200)};
export function load(){if(FLS.length&&!TN.flr.includes(FLS[0])){FLS=[];SOL=[]}down();GC=null;if(!home())return;if(G.auth!==false)first();if(!FLS.length)up();if(G.auth!==false)news()}
// 改了設定：全部重蓋。加減樓層時，頂樓的東西跟著搬
G.hooks.hf=()=>{const o=oldN,n=n_(),P=G.P;lift_(home());if(o&&n!==o){const a=homeZ+o*SP,dz=(n-o)*SP,in_=z=>z>=a&&z<a+W0,L=G.B.filter(b=>in_(b.z));for(const b of L){O.rmBuild(b);b.z+=dz;b.c=null;b.cl=null;b.lp=null;b._mv=1}for(const d of G.S.drops)if(in_(d.z)){d.z+=dz;if(d.m)d.m.position.z+=dz;if(d.g)d.g.position.z+=dz}if(P&&in_(P.z))P.z+=dz;for(const z of G.Z)if(in_(z.z))z.z+=dz;down();GC=null;up();for(const b of L){delete b._mv;G.S.build.push(b);O.spawnBuild(b)}}else{down();GC=null;up()}
 for(const f of FLS)for(const o1 of f.b.ops)O.syncOp(o1,false);
 // 地板縮小了：懸空的東西和人挪到樓梯口
 const hd=FLS[0]?.lk[0];for(const b of[...G.B]){const f=b.z>FZ-2?flAt(b.x,b.z):null;if(f?.home&&!f.cell(b.x,b.z)||b.z>FZ-2&&!f&&b.z<homeZ+8*SP&&Math.abs(b.x-home().cx)<32){const[x,z]=free(FLS[0],hd);O.rmBuild(b);b.x=x;b.z=z;b.c=b.cl=b.lp=null;G.S.build.push(b);O.spawnBuild(b)}}
 settle(home());ST.lc=null;if(P&&P.z>FZ-2){const f=flAt(P.x,P.z);if(f?.home&&(!f.cell(P.x,P.z)||Gd.blocked(P.x,P.z))||!f){const[x,z]=f?free(f,f.lk[0]):[home().cx,home().z1+2];P.x=x;P.z=z}Fl.relayer()}G.navT=0;G.ltT=0;G.hooks.mapd?.()};
const free=(f,L)=>{if(!f)return[home().cx,home().z1+2];const c=L?(L.up===f?L.b:L.a):{x:f.b.cx,z:f.b.cz};for(let r=0;r<20;r+=.5)for(let a=0;a<6.2;a+=.6){const x=c.x+Math.sin(a)*r,z=c.z+Math.cos(a)*r;if(f.cell(x,z)&&!Gd.blocked(x,z)&&!Gd.blocked(x+.3,z)&&!Gd.blocked(x-.3,z)&&!Gd.blocked(x,z+.3)&&!Gd.blocked(x,z-.3))return[x,z]}return[c.x,c.z]};
// 拆掉最上面那一層之前，上面不能有東西
export const emptyK=k=>{const a=homeZ+(k-2)*SP;return!G.B.some(b=>b.z>=a&&b.z<a+W0)&&!G.S.drops.some(d=>d.z>=a&&d.z<a+W0)};

// ================= 畫 =================
const mt=()=>({slab:cutMat('concrete',{color:0xa8a59a}),rail:cutMat('#3c4043',{roughness:.4,metalness:.7}),par:cutMat(home().ext,{color:home().col}),tile:surf('tile2',{color:0xa8a8a0}),wood:cutMat('wood',{color:0xa88a64}),deck:surf('wood',{color:0xb09878}),cab:cutMat('#2a2d30',{roughness:.5,metalness:.6})});
const e0=ST.extra;ST.extra=(b,B,G_)=>{e0?.(b,B,G_);if(b.hu)ex(b,B,G_)};
function ex(b,B,G_){const f=b.fl,M=mt(),pz=f.z0;if(!b.box)b.box=[];const op=(x,z)=>f.g[z*W0+x]>1,hol=b.hol||[];
 for(const[x0,z0,x1,z1]of rects(op)){const L=cut([[f.x0+x0,pz+z0,f.x0+x1,pz+z1]],hol);for(const[a,c,d,e]of L){B.plane(f.roof?M.tile:M.deck,d-a,e-c,(a+d)/2,.046,(c+e)/2,f.roof?2:1.6);if(!f.roof)B.box(M.slab,d-a+.02,.16,e-c+.02,(a+d)/2,-.06,(c+e)/2,0,2)}}
 // 欄杆：頂樓是矮牆，陽台和開口是鐵欄杆
 for(const r of f.rails){const l=r.q1-r.q0,c=(r.q0+r.q1)/2+(r.ax?0:f.dz),p=r.ax?r.p+f.dz:r.p,bx=(m,len,h,t,y,o=0,u=0)=>B.box(m,r.ax?len:t,h,r.ax?t:len,r.ax?c+u:p+o,y,r.ax?p+o:c+u,0,2.2);if(f.roof){bx(M.par,l+.2,.95,.2,.4,r.out*.02);bx(M.slab,l+.28,.08,.3,.91,r.out*.02)}else{const o=-r.out*.06;for(const y of[.32,.62,1])bx(M.rail,l,y===1?.05:.03,y===1?.06:.03,y,o);for(let i=0;i<=l*2;i++)bx(M.rail,.03,1,.03,.5,o,-l/2+i/2)}b.box.push([r.ax?c:p,r.ax?p:c,r.ax?l/2:.12,r.ax?.12:l/2,1])}
 for(const z of f.zip){const o=-z.out*.22,px=z.ax?z.x:z.x+o,qz=z.ax?z.z+o:z.z;B.box(M.cab,.1,2.1,.1,px,1.05,qz,0,2);B.box(M.cab,z.ax?.5:.08,.08,z.ax?.08:.5,px,2.1,qz,0,2);B.box(cutMat('#c8502a',{roughness:.5}),.14,.2,.14,px,1.95,qz,0,2)}}
const cut=(L,H)=>{for(const p of H){const o=[];for(const[a,c,d,e]of L){if(p[0]>=d||p[2]<=a||p[1]>=e||p[3]<=c){o.push([a,c,d,e]);continue}const t=Math.max(c,p[1]),q=Math.min(e,p[3]);if(t>c)o.push([a,c,d,t]);if(q<e)o.push([a,q,d,e]);if(p[0]>a)o.push([a,t,p[0],q]);if(p[2]<d)o.push([p[2],t,d,q])}L=o}return L};
// 從地面（或更高的樓層）看到的樣子：把每一層的外殼搬到真正的高度
function* face(L,R){const M=mt(),B=new Batch(),gl=cutMat('#33454c',{roughness:.12,metalness:.25,envMapIntensity:1.5});for(const f of L){const q=yield* ST.shellS(f.b),g=q.g;delete g.updateMatrixWorld;g.position.set(0,f.y,-f.dz);R.add(g);for(const o of f.b.ops){if(!o.ext||o.gone||o.k=='win'&&!o.glass)continue;const x=o.x,z=o.z-f.dz;if(o.k=='win')B.box(gl,o.ax?o.w:.03,1.15,o.ax?.03:o.w,x,f.y+1.45,z);else if(!o.open)B.box(M.wood,o.ax?o.w-.06:.06,2.08,o.ax?.06:o.w-.06,x,f.y+1.05,z)}
  for(const z of f.zip){const t=zipTo(z);if(!t)continue;const y0=f.y+2,y1=.9,n=10;for(let i=0;i<n;i++){const u=i/n,v=(i+1)/n,P_=w=>[z.gx+(t.x-z.gx)*w,y0+(y1-y0)*w-Math.sin(w*Math.PI)*.35,z.gz+(t.z-z.gz)*w],a=P_(u),b=P_(v),dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dy,dz),c=new T.Mesh(CG(),M.cab);c.scale.set(1,l,1);c.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);c.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(dx/l,dy/l,dz/l));R.add(c)}B.box(M.cab,.12,1.1,.12,t.x,.55,t.z,0,2)}}
 if(B.p.length){const g=yield* B.job(200);g.traverse(o=>{if(o.isMesh)o.castShadow=true});R.add(g)}}
G.hooks.hfb=f=>below(f);
let cg=null;const CG=()=>cg||(cg=new T.CylinderGeometry(.018,.018,1,5));
ST.hroof=function*(b,R){yield* face(b.hf,R)};
// 站在高處往下看：腳下幾層的外牆
export function below(f){const R=new T.Group(),j=face(FLS.filter(q=>q.k<f.k),R);while(!j.next().done);return R}

// ================= 滑索、翻欄杆 =================
export function zipTo(z){const nx=z.ax?0:z.out,nz=z.ax?z.out:0;for(const d of[9,8,10,7,6,11,5])for(const s of[0,1,-1,2,-2,3,-3]){const x=z.gx+nx*d+(z.ax?s:0),y=z.gz+nz*d+(z.ax?0:s);if([[0,0],[.3,0],[-.3,0],[0,.3],[0,-.3]].every(([a,b])=>!Gd.blocked(x+a,y+b))&&!bldAt(x,y))return{x,z:y}}return null}
// 站在欄杆旁邊：可以跳下去、滑下去
export function acts(add){const f=G.fl,P=G.P;if(!f?.home||P.tr||P.car)return;for(const z of f.zip){const d=Math.hypot(P.x-z.x,P.z-z.z);if(d<1.7)add(d*.4,z.x,z.z,-.3,()=>({x:z.x,z:z.z,y:1.9,n:'滑索',acts:[{n:'滑下去',do:()=>Fl.zip(z,zipTo(z)),off:zipTo(z)?G.carry?'手上搬著東西':null:'下面被擋住了'}]}))}
 if(!f.cell(P.x,P.z)||f.cell(P.x,P.z)<2&&!f.rails.length)return;let b=null,bd=.95;for(const r of f.rails){const p=r.ax?r.p+f.dz:r.p,a=r.ax?P.x:P.z-f.dz,d=Math.abs((r.ax?P.z:P.x)-p);if(a>r.q0&&a<r.q1&&d<bd){bd=d;b=[r,p]}}if(!b)return;const[r,p]=b,x=r.ax?P.x:p,z=r.ax?p:P.z;add(.9+bd,x,z,.2,()=>({x,z,y:1,n:'欄杆',acts:[{n:`翻過去跳下樓（${f.k} 樓高：${Fl.fallT(f.k)}）`,do:()=>Fl.askJump({x,z,ax:r.ax,out:r.out,b:f.b,w:1,at:0})}]}))}
// 站在陽台、頂樓、或沒有牆的地方：可以往下看、往下開槍
export const openAt=(x,z)=>{const f=z>FZ-2?flAt(x,z):null;return f?.home&&f.cell(x,z)>1?f:null};
