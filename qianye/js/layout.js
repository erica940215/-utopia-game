// 4.1 每個新存檔的小鎮：同一個種子永遠排出同一座。0 是原本的小鎮（舊存檔都是）
// 這個檔案的演算法不能再改，改了舊存檔的小鎮就對不上。要改就另外寫一版，用種子的範圍分開
const GX=20,GZ=9,OX=10;
const nat=t=>t=='f'||t=='a',near4=[[1,0],[-1,0],[0,1],[0,-1]];
// 必須要有的地方（字母的意思在 town.js）
const MUST='SMPHKCETGFdNBlkWWy';
const NAME={H:'醫院街',K:'警局街',N:'教堂街',C:'學府路',M:'超市街',S:'商店街',k:'公園街',F:'加油站前',W:'倉庫街',y:'廢車場路',T:'五金街',P:'藥局街',l:'生技路',G:'獵人街',E:'電器街'},POOL='中央路 和平路 中正路 民生街 建國路 福安街 光復路 信義路 平安街 北山街 南園路 東門街 磚廠街 永福街 忠孝路 文化街'.split(' ');
export const SIZE=['小','中','大'];
export function make(ts){let s=(ts*48271+977)%2147483646+1;const R=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646},ri=(a,b)=>a+Math.floor(R()*(b-a+1)),pick=a=>a[Math.floor(R()*a.length)],shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};for(let i=0;i<5;i++)R();
 const sz=ri(0,2);for(let t=0;t<900;t++){const L=west(sz);if(!L)continue;const E=east(sz,L.link);if(!E)continue;return{...L,...E,sz,t}}return null;

 function west(sz){const G=Array.from({length:GZ},()=>Array(OX).fill('f')),lock=new Set(),K=(i,j)=>j*20+i,at=(i,j)=>i<0||j<0||i>=OX||j>=GZ?'f':G[j][i];for(let j=0;j<GZ;j++)lock.add(K(9,j));for(let i=0;i<3;i++)lock.add(K(i,8));
  // 大湖在哪個角落：一定要四格連在一起的樹林
  const lk=pick([0,0,1,2,2]),lj=lk==0?7:lk==1?0:ri(3,4),li=lk==2?0:8,LC=[[li,lj],[li+1,lj],[li,lj+1],[li+1,lj+1]];for(const[a,b]of LC)lock.add(K(a,b));
  const lake=lk==0?{n:'南湖',x:588,z:508,dk:[[3,-.15],[2,.2]]}:lk==1?{n:'北湖',x:588,z:67,dk:[[3,-.15],[0,.2]]}:{n:'西湖',x:58,z:(lj+1)*64+2,dk:[[1,-.12],[0,.2]]};
  // 從中間往外長
  const N=[46,55,64][sz]+ri(-2,2),T=new Set(),ord=[];const put=(i,j)=>{if(lock.has(K(i,j))||T.has(K(i,j)))return;T.add(K(i,j));ord.push([i,j])};const cx=4.2+R()*.7,cz=3.4+R()*.9,nz={};put(Math.round(cx),Math.round(cz));
  const need=[[2,7]];const k1=ri(2,4),k2=ri(k1+2,7);const link=[k1,k2],lc=[];for(const k of link){const c=[k,k-1].map(j=>[8,j]).filter(([a,b])=>b<8&&!lock.has(K(a,b)));if(!c.length)return null;const q=pick(c);need.push(q);lc.push(q)}
  while(ord.length<N){let b=null,m=1e9;for(const[i,j]of ord)for(const[a,c]of near4){const x=i+a,y=j+c,k=K(x,y);if(x<0||y<0||x>8||y>8||lock.has(k)||T.has(k))continue;const d=Math.hypot((x-cx)*.92,y-cz)+(nz[k]??=R()*1.9)+(y==8?.8:0);if(d<m){m=d;b=[x,y]}}if(!b)break;put(...b)}
  for(const[a,b]of need){let x=a,y=b,g=0;const path=[];while(!T.has(K(x,y))&&g++<20){if(lock.has(K(x,y)))return null;path.push([x,y]);if(Math.abs(x-cx)>Math.abs(y-cz))x+=x>cx?-1:1;else y+=y>cz?-1:1}for(const q of path)put(...q)}
  for(const[i,j]of ord)G[j][i]='?';
  const free=ord.map(q=>q.slice()),deg=(i,j)=>near4.filter(([a,b])=>!nat(at(i+a,j+b))).length,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);const take=(f,t)=>{let b=-1,m=-1e9;free.forEach((q,n)=>{const v=f(q);if(v==null)return;const w=v+R();if(w>m){m=w;b=n}});if(b<0)return null;const q=free.splice(b,1)[0];G[q[1]][q[0]]=t;return q};
  // 家：四面都有鄰居，左右是住宅
  const Z=take(q=>q[0]<2||q[0]>7||q[1]<2||q[1]>6||deg(...q)<4?null:2-dist(q,[4.5,4])*.35+R()*1.6,'Z');if(!Z)return null;for(const d of[-1,1]){const n=free.findIndex(q=>q[0]==Z[0]+d&&q[1]==Z[1]);if(n<0)return null;const q=free.splice(n,1)[0];G[q[1]][q[0]]='R'}
  const P={Z};const edge=q=>4-deg(...q);
  for(const c of MUST){const f='MTF'.includes(c)?q=>{const d=dist(q,Z);return d>3.3||q[1]==8?null:1-Math.abs(d-1.9)*.5}:'SPGE'.includes(c)?q=>{const d=dist(q,Z);return d>4.6||q[1]==8?null:deg(...q)*.35}:'HKCdN'.includes(c)?q=>q[1]==8||dist(q,Z)<1.3?null:deg(...q)*.25:'Bl'.includes(c)?q=>!edge(q)||dist(q,Z)<2.9||c=='B'&&q[1]>7?null:edge(q)*.5+dist(q,Z)*.4:c=='W'?q=>q[1]==8||dist(q,Z)<2.2?null:edge(q)*.5+(P.W?1.8-dist(q,P.W):0):c=='y'?q=>q[1]>7||q[1]<1||dist(q,Z)<2?null:edge(q)*.4+(P.W?1-dist(q,P.W)*.4:0):q=>q[1]==8||q[1]<1?null:.5;const q=take(f,c);if(!q)return null;P[c]=q}
  if(sz==2){take(q=>q[1]==8||dist(q,P.d)<2.5?null:.5,'d');take(q=>q[1]==8||dist(q,P.F)<2.5?null:.5,'F')}
  for(const[i,j]of free)G[j][i]=R()<(j==8?0:deg(i,j)>3?.62:deg(i,j)>2?.26:.08)?'R':'r';
  // 聯絡道的西邊這一頭
  for(const k of link)if(nat(at(8,k-1))&&nat(at(8,k)))return null;
  const cells=t=>{const o=[];for(let j=0;j<GZ;j++)for(let i=0;i<OX;i++)if(G[j][i]==t)o.push([i,j]);return o};
  // 魚塘的那一格：右下角要空著
  const rs=shuf(cells('r').filter(([,j])=>j>0&&j<8));if(rs.length<9)return null;const pond=rs.splice(rs.findIndex(q=>dist(q,Z)>1.5),1)[0];if(!pond||dist(pond,Z)<=1.5)return null;
  // 露天電影院：樹林裡、南邊是馬路
  const res=new Set(LC.map(q=>K(...q)));for(let i=0;i<3;i++)res.add(K(i,8));const cn=shuf(cells('f').filter(([i,j])=>i<9&&j<8&&!res.has(K(i,j))&&!nat(at(i,j+1))&&dist([i,j],Z)>2));if(!cn.length)return null;const cine=cn[0];res.add(K(...cine));
  const wd=shuf(cells('f').filter(([i,j])=>!res.has(K(i,j))&&near4.some(([a,b])=>!nat(at(i+a,j+b)))));if(!wd.length)return null;const wood=wd[0];res.add(K(...wood));
  // 農田：第 9 欄上下相連的一對（中間有灌溉水塘），再加幾塊
  const fp=shuf([1,2,3,4,5,6].filter(j=>!link.includes(j+1)&&!res.has(K(9,j))&&!res.has(K(9,j+1))));if(!fp.length)return null;const fj=fp[0];G[fj][9]=G[fj+1][9]='a';
  let na=ri(2,4);for(const[i,j]of shuf(cells('f'))){if(!na)break;if(res.has(K(i,j))||!near4.some(([a,b])=>!nat(at(i+a,j+b))))continue;G[j][i]='a';na--}
  const hatch=shuf(cells('f').filter(([i,j])=>!res.has(K(i,j))&&dist([i,j],Z)>2.4)).slice(0,4);if(hatch.length<2)return null;for(const q of hatch)res.add(K(...q));
  // 十二條街：把有住家的街區對半再對半切成十二份
  const H=[...cells('R'),...cells('r')],leaf=[];const cut=(L,x0,z0,x1,z1,n)=>{if(n==1){leaf.push([x0,z0,x1,z1]);return L.length>0}const a=Math.ceil(n/2),opt=[];for(const ax of[0,1]){const v=[...new Set(L.map(q=>q[ax]))].sort((p,q)=>p-q);for(const c of v.slice(1)){const A=L.filter(q=>q[ax]<c),B=L.filter(q=>q[ax]>=c);if(A.length<a||B.length<n-a)continue;opt.push([Math.abs(A.length/L.length-a/n)+((ax?z1-z0:x1-x0)<(ax?x1-x0:z1-z0)?.12:0),ax,c,A,B])}}if(!opt.length)return false;opt.sort((p,q)=>p[0]-q[0]);const[,ax,c,A,B]=opt[0];return ax?cut(A,x0,z0,x1,c,a)&&cut(B,x0,c,x1,z1,n-a):cut(A,x0,z0,c,z1,a)&&cut(B,c,z0,x1,z1,n-a)};
  if(!cut(H,0,0,10,9,12)||leaf.length!=12)return null;const po=shuf(POOL.slice()),us=new Set();const str=leaf.map(([a,b,c,d])=>{let n=null;for(const k of'HKNCMSkyWlTPGEF'){for(let j=b;j<d&&!n;j++)for(let i=a;i<c;i++)if(G[j][i]==k&&!us.has(k)&&NAME[k]){n=NAME[k];us.add(k);break}if(n)break}return[n||po.pop(),a*64,b*64,c*64,d*64]});
  return{map:G.map(r=>r.join('')),link,lake,home:Z,cine,wood,y:P.y,k:P.k,pond,farm:fj,x3:rs.slice(0,8).map(q=>[...q,R()<.5?1:0]),hatch,res:[...res],str,n:ord.length}}

 // 東區：機場、鐵路、工廠那兩排不動，中間的街區重新排
 function east(sz,link){const G=['??????VVVV','??????VVVV',...Array(5).fill('??????????'),'fI90000000','faIIWraaff'].map(r=>[...r]);const C=[];for(let j=0;j<7;j++)for(let i=0;i<OX;i++)if(G[j][i]=='?')C.push([i,j]);const cx=3.3+R()*1.2,cz=3.7+R()*.8;
  const sc=C.map(q=>[Math.hypot((q[0]-cx)*.85,q[1]-cz)+R()*1.5+(q[1]==0?1.6:0)+(q[0]==9?1:0),q]).sort((a,b)=>a[0]-b[0]).map(e=>e[1]);const nn=[15,11,7][sz],core=shuf([...'1111111L']),mid=shuf([...'563478guuu222']),out=shuf([...'222hhhhhhhRRR'].concat(sz==2?['h','2','1']:sz==1?['h']:[])),rest=C.length-core.length-mid.length-out.length-nn,far=shuf(Array.from({length:Math.max(0,rest)},(_,i)=>i==0?'k':i%5<2?'R':'r'));
  const Q=[...core,...mid,...out,...far];sc.forEach(([i,j],n)=>{G[j][i]=Q[n]||(R()<.3?'a':'f')});
  // 靠老城區那一欄都要有路，兩條聯絡道才接得上
  for(let j=1;j<7;j++)if(nat(G[j][0])){let ok=0;for(let k=sc.length-1;k>=0&&!ok;k--){const[a,b]=sc[k];if(a>0&&/[rRh]/.test(G[b][a])){[G[j][0],G[b][a]]=[G[b][a],G[j][0]];ok=1}}if(!ok)return null}
  for(const k of link)if(nat(G[k-1][0])&&nat(G[k][0]))return null;
  // 電信局的招牌要出現；每一棟大樓都要有路
  let tel=0;const f1=[];for(let j=0;j<7;j++)for(let i=0;i<OX;i++){const t=G[j][i];if(t=='u'&&(i+OX)%4!=2)tel=1;if(t=='1')f1.push([i,j]);if(t=='5')f1.t=[i,j];if(!nat(t)&&t!='V'&&!/[rRhk]/.test(t)&&j==0)return null}if(!tel)return null;
  const mx=f1.reduce((a,q)=>a+q[0],0)/f1.length,mz=f1.reduce((a,q)=>a+q[1],0)/f1.length,old=f1.slice().sort((a,b)=>Math.hypot(a[0]-mx,a[1]-mz)-Math.hypot(b[0]-mx,b[1]-mz))[0];return{mape:G.map(r=>r.join('')),old:[old[0]+OX,old[1]],temple:[f1.t[0]+OX,f1.t[1]]}}}
// 1 到 600 全部實際排出來檢查過（路通不通、門進不進得去、任務地點、下水道、地下室），有問題的跳過
const BAD=new Set([12,21,24,33,38,40,42,44,48,58,60,61,63,64,74,78,81,82,90,102,108,109,116,121,122,124,127,129,132,135,137,143,144,145,148,149,151,161,178,192,193,195,200,201,205,206,210,214,219,221,224,227,233,235,237,238,240,244,245,252,257,259,264,269,272,278,282,284,285,288,289,293,294,296,298,301,302,306,312,317,318,319,320,325,333,335,341,343,344,346,349,351,354,356,357,359,362,370,377,379,380,388,401,403,404,412,417,426,428,433,434,441,446,447,451,463,470,475,476,484,487,490,494,497,498,500,505,506,509,515,521,531,533,536,542,543,547,554,556,557,559,560,563,569,577,583,585,586,590,594,597,600]);
export const GOOD=Array.from({length:600},(_,i)=>i+1).filter(i=>!BAD.has(i));
