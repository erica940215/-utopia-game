// 介面外觀：主畫面的場景、時間天氣、顏色、標題樣式、選單位置。存在 G.M.th，只是好看，不影響玩法
import {G} from './actors.js';
import {T} from './assets.js';
import {X,FC,CUT,shSun} from './gfx.js';
import {TN,Gd} from './town.js';
import {WEAPONS} from './data.js';
const th=()=>G.M.th||(G.M.th={});
export const get=k=>th()[k];
// 顏色：紙、深一點的紙、字、標題列、強調、亮色、線、副標字色
export const COL=[['軍綠','#d6caa6','#c6b88f','#25271d','#3c4230','#b23a26','#d9a441'],['深夜','#c3c9d2','#aeb6c2','#171c26','#222b3c','#c0453a','#e0b04c'],['牛皮紙','#e2cda2','#d2b985','#32230f','#5e4122','#a8431c','#dd9b2f'],['血紅','#dcc6b8','#cbaf9d','#2a1310','#5a1f1b','#c2281d','#e59a3a'],['海軍藍','#cdd6da','#b7c4ca','#12222e','#1d4259','#c4502e','#e6b450'],['黑金','#d8cfb8','#c5b998','#191610','#26221a','#a3701c','#e8b83e'],['苔原','#cfd6bd','#b9c3a2','#1e2a1a','#2f4a2c','#b5512a','#d8b23c'],['櫻花','#ecd8d6','#dfc3c1','#3a2028','#7a3f52','#c04a62','#e8a46a'],['雪地','#e6e8e6','#d2d6d4','#22282a','#4a5a60','#b8432f','#d99a35']];
export const SC=[['家門口','老兵的家'],['街上','住宅區的馬路'],['湖邊','南湖的岸邊'],['加油站','半夜還亮著燈'],['教堂','樹林旁邊'],['商店街','鎮上最熱鬧的地方'],['農場','田和畜欄'],['電影院','樹林裡的露天銀幕'],['老街','招牌和電線桿'],['廟口','整排紅燈籠'],['車站','月台上停著火車'],['機場','停機坪旁邊']];
export const TM=[['黃昏',{m:1112}],['清晨',{m:372}],['中午',{m:740}],['下午下雨',{m:900,rain:1}],['深夜',{m:1385}],['起霧',{m:430,fog:1}],['災變夜',{m:1150,red:.8}]];
export const TI=[['厚重',''],['描邊','t1'],['霓虹','t2'],['血跡','t3'],['金屬','t4'],['直排','t5']];
export const AL=[['左邊',''],['中間','c'],['右邊','r']];
export const MU=[['預設'],['白天'],['夜晚'],['不要音樂']];
const hex=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),mix=(a,b,k)=>{const A=hex(a),B=hex(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*k).toString(16).padStart(2,'0')).join('')};
export function apply(){const c=COL[get('c')||0]||COL[0],s=document.documentElement.style;const V={'--paper':c[1],'--paper2':c[2],'--ink':c[3],'--olive':c[4],'--red':c[5],'--am':c[6],'--line':c[3]+'33','--sel':mix(c[2],c[3],.14)};for(const k in V)if(get('c'))s.setProperty(k,V[k]);else s.removeProperty(k);const b=document.body.classList;for(const[,k]of TI)if(k)b.toggle(k,(TI[get('t')||0]||TI[0])[1]===k);b.toggle('ta-c',get('a')==1);b.toggle('ta-r',get('a')==2);b.toggle('hudg',!!get('g'))}
// 場景：站在哪裡、鏡頭看哪裡
const zn=(k,f)=>TN.zones.find(z=>z.k==k)||TN.zones.find(z=>f?.test(z.n));
export function spot(){const i=get('s')||0,h=TN.home;const H={x:h.cx+4.5,z:h.z1+3.6,ry:.5};if(!i)return H;const near=(x,z,ry=0)=>{for(let r=0;r<14;r+=.7)for(let a=0;a<6.28;a+=.5){const u=x+Math.sin(a)*r,v=z+Math.cos(a)*r;let ok=1;for(const[p,q]of[[0,0],[1.4,0],[-1.4,0],[0,1.4],[0,3]])if(Gd.blocked(u+p,v+q)){ok=0;break}if(ok)return{x:u,z:v,ry}}return null};
 const P=[null,[h.cx+3,h.z1+17],zp('w_lake',/湖/,-6,-39),zp('gas',/加油/,0,9),zp('church',/教堂/,0,14),zp('shops',/商店街|餐/,0,14),zp('w_farm',/水塘/,0,14),zp('cine',/電影/,0,8),zp('old',/老街/,0,-5),zp('temple',/廟/,0,6),zp('station',/車站/,-2,13.5),zp('airport',/機場/,10,-22)][i];return P&&near(P[0],P[1])||H}
const zp=(k,f,dx,dz)=>{const z=zn(k,f);return z&&[z.x+dx,z.z+dz]};
export const sky=()=>{const t=TM[get('m')||0]||TM[0];return t[1]};
let V=new T.Vector3();
// 主畫面的鏡頭：繞著站的地方慢慢晃，碰到牆就拉近
export function cam(t,sp){const c=X.cam,port=X.H>X.W,a=Math.sin(t)*.5+.35,al=get('a')||0,r=port?8.5:7.2;let R=r;for(let q=1.5;q<r;q+=.4)if(Gd.blocked(sp.x+Math.sin(a)*q,sp.z+Math.cos(a)*q)){R=Math.max(2.4,q-.6);break}const off=port?0:al==2?-1:al==1?1.25:1;c.position.set(sp.x+Math.sin(a)*R,1.75+.25*Math.sin(t*.7),sp.z+Math.cos(a)*R);const f=port?58:46;if(c.fov!==f){c.fov=f;c.updateProjectionMatrix()}V.set(sp.x-Math.cos(a)*off*R*.3,port?1.7:1.75,sp.z+Math.sin(a)*off*R*.3);c.lookAt(V);c.updateMatrixWorld();FC.set(sp.x,0,sp.z);CUT.on.value=0;for(const r of CUT.rc.value)r.set(0,0,0,0);if(X.sky)X.sky.visible=true;shSun()}
export const TX='你死過一次。現在是災變前十一個小時，你有一台皮卡、一間房子，和一整座還不知道自己會死的小鎮。';
export const set=(k,v)=>{const t=th();if(v===0||v==='')delete t[k];else t[k]=v};
export const tune=()=>['m_day','m_day','m_night',''][get('u')||0];
export const OU=[['平常',{}],['背包客',{bag:'bag2',head:'cap',body:'jacket',feet:'boots'}],['軍裝',{bag:'bag3',head:'mhelm',body:'kevlar',legs:'cargo',feet:'boots',hand:'tglov'}],['鎮暴',{head:'rhelm',body:'riot',legs:'kneep',feet:'boots',hand:'tglov'}],['防護衣',{body:'hazmat',face:'gasm'}],['獵人',{body:'ghillie',bag:'bag1'}],['騎士',{head:'moto',body:'jacket',hand:'gloves'}]];
export const WP=[['空手',''],['球棒','bat'],['消防斧','axe'],['武士刀','katana'],['手槍','pistol'],['霰彈槍','shotgun'],['步槍','rifle'],['狙擊槍','sniper']];
export function dress(S){const o=OU[get('o')||0]?.[1]||{};for(const k in o)S.eq[k]=o[k];const w=WP[get('w')||0]?.[1];if(w&&WEAPONS[w]){S.weps=[{id:w,dur:WEAPONS[w].dur||0,mag:WEAPONS[w].mag||0}];S.cur=0}}
