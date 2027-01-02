// 首領：四個地方各有一隻小首領，地圖南邊的第九煉油廠有一隻大的。每一隻的打法都不一樣
import {A,T,U,prop as mesh} from './assets.js';
import {X,fx,puff} from './gfx.js';
import {G,Zombie,rn,pick,clamp,angd,blast,burn,people,nearP,minD,eqv,eqh,gain,lvl,shm} from './actors.js';
import {pick as tpick,TN,Gd,seed,rr,prop,pad,addFur,FZ,flAt} from './town.js';
import {ZT,ITEMS,WEAPONS,OUTBREAK} from './data.js';
import {bldAt} from './stream.js';
import {sfx,music,loop} from './sfx.js';
import * as O from './ops.js';
import * as L from './life.js';
import * as g from './game.js';
import * as Ec from './echo.js';
const PI=Math.PI,H=PI/2;
// 出現的地方。plan 哪一種建築 lead 線索 day 第幾天開始
export const DEF=[{id:'doc',plan:'hosp',day:3,re:7,w:'鎮立醫院',tip:'會丟毒氣罐。戴防毒面具，或別站在綠煙裡',t2:'一次丟三罐，還會射一整排針筒。站在兩條紅線中間'},{id:'cap',plan:'police',day:3,re:7,w:'警察局',tip:'正面有盾，子彈打不穿。引牠衝去撞牆，再打背後',t2:'會連衝兩次。砸地後有一圈震波往外跑，往外退'},{id:'que',plan:'church',day:4,re:7,w:'教堂',tip:'尖叫會叫來一群殭屍。先清小的，叫之前打斷牠',t2:'一次尖叫兩聲，第二聲比較大，叫來的也更多'},{id:'hun',plan:'ware',day:1,hr:2,re:7,w:'建材倉庫',tip:'倉庫的兩隻要在三分鐘內一起打倒，不然倒下的那隻會站起來。躲在暗處，跳很遠。看到地上的紅圈就閃開，落地時會停一下',t2:'連跳三次才停。被抓到會流血'},{id:'col',day:1,re:12,w:'第九煉油廠',big:1,tip:'傷口在背後。引牠衝去撞牆，或引到紅油桶旁邊開槍',t2:'砸地會有震波，血更少時還會發狂'},
 // 4.4 建材倉庫第二隻、廢棄軍營、前夜高中、前夜機場。hr：屍變開始後幾小時出現。of：相對於建築中心站在哪裡
 {id:'bld',plan:'ware',of:[7,17],day:1,hr:2,re:7,w:'建材倉庫',tip:'大錘砸下來前會舉很久，那時候往後退。鐵球甩一圈會打到旁邊所有人',t2:'每次砸地都有震波，還會連砸三下。看準空隙再靠近'},{id:'cmd',plan:'hangar',of:[13,20],day:1,hr:3,re:7,w:'廢棄軍營',tip:'地上的紅線是機槍的彈道，站到線外面。火箭彈落點會先畫圈',t2:'會呼叫砲擊，圈圈一個接一個追著你。一直跑，不要停'},{id:'pe',plan:'hsch',of:[-9,26],day:3,re:7,w:'前夜高中',tip:'吹哨子會叫學生過來。衝刺前地上會畫線，往旁邊閃，撞到東西牠會暈',t2:'會來回衝三趟，每一趟都會重新瞄準你'},{id:'pil',plan:'term',of:[24,-19],day:3,re:7,w:'前夜機場',tip:'揮指揮棒的方向，就是跑道亮起來的方向。離開亮的地方',t2:'兩條跑道會交叉亮起來，行李箱從天上掉下來。站在四個角落'},
 // 4.2 霧港的六隻。at 是待的地方
 {id:'lit',at:[1697,481],day:1,re:9,w:'霧港燈塔',tip:'燈光掃過來之前地上會先亮線。站到兩條線中間',t2:'牠會躲進霧裡換位置，燈光變成八個方向'},{id:'but',at:[1600,347],day:1,re:9,w:'海安罐頭廠',tip:'被鉤子鉤到會被拉過去挨一刀。看到長線就往旁邊閃',t2:'會甩著鏈子轉圈，一圈一圈往外退'},{id:'war',at:[1600,84],day:1,re:9,w:'霧港監獄',tip:'地上的藍線是電。會吹哨子叫囚犯，先清小的',t2:'橫的電完換直的。站在格子中間，不要亂跑'},
 {id:'clo',at:[1560,440],day:1,re:9,w:'樂園的馬戲團',tip:'會變出分身，打一下就消失的是假的',t2:'炸彈會滿場掉。一直跑，不要停'},{id:'spo',at:[1504,150],day:1,re:9,w:'第七隔離站',tip:'走得很慢，但觸手會從你腳下冒出來。一直動，戴防毒面具',t2:'觸手會圍成一圈，然後打中間。從縫隙鑽出去'},{id:'lev',at:[1701,220],day:1,re:12,w:'霧港碼頭',big:1,tip:'海浪一條一條捲進來，浪和浪中間有空隙。背後比較軟',t2:'浪會來兩次，第二次打在第一次的空隙'},
 // 7.0 學校一樓、警局牢房、恆生大樓。fl：在哪一棟的哪一層，要有人在那一層才會出現
 {id:'tea',plan:'school',day:2,re:7,w:'第三小學一樓',tip:'甩教鞭前地上會亮線，粉筆丟得很準。不算強，適合練手',t2:'會連甩三下，粉筆也變多'},
 {id:'pri',fl:['police',-1],day:2,re:7,w:'警察局地下牢房',tip:'空手，但是拳頭一拳接一拳，最後一拳最大力。引牠衝去撞牆會暈。牠不會離開牢房',t2:'拳更快，砸地有三圈震波'},
 {id:'l2',fl:['lab',2],day:1,re:7,w:'恆生大樓二樓',tip:'電擊棒揮過來前地上有藍線。會叫保全，先清小的',t2:'十字電網會轉四十五度再來一次'},
 {id:'l3',fl:['lab',3],day:1,re:7,w:'恆生大樓三樓',tip:'藤蔓從地下鑽出來，看到綠圈就動。被圍住時從缺口鑽出去',t2:'藤蔓會一路追著你，還會噴毒孢子，戴防毒面具'},
 {id:'l4',fl:['lab',4],day:1,re:7,w:'恆生大樓四樓',tip:'一吹口哨就放狗。先把狗打掉，牠自己不難',t2:'一次放四隻，最後一鞭會分成三道'},
 {id:'l5',fl:['lab',5],day:1,re:7,w:'恆生大樓五樓',tip:'被冰到會變慢。看到淺藍色的圈和線就離開',t2:'冰柱來兩輪，第二輪會偏一點'},
 {id:'l6',fl:['lab',6],day:1,re:7,w:'恆生大樓六樓',tip:'整排地板會通電，站在兩條藍線中間',t2:'橫的電完換直的，別急著跑'},
 {id:'l7',fl:['lab',7],day:1,re:7,w:'恆生大樓七樓',tip:'很快，會連續撲三次。牠蹲下來的時候在長傷口，用力打斷牠',t2:'撲得更多次，抓得更快'},
 {id:'l8',fl:['lab',8],day:1,re:7,w:'恆生大樓八樓',tip:'雷射會轉著掃，跟著空隙一起繞。牠會瞬間移動',t2:'八道雷射，多轉一輪'},
 {id:'l9',fl:['lab',9],day:1,re:7,w:'恆生大樓九樓',tip:'引牠衝去撞牆會暈，那時候背後最軟。胸口發亮時站到兩條線中間',t2:'放射兩輪，第二輪打在第一輪的空隙'},
 {id:'l10',fl:['lab',10],day:1,re:7,w:'恆生大樓十樓',tip:'毒液什麼裝備都擋不住。綠扣血、紫變慢、藍沒力、橘手抖、白模糊，地上都有字',t2:'血剩六成：丟得更快、範圍大一點。剩三成：兩種毒混在一起'}];
const by=id=>DEF.find(d=>d.id==id);
// 煉油廠的範圍、大門、王的場地
export const PL={x0:10,x1:186,z0:523,z1:571,gx:152,gz:523,ax:50,az:548};
export const inPl=(x,z)=>x>PL.x0-1&&x<PL.x1+1&&z>PL.z0-1&&z<PL.z1+1;
const st=G.bs_={al:new Map(),hp:{},gas:[],tele:[],brl:[],fly:[],q:[],T:0,mus:0,gate:null};
let places=null,BR=[],GS=[];

// ---- 建廠區。排在所有東西之後產生，原本的編號都不會動
export function gen(){const at=(x,z,m=0)=>x>PL.x0-3-m&&x<PL.x1+3+m&&z>PL.z0-2.2-m&&z<PL.z1+6+m;
 for(let i=TN.trees.length-1;i>=0;i--){const t=TN.trees[i];if(at(t.x,t.z)){if(t.c)Gd.unsolid(t.c);TN.trees.splice(i,1)}}
 for(const p of TN.props)if(!p.hid&&at(p.x,p.z)){p.hid=1;const c=p.c||p.soft;if(c){Gd.unsolid(c);p.soft=null;p.c=null}}
 for(const k of['decals','ruin','grass'])if(TN[k])TN[k]=TN[k].filter(e=>!(e&&at(e.x,e.z)));
 seed(90909);const P=(m,x,z,r=0,o={})=>prop(m,x,z,r,{k:1,...o});const cx=(PL.x0+PL.x1)/2,cz=(PL.z0+PL.z1)/2,w=PL.x1-PL.x0,d=PL.z1-PL.z0;
 pad('concrete',cx,cz,w,d,{uv:4,c:0x8f897d});pad('asphalt',PL.gx,cz-2,9,d-6,{uv:5});pad('asphalt',(PL.ax+PL.gx)/2,PL.az,PL.gx-PL.ax,8,{uv:5});pad('asphalt',PL.gx,519,9,11,{y:.055,uv:5});pad('asphalt',PL.ax,PL.az,44,36,{uv:5});for(const q of[...TN.pads.slice(-5)])if(q.y<.04)q.y=[.0045,.009,.0135,0,.018][TN.pads.slice(-5).indexOf(q)]||q.y;for(let x=70;x<146;x+=6)pad('line',x,PL.az,2.4,.16,{y:.026,uv:9});
 // 圍牆和大門
 const wl=(x,z,r)=>P('x_wall',x,z,r,{see:1,pad:1});for(let x=PL.x0+2;x<PL.x1;x+=4){if(Math.abs(x-PL.gx)>4.9)wl(x,PL.z0,0);wl(x,PL.z1,0)}for(let z=PL.z0+2;z<PL.z1;z+=4){wl(PL.x0,z,H);wl(PL.x1,z,H)}for(const s of[-1,1]){P('x_wallh',PL.gx+s*3.95,PL.z0,0,{see:1,pad:1});P('x_flood',PL.gx+s*4.6,PL.z0+2.6,0,{pad:.12})}
 // 入口：貨櫃、堆高機、辦公室
 P('x_ctrl',172,532,0,{see:1,pad:1});P('contr',178,546,H,{see:1,pad:1});P('contg',178,553.5,H,{see:1,pad:1});P('contr',164,566,0,{see:1,pad:1});P('forkl',160,533,.6);P('x_pile',166.5,538.5,.3);P('x_iron',163,541);P('x_palc',168,545);P('x_palc',171,545.5,.4);
 // 儲油槽區
 for(const[x,z]of[[136,531],[136,562],[125,531],[125,562]])P('x_tank',x,z,rr(0,6),{see:1,pad:.88});P('x_rail',130.5,537,0,{pad:.98});P('x_rail',130.5,556,0,{pad:.98});for(const x of[142.5,118.5])for(const z of[532,561])P('x_pipev',x,z,H,{s:1.1});
 // 蒸餾塔、管架、煙囪
 for(const[x,z]of[[108,530],[100,530],[104,565]])P('x_col',x,z,0,{see:1,pad:.8});P('x_chim',92,566,0,{see:1,pad:.86});P('x_chim',113,566.5,0,{see:1,pad:.86,s:.85});for(const x of[92,98.2,104.4,110.6]){prop('x_rack',x,540,0,{k:1,col:false});for(const s of[-2.9,2.9])for(const u of[-.8,.8])Gd.solid(x+s,540+u,.12,.12)}for(const[x,z,r]of[[88,531.5,0],[114,533,H],[97,558,0],[88,560,H]])P(tpick(['x_mach','x_machf','x_machp']),x,z,r,{see:1});P('x_hop',119,551.5,0,{see:1,pad:.7});P('x_conv',113.5,552,0);P('x_conv',110.5,552,0);P('x_hopr',84,535,0,{see:1});P('x_crane',96,553,.8,{pad:.35});P('x_parts',106,556,1);P('x_robot',102,551.5,0);P('x_panel',90.5,536.5,0);
 // 沿著牆走的管線、一排一排的設備
 for(let x=74;x<140;x+=2.02)prop('x_pipel',x,524.6,0,{k:1,y:1.35,s:.5});for(let x=74;x<140;x+=2.02)if(x%6>1)prop('x_pipel',x,524.5,0,{k:1,y:2.05,s:.42});for(let x=78;x<148;x+=2.02)prop('x_pipel',x,569.6,0,{k:1,y:1.2,s:.55});for(let x=76;x<140;x+=8)P('x_strm',x,524.7,H,{s:.8,pad:.3});for(const[x,z,r]of[[144,526.5,0],[118,526.6,0],[96,526.6,0],[82,526.8,0]])P(tpick(['x_machb','x_machp']),x,z,r,{s:.85,see:1});P('contg',146.4,551.5,H,{see:1,pad:1});P('contr',80,560.5,0,{see:1,pad:1});P('contg',122,569,0,{col:false,y:-9});for(const[x,z]of[[126,540],[131,552.5],[101,545.4],[84,541],[90,553.4],[112,543.2],[171,551],[157,562],[168,560]])P(tpick(['x_drums','x_iron','x_palc','pallet2','woodc','spool']),x,z,rr(0,3));for(let k=0;k<26;k++){const x=rr(PL.x0+4,PL.x1-4),z=rr(PL.z0+3,PL.z1-3);if(Math.abs(z-PL.az)>4.5&&(x<27||x>74)&&!Gd.blocked(x,z)&&!Gd.blocked(x+.6,z)&&!Gd.blocked(x-.6,z)&&!Gd.blocked(x,z+.6)&&!Gd.blocked(x,z-.6))prop(tpick(['trash1','cinder','cone','bags','cbox','x_cog']),x,z,rr(0,6),{k:1,s:tpick([.8,1])})}
 // 王的場地：邊上有東西可以躲，中間空著
 P('contg',24,532,0,{see:1,pad:1});P('contr',24,564.5,0,{see:1,pad:1});P('contr',70,566,0,{see:1,pad:1});P('contg',73,530,H,{see:1,pad:1});for(const[x,z]of[[38,537],[62,537],[38,559],[62,559]])P('x_machf',x,z,x<50?H:-H,{see:1,s:.95});P('x_slag',16,548,0,{s:1.3});P('x_slag',19,553,1);P('x_tank',17.5,539.5,0,{see:1,pad:.88});for(const[x,z]of[[30,527],[50,526.4],[70,526.4],[30,568],[50,568.4],[84,568]])P('x_flood',x,z,z<548?0:PI,{pad:.12});
 for(const[x,z]of[[80,541.5],[80,555]])P('x_warn',x,z);for(const[x,z,r]of[[146,540,.4],[146,557,1.2],[84,545,0],[84,552,0],[121,543,.8]])P('barrier',x,z,r);for(const[x,z]of[[160,548],[151,560],[118,545.5],[86,563],[44,530],[58,566],[27,541],[33,565.5]])P(tpick(['x_palc','woodc','pallet2','x_drums']),x,z,rr(0,3));
 // 油桶：打了會爆
 BR=[[44,539],[57,536.5],[33,551],[67,552],[45,560],[58,556],[128,546],[117,548],[139,550],[104,545],[98,546],[156,544]].map(([x,z],i)=>({i,x,z}));
 // 漏氣的管線：沒戴面具會中毒
 GS=[[121,553.5,3.2],[110,546,3],[87.5,548.5,2.6]].map(([x,z,r])=>({x,z,r}));for(const q of GS)P('x_pipej',q.x,q.z,rr(0,6),{col:false,s:.7});
 // 箱子
 const F=(t,x,z,r=0)=>addFur(0,t,x,z,r,{yard:1});for(const[x,z,r]of[[165,528.5,0],[176,528.5,0],[182,540,-H],[132,546.6,0],[128,539,0],[106,537,0],[94,545.5,0],[88,556,H],[78,533.5,H]])F('pcrate',x,z,r);F('pdrum',160,530,0);F('pdrum',101,555.5,0);F('scrate',182,560,-H);F('scrate',150,567,PI);F('lockera',181,528,0);
 F('vlt',14,530,0);F('vlt',16.6,530,0);TN.all=[...TN.blds,...TN.sts.values()];
 for(let k=0;k<150;k++){const x=rr(PL.x0+3,PL.x1-3),z=rr(PL.z0+3,PL.z1-3);TN.decals.push({t:tpick([2,2,0,6,14,11]),x,z,s:rr(1.2,3),r:rr(0,6)})}
 TN.plant=PL;TN.zones.push({k:'plant',n:'第九煉油廠',x:cx,z:cz});places=null}
// 藏匿點和其他東西如果落在廠房裡，挪到空的地方
export const free=(x,z)=>{for(let r=0;r<16;r+=1)for(let a=0;a<6.2;a+=.7){const u=x+Math.sin(a)*r,v=z+Math.cos(a)*r;if(!Gd.blocked(u,v)&&!Gd.blocked(u+.5,v)&&!Gd.blocked(u-.5,v)&&!Gd.blocked(u,v+.5)&&!Gd.blocked(u,v-.5))return[u,v]}return[x,z]};

// 舊存檔：廠房蓋下去的地方如果本來有東西，挪到空地
export function move(S){const fx_=(x,z,m=.6)=>{if(!inPl(x,z)||![[0,0],[m,0],[-m,0],[0,m],[0,-m]].some(([a,b])=>Gd.blocked(x+a,z+b)))return null;return free(x,z)};for(const o of[S.pos,...S.drops||[],...S.mk||[]])if(o){const p=fx_(o.x,o.z,.3);if(p){o.x=p[0];o.z=p[1]}}for(const m of S.mz||[]){const p=fx_(m[0]/2,m[1]/2,.3);if(p){m[0]=Math.round(p[0]*2);m[1]=Math.round(p[1]*2)}}
 // 車子和人原本停在圍牆裡的話，移到大門外的路邊，才不會被關在裡面
 let n=0;for(const k in S.cars||{}){const a=S.cars[k];if(inPl(a[1],a[2])){a[1]=PL.gx-30-n++*6;a[2]=517.5;a[3]=H}}if(S.pos&&inPl(S.pos.x,S.pos.z)&&!S.flags.rgate){S.pos.x=PL.gx;S.pos.z=518}}
// 每隻首領待的位置
export function spots(){if(places)return places;if(!TN.flr)return{};places={};for(const d of DEF){if(d.at){const p=free(...d.at);places[d.id]={x:p[0],z:p[1]};continue}if(d.big){places.col={x:PL.ax,z:PL.az};continue}if(d.fl){const f=TN.flr.find(f=>f.gb.plan==d.fl[0]&&f.k==d.fl[1]);if(f){const r=[...f.b.rooms].sort((a,b)=>(b.x1-b.x0)*(b.z1-b.z0)-(a.x1-a.x0)*(a.z1-a.z0))[0],p=free((r.x0+r.x1)/2,(r.z0+r.z1)/2);places[d.id]={x:p[0],z:p[1],b:f.b,f}}continue}const b=TN.blds.find(b=>b.plan==d.plan);if(!b)continue;if(d.of){const p=free(b.cx+d.of[0],b.cz+d.of[1]);places[d.id]={x:p[0],z:p[1]};continue}const R=[...b.rooms].filter(r=>r.x1>r.x0).sort((a,b)=>(b.x1-b.x0)*(b.z1-b.z0)-(a.x1-a.x0)*(a.z1-a.z0));let q=null;for(const r of R){for(let k=0;k<60&&!q;k++){const h=(n)=>{const v=Math.sin((k+1)*12.9898+n*78.2)*43758.5;return v-Math.floor(v)},x=r.x0+.8+h(1)*(r.x1-r.x0-1.6)*(k<30?.3:1)+(k<30?.35*(r.x1-r.x0-1.6):0),z=r.z0+.8+h(2)*(r.z1-r.z0-1.6)*(k<30?.3:1)+(k<30?.35*(r.z1-r.z0-1.6):0);if([[0,0],[.7,0],[-.7,0],[0,.7],[0,-.7]].every(([u,v])=>!Gd.blocked(x+u,z+v)))q=[x,z]}if(q)break}q=q||[b.cx,b.cz];places[d.id]={x:q[0],z:q[1],b}}return places}
export const dead=id=>{const k=G.S.flags['bk'+id];return k!=null&&G.S.day<k+by(id).re};
// 第一天的晚上幾點才出現
export const since=()=>G.S.day>1?1e9:G.S.min-OUTBREAK;
const timeOk=d=>G.S.day>=d.day&&(!d.hr||since()>=d.hr*60);
export const ready=d=>g.live()&&timeOk(d)&&!dead(d.id);
G.hooks.bossAt=()=>DEF.filter(d=>d.at).map(d=>d.at);
export const list=()=>{const S=G.S,P=spots();return DEF.filter(d=>P[d.id]).map(d=>({...d,x:P[d.id].x,z:P[d.id].z,n:ZT['b_'+d.id].n,on:ready(d),yet:!timeOk(d),dead:dead(d.id),back:S.flags['bk'+d.id]!=null?S.flags['bk'+d.id]+d.re:0,k:S.flags['bn'+d.id]||0,seen:!!S.flags['bs'+d.id]}))};

// ---- 進場：重建大門、油桶
export function reset(){G.hot=null;st.tw=null;G.tw=null;hoT=0;for(const t of st.tele)t.m.removeFromParent();st.tele=[];st.fly=[];st.gas=[];st.al.clear();st.hp={};st.mus=0;st.brl=[];st.q=[];st.T=0;G.hooks.b2r?.();const s=X.scene;
 for(const b of BR){const m=mesh('x_drumr');m.scale.setScalar(.8);m.position.set(b.x,.02,b.z);m.rotation.y=b.i;s.add(m);const e={...b,m,hp:30,c:Gd.solid(b.x,b.z,.5,.5)};st.brl.push(e)}
 // 廠區自己有發電機，晚上探照燈會亮
 st.lm=[[31,532],[69,532],[31,564],[69,564],[50,546],[152,528],[128,547],[104,546]].map(([x,z])=>{const l={x,y:5.4,z,i:0,r:19,c:0xffe0a8,always:1,core:1};G.lamps.push(l);return l});
 if(st.gate?.c)Gd.unsolid(st.gate.c);const m=mesh('x_gate'),op=!!G.S.flags.rgate;m.position.set(PL.gx+(op?5.6:0),0,PL.z0+(op?.35:0));s.add(m);const k=mesh('x_card');k.position.set(PL.gx-3.6,0,PL.z0-1.1);k.rotation.y=PI;s.add(k);st.gate={m,op,c:op?null:Gd.solid(PL.gx,PL.z0,3.05,.2)}}
function openGate(q){const t=st.gate;if(!t||t.op)return;t.op=1;if(t.c){Gd.unsolid(t.c);t.c=null}G.navT=0;t.a=q?1:0;if(!q)sfx('metal1',1,.6,PL.gx,PL.z0)}
// 大門刷卡、保險庫
export function acts(add){const P=G.P,S=G.S,t=st.gate;if(!t||t.op)return;const x=PL.gx-3.6,z=PL.z0-1.1,d=Math.min(Math.hypot(P.x-x,P.z-z),Math.hypot(P.x-PL.gx,(P.z-PL.z0+1)*1.4));if(d<2.4)add(d*.5,x,z,0,()=>({x,z,y:1.4,n:'煉油廠大門',acts:[{n:'刷門禁卡',do:()=>g.busy(1.2,'刷卡',()=>{if(!(O.has('keyc')||G.mates.some(m=>m.qi?.keyc)))return;S.flags.rgate=1;openGate();g.wsay('大門打開了。裡面有很重的腳步聲',1);sfx('alarm',.8)}),off:O.has('keyc')||G.mates.some(m=>m.qi?.keyc)?null:'要有門禁卡。鎮上的首領身上有一張'}]}))}
export const vault=()=>dead('col');

// ---- 共用：地上的預告、傷害
const RG={};const ring=()=>RG.r||(RG.r=(()=>{const g=new T.RingGeometry(.93,1,40);g.rotateX(-H);return g})()),disc=()=>RG.d||(RG.d=(()=>{const g=new T.CircleGeometry(1,40);g.rotateX(-H);return g})()),bar=()=>RG.b||(RG.b=(()=>{const g=new T.PlaneGeometry(1,1);g.rotateX(-H);g.translate(0,0,.5);return g})());
const mt=(c,a)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:a,depthWrite:false,blending:T.AdditiveBlending});
export function tele(x,z,r,t,o={}){const m=new T.Group(),c=o.c||0xff3a20;if(o.len){const a=new T.Mesh(bar(),mt(c,.2)),b=new T.Mesh(bar(),mt(c,.34));a.scale.set(r*2,1,o.len);b.scale.set(r*2,1,.01);m.add(a,b);m.rotation.y=o.a;m.userData.len=o.len}else{const a=new T.Mesh(ring(),mt(c,.85)),b=new T.Mesh(disc(),mt(c,.26));a.scale.setScalar(r);b.scale.setScalar(.01);m.add(a,b)}m.position.set(x,.09,z);X.scene.add(m);st.tele.push({m,x,z,r,t,T:t,o})}
// 打在自己身上的傷害。每個人只算自己的
export const me=(x,z,r,d,o={})=>{const P=G.P;if(P.dead)return false;const q=Math.hypot(P.x-x,P.z-z);if(q>r)return false;if(P.car){P.car.hp=Math.max(1,P.car.hp-d*.35);X.shake=.4;return true}if(o.los&&Gd.los(x,z,(P.x-x)/(q||1),(P.z-z)/(q||1),q,1)<q-.5)return false;const df=[.8,1,1.2,.5][G.S.diff];let a=0;for(const k in G.S.eq)if(G.S.eq[k])a+=ITEMS[G.S.eq[k]].arm||0;P.inv=0;P.hurt(d*df*(1-Math.min(.6,a*.65)),x,z,o.s||'boss');if(o.kn&&!P.dead){P.stand();P.vx+=(P.x-x)/(q||1)*o.kn;P.vz+=(P.z-z)/(q||1)*o.kn;P.kbT=.32;P.kbx=(P.x-x)/(q||1)*o.kn;P.kbz=(P.z-z)/(q||1)*o.kn;if(o.kn>5)P.once('Hit_Knockback',.55,true)}if(o.w&&Math.random()<o.w)g.wound('cut');return true};
export const later=(t,fn)=>st.q.push({t,fn});
export const send=(k,o)=>{const m={e:'bx',k,...o};if(G.net)G.ev(m);recv(m)};
const F2=v=>+v.toFixed(2);export const F2_=F2;
// 別的檔案加的招式
export const mrx={};
// 招式的演出和效果：房主和隊友都跑這一段
export function recv(m){const z=m.i!=null?G.Z.find(z=>z.id===m.i):null,x=m.x,zz=m.z;if(m.an&&z)play(z,m.an[0],m.an[1],m.an[2]);
 if(mrx[m.k])return mrx[m.k](m,z);switch(m.k){
 case'an':break;
 case'say':g.say(m.t,1);break;
 case'slam':tele(x,zz,m.r,m.t,{fn(){sfx('slam',1,m.big?.8:1.05,x,zz);X.shake=Math.max(X.shake,Math.hypot(G.P.x-x,G.P.z-zz)<26?m.big?.75:.4:0);fx.dust(x,zz,m.big?26:12,0xa89a80);for(let i=0;i<(m.big?26:12);i++){const a=i/(m.big?26:12)*6.283;puff(x+Math.sin(a)*m.r*.4,.2,zz+Math.cos(a)*m.r*.4,{vx:Math.sin(a)*m.r*2.2,vz:Math.cos(a)*m.r*2.2,vy:rn(.4,1.6),c:0x9a8c74,a:.5,s0:.4,s1:1.6,life:.6,drag:3})}me(x,zz,m.r,m.d,{kn:m.big?8:5,w:.25});for(const b of st.brl)if(m.big&&Math.hypot(b.x-x,b.z-zz)<m.r&&G.auth)boom(b)}});break;
 case'throw':{const o=mesh(m.m||'x_drumy');o.scale.setScalar(m.s||.9);X.scene.add(o);st.fly.push({o,x0:m.x0,z0:m.z0,y0:m.y0||2.6,x,z:zz,t:0,T:m.t,h:m.h||3.4,fn(){o.removeFromParent();if(m.gas){sfx('glass1',.7,.8,x,zz);sfx('hiss',.8,1,x,zz);gas(x,zz,m.r,m.gas)}else{fx.boom(x,zz,m.r*.8);sfx('boom',.75,1.1,x,zz);me(x,zz,m.r,m.d,{kn:5,w:.2});if(m.fire)burn(x,zz,m.r*.62,6,1)}}});tele(x,zz,m.r,m.t,{c:m.gas?0x7ad03a:0xff3a20});break}
 case'gas':gas(x,zz,m.r,m.t);break;
 case'line':tele(x,zz,m.r,m.t,{len:m.len,a:m.a});break;
 case'scream':tele(x,zz,m.r,m.t,{c:0xc85aff,fn(){sfx('scrm',1,1,x,zz);X.shake=Math.max(X.shake,Math.hypot(G.P.x-x,G.P.z-zz)<20?.35:0);for(let k=0;k<3;k++)puff(x,1.6,zz,{c:0xb05aff,a:.4,s0:.5,s1:m.r*1.4,life:.45+k*.14,add:true});const P=G.P,d=Math.hypot(P.x-x,P.z-zz);if(d<m.r&&!P.car){P.inv=0;P.hurt(m.d,x,zz,'boss');G.S.st=Math.max(0,G.S.st-45);P.slowT=2.4;if(!P.dead)g.say('耳朵嗡嗡作響，腳步變重了',1)}}});break;
 case'roar':sfx(m.big?'roar1':'roar2',1,1,x,zz);X.shake=Math.max(X.shake,Math.hypot(G.P.x-x,G.P.z-zz)<30?.5:0);puff(x,2.4,zz,{c:0xb03a2a,a:.4,s0:.6,s1:9,life:.7});break;
 case'hit':/* 衝撞、撲擊直接碰到人 */me(x,zz,m.r,m.d,{kn:m.kn||6,w:m.w??.3,s:m.s});break;
 case'crash':sfx('metal1',1,.7,x,zz);sfx('slam',.7,1.1,x,zz);fx.dust(x,zz,14);fx.spark(x,1,zz,12);X.shake=Math.max(X.shake,Math.hypot(G.P.x-x,G.P.z-zz)<22?.5:0);break;
 case'jump':if(z){z.jp={x0:m.x0,z0:m.z0,x,z:zz,t:0,T:m.t,h:m.h||2.2}}tele(x,zz,m.r,m.t,{fn(){sfx('flesh2',.9,.8,x,zz);fx.dust(x,zz,8);me(x,zz,m.r,m.d,{kn:4.5,w:m.bl?.8:.35})}});break;
 case'vent':for(const q of GS)if(Math.hypot(q.x-x,q.z-zz)<400)gas(rn(PL.ax-16,PL.ax+16),rn(PL.az-13,PL.az+13),3.2,13);sfx('hiss',1,.8,PL.ax,PL.az);break;
 case'brl':{const b=st.brl.find(b=>b.i===m.n);if(b&&!b.off)popB(b);break}
 case'dead':fall(m);break;
 case'shot':Ec.shot(m);break;
 case'ec':Ec.seen(m);break;
 case'ecd':g.ui_.banner(Ec.nameOf(m)+'倒下了',m.w?m.w+'掉在地上':'',false);sfx('win',.7);G.M.pts+=1;g.saveMeta();break;
 case'up':for(const b of st.brl)if(b.off){b.off=0;b.hp=30;b.m.visible=true;b.c=Gd.solid(b.x,b.z,.5,.5)}break}}
export function gas(x,z,r,t){st.gas.push({x,z,r,t,k:0})}
// 首領專用的動作
export function play(z,n,d,ld){const a=z.k.act(n);if(!a)return;a.setLoop(T.LoopOnce);a.clampWhenFinished=true;z.a=null;for(const k of[z.walkA,z.slowA,z.idleA,z.attA,z.dieA,z.upA])if(k!==a&&k.isRunning())k.fadeOut(.12);if(z.bA&&z.bA!==a)z.bA.fadeOut(.1);a.reset().setEffectiveWeight(1).fadeIn(.1).play();a.timeScale=a.getClip().duration*(ld||1)/d;z.bA=a;z.bT=d}

// ---- 首領的腦袋（只有房主跑）。回傳 true 表示這一格由招式接手
export const sp=(z,k,t)=>{z.S=k;z.sT_=t;z.pend=0};
// 頭目出招的傷害：整體加一成，第二階段再加一成半
export const pw=z=>1.1*(z.ph2&&!z.t.p2?1.15:1)*(z.ck||1)*(z.t.pk||1);
export const sb=(z,k,o)=>send(k,o.d!=null?{...o,d:+(o.d*pw(z)).toFixed(1)}:o);
// 血量剩一半：吼一聲，進入第二階段。所有頭目共用
export const ph2=z=>{if(z.ph2||z.dead||z.jp||z.hp>=z.max*(z.t.p2||.5))return false;z.ph2=1;z.weak=0;z.brk_=0;z.cT=.7;sp(z,'roar',1.7);send('ph2',{i:z.id,x:F2(z.x),z:F2(z.z),big:z.t.big?1:0,an:['Zombie_Idle_Loop',1.7]});return true};
// 新的招式寫在 boss2.js，這裡只留名單
export const BA={};
G.hooks.bai=(z,dt,pd,dx,dz,P)=>{const t=z.t,id=t.bid;if(id=='echo')return G.hooks.ecai(z,dt,pd,dx,dz,P);z.cT=(z.cT??2.2)-dt;const send=(k,o)=>sb(z,k,o),B2=!!z.ph2,df=(G.S.diff==3?1.45:G.S.diff==0?1.15:G.S.diff==2?.85:1)*(B2?.86:1);const hp=z.hp/z.max;if(!z.woke){if(z.mode<2)return false;z.woke=1;z.cT=1.6;sp(z,'roar',1.5);send('roar',{i:z.id,x:F2(z.x),z:F2(z.z),big:t.big?1:0,an:['Zombie_Idle_Loop',1.5]});if(t.big)send('up',{});return true}
 if(ph2(z)){BA['p_'+id]?.(z,P);return true}
 if(z.st>.6&&z.sn>0){z.sn-=dt}
 const near=pd<2.2+z.rad,see=Gd.los(z.x,z.z,dx/pd,dz/pd,pd,1)>=pd-.6,face=(k=8)=>z.ry+=angd(z.ry,Math.atan2(dx,dz))*(1-Math.exp(-dt*k));
 // 進行中的招式
 if(z.S){z.sT_-=dt;const S=z.S;
  if(S=='roar'||S=='cast')face(5);
  if(S=='wind'){face(4);if(z.sT_<=0){const a=z.ry=z.ca;sp(z,'charge',1.5);z.hitC=0;send('an',{i:z.id,an:['Sprint_Loop',1.5,2.2]});sfx('chg',.9,.9,z.x,z.z);return true}}
  if(S=='charge'){const v=(t.big?11.5:9.5),s=Math.sin(z.ca),c=Math.cos(z.ca),q=z.rad+.35;let hit=null;for(let k=0;k<2;k++){const nx=z.x+s*v*dt*.5,nz=z.z+c*v*dt*.5;if(Gd.blocked(nx+s*q,nz+c*q)||Gd.blocked(nx+s*q+c*q*.6,nz+c*q-s*q*.6)||Gd.blocked(nx+s*q-c*q*.6,nz+c*q+s*q*.6)){hit=[nx+s*q,nz+c*q];break}z.x=nx;z.z=nz}
   if(!z.hitC)for(const p of people())if(!p.dead&&Math.hypot(p.x-z.x-s*.6,p.z-z.z-c*.6)<z.rad+.95){z.hitC=1;send('hit',{x:F2(z.x-s*.4),z:F2(z.z-c*.4),r:z.rad+2,d:t.big?37:24,kn:9})}
   for(const b of st.brl)if(!b.off&&Math.hypot(b.x-z.x,b.z-z.z)<z.rad+1)boom(b);for(const e of G.Z)if(e!==z&&!e.dead&&!e.t.boss&&Math.hypot(e.x-z.x,e.z-z.z)<z.rad+.6)e.damage(200,s,c,5);
   if(hit){const br=Gd.brk.get(Gd.i(hit[0],hit[1]));if(br&&br.hp>0)G.hooks.smash(br,t.big?900:260,z);send('crash',{x:F2(hit[0]),z:F2(hit[1]),i:z.id,an:['Hit_Knockback',.8]});sp(z,'stun',t.big?3.6:3.2);z.weak=1;return true}if(z.sT_<=0){if(id=='pe'&&G.hooks.peA(z,P))return true;if(B2&&id!='col'&&id!='pe'&&!z.ch2&&!P.dead){z.ch2=1;z.ca=Math.atan2(dx,dz);sp(z,'wind',.6);send('line',{i:z.id,x:F2(z.x),z:F2(z.z),r:t.big?1.7:.95,len:F2(Math.min(t.big?24:14,pd+5)),a:F2(z.ca),t:.6,an:['Idle_Shield_Loop',.6]});return true}z.ch2=0;z.S=null;z.cT=1.4*df}}
  if(S=='jump'){if(z.sT_<=0){if(z.jn>0&&!P.dead&&pd<13){z.jn--;z.S=null;return leap(z,P,pd,dx,dz,.6)}z.S='land';z.sT_=.75;z.weak=1;send('an',{i:z.id,an:['NinjaJump_Land',.75,.7]})}}
  if(S=='flee'){/* 潛獵者打完就跑開 */z.x+=0;if(z.sT_<=0)z.S=null;return false}
  if(z.sT_<=0&&z.S===S){z.S=null;z.weak=0;z.bT=0}return true}
 if(z.sn>0||z.mode<2||P.dead)return false;if(z.cT>0)return false;
 const R=Math.random();if(BA[id])return BA[id](z,{pd,dx,dz,P,see,near,df,B2,R,send});
 if(id=='doc'){if(pd<13&&see){z.cT=rn(3,4.4)*df;sp(z,'cast',.8);if(B2&&R<.42){z.cT=rn(2.4,3.4)*df;const a=Math.atan2(dx,dz);for(let k=-2;k<3;k++)send('beam',{i:z.id,x:F2(z.x),z:F2(z.z),r:.5,len:12,a:F2(a+k*.3),t:.85,d:15,f:'ndl',w:.15,...(k?{}:{an:['OverhandThrow',.9]})});return true}for(let k=0;k<(B2?3:1);k++){const l=k?rn(2,4):0,a=rn(0,6.3);send('throw',{i:z.id,x0:F2(z.x),z0:F2(z.z),y0:1.9,x:F2(P.x+(P.vx||0)*.4+Math.sin(a)*l),z:F2(P.z+(P.vz||0)*.4+Math.cos(a)*l),r:2.7,t:.95,gas:9,m:'smokeb',s:2.4,h:2.2,an:['OverhandThrow',.8]})}return true}if(near){z.cT=B2?3.6:5;sp(z,'cast',1);send('gas',{i:z.id,x:F2(z.x),z:F2(z.z),r:B2?4.4:3.4,t:7,an:['Hit_Chest',1]});send('say',{t:'牠把背上的氣瓶打開了！'});return true}}
 else if(id=='cap'){if(pd>3.4&&pd<15&&see&&R<.72){z.cT=rn(4.2,6)*df;z.ca=Math.atan2(dx,dz);sp(z,'wind',.85);send('line',{i:z.id,x:F2(z.x),z:F2(z.z),r:.95,len:F2(Math.min(14,pd+4)),a:F2(z.ca),t:.85,an:['Idle_Shield_Loop',.85]});return true}if(near){z.cT=3.6*df;sp(z,'cast',1);send('slam',{i:z.id,x:F2(z.x+dx/pd*1),z:F2(z.z+dz/pd*1),r:2.6,t:.8,d:20,an:['TreeChopping_Loop',1]});if(B2)wv(z,.85,9,14);return true}}
 else if(id=='que'){const n=G.Z.filter(e=>!e.dead&&!e.t.boss&&Math.hypot(e.x-z.x,e.z-z.z)<26).length;if(n<9&&(z.sm=(z.sm||0)-1)<0){z.sm=2;z.cT=rn(5,6.5)*df;sp(z,'cast',1.8);z.brk_=1;send('scream',{i:z.id,x:F2(z.x),z:F2(z.z),r:8.5,t:1.2,d:9,an:['Idle_No_Loop',1.8,.6]});if(B2)later(1.3,()=>{if(!z.dead&&z.S=='cast')send('scream',{i:z.id,x:F2(z.x),z:F2(z.z),r:11,t:.9,d:11})});later(1.25,()=>{if(z.dead||z.S!='cast')return;call(z,B2?8:5,B2?['runner','walker','walker','crawler']:['walker','walker','crawler','runner'])});return true}if(pd<9&&R<.5){z.cT=3.4*df;sp(z,'cast',1.3);send('scream',{i:z.id,x:F2(z.x),z:F2(z.z),r:6.5,t:.9,d:13,an:['Idle_No_Loop',1.3,.6]});if(B2)later(1,()=>{if(!z.dead)send('scream',{i:z.id,x:F2(z.x),z:F2(z.z),r:9.5,t:.8,d:12})});return true}z.cT=1}
 else if(id=='hun'){if(pd>2.4&&pd<12&&see){z.cT=rn(2.2,3.4)*df;z.jn=B2?2:0;return leap(z,P,pd,dx,dz,.72)}}
 else if(id=='col'){if(B2&&!z.p2){z.p2=1;z.cT=2.6;sp(z,'roar',2);send('roar',{i:z.id,x:F2(z.x),z:F2(z.z),big:1,an:['Zombie_Idle_Loop',2]});send('say',{t:'管線被震裂了，毒氣漏出來！'});send('vent',{x:PL.ax,z:PL.az});call(z,6,['runner','walker','walker','armor']);return true}
  if(hp<.24&&!z.p3){z.p3=1;z.rage=9999;z.cT=2;sp(z,'roar',2);send('roar',{i:z.id,x:F2(z.x),z:F2(z.z),big:1,an:['Zombie_Idle_Loop',2]});send('say',{t:'巨顎發狂了！'});call(z,5,['runner','runner','brute']);return true}
  const q=z.p3?.72:1;if(z.p2&&(z.vt=(z.vt??5)-1)<0){z.vt=7;send('vent',{x:PL.ax,z:PL.az})}
  if(near||pd<6.2&&R<.6){z.cT=rn(2.8,4)*df*q;sp(z,'cast',1.35);send('slam',{i:z.id,x:F2(z.x+dx/pd*1.5),z:F2(z.z+dz/pd*1.5),r:z.p3?6.2:5.3,t:1.1,d:34,big:1,an:['TreeChopping_Loop',1.35]});if(B2)wv(z,1.12,12,18);if(z.p3)later(1,()=>{if(!z.dead)send('slam',{x:F2(P.x),z:F2(P.z),r:3.4,t:.95,d:22,big:1})});return true}
  if(pd>6&&see&&R<.62){z.cT=rn(4,5.6)*df*q;z.ca=Math.atan2(dx,dz);sp(z,'wind',1.15);send('line',{i:z.id,x:F2(z.x),z:F2(z.z),r:1.7,len:F2(Math.min(24,pd+9)),a:F2(z.ca),t:1.15,an:['Hit_Chest',1.15]});sfx('roar2',.8,.8,z.x,z.z);return true}
  if(pd>5){z.cT=rn(3,4.4)*df*q;sp(z,'cast',1.1);const n=z.p3?3:z.p2?2:1;for(let k=0;k<n;k++){const a=rn(0,6.3),l=k?rn(2.5,5):0;send('throw',{i:z.id,x0:F2(z.x),z0:F2(z.z),y0:3.6,x:F2(P.x+(P.vx||0)*.6+Math.sin(a)*l),z:F2(P.z+(P.vz||0)*.6+Math.cos(a)*l),r:3,t:1.2+k*.14,d:24,fire:k==0?1:0,m:k%2?'cinder':'x_drumy',s:k%2?2.6:.95,h:4,an:['OverhandThrow',1.1]})}return true}}
 return false};
// 撲過去。第二階段會連續撲
function leap(z,P,pd,dx,dz,t){const l=clamp(pd,2,11),a=Math.atan2(dx,dz)+rn(-.1,.1);let x=z.x+Math.sin(a)*l+(P.vx||0)*.35,y=z.z+Math.cos(a)*l+(P.vz||0)*.35;if(Gd.blocked(x,y)){x=P.x;y=P.z}z.ry=a;sp(z,'jump',t);sb(z,'jump',{i:z.id,x0:F2(z.x),z0:F2(z.z),x:F2(x),z:F2(y),r:1.7,t,d:26,...(z.ph2?{bl:1}:{}),an:['NinjaJump_Start',t]});sfx('z4',.8,1.3,z.x,z.z);return true}
// 震波：從頭目腳下往外跑的一圈
export const wv=(z,t,R,d,v=7.5)=>later(t,()=>{if(!z.dead&&!z.weak)sb(z,'wave',{x:F2(z.x),z:F2(z.z),R,v,d})});
export function call(z,n,ks){for(let i=0;i<n;i++){const p=L.spot(z.x,z.z,7,17,false);if(!p||minD(p[0],p[1])<4)continue;const e=Zombie.get(pick(ks),p[0],p[1],{mode:2});e.lost=-20;G.Z.push(e);fx.dust(p[0],p[1],5)}}
// 首領身上的特殊防禦。回傳傷害倍率
G.hooks.bdm=(z,dx,dz)=>shm('boss')*bdm_(z,dx,dz);
const bdm_=(z,dx,dz)=>{const t=z.t,f=dx*Math.sin(z.ry)+dz*Math.cos(z.ry);if(z.weak)return t.big?1.7:1.6;if(t.shield&&(dx||dz)&&f<-.25&&z.S!='stun'){fx.spark(z.x+Math.sin(z.ry)*.8,1.2,z.z+Math.cos(z.ry)*.8,3);if(Math.random()<.5)sfx('metal3',.4,rn(.9,1.2),z.x,z.z);return .28}if(t.big&&(dx||dz))return f>.35?1.75:.85;return 1};
// 尖叫前打得夠重可以打斷
G.hooks.bhit=(z,d)=>{if(z.brk_&&z.S=='cast'){z.bd=(z.bd||0)+d;if(z.bd>z.max*.07){z.bd=0;z.brk_=0;z.S='stun';z.sT_=1.8;z.weak=1;for(const t of st.tele)if(Math.hypot(t.x-z.x,t.z-z.z)<1)t.t=t.kill=0;send('an',{i:z.id,an:['Hit_Knockback',.8]});g.wsay(z.t.bid=='l7'?'打斷了，傷口停住了！':'打斷牠的尖叫了！')}}};

// ---- 油桶
function boom(b){if(b.off)return;send('brl',{n:b.i});blast(b.x,b.z,4.6,240,true);burn(b.x,b.z,2.2,6)}
function popB(b){b.off=1;b.m.visible=false;if(b.c){Gd.unsolid(b.c);b.c=null}}
G.hooks.ray=(ox,oz,dx,dz,end,dmg)=>{for(const b of st.brl){if(b.off)continue;const rx=b.x-ox,rz=b.z-oz,t=rx*dx+rz*dz;if(t>0&&t<end+.6&&Math.abs(rx*dz-rz*dx)<.62){b.hp-=dmg;fx.spark(b.x,.8,b.z,3);if(b.hp<=0){boom(b);return}}}};
G.hooks.bblast=(x,z,r)=>{for(const b of st.brl)if(!b.off&&Math.hypot(b.x-x,b.z-z)<r+.4)later(.16,()=>boom(b))};

// 每一隻第一次會掉自己的武器
const UW={but:'hookw',war:'shockb',lev:'anchorw'};
// ---- 倒下：掉東西、開保險庫
// 建材倉庫的兩隻：第一隻倒下後三分鐘內要打倒另一隻，不然牠會站起來（半血）。兩隻都倒了才掉東西
export const TWT=180;const TW={hun:'bld',bld:'hun'};
const nmB=id=>ZT['b_'+id].n;
function twDown(z){const id=z.t.bid,o=TW[id];if(!o)return false;const t=st.tw;if(t&&t.id==o){/* 兩隻都倒了 */st.tw=null;send('twx',{});bkill(t.z);return false}if(t||!ready(by(o)))return false;st.tw={id,t:TWT,z:{t:z.t,x:z.x,z:z.z},b:z,max:z.max};st.al.delete(id);delete st.hp[id];send('twd',{id,x:F2(z.x),z:F2(z.z)});return true}
function twTick(dt){const t=st.tw;if(!t)return;const o=TW[t.id];if((t.t-=dt)>0)return;st.tw=null;const s=spots()[t.id];if(!s||S_far(t.z)){st.hp[t.id]=.5;send('twx',{});return}
 const b=t.b;if(b.dead&&G.Z.includes(b)){b.remove();G.Z.splice(G.Z.indexOf(b),1)}const q=Gd.blocked(t.z.x,t.z.z)?free(t.z.x,t.z.z):[t.z.x,t.z.z];const z=born(by(t.id),s,q);z.max=t.max;z.hp=z.max*.5;z.ph2=1;z.mode=2;z.woke=1;z.cT=1.4;sp(z,'roar',1.5);send('twu',{id:t.id,i:z.id,x:F2(q[0]),z:F2(q[1]),an:['Zombie_Idle_Loop',1.5]})}
const S_far=p=>minD(p.x,p.z)>62;
mrx.twd=m=>{G.tw={id:m.id,o:TW[m.id],t:TWT,k:0};sfx('roar2',.7,.6,m.x,m.z);g.ui_.banner(`${nmB(m.id)}倒下了，還沒死透`,`三分鐘內打倒${nmB(TW[m.id])}，不然牠會站起來`,true,4200)};
mrx.twu=m=>{G.tw=null;sfx('roar1',.8,1.1,m.x,m.z);X.shake=Math.max(X.shake,Math.hypot(G.P.x-m.x,G.P.z-m.z)<30?.5:0);fx.dust(m.x,m.z,16);puff(m.x,2,m.z,{c:0xb03a2a,a:.4,s0:.6,s1:8,life:.7});g.ui_.banner(`${nmB(m.id)}又站起來了`,'兩隻要在三分鐘內一起打倒',true,3600)};
mrx.twx=()=>{G.tw=null};
G.hooks.bkill=z=>{if(z.t.bid=='echo')return G.hooks.eckill(z);if(twDown(z))return;bkill(z)};
const bkill=z=>{G.hooks.nw?.('boss',{n:z.t.n});const S=G.S,d=by(z.t.bid),n=(S.flags['bn'+d.id]||0)+1;S.flags['bk'+d.id]=S.day;S.flags['bn'+d.id]=n;st.al.delete(d.id);delete st.hp[d.id];const it=O.roll('mini','bd'+d.id+n+S.day,d.big?1.25:1);it.core=(it.core||0)+(d.big?3:1);if(ITEMS['tr_'+d.id])it['tr_'+d.id]=1;if(d.fl&&d.fl[0]=='lab'){if(d.fl[1]%3==0)it.core++;if(d.id=='l10'){it.core+=3;it.serum=(it.serum||0)+2;it.tag=(it.tag||0)+10}}{const f=spots()[d.id]?.f;if(f&&S.sr)S.sr[f.id]??=Math.round(S.min)}if(d.id=='pri'){for(const k in it)delete it[k];it.core=3}if(d.at){if(!O.has('w:'+UW[d.id])&&UW[d.id])it['w:'+UW[d.id]+':'+WEAPONS[UW[d.id]].dur]=1;if(d.id=='spo')it.serum=(it.serum||0)+1;if(d.id=='clo')it.m_ppnk=it.m_cstar=1;if(d.big){it.tag=(it.tag||0)+8;it.serum=1}}else if(d.big){it.trophy=1;it.tag=(it.tag||0)+8;it.serum=1}else if(!S.flags.rgate&&!O.has('keyc')&&d.id!='pri')it.keyc=1;if(d.id=='doc')it.serum=1;if(d.id=='cap')it['w:baton:180']=1;g.dropAt(z.x+rn(-.6,.6),z.z+rn(-.6,.6),it);
 if(d.id=='col')for(const f of TN.fur.values())if(f.t=='vlt'){delete S.cont[f.id];f._g=null;S.rg[f.id]=n-1}G.M.pts+=d.big?10:2;g.saveMeta();if(G.net)G.ev({e:'bx',k:'dead',id:d.id,x:F2(z.x),z:F2(z.z),n});fall({id:d.id,x:z.x,z:z.z});S.log.push([S.day,`打倒了${d.w}的${z.t.n}。`]);g.save()};
function fall(m){const d=by(m.id);if(!d)return;st.mus=0;music(G.nt>.6?'m_night':'m_day');sfx('win',.8);g.ui_.banner(ZT['b_'+d.id].n+'倒下了',d.id=='col'?'保險庫的鎖開了。去西邊牆角看看':d.big?'海面安靜下來了。身上掉了東西':'身上掉了東西',false);G.S.mood=Math.min(100,G.S.mood+(d.big?30:12));if(!G.auth){G.M.pts+=d.big?10:2;g.saveMeta()}for(const f of TN.fur.values())if(f.t=='vlt')f._g=null}

// ---- 4.4 屍變當晚：兩小時後建材倉庫（兩隻＋一群），三小時後廢棄軍營
const HRD=['walker','walker','walker','walker','runner','runner','armor','crawler','brute'];
function nights(){const S=G.S,F=S.flags;if(S.day>1){/* 舊存檔不補那一群 */F.nw2??=1;F.nw3??=1;return}const t=since(),P=spots();
 if(t>=120&&!F.nw2&&P.bld){F.nw2=1;const b=P.hun.b,n=Math.round(16*[.75,1,1.25,.55][S.diff]*(1+.2*(people().length-1)));let k=0;for(let i=0;i<n*6&&k<n;i++){const p=L.spot(b.cx+4,b.cz+8,6,27,false);if(!p||minD(p[0],p[1])<9)continue;G.mz.push({x:p[0],z:p[1],t:HRD[Math.random()*HRD.length|0]});k++}S.log.push([1,'晚上九點，建材倉庫冒出兩個大傢伙，後面跟著一群。']);/* 整點有擴散的公告，等它收起來再說 */later(6,()=>{g.wban('建材倉庫出事了','兩隻首領帶著一群殭屍占住那裡。東西比較多，但是別一個人去',true);sfx('roar2',.4,.7)})}
 if(t>=180&&!F.nw3&&P.cmd){F.nw3=1;S.log.push([1,'晚上十點，廢棄軍營傳來機槍聲。']);g.wban('廢棄軍營傳來機槍聲','有一隻首領占住軍營。裡面的子彈比別的地方多',true);sfx('siren',.25)}}
// 倉庫那一帶不等紅圈，時間到就淪陷（大家自己算，不用傳）
const hot=()=>{const S=G.S,F=S.flags;G.hot=S.phase!='prep'&&S.day<=1&&F.spr?[['hun',2],['cmd',3]].filter(([,h])=>since()>=h*60).map(([k])=>spots()[k]).filter(Boolean).map(p=>[p.b?.cx??p.x,p.b?.cz??p.z,40]):null};
// 放一隻首領出來
function born(d,s,p){const n=G.S.flags['bn'+d.id]||0;const z=Zombie.get('b_'+d.id,p[0],p[1],{home:s.b?.id,s:ZT['b_'+d.id].s});z.max=z.hp=z.max*(1+.15*n);if(st.hp[d.id])z.hp=z.max*st.hp[d.id];z.ry=rn(0,6);z.woke=0;z.S=null;z.weak=0;z.cT=2;z.gwr=z.ofT=z.rgT=z.heal=0;z.p2=z.p3=z.ph2=z.jn=z.ch2=z.x4=0;z.S2=null;z.hx=z.hz=undefined;z.sm=0;z.bT=0;z.jp=null;z.bA=null;z.brk_=0;st.al.set(d.id,z);G.Z.push(z);return z}
// ---- 每一格
let kT=0,hoT=0;
export function tick(dt){const S=G.S,P=G.P;if((hoT-=dt)<0){hoT=1;hot()}
 if(G.tw){const w=G.tw,o=w.t;w.t=Math.max(0,w.t-dt);for(const n of[30,10])if(o>n&&w.t<=n)g.say(`再 ${n} 秒，${nmB(w.id)}就會站起來！先打${nmB(w.o)}`,1);if(w.t<=0&&(w.k+=dt)>4)G.tw=null}if(G.auth&&st.tw)twTick(dt);
 // 大門
 const t=st.gate;if(t){if(S.flags.rgate&&!t.op)openGate();if(t.op&&t.a<1){t.a=Math.min(1,t.a+dt/2.2);t.m.position.x=PL.gx+5.6*t.a;t.m.position.z=PL.z0+.35*Math.min(1,t.a*6)}}
 for(let i=st.tele.length-1;i>=0;i--){const e=st.tele[i];e.t-=dt;const u=1-Math.max(0,e.t)/e.T;if(e.o.len)e.m.children[1].scale.z=e.o.len*u;else e.m.children[1].scale.setScalar(Math.max(.01,e.r*u));e.m.children[0].material.opacity=(e.o.len?.2:.6)+.25*Math.sin(u*30);if(e.t<=0){e.m.removeFromParent();for(const c of e.m.children)c.material.dispose();st.tele.splice(i,1);if(e.kill!==0)e.o.fn?.()}}
 for(let i=st.fly.length-1;i>=0;i--){const f=st.fly[i];f.t+=dt/f.T;const u=Math.min(1,f.t);f.o.position.set(f.x0+(f.x-f.x0)*u,f.y0*(1-u)+Math.sin(u*PI)*f.h,f.z0+(f.z-f.z0)*u);f.o.rotation.x+=dt*7;f.o.rotation.z+=dt*4;if(u>=1){st.fly.splice(i,1);f.fn()}}
 for(let i=st.q.length-1;i>=0;i--){const e=st.q[i];if((e.t-=dt)<=0){st.q.splice(i,1);e.fn()}}
 // 毒氣
 const pl=P.x<PL.x1+40&&P.z>PL.z0-40;let in_=0;const imm=eqh('gas')==1,q=imm?0:eqh('gas')||1;const cloud=(c,k)=>{if(Math.hypot(c.x-P.x,c.z-P.z)>42)return;c.k-=dt;while(c.k<0){c.k+=.09/k;const a=rn(0,6.3),l=Math.sqrt(Math.random())*c.r*.9;puff(c.x+Math.cos(a)*l,rn(.1,.7),c.z+Math.sin(a)*l,{vy:rn(.1,.5),vx:rn(-.15,.15),vz:rn(-.15,.15),c:Math.random()<.5?0x8fc23a:0x6a9a2c,a:.27,s0:.7,s1:1.9,life:rn(1.3,2.2),drag:.4})}if(Math.hypot(c.x-P.x,c.z-P.z)<c.r&&!P.car&&!P.dead)in_=1};
 for(let i=st.gas.length-1;i>=0;i--){const c=st.gas[i];c.t-=dt;if(c.t<=0){st.gas.splice(i,1);continue}cloud(c,1)}if(pl&&S.phase!='prep')for(const c of GS){c.k=c.k||0;cloud(c,.8)}
 if(in_&&q>0){st.gT=(st.gT||0)-dt;if(st.gT<0){st.gT=.6;if(!S.flags.gwarn){S.flags.gwarn=1;g.say('是毒氣！離開綠煙，或戴上防毒面具',1)}P.hurt(4.2*q*[.8,1,1.2,.5][S.diff],P.x,P.z,'gas');S.st=Math.max(0,S.st-6)}}loop('gasl',in_||pl&&S.phase!='prep'&&GS.some(c=>Math.hypot(c.x-P.x,c.z-P.z)<9)?.3:0);
 if(P.slowT>0)P.slowT-=dt;
 for(const l of st.lm||[])l.i=G.nt>.25?62*Math.min(1,(G.nt-.25)*2):0;
 // 遠的油桶不畫
 if((st.vT=(st.vT||0)-dt)<0){st.vT=.5;for(const b of st.brl){const v=!b.off&&Math.hypot(b.x-P.x,b.z-P.z)<62;if(b.m.visible!==v)b.m.visible=v}}
 // 音樂和血條：附近有醒著的首領
 let bz=null,bd=48;for(const z of G.Z)if(z.t.boss&&!z.dead&&z.mode==2){const d=Math.hypot(z.x-P.x,z.z-P.z);if(d<bd){bd=d;bz=z}}G.bz=bz;if(bz&&!G.atk){if(!st.mus){st.mus=1;music('m_boss');if(bz.t.bid=='echo'){if(!bz.tpd){bz.tpd=1;g.say(Ec.tip(bz),1)}}else if(bz.t.bid&&!S.flags['bs'+bz.t.bid]){S.flags['bs'+bz.t.bid]=1;g.say(bz.t.n+'：'+by(bz.t.bid).tip,1)}}st.mT=3}else if(st.mus&&(st.mT-=dt)<0){st.mus=0;if(!G.atk)music(G.nt>.6?'m_night':'m_day')}
 if(!G.auth||!g.live())return;kT-=dt;if(kT>0)return;kT=.8;
 if(S.day>=3&&!S.flags.bnews){S.flags.bnews=1;const t='收音機裡有人喊：「醫院、警察局、教堂、高中、機場……裡面有很大的傢伙！別一個人進去。南邊煉油廠的大門要刷卡，卡片在牠們身上。」';S.log.push([S.day,t]);g.wsay('收音機有新的消息，看看任務日誌')}
 nights();const sps=spots();for(const d of DEF){const s=sps[d.id];if(!s)continue;let z=st.al.get(d.id);if(z&&(z.dead||!G.Z.includes(z))){if(!z.dead)st.hp[d.id]=z.hp/z.max;st.al.delete(d.id);z=null}const on=!s.f||people().some(p=>p.z>FZ-2&&flAt(p.x,p.z)===s.f);if(z&&s.f){/* 樓上的：那一層沒人了就收起來，血慢慢回 */if(on)z.ofT=0;else if((z.ofT=(z.ofT||0)+1)>3){st.hp[d.id]=Math.min(1,z.hp/z.max+.1);z.remove();G.Z.splice(G.Z.indexOf(z),1);st.al.delete(d.id)}continue}if(z){/* 沒人在附近就走回去，慢慢恢復 */const m=minD(z.x,z.z);if(m>62){st.hp[d.id]=Math.min(1,z.hp/z.max+.1);z.remove();G.Z.splice(G.Z.indexOf(z),1);st.al.delete(d.id)}else if(z.mode<2&&z.hp<z.max&&m>18)z.hp=Math.min(z.max,z.hp+z.max*.012);continue}
  if(st.tw?.id==d.id||!ready(d)||(s.f?!on:minD(s.x,s.z)>(d.big?44:40))||!d.hr&&!G.hooks.infd(s.f?s.f.gb.cx:s.x,s.f?s.f.gb.cz:s.z))continue;z=born(d,s,Gd.blocked(s.x,s.z)?free(s.x,s.z):[s.x,s.z]);
  if(!S.flags['bh'+d.id]&&!s.f){S.flags['bh'+d.id]=1;g.wsay(d.big?'地面在震動。裡面有很大的東西':d.at?`${d.w}那邊傳來很低的吼聲……`:`${d.w}裡傳來很低的吼聲……`,1);sfx(d.big?'roar1':'roar2',.6,.8,s.x,s.z)}}
 // 煉油廠裡的守衛：每次重新出現時補一批
 if(minD(clamp(P.x,PL.x0,PL.x1),clamp(P.z,PL.z0,PL.z1))<1||pl){const k='rg'+(S.flags.bncol||0);if(!S.flags[k]&&people().some(p=>Math.hypot(p.x-PL.gx,p.z-PL.gz)<60)){S.flags[k]=1;for(const[x,z,ty]of[[168,550,'armor'],[158,555,'walker'],[172,560,'brute'],[143,546,'runner'],[131,548,'walker'],[121,540,'armor'],[110,549,'walker'],[104,536,'armor'],[98,549,'runner'],[93,556,'brute'],[86,540,'walker'],[90,551,'armor'],[128,552,'crawler'],[114,558,'walker'],[162,536,'walker']]){const p=free(x,z);G.mz.push({x:p[0],z:p[1],t:ty})}}}}
// 首領不會變成遠處的普通殭屍
export const isB=z=>!!z.t?.bid;
// 4.5 大門兩旁的牆原本各少了一公尺，人鑽得過去。補上，一定要刷卡才進得去
export function seal(){for(const s of[-1,1]){const p=prop('x_wallh',PL.gx+s*4.98,PL.z0+s*.012,PI,{see:true,pad:1,k:1});if(p?.c)Gd.solid(PL.gx+s*5.45,PL.z0,.62,.24,{see:true})}}
