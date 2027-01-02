// 小鎮資料：街區、道路、建築平面、門窗、家具。這裡只算資料，畫面由 stream.js 負責
import {A} from './assets.js';
import {FT} from './data.js';
import {make} from './layout.js';
// 4.0：東邊多了十排街區。原本的十排（OX、OW）照舊的亂數先產生，編號和位置都不變，全部做完才接上東區
export const P=64,GX=20,GZ=9,OX=10,W=GX*P,H=GZ*P,OW=OX*P;
// 4.2 霧港：在小鎮東邊隔兩格的地方，另外一塊地，只有坐軌道車才到得了。WW 是整個世界的寬度
export const PXI=22,PXN=6,PXE=PXI+PXN,PX0=PXI*P,WW=PXE*P,MID=W+P;let PO=false;
export const inPort=x=>x>MID,openPort=()=>{PO=true;Object.assign(RG,{i0:PXI,i1:PXE,x0:PX0,x1:WW,b:TN.blds.length,p:TN.props.length,pd:TN.pads.length,c:TN.cars.length})};
// 留在自己那塊地裡面
export const lx=(x,m,r=x)=>r>MID?Math.max(PX0+m,Math.min(WW-m,x)):Math.max(m,Math.min(W-m,x)),inX=(x,m)=>x>m&&x<W-m||x>PX0+m&&x<WW-m;
// ~ 海 f 山林 p 監獄 q 隔離站 v 漁村 m 港口老街 D 碼頭 t 終點站 X 罐頭工廠 A 樂園 b 沙灘 s 燈塔岬
export const MAPH=['ffpp~~','fqpp~~','fqvmD~','fvmvD~','tvvmD~','fvXX~~','fAAv~~','fAAbs~','ff~~~~'];
// 現在正在產生哪一塊：欄 i0～i1、x0～x1，bldg 從第幾棟開始
export const RG={i0:0,i1:OX,x0:0,x1:OW,b:0,p:0,pd:0,c:0};let EX=false;export const isEX=()=>EX,openEast=()=>{EX=true;Object.assign(RG,{i0:OX,i1:GX,x0:OW,x1:W,b:TN.blds.length,p:TN.props.length,pd:TN.pads.length,c:TN.cars.length})},gx=()=>EX?GX:OX,gw=()=>EX?W:OW;
// f 森林 a 農田 r 郊區 R 住宅 Z 老兵的家 M 超市 T 五金 P 藥局 G 槍店 E 電器 S 商店街 d 餐館 F 加油站 H 醫院 K 警局 C 學校 N 教堂 W 倉庫 y 廢車場 k 公園 B 軍營 l 生技大樓
export const MAP=['fflffaafBf','ffrRRarfrf','frRSMRrraf','rRCRPRGRrf','fRRHRZRdRa','fkRERFRKRa','rRRRTRNRrf','frWWrRryff','fffraarfff'];
// 東區：1 老街透天店面 2 公寓 3 銀行郵局公所 4 消防局 5 廟口 6 電影院百貨 7 運動公園 8 高中 9 火車站 0 鐵路 L 市場 h 連棟透天 u 辦公大樓 I 工廠 g 公車總站 V 機場
export const MAPE=['fraaffVVVV','rhRrkfVVVV','rh2hgRraaf','h11L1uhRrf','2156132hRr','h141u278Ra','R2h12uhRrf','fI90000000','faIIWraaff'];
export const typ=(i,j)=>i>=PXI&&i<PXE&&PO&&j>=0&&j<GZ?MAPH[j][i-PXI]:i<0||j<0||i>=(EX?GX:OX)||j>=GZ?'f':i<OX?MAP[j][i]:MAPE[j][i-OX];
const nat=t=>'fa~bs'.includes(t),big=(a,b)=>a==b&&'VpqXAD'.includes(a),inC=k=>k>0&&k<(EX?GX:OX)||PO&&k>PXI&&k<PXE,inI=i=>i>=0&&i<(EX?GX:OX)||PO&&i>=PXI&&i<PXE;
export const roadV=(k,j)=>inC(k)&&j>=0&&j<GZ&&!(nat(typ(k-1,j))&&nat(typ(k,j)))&&!big(typ(k-1,j),typ(k,j));
// 第 9 欄是森林，開兩條聯絡道通往東區
export const LINKR=[3,6];
export const roadH=(i,k)=>k>0&&k<GZ&&inI(i)&&(!(nat(typ(i,k-1))&&nat(typ(i,k)))&&!big(typ(i,k-1),typ(i,k))||EX&&i==OX-1&&LINKR.includes(k));
// ---- 4.1 每個存檔的小鎮。TS 是種子，0 是原本那一座；L_ 是排出來的結果
export let TS=0,L_=null;const MAP0=MAP.slice(),MAPE0=MAPE.slice(),LINK0=LINKR.slice(),RV_={};
// 有些地方是照著原本的座標擺的（廢車場的人、露天電影院），換位置時整塊平移
export const AO={y:{x:0,z:0},c:{x:0,z:0}};
const inRes=(i,j)=>!!L_&&L_.res.includes(j*20+i),is=(q,i,j)=>!!L_&&q[0]==i&&q[1]==j;
export function setTown(ts){const L=ts?make(ts):null;TS=L?ts:0;L_=L;const put=(A_,B)=>A_.splice(0,A_.length,...B);put(MAP,L?L.map:MAP0);put(MAPE,L?L.mape:MAPE0);put(LINKR,L?L.link:LINK0);for(const k in RV_)delete RV_[k];AO.y={x:L?(L.y[0]-7)*P:0,z:L?(L.y[1]-7)*P:0};AO.c={x:L?(L.cine[0]-7)*P:0,z:L?(L.cine[1]-1)*P:0}}
export const RW=4.2; // 路面半寬
export function onRoad(x,z){const k=Math.round(x/P),j=Math.floor(z/P);if(Math.abs(x-k*P)<RW&&roadV(k,j))return true;const m=Math.round(z/P),i=Math.floor(x/P);if(Math.abs(z-m*P)<RW&&roadH(i,m))return true;return Math.abs(x-k*P)<RW&&Math.abs(z-m*P)<RW&&(roadV(k,m)||roadV(k,m-1)||roadH(k,m)||roadH(k-1,m))}
export const blockAt=(x,z)=>typ(Math.floor(x/P),Math.floor(z/P));
export const DENS={f:.12,a:.18,r:.7,R:1.25,Z:.8,M:2.2,T:1.6,P:1.8,G:1.4,E:1.8,S:2.4,d:1.6,F:1.4,H:3,K:2.2,C:2.6,N:1.5,W:1.5,y:.9,k:1.2,B:1.6,l:1.4,1:2.6,2:1.9,3:2,4:1.8,5:2.2,6:2.8,7:1.3,8:2.6,9:2.1,0:.5,L:2.8,h:1.7,u:2.1,I:1.4,g:1.8,V:.55,p:1.7,q:2,v:1.1,m:2.1,D:1.7,t:.9,X:1.7,A:2,b:.7,s:.5,'~':0};

let sd=1;export const seed=s=>{sd=(s%2147483646)+1};export const rnd=()=>{sd=(sd*16807)%2147483647;return (sd-1)/2147483646};
export const rr=(a,b)=>a+rnd()*(b-a),pick=a=>a[Math.floor(rnd()*a.length)],chance=p=>rnd()<p;
// 固定洗牌：不能用 sort 加亂數，那樣每次載入、每種瀏覽器排出來的家具都不同，存檔會對不上
const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

// ---- 全域格子（半公尺一格）：base 擋路、see 擋視線、bf 可破壞
// 下水道放在小鎮南邊再過去的地方：同一個 x，z 加上 UZ。小鎮原本的格子編號都不變
export const UZ=H+64,GH=UZ+H;
// 7.0 樓上：每一層是一塊獨立的平面，x 和地面上一樣，z 搬到 FZ 之後的空地。flAt 查出是哪一層，gz 換回地面上的 z
export const FZ=GH+64,FD=1216,GT=FZ+FD,CW=WW*2,CH=GT*2,isF=z=>z>FZ-2;const FG=new Int16Array(WW*FD);
export const flAt=(x,z)=>{if(z<FZ)return null;x=Math.floor(x);z=Math.floor(z)-FZ;if(x<0||x>=WW||z>=FD)return null;const i=FG[z*WW+x];return i?TN.flr[i-1]:null};
export const flMark=f=>{const i=TN.flr.indexOf(f)+1,m=2;for(let z=f.z0-m;z<f.z1+m;z++)for(let x=Math.max(0,f.x0-m);x<Math.min(WW,f.x1+m);x++)FG[(z-FZ)*WW+x]=i};
// 一塊區域屬於第幾層（i 是 0 就清掉）
export const flSet=(i,x0,z0,x1,z1)=>{for(let z=z0;z<z1;z++)for(let x=Math.max(0,x0);x<Math.min(WW,x1);x++)FG[(z-FZ)*WW+x]=i};
export const gz=(x,z)=>{if(z<UZ-2)return z;if(z<FZ-2)return z-UZ;const f=flAt(x,z);return f?z-f.dz:z-FZ};
// 在哪一層：0 地面、-1 下水道、其他是樓層編號。兩個東西同一層才看得到、追得到
export const lyr=(x,z)=>z<UZ-2?0:z<FZ-2?-1:flAt(x,z)?.id||-2;
export const Gd={cb:new Uint8Array(CW*CH),cs:new Uint8Array(CW*CH),base:new Uint8Array(CW*CH),see:new Uint8Array(CW*CH),bf:new Uint8Array(CW*CH),cm:new Uint8Array(CW*CH),brk:new Map(),col:new Map(),wn:new Set(),vx:new Uint8Array((WW+1)*CH),hz:new Uint8Array((GT+1)*CW),
 i(x,z){const a=Math.floor(x*2),b=Math.floor(z*2);return a<0||b<0||a>=CW||b>=CH?-1:b*CW+a},
 rect(x,z,hw,hd,f){const x0=Math.max(0,Math.floor((x-hw)*2+.02)),x1=Math.min(CW-1,Math.ceil((x+hw)*2-.02)-1),z0=Math.max(0,Math.floor((z-hd)*2+.02)),z1=Math.min(CH-1,Math.ceil((z+hd)*2-.02)-1);for(let b=z0;b<=z1;b++)for(let a=x0;a<=x1;a++)f(b*CW+a)},
 // 碰撞盒用 4 公尺的桶分類
 addCol(c){c.bk=[];for(let a=Math.floor((c.x-c.hw)/4);a<=Math.floor((c.x+c.hw)/4);a++)for(let b=Math.floor((c.z-c.hd)/4);b<=Math.floor((c.z+c.hd)/4);b++){const k=a+b*1000;let l=this.col.get(k);if(!l)this.col.set(k,l=[]);l.push(c);c.bk.push(l)}return c},
 rmCol(c){for(const l of c.bk||[]){const i=l.indexOf(c);if(i>=0)l.splice(i,1)}c.bk=[]},
 ns:1,near(x,z,r,f){const s=++this.ns,a1=Math.floor((x+r)/4),b0=Math.floor((z-r)/4),b1=Math.floor((z+r)/4);for(let a=Math.floor((x-r)/4);a<=a1;a++)for(let b=b0;b<=b1;b++){const l=this.col.get(a+b*1000);if(l)for(const c of l)if(c.nq!==s){c.nq=s;if(Math.abs(c.x-x)<c.hw+r&&Math.abs(c.z-z)<c.hd+r&&f(c))return true}}return false},
 solid(x,z,hw,hd,o={}){const c=this.addCol({x,z,hw,hd,...o});this.rect(x,z,hw,hd,i=>{this.cb[i]++;this.base[i]=255;if(o.see){this.cs[i]++;this.see[i]=1}});return c},
 unsolid(c){this.rmCol(c);this.rect(c.x,c.z,c.hw,c.hd,i=>{if(this.cb[i])this.cb[i]--;if(!this.cb[i])this.base[i]=0;if(c.see){if(this.cs[i])this.cs[i]--;if(!this.cs[i])this.see[i]=0}})},
 setBrk(i,o){this.brk.set(i,o);this.bf[i]=1},clrBrk(i,o){if(this.brk.get(i)===o){this.brk.delete(i);this.bf[i]=0}},
 blocked(x,z){const c=this.i(x,z);return c<0||this.base[c]===255||this.bf[c]===1},
 // 牆都在整數線上，所以視線只要檢查跨過的每一條線
 wline(ax,p,q0,q1,v){for(let q=Math.round(q0*2);q<Math.round(q1*2);q++){if(ax)this.hz[p*CW+q]=v;else this.vx[q*(WW+1)+p]=v}},
 los(x,z,dx,dz,max,gun){/* gun：自己人往外看、開槍。釘兩層以上的窗留有射擊孔（4），外面看不進來 */let t=max;this.hv=0;/* hv：被什麼擋住。1 牆、2 門、3 窗簾、9 家具 */if(Math.abs(dx)>1e-5){const s=dx>0?1:-1;for(let k=dx>0?Math.floor(x)+1:Math.ceil(x)-1;;k+=s){const u=(k-x)/dx;if(u>=t)break;if(k<0||k>WW){t=u;break}const q=Math.floor((z+dz*u)*2);if(q<0||q>=CH){t=u;break}const v=this.vx[q*(WW+1)+k];if(v&&!(gun&&v===4)){t=u;this.hv=v;break}}}
  if(Math.abs(dz)>1e-5){const s=dz>0?1:-1;for(let k=dz>0?Math.floor(z)+1:Math.ceil(z)-1;;k+=s){const u=(k-z)/dz;if(u>=t)break;if(k<0||k>GT){t=u;break}const q=Math.floor((x+dx*u)*2);if(q<0||q>=CW){t=u;break}const v=this.hz[k*CW+q];if(v&&!(gun&&v===4)){t=u;this.hv=v;break}}}
  for(let u=.8;u<t;u+=.4){const c=this.i(x+dx*u,z+dz*u);if(c<0||this.see[c]){this.hv=9;return u}}return t}};
export function reset(){Gd.cb.fill(0);Gd.cm.fill(0);Gd.cs.fill(0);Gd.base.fill(0);Gd.see.fill(0);Gd.bf.fill(0);Gd.brk.clear();Gd.wn.clear();Gd.vx.fill(0);Gd.hz.fill(0);Gd.col.clear();for(const k of['pits','bms','all','rw','sy','plane','planeB','plant','home','start','gate','lab','nw','flr','lnk'])delete TN[k];FG.fill(0);TN.flr=[];TN.lnk=[];Object.assign(TN,{blds:[],pads:[],props:[],trees:[],fences:[],lamps:[],cars:[],fur:new Map(),out:[],grass:[],byId:new Map(),zones:[],ruin:[],burn:[],decals:[],wires:[],sts:new Map()})}
// 鋪面的高度：馬路在 .02，其他鋪面都壓在馬路下面，互相重疊的一層一層墊高，不能同高
export function layers(n0=0){const L=TN.pads.slice(n0).map((p,i)=>[p,i]).filter(([p])=>p.m!='line'&&p.y<.04).sort((a,b)=>a[0].y-b[0].y||a[1]-b[1]),done=[];for(const[p]of L){let n=0;for(const q of done)if(Math.abs(q.x-p.x)<(q.w+p.w)/2-.01&&Math.abs(q.z-p.z)<(q.d+p.d)/2-.01)n=Math.max(n,q.lv);p.lv=n+1;p.y=.0045*p.lv;done.push(p)}for(const p of TN.pads.slice(n0))if(p.m=='line')p.y=.026}
export const TN={blds:[],pads:[],props:[],trees:[],fences:[],lamps:[],cars:[],fur:new Map(),out:[],grass:[],byId:new Map(),zones:[],ruin:[],burn:[],decals:[],wires:[],sts:new Map(),flr:[],lnk:[]};

// ---- 平面圖。字母代表房間，字串陣列是一格一公尺，[帶狀寫法,深度] 用在大型建築
export const PL={
 a:['BBBBTTTKKKKK','BBBBTTTKKKKK','BBBBTTTKKKKK','HHHHHHHKKKKK','HHHHHHHKKKKK','DDDDDLLLLLLL','DDDDDLLLLLLL','DDDDDLLLLLLL','DDDDDLLLLLLL'],
 b:['BBBBTTTKKKK','BBBBTTTKKKK','BBBBTTTKKKK','BBBBHHHKKKK','BBBBHHHKKKK','LLLLLLLDDDD','LLLLLLLDDDD','LLLLLLLDDDD','LLLLLLLDDDD'],
 c:['BBBBTTTKKKKGGGG','BBBBTTTKKKKGGGG','BBBBTTTKKKKGGGG','HHHHHHHKKKKGGGG','HHHHHHHKKKKGGGG','DDDDLLLLLLLGGGG','DDDDLLLLLLLGGGG','DDDDLLLLLLLGGGG','DDDDLLLLLLLGGGG'],
 d:['KKKKSSSBBBBB','KKKKSSSBBBBB','KKKKSSSBBBBB','KKKKHHHBBBBB','LLLLHHHTTTTT','LLLLHHHTTTTT','LLLLHHHDDDDD','LLLLHHHDDDDD','LLLLHHHDDDDD','LLLLHHHDDDDD'],
 e:['BBBBTTTTT','BBBBTTTTT','BBBBKKKKK','BBBBKKKKK','LLLLKKKKK','LLLLKKKKK','LLLLKKKKK','LLLLKKKKK'],
 home:['BBBBBTTTGGGGGGGG','BBBBBTTTGGGGGGGG','BBBBBTTTGGGGGGGG','BBBBBHHHGGGGGGGG','BBBBBHHHGGGGGGGG','BBBBBHHHGGGGGGGG','LLLLLLLLLKKKKKKK','LLLLLLLLLKKKKKKK','LLLLLLLLLKKKKKKK','LLLLLLLLLKKKKKKK','LLLLLLLLLKKKKKKK'],
 mart:[['S9 O6 T5',4],['M20',12]], hard:[['S9 O5 T4',4],['M18',11]], pharm:[['P7 O4 T3',4],['M14',9]], gun:[['R6 O4 T3',4],['M13',8]], elec:[['S7 O4 T3',4],['M14',9]], cloth:[['S6 T4',3],['M10',8]], lib:[['O5 T4 S5',4],['U14',10]], diner:[['X9 S4 T4',5],['N17',9]], conv:[['S5 O4 T3',3],['M12',7]], garage:[['O5 S5 T4',4],['G14',9]],
 clin:[['W6 P4 T3',4],['Y13',5]], hosp:[['W8 W8 P7 W8 O7',7],['H38',3],['W8 S5 Y17 T4 O4',8]], police:[['Q5 Q5 R6 S6 T4',6],['H26',3],['O9 Y11 O6',6]], school:[['C10 C10 C10 U10',8],['H40',3],['C10 Y10 X10 N10',8]], church:[['O5 S5 T4',4],['V14',16]], ware:[['E30',16],['O7 T5 S8 Y10',5]], barn:[['J13',11]], shed:[['S4',4]], hangar:[['E18',13]], lab:[['I30',16],['H30',3],['Z11 O8 Z11',8],['Y18 T5 S7',7]], motel:[['T3 T3 T3 T3',3],['B3 B3 B3 B3',4]],
};
export function cells(pl){if(typeof pl[0]=='string'){const d=pl.length,w=pl[0].length,g=[];const id=Array.from({length:d},()=>new Array(w).fill(-1));const rooms=[];for(let j=0;j<d;j++)for(let i=0;i<w;i++){const k=pl[j][i];if(id[j][i]>=0||k==' ')continue;const r=rooms.length;rooms.push(k);const q=[[i,j]];id[j][i]=r;while(q.length){const[a,b]=q.pop();for(const[c,e]of[[a+1,b],[a-1,b],[a,b+1],[a,b-1]])if(c>=0&&e>=0&&c<w&&e<d&&id[e][c]<0&&pl[e][c]==k){id[e][c]=r;q.push([c,e])}}}return{w,d,id,rooms}}
 const id=[],rooms=[];let w=0;for(const[s,n]of pl){const row=[];for(const t of s.split(' ')){const r=rooms.length;rooms.push(t[0]);for(let i=0;i<+t.slice(1);i++)row.push(r)}w=row.length;for(let k=0;k<n;k++)id.push(row)}return{w,d:id.length,id,rooms}}
const HUB='HYMNVEGJULKX';const pri=(a,b)=>{const s=a+b,h=c=>s.includes(c);if(h('L')&&h('K'))return 0;if(h('L')&&h('H'))return 1;if(h('H')&&!h('G'))return 2;if(h('Y')||h('M')||h('N')||h('V')||h('U')||h('E'))return 3;if(h('L'))return 4;if(h('K'))return 5;if(h('G'))return 6;return 9};
const wide=(a,b)=>{const s=[a,b].sort().join('');return ['KL','HL','HY','NX','HI','HN'].includes(s)};
export const FLOORS={L:'floor',B:'floor',D:'floor',H:'floor',K:'tile',T:'tilew',S:'concrete',O:'floor',G:'concrete',M:'tile2',P:'tilew',R:'concrete',U:'floor',X:'tilew',N:'tile',W:'tilew',Y:'tile2',Q:'concrete',C:'floor',V:'floor',E:'concrete',A:'floor',J:'wood',Z:'tilew',I:'tilew'};

let bn=0;
// 樓上的門要避開樓梯口
const fitOp=(s,m,w,K)=>{const hit=u=>K.some(k=>s.ax?u+w/2+.1>k[0]&&u-w/2-.1<k[2]&&s.p+1.05>k[1]&&s.p-1.05<k[3]:u+w/2+.1>k[1]&&u-w/2-.1<k[3]&&s.p+1.05>k[0]&&s.p-1.05<k[2]);for(let d=0;d<12;d++)for(const e of[1,-1]){const u=m+d*e;if(u-w/2<s.q0+.25||u+w/2>s.q1-.25)continue;if(!hit(u))return u}return null};
// 一段牆的碰撞：開口以外的地方都擋住。每段記著自己的碰撞盒，拆牆、補牆時整段重擺
export function wallUp(s){s.ops.sort((a,e)=>a.at-e.at);s.cs=[];let p=s.q0;const sol=(a,e)=>{if(e-a<.02)return;const m=(a+e)/2,l=(e-a)/2;Gd.wline(s.ax,s.p,a,e,1);s.cs.push(s.ax?Gd.solid(m,s.p,l,.11,{w:1}):Gd.solid(s.p,m,.11,l,{w:1}))};for(const o of s.ops){sol(p,o.at-o.w/2);p=o.at+o.w/2}sol(p,s.q1)}
export function wallDown(s){for(const c of s.cs||[])Gd.unsolid(c);s.cs=[];Gd.wline(s.ax,s.p,s.q0,s.q1,0)}
// 門窗的耐久、占的格子、碰撞
export function opInit(o1){o1.lvl=0;o1.max=o1.k=='win'?55:o1.steel?700:o1.gar?320:o1.glassd?90:o1.ext?170:90;o1.hp=o1.max;o1.name=o1.k=='win'?'窗戶':(o1.n||'房門');o1.cells=[];Gd.rect(o1.x,o1.z,o1.ax?o1.w/2-.05:.2,o1.ax?.2:o1.w/2-.05,i=>o1.cells.push(i));if(o1.k=='win')for(const i of o1.cells)Gd.wn.add(i);o1.c=Gd.addCol({x:o1.x,z:o1.z,hw:o1.ax?o1.w/2:.12,hd:o1.ax?.12:o1.w/2,op:o1})}
// 建一棟房子：rot 0 面南、1 面東、2 面北、3 面西
export function building(plan,cx,cz,rot,o={}){const c=cells(PL[plan]);let{w,d}=c;const rw=rot%2?d:w,rd=rot%2?w:d;const x0=Math.round(cx-rw/2),z0=Math.round(cz-rd/2);const mir=o.mir;
 const at=(i,j)=>{ // 世界格 → 平面格
  if(i<0||j<0||i>=rw||j>=rd)return-1;let a,b;if(rot==0){a=i;b=j}else if(rot==2){a=w-1-i;b=d-1-j}else if(rot==1){a=w-1-j;b=i}else{a=j;b=d-1-i}if(mir)a=w-1-a;return c.id[b][a]};
 const b={id:o.id||'b'+bn++,plan,x0,z0,x1:x0+rw,z1:z0+rd,cx:x0+rw/2,cz:z0+rd/2,rot,kind:o.kind||'house',name:o.name||'民宅',ext:o.ext||'siding',col:o.col||0xffffff,roof:o.roof||'gable',rcol:o.rcol||0x8a4a3c,flat:o.roof=='flat',h:o.h||2.7,rooms:[],segs:[],ops:[],fur:[],lights:[],own:!!o.own,shop:o.shop||null,trim:o.trim||'#e4e0d4',inn:o.inn||0xe9dcbf,sign:o.sign||null};if(o.up)b.up=o.up;if(o.st)b.st=o.st;if(o.fk){b.fk=o.fk;b.keep=o.keep;b.gb=o.gb}if(o.vs)b.vs=o.vs;if(o.rm)b.rm=o.rm;
 b.rooms=c.rooms.map((k,i)=>({k,i,x0:1e9,z0:1e9,x1:-1e9,z1:-1e9,b}));for(let j=0;j<rd;j++)for(let i=0;i<rw;i++){const r=at(i,j);if(r<0)continue;const q=b.rooms[r];q.x0=Math.min(q.x0,x0+i);q.z0=Math.min(q.z0,z0+j);q.x1=Math.max(q.x1,x0+i+1);q.z1=Math.max(q.z1,z0+j+1)}
 if(PO)b.port=1;b.at=(x,z)=>at(Math.floor(x-x0),Math.floor(z-z0));b.roomAt=(x,z)=>{const r=b.at(x,z);return r<0?null:b.rooms[r]};
 for(let i=TN.trees.length-1;i>=0;i--){const t=TN.trees[i];if(t.x>b.x0-.5&&t.x<b.x1+.5&&t.z>b.z0-.5&&t.z<b.z1+.5){if(t.c)Gd.unsolid(t.c);TN.trees.splice(i,1)}}
 // 牆段
 const push=(ax,p,q0,q1,a,e)=>{b.segs.push({ax,p,q0,q1,a,b:e,ext:a<0||e<0,out:a<0?-1:1,ops:[]})};
 for(let i=0;i<=rw;i++){let s=-1,A_=0,B_=0;for(let j=0;j<=rd;j++){const a=j<rd?at(i-1,j):-9,e=j<rd?at(i,j):-9;const diff=a!==e;if(s>=0&&(!diff||a!==A_||e!==B_)){push(false,x0+i,z0+s,z0+j,A_,B_);s=-1}if(diff&&s<0&&j<rd){s=j;A_=a;B_=e}}}
 for(let j=0;j<=rd;j++){let s=-1,A_=0,B_=0;for(let i=0;i<=rw;i++){const a=i<rw?at(i,j-1):-9,e=i<rw?at(i,j):-9;const diff=a!==e;if(s>=0&&(!diff||a!==A_||e!==B_)){push(true,z0+j,x0+s,x0+i,A_,B_);s=-1}if(diff&&s<0&&i<rw){s=i;A_=a;B_=e}}}
 // 門：用最小生成樹把房間接起來，再補幾扇
 const op=(s,at_,w_,k,x={})=>{const o1={id:b.id+'.'+b.ops.length,b,k,w:w_,at:at_,ax:s.ax,x:s.ax?at_:s.p,z:s.ax?s.p:at_,ext:s.ext,ra:s.a,rb:s.b,out:s.out,...x};s.ops.push(o1);b.ops.push(o1);return o1};
 const par=b.rooms.map((_,i)=>i);const fd=i=>par[i]==i?i:par[i]=fd(par[i]);const it=b.segs.filter(s=>!s.ext&&s.q1-s.q0>=2).sort((s,t)=>pri(c.rooms[s.a],c.rooms[s.b])-pri(c.rooms[t.a],c.rooms[t.b])||(t.q1-t.q0)-(s.q1-s.q0));
 for(const s of it){const a=fd(s.a),e=fd(s.b);if(a==e)continue;par[a]=e;const ka=c.rooms[s.a],kb=c.rooms[s.b];const L=s.q1-s.q0;const wd=wide(ka,kb)&&L>=3;let m=Math.floor(s.q0+L/2)+(wd?0:.5);if(o.keep){m=fitOp(s,m,wd?2:1,o.keep);if(m==null){par[a]=a;continue}}if(wd)op(s,m,2,'gap');else{const lk=ka=='R'||kb=='R'||ka=='Q'||kb=='Q';op(s,m,1,'door',{m:lk?'doorg':'door',lock:lk&&plan!='home',steel:lk})}}
 // 正門
 const dir=[[1,'z1'],[0,'x1'],[1,'z0'],[0,'x0']][rot];const fs=b.segs.filter(s=>s.ext&&s.ax==!!dir[0]&&s.p==b[dir[1]]);const pub=b.kind!='house';const fr=fs.filter(s=>{const k=c.rooms[s.a<0?s.b:s.a];return 'LYMNVUJE'.includes(k)||(plan=='shed')||(plan=='motel'&&k=='B')||(plan=='garage'&&k=='G')||(plan=='ware'&&k=='Y')});
 if(plan=='motel')for(const s of fr)op(s,s.q0+1.5,1,'door',{m:'door2',n:'房門',front:1});
 else if(o.fk);
 else if(o.fd){const L=fs.slice().sort((a,e)=>a.q0-e.q0),z0_=Math.min(...L.map(s=>s.q0));for(const[u,w1,k,x]of o.fd){const m=z0_+u,s=L.find(s=>m>s.q0&&m<s.q1);if(s)op(s,m,w1,k,{...(k=='win'?{}:{front:1}),...x})}}
 else{const s=fr.sort((a,e)=>(e.q1-e.q0)-(a.q1-a.q0))[0]||fs[0];const m=(s.q0+s.q1)/2;const big=pub&&!['barn','shed','garage','hangar'].includes(plan);if(plan=='barn'||plan=='hangar')op(s,Math.round(m),3,'gap',{});else if(plan=='garage'){op(s,Math.round(s.q0+3.5),3,'door',{m:'gdoor',n:'鐵捲門',gar:1,front:1});op(s,Math.floor(s.q1-2)+.5,1,'door',{m:'doorg',n:'側門',front:1})}else op(s,big?Math.round(m):Math.floor(m)+.5,big?2:1,'door',{m:big?'sdoor':'door2',n:'大門',front:1,glassd:big})}
 if(o.bd){const L=b.segs.filter(s=>s.ext&&s.ax==!!dir[0]&&s.p!=b[dir[1]]),z0_=Math.min(...L.map(s=>s.q0));for(const[u,w1,k,x]of o.bd){const m=z0_+u,s=L.find(s=>m>s.q0&&m<s.q1);if(s)op(s,m,w1,k,x)}}
 if(!o.fk)for(const s of fs)if(c.rooms[s.a<0?s.b:s.a]=='G'&&plan!='garage')op(s,Math.round((s.q0+s.q1)/2),3,'door',{m:'gdoor',n:'車庫門',gar:1,front:1});
 // 後門
 const bk=o.nb||o.bd?[]:b.segs.filter(s=>s.ext&&!s.ops.length&&!(o.party&&s.ax!=!!dir[0])&&'KSXHGE'.includes(c.rooms[s.a<0?s.b:s.a])&&s.q1-s.q0>=2&&plan!='shed'&&plan!='motel');if(bk.length&&plan!='barn'&&plan!='hangar'){const s=pick(bk);op(s,Math.floor(s.q0+(s.q1-s.q0)*.5)+.5,1,'door',{m:pub?'doorg':'door5',n:'後門'})}
 // 窗
 for(const s of b.segs){if(!s.ext||o.nw)continue;const k=c.rooms[s.a<0?s.b:s.a];const L=s.q1-s.q0;if(o.party&&s.ax!=!!dir[0])continue;if('SRQGTPIE'.includes(k)&&!(k=='T'&&L>=3&&!pub)&&!(o.fk&&k=='E'))continue;if(plan=='barn'||plan=='hangar')continue;const shopf=pub&&'MYNU'.includes(k)&&s.p==b[dir[1]]&&s.ax==!!dir[0];const w_=shopf?2.5:k=='T'?1:k=='V'?1.2:1.5;const gap=shopf?3.2:k=='V'?3:3.6;const n=Math.max(1,Math.floor((L-.6)/gap));for(let i=0;i<n;i++){const u=Math.round((s.q0+L*(i+.5)/n)*2)/2;if(u-w_/2<s.q0+.3||u+w_/2>s.q1-.3)continue;if(s.ops.some(o2=>Math.abs(o2.at-u)<(o2.w+w_)/2+.25)||o.keep&&fitOp(s,u,w_,o.keep)!==u)continue;op(s,u,w_,'win',{sm:k=='T',shopf})}}
 // 寫進格子
 for(const s of b.segs)wallUp(s);for(const o1 of b.ops)if(o1.k!='gap')opInit(o1);
 // 家具
 for(const r of b.rooms)furnish(b,r,o);
 if(!o.fk)clearWay(b);
 for(const r of b.rooms){const n=Math.max(1,Math.round((r.x1-r.x0)*(r.z1-r.z0)/45));for(let i=0;i<n;i++){const wx=r.x1-r.x0>r.z1-r.z0;b.lights.push({x:wx?r.x0+(r.x1-r.x0)*(i+.5)/n:(r.x0+r.x1)/2,z:wx?(r.z0+r.z1)/2:r.z0+(r.z1-r.z0)*(i+.5)/n,y:pub?2.75:2.3,r:r.k=='T'?6:10,i:r.k=='T'?7:14,c:pub?0xf0f4e6:0xffcf98,room:r.i,n:i})}}
 if(!o.fk)TN.blds.push(b);TN.byId.set(b.id,b);return b}

// 家具把房間堵死時，搬走門邊的那件，直到每個房間都走得到
export function clearWay(b,st,dry){const w=(b.x1-b.x0)*2,h=(b.z1-b.z0)*2,X=b.x0*2,Z=b.z0*2;const f0=st||b.ops.find(o=>o.front)||b.ops.find(o=>o.ext&&o.k!='win')||b.ops.find(o=>o.ext);if(!f0)return;const ess=['toilet','tank','counter','fridge','stovek','ksink','bsink','bed','bedk'];
 for(let k=0;k<14;k++){const mp=new Map();for(const u of b.fur)if(u.c)Gd.rect(u.c.x,u.c.z,u.c.hw,u.c.hd,i=>{const l=mp.get(i);l?l.push(u):mp.set(i,[u])});const D=new Float32Array(w*h).fill(1e9),pv=new Int32Array(w*h).fill(-1),B=[[],[],[],[],[],[],[],[],[],[],[],[]];
  const cost=(i,j)=>{const g=(Z+j)*CW+X+i;if(Gd.wn.has(g))return 99;if(!Gd.base[g])return 0;const l=mp.get(g);if(!l||l.length<Gd.cb[g])return 99;return l.some(u=>ess.includes(u.t))?3:1};
  const put=(i,j,d,p)=>{if(i<0||j<0||i>=w||j>=h||d>11)return;const c=j*w+i;if(d<D[c]){D[c]=d;pv[c]=p;B[d].push(c)}};
  const sx=Math.floor((st?st.x:f0.x-(f0.ax?0:f0.out*.7))*2)-X,sz=Math.floor((st?st.z:f0.z-(f0.ax?f0.out*.7:0))*2)-Z;put(sx,sz,Math.min(cost(sx,sz),3),-1);
  for(let d=0;d<12;d++)while(B[d].length){const c=B[d].pop();if(D[c]!==d)continue;const i=c%w,j=c/w|0;for(const[a,e]of[[1,0],[-1,0],[0,1],[0,-1]]){const u=i+a,v=j+e;if(u<0||v<0||u>=w||v>=h)continue;const q=cost(u,v);if(q<9)put(u,v,d+q,c)}}
  let hit=null;for(const r of b.rooms){let ok=0,n=0,best=-1;for(let z=r.z0*2;z<r.z1*2;z++)for(let x=r.x0*2;x<r.x1*2;x++){if(Gd.base[z*CW+x])continue;n++;const c=(z-Z)*w+x-X;if(D[c]===0)ok++;else if(D[c]<1e9&&(best<0||D[c]<D[best]))best=c}if(n>3&&ok<n*.6&&best>=0){hit=best;break}}if(hit==null)return true;if(dry)return false;
  let c=hit,any=false;while(c>=0){const g=(Z+(c/w|0))*CW+X+c%w;for(const u of mp.get(g)||[])if(u.c){Gd.unsolid(u.c);u.c=null;b.fur.splice(b.fur.indexOf(u),1);TN.fur.delete(u.id);any=true}c=pv[c]}if(!any)return}}
// ---- 擺家具
export const dims=t=>{const f=FT[t],s=A.size[f.m]||[1,1,1];const k=Array.isArray(f.s)?f.s:[f.s||1,f.s||1,f.s||1];return[s[0]*k[0],s[1]*k[1],s[2]*k[2]]};
// 戶外的家具（長椅、垃圾桶、信箱、加油機）按街區分組
const street=(x,z)=>{const i=Math.floor(x/P),j=Math.floor(z/P),k='s'+i+'_'+j;let s=TN.sts.get(k);if(!s)TN.sts.set(k,s={id:k,street:1,kind:'street',name:'街上',x0:i*P,z0:j*P,x1:i*P+P,z1:j*P+P,rooms:[],ops:[],fur:[],lights:[],own:typ(i,j)=='Z',idx:i<OX?5000+j*OX+i:i<GX?5200+j*OX+i-OX:5400+j*PXN+i-PXI});return s};
export function addFur(b,t,x,z,r,o={}){if(o.yard)b=street(x,z);const[w,h,d]=dims(t);const q=Math.abs(Math.sin(r))>.7;const f={id:b.id+'f'+(b.fn=(b.fn||0)+1),t,x,z,r,b,hw:(q?d:w)/2,hd:(q?w:d)/2,h,y:FT[t].y||0,...o};b.fur.push(f);TN.fur.set(f.id,f);if(!FT[t].flat&&!FT[t].top)f.c=Gd.solid(x,z,Math.max(.1,f.hw-.03),Math.max(.1,f.hd-.03),{f,see:h>2.4&&!FT[t].goods});return f}
class Placer{constructor(b,r){this.b=b;this.r=r;this.u=[];this.x0=r.x0+.13;this.x1=r.x1-.13;this.z0=r.z0+.13;this.z1=r.z1-.13;this.wn={N:[],S:[],W:[],E:[]};for(const k of b.keep||[])this.u.push([(k[0]+k[2])/2,(k[1]+k[3])/2,(k[2]-k[0])/2,(k[3]-k[1])/2]);
  for(const o of b.ops){if(o.ra!==r.i&&o.rb!==r.i)continue;const side=o.ax?(Math.abs(o.z-r.z0)<.01?'N':'S'):(Math.abs(o.x-r.x0)<.01?'W':'E');if(o.k=='win')this.wn[side].push([o.at-o.w/2,o.at+o.w/2]);else{const h=o.w/2+.12,e=1.05;const inz=side=='N'?o.z+e/2:side=='S'?o.z-e/2:o.z,inx=side=='W'?o.x+e/2:side=='E'?o.x-e/2:o.x;this.u.push(o.ax?[inx,inz,h,e/2]:[inx,inz,e/2,h])}}}
 free(x,z,hw,hd,m=.03){if(x-hw<this.x0-.02||x+hw>this.x1+.02||z-hd<this.z0-.02||z+hd>this.z1+.02)return false;for(const[a,b,c,d]of this.u)if(Math.abs(a-x)<c+hw+m&&Math.abs(b-z)<d+hd+m)return false;return true}
 put(t,x,z,r,o){const[w,h,d]=dims(t);const q=Math.abs(Math.sin(r))>.7;const hw=(q?d:w)/2,hd=(q?w:d)/2;if(!FT[t].flat&&!FT[t].top){if(!this.free(x,z,hw,hd))return null;this.u.push([x,z,hw,hd])}return addFur(this.b,t,x,z,r,o)}
 wall(t,{side,gap=.02,at=null,o}={}){const[w,h,d]=dims(t);const S=side?[].concat(side):shuf(['N','S','W','E']);for(const s of S){const H_=s=='N'||s=='S';const a=(H_?this.x0:this.z0)+w/2,e=(H_?this.x1:this.z1)-w/2;if(e<a-.01)continue;const n=Math.max(1,Math.floor((e-a)/.25));const st=at!=null?Math.round(at*n):Math.floor(rnd()*(n+1));for(let k=0;k<=n;k++){const u=a+(e-a)*(((st+(k%2?-1:1)*Math.ceil(k/2))+n+1)%(n+1))/n;if(h>1.05&&this.wn[s].some(([p,q])=>u+w/2>p-.05&&u-w/2<q+.05))continue;const g=d/2+gap;const x=s=='W'?this.x0+g:s=='E'?this.x1-g:u,z=s=='N'?this.z0+g:s=='S'?this.z1-g:u;const r=s=='N'?0:s=='S'?Math.PI:s=='W'?Math.PI/2:-Math.PI/2;const f=this.put(t,x,z,r,o);if(f){f.side=s;return f}}}return null}
 // 靠牆排成一排（廚房用）
 row(ts,sides){const tot=ts.reduce((s,t)=>s+dims(t)[0]+.02,0);const S=[].concat(sides||shuf(['N','S','W','E']));for(const s of S){const H_=s=='N'||s=='S';const a=H_?this.x0:this.z0,e=H_?this.x1:this.z1;for(let u0=a;u0<=e-tot+.01;u0+=.25){let u=u0,ok=true;for(const t of ts){const[w,h,d]=dims(t);const c=u+w/2;const x=s=='W'?this.x0+d/2:s=='E'?this.x1-d/2:c,z=s=='N'?this.z0+d/2:s=='S'?this.z1-d/2:c;if(!this.free(x,z,H_?w/2:d/2,H_?d/2:w/2,0)||(h>1.05&&this.wn[s].some(([p,q])=>u+w>p&&u<q))){ok=false;break}u+=w+.02}if(!ok)continue;u=u0;const out=[];for(const t of ts){const[w,h,d]=dims(t);const c=u+w/2;const x=s=='W'?this.x0+d/2:s=='E'?this.x1-d/2:c,z=s=='N'?this.z0+d/2:s=='S'?this.z1-d/2:c;const r=s=='N'?0:s=='S'?Math.PI:s=='W'?Math.PI/2:-Math.PI/2;out.push(this.put(t,x,z,r));u+=w+.02}
    if(ts.length>3)for(const f of out){if(!f||['fridge','stovek'].includes(f.t)||!chance(.7))continue;const u1=H_?f.x:f.z;if(this.wn[s].some(([p,q])=>u1+.3>p&&u1-.3<q))continue;const g=.18;addFur(this.b,'kup',f.x+(s=='W'?-g+.13:s=='E'?g-.13:0),f.z+(s=='N'?-g+.13:s=='S'?g-.13:0),f.r)}return out}}return null}
 mid(t,r=0,o){const cx=(this.x0+this.x1)/2,cz=(this.z0+this.z1)/2;for(let k=0;k<14;k++){const f=this.put(t,cx+(k?rr(-1,1)*k*.12:0),cz+(k?rr(-1,1)*k*.12:0),r,o);if(f)return f}return null}
 around(f,t,n){const e=t=='stool'?.46:.33;const L=[[0,f.hd+e,Math.PI],[0,-f.hd-e,0],[f.hw+e,0,-Math.PI/2],[-f.hw-e,0,Math.PI/2],[.55,f.hd+e,Math.PI],[-.55,-f.hd-e,0]];for(let i=0,k=0;i<L.length&&k<n;i++){const[a,b,r]=L[i];if(this.put(t,f.x+a,f.z+b,r))k++}}
 grid(t,sx,sz,mx,mz,r=0,back=false,ts){const nx=Math.floor((this.x1-this.x0-2*mx+.01)/sx)||0,nz=Math.floor((this.z1-this.z0-2*mz+.01)/sz)||0;let q=0;for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=(this.x0+this.x1)/2+(i-(nx-1)/2)*sx,z=(this.z0+this.z1)/2+(j-(nz-1)/2)*sz;const T_=ts?ts[(j*2+(i>nx/2?1:0))%ts.length]:t;if(back){const d=dims(T_)[2]/2+.02;const c=Math.abs(Math.sin(r))>.7;const T2=ts?ts[(j*2+1+(i>nx/2?1:0))%ts.length]:T_;if(this.put(T2,x+(c?d:0),z+(c?0:d),c?Math.PI/2:0))this.put(T_,x-(c?d:0),z-(c?0:d),c?-Math.PI/2:Math.PI)}else this.put(T_,x,z,r);q++}return q}
}
const SHOPF={mart:['gond'],hard:['gondh'],pharm:['gondp','gondp','gonds'],gun:['gonda'],elec:['gonde'],cloth:['dresser'],conv:['gond']};
// 東區各種店自己的擺法（east.js 填進來）
export const FX={};
function furnish(b,r,o){const p=new Placer(b,r);const k=r.k,big=(r.x1-r.x0)*(r.z1-r.z0);const w=(t,x)=>p.wall(t,x);if(b.fk){const f=FX[b.plan+k]||FX['^'+k];if(f)return f(b,r,p,w,big)}else if(RG.b){const f=FX[(b.shop||b.plan)+k]||FX[k];if(f)return f(b,r,p,w,big)}
 if(b.plan=='home'&&k=='G'){p.put('wbench',r.x0+2.6,r.z0+.6,0);p.put('mapt',r.x0+4,r.z0+3.3,0);p.put('radio',r.x1-.8,r.z0+2.6,-Math.PI/2);w('shelf',{side:'N',at:.9});w('shelf',{side:'E',at:.9});w('locker',{side:'W',at:.1});w('tcrate',{side:'S',at:.3});w('cbox');w('cbox');return}
 switch(k){
 case'L':{const s=w(pick(['sofa','sofa3']),{at:.5});if(s){const c=Math.sin(s.r),e=Math.cos(s.r);p.put('rug',s.x+c*1.45,s.z+e*1.45,s.r);p.put('ctable',s.x+c*1.6,s.z+e*1.6,0);const op={N:'S',S:'N',W:'E',E:'W'}[s.side];w(pick(['tvst','tvst2']),{side:[op,'N','S','E','W'],at:.5})}else w('tvst');if(b.plan=='home')p.wall('phone');w('books');w('lampf');if(chance(.6))w('armch');w('plant');if(chance(.18))w('fire');if(big>28)w('dresser');break}
 case'K':{const a=['fridge','stovek','ksink','kd','kc2'];if(big>16)a.push('kd');p.row(a)||p.row(['fridge','stovek','ksink','kd'])||(w('fridge'),w('ksink'),w('stovek'),w('kd'));for(const t of['fridge','stovek','ksink'])if(!b.fur.some(f=>f.t==t&&b.roomAt(f.x,f.z)===r))w(t);const t=p.mid('dtable',chance(.5)?0:Math.PI/2);if(t)p.around(t,'chair',4);w('bin');break}
 case'B':{const bd=w(b.plan=='motel'?'bed':pick(['bedk','bedk','bed']),{at:.5});if(bd){const c=Math.cos(bd.r),e=Math.sin(bd.r);const o1=(Math.abs(e)>.7?bd.hd:bd.hw)+.27;p.put('night',bd.x+c*o1-e*.7,bd.z-e*o1-c*.7,bd.r);p.put('night',bd.x-c*o1-e*.7,bd.z+e*o1-c*.7,bd.r);p.put('rugr',bd.x+e*1.2,bd.z+c*1.2,0)}w('wardrobe');if(b.plan!='motel'){w('dresser');if(chance(.4))w('desk')}else w('tvst2');if(chance(.4))w('plantb');break}
 case'D':w(pick(['bed','bunk']));w('desk')&&w('chair');w(pick(['dresser','wardrobe']));w('shelfn');if(chance(.5))w('cbox');p.mid('rugr');break;
 case'T':if(b.kind!='house'){w('toilet');w('toilet');w('bsink');w('bin')}else{w(pick(['bath','shower','bath']))||w('shower');w('toilet');w('bsink');if(chance(.7))w('washer')}break;
 case'H':if(b.plan=='school'){for(let i=0;i<14;i++)w('lockers')}else if(b.plan=='hosp'){w('bench');w('bench');w('gurney');w('gurney');w('vend');w('plantb')}else if(b.kind=='house'){w('shelfn');if(chance(.5))w('plantb')}else{w('plantb');w('bench');w('vend');w('bin')}break;
 case'G':if(b.plan=='garage'){w('wbench');w('shelf');w('shelf');w('tcrate');w('tcrate');w('cbox')}else{w('shelf');if(chance(.5))w('wbench');w('cbox');w('cbox');if(chance(.4))w('tcrate')}break;
 case'S':if(b.kind=='house'){w('shelf');w('cbox');w('cbox');if(chance(.5))w('washer')}else if(b.plan=='shed'){w('fshelf');w('cbox');w('tcrate')}else{const t={mart:'gondw',hosp:'medcab',diner:'cooler',lab:'server'}[b.plan]||'gondw';w(t);w(t);w('scrate');w('scrate');w('cbox');w('cbox')}break;
 case'O':w(b.plan=='lab'?'labd':'desk2',{side:['N','S']})||w('desk2');w('books');w('chair');w('plantb');if(big>24){w('desk2');w('bin')}if(b.plan=='police')w('locker');break;
 case'M':{const sh=b.shop||b.plan;const fs=SHOPF[sh]||['gond'];const sd=['S','E','N','W'][b.rot],opp={S:'N',N:'S',E:'W',W:'E'};const fr=b.ops.find(o1=>o1.front);const vert=b.rot%2;
   // 櫃台放在門邊
   const off=2.9;const cx=vert?(b.rot==1?r.x1-2.4:r.x0+2.4):fr.x+off,cz=vert?fr.z+off:(b.rot==0?r.z1-2.4:r.z0+2.4);p.put('counter',cx,cz,vert?(b.rot==1?-Math.PI/2:Math.PI/2):(b.rot==0?Math.PI:0),{main:1});if(big>150)p.put('counter',vert?cx:cx+3.4,vert?cz+3.4:cz,vert?(b.rot==1?-Math.PI/2:Math.PI/2):(b.rot==0?Math.PI:0));
   if(sh=='gun'){w('grack',{side:opp[sd]});w('grack',{side:opp[sd]});w('gsafe')}if(sh=='mart'){for(let i=0;i<5;i++)w('cooler',{side:[opp[sd],vert?'N':'W']});for(let i=0;i<3;i++)w(['vegb','vegb2','vegb3'][i],{side:vert?'S':'E'})}if(sh=='conv'){w('cooler');w('cooler');w('cooler')}if(sh=='cloth'){for(let i=0;i<5;i++)w('wardrobe');for(let i=0;i<3;i++)w('dresser')}
   p.u.push(vert?[b.rot==1?r.x1-1.2:r.x0+1.2,(r.z0+r.z1)/2,1.3,30]:[(r.x0+r.x1)/2,b.rot==0?r.z1-1.2:r.z0+1.2,30,1.3]);if(sh!='cloth')p.grid(fs[0],vert?2.9:2.25,vert?2.25:2.9,1.1,1.1,vert?Math.PI/2:0,true,fs);else p.grid('ctable',2.4,2.4,1.5,1.5);w('plantb');break}
 case'P':w('medcab');w('medcab');w('medcab');w('gondp');w('desk2');break;
 case'R':w('gsafe');w('gsafe');if(b.plan=='police'){w('gsafe');w('locker')}else w('gonda');w('tcrate');break;
 case'U':p.grid('books',1.6,2.6,1.6,1.8,0,true);w('desk2');w('chair');w('plantb');w('bench');break;
 case'X':p.row(['stove','stove','ktable'])||w('stove');w('ktable');w('cooler');w('cooler');w('ksink');p.mid('ktable');break;
 case'N':p.grid('clothr',2.9,2.7,1.5,1.5);for(const f of[...b.fur])if(f.t=='clothr'&&r==b.roomAt(f.x,f.z))p.around(f,'stool',3);w('vend');w('plantb');w('counter');break;
 case'W':for(let i=0;i<4;i++)w('gurney');w('medcab');w('bsink');if(chance(.6))w('medcab');w('chair');break;
 case'Y':if(b.plan=='ware'){w('desk2');w('vend');w('locker')}else{w('counter',{side:['N','S','W','E'][(b.rot*0)],o:{main:1}});for(let i=0;i<5;i++)w('bench');w('plantb');w('plantb');w('vend')}break;
 case'Q':w('bunk');w('toilet');break;
 case'C':w('board',{side:['N','S'],at:.5});w('desk2')||0;p.grid('sdesk',1.5,1.45,1.3,2,0);w('books');w('bin');break;
 case'V':{const vt=b.rot%2;const d0=['N','W','S','E'][b.rot];w('altar',{side:d0,at:.5,gap:.8});p.u.push(vt?[(r.x0+r.x1)/2,(r.z0+r.z1)/2,30,.8]:[(r.x0+r.x1)/2,(r.z0+r.z1)/2,.8,30]);const n=5;for(let i=0;i<n;i++)for(const s of[-1,1]){const a=s*3.3,e=(i-(n-1)/2)*1.9+(b.rot<2&&!vt||b.rot==1?1:-1)*1;p.put('pew',(r.x0+r.x1)/2+(vt?e:a),(r.z0+r.z1)/2+(vt?a:e),[Math.PI,-Math.PI/2,0,Math.PI/2][b.rot])}w('plantb');w('books');break}
 case'E':if(b.plan=='hangar'){for(let i=0;i<5;i++)w('acrate');for(let i=0;i<4;i++)w('lockera');w('server');w('radio');w('wbench')}else{p.grid('gondw',2.3,3.6,2,2.2,0,true);for(let i=0;i<6;i++)w('scrate');w('tcrate')}break;
 case'J':w('fshelf');w('fshelf');w('tcrate');for(let i=0;i<5;i++)w('hay');w('scrate');break;
 case'Z':w('labd');w('labd');w('labd');w('server');w('medcab');p.mid('labd');break;
 case'I':for(const[a,e]of[[-10,-4],[-10,2],[10,-4],[10,2],[-5,-5],[5,-5]]){const v=b.rot%2;p.put('tank',(r.x0+r.x1)/2+(v?e:a),(r.z0+r.z1)/2+(v?a:e),0)}{const f=p.put('tank',(r.x0+r.x1)/2,(r.z0+r.z1)/2-2,0,{core:1});b.core=f;b.lights.push({x:f.x,y:2,z:f.z+1.3,i:34,r:12,c:0xff5a3a,room:r.i,n:9,glow:1})}for(const f of b.fur)if(f.t=='tank'&&!f.core)b.lights.push({x:f.x,y:1.6,z:f.z,i:13,r:7,c:0x6cff9a,room:r.i,n:9,glow:1});for(let i=0;i<4;i++)w('server');w('labd');w('labd');break;
 }}

// ---- 街區
export const inB=(x,z,m=.35)=>TN.blds.some(b=>x>b.x0-m&&x<b.x1+m&&z>b.z0-m&&z<b.z1+m);
const SOFT=new Set(['stopsign','cone','trash1','trash2','bucket','pallet','pallet2','cinder','barrel','propane']);
export const prop=(m,x,z,r=0,o={})=>{if(!o.y&&inB(x,z,.05))return;const q={i:TN.props.length,m,x,z,r,s:o.s||1,y:o.y||0,tint:o.tint||null};if(o.k)q.k=1;TN.props.push(q);if(o.col!==false&&!q.y){const s=A.size[m]||[1,1,1];const c=Math.abs(Math.cos(r)),e=Math.abs(Math.sin(r));const hw=(s[0]*c+s[2]*e)/2*q.s*(o.pad||.92),hd=(s[0]*e+s[2]*c)/2*q.s*(o.pad||.92);const cl=q.c=Gd.solid(x,z,hw,hd,{see:!!o.see});if(o.sea)q.sea=1;if(SOFT.has(m)&&!q.tint){cl.soft=q;q.soft=cl}}return q};
export const tree=(t,x,z,s=1)=>{if(inB(x,z))return;const q={t,x,z,r:rnd()*6.3,s};TN.trees.push(q);if(t!='bush')q.c=Gd.solid(x,z,.24,.24,{tree:1})};
export const pad=(m,x,z,w,d,o={})=>TN.pads.push({m,x,z,w,d,y:o.y||.012,uv:o.uv||4,c:o.c||null});
export const lampS=(x,z,r=0)=>{prop('slight',x,z,r,{pad:.12});const l={x:x+Math.sin(r)*-0,z,y:5.6,i:42,r:16,c:0xffc27a,st:1};const d=1.4;l.x=x+Math.sin(r)*d;l.z=z+Math.cos(r)*d;TN.lamps.push(l)};
let fn=0;
export function fenceLine(x1,z1,x2,z2,gaps=[],k='fence'){const ax=Math.abs(x2-x1)>Math.abs(z2-z1);const a=ax?Math.min(x1,x2):Math.min(z1,z2),e=ax?Math.max(x1,x2):Math.max(z1,z2);for(let p=a+1;p<e+.01;p+=2){if(gaps.some(([q,w])=>Math.abs(p-q)<w/2+.9))continue;const x=ax?p:x1,z=ax?z1:p;const f={id:'k'+fn++,x,z,ax,k,hp:k=='chainl'?260:70,max:k=='chainl'?260:70,fence:1,name:k=='chainl'?'鐵絲網':'圍籬',cells:[]};Gd.rect(x,z,ax?1:.08,ax?.08:1,i=>{if(Gd.base[i])return;f.cells.push(i);Gd.setBrk(i,f)});f.c=Gd.addCol({x,z,hw:ax?1:.08,hd:ax?.08:1,fence:f});TN.fences.push(f)}}
export const car=(x,z,r,ks,o={})=>TN.cars.push({x,z,r,m:pick(ks),...o});
export const FAM=['sedan','sedan','suv','suv2','hatch','sedan2','van','pickup','sports','flat'];
export const EXT=[['siding',0xffffff],['siding',0xc9d6d2],['siding',0xe6d3b0],['siding',0xb9c4a8],['siding',0xd6b8a6],['brick',0xffffff],['brick',0xd9c2b0],['plaster',0xe4dac2],['plaster',0xcfd6d8]],ROOF=[0x8a4a3c,0x5a5f62,0x6d5236,0x47584a,0x7a3a34,0x525a6e];
export function house(cx,cz,rot,o={}){const[ext,col]=pick(EXT);const pl=o.plan||pick(['a','a','b','b','c','c','d','e']);const b=building(pl,cx,cz,rot,{ext,col,rcol:pick(ROOF),mir:chance(.5),inn:pick([0xe9dcbf,0xdfe3d6,0xe6d2c4,0xd8dde2,0xe8e2d2]),...o});return b}
const F4=[[0,1],[1,0],[0,-1],[-1,0]];// rot → 門前方向
export function lotHouse(x0,z0,x1,z1,rot){const cx=(x0+x1)/2,cz=(z0+z1)/2;const[fx,fz]=F4[rot];const b=house(cx+fx*2+(rot%2?0:rr(-1.5,1.5)),cz+fz*2,rot);const d=b.ops.find(o=>o.front&&!o.gar)||b.ops[0];
 // 門前小路與車道
 const ex=fx>0?x1:fx<0?x0:d.x,ez=fz>0?z1:fz<0?z0:d.z;pad('paving',(d.x+ex)/2+fx*.0,(d.z+ez)/2,fx?Math.abs(ex-d.x):1.5,fz?Math.abs(ez-d.z):1.5,{uv:2,y:.014});
 const g=b.ops.find(o=>o.gar);let dx,dz;if(g){dx=g.x;dz=g.z;pad('concrete',fx?(g.x+ex)/2:g.x,fz?(g.z+ez)/2:g.z,fx?Math.abs(ex-g.x):3.4,fz?Math.abs(ez-g.z):3.4,{uv:3,c:0xb8b4a8})}else if(!(rot%2)){const l=b.x0-x0>x1-b.x1;dx=l?b.x0-2.6:b.x1+2.6;dz=fz>0?b.z1-3:b.z0+3;pad('concrete',dx,(dz-fz*3+ez)/2,3.2,Math.abs(ez-dz)+3,{uv:3,c:0xb8b4a8})}else{const l=b.z0-z0>z1-b.z1;dz=l?b.z0-2.6:b.z1+2.6;dx=fx>0?b.x1-3:b.x0+3;pad('concrete',(dx-fx*3+ex)/2,dz,Math.abs(ex-dx)+3,3.2,{uv:3,c:0xb8b4a8})}
 if(chance(.72)){const off=g?3.4:1;car(dx+fx*off,dz+fz*off,Math.atan2(fx,fz)+(chance(.5)?0:Math.PI),FAM)}
 addFur(b,'mail',ex-fx*.9+fz*1.3,ez-fz*.9+fx*1.3,Math.atan2(fx,fz),{yard:1});if(chance(.7))addFur(b,'binl',b.x0+1+(fx?0:0)+(fx>0?-1.6:0),fx?b.z1+.7:(fz>0?b.z0-.7:b.z1+.7),0,{yard:1});
 for(let i=0;i<4;i++){const s=rnd()*4|0;const x=s<2?rr(b.x0,b.x1):s==2?b.x0-.8:b.x1+.8,z=s<2?(s?b.z0-.8:b.z1+.8):rr(b.z0,b.z1);if(Gd.blocked(x,z)||b.ops.some(o=>o.k!='win'&&Math.hypot(o.x-x,o.z-z)<1.7)||Math.abs(x-dx)<2.2&&Math.abs(z-dz)<6)continue;tree('bush',x,z,rr(.6,1))}
 for(let i=0;i<3;i++){const x=rr(x0+1.5,x1-1.5),z=rr(z0+1.5,z1-1.5);if(x>b.x0-2&&x<b.x1+2&&z>b.z0-2&&z<b.z1+2||Math.abs(x-dx)<2.6||Math.abs(x-d.x)<1.6||onRoad(x,z))continue;tree(pick(['tree1','tree2','tree1','bush']),x,z,rr(.7,1.05))}
 yard(b,x0,z0,x1,z1,rot,dx);
 TN.grass.push([x0,z0,x1,z1,46]);if(chance(.22)&&!(rot%2)){const sx=x0+3.4,sz=fz>0?z0+3.2:z1-3.2;if(!Gd.blocked(sx,sz)&&sx+2.6<b.x0-.5)building('shed',sx,sz,fz>0?0:2,{kind:'shed',name:'工具棚',ext:'siding',col:0xb59a78,rcol:0x5a5f62,inn:0xb59a78})}return b}
// 後院各有各的生活痕跡
function yard(b,x0,z0,x1,z1,rot,dx){const[fx,fz]=F4[rot];const spots=[];for(let k=0;k<26&&spots.length<3;k++){const x=rr(x0+2.6,x1-2.6),z=rr(z0+2.6,z1-2.6);const back=(x-b.cx)*fx+(z-b.cz)*fz<0||chance(.2);if(!back||x>b.x0-2.4&&x<b.x1+2.4&&z>b.z0-2.4&&z<b.z1+2.4||Math.abs(x-dx)<3.4||spots.some(p=>Math.hypot(p[0]-x,p[1]-z)<5))continue;let bad=false;for(const[a,e]of[[0,0],[1.4,1.4],[-1.4,1.4],[1.4,-1.4],[-1.4,-1.4]])if(Gd.blocked(x+a,z+e))bad=true;if(!bad)spots.push([x,z])}
 for(const[x,z]of spots){const r=pick([0,H_,Math.PI,-H_])+rr(-.15,.15);switch(rnd()*11|0){case 0:{pad('dirt',x,z,3.6,3,{uv:3,y:.012});const c=pick(['tomato','carrot','corn','lettuce','pumpkin']);for(let a=0;a<4;a++)for(let e=0;e<3;e++)if(chance(.85))prop(c+(2+(rnd()*3|0)),x-1.3+a*.87,z-1+e,rnd()*6,{col:false});break}
  case 1:prop('swing',x,z,r);break;case 2:prop('slide',x,z,r);break;case 3:prop('tent',x,z,r,{s:.9});break;case 4:{addFur(b,'dtable',x,z,0,{yard:1});for(const s of[-1,1])addFur(b,'chair',x,z+s*.95,s>0?Math.PI:0,{yard:1});break}
  case 5:prop('oldsofa',x,z,r);prop('trash1',x+1.7,z+.4,1,{col:false});break;case 6:prop('grind',x,z,r);prop('log',x+1.3,z,.3);prop('log',x+1.3,z+.35,.2,{col:false});break;case 7:prop('pallet2',x,z,r);prop('barrel',x+1.2,z+.4,0);prop('bucket',x+.9,z-.7,0,{col:false});break;case 8:prop('dead1',x,z,r,{s:.75,pad:.12});break;
  case 9:for(let k=0;k<7;k++)tree('bush',x+(k-3)*.95,z+rr(-.2,.2),rr(.65,.95));break;default:prop('rock'+(1+(rnd()*3|0)),x,z,r,{s:rr(.6,1)});prop('pumpkin4',x+1.2,z+.5,0,{col:false})}}
 const d=b.ops.find(o=>o.front&&!o.gar);if(d)for(const s of[-1,1])if(chance(.6)){const u=d.w/2+.5;prop(pick(['plant1','plant2','plant4','plantd']),d.x+(d.ax?s*u:d.out*.45),d.z+(d.ax?d.out*.45:s*u),0,{s:1.25,col:false})}}
export function shopFront(plan,cx,cz,rot,name,trim,o={}){return building(plan,cx,cz,rot,{kind:'shop',name,shop:o.shop||plan,ext:o.ext||'brick',col:o.col,roof:'flat',trim,h:3.1,sign:{t:name,c:trim},...o})}
export function parking(x,z,w,d,n,rot=0,fill=.4,ks=FAM){pad('asphalt',x,z,w,d,{uv:5,y:.011});for(let i=0;i<=n;i++){const u=-w/2+w*i/n;pad('line',x+(rot?0:u),z+(rot?u:0),rot?4.6:.12,rot?.12:4.6,{y:.018,uv:9})}for(let i=0;i<n;i++)if(chance(fill)){const u=-w/2+w*(i+.5)/n;car(x+(rot?0:u),z+(rot?u:0),(rot?Math.PI/2:0)+(chance(.5)?Math.PI:0),ks)}}
// 第一間倉庫是建材倉庫（有頭目），後面的都是物流倉庫。亂數照抽，其他東西的位置才不會變
const wareN=()=>{pick([0,1]);return TN.blds.some(b=>b.plan=='ware')?'物流倉庫':'建材倉庫'};
export const zone=(k,n,x,z)=>TN.zones.push({k,n,x,z});
export function block(i,j){const t=typ(i,j),X=i*P,Z=j*P,m=5.9;const x0=X+m,z0=Z+m,x1=X+P-m,z1=Z+P-m,cx=X+P/2,cz=Z+P/2;/* 廢車場和電影院那兩塊的內容要跟原本一樣 */if(is(L_?.y,i,j))seed(7*7919+7*104729+17);else if(is(L_?.cine,i,j))seed(7*7919+104729+17);else seed(i*7919+j*104729+17+TS*7717);
 const south=roadH(i,j+1),north=roadH(i,j),east=roadV(i+1,j),west=roadV(i,j);
 const lot=(a,b,c,d)=>{const o=[];if(d>z1-1&&south)o.push(0);if(b<z0+1&&north)o.push(2);if(!o.length){if(c>x1-1&&east)o.push(1);if(a<x0+1&&west)o.push(3)}return lotHouse(a,b,c,d,o.length?o[0]:0)};
 const trees=(n,x,z,w,d,ks=['tree1','tree2','pine1','pine2'],s=[.8,1.15])=>{for(let k=0;k<n;k++){const a=x+rr(-w/2,w/2),b=z+rr(-d/2,d/2);if(w==50&&d<=6&&Math.abs(a-x)<9)continue;if(Gd.blocked(a,b)||onRoad(a,b)||Gd.blocked(a+.8,b)||Gd.blocked(a-.8,b))continue;tree(pick(ks),a,b,rr(...s))}};
 switch(t){
 case'R':{lot(x0,z0,cx,cz);lot(cx,z0,x1,cz);lot(x0,cz,cx,z1);lot(cx,cz,x1,z1);fenceLine(x0,cz,x1,cz,[[cx+rr(-18,18),2]]);fenceLine(cx,z0+9,cx,cz,[]);fenceLine(cx,cz,cx,z1-9,[]);break}
 case'r':{const v=chance(.5)&&!is(L_?.pond,i,j);RV_[i+'_'+j]=v;if(v){lot(x0,z0,cx,cz);lot(cx,cz,x1,z1)}else{lot(cx,z0,x1,cz);lot(x0,cz,cx,z1)}trees(16,cx,cz,46,46);TN.grass.push([x0,z0,x1,z1,90]);fenceLine(x0+4,cz,x1-4,cz,[[cx,4],[cx+12,2]]);break}
 case'Z':{const b=building('home',cx-2,cz-3,0,{id:'home',name:'老兵的家',own:true,ext:'siding',col:0xffffff,rcol:0x8a4a3c,h:2.7});TN.home=b;const d=b.ops.find(o=>o.front);pad('paving',d.x,(d.z+z1)/2,1.6,z1-d.z,{uv:2,y:.014});pad('paving',d.x,d.z+1.4,6.5,2.6,{uv:2,y:.016});const gx=b.x1+3;pad('concrete',gx,(b.z0+4+z1)/2,4.6,z1-b.z0-4,{uv:3,c:0xb8b4a8});TN.start={x:d.x-2.5,z:d.z-2.5,car:[gx,b.z1-1]};fenceLine(x0+1,z1-1,x1-1,z1-1,[[gx,4.4],[d.x,1]]);fenceLine(x0+1,z0+1,x1-1,z0+1,[[cx-12,2]]);fenceLine(x0+1,z0+1,x0+1,z1-1,[[cz+10,2]]);fenceLine(x1-1,z0+1,x1-1,z1-1,[]);for(const[a,e,n,s]of[[x0+6,z0+6,'tree1',1],[x1-6,z0+8,'tree2',.95],[x0+5,z1-8,'tree2',.85]])tree(n,a,e,s);for(const[a,e]of[[b.x0-1,b.z1+.8],[b.x0+3,b.z1+.8],[b.x0+9,b.z1+.8],[b.x0-1,b.z0-1]])tree('bush',a,e,rr(.7,.95));addFur(b,'mail',d.x+1.6,z1-2,0,{yard:1});addFur(b,'binl',b.x1+.8,b.z0+1.5,0,{yard:1});prop('log',b.x0-2,b.z0+3,H_);prop('pallet',b.x0-2,b.z0+7,0);TN.grass.push([x0,z0,x1,z1,130]);zone('home','老兵的家',cx,cz);break}
 case'M':{const b=shopFront('mart',cx-4,cz-13,0,'好鄰居超市','#2f6b4f',{});b.quest=['O','disc1'];pad('concrete',b.cx,b.z1+1.4,22,2.8,{uv:2});parking(cx,cz+7,48,6,14,0,.35);parking(cx,cz+18,48,6,14,0,.35);pad('asphalt',cx,cz+12.5,52,26,{uv:5,y:.009});prop('pallet',b.x1+1.5,b.z0+2,0);addFur(b,'dump',b.x1+1.6,b.z0+5,-H_,{yard:1});lampS(cx-18,cz+12.5);lampS(cx+18,cz+12.5);trees(6,cx,z1-1.2,50,1);zone('mart','好鄰居超市',b.cx,b.cz);const c=shopFront('cloth',x1-6,cz-15,0,'衣物間','#8c4a5e',{shop:'cloth',ext:'plaster'});pad('concrete',c.cx,c.z1+1,10,2,{uv:2});break}
 case'T':{const b=shopFront('hard',cx-6,cz-12,0,'大發五金行','#b5642a',{ext:'corr'});b.quest=['S','r_bat'];parking(cx,cz+8,48,6,14,0,.3);pad('asphalt',cx,cz+10,52,20,{uv:5,y:.009});for(let k=0;k<4;k++)prop('pallet',b.x1+2+k*1.2,b.z0+3+(k%2)*2,rnd()*3);prop('pipes',b.x1+4,b.z1-2,0);prop('contr',x1-5,z0+5,H_);prop('contg',x1-9,z0+5,H_);lampS(cx,cz+15,0);zone('tool','大發五金行',b.cx,b.cz);trees(8,cx,z1-2,50,2);break}
 case'P':{const b=shopFront('pharm',cx-15,cz+13,0,'仁愛藥局','#3a6f8f',{ext:'plaster'});b.quest=['O','disc2'];const c=shopFront('cloth',cx+2,cz+14,0,'洗衣店','#4a7a86',{shop:'cloth'});const e=building('b',cx+17,cz+14,0,{name:'診所宿舍',ext:'brick'});parking(cx,cz-8,48,6,14,0,.4);pad('asphalt',cx,cz-10,52,20,{uv:5,y:.009});pad('concrete',cx,z1-1,52,3,{uv:2});trees(7,cx,z0+2,50,3);zone('pharm','仁愛藥局',b.cx,b.cz);break}
 case'G':{const b=shopFront('gun',cx-13,cz+13,0,'獵人用品店','#6b3f22',{ext:'wood',col:0xb59a78});b.quest=['R','c4'];const c=shopFront('garage',cx+11,cz+12,0,'阿明修車廠','#a8322a',{ext:'corr',shop:'garage'});pad('concrete',cx,z1-2,52,6,{uv:3});for(let k=0;k<4;k++)car(cx+4+k*4.6,z1-13.5-12,rr(-.3,.3)+Math.PI,FAM,{wreck:chance(.5)});prop('wheels',c.x1+1,c.z1-1,0);prop('wheels',c.x1+1.2,c.z1-2.2,1);trees(18,cx,cz-14,50,20);zone('gun','獵人用品店',b.cx,b.cz);zone('garage','阿明修車廠',c.cx,c.cz);break}
 case'E':{const b=shopFront('elec',cx-14,cz+12,0,'光華電器行','#5a4a86',{ext:'plaster'});b.quest=['S','r_board'];const c=shopFront('diner',cx+9,cz+12,0,'金龍餐館','#a8322a',{});parking(cx,cz-6,48,6,14,0,.4);pad('asphalt',cx,cz-8,52,18,{uv:5,y:.009});pad('concrete',cx,z1-1.4,52,3.6,{uv:2});addFur(c,'dump',c.x1+1.7,c.z0+3,-H_,{yard:1});zone('elec','光華電器行',b.cx,b.cz);zone('food','金龍餐館',c.cx,c.cz);trees(8,cx,z0+4,50,6);break}
 case'S':{const b=shopFront('lib',cx-15,cz+12,0,'鎮立圖書館','#4a5a3c',{shop:'lib',ext:'brick'});const c=shopFront('conv',cx+1,cz+13,0,'快易便利店','#d17a2a',{shop:'conv',ext:'plaster'});const e=shopFront('cloth',cx+16,cz+13,0,'老張服飾','#3c5a7a',{shop:'cloth'});pad('concrete',cx,z1-1.2,52,4,{uv:2});const f=shopFront('diner',cx-12,cz-15,2,'轉角咖啡','#6b4a2a',{ext:'wood',col:0xc0a080});parking(cx+13,cz-14,24,6,7,0,.5);pad('asphalt',cx+13,cz-14,26,16,{uv:5,y:.009});zone('shops','商店街',cx,cz);trees(8,cx,cz,50,4,['tree1','bush']);break}
 case'd':{const c=shopFront('diner',cx-6,cz+11,0,'公路漢堡','#a8322a',{ext:'corr'});parking(cx,cz-7,48,6,14,0,.35);pad('asphalt',cx,cz-6,52,20,{uv:5,y:.009});pad('concrete',cx,z1-2,52,4,{uv:2});addFur(c,'dump',c.x1+1.7,c.z0+3,-H_,{yard:1});for(let k=0;k<3;k++)addFur(c,'bench',c.x0+3+k*4,c.z1+3,Math.PI,{yard:1});building('motel',cx+17,cz+14,0,{kind:'motel',name:'汽車旅館',ext:'plaster',col:0xd6b8a6,rcol:0x5a5f62});trees(10,cx,z0+4,50,6);zone('food','公路漢堡',c.cx,c.cz);break}
 case'F':{const b=shopFront('conv',cx,cz-13,0,'加油站商店','#c0392b',{shop:'conv',ext:'plaster'});pad('concrete',cx,cz+6,40,24,{uv:3,c:0xb0aca2});for(const a of[-6,0,6])for(const s of[0]){addFur(b,'pump',cx+a,cz+6,H_,{yard:1})}for(const a of[-9,9])for(const s of[-1,1])prop('pole',cx+a,cz+6+s*2.6,0,{pad:1});TN.canopy={x:cx,z:cz+6,w:22,d:9};TN.out.push({t:'canopy',x:cx,z:cz+6,w:22,d:9});TN.lamps.push({x:cx-5,z:cz+6,y:3.6,i:26,r:13,c:0xf0f4e6,st:1},{x:cx+5,z:cz+6,y:3.6,i:26,r:13,c:0xf0f4e6,st:1});car(cx+3,cz+9.4,H_,FAM);car(cx-16,cz-10,0,['deliv','van']);prop('propane',b.x1+1,b.z1-1,0);prop('propane',b.x1+1.6,b.z1-1,0);trees(12,cx,z0+3,50,5);zone('gas','加油站',cx,cz+6);break}
 case'H':{const b=building('hosp',cx,cz-9,0,{kind:'public',name:'鎮立醫院',ext:'plaster',col:0xe2e6e4,roof:'flat',trim:'#9c3a34',h:3.1,sign:{t:'鎮立醫院',c:'#9c3a34'}});b.quest=['P','serum'];pad('concrete',cx,b.z1+2,40,4,{uv:2});parking(cx,cz+14,48,6,14,0,.4);pad('asphalt',cx,cz+15,52,20,{uv:5,y:.009});car(b.cx+8,b.z1+6,H_,['ambul']);car(b.cx-10,b.z1+6.4,H_+.3,['ambul']);prop('tb1',cx-2,cz+22,.2);prop('tb1',cx+3,cz+21,-.3);prop('tent',x0+5,cz+10,0,{s:1.2});lampS(cx-16,cz+20);lampS(cx+16,cz+20);zone('hosp','鎮立醫院',b.cx,b.cz);break}
 case'K':{const b=building('police',cx,cz-10,0,{kind:'public',name:'警察局',ext:'brick',col:0xc8c2bc,roof:'flat',trim:'#2c4a6e',h:3.1,sign:{t:'警察局',c:'#2c4a6e'}});b.quest=['R','c4'];pad('concrete',cx,b.z1+1.6,30,3.4,{uv:2});parking(cx,cz+12,40,6,12,0,.55,['police','police','sedan','suv']);pad('asphalt',cx,cz+13,48,22,{uv:5,y:.009});car(cx+16,b.z1+5,1.2,['police'],{alarm:0});for(let k=0;k<4;k++)prop('barrier',cx-9+k*5,z1-1.4,rr(-.2,.2));trees(8,cx,z0+1.5,50,2);zone('police','警察局',b.cx,b.cz);break}
 case'C':{const b=building('school',cx,cz-10,0,{kind:'public',name:'第三小學',ext:'brick',roof:'flat',trim:'#c08a2a',h:3.1,sign:{t:'第三小學',c:'#7a5a1a'}});pad('concrete',cx,b.z1+1.8,42,3.6,{uv:2});pad('asphalt',cx-8,cz+16,28,17,{uv:5});for(const s of[-1,1])prop('hoop',cx-8+s*12.6,cz+16,s>0?-H_:H_,{pad:.3});prop('slide',cx+15,cz+13,.4);prop('swing',cx+15,cz+20,0);car(cx+22,b.z1+4,0,['deliv']);fenceLine(x0,z1,x1,z1,[[cx-6,4],[cx+16,2]]);TN.grass.push([cx+7,cz+6,x1,z1,40]);zone('school','第三小學',b.cx,b.cz);TN.lz=TN.lz||{x:cx-8,z:cz+16};break}
 case'N':{const b=building('church',cx-9,cz-2,0,{kind:'public',name:'聖心教堂',ext:'plaster',col:0xf0ece0,rcol:0x4a5058,h:3.6,trim:'#5a4632'});pad('paving',b.cx,(b.z1+z1)/2,2.4,z1-b.z1,{uv:2});for(let a=0;a<5;a++)for(let e=0;e<8;e++){if(chance(.12))continue;prop(chance(.5)?'grave':'grave2',cx+6+a*4+rr(-.2,.2),z0+5+e*5.2+rr(-.2,.2),rr(-.08,.08))}fenceLine(cx+3,z0+1,cx+3,z1-1,[[cz,2]],'hedge');trees(14,cx+4,cz,46,48);TN.grass.push([x0,z0,x1,z1,120]);zone('church','聖心教堂',b.cx,b.cz);break}
 case'W':{const b=building('ware',cx-6,cz-7,0,{kind:'public',name:wareN(),ext:'corr',roof:'flat',rcol:0x6a7072,trim:'#5a5f62',h:3.5,sign:{t:'倉庫',c:'#4a5a5e'}});pad('concrete',cx,cz+4,52,48,{uv:4,c:0xa8a49a,y:.009});for(let k=0;k<6;k++){const s=k%2;prop(s?'contg':'contr',x1-6,z0+4+k*4,0,{see:true})}prop('contr',x1-6.2,z0+6,.05,{y:2.6});car(cx-12,cz+17,H_,['truck','deliv','garb']);car(cx+2,cz+18,H_+.1,['deliv','flat']);for(let k=0;k<8;k++)prop(pick(['pallet','barrel','pallet2','cinder']),cx+rr(-22,14),cz+rr(9,14),rnd()*3);fenceLine(x0,z1,x1,z1,[[cx,6]],'chainl');zone('ware',b.name,b.cx,b.cz);break}
 case'y':{pad('ground',cx,cz,52,52,{uv:5,c:0xa8987c});for(let a=0;a<6;a++)for(let e=0;e<5;e++){if(chance(.25))continue;car(x0+6+a*8+rr(-.8,.8),z0+6+e*9+rr(-.8,.8),rnd()*6.3,FAM,{wreck:1})}const b=building('garage',cx+14,cz+18,0,{kind:'shop',shop:'garage',name:'廢車場辦公室',ext:'corr',roof:'flat',rcol:0x6a5a4a,h:3.1});fenceLine(x0,z1,x1,z1,[[cx-8,6]],'chainl');fenceLine(x0,z0,x0,z1,[],'chainl');for(let k=0;k<12;k++)prop(pick(['wheels','barrel','wheel','trash2']),rr(x0+2,x1-2),rr(z0+2,z1-14),rnd()*6);zone('junk','廢車場',cx,cz);break}
 case'k':{trees(34,cx,cz,50,50,['tree1','tree2','bush']);pad('paving',cx,cz,3,52,{uv:2});pad('paving',cx,cz,52,3,{uv:2});pad('paving',cx,cz,9,9,{uv:2,y:.016});const b=building('shed',cx+16,cz-16,0,{kind:'shed',name:'公園管理室',ext:'wood',col:0x9a8468,rcol:0x47584a});for(const[a,e,r]of[[-3,3,0],[3,-3,Math.PI],[-3,-3,H_],[3,3,-H_],[12,2.6,0],[-12,2.6,0]])addFur(b,'bench',cx+a*1.6,cz+e*1.6,r,{yard:1});prop('swing',cx-15,cz+14,0);prop('slide',cx-10,cz+17,1);TN.grass.push([x0,z0,x1,z1,150]);zone('park','中央公園',cx,cz);lampS(cx+6,cz+6);lampS(cx-6,cz-6);break}
 case'a':{const hs=roadH(i,j+1)||roadH(i,j)||roadV(i,j)||roadV(i+1,j);pad('dirt',cx-6,cz-2,36,40,{uv:4,y:.01});for(let a=0;a<11;a++)for(let e=0;e<15;e++)if(chance(.82))TN.props.push({m:'corn4',x:cx-22+a*3.2+rr(-.2,.2),z:cz-20+e*2.6+rr(-.2,.2),r:rnd()*6,s:rr(.9,1.25),y:0,crop:1});if(hs){const rt=roadH(i,j+1)?0:roadH(i,j)?2:roadV(i+1,j)?1:3;building('barn',cx+19,cz+(rt==2?-14:10),0,{kind:'barn',name:'穀倉',ext:'wood',col:0xb0563f,rcol:0x5a5f62,h:3.6,inn:0xa08a68});house(cx+16,cz+(rt==2?14:-14),rt==2?0:rt,{plan:'e',name:'農舍'});car(cx+10,cz+16,.4,['tractor']);car(cx+20,cz+(rt==2?4:0),1.4,['pickup','flat'])}for(let k=0;k<3;k++)prop('hay',cx+rr(6,20),cz+rr(-4,4),rnd()*3);fenceLine(x0,z1,x1,z1,[[cx+20,4]]);trees(10,cx,z0+1,50,3);break}
 case'B':{baseBlock(cx,cz);zone('base','廢棄軍營',cx,cz);break}
 case'l':{const b=building('lab',cx,cz-6,0,{kind:'public',name:'恆生生技大樓',ext:'concrete',roof:'flat',rcol:0x5a6462,trim:'#2c6a62',h:3.3,inn:0xd8e4e0,sign:{t:'恆生生技',c:'#2c6a62'}});b.lab=1;TN.lab=b;pad('concrete',cx,b.z1+3,34,6,{uv:3});parking(cx-10,cz+22,24,6,7,0,.4,['sedan','suv','van','sedan2']);pad('asphalt',cx,cz+23,52,9,{uv:5,y:.009});car(cx+12,cz+21,1.9,['trucka']);prop('tb2',cx+3,b.z1+6,.2);prop('tb2',cx-3.4,b.z1+6,-.2);trees(16,cx,z0,52,4,['pine1','pine2']);zone('lab','恆生生技大樓',b.cx,b.cz);break}
 case'f':trees(44,cx,cz,62,62,['pine1','pine2','pine1','tree1','bush']);for(let k=0;k<5;k++){const a=cx+rr(-28,28),e=cz+rr(-28,28);if(!Gd.blocked(a,e)&&!onRoad(a,e))prop(pick(['rock1','rock2','rock3']),a,e,rnd()*6,{s:rr(.7,1.6)})}TN.grass.push([X+2,Z+2,X+P-2,Z+P-2,120]);if((i*7+j*3)%5==0&&!inRes(i,j)){const b=building('e',cx,cz,0,{name:'獵人小屋',ext:'wood',col:0x9a8468,rcol:0x47584a});}break;
 }}
const H_=Math.PI/2;
function baseBlock(cx,cz){const x0=cx-25,x1=cx+25,z0=cz-25,z1=cz+21;pad('ground',cx,cz,56,56,{uv:5,c:0x9a8a6c});pad('asphalt',cx,cz+8,6,40,{uv:5});fenceLine(x0,z1,x1,z1,[[cx,5]],'chainl');fenceLine(x0,z0,x1,z0,[],'chainl');fenceLine(x0,z0,x0,z1,[],'chainl');fenceLine(x1,z0,x1,z1,[],'chainl');
 const g={id:'gate',x:cx,z:z1,ax:true,gate:1,fence:1,k:'gate',hp:1200,max:1200,name:'軍營大門',cells:[]};Gd.rect(cx,z1,2.6,.1,i=>{g.cells.push(i);Gd.setBrk(i,g)});g.c=Gd.addCol({x:cx,z:z1,hw:2.6,hd:.12,fence:g});TN.gate=g;TN.fences.push(g);
 const b=building('hangar',cx-13,cz-15,0,{kind:'public',name:'軍用倉庫',ext:'corr',roof:'flat',rcol:0x5a6250,trim:'#4b5238',h:3.4,inn:0xb8bca8});b.quest=['E','disc3','c4'];pad('concrete',cx-13,cz-6,20,5,{uv:4});
 for(const[a,e]of[[12,-18],[12,-12],[12,-6],[20,-14]]){prop('tent',cx+a,cz+e,H_,{s:1.3,col:false});Gd.solid(cx+a,cz+e,2,1.2);}addFur(b,'acrate',cx+8.6,cz-18,H_,{yard:1});addFur(b,'acrate',cx+8.6,cz-6,H_,{yard:1});addFur(b,'lockera',cx+17,cz-17,0,{yard:1});addFur(b,'acrate',cx+17,cz+3,0,{yard:1});
 prop('contg',cx-18,cz+3,H_,{see:true});prop('contg',cx+18,cz+7,H_,{see:true});prop('contr',cx+18,cz+7.2,H_+.1,{y:2.6});prop('tower',cx-22,cz-4,0);prop('tower',cx+22.5,cz+14,0);car(cx+7,cz+1,.4,['trucka']);car(cx-7,cz+8,-1.4,['truck']);car(cx-12,cz+14,.2,['pickupa']);
 for(const[a,e,r]of[[-4,15.5,0],[4,15.5,0],[-6.2,14.5,H_],[6.2,14.5,H_],[8,-1,0],[-4,0,.3],[14,10,H_]])prop('sandbags',cx+a,cz+e,r,{pad:.8});for(const[a,e]of[[3.6,22],[-3.8,23],[2,8],[-1.8,3]])prop('tb1',cx+a,cz+e,rr(-.4,.4),{pad:.7});const an=addFur(b,'locker',cx+1.6,cz-21,0,{yard:1,ant:1});an.q=['r_ant'];prop('antenna',cx+3.1,cz-21.4,0,{s:4,pad:.3});for(const[a,e]of[[-8,20],[8,20],[6,-8],[-20,0]])TN.lamps.push({x:cx+a,z:cz+e,y:4,i:28,r:14,c:0xffd9a0,st:1})}

// 街道兩旁：行道樹、長椅、垃圾桶、紅綠燈；另外準備一份「災變後」的雜物
export function dress(){const pi=new Uint8Array((WW/2+4)*(H/2+4)),pk=(x,z)=>Math.floor(z/2)*(WW/2)+Math.floor(x/2);for(const p of TN.pads)if(p.m!='line')for(let x=p.x-p.w/2;x<=p.x+p.w/2;x+=1)for(let z=p.z-p.d/2;z<=p.z+p.d/2;z+=1)pi[pk(x,z)]=1;const ok=(x,z,r=.5)=>x>2&&z>2&&x<WW-2&&z<H-2&&!pi[pk(x,z)]&&!Gd.blocked(x,z)&&!Gd.blocked(x+r,z)&&!Gd.blocked(x-r,z)&&!Gd.blocked(x,z+r)&&!Gd.blocked(x,z-r);
 const line=(x,z,dx,dz,nx,nz,t)=>{if(nat(t))return;for(let u=15;u<P-14;u+=rr(5,9)){const a=x+dx*u+nx*6.5,b=z+dz*u+nz*6.5;if(!ok(a,b,.7)||'MTPEdFHGS'.includes(t)&&Math.abs(u-P/2)<13)continue;const r=Math.atan2(-nx,-nz);const q=rnd();const shop='MTPGESdFHKC'.includes(t);if(q<(shop?.3:.5))tree(pick(['tree1','tree2']),a,b,rr(.6,.85));else if(q<.62)addFur(0,'bench',a,b,Math.round(r/H_)*H_,{yard:1});else if(q<.72)addFur(0,'binl',a,b,Math.round(r/H_)*H_,{yard:1});else if(q<.76&&shop)addFur(0,'vend',a,b,Math.round(r/H_)*H_,{yard:1});else if(q<.8)prop('cone',a,b,0);else if(q<.88)tree('bush',a,b,rr(.6,.9))}};
 for(let k=RG.i0||1;k<RG.i1;k++)for(let j=0;j<GZ;j++)if(roadV(k,j)){line(k*P,j*P,0,1,-1,0,typ(k-1,j));line(k*P,j*P,0,1,1,0,typ(k,j))}for(let i=RG.i0;i<RG.i1;i++)for(let k=1;k<GZ;k++)if(roadH(i,k)){line(i*P,k*P,1,0,0,-1,typ(i,k-1));line(i*P,k*P,1,0,0,1,typ(i,k))}
 for(let k=RG.i0||2;k<RG.i1-1;k++)for(let j=2;j<GZ-1;j++)if(roadV(k,j)&&roadV(k,j-1)&&roadH(k,j)&&roadH(k-1,j)&&(k+j)%3==0)for(const[a,b,r]of[[5.2,5.2,0],[-5.2,-5.2,Math.PI]])if(!Gd.blocked(k*P+a,j*P+b))prop('tlight2',k*P+a,j*P+b,r,{pad:.4});
 seed(90210+RG.i0*31);const R_=(m,x,z,o={})=>TN.ruin.push({m,x,z,r:rnd()*6.28,s:o.s||1,y:o.y||0,rx:o.rx||0});
 for(let n=0;n<2600;n++){const x=rr(RG.x0+4,RG.x1-4),z=rr(4,H-4),t=typ(Math.floor(x/P),Math.floor(z/P));const road=onRoad(x,z);if(!road&&(nat(t)||chance(.45)))continue;if(Gd.blocked(x,z)||bld0(x,z))continue;const q=rnd();if(q<.3)R_('blood'+(1+(rnd()*3|0)),x,z,{s:rr(.7,1.6),y:.03});else if(q<.42)R_(pick(['trash1','trash2']),x,z);else if(q<.5)R_('cbox',x,z,{s:rr(.6,1)});else if(q<.56)R_('pack',x,z,{s:.8,rx:-1.4,y:.05});else if(q<.61)R_('cone',x,z,{rx:chance(.5)?1.45:0,y:.1});else if(q<.66)R_(pick(['chair','stool']),x,z,{rx:1.5,y:.2});else if(q<.7)R_('cinder',x,z);else if(q<.74)R_('wheel',x,z);else if(q<.8)R_(pick(['bottle2','canopen','bottle']),x,z,{rx:1.5,y:.05,s:1.3});else if(q<.86)R_('pallet',x,z);else R_(pick(['towel','bookopen','mapr']),x,z,{s:1.4,y:.02})}
 for(let n=0,t=0;n<20&&t<400;t++){const c=pick(RG.c?TN.cars.slice(RG.c):TN.cars);if(!onRoad(c.x,c.z)&&blockAt(c.x,c.z)!='R'||TN.burn.some(b=>Math.hypot(b.x-c.x,b.z-c.z)<55)||Math.hypot(c.x-TN.home.cx,c.z-TN.home.cz)<50)continue;TN.burn.push({x:c.x+Math.sin(c.r)*3.4,z:c.z+Math.cos(c.r)*3.4});n++}}
const bld0=(x,z)=>TN.blds.some(b=>x>b.x0-.3&&x<b.x1+.3&&z>b.z0-.3&&z<b.z1+.3);
// 路燈、停車標誌、路邊停車
export function streets(){ for(let k=RG.i0;k<=RG.i1;k++)for(let j=0;j<GZ;j++)if(roadV(k,j)&&!(nat(typ(k-1,j))||nat(typ(k,j))))lampS(k*P+(j%2?-5.2:5.2),j*P+P/2,j%2?H_:-H_);
 for(let i=RG.i0;i<RG.i1;i++)for(let k=0;k<=GZ;k++)if(roadH(i,k)&&!(nat(typ(i,k-1))||nat(typ(i,k))))lampS(i*P+18,k*P+(i%2?5.2:-5.2),i%2?Math.PI:0);
 seed(4711+RG.i0);for(let k=RG.i0||1;k<RG.i1;k++)for(let j=1;j<GZ;j++){if(!roadV(k,j)||!roadH(k,j))continue;if(chance(.6))prop('stopsign',k*P+5.4,j*P+5.4,Math.PI,{pad:.5});if(chance(.35))prop('hydrant',k*P-5.6,j*P+7.4,0)}
 // 路邊停車
 for(let k=RG.i0||1;k<RG.i1;k++)for(let j=0;j<GZ;j++)if(roadV(k,j)&&chance(.45))car(k*P+(chance(.5)?4.8:-4.8),j*P+rr(14,50),chance(.5)?0:Math.PI,FAM);
 for(let i=RG.i0;i<RG.i1;i++)for(let k=1;k<GZ;k++)if(roadH(i,k)&&chance(.45))car(i*P+rr(14,50),k*P+(chance(.5)?4.8:-4.8),chance(.5)?H_:-H_,FAM);}
export function gen(){reset();EX=false;PO=false;Object.assign(RG,{i0:0,i1:OX,x0:0,x1:OW,b:0,p:0,pd:0,c:0});bn=0;fn=0;for(let j=0;j<GZ;j++)for(let i=0;i<OX;i++)block(i,j);
 streets();dress();layers();
 // 地圖外的樹牆
 for(let n=0;n<420;n++){const s=n%4;const u=rnd();const x=s<2?-22+u*(OW+44):s==2?rr(-22,-1):rr(OW+1,OW+22),z=s<2?(s?rr(-22,-1):rr(H+1,H+22)):-22+u*(H+44);TN.trees.push({t:pick(['pine1','pine2','tree2']),x,z,r:rnd()*6,s:rr(.9,1.3)})}
 // 任務物品放進指定房間的容器
 {const w=n=>Array(n).fill('wood');const g={gun:['grack',['w:pistol','w:shotgun'],['w:revolver','w:knife']],hard:['gondh',['hammer','w:hammerw',...w(8)],[...w(8),'w:pickax'],['w:axe','saw'],[...w(8),'w:shovel']],mart:['cooler',Array(8).fill('water'),Array(8).fill('water')]};for(const b of TN.blds){const e=g[b.plan];if(!e)continue;const c=b.fur.filter(f=>f.t==e[0]);e.slice(1).forEach((q,i)=>{if(c[i])c[i].q=[...(c[i].q||[]),...q]})}}
 for(const b of TN.blds)if(b.quest){const[k,...its]=b.quest;const c=b.fur.filter(f=>FT[f.t].c&&b.roomAt(f.x,f.z)?.k==k&&!FT[f.t].goods);its.forEach((it,n)=>{const f=c[n%Math.max(1,c.length)];if(f)(f.q=f.q||[]).push(it)})}
 decor();tidy();TN.all=[...TN.blds,...TN.sts.values()];return TN}
// 3.0 多出來的店：蓋在郊區原本空著的院子。要在其他東西都擺好之後才叫，舊的編號才不會變
const X3=[[6,2,1,0,'pharm','康健藥局','#3a6f8f',{ext:'plaster'}],[2,1,1,1,'pharm','長青藥局','#4a7a5a',{ext:'brick'}],[8,3,0,0,'mart','全鮮超市','#b5472a',{}],[6,7,1,0,'mart','平價大賣場','#2f5f8a',{ext:'corr'}],[1,2,1,1,'conv','日日便利店','#2f7a5a',{ext:'plaster'}],[8,6,1,0,'conv','路口便利店','#c0392b',{ext:'plaster'}],[4,7,0,0,'hard','順發五金','#b5642a',{ext:'corr'}],[1,7,0,0,'clin','家庭診所','#9c3a34',{kind:'public',ext:'plaster',col:0xe2e6e4}]];
export function more(){const N=[],hid=(x0,z0,x1,z1,all)=>{TN.trees=TN.trees.filter(t=>{if(t.x<x0||t.x>x1||t.z<z0||t.z>z1)return true;if(t.c)Gd.unsolid(t.c);return false});for(const p of TN.props)if(!p.hid&&p.x>x0&&p.x<x1&&p.z>z0&&p.z<z1&&(all||!/^(upole|slight|tlight|hydrant|stopsign)/.test(p.m))){p.hid=1;const c=p.c||p.soft;if(c){Gd.unsolid(c);p.soft=null}}for(const k of['ruin','decals'])TN[k]=TN[k].filter(o=>o.x<x0||o.x>x1||o.z<z0||o.z>z1);TN.burn=TN.burn.filter(o=>o.x<x0-1||o.x>x1+1||o.z<z0-1||o.z>z1+1)};
 /* 隨機小鎮：找還有空院子的郊區來蓋 */const X4=L_?X3.map(([,,,,...r],k)=>{const[i,j,q]=L_.x3[k],v=RV_[i+'_'+j];return v?[i,j,q?1:0,q?0:1,...r]:[i,j,q,q,...r]}):X3;
 X4.forEach(([i,j,a,e,pl,n,col,o],k)=>{seed(88001+k*977);const x0=i*P+(a?32:6),z0=j*P+(e?32:6),z1=z0+26,cx=x0+13,s=e?1:-1,rot=e?0:2,c=cells(PL[pl]),fz=e?z1-7:z0+7,cz=fz-s*c.d/2;
  hid(cx-c.w/2-1.4,Math.min(cz-c.d/2-1.4,fz-1),cx+c.w/2+1.4,Math.max(cz+c.d/2+1.4,fz+1));hid(x0+1,e?fz:z0-1,x0+25,e?z1+1:fz);
  const b=shopFront(pl,cx,cz,rot,n,col,o);b.nw=1;N.push(b);if(pl=='hard'){const c=b.fur.filter(f=>f.t=='gondh');[['hammer','w:hammerw','wood','wood'],['w:pickax','saw','wood','wood']].forEach((q,n)=>{if(c[n])c[n].q=q})}
  // 店門口鋪柏油，畫幾格停車位
  const f=e?b.z1:b.z0,g=e?z1+.4:z0-.4;pad('asphalt',cx,(f+g)/2,25,Math.abs(g-f),{uv:5});pad('concrete',b.cx,f+s*.9,c.w+1,1.8,{uv:2,y:.02});for(let q=0;q<=3;q++)pad('line',x0+3+q*2.8,f+s*4.4,.12,4.2,{uv:9,y:.026});
  for(let q=0;q<3;q++)if(chance(.36))TN.cars.push({x:x0+4.4+q*2.8,z:f+s*4.5,r:chance(.5)?0:Math.PI,m:pick(FAM)});
  addFur(b,'dump',b.x1+1.5,cz-s*2,-H_,{yard:1});if(chance(.7))addFur(b,'bench',b.x0+2,f+s*1.05,e?0:Math.PI,{yard:1});const lx=x0+22.5,lz=f+s*3.4;if(!Gd.blocked(lx,lz))lampS(lx,lz,e?Math.PI:0);
  for(const[m,u,v]of[['pallet',b.x0-1.4,cz+s],['trash1',b.x1+1.4,cz+s*1.2],['cone',x0+16.6,f+s*3]])if(!Gd.blocked(u,v)&&!onRoad(u,v))prop(m,u,v,rnd()*6,m=='trash1'?{col:false}:{});TN.zones.push({k:pl+'2',n,x:b.cx,z:b.cz,w:1})});
 for(const p of TN.pads)if(p.m=='asphalt'&&p.y==.012)p.y=.0045;TN.all.push(...N);TN.nw=N;return N}
// 舊存檔：有東西剛好在新店的位置，就移到店門口
export function fit(S){let n=0;for(const b of TN.nw||[]){const s=b.rot?-1:1,f=b.rot?b.z0:b.z1;let k=0;const hit=(x,z,m)=>x>b.x0-m&&x<b.x1+m&&z>b.z0-m&&z<b.z1+m;for(const o of[S.pos,...S.drops||[],...S.mk||[],...S.build||[]])if(o&&hit(o.x,o.z,1)){o.x=b.x0+2+(k%8)*1.6;o.z=f+s*(2.4+Math.floor(k/8)*1.6);k++;n++}for(const q in S.cars||{}){const a=S.cars[q];if(hit(a[1],a[2],2.4)){a[1]=b.cx+4+k++*2.6;a[2]=f+s*5;a[3]=0}}for(const m of S.mz||[])if(hit(m[0]/2,m[1]/2,.3)){m[0]=Math.round(b.cx*2);m[1]=Math.round((f+s*3)*2)}}return n}
// 街上與庭院的細節：都排在原本的東西後面產生，不動到舊的編號
export function decor(){seed(31337+RG.i0*17);const NB=TN.blds.slice(RG.b);const doors=TN.blds.flatMap(b=>b.ops.filter(o=>o.k!='win'&&o.k!='gap'&&o.ext));const dn=(x,z,r)=>doors.some(o=>Math.abs(o.x-x)<4&&Math.hypot(o.x-x,o.z-z)<r+(o.gar?1.7:.9));
 const carN=(x,z,r)=>TN.cars.some(c=>Math.abs(c.x-x)<5&&Math.abs(c.z-z)<5&&Math.hypot(c.x-x,c.z-z)<r+1.9);const home=(x,z)=>typ(Math.floor(x/P),Math.floor(z/P))=='Z';
 const free=(x,z,hw,hd,g=.15)=>{if(x<RG.x0+3||z<3||x>RG.x1-3||z>H-3)return false;for(const a of[-1,0,1])for(const b of[-1,0,1]){const u=x+a*(hw+g),v=z+b*(hd+g);if(Gd.blocked(u,v)||onRoad(u,v)||inB(u,v,.04))return false}return!dn(x,z,Math.max(hw,hd))&&!carN(x,z,Math.max(hw,hd))};
 // 用看得到的大小（不是碰撞盒）檢查，免得東西互相插進去
 const BX=new Map(),ex=(m,r,k)=>{const s=A.size[m]||[1,1,1],q=Math.abs(Math.sin(r)),c=Math.abs(Math.cos(r));if(m=='upole')return[.35,.35];if(/dead/.test(m))return[1.3*k,1.3*k];if(/slight|tlight/.test(m))return[.3,.3];return[(s[0]*c+s[2]*q)/2*k,(s[0]*q+s[2]*c)/2*k]};const reg=(x,z,hw,hd)=>{for(let a=Math.floor((x-hw)/6);a<=Math.floor((x+hw)/6);a++)for(let b=Math.floor((z-hd)/6);b<=Math.floor((z+hd)/6);b++){const k=a+b*1000;(BX.get(k)||BX.set(k,[]).get(k)).push([x,z,hw,hd])}};
 const clash=(x,z,hw,hd)=>{for(let a=Math.floor((x-hw)/6);a<=Math.floor((x+hw)/6);a++)for(let b=Math.floor((z-hd)/6);b<=Math.floor((z+hd)/6);b++)for(const q of BX.get(a+b*1000)||[])if(Math.abs(q[0]-x)<q[2]+hw&&Math.abs(q[1]-z)<q[3]+hd)return true;return false};
 for(const p of TN.props)if(!(p.y>1.5)){const[a,b]=p.crop?[.35,.35]:ex(p.m,p.r,p.s);reg(p.x,p.z,a,b)}for(const f of TN.fur.values())if(f.yard)reg(f.x,f.z,f.hw+.1,f.hd+.1);for(const f of TN.fences)reg(f.x,f.z,f.ax?1.05:.14,f.ax?.14:1.05);for(const t of TN.trees)reg(t.x,t.z,t.t=='bush'?.5*t.s:.4*t.s,t.t=='bush'?.5*t.s:.4*t.s);
 const put=(m,x,z,r=0,o={})=>{const[hw,hd]=ex(m,r,o.s||1);if(!free(x,z,hw,hd,o.g??.12)||!o.any&&clash(x,z,hw-.02,hd-.02))return null;reg(x,z,hw,hd);return prop(m,x,z,r,{...o,k:1})};
 const some=(m,n,x0,z0,x1,z1,o={})=>{let k=0;for(let t=0;t<n*14&&k<n;t++){const x=rr(x0,x1),z=rr(z0,z1);const n_=typeof m=='string'?m:pick(m),r=o.r??rnd()*6.28;if(!o.pad){const[a,b]=ex(n_,r,1);if([[0,0],[a,b],[-a,b],[a,-b],[-a,-b],[a,0],[-a,0],[0,b],[0,-b]].some(([u,v])=>onPadT(x+u,z+v)))continue}if(put(n_,x,z,r,{g:.5,...o}))k++}return k};
 const PG=new Map();for(const p of TN.pads)if(p.m!='line'&&p.m!='ground'&&p.m!='dirt')for(let a=Math.floor((p.x-p.w/2)/8);a<=Math.floor((p.x+p.w/2)/8);a++)for(let b=Math.floor((p.z-p.d/2)/8);b<=Math.floor((p.z+p.d/2)/8);b++){const k=a+b*1000;(PG.get(k)||PG.set(k,[]).get(k)).push(p)}const onPadT=(x,z)=>(PG.get(Math.floor(x/8)+Math.floor(z/8)*1000)||[]).some(p=>Math.abs(x-p.x)<p.w/2+.3&&Math.abs(z-p.z)<p.d/2+.3);
 const dec=(t,x,z,s=1,r=rnd()*6.28,w=0)=>{if(!w&&inB(x,z,.3))return;TN.decals.push({t,x,z,s,r})};
 // 停車場接到馬路
 const drv=(x,z,w,d)=>{pad('asphalt',x,z,w,d,{y:.055,uv:5});TN.pads[TN.pads.length-1].walk=1};
 for(let j=0;j<GZ;j++)for(let i=RG.i0;i<RG.i1;i++){const t=typ(i,j),cx=i*P+P/2,cz=j*P+P/2,n=P/2-RW;const S=(x,a)=>{if(roadH(i,j+1))drv(x,(cz+a+cz+n)/2,6,n-a)},N=(x,a)=>{if(roadH(i,j))drv(x,(cz-a+cz-n)/2,6,n-a)};if(t=='T')S(cx+14,20);if(t=='M')S(cx+14,25.5);if('PEd'.includes(t))N(cx+14,t=='P'?20:t=='E'?17:16);if(t=='S')N(cx+14,22);if(t=='H')S(cx+9,25);if(t=='K')S(cx+14,24);
  // 各街區自己的東西
  const x0=cx-25,x1=cx+25,z0=cz-25,z1=cz+25;
  if(t=='M'){some('cart',7,cx-22,cz-1,cx+22,cz+23,{pad:1});put('bikerk',cx-14,cz-3.2,0,{col:false})&&['bike1','bike2','bike3'].forEach((b,k)=>put(b,cx-15+k*.75,cz-3.1,.08,{g:-.2,any:1}));some(['bags','pallet2','woodc'],4,cx-20,cz-25,cx+4,cz-20)}
  if('TPGESdF'.includes(t)){some(['bags','woodc','pallet2','spool'],4,x0,z0,x1,z1);some('acbox',1,x0,z0,x1,z1)}
  if(t=='W'){some('forkl',1,cx-22,cz+8,cx+14,cz+22,{pad:1});some('spool',3,cx-22,cz+7,cx+16,cz+22,{pad:1});some('ptoil',1,cx-24,cz+8,cx+18,cz+24,{pad:1,r:0});some('woodc',4,cx-22,cz+7,cx+16,cz+22,{pad:1})}
  if(t=='B'){some('fuelt',1,cx-20,cz+6,cx+20,cz+16,{r:0});some('ptoil',2,cx-22,cz-2,cx+22,cz+18,{r:0});put('flagp',cx+4.6,cz-1,0,{pad:.3});some('woodc',3,cx-20,cz-4,cx+20,cz+16)}
  if(t=='C'){some('climb',1,cx+9,cz+6,cx+24,cz+24,{r:0});some('seesaw',1,cx+8,cz+6,cx+24,cz+24);some('sandbx',1,cx+8,cz+6,cx+24,cz+24,{r:0});put('flagp',cx-21,cz+6,0,{pad:.3});put('goal',cx-23.4,cz+16,H_);put('bikerk',cx-12,cz+4.6,0,{col:false})&&['bike2','bike1','bike3'].forEach((b,k)=>put(b,cx-13+k*.8,cz+4.7,.05,{g:-.2,any:1}));dec(15,cx+10,cz+4.4,1.7,0);for(const[a,b,w,d]of[[-8,16,.1,15],[-8,8.6,26,.1],[-8,23.4,26,.1],[-21,16,.1,15],[5,16,.1,15]])pad('line',cx+a,cz+b,w,d,{y:.019,uv:9})}
  if(t=='k'){prop('fount',cx,cz,0,{k:1,pad:.8});some('picnic',4,x0,z0,x1,z1);some('climb',1,cx-22,cz+6,cx-6,cz+24,{r:0});some('seesaw',1,cx-22,cz+6,cx-4,cz+24);some('sandbx',1,cx-22,cz+6,cx-4,cz+24,{r:0});for(const[a,b,r]of[[-5.4,0,H_],[5.4,0,H_],[0,-5.4,0],[0,5.4,0]])for(const s of[-1,1])put(pick(['bedf1','bedf2']),cx+a+(r?0:s*2.6),cz+b+(r?s*2.6:0),r,{col:false,g:-.1})}
  if(t=='H'){put('statue',cx-19,cz+3.2,0);put('flagp',cx+20.5,cz+3.4,0,{pad:.3})}if(t=='K')put('flagp',cx-17.5,cz-.2,0,{pad:.3});if(t=='N'){some('statue',1,cx-22,cz+12,cx-12,cz+24,{r:0});some(['bedf1','bedf2'],5,cx-22,cz+8,cx+1,cz+24,{r:0,col:false})}
  if(t=='a'){some('silo',1,cx+12,z0,cx+25,z1,{g:.8});some('scare',2,cx-21,cz-18,cx+7,cz+16,{pad:1,col:false,g:0,any:1});some('trough',1,cx+10,z0+2,cx+25,z1-2);some('well',1,cx+8,z0+2,cx+25,z1-2);for(let k=0;k<11;k++)if(!(k%5==4))put('railf',cx+9.6+k*0,z0+3+k*2.05,H_,{g:-.05})}
  if(t=='f'){some('stump',4,x0,z0,x1,z1);some('fallen',2,x0,z0,x1,z1);if((i+j)%3==0){const x=cx+rr(-14,14),z=cz+rr(-14,14);if(put('tent',x,z,0,{g:1})){put('bonfire',x+.4,z+2.6,0,{col:false});put('fallen',x-1.6,z+3.4,1.2,{s:.6});put('pack',x+1.7,z+1.2,1,{col:false})}}}
  if('RrZa'.includes(t)&&t!='Z')for(const b of NB)if(b.kind=='house'&&!b.up&&Math.abs(b.cx-cx)<P/2&&Math.abs(b.cz-cz)<P/2){const L=['picnic','bbq','dogh','sandbx','tramp','kpool','laundry','mower','gnome','bbath','bbq','woodp'];for(let k=0;k<3;k++)some(L.splice(rnd()*L.length|0,1)[0],1,b.x0-7,b.z0-8,b.x1+7,b.z1+8,{g:.45})}
  if(!nat(t))for(let k=0;k<3;k++)dec(pick([6,6,10,14]),rr(x0,x1),rr(z0,z1),rr(1.2,2.6))}
 // 牆邊
 for(const b of NB){if(b.kind=='shed'||b.kind=='barn'||b.own)continue;const front=b.ops.find(o=>o.front&&!o.gar);if(front){const o=front,u=o.out*.55;TN.props.push({i:TN.props.length,m:'mat',x:o.x+(o.ax?0:u),z:o.z+(o.ax?u:0),r:o.ax?0:H_,s:1,y:0,tint:null,k:1})}
  const wall=(m,n,want)=>{let k=0;for(let t=0;t<14*n&&k<n;t++){const s=pick(b.segs.filter(s=>s.ext&&s.q1-s.q0>2.5));if(!s)return;if(want&&front&&(s.ax!==front.ax||s.out!==front.out))continue;const u=rr(s.q0+.7,s.q1-.7),z=A.size[m];if(s.ops.some(o=>Math.abs(o.at-u)<(o.k=='win'&&z[1]<.85?0:o.w/2)+z[0]/2+.1))continue;const d=s.p+s.out*(z[2]/2+.13);if(put(m,s.ax?u:d,s.ax?d:u,s.ax?(s.out>0?0:Math.PI):(s.out>0?H_:-H_),{g:-.05,col:!/bedf|hosr|gmeter/.test(m)}))k++}};
  if(b.kind=='house'){wall(pick(['bedf1','bedf2']),chance(.65)?2:1,1);if(chance(.6))wall('acbox',1);wall('gmeter',1);if(chance(.35))wall('hosr',1);if(chance(.3))wall('woodp',1);if(chance(.3))wall('bags',1);if(chance(.3))wall(pick(['bike1','bike2','bike3']),1)}else if(b.kind=='shop'){wall('afrm',1,1);wall(pick(['newsb1','newsb2','newsb3']),2,1);wall('bedf1',1,1);wall('acbox',2);wall('bags',2)}else{wall('acbox',3);wall('bags',2);wall('bedf2',2,1)}}
 // 人行道
 let bus=0;for(let k=1;k<GZ;k++)for(let i=RG.i0;i<RG.i1;i++){if(!roadH(i,k))continue;for(const s of[-1,1]){const t=typ(i,s<0?k-1:k);if(nat(t))continue;const z=k*P+s*6.55,f=s<0?0:Math.PI;if(bus<9&&(i*3+k)%4==0&&s<0){const p=put('busst',i*P+P/2+rr(-7,7),z-.2,f,{g:0});if(p)bus++}for(let q=0;q<2;q++)if(chance(.4))put(pick(['newsb1','newsb2','newsb3','phoneb','pmeter','pmeter']),i*P+rr(13,50),k*P+s*5.95,f,{g:0});if('MTPGESd'.includes(t))for(let q=0;q<4;q++)put('pmeter',i*P+16+q*9,k*P+s*4.75,f,{g:-.05,col:false})}}
 for(let k=RG.i0||1;k<RG.i1;k++)for(let j=1;j<GZ;j++)if(roadV(k,j)&&roadH(k,j)&&chance(.75))put('sname',k*P-5.3,j*P-5.3,0,{pad:.15,g:0});
 // 電線桿與電線
 for(let k=1;k<GZ;k++){let last=null;for(let i=RG.i0;i<RG.i1;i++)for(const u of[11,43]){const x=i*P+u,z=k*P-7.7;if(!roadH(i,k)){last=null;continue}let p=null;for(const d of[0,1.6,-1.6,3])if(p=put('upole',x+d,z,H_,{pad:.13,g:-.95}))break;if(p&&last&&x-last.x<40)TN.wires.push({x:(p.x+last.x)/2,z,a:last.x,b:p.x});last=p||null}}
 // 看板
 const BB=[['恆生生技','讓明天更健康','#2c6a62'],['好鄰居超市','每天早上七點進貨','#2f6b4f'],['軍方公告','請留在室內　等待救援','#8a2f22'],['第三小學','六十週年校慶','#7a5a1a'],['公路漢堡','前方五百公尺右轉','#a8322a']];let bi=RG.i0?99:0;for(let k=1;k<GZ&&bi<BB.length;k++)for(let i=0;i<RG.i1&&bi<BB.length;i++)if(roadH(i,k)&&nat(typ(i,k-1))&&!inRes(i,k-1)){const x=i*P+P/2,z=k*P-9;if(!free(x,z,3,.4,0))continue;TN.out.push({t:'bill',x,z,w:6.4,s:BB[bi++]});for(const s of[-1,1])prop('pole',x+s*2.2,z,0,{k:1,pad:1});break}
 // 路面痕跡
 for(let k=RG.i0||1;k<RG.i1;k++)for(let j=0;j<GZ;j++)if(roadV(k,j)){for(let q=0;q<5;q++)dec(pick([0,1,0,1,7,2]),k*P+rr(-3,3),j*P+rr(8,56),rr(1.1,2.2),undefined,1);dec(8,k*P+2.1,j*P+rr(16,48),.62,0,1);for(const s of[-1,1])if(chance(.7))dec(9,k*P+s*3.85,j*P+rr(14,50),.6,H_,1);if(chance(.45))dec(3,k*P+pick([-2.1,2.1]),j*P+rr(12,52),rr(2.2,3.4),0,1);if(roadH(k,j)||roadH(k-1,j))dec(12,k*P-2.1,j*P+11.5,1.25,0,1)}
 for(let k=1;k<GZ;k++)for(let i=RG.i0?RG.i0-1:0;i<RG.i1;i++)if(roadH(i,k)&&(i>=RG.i0||LINKR.includes(k))){for(let q=0;q<5;q++)dec(pick([0,1,0,1,7,2]),i*P+rr(8,56),k*P+rr(-3,3),rr(1.1,2.2),undefined,1);dec(8,i*P+rr(16,48),k*P-2.1,.62,0,1);for(const s of[-1,1])if(chance(.7))dec(9,i*P+rr(14,50),k*P+s*3.85,.6,0,1);if(chance(.45))dec(3,i*P+rr(12,52),k*P+pick([-2.1,2.1]),rr(2.2,3.4),H_,1)}
 for(const c of TN.cars.slice(RG.c))if(chance(.4))dec(2,c.x+rr(-.4,.4),c.z+rr(-.6,.6),rr(.8,1.3),undefined,1);for(const t of TN.trees)if(t.t!='bush'&&t.x>RG.x0&&t.z>0&&t.x<RG.x1&&t.z<H&&!/pine/.test(t.t)&&chance(.5))dec(pick([4,5]),t.x+rr(-1,1),t.z+rr(-1,1),rr(1.6,2.8));
 for(const b of NB)if(b.kind=='shop'||b.kind=='public')for(let q=0;q<5;q++)dec(pick([11,11,14,5]),rr(b.x0-3,b.x1+3),pick([b.z0-rr(.6,3),b.z1+rr(.6,3.5)]),rr(.9,1.6))}
// 最後巡一遍：樹長進圍籬、石頭卡進牆、雜物擋住門或步道的，移走或縮小。只刪不加，編號不變，舊存檔不受影響
export function tidy(){const X0=RG.x0;const S=6,g=new Map();const put=(o,x,z,r)=>{for(let a=Math.floor((x-r)/S);a<=Math.floor((x+r)/S);a++)for(let b=Math.floor((z-r)/S);b<=Math.floor((z+r)/S);b++){const k=a+b*1000;let l=g.get(k);if(!l)g.set(k,l=[]);l.push(o)}};
 // 圓（樹、石頭）和有向矩形的重疊深度
 const hit=(x,z,r,q)=>{const dx=x-q.x,dz=z-q.z,c=Math.cos(q.r||0),s=Math.sin(q.r||0);const u=Math.abs(dx*c-dz*s)-q.hw,v=Math.abs(dx*s+dz*c)-q.hd;if(u<=0&&v<=0)return r-Math.max(u,v);return r-Math.hypot(Math.max(0,u),Math.max(0,v))};
 const B=[];const box=(x,z,hw,hd,r,ref,k)=>{const q={x,z,hw,hd,r,ref,k};B.push(q);put(q,x,z,Math.hypot(hw,hd))};
 for(const f of TN.fences)box(f.x,f.z,f.gate?2.6:f.ax?1:.07,f.gate?.12:f.ax?.07:1,0,f,'f');for(const f of TN.fur.values())if(f.yard)box(f.x,f.z,f.hw,f.hd,0,f,'y');for(const c of TN.cars)box(c.x,c.z,1,2.3,c.r,c,'c');
 for(const p of TN.props){if(p.crop||p.y>1)continue;const s=A.size[p.m]||[1,1,1];const pole=/slight|tlight|pole|stop/.test(p.m);p.hw=pole?.12:s[0]*p.s/2;p.hd=pole?.12:s[2]*p.s/2;box(p.x,p.z,p.hw,p.hd,p.r,p,'p')}
 for(const f of [...TN.fur.values()])if(f.yard&&f.x>=X0&&/bench|binl|vend/.test(f.t)&&TN.pads.some(p=>p.walk&&Math.abs(f.x-p.x)<p.w/2+.6&&Math.abs(f.z-p.z)<p.d/2+.6)){if(f.c)Gd.unsolid(f.c);TN.fur.delete(f.id);f.b.fur.splice(f.b.fur.indexOf(f),1)}
 const walk=TN.pads.filter(p=>p.walk||p.m=='paving'&&Math.min(p.w,p.d)<3.2||p.m=='concrete'&&Math.min(p.w,p.d)<4.8);const W_=new Map();for(const p of walk)for(let a=Math.floor((p.x-p.w/2)/8);a<=Math.floor((p.x+p.w/2)/8);a++)for(let b=Math.floor((p.z-p.d/2)/8);b<=Math.floor((p.z+p.d/2)/8);b++){const k=a+b*1000;(W_.get(k)||W_.set(k,[]).get(k)).push(p)}
 const onWalk=(x,z,m)=>(W_.get(Math.floor(x/8)+Math.floor(z/8)*1000)||[]).some(p=>Math.abs(x-p.x)<p.w/2+m&&Math.abs(z-p.z)<p.d/2+m);
 const near=(x,z,f)=>(g.get(Math.floor(x/S)+Math.floor(z/S)*1000)||[]).some(f);const doors=TN.blds.flatMap(b=>b.ops.filter(o=>o.k!='win'&&o.k!='gap'&&o.ext));
 const atDoor=(x,z,r)=>doors.some(o=>Math.hypot(o.x-x,o.z-z)<r+(o.gar?1.6:.95));const wall=(x,z,r)=>TN.blds.some(b=>{const dx=Math.max(b.x0-x,0,x-b.x1),dz=Math.max(b.z0-z,0,z-b.z1);return Math.hypot(dx,dz)<r});
 // 雜物
 const keep=/slight|tlight|stop|barrier|pole|contr|contg|tower|antenna|sandbags|tb1|tb2|hoop|grave|canopy|plant|cone|hydrant/;const hide=p=>{p.hid=1;const c=p.c||p.soft;if(c){Gd.unsolid(c);p.soft=null}};
 for(const p of TN.props){if(p.x<X0||p.crop||p.y||p.hid||p.k||keep.test(p.m))continue;const r=Math.min(p.hw,p.hd)*.8;if(wall(p.x,p.z,r)||atDoor(p.x,p.z,Math.max(p.hw,p.hd))||onWalk(p.x,p.z,r*.3)||near(p.x,p.z,q=>q.ref!==p&&!q.ref.hid&&(q.k!='p'||q.ref.i<p.i&&/rock|dead|tent/.test(p.m+q.ref.m))&&hit(p.x,p.z,r,q)>.1))hide(p)}
 // 樹和灌木
 const T_=[],cell=new Map();for(const t of TN.trees){if(t.x<X0){T_.push(t);continue}if(t.x<0||t.z<0||t.x>RG.x1||t.z>H){if(onRoad(t.x,t.z))continue;T_.push(t);continue}const bush=t.t=='bush',r=(bush?.45:.24)*t.s;let bad=onRoad(t.x,t.z)||onWalk(t.x,t.z,bush?r*.7:.3)||near(t.x,t.z,q=>!q.ref.hid&&hit(t.x,t.z,r,q)>.04)||atDoor(t.x,t.z,r);const k=Math.floor(t.x/3)+Math.floor(t.z/3)*1000;for(let a=-1;a<2&&!bad;a++)for(let b=-1;b<2&&!bad;b++)for(const o of cell.get(k+a+b*1000)||[]){const R=(o.t=='bush'?.45:.24)*o.s+r;if(Math.hypot(o.x-t.x,o.z-t.z)<R-.12){bad=true;break}}
  if(!bad&&!bush){const s=A.size[t.t+'_leaf']||[3,3,3],R=Math.max(s[0],s[2])/2*.66;let d=9;for(const b of TN.blds){const dx=Math.max(b.x0-t.x,0,t.x-b.x1),dz=Math.max(b.z0-t.z,0,t.z-b.z1);d=Math.min(d,Math.hypot(dx,dz))}if(d<R*t.s-.15){if(d<R*.5)bad=true;else t.s=Math.max(.5,(d+.1)/R)}}
  if(bad){if(t.c)Gd.unsolid(t.c);if(t.q)Gd.unsolid(t.q);continue}T_.push(t);(cell.get(k)||cell.set(k,[]).get(k)).push(t)}
 TN.trees=T_;
 // 災後雜物別插在圍籬、車子和長椅裡
 TN.ruin=TN.ruin.filter(q=>q.x<X0||/blood|book|towel|mapr/.test(q.m)||!near(q.x,q.z,b=>!b.ref.hid&&hit(q.x,q.z,.32*q.s,b)>.05));
 // 椅子前面要放得下腳；馬桶前面不能是淋浴間
 const front=(f,r)=>{const s=Math.sin(r),c=Math.cos(r),d=(Math.abs(s)>.7?f.hw:f.hd);let bad=false;for(const u of[.12,.32]){const x=f.x+s*(d+u),z=f.z+c*(d+u);if(Gd.near(x,z,.05,q=>{if(q.f===f)return false;if(q.f&&q.f.h<1.1&&!/bed|bunk/.test(q.f.t))return false;bad=q.f||true;return true})||Gd.los(f.x,f.z,s,c,d+u)<d+u-.05){bad=bad||true;break}}return bad};
 for(const f of TN.fur.values()){if(f.x<X0||f.z>=UZ)continue;if(f.t=='chair'&&front(f,f.r)){for(const a of[Math.PI/2,-Math.PI/2,Math.PI])if(!front(f,f.r+a)){f.r+=a;break}}else if(f.t=='toilet'){const q=front(f,f.r);if(q&&q.t=='shower'){if(q.c)Gd.unsolid(q.c);TN.fur.delete(q.id);q.b.fur.splice(q.b.fur.indexOf(q),1)}}}}
// 4.5 房子門前的走道和車道：全部生成完再巡一次，擋路的東西拿掉。只藏不刪，編號不變
export const lotWalks=()=>TN.pads.filter(p=>!p.walk&&(p.m=='paving'&&Math.min(p.w,p.d)<3.2||p.m=='concrete'&&Math.min(p.w,p.d)<4.8)&&TN.blds.some(b=>(b.kind=='house'||b.own)&&p.x+p.w/2>b.x0-1.2&&p.x-p.w/2<b.x1+1.2&&p.z+p.d/2>b.z0-1.2&&p.z-p.d/2<b.z1+1.2));
export function clearWalks(){const L=lotWalks(),n={pole:0,prop:0,tree:0,fur:0,ruin:0,car:0},G_=new Map();for(const p of L)for(let a=Math.floor((p.x-p.w/2-4)/8);a<=Math.floor((p.x+p.w/2+4)/8);a++)for(let b=Math.floor((p.z-p.d/2-4)/8);b<=Math.floor((p.z+p.d/2+4)/8);b++){const k=a+b*4096;(G_.get(k)||G_.set(k,[]).get(k)).push(p)}
 const on=(x,z,hw,hd)=>(G_.get(Math.floor(x/8)+Math.floor(z/8)*4096)||[]).some(p=>Math.abs(x-p.x)<p.w/2+hw-.06&&Math.abs(z-p.z)<p.d/2+hd-.06);
 // 電線桿立在車道上的，沿著路邊往旁邊挪，電線跟著走
 for(const p of TN.props){if(p.m!='upole'||p.hid||!on(p.x,p.z,.3,.3))continue;const c=p.c,x0=p.x;if(c)Gd.unsolid(c);let x=null;for(let k=.5;k<=13&&x==null;k+=.5)for(const s of[1,-1]){const v=x0+s*k;if(on(v,p.z,k>7?.4:.75,.5)||Gd.blocked(v,p.z)||onRoad(v,p.z))continue;x=v;break}if(x!=null){p.x=x;n.pole++;for(const w of TN.wires)if(!w.lo&&Math.abs(w.z-p.z)<.01){if(w.a===x0)w.a=x;if(w.b===x0)w.b=x;w.x=(w.a+w.b)/2}}if(c)p.c=Gd.solid(p.x,p.z,c.hw,c.hd,{see:false})}
 for(const p of TN.props){if(p.hid||p.y>1||p.crop||/slight|tlight|upole|pole|stop/.test(p.m))continue;const c=p.c||p.soft;if(!c||c.off)continue;if(on(p.x,p.z,c.hw||.3,c.hd||.3)){p.hid=1;Gd.unsolid(c);p.soft=null;n.prop++}}
 for(const t of TN.trees){if(t.hid)continue;const r=t.t=='bush'?.42*t.s:.24;if(on(t.x,t.z,r,r)){t.hid=1;if(t.c)Gd.unsolid(t.c);if(t.q)Gd.unsolid(t.q);t.c=t.q=null;n.tree++}}
 for(const f of[...TN.fur.values()])if(f.yard&&!f.q&&f.c&&on(f.x,f.z,f.hw,f.hd)){Gd.unsolid(f.c);TN.fur.delete(f.id);f.b.fur.splice(f.b.fur.indexOf(f),1);n.fur++}
 for(const q of TN.ruin)if(!q.hid&&!/blood|book|towel|mapr|paper|leaf/.test(q.m)&&on(q.x,q.z,.3,.3)){q.hid=1;n.ruin++}
 return n}

