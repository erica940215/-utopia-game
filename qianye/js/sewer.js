// 地下水道：鋪在整座小鎮的馬路底下，從路上的人孔蓋爬下去。
// 座標和地面上一樣，只是 z 加上 UZ，所以殭屍、槍、尋路都照原本的方式運作
import {A,T,U,Batch,surf,prop} from './assets.js';
import {X,softEdge,CUT,cutMat,cutIn,cutProp,camera,fx,puff,isPhone,calm} from './gfx.js';
import {G,rn,pick,clamp,people,nearP,minD,late,gain,lvl} from './actors.js';
import {TS,TN,Gd,W,H,UZ,GH,FZ,gz,flAt,isF,CW,CH,P as BP,GX,GZ,OX,OW,roadV,roadH} from './town.js';
import {ST,stream,innTick} from './stream.js';
import * as O from './ops.js';
import * as g from './game.js';
import {sfx,loop} from './sfx.js';
import * as Bm from './base.js';
const HP=Math.PI/2,CS=32,TH=2.62;
const say=(t,b)=>G.say(t,b);
// ---- 平面圖：一格一公尺。0 土 1 走道 2 水道 3 房間 4 鐵格橋（下面是水） 5 地下室 6 地下室的車道
const C=new Uint8Array(W*H);
export const cell=(x,z)=>{x=Math.floor(x);z=Math.floor(z);return x<0||z<0||x>=W||z>=H?0:C[z*W+x]};
export const UZ_=UZ;
export const isU=z=>z>UZ-2&&z<FZ-2;// 這個 z 是不是在下水道
export const fz=(z,x=G.P.x)=>gz(x,z);// 換算成地圖上的位置
export const lz=(z,x)=>fz(z,x)+(isU(G.P.z)?UZ:isF(G.P.z)?flAt(G.P.x,G.P.z)?.dz||0:0);// 換到我這一層
let sd=1;const rnd=()=>{sd=(sd*16807)%2147483647;return(sd-1)/2147483646},rr=(a,b)=>a+rnd()*(b-a),ri=(a,b)=>Math.floor(rr(a,b+1)),rp=a=>a[Math.floor(rnd()*a.length)];
export let MH=[],SG=[],RM=[],LP=[];let BRG=[],DC=[],CT=[],PP=[],WL=[],genned=false;
const byC=new Map(),ty=v=>v>4?v:1;
// 一段：{i,ax(1 南北向),c 中線,a 起點} 長度都是 64
// 換一座小鎮：全部清掉重挖
export function wipe(){genned=false;C.fill(0);MH=[];SG=[];RM=[];LP=[];BRG=[];DC=[];CT=[];PP=[];WL=[];JK=[];XT=0;byC.clear();base=null;nL=[];nK=''}
export function gen(){if(genned)return;genned=true;dig(0)}
// 東區的下水道：接在舊的後面挖，舊的走道、房間、櫃子編號都不動
export function gen2(){dig(1)}
function dig(E){sd=E?31771:90917;const K0=E?OX:1,K1=E?GX:OX,I0=E?OX-1:0,n0=SG.length,r0=RM.length,b0=BRG.length,p0=PP.length,old=E?C.slice():null,X1=E?W:OW;
 const put=(x0,z0,x1,z1,v,f)=>{for(let z=Math.max(0,z0);z<Math.min(H,z1);z++)for(let x=Math.max(0,x0);x<Math.min(W,x1);x++){const i=z*W+x;if(!f||f(C[i]))C[i]=v}};
 for(let k=K0;k<K1;k++)for(let j=0;j<GZ;j++)if(roadV(k,j))SG.push({i:SG.length,ax:1,c:k*BP,a:j*BP});
 for(let k=1;k<GZ;k++)for(let i=I0;i<K1;i++)if(roadH(i,k))SG.push({i:SG.length,ax:0,c:k*BP,a:i*BP});const NS=SG.slice(n0);
 for(const s of NS)s.ax?put(s.c-3,s.a-3,s.c+3,s.a+BP+3,1):put(s.a-3,s.c-3,s.a+BP+3,s.c+3,1);
 // 三叉以上的路口挖大一點
 const deg=(k,m)=>(roadV(k,m)?1:0)+(roadV(k,m-1)?1:0)+(roadH(k,m)?1:0)+(roadH(k-1,m)?1:0);const JN=[];for(let k=K0;k<K1;k++)for(let m=1;m<GZ;m++){const d=deg(k,m);if(d>2){put(k*BP-6,m*BP-6,k*BP+6,m*BP+6,1);JN.push([k*BP,m*BP,d])}}
 for(const s of NS)s.ax?put(s.c-1,s.a-1,s.c+1,s.a+BP+1,2):put(s.a-1,s.c-1,s.a+BP+1,s.c+1,2);
 // 人孔：馬路上原本就畫著的那些蓋子，一段路一個
 const ML=TN.decals.filter(d=>d.t===8);for(const d of ML){const s=NS.find(s=>s.ax?Math.abs(d.x-s.c-2.1)<.3&&d.z>s.a&&d.z<s.a+BP:Math.abs(d.z-s.c+2.1)<.3&&d.x>s.a&&d.x<s.a+BP);if(!s||s.mh!=null)continue;s.mh=MH.length;MH.push({i:MH.length,x:d.x,z:d.z,s,ry:s.ax?-HP:0})}
 const brg=(s,t)=>{t=Math.round(t);const x=s.ax?s.c:t,z=s.ax?t:s.c;if(BRG.some(b=>Math.hypot(b.x-x,b.z-z)<5))return;s.ax?put(x-1,z-1,x+1,z+1,4,v=>v===2):put(x-1,z-1,x+1,z+1,4,v=>v===2);BRG.push({x,z,ax:s.ax})};
 for(const s of NS){if(s.mh!=null){const m=MH[s.mh];brg(s,s.ax?m.z:m.x)}brg(s,s.a+rr(12,24));brg(s,s.a+rr(40,54))}
 for(const[x,z,d]of JN){if(rnd()<.5)put(x-1,z-1,x+1,z+1,4,v=>v===2),BRG.push({x,z,ax:rnd()<.5?1:0});for(const[a,b]of[[-4.6,-4.6],[4.6,-4.6],[-4.6,4.6],[4.6,4.6]])PP.push({k:'col',x:x+a,z:z+b})}
 // 旁邊的小房間
 if(E)for(const s of NS)s.e=1;const KD=[['work',9],['work',9],['den',6],['nest',5],['pump',3],['cache',2]],N={work:16,den:8,nest:7,pump:4,cache:3},ord=NS.slice();for(let i=ord.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[ord[i],ord[j]]=[ord[j],ord[i]]}
 const bag=[];for(const k in N)for(let i=0;i<N[k];i++)bag.push(k);for(let i=bag.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]]}
 for(const s of ord){if(!bag.length)break;const k=bag[bag.length-1],big=k=='pump';const w=big?9:ri(5,7),d=big?8:ri(5,6),t=Math.round(s.a+rr(16,48)),m=s.mh!=null?MH[s.mh]:null;let sg=rnd()<.5?1:-1;if(m&&Math.abs((s.ax?m.z:m.x)-t)<w/2+1.5)sg=s.ax?-1:1;/* 梯子那一側不開門 */
  const u0=t-(w>>1),u1=u0+w,v0=sg>0?s.c+4:s.c-4-d,v1=v0+d,dv=sg>0?s.c+3:s.c-4;const x0=s.ax?v0:u0,x1=s.ax?v1:u1,z0=s.ax?u0:v0,z1=s.ax?u1:v1;if(x0<3||z0<3||x1>X1-3||z1>H-3)continue;/* 隨機小鎮：不要挖到老兵家的地下室 */if(TS&&!E&&x0<TN.home.x1+8&&x1>TN.home.x1-13&&z0<TN.home.z1-1&&z1>TN.home.z1-24)continue;let ok=1;for(let z=z0-1;z<=z1&&ok;z++)for(let x=x0-1;x<=x1;x++)if((s.ax?(sg>0?x>=v0:x<v1):(sg>0?z>=v0:z<v1))&&cell(x,z)){ok=0;break}if(!ok)continue;bag.pop();
  put(x0,z0,x1,z1,3);const dt=t;s.ax?put(dv,dt-1,dv+1,dt+1,3):put(dt-1,dv,dt+1,dv+1,3);
  RM.push({i:RM.length,k,x0,z0,x1,z1,cx:(x0+x1)/2,cz:(z0+z1)/2,s,sg,dx:s.ax?dv+.5:dt,dz:s.ax?dt:dv+.5})}
 if(!E)Bm.plan(cell,put);
 // 格子：下水道以外全部擋住
 if(E){for(let z=0;z<H;z++)for(let x=OW-70;x<W;x++){const i=z*W+x;if(C[i]&&!old[i])for(let b=0;b<2;b++)for(let a=0;a<2;a++){const o=((z+UZ)*2+b)*CW+x*2+a;Gd.base[o]=0;Gd.see[o]=0;Gd.cb[o]=0;Gd.cs[o]=0}}for(const w of WL){Gd.rmCol(w.c)}WL=[]}
 else for(let z=H*2;z<CH;z++){const o=z*CW,zz=(z>>1)-UZ;if(zz<0){Gd.base.fill(255,o,o+CW);Gd.see.fill(1,o,o+CW);continue}for(let x=0;x<CW;x++)if(x>=W*2||!C[zz*W+(x>>1)]){Gd.base[o+x]=255;Gd.see[o+x]=1}}
 // 牆：開放格和土的交界，連成一段一段
 for(let z=0;z<=H;z++){let q=null;const end=x=>{if(q){WL.push({ax:1,p:z,q0:q.x,q1:x,s:q.s,t:q.t});q=null}};for(let x=0;x<=W;x++){const a=x<W?cell(x,z-1):0,b=x<W?cell(x,z):0,s=x<W?(a&&!b?1:!a&&b?-1:0):0,t=s?ty(a||b):0;if(q&&(s!==q.s||t!==q.t))end(x);if(!q&&s)q={x,s,t}}}
 for(let x=0;x<=W;x++){let q=null;const end=z=>{if(q){WL.push({ax:0,p:x,q0:q.z,q1:z,s:q.s,t:q.t});q=null}};for(let z=0;z<=H;z++){const a=z<H?cell(x-1,z):0,b=z<H?cell(x,z):0,s=z<H?(a&&!b?1:!a&&b?-1:0):0,t=s?ty(a||b):0;if(q&&(s!==q.s||t!==q.t))end(z);if(!q&&s)q={z,s,t}}}
 for(const w of WL){const L=(w.q1-w.q0)/2+.25,m=(w.q0+w.q1)/2,o=w.p+w.s*.3;w.c=Gd.addCol(w.ax?{x:m,z:o+UZ,hw:L,hd:.3}:{x:o,z:m+UZ,hw:.3,hd:L})}
 deco(n0,r0,p0);extra(E,NS);E?Bm.link(WL):Bm.furnish(WL);byC.clear();for(const e of[...PP,...DC,...CT,...LP,...BRG,...MH,...JK]){const k=Math.floor(e.x/CS)+','+Math.floor(e.z/CS);(byC.get(k)||byC.set(k,[]).get(k)).push(e)}}
// 地下室往外挖：改格子。v 0 土、5 地下室
export const cellAt=(x,z)=>x<0||z<0||x>=W||z>=H?0:C[z*W+x];export const setCell=(x,z,v)=>{C[z*W+x]=v};
const sol=(x,z,hw,hd,see)=>Gd.solid(x,z+UZ,hw,hd,see?{see:1}:{});
// 家具靠牆放：從房間四邊挑位置，留出門口
function furnish(r){const used=[],D=2.1;const place=(m,o={})=>{const s=A.size[m],sc=o.s||1,w=s[0]*sc,d=s[2]*sc;for(let t=0;t<40;t++){const e=o.c?4:Math.floor(rnd()*4);let x,z,ry;if(e==4){x=rr(r.x0+1.6,r.x1-1.6);z=rr(r.z0+1.6,r.z1-1.6);ry=rnd()*6.28}else{const l=w/2+.12;ry=e*HP;if(e==0){x=rr(r.x0+l,r.x1-l);z=r.z0+d/2+.08}else if(e==2){x=rr(r.x0+l,r.x1-l);z=r.z1-d/2-.08}else if(e==1){z=rr(r.z0+l,r.z1-l);x=r.x0+d/2+.08}else{z=rr(r.z0+l,r.z1-l);x=r.x1-d/2-.08}}
   const hw=e==4?Math.max(w,d)/2:e%2?d/2:w/2,hd=e==4?hw:e%2?w/2:d/2;if(Math.abs(x-r.dx)<hw+1.15&&Math.abs(z-r.dz)<hd+1.35)continue;if(used.some(u=>Math.abs(u[0]-x)<u[2]+hw+.12&&Math.abs(u[1]-z)<u[3]+hd+.12))continue;if(o.front!==0&&e<4){const fx_=x+Math.sin(ry)*(d/2+.5),fz_=z+Math.cos(ry)*(d/2+.5);if(used.some(u=>Math.abs(u[0]-fx_)<u[2]+.3&&Math.abs(u[1]-fz_)<u[3]+.3))continue;used.push([fx_,fz_,.3,.3])}used.push([x,z,hw,hd]);const q={k:'p',m,x,z,r:ry+(o.r||0),s:sc,y:o.y||0,t:o.t};DC.push(q);if(!o.soft)sol(x,z,Math.max(.1,hw-.03),Math.max(.1,hd-.03),s[1]*sc>1.5);if(o.c_)CT.push({k:'c',id:'sw'+CT.length,x,z,hw,hd,y:Math.min(1.3,s[1]*sc*.7),n:o.c_[0],tb:o.c_[1],cap:o.c_[2]||50,x_:o.c_[3],r});return q}return null};
 const lamp=(on)=>{const e=Math.floor(rnd()*2),x=rr(r.x0+1,r.x1-1),z=e?r.z0+.03:r.z1-.03;LP.push({k:'l',x,z,y:2,r:e?0:Math.PI,on,lx:x,lz:z+(e?.3:-.3)})};
 if(r.k=='work'){place('shelf',{s:.85,c_:['工具架',[['tools',1]],50]});place(rp(['locker','shelf']),{s:rp([.85,1]),c_:['維修櫃',[[rp(['tools','drawer','ware']),.9]],40]});place('wbench',{c_:rnd()<.5?['工作台',[['tools',.6],['elecs',.4]],40]:null});place(rp(['drum','barrel','cbox','woodc']),{});place('sw_valve',{y:1.1,soft:1,front:0});lamp(rnd()<.6)}
 else if(r.k=='den'){place('u_bedr',{soft:1});DC.push({k:'p',m:'sw_lant',x:r.cx+.7,z:r.cz-.4,r:0,s:1});LP.push({k:'l',x:r.cx+.7,z:r.cz-.4,y:.2,m:0,on:1,lx:r.cx+.7,lz:r.cz-.4,c:0xffd08a,i:13});place('woodc',{c_:['藏起來的箱子',[['kitchen',1],['ward',.7]],60,{can:2,water:2}]});place('pack',{s:1,soft:1,c_:['沒有人要的背包',[['closet',.7],['drawer',.8]],30]});place('cbox',{soft:1});place('chair',{c:1,soft:1})}
 else if(r.k=='nest'){DC.push({k:'p',m:'sw_nest',x:r.cx,z:r.cz,r:rnd()*6,s:1.25});CT.push({k:'c',id:'sw'+CT.length,x:r.cx,z:r.cz,hw:.7,hd:.7,y:.6,n:'老鼠窩裡的東西',tb:[['drawer',1.2],['corpse',1.5],['ammo',.35]],cap:60,x_:[{watch:3},{a9:24},{antib:1},{smokes:4,lighter:1}],r});for(let i=0;i<3;i++)place(rp(['trash1','trash2','sw_brk']),{soft:1,front:0});for(let i=0;i<4;i++)DC.push({k:'p',m:rp(['fbone','sw_moss']),x:rr(r.x0+.6,r.x1-.6),z:rr(r.z0+.6,r.z1-.6),r:rnd()*6,s:rr(.8,1.3)})}
 else if(r.k=='pump'){const m1=['x_machp','x_mach','x_machb'].filter(m=>A.size[m]);place(rp(m1),{s:.9,front:0});place(rp(m1),{s:.9,front:0});place('x_tank',{s:.55,front:0});place('locker',{c_:['泵站的櫃子',[['tools',1],['elecs',.8]],50]});place('shelf',{s:.85,c_:['備用零件架',[['ware',1]],70]});place('drum',{});lamp(1);lamp(rnd()<.6)}
 else{place('chestc',{c_:['走私客的箱子',[['armory',1.1],['army',.7]],80,[{'w:smg':1,a9:60},{gren:2,a556:60},{kevlar:1,a12:16}]]});place('crate',{c_:['彈藥箱',[['ammo',1]],60]});place('woodc',{c_:['酒箱',[['kitchen',.6]],60,{wine:3,smokes:3}]});place('table',{});DC.push({k:'p',m:'sw_lant',x:r.cx,z:r.cz,r:0,s:1});LP.push({k:'l',x:r.cx,z:r.cz,y:.2,m:0,on:1,lx:r.cx,lz:r.cz,c:0xffd08a,i:13})}}
function deco(n0,r0,p0){for(const p of PP.slice(p0))sol(p.x,p.z,.45,.45,1);for(const r of RM.slice(r0))furnish(r);
 const free=(x,z,q=.5)=>[[0,0],[q,0],[-q,0],[0,q],[0,-q]].every(([a,b])=>{const c=cell(x+a,z+b);return c===1});
 for(const s of SG.slice(n0)){const P_=(t,o)=>s.ax?[s.c+o,s.a+t]:[s.a+t,s.c+o];const door=RM.filter(r=>r.s===s).map(r=>[s.ax?r.dz-s.a:r.dx-s.a,r.sg]);const m=s.mh!=null?MH[s.mh]:null,mt=m?(s.ax?m.z:m.x)-s.a:-99,ms=s.ax?1:-1;const clr=(t,sd_,q)=>!door.some(d=>d[1]===sd_&&Math.abs(d[0]-t)<q+1.3)&&!(sd_===ms&&Math.abs(mt-t)<q+.7);
  // 牆上：管子、排水口、燈
  for(const sd_ of[-1,1]){if(rnd()<.62){const k=rnd()<.6?'sw_pipe':'sw_pipe2',y=k=='sw_pipe'?1.72:2.05;for(let t=10;t<54;t+=4)if(clr(t+2,sd_,2.1)){const[x,z]=P_(t+2,sd_*(k=='sw_pipe'?2.8:2.9));DC.push({k:'w',m:k,x,z,y,r:s.ax?(sd_>0?-HP:HP):(sd_>0?Math.PI:0)})}}
   for(let i=0;i<2;i++)if(rnd()<.42){const t=rr(9,55);if(clr(t,sd_,.7)){const[x,z]=P_(t,sd_*2.98);DC.push({k:'w',m:'sw_out',x,z,y:.62,r:s.ax?(sd_>0?-HP:HP):(sd_>0?Math.PI:0),dr:1})}}}
  if(rnd()<.62){const n=rnd()<.3?2:1;for(let i=0;i<n;i++){const sd_=rnd()<.5?1:-1,t=rr(10,54);if(!clr(t,sd_,.4))continue;const[x,z]=P_(t,sd_*2.97),[a,b]=P_(t,sd_*2.4);LP.push({k:'l',x,z,y:2.05,r:s.ax?(sd_>0?-HP:HP):(sd_>0?Math.PI:0),on:rnd()<.68?1:0,fk:rnd()<.35?1:0,lx:a,lz:b})}}
  // 地上：垃圾、碎磚、青苔、桶子
  for(let i=0;i<9;i++){const t=rr(7,57),o=rr(1.5,2.7)*(rnd()<.5?1:-1),[x,z]=P_(t,o),q=rnd();if(q<.34)DC.push({k:'p',m:'sw_moss',x,z,r:rnd()*6,s:rr(.8,1.6)});else if(q<.6)DC.push({k:'p',m:rp(['trash1','trash2','bottle2','canopen','cbox','fbone','paprs']),x,z,r:rnd()*6,s:rr(.8,1.1)});else if(q<.76)DC.push({k:'p',m:'sw_brk',x,z,r:rnd()*6,s:rr(.6,1)});else if(q<.86&&Math.abs(o)>2.2&&clr(t,Math.sign(o),.6)&&Math.abs(mt-t)>1.6){const m=rp(['drum','barrel','pallet','wheel','cinder']),h=A.size[m];if(h){const e=Math.sign(o)*(3-Math.max(h[0],h[2])*.5-.06),[u,v]=P_(t,e);DC.push({k:'p',m,x:u,z:v,r:rnd()*6,s:1});if(h[1]>.45)sol(u,v,h[0]*.42,h[2]*.42)}}}}}

// ---- 4.4 走道上多放的東西：能翻的箱子、能拆的廢棄家具。用自己的亂數，原本的走道、房間、櫃子編號都不會動
let JK=[],XT=0;
const XB=[['sw_case','泡水的行李箱',[['closet',.7],['drawer',.7]],40,1],['pack','漂過來的背包',[['drawer',.7],['kitchen',.45]],30,1],['tbox','生鏽的工具箱',[['tools',.7]],30,1],['woodc','卡在牆邊的木箱',[['kitchen',.5],['ware',.4]],60,1],['bags','綁緊的垃圾袋',[['corpse',.7],['drawer',.5]],30,.9],['cooler','保冷箱',[['kitchen',.8]],40,1]];
// 模型、名字、拆了會有什麼、離牆多遠、傾斜
const XJ=[['sofa2','泡爛的沙發',{wood:3,cloth:3},.95,0],['tvst','壞掉的電視',{parts:2,metal:1,wire:1},1,.12],['washer','生鏽的洗衣機',{metal:3,parts:2},.95,0],['fridge','倒下的冰箱',{metal:4,parts:2},.8,0],['chair','缺腳的椅子',{wood:2},1,1.35],['tables','發霉的桌子',{wood:4,nails:3},.9,0],['bike1','扭曲的腳踏車',{metal:2,parts:2},1,.1],['stove','舊瓦斯爐',{metal:3,wire:1},.9,0],['cart','購物推車',{metal:2},1,1.45],['desk2','泡水的書桌',{wood:4,nails:4},.85,0]];
function extra(E,NS){sd=E?55217:44011;const Q=[],hit=(x,z,r)=>Q.some(q=>Math.hypot(q[0]-x,q[1]-z)<r+q[2])||CT.some(c=>Math.hypot(c.x-x,c.z-z)<r+.9)||LP.some(l=>l.m===0&&Math.hypot(l.x-x,l.z-z)<1.5);let nc=0;
 for(const s of NS){const door=RM.filter(r=>r.s===s).map(r=>[s.ax?r.dz-s.a:r.dx-s.a,r.sg]),m=s.mh!=null?MH[s.mh]:null,mt=m?(s.ax?m.z:m.x)-s.a:-99,ms=s.ax?1:-1;
  const put=(L,j)=>{for(let k=0;k<14;k++){const e=rp(L),sz=A.size[e[0]];if(!sz)continue;const sc=j?e[3]:e[4],o=rnd()<.5?1:-1,t=rr(8.5,55.5),tl=j?e[4]:0,w=sz[0]*sc,d=Math.min(1.02,(tl>1?sz[1]:sz[2])*sc),r=w/2+.15;if(door.some(q=>q[1]===o&&Math.abs(q[0]-t)<r+1.5)||o===ms&&Math.abs(mt-t)<r+1)continue;const f=o*(3-d/2-.07),x=s.ax?s.c+f:s.a+t,z=s.ax?s.a+t:s.c+f;if(hit(x,z,r)||Gd.blocked(x-(s.ax?o*.2:0),z-(s.ax?0:o*.2)+UZ))continue;
    if([[-1,0],[1,0],[0,0]].some(([a])=>cell(s.ax?x-o*.1:x+a*w/2,s.ax?z+a*w/2:z-o*.1)!==1))continue;const ry=s.ax?(o>0?-HP:HP):(o>0?Math.PI:0),hw=s.ax?d/2:w/2,hd=s.ax?w/2:d/2;Q.push([x,z,r]);
    if(j){const q={k:'j',i:JK.length,m:e[0],n:e[1],y_:e[2],x,z,r:ry,s:sc,rx:tl,h:sz[1]*sc,hw,hd,t:[.62,.66,.55]};q.c=sol(x,z,hw,hd,0);JK.push(q)}else{DC.push({k:'p',m:e[0],x,z,r:ry+rr(-.12,.12),s:sc,y:0,t:[.72,.74,.64]});sol(x,z,hw,hd,0);CT.push({k:'c',id:'sx'+(E?'e':'w')+nc++,x,z,hw,hd,y:Math.min(1.1,sz[1]*sc*.8),n:e[1],tb:e[2],cap:e[3]})}return}};
  if(rnd()<.72)put(XB,0);if(rnd()<.28)put(XB,0);if(rnd()<.8)put(XJ,1);if(rnd()<.42)put(XJ,1)}}
const jOff=q=>{const v=G.S?.sw?.['j'+q.i];return!!v};
// 拆掉的家具：拿掉碰撞、重畫那一塊
function junk(){for(const q of JK){const f=jOff(q);if(f===!!q.off)continue;q.off=f;if(f){if(q.c)Gd.unsolid(q.c);q.c=null}else if(!q.c)q.c=sol(q.x,q.z,q.hw,q.hd,0);const k=Math.floor(q.x/CS)+','+Math.floor(q.z/CS),c=V.get(k);if(SJ?.k===k)SJ=null;if(c){kill(c);if(G.un&&!Bm.now())V.set(k,build(c.cx,c.cz));else V.delete(k)}G.navT=0}}
let jk=-1;const junkT=()=>{let n=0;for(const k in G.S.sw)if(k[0]==='j')n+=G.S.sw[k]+(+k.slice(1))*7;if(n!==jk){jk=n;junk()}};
// 最近的、還沒翻過的箱子（教學用）
export const nearCT=(x,z)=>{let b=null,m=1e9;z=fz(z);for(const c of CT){if(G.S.cont[c.id]&&!Object.keys(G.S.cont[c.id]).length)continue;const d=Math.hypot(c.x-x,c.z-z);if(d<m){m=d;b=c}}return b};
// 水裡撈東西：每段水道分四格，一格一天撈一次
const FL=[['cloth',1],['empty',1],['metal',1],['wood',1],['rope',1],['nails',6],['parts',1]];
function wat(P,pz){let b=null,m=1.5;for(let a=-2;a<3;a++)for(let e=-2;e<3;e++){const x=Math.floor(P.x)+a+.5,z=Math.floor(pz)+e+.5;if(cell(x,z)!==2)continue;const d=Math.hypot(Math.max(0,Math.abs(x-P.x)-.5),Math.max(0,Math.abs(z-pz)-.5));if(d<m){m=d;b=[x,z,d]}}return b}
const wKey=(x,z)=>'w'+Math.floor(x/16)+'_'+Math.floor(z/16);
export const dredge=(P,x,z)=>{const S=G.S,k=wKey(x,z);g.busy(2.8,'在水裡打撈',()=>{if(S.sw[k]===S.day+1)return say('這附近撈過了，明天再來');S.sw[k]=S.day+1;sfx('plash',.6,.9);G.nz(P.x,P.z,7,'step');P.spend(8);gain('srch',2);const q=Math.random(),L=[];if(q<.5)L.push(['fert',q<.08?2:1]);if(q>=.4)L.push(pick(FL));for(const[i,n]of L)O.give(i,n);say('撈到 '+L.map(([i,n])=>`${O.itm(i).n} ×${n}`).join('、'));G.ui.hud()},{anim:'Fixing_Kneeling',tick:()=>{if(Math.random()<.06)sfx('plash',.3,rn(.9,1.2))}})};
// 拆廢棄家具
function strip(q){const S=G.S,y=q.y_,mt=(y.metal||0)+(y.parts||0)>(y.wood||0)+(y.cloth||0),ok=mt?O.tool('sdriver')||O.tool('wrench')||O.tool('hammer'):O.tool('hammer')||O.tool('saw')||S.weps.some(w=>['crow','axe','hammerw'].includes(w.id));if(!ok)return say(mt?'要有螺絲起子、扳手或鐵鎚':'要有鐵鎚、鋸子、撬棍或斧頭',1);const sk=mt?'mech':'carp';g.busy(3.2-.16*lvl(sk),'拆解'+q.n,()=>{if(jOff(q))return;S.sw['j'+q.i]=S.day+1;const o=[];for(const k in y){const n=Math.max(0,Math.round(y[k]*(.6+.06*lvl(sk)+Math.random()*.4)));if(n){O.give(k,n);o.push(`${O.itm(k).n} ×${n}`)}}sfx(mt?'metal2':'wood1',.8);fx.dust(q.x,q.z+UZ,8);gain(sk,6);g.tickMin(8);say('拆下 '+(o.join('、')||'一堆碎片'));G.ui.hud()},{tick:()=>{if(Math.random()<.05){sfx(mt?'metal3':'chop',.4);G.nz(q.x,q.z+UZ,9,'hammer')}}})}

// ---- 材質
let MT=null;export function mats(){if(MT)return MT;const w=cutMat('brick',{color:0x8c8678}).clone();w.onBeforeCompile=s=>{cutIn(s);s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 {float n=wn(vW.xz*.8+vW.y*1.3),q=wn(vW.xz*.31+vW.y*.45+9.),st=wn(vec2(vW.x+vW.z,vW.y*.12)*2.3);float sl=smoothstep(1.05,.05,vW.y+n*.6-.28);diffuseColor.rgb*=.62+.62*q;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.36,.52,.3)*1.1,sl*.9);diffuseColor.rgb*=1.-.45*smoothstep(.55,.85,st)*smoothstep(.4,2.2,vW.y);}`)};w.customProgramCacheKey=()=>'swall';
 const grime=(m,c,k)=>{m.defines={...m.defines,OUTW:'1.'};m.onBeforeCompile=s=>{s.uniforms.uK={value:+k};s.vertexShader='varying vec3 vG;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvG=(modelMatrix*vec4(transformed,1.)).xyz;');s.fragmentShader='varying vec3 vG;uniform float uK;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 {float a=wn(vG.xz*.33),b=wn(vG.xz*1.7+4.);diffuseColor.rgb*=mix(.55,1.18,a)*mix(.82,1.12,b);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.5,.66,.4),smoothstep(.45,.8,wn(vG.xz*.62+21.))*uK);}`)};m.customProgramCacheKey=()=>'sgr';return m};
 const f=grime(surf('concrete',{color:0x8d8c80}).clone(),0,'.75'),r=grime(surf('concrete',{color:0x9c978a}).clone(),0,'.35'),c=grime(surf('concrete',{color:0x4d5444}).clone(),0,'.95'),e=grime(surf('concrete',{color:0xb0ad9e}).clone(),0,'.5'),k=grime(surf('concrete',{color:0x8a877b}).clone(),0,'.2');
 const wa=new T.MeshStandardMaterial({color:0x1d2a1c,roughness:.34,metalness:.05,transparent:true,opacity:.86,envMapIntensity:.6});wa.onBeforeCompile=s=>{s.uniforms.uT=U.time;s.vertexShader='varying vec3 vG;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvG=(modelMatrix*vec4(transformed,1.)).xyz;');s.fragmentShader='varying vec3 vG;uniform float uT;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 {vec2 p=vG.xz;float e=.06;
 #define HW(q) (wn((q)*2.1+vec2(uT*.35,-uT*.28))*.6+wn((q)*5.3-vec2(uT*.7,uT*.5))*.3)
 float h=HW(p),hx=HW(p+vec2(e,0.)),hz=HW(p+vec2(0.,e));normal=normalize(mat3(viewMatrix)*normalize(vec3((h-hx)*2.2,1.,(h-hz)*2.2)));}`).replace('#include <map_fragment>',`#include <map_fragment>
 {float s=wn(vG.xz*.55+vec2(uT*.05,uT*.03));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.09,.1,.045),smoothstep(.5,.8,s)*.8);float q=wn(vG.xz*3.1+vec2(uT*.12,0.));diffuseColor.rgb+=vec3(.05,.055,.035)*smoothstep(.74,.86,q*.6+s*.4);}`)};wa.customProgramCacheKey=()=>'swat';wa.userData.noShadow=1;
 const cv=document.createElement('canvas');cv.width=4;cv.height=64;const x=cv.getContext('2d'),gr=x.createLinearGradient(0,0,0,64);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.7,'rgba(255,255,255,.35)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,4,64);const tx=new T.CanvasTexture(cv);
 const sh=softEdge(new T.MeshBasicMaterial({map:tx,color:0xbfd4e4,transparent:true,opacity:.15,depthWrite:false,fog:false,side:T.DoubleSide,blending:T.AdditiveBlending}));
 const pc=document.createElement('canvas');pc.width=pc.height=64;const y=pc.getContext('2d'),g2=y.createRadialGradient(32,32,2,32,32,31);g2.addColorStop(0,'rgba(255,255,255,1)');g2.addColorStop(.55,'rgba(255,255,255,.5)');g2.addColorStop(1,'rgba(255,255,255,0)');y.fillStyle=g2;y.fillRect(0,0,64,64);const pl=new T.MeshBasicMaterial({map:new T.CanvasTexture(pc),color:0xbfd4e4,transparent:true,opacity:.3,depthWrite:false,fog:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2});
 const cg=new T.CylinderGeometry(.42,.85,3.1,22,1,true);cg.translate(0,1.56,0);const pg=new T.PlaneGeometry(2.5,2.5);pg.rotateX(-HP);return MT={w,f,r,c,e,k,wa,sh,pl,cg,pg}}

// ---- 靠近的區塊才蓋出來
const V=new Map();let root=null,holes=null,was=null,hk=-1;
function rects(cx,cz,ok){const D=new Uint8Array(CS*CS),o=[];const t=(x,z)=>x<CS&&z<CS&&!D[z*CS+x]&&ok(C[(cz*CS+z)*W+cx*CS+x],cx*CS+x,cz*CS+z);for(let z=0;z<CS;z++)for(let x=0;x<CS;x++){if(!t(x,z))continue;let w=1;while(t(x+w,z))w++;let h=1;for(;;){let q=z+h<CS;for(let i=0;i<w&&q;i++)if(!t(x+i,z+h))q=false;if(!q)break;h++}for(let j=0;j<h;j++)for(let i=0;i<w;i++)D[(z+j)*CS+x+i]=1;o.push([cx*CS+x,cz*CS+z,w,h])}return o}
// 和地面一樣分成很多小段做
const build=(a,b)=>{const j=buildJ(a,b);let r;while(!(r=j.next()).done);return r.value};
function* buildJ(cx,cz){const M=mats(),g_=new T.Group(),b=new Batch(),x0=cx*CS,z0=cz*CS,x1=x0+CS,z1=z0+CS;const pl=(m,L,y,uv)=>{for(const[x,z,w,h]of L)b.plane(m,w,h,x+w/2,y,z+h/2+UZ,uv)};
 pl(M.f,rects(cx,cz,v=>v===1),0,2.4);pl(M.r,rects(cx,cz,v=>v===3),.004,2.4);const wt=rects(cx,cz,v=>v===2||v===4);pl(M.c,wt,-.44,2);
 yield;// 水道兩側和邊緣
 const ed=(x,z,a,c)=>{const q=C[z*W+x];if(q!==2&&q!==4)return 0;const n=cell(x+a,z+c);return n===1||n===3};
 for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]])for(let p=0;p<CS;p++){let q=-1;for(let i=0;i<=CS;i++){const x=a?x0+p:x0+i,z=a?z0+i:z0+p,y=i<CS&&ed(x,z,a,c);if(y&&q<0)q=i;if(!y&&q>=0){const L=i-q,m=(q+i)/2;if(a){const u=x0+p+(a>0?1:0);b.box(M.c,.06,.46,L,u+a*.03,-.215,z0+m+UZ,0,2);b.box(M.e,.16,.03,L,u+a*.08,.006,z0+m+UZ,0,2)}else{const u=z0+p+(c>0?1:0);b.box(M.c,L,.46,.06,x0+m,-.215,u+c*.03+UZ,0,2);b.box(M.e,L,.03,.16,x0+m,.006,u+c*.08+UZ,0,2)}q=-1}}}
 for(const w of WL){if(w.t>4)continue;const lo=w.ax?x0:z0,hi=w.ax?x1:z1,pp=w.p-(w.s>0?.01:-.01);if(w.ax?(pp<z0||pp>=z1):(pp<x0||pp>=x1))continue;const a=Math.max(lo,w.q0),e=Math.min(hi,w.q1);if(e-a<.01)continue;const ea=a===w.q0?.3:0,ee=e===w.q1?.3:0,L=e-a,m=(a+e)/2;w.ax?b.box(M.w,L,TH,.3,m,TH/2,w.p+w.s*.15+UZ,0,2.2):b.box(M.w,.3,TH,L,w.p+w.s*.15,TH/2,m+UZ,0,2.2)}
 yield;const wb=new Batch();for(const e of byC.get(cx+','+cz)||[]){const z=e.z+UZ;if(e.k=='j'){if(!e.off)b.add(e.m,e.x,e.rx>1?.3*e.s:.01,z,e.r,e.s,e.t,e.rx||0,0)}else if(e.k=='p')b.add(e.m,e.x,.005+e.y||.005,z,e.r,e.s||1,e.t);else if(e.k=='w')wb.add(e.m,e.x,e.y,z,e.r,1);else if(e.k=='l'){if(e.m!==0)wb.add(e.on?'sw_lamp':'sw_lampx',e.x,e.y,z,e.r,1)}else if(e.k=='col'){b.box(M.w,.9,TH,.9,e.x,TH/2,z,0,2.2);b.box(M.e,1.06,.24,1.06,e.x,.12,z,0,2)}else if(e.s?.a!=null){/* 人孔下面的梯子和天光 */wb.add('sw_lad',e.s.ax?e.s.c+2.86:e.x,0,e.s.ax?z:e.s.c-2.86+UZ,e.s.ax?-HP:0,1);const c=new T.Mesh(M.cg,M.sh),q=new T.Mesh(M.pg,M.pl);c.position.set(e.x,0,z);q.position.set(e.x,.03,z);c.renderOrder=4;q.renderOrder=3;c.userData.sh=q.userData.sh=1;g_.add(c,q)}else if(e.ax!=null)b.add('sw_grat',e.x,.0,z,e.ax?0:HP,1)}
 /* 拱頂（從上往下看的時候藏起來） */{const L=rects(cx,cz,v=>v>0&&v<5);if(L.length){const q=new Batch();for(const[x,z,w,h]of L)q.box(M.k,w,.1,h,x+w/2,TH+.05,z+h/2+UZ,0,2.2);const o=yield* q.job(CS);o.userData.ceil=1;o.visible=X.tp;for(const m of o.children)m.castShadow=false;g_.add(o)}}
 g_.add(yield* b.job(CS));const W_=yield* wb.job(CS);for(const m of W_.children)m.material=cutProp();g_.add(W_);
 if(wt.length){const q=new Batch();for(const[x,z,w,h]of wt)q.plane(M.wa,w,h,x+w/2,-.17,z+h/2+UZ,2);const m=yield* q.job(CS);for(const e of m.children){e.castShadow=false;e.renderOrder=2}g_.add(m)}
 root.add(calm(g_));g_.updateMatrixWorld(true);g_.updateMatrixWorld=()=>{};X.shd();return{g:g_,cx,cz}}
let SJ=null;
const kill=c=>{c.g.traverse(o=>{if(o.isMesh&&!o.userData.sh)o.geometry.dispose()});c.g.removeFromParent()};
export function show(px,pz,all){const R=isPhone?40:46,cx=Math.floor(px/CS),cz=Math.floor(pz/CS),n=2;let q=null,qd=1e9;for(let a=cx-n;a<=cx+n;a++)for(let b=cz-n;b<=cz+n;b++){if(a<0||b<0||a*CS>=W||b*CS>=H)continue;const k=a+','+b,d=Math.hypot(Math.max(0,Math.abs((a+.5)*CS-px)-CS/2),Math.max(0,Math.abs((b+.5)*CS-pz)-CS/2));if(d>R||V.has(k))continue;if(all)V.set(k,build(a,b));else if(d<qd&&SJ?.k!==k){qd=d;q=[a,b,k]}}if(all)SJ=null;else{if(!SJ&&q)SJ={k:q[2],j:buildJ(q[0],q[1])};if(SJ){const t=performance.now();do{const r=SJ.j.next();if(r.done){if(V.has(SJ.k))kill(r.value);else V.set(SJ.k,r.value);SJ=null;break}}while(performance.now()-t<(isPhone?3:2.4))}}for(const[k,c]of V){const d=Math.hypot(Math.max(0,Math.abs((c.cx+.5)*CS-px)-CS/2),Math.max(0,Math.abs((c.cz+.5)*CS-pz)-CS/2));if(d>R+26){kill(c);V.delete(k)}}}

// ---- 開局
let tpH=0;export function load(){if(!tpH){tpH=1;(X.tpf||(X.tpf=[])).push(v=>root?.traverse(o=>{if(o.userData.ceil)o.visible=v}))}SJ=null;hid=false;for(const c of V.values())kill(c);V.clear();root=new T.Group();X.scene.add(root);const g_=A.geo.sw_hole;holes=new T.InstancedMesh(g_,A.mats.prop,Math.max(1,MH.length));holes.count=0;holes.frustumCulled=false;holes.receiveShadow=true;X.scene.add(holes);hk=-1;jk=-1;was=null;rT=rn(50,90);hT=2;dT=1;tip=0;G.S.sw=G.S.sw||{};Bm.load()}
const opened=m=>!!G.S.sw?.['m'+m.i];
function lids(){const n=Object.keys(G.S.sw||{}).reduce((s,k)=>s+(k[0]=='m'?1:0),0);if(n===hk)return;hk=n;let i=0;const M=new T.Matrix4(),q=new T.Quaternion(),u=new T.Vector3(0,1,0),s=new T.Vector3(1,1,1);for(const m of MH)if(opened(m)){M.compose(new T.Vector3(m.x,.02,m.z),q.setFromAxisAngle(u,m.i*2.4),s);holes.setMatrixAt(i++,M)}holes.count=i;holes.instanceMatrix.needsUpdate=true}

// ---- 上去、下去
export const covered=m=>G.cars.some(c=>!c.ai&&Math.hypot(c.x-m.x,c.z-m.z)<c.hl+.4&&(()=>{const s=Math.sin(c.r),k=Math.cos(c.r),dx=m.x-c.x,dz=m.z-c.z;return Math.abs(dx*k-dz*s)<c.hw+.35&&Math.abs(dx*s+dz*k)<c.hl+.35})());
export const nearMH=(x,z,r=1e9,f)=>{let b=null,m=r;for(const e of MH){if(f&&!f(e))continue;const d=Math.hypot(e.x-x,e.z-z);if(d<m){m=d;b=e}}return b};
let mvg=0;export function travel(m,dn){const P=G.P,S=G.S;if(mvg)return;mvg=1;P.halt?.();G.ui.fade(true,dn?'爬下去……':'爬上去……');sfx('metal3',.4,.8);setTimeout(()=>sfx('metal3',.35,.95),260);setTimeout(()=>{mvg=0;if(G.S!==S||P!==G.P||P.dead){G.ui.fade(false);return}const o=m.s.ax?[-.35,0]:[0,.35];P.stand();P.x=m.x+o[0];P.z=m.z+o[1]+(dn?UZ:0);P.vx=P.vz=0;P.ry=m.s.ax?-HP:0;P.inv=Math.max(P.inv,1.6);layer(true);if(dn)G.hooks.nw?.('sewer');if(dn&&!S.flags.sw1){S.flags.sw1=1;S.log.push([Math.max(0,S.day),'你掀開人孔蓋，爬進下水道。它就在馬路正下方，通到整座小鎮。']);G.ui.banner('下水道','就在馬路正下方，能走到小鎮的每個地方。裡面有老鼠')}G.ui.fade(false);if(G.sv!=null)G.sv=10},430)}
// 換層時：切換畫面
function layer(snap,sf){const u=G.un=isU(G.P.z);if(was===u&&!snap)return;const ch=was!==u;was=u;if(!ST.root)return;ST.root.visible=!u;root.visible=u;holes.visible=!u;Bm.showTop(!u);fx.clear();X.shd(1);const bm=u?Bm.view(root,1):null;if(!u)Bm.view(root,0);shut(!!bm);if(u){if(!bm)show(G.P.x,G.P.z-UZ,true);if(ch&&!(G.S.inv.flash>0)&&!G.P.weapon?.().lamp&&!(bm&&Bm.lit(bm)))say('太暗了，帶手電筒會看得清楚很多',1)}else{for(const k in ST.pools)ST.pools[k].dirty=true;const z0=gz(G.P.x,G.P.z);stream(G.P.x,z0,true);stream(G.P.x,z0,true)}G.navT=0;G.nav.flow(G.P.x,G.P.z);G.near=null;G.ltT=0;if(sf)return;G.lookx=G.lookz=0;if(X.tp){X.snap=1;return}camera(1,G.P,{x:0,z:0},true,bm?1.05:u?1.12:1.3)}
// 開車或走路直接穿過去：鏡頭不跳
export const soft=()=>layer(true,1);
// 隊友在哪一層
export const where=p=>isF(p.z)?'在'+(f=>f?f.gb.name+(f.k<0?'地下室':f.k+' 樓'):'樓上')(flAt(p.x,p.z)):!isU(p.z)?'在地面上':Bm.at(p.x,p.z)?'在地下室':'在下水道'
export const relayer=()=>layer(true);
// 直接換位置（在家醒來）之後，馬上切換地上地下的畫面
export const sync=()=>{if(ST.root)layer()};
export function acts(add){const P=G.P,S=G.S;if(P.car)return;Bm.acts(add);if(Bm.now())return;const u=G.un,pz=fz(P.z);
 for(const m of MH){if(Math.abs(m.x-P.x)>2||Math.abs(m.z-pz)>2)continue;const d=Math.hypot(m.x-P.x,m.z-pz);if(d>1.35)continue;if(u){add(d*.35,m.x,m.z+UZ,-.45,()=>({x:m.x,z:m.z+UZ,y:1.7,n:'往地面的梯子',acts:[{n:'爬上去',do:()=>travel(m,0),off:covered(m)?'被車子壓住了，推不開':S.ld?'牽著動物爬不上去':null}]}));continue}
  const op=opened(m),pry=S.weps.some(w=>w.id=='crow')||(S.inv.crow||0)>0,prep=!g.live();add(d*.5,m.x,m.z,.05,()=>({x:m.x,z:m.z,y:.45,n:op?'打開的人孔':'人孔蓋',acts:[op?{n:'爬進下水道',do:()=>travel(m,1),off:covered(m)?'被車子壓住了':S.ld?'牽著動物下不去':null}:{n:'掀開人孔蓋',do:()=>g.busy(pry?1.3:3.4,'掀開人孔蓋',()=>{S.sw['m'+m.i]=1;sfx('metal1',.75,.7);G.nz(m.x,m.z,pry?9:16,'bang');lids();fx.dust(m.x,m.z,4);if(!pry)G.P.spend(18)},{anim:'Fixing_Kneeling',tick:()=>{if(Math.random()<.05)sfx('metal2',.35,.6)}}),off:prep&&!G.hooks.tuSew?.()?'現在是白天，大馬路上撬人孔蓋會被報警':covered(m)?'被車子壓住了':null}]}))}
 if(!u)return;for(const c of CT){const nx=clamp(P.x,c.x-c.hw,c.x+c.hw),nz=clamp(pz,c.z-c.hd,c.z+c.hd),d=Math.hypot(P.x-nx,pz-nz);if(d>1.05)continue;const q=S.cont[c.id],emp=q&&!Object.keys(q).length;add(d,nx,nz+UZ,emp?.5:0,()=>({x:c.x,z:c.z+UZ,y:c.y,n:c.n,acts:[{n:q?emp?'打開（空）':'打開':'翻找',do:()=>q?view(c):g.busy(.95,'翻找'+c.n,()=>{loot(c);G.hooks.did?.('sew');view(c);gain('srch',3)}),off:null}]}))}
 for(const q of JK){if(q.off||Math.abs(q.x-P.x)>3||Math.abs(q.z-pz)>3)continue;const nx=clamp(P.x,q.x-q.hw,q.x+q.hw),nz=clamp(pz,q.z-q.hd,q.z+q.hd),d=Math.hypot(P.x-nx,pz-nz);if(d<1.05)add(d+.1,nx,nz+UZ,.1,()=>({x:q.x,z:q.z+UZ,y:Math.min(1.2,q.h*.7),n:q.n,acts:[{n:'拆解',do:()=>strip(q),off:null}]}))}
 {const w=wat(P,pz);if(w){const u=S.sw?.[wKey(w[0],w[1])]===S.day+1;add(w[2]+.75,w[0],w[1]+UZ,u?1.2:.5,()=>({x:w[0],z:w[1]+UZ,y:.1,n:'水道',acts:[{n:'打撈',do:()=>dredge(P,w[0],w[1]),off:u?'這附近撈過了，明天再來':null}]}))}}}
const view=c=>{G.ui.open('cont',{id:c.id,n:c.n,cap:c.cap});sfx('open',.5)};
function loot(c){const S=G.S;if(S.cont[c.id])return;const o={},q=[1.15,1,.88,1.3][S.diff],sd_=c.id+'.'+Math.floor(S.day/4);for(const[tb,k]of c.tb){const r=O.roll(tb,sd_+tb,k*q);for(const i in r)o[i]=(o[i]||0)+r[i]}if(c.x_){const x=Array.isArray(c.x_)?c.x_[Math.floor(O.rng(sd_)()*c.x_.length)]:c.x_;for(const i in x)o[i]=(o[i]||0)+x[i]}S.cont[c.id]=o}
// 搜過的櫃子，過一陣子又會有別人藏東西進來
export function hour(h){if(h!==5||!G.auth)return;const S=G.S;for(const c of CT){const q=S.cont[c.id];if(q&&!Object.keys(q).length&&minD(c.x,c.z+UZ)>40&&Math.random()<.09)delete S.cont[c.id]}/* 廢棄家具過六天會再漂來；撈過的紀錄隔天清掉 */for(const k in S.sw||{}){if(k[0]==='w'&&S.sw[k]<S.day+1)delete S.sw[k];else if(k[0]==='j'&&S.day+1-S.sw[k]>=6){const q=JK[+k.slice(1)];if(!q||minD(q.x,q.z+UZ)>40)delete S.sw[k]}}}

// ---- 路面高度、腳步
export const ground=(x,z)=>{const c=cell(x,z-UZ);return c===2?-.4:c===6?Bm.rise(x,z):0};
export const wade=P=>isU(P.z)&&cell(P.x,P.z-UZ)===2;
// 從某一點找最近能站的地方
export function snap(x,z,r=7){const bm=!!Bm.at(x,z);z-=UZ;let b=null,m=r;for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){const u=Math.floor(x)+i+.5,v=Math.floor(z)+j+.5;const k=cell(u,v);if(!k||k>4!==bm||Gd.blocked(u,v+UZ))continue;const d=Math.hypot(u-x,v-z);if(d<m){m=d;b=[u,v+UZ]}}return b}
const mix=()=>{const d=G.S.day,r=Math.random();return r<.03+d*.004?'brute':r<.07+d*.01?'runner':r<.2?'crawler':'walker'};
const inS=(s,t,o)=>s.ax?[s.c+o,s.a+t+UZ]:[s.a+t,s.c+o+UZ];
// ---- 裡面的殭屍和老鼠（房主算）。走近一段還沒來過的管道才決定裡面有什麼，過三天又會換
function fill(s){const S=G.S,k=[.7,1,1.25,.45][S.diff],df=Math.random();S.sw['s'+s.i]=S.day+1;const add=(t,x,z)=>{if(!Gd.blocked(x,z)&&minD(x,z)>15)G.mz.push({x,z,t,h:'sw'})};
 const n=df<.5?0:df<.84?1:2+(Math.random()<.4?1:0);for(let i=0;i<n;i++)if(Math.random()<k*(1+late()*.02))add(mix(),...inS(s,rn(9,55),rn(1.3,2.6)*pick([-1,1])));
 if(Math.random()<.4*Math.min(1.15,k+.1))rats(s,3+Math.round(rn(0,3)*k));
 for(const r of RM)if(r.s===s){const at=()=>[rn(r.x0+.8,r.x1-.8),rn(r.z0+.8,r.z1-.8)+UZ];if(r.k=='nest')for(let i=0;i<Math.round(rn(6,9)*Math.min(1.2,k+.15));i++)add('rat',...at());else if(r.k=='pump'){add(Math.random()<.5?'armor':'brute',...at());add('walker',...at())}else if(r.k=='cache'){add('armor',...at())}else if(Math.random()<.3*k)add(mix(),...at())}}
function rats(s,n){const t=rn(12,52),o=pick([-1,1]);for(let i=0;i<n;i++){const[x,z]=inS(s,t+rn(-2.4,2.4),o*rn(1.3,2.7));if(!Gd.blocked(x,z))G.mz.push({x,z,t:'rat',h:'sw'})}}
const sdist=(s,x,z)=>s.ax?Math.hypot(x-s.c,z-clamp(z,s.a,s.a+BP)):Math.hypot(x-clamp(x,s.a,s.a+BP),z-s.c);
let hT=2,dT=1,rT=60,tip=0,nT=0;
// 黑暗裡突然衝出一群老鼠
function rush(P){const N=P.nav||G.nav,o=[];if(!N.ok)return;for(let k=0;k<160&&o.length<1;k++){const a=rn(0,6.283),r=rn(15,27),x=P.x+Math.sin(a)*r,z=P.z+Math.cos(a)*r,d=N.at(x,z);if(d<190||d>620||Gd.blocked(x,z)||minD(x,z)<13)continue;o.push([x,z])}if(!o.length)return;const[x,z]=o[0],n=Math.round(rn(3,6)*[.7,1,1.25,.5][G.S.diff]+late()*.1);for(let i=0;i<n;i++){const p=snap(x+rn(-1.5,1.5),z+rn(-1.5,1.5),2);if(p)G.mz.push({x:p[0]+rn(-.2,.2),z:p[1]+rn(-.2,.2),t:'rat',h:'sw',u:0,tx:P.x,tz:P.z,tm:20})}sfx('rat1',.8,.9,x,z);setTimeout(()=>sfx('rat2',.8,1,x,z),350);if(P===G.P)say('黑暗裡傳來一堆細碎的腳步聲……',1)}
function host(dt){const S=G.S,L=people(),D=L.filter(p=>isU(p.z)&&!p.dead&&!Bm.at(p.x,p.z));if((hT-=dt)>0)return;hT=1;
 for(const p of D){const x=p.x,z=p.z-UZ;for(const s of SG){if(sdist(s,x,z)>40)continue;const d=S.sw['s'+s.i];if(d&&S.day+1-d<3)continue;if(d&&sdist(s,x,z)<18)continue;fill(s)}}
 if(D.length&&(rT-=1)<0){rT=rn(70,150);rush(pick(D))}
 // 找上門的屍群會從人孔爬下來追；你回到地面，牠們也會跟上去
 if((nT-=1)<0){nT=3;const up=[],dn=[];for(const m of G.mz)if(m.u&&!(isU(m.z)&&Bm.at(m.x,m.z)))(isU(m.z)?dn:up).push(m);const lo=G.Z.filter(z=>!z.dead&&z.hunt&&isU(z.z)).length+dn.length;
  if(D.length&&up.length&&lo<8+D.length*3){const p=pick(D),m=nearMH(p.x,p.z-UZ,70,e=>Math.hypot(e.x-p.x,e.z-p.z+UZ)>7);if(m)for(let i=0;i<Math.min(2,up.length);i++){const q=up[i];q.x=m.x+rn(-.3,.3);q.z=m.z+UZ+rn(-.3,.3);S.sw['m'+m.i]=1}if(m&&tip!==S.day){tip=S.day;g.wsay('屍群找到人孔，從梯子掉下來了！',1);sfx('metal1',.7,.6,m.x,m.z+UZ)}}
  const top=L.filter(p=>!isU(p.z)&&!p.dead);if(top.length&&!D.length&&dn.length){const p=pick(top),m=nearMH(p.x,p.z,90,e=>Math.hypot(e.x-p.x,e.z-p.z)>14);if(m)for(let i=0;i<Math.min(3,dn.length);i++){dn[i].x=m.x+rn(-.4,.4);dn[i].z=m.z+rn(-.4,.4);S.sw['m'+m.i]=1}}}}

// ---- 光：整片昏暗，只有緊急照明、人孔的天光和手電筒
const fc=new T.Color(0x070b09);
export function dim(){const bm=Bm.now();if(bm){X.sunDir.set(-.3,.93,.22).normalize();const n=Bm.dim(bm);U.night.value=1;if(X.grade){X.grade.uniforms.uNight.value=n>.5?.6:.12;X.grade.uniforms.uRed.value=0}return n}const s=X.sun;s.color.set(0x9db8c4);s.intensity=.85;X.hemi.color.set(0x8aa79b);X.hemi.groundColor.set(0x2c3226);X.hemi.intensity=1.15;X.scene.environmentIntensity=.16;X.scene.fog.color.copy(fc);X.scene.background.copy(fc);X.scene.fog.density=.03;X.r.toneMappingExposure=1.3;U.night.value=1;X.sunDir.set(-.25,.95,.18).normalize();if(X.grade){X.grade.uniforms.uNight.value=.8;X.grade.uniforms.uRed.value=0}return 1}
export function cut(P){const r=CUT.rc.value;r[0].set(-9,UZ-9,W+9,GH+9);for(let i=1;i<4;i++)r[i].set(0,0,0,0)}
let ll=[];
export function lights(P){const bm=Bm.now();if(bm)return Bm.lights(bm);const o=[],x=P.x,z=P.z-UZ,dy=G.dayK??1;for(const l of LP)if(l.on&&Math.abs(l.lx-x)<26&&Math.abs(l.lz-z)<26){const e=l.e||(l.e={x:l.lx,y:l.y>1?1.8:.7,z:l.lz+UZ,i:l.i||(isPhone?17:19),r:9,c:l.c||0xffae52,always:1,core:1,flick:l.fk||l.y<1});o.push(e)}for(const m of MH)if(Math.abs(m.x-x)<22&&Math.abs(m.z-z)<22){const e=m.e||(m.e={x:m.x,y:2.2,z:m.z+UZ,r:7,c:0xbcd2e2,always:1,core:1});e.i=(opened(m)?1:.45)*(1.5+11*dy);o.push(e)}return o}

// ---- 每一格
let dp=1,wT=0;
export function tick(dt){const P=G.P,S=G.S;if(!S||!root)return;if(!S.sw)S.sw={};Bm.tick(dt);layer();lids();junkT();const u=G.un;P.wade=u&&!P.car&&wade(P);if(G.auth&&g.live()&&!G.over)host(dt);const bm=Bm.view(root,u);shut(!!bm);loop('sewl',u&&!bm?.34:0);if(!u)return;innTick(isPhone?2.6:2);if(bm)return room(dt,bm);show(P.x,P.z-UZ);
 const M=mats(),dy=G.dayK??1;M.sh.opacity=.035+.16*dy;M.pl.opacity=.05+.3*dy;
 // 滴水、髒水、牆上流下來的水
 if((dp-=dt)<0){dp=rn(1.1,4.2);const a=rn(0,6.28),r=rn(3,11);sfx('drip',rn(.25,.6),rn(.8,1.25),P.x+Math.sin(a)*r,P.z+Math.cos(a)*r)}
 for(const e of near(P))if(Math.random()<dt*6)puff(e.x+Math.sin(e.r)*.35+rn(-.15,.15),.5,e.z+UZ+Math.cos(e.r)*.35+rn(-.15,.15),{vx:Math.sin(e.r)*.9,vz:Math.cos(e.r)*.9,vy:-.2,c:0x4d5c48,a:.5,s0:.07,s1:.14,life:.5,g:6});
 const mv=Math.hypot(P.vx,P.vz);if(P.wade&&mv>.4&&(wT-=dt*mv)<0){wT=1.15;sfx('plash',mv>4?.5:.3,rn(.85,1.15));G.nz(P.x,P.z,P.crouch?3:mv>4?13:7,'step');for(let i=0;i<5;i++)puff(P.x+rn(-.25,.25),-.12,P.z+rn(-.25,.25),{vx:rn(-1,1),vy:rn(.8,2),vz:rn(-1,1),c:0x5c6a52,a:.6,s0:.05,s1:.1,life:.45,g:8});
  // 傷口泡到污水容易發炎
  if(!S.flags.swd||S.min-S.flags.swd>60)for(const w of S.wounds)if(!w.cl&&!w.sep&&Math.random()<.05){w.sep=1;S.flags.swd=S.min;say(`污水跑進${w.p}的傷口，發炎了。上去後要消毒`,1);break}}}
// 在地下室裡：不蓋下水道，偶爾掉一點灰
const shut=v=>{if(v===hid)return;hid=v;for(const c of V.values())c.g.visible=!v;X.shd(1)};let hid=false;
function room(dt){const M=mats(),dy=G.dayK??1;M.sh.opacity=.02+.09*dy;M.pl.opacity=.04+.16*dy}
let nL=[],nK='';const near=P=>{const k=Math.floor(P.x/8)+','+Math.floor(P.z/8);if(k!==nK){nK=k;nL=DC.filter(e=>e.dr&&Math.hypot(e.x-P.x,e.z-P.z+UZ)<14)}return nL};

// ---- 地圖
let base=null;export function map(){if(base)return base;const k=2,c=base=document.createElement('canvas');c.width=W*k;c.height=H*k;const x=c.getContext('2d');x.scale(k,k);x.fillStyle='#1d221c';x.fillRect(0,0,W,H);const im={1:'#8f8b78',2:'#3f5f5a',3:'#b09a68',4:'#6a7264'};for(let z=0;z<H;z++){let q=0,s=0;for(let i=0;i<=W;i++){const v=i<W?C[z*W+i]:0;if(v!==q){if(q){x.fillStyle=im[q];x.fillRect(s,z,i-s,1.02)}q=v;s=i}}}return c}
export const seenAny=()=>!!G.S?.flags.sw1;
export const isOpen=opened;
export const dbg=()=>({JK,junk,wat,C,MH,SG,RM,LP,CT,DC,WL,V,rush,fill,layer});
