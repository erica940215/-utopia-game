// 新手教學：一次只說一件事，做到了就換下一步。說過的話、看過的步驟都記在 G.M，下一輪不會再出現
import {G} from './actors.js';
import {TN} from './town.js';
import {bldAt} from './stream.js';
import * as O from './ops.js';
import * as D from './data.js';
import * as g from './game.js';
import * as Wh from './wh.js';
import * as Sr from './search.js';
import * as Bm from './base.js';
import * as Sw from './sewer.js';
import {sfx} from './sfx.js';
import * as Ks from './keys.js';
const {FT,WEAPONS}=D,$=s=>document.querySelector(s),touch=()=>document.body.classList.contains('touch');
const home=()=>TN.home,own=()=>G.cars.find(c=>c.own),zone=k=>TN.zones.find(z=>z.k==k),dist=(x,z)=>Math.hypot(x-G.P.x,z-G.P.z);
const shop=q=>TN.blds.find(b=>b.quest?.includes(q)&&b.kind=='shop');
const near=(k,r)=>{const z=zone(k);return z&&dist(z.x,z.z)<r};
const trunk=()=>O.wt(G.S.cont.cown||{});
const FOOD=['can','canred','mre','ramen','potato','flour','jam','pickle'],WATER=['water','soda'];
export const want=()=>{const n=G.mates.length;const k=Math.min(n,2),r=n-k;return[20+k*6+r*3,14+k*4+r*2]};

// ================= 4.4 任務：初始任務（A）→ 加固任務（B）→ 功能引導（C，四項）→ 之後的生存提示（D） =================
// 家裡所有的門和窗戶。牆上打的洞、開放的門口不算
export const openings=()=>home().ops.filter(o=>o.ext&&!o.hole&&o.k!='gap');
const bd=o=>o.lvl>0&&!o.gone;
export const nailed=()=>openings().filter(bd).length;
// 全部釘過一輪要多少材料；已經釘上去的也算在「有」裡面
const UP0={wood:2,nails:4};
const mats=()=>{const c=O.costOf(UP0),n=openings().length,d=nailed();return{wood:[n*c.wood,d*c.wood],nails:[n*c.nails,d*c.nails]}};
const have=k=>(G.S.inv[k]||0)+(G.S.cont.cown?.[k]||0)+Wh.total(k)+(G.hooks.mq?.(k)||0);
const sum=L=>L.reduce((s,k)=>s+have(k),0);
// 槍要配的子彈：手槍步槍 30 發，散彈、狙擊、箭少一點
const AMN=a=>({a12:12,a308:10,bolt:8,arrow:10,a40:2,a50:8,a45:24,flare:3,harp:3,rocket:1,dart:4,cell:4,fgas:20}[a]||30);
const guns=()=>{const o=G.S.weps.filter(w=>WEAPONS[w.id]?.t=='gun').map(w=>[w.id,w.mag||0]);for(const s of[G.S.cont.cown||{},...Wh.spots().map(s=>s.c)])for(const k in s)if(k.startsWith('w:')&&s[k]>0){const id=k.split(':')[1];if(WEAPONS[id]?.t=='gun')o.push([id,0])}return o};
let bT=-99,bL=null,bS=null;
// 開新的一輪時，三家店的架上一定夠買到最低數量，不會剛好缺貨
export function stock(){const fill=(b,k,n,ks)=>{if(!b)return;const F=b.fur.filter(f=>!f.gone&&FT[f.t].cap&&!FT[f.t].lock&&!FT[f.t].till);let v=0,hit=null;for(const f of F){const c=O.peek(f)||{};for(const q of ks||[k])if(c[q]>0){v+=c[q];hit=hit||f}}n=Math.ceil(n)-v;const f=hit||F.find(f=>D.LOOT[FT[f.t].c]?.shop)||F[0];if(n<=0||!f)return;const c=O.cont(f);c[k]=(c[k]||0)+n;const R=G.S.rg||(G.S.rg={});if(!R[f.id])R[f.id]=.5;f._g=null};
 const c=O.costOf(UP0),n=openings().length,[wf,ww]=want();fill(shop('r_bat'),'hammer',1);fill(shop('r_bat'),'wood',n*c.wood*1.4);fill(shop('r_bat'),'nails',n*c.nails*1.5);fill(shop('disc1'),'can',wf*1.2,FOOD);fill(shop('disc1'),'water',ww*1.2,WATER);
 const b=shop('c4'),A=new Set();for(const f of b?.fur||[])for(const k in O.peek(f)||{})if(k.startsWith('w:')){const w=WEAPONS[k.split(':')[1]];if(w?.t=='gun'&&w.ammo)A.add(w.ammo)}for(const a of A)fill(b,a,AMN(a)*1.2)}
// 採購清單。need 是最低要有的數量，have 是現在有的（家裡原本的也算）
export function buy(){const S=G.S;if(bL&&bS===S&&G.tick-bT<12&&G.tick>=bT)return bL;bT=G.tick;bS=S;const[wf,ww]=want(),m=mats(),L=[];Wh.spots();const F=S.flags,ad=(k,n,h,need,z,u='')=>{need=Math.ceil(need);if(h>=need)F['q_'+k]=1;L.push({k,n,have:h,need,z,u,ok:!!F['q_'+k]})};
 ad('food','耐放食物',sum(FOOD),wf,'mart','份');ad('water','飲水',sum(WATER),ww,'mart','瓶');
 ad('hammer','鐵鎚',have('hammer'),1,'tool','支');ad('wood','木板',have('wood')+m.wood[1],m.wood[0],'tool','片');ad('nails','釘子',have('nails')+m.nails[1],m.nails[0],'tool','根');
 const g_=guns();let best=null;for(const[id,mg]of g_){const a=WEAPONS[id].ammo,q=[AMN(a),have(a)+mg,a,id];if(!best||q[1]/q[0]>best[1]/best[0])best=q}
 ad('gun','槍',g_.length?1:0,1,'gun','把');ad('ammo',best?D.ITEMS[best[2]]?.n||'子彈':'那把槍的子彈',best?best[1]:0,best?best[0]:30,'gun','發');
 F.o1=L[0].ok?1:F.o1;F.o2=L[1].ok?1:F.o2;if(L[2].ok&&L[3].ok&&L[4].ok)F.o3=1;if(L[5].ok&&L[6].ok)F.o4=1;return bL=L}
const it=k=>buy().find(e=>e.k==k),miss=k=>{const e=it(k);return e.ok?0:Math.max(0,e.need-e.have)};
const list=ks=>ks.map(it).filter(e=>!e.ok).map(e=>`${e.n} ${Math.max(1,e.need-e.have)} ${e.u}`).join('、');
export const bought=()=>buy().every(e=>e.ok);
// ---- 地下室
const hb=()=>Bm.hb(),inBm=(x,z)=>Sw.isU(z)&&Bm.mine(x,z);
// 車子停進自己家的地下室、人也下車了。車子沒了就改成走進去也算
const parked=()=>{const c=own(),P=G.P;if(G.drv||P.car)return false;return c&&!c.wreck?inBm(c.x,c.z):inBm(P.x,P.z)};
// 店門口 → 店裡最近、有要買的東西的架子
const best=(L,f)=>{let b=null,m=1e9;for(const e of L){const d=f(e);if(d<m){m=d;b=e}}return b};
function shelf(b,ks,n){if(!b||G.drv)return null;const P=G.P;if(bldAt(P.x,P.z)!==b){const d=best(b.ops.filter(o=>o.ext&&o.k!='win'),o=>dist(o.x,o.z));return d&&dist(d.x,d.z)<60?[d.x,2.5,d.z,'入口']:null}
 const f=best(b.fur.filter(f=>{if(f.gone||!FT[f.t].cap||FT[f.t].lock||FT[f.t].till)return false;const c=O.peek(f);return c&&Object.keys(c).some(k=>c[k]>0&&ks(k))}),f=>dist(f.x,f.z));return f?[f.x,(f.h||1)+.6,f.z,n]:null}
const door=b=>{const d=best(b.ops.filter(o=>o.ext&&o.k!='win'),o=>dist(o.x,o.z));return d&&[d.x,2.5,d.z]};
let mv=0,lx=null,lz=0;
const carAt=()=>{const c=own();return c&&!c.wreck&&!G.drv?[c.x,2.1,c.z,'你的車']:null};
// 走到地板門（在屋裡往下爬）
const hatchAt=()=>{const m=hb(),h=m?.hat;return h&&!G.un?[h.x,1,h.z,'地下室']:null};
const bench=()=>{const m=hb(),up=home().fur.filter(f=>f.t=='wbench'&&!f.gone).concat(G.B.filter(b=>b.ft=='wbench'&&b.hp>0)),dn=(m?.u?.fur||[]).filter(f=>f.t=='wbench'&&!f.gone);const L=up.concat(dn).filter(f=>Sw.isU(f.z)===!!G.un),f=best(L.length?L:up.concat(dn),f=>dist(f.x,f.z));if(!f)return null;return Sw.isU(f.z)&&!G.un?hatchAt():[f.x,1.6,f.z,'工作台']};
// s：哪一個任務。ok 做到了；at 要指的地方；w 現在適不適合做
const T=[
 {s:'A',k:'walk',t:'先走走看',d:()=>touch()?'推左邊的搖桿走路，往外推到底就會跑。右半邊滑動可以轉視角。':G.M.cam==1?`${Ks.move()} 走路，按住 ${Ks.t('ShiftLeft')} 跑步，按住${Ks.t('Mouse2')}轉鏡頭。`:`${Ks.move()} 走路，按住 ${Ks.t('ShiftLeft')} 跑步，移動滑鼠轉視角。`,ok:()=>mv>3.5},
 {s:'A',k:'phone',t:'打電話籌錢',d:()=>'跟著黃色箭頭走到電話旁，按「打電話」，把補助和貸款都領了。等一下採購要用。',ok:S=>S.flags.vet&&S.flags.loan,at:()=>{const b=G.B.find(b=>b.t=='fur'&&FT[b.ft].phone);if(b)return[b.x,1.3,b.z,'電話'];const f=home().fur.find(f=>FT[f.t].phone&&!f.gone);return f?[f.x,(f.h||.8)+.5,f.z,'電話']:null}},
 {s:'A',k:'car',t:'開車出門採購',d:()=>'走到皮卡旁邊，按「上車」。要買的東西和最低數量都列在左邊的任務清單，夠了會自己打勾。',ok:S=>S.flags.drove,at:carAt},
 {s:'A',k:'drive',t:'開到超市',d:()=>touch()?'搖桿推哪邊，車就往哪邊開。跟著畫面邊緣的白色箭頭走，到了先按「煞」停好，再按「下車」。':`${Ks.t('KeyW')} 油門、${Ks.t('KeyA')} 和 ${Ks.t('KeyD')} 轉彎、${Ks.t('KeyS')} 煞車。跟著畫面邊緣的白色箭頭走，到了停好，按 ${Ks.t('d.KeyE')} 下車。`,ok:()=>it('food').ok&&it('water').ok||near('mart',30)&&!G.drv,at:carAt},
 {s:'A',k:'food',t:'買食物和水',d:()=>`走進超市，靠近架子按「選購」。最少還要買：${list(['food','water'])||'都夠了'}。挑放得久的：罐頭、泡麵、馬鈴薯。背太重就先放到後車廂。`,ok:()=>it('food').ok&&it('water').ok,at:()=>{const w=O.bagW()/O.bagCap()>.95,c=own();if(w&&c&&!G.drv&&dist(c.x,c.z)<70)return back(c);return it('food').ok?shelf(shop('disc1'),k=>WATER.includes(k),'水'):shelf(shop('disc1'),k=>FOOD.includes(k),'食物')}},
 {s:'A',k:'trunk',t:'東西放後車廂',d:()=>'背太重會走很慢。走到車尾按「後車廂」，再按「全部放入」。',ok:S=>[...FOOD,...WATER].reduce((n,k)=>n+(S.cont.cown?.[k]||0),0)>=8||O.bagW()<O.bagCap()*.45,at:()=>{const c=own();return c&&!G.drv?back(c):null}},
 {s:'A',k:'tool',t:'去五金行',d:()=>`最少還要買：${list(['hammer','wood','nails'])||'都夠了'}。這個數量剛好夠把家裡 ${openings().length} 扇門窗都釘過一次，多買一點更安全。`,ok:()=>it('hammer').ok&&it('wood').ok&&it('nails').ok,at:()=>near('tool',34)?shelf(shop('r_bat'),k=>['hammer','wood','nails'].includes(k)&&miss(k)>0,'鐵鎚、木板、釘子'):carAt()},
 {s:'A',k:'gun',t:'去獵人用品店',d:()=>`最少還要買：${list(['gun','ammo'])||'都夠了'}。子彈要和槍配得起來，點槍就看得到用哪一種。錢不夠的話，回家打電話還可以賣掉手錶。`,ok:()=>it('gun').ok&&it('ammo').ok,at:()=>{if(!near('gun',34))return carAt();if(!it('gun').ok)return shelf(shop('c4'),k=>k.startsWith('w:')&&WEAPONS[k.split(':')[1]]?.t=='gun','槍');const A=new Set(guns().map(([id])=>WEAPONS[id].ammo));return shelf(shop('c4'),k=>A.has(k),'子彈')}},
 {s:'A',k:'base',t:'開車回地下室',d:()=>'東西買齊了。開車回家，從房子右邊往下的車道開進地下室，鐵捲門會自己打開。停好之後下車。',ok:parked,at:()=>{const m=hb();if(!G.drv)return G.un?null:carAt()||hatchAt();return m&&!G.un?[m.rx,2.2,m.zt+1,'往下開進地下室']:null}},
 {s:'A',k:'store',t:'把東西放進倉庫',d:()=>`${document.body.classList.contains('cmp')?'點右上角的「選單」，選「倉庫」':'按右上角的房子按鈕'}，再按「背包和車上全部入庫」。東西會自動分類放進家裡和地下室的櫃子。`,ok:S=>S.flags.tst>0&&(Wh.outW()+trunk()<6||S.flags.tst>1),end:['初始任務完成','東西都進倉庫了。接下來把門窗釘起來']},
 {s:'B',k:'nail',t:'加固所有門窗',d:()=>{const m=mats(),n=openings().length,d=nailed(),g_=openings().some(o=>o.gone),wd_=Math.max(0,m.wood[0]-m.wood[1]-have('wood')),nl=Math.max(0,m.nails[0]-m.nails[1]-have('nails'));return`靠近門或窗戶，按「釘木板」，每一扇至少一次。材料會自己從櫃子拿。已經釘好 ${d}/${n} 扇。${g_?'門板沒了的要先重做門板。':''}${wd_||nl?`材料還差${wd_?` 木板 ${wd_} 片`:''}${nl?` 釘子 ${nl} 根`:''}。`:''}`},ok:()=>nailed()>=openings().length,at:()=>{if(G.un)return null;const o=best(openings().filter(o=>!bd(o)),o=>dist(o.x,o.z));return o&&dist(o.x,o.z)<60?[o.x,1.9,o.z,o.k=='win'?'窗戶':'門']:null},end:['加固任務完成','家裡每一扇門窗都釘好了']},
 {s:'C',k:'stat',t:'看身體狀況',d:()=>`打開「身體」${touch()?'':`（按 ${Ks.t('KeyK')}）`}，上面會寫飽食度、水分、精神、心情各要怎麼恢復。看完按「看懂了」。`,ok:S=>S.flags.tbo},
 {s:'C',k:'bench',t:'用工作台做布繃帶',d:()=>`走到工作台按「製作」，選「醫療」的布繃帶，做一次。${have('cloth')>0?'':'要 1 塊布，拆床或沙發就有。'}`,ok:S=>S.flags.tbd,at:bench},
 {s:'C',k:'sew',t:'去下水道搜一次',d:()=>G.un&&!Bm.now()?'走到箱子、櫃子旁邊按「翻找」，搜一次就好。水裡也可以打撈，偶爾會有肥料。走在水裡比較吵。':'馬路上的圓形人孔蓋，走過去按「掀開人孔蓋」，再爬下去。底下很暗，記得帶手電筒。',ok:S=>S.flags.tsw,lk:1,w:S=>S.phase!='prep'&&day(S),at:()=>{if(G.un&&!Bm.now()){const c=Sw.nearCT(G.P.x,G.P.z);return c?[c.x,c.y+.7,c.z+Sw.UZ_,c.n]:null}if(G.un||G.drv)return null;const m=Sw.nearMH(G.P.x,G.P.z,400,m=>!Sw.covered(m));return m?[m.x,.6,m.z,'人孔蓋']:null}},
 {s:'C',k:'bld',t:'去別的房子搜一次',d:()=>'挑一棟房子走進去，靠近櫃子按「翻找」，搜一次就好。黃色小菱形是還沒翻的。門鎖著可以爬窗戶或撬開。',ok:S=>S.flags.tbl,lk:1,w:S=>S.phase!='prep'&&day(S),at:()=>{const P=G.P,h=bldAt(P.x,P.z);if(G.drv||G.un)return null;if(h&&!h.own){const f=best(Sr.rest(h),f=>dist(f.x,f.z));if(f)return[f.x,(f.h||1)+.6,f.z,FT[f.t].n]}const b=best(TN.blds.filter(b=>b.kind=='house'&&!b.own&&!Sr.stat(b).ok),b=>dist(b.cx,b.cz));const d=b&&door(b);return d?[...d,'這家可以搜']:null}},
 {s:'D',k:'dusk',t:'等天黑',d:()=>`晚上 19:00 災變，大家都會變成殭屍。還有空可以再去買東西，或在院子種菜。${left().length?'另外兩項功能引導（下水道、房子搜索），屍變後才會開啟。':''}${G.net?'':'準備好了就按快轉。'}`,ok:S=>S.phase!='prep',w:S=>S.phase=='prep'},
 {s:'D',k:'night',t:'災變了，先躲在家裡',d:()=>`現在外面都是殭屍。第一晚先別出門：關門、關燈、拉上窗簾。累了走到床邊按「睡覺」，${G.net?'大家都睡下':'睡著後'}時間會走得很快。`,ok:S=>S.min>1440+300,w:S=>S.phase!='prep',at:()=>{const f=home().fur.find(f=>FT[f.t].sleep>=.9&&!f.gone);return f&&G.S.en<72&&bldAt(G.P.x,G.P.z)===home()?[f.x,1.2,f.z,'床']:null}},
 {s:'D',k:'horde',t:'準備第一波屍群',d:()=>'第 3 天晚上 22:00，一群殭屍會直接找上門，躲在哪都一樣。白天先補防禦：左邊的「家裡防禦」要到 100% 才夠，點它就會告訴你先補哪裡最有用。',ok:S=>S.hordes[0]?.done&&!G.atk,w:S=>S.day>=3||S.day==2&&S.flags.tg?.back},
 {s:'D',k:'loot',t:'天亮了，多搜幾棟',d:()=>`每一棟房子都能進去，不用錢。已經翻了 ${Math.min(6,cnt())}/6 個櫃子。`,ok:()=>cnt()>=6,w:S=>S.phase!='prep'&&day(S)},
 {s:'D',k:'fight',t:'遇到殭屍怎麼辦',d:()=>`牠們靠聲音和眼睛找你。蹲下慢慢走，從背後打最痛；一次來太多就跑，或上車離開。打倒 ${Math.min(3,G.S.kills)}/3 隻。`,ok:S=>S.kills>=3,w:S=>S.phase!='prep'},
 {s:'D',k:'back',t:'天黑前回家',d:()=>'每天都是這樣過：白天出門搜東西，傍晚回家入庫、吃飯喝水、修窗戶，晚上睡覺。',ok:S=>S.day>=2&&bldAt(G.P.x,G.P.z)===home()&&!G.drv&&S.min%1440>900||S.day>=3,w:S=>S.phase!='prep'},
 {s:'D',k:'goal',t:'選一條活下去的路',d:()=>'撐過第一波了。要離開這裡不只一種方法：第 4 天的早報會有大消息，看完會收進背包。按「任務」裡的「整個流程」可以看現在知道多少。',ok:()=>flowSeen||end>14,w:S=>S.hordes[0]?.done&&fin(S,'C')}];
const day=S=>{const h=S.min%1440/60;return h>=5.5&&h<18.5};
const NM={A:'初始任務',B:'加固任務',C:'功能引導',D:'生存'};
let flowSeen=false,end=0;
const cnt=()=>Sr.list().reduce((s,e)=>s+e.n,0);
const back=c=>[c.x-Math.sin(c.r)*c.hl,1.7,c.z-Math.cos(c.r)*c.hl,'後車廂'];
// ---- 進度。S.flags.tg 記做過的步驟，G.M.tut=1 表示學完或跳過了
let el=null,sh='',ex=0,cT=0,dn=0,ck=null;
export const on=()=>!!(G.S&&!G.M.tut&&!G.title&&!G.over);
const tg=S=>{if(!S.flags.tg||typeof S.flags.tg!='object'){const o=S.flags.tg={};/* 舊存檔：災變後才更新的，前面的採購就不用補了 */if(S.phase!='prep')for(const e of T)if(e.s=='A'||e.s=='B')o[e.k]=1}return S.flags.tg};
const of=s=>T.filter(e=>e.s==s),fin=(S,s)=>of(s).every(e=>tg(S)[e.k]);
// 下水道、房子搜索：屍變後才開啟
const openC=S=>of('C').filter(e=>!e.lk||S.phase!='prep'||tg(S)[e.k]);
const left=()=>of('C').filter(e=>!tg(G.S)[e.k]);
// 災變後就買不到了，沒做完的初始任務算過去
const late=S=>{const o=tg(S);if(S.phase!='prep'&&!fin(S,'A'))for(const e of of('A'))o[e.k]=1};
// 現在該做哪一步
function pickS(S){late(S);const o=tg(S);const a=T.find(e=>e.s=='A'&&!o[e.k]);if(a)return a;const hz=T.find(e=>e.k=='horde');if(!o.horde&&S.day==3&&S.phase!='prep')return hz;const b=T.find(e=>e.s=='B'&&!o[e.k]);if(b)return b;return T.find(e=>e.s=='C'&&!o[e.k]&&(!e.w||e.w(S)))||T.find(e=>e.s=='D'&&!o[e.k]&&(!e.w||e.w(S)))||null}
function done(S,e,q){tg(S)[e.k]=1;if(e.end&&!q)G.ui.banner(e.end[0],e.end[1],false,4200);if(e.s=='C'&&fin(S,'C')&&!q)G.ui.banner('功能引導完成','四樣都會了。接下來就靠你自己了',false,4200);if(e.end||e.s=='C'){sfx('win',.5);G.ui.hud()}}
// 選步驟：剛好已經做到的就直接跳過，不用再教
function step(S){let e=null;for(let i=0;i<30;i++){e=pickS(S);if(!e)break;if(e===ck||e.k=='goal'||e.k=='store'||!e.ok(S))break;done(S,e,!e.end)}
 if(!e){ck=null;return}
 if(e!==ck){ck=e;return}if(dn>0)return;if(e.ok(S)){dn=1.1;sfx('ok2',.6);draw(true)}}
function next(){const S=G.S;if(ck?.k=='goal'){done(S,ck);return finish()}if(ck)done(S,ck);ck=null;step(S);ex=11;if(ck)draw()}
function finish(){G.M.tut=1;g.saveMeta();hide()}
export function hide(){if(el&&!el.hidden){el.hidden=true;document.body.classList.remove('teach')}sh='';dn=0}
export function skip(){finish();G.ui.hud();g.say('教學關掉了。設定裡可以再打開')}
export function again(){G.M.tut=0;g.saveMeta();if(G.S){delete G.S.flags.tg;for(const k of['tst','tbo','tbd','tsw','tbl','tul'])delete G.S.flags[k];ck=null;sh=''}flowSeen=false;end=0}
export const saw=()=>{flowSeen=true};
export function reset(){sh='';ck=null;dn=0;mv=0;lx=null;flowSeen=false;end=0;ex=0;bL=null}
// 4.4 的教學是新的：以前學過的人，第一次開新的一輪時再帶一次
export function fresh(){if(G.M.tv!==44){G.M.tv=44;if(G.M.tut){G.M.tut=0}g.saveMeta()}}
// 做到了什麼：翻櫃子、做東西、入庫
G.hooks.did=(k,a)=>{const S=G.S;if(!S||G.title)return;const F=S.flags;if(k=='store')F.tst=(F.tst||0)+1;else if(k=='bld'){if(g.live()&&a?.b&&!a.b.own)F.tbl=1}else if(k=='sew'){if(g.live())F.tsw=1}else if(k=='craft'){if(a=='bandage'&&G.ui.benchNear?.())F.tbd=1}else if(k=='body')F.tbo=1};
// 正在教這一步嗎。下水道那一步，白天也可以掀人孔
export const at=k=>on()&&ck?.k===k;
G.hooks.tuSew=()=>on()&&g.live()&&fin(G.S,'B')&&!tg(G.S).sew;
// ---- 左邊清單。沒開教學的人只看到災變前的採購和加固
export function tasks(S){const L=[],pre=S.phase=='prep',o=tg(S);late(S);const A=!fin(S,'A'),n=openings().length,d=nailed();
 if(pre&&(A&&on()||!on()&&!bought())){L.push({h:'初始任務'});L.push({ok:S.flags.vet&&S.flags.loan,t:'打電話籌錢（客廳）'});for(const e of buy())L.push({ok:e.ok,t:`${e.n} ${Math.min(e.have,e.need)}/${e.need} ${e.u}`,z:e.z});if(on()){L.push({ok:o.base||bought()&&parked(),t:'開車回地下室，下車'});L.push({ok:o.store,t:'東西放進倉庫'})}return L}
 if(d<n&&(pre||on()&&!o.nail)){L.push({h:'加固任務'});L.push({t:`加固門窗 ${d}/${n}`});return L}
 if(on()&&fin(S,'B')&&!fin(S,'C')){const C=openC(S);L.push({h:`功能引導 ${C.filter(e=>o[e.k]).length}/${C.length}`});const nm={stat:'看身體狀況',bench:'工作台做布繃帶',sew:'下水道搜一次',bld:'房子搜一次'};for(const e of C)L.push({ok:o[e.k],t:nm[e.k]+(!o[e.k]&&e.w&&!e.w(S)?'（天亮再去）':'')})}
 return L}
function draw(ok){const S=G.S,e=ck;if(!e)return;const L=e.s=='C'?openC(S):of(e.s),n=e.s=='C'?L.filter(q=>tg(S)[q.k]).length+(ok?0:1):L.indexOf(e)+1;el.hidden=false;el.classList.toggle('ok',!!ok);el.classList.toggle('min',!ok&&ex<=0);document.body.classList.toggle('teach',!ok&&ex>0);el.children[0].innerHTML=`<i>${ok?'✓':NM[e.s]}${ok||L.length<2?'':` ${n}/${L.length}`}</i>${ok?'做到了':e.t}`;const d=ok?e.t:e.d(S);if(el.children[1].textContent!==d)el.children[1].textContent=d;sh=e.k}
let ar=null;
let uT=0;
export function tick(dt){if((uT-=dt)<0){uT=2;const S=G.S;/* 屍變後過一下子，說一聲又多了兩項 */if(S&&on()&&g.live()&&!S.flags.tul&&S.min>1165){S.flags.tul=1;if(S.day<=1&&fin(S,'B')&&!fin(S,'C'))g.say('功能引導開啟了兩項：下水道、房子搜索。天亮再去比較安全')}}if(!el){el=$('#guide');el.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(e.target.closest('.gx'))return skip();ex=ex>0?0:12;draw()})}
 const S=G.S;if(!on()||!G.P){if(!el.hidden)hide();return}
 const P=G.P;if(lx!=null&&!P.car)mv+=Math.min(1,Math.hypot(P.x-lx,P.z-lz));lx=P.x;lz=P.z;if(G.paused&&!G.net)return;
 if(dn>0){dn-=dt;if(dn<=0)next();return}
 if((cT-=dt)>0)return;const q=.3;cT=q;step(S);const e=ck;if(!on())return;if(!e){ar=null;el.hidden=true;document.body.classList.remove('teach');sh='';return}if(e.k=='goal')end+=q;
 const nw=sh!==e.k;if(nw)ex=11;if(dn>0)return;const m=ex>0;ex-=q;if(G.atk||P.dead||G.sleep){el.hidden=true;document.body.classList.remove('teach')}else if(nw||m||el.hidden)draw();
 ar=null;if(!G.atk)try{ar=e.at?.(S)||null}catch{}if(ar&&dist(ar[0],ar[2])<.9)ar=null}
export const goal=()=>on()&&!(dn>0)?ar:null;

// ---- 整個流程，一頁看完
// part 1：時間表和結局。2：各種玩法。不給就全部
const Rv_LOW=-20,UK='<div><b>？？？</b><p>還不知道。第 4 天的早報會告訴你去哪裡找線索。</p></div>';
export function flow(S,part){const p=S?S.phase=='prep'?0:S.day<3||S.day==3&&!S.hordes[0]?.done?1:2:-1;const R=[['災變前 08:00 到 19:00','用錢買東西，把家準備好','你知道今晚會出事，有 11 個小時準備。打電話籌錢，照清單去超市、五金行、獵人用品店買齊，開車回地下室入庫，再把每一扇門窗都釘過一次。'],
 ['第 1 天 19:00 開始','屍變擴散，開始求生',`屍變從恆生生技大樓往外擴散，每半小時多兩成小鎮，21:30 全部淪陷，地圖上看得到範圍。商店不用錢了，全鎮六百多棟房子都能進去翻。白天出門搜，天黑前回家吃飯、修窗戶、睡覺。搜完的房子地圖上會打勾，大約 ${S?Sr.days():4} 天後會再有一些東西，勾就消失。`],
 ['第 3、5、7、9、11、14 天 22:00','屍群上門','一波比一波多，會直接找到你。每次之前看「防禦」夠不夠：到 100% 才夠，會告訴你先補哪裡。第 4 到 6 天開始停電，之後電會時有時無，第 6 到 8 天會停水，要先存水，也可以種田、釣魚、養動物。家裡住不下就加蓋房間、把地下室往外挖。']];
 const A=`<ol class="flow">${R.map(([a,b,c],i)=>`<li class="${i==p?'on':i<p?'ok':''}"><small>${a}${i==p?'<em>你在這裡</em>':''}</small><b>${b}</b><p>${c}</p></li>`).join('')}</ol><h3>結局有四種</h3><p>沒有天數上限，不走也可以一直住下去：第 14 天之後每 ${g.gap()} 天來一波，每四波有一次大屍潮，第 20 天以後不會再變強。達成結局之後也能回到結局之前繼續玩。</p><div class="ends">${S?.flags.qe?'<div><b>撤離</b><p>找齊三樣無線電零件，第 5 天後用家裡的無線電叫直升機，隔天 22:00 到第三小學的球場上機。</p></div>':UK}${S?.flags.qr?'<div><b>根除</b><p>找齊三份資料碟和 2 顆 C4，到恆生生技大樓十樓裝炸彈。走樓梯到六樓拉上電閘，搭電梯下樓，4 分鐘內跑出來。</p></div>':UK}<div><b>回家</b><p>用三份資料碟在生技大樓讀出解藥配方，做實驗桌、調解藥，把殭屍變回鎮民。每治好一個人就亮一條街，十二條街全亮。</p></div><div><b>飛走</b><p>第 3 天起，東邊機場的機棚裡有一位林機長。幫他把飛機修好、學會怎麼飛，暖車的時候守住飛機就能離開。</p></div></div>`;const B=`${(S?S.lq||S.la:1)?`<h3>生活玩法</h3><p>${(S?S.lq:G.M.lq??1)?'<b>料理：</b>種的、釣的、養的有機會出優質（一顆星）和極品（兩顆星）。到爐子、壁爐或營火選「自由料理」，挑一到四樣食材下鍋。每種食材有自己的效果，像鱸魚是回復、鰻魚是力量，品質越好越強、越久。':''}</p><p>${(S?S.la:G.M.la??1)?'<b>畜牧：</b>先在「製作」的「農務」蓋雞舍或畜欄。農場（地圖上寫著牲畜的地方）有雞、羊、豬、牛，災變前要花錢買，災變後直接帶走。每天餵、加水、摸一摸，會有蛋、奶、羊毛和蘑菇。':''}</p><p>設定的「生活玩法」可以隨時開關。</p>`:''}${(S?S.lh:G.M.lh??1)?`<h3>倖存者和家人</h3><p><b>找人：</b>災變後，鎮上的房子裡會有人躲著，走近會聽到敲牆聲；也有人被困在車頂上，有時候會有人來敲你家的門。收音機報出的位置，地圖上會有標記。</p><p><b>帶回家：</b>跟他說話，有的人要先給吃的或繃帶。他會跟著你走，也會上你的車，回到家就住下來。最多住 6 個人。</p><p><b>分配工作：</b>按房子按鈕的「家人」。九種專長：廚師、護士、獵人、農夫、木匠、技師、保全、老師、樂手。不改的話，他會自己做最拿手的事。守夜的人給他一把槍，子彈放在家裡的櫃子。</p><p><b>照顧他們：</b>家裡要有吃的、喝的和床（睡袋也算）。心情太差會說想走，兩天內沒有好轉就會離開。有人吵架，走過去可以勸。受重傷要在兩天內包紮。</p><p><b>一起出門：</b>按「跟我出門」，一次最多帶 2 個人。用你身上的子彈，倒下了要快點救他。</p>`:''}<h3>下水道</h3><p><b>怎麼下去：</b>馬路上的人孔蓋走過去就能掀開，再爬下去。整個小鎮的馬路底下都通，地圖右下角可以切換「地面」和「地下」。</p><p><b>底下有什麼：</b>殭屍比較少，但是很暗，記得帶手電筒。感染的老鼠會成群撲上來，打一下就死。走在中間的水裡會變慢、比較吵，傷口沒包好還可能感染。旁邊的房間和走道上有箱子可以翻，泡爛的沙發、洗衣機這些廢棄家具可以拆成材料。靠近水邊按「打撈」，常常撈得到一點肥料。</p><p><b>躲屍群：</b>屍群找得到你，會從人孔爬下來。</p><h3>地下室</h3><p><b>你家的：</b>廚房冰箱旁邊有地板門可以爬下去。房子右邊往下的車道也通到裡面，開車靠近，鐵捲門會自己開，過了就自己關。裡面可以停車、放櫃子、蓋東西，倉庫也會一起算。</p><p><b>別人家的：</b>鎮上有十間左右的房子有地下室，有的是酒窖、避難所，有的被人封起來。沒開的鐵捲門要用撬棍撬，或從屋裡的地板門下去，再從裡面打開。</p><p><b>躲在下面：</b>殭屍比較不容易發現你，但是找上門的屍群會撞鐵捲門和地板門，撞破就會下來。壞了可以修。</p><h3>廣播</h3><p>災變後第 2 天起，無線電會不定時收到廣播，按「聽聽看」。有人真的在求救，有人把補給留給別人，也有人放錄音騙人過去。每段可以追問兩句，再決定要不要去。講得太好、不肯回答、同一句話重複，都要小心。聽過的都在「任務」的「廣播」。</p>${(S?S.ldg:G.M.ldg??1)?`<h3>狗</h3><p><b>怎麼遇到：</b>很少見。第 4 天起，鎮上偶爾會有流浪狗，聽到狗叫聲就去找。蹲下來慢慢靠近，丟兩次吃的，就會跟你走。一次只能養一隻。</p><p><b>牠會做什麼：</b>聞到附近的殭屍會低吼，叫聲的方向會標出來。會自己去找藏起來的東西。你被圍住時會衝出去引開牠們，也會咬老鼠。</p><p><b>叫牠：</b>${matchMedia('(pointer:coarse)').matches?'點右下的狗掌按鈕，按住可以看狀況':`按 ${Ks.t('KeyZ')}，狀況在房子按鈕的「家人」裡`}。</p><p><b>照顧：</b>牠會餓，吃肉、魚、罐頭、肉乾和狗糧。受傷用繃帶包紮。太久沒吃東西會走掉。</p><p><b>長大：</b>一起打殭屍、找東西、每天陪牠，就會升級，體力和咬的力道都變強。在牠的畫面可以教本事（叼東西、守門、找人），也能幫牠穿背心、戴項圈燈。背心和項圈燈在「製作」的「裝備」裡做。</p>`:''}${(S?S.lr:G.M.lr??1)!==0?`<h3>聚落</h3><p><b>他們是誰：</b>第 3 天起，鎮上會陸續出現二到四群倖存者，廢車場一定有一群，其他的每次都不一樣。地圖上有旗子標記，狀況在「任務」的「聚落」裡。</p><p><b>交易：</b>中立或友好時，找攤子的人，把要給的和想要的放上去，價錢夠就能換。不收錢，只收東西。</p><p><b>支援：</b>找帶頭的人「請求支援」。可以請他們陪你去一個地方，或守下一波屍潮。友好的每十天免費一次，會來六個人左右；中立的要付比較多東西，只來三個。東西可以直接從家裡的倉庫出。</p><p><b>救助：</b>你倒下的時候，友好的聚落很可能趕來，幾個人引開殭屍，一個人扶你起來。中立的機會低一點，敵對的不會來。</p><p><b>受傷倒下：</b>他們倒下之後，同伴會去救，你也可以靠近按「救治」。</p><p><b>敵對：</b>關係太差的聚落不會一看到你就開槍。找帶頭的人送物資，關係會慢慢好轉。但是打傷人、開車撞人、拿箱子裡的東西被看到，他們會當場動手。</p><p><b>好感度：</b>聚落裡的東西都是他們的，只要拿了就會扣好感度，沒被看到也會扣。低於 ${Rv_LOW} 他們會派人攻擊你家，每隔一晚來一次。送物資、接委託可以補回來。</p><p><b>夜襲：</b>地上出現紅線就是有人在瞄準，往旁邊閃。家裡有人守夜、有會守門的狗、門窗釘好，損失會少很多。</p>`:''}<h3>把牠們治好</h3><p><b>配方：</b>帶三份資料碟到恆生生技大樓一樓，靠近主培養槽按「讀取研究資料」。回家做一張實驗桌（製作→家具→工作）。</p><p><b>解藥：</b>藥草 2、病毒樣本 1、消毒酒精 1。病毒樣本可以每天跟跑步機上的殭屍抽一次。</p><p><b>打針：</b>把殭屍推倒、夾住、套住，或趁牠沒發現你，靠近按「打一針解藥」。他會想起自己是誰，走回家，那條街的燈就亮了，牠們也不會再晃進去。白天去找他們，每個人每天會幫你一次。</p><h3>殭屍發電機</h3><p>做一根捕捉桿，把殭屍套住牽回家，關進「製作→據點」的跑步機，前面掛一塊肉，牠就會一直跑，幫你家發電。一塊肉大約撐 22 小時。沒有肉太久，牠會自己撞開籠子出來。</p><h3>露天電影院</h3><p>在老城區旁邊的樹林裡，地圖上有寫。修好放映機，晚上七點以後放片，要一桶汽油。附近的殭屍會過來站好看完整部片，大約三個小時，這段時間可以放心搜街。片子播完，牠們會一起轉頭看你。片子可以在學校、書架和電器行找。</p>${(S?S.lr:G.M.lr??1)!==0?'<h3>末日夜市</h3><p>和廢車場的人交情到 35，他們隔幾天就會辦夜市，晚上六點到十一點，早上會先通知。拿用不到的東西換代幣，可以打氣球、套圈圈、撈金魚、買小吃。中間會有一波殭屍被引來，大家一起擋下來有獎勵。</p>':''}<h3>騎馬</h3><p>農場找得到馬和驢子。養好感情、裝上馬鞍就能騎，按跑步會跑起來，下馬後牠會留在原地，叫一聲會過來。</p><h3>小鎮早報、收藏室</h3><p><b>早報：</b>每天早上會送來一份報紙，寫你昨天做的事。在門口撿，或到「任務」的「早報」看。可以存成圖片傳給朋友。</p><p><b>收藏室：</b>「製作」的「家具」有四種收藏架，放在家裡就能擺魚、武器、首領的戰利品和小東西。湊滿一組有小加成，擺著才算。還差哪些，看房子按鈕的「收藏」。</p><h3>改車、上一輪的自己</h3><p><b>改車：</b>停好車，走到旁邊按「改車」。車頭可以裝鏟子，車頂可以裝機槍，後段可以裝露營廂，停在哪裡都能睡覺、煮東西。要有扳手，零件可以自己做，也撿得到。</p><p><b>機槍：</b>開車時按住射擊，會自動對準最近的殭屍，用步槍彈。打太久會過熱。多人時由乘客操作。</p><p><b>上一輪的自己：</b>死掉之後，你倒下的地方會出現一隻特別的殭屍，穿著你當時的裝備、拿著你的武器。打倒牠就能拿回來，旁邊還有一本日記。永久模式是「你的影子」，背包會留在原地，手上的武器要打倒影子才拿得回來。</p><h3>改槍、家具、首領</h3><p><b>改槍：</b>撿到消音器、瞄具、彈匣這些配件後，打開背包點那把槍，按「改槍」。消音器可以讓槍聲小很多，比較不會引來殭屍。</p><p><b>武器：</b>近戰除了刀斧棍棒，還有會把殭屍電暈的電擊棒、橫掃一片的大鐮刀和鐵鍊、能照明也能點火的火把、擋得住前面攻擊的防暴盾。遠程有沒有聲音的弓和彈弓（箭多半撿得回來）、吃釘子的釘槍、噴火器、魚叉槍。很多都能在「製作」的「武器」自己做。</p><p><b>槍和子彈：</b>不多，也不便宜。警察局、軍營、獵人用品店最容易找到。子彈不夠時，先用弓、釘槍或近戰。</p><p><b>做家具：</b>「製作」的「家具」可以自己做櫃子、床、沙發。選好之後點地上哪裡，就放在哪裡（電腦對準畫面中央，按左鍵放下）。搬家具時按旋轉鈕（電腦按 ${Ks.t('KeyQ')}、${Ks.t('KeyR')} 或滑鼠${Ks.t('Mouse2')}）可以轉方向。</p><p><b>首領：</b>屍變當晚九點，建材倉庫會冒出兩隻和一群殭屍；十點，廢棄軍營一隻。第 3 天起醫院、警察局、教堂、高中、機場各一隻，南邊的煉油廠還有一隻最大的，霧港有六隻。牠們待的地方，東西比別處多兩成；建材倉庫再多一成，軍營的子彈再多兩成。血剩一半會進入第二階段，招式會變、打人更痛。打法寫在「任務」的「首領」。</p><p><b>霧港：</b>東區的前夜車站有一輛軌道車，用電子零件 3、廢金屬 3 修好，加一桶汽油就能開到海邊的另一張地圖。回程不用汽油。</p>`;const E=`<h3>死掉會怎樣</h3><p>${(S?S.perm||G.net:(G.M.pm??1))?'在家裡醒來。小鎮、房子和倉庫都還在，身上的東西掉在倒下的地方，可以回去撿。':'回到災變前的早上重來，拿到的點數可以換永久能力，下一輪會比較輕鬆。'}${G.net?'':'設定裡可以選「永久」或「輪迴」。'}</p>`;return part==1?A+E:part==2?B:A+B+E}
