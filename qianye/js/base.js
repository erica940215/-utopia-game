// 地下室：少數房子有，老兵的家一定有。房間和下水道在同一層（z 加上 UZ），但互相不通。
// 有兩條路：屋裡的地板門（爬梯），還有屋外往下的車道（鐵捲門，車子開得進去）
import {A,T,Batch,surf,prop} from './assets.js';
import {X,cutMat,cutProp,camShift,fx,puff,isPhone,calm} from './gfx.js';
import {G,rn,pick,clamp,people,minD,late,gain,PX} from './actors.js';
import {Field} from './nav.js';
import {TN,Gd,W,H,UZ,P as BP,addFur} from './town.js';
import {ST,innerJob,gmat} from './stream.js';
import {FT,BUILD} from './data.js';
import {mats,relayer,soft,cell,setCell} from './sewer.js';
import * as O from './ops.js';
import * as g from './game.js';
import * as C from './cars.js';
import * as Cu from './cure.js';
import * as Hs from './stash.js';
import * as Wt from './water.js';
import * as Bs from './boss.js';
import {aoKit} from './mood.js';
import {tell,RX} from './bus.js';
import {sfx,ear} from './sfx.js';
const HP=Math.PI/2;
const say=(t,b)=>G.say(t,b);
// 車道：長 7 公尺、寬 4 公尺、往下 2.4 公尺
export const RL=7,DP=2.4;const EA=1.1,SL=DP/(RL-EA);
export const dep=u=>u<=0?0:u>=RL?DP:u<EA?SL*u*u/(2*EA):u>RL-EA?DP-SL*(RL-u)**2/(2*EA):SL*(u-EA/2);
export const BM=[];let home=null;export const hb=()=>home;
let sd=1;const rnd=()=>{sd=(sd*16807)%2147483647;return(sd-1)/2147483646},rr=(a,b)=>a+rnd()*(b-a),ri=(a,b)=>Math.floor(rr(a,b+1)),rp=a=>a[Math.floor(rnd()*a.length)];

// ================= 規劃：哪些房子有、多大、門開在哪 =================
// 用「車道座標」描述：u 從車道頂端往裡走幾公尺，v 往房子那一側幾公尺
const box=(m,u0,v0,u1,v1)=>{const x0=m.rx+m.hx*v0,x1=m.rx+m.hx*v1,z0=m.zt+m.dz*u0,z1=m.zt+m.dz*u1;return[Math.min(x0,x1),Math.min(z0,z1),Math.max(x0,x1),Math.max(z0,z1)]};
export const inR=(L,x,z,p=0)=>L.some(r=>x>=r[0]-p&&x<r[2]+p&&z>=r[1]-p&&z<r[3]+p);
export const inPit=(m,x,z,p=0)=>x>m.pit[0]-p&&x<m.pit[2]+p&&z>m.pit[1]-p&&z<m.pit[3]+p;
// 房間的樣子：第一個一定是停車的大間，接在門後面
const PLAN={A:[[7,-2,15,8]],B:[[7,-2,14,6],[2,3,7,9]],C:[[7,-2,15,5],[7,6,13,11],[9,5,11,6]],D:[[7,-2,14,9],[3,4,7,9]]};
const KIND=[['work','B'],['wine','C'],['prep','C'],['laun','B'],['work','A'],['nest','A'],['grow','C'],['game','D'],['prep','B'],['wine','D'],['junk','A'],['nest','D']];
export const KN={home:'老兵的地下室',work:'工作間',wine:'酒窖',prep:'避難所',laun:'鍋爐間',nest:'封住的地下室',grow:'種植室',game:'遊戲室',junk:'儲藏室'};
export function plan(cell,put){BM.length=0;RQ=null;for(const v of VW.values())v.g?.removeFromParent();VW.clear();job=null;cur=null;sd=60427;TN.pits=[];TN.bms=[];
 const mk=(b,o,rects)=>{const m={i:BM.length,b,own:!!b.own,...o};m.rects=rects.map(r=>box(m,...r));m.pit=box(m,0,-2,RL,2);m.zd=m.zt+m.dz*RL;return m};
 const clear=(m,road)=>{for(const r of[...m.rects,box(m,-3,-2,RL,2)])for(let z=r[1]-1;z<=r[3];z++)for(let x=r[0]-1;x<=r[2];x++)if(x<3||z<3||x>W-4||z>H-4||cell(x,z))return false;return true};
 const add=m=>{for(const r of m.rects)put(r[0],r[1],r[2],r[3],5);const e=box(m,-3,-2,RL,2);put(e[0],e[1],e[2],e[3],6);TN.pits.push(m.pit);BM.push(m);return m};
 {const b=TN.home;home=add(mk(b,{k:'home',rx:b.x1+3,zt:b.z1-6,dz:-1,hx:-1,d0:0},[[7,-3,16,14],[-2,3,7,12]]));home.hat={x:Math.floor(b.cx/BP)*BP+36.5,z:Math.floor(b.cz/BP)*BP+30.5,s:1,ax:1}}
 const stash=Hs.dbg().C,L=[];
 for(const b of TN.blds){if(b.kind!='house'||b.own||b.name!='民宅'||b.rot%2||b.ops.some(o=>o.gar))continue;
  for(const s of[1,-1]){const wx=s>0?b.x1+2.6:b.x0-2.6,fr=b.rot?b.z0:b.z1,pd=TN.pads.find(p=>p.m=='concrete'&&Math.abs(p.x-wx)<.15&&p.w<3.5&&Math.abs(p.z-fr)<p.d/2+2);if(!pd)continue;
   const o={rx:s>0?b.x1+3:b.x0-3,zt:b.rot?b.z0-1:b.z1+1,dz:b.rot?1:-1,hx:-s,pd};const m=mk(b,o,[[7,-2,15,9]]),p=box(m,-1.6,-2.2,RL+.5,2.2);
   // 車道底下和頂端前面，不能有別的東西
   if(stash.some(c=>c.x>p[0]-1&&c.x<p[2]+1&&c.z>p[1]-1&&c.z<p[3]+1)||Wt.lakeAt(m.rx,(p[1]+p[3])/2,7)||Bs.inPl(m.rx,m.zt))continue;let bad=false;Gd.near((p[0]+p[2])/2,(p[1]+p[3])/2,4.6,c=>{if(c.x+c.hw<=p[0]||c.x-c.hw>=p[2]||c.z+c.hd<=p[1]||c.z-c.hd>=p[3])return;if(c.w||c.op||c.fence)bad=true});
   if(bad||TN.blds.some(q=>q!==b&&q.x0<p[2]&&q.x1>p[0]&&q.z0<p[3]&&q.z1>p[1])||TN.props.some(q=>!q.hid&&(q.it||q.wild)&&q.x>p[0]&&q.x<p[2]&&q.z>p[1]&&q.z<p[3]))continue;L.push({b,o})}}
 // 洗牌之後挑：彼此隔開，老兵家附近一定有兩間
 for(let i=L.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[L[i],L[j]]=[L[j],L[i]]}
 const hd=e=>Math.hypot(e.b.cx-TN.home.cx,e.b.cz-TN.home.cz);L.sort((a,b)=>(hd(a)<118?0:1)-(hd(b)<118?0:1));let near=0;
 for(const e of L){if(BM.length>KIND.length)break;const n=hd(e)<118;if(n&&near>=3||BM.some(m=>m!==home&&Math.hypot(m.b.cx-e.b.cx,m.b.cz-e.b.cz)<70||m.b===e.b))continue;const[k,pl]=KIND[BM.length-1];const m=mk(e.b,{k,...e.o,d0:rnd()<.34?1:0},PLAN[pl]);if(!clear(m)||!hatch(m))continue;if(n)near++;add(m)}
 for(const m of BM){tidy(m);unit(m)}}
// 地板門：屋子裡有一塊 1 公尺見方的空地，正下方剛好在地下室的牆邊
function hatch(m){const b=m.b,open=(x,z)=>inR(m.rects,x+.5,z+.5),Q=[[0,0],[.5,0],[0,.5],[.5,.5]],fr=(x,z)=>Q.every(([a,c])=>{const i=Gd.i(x+a+.1,z+c+.1);return i>=0&&!Gd.base[i]&&!Gd.bf[i]&&!Gd.wn.has(i)});let best=null,bs=-1;
 for(let z=b.z0;z<b.z1;z++)for(let x=b.x0;x<b.x1;x++){if(!open(x,z)||!fr(x,z))continue;const rm=b.roomAt(x+.5,z+.5);if(!rm||rm.k=='T'||b.ops.some(o=>o.k!='win'&&Math.hypot(o.x-x-.5,o.z-z-.5)<1.15))continue;
  const S=[[1,0],[-1,0],[0,1],[0,-1]],w=S.filter(([a,c])=>!open(x+a,z+c));if(!w.length||!S.some(([a,c])=>b.roomAt(x+.5+a,z+.5+c)===rm&&fr(x+a,z+c)))continue;
  const sc=(rm.k=='K'?2:'HD'.includes(rm.k)?1.4:.6)+S.filter(([a,c])=>b.roomAt(x+.5+a,z+.5+c)!==rm||!fr(x+a,z+c)).length*.7+rnd();if(sc>bs){bs=sc;const q=w.find(([a,c])=>c)||w[0];best={x:x+.5,z:z+.5,s:q[0]||q[1],ax:q[1]?1:0}}}
 m.hat=best;return best}
// 地面上的樹、雜物、停在車道上的車：清開。編號都不變，舊存檔不受影響
function tidy(m){const p=box(m,-2.2,-2.5,RL+.6,2.5),q=box(m,-3.4,-2,RL,2),in_=(x,z,r=0)=>x>p[0]-r&&x<p[2]+r&&z>p[1]-r&&z<p[3]+r;
 TN.trees=TN.trees.filter(t=>{if(!in_(t.x,t.z,t.t=='bush'?.35:1.1))return true;if(t.c)Gd.unsolid(t.c);if(t.q)Gd.unsolid(t.q);return false});
 for(const o of TN.props)if(!o.hid&&in_(o.x,o.z,.3)){o.hid=1;const c=o.c||o.soft;if(c){Gd.unsolid(c);o.soft=null}}
 for(const f of[...TN.fur.values()])if(f.yard&&in_(f.x,f.z,.4)){if(f.c)Gd.unsolid(f.c);f.c=null;TN.fur.delete(f.id);f.b.fur.splice(f.b.fur.indexOf(f),1)}
 for(const k of['ruin','decals'])TN[k]=TN[k].filter(o=>!in_(o.x,o.z,.5));TN.burn=TN.burn.filter(o=>!in_(o.x,o.z,1.4));
 m.cars=[];TN.cars.forEach((c,i)=>{if(c.x>q[0]-1&&c.x<q[2]+1&&c.z>q[1]-1&&c.z<q[3]+1)m.cars.push(i)});
 if(m.pd){m.pd.x=m.rx;m.pd.w=4}
 // 兩側的矮牆、門後面的牆：人和車都過不去
 for(const s of[-1,1]){const r=box(m,.7,s*1.88-.12,RL,s*1.88+.12);Gd.solid((r[0]+r[2])/2,(r[1]+r[3])/2,(r[2]-r[0])/2,(r[3]-r[1])/2)}
 m.cs=Gd.solid(m.rx,m.zd+m.dz*.14,2,.12,{bm:m})}
// 地下室本身當成一棟看不到外殼的房子，家具、櫃子、搜索都用原本那一套
function unit(m){const R=m.rects,x0=Math.min(...R.map(r=>r[0])),z0=Math.min(...R.map(r=>r[1])),x1=Math.max(...R.map(r=>r[2])),z1=Math.max(...R.map(r=>r[3]));
 const u=m.u={id:'u'+m.i,under:1,bm:m,plan:'base',kind:'base',n:'地下室',name:m.own?'老兵的地下室':'地下室',own:m.own,x0,z0:z0+UZ,x1,z1:z1+UZ,cx:(x0+x1)/2,cz:(z0+z1)/2+UZ,rot:0,h:2.6,segs:[],ops:[],fur:[],lights:[],idx:9000+m.i};
 u.rooms=[{k:'Q',i:0,x0,z0:z0+UZ,x1,z1:z1+UZ,b:u}];u.at=(x,z)=>inR(R,x,z-UZ)?0:-1;u.roomAt=(x,z)=>u.at(x,z)<0?null:u.rooms[0];TN.bms.push(u);TN.byId.set(u.id,u);TN.all.push(u)}

// ================= 擺東西 =================
const dims=t=>{const f=FT[t],s=A.size[f.m]||[1,1,1],k=Array.isArray(f.s)?f.s:[f.s||1,f.s||1,f.s||1];return[s[0]*k[0],s[1]*k[1],s[2]*k[2]]};
// WL 是整層的牆段。t 是牆裡面那一格的種類：5 地下室 6 車道
// 每一間地下室是哪幾段牆。下水道重算牆之後要再對一次，不然挖開時拆到的是舊的那一份，新的會變成看不見的牆
export function link(WL){for(const m of BM)m.wl=WL.filter(w=>w.t===5&&inR(m.rects,w.ax?(w.q0+w.q1)/2:w.p-w.s*.5,w.ax?w.p-w.s*.5:(w.q0+w.q1)/2))}
export function furnish(WL){sd=71993;link(WL);for(const m of BM){m.dc=[];m.wd=[];m.lp=[];m.sp=[];fill(m)}}
function fill(m){const u=m.u,used=[];const ov=(x,z,hw,hd,g_=.06)=>used.some(q=>Math.abs(q[0]-x)<q[2]+hw+g_&&Math.abs(q[1]-z)<q[3]+hd+g_),inn=(x,z,hw,hd)=>[[-1,-1],[1,-1],[-1,1],[1,1],[0,0]].every(([a,b])=>inR(m.rects,x+a*hw,z+b*hd));
 const keep=r=>used.push([(r[0]+r[2])/2,(r[1]+r[3])/2,(r[2]-r[0])/2,(r[3]-r[1])/2]);
 // 車子進來的那一條、梯子旁邊，都要空著
 keep(box(m,RL,-1.8,m.own?RL+9:RL+6.6,1.8));keep([m.hat.x-.75,m.hat.z-.75,m.hat.x+.75,m.hat.z+.75]);for(const r of m.rects.slice(1)){/* 房間之間的開口 */for(const q of m.rects)if(q!==r&&q[0]<=r[2]&&q[2]>=r[0]&&q[1]<=r[3]&&q[3]>=r[1]){const a=[Math.max(q[0],r[0]),Math.max(q[1],r[1]),Math.min(q[2],r[2]),Math.min(q[3],r[3])],w=a[2]-a[0],h=a[3]-a[1];if(w>h&&h<.1&&w<=2.1)keep([a[0],a[1]-1,a[2],a[3]+1]);else if(h>w&&w<.1&&h<=2.1)keep([a[0]-1,a[1],a[2]+1,a[3]])}}
 // 靠牆放。o.r 指定在第幾個房間、o.y 掛多高
 const wall=(w,d,o={})=>{const L=m.wl.filter(s=>s.q1-s.q0>=w+.16);for(let t=0;t<70&&L.length;t++){const s=rp(L),a=rr(s.q0+w/2+.08,s.q1-w/2-.08),e=s.p-s.s*(d/2+.05),x=s.ax?a:e,z=s.ax?e:a,hw=s.ax?w/2:d/2,hd=s.ax?d/2:w/2;if(o.r!=null&&!inR([m.rects[o.r]],x,z))continue;if(!inn(x,z,Math.max(.05,hw-.04),Math.max(.05,hd-.04)))continue;const ry=s.ax?(s.s>0?Math.PI:0):(s.s>0?-HP:HP);
   if(o.hang){if((m.hg||(m.hg=[])).some(q=>Math.hypot(q[0]-x,q[1]-z)<q[2]+w/2+.1)||Math.hypot(x-m.hat.x,z-m.hat.z)<.75+w/2)continue;if(o.y<1.6&&ov(x,z,hw,hd,0))continue;m.hg.push([x,z,w/2]);return[x,z,ry,hw,hd]}
   const fx_=x+Math.sin(ry)*(d/2+.4),fz_=z+Math.cos(ry)*(d/2+.4);if(ov(x,z,hw,hd)||o.f!==0&&ov(fx_,fz_,s.ax?.3:.34,s.ax?.34:.3,0))continue;used.push([x,z,hw,hd]);if(o.f!==0)used.push([fx_,fz_,.28,.28]);return[x,z,ry,hw,hd]}return null};
 const fur=(t,o={})=>{const s=dims(t),p=wall(s[0],s[2],o);if(!p)return null;return addFur(u,t,p[0],p[1]+UZ,p[2],o.q?{q:o.q}:{})};
 // 不能翻的擺設
 const pr=(n,o={})=>{const s=A.size[n];if(!s)return null;const k=o.s||1,p=wall(s[0]*k,s[2]*k,{f:0,...o});if(!p)return null;m.dc.push([n,p[0],.04+(o.y||0),p[1]+UZ,p[2]+(o.t||0),k]);if(!o.soft&&s[1]*k>.35)Gd.solid(p[0],p[1]+UZ,Math.max(.1,p[3]-.03),Math.max(.1,p[4]-.03),{see:s[1]*k>1.9});return p};
 const hang=(n,y,o={})=>{const s=A.size[n],p=wall(s[0],.12,{hang:1,y,...o});if(p){const d=p[3]<p[4]?0:1;m.wd.push([n,p[0]-Math.sin(p[2])*.1,y,p[1]-Math.cos(p[2])*.1+UZ,p[2]])}return p};
 // 放在房間中間
 const mid=(w,d,o={})=>{const L=o.r!=null?[m.rects[o.r]]:m.rects;for(let t=0;t<60;t++){const r=rp(L),x=rr(r[0]+w/2+.7,r[2]-w/2-.7),z=rr(r[1]+d/2+.7,r[3]-d/2-.7);if(!(r[2]-r[0]>w+1.4&&r[3]-r[1]>d+1.4)||ov(x,z,w/2+.35,d/2+.35)||!inn(x,z,w/2,d/2))continue;used.push([x,z,w/2,d/2]);return[x,z]}return null};
 const junk=(n,L)=>{for(let i=0;i<n;i++){const k=rp(L),s=A.size[k],p=mid(s[0],s[2]);if(p){m.dc.push([k,p[0],.045,p[1]+UZ,rr(0,6.28),1]);if(s[1]>.5)Gd.solid(p[0],p[1]+UZ,s[0]*.42,s[2]*.42)}}};
 // 燈：沿著牆，每隔一段一盞
 {const N=m.own?5:3,big=m.rects.map((r,i)=>[r,i]).filter(([r])=>r[2]-r[0]>3&&r[3]-r[1]>3).map(e=>e[1]);for(let i=0,t=0;i<N&&t<30;t++){const p=wall(1.25,.12,{hang:1,y:2.2,r:big[i]??null});if(!p)continue;if(m.lp.some(l=>Math.hypot(l.x-p[0],l.z-p[1])<4.2)&&t<22)continue;const ox=Math.sin(p[2]),oz=Math.cos(p[2]);m.lp.push({x:p[0],z:p[1],r:p[2],e:{x:p[0]+ox*.55,y:2.0,z:p[1]+oz*.55+UZ,i:m.own?25:19,r:m.own?11.5:10,c:0xffe9c6,always:1,core:1}});i++}}
 // 車子停的位置：門後面往房子那一側
 {const m0=m.rects[0],vw=Math.abs(m0[2]-m0[0])-2;m.park=[];const P_=v=>{const r=box(m,RL+1.3,v-1.15,RL+6.4,v+1.15);return[(r[0]+r[2])/2,(r[1]+r[3])/2,r]};
  if(m.own){for(const v of[5.6,9.2])m.park.push(P_(v))}else if(m.cars.length){const p=P_(vw>8.4?4.9:0);m.park.push(p);keep(p[2]);const c=TN.cars[m.cars[0]];c.x=p[0];c.z=p[1]+UZ;c.r=m.dz<0?0:Math.PI}}
 const k=m.k;
 if(k=='home'){fur('wbench',{r:1});fur('shelf',{r:1});fur('shelf',{r:1});fur('scrate',{r:0});fur('tirer',{r:0});pr('bm_boil',{r:1});const p=hang('bm_fuse',1.35,{r:1});if(p)m.fuse=[p[0],p[1]];hang('bm_pipe',2.2);hang('bm_pipe',2.2);pr('drum',{r:0});pr('pallet2',{r:0});pr('jerry',{r:0,soft:1})}
 else{const p=hang('bm_fuse',1.35);if(p)m.fuse=[p[0],p[1]];for(let i=0;i<ri(1,3);i++)hang('bm_pipe',2.2);if(rnd()<.6)pr('bm_boil')}
 if(k=='work'){fur('wbench');fur('shelf');fur('shelf');fur('tcrate');if(rnd()<.6)fur('locker');fur('tirer');pr('drum');pr('spool');pr('grind',{soft:1});junk(2,['pallet2','cbox','wheels','cinder'])}
 else if(k=='wine'){fur('winer');fur('winer');fur('winer');fur('barl');fur('barl');fur('barl');if(rnd()<.5)fur('scrate',{q:['wine','wine','cheese']});{const p=mid(1.2,1.2,{r:1});if(p){addFur(u,'ctable',p[0],p[1]+UZ,0);addFur(u,'chair',p[0],p[1]+.85+UZ,Math.PI)}}junk(2,['woodc','cbox'])}
 else if(k=='prep'){fur('cansh');fur('cansh');fur('bunk');fur('lockera',{q:[rp(['a9','a12'])]});fur('radio');fur('scrate',{q:['water','water','can','can','can','can']});if(rnd()<.55)fur('gsafe');pr('genr');pr('propane',{soft:1});pr('jerry',{soft:1});junk(1,['cbox','woodc'])}
 else if(k=='laun'){fur('washer');fur('washer');pr('bm_boil');fur('shelf');fur('shelfn');fur('cbox');fur('wardrobe');pr('bucket',{soft:1});junk(2,['bags','cbox','towel'])}
 else if(k=='nest'){fur('gsafe');fur('scrate');fur('locker');fur('tcrate',{q:[rp(['engine','aid','antib'])]});fur('shelf');junk(6,['trash1','trash2','cbox','pallet','chair','bags']);m.nz=1}
 else if(k=='grow'){fur('fshelf');fur('fshelf');fur('scrate');for(let i=0;i<5;i++){const p=mid(2.0,.95,{r:i%2?1:0});if(p){m.dc.push(['planter',p[0],.04,p[1]+UZ,0,1]);Gd.solid(p[0],p[1]+UZ,.95,.42);const c=rp(['tomato','lettuce','chili','sberry','onion']);for(const a of[-.62,0,.62])m.dc.push([c+ri(2,4),p[0]+a,.42,p[1]+UZ,rr(0,6),.9])}}fur('cooler')}
 else if(k=='game'){fur('sofa3');fur('tvst2');fur('books');fur('cooler',{q:['beer','soda','chips']});{const p=mid(1.8,1.1);if(p)addFur(u,'dtable',p[0],p[1]+UZ,0)}pr('guitar',{soft:1,y:.02});pr('u_target',{soft:1});junk(1,['cbox','drum'])}
 else if(k=='junk'){for(const t of['shelf','scrate','scrate','cbox','cbox','cbox','dresser','wardrobe','tirer'])fur(t);junk(5,['bike1','chair','oldsofa','spool','pallet2','mower','tent'])}
 // 地上的線、排水孔、柱子
 {const r=m.rects[0],w=r[2]-r[0];m.pl=[];for(const p of m.park)if(m.own)m.pl.push(p[2]);m.dc.push(['bm_dran',m.rx+m.hx*2.6,.045,m.zt+m.dz*(RL+3)+UZ,0,1]);if(w>12){const x=m.rx+m.hx*3.4,z=m.zt+m.dz*(RL+8.4);if(!ov(x,z,.2,.2)){m.dc.push(['bm_post',x,.04,z+UZ,0,1]);Gd.solid(x,z+UZ,.14,.14)}}}
 // 殭屍可以站的地方
 for(let i=0,t=0;i<12&&t<200;t++){const r=rp(m.rects),x=rr(r[0]+.6,r[2]-.6),z=rr(r[1]+.6,r[3]-.6);if([[0,0],[.4,0],[-.4,0],[0,.4],[0,-.4]].some(([a,b])=>Gd.blocked(x+a,z+b+UZ))||Math.hypot(x-m.hat.x,z-m.hat.z)<2.4)continue;m.sp.push([x,z+UZ]);i++}}

// ================= 查位置 =================
export const at=(x,z)=>{if(z<UZ-2)return null;z-=UZ;for(const m of BM)if(inR(m.rects,x,z)||inPit(m,x,z,0)||m.dz<0&&x>m.pit[0]&&x<m.pit[2]&&z>=m.pit[3]&&z<m.pit[3]+3||m.dz>0&&x>m.pit[0]&&x<m.pit[2]&&z<=m.pit[1]&&z>m.pit[1]-3)return m;return null};
export const unitAt=(x,z)=>{z-=UZ;for(const m of BM){const u=m.u;if(x>=u.x0&&x<u.x1&&z+UZ>=u.z0&&z+UZ<u.z1&&inR(m.rects,x,z))return u}return null};
export const mine=(x,z)=>!!home&&z>UZ-2&&at(x,z)===home;// 在老兵家的地下室裡
export const here=()=>at(G.P.x,G.P.z);
const U_=(m,z)=>(z-m.zt)*m.dz;
// 高度：地面上的車道往下，地底的車道往上
export function ramp(x,z){for(const m of BM)if(Math.abs(x-m.rx)<2&&z>m.pit[1]-.1&&z<m.pit[3]+.1)return-dep(U_(m,z));return 0}
export function rise(x,z){for(const m of BM)if(Math.abs(x-m.rx)<2.01){const u=U_(m,z-UZ);if(u<RL&&u>-3.1)return DP-dep(u)}return 0}
let RQ=null;const near8=()=>{if(RQ)return RQ;RQ=new Uint8Array((W>>3)*(H>>3));for(const m of BM)for(let z=m.pit[1]-1;z<=m.pit[3]+1;z+=2)for(let x=m.pit[0]-1;x<=m.pit[2]+1;x+=2)RQ[(z>>3)*(W>>3)+(x>>3)]=1;return RQ};
// 車子在坡道附近要開慢一點
export const slow=c=>{for(const m of BM)if(Math.abs(c.x-m.rx)<2.2){const u=U_(m,c.z);if(u>-1.5&&u<RL)return true}return false};
export const gy=(x,z)=>x<0||z<0||x>=W||z>=H||!near8()[(z>>3)*(W>>3)+(x>>3)]?0:ramp(x,z);

// ================= 狀態：S.sw['b'+編號] = {o 門開著 h 門的血 t 地板門的血 k 知道有這個地方 f 裡面決定過的那一天} =================
export const DH=900,HH=320;
export const st=m=>G.S?.sw?.['b'+m.i]||(m.df||(m.df={o:m.d0||0,h:m.own?DH:DH*.6,t:HH,k:m.own?1:0,f:0}));
export function upd(m,p,q){const s={...st(m),...p};(G.S.sw||(G.S.sw={}))['b'+m.i]=s;ap(m);if(!q)tell('bm',{i:m.i,s})}
RX.bm=d=>{const m=BM[d.i];if(!m||!G.S)return;const o=st(m);if(d.s){(G.S.sw||(G.S.sw={}))['b'+d.i]=d.s;ap(m);if(!!o.o!==!!d.s.o&&near(m,26))roll(m);if(o.t>0&&d.s.t<=0)crack(m)}else if(d.hit)thump(m,d.hit,1)};
export const isOpen=m=>{const s=st(m);return!!s.o||s.h<=0};
const near=(m,r)=>Math.hypot(G.P.x-m.rx,(G.P.z>UZ-2?G.P.z-UZ:G.P.z)-m.zd)<r;
const roll=m=>{const u=G.P.z>UZ-2;sfx('metal1',.5,.62,m.rx,m.zd+(u?UZ:0));sfx('metal3',.35,.7,m.rx,m.zd+(u?UZ:0))};
// 門關著時，地底那一側也擋住
function ap(m){const op=isOpen(m);if(op===m.op_)return;m.op_=op;if(op){if(m.cu){Gd.unsolid(m.cu);m.cu=null}}else if(!m.cu)m.cu=Gd.solid(m.rx,m.zd+UZ,2,.1,{bm:m});if(G.P)G.navT=0}
export function setDoor(m,o,q){if(isOpen(m)===!!o)return;upd(m,{o:o?1:0});if(!q)roll(m);G.nz(m.rx,m.zd,o?9:7,'step')}

// ================= 畫面 =================
let PG=null,GM=null;
// 車道的坡、兩側的牆、門後面的黑洞。u 朝 +z
function pitGeo(){if(PG)return PG;const mesh=(Q,k)=>{const P=[],N=[],V=[],I=[];for(const[a,b,c,d,uv]of Q){const n=new T.Vector3().crossVectors(new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),new T.Vector3(d[0]-a[0],d[1]-a[1],d[2]-a[2])).normalize(),o=P.length/3;for(const p of[a,b,c,d]){P.push(...p);N.push(n.x,n.y,n.z);const q=uv?uv(p):Math.abs(n.y)>.5?[p[0]/k,p[2]/k]:Math.abs(n.x)>.5?[p[2]/k,p[1]/k]:[p[0]/k,p[1]/k];V.push(q[0],q[1])}I.push(o,o+1,o+2,o,o+2,o+3)}const g_=new T.BufferGeometry();g_.setAttribute('position',new T.Float32BufferAttribute(P,3));g_.setAttribute('normal',new T.Float32BufferAttribute(N,3));g_.setAttribute('uv',new T.Float32BufferAttribute(V,2));g_.setIndex(I);g_.computeBoundingSphere();return g_};
 const n=16,U=i=>i/n*(RL+.4),y=u=>-dep(Math.min(RL,u)),hw=1.76,ow=2.02,top=.2;const F=[],Wl=[],S=[],R_=[],E=[];
 for(let i=0;i<n;i++){const a=U(i),b=U(i+1);F.push([[-hw,y(a),a],[-hw,y(b),b],[hw,y(b),b],[hw,y(a),a]]);S.push([[-hw,y(a)+.02,a],[-hw,y(b)+.02,b],[hw,y(b)+.02,b],[hw,y(a)+.02,a],p=>[.5,p[2]/(RL+.4)]]);R_.push([[-hw,y(a)+.02,a],[-hw,y(b)+.02,b],[hw,y(b)+.02,b],[hw,y(a)+.02,a],p=>[.5,1-p[2]/(RL+.4)]]);
  Wl.push([[-hw,y(a)-.05,a],[-hw,top,a],[-hw,top,b],[-hw,y(b)-.05,b]],[[hw,y(b)-.05,b],[hw,top,b],[hw,top,a],[hw,y(a)-.05,a]])}
 const L=RL+.4;for(const s of[-1,1]){const a=s<0?-ow:hw,b=s<0?-hw:ow;Wl.push([[a,top,0],[a,top,L],[b,top,L],[b,top,0]],[[a,-.02,0],[a,top,0],[b,top,0],[b,-.02,0]]);Wl.push(s<0?[[-ow,-.02,L],[-ow,top,L],[-ow,top,0],[-ow,-.02,0]]:[[ow,-.02,0],[ow,top,0],[ow,top,L],[ow,-.02,L]])}
 Wl.push([[ow,-.02,L],[ow,top,L],[-ow,top,L],[-ow,-.02,L]]);
 E.push([[-hw,-DP,RL+.22],[-hw,.02,RL+.22],[hw,.02,RL+.22],[hw,-DP,RL+.22]]);
 return PG={f:mesh(F,2.4),w:mesh(Wl,2.2),s:mesh(S,1),r:mesh(R_,1),e:mesh(E,1)}}
function mat(){if(GM)return GM;const m=mats();const k=aoKit();const sh=k.m.cone.clone();sh.side=T.FrontSide;sh.color.set(0xbfd4e4);sh.opacity=.3;const dk=k.m.aoW.clone();dk.map=k.t.beam;dk.color.set(0);dk.opacity=.72;
 return GM={f:surf('concrete',{color:0xa39f93,wet:'.7'}),w:surf('concrete',{color:0xb8b4a7,wet:'.7'}),e:new T.MeshBasicMaterial({color:0x030404,fog:false}),dk,sh,s:m,
  fl:{home:surf('concrete',{color:0xbab6aa}),work:surf('concrete',{color:0xa7a398}),wine:surf('paving',{color:0x9c8f7c}),prep:surf('concrete',{color:0x98a09a}),laun:surf('tilew',{color:0xa9b2b0}),nest:surf('concrete',{color:0x86827a}),grow:surf('concrete',{color:0xa0a596}),game:surf('carpet',{color:0x9a7a66}),junk:surf('concrete',{color:0x9d988c})},
  wa:{home:cutMat('plaster',{color:0xdcd8ca}),work:cutMat('concrete',{color:0xc9c4b6}),wine:cutMat('brick',{color:0xb58a6c}),prep:cutMat('concrete',{color:0xb9beb4}),laun:cutMat('tilew',{color:0xcdd5d2}),nest:cutMat('brick',{color:0x9a8f80}),grow:cutMat('plaster',{color:0xd4d9cb}),game:cutMat('siding',{color:0xb08a62}),junk:cutMat('concrete',{color:0xb8ad98})},
  w2:cutMat('concrete',{color:0xb8b4a7}),dgf:surf('ground',{color:0x8a6c58,wet:'0.'}),dgw:cutMat('concrete',{color:0x8c6b4e}),dgp:cutMat('wood',{color:0xb08a5e}),ln:surf('plaster',{color:0xd9b23a,wet:'.7'}),sk:cutMat('plaster',{color:0x5c6a63})}}
// ---- 自己的地下室可以換樣子：牆面、地板、天花板。存在 S.sw.lk，隊友看到的也一樣
export const LOOK={
 w:[['白灰泥','plaster','#dcd8ca'],['水泥','concrete','#c9c4b6'],['紅磚','brick','#b58a6c'],['白磚','brick','#d8d2c6'],['木板','siding','#b08a62'],['深色木板','siding','#6d5236'],['白瓷磚','tilew','#cdd5d2'],['藍瓷磚','tilew','#8fb0c0'],['米黃灰泥','plaster','#e0c896'],['墨綠灰泥','plaster','#6f8468'],['暖紅灰泥','plaster','#b87a64'],['岩石','paving','#8f8a80'],['土牆木樁','soil','#8c6b4e']],
 f:[['水泥','concrete','#bab6aa'],['深色水泥','concrete','#7c7a74'],['木地板','floor','#c8a878'],['深色木地板','floor','#7a5a3c'],['石板','paving','#9c8f7c'],['白瓷磚','tilew','#c4ccca'],['花磚','tile','#d0c8b8'],['紅地毯','carpet','#9a4a42'],['藍地毯','carpet','#4a627e'],['米色地毯','carpet','#b8a68a'],['泥土','ground','#8a6c58']],
 c:[['水泥','concrete','#b8b4a7'],['白灰泥','plaster','#e6e2d6'],['木板','siding','#a8845c'],['深色木板','siding','#5e4630'],['黑色','plaster','#3a3c3e'],['天空藍','plaster','#a8c4d4'],['鐵皮','corr','#a8aeb0'],['土頂木樑','soil','#8c6b4e']]};
export const look=()=>{const a=String(G.S?.sw?.lk||'0.0.0').split('.').map(Number);return{w:LOOK.w[a[0]]?a[0]:0,f:LOOK.f[a[1]]?a[1]:0,c:LOOK.c[a[2]]?a[2]:0}};
export function setLook(k,i){const l=look();if(!LOOK[k]?.[i])return;l[k]=i;(G.S.sw||(G.S.sw={})).lk=[l.w,l.f,l.c].join('.')}
const LKM=new Map(),lkm=(k,i)=>{const e=LOOK[k][i],id=k+i;let m=LKM.get(id);if(m)return m;const c={color:parseInt(e[2].slice(1),16)};m=e[1]=='soil'?mat().dgw:k=='f'?e[1]=='ground'?mat().dgf:surf(e[1],e[1]=='concrete'?{...c,wet:'.7'}:c):cutMat(e[1],c);LKM.set(id,m);return m};
export const samples=()=>{const m=mat();return[m.f,m.w,m.w2,m.dgf,m.dgw,m.dgp,m.e,m.dk,m.sh,m.ln,m.sk,...Object.values(m.fl),...Object.values(m.wa)]};
const TH=2.6;
// 掛在牆上的東西：那段牆還在才算
const onW=(m,x,z,h=0)=>m.wl.some(w=>!w.dg&&(w.ax?Math.abs(z-w.p)<.45&&x-h>w.q0-.06&&x+h<w.q1+.06:Math.abs(x-w.p)<.45&&z-h>w.q0-.06&&z+h<w.q1+.06));
// ================= 往外挖 =================
// L 是所有挖出來的長方形 [x0,z0,x1,z1]。先還原成原本的樣子，再照著挖一次：格子、牆、碰撞、燈一起更新
const soil=(x,z,v)=>{for(const[a,b]of[[.1,.1],[.6,.1],[.1,.6],[.6,.6]]){const i=Gd.i(x+a,z+b+UZ);if(v){Gd.base[i]=Gd.cb[i]?255:0;Gd.see[i]=Gd.cs[i]?1:0}else{Gd.base[i]=255;Gd.see[i]=1}}setCell(x,z,v?5:0)};
const each=(r,f)=>{for(let z=r[1];z<r[3];z++)for(let x=r[0];x<r[2];x++)f(x,z)};
export function dig(m,L){if(!m.r0){if(!L.length)return;m.r0=m.rects.slice();m.lp0=m.lp;m.fu0=m.fuse}const own=(x,z)=>inR(m.r0,x+.5,z+.5);
 for(const r of m.dg||[])each(r,(x,z)=>{if(!own(x,z))soil(x,z,0)});m.dg=L;m.rects.length=0;m.rects.push(...m.r0,...L);const S=new Set();for(const r of L)each(r,(x,z)=>{if(!own(x,z)){soil(x,z,1);S.add(z*W+x)}});
 const R=m.rects,u=m.u,x0=Math.min(...R.map(r=>r[0])),z0=Math.min(...R.map(r=>r[1])),x1=Math.max(...R.map(r=>r[2])),z1=Math.max(...R.map(r=>r[3]));Object.assign(u,{x0,z0:z0+UZ,x1,z1:z1+UZ});Object.assign(u.rooms[0],{x0,z0:z0+UZ,x1,z1:z1+UZ});
 // 挖出來的格子併成長條，地板才不會一層疊一層
 m.st=[];{let P=[];for(let z=z0;z<z1;z++){const Q=[];for(let x=x0;x<x1;){if(!S.has(z*W+x)){x++;continue}let e=x;while(e<x1&&S.has(z*W+e))e++;const p=P.find(p=>p[0]===x&&p[2]===e);if(p){p[3]=z+1;Q.push(p)}else{const n=[x,z,e,z+1];m.st.push(n);Q.push(n)}x=e}P=Q}}
 // 牆
 for(const w of m.wl)Gd.rmCol(w.c);m.wl=[];const run=(ax,p,a0,a1,A_,B_)=>{let q=null;const end=v=>{if(q){/* 轉角外側是開口的那一頭不能多伸出去，不然洞會變窄 */const so=q.s>0?p:p-1,ex=u=>(ax?cell(u,so):cell(so,u))?0:.25,e0=ex(q.v-1),e1=ex(v);const w={ax,p,q0:q.v,q1:v,s:q.s,t:5,dg:q.d,e0,e1};m.wl.push(w);const l=(v-q.v+e0+e1)/2,c=(v+q.v+e1-e0)/2,o=p+q.s*.3;w.c=Gd.addCol(ax?{x:c,z:o+UZ,hw:l,hd:.3}:{x:o,z:c+UZ,hw:.3,hd:l});q=null}};
  for(let v=a0;v<=a1;v++){const i=v<a1?A_(v):[0],j=v<a1?B_(v):[0],a=i[0],b=j[0],c=a||b;let s=a&&!b?1:!a&&b?-1:0;if(s&&c!==5)s=0;const d=s?(s>0?i:j)[1]:0;if(q&&(s!==q.s||d!==q.d))end(v);if(!q&&s)q={v,s,d}}};
 const ce=(x,z)=>[cell(x,z),S.has(z*W+x)?1:0],me=(x,z)=>{const c=ce(x,z);return c[0]===5&&!inR(m.rects,x+.5,z+.5)?[0,0]:c};
 for(let z=z0;z<=z1;z++)run(1,z,x0,x1,x=>me(x,z-1),x=>me(x,z));for(let x=x0;x<=x1;x++)run(0,x,z0,z1,z=>me(x-1,z),z=>me(x,z));
 // 燈：原本掛的那段牆還在就留著；挖得夠大的房間多掛一盞
 m.lp=m.lp0.filter(l=>onW(m,l.x,l.z,.6));m.fuse=m.fu0;for(const r of L){if(r[2]-r[0]<3||r[3]-r[1]<3)continue;let b=null,bl=1.6;for(const w of m.wl){if(!w.dg)continue;const i=w.ax?[r[0],r[2],r[1],r[3]]:[r[1],r[3],r[0],r[2]],a=Math.max(w.q0,i[0]),e=Math.min(w.q1,i[1]);if(e-a<bl||w.p<i[2]||w.p>i[3])continue;bl=e-a;b=[w,(a+e)/2]}if(!b)continue;const[w,c]=b,e=w.p-w.s*.15,x=w.ax?c:e,z=w.ax?e:c,ry=w.ax?(w.s>0?Math.PI:0):(w.s>0?-HP:HP),ox=Math.sin(ry),oz=Math.cos(ry);m.lp.push({x,z,r:ry,e:{x:x+ox*.55,y:2,z:z+oz*.55+UZ,i:23,r:11,c:0xffe9c6,always:1,core:1}})}
 recore(m);if(G.P)G.navT=0}
// 只重做地板、牆、天花板這一塊
function recore(m){if(job&&job.m===m)job=null;const v=VW.get(m);if(v){const j=core(m);let r;while(!(r=j.next()).done);const o=v.c;v.c=fix_(r.value);v.g.add(v.c);v.g.updateMatrixWorld(true);o.removeFromParent();o.traverse(e=>{if(e.isInstancedMesh)e.dispose();else if(e.isMesh&&!e.userData.sh)e.geometry.dispose()});X.shd(1);G.ltT=0}m._lk=G.S?.sw?.lk}
// 這一塊挖不挖得動。回傳原因，可以挖就回傳空字串
export function canDig(m,r){let n=0,why='';if(r[0]<4||r[1]<4||r[2]>W-4||r[3]>H-4)return'已經到小鎮邊緣了';each([r[0]-1,r[1]-1,r[2]+1,r[3]+1],(x,z)=>{if(why)return;const c=cell(x,z),in_=x>=r[0]&&x<r[2]&&z>=r[1]&&z<r[3],me=inR(m.rects,x+.5,z+.5);if(in_&&!me)n++;if(!c||c===5&&me)return;why=c===6?'那邊是車道，挖下去會塌':c===5?'隔壁是別人家的地下室':'再過去就是下水道，會淹水'});if(why)return why;if(!n)return'這裡已經挖開了';
 let t=0;each(r,(x,z)=>{if(inR(m.rects,x+.5,z+.5)){t=9;return}for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(inR(m.rects,x+a+.5,z+b+.5))t++});if(!t)return'要貼著地下室的牆往外挖';
 // 開口裡面那一側至少要有一格走得過去，不然挖好了也進不去
 {const W_=new Set(m.wl.map(w=>w.c));let f=0,n1='';each(r,(x,z)=>{if(f||inR(m.rects,x+.5,z+.5))return;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){if(!inR(m.rects,x+a+.5,z+b+.5))continue;if(!Gd.near(x+.5+a*.85,z+.5+b*.85+UZ,.29,c=>{if(c.off||W_.has(c))return false;n1=c.f?FT[c.f.t]?.n||'':c.ref?.name||'';return true})){f=1;return}}});if(!f)return n1?`入口會被${n1}擋住，先把它搬開`:'入口會被固定的設備擋住，換一個位置'}
 if(m.fuse){const[x,z]=m.fuse,q=m.wl.find(w=>w.ax?Math.abs(z-w.p)<.45&&x>w.q0&&x<w.q1:Math.abs(x-w.p)<.45&&z>w.q0&&z<w.q1);if(q){const u=q.ax?x:q.p+q.s*.5,v=q.ax?q.p+q.s*.5:z;if(u>r[0]-.5&&u<r[2]+.5&&v>r[1]-.5&&v<r[3]+.5&&(u>r[0]&&u<r[2]&&v>r[1]&&v<r[3]))return'牆後面是配電箱的管線，換一個地方'}}return''}
export const cells_=(m,r)=>{let n=0;each(r,(x,z)=>{if(!inR(m.rects,x+.5,z+.5))n++});return n};
// 地面上看到的部分：車道、門框、鐵捲門、屋裡的地板門
let top=null;const pose=(o,m,y,z)=>{o.position.set(m.rx,y,z);o.rotation.y=m.dz<0?Math.PI:0;return o};
function doorAt(m,o,y,z){const k=m.kd||0;o.position.set(m.rx,y+2.42*.93*k,z-m.dz*.02);o.rotation.y=m.dz<0?0:Math.PI;o.scale.set(3.5,1.155*(1-.93*k),1)}
export function load(){const M=mat(),P=pitGeo();for(const m of BM){m.kd=undefined;m.op_=undefined;if(m.cu){Gd.unsolid(m.cu);m.cu=null}m.vw=null;m.df=null;m.dm=null}VW.clear();job=null;cur=null;px.length=0;PX.length=0;
 top=new T.Group();for(const m of BM){const q=new T.Group(),mk=(g_,mt)=>{const o=new T.Mesh(g_,mt);o.userData.sh=1;return o};const f=mk(P.f,M.f),w=mk(P.w,M.w),e=mk(P.e,M.e),s=mk(P.s,M.dk);f.receiveShadow=w.receiveShadow=w.castShadow=true;s.renderOrder=1;for(const o of[f,w,e,s])q.add(pose(o,m,0,m.zt));
  const po=prop('bm_port');po.position.set(m.rx,0,m.zd);po.rotation.y=m.dz<0?0:Math.PI;q.add(po);m.dt=prop('gdoor');q.add(m.dt);
  m.ht=prop('bm_hat');m.hx_=prop('bm_hato');for(const h of[m.ht,m.hx_]){h.position.set(m.hat.x,.046,m.hat.z);h.rotation.y=m.hat.ax?(m.hat.s>0?Math.PI:0):(m.hat.s>0?-HP:HP);h.castShadow=false;q.add(h)}
  ap(m);m.kd=m.op_?1:0;doorAt(m,m.dt,-DP,m.zd);q.updateMatrixWorld(true);top.add(calm(q))}
 X.scene.add(top);if(home&&!home.lt){home.lt={x:home.rx,y:1.15,z:home.zd-home.dz*1.1,i:15,r:7.5,c:0xffd29a,always:1,core:1,on:false}}if(home)G.lamps.push(home.lt)}
export const showTop=v=>{if(top)top.visible=v};
// 地底的房間：走近才蓋，蓋好就留著
const VW=new Map();let job=null,cur=null;
// 會隨著挖掘改變的部分：地板、牆、天花板、牆上掛的東西、燈。挖完只重做這一塊
function* core(m){const M=mat(),g_=new T.Group(),b=new Batch();const lk=m.own?look():null,F=lk?lkm('f',lk.f):M.fl[m.k],Wa=lk?lkm('w',lk.w):M.wa[m.k],Ce=lk?lkm('c',lk.c):M.w2;/* 自己家挖出來的房間，也有完整的牆、地板、天花板。選了「土牆」「土頂」才露出泥土 */const soW=lk?LOOK.w[lk.w][1]=='soil':0,soC=lk?LOOK.c[lk.c][1]=='soil':0;const base=m.r0||m.rects,dug=m.st||[];
 for(const r of base)b.plane(F,r[2]-r[0],r[3]-r[1],(r[0]+r[2])/2,.04,(r[1]+r[3])/2+UZ,m.k=='laun'?1.6:2.6);for(const r of dug)b.plane(lk?F:M.dgf,r[2]-r[0],r[3]-r[1],(r[0]+r[2])/2,.04,(r[1]+r[3])/2+UZ,3);
 for(const w of m.wl){const L=w.q1-w.q0,c=(w.q0+w.q1)/2,o=w.p+w.s*.15,q=w.p-w.s*.012,mt=w.dg&&!lk?M.dgw:Wa,e0=w.e0??.25,e1=w.e1??.25;const x0=e0||-.02,x1=e1||-.02,LL=L+x0+x1,cc=c+(x1-x0)/2;w.ax?b.box(mt,LL,TH,.3,cc,TH/2,o+UZ,0,2.2):b.box(mt,.3,TH,LL,o,TH/2,cc+UZ,0,2.2);
  if(lk?soW:w.dg){/* 挖出來的牆：木頭撐著 */const n=Math.max(1,Math.round(L/2)),e=w.p-w.s*.05;for(let i=0;i<=n;i++){const u=w.q0+(L-.16)*i/n+.08;w.ax?b.box(M.dgp,.15,TH,.13,u,TH/2,e+UZ,0,1.6):b.box(M.dgp,.13,TH,.15,e,TH/2,u+UZ,0,1.6)}continue}
  /* 磁磚、木板、磚牆不用再刷半截漆 */if(!lk||/^(plaster|concrete)$/.test(LOOK.w[lk.w][1]))w.ax?b.box(M.sk,L,.86,.03,c,.43,q+UZ,0,2):b.box(M.sk,.03,.86,L,q,.43,c+UZ,0,2);else{w.ax?b.box(M.dgp,L,.14,.05,c,.07,q+UZ,0,2):b.box(M.dgp,.05,.14,L,q,.07,c+UZ,0,2);continue}w.ax?b.box(M.sk,L,.05,.05,c,.885,q+UZ,0,2):b.box(M.sk,.05,.05,L,q,.885,c+UZ,0,2)}
 if(!lk||soC)for(const r of lk?[...base,...m.dg||[]]:m.dg||[]){const w=r[2]-r[0],d=r[3]-r[1];if(w<2||d<2)continue;const al=w<=d,n=Math.max(1,Math.round((al?d:w)/2));for(let i=0;i<=n;i++){const u=(al?r[1]:r[0])+.1+((al?d:w)-.2)*i/n;al?b.box(M.dgp,w,.15,.17,(r[0]+r[2])/2,TH-.075,u+UZ,0,1.6):b.box(M.dgp,.17,.15,d,u,TH-.075,(r[1]+r[3])/2+UZ,0,1.6)}}
 {const q=new Batch();for(const r of base)q.box(Ce,r[2]-r[0],.1,r[3]-r[1],(r[0]+r[2])/2,TH+.05,(r[1]+r[3])/2+UZ,0,2.4);for(const r of dug)q.box(lk?Ce:M.dgw,r[2]-r[0],.1,r[3]-r[1],(r[0]+r[2])/2,TH+.05,(r[1]+r[3])/2+UZ,0,2.4);const o=yield* q.job(40);o.userData.ceil=1;o.visible=X.tp;for(const e of o.children)e.castShadow=false;g_.add(o)}
 yield;const wb=new Batch();for(const d of m.wd)if(onW(m,d[1],d[3]-UZ,A.size[d[0]][0]/2-.05))wb.add(d[0],d[1],d[2],d[3],d[4],1);
 g_.add(yield* b.job(40));for(const on of[0,1]){const q=new Batch();for(const l of m.lp)q.add(on?'bm_tube':'bm_tubx',l.x-Math.sin(l.r)*.06,2.2,l.z-Math.cos(l.r)*.06+UZ,l.r,1);const o=yield* q.job(200);for(const e of o.children){e.material=cutProp();e.castShadow=false}o.visible=false;g_.add(o);m[on?'lOn':'lOf']=o}
 const wg=yield* wb.job(200);for(const e of wg.children)e.material=cutProp();g_.add(wg);
 // 陰影貼片：牆腳
 {const k=aoKit(),I=new T.InstancedMesh(k.g.aoW,k.m.aoW,m.wl.length),q=new T.Quaternion(),up=new T.Vector3(0,1,0),M4=new T.Matrix4();m.wl.forEach((w,i)=>{const o=w.p-w.s*.42,c=(w.q0+w.q1)/2;q.setFromAxisAngle(up,w.ax?(w.s>0?Math.PI:0):(w.s>0?-HP:HP));I.setMatrixAt(i,M4.compose(new T.Vector3(w.ax?c:o,.05,(w.ax?o:c)+UZ),q,new T.Vector3(w.q1-w.q0,1,.8)))});I.frustumCulled=false;I.renderOrder=1;I.userData.sh=1;g_.add(I)}
 return g_}
const fix_=g_=>{g_.updateMatrixWorld(true);calm(g_);g_.traverse(o=>{if(o.isMesh)o.matrixAutoUpdate=false});return g_};
function* shell(m){const M=mat(),g_=new T.Group(),b=new Batch(),P=pitGeo();
 // 停車格
 for(const r of m.pl||[]){const w=r[2]-r[0],d=r[3]-r[1],x=(r[0]+r[2])/2,z=(r[1]+r[3])/2+UZ;for(const s of[-1,1])b.plane(M.ln,.09,d,x+s*w/2,.045,z,9);b.plane(M.ln,w,.09,x,.045,z+m.dz*d/2,9)}
 // 門口的警示線
 {const z=m.zd+m.dz*.55+UZ;for(let i=0;i<9;i++)b.plane(i%2?M.sk:M.ln,.39,.2,m.rx-1.56+i*.39,.046,z,9)}
 for(const d of m.dc)b.add(d[0],d[1],d[2],d[3],d[4],d[5]);const wb=new Batch();
 {const h=m.hat;wb.add('sw_lad',h.ax?h.x:h.x+h.s*.37,0,(h.ax?h.z+h.s*.37:h.z)+UZ,h.ax?(h.s>0?Math.PI:0):(h.s>0?-HP:HP),1)}
 g_.add(yield* b.job(40));const wg=yield* wb.job(200);for(const e of wg.children)e.material=cutProp();g_.add(wg);
 // 地底看到的車道：同一份模型往上抬。頂端有外面的光
 {const mk=(a,b_)=>{const o=pose(new T.Mesh(a,b_),m,DP,m.zt+UZ);o.userData.sh=1;g_.add(o);return o};const f=mk(P.f,M.f),w=mk(P.w,M.w2);f.receiveShadow=w.receiveShadow=true;const s=mk(P.r,M.sh);s.renderOrder=3;s.position.y+=.02;const po=prop('bm_port');po.material=cutProp();po.position.set(m.rx,DP,m.zd+UZ);po.rotation.y=m.dz<0?Math.PI:0;g_.add(po);
  const p=new T.Mesh(new T.PlaneGeometry(3.52,3.2),M.f);p.rotation.x=-HP;p.position.set(m.rx,DP,m.zt-m.dz*1.6+UZ);p.receiveShadow=true;g_.add(p)}
 m.du=prop('gdoor');m.du.material=cutProp();g_.add(m.du);doorAt(m,m.du,0,m.zd+UZ);
 // 地板門底下漏下來的光
 {const S_=M.s,c=new T.Mesh(S_.cg,S_.sh),q=new T.Mesh(S_.pg,S_.pl);c.position.set(m.hat.x,0,m.hat.z+UZ);c.scale.set(.8,.9,.8);q.scale.setScalar(.7);q.position.set(m.hat.x,.06,m.hat.z+UZ);c.renderOrder=4;q.renderOrder=3;c.userData.sh=q.userData.sh=1;g_.add(c,q)}
 fix_(g_);m.du.matrixAutoUpdate=true;return g_}
function* make(m,root){const g_=yield* shell(m);const c_=fix_(yield* core(m));const v={m,g:new T.Group(),s:g_,c:c_};v.g.add(g_,c_);v.e={g:new T.Group(),roof:{visible:true},b:m.u,inn:null};v.g.add(v.e.g);ST.bl.set(m.u.id,v.e);v.g.visible=false;root.add(v.g);yield;yield* innerJob(v.e);return v}
// 先在背後蓋好（還在地面、或走在下水道時）；進去時沒蓋完就一次蓋完
function build(m,root,all){if(VW.has(m))return VW.get(m);if(job&&job.m!==m){if(!all)return null;job=null}if(!job)job={m,j:make(m,root)};const t=performance.now();for(;;){const r=job.j.next();if(r.done){const v=r.value;VW.set(m,v);job=null;return v}if(!all&&performance.now()-t>(isPhone?2.2:1.6))return null}}
// 每一格：在裡面就顯示那一間
export function view(root,un){const m=un?here():null;if(m){const v=build(m,root,true);for(const e of VW.values())e.g.visible=e===v;if(cur!==m)X.shd(1)}else if(cur)for(const e of VW.values())e.g.visible=false;cur=m;
 if(!m){let q=null,qd=30;const z=un?G.P.z-UZ:G.P.z;for(const e of BM){if(VW.has(e))continue;const d=Math.min(Math.hypot(e.rx-G.P.x,e.zt-z),Math.hypot(e.hat.x-G.P.x,e.hat.z-z));if(d<qd){qd=d;q=e}}if(q||job)build(q||job.m,root,false)}return m}
export const now=()=>cur;

// ================= 燈 =================
export const lit=m=>!G.S.off[m.u.id]&&(m.own?g.powered(m.u.cx,m.u.cz):g.gridOn()||!!Cu.lit(m.b.cx,m.b.cz));
export function lights(m){const o=[],on=lit(m);if(m.lOn){m.lOn.visible=on;m.lOf.visible=!on}if(on)for(const l of m.lp)o.push(l.e);const e=m.em||(m.em={x:m.hat.x,y:2.1,z:m.hat.z+UZ,r:5.5,c:0xffc47a,always:1,core:1});e.i=on?2:m.own?9:5;o.push(e);const d=m.dy||(m.dy={x:m.rx,y:3.6,z:m.zt+m.dz*2.2+UZ,r:9,c:0xcfe0ee,always:1,core:1});d.i=(isOpen(m)?1:.3)*(1+8*(G.dayK??1));o.push(d);return o}
export function dim(m){const s=X.sun,on=lit(m),dy=G.dayK??1;s.color.set(on?0xffedd2:0x9db8c4);s.intensity=on?1.5:.7;X.hemi.color.set(on?0xfff0dc:0x8494a0);X.hemi.groundColor.set(on?0x6a6152:0x262a2c);X.hemi.intensity=on?1.35:.62;X.scene.environmentIntensity=on?.3:.13;X.scene.fog.color.set(0x07090a);X.scene.background.set(0x07090a);X.scene.fog.density=.012;X.r.toneMappingExposure=on?1.16:1.25;if(GM)GM.sh.opacity=.02+.34*dy;return on?.3:.95}

// ================= 進出 =================
let mv=0;
export const covered=m=>{const h=m.hat,r=.36;return Gd.near(h.x,h.z,r,c=>!c.off&&(c.f||c.ref&&c.ref.hp>0&&!c.ref.d?.flat)&&Math.abs(c.x-h.x)<c.hw+r-.04&&Math.abs(c.z-h.z)<c.hd+r-.04)||G.B.some(b=>!b.d.flat&&b.hp>0&&Math.abs(b.x-h.x)<b.hw+r&&Math.abs(b.z-h.z)<b.hd+r)};
const under=m=>[[-.3,-.3],[.3,-.3],[-.3,.3],[.3,.3]].some(([a,b])=>Gd.blocked(m.hat.x+a,m.hat.z+b+UZ));
export function climb(m,dn){const P=G.P,S=G.S;if(mv)return;mv=1;P.halt?.();G.ui.fade(true,dn?'爬下去……':'爬上去……');if(dn)sfx('door1',.5,.8);sfx('metal3',.4,.85);setTimeout(()=>sfx('metal3',.35,1),260);setTimeout(()=>{mv=0;if(G.S!==S||P!==G.P||P.dead){G.ui.fade(false);return}const h=m.hat,o=[h.ax?0:-h.s*.3,h.ax?-h.s*.3:0];P.stand();P.x=h.x+o[0];P.z=h.z+o[1]+(dn?UZ:0);P.vx=P.vz=0;P.ry=h.ax?(h.s>0?Math.PI:0):(h.s>0?-HP:HP);P.inv=Math.max(P.inv,1.4);relayer();G.ui.fade(false);if(!dn)sfx('door2',.4,.9);seen(m,dn);if(G.sv!=null)G.sv=10},430)}
function seen(m,dn){const S=G.S;if(!st(m).k)upd(m,{k:1});if(dn&&!S.flags['bk'+m.i]){S.flags['bk'+m.i]=1;const first=!S.flags.bm1;S.flags.bm1=1;G.ui.banner(KN[m.k],m.own?'車子開得進來，也可以在這裡蓋東西、放櫃子。被攻進來時，這是最後能躲的地方':m.k=='nest'?'這裡被人從外面封起來過':first?'有些房子有地下室。爬梯和車道都能進出':'');if(first)S.log.push([Math.max(0,S.day),m.own?'你把車開進自己家的地下室。關上鐵捲門，外面的聲音就小了很多。':'你在別人家的地板底下找到一間地下室。'])}}
// 走過或開過門口那一條線，就換到另一層。位置不動，只換 z
let rdT=0;
function cross(dt){const P=G.P,c=G.drv;if(!P||P.dead||G.ride||mv)return;const o=c||P,un=o.z>UZ-2,z=un?o.z-UZ:o.z;for(const m of BM){if(Math.abs(o.x-m.rx)>2.1)continue;const u=U_(m,z);if(u<-3.4||u>(un?RL+1:RL-.1))continue;const hl=c?c.hl+(c.d.fx||0):.3,q=RL-u,v=(c?c.vz:P.vz)*m.dz;
  if(!un){if(isOpen(m)&&q<hl+.16+Math.max(0,v)*dt*1.6){if(G.S.rd||G.S.ld){/* 牲口不肯進去 */P.z-=m.dz*(hl+.2-q);P.vz=0;if(rdT<G.tick){rdT=G.tick+240;say(G.S.rd?'牠不肯走進去。先下來':'牠拉著繩子不肯走進去',1)}return}return go(m,1)}}else if(q>hl+.95)return go(m,0)}}
function go(m,dn){const P=G.P,c=G.drv,s=dn?UZ:-UZ;P.z+=s;if(c){c.z+=s;c.plT=0}camShift(s,dn?DP:-DP);G.ui.dip?.();soft();if(c)C.place(c);seen(m,dn);if(m.own)m.at=3}
// 自己家的鐵捲門：開車靠近會自己開，過了就自己關
function auto(dt){const m=home,P=G.P;if(!m||!P||P.dead)return;const c=G.drv,o=c||P,un=o.z>UZ-2,z=un?o.z-UZ:o.z,u=U_(m,z),in_=Math.abs(o.x-m.rx)<2.3;const s=st(m);if(s.h<=0)return;
 if(c&&in_&&(un?u<RL+8.5&&u>-3:u>-6.5&&u<RL+1)&&!s.o){const w=Math.cos(c.r)*m.dz*(un?-1:1)*(c.v<-.3?-1:1);if(w>.55&&(Math.abs(c.v)>.6||u>1)){setDoor(m,1);m.at=4}}
 if(s.o&&m.at>0&&!((c||P)&&in_&&(un?u<RL+3.4:u>-1.5))&&!busyLane(m)&&(m.at-=dt)<=0){m.at=0;setDoor(m,0)}}
// 門底下有東西就不要關
const busyLane=m=>{const f=(x,z,r)=>Math.abs(x-m.rx)<2.2+r&&Math.abs(U_(m,z>UZ-2?z-UZ:z)-RL)<r+1;return G.cars.some(c=>c.near!==false&&!c.ai&&f(c.x,c.z,c.hl))||people().some(p=>f(p.x,p.z,.6))||G.Z.some(z=>!z.dead&&f(z.x,z.z,.5))};

// ================= 能做的事 =================
const crow=()=>G.S.weps.some(w=>w.id=='crow')||G.S.inv.crow>0;
export function acts(add){const P=G.P,S=G.S;if(P.car)return;const un=P.z>UZ-2,pz=un?P.z-UZ:P.z,zz=un?UZ:0,prep=!g.live();
 for(const m of BM){if(Math.abs(P.x-m.rx)>26||Math.abs(pz-m.zd)>26)continue;const s=st(m),h=m.hat,d=Math.hypot(P.x-h.x,pz-h.z);
  if(d<1.3)un?add(d*.35,h.x,h.z+UZ,-.4,()=>({x:h.x,z:h.z+UZ,y:1.7,n:'往上的爬梯',acts:[{n:'爬上去',do:()=>climb(m,0),off:covered(m)?'上面有東西壓住，推不開':S.ld?'牽著動物爬不上去':null}]})):add(d*.55,h.x,h.z,.12,()=>{const L=[{n:'爬下去',do:()=>climb(m,1),off:prep&&!m.own?'這是別人家的地下室':covered(m)?'被上面的東西壓住了，先搬開':under(m)?'下面有東西擋住梯子':S.ld?'牽著動物下不去':null}];if(s.t<HH*.9){const c={wood:s.t<=0?3:1,nails:s.t<=0?6:3};L.push({n:`${s.t<=0?'重新釘好':'修理'}（木板 ${c.wood}、釘子 ${c.nails}）`,do:()=>g.busy(2.2,'修地板門',()=>{if(!O.can(c))return;O.pay(c);upd(m,{t:HH});sfx('build',.8);gain('carp',8)},{anim:'Fixing_Kneeling'}),off:O.can(c)?null:'材料不夠'})}return{x:h.x,z:h.z,y:.4,n:s.t<=0?'撞破的地板門':m.own||s.k?'通往地下室的地板門':'地板門',acts:L}});
  // 鐵捲門
  const dx=Math.max(0,Math.abs(P.x-m.rx)-1.7),dz=Math.abs(pz-m.zd),q=Math.hypot(dx,dz);if(q>1.7||dx>.5)continue;const op=isOpen(m);add(q*.5+.15,m.rx,m.zd+zz,un?-.1:.05,()=>{const L=[];if(s.h<=0){const c={metal:4,parts:1};L.push({n:'修好鐵捲門（鐵片 4、零件 1）',do:()=>g.busy(4,'修鐵捲門',()=>{if(!O.can(c))return;O.pay(c);upd(m,{h:DH,o:0});roll(m);gain('mech',14)},{anim:'Fixing_Kneeling'}),off:O.can(c)?null:'材料不夠'})}
   else if(op)L.push({n:'關上',do:()=>{m.at=0;setDoor(m,0)},off:busyLane(m)&&!personOnly(m)?'門底下有東西擋著':null});
   else if(m.own||un||s.o2)L.push({n:'打開',do:()=>{m.at=0;setDoor(m,1);if(!m.own)upd(m,{o2:1})},off:prep&&!m.own?'這是別人家':null});
   else L.push({n:'撬開鐵捲門',do:()=>g.busy(5.5,'撬開鐵捲門',()=>{upd(m,{o:1,o2:1});roll(m);sfx('metal1',.9,.8);G.nz(m.rx,m.zd,24,'break');gain('mech',10)},{tick:()=>{if(Math.random()<.05){sfx('metal2',.6);G.nz(m.rx,m.zd,17,'bang')}}}),off:prep?'這是別人家':crow()?null:'從裡面鎖住了。要有撬棍，或從屋裡的地板門下去開'});
   if(s.h>0&&s.h<DH*.75&&!op){const c={metal:2};L.push({n:'補強（鐵片 2）',do:()=>g.busy(2.4,'修鐵捲門',()=>{if(!O.can(c))return;O.pay(c);upd(m,{h:Math.min(DH,st(m).h+DH*.4)});sfx('metal2',.6);gain('mech',6)}),off:O.can(c)?null:'材料不夠'})}
   return{x:m.rx,z:m.zd+zz,y:un?1.1:-1.1,n:s.h<=0?'撞壞的鐵捲門':'地下室鐵捲門',acts:L}})
  if(un&&m.fuse){const e=Math.hypot(P.x-m.fuse[0],pz-m.fuse[1]);if(e<1.2)add(e*.7,m.fuse[0],m.fuse[1]+UZ,.2,()=>({x:m.fuse[0],z:m.fuse[1]+UZ,y:1.35,n:'配電箱',acts:[{n:S.off[m.u.id]?'開燈':'關燈',do:()=>{S.off[m.u.id]=S.off[m.u.id]?0:1;G.ltT=0;sfx('click',.7);say(S.off[m.u.id]?'關燈':lit(m)?'開燈':'沒電，燈不會亮')}},...(m.own?[{n:'查看電量',do:()=>say(g.gridOn()?'鎮上還有電':`家裡存著 ${Math.round(S.pw)} 度電`)}]:[])]}))}}}
const personOnly=m=>!G.cars.some(c=>!c.ai&&Math.abs(c.x-m.rx)<2.2+c.hw&&Math.abs(U_(m,c.z>UZ-2?c.z-UZ:c.z)-RL)<c.hl+.6);
// 用車子把門撞開；回傳 true 表示門破了
G.hooks.bmhit=(m,v)=>{const s=st(m);if(isOpen(m)||m.own&&s.h>0&&v<120)return false;const h=s.h-v;if(h<=0){upd(m,{h:0,o:1});sfx('metal1',1,.7,m.rx,m.zd+(G.P.z>UZ-2?UZ:0));fx.dust(m.rx,m.zd,8);say('鐵捲門被撞開了');return true}upd(m,{h},1);return false};

// ================= 上面的殭屍找下來 =================
// 有人躲在地下室時，在地板門和鐵捲門前面各放一個「氣味」：地面上的殭屍照常行動，會朝這裡聚過來
const px=[];
const TX=(m,k)=>k=='h'?[m.hat.x,m.hat.z]:[m.rx,m.zd-m.dz*.75];
function scent(m,k){const[x,z]=TX(m,k);const o={px:1,fk:1,on:true,dead:false,car:null,crouch:true,run:false,vis:.34,r:.3,fl:false,vx:0,vz:0,ry:0,id:'px'+m.i+k,m,k,x,z,nav:new Field(),nT:0,bit:(d,q)=>bite(m,k,d,q)};return o}
const inside=m=>people().filter(p=>!p.dead&&p.z>UZ-2&&at(p.x,p.z)===m);
let pT=0;
function track(dt){if((pT-=dt)<0){pT=.25;const live=g.live()&&!G.over;for(let i=px.length-1;i>=0;i--)if(!live||!inside(px[i].m).length){px[i].on=false;px.splice(i,1)}if(live)for(const m of BM)if(inside(m).length&&!px.some(p=>p.m===m))px.push(scent(m,'h'),scent(m,'d'));PX.length=0;for(const p of px)if(p.on=p.k!='h'||!covered(p.m))PX.push(p)}
 for(const p of px)if((p.nT-=dt)<0||G.navT===0&&p.nT<1.6){p.nT=2.4;p.nav.flow(p.x,p.z)}}
let hT=0,tT=0;
function thump(m,k,q){const inn=here()===m;if(!inn&&!near(m,30))return;const x=k=='h'?m.hat.x:m.rx,z=(k=='h'?m.hat.z:m.zd)+(G.P.z>UZ-2?UZ:0);sfx(k=='h'?'wood'+(1+(Math.random()*3|0)):'metal2',.6,rn(.8,1),x,z);if(inn){X.shake=Math.max(X.shake,.07);for(let i=0;i<3;i++)puff(x+rn(-.4,.4),2.4,z+rn(-.4,.4),{vy:-.6,c:0x8d8570,a:.4,s0:.1,s1:.35,life:.9,g:2})}if(!q)tell('bm',{i:m.i,hit:k})}
function crack(m){if(here()===m||near(m,30)){sfx('wood1',1,.8);fx.dust(m.hat.x,m.hat.z+(G.P.z>UZ-2?UZ:0),7);if(here()===m){say('地板門被撞破了，牠們要下來了！',1);X.shake=.3}}}
// 殭屍在門口「咬」到氣味：先把門撞破，破了就下來
function bite(m,k,d,q){const s=st(m);if(k=='h'){if(s.t>0&&!covered(m)){const t=s.t-d;upd(m,{t:Math.max(0,t)},1);if((tT-=1)<0||t<=0){tT=2;thump(m,'h')}if(G.sleep)G.hooks.wake('有東西在撞地板門！');if(t<=0){upd(m,{t:0});crack(m)}return}if(covered(m)){thump(m,'h');return}return drop(m,q)}
 if(!isOpen(m)){const t=s.h-d*.8;upd(m,{h:Math.max(0,t)},1);if((tT-=1)<0||t<=0){tT=2;thump(m,'d')}if(G.sleep)G.hooks.wake('有東西在撞鐵捲門！');if(t<=0){upd(m,{h:0,o:1});if(here()===m)say('鐵捲門被撞破了！',1);sfx('metal1',1,.8,m.rx,m.zd+(G.P.z>UZ-2?UZ:0))}return}
 q.x=m.rx+rn(-1,1);q.z=m.zd-m.dz*1.1+UZ;moved(q)}
const moved=q=>{q.vx=q.vz=q.kx=q.kz=0;q.pend=0;q.home=null;q.tg=null;q.wall=null;q.sT=0;q.lost=0;q.mode=2;q.hold=0};
function drop(m,q){const a=rn(-.25,.25);q.x=m.hat.x+(m.hat.ax?a:-m.hat.s*.45);q.z=m.hat.z+(m.hat.ax?-m.hat.s*.45:a)+UZ;moved(q);q.fall();if(near(m,40)&&(hT=(hT||0))<G.tick){hT=G.tick+30;sfx('flesh2',.6,.8,q.x,q.z)}}
// 裡面原本有什麼：第一次有人靠近才決定，過六天又會有別的東西晃進去
const mix=()=>{const d=G.S.day,r=Math.random();return r<.02+d*.005?'brute':r<.07+d*.01?'runner':r<.2?'crawler':'walker'};
let fT=0;function host(dt){if((fT-=dt)>0)return;fT=.6;const S=G.S;
 // 人都走了，還在下面找的：門開著就從車道上來，關著就從裡面撞
 let Q=null;for(const z of G.mz)if(z.u&&z.z>UZ-2){const m=at(z.x,z.z);if(m)(Q||(Q=new Map())).set(m,[...(Q.get(m)||[]),z])}if(Q)for(const[m,L]of Q){if(inside(m).length)continue;if(isOpen(m)){for(const z of L.slice(0,2)){z.x=m.rx+rn(-1,1);z.z=m.zt-m.dz*1.4;z.h=null}}else{const h=st(m).h-L.length*7;upd(m,h>0?{h}:{h:0,o:1},1);thump(m,'d');if(h<=0){upd(m,{h:0,o:1});sfx('metal1',1,.8,m.rx,m.zd)}}}
 for(const m of BM){if(m.own)continue;const s=st(m);if(s.f&&S.day+1-s.f<6)continue;if(!people().some(p=>Math.hypot(p.x-m.rx,(p.z>UZ-2?p.z-UZ:p.z)-m.zd)<34)||inside(m).length&&s.f)continue;upd(m,{f:S.day+1});const k=[.7,1,1.25,.45][S.diff];let n=m.nz&&!s.f?rn(5,8):Math.random()<.42?0:rn(1,3.6);n=Math.round(n*k*(1+late()*.02));for(let i=0;i<n&&m.sp.length;i++){const[x,z]=pick(m.sp);if(minD(x,z)<6)continue;G.mz.push({x:x+rn(-.3,.3),z:z+rn(-.3,.3),t:mix(),h:m.u.id})}}}

// ================= 每一格 =================
export function tick(dt){if(!top||!G.P)return;const S=G.S;for(const m of BM){if(m.own&&m._lk!==S.sw?.lk){m._lk=S.sw?.lk;if(VW.has(m)||job?.m===m)recore(m)}const s=S.sw?.['b'+m.i];if(s!==m._s){m._s=s;ap(m)}const w=m.op_?1:0;if(m.kd===undefined)m.kd=w;if(Math.abs(m.kd-w)>.004){m.kd+=clamp(w-m.kd,-dt*.85,dt*.85);doorAt(m,m.dt,-DP,m.zd);if(m.du)doorAt(m,m.du,0,m.zd+UZ);m.dt.updateMatrixWorld(true);if(near(m,40))X.shd()}const b=s?s.t<=0:false;if(m.ht.visible===b){m.ht.visible=!b;m.hx_.visible=b}else if(m.hx_.visible!==b)m.hx_.visible=b;
  if(!s?.k&&!m.own&&S.phase!='prep'&&G.tick%20==m.i&&G.P.z<UZ-2&&(Math.hypot(G.P.x-m.rx,G.P.z-m.zt)<10||Math.hypot(G.P.x-m.hat.x,G.P.z-m.hat.z)<3))upd(m,{k:1})}
 cross(dt);auto(dt);if(home?.lt)home.lt.on=G.nt>.3&&!G.un&&g.powered(TN.home.cx,TN.home.cz);const h=here();ear.up=h?UZ:0;if(G.auth){track(dt);if(g.live()&&!G.over)host(dt)}else if(px.length){px.length=0;PX.length=0}}
// 地圖上標出知道的地下室
export const known=()=>BM.filter(m=>st(m).k);
// 畫在地圖上：座標是公尺，s 是放大倍率。地上畫車道，地下畫房間、車道和梯子
export function draw(x,s,un){if(!top)return;for(const m of BM){if(!st(m).k)continue;const p=m.pit,w=p[2]-p[0],h=p[3]-p[1],cx=(p[0]+p[2])/2;
 if(un){x.fillStyle=m.own?'#cdbb8c':'#a4977c';for(const r of m.rects)x.fillRect(r[0],r[1],r[2]-r[0],r[3]-r[1]);x.fillStyle='#7d7666';x.fillRect(p[0],p[1],w,h);x.fillStyle=isOpen(m)?'#e8c15a':'#3a3429';x.fillRect(p[0],m.zd-.5,w,1);x.fillStyle='#cfe0ea';x.strokeStyle='#14160f';x.lineWidth=1/s;x.beginPath();x.arc(m.hat.x,m.hat.z,3/s,0,7);x.fill();x.stroke()}
 else{x.fillStyle='#55534a';x.fillRect(p[0],p[1],w,h);if(s<.75)continue;const r=clamp(5/s,1.6,6);x.fillStyle='#2c5a96';x.strokeStyle='#f1e6c6';x.lineWidth=1.2/s;x.beginPath();x.rect(cx-r,m.zd-r,r*2,r*2);x.fill();x.stroke();x.fillStyle='#fff';x.beginPath();x.moveTo(cx-r*.55,m.zd-r*.3);x.lineTo(cx+r*.55,m.zd-r*.3);x.lineTo(cx,m.zd+r*.6);x.fill()}}}

// ================= 舊存檔 =================
// 車道是新挖的：原本停在那裡的車、放在那裡的東西，搬到旁邊
export function move(S){let n=0;const hit=(m,x,z,hw,hd)=>x+hw>m.pit[0]-.15&&x-hw<m.pit[2]+.15&&z+hd>m.pit[1]-.8&&z-hd<m.pit[3]+.8,lane=(m,x,z,hw,hd)=>{const a=m.zt,b=m.zt-m.dz*8;return x+hw>m.pit[0]-.15&&x-hw<m.pit[2]+.15&&z+hd>Math.min(a,b)&&z-hd<Math.max(a,b)};
 for(const m of BM){const out=(o,hw,hd,busy)=>{for(let r=.5;r<14;r+=.5)for(const[a,b]of[[-m.hx,0],[0,-m.dz],[-m.hx,-m.dz*.5],[-m.hx,m.dz*.5],[0,m.dz],[m.hx,0]]){const x=Math.round((o.x+a*r)*4)/4,z=Math.round((o.z+b*r)*4)/4;if(hit(m,x,z,hw,hd)||lane(m,x,z,hw,hd))continue;let bad=false;for(let i=-hw;i<=hw+.01&&!bad;i+=Math.max(.25,hw))for(let j=-hd;j<=hd+.01;j+=Math.max(.25,hd))if(Gd.blocked(x+i,z+j)){bad=true;break}if(bad||busy?.(x,z))continue;return[x,z]}return null};
  for(const b of S.build||[]){const d=b.t=='fur'?O.furSpec(b.ft):BUILD[b.t];if(!d?.s||b.z>UZ-2)continue;const[hw,hd]=O.size(d,b.r||0);if(!hit(m,b.x,b.z,hw,hd))continue;const p=out(b,hw,hd,(x,z)=>S.build.some(q=>{if(q===b||q.z>UZ-2)return false;const e=q.t=='fur'?O.furSpec(q.ft):BUILD[q.t];if(!e?.s)return false;const[a,c]=O.size(e,q.r||0);return Math.abs(q.x-x)<a+hw&&Math.abs(q.z-z)<c+hd}));if(p){b.x=p[0];b.z=p[1];n++}}
  for(const o of[S.pos,...S.drops||[]])if(o&&o.z<UZ-2&&hit(m,o.x,o.z,.3,.3)){const p=out(o,.3,.3);if(p){o.x=p[0];o.z=p[1]}}
  for(const q of S.mz||[]){const o={x:q[0]/2,z:q[1]/2};if(o.z<UZ-2&&hit(m,o.x,o.z,.3,.3)){const p=out(o,.3,.3);if(p){q[0]=Math.round(p[0]*2);q[1]=Math.round(p[1]*2)}}}}
 // 停在新車道上的車，改停到地下室裡；放不下就停到路邊
 let q_=0;for(const m of BM){let i=0;for(const k in S.cars||{}){const a=S.cars[k],s=A.size[a[0]];if(!s||a[2]>UZ-2)continue;const hw=s[0]/2,hl=s[2]/2,p=box(m,-1.2-hl*.6,-2,RL+1,2);if(a[1]+hw<p[0]||a[1]-hw>p[2]||a[2]+hl*.8<p[1]||a[2]-hl*.8>p[3])continue;const q=m.park[i++];if(q){a[1]=q[0];a[2]=q[1]+UZ;a[3]=m.dz<0?0:Math.PI}else{a[1]=m.rx;a[2]=m.zt-m.dz*(6.5+i*5)}if(m.own)q_=1}}
 if(n||q_)setTimeout(()=>{if(G.S===S)say(`你家多了地下室。${q_?'原本停在房子旁邊的車，停到地下室裡了。':''}${n?`${n} 樣擋到車道的東西移到旁邊了`:''}`)},2600)}
