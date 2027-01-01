// 4.0 鎮上的人的故事。長篇走好幾天，短篇一兩趟就能走完。
// 進度存在 S.v7.sy，房主說了算、自動同步；東西是誰拿出來的就從誰身上扣。
import {A,T,prop} from './assets.js';
import {attach} from './rig.js';
import {X,fx,puff,isPhone} from './gfx.js';
import {G,rn,pick,clamp,angd,lvl,gain,people,late} from './actors.js';
import {L_,TN,Gd,UZ} from './town.js';
import {bldAt} from './stream.js';
import {ITEMS} from './data.js';
import * as O from './ops.js';
import * as g from './game.js';
import * as Pl from './plane.js';
import {Folk,HATS,photo,look} from './folk.js';
import {character} from './assets.js';
import {ask,tell,RX,v7} from './bus.js';
import {sfx,loop} from './sfx.js';
const PI=Math.PI,HP=PI/2,say=(t,b)=>G.say(t,b);
// 一個故事的狀態：{s 走到哪一步, d 到這一步的日子, t 到這一步的分鐘, 其他選擇}
const all=()=>{const v=v7();return v.sy||(v.sy={})};
export const get=k=>G.S?.v7?.sy?.[k]||null;
const s_=k=>get(k)?.s??-1;
export const set=(k,p)=>{const d={...p};if('s'in d){d.d=G.S.day;d.t=Math.round(G.S.min)}ask('sy',{k,p:d});if(!G.auth){const a=all();a[k]={...a[k],...d}}};
RX.sy=(d,M)=>{const a=all();v7().sy={...a,[d.k]:{...a[d.k],...d.p}};if('s'in d.p)G.hooks.nw?.('sy',{k:d.k,s:d.p.s})};
const days=q=>G.S.day-(q?.d??G.S.day);
const mood=n=>{G.S.mood=clamp(G.S.mood+n,0,100)},log=t=>G.S.log.push([Math.max(0,G.S.day),t]);
const give=(k,n=1)=>{O.give(k,n);G.ui.hud()};
const hour=()=>(G.S.min/60)%24;

// ---- 地點。小鎮產生完算一次，每台裝置都一樣
let PL=null;
const free=(x,z,r=.45)=>[[0,0],[r,0],[-r,0],[0,r],[0,-r],[r*.7,r*.7],[-r*.7,r*.7],[r*.7,-r*.7],[-r*.7,-r*.7]].every(([a,b])=>!Gd.blocked(x+a,z+b));
// 屋裡：離想要的位置最近、站得下、不擋門的一點
function inn(b,ks,u=.5,v=.5,r=.45){const R=b.rooms.filter(q=>ks.includes(q.k)).sort((a,c)=>(c.x1-c.x0)*(c.z1-c.z0)-(a.x1-a.x0)*(a.z1-a.z0));for(const q of R){const tx=q.x0+(q.x1-q.x0)*u,tz=q.z0+(q.z1-q.z0)*v;let m=1e9,o=null;for(let x=q.x0+.6;x<q.x1-.5;x+=.25)for(let z=q.z0+.6;z<q.z1-.5;z+=.25){const d=Math.hypot(x-tx,z-tz);if(d>=m||!free(x,z,r)||b.ops.some(p=>p.k!='win'&&Math.hypot(p.x-x,p.z-z)<1.1))continue;m=d;o=[x,z]}if(o)return o}return[b.cx,b.cz]}
const out=(x,z,r=.5)=>{for(let d=0;d<9;d+=.4)for(let a=0;a<6.28;a+=.5){const u=x+Math.sin(a)*d,v=z+Math.cos(a)*d;if(free(u,v,r)&&!TN.blds.some(b=>u>b.x0-.3&&u<b.x1+.3&&v>b.z0-.3&&v<b.z1+.3))return[u,v]}return[x,z]};
const near=(L,x,z)=>L.slice().sort((a,b)=>Math.hypot(a.cx-x,a.cz-z)-Math.hypot(b.cx-x,b.cz-z))[0];
export function gen(){HATS.sta=[['Head','h_sta',0,1.725,.02,-.06,0,0,1.0]];HATS.plt=[['Head','h_old',0,1.655,.012,-.06,0,0,1.0],['Head','h_plt',0,1.73,.02,-.06,0,0,1.0]];HATS.gdc=[['Head','h_gdc',0,1.725,.02,-.06,0,0,1.0]];HATS.old=[['Head','h_old',0,1.655,.012,-.06,0,0,1.0]];HATS.bun=[['Head','h_bun',0,1.655,.012,-.06,0,0,1.0]];
 const E=TN.blds,by=n=>E.find(b=>b.name==n),sh=k=>E.filter(b=>b.shop==k&&b.cx>640),P={};const st=by('前夜車站'),hs=by('前夜高中'),X0=12*64,Z7=7*64;
 P.sta=out(st.cx-4,st.z1+1.1,.4);P.bench=out(st.cx+1.5,st.z1+1.1,.4);P.car3=out(15*64+34+5.2,Z7+39.6,.35);P.sch=inn(hs,'C',.3,.4);P.cls=inn(hs,'C',.55,.25);P.clsB=hs.rooms.filter(r=>r.k=='C').find(r=>P.cls[0]<r.x0||P.cls[0]>r.x1||P.cls[1]<r.z0||P.cls[1]>r.z1);if(P.clsB){const r=P.clsB;P.sch=inn({...hs,rooms:[r],ops:hs.ops,cx:hs.cx,cz:hs.cz},'C',.5,.5);delete P.clsB}
 P.pln=[16*64+50,82];P.cpt=out(P.pln[0]+4.6,P.pln[1]+5.4,.4);P.wrk=out(16*64+150+4.4,82+2.4,.4);const te=by('前夜機場');P.chart=inn(te,'O',.5,.5);
 const h=near(E.filter(b=>b.plan=='rh'),11*64+32,2*64+53);h.sy=1;P.hb=h.id;P.gran=inn(h,'L',.4,.5);P.tbl=inn(h,'L',.7,.35);P.gd=h.ops.find(o=>o.front);const ba=E.find(b=>b.plan=='hangar');P.lets=inn(ba,'E',.75,.3);
 const tel=by('東區電信局')||sh('offc')[0];P.dj=inn(tel,'Y',.93,.4,.5);P.djb=tel.id;const po=by('東區郵局');P.post=inn(po,'M',.12,.5);
 P.m1=out(E.find(b=>b.plan=='ap'&&b.cx>640).cx+5,E.find(b=>b.plan=='ap'&&b.cx>640).z1+2.6);const fl=sh('flower')[0];P.m2=inn(fl,'M',.75,.6);const ls=near(E.filter(b=>b.plan=='rg'),13*64+32,6*64+53);P.m3=out(ls.cx,ls.rot?ls.z0-2.4:ls.z1+2.4);const lh=near(E.filter(b=>b.plan=='rh'&&b.id!=P.hb),16*64+32,3*64+11);P.m4=out(lh.cx,lh.rot?lh.z0-2.4:lh.z1+2.4);const H=TN.home,hd=H.ops.find(o=>o.front&&!o.gar);P.m5=out(hd.x+2.4,H.z1+2.2);
 P.gt=L_?out(L_.temple[0]*64+20.5,L_.temple[1]*64+46):out(X0+20.5,4*64+46);const sl=sh('salon')[0];P.hr=inn(sl,'M',.5,.42);P.hrb=sl.id;P.ph=out(11*64+30,5*64-6.8,.5);const bk=sh('bakery')[0];P.ck=inn(bk,'M',.5,.3);const ap=E.filter(b=>b.plan=='ap').sort((a,b)=>Math.hypot(a.cx-bk.cx,a.cz-bk.cz)-Math.hypot(b.cx-bk.cx,b.cz-bk.cz))[0];P.ckt=inn(ap,'L',.5,.5);P.ckn=ap.name;P.bkn=bk.name;const bn=by('前夜銀行');P.gd1=inn(bn,'M',.62,.62);P.gdb=bn.id;P.vlt=inn(bn,'R',.5,.5);
 PL=P;TN.sy=P;TN.plane={x:P.pln[0],z:P.pln[1],r:0};Pl.place(P)}
export const place=k=>PL?.[k];

// ---- 人。v 模型 i 衣服顏色 f 女 h 戴的
const CH={
 tr:{n:'陳站長',v:'npc2',i:1,h:['old','sta'],at:'sta',ry:0,lo:'Idle_Loop',tl:['sy_broom','HandR',-.73,.42,.1,0,0,0,1],on:q=>q.s<6},
 fl:{n:'林機長',v:'npc4',i:2,h:['plt'],at:'cpt',ry:-2.4,lo:'Idle_Loop',on:q=>q.s<9},
 am:{n:'阿春婆婆',v:'npc3',i:1,f:1,h:['bun','apr'],at:'gran',ry:.4,lo:'Idle_FoldArms_Loop',on:q=>q.s<5},
 gt:{n:'阿弦',v:'npc1',i:2,h:[],at:'gt',ry:1.57,lo:'Idle_Loop',up:'Idle_Torch_Loop',gt:1,on:q=>q.s<2},
 hr:{n:'美鳳',v:'npc3',i:2,f:1,h:['apr'],at:'hr',ry:0,lo:'Idle_FoldArms_Loop',on:q=>q.s<1},
 gd:{n:'老王',v:'npc2',i:2,h:['gdc','belt'],at:'gd1',ry:0,lo:'Idle_FoldArms_Loop',on:q=>q.s<1},
 cl:{n:'許老師',v:'npc3',i:0,f:1,h:['gls'],at:'cls',ry:0,lo:'Idle_Talking_Loop',on:q=>q.s<1}};

// ---- 故事。rum 風聲、day 第幾天聽說、goal 現在要做什麼、way 要去哪裡、talk 找他說話、pts 地上的東西、end 之後
const N=(t,c,o={})=>({t:[].concat(t),c:c||[],...o});
const needs=(k,q,nd)=>{const dp=q.dp||{},o=[];for(const i in nd)o.push([i,nd[i],Math.min(nd[i],dp[i]||0)]);return o};
const left=(q,nd)=>Object.keys(nd).filter(i=>(q.dp?.[i]||0)<nd[i]);
// 一樣一樣交，帶多少先交多少
function hand(k,nd){const q=get(k)||{},dp={...q.dp};let n=0;for(const i in nd){const w=nd[i]-(dp[i]||0);if(w<=0)continue;const h=Math.min(w,O.cnt(i));if(h>0){O.pay({[i]:h});dp[i]=(dp[i]||0)+h;n+=h}}if(n){set(k,{dp});sfx('pack',.7);G.ui.hud()}return n}
const NEED={tr1:{spring:2,oil:1},tr5:{water:4,can:3},fl1:{engine:3,parts:10,wire:4},fl4:{fuel:8},am1:{rice:3,water:4},dj1:{fuel:2},dj2:{batt:6},gt0:{wire:1}};
export const ST={
tr:{n:'最後一班車',L:1,day:1,at:'sta',rum:'天黑以後，東區車站的月台還亮著一盞燈。有人在那裡掃地。',
 goal:q=>[,'幫大鐘找零件：彈簧 2、食用油 1，交給陳站長','去東邊看看停在半路的那班車，第三節車廂','到前夜高中找小滿留下的東西','把畫帶回車站給陳站長','',q.w?'等陳站長的消息':'過幾天回車站看看他'][q.s]||'',
 way:q=>[0,'sta','car3','sch','sta','sta','sta'][q.s],
 talk(q){const k='tr';switch(q.s){
  case-1:case 0:return N(['他拿著掃把，把月台從頭掃到尾，像外面什麼事都沒有。','「小心月台間隙。」','「十九點四十分那班還沒進站。誤點而已。我做了四十一年，哪一班沒有誤點過。」','「我孫女小滿在車上。八歲，自己坐車回來過暑假。我跟她說好了，爺爺會站在月台上，妳一下車就看得到。」'],[['我陪你等一下。',()=>(set(k,{s:1,w0:1}),N(['他往旁邊挪了一個位子。你們坐了很久，誰都沒有說話。','「你手巧不巧？」他忽然問。「大鐘停在七點四十。車進站的時候，鐘不能是停的。」','「要兩個彈簧，一點油。」']))],['不會有車了。',()=>(set(k,{s:1,w0:0}),N(['「我知道你的意思。」他低頭繼續掃。「可是時刻表上，還是有這一班。」','掃完一輪，他把掃把靠在牆上。','「大鐘停在七點四十。你要是找得到兩個彈簧、一點油，我想讓它走起來。車進站的時候，鐘不能是停的。」']))]]);
  case 1:return N(['「彈簧要兩個，油一點點就好。不急，車還沒來。」'],[],{nd:'tr1',ok:()=>(set(k,{s:2,dp:{}}),sfx('bell',.8),N(['他站在椅子上修了一個下午，不讓你扶。','大鐘噹了一聲，聲音在月台上轉了很久才散掉。','「這個聲音，鎮上的人聽了六十年。」','「還有一件事……我走不遠。車如果停在半路，應該就在東邊，過了倉庫那一段。你幫我去看看。第三節車廂，她都坐第三節。」']))});
  case 2:return N(['「東邊，過了倉庫。第三節車廂。」','「她有一個黃色的書包。」']);
  case 3:return N(q.b1?['「學校……她從小就乖，叫她去哪裡就去哪裡。」','「拜託你了。」']:['他把書包放在腿上，拉鍊開了又關，關了又開。','「她還記得要坐第三節。」','畫上的人帽子比頭還大。背面用鉛筆寫著：「車子不動了。阿姨說先走去學校。我把書包留著，爺爺才知道我坐的是這裡。」','「學校。」他說。「拜託你。我這雙腿，走不到那裡。」'],[],{fx:()=>{if(!q.b1){set(k,{b1:1});O.has('q_bag')&&O.pay({q_bag:1})}}});
  case 4:return N(['他把畫攤在長椅上，用手掌壓平，看了很久。','畫的背面寫著：「爺爺，老師說明天要坐車去海邊搭船。我說你會來，老師說船不能等。我把你畫在岸上，這樣你就算有來送我了。小滿」','「畫得真像。」他說。「帽子畫太大了。」','「她上船了。她在海的另外一邊。所以那班車……不會來了，對不對。」'],[['沿著鐵路一直走，可以走到海邊。',()=>(O.has('q_wall')&&O.pay({q_wall:1}),set(k,{s:5,w:1}),N(['他抬頭看鐵軌，看它一路往東，看到看不見的地方。','「四十一年，我每天看車開出去。」他說。「還沒有自己走過一次。」','「走三天，四天，總會到。你幫我準備一點水，幾個罐頭，好不好？」']))],['外面太危險了，留在這裡吧。',()=>(O.has('q_wall')&&O.pay({q_wall:1}),set(k,{s:6,w:0}),N(['「也好。」他把畫摺起來，放進制服左邊的口袋。','「她要是哪天坐車回來，總要有人舉燈。」','他把帽子戴正，拿起掃把，又從月台的那一頭開始掃。']))]]);
  case 5:return N(['「水四瓶，罐頭三個。我會省著吃。」'],[],{nd:'tr5',ok:()=>(set(k,{s:6,w:1,dp:{}}),mood(8),N(['他把東西一樣一樣放進黃色的書包，剛好裝滿。','「明天天一亮我就走。」','他想了一下，把脖子上的哨子拿下來，又掛回去。「還不能給你。我到了再說。」','「謝謝你。你是這個月台上，最後一個等車的人。」']))});}
  return null},
 // 等幾天之後
 tick(q){if(q.s==6&&days(q)>=(q.w?1:3)&&!q.g)return{g:1};if(q.s==7&&q.w&&days(q)>=4&&!q.r)return{r:1,s:8}},
 on:q=>q.s<6||q.s==6&&!q.g,
 pts:[{k:'bag',m:'sy_bag',at:'car3',on:q=>q.s==2,n:'黃色的小書包',a:'打開來看',t:2,do:()=>(give('q_bag'),set('tr',{s:3}),['第三節車廂','車門開著。座位上放著一個黃色的小書包，擺得很端正。<br><br>沒有血，也沒有人。<br><br>裡面有一張圖畫：月台上站著一個很高的人，帽子畫得比頭還大。背面用鉛筆寫著：<br><br>「車子不動了。阿姨說先走去學校。我把書包留著，爺爺才知道我坐的是這裡。」'])},
  {k:'draw',m:'sy_draw',at:'sch',on:q=>q.s==3,n:'貼在畫板上的畫',a:'拿下來看',t:2,do:()=>(give('q_wall'),set('tr',{s:4}),['教室裡的畫','畫板上貼滿了孩子的畫。最下面那張畫了一艘船，船上很多人，岸上有一個戴大帽子的人在揮手。<br><br>背面寫著日期，是災變後的第二天。<br><br>「爺爺，老師說明天要坐車去海邊搭船。我說你會來，老師說船不能等。我把你畫在岸上，這樣你就算有來送我了。小滿」'])},
  {k:'let',m:'sy_card',at:'bench',lamp:1,on:q=>q.s==6&&q.g,n:q=>q.w?'壓在燈下面的紙條':'月台的長椅',a:q=>q.w?'打開來看':'走過去看看',t:1.6,do:q=>(give('whis'),set('tr',{s:q.w?7:9}),q.w?(log('陳站長沿著鐵路走了。'),['月台很乾淨','掃把靠在牆上，燈還亮著。<br><br>「給幫我修鐘的人：<br>我走了。鐘我上好發條，可以走三十天。<br>哨子給你。我想了一整晚，等我到了那邊，用不著它。她認得我的帽子。<br>以後要是有車進站，麻煩你幫我吹一聲。陳水生」']):(mood(6),log('陳站長在月台上睡著了。大鐘還在走。'),['十九點四十分','月台很乾淨。他坐在長椅上，帽子戴得很正，手裡的燈還亮著，像是睡著了。<br><br>大鐘走到七點四十，噹了一聲。他沒有醒。<br><br>口袋裡有一張紙：「昨天晚上，我聽到火車的聲音了，很清楚。我把燈舉起來，它真的慢下來了。第三節車廂的窗戶邊，有人在揮手。哨子給你。以後要是有車進站，麻煩你幫我吹一聲。陳水生」<br><br>你把他的帽子扶正，把燈放回他手裡。']))}],
 fin(q){if(q.s==8&&!G.S.flags.sy_tr){G.S.flags.sy_tr=1;mood(30);log('海邊來的廣播：站長找到小滿了。');G.ui.story('海邊來的廣播','雜訊很重，聽得出是一個年輕的聲音，在笑。<br><br>「……今天收容所來了一位老先生，沿著鐵路走來的，鞋子都走破了，懷裡抱著一個黃色的小書包。他說他是站長，來接人。」<br><br>「裡面有個小女孩衝出來，撞翻了兩張椅子。」<br><br>「她說，你的帽子怎麼變小了。」<br><br>「以上，是今天唯一的好消息。」');sfx('win',.5)}},
 done:q=>q.s>=8,ep:q=>q.w?'他走到了海邊。小滿說，你的帽子怎麼變小了。':'他等到了。大鐘每天晚上七點四十，還是會響一聲。',cnt:9},

fl:{n:'還欠一次降落',L:1,day:3,at:'cpt',rum:'東邊機場的機棚裡，晚上聽得到敲鐵的聲音。',
 goal:q=>[,'幫林機長找零件：引擎零件 3、電子零件 10、鐵絲 4',`${O.has('q_prop')?'✓ ':''}停機坪上斷翼的那架，螺旋槳還是好的（要扳手）。${O.has('q_chart')?'✓ ':''}航圖在航廈的辦公室。兩樣都帶回機棚`,'明天再來，林機長在裝螺旋槳','帶汽油桶 8 桶加滿油箱','跟林機長學怎麼飛','明天再來，他要試引擎','飛機可以飛了。到機棚準備起飛'][q.s]||'',
 way:q=>q.s==2?O.has('q_prop')?O.has('q_chart')?'cpt':'chart':'wrk':'cpt',
 talk(q){const k='fl';switch(q.s){
  case-1:case 0:return N(['機棚裡停著一架白色的螺旋槳飛機。一個老先生拿著抹布在擦機翼，一直擦同一個地方。','「有人嗎？腳步聲停在我左邊。」','「不好意思，我眼睛壞了，看得到光，看不到人。我姓林，開了三十八年飛機。」','「這一架是我退休以後，一片一片修起來的。本來這個月，要載我太太去看海。」'],[['您太太呢？',()=>(set(k,{s:1,a0:1}),N(['「在副駕駛的位子上。」','你往駕駛艙看。座位上放著一個白色的罈子，安全帶扣得好好的。','「三月走的。她沒有坐過我開的飛機。每一次都說，下次。」','「我答應過她。人可以遲到，不能不到。」','他把抹布摺好。「要飛，還差幾樣東西。引擎零件三個，電子零件十個，鐵絲四捆。」']))],['這架還能飛嗎？',()=>(set(k,{s:1,a0:0}),N(['「能。」他答得很快。','「差幾樣東西，引擎零件三個，電子零件十個，鐵絲四捆。」','他停了一下，伸手在眼前晃了晃。「還差一雙眼睛。」']))]]);
  case 1:return N(['「引擎零件三個，電子零件十個，鐵絲四捆。慢慢來，我哪裡都不會去。」'],[],{nd:'fl1',ok:()=>(set(k,{s:2,dp:{}}),N(['他用手指一個一個摸過去，點點頭。「好東西。」','「左邊的螺旋槳斷了，裝不回去。停機坪上那一架，翅膀斷了一邊，螺旋槳還是好的，你帶扳手去拆。」','「還有航圖。航廈後面的辦公室有一份。沒有圖，飛出去就找不到地方落下來。」']))});
  case 2:{const a=O.has('q_prop'),b=O.has('q_chart');return a&&b?N(['他抱著螺旋槳，像抱著一個很久沒有見的人。','「唸給我聽。」他把航圖推給你。你唸：往東，一百二十公里，燈塔，島，跑道長八百。','「八百。夠了。」他笑了一下。「她最怕人多的地方，那裡剛好。」','「螺旋槳我今天晚上裝。你明天再來。」'],[],{fx:()=>{O.pay({q_prop:1,q_chart:1});set(k,{s:3});sfx('metal1',.8)}}):N([a?'「螺旋槳有了。航圖在航廈後面的辦公室。」':b?'「航圖有了。螺旋槳要用扳手拆，會有點吵，小心一點。」':'「螺旋槳在停機坪那架上面，帶扳手。航圖在航廈後面的辦公室。」'])}
  case 3:return days(q)<1?N(['他整個人趴在引擎上，扳手一圈一圈地轉，不用看。','「明天，明天就好。」']):(N(['螺旋槳裝好了。他用手撥了一下，聽它轉。','「聽到沒有，很順。」','「再來就是油。八桶。不能少，少一桶就會掉在海裡。」'],[],{fx:()=>set(k,{s:4,dp:{}})}));
  case 4:return N(['「油箱在翅膀裡面。八桶，倒慢一點。」'],[],{nd:'fl4',ok:()=>(set(k,{s:5,dp:{}}),N(['油表的指針慢慢爬到最右邊。你唸給他聽。','「滿了。」他說，「好久沒有聽到這兩個字了。」','「來，坐上去。我教你。」']))});
  case 5:{const Q=[['「起飛的時候，眼睛要看哪裡？」',['看儀表','看跑道的盡頭','看地面'],1,'「對。看你要去的地方。看腳下會歪掉。」'],['「離地以後，機頭一直往上抬，會怎麼樣？」',['會飛得更高','會失速掉下來','沒有關係'],1,'「對。人也是一樣，太急就會掉下來。推回去一點，讓它喘口氣。」'],['「降落的時候，最難的是什麼？」',['找到跑道','把速度放掉','知道什麼時候該放手'],2,'他沒有馬上回答。「……對。」他說。「你學得很快。」']];const i=q.q||0,[t,o,r,y]=Q[Math.min(i,2)];return N([i?'「再來。」':'駕駛艙很窄，他坐在你旁邊，把你的手放到操縱桿上。',t],o.map((x,j)=>[x,()=>{if(j!==r)return N(['他搖搖頭。「再想一想。」'],[['再試一次',()=>ST.fl.talk(get(k))]]);sfx('ok2',.6);if(i>=2){set(k,{s:6,q:0});gain('mech',30);return N([y,'「明天我試引擎。後天，隨時都可以走。」','「我坐你旁邊。你看到什麼，就說給我聽。」'])}set(k,{q:i+1});return N([y],[['繼續',()=>ST.fl.talk({...get(k),q:i+1})]])}]))}
  case 6:return days(q)<1?N(['「明天試引擎。回去好好睡一覺，把想帶的人都帶上。」']):N(['兩具引擎都響了，整個機棚在抖。他把手貼在機身上，聽了很久，才把它關掉。','「可以了。」','「它一發動，半座鎮都聽得到，那些東西會一直跑過來。暖車要七十秒，你要讓牠們碰不到飛機。」','「座位有七個。把想帶的人都帶上，東西少帶一點。」'],[],{fx:()=>set(k,{s:7})});
  case 7:return N(['「想好了就上飛機。」','「你看，」他把臉轉向機棚外面，「今天的光很好。」','你沒有說話。那天是陰天。']);}
  return null},
 pts:[{k:'prop',m:'aprop',at:'wrk',y:.2,on:q=>q.s==2&&!O.has('q_prop')&&!q.pp,n:'完好的螺旋槳',a:'用扳手拆下來（很吵）',t:9,off:()=>O.tool('wrench')?null:'要有扳手',nz:30,do:()=>(give('q_prop'),set('fl',{pp:1}),G.nz(PL.wrk[0],PL.wrk[1],44,'bang'),null),msg:'螺旋槳拆下來了，比想像中重'},
  {k:'chart',m:'sy_chart',at:'chart',y:.02,on:q=>q.s==2&&!O.has('q_chart')&&!q.pc,n:'摺起來的航圖',a:'拿走',t:1.2,do:()=>(give('q_chart'),set('fl',{pc:1}),null),msg:'拿到航圖。有人在一座小島旁邊畫了圈'}],
 done:q=>q.s>=9,ep:()=>'她看到海了。',cnt:8},

am:{n:'粥要涼了',L:1,day:2,at:'gd',rum:'老街後面那排透天厝，有一戶每天傍晚都飄出飯菜香。',
 goal:q=>[,days(q)<1?'明天再去看阿春婆婆':'帶白米 3、瓶裝水 4 給阿春婆婆','去廢棄軍營找阿明的信','把信拿給阿春婆婆',days(q)<1?'明天一定要去看她':'去看阿春婆婆','過兩天再去看看她'][q.s]||'',
 way:q=>q.s==2?'lets':'gd',
 talk(q){const k='am';switch(q.s){
  case-1:case 0:return N(['門沒有鎖。桌上擺了兩副碗筷，鍋子在冒煙。','「阿明？」','「怎麼現在才回來。手有沒有洗？」'],[['我回來了。',()=>(set(k,{s:1,y:1}),give('congee',2),mood(12),N(['「回來就好，回來就好。」','她把粥推到你面前，一直看著你吃，自己一口都沒有動。','「明天早點回來。米快沒了，水也要提。你以前都會幫媽媽提。」','（阿春婆婆把剩下的粥裝起來給你）']))],['婆婆，我不是阿明。',()=>(set(k,{s:1,y:0}),give('congee',2),mood(8),N(['「又在跟媽媽開玩笑。」她拉開椅子。「坐下，粥要涼了。」','粥是熱的，裡面有很多薑。你很久沒有坐在桌子前面吃飯了。','「明天早點回來。米快沒了，水也要提。」','（阿春婆婆把剩下的粥裝起來給你）']))]]);
  case 1:return days(q)<1?N(['「早點睡。明天再過來。」']):N(['「阿明，米缸見底了。」'],[],{nd:'am1',ok:()=>(set(k,{s:2,dp:{}}),give('congee',2),mood(8),N(['「你小時候最怕打雷，每次都跑來跟我擠。」她一邊洗米一邊說。「部隊有沒有給你吃飽？」','她把你的袖子翻過來，拿針線把鬆掉的釦子縫好，線用牙齒咬斷。','「你上次寫信說，放假要帶我去拍照。信我收到一半就沒有了。」','「軍營那邊，你幫我問一下，是不是還有我的信。」']))});
  case 2:return N(['「軍營那麼大，你要問清楚一點。」','「信封上寫我的名字，就是我的。」']);
  case 3:return N(['她把手在圍裙上擦了又擦，才伸出來。'],[['媽，信在這裡，我唸給妳聽。',()=>(O.pay({q_let:1}),set(k,{s:4,r:1}),N(['「媽：這裡沒事，妳不要看新聞。今天晚上輪到我守大門。」','你唸得很慢，跳過了中間那幾行。','「……粥，幫我留一碗。阿明。」','她一直點頭，眼睛看著門口。','「明天，」她說，「明天你一定要來。我煮你愛吃的。」']))],['婆婆，這是阿明寫給妳的。',()=>(O.pay({q_let:1}),set(k,{s:4,r:0}),N(['她沒有打開。她把信摺好，放進圍裙的口袋，在外面拍了兩下。','「好，好。媽媽知道了。」','她站起來，走到爐子前面，把火關小，背對著你站了很久。','「明天你一定要來。我煮好吃的。」']))]]);
  case 4:return days(q)<1?N(['「明天。明天早一點來。」']):N(['今天桌上有三副碗筷。菜很多，像過年。','「坐。」她說。「我今天早上醒來，腦子很清楚。」','「我知道你不是阿明。阿明左邊的眉毛有一道疤，三歲那年撞到桌角的。」','「其實一開始就知道。可是你每天都來，碗都吃得乾乾淨淨。我就想，再騙自己一天就好。」','「謝謝你，孩子。你也是別人家的阿明。」','她拿出一件外套，摺得很整齊。「他只穿過一次。外面冷。」'],[['我明天再來。',()=>(give('amj'),give('congee',3),set(k,{s:5,e:0}),mood(14),N(['「好。」她幫你把拉鍊拉到最上面。「路上小心。」']))],['跟我回去住吧。',()=>(give('amj'),give('congee',3),set(k,{s:5,e:1}),mood(14),N(['她笑著搖頭。「我哪裡也不去。他認得這個門。」','她幫你把拉鍊拉到最上面。「路上小心。」']))]]);}
  return null},
 tick(q){if(q.s==5&&days(q)>=2&&!q.g)return{g:1}},
 on:q=>q.s<5||q.s==5&&!q.g,
 pts:[{k:'lets',m:'sy_lets',at:'lets',on:q=>q.s==2,n:'一疊沒有寄出去的信',a:'找阿春婆婆的名字',t:3,do:()=>(give('q_let'),set('am',{s:3}),['沒有寄出去的信','「媽：<br>這裡沒事，妳不要看新聞。<br>今天晚上輪到我守大門。外面很多人，有的是跑來的，有的已經不是人了。班長說，天亮以前不能開門。<br>可是有小孩在哭。我想，我會開。<br>如果我沒有回去，妳就當作我又加班。粥，幫我留一碗。<br>阿明」'])},
  {k:'tab',m:'sy_bowls',at:'tbl',lamp:0,on:q=>q.s==5&&q.g,n:'桌上的碗筷',a:'看碗下面壓著的紙',t:1.6,do:()=>(give('congee',3),give('album'),set('am',{s:9}),mood(10),log('阿春婆婆去接阿明了。'),['門沒有鎖','爐火是冷的。屋子收得很乾淨。桌上擺著一副碗筷，碗下面壓著一張紙，旁邊放著一本相簿。<br><br>「孩子：<br>粥在鍋子裡，熱一下就可以吃。<br>我去找阿明了，這次換我去接他。<br>門不用鎖。」'])}],
 done:q=>q.s>=9,ep:()=>'門沒有鎖。粥在鍋子裡，熱一下就可以吃。',cnt:6},

ph:{n:'三通留言',L:1,day:2,at:'ph',rum:'老街口的公用電話，半夜還會響。',
 goal:()=>'晚上九點到凌晨兩點，到老街口接公用電話',way:()=>'ph',
 ring:q=>q.s<3&&(hour()>=21||hour()<2)&&(q.s<0||days(q)>=1),
 pts:[{k:'ph',m:'phoneb',keep:1,sol:.32,at:'ph',on:()=>true,n:'公用電話',a:q=>ST.ph.ring(q)?'接起來':'拿起話筒',t:1,do:q=>{if(!ST.ph.ring(q))return q.s>=3?['公用電話','話筒裡沒有聲音。<br><br>你還是拿著，聽了一下。']:['公用電話','嘟——嘟——嘟——<br><br>沒有人。'];const s=Math.max(0,q.s);set('ph',{s:s+1});mood(s==2?26:10);log(['公用電話裡有女兒的留言。','第二通留言：她把一個叫小滿的小女孩帶走了。','第三通留言：她們到海邊了。'][s]);if(s==2)G.S.flags.sy_ph=1;return['您有'+['三','二','一'][s]+'通留言',['（電話公司的錄音：「您有三通語音留言。第一通，災變前一天，下午四點。」）<br><br>「爸，是我。你又沒接電話。<br>我買到票了，十九點四十那班，明天晚上到。你不要來接，也不要自己爬上去修屋頂，等我回去。<br>……爸，冰箱裡的菜過期就丟掉，不要又煮了吃。<br>好啦，明天見。」','（「第二通，災變當天，晚上九點十二分。」）<br><br>「爸，車停在半路，外面好多人在跑。你不要出門，聽到沒有，把門鎖好。<br>我旁邊有一個小妹妹，叫小滿，一個人坐車。她一直說她爺爺在月台等她。<br>我帶她先走。她手很冰，可是她沒有哭。<br>爸，你以前教我的，走路不要走路中間，我記得。」','（「第三通，災變後第二天，清晨五點四十分。」）<br><br>「爸，我們到海邊了。船上還有位子。小滿睡著了，抱著我的外套。<br>你一定在家裡釘窗戶對不對。<br>我小時候問你，打仗怕不怕。你說怕啊，所以要有人在家裡等。<br>現在換我等你。<br>爸，我等你。」<br><br>（「您沒有新的留言。」）'][s]]}}],
 done:q=>q.s>=3,ep:()=>'現在換我等你。爸，我等你。',cnt:3},

dj:{n:'點歌時間',L:1,day:4,at:'dj',rum:'收音機：「這裡是前夜電台，我是小樹。如果還有人在聽，請活到明天晚上九點，我會再播一首。」她在東區電信局。',
 goal:q=>[,'幫小樹找汽油桶 2 桶，發電機要用',days(q)<2?'過兩天再去看看小樹':'帶電池 6 顆給小樹',days(q)<2?'過兩天再去看看小樹':'去電信局找小樹'][q.s]||'',way:()=>'dj',
 pts:[{k:'dj',m:'sy_door',keep:1,at:'dj',wall:1,on:()=>true,n:'錄音室的門',a:q=>q.s>=4?q.cu?'跟小樹說話':'把耳朵貼在門上':'敲門',t:.6,talk:1}],
 talk(q){const k='dj';switch(q.s){
  case-1:case 0:return N(['門上的紅燈亮著，寫著 ON AIR。','「不要開門。」裡面的人說。「真的，不要開。」','「我第一天就被抓到了，在手上。我把自己反鎖在錄音室裡面。」','「奇怪，都這麼多天了，我還是我。」'],[['我有藥。',()=>(set(k,{s:1}),N(['「留給還沒被咬的人吧。」她想都沒有想。','「你要是真的想幫忙……發電機快沒油了。沒有電，就沒有人聽得到我。」','「兩桶就好。放在門口，我會等你走遠再拿。」']))],['妳需要什麼？',()=>(set(k,{s:1}),N(['裡面安靜了一下，好像沒有想到有人會這樣問。','「油。發電機快沒油了，兩桶就好。沒有電，就沒有人聽得到我。」']))]]);
  case 1:return N(['「我還在。你看，紅燈還亮著。」'],[],{nd:'dj1',ok:()=>(set(k,{s:2,dp:{}}),N(['「好重。」你聽到她在門後面笑。「夠我再播一個禮拜了。」','「來，點一首。你要什麼歌？」'],[['適合下雨天的。',()=>(set(k,{g:1}),N(['「好，下雨天的。」','「就算沒有下雨，也可以聽。」']))],['讓人想跳舞的。',()=>(set(k,{g:2}),N(['「哈。」她說。「你跳，我聽你的腳步聲。」']))],['我女兒喜歡的。',()=>(set(k,{g:3}),N(['「她叫什麼名字？」你說了。','「好。我會說，這是爸爸點給她的。」']))]]))});
  case 2:return days(q)<2?N(['「今天晚上九點喔。不要忘記了。」']):N(['「我的聲音是不是變了？」','「有時候我會忘記字。昨天我把『天氣』講成『食物』，講了三次。」','「麥克風要換電池了，六顆。……拜託。」'],[],{nd:'dj2',ok:()=>(set(k,{s:3,dp:{}}),N(['「謝謝。」她停了很久，才說出下一句。','「我把想講的話都寫下來，貼在牆上。這樣忘記的時候，照著唸就好。」','「我唸得很慢，你不要笑我。」']))});
  case 3:{if(days(q)<2)return N(['裡面在放一首很慢的歌。她跟著哼，有幾個音已經哼不準了。']);const cu=O.has('cureS');return N(['「今天是最後一次播音。」','「門我從裡面焊死了，你放心。」','「外面的抽屜有一捲帶子，是給你的。等一下我會開始不像我。你走遠一點，把收音機打開就好。」'],[...(cu?[['把解藥從門縫推進去。',()=>(O.pay({cureS:1}),give('q_tape'),set(k,{s:4,cu:1}),G.S.flags.sy_dj=1,mood(26),log('小樹沒有變成牠們。前夜電台繼續播音。'),sfx('cure',.8),N(['玻璃瓶滾過地板的聲音。然後是很長的安靜。','「……你知道這個有多難做嗎。」','「你知道這個可以救……」她沒有說完。你聽到她蹲下來，哭得很小聲。','過了很久，紅燈閃了兩下。','「各位聽眾，」她吸了吸鼻子，「節目不會停了。明天晚上九點，一樣的時間。」']))]]:[]),['我會聽。',()=>(give('q_tape'),set(k,{s:4,cu:0}),G.S.flags.sy_dj=2,mood(4),log('前夜電台播完最後一次。'),N(['「一定喔。」','你走到街上，把收音機打開。','「各位聽眾晚安，這裡是前夜電台。外面在下雨，或者沒有。」',`「現在播的這首，是一位老兵點的。${['','下雨天聽剛剛好。','他說想跳舞。','他說，這是爸爸點給女兒的。'][q.g||0]}」`,'「祝你好夢。……祝你……好……」','接下來是很長、很長的安靜。你沒有關掉它。']))]])}
  default:return q.cu?N([pick(['「今天有人用無線電點歌！是真的人！」','「我的手好多了，只是看到麵包還是會愣一下。」','「你有沒有聽昨天那首？我選了很久。」','「外面怎麼樣？……算了，等我自己出去看。」'])],[['點一首歌',()=>(mood(6),N(['「好，等一下就播。」']))]]):N(['裡面沒有聲音。','紅燈還亮著。'])}
  return null},
 done:q=>q.s>=4,ep:q=>q.cu?'節目不會停了。明天晚上九點，一樣的時間。':'祝你好夢。',cnt:4},

ml:{n:'還有五封',L:0,day:2,at:'post',rum:'東區郵局的門開著，門邊掛著一個郵差包。',
 goal:q=>`把信送完（${(q.m||0).toString(2).replace(/0/g,'').length}/5）`,way:q=>{for(let i=0;i<5;i++)if(!((q.m||0)>>i&1))return'm'+(i+1);return null},
 pts:[{k:'bag',m:'sy_mail',at:'post',on:q=>q.s<=0,n:'郵差包',a:'看上面夾的紙條',t:1.4,do:()=>(give('q_mail',5),set('ml',{s:1,m:0}),['郵差老許的包','帶子磨得很薄，裡面還有五封信。上面夾著一張紙：<br><br>「還有五封。我腳不行了，走不到了。<br>誰看到，拜託。<br>老許」<br><br>地址標在地圖上了。'])},
  ...[['給考上的你','信箱裡還塞著上一封，一樣的字，一樣的郵票。門口放著一雙新的球鞋，標籤沒有剪。<br><br>你把信放在鞋子裡。','bandage'],['給樓下賣花的小姐','「我每天都來買一朵，其實我對花粉過敏。明天，我會跟妳說我的名字。」<br><br>櫃台下面有一個鐵盒，裡面全部是乾掉的花，一朵一朵排好，旁邊寫著日期。<br><br>她每天都留了一朵。','s_sunf'],['給三樓的房客','寄件人是房東。<br><br>「這個月不用繳了，下個月也不用。大家都辛苦。燈泡我換好了，樓梯那邊小心走。」','batt'],['從很遠的地方寄來的','信封上蓋著監獄的章。<br><br>「爸，我下個月出來。你不用來接，我自己走回家。」<br><br>門口放著一張折疊椅，正對著馬路。椅子上有一個墊子，坐到中間都凹下去了。','coinc'],['最後一封，寄到你家','收件人是你。沒有貼郵票。<br><br>「你每次都在院子裡跟我點頭，四十年沒有斷過。<br>可是從來沒有人寄信給你。我送了一輩子信，看了都替你難過，所以我寄一封。<br>內容我想了很久，只有兩個字：<br>活著。<br>老許」','medal']].map(([t,x,r],i)=>({k:'m'+i,m:'mailbox',at:'m'+(i+1),on:q=>q.s==1&&!((q.m||0)>>i&1),n:t,a:'把信投進去',t:1.2,do:q=>{const m=(q.m||0)|1<<i;O.has('q_mail')&&O.pay({q_mail:1});give(r);const all=m==31;set('ml',all?{s:2,m}:{m});mood(all?16:6);if(all)log('老許的信都送完了。');return[t,x]}}))],
 done:q=>q.s>=2,ep:()=>'活著。',cnt:6,step:q=>q.s>=2?6:q.s<1?0:1+(q.m||0).toString(2).replace(/0/g,'').length},

gt:{n:'缺最後一句',L:0,day:3,at:'gt',rum:'廟口那邊有人在彈吉他，斷斷續續的，少了一條弦。',
 goal:q=>[,days(q)<1?'明天再去廟口聽他唱完':'去廟口聽他唱完'][q.s]||'',way:()=>'gt',
 talk(q){const k='gt';switch(q.s){case-1:case 0:return N(['一個年輕人坐在戲台旁邊，吉他只剩五條弦。','「我只會一首。寫給她的，還沒寫完，缺最後一句。」','「第一弦斷了。你有沒有鐵絲？細的，一捆就好。」'],[],{nd:'gt0',ok:()=>N(['他把鐵絲繞上去，轉緊，撥了一下。音不太準，可是有聲音了。','「副歌到這裡，」他唱給你聽，「『街燈都熄了，我還在樓下』……後面不知道怎麼接。」'],[['「我在原來的地方等妳。」',()=>gtE(1)],['「妳慢慢走，不用回頭。」',()=>gtE(2)],['「謝謝妳來過。」',()=>gtE(3)]])});case 1:return N(['「快寫好了。明天，你明天來，我唱給你聽。」'])}return null},
 tick(q){if(q.s==1&&days(q)>=1)return{s:2}},
 pts:[{k:'gt',m:'guitar',at:'gt',y:.15,on:q=>q.s==2,n:'靠在戲台邊的吉他',a:'拿起來看',t:1.6,do:q=>{set('gt',{s:3});give('w:guitar');mood(10);log('阿弦的歌寫完了。');return['寫完的歌',`吉他擦得很乾淨，琴頭夾著一張紙。<br><br>「街燈都熄了，我還在樓下，<br>${['','我在原來的地方等妳。','妳慢慢走，不用回頭。','謝謝妳來過。'][q.l||1]}」<br><br>「寫完了。昨天沒有跟你說，我的手臂被咬了，第三天。我不想讓你看到。<br>吉他送你。弦是你換的，它現在比較像你的。」<br><br>地上有腳印，往她住的那條街走過去，沒有走回來。`]}}],
 done:q=>q.s>=3,ep:()=>'街燈都熄了，我還在樓下。',cnt:3},

hr:{n:'最後一個客人',L:0,day:3,at:'hr',rum:'美鳳理髮廳門口的燈還在轉。',
 goal:q=>q.s==1?days(q)<1?'美鳳說明天休息':'去美鳳理髮廳看看':'',way:()=>'hr',
 talk(q){return N(['「坐。」她把布抖開。「今天最後一個客人。」','鏡子旁邊貼著一張合照。男的頭髮剪得很難看，笑得很開心。','後面的房間，有東西一下一下地撞著門。'],[['剪短一點就好。',()=>hrE(0)],['後面是什麼聲音？',()=>N(['「我先生。」她說。剪刀沒有停。','「他不太會照顧自己。以前每個月都來，叫我幫他剪，再換他剪我的。每次都剪壞。」','「你頭低一點。」'],[['……麻煩妳了。',()=>hrE(1)]])]])},
 pts:[{k:'hr',m:'sy_card',at:'hr',y:.76,on:q=>q.s==1&&days(q)>=1,n:'櫃台上的剪刀和字條',a:'看看',t:1.4,do:q=>{set('hr',{s:2});give('sciss');mood(2);log('美鳳理髮廳休息了。');return['休息中','門口的牌子翻到「休息中」。後面的房間，門是開著的。<br><br>椅子上坐著一個人，後面站著一個人。站著的那個，一直用手在他頭上比，一下，一下，很慢，很小心。<br><br>她手裡沒有剪刀。剪刀放在櫃台上，下面壓著字條：<br><br>「給最後一個客人：剪刀很利，小心用。他一個人在裡面，我不放心。」<br><br>你把門帶上，沒有鎖。']}}],
 done:q=>q.s>=2,ep:()=>'他一個人在裡面，我不放心。',cnt:2},

ck:{n:'六吋，蠟燭七',L:0,day:2,at:'ck',rum:'麵包店的櫃台上，還壓著一張沒有人來拿的訂單。',
 goal:q=>q.s==1?'帶草莓蛋糕 1、打火機去訂單上的地址':'',way:q=>q.s==1?'ckt':'ck',
 pts:[{k:'sl',m:'sy_card',at:'ck',y:.03,on:q=>q.s<=0,n:'一張訂單',a:'撿起來看',t:1,do:()=>(set('ck',{s:1}),['訂單','「草莓蛋糕，六吋，蠟燭 7。<br>取貨：晚上八點。<br>備註：小朋友生日，請在上面寫『阿樂要勇敢』。」<br><br>日期是災變那一天。下面有地址：'+PL.ckn+'，一樓。'])},
  {k:'tb',m:'sy_card',at:'ckt',y:.03,on:q=>q.s==1,n:'空的桌子',a:'放上蛋糕，點蠟燭',t:4,off:()=>O.has('cake')?O.tool('lighter')||O.has('lighter')?null:'要有打火機':'要有草莓蛋糕',do:()=>(O.pay({cake:1}),give('plush'),set('ck',{s:2}),mood(14),log('幫阿樂過了七歲生日。'),['阿樂要勇敢','牆上有身高的刻度，一條一條往上。最上面那條寫著「六歲」。<br><br>你把蛋糕放在桌上，點了蠟燭。火光照出牆上貼的畫、地上的鞋子，兩雙大的，一雙小的，都朝著門外擺好。<br><br>你等了很久，才把蠟燭吹熄。<br><br>走的時候，你在六歲那條線上面一點點的地方，用鉛筆又畫了一條。<br><br>沙發縫裡有一隻兔子布偶。你想，他應該是走得太急了。'])}],
 done:q=>q.s>=2,ep:()=>'六歲那條線上面，又多了一條。',cnt:2},

gd:{n:'今天沒有營業',L:0,day:2,at:'gd1',rum:'東區的銀行門口站著一個警衛，到現在還在值班。',
 goal:q=>'',way:()=>'gd1',
 talk(q){return N(['一個老警衛站在大廳中間，制服扣到最上面一顆，站得筆直。','「不好意思，今天沒有營業。」','「我在等接班的。他說他會晚一點到。」','他的膝蓋一直在抖，可是他沒有坐下來。'],[['外面都沒有人了，你可以走了。',()=>N(['「不行。」他說得很客氣。「沒有交接，不能離開崗位。這是規定。」','「我做了二十六年，沒有一次早退。」'],[['換個說法',()=>ST.gd.talk(q)]])],['老王，換班了。',()=>(set('gd',{s:1}),G.S.flags.sy_gd=1,give('q_key'),mood(14),log('跟銀行的老王換了班。'),N(['他愣了一下，看著你，看了很久。','然後他立正，把帽子拿下來，把腰上的鑰匙解下來，兩樣一起交到你手上。','「大廳正常。金庫正常。沒有人來過。」','「……辛苦了。」你說。','他點點頭，想說什麼，沒有說出來。他往外走了幾步，在門口的台階上坐下來，把鞋子脫掉。','他站了十一天。']))]])},
 pts:[{k:'v',m:'sy_card',at:'vlt',on:q=>q.s==1,n:'金庫的交接簿',a:'用鑰匙打開櫃子',t:3,do:()=>(set('gd',{s:2}),O.has('q_key')&&O.pay({q_key:1}),give('ring',1),give('coinc',2),give('watch',1),G.S.flags.gdv=1,['交接簿','最後一頁寫得很整齊：<br><br>「第一天，正常。<br>第二天，正常。外面很吵。<br>第三天，正常。接班的人沒有來，可能塞車。<br>……<br>第十一天，正常。腳有點痠。」<br><br>你在下面簽了名字，寫上：「已交接。」<br><br>櫃子裡有一些沒有人來領的東西。'])}],
 done:q=>q.s>=1,ep:()=>'第十二天，正常。已交接。',cnt:2,step:q=>Math.max(0,q.s)},

cl:{n:'點名',L:0,day:3,at:'cls',rum:'前夜高中有一間教室，每天早上都有人在點名。',
 goal:()=>'',way:()=>'cls',
 talk(q){const R=[['王大明','「有。」',0],['李佳慧','「有。」',0],['林志偉','「……有。」',0],['許小樹','「有。」',1]];const st=i=>i>=R.length?(set('cl',{s:1}),give('bk_aid'),['carp','mech','cook','aid','farm'].forEach(k=>gain(k,16)),mood(14),log('替一整班的學生喊了「有」。'),N(['她把點名簿闔起來，抬頭看了一圈，每個位子都看過去。','「很好。」她說。「全班都到了。」','她在黑板上寫了很多字，講了很久。你坐在最後一排，抄了一頁。','鐘沒有響。她自己看了看錶。','「下課。」'])):N([i?`她在點名簿上打了一個勾。`:'她站在黑板前面。底下的椅子排得很整齊，一個人都沒有。',`「${R[i][0]}。」`,...(R[i][2]?['她停了一下。「……這個是我女兒，在電台打工，常常遲到。」']:[])],[['「有。」',()=>st(i+1)],['（不說話）',()=>N(['她等了一會兒，抬頭看門口，又低頭看點名簿。',`「${R[i][0]}，」她又唸了一次，聲音輕了一點。`],[['「有。」',()=>st(i+1)]])]]);return st(0)},
 pts:[{k:'bb',m:'sy_draw',at:'cls',on:q=>q.s==1&&days(q)>=1,n:'黑板上的字',a:'看看',t:1,do:()=>(set('cl',{s:2}),['請同學自習','「老師去電台接小孩，請同學自習。<br>第三課考過了，都會寫，很棒。<br>要記得吃飯。」<br><br>點名簿放在講桌上，每一格都打了勾。'])}],
 done:q=>q.s>=1,ep:()=>'全班都到了。',cnt:2,step:q=>Math.max(0,q.s)}};
const gtE=l=>(set('gt',{s:1,l}),mood(6),N(['他低著頭唸了兩遍，把它寫在手心上。','「好。」他說。「她應該會喜歡。」','「你明天來，我整首唱給你聽。」']));
const hrE=a=>(set('hr',{s:1,a}),mood(16),N(['她剪得很慢，每一刀都很小心。碎頭髮掉在地上，沒有聲音。','「好了，你看。」她拿鏡子給你照後面。「這樣精神多了。」','你要拿東西給她，她搖搖頭，把布摺好。','「明天休息。」她說。'],[]));
export const KEYS=Object.keys(ST);

// ---- 人在鎮上的樣子
const V=new Map();let R_=null;const Act=()=>R_||(R_=class extends Folk{
 constructor(k){const c=CH[k];super({id:'sy'+k,i:c.i,v:A.chars.geo[c.v]?c.v:'npc1',f:c.f?1:0,j:'guard',t:'hot',st:'fol',w:null,h:c.h,n:c.n,hp:100,ij:0,md:70,fd:70});this.sk_=k;this.c=c;const p=PL[c.at];this.x=this.px=p[0];this.z=this.pz=p[1];this.ry=this.r0=c.ry;this.hid=true;this.on_=1;this.act={lo:c.lo,up:c.up};if(c.tl)this.tm2=attach(this.k,c.tl[1],c.tl[0],...c.tl.slice(2))}
 bit(){}hurt(){}
 say2(t,s=4.6){this.say={t,u:performance.now()+s*1000}}
 update(dt){this.mvw=0;this.ox=this.x;this.oz=this.z;const P=G.P,d=this.far;this.on_=1;this.dead=false;let a=this.r0;if(d<3.2&&!P.dead)a=Math.atan2(P.x-this.x,P.z-this.z);this.ry+=angd(this.ry,a)*Math.min(1,dt*4);if(this.c.gt)this.tool('guitar');if(!G.auth){this.pose_();this.y=0}this.draw(dt)}
 pose_(){super.pose_();if(this.c.gt)this.tool('guitar')}
 kill(){this.tm2?.removeFromParent();super.kill()}});
// 站長頭上的東西太多會擋到，所以帽子和頭髮分開
const isOn=k=>{const q=get(k)||{s:-1},d=ST[k],c=CH[k];if(!c||!live())return false;return(d.on||c.on)(q)};
const live=()=>g.live();
// 地上的東西
const PM=new Map();
function showP(id,p,q){const at=PL[p.at];if(!at)return null;const r=new T.Group();const y=(p.y||0)+(bldAt(at[0],at[1])?.045:.02);const m=prop(typeof p.m=='function'?p.m(q):p.m);m.castShadow=m.receiveShadow=true;m.position.y=0;r.add(m);if(p.m=='aprop'){m.rotation.x=-HP;m.position.y=.1}if(p.lamp){const l=prop('sy_lamp');l.position.set(.35,0,.1);r.add(l)}if(p.lamp===0){const t=prop('ctable');if(t){r.add(t);m.position.y=(A.size.ctable?.[1]||.4)}}r.position.set(at[0],y,at[1]);r.traverse(o=>{if(o.isMesh)o.userData.sh=1});X.scene.add(r);X.shd?.();let c=null;if(p.sol&&!Gd.blocked(at[0],at[1])){c=Gd.solid(at[0],at[1],p.sol,p.sol);G.navT=0}return{r,c}}
function hideP_(v){v.r.removeFromParent();if(v.c){Gd.unsolid(v.c);G.navT=0}X.shd?.()}
export function points(){const o=[];if(!PL||!G.S||!live()&&G.S.phase!='prep')return o;for(const k of KEYS){const d=ST[k];if(G.S.day<d.day-1&&s_(k)<0&&!d.pts?.some(p=>p.keep))continue;const q=get(k)||{s:-1};for(const p of d.pts||[]){if(!p.keep&&!live())continue;if(p.on(q)&&PL[p.at])o.push([k,p,q])}}return o}

// ---- 每一格
let tT=0,rT=0,was=null;const RU=new Set();
export function clear(){for(const m of V.values())m.kill();V.clear();for(const v of PM.values())hideP_(v);PM.clear();loop('ring',0);Pl.clear()}
export function tick(dt){const S=G.S,P=G.P;if(!S||G.title||!PL)return;if(was!==S){was=S;clear();RU.clear()}Pl.tick(dt);
 if((tT-=dt)<0){tT=.5;const un=G.un;
  if(live()&&PL.hb){for(const id of[PL.hb])S.seen[id]=1}
  for(const k of KEYS){const w=!un&&isOn(k)&&CH[k]&&Math.hypot(PL[CH[k].at][0]-P.x,PL[CH[k].at][1]-P.z)<58&&!(S.day<ST[k].day-1&&s_(k)<0),m=V.get(k);if(w&&!m)V.set(k,new(Act())(k));else if(!w&&m){m.kill();V.delete(k)}
   const q=get(k);if(G.auth&&q){const p=ST[k].tick?.(q);if(p)set(k,p)}if(q&&live())ST[k].fin?.(q)}
  const w=new Set();for(const[k,p,q]of points()){const a=PL[p.at];if(un||Math.hypot(a[0]-P.x,a[1]-P.z)>62)continue;const id=k+p.k;w.add(id);if(!PM.has(id)){const v=showP(id,p,q);if(v)PM.set(id,v)}}for(const[id,v]of PM)if(!w.has(id)){hideP_(v);PM.delete(id)}
  // 風聲：到了那一天，慢慢聽說鎮上還有誰
  if(live()&&!G.atk&&!G.paused&&!un&&!P.dead&&(rT-=.5)<0&&!G.Z.some(z=>!z.dead&&z.mode==2&&z.pd<18)){rT=rn(70,130);const L=KEYS.filter(k=>S.day>=ST[k].day&&s_(k)<0&&!S.flags['ru_'+k]);if(L.length&&S.day>=1&&hour()>7&&hour()<22){const k=L.sort((a,b)=>ST[a].day-ST[b].day||(ST[b].L-ST[a].L))[0];S.flags['ru_'+k]=1;G.ui.banner('聽說',ST[k].rum,false,7200);S.log.push([S.day,ST[k].rum]);sfx('radio',.35)}}}
 // 半夜響的公用電話
 {const a=PL.ph,q=get('ph')||{s:-1},d=Math.hypot(a[0]-P.x,a[1]-P.z);loop('ring',live()&&!G.un&&d<46&&ST.ph.ring(q)&&!G.paused?.5*(1-d/46)**1.4:0)}
 for(const m of V.values())m.update(dt)}

// ---- 靠近
export function acts(add){if(!PL||G.P.car||G.un)return;const P=G.P;for(const m of V.values()){if(!m.root.visible)continue;const d=Math.hypot(m.x-P.x,m.z-P.z);if(d>2)continue;const k=m.sk_;add(d*.45,m.x,m.z,-.25,()=>({x:m.x,z:m.z,y:1.95,n:m.c.n,acts:[{n:'說話',do:()=>talk(k),off:null}]}),{x:m.x,z:m.z,hw:.3,hd:.3,y0:0,h:1.8})}
 for(const[k,p,q]of points()){const a=PL[p.at],d=Math.hypot(a[0]-P.x,a[1]-P.z);if(d>1.75)continue;const f=v=>typeof v=='function'?v(q):v;add(d*.45,a[0],a[1],-.3,()=>({x:a[0],z:a[1],y:1.1,n:f(p.n),acts:[{n:f(p.a),off:p.off?p.off():null,do:()=>p.talk?(live()?talk(k):say('裡面在播音樂。門上寫著「錄音中」')):g.busy(p.t,f(p.n),()=>{const q2=get(k)||{s:-1};if(!p.on(q2))return;const r=p.do(q2);sfx(p.t>5?'metal1':'page',.6);if(p.msg)say(p.msg);if(r)G.ui.story(r[0],r[1]);G.ui.hud()},{tick:p.nz?()=>{if(Math.random()<.04){sfx('metal2',.6);G.nz(a[0],a[1],p.nz,'bang')}}:undefined})}]}),{x:a[0],z:a[1],hw:.35,hd:.35,y0:0,h:1.1})}
 Pl.acts(add)}
export const names=()=>{const o=[];for(const m of V.values())if(m.root.visible&&m.far<9&&!(m.say?.u>performance.now()))o.push([m.x,1.98,m.z,m.c.n,0]);return o};
// 金色的提示：故事裡要拿的東西、要找的人
export const marks=P=>{const o=[];if(!PL||G.un||!live())return o;for(const[k,p,q]of points()){if(p.keep&&!(k=='ph'?ST.ph.ring(q):q.s<4&&q.s!=0))continue;const a=PL[p.at],b=bldAt(a[0],a[1]);if(Math.hypot(a[0]-P.x,a[1]-P.z)<(b&&b!==bldAt(P.x,P.z)?6:16))o.push([a[0],p.m=='sy_door'||p.m=='phoneb'?2.3:p.m=='mailbox'||p.m=='sy_draw'?1.7:.95+(p.y||0),a[1],typeof p.n=='function'?p.n(q):p.n])}for(const m of V.values())if(m.far<22&&m.far>2.4&&m.root.visible)o.push([m.x,2.15,m.z,m.c.n]);return o};

// ---- 對話畫面。TK：跟誰、現在這一段、說到第幾句
let TK=null;export const view=()=>TK;
export function talk(k){const q=get(k)||{s:-1};const n=ST[k].talk?.(q);if(!n)return;TK={k,n:null,i:0};to(n);G.ui.open('talk')}
function to(n){if(!n){TK=null;return}TK.n=n;TK.i=0;n.fx?.()}
export const who=k=>CH[k]?.n||({dj:'小樹'}[k])||'';
export function next(){if(!TK)return G.ui.close();const n=TK.n;if(TK.i<n.t.length-1){TK.i++;return G.ui.open('talk')}if(!n.c.length&&!n.nd){TK=null;G.ui.close()}}
export function choose(i){const c=TK?.n.c[i];if(!c)return;const n=c[1]();sfx('click',.5);if(n){to(n);G.ui.open('talk')}else{TK=null;G.ui.close()}}
// 交東西：不夠的先收下，湊齊就往下走
export function give_(){const n=TK?.n;if(!n?.nd)return;const nd=NEED[n.nd],c=hand(TK.k,nd),q=get(TK.k)||{};const dp=q.dp||{};if(Object.keys(nd).every(i=>(dp[i]||0)>=nd[i])){const m=n.ok();sfx('ok2',.6);if(m){to(m);G.ui.open('talk')}else{TK=null;G.ui.close()}return}if(!c){say('身上沒有他要的東西',1);sfx('err',.5);return}say('先收下了，還差一點');G.ui.open('talk')}
export const need=()=>{const n=TK?.n;if(!n?.nd)return null;const q=get(TK.k)||{};return needs(TK.k,q,NEED[n.nd]).map(([i,n,h])=>({k:i,n,h,me:O.cnt(i)}))};
export function quit(){TK=null}
export const pic=k=>{const c=CH[k];if(!c)return null;return photo('sy'+k+A.vk,(sc,cam)=>{const p={id:'sy'+k,n:c.n,f:c.f?1:0,v:A.chars.geo[c.v]?c.v:'npc1',i:c.i,h:c.h,ij:0,j:'guard'},m=character(p.v),o=look(m,p);m.act('Idle_Loop').play();m.mixer.update(.4);m.root.rotation.y=.3;sc.add(m.root);m.root.updateMatrixWorld(true);const h=m.B.Head.getWorldPosition(new T.Vector3());cam.position.set(h.x+.05,h.y+.1,h.z+1.7);cam.lookAt(h.x,h.y+.03,h.z);return()=>{o.off();m.root.removeFromParent();m.mesh.skeleton.dispose()}})};

// ---- 任務頁：進行中、聽說過、走完的
export function list(){const S=G.S,o=[];for(const k of KEYS){const d=ST[k],q=get(k),s=q?.s??-1;const kn=s>=0||S.flags['ru_'+k];if(!kn)continue;const fin=q&&d.done(q),wk=s>=0?d.way(q):d.at,a=PL?.[wk]&&(PL[wk].x!=null?[PL[wk].x,PL[wk].z]:PL[wk]);o.push({k,n:d.n,L:d.L,s:fin?2:s>=0?1:0,t:fin?d.ep(q):s>=0?d.goal(q)||d.rum:d.rum,at:fin?null:a})}return o.sort((a,b)=>(a.s==2)-(b.s==2)||b.s-a.s)}
export const total=()=>{let n=0;for(const k of KEYS){const q=get(k);if(q&&ST[k].done(q))n++}return[n,KEYS.length]};
export const wayTo=k=>{const e=list().find(e=>e.k==k);if(e?.at){G.S.way={x:Math.round(e.at[0]),z:Math.round(e.at[1])};return true}return false};
export const dbg=()=>({V,PM,PL,CH,ST,NEED,get TK(){return TK}});
