// 4.2 霧港：鐵路盡頭的港口。漁村、碼頭、罐頭工廠、監獄、樂園、燈塔、隔離站，住著六隻頭目。
// 小鎮全部做完之後才產生，原本的編號都不變。小鎮和霧港之間只能坐軌道巡檢車
import {A,T,prop as mesh} from './assets.js';
import {X,fx,puff,cutProp,isPhone} from './gfx.js';
import {G,rn,pick as rpick,clamp,minD,people,late} from './actors.js';
import {TN,Gd,P,H,GZ,W,RG,PL,FX,PX0,PXI,PXE,WW,DENS,openPort,inPort,typ,roadV,roadH,seed,rnd,rr,pick,chance,block,building,house,lotHouse,parking,prop,pad,tree,lampS,fenceLine,car,zone,addFur,inB,onRoad,streets,dress,layers,decor,tidy} from './town.js';
import {shopRow,rails,bigPad} from './east.js';
import {ITEMS} from './data.js';
import {stream} from './stream.js';
import {sfx,loop} from './sfx.js';
import * as Wt from './water.js';
import * as O from './ops.js';
import * as g from './game.js';
import * as L from './life.js';
import * as Sw from './sewer.js';
import * as Bs from './boss.js';
import * as Cm from './cam.js';
import * as Aq from './aqua.js';
const PI=Math.PI,H_=PI/2,sn=Math.sin,cs=Math.cos,say=(t,b)=>G.say(t,b);
export {inPort};
// 每一隻頭目的場地：中間要空著
const AR=[[1697,481,9],[1560,440,14],[1504,150,13],[1600,84,15],[1701,220,15]];
const inAr=(x,z,m=0)=>AR.some(a=>Math.hypot(x-a[0],z-a[1])<a[2]+m);

// ---- 平面圖
Object.assign(PL,{cann:[['E44',20],['O8 T5 S11 Y12 R8',6]],pris:[['Q4 Q4 Q4 Q4 Q4 Q4 Q4 Q4',4],['H32',3],['R7 O7 Y10 X8',6]],qlab:[['Z12 W10',7],['Y13 O9',6]],pstat:[['O4 T3 S5',3],['Y12',6]],poff:[['O6 R4 T4',4],['Y14',6]]});
const line=(w,t,n,s)=>{for(let i=0;i<n;i++)w(t,s?{side:s}:undefined)};
Object.assign(FX,{
 fishgM(b,r,p,w){w('counter',{o:{main:1}});line(w,'gearb',3);w('gondh');w('gondh');p.mid('gearb');w('cooler');w('fcr')},
 cannE(b,r,p,w){const x0=r.x0,z0=r.z0;/* 靠牆放機器，中間留一大塊空地 */for(let i=0;i<8;i++)if(i!=3&&i!=4)p.put('vatf',x0+3+i*5.4,z0+1.8,0);for(let i=0;i<3;i++){p.put('canlf',x0+4+i*4.6,r.z1-2.2,0);p.put('canlf',r.x1-4-i*4.6,r.z1-2.2,0)}for(const z of[6.5,11.5])for(const s of[0,1])p.put('hangf',s?r.x1-3.4:x0+3.4,z0+z,0);for(const[a,c]of[[1.4,4.6],[1.4,14.6],[2.9,14.6]])for(const s of[0,1])p.put('canpl',s?r.x1-a:x0+a,z0+c,0);w('canpl');w('canpl');w('fcr');w('fcr');w('tcrate')},
 cannR(b,r,p,w){w('gsafe');w('pcrate');w('lockera');w('medcab')},cannS(b,r,p,w){line(w,'canpl',3);w('scrate');w('scrate')},cannY(b,r,p,w){line(w,'locker',4);w('bench');w('vend');w('mapt')},
 prisQ(b,r,p,w){w('bunk');w('toilet');w('prlk')},prisH(b,r,p,w){w('bench');w('bench')},prisR(b,r,p,w){w('gsafe');w('gsafe');w('lockera');w('grack')},prisY(b,r,p,w){w('counter',{o:{main:1}});w('bench');w('bench');line(w,'prlk',3);w('vend')},
 qlabY(b,r,p,w){line(w,'gurney',4);w('medcab');w('medcab');w('bench')},
 pstatY(b,r,p,w){w('tell',{o:{main:1}});w('tickm');p.mid('seatr');w('vend');w('mapt')},
 poffY(b,r,p,w){w('counter',{o:{main:1}});w('desk2');w('desk2');w('books');w('mapt');w('vend')},
});

// ---- 街廓
let hn=0;const id=()=>'hb'+hn++;
const Pp=(m,x,z,r=0,o={})=>prop(m,x,z,r,{k:1,...o});
const free=(x,z,m=.8)=>!Gd.blocked(x,z)&&!Gd.blocked(x+m,z)&&!Gd.blocked(x-m,z)&&!Gd.blocked(x,z+m)&&!Gd.blocked(x,z-m)&&!inB(x,z,m)&&!onRoad(x,z);
const scat=(L_,n,x0,z0,x1,z1,o={})=>{for(let i=0,k=0;i<n*8&&k<n;i++){const x=rr(x0,x1),z=rr(z0,z1);if(!free(x,z,o.m||1)||inAr(x,z,1))continue;Pp(pick(L_),x,z,o.r??rnd()*6.28,o.o);k++}};
const yf=(t,x,z,r=0)=>addFur(0,t,x,z,r,{yard:1});
const LF=[['fishg','大副漁具行','#2f5a8a'],['noodle','阿嬤海產店','#a8322a'],['conv','港邊雜貨','#3a7a4a'],['hard','船具五金','#b5642a'],['pharm','霧港藥局','#3a6f8f'],['drink','碼頭冰店','#c85a7a'],['bfast','討海人早餐','#c8902a'],['moto','港都機車','#8a2f22'],['cloth','雨衣雨鞋','#4a6a5a'],['fishg','老船長釣具','#1f4a5a'],['noodle','深海熱炒','#7a1f1f'],['toy','貝殼紀念品','#c8702a']];
const B={
 // 漁村：四戶人家，院子裡晾著漁網
 v(X_,Z_,i,j){const m=5.9,x0=X_+m,z0=Z_+m,x1=X_+P-m,z1=Z_+P-m,cx=X_+32,cz=Z_+32,so=roadH(i,j+1),no=roadH(i,j),ea=roadV(i+1,j),we=roadV(i,j);const lot=(a,b,c,d)=>{const o=[];if(d>z1-1&&so)o.push(0);if(b<z0+1&&no)o.push(2);if(!o.length){if(c>x1-1&&ea)o.push(1);if(a<x0+1&&we)o.push(3)}return lotHouse(a,b,c,d,o.length?o[0]:0)};
  lot(x0,z0,cx-1,cz-1);lot(cx+1,z0,x1,cz-1);lot(x0,cz+1,cx-1,z1);if((i+j)%2)lot(cx+1,cz+1,x1,z1);else{pad('ground',cx+13,cz+13,24,24,{uv:5,c:0xb0a890});Pp(pick(['p_fbo1','p_fbo2','p_fbo3']),cx+13,cz+12,H_+rr(-.2,.2),{see:true,pad:.9});for(const[a,b,r]of[[4,5,H_],[4,11,H_],[22,8,H_]])Pp('p_net',cx+a,cz+b,r);yf('gearb',cx+8,cz+21,PI);yf('fcr',cx+19,cz+20,.2)}
  scat(['p_net','p_trap','p_trap','pb_buoy','p_fcra'],7,x0+1,z0+1,x1-1,z1-1,{o:{pad:.9}});lampS(X_+32,Z_+6.4,0)},
 // 港口老街：兩排店面
 m(X_,Z_,i,j){const k=(i*2+j)%3,ws=[[7,6,8,6,7,-2,6,6],[6,8,7,-2,6,7,6,6],[8,6,6,-2,7,8,6,7]][k],L1=[],L2=[];ws.forEach((w,q)=>{L1.push(LF[(q+k*5)%LF.length]);L2.push(LF[(q*5+k*3+2)%LF.length])});shopRow(X_+7,Z_+54,0,ws,{L:L1,id,up:pick([1,2,2])});shopRow(X_+7,Z_+10,2,[...ws].reverse(),{L:L2,id,up:pick([1,2])});pad('concrete',X_+32,Z_+56.2,52,4,{uv:2});pad('concrete',X_+32,Z_+7.8,52,4,{uv:2});bigPad('asphalt',X_+8,Z_+24,X_+56,Z_+40,{uv:5,y:.009});for(let q=0;q<5;q++){yf('ftabl',X_+13+q*9,Z_+28,0);for(const s of[-1,1])yf('stoolr',X_+13+q*9+s*.8,Z_+28,-s*H_)}for(let q=0;q<4;q++)yf(q%2?'fcr':'fcart',X_+12+q*12,Z_+36,q%2?.2:PI);for(let q=0;q<9;q++)Pp('p_flag',X_+10+q*5.5,Z_+32,rr(-.5,.5),{pad:.1});lampS(X_+20,Z_+32);lampS(X_+46,Z_+32,PI);if(i==24&&j==3)zone('hold','港口老街',X_+32,Z_+32)},
 // 終點站：鐵軌從隧道出來
 t(X_,Z_){bigPad('ground',X_+3,Z_+6,X_+58,Z_+58,{uv:6,c:0x9a9484,y:.008});for(let x=X_+10;x<X_+52;x+=8)Pp('track',x,Z_+32,0,{col:false});Pp('rbuf',X_+54.5,Z_+32,PI);Pp('p_tunn',X_+6,Z_+32,H_,{col:false});for(const s of[-1,1])Gd.solid(X_+6,Z_+32+s*5.6,1,2,{see:true});Gd.solid(X_+4.6,Z_+32,.6,4,{see:true});for(let q=0;q<4;q++)Pp('platf',X_+20+q*8,Z_+26.3,0,{see:false});for(let q=0;q<3;q++)Pp('pcano',X_+24+q*8,Z_+26.6,0,{col:false});for(let q=0;q<3;q++)Gd.solid(X_+21.4+q*8,Z_+26,.15,.15);
  const b=building('pstat',X_+34,Z_+17,0,{id:id(),kind:'public',shop:'pstat',name:'霧港車站',ext:'wood',col:0xc8b090,rcol:0x4a5a62,trim:'#e4e0d4',h:3,sign:{t:'霧港車站',c:'#2f4a5a'}});pad('concrete',X_+34,Z_+23.4,36,3.4,{uv:2});Pp('contr',X_+20,Z_+46,.1,{see:true});Pp('traine',X_+38,Z_+44,.03,{see:true});scat(['pallet2','barrel','spool','woodc','cinder'],8,X_+10,Z_+38,X_+56,Z_+56);for(let q=0;q<9;q++)tree(pick(['pine1','pine2']),X_+rr(4,12),q%2?Z_+rr(8,24):Z_+rr(40,57),rr(.8,1.2));lampS(X_+24,Z_+22.6);lampS(X_+44,Z_+22.6);zone('hst','霧港車站',b.cx,b.cz)},
 // 碼頭：貨輪、起重機、貨櫃場
 D(X_,Z_){bigPad('concrete',X_-4,Z_-8,X_+70.8,Z_+200.6,{uv:5,c:0xa09c90,y:.006});const E=X_+71;for(let z=Z_-8;z<Z_+202;z+=4)Pp('p_quay',E-.4,z,H_,{col:false,sea:1});for(let x=E-3;x>X_+6;x-=4){Pp('p_quay',x,Z_-9.4,PI,{col:false,sea:1});Pp('p_quay',x,Z_+202.4,0,{col:false,sea:1})}for(let z=Z_;z<Z_+196;z+=12)Pp('p_boll',E-1.6,z,0,{sea:1});
  for(let z=Z_+4;z<Z_+190;z+=9)pad('line',X_+60,z,.25,4,{uv:9,c:0xe8c23a,y:.02});
  // 貨櫃：三排，中間留走道
  for(const[a,c,r,m]of[[12,34,0,'contr'],[18.4,34,0,'contg'],[12,38,0,'contg'],[12,34,.04,'!'],[27,30,H_,'contr'],[12,58,0,'contg'],[18.4,58,0,'contr'],[12,62,0,'contr'],[9,78,H_,'contg'],[9,100,H_,'contr'],[12.4,100,H_,'contg'],[12,122,0,'contr'],[18.4,122,0,'contg'],[12,126,0,'contg'],[18.4,126,0,'contr'],[27,134,H_,'contg'],[12,142,0,'contr']]){if(m=='!')Pp('contg',X_+a+3,Z_+c+2,r,{y:2.6});else Pp(m,X_+a,Z_+c,r,{see:true})}
  building('poff',X_+22,Z_+13,0,{id:id(),kind:'public',shop:'poff',name:'港務局',ext:'concrete',col:0xc8ccd0,roof:'flat',rcol:0x8a8880,trim:'#2f5a8a',h:3.3,up:2,st:2,sign:{t:'霧港港務局',c:'#1f4a6a'},fd:[[7,2,'door',{m:'sdoor',n:'大門',glassd:true}],[3,2.5,'win',{shopf:true}],[11,2.5,'win',{shopf:true}]]});
  building('ware',X_+27,Z_+171,2,{id:id(),kind:'public',name:'碼頭倉庫',ext:'corr',roof:'flat',rcol:0x6a7072,trim:'#5a5f62',h:3.8,sign:{t:'三號倉庫',c:'#4a5a5e'}});
  Pp('forkl',X_+31,Z_+66,.7);Pp('forkl',X_+26,Z_+116,2.4);car(X_+30,Z_+48,.2,['truck','flat']);car(X_+34,Z_+140,1.4,['deliv','truck']);for(const[a,c]of[[24,72],[24,80],[23,104],[33,60],[46,58],[48,128],[36,134]])Pp(pick(['pallet2','p_fcra','p_trap','spool']),X_+a,Z_+c,rnd()*6);for(const[a,c,r]of[[14.4,41,0],[21,65,0],[14,119,PI],[30,57,.1]])yf('scrate',X_+a,Z_+c,r);yf('pcrate',X_+16,Z_+81,H_);yf('gearb',X_+22,Z_+96,H_);yf('fcr',X_+52,Z_+40,0);yf('fcr',X_+54,Z_+42,.4);yf('fcr',X_+50,Z_+146,.2);yf('lockera',X_+7.6,Z_+88,H_);
  for(const z of[30,58,128,152])lampS(X_+36,Z_+z,z%4?0:PI);for(const z of[74,110])Pp('x_flood',X_+20,Z_+z,H_,{pad:.12});for(let z=Z_+40;z<Z_+150;z+=22)TN.lamps.push({x:X_+56,y:6,z,i:26,r:15,c:0xffe0a8,st:1});zone('dock','霧港碼頭',X_+40,Z_+92)},
 // 罐頭工廠
 X(X_,Z_){const b=building('cann',X_+64,Z_+30,0,{id:id(),kind:'public',shop:'cann',name:'海安罐頭廠',ext:'corr',col:0xd0c4b0,roof:'flat',rcol:0x6a7072,trim:'#8a2f22',h:4.6,up:1,st:0,nb:0,sign:{t:'海安罐頭廠',c:'#8a2f22'},fd:[[30,3,'door',{m:'gdoor',n:'鐵捲門',gar:1}],[34.5,1,'door',{m:'doorg',n:'側門'}]],bd:[[8,3,'gap',{}],[34,2,'door',{m:'doorg',n:'後門'}]]});bigPad('concrete',X_+7,Z_+6,X_+121,Z_+58,{uv:4,c:0xa49e90,y:.008});for(const x of[14,22])Pp('x_tank',X_+x,Z_+16,rnd()*6,{see:true,pad:.88,s:.9});Pp('x_chim',X_+113,Z_+14,0,{see:true,pad:.86,s:.8});for(const[a,c]of[[16,34],[20,38],[108,34],[113,40],[104,50]])Pp(pick(['p_canp','pallet2','woodc','p_fcra']),X_+a,Z_+c,rnd()*6);yf('canpl',X_+24,Z_+48,0);yf('canpl',X_+100,Z_+47,H_);yf('fcr',X_+30,Z_+50,.2);yf('fcr',X_+34,Z_+49,.4);yf('dump',X_+116,Z_+30,-H_);car(X_+18,Z_+52,H_,['deliv','truck']);car(X_+92,Z_+53,H_,['van','deliv']);fenceLine(X_+6,Z_+58.6,X_+122,Z_+58.6,[[X_+62,12],[X_+28,7]],'chainl');lampS(X_+44,Z_+52);lampS(X_+84,Z_+52);zone('cann','海安罐頭廠',b.cx,b.cz)},
 // 監獄：高牆、四座哨塔，操場在前面
 p(X_,Z_){const x0=X_+10,x1=X_+118,z0=Z_+8,z1=Z_+118,gx=X_+64;bigPad('concrete',x0,z0,x1,z1,{uv:5,c:0x98948a,y:.008});bigPad('asphalt',X_+44,Z_+62,X_+84,Z_+108,{uv:6,y:.012});const wl=(x,z,r)=>Pp('p_pwal',x,z,r,{see:true,pad:1});for(let x=x0+2;x<x1;x+=4){if(Math.abs(x-gx)>4)wl(x,z1,0);wl(x,z0,0)}for(let z=z0+2;z<z1;z+=4){wl(x0,z,H_);wl(x1,z,H_)}
  for(const[a,c]of[[x0+4,z0+4],[x1-4,z0+4],[x0+4,z1-4],[x1-4,z1-4]])Pp('p_ptow',a,c,c>Z_+60?PI:0,{pad:.8});for(const s of[-1,1])Pp('p_bars',gx+s*5.4,z1-.1,0,{see:false});pad('asphalt',gx,Z_+122,7,12,{uv:5});
  const b=building('pris',X_+64,Z_+33,0,{id:id(),kind:'public',shop:'pris',name:'霧港監獄',ext:'concrete',col:0xb8b4a8,roof:'flat',rcol:0x7a7870,trim:'#5a5f62',h:3.6,up:2,st:0,inn:0xb8c0b8,sign:{t:'霧港監獄',c:'#2a2f36'},fd:[[19,2,'door',{m:'doorg',n:'鐵門',steel:1}]],bd:[[30,1,'door',{m:'doorg',n:'後門',steel:1}]]});
  for(const s of[-1,1])Pp('hoop',gx+s*17.6,Z_+84,s>0?-H_:H_,{pad:.3});for(const[a,c]of[[24,70],[24,96],[104,70],[104,96]])yf('bench',X_+a,Z_+c,a<60?H_:-H_);for(const[a,c]of[[20,60],[108,60],[20,112],[108,112]])Pp('x_flood',X_+a,Z_+c,0,{pad:.12});for(const[a,c]of[[36,58],[92,58],[64,58]])TN.lamps.push({x:X_+a,y:6,z:Z_+c+6,i:30,r:17,c:0xf0f4e6,st:1});yf('lockera',X_+18,Z_+30,H_);yf('scrate',X_+110,Z_+34,-H_);yf('scrate',X_+110,Z_+38,-H_);yf('acrate',X_+18,Z_+36,H_);scat(['barrier','tb1','sandbags','cone','trash1'],9,x0+6,Z_+56,x1-6,z1-6);car(X_+52,Z_+114,H_+.1,['police','van']);zone('pris','霧港監獄',b.cx,b.cz)},
 // 隔離站：帳篷、化驗室，長滿菌類
 q(X_,Z_){const x0=X_+6,x1=X_+58,z0=Z_+6,z1=Z_+122;fenceLine(x1,z0,x1,z1,[[Z_+64,7]],'chainl');fenceLine(x0,z0,x0,z1,[],'chainl');fenceLine(x0,z0,x1,z0,[],'chainl');fenceLine(x0,z1,x1,z1,[],'chainl');bigPad('ground',x0+1,z0+1,x1-1,z1-1,{uv:6,c:0x8f8a6c,y:.008});const b=building('qlab',X_+32,Z_+22,0,{id:id(),kind:'public',shop:'qlab',name:'隔離站化驗室',ext:'plaster',col:0xd8dedc,roof:'flat',trim:'#c8a020',h:3.2,inn:0xd8e4e0,sign:{t:'第七隔離站',c:'#a87a10'}});for(const[a,c,r]of[[14,48,0],[50,49,0],[14,112,0],[50,111,0]])Pp('p_dome',X_+a,Z_+c,r,{see:true,pad:.94});for(const[a,c]of[[20,70],[46,72],[13,86],[51,86],[22,103],[42,104],[32,60]])yf('fungf',X_+a,Z_+c,rnd()*6);scat(['p_podc','p_podc','x_drumy','tb1','gurney','p_podc'].filter(k=>A.size[k]),14,x0+2,Z_+36,x1-2,z1-2,{o:{pad:.9}});yf('medcab',X_+22,Z_+44,0);yf('medcab',X_+42,Z_+44,0);yf('acrate',X_+22,Z_+108,PI);yf('tcrate',X_+42,Z_+109,PI);for(const[a,c]of[[24,58],[42,58],[14,80],[50,98]])TN.lamps.push({x:X_+a,y:4,z:Z_+c,i:22,r:13,c:0xb8ff8a,st:1});zone('quar','第七隔離站',X_+32,Z_+70)},
 // 樂園
 A(X_,Z_){bigPad('paving',X_+6,Z_+6,X_+122,Z_+118,{uv:3,c:0xb8a890,y:.008});Pp('p_gate2',X_+64,Z_+9,PI,{col:false});for(const s of[-1,1])Gd.solid(X_+64+s*4.6,Z_+9,.8,.8,{see:true});for(let q=0;q<4;q++)for(const s of[-1,1])yf('prizb',X_+(s>0?72:52),Z_+18+q*6,-s*H_);for(const[a,c]of[[56,44],[72,44],[62,60],[66,72]]){yf('ftabl',X_+a,Z_+c,0);yf('stoolr',X_+a+.8,Z_+c,-H_);yf('stoolr',X_+a-.8,Z_+c,H_)}for(const[a,c]of[[58,50],[70,50],[58,66]])yf('bench',X_+a,Z_+c,0);yf('fcart',X_+48,Z_+44,0);yf('fcart2',X_+56,Z_+80,0);yf('claw',X_+76.4,Z_+14,0);yf('claw',X_+78,Z_+14,0);
  for(const[a,c]of[[58,14],[70,14],[52,58],[62,86],[92,84],[30,54]])lampS(X_+a,Z_+c,0);for(let k=0;k<7;k++)TN.props.push(...[0,1,2,3,4].map(q=>({i:TN.props.length+q,m:'lantr',x:X_+55+q*4.4,z:Z_+16+k*8,r:rnd()*6,s:.8,y:3.9,tint:null,k:1})));scat(['trash1','bags','cone','barrel','tb1'],12,X_+8,Z_+10,X_+118,Z_+82);for(let q=0;q<7;q++)tree(pick(['tree1','tree2']),X_+9+(q%2)*2,Z_+10+q*10,.8);fenceLine(X_+7,Z_+7,X_+58,Z_+7,[],'fence');fenceLine(X_+70,Z_+7,X_+121,Z_+7,[],'fence');zone('park3','歡樂霧港樂園',X_+64,Z_+44)},
 // 沙灘
 b(X_,Z_){for(const[a,c]of[[10,30],[18,36],[27,30],[37,37],[46,31]])Pp('p_umbr',X_+a,Z_+c,rr(-.4,.4),{pad:.12});Pp('p_lifg',X_+31,Z_+24,PI,{pad:.8});Pp('p_wrek',X_+14,Z_+44,.5,{pad:.85});yf('fcart2',X_+42,Z_+15,0);for(let q=0;q<3;q++){yf('ftabl',X_+16+q*8,Z_+15,0);yf('stoolr',X_+16.8+q*8,Z_+15,-H_)}yf('gearb',X_+50,Z_+18,0);yf('fcr',X_+8,Z_+40,.4);scat(['log','trash2','bottle2','pb_buoy'],9,X_+5,Z_+18,X_+58,Z_+42,{o:{col:false}});lampS(X_+12,Z_+9,0);lampS(X_+50,Z_+9,0);zone('beach','月牙灣',X_+32,Z_+30)},
 // 燈塔岬
 s(X_,Z_){for(let k=0;k<9;k++){const t=k/8;pad('dirt',X_-22+t*42,Z_+16+t*14,5.6,3.6,{uv:3})}const b=building('e',X_+7,Z_+30,1,{id:id(),name:'守燈人小屋',ext:'plaster',col:0xe8e4da,rcol:0x8a2f26});Gd.solid(1715,478,2.7,2.7,{see:true});for(const[a,c]of[[1722,488],[1724,470],[1716,492],[1704,500],[1690,498],[1726,478]])Pp('p_tetr',a,c,rnd()*6,{pad:.8,sea:1});scat(['rock1','rock2','mrock3','barrel','p_trap'],9,X_+4,Z_+8,X_+58,Z_+56,{});yf('gearb',X_+17,Z_+38,H_);yf('fcr',X_+18,Z_+21,0);zone('lite','霧港燈塔',1712,478)}};

// ---- 產生
export let SP=null;G.hooks.arena=(x,z)=>inAr(x,z,-1);
export function gen(){openPort();hn=0;TN.tcar=null;for(let j=0;j<GZ;j++)for(let i=PXI;i<PXE;i++){const t=typ(i,j);if(t=='~')continue;/* 合在一起的大塊只做一次 */if('pqXAD'.includes(t)&&(typ(i-1,j)==t||j>0&&typ(i,j-1)==t))continue;if(B[t]){seed(i*7919+j*104729+42042);B[t](i*P,j*P,i,j)}else block(i,j)}
 for(const b of TN.blds.slice(RG.b))if(b.kind=='shop'&&!b.fur.some(f=>f.main||f.t=='counter')){const f=b.fur.find(f=>f.c);if(f)f.main=1}
 // 海邊的消波塊、停著的漁船
 seed(4242);for(const[x,z]of[[1680,330],[1690,336],[1682,120],[1679,112],[1680,424],[1682,440],[1640,512],[1624,514]])prop('p_tetr',x,z,rnd()*6,{k:1,pad:.8,sea:1});
 for(const[m,x,z,r]of[['p_fbo2',1692,345,.3],['p_fbo1',1700,358,-.2],['p_fbo3',1688,372,.1],['p_fbo1',1692,400,.5],['p_fbo2',1744,330,1.2],['p_fbo3',1740,126,1.5],['p_fbo1',1650,530,.2],['pb_buoy',1696,430,0],['pb_buoy',1720,440,0],['pb_buoy',1752,300,0],['pb_buoy',1748,150,0]])prop(m,x,z,r,{k:1,sea:1,y:-.28,col:false});
 streets();dress();layers(RG.pd);seed(6161);for(let n=0;n<150;n++){const u=rnd(),s=n%3;TN.trees.push({t:pick(['pine1','pine2','pine1','tree2']),x:s?PX0-rr(1,24):PX0+u*250,z:s?-20+u*(H+40):-rr(1,20),r:rnd()*6,s:rr(.9,1.35)})}decor();
 Aq.site(bigPad,Pp);
 // 頭目的場地清乾淨
 for(const p of TN.props.slice(RG.p))if(!p.hid&&!p.y&&inAr(p.x,p.z)&&!/p_quay|track|p_ring/.test(p.m)){p.hid=1;const c=p.c||p.soft;if(c){Gd.unsolid(c);p.soft=null;p.c=null}}for(let i=TN.trees.length-1;i>=0;i--){const t=TN.trees[i];if(t.x>PX0&&inAr(t.x,t.z)){if(t.c)Gd.unsolid(t.c);TN.trees.splice(i,1)}}for(const f of[...TN.fur.values()])if(f.yard&&f.x>PX0&&inAr(f.x,f.z)){if(f.c)Gd.unsolid(f.c);TN.fur.delete(f.id);f.b.fur.splice(f.b.fur.indexOf(f),1)}for(let i=TN.cars.length-1;i>=RG.c;i--)if(inAr(TN.cars[i].x,TN.cars[i].z,3))TN.cars.splice(i,1);
 // 馬戲團的矮牆
 for(let i=0;i<28;i++){const a=i/28*2*PI;if(Math.abs(sn(a/2))<.15)continue;Gd.solid(1560-sn(a)*14.6,440-cs(a)*14.6,.9+Math.abs(cs(a))*.8,.9+Math.abs(sn(a))*.8,{})}
 // 摩天輪、旋轉木馬、雲霄飛車
 Gd.solid(1580,494,6,2.6,{});Gd.solid(1500,420,4.2,4.2,{});for(let i=0;i<21;i++){const t=i/21*2*PI,x=17*cs(t)+3*cs(2*t),z=7.6*sn(t);Gd.solid(1498+x,488+z,.7,.7,{})}for(const[x,z]of CR)for(const a of[-1,1])for(const b of[-1,1])Gd.solid(x+a*4.6,z+b*3.6,.8,.6,{});
 Wt.genSea();tidy();/* 兩塊地中間隔開 */Gd.solid(W+.5,H/2,.5,H/2,{edge:1});Gd.solid(PX0-.5,H/2,.5,H/2,{edge:1});
 for(const s of TN.sts.values())if(inPort(s.x0+1))s.port=1;TN.all=[...TN.blds,...TN.sts.values(),...(TN.bms||[])];place()}
// 起重機的位置
const CR=[[1717,166],[1717,276]];
// 軌道車停的地方：小鎮這頭在車站第二股鐵軌，霧港那頭在月台旁邊
function place(){const b=TN.blds.find(b=>b.st9),X_=b.st9[0]-30,Z_=b.st9[1]-26;let x=X_+53.5;const z=Z_+37;for(let k=0;k<9;k++){if(!Gd.blocked(x,z)&&!Gd.blocked(x-1.5,z)&&!Gd.blocked(x+1.5,z)&&!Gd.blocked(x,z+2)&&!Gd.blocked(x-1,z+2))break;x-=2.5}SP=[{x,z,ax:x,az:z+2,n:'小鎮'},{x:PX0+44,z:288,ax:PX0+44,az:290.2,n:'霧港'}];TN.tcar=SP;for(const s of SP)s.c=Gd.solid(s.x,s.z,1.65,.85,{});TN.zones.push({k:'rcar',n:'軌道車',x,z,w:1})}

// ---- 看得很遠的東西：燈塔、起重機、貨輪、摩天輪。不管近處的街區有沒有載入都看得到
let R=null,wheel=null,cab=[],caro=null,beam=null,rcs=[],bT=0,spin=0;
const put=(m,x,z,r=0,y=0)=>{const o=mesh(m);o.userData.m0=o.material;o.position.set(x,y,z);o.rotation.y=r;o.castShadow=o.receiveShadow=true;o.userData.sh=1;R.add(o);return o};
export function start(){R=new T.Group();cab=[];rcs=[];if(!SP)return;put('p_light',1715,478,-H_);const s=put('p_ship',1742.6,212,H_,-.2);s.rotation.z=.02;s.rotation.x=.012;for(const[x,z]of CR)put('p_crane',x,z,0);put('p_ferb',1580,494,0);wheel=put('p_ferw',1580,494,0,11.6);for(let i=0;i<12;i++)cab.push(put('p_ferc',1580,494,0));caro=put('p_caro',1500,420,0);put('p_coas',1498,488,0);put('p_ring',1560,440,PI);
 const gm=new T.CylinderGeometry(.5,5.5,58,14,1,true);gm.translate(0,-29,0);gm.rotateX(-H_);beam=new T.Group();for(const a of[0,PI]){const m=new T.Mesh(gm,new T.MeshBasicMaterial({color:0xffe9b0,transparent:true,opacity:.07,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,fog:false}));m.rotation.y=a;m.userData.sh=1;beam.add(m)}beam.position.set(1715,15.2,478);beam.visible=false;R.add(beam);R.visible=false;X.scene.add(R);
 for(const q of SP){const o=mesh('p_rcar');o.position.set(q.x,.12,q.z);o.castShadow=o.receiveShadow=true;o.userData.sh=1;X.scene.add(o);rcs.push(o)}}

// ---- 坐軌道車
const fixed=()=>!!G.S.flags.rail,NEED={parts:3,metal:3};
let mv=0;
export function go(k){const P_=G.P,S=G.S,q=SP[k];if(mv||!q)return;mv=1;P_.halt?.();P_.stand();G.ui.fade(true,k?'軌道車開進隧道……':'軌道車往小鎮開……');sfx('engine',.8,.8);for(let i=0;i<6;i++)setTimeout(()=>{sfx('metal3',.3,.7+i%2*.15);sfx('crank',.12,.7)},380+i*230);setTimeout(()=>{mv=0;if(G.S!==S||P_!==G.P||P_.dead){G.ui.fade(false);return}
  P_.x=q.ax;P_.z=q.az;P_.vx=P_.vz=0;/* 沿著月台看，鏡頭才不會在車子裡 */P_.ry=PI/2;if(X.tp){X.az=P_.ry+PI;X.pi=.22;Cm.snap()}P_.inv=Math.max(P_.inv,2);/* 剛下車旁邊不要有殭屍 */if(G.auth)for(let i=G.Z.length-1;i>=0;i--){const z=G.Z[i];if(!z.t.bid&&Math.hypot(z.x-q.ax,z.z-q.az)<12){z.remove();G.Z.splice(i,1)}}Sw.relayer();if(k)arrive();else G.ui.banner('回到小鎮','軌道車停在前夜車站',false,2200);G.navT=0;g.tickMin(18);g.save();setTimeout(()=>G.ui.fade(false),160)},1900)}
function arrive(){const S=G.S;if(!S.flags.pt1){S.flags.pt1=1;S.log.push([Math.max(0,S.day),'坐軌道車到了霧港。燈塔還亮著，碼頭停著一艘大船。這裡有六個很大的傢伙，各佔一個地方。']);G.ui.banner('霧港','漁村、碼頭、工廠、監獄、樂園……每個地方都有主人',false,5200)}else G.ui.banner('霧港','軌道車在月台旁邊等你',false,2400);if(G.auth)fill(true)}
const why=()=>{const S=G.S,P_=G.P;return!g.live()?'現在還不用離開小鎮':S.ld?'牽著動物上不去':S.rd?'騎著馬上不去':S.zl?'拖著殭屍上不去':G.carry?'手上搬著東西':G.atk?'屍群正追過來，先撐過去':null};
export function acts(add){if(!SP||G.un||G.P.car)return;const P_=G.P,S=G.S;for(let k=0;k<2;k++){const q=SP[k],dx=Math.max(0,Math.abs(P_.x-q.x)-1.6),dz=Math.max(0,Math.abs(P_.z-q.z)-.85),d=Math.hypot(dx,dz);if(d>1.6)continue;const x=clamp(P_.x,q.x-1.4,q.x+1.4);add(d*.4,x,q.z,-.2,()=>{const A_=[];if(k==0&&!fixed())A_.push({n:'修好軌道車',do:()=>g.busy(4,'修軌道車',()=>{if(!O.can(NEED))return;O.pay(NEED);S.flags.rail=1;sfx('ok2',.8);say('發得動了。加一桶汽油就能開去霧港');S.log.push([Math.max(0,S.day),'修好了前夜車站的軌道巡檢車。加一桶汽油就能開到霧港。']);G.ui.hud()},{anim:'Fixing_Kneeling'}),off:why()||(O.can(NEED)?null:`要 ${Object.entries(NEED).map(([i,n])=>`${ITEMS[i].n} ${n}`).join('、')}`)});
   else if(k==0)A_.push({n:'開往霧港（用一桶汽油）',do:()=>{if(!O.has('fuel'))return;O.pay({fuel:1});O.give('jerry');go(1)},off:why()||(O.has('fuel')?null:'要一桶汽油。加油站可以裝')});else A_.push({n:'開回小鎮',do:()=>go(0),off:why()});return{x,z:q.z,y:1.3,n:'軌道巡檢車',acts:A_}})}}

// ---- 霧港的殭屍：第一次到的時候放好，之後每天補
const POP=[70,105,140,40];
function fill(){const S=G.S;const n=Math.round(POP[S.diff]*(1+late()*.03)*(S.flags.root?.6:1));let have=0;for(const m of G.mz)if(m.x>PX0-1)have++;for(const z of G.Z)if(!z.dead&&z.x>PX0-1)have++;if(S.flags.ptd===S.day&&have>n*.3||have>n*.75)return;S.flags.ptd=S.day;L.portPop(n-have)}
// ---- 每一格
let fT=0,wT=2,nT=0;
export function tick(dt){if(!R||!SP)return;const P_=G.P,S=G.S,on=inPort(P_.x);if(R.visible!==on){R.visible=on;X.shd?.(1)}const rf=fixed();for(let k=0;k<rcs.length;k++){const v=Math.abs(P_.x-SP[k].x)<120&&!G.un;if(rcs[k].visible!==v)rcs[k].visible=v}
 if(G.auth&&(fT-=dt)<0){fT=4;if(g.live()&&people().some(p=>inPort(p.x)))fill()}
 // 收音機：第二天之後告訴你有這個地方
 if(G.auth&&g.live()&&S.day>=2&&!S.flags.pnews){S.flags.pnews=1;const t='收音機裡有個很小的聲音：「這裡是霧港……鐵路還通。前夜車站的第二股鐵軌上有一輛巡檢車，修好它就能過來。碼頭的倉庫還是滿的……小心，每個地方都有主人。」';S.log.push([S.day,t]);g.wsay('收音機：「這裡是霧港……鐵路還通。」（看任務日誌）')}
 if(!on)return;/* 俯視的時候，九公尺以上的切掉，才不會擋住鏡頭 */if(R.tp!==!!X.tp){R.tp=!!X.tp;for(const o of R.children)if(o.userData.m0)o.material=X.tp?o.userData.m0:cutProp()}spin+=dt*.05;wheel.rotation.z=spin;for(let i=0;i<12;i++){const a=spin+i/12*2*PI;cab[i].position.set(1580+cs(a)*10,11.6+sn(a)*10,494)}caro.rotation.y+=dt*.12;
 const nt=G.nt>.3;if(beam.visible!==nt)beam.visible=nt;if(nt)beam.rotation.y+=dt*.42;
 // 海浪聲：離海越近越大聲
 if((wT-=dt)<0){wT=rn(5,9);const d=-Wt.sd(Wt.SEA,P_.x,P_.z);if(d<34)sfx('plash',.16*(1-d/34)+.02,rn(.45,.6))}}
