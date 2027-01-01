// 隱藏物資：小鎮各處都有人藏過東西。每一輪的位置不同，要自己發現，或靠紙條上的線索
import {A,T,prop} from './assets.js';
import {X,fx,puff,cutProp,isPhone} from './gfx.js';
import {G,rn,lvl,gain,clamp} from './actors.js';
import {L_,TN,Gd,typ,P as BP,W,H as HH,onRoad,RG,CW} from './town.js';
import {bldAt} from './stream.js';
import {ITEMS} from './data.js';
import * as O from './ops.js';
import * as g from './game.js';
import * as Wt from './water.js';
import {digger,soil} from './farm.js';
import * as Ld from './lord.js';
import {sfx} from './sfx.js';
const say=(t,b)=>G.say(t,b),H_=Math.PI/2;
// n 還沒打開時的名字 a 動作 o 打開後的名字 s 發現時說的話 m 模型（沒開、開了）
export const HT={floor:{n:'鬆動的地板',a:'撬開地板',o:'地板暗格',s:'這幾塊地板的顏色不一樣，踩起來是空的',m:['sfl0','sfl1'],t:2.4},safe:{n:'掛歪的畫',a:'打開',o:'牆裡的保險箱',s:'這幅畫掛歪了，後面好像有東西',m:['spc0','spc1'],w:1},dig:{n:'翻過的土',a:'挖開',o:'埋起來的箱子',s:'這裡的土被翻過，還插了記號',m:['sdg0','sdg1'],box:1,t:4},log:{n:'塞著布的樹幹',a:'把布拉出來',o:'樹幹裡的東西',s:'倒下的樹幹裡塞著一塊布',m:['srag','srag1'],t:1.6},vent:{n:'少一顆螺絲的通風口',a:'拆開通風口',o:'通風口裡的東西',s:'通風口少了一顆螺絲，邊緣沒有灰塵',m:['svt0','svt1'],w:1,t:2.6},rope:{n:'綁在樁上的繩子',a:'把繩子拉上來',o:'泡在水裡的箱子',s:'木樁上綁著一條繩子，另一頭沉在水裡',m:['ropep','ropep'],box:1,t:3},seat:{n:'車門夾著的背帶',a:'翻座椅底下',o:'座椅底下的包',s:'廢車的車門夾著一條背帶',m:['srag','srag1'],t:2.4},panel:{n:'做了記號的鐵板',a:'撬開鐵板',o:'貨櫃夾層',s:'貨櫃旁邊的鐵板畫了一個叉',m:['spn0','spn1'],w:1,t:3},stone:{n:'鬆動的石塊',a:'搬開石塊',o:'底座裡的東西',s:'底座有一塊石頭沒有卡緊',m:['sst0','sst1'],w:1,t:2},grave:{n:'剛翻過土的墳',a:'挖開',o:'墳裡的箱子',s:'這座墳的土是新的，碑上卻寫著三十年前',m:['sdg0','sdg1'],box:1,t:5},hay:{n:'鼓起來的乾草堆',a:'撥開乾草',o:'乾草堆裡的東西',s:'乾草堆底下鼓鼓的',m:['srag','srag1'],t:2},hatch:{n:'上鎖的地窖門',a:'輸入密碼',o:'老班長的地窖',s:'樹林裡有一扇鐵門蓋在地上',m:['cellar','hatcho'],t:2.4}};
// 各種地方：每一輪放幾個、裡面有什麼（戰利品表、額外一定有的東西擇一）
export const AR={home:{n:'民宅',c:12,l:[['ward',.7],['ammo',.35],['drawer',1]],x:[{'w:revolver':1,a9:18},{watch:2,wine:1,choco:3},{antib:1,pills:2},{can:4,water:3}]},yard:{n:'後院',c:6,l:[['tools',1],['kitchen',.9]],x:[{can:4,fuel:1},{'w:axe:80':1},{fert:4,s_melon:3}]},wood:{n:'森林',c:6,l:[['armory',.8],['kitchen',.7]],x:[{a308:12,mre:2},{mre:3,rope:1},{'w:sniper':1,a308:10},{'w:bow':1,arrow:14}]},farm:{n:'農場',c:3,l:[['farm',1.1],['tools',.8]],x:[{fert:6,s_spud:5},{fuel:3},{'w:shotgun':1,a12:12},{'w:lever':1,a308:12}]},water:{n:'水邊',c:4,l:[['armory',.7],['kitchen',.8]],x:[{lure:3,wine:1},{mre:3,a9:30},{alcohol:2,bandage:4},{'w:harpg':1,harp:4}]},park:{n:'公園',c:2,l:[['drawer',1.2],['kitchen',.8]],x:[{smokes:4,wine:1},{bag2:1}]},church:{n:'教堂',c:2,l:[['ward',1.1],['kitchen',.7]],x:[{wine:3,alcohol:3},{watch:3,antib:1}]},school:{n:'學校',c:2,l:[['school',1.5],['books',1]],x:[{bk_gun:1,bk_aid:1},{candy:6,choco:4,flash:1}]},hosp:{n:'醫院',c:2,l:[['pharm',.9],['ward',1]],x:[{antib:3},{aid:2,serum:1}]},police:{n:'警察局',c:1,l:[['armory',1.5],['ammo',.8]],x:[{'w:smg':1,a9:60,vest:1}]},shop:{n:'商店',c:5,l:[['till',1.2],['elecs',.6],['mart',.4]],x:[{lockpick:2,flash:1},{parts:5},{smokes:5,coffee:3},{knife:0,tape:4,wire:3}]},ware:{n:'倉庫',c:3,l:[['ware',1],['elecs',.6]],x:[{engine:1,parts:4},{metal:8,powder:3},{fuel:3}]},junk:{n:'廢車場',c:2,l:[['tools',1.1],['trunk',1]],x:[{engine:2,fuel:1},{'w:crow:150':1,jerry:1,parts:3}]},base:{n:'軍營',c:2,l:[['army',1.2],['armory',.8]],x:[{gren:3},{'w:ak':1,a556:60}]},lab:{n:'生技大樓',c:1,l:[['labs',1.5],['pharm',.7]],x:[{serum:1,antib:2}]},cellar:{n:'地窖',c:1,l:[['army',2.2],['armory',1.6],['ammo',1.4],['pharm',.8]],x:[{mre:8,serum:1,c4:1,'w:ak':1,fuel:3,aid:2,gren:3}]},
 etown:{n:'東區民宅',c:8,l:[['ward',.7],['drawer',1.1],['ammo',.3]],x:[{'w:revolver':1,a9:18},{ring:1,watch:1,whisk:1},{can:4,rice:2},{antib:1,bandage:3}]},eshop:{n:'東區店家',c:7,l:[['tools',.7],['stash',.7]],x:[{coinc:2,ring:1},{a45:24},{fuel:2,mtool:1},{a22:60,'w:knife':1}]},epub:{n:'車站、學校和辦公樓',c:6,l:[['armory',.6],['ward',.8]],x:[{a556:40},{medk:1},{gren:2},{'w:smg':1,a9:40},{chip:3,batt:4}]},ewood:{n:'東邊的樹林',c:4,l:[['armory',.7],['kitchen',.7]],x:[{a762:30,mre:2},{'w:bow':1,arrow:16},{rope:2,fuel:2}]}};
const EX={note:0,knife:0};
let C=[],ON=[],by=new Map(),V=new Map(),seedOn=null,pT=0;
export const PIC=new Map(); // 房子 → 這面牆有畫後保險箱的位置，掛別的畫時避開

// ---- 找出所有可以藏東西的地方。只跑一次，之後每一輪從裡面挑
let sd=1;const rnd=()=>{sd=(sd*16807)%2147483647;return(sd-1)/2147483646},rr=(a,b)=>a+rnd()*(b-a);
function reach(b){const w=(b.x1-b.x0)*2,h=(b.z1-b.z0)*2,X0=b.x0*2,Z0=b.z0*2,f=b.ops.find(o=>o.front&&o.k!='win')||b.ops.find(o=>o.ext&&o.k!='win');const R=new Uint8Array(w*h);if(!f)return()=>false;const sx=Math.floor((f.x-(f.ax?0:f.out*.7))*2)-X0,sz=Math.floor((f.z-(f.ax?f.out*.7:0))*2)-Z0,q=[[sx,sz]];while(q.length){const[i,j]=q.pop();if(i<0||j<0||i>=w||j>=h||R[j*w+i])continue;const c=(Z0+j)*CW+X0+i;if(Gd.base[c]||Gd.wn.has(c))continue;R[j*w+i]=1;q.push([i+1,j],[i-1,j],[i,j+1],[i,j-1])}return(x,z)=>{const i=Math.floor(x*2)-X0,j=Math.floor(z*2)-Z0;return i>=0&&j>=0&&i<w&&j<h&&!!R[j*w+i]}}
const RN={L:'客廳',B:'臥室',D:'小房間',H:'走廊',K:'廚房',S:'儲藏室',O:'辦公室',G:'車庫',M:'賣場',N:'座位區',X:'廚房',Y:'大廳',C:'教室',U:'書庫',W:'病房',P:'藥局',R:'庫房',E:'倉庫裡',V:'禮拜堂',Q:'牢房',I:'大廳',Z:'實驗室',J:'穀倉裡',T:'廁所'};
export const gen2=()=>gen(1);
export function gen(E){if(!E){C=[];PIC.clear()}sd=E?70707:52361;const add=(k,ar,x,z,o={})=>{const c={i:C.length,k,ar,x:+x.toFixed(2),z:+z.toFixed(2),r:o.r||0,y:o.y||0,h:o.h||'',b:o.b||null,nx:o.nx||0,nz:o.nz||0};C.push(c);return c};
 const doorN=(b,x,z,r)=>b.ops.some(o=>o.k!='win'&&Math.hypot(o.x-x,o.z-z)<r);
 const floor=(b,ar,ks)=>{const ok=reach(b),L=b.rooms.filter(r=>ks.includes(r.k));for(let t=0;t<40&&L.length;t++){const r=L[rnd()*L.length|0],q=rnd()<.5?1:0,hw=q?.28:.48,hd=q?.48:.28;const x=rr(r.x0+.6,r.x1-.6),z=rr(r.z0+.5,r.z1-.5);if(doorN(b,x,z,1.15)||[[0,0],[1,1],[-1,1],[1,-1],[-1,-1]].some(([a,e])=>Gd.blocked(x+a*hw,z+e*hd))||!ok(x,z))continue;if(b.fur.some(f=>/rug/.test(f.t)&&Math.abs(f.x-x)<f.hw+hw&&Math.abs(f.z-z)<f.hd+hd))continue;return add('floor',ar,x,z,{b,r:q*H_,y:.048,h:RN[r.k]||''})}return null};
 const wall=(b,ar,k,ks,y)=>{const ok=reach(b);for(let t=0;t<60;t++){const s=b.segs[rnd()*b.segs.length|0];if(s.q1-s.q0<1.8)continue;const side=s.ext?-s.out:rnd()<.5?-1:1;const u=rr(s.q0+.6,s.q1-.6);if(s.ops.some(o=>Math.abs(o.at-u)<o.w/2+.55))continue;const x=s.ax?u:s.p+side*.115,z=s.ax?s.p+side*.115:u,nx=s.ax?0:side,nz=s.ax?side:0;const r=b.roomAt(x+nx*.3,z+nz*.3);if(!r||!ks.includes(r.k)||!ok(x+nx*.55,z+nz*.55)||!ok(x+nx*.95,z+nz*.95))continue;if(b.fur.some(f=>(k=='safe'?f.h>1.1:f.h>.2)&&Math.abs(f.x-x)<f.hw+.5&&Math.abs(f.z-z)<f.hd+.5))continue;if(b.ops.some(o=>o.k!='win'&&Math.hypot(o.x-x,o.z-z)<1.25))continue;const c=add(k,ar,x,z,{b,r:s.ax?(side>0?0:Math.PI):(side>0?H_:-H_),y,h:RN[r.k]||'',nx,nz});(PIC.get(b)||PIC.set(b,[]).get(b)).push([x,z]);return c}return null};
 const digs=(ar,x0,z0,x1,z1,n,h,k='dig')=>{let m=0;for(let t=0;t<n*30&&m<n;t++){const x=rr(x0,x1),z=rr(z0,z1);if([[0,0],[.8,0],[-.8,0],[0,.8],[0,-.8]].some(([a,e])=>Gd.blocked(x+a,z+e)||!soil(x+a,z+e)))continue;if(C.some(c=>Math.hypot(c.x-x,c.z-z)<7))continue;add(k,ar,x,z,{r:rnd()*6,h,y:.01});m++}};
 if(E){// 東區：另外算數量，原本那些的位置不受影響
  for(const b of TN.blds.slice(RG.b)){if(/temp|mkt|shed/.test(b.plan))continue;if(b.kind=='house'){if(rnd()<.2)floor(b,'etown','LBD');if(rnd()<.16)wall(b,'etown','safe','LBD',1.5)}else if(b.kind=='shop'){if(rnd()<.3)wall(b,'eshop','vent','SM',.42);if(rnd()<.14)floor(b,'eshop','SM')}else{wall(b,'epub','vent','OSYHRCE',.42);wall(b,'epub','safe','OYCU',1.5)}}
  for(let j=0;j<9;j++)for(let i=10;i<20;i++){const t=typ(i,j),x=i*BP,z=j*BP;if(t=='f')digs('ewood',x+7,z+7,x+57,z+57,2,'樹林裡');if(t=='a')digs('ewood',x+7,z+7,x+57,z+57,1,'田邊');if(t=='V')digs('ewood',x+9,z+9,x+55,z+55,1,'機場的草地')}
  by=new Map(C.map(c=>[c.i,c]));seedOn=null;return}
 for(const b of TN.blds){const pub=b.kind=='shop'||b.kind=='public';if(b.own)continue;if(b.kind=='house'){if(rnd()<.72)floor(b,'home','LBDO');if(rnd()<.55)wall(b,'home','safe','LBDO',1.5);if(rnd()<.6)digs('yard',b.x0-6,b.z0-6,b.x1+6,b.z1+6,1,'後院')}
  else if(b.plan=='school'){wall(b,'school','vent','CHOU',.42);wall(b,'school','vent','CXHU',.42);wall(b,'school','safe','OCU',1.5);floor(b,'school','CU')}else if(b.plan=='hosp'){wall(b,'hosp','vent','WYPH',.42);wall(b,'hosp','vent','WSYH',.42);wall(b,'hosp','safe','OPY',1.5)}else if(b.plan=='police'){wall(b,'police','vent','OYHR',.42);wall(b,'police','safe','OY',1.5)}else if(b.plan=='lab'){wall(b,'lab','vent','ZYHI',.42);wall(b,'lab','safe','ZYH',1.5)}else if(b.plan=='ware'){wall(b,'ware','vent','OSYE',.42);wall(b,'ware','safe','OY',1.5)}
  else if(b.kind=='shop'){wall(b,'shop','vent','SOTXGPM',.42);wall(b,'shop','safe','OSNU',1.5);if(rnd()<.4)floor(b,'shop','OSUN')}else if(b.kind=='barn'){const f=b.fur.filter(f=>f.t=='hay');if(f.length){const q=f[rnd()*f.length|0],a=Math.atan2(b.cx-q.x,b.cz-q.z);add('hay','farm',q.x+Math.sin(a)*(Math.max(q.hw,q.hd)+.05),q.z+Math.cos(a)*(Math.max(q.hw,q.hd)+.05),{b,h:'乾草堆',y:.04,r:a})}}
  else if(b.plan=='church'){wall(b,'church','vent','SOV',.42);floor(b,'church','OS')}}
 for(let j=0;j<9;j++)for(let i=0;i<10;i++){const t=typ(i,j),x=i*BP,z=j*BP;if(t=='f')digs('wood',x+6,z+6,x+58,z+58,2,'樹林裡');if(t=='a')digs('farm',x+7,z+7,x+57,z+57,2,'田邊');if(t=='k')digs('park',x+8,z+8,x+56,z+56,3,'草地');if(t=='B')digs('base',x+9,z+9,x+55,z+50,2,'營區空地')}
 for(const p of TN.props){if(p.hid)continue;const t=typ(Math.floor(p.x/BP),Math.floor(p.z/BP));if(p.m=='fallen'&&t=='f'){const e=rnd()<.5?1:-1,L=1.95*p.s,x=p.x+Math.cos(p.r)*L*e,z=p.z-Math.sin(p.r)*L*e;if(!Gd.blocked(x+Math.cos(p.r)*.5*e,z-Math.sin(p.r)*.5*e))add('log','wood',x,z,{h:'倒下的樹幹',y:.02,r:rnd()*6})}
  else if(/^grave/.test(p.m)&&t=='N'&&rnd()<.22){const x=p.x,z=p.z+1.15;if(!Gd.blocked(x,z)&&!Gd.blocked(x,z+.5))add('grave','church',x,z,{h:'墓園',y:.01})}
  else if(/^cont[rg]$/.test(p.m)&&!p.y&&(t=='W'||t=='B'||t=='T')){const s=A.size[p.m],c=Math.cos(p.r),e=Math.sin(p.r);for(const q of[1,-1]){const d=s[2]/2*p.s+.03,u=rr(-.25,.25)*s[0],x=p.x+u*c+d*q*e,z=p.z-u*e+d*q*c,nx=q*e,nz=q*c;if(Gd.blocked(x+nx*.6,z+nz*.6)||Gd.blocked(x+nx*1.1,z+nz*1.1))continue;add('panel',t=='B'?'base':'ware',x,z,{r:p.r+(q<0?Math.PI:0),h:'貨櫃',nx,nz});break}}
  else if(p.m=='statue'||p.m=='fount'){const s=A.size[p.m],q=p.m=='fount'?1.78:s[2]/2*p.s+.02;add('stone',t=='k'?'park':t=='H'?'hosp':t=='N'?'church':'park',p.x,p.z+q,{h:p.m=='fount'?'噴水池':'雕像底座',nz:1})}}
 for(const l of Wt.LK){for(const d of l.docks||[])add('rope','water',d.post[0],d.post[1],{h:l.n+'的碼頭',y:-.12,r:d.hw>d.hd?0:H_,b:null});for(let t=0,n=0;t<60&&n<(l.k=='lake'?3:1);t++){const a=rr(0,6.283);for(let q=0;q<60;q+=.25){const x=l.x+Math.cos(a)*q,z=l.z+Math.sin(a)*q;if(Wt.sd(l,x,z)<-.42){if(!Gd.blocked(x,z)&&!Gd.blocked(x+Math.cos(a)*.6,z+Math.sin(a)*.6)&&!C.some(c=>Math.hypot(c.x-x,c.z-z)<6)){add('rope','water',x-Math.cos(a)*.25,z-Math.sin(a)*.25,{h:l.n+'岸邊',y:-.16,r:Math.atan2(-Math.cos(a),-Math.sin(a))});n++}break}}}}
 TN.cars.forEach((c,i)=>{if(!c.wreck||typ(Math.floor(c.x/BP),Math.floor(c.z/BP))!='y')return;for(const s of[1,-1]){const x=c.x+Math.cos(c.r)*1.08*s,z=c.z-Math.sin(c.r)*1.08*s,u=c.x+Math.cos(c.r)*1.7*s,v=c.z-Math.sin(c.r)*1.7*s;if(!Gd.blocked(u,v)){add('seat','junk',x,z,{h:'報廢的車',r:c.r+H_*s,y:.02});break}}});
 // 地窖固定在樹林深處
 for(const[x0,z0]of L_?L_.hatch.map(([i,j])=>[i*BP+32,j*BP+32]):[[22,96],[100,30],[40,84]]){let ok=0;for(let t=0;t<80&&!ok;t++){const x=x0+rr(-14,14),z=z0+rr(-14,14);let c=1;for(let a=-1.5;a<=1.5&&c;a+=.5)for(let b=-1.5;b<=1.5&&c;b+=.5)if(Gd.blocked(x+a,z+b)||!soil(x+a,z+b))c=0;if(c){add('hatch','cellar',x,z,{h:'樹林深處',r:0});ok=1}}if(ok)break}
 by=new Map(C.map(c=>[c.i,c]));seedOn=null}

// ---- 這一輪用哪些
export function active(){const S=G.S;if(!S||!C.length)return[];if(seedOn===S.seed)return ON;seedOn=S.seed;const R=O.rng('stash');ON=[];for(const ar in AR){const L=C.filter(c=>c.ar==ar);for(let i=L.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[L[i],L[j]]=[L[j],L[i]]}
  // 同一種地方盡量混不同的藏法
  const pick=[],K={};for(let n=0;n<AR[ar].c&&L.length;n++){let bi=0,bs=1e9;L.forEach((c,i)=>{const s=(K[c.k]||0)*10+i*.01+(pick.some(p=>Math.hypot(p.x-c.x,p.z-c.z)<18)?25:0);if(s<bs){bs=s;bi=i}});const c=L.splice(bi,1)[0];K[c.k]=(K[c.k]||0)+1;pick.push(c)}ON.push(...pick)}
 // 三張密碼紙片：教堂、警察局、水邊各一
 for(const c of ON)c.code=0;['church','police','water'].forEach((ar,i)=>{const c=ON.find(c=>c.ar==ar);if(c)c.code=i+1});return ON}
const st=c=>G.S.hs?.[c.i]||0; // 1 看過線索 2 發現了 4 打開過
const set=(c,v)=>{const S=G.S;(S.hs||(S.hs={}))[c.i]=st(c)|v};
export const codes=()=>[1,2,3].filter(i=>G.S.flags['cd'+i]).length;
export const total=()=>{const L=active();return[L.filter(c=>st(c)&4).length,L.length]};
export function byArea(){const o={};for(const c of active()){const e=o[c.ar]||(o[c.ar]=[0,0]);e[1]++;if(st(c)&4)e[0]++}return Object.entries(o).map(([k,[a,b]])=>[AR[k].n,a,b])}
// 用附近的地標描述位置
// 地窖在家的哪一邊
export const hdir=()=>{const c=C.find(c=>c.k=='hatch'),h=TN.home;return c&&h?D8[Math.round(Math.atan2(c.x-h.cx,c.z-h.cz)/(Math.PI/4)+8)%8]:'西北邊'};
const D8=['南邊','東南邊','東邊','東北邊','北邊','西北邊','西邊','西南邊'];
export function where(c){let z=null,m=1e9;for(const q of TN.zones){const d=Math.hypot(q.x-c.x,q.z-c.z)*(q.w?1.25:1);if(d<m){m=d;z=q}}const nm=z.k=='home'?'你家':z.n;if(c.ar=='water')return c.h;const b=c.b;if(b&&b.kind!='house'&&b.kind!='barn')return`${b.name}的${c.h}`;const d=m<13?'旁邊':D8[Math.round(Math.atan2(c.x-z.x,c.z-z.z)/(Math.PI/4)+8)%8];return`${nm}${d}${b?'那間'+(b.name=='民宅'?'民宅':b.name)+'的'+c.h:'的'+(c.h||'空地')}`}
const HOW={floor:'地板底下',safe:'畫後面的牆裡',dig:'土裡，上面插著木條',log:'樹幹裡',vent:'通風口裡',rope:'水底，繩子綁在樁上',seat:'座椅底下',panel:'夾層，外面畫了叉',stone:'石塊後面',grave:'墳裡，碑是舊的，土是新的',hay:'乾草堆底下',hatch:'地下'};
const LT=[c=>`「如果我沒回來，東西在${where(c)}，${HOW[c.k]}。你拿去用。」`,c=>`「別告訴別人。${where(c)}，${HOW[c.k]}。夠我們撐兩個禮拜。」`,c=>`「老婆：我把東西藏在${where(c)}，${HOW[c.k]}。先不要動。」`,c=>`「給找到這張紙的人：${where(c)}，${HOW[c.k]}。我用不到了，祝你好運。」`,c=>`「備忘：${where(c)}。${HOW[c.k]}。不要再忘記了！」`];
const PC=['','「……數字的第一段是 7。剩下的在別人手上。──老班長」','「……中間那段是 24。地窖在@的樹林裡。──老班長」','「……最後是 13。門很重，用力拉。──老班長」'];
// 讀紙條：挑一個還不知道的藏匿點
export function read(){if(Ld.more()&&Ld.note()){O.take('note');G.ui.hud();return}const S=G.S,L=active().filter(c=>!(st(c)&5)&&c.k!='hatch');O.take('note');if(!L.length)return G.ui.story('紙條','字跡糊掉了，看不出寫了什麼。');const c=L[Math.floor(Math.random()*L.length)];set(c,1);const n=active().filter(c=>st(c)&1).length;sfx('page',.8);S.log.push([Math.max(0,S.day),`紙條：${where(c)}，${HOW[c.k]}。`]);G.ui.story('寫著字的紙條',LT[(c.i+n)%LT.length](c)+`<br><br>${dirT(c)}。線索抄在任務的「隱藏物資」裡了。`);G.ui.hud()}
export function reveal(n){const L=active().filter(c=>!st(c)&&c.k!='hatch');for(let i=0;i<n&&L.length;i++)set(L.splice(Math.floor(Math.random()*L.length),1)[0],1)}

// ---- 打開
const need=c=>{const S=G.S,w=(...k)=>S.weps.some(w=>k.includes(w.id)),pry=w('crow','axe','wrenchw','hammerw')||O.tool('hammer');switch(c.k){case'dig':case'grave':return digger()?null:'要有鋤頭或鐵鏟';case'floor':return pry||w('knife','machete')?null:'要有撬棍、鐵鎚或刀子';case'panel':return pry?null:'要有撬棍或鐵鎚';case'vent':return O.tool('sdriver')||pry||w('knife')?null:'要有螺絲起子、刀子或撬棍'}return null};
const pub=c=>g.live()?null:/^(yard|home|shop|school|hosp|police|ware|junk|base|lab|church|etown|eshop|epub)$/.test(c.ar)?'現在動手會被報警':null;
function loot(c){const S=G.S,id='h'+c.i;if(S.cont[id])return S.cont[id];const o={},a=AR[c.ar],q=[1.15,1,.88,1.3][S.diff];for(const[tb,k]of a.l){const r=O.roll(tb,id+tb,k*q);for(const i in r)if(i!='note')o[i]=(o[i]||0)+r[i]}const R=O.rng(id),x=a.x[Math.floor(R()*a.x.length)];for(const i in x)if(x[i])o[i]=(o[i]||0)+x[i];/* 前三天還不會有結局要用的東西，換成手榴彈 */if(o.c4&&O.early()){delete o.c4;o.gren=(o.gren||0)+2}return S.cont[id]=o}
const view=c=>{const t=HT[c.k];loot(c);G.ui.open('cont',{id:'h'+c.i,n:t.o,cap:c.k=='hatch'?260:90})};
function opened(c){const S=G.S,t=HT[c.k];const first=!(st(c)&4);set(c,6);view(c);sfx(c.box||t.box?'creak':'open',.7);if(!first)return;gain('srch',c.k=='hatch'?60:16);if(c.k=='grave'){S.mood=Math.max(0,S.mood-9);say('你小聲說了對不起')}if(c.code&&!S.flags['cd'+c.code]){S.flags['cd'+c.code]=1;const n=codes();S.log.push([Math.max(0,S.day),PC[c.code].replace('@',hdir())]);setTimeout(()=>{say(`箱子裡有一張密碼紙片（${n}/3）`);sfx('ok2',.8)},500);if(n>=3){const h=active().find(c=>c.k=='hatch');if(h)set(h,1);setTimeout(()=>say('三段密碼湊齊了！地窖在'+hdir()+'的樹林裡，線索寫在任務裡'),2600)}}else if(c.code)0;if(c.k=='hatch'){S.log.push([Math.max(0,S.day),'你打開了老班長的地窖。他準備了一輩子，最後沒有用到。']);sfx('win',.6);G.ui.banner('老班長的地窖','牆上寫著：「給撐到最後的人。」')}award()}
// 找到的數量夠多，下一輪也帶得走
const MS=[[5,2],[12,3],[22,4],[36,6]];
function award(){const S=G.S,n=total()[0];for(const[k,p]of MS)if(n>=k&&(S.flags.hm||0)<k){S.flags.hm=k;G.M.pts=(G.M.pts||0)+p;g.saveMeta();setTimeout(()=>{G.ui.banner(`找到 ${k} 個藏匿點`,`獲得 ${p} 點輪迴記憶`);sfx('ok',.7)},1400)}}
function open(c){const t=HT[c.k],go=()=>opened(c);if(c.k=='grave'||c.k=='dig')G.P.spend(10);
 if(c.k=='rope')return g.busy(t.t,t.a,go,{anim:'Push_Loop',tick:()=>{if(Math.random()<.08){sfx('water',.35,1.2,c.x,c.z);Wt.ripple(c.x+c.nx,c.z+c.nz,.8,.4)}}});
 g.busy(t.t*(1-.03*lvl('srch')),t.a,()=>{if(c.k!='log'&&c.k!='hay')G.nz(c.x,c.z,c.k=='panel'||c.k=='vent'?13:8,'bang');go()},{anim:c.k=='dig'||c.k=='grave'?'TreeChopping_Loop':HT[c.k].w&&c.k!='vent'&&c.k!='stone'?'Interact':'Fixing_Kneeling',tick:()=>{if(Math.random()<.07){sfx({dig:'gstep1',grave:'gstep3',floor:'wood3',panel:'metal2',vent:'metal3',stone:'gstep2'}[c.k]||'cloth',.5);if(c.k=='dig'||c.k=='grave')fx.dust(c.x+rn(-.4,.4),c.z+rn(-.4,.4),2,0x5b4129)}}})}
export function acts(add){const S=G.S,P=G.P;if(P.car)return;const hb=bldAt(P.x,P.z);for(const c of active()){const dx=c.x-P.x,dz=c.z-P.z;if(dx*dx+dz*dz>9)continue;const v=st(c);if(!(v&2))continue;if((c.b||null)!==(hb||null))continue;const x=c.x+c.nx*.3,z=c.z+c.nz*.3,d=Math.hypot(x-P.x,z-P.z);if(d>(c.k=='hatch'?2.1:1.45))continue;const t=HT[c.k];if(v&4){const q=S.cont['h'+c.i];if(q&&!Object.keys(q).length)continue;add(d*.6,c.x,c.z,-.3,()=>({x:c.x,z:c.z,y:c.y+(t.w?.1:.4),n:t.o,acts:[{n:'查看',do:()=>view(c),off:null}]}));continue}
  add(d*.5,c.x,c.z,-.25,()=>{const L=[],q=(n,do_,off)=>L.push({n,do:do_,off:off||null}),pb=pub(c);if(c.k=='hatch'){const n=codes();q(t.a,()=>open(c),n<3?`密碼少了 ${3-n} 段。教堂、警察局和水邊的藏匿點各有一張紙片`:null)}
   else if(c.k=='safe'){if(v&1)q('照紙條上的密碼開',()=>g.busy(1.6,'轉密碼',()=>opened(c)),pb);q('開鎖',()=>g.busy(4-.25*lvl('mech'),'開保險箱',()=>{if(Math.random()<.4+.09*lvl('mech')){gain('mech',12);opened(c)}else{say('沒打開',1);gain('mech',4);if(lvl('mech')<3&&Math.random()<.28){O.take('lockpick');say('開鎖工具斷了',1)}}}),pb||(S.inv.lockpick>0?null:'要有開鎖工具，或寫著密碼的紙條'));q('硬撬（很吵）',()=>g.busy(5,'硬撬保險箱',()=>{G.nz(c.x,c.z,30,'break');sfx('metal1',1);opened(c)},{tick:()=>{if(Math.random()<.05){sfx('metal2',.7);G.nz(c.x,c.z,20,'bang')}}}),pb||(S.weps.some(w=>['crow','axe','hammerw'].includes(w.id))?null:'要有撬棍或斧頭'))}
   else q(t.a,()=>open(c),pb||need(c));return{x:c.x,z:c.z,y:t.w&&c.k!='stone'?c.y||.7:c.y+.4,n:t.n,acts:L}})}}

// ---- 發現：靠近、慢下來，才看得出不對勁
let near9=new Set(),aw=null;
export function tick(dt){const S=G.S,P=G.P;const L=active();
 for(const c of L){const d=Math.hypot(c.x-P.x,c.z-P.z);let e=V.get(c.i);const v=st(c)&4?1:0;if(d>(isPhone?46:58)){if(e){e.g.removeFromParent();V.delete(c.i)}continue}if(!e||e.v!==v){e?.g.removeFromParent();V.set(c.i,e=build(c,v))}}
 if((pT-=dt)>0||P.car||P.dead||G.sleep)return;const q=.2-pT;pT=.2;if(!S.hs)S.hs={};const hb=bldAt(P.x,P.z)||null,mv=Math.hypot(P.vx,P.vz);
 for(const c of L){const d=Math.hypot(c.x-P.x,c.z-P.z);if(d>10)continue;const v=st(c);if(v&6)continue;if((c.b||null)!==hb)continue;
  if(!near9.has(c.i)&&d<8.5&&(g.live()||!pub(c))){near9.add(c.i);if(v&1)say('就在這附近，慢慢找');else if(Math.random()<.4+.09*lvl('srch'))say('這附近好像藏著什麼')}
  const R=c.k=='hatch'?5:3.3;if(d>R)continue;const lit=G.nt<.5||g.litHere();c.pc=(c.pc||0)+q*(1+.25*lvl('srch'))*(P.crouch?1.7:1)*(mv>4?.35:mv>1?.75:1.2)*(v&1?2.4:1)*(lit?1:.45)*(1.25-d/R*.5);if(c.pc>2)spot(c)}
 const n=total()[0];if(aw!==n){if(aw!=null&&n>aw)award();aw=n}}
export const left=()=>active().filter(c=>!(st(c)&6)&&c.k!='hatch'),nose=(c,q)=>{if(!(st(c)&6))q?set(c,2):spot(c)};
function spot(c){set(c,2);say(HT[c.k].s);sfx('ok2',.55);gain('srch',9);for(let i=0;i<8;i++)puff(c.x+c.nx*.2+rn(-.35,.35),c.y+rn(.1,.5),c.z+c.nz*.2+rn(-.35,.35),{vy:rn(.3,.8),c:0xffe2a0,a:1.2,s0:.07,s1:.02,life:rn(.5,.9),add:true,drag:.6})}
function build(c,v){const t=HT[c.k],G_=new T.Group(),m=prop(t.m[v]);if(t.w&&c.b)m.material=cutProp();G_.add(m);G_.position.set(c.x,c.y+(c.b||t.w?0:0),c.z);G_.rotation.y=c.r;if(c.k=='rope'){G_.rotation.y=c.r}if(v&&t.box){const b=prop('chesto');b.scale.setScalar(.85);if(c.k=='rope')b.position.set(.75,.1-c.y-.1,0);else b.position.y=-.16;G_.add(b)}if(c.k=='hatch'&&!c.sol){}X.scene.add(G_);return{g:G_,v}}
export function reset(){V=new Map();near9=new Set();aw=null;for(const c of C)c.pc=0;seedOn=null}
// 地圖上的記號
// 線索只寫文字：在哪、藏在哪裡，還有離家大概的方向和距離。不標在地圖上
const D8_=['北','東北','東','東南','南','西南','西','西北'];export const dirT=c=>{const h=TN.home,dx=c.x-h.cx,dz=c.z-h.cz,d=Math.hypot(dx,dz);return d<25?'就在你家旁邊':`從你家往${D8_[(Math.round(Math.atan2(dx,-dz)/.7854)+8)%8]}大約 ${Math.round(d/10)*10} 公尺`};
export const clues=()=>active().filter(c=>st(c)&1&&!(st(c)&4)).map(c=>({n:c.k=='hatch'?'老班長的地窖：'+hdir()+'的樹林裡':`${where(c)}，${HOW[c.k]}`,d:dirT(c)}));
export const dbg=()=>({C,ON:active(),st,spot,set,open,opened,near9});

// 後來才蓋的廠區壓到藏匿點時，挪到旁邊的空地（編號不變）
export const clearOf=(inA,free)=>{for(const c of C)if(!c.b&&inA(c.x,c.z)){const p=free(c.x,c.z);c.x=+p[0].toFixed(2);c.z=+p[1].toFixed(2)}};
