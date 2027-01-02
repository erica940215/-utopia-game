// 小鎮早報：把你昨天做的事寫成新聞。每天早上六點出刊，放在門口。可以存成圖片
// 每個人記自己做的事。S.nd 昨天到現在的紀錄，S.np 最近七份報紙；照片只留在這台裝置
import {A,T} from './assets.js';
import {X,puff} from './gfx.js';
import {G,rn,pick,clamp} from './actors.js';
import {TN,Gd} from './town.js';
import {ITEMS,WEAPONS} from './data.js';
import {bldAt} from './stream.js';
import * as O from './ops.js';
import * as Ev from './events.js';
import * as F from './fam.js';
import * as Sw from './sewer.js';
import * as Bm from './base.js';
import * as g from './game.js';
import {sfx} from './sfx.js';
const WN=d=>d?.w||'廢車場';
export const on=()=>(G.M?.news??1)!==0;
const nd=()=>{const S=G.S;return S.nd||(S.nd={c:{},e:[],km:S.km||0,sr:Object.keys(S.sr||{}).length,t:S.min})};
const c=(k,n=1)=>{const N=nd();N.c[k]=(N.c[k]||0)+n;return N.c[k]};
const ev=(k,d,mx=3)=>{const N=nd();if(N.e.filter(e=>e[0]==k).length<mx)N.e.push([k,d])};
const at=()=>{const P=G.P,b=bldAt(P.x,P.z);return Sw.isU(P.z)?Bm.mine(P.x,P.z)?'家裡的地下室':Bm.at(P.x,P.z)?'地下室':'下水道':b?b.own?'家裡':b.name:Ev.zone(P.x,P.z)+'附近'};

// ---- 遊戲各處發生事情時叫一聲
let run=0,runT=0,mel=0,melT=0;
const H={
 kill(d){const z=d.z,w=G.P.weapon?.();c('k');if(z.ran>G.tick-2&&G.P.car){const t=G.tick;run=t-runT<240?run+1:1;runT=t;c('car');const N=nd();if(run>(N.c.carM||0)){N.c.carM=run;N.c0={w:at(),n:G.P.car.own?'皮卡':G.P.car.d?.b?.n||'車子'}}if(run>=3)snap('car',30+run*4)}else if(w?.t=='gun')c('gun');else{c('mel');const t=G.tick;mel=t-melT<300?mel+1:1;melT=t;if(mel>=3)snap('mel',26+mel*3)}if(z.t.boss&&!z.t.bid)ev('boss',{n:'暴君'})},
 boss(d){ev('boss',d);snap('boss',100,1)},horde(d){const P=G.P,h=F.inH(P.x,P.z,26)?1:0;ev('horde',{...d,w:at(),h});if(h)snap('horde',58)},
 fish(d){c('fish');const N=nd();if(!N.f||d.kg>N.f.kg)N.f=d;snap('fish',d.r?64:38+Math.min(18,d.kg*3))},
 cook(d){c('cook');ev('cook',d,1)},crop(d){c('crop',d.n||1)},furn(d){c('furn');ev('furn',d,1);snap('furn',18)},
 room(d){ev('room',d,1);snap('furn',40)},dig(d){ev('dig',d,1);snap('furn',30)},wall(){c('wall')},fam(d){ev('fam',d);snap('fam',66)},fight(d){ev('fight',d,1)},fdie(d){ev('fdie',d)},
 dog(d){ev('dog',d,1);snap('dog',72)},dlv(d){ev('dlv',d,1)},dsk(d){ev('dsk',d,1);snap('dog',42)},dfind(d){c('dfind');ev('dfind',d,1)},dbait(d){ev('dbait',d,1);snap('dog',46)},dfetch(){c('dfetch')},
 trap(d){ev('trap',d,1);snap('trap',62)},rescue(d){ev('rescue',d,1)},sewer(){if(c('sewer')==1)snap('sewer',40)},fall(d){ev('fall',{w:at(),...d},1)},set(d){ev('set',d);snap('set',52)},camp(d){ev('camp',d,1)},
 sgwin(d){ev('sgwin',d,1)},sgfail(d){ev('sgfail',d,1)},wallwin(d){ev('wallwin',d,1)},rvresc(d){ev('rvresc',d,1)},rvsup(d){ev('rvsup',d,1)},
 rvmeet(d){ev('rvmeet',d,1);snap('rv',44)},rvdeal(){c('rvdeal')},rvally(d){ev('rvally',d,1);snap('rv',68)},rvsteal(d){ev('rvsteal',d,1)},rvwar(d){ev('rvwar',d,1)},rvpeace(d){ev('rvpeace',d,1)},raid(d){ev('raid',d,1)},rvhelp(d){ev('rvhelp',d,1)},tread(d){ev('tread',d,1);snap('tread',50)},tesc(d){ev('tesc',d,1)},fox(d){ev('fox',d,1)},cine(d){ev('cine',d,1);snap('cine',60)},nmk(d){ev('nmk',d,1)},nmw(d){ev('nmw',d,1);snap('nm',78)},nmb(d){ev('nmb',d,1);snap('nm',46)},form(d){ev('form',d,1)},cure(d){ev('cure',d,2);snap('cure',90)},lit(d){ev('lit',d,2)},ride(d){if(c('ride')==1)snap('ride',42)},car(d){ev('carmod',d,1);snap('car',34)}};
G.hooks.nw=(k,d={})=>{if(!G.S||G.title||!on()||G.S.phase=='prep')return;try{H[k]?.(d)}catch(e){console.error(e)}};

// ---- 照片：事情發生的當下，從旁邊拍一張。一天只留最好的
const PK='qyfx-npic';let PC=null,rt=null,cam=null,sT=-1e9,best=0,job=null;
const pics=()=>PC||(PC=(()=>{try{return JSON.parse(localStorage.getItem(PK)||'{}')}catch{return{}}})());
const key=d=>(G.S?.seed||0)+'_'+d;
let bd=null;export function snap(k,s,force){const q=key(G.S.day);if(bd!==q){bd=q;best=0}if(!force&&(s<=best||performance.now()-sT<9000))return;job={k,s,t:performance.now()+(k=='car'||k=='mel'?60:420)}}
async function shoot(){const j=job;job=null;const P=G.P;if(!P||G.paused&&!G.net||!X.r)return;best=j.s;sT=performance.now();const W=640,HH=400,r=X.r;const dr=!X.q||!X.comp;/* 流暢畫質平常直接畫到螢幕：照片用一樣的輸出方式，才不會第一次拍照時要重編三十幾個著色器 */if(!rt||rt.dr!==dr){rt?.dispose();rt=new T.WebGLRenderTarget(W,HH,{samples:4});rt.dr=dr;if(dr){rt.texture.colorSpace=T.SRGBColorSpace;rt.texture.internalFormat='RGBA8';rt.isXRRenderTarget=true}cam=cam||new T.PerspectiveCamera(38,W/HH,.1,160)}
 // 找一個沒被牆擋住的角度，從側前方低一點拍
 const cr=P.car,D=cr?7.4:4.3,bx=P.x,bz=P.z,r0=cr?cr.r:P.ry;let b=null,bs=-1;for(let i=0;i<10;i++){const a=r0+(i%2?-1:1)*(.55+(i>>1)*.42),u=Math.sin(a),v=Math.cos(a),q=Math.min(D,Gd.los(bx,bz,u,v,D,1)-.35),sc=q-(i>>1)*.35;if(q>1.7&&sc>bs){bs=sc;b=[a,q]}}if(!b)b=[r0+.6,2.2];const[a,q]=b,gy=Sw.isU(bz)?0:0;cam.position.set(bx+Math.sin(a)*q,(cr?1.9:1.45)+gy,bz+Math.cos(a)*q);cam.lookAt(bx+Math.sin(r0)*(cr?0:.35),cr?.9:1.12,bz+Math.cos(r0)*(cr?0:.35));cam.updateMatrixWorld();
 // 拍照分好幾步做：畫一次、等顯示卡把資料送回來、一段一段轉成黑白，遊戲不會停住
 const tg=r.getRenderTarget(),gl=r.getContext(),px=new Uint8Array(W*HH*4),dk=key(G.S.day),wh=at(),nap=()=>new Promise(f=>setTimeout(f,12));cam.layers.mask=3;try{r.setRenderTarget(rt);r.clear();r.render(X.scene,cam);r.setRenderTarget(tg);{const p=r.readRenderTargetPixelsAsync(rt,0,0,W,HH,px);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);await p;gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null)}
  const cv=document.createElement('canvas');cv.width=W;cv.height=HH;const x=cv.getContext('2d'),im=x.createImageData(W,HH);
  // 變成黑白，拉開明暗，加一點報紙的顆粒
  const h=new Uint32Array(256),Y=new Uint8Array(W*HH),LT=new Uint8Array(256);for(let i=0;i<256;i++){const l=i/255;LT[i]=dr?i:clamp((l<.0031308?l*12.92:1.055*Math.pow(l,1/2.4)-.055)*255,0,255)}for(let y=0;y<HH;y++){for(let i=0;i<W;i++){const s=((HH-1-y)*W+i)*4,q=LT[px[s]*.3+px[s+1]*.59+px[s+2]*.11|0];Y[y*W+i]=q;h[q]++}if(y%50==49)await nap()}let lo=0,hi=255,n=0;const T_=W*HH;while(n<T_*.02)n+=h[lo++];n=0;while(n<T_*.015)n+=h[hi--];const k=235/Math.max(40,hi-lo),d=im.data;
  for(let y=0;y<HH;y++){const w=y/HH-.5;for(let u=0;u<W;u++){const i=y*W+u,e=u/W-.5;d[i*4]=d[i*4+1]=d[i*4+2]=(14+(Y[i]-lo)*k)*(1-.55*(e*e+w*w))+(Math.random()-.5)*20;d[i*4+3]=255}if(y%40==39)await nap()}x.putImageData(im,0,0);await nap();
  const u=await new Promise((f,no)=>cv.toBlob(b=>{if(!b)return no();const q=new FileReader();q.onload=()=>f(q.result);q.onerror=no;q.readAsDataURL(b)},'image/jpeg',.62));const o=pics();o[dk]={k:j.k,w:wh,u};const ks=Object.keys(o);while(ks.length>5)delete o[ks.shift()];await nap();try{localStorage.setItem(PK,JSON.stringify(o))}catch{for(const q of Object.keys(o).slice(0,-1))delete o[q];try{localStorage.setItem(PK,JSON.stringify(o))}catch{}}}catch(e){r.setRenderTarget(tg);console.error(e)}}
export const photo=d=>pics()[key(d)]||null;
const CAP={tread:['新型發電機。牠看起來很有動力。'],cine:['觀眾看得很專心。左邊第三位的手掉了。'],nm:['夜市的燈，好幾年沒看到這麼亮了。','昨晚的廢車場。'],cure:['剛醒來的樣子。他先問的是：「今天星期幾？」'],ride:['騎著馬經過路口的人。紅燈他有停。'],car:['目擊者拍下的畫面。開車的人事後表示「牠們自己跑出來的」。','車頭現在的顏色，和出廠時不太一樣。'],mel:['記者躲在垃圾桶後面拍到的。','近身搏鬥的一刻。記者當時離得很遠，也打算繼續離得很遠。'],boss:['倒下前的最後一刻。','這張照片拍完，記者就跑了。'],horde:['昨晚的防線。','燈還亮著，人還站著。'],fish:['漁獲和漁夫。','魚表示不願意受訪。'],furn:['木屑還沒掃。'],fam:['新鄰居。','門口的燈多亮了一盞。'],dog:['好狗。','本報一致通過：好狗。'],trap:['警報響起的瞬間。'],sewer:['下水道的一角。記者不想再去第二次。'],set:['展覽一景。'],rv:['雙方會面的情形。']};

// ---- 把紀錄寫成一則一則新聞。s 分數越高越重要，h 標題，b 內文（第一段最重要）
const cn=n=>n<=10?'零一二三四五六七八九十'[n]:n<20?'十'+'零一二三四五六七八九'[n%10].replace('零',''):n<100&&n%10==0?'零一二三四五六七八九'[n/10]+'十':n<100?'零一二三四五六七八九'[n/10|0]+'十'+'零一二三四五六七八九'[n%10]:String(n);
const W=d=>d?.w&&d.w!='家裡'?d.w:'自家';
const ST={
 boss:(d)=>({s:100,h:[`${d.n}伏法`,`老兵出手，${d.n}倒下`],b:[`盤據本鎮多日的「${d.n}」昨天被擊倒。據附近居民描述，整個過程「很吵」。出手的是住在鎮中心的老兵，本人只說了一句：「總要有人去。」`,`困擾鎮民多時的「${d.n}」，昨天正式成為過去式。現場留下大量彈殼和一地說不清楚的東西，清潔隊表示目前沒有清潔隊。`]}),
 horde:(d)=>d.h?{s:88,h:[`${d.n}來襲，老兵家守住了`,`一夜沒睡，${d.n}退散`],b:[`昨晚十點，${cn(d.k||20)}多隻殭屍朝鎮中心聚集。老兵一家守到天亮，門窗雖然傷痕累累，人都還在。本報提醒讀者：木板要釘兩層，咖啡要泡濃一點。`,`「${d.n}」昨夜準時抵達，也準時離開。專家原本預估防線撐不過午夜，專家本人目前下落不明。`]}:{s:70,h:[`${d.n}經過本鎮，老兵不在家`],b:[`昨晚屍群照例上門，屋主當時人在${W(d)}。記者敲門三次，應門的不是屋主。`]},
 fall:(d)=>({s:92,h:['老兵倒下，隔天又站起來了','又見老兵：他說他還好'],b:[`老兵昨天在${W(d)}倒下。鎮民原本已經開始準備花圈，沒想到他自己走回家，還順路問了一句有沒有剩飯。花圈目前以半價出售。`,`昨天有人在${W(d)}看見老兵一動也不動。幾小時後，同一個人在家門口跟他打了招呼。目擊者表示需要坐一下。`]}),
 raid:(d)=>d.r=='win'?{s:97,h:['深夜搶匪上門，空手而回','「走錯門了」：夜襲失敗'],b:[`昨晚，一群人摸黑闖進老兵家，${d.k?`留下${cn(d.k)}個人`:'連鞋子都沒穿好'}就撤了。據了解，他們來自${WN(d)}，雙方先前有些「帳」沒算清楚。`]}:{s:95,h:['半夜遭搶，老兵家少了東西',`${WN(d)}的人來過了`],b:[`昨晚老兵家遭人闖入，${d.t?`損失${d.t}`:'櫃子被翻得亂七八糟'}。知情人士指出，對方來自${WN(d)}，這是在討之前的一筆帳。老兵表示：「我記住了。」`]},
 rvally:(d)=>({s:82,h:[`老兵與${WN(d)}握手結盟`,`${d.n}：「以後就是自己人」`],b:[`老兵昨天和${WN(d)}的領頭${d.n}談妥，雙方結為盟友。往後屍群上門，${WN(d)}會派人過來幫忙。簽約儀式從簡，合約寫在一片引擎蓋上。`]}),
 rvwar:(d)=>({s:84,h:[`${WN(d)}放話：等著瞧`,'鎮上兩邊人馬撕破臉'],b:[`老兵和${WN(d)}昨天正式鬧翻。${d.n}在大門口對記者說：「他拿走的，我們會去拿回來。」本報建議讀者近期晚上不要在外面逗留，也不要在裡面睡太熟。`]}),
 rvpeace:(d)=>({s:64,h:[`一筆勾銷：老兵與${WN(d)}和解`],b:[`老兵昨天帶著一批東西去${WN(d)}，雙方談了很久。${d.n}最後說：「東西收下，人就不記了。」鎮上今晚可以好好睡覺。`]}),
 rvsteal:(d)=>({s:50,h:[`${WN(d)}東西不見，懸賞抓小偷`],b:[`${WN(d)}昨天發現倉庫少了東西，正在查是誰拿的。提供線索的人可以得到一個輪胎。本報知道是誰，但是本報不說。`]}),
 rvmeet:(d)=>({s:48,h:[`${WN(d)}來了一群人`,`新鄰居進駐${WN(d)}`],b:[`${WN(d)}最近升起炊煙。帶頭的人叫${d.n}，手下七、八個人，有攤子可以換東西。老兵昨天親自去打了招呼，雙方都沒有拔槍，算是好的開始。`]}),
 rvhelp:(d)=>({s:56,h:[`${WN(d)}派人助陣`],b:[`昨晚屍群來襲，${WN(d)}有${cn(d.k||2)}個人扛著傢伙到場幫忙。問他們為什麼來，他們說：「講好的。」`]}),
 sgwin:(d)=>({s:120,h:['守住了！感染爆發夜過去了',`第${cn(d.s)}階段，老兵家還在`],b:[`昨晚時鐘停了很久。再開始走的時候，住宅區外面躺滿了屍體，老兵家的燈還亮著。有人問他怎麼辦到的，他說：「門要釘好，人不要走開。」`]}),
 sgfail:(d)=>({s:118,h:['爆發夜失守，老兵家門窗全毀'],b:['昨晚的屍群遠超過預期，防線沒有撐住。十二個小時後，牠們自己散了。老兵還活著，正在找釘子。下一次是三十天後。']}),
 wallwin:(d)=>({s:140,h:['死守成功：那個東西倒下了','沒有人再往後退'],b:['目擊者說，牠比電線桿還高，身上長滿了門板和鋼筋，像是把整座小鎮的防線穿在身上。牠倒下兩次。第二次之後，沒有再站起來。聽到消息，鎮外又有幾群人決定搬過來。']}),
 rvresc:(d)=>({s:88,h:[`${WN(d)}的人救了老兵一命`,'倒下的人又站起來了'],b:[`老兵昨天倒在外面，${WN(d)}的人及時趕到，幾個人把殭屍引開，${d.n}把他扶了起來。問到為什麼要冒險，${d.n}說：「看到了，總不能當沒看到。」`]}),
 rvsup:(d)=>({s:58,h:[`${WN(d)}答應出人`],b:[`老兵向${WN(d)}請求支援，對方派出${cn(d.n||3)}個人，任務是${d.t}。據了解，雙方談了不到十分鐘。`]}),
 dog:(d)=>({s:78,h:[`老兵家添新成員：${d.n}`,'流浪狗找到家了'],b:[`在鎮上流浪多日的${d.b||'狗'}，昨天跟著老兵回家了，取名「${d.n}」。牠對新環境相當滿意，已經把沙發佔走一半。`,`本報昨天證實，老兵家多了一隻狗，名叫「${d.n}」。編輯部為此召開緊急會議，結論是牠很可愛。`]}),
 fam:(d)=>({s:72,h:[`${d.n}搬進老兵家`,`前${d.j}獲救，今起有地方睡`],b:[`受困多日的${d.j}${d.n}，昨天被老兵帶回家。${d.n}表示：「終於可以把鞋子脫掉。」老兵家目前住了${cn(d.c||1)}個人，廁所只有一間。`]}),
 room:(d)=>({s:46,h:['老兵家又大了一點','老兵家增建，鄰居沒有抗議'],b:[`老兵昨天在自己家旁邊加蓋了一間 ${d.n} 平方公尺的房間。沒有申請執照，也沒有人可以申請。`,`鐵鎚聲從早響到晚，老兵家多了一間房。記者想問那間要做什麼用，他說先蓋再說。`]}),
 dig:(d)=>({s:42,h:['老兵往地下發展','地底傳來敲擊聲，不是殭屍'],b:[`老兵昨天在自家地下室往外挖了 ${d.n} 平方公尺。挖出來的石塊堆在門口，歡迎自取。`,`附近居民反映地板會震動。經查證是老兵在挖地下室，請大家放心睡覺。`]}),
 fdie:(d)=>({s:90,h:[`悼${d.n}`],b:[`${d.n}昨天離開了我們。認識的人說，他總是最後一個去吃飯。本報今天的版面留一塊空白給他。`]}),
 fight:(d)=>({s:34,h:[`${d.a}與${d.b}口角，起因是${d.w}`],b:[`老兵家昨天傳出爭吵聲，起因是${d.w}。${d.a}和${d.b}各執一詞，本報兩邊都採訪了，兩邊都說是對方先開始的。`]}),
 trap:(d)=>({s:66,h:['廣播說有免費物資，結果是陷阱',`${d.w||'鎮上'}警報大作`],b:['老兵昨天循著廣播前往領取物資，到場後喇叭大響，整條街的殭屍都來了。本報再次提醒：這個世界上沒有免費的東西，連本報都要一顆子彈。']}),
 rescue:()=>({s:44,h:['廣播求救是真的，人找到了'],b:['昨天收到的求救廣播經查證屬實。這是本月第一則屬實的廣播，編輯部考慮裱框。']}),
 camp:()=>({s:42,h:['帳篷裡的人沒等到早上'],b:['老兵昨天趕到廣播中的地點，帳篷還在，人已經不是人了。請讀者被咬之後不要瞞著大家。']}),
 set:(d)=>({s:60,h:[`老兵家開展：「${d.n}」`,`收藏家的誕生：${d.n}`],b:[`老兵昨天湊齊了「${d.n}」，擺在自家客廳對外開放。門票一顆子彈，看完不滿意可以退一半。目前參觀人次：一。`]}),
 dlv:(d)=>({s:36,h:[`${d.n}長大了`],b:[`老兵家的${d.n}又大了一號，記者目測，現在已經能把記者撲倒。記者是躺著寫下這段話的。`]}),
 dsk:(d)=>({s:40,h:[`${d.n}學會「${d.s}」`],b:[`經過多次練習和大量零食，${d.n}昨天學會了「${d.s}」。老兵說牠很聰明，牠說汪。`]}),
 tread:()=>({s:55,h:['老兵家出現新型發電機','「牠自己要跑的」：綠能新紀元'],b:['老兵昨天在院子裡裝了一台跑步機，裡面關著一隻殭屍，前面吊著一塊肉。據了解，這台機器一小時可以發好幾度電，唯一的缺點是半夜會喘氣。']}),
 tesc:()=>({s:58,h:['發電機跑了','老兵家停電，原因：員工離職'],b:['老兵家的殭屍發電機昨天撞開籠子離開。初步調查，起因是有人忘了換肉。專家提醒：不管是養狗還是發電，都要記得餵。']}),
 fox:(d)=>({s:29,h:['家禽失竊，狐狸涉嫌重大'],b:[`老兵家昨晚少了${d.n||'一隻家禽'}。現場留下幾根羽毛和一排小腳印。狐狸沒有回應本報的採訪，但是牠看起來很飽。`]}),
 cine:(d)=>({s:72,h:[`《${d.n}》昨晚重映，座無虛席`,'露天電影院開張，觀眾秩序良好'],b:[`星光露天電影院昨晚放映《${d.n}》，現場來了${d.k>=10?cn(Math.min(99,d.k)):'幾'}位觀眾，全程沒有人講話、沒有人滑手機，是本鎮多年來水準最高的一場。散場時觀眾集體回頭，記者先走一步。`,`《${d.n}》昨晚在露天電影院放映。觀眾看得很專心，有人看到一半手掉下來也沒有去撿。片尾字幕跑完，全場一起站著不走，老兵決定從後門離開。`]}),
 nmk:()=>({s:52,h:['廢車場夜市，昨晚開張'],b:['廢車場昨晚辦了夜市，有打氣球、套圈圈、撈金魚，還有現烤香腸。攤商表示不收現金，因為現金現在只能拿來生火。']}),
 nmw:(d)=>({s:86,h:['夜市遇襲，攤商和客人一起擋下來',`${cn(Math.min(99,d.k||10))}隻殭屍闖夜市，香腸攤毫髮無傷`],b:[`昨晚廢車場夜市辦到一半，燈光和音樂引來${cn(Math.min(99,d.k||10))}隻殭屍。攤商、客人和老兵一起把牠們擋在外面。烤香腸的老闆說，他從頭到尾沒有讓火熄掉。活動後來照常舉行，還放了煙火。`]}),
 nmb:(d)=>({s:33,h:['夜市出現高手，氣球攤老闆臉色難看'],b:[`有人昨晚在夜市打氣球拿下 ${d.n} 分，抱著獎品離開。老闆說飛鏢沒有動過手腳，記者射了三次，三次都飛回來。`]}),
 form:()=>({s:80,h:['生技大樓流出一份文件','也許牠們還有救？'],b:['老兵昨天從恆生生技大樓帶出一份配方。內容本報看不懂，只看懂最後一行手寫的字：「他們都還在裡面。」本報今天沒有笑話。']}),
 cure:(d)=>({s:98,h:[`${d.j}${d.n}回來了`,`${d.n}：「我都記得」`],b:[`昨天，${d.j}${d.n}從殭屍變回了人。${d.k==1?'這是本鎮第一例。':`到昨天為止，本鎮已經有${cn(d.k)}個人回家。`}${d.f?'她':'他'}說那段日子像在水底，聽得見，喊不出來。被問到最想做什麼，${d.f?'她':'他'}想了很久，說想先洗個澡。`,`${d.n}昨天回家了。老兵打完針，在旁邊站了很久。${d.n}說，每一個從身邊經過的人${d.f?'她':'他'}都記得，誰動過手，誰沒有動手，也都記得。`]}),
 lit:(d)=>({s:93,h:[`${d.s}的燈亮了`,`${d.s}昨晚有光`],b:[`昨天晚上，${d.s}的路燈和窗戶一盞一盞亮起來。住在那裡的${d.n}說，${d.f?'她':'他'}只是回家打開開關。${d.k>=12?'現在，整座鎮沒有一條街是黑的。':`全鎮十二條街，現在有${cn(d.k)}條亮著。`}`]}),
 dfind:(d)=>({s:30,h:[`鼻子比地圖好用：${d.n}又找到東西`],b:[`${d.n}昨天對著一面牆叫個不停，撬開之後裡面真的有補給。本報記者也對著牆叫了十分鐘，一無所獲。`]}),
 dbait:(d)=>({s:46,h:[`忠犬${d.n}引開屍群`],b:[`昨天老兵一度被團團圍住，${d.n}衝出去大叫，把整群殭屍帶去街尾，自己再繞路跑回來。事後獲得罐頭一個。`]}),
 cook:(d)=>({s:20,h:[`今日美食：${d.n}`],b:[`老兵昨晚端出「${d.n}」。美食版記者吃了三碗，評語是「還有嗎」。`]}),
 furn:(d)=>({s:19,h:[`老兵自製${d.n}`],b:[`老兵昨天在家敲敲打打，做出一件${d.n}。鄰居抱怨太吵，不過抱怨的鄰居已經不太會說話了。`]}),
 carmod:(d)=>({s:26,h:[`老兵的車裝了${d.n}`],b:[`老兵昨天替愛車裝上${d.n}。監理站沒有表示意見，因為監理站沒有人。`]})};
function stories(N){const o=[],S=G.S,C=N.c;for(const[k,d]of N.e){const f=ST[k]?.(d);if(f)o.push(f)}
 const km=((S.km||0)-(N.km||0))/1000,sr=Math.max(0,Object.keys(S.sr||{}).length-(N.sr||0)),w=N.c0||{};
 if(C.carM>=3)o.push({s:48+Math.min(34,C.carM*3),h:[`${w.n}衝進屍群，${cn(C.carM)}隻殭屍受害`,`${w.w}重大車禍，${cn(C.carM)}隻送不了醫`],b:[`昨天${w.w}發生嚴重車禍。一輛${w.n}高速衝進屍群，${cn(C.carM)}隻殭屍當場倒地。駕駛沒有受傷，酒測值為零，心情良好。`,`一輛${w.n}昨天在${w.w}「不小心」撞上${cn(C.carM)}隻殭屍。交通隊表示，號誌燈已經壞了好幾天，責任難以釐清。`]});
 if(N.f)o.push({s:N.f.r?62:26+Math.min(22,N.f.kg*3),h:N.f.r?[`${N.f.kg.toFixed(1)} 公斤！老兵刷新${N.f.n}紀錄`]:[`老兵昨天釣到${N.f.n}`],b:[`老兵昨天在水邊坐了很久，拉起一條 ${N.f.kg.toFixed(1)} 公斤的${N.f.n}${C.fish>1?`，全天共釣到 ${C.fish} 條`:''}。圍觀民眾零人，圍觀殭屍數隻，都很安靜。`]});
 if(C.k>=8)o.push({s:28+Math.min(42,C.k),h:C.gun>C.mel?[`槍聲不斷，昨日清掉 ${C.k} 隻`]:C.mel?[`不花一顆子彈：昨日清掉 ${C.k} 隻`,`老兵昨日擊倒 ${C.k} 隻殭屍`]:[`老兵昨日擊倒 ${C.k} 隻殭屍`],b:[C.gun>C.mel?`昨天鎮上槍聲斷斷續續，本報統計共有 ${C.k} 隻殭屍倒下。撿彈殼的小販說，這是他生意最好的一天。`:C.mel?`據本報統計，昨天共有 ${C.k} 隻殭屍被老兵清除，其中 ${C.mel} 隻是近身解決。健身專家表示，這比跑步有效。`:`據本報統計，昨天共有 ${C.k} 隻殭屍被老兵清除，沒有一隻是用手解決的。交通隊拒絕評論。`]});
 if(C.sewer)o.push({s:40,h:['馬路底下有人走動','下水道一日遊，本報不推薦'],b:['昨天有人看見老兵掀開人孔蓋爬了下去，很久之後從另一條街冒出來，身上的味道比人先到。他說底下四通八達，只是老鼠不太友善。']});
 if(sr>=3)o.push({s:22+Math.min(16,sr*2),h:[`老兵一天逛了 ${sr} 間房子`],b:[`老兵昨天走訪 ${sr} 間房屋，每一間都仔細翻過。屋主們沒有提出告訴。`]});
 if(km>=1.5)o.push({s:17+Math.min(14,km*2),h:[`一日行車 ${km.toFixed(1)} 公里`],b:[`老兵昨天開車跑了 ${km.toFixed(1)} 公里，沿途按規定靠右，沒有打方向燈。`]});
 if(C.crop>=2)o.push({s:21,h:['後院豐收'],b:[`老兵家的菜園昨天收成 ${C.crop} 份。農業版記者表示，這是目前全鎮唯一還有人澆水的田。`]});
 if(C.wall>=3)o.push({s:26,h:['施工噪音，半條街都聽得到'],b:[`老兵昨天敲掉了 ${C.wall} 面牆。殭屍聞聲前來圍觀，現場沒有設置圍籬。`]});
 if(C.dfetch>=3)o.push({s:23,h:['狗狗送貨到府'],b:[`老兵家的狗昨天來回跑了 ${C.dfetch} 趟，把街上的東西一樣一樣叼回家。物流業者表示壓力很大。`]});
 if(C.rvdeal)o.push({s:27,h:['廢車場市集，生意不錯'],b:['老兵昨天到廢車場的攤子換了東西。雙方討價還價很久，最後都覺得自己賺到了。']});
 return o.sort((a,b)=>b.s-a.s)}
const QUIET=[['無事','昨天沒有新聞。本報查證了一整天，確定真的沒有新聞。老兵待在家裡，門窗都關著，煙囪有煙。對大家來說，這就是最好的新聞。'],['老兵在家休息','記者昨天在老兵家外面站了八個小時，只看到窗簾動了兩次。無事可報，記者自己帶的飯糰倒是不錯吃。']];
const AD=[['出租','兩房一廳，採光好，因為沒有屋頂。看屋請自備武器。'],['徵才','本報誠徵送報員一名，會跑、會躲，能配合日出前上班。前任已離職。'],['尋物','遺失左手手套一隻，裡面的手也請一起歸還。'],['二手','輪椅一台，八成新。原主人現在走得很快。'],['開課','太極班照常上課。學員動作都很慢，老師很滿意。'],['啟事','對街三樓每晚彈鋼琴的那位：很好聽，請不要停。'],['道歉','上一期說「殭屍不會開門」，刊登有誤，特此更正。'],['徵友','單身，有發電機。意者敲門三長兩短。'],['收購','高價收購乾電池、鹽、還能聽的錄音帶。'],['餐廳','金龍餐館即日起歇業，原因請看門口。'],['健身','每天逃跑四十分鐘，一週就有感。免報名費。'],['拍賣','校車一輛，附學生，不拆賣。'],['提醒','人孔蓋掀開後請蓋回去。已經有兩位讀者反映。'],['感謝','謝謝昨天把門關好的人。你救了整條街。'],['修繕','修屋頂、補牆、釘木板。白天服務，晚上不接電話。'],['寵物','走失烏龜一隻，應該還在附近。']];
const LUCK=['宜：待在家。忌：按喇叭。','宜：釣魚。忌：把腳伸進水裡。','宜：囤水。忌：相信免費的東西。','宜：早睡。忌：一個人去地下室。','宜：修窗戶。忌：對著窗戶發呆。','宜：開車。忌：停車。','宜：和家人吃飯。忌：把最後一塊吃掉。','宜：走路放輕。忌：打噴嚏。','宜：整理背包。忌：背太重。','宜：磨刀。忌：在床上磨刀。'];

// 出刊：把昨天的紀錄變成一份報紙
export function issue(day){const S=G.S,N=nd(),L=stories(N),sd=(day*7919+(S.seed||0))%1e6,p=(a,k)=>a[(sd*31+k*977)%a.length];const f=(e,i)=>({h:p(e.h,i),b:p(e.b,i+3)});let lead,rest=L;const sg=G.hooks.sgn?.(day);if(sg)lead=sg;else if(L.length&&L[0].s>=19){lead=f(L[0],0);rest=L.slice(1)}else{const q=p(QUIET,1);lead={h:q[0],b:q[1]}}const seen=new Set([lead.h]);const mi=[];for(const e of rest){const q=f(e,mi.length+1);if(seen.has(q.h))continue;seen.add(q.h);mi.push(q);if(mi.length>=3)break}
 const hd=(S.hordes||[]).filter(h=>!h.done&&h.day>=S.day).sort((a,b)=>a.day-b.day)[0];const wx=(S.rain?'有雨，記得收集雨水':'晴，視線良好');const a0=sd%AD.length,ads=[AD[a0],AD[(a0+5)%AD.length]];if(mi.length<2)ads.push(AD[(a0+9)%AD.length]);if(g.gridOut()){const n=cn(Math.max(1,Math.round(g.gridNext()/60)));ads.unshift(['停電公告',g.gridOn()?`目前有電，大約${n}個小時後會停。要煮飯、要加油的人請把握。`:`目前停電，大約${n}個小時後恢復。冰箱門請少開。`])}
 const o={d:day,n:(S.npn_||0)+1,l:lead,m:mi,a:ads,k:p(LUCK,5),w:wx,f:hd?hd.day==S.day?`今晚十點，${hd.n}。請提早回家。`:`距離下一波屍群還有 ${hd.day-S.day} 天。`:'近期沒有屍群消息。',p:photo(day)?.k||''};S.npn_=o.n;S.np=[...(S.np||[]).slice(-6),o];S.nd=null;nd();S.npu=S.day;best=0;return o}
export function morning(){const S=G.S;if(!on()&&S.day!=4||S.day<2||S.phase=='prep'){S.nd=null;return}const o=issue(S.day-1);if(S.day==4)special(o)}
// 第 4 天的特別頭條：撤離和根除要用的東西在哪裡。看過之後報紙會收進背包
export const EV=[['r_bat','庫房'],['r_board','庫房'],['r_ant','天線塔下的置物櫃']],RT=[['disc1','辦公室'],['disc2','辦公室'],['disc3','倉庫'],['c4','']];
function special(o){const S=G.S,at=[];for(const[L,g_]of[[EV,'e'],[RT,'r']])for(const[k,rm]of L)for(const f of TN.fur.values()){if(!f.q?.includes(k))continue;const b=f.b,n=b?.yard||k=='r_ant'?'軍營':b?.name||'軍營';if(at.some(a=>a[1]==k&&a[2]==n))continue;at.push([g_,k,n,rm||{gun:'槍櫃',police:'軍械室'}[b?.plan]||(/獵|槍/.test(n)?'槍櫃':/警/.test(n)?'軍械室':'倉庫'),Math.round(b?.cx??f.x),Math.round(b?.cz??f.z)])}
 o.sp=1;if(!QUIET.some(q=>q[0]==o.l.h))o.m=[o.l,...o.m].slice(0,3);o.l={h:'離開這裡，或者讓它停下來',b:'本報查了三天，這份頭版沒有笑話。軍方還有直升機在天上找人：把軍用無線電修好，就能叫一台下來，把人「撤離」。另外，屍變是從恆生生技大樓的培養槽出來的，拿到三份資料碟和兩顆 C4，就能把它「根除」。東西在哪裡，本報都問到了，照著下面的地圖去拿。'};o.at=at;S.np4=o}
// 還沒看的報紙：第 4 天那份會一直等到你看過
export const unread=()=>{const S=G.S;if(!S)return null;if(S.np4&&!S.np4r)return S.np4;return on()&&S.npu===S.day?S.np?.at(-1):null};
export const read=o=>{const S=G.S;if(!S)return;const l=S.np?.at(-1);if(!o||o.n===l?.n)S.npu=0;if(o?.sp&&!S.np4r){S.np4r=1;O.give('news4');G.ui.toast?.('報紙收進背包了，隨時可以再打開看')}};
export const list=()=>{const L=G.S?.np||[],q=G.S?.np4;return q&&!L.some(o=>o.n===q.n)?[q,...L]:L};

// ---- 門口的報紙、每一格
let ob=null,wT=0,was=null,told=0;
const spot=()=>{const o=TN.home.ops.find(o=>o.front);if(!o)return null;const k=o.out*.95;return[o.x+(o.ax?.42:k),o.z+(o.ax?k:.42),o]};
export function clear(){ob?.removeFromParent();ob=null;was=null;job=null;best=0;run=mel=0}
export function tick(dt){const S=G.S;if(!S||G.title){if(ob)clear();return}if(was!==S){clear();was=S;told=S.npu||0}if(job&&performance.now()>job.t)shoot();if((wT-=dt)>0)return;wT=.5;const u=unread();if(u&&!ob&&A.geo.npaper){const p=spot();if(p){ob=new T.Mesh(A.geo.npaper,A.mats.prop);ob.position.set(p[0],.045,p[1]);ob.rotation.y=.5;ob.receiveShadow=true;X.scene.add(ob)}}else if(!u&&ob){ob.removeFromParent();ob=null}
 if(u&&told!==S.npu&&!G.sleep&&!G.paused&&!G.P.dead){told=S.npu;G.ui.newsCard?.(u);sfx('page',.6)}}
export function acts(add){if(!ob)return;const P=G.P,d=Math.hypot(ob.position.x-P.x,ob.position.z-P.z);if(d<1.5)add(d*.4,ob.position.x,ob.position.z,0,()=>({x:ob.position.x,z:ob.position.z,y:.35,n:'門口的報紙',acts:[{n:'看早報',do:()=>G.ui.open('news'),off:null}]}))}

// ---- 特別頭條的地圖：黑白的小鎮，編號對應下面的清單
async function where(x,o,{y,M,CW,INK,PA,ft,text,rule}){const mp=G.ui.newsMap?.();const pt=[];for(const a of o.at){let p=pt.find(p=>Math.hypot(p.x-a[4],p.z-a[5])<26);if(!p)pt.push(p={x:a[4],z:a[5],i:pt.length+1});a.i=p.i}
 rule(y,5);y+=24;if(mp){const h=Math.round(CW*mp.h/mp.w),k=CW/mp.w;x.save();x.filter='grayscale(1) contrast(1.15)';x.drawImage(mp.c,mp.sx,mp.sy,mp.sw,mp.sh,M,y,CW,h);x.filter='none';x.globalCompositeOperation='multiply';x.fillStyle='#ece4cc';x.fillRect(M,y,CW,h);x.restore();x.strokeStyle=INK;x.lineWidth=3;x.strokeRect(M,y,CW,h);x.textAlign='center';for(const q of[...pt].reverse()){const a=M+(q.x-mp.x0)*k,b=clamp(y+(q.z-mp.z0)*k,y+32,y+h-32);x.beginPath();x.arc(a,b,27,0,7);x.fillStyle='#a5281c';x.fill();x.lineWidth=5;x.strokeStyle=PA;x.stroke();x.fillStyle='#fff';ft(800,38,1);x.fillText(q.i,a,b-20)}const H=TN.home,a=M+(H.cx-mp.x0)*k,b=y+(H.cz-mp.z0)*k;ft(900,30);const w=x.measureText('你家').width+20;x.fillStyle=INK;x.fillRect(a-w/2,b-20,w,40);x.fillStyle=PA;x.fillText('你家',a,b-15);x.textAlign='left';x.fillStyle=INK;y+=h+24}
 const w=(CW-46)/2;let my=y;[['e','撤離','三樣湊齊，用家裡的無線電叫直升機（第 5 天起）'],['r','根除','三份資料碟和兩顆 C4，帶去恆生生技大樓十樓的主反應槽']].forEach(([g_,n,t],i)=>{const a=M+i*(w+46);ft(900,46);x.fillStyle='#a5281c';x.fillText(n,a,y);x.fillStyle=INK;ft(500,31);let q=text(t,a,y+62,w,46)+10;for(const e of o.at){if(e[0]!=g_)continue;x.beginPath();x.arc(a+20,q+22,20,0,7);x.fillStyle='#a5281c';x.fill();x.fillStyle='#fff';x.textAlign='center';ft(800,28,1);x.fillText(e.i,a+20,q+7);x.textAlign='left';x.fillStyle=INK;ft(900,34);q=text(ITEMS[e[1]].n,a+54,q+2,w-54,44);ft(500,31);q=text(e[2]+(e[3]?'・'+e[3]:''),a+54,q,w-54,42)+14}my=Math.max(my,q)});x.fillRect(M+w+22,y,2,my-y-10);return my+18}
// ---- 印出來：一張 1080 寬的圖
const TF='"Qianye TC","Noto Sans TC","PingFang TC",sans-serif',NF='"Qianye Num","Qianye TC",sans-serif';
export async function paper(o){try{await Promise.all([document.fonts.load('900 60px "Qianye TC"','小鎮早報'),document.fonts.load('500 40px "Qianye TC"','小鎮早報'),document.fonts.load('800 40px "Qianye Num"','0123')])}catch{}
 const W=1080,M=56,CW=W-M*2,cv=document.createElement('canvas');cv.width=W;cv.height=o.sp?4200:2600;const x=cv.getContext('2d');const INK='#24211a',PA='#e8e1cb';const ft=(w,s,n)=>x.font=`${w} ${s}px ${n?NF:TF}`;
 // 中文斷行：標點不放行首
 const SG=self.Intl?.Segmenter?new Intl.Segmenter('zh-Hant',{granularity:'word'}):null;const wrap=(t,w,wd)=>{const L=[];let l='';for(const ch of wd&&SG?[...SG.segment(t)].map(s=>s.segment):t){if(ch=='\n'){L.push(l);l='';continue}if(x.measureText(l+ch).width>w&&!'，。、；：？！」』）…'.includes(ch)&&l){let h='';if(/[「『（《]$/.test(l)&&l.length>1){h=l.at(-1);l=l.slice(0,-1)}L.push(l);l=h+ch.trimStart()}else l+=ch}if(l)L.push(l);return L};
 /* 標題：每行長短差不多，不會只剩一個字掉到下一行 */const bal=(t,w)=>{const n=wrap(t,w,1).length;if(n<2)return w;let a=w*.4,b=w;for(let i=0;i<9;i++){const m=(a+b)/2;wrap(t,m,1).length<=n?b=m:a=m}return b+2};const text=(t,a,y,w,lh,wd)=>{for(const l of wrap(t,w,wd)){x.fillText(l,a,y);y+=lh}return y};const rule=(y,h=3,a=M,w=CW)=>{x.fillRect(a,y,w,h)};
 x.fillStyle=PA;x.fillRect(0,0,W,cv.height);x.fillStyle=INK;x.textBaseline='top';let y=46;
 ft(500,27);x.textAlign='left';x.fillText(`第 ${o.n} 號`,M,y+8);x.textAlign='right';x.fillText(`第 ${o.d+1} 天早上`,W-M,y+8);x.textAlign='center';x.fillText('售價：一顆子彈',W/2,y+8);y+=52;rule(y,3);y+=16;
 ft(900,150);const tl='小鎮早報',tw=[...tl].map(q=>x.measureText(q).width),gap=(CW-60-tw.reduce((a,b)=>a+b,0))/3;x.textAlign='left';let tx=M+30;[...tl].forEach((q,i)=>{x.fillText(q,tx,y);tx+=tw[i]+gap});y+=172;rule(y,8);y+=13;rule(y,2);y+=17;
 ft(500,28);x.textAlign='left';x.fillText(`天氣：${o.w}`,M,y);x.textAlign='right';x.fillText(o.f,W-M,y);y+=50;rule(y,2);y+=34;
 x.textAlign='left';let hs=92;ft(900,hs);while(hs>62&&wrap(o.l.h,CW).length>2){hs-=6;ft(900,hs)}y=text(o.l.h,M,y,bal(o.l.h,CW),hs*1.22,1)+18;
 const ph=photo(o.d);if(ph?.u){const im=new Image();await new Promise(r=>{im.onload=r;im.onerror=r;im.src=ph.u});if(im.width){const h=Math.round(CW*im.height/im.width*.93);x.save();x.beginPath();x.rect(M,y,CW,h);x.clip();const sc=CW/im.width;x.drawImage(im,M,y-(im.height*sc-h)/2,CW,im.height*sc);x.globalCompositeOperation='multiply';x.fillStyle='#ece4cc';x.fillRect(M,y,CW,h);x.restore();x.strokeStyle=INK;x.lineWidth=3;x.strokeRect(M,y,CW,h);y+=h+14;ft(500,29);x.fillStyle='#57513f';const cp=CAP[ph.k]||['本報記者攝。'];y=text(`▲ ${ph.w}。${cp[(o.d+o.n)%cp.length]}`,M,y,CW,42)+16;x.fillStyle=INK}}
 ft(500,42);y=text(o.l.b,M,y+4,CW,66)+26;
 if(o.sp&&o.at)y=await where(x,o,{y,M,CW,INK,PA,ft,text,rule});
 if(o.m.length){rule(y,5);y+=30;const n=Math.min(2,o.m.length),g_=46,w=(CW-g_*(n-1))/n;let my=y;o.m.slice(0,n).forEach((m,i)=>{const a=M+i*(w+g_);ft(900,48);let q=text(m.h,a,y,bal(m.h,w),60,1)+12;ft(500,35);q=text(m.b,a,q,w,54);my=Math.max(my,q)});if(n>1){x.fillRect(M+w+g_/2-1,y,2,my-y-10)}y=my+22;if(o.m[2]){rule(y,2);y+=24;ft(900,46);y=text(o.m[2].h,M,y,CW,58)+8;ft(500,35);y=text(o.m[2].b,M,y,CW,54)+20}}
 rule(y,5);y+=26;ft(900,36);x.fillText('分類廣告',M,y);y+=58;const g2=40,aw=(CW-g2*(o.a.length-1))/o.a.length;let ay=y;o.a.forEach((e,i)=>{const a=M+i*(aw+g2);ft(900,34);const w_=x.measureText(e[0]).width+22;x.fillRect(a,y,w_,48);x.fillStyle=PA;x.fillText(e[0],a+11,y+6);x.fillStyle=INK;ft(500,32);ay=Math.max(ay,text(e[1],a,y+60,aw,48))});y=ay+22;
 rule(y,2);y+=22;ft(900,34);x.fillText('今日運勢',M,y);const lw=x.measureText('今日運勢').width;ft(500,34);y=text(o.k,M+lw+26,y,CW-lw-26,50)+18;rule(y,8);y+=26;ft(500,27);x.fillStyle='#57513f';x.textAlign='center';x.fillText('《前夜防線》・這份報紙寫的是真的，大部分',W/2,y);y+=64;
 // 紙的紋路與折痕
 const H_=Math.round(y),o2=document.createElement('canvas');o2.width=W;o2.height=H_;const z=o2.getContext('2d');z.drawImage(cv,0,0);const nz=document.createElement('canvas');nz.width=nz.height=180;const nx=nz.getContext('2d'),ni=nx.createImageData(180,180);for(let i=0;i<180*180;i++){const v=110+Math.random()*70;ni.data[i*4]=v;ni.data[i*4+1]=v*.94;ni.data[i*4+2]=v*.8;ni.data[i*4+3]=16}nx.putImageData(ni,0,0);z.fillStyle=z.createPattern(nz,'repeat');z.fillRect(0,0,W,H_);for(const f of[.34,.67]){const gy=z.createLinearGradient(0,H_*f-26,0,H_*f+26);gy.addColorStop(0,'#5a4a2a00');gy.addColorStop(.48,'#5a4a2a1c');gy.addColorStop(.5,'#ffffff30');gy.addColorStop(.56,'#5a4a2a10');gy.addColorStop(1,'#5a4a2a00');z.fillStyle=gy;z.fillRect(0,H_*f-26,W,52)}const vg=z.createRadialGradient(W/2,H_/2,W*.4,W/2,H_/2,H_*.72);vg.addColorStop(0,'#8a6a3000');vg.addColorStop(1,'#8a6a3030');z.fillStyle=vg;z.fillRect(0,0,W,H_);return o2}
export const alt=o=>`小鎮早報第 ${o.n} 號。${o.l.h}。${o.l.b} ${(o.at||[]).map(a=>`${ITEMS[a[1]].n}在${a[2]}${a[3]}`).join('，')} ${o.m.map(m=>m.h+'。'+m.b).join(' ')}`;
export const fname=o=>`qianye-news-${o.n}.png`;
