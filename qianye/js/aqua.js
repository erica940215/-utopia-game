// 5.2 月牙灣水族館：修好玻璃、幫浦、潮汐發電機，把釣到的魚放進去，可以走進海底隧道看牠們從頭上游過
import {A,T,prop} from './assets.js';
import {X,fx,puff,isPhone} from './gfx.js';
import {G,rn,pick,lvl,gain,clamp,angd} from './actors.js';
import {TN,Gd,PL,FX,PX0,inPort,building,seed} from './town.js';
import {bldAt} from './stream.js';
import {ITEMS,rarOf,RN5} from './data.js';
import {RX,ask,tell,v7} from './bus.js';
import * as O from './ops.js';
import * as g from './game.js';
import * as Ci from './cinema.js';
import {FI} from './fish.js';
import {alive} from './angle.js';
import {tint} from './bait.js';
import {Man,lines} from './npc.js';
import {sfx,loop} from './sfx.js';
const say=(t,b)=>G.say(t,b),PI=Math.PI,sn=Math.sin,cs=Math.cos,bs=k=>ITEMS[k]?.base||k;
Object.assign(PL,{aqua:[['E28',16]]});
Object.assign(FX,{aquaE(b,r,p){const x=r.x0,z=r.z0;p.put('counter',x+7.5,z+1.5,0,{o:{main:1}});p.put('vend',x+25.9,z+.6,0);p.put('bench',x+19.5,z+1.1,0);p.put('bench',x+22.3,z+1.1,0);p.put('lockera',x+.5,z+2.2,PI/2);p.put('fcr',x+27.2,z+13.6,0);p.put('gearb',x+.7,z+13.8,PI/2)}});
const X0=PX0+215,Z0=471; // 1623,471
// 大水槽：[x0,z0,x1,z1]，中間是隧道
export const TK=[X0+4.5,Z0+5,X0+23.5,Z0+15.4],TU=[Z0+8.7,Z0+11.5],TH=4.2;
const MX=(TK[0]+TK[2])/2,TC=(TU[0]+TU[1])/2,TR=(TU[1]-TU[0])/2,TW_=1.25; // 隧道：直牆高 TW_，上面半圓
export let BD=null;
// 霧港其他東西都放好之後才蓋，原本的編號都不會變
export function site(bigPad,Pp){seed(5252);const inn=(x,z,m=0)=>x>X0-1-m&&x<X0+29+m&&z>Z0-1-m&&z<Z0+17+m;for(const p of TN.props)if(!p.hid&&(inn(p.x,p.z,.6)||Math.abs(p.x-(X0+14))<7&&p.z>Z0-14&&p.z<Z0)&&!/lamp/.test(p.m)){p.hid=1;const c=p.c||p.soft;if(c){Gd.unsolid(c);p.soft=null;p.c=null}}
 for(let i=TN.trees.length-1;i>=0;i--){const t=TN.trees[i];if(inn(t.x,t.z,1)||Math.abs(t.x-(X0+14))<6&&t.z>450&&t.z<Z0){if(t.c)Gd.unsolid(t.c);TN.trees.splice(i,1)}}
 BD=building('aqua',X0+14,Z0+8,2,{id:'aq0',kind:'public',shop:'aqua',name:'月牙灣水族館',ext:'concrete',col:0xbfd0d4,roof:'flat',rcol:0x7a8a90,trim:'#2f6a8a',h:4.5,inn:0x9fb8c0,fd:[[13,2,'door',{m:'sdoor',n:'大門',glassd:true}],[4,2.5,'win',{shopf:true}],[8,2.5,'win',{shopf:true}],[18,2.5,'win',{shopf:true}],[22,2.5,'win',{shopf:true}]]});
 bigPad('paving',X0+9,452,X0+19,Z0-.2,{uv:3,c:0xa8b4b6,y:.011});const s=(a,b)=>Gd.solid((TK[0]+TK[2])/2,(a+b)/2,(TK[2]-TK[0])/2,(b-a)/2,{aq:1});s(TK[1],TU[0]);s(TU[1],Z0+16);
 TN.props.push({i:TN.props.length,m:'aq_whl',x:X0+5.5,z:463.5,r:.35,s:1,y:0,tint:null,k:1});Gd.solid(X0+5.5,463.5,2.7,1.5,{see:0});TN.zones.push({k:'aqua',n:'月牙灣水族館',x:BD.cx,z:BD.cz,w:1})}

// ---- 狀態 S.v7.aq = {s 修到哪（1 玻璃 2 幫浦 4 發電機）, f {魚:幾隻}, t 第幾分開始放水, b 門票箱, bd 上次哪天, g 領到第幾級, e 放過的種類}
const st=()=>{const v=v7();return v.aq||(v.aq={s:0,f:{},t:0,b:{},bd:0,g:0})};
export const info=()=>G.S?.v7?.aq||{s:0,f:{},t:0,b:{},bd:0,g:0};
export const open=()=>info().s===7;
const CAP=120;
export const count=()=>Object.values(info().f).reduce((a,b)=>a+b,0);
export const kinds=()=>new Set(Object.keys(info().f).map(bs)).size;
export const TIER=[[5,'門票箱','開始有人來參觀，每天早上門票箱會有東西'],[12,'夜光餌 ×5、誘餌粉 ×3','門票箱的東西變多'],[25,'珍珠 ×2、魚市券 ×15','全鎮的人來釣魚，運氣都比較好（稀有的魚 +10%）'],[45,'保冰箱','門票箱偶爾有珍珠'],[70,'老漁夫的紙條 ×2、魚市券 ×40','稀有的魚再 +10%'],[100,'館長徽章、魚市券 ×60','你是月牙灣水族館的館長']];
const GF=[{},{bt_glo:5,chum:3},{pearl:2,ftk:15},{icebx:1},{fnote:2,ftk:40},{aqbdg:1,ftk:60}];
export const luck=()=>{const a=G.S?.v7?.aq;return a?.s===7?(a.g>=5?.2:a.g>=3?.1:0):0};
// 修理：三個地方，各要一些材料
export const STEP=[{b:1,n:'換掉破的玻璃',c:{plas:8,glue:3,metal:4},x:()=>MX-3,z:TK[1]-.7,t:6,a:'Interact',d:'水槽的玻璃破了一大片'},{b:2,n:'修理幫浦',c:{parts:4,engine:1,rope:2},x:()=>X0+25.7,z:Z0+7.2,t:6,a:'Fixing_Kneeling',d:'抽海水進來的幫浦，卡滿了藤壺'},{b:4,n:'接上潮汐發電機',c:{wire:4,metal:4,batt:4},x:()=>X0+2,z:Z0+7.2,t:6,a:'Interact',d:'靠海水漲退發電，不用汽油'}];
RX.aqs=d=>{const a=st();if(a.s&d.b)return;a.s|=d.b;if(a.s===7){a.t=G.S.min;tell('aqo',{});RX.aqo();G.S.log.push([G.S.day,'月牙灣水族館修好了，海水重新灌進水槽。'])}};
RX.aqo=()=>{G.ui.banner('水族館重新開館','海水灌進來了。把活的魚帶來，放進水槽',false,5200);sfx('win',.7)};
RX.aqp=d=>{const a=st();if(!ITEMS[d.k]||count()>=CAP)return;a.f={...a.f,[d.k]:(a.f[d.k]||0)+(d.n||1)};const k=kinds();let up=0;while(a.g<TIER.length&&k>=TIER[a.g][0]){a.g++;up=a.g}if(up){tell('aqt',{t:up,k});RX.aqt({t:up,k})}};
RX.aqg=d=>{const a=st();if(!(a.f[d.k]>0))return;const f={...a.f};if(--f[d.k]<=0)delete f[d.k];a.f=f};
RX.aqb=()=>{st().b={}};
// 到了新的種類數：每個人都拿得到
RX.aqt=d=>{const S=G.S;S.aqg??=0;const o={};for(let i=S.aqg;i<d.t;i++)for(const k in GF[i])o[k]=(o[k]||0)+GF[i][k];S.aqg=Math.max(S.aqg,d.t);for(const k in o)O.give(k,o[k]);const t=TIER[d.t-1];G.ui.banner(`水族館有 ${d.k} 種魚了`,`拿到${t[1]}。${t[2]}`,false,5600);sfx('win',.7);S.log.push([S.day,`月牙灣水族館收集到 ${d.k} 種魚。`]);G.ui.hud()};
// 每天早上門票箱
export function hour(h){if(!G.auth||h!==7)return;const a=G.S?.v7?.aq;if(!a||a.s!==7||!a.g||a.bd===G.S.day)return;a.bd=G.S.day;const b={...a.b},add=(k,n)=>{if(ITEMS[k])b[k]=Math.min(40,(b[k]||0)+n)};const n=2+a.g;for(let i=0;i<n;i++){const[k,q]=pick([['can',1],['water',1],['bandage',1],['bread',1],['candy',2],['batt',2],['nails',8],['choco',1],['soda',1],['smokes',1],['cloth',2]]);add(k,q)}add('ftk',a.g*2);if(a.g>=4&&Math.random()<.3)add('pearl',1);a.b=b}
const list=o=>Object.entries(o).filter(e=>e[1]>0).map(([k,n])=>`${ITEMS[k].n}${n>1?' ×'+n:''}`).join('、');
function box(){const a=info(),b=a.b||{};if(!Object.keys(b).length)return say('門票箱還是空的，明天早上再來');for(const k in b)O.give(k,b[k]);say('門票箱裡有'+list(b));sfx('coin',.8);ask('aqb',{});if(!G.auth)a.b={};G.ui.hud()}

// ---- 面板
export const mine=()=>Object.keys(G.S.inv).filter(k=>G.S.inv[k]>0&&FI[bs(k)]);
export function put(k,all){const S=G.S;if(!(S.inv[k]>0)||!open())return;if(!alive(k))return say('這條已經不新鮮，放進去活不了',1);const n=all?Math.min(S.inv[k],CAP-count()):1;if(count()>=CAP||n<1)return say('水槽滿了',1);const nw=![...Object.keys(info().f)].some(q=>bs(q)===bs(k));O.take(k,n);ask('aqp',{k,n});sfx('splash1',.6,1.2);gain('fish',nw?8:1);if(nw)S.mood=Math.min(100,S.mood+2);G.ui.hud()}
export function get(k){if(!(info().f[k]>0))return;ask('aqg',{k});O.give(k);sfx('water',.5,1.2);G.ui.hud()}
export function html({icon,bt},t){const a=info(),n=kinds(),c=count(),nx=TIER.find(q=>n<q[0]),S=G.S;let h=`<p>${nx?`再 <b>${nx[0]-n}</b> 種就有新的獎勵：${nx[1]}。`:'收集到最高一級了，你是館長。'}同一種魚放幾條都可以，獎勵只看種類。</p><u class="pb"><i style="width:${Math.min(100,n/(nx?.[0]||n||1)*100)}%"></i></u>`;
 if(t=='放魚'){const L=mine().sort((x,y)=>(ITEMS[y].ql||0)-(ITEMS[x].ql||0)),K=new Set(Object.keys(a.f).map(bs));h+=L.map(k=>{const ok=alive(k);return `<div class="row">${icon(k)}<div><b>${ITEMS[k].n} ×${S.inv[k]}<em class="rt r${rarOf(bs(k))}">${RN5[rarOf(bs(k))]}</em></b><small>${ok?K.has(bs(k))?'館裡已經有了':'<b class="ok">館裡還沒有</b>':'已經不新鮮，放進去活不了'}</small></div>${bt('aqp:'+k,'放進去',{d:!ok||c>=CAP})}${S.inv[k]>1?bt('aqa:'+k,'全放',{c:'o',d:!ok||c>=CAP}):''}</div>`}).join('')||'<p>身上沒有魚。剛釣起來、還活著的魚才能放進來，放冰箱也可以。</p>'}
 else if(t=='館裡的魚'){const L=Object.entries(a.f).sort((x,y)=>rarOf(bs(y[0]))-rarOf(bs(x[0]))||(ITEMS[y[0]].ql||0)-(ITEMS[x[0]].ql||0));h+=L.map(([k,q])=>`<div class="row">${icon(k)}<div><b>${ITEMS[k].n}${q>1?' ×'+q:''}<em class="rt r${rarOf(bs(k))}">${RN5[rarOf(bs(k))]}</em></b></div>${bt('aqg:'+k,'撈回來',{c:'o'})}</div>`).join('')||'<p>水槽是空的。</p>'}
 else h+=TIER.map((q,i)=>`<div class="row${a.g>i?' on':''}"><div><b>${q[0]} 種　${q[1]}</b><small>${q[2]}</small></div>${a.g>i?'<em class="nw">拿到了</em>':`<small>${Math.min(n,q[0])}/${q[0]}</small>`}</div>`).join('');return h}
export const title=()=>`${kinds()} 種・${count()}/${CAP} 條`;

// ---- 靠近
const gaze=()=>{const S=G.S;if(!count())return say('水很清，可是裡面什麼都沒有');if(S.flags.aqw===S.day)return say(pick(['一條魚停在玻璃前面，跟你互看了很久','光從上面照下來，在地上晃','你忘了外面是什麼樣子']));S.flags.aqw=S.day;const m=Math.min(30,8+kinds()*.5);S.mood=Math.min(100,S.mood+m);S.en=Math.min(100,S.en+5);say('看著牠們游過去，心裡安靜下來了');sfx('ok2',.3,.7);G.ui.hud()};
export function acts(add){const P=G.P;if(G.un||P.car||!BD||bldAt(P.x,P.z)!==BD)return;const a=info();
 if(!open()){for(const q of STEP){if(a.s&q.b)continue;const x=q.x(),d=Math.hypot(x-P.x,q.z-P.z);if(d<1.9)add(d*.5,x,q.z,0,()=>({x,z:q.z,y:1.3,n:q.d,acts:[{n:q.n,do:()=>g.busy(q.t,q.n,()=>{if(!O.can(q.c))return say('材料不夠',1);O.pay(q.c);gain(q.b==1?'carp':'mech',30);sfx('ok2',.7);ask('aqs',{b:q.b});say(q.b==1?'玻璃裝好了':q.b==2?'幫浦轉得動了':'發電機接好了');G.ui.hud()},{anim:q.a,tick:()=>{if(Math.random()<.06)sfx(q.b==1?'glass2':'metal3',.35,rn(.9,1.2))}}),off:!g.live()?'現在還有人在上班':O.can(q.c)?null:`要 ${O.costTxt(q.c)}`}]}))}return}
 // 貼著玻璃：外面那一面、隧道裡、水槽兩頭
 const inX=P.x>TK[0]-.9&&P.x<TK[2]+.9,tu=P.z>TU[0]-.1&&P.z<TU[1]+.1&&inX,fr=inX&&Math.abs(P.z-TK[1])<1.3;if(tu||fr){const z=tu?(P.z<TC?TU[0]:TU[1]):TK[1];add(.7,P.x,z,.1,()=>({x:P.x,z,y:1.4,n:tu?'海底隧道':'大水槽',acts:[{n:'放魚、看清單',do:()=>G.ui.open('aqua')},{n:'看魚',do:gaze,off:null}]}))}
 const bx=X0+11.5,bz=Z0+1.4,d=Math.hypot(bx-P.x,bz-P.z);if(a.g&&d<1.5)add(d*.5,bx,bz,0,()=>({x:bx,z:bz,y:1.2,n:'門票箱',acts:[{n:'打開',do:box,off:Object.keys(a.b||{}).length?null:'空的，明天早上再來'}]}));
 for(const m of MEN){const d=Math.hypot(m.x-P.x,m.z-P.z);if(d<1.7)add(d*.6+.2,m.x,m.z,-.05,()=>({x:m.x,z:m.z,y:1.9,n:'來參觀的人',acts:[{n:'聊聊',do:()=>{m.face(P);m.say2(talk())}}]}))}}
const talk=()=>{const L=Object.keys(info().f),k=L.length?pick(L):null;return pick([...(k?[`那條${ITEMS[k].n}，是你釣的？`,`我最喜歡${ITEMS[bs(k)].n}，游得好慢。`]:[]),'我小時候校外教學來過這裡。','在這裡面，聽不到外面的聲音。','我女兒如果還在，一定會賴著不走。','門票要多少？我只有罐頭。','站在隧道裡，會忘記現在是什麼時候。'])};

// ================= 畫面 =================
let V=null,MEN=[],mT=0,W=[];
const cvs=(w,h,f)=>{const k=document.createElement('canvas');k.width=w;k.height=h;f(k.getContext('2d'),w,h);const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;return t};
let CT=null,BG=null;
// 水底晃動的光
const caus=()=>CT||(CT=(()=>{const t=cvs(256,256,(c,w,h)=>{c.fillStyle='#000';c.fillRect(0,0,w,h);c.globalCompositeOperation='lighter';for(let i=0;i<46;i++){const x=Math.random()*w,y=Math.random()*h,r=14+Math.random()*26;for(const[a,b]of[[0,0],[w,0],[-w,0],[0,h],[0,-h]]){c.strokeStyle=`rgba(190,240,255,${.1+Math.random()*.14})`;c.lineWidth=1.4+Math.random()*2.6;c.beginPath();for(let q=0;q<=14;q++){const e=q/14*6.283,R=r*(1+.22*sn(e*3+i)+.14*sn(e*5+i*2));c.lineTo(x+a+cs(e)*R,y+b+sn(e)*R)}c.stroke()}}});t.wrapS=t.wrapT=T.RepeatWrapping;return t})());
const grad=()=>BG||(BG=cvs(4,256,(c,w,h)=>{const q=c.createLinearGradient(0,0,0,h);q.addColorStop(0,'#5ac0d8');q.addColorStop(.35,'#1f7a9a');q.addColorStop(1,'#0a3048');c.fillStyle=q;c.fillRect(0,0,w,h)}));
function build(){const R0=new T.Group(),r=new T.Group();R0.add(r);X.scene.add(R0);const put=(m,x,y,z,ry=0,s=1)=>{const o=prop(m);o.position.set(x,y,z);o.rotation.y=ry;o.scale.setScalar(s);o.receiveShadow=true;r.add(o);return o},FY=.06;
 const L=TK[2]-TK[0],box=(w,h,d,x,y,z,m)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);r.add(o);return o};
 const fr=A.mats.prop?null:null,dk=new T.MeshStandardMaterial({color:0x33474f,roughness:.5,metalness:.4}),snd=new T.MeshStandardMaterial({color:0xcbb98a,roughness:1}),flr=new T.MeshStandardMaterial({color:0x2a3d46,roughness:.35,metalness:.1});
 // 底座、沙、隧道地板、外框
 box(L,.3,TU[0]-TK[1],MX,FY+.12,(TK[1]+TU[0])/2,snd);box(L,.3,Z0+15.9-TU[1],MX,FY+.12,(TU[1]+Z0+15.9)/2,snd);box(L+.2,.02,TR*2,MX,FY+.005,TC,flr);for(const z of[TK[1]]){box(L+.3,.34,.16,MX,FY+.15,z-.02,dk);box(L+.3,.26,.2,MX,TH+.1,z-.02,dk)}for(let i=0;i<=5;i++)box(.14,TH,.16,TK[0]+L*i/5,TH/2,TK[1]-.02,dk);
 for(const x of[TK[0],TK[2]]){for(const[a,b]of[[TK[1],TU[0]],[TU[1],Z0+15.9]])box(.16,.34,b-a,x,FY+.15,(a+b)/2,dk);box(.2,.26,Z0+15.9-TK[1],x,TH+.1,(TK[1]+Z0+15.9)/2,dk)}
 // 後面和上面的水色
 const bg=new T.Mesh(new T.PlaneGeometry(L,TH),new T.MeshBasicMaterial({map:grad(),fog:false}));bg.position.set(MX,TH/2+.1,Z0+15.86);bg.rotation.y=PI;r.add(bg);const top=new T.Mesh(new T.PlaneGeometry(L,Z0+15.9-TK[1]),new T.MeshBasicMaterial({color:0x3f9cbc,fog:false}));top.rotation.x=PI/2;top.position.set(MX,TH+.03,(TK[1]+Z0+15.9)/2);r.add(top);{const t=caus().clone();t.needsUpdate=true;t.repeat.set(L/5,10.9/5);const m=new T.Mesh(top.geometry,new T.MeshBasicMaterial({map:t,color:0xcff6ff,transparent:true,opacity:.8,blending:T.AdditiveBlending,depthWrite:false,fog:false}));m.position.z=.02;top.add(m);top.userData.t=t}
 // 玻璃
 const gl=new T.MeshStandardMaterial({color:0x9fe0f0,transparent:true,opacity:.13,roughness:.06,metalness:.1,depthWrite:false,side:T.DoubleSide,envMapIntensity:1.2}),G_=[];const pane=(w,h,x,y,z,ry)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),gl);m.position.set(x,y,z);m.rotation.y=ry;m.renderOrder=4;r.add(m);G_.push(m)};pane(L,TH,MX,TH/2+.1,TK[1],PI);for(const x of[TK[0],TK[2]]){pane(TU[0]-TK[1],TH,x,TH/2+.1,(TK[1]+TU[0])/2,PI/2);pane(Z0+15.9-TU[1],TH,x,TH/2+.1,(TU[1]+Z0+15.9)/2,PI/2)}
 // 隧道：直牆加半圓，每三公尺一圈鐵框
 const pr=[];for(const s of[-1,1]){}const sh=[[TU[0],.06],[TU[0],TW_]];for(let i=1;i<12;i++){const a=PI-i*PI/12;sh.push([TC+cs(a)*TR,TW_+sn(a)*TR])}sh.push([TU[1],TW_],[TU[1],.06]);const gp=[],gi=[];sh.forEach(([z,y],i)=>{gp.push(TK[0],y,z,TK[2],y,z);if(i){const a=i*2-2;gi.push(a,a+1,a+2,a+1,a+3,a+2)}});const gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(gp,3));gg.setIndex(gi);gg.computeVertexNormals();const arc=new T.Mesh(gg,gl);arc.renderOrder=4;r.add(arc);G_.push(arc);
 const rg=new T.TorusGeometry(TR+.02,.05,6,20,PI);rg.rotateY(PI/2);for(let i=0;i<=6;i++){const x=TK[0]+L*i/6;const a=new T.Mesh(rg,dk);a.position.set(x,TW_,TC);r.add(a);for(const z of TU)box(.1,TW_,.1,x,TW_/2,z,dk)}
 // 隧道口上面的牆
 for(const x of[TK[0],TK[2]]){const s=new T.Shape();s.moveTo(-TR-.02,TW_);s.lineTo(-TR-.02,TH);s.lineTo(TR+.02,TH);s.lineTo(TR+.02,TW_);s.absarc(0,TW_,TR,0,PI,false);const m=new T.Mesh(new T.ShapeGeometry(s),gl);m.position.set(x,.1,TC);m.rotation.y=PI/2;m.renderOrder=4;r.add(m)}
 // 布置：珊瑚、水草、岩石
 const q=[];const P_=(m,x,z,s=1)=>put(m,X0+x,FY+.24,Z0+z,x*3.7,s);const K=['aq_c1','aq_c2','aq_c3','aq_c4','aq_c5'];let sd=7;const rd=()=>(sd=(sd*16807)%2147483647)/2147483647;for(let i=0;i<(isPhone?16:26);i++){const n=i%2,x=5.2+rd()*17.6,z=n?12.3+rd()*3.1:5.6+rd()*2.5;P_(K[i%5],x,z,.7+rd()*.9)}for(let i=0;i<(isPhone?12:20);i++){const n=i%2,x=5.2+rd()*17.6,z=n?12.6+rd()*2.9:5.5+rd()*2.7;const o=P_(i%3?'aq_w1':'aq_w2',x,z,.8+rd()*.55);W.push([o,rd()*6])}P_('aq_arc',9,14.2,1.15);P_('aq_chs',19.4,13.4,.9);for(const[x,z,s]of[[6.4,6.6,.9],[15.5,6.9,1.1],[21.8,6.4,.8],[13.6,14.6,1.3],[22.4,14.6,1]])P_('mrock3',x,z,s);
 // 光影
 const ca=[];for(const[w,d,x,y,z,o]of[[L,TU[0]-TK[1],MX,FY+.285,(TK[1]+TU[0])/2,.55],[L,Z0+15.9-TU[1],MX,FY+.285,(TU[1]+Z0+15.9)/2,.55],[L,TR*2,MX,FY+.025,TC,.32],[L+4,3.6,MX,FY+.02,TK[1]-2,.16]]){const t=caus().clone();t.needsUpdate=true;t.repeat.set(w/4.2,d/4.2);const m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:t,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false}));m.rotation.x=-PI/2;m.position.set(x,y,z);m.renderOrder=2;r.add(m);ca.push([m,t,o])}
 // 水面：放水的時候慢慢升上來
 const wt=new T.Mesh(new T.PlaneGeometry(L,Z0+15.9-TK[1]),new T.MeshStandardMaterial({color:0x2f8aa8,transparent:true,opacity:.72,roughness:.1,depthWrite:false,side:T.DoubleSide}));wt.rotation.x=-PI/2;wt.position.set(MX,.5,(TK[1]+Z0+15.9)/2);wt.renderOrder=3;r.add(wt);
 // 水的顏色：三層很淡的藍，越後面越藍
 const hz=[];for(const z of[TK[1]+1.8,TU[1]+.9,TU[1]+2.6]){const m=new T.Mesh(new T.PlaneGeometry(L,TH),new T.MeshBasicMaterial({color:0x12607e,transparent:true,opacity:.2,depthWrite:false,side:T.DoubleSide,fog:false}));m.position.set(MX,TH/2+.1,z);m.renderOrder=3;r.add(m);hz.push(m)}
 // 破掉的玻璃
 const ck=new T.Mesh(new T.PlaneGeometry(4.6,3.4),new T.MeshBasicMaterial({map:cvs(256,192,(c)=>{c.strokeStyle='rgba(235,245,248,.85)';for(let k=0;k<22;k++){const a=k/22*6.283+Math.random()*.2;let x=120,y=96;c.lineWidth=1.6;c.beginPath();c.moveTo(x,y);for(let i=0;i<7;i++){x+=cs(a+Math.random()*.6-.3)*(8+i*3.4);y+=sn(a+Math.random()*.6-.3)*(7+i*2.9);c.lineTo(x,y)}c.stroke()}for(let k=1;k<5;k++){c.lineWidth=1;c.beginPath();for(let i=0;i<=22;i++){const a=i/22*6.283,R=k*17*(1+.18*sn(i*5+k));c.lineTo(120+cs(a)*R,96+sn(a)*R*.85)}c.stroke()}}),transparent:true,depthWrite:false,side:T.DoubleSide}));ck.position.set(MX-3,1.9,TK[1]-.03);ck.rotation.y=PI;ck.renderOrder=5;r.add(ck);
 const pm=put('aq_pmp',X0+26.6,.05,Z0+7.2,-PI/2),gn=put('aq_gen',X0+.6,.05,Z0+7.2,PI/2);const c=[Gd.solid(X0+26.6,Z0+7.2,.4,.6,{}),Gd.solid(X0+.5,Z0+7.2,.35,.6,{})];
 const bx=put('mail' in A.geo?'mail':'pcrate',X0+11.5,.05,Z0+1.4,0);const sg=Ci.sign('海 底 隧 道',2.3,.42,'#12455e','#bff0ff',{e:.8});sg.position.set(TK[2]+.14,3.35,TC);sg.rotation.y=PI/2;r.add(sg);const s2=sg.clone();s2.position.x=TK[0]-.14;s2.rotation.y=-PI/2;r.add(s2);
 const lm=[[MX-6,3.4,Z0+6.8,0x9fe8ff,26,9],[MX+6,3.4,Z0+6.8,0x9fe8ff,26,9],[MX-5,3.4,Z0+13.6,0x7fd8ff,26,9],[MX+5,3.4,Z0+13.6,0x7fd8ff,26,9],[MX,2.3,TC,0xbff0ff,12,8],[MX-7,3.2,Z0+2,0xffe2b0,16,8],[MX+7,3.2,Z0+2,0xffe2b0,16,8]].map(([x,y,z,c,i,r])=>({x,y,z,i,r,c,always:1,core:1,on:false}));G.lamps.push(...lm);G.navT=0;
 /* 外牆的招牌和波浪 */{const s=Ci.sign('月 牙 灣 水 族 館',8.6,1.15,'#134a66','#e8fbff',{e:.55});s.position.set(X0+14,3.72,Z0-.16);s.rotation.y=PI;R0.add(s);const w=new T.Mesh(new T.PlaneGeometry(27.8,1.5),new T.MeshStandardMaterial({map:cvs(1024,56,(c,w,h)=>{c.clearRect(0,0,w,h);for(const[y,k,q]of[[14,'#8fc8d8',0],[26,'#4f9ab4',2],[38,'#2a6f8c',4]]){c.fillStyle=k;c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=8)c.lineTo(x,y+Math.abs(sn(x*.03+q))*-9);c.lineTo(w,h);c.fill()}}),transparent:true,roughness:.9}));w.position.set(X0+14,.78,Z0-.14);w.rotation.y=PI;R0.add(w)}
 return{r:R0,in:r,L:lm,F:new Map(),k:'',ca,wt,top,bg,ck,hz,c,y:0,bt:0,sg:[sg,s2]}}
function kill(){if(!V)return;for(const l of V.L){const i=G.lamps.indexOf(l);if(i>=0)G.lamps.splice(i,1)}for(const c of V.c)Gd.unsolid(c);V.r.traverse(o=>{if(o.isMesh&&o.geometry&&!Object.values(A.geo).includes(o.geometry)&&o.geometry.type!='BufferGeometry')o.geometry.dispose()});V.r.removeFromParent();V=null;W=[];for(const m of MEN)m.kill();MEN=[];G.navT=0}
export function clear(){kill();loop('sewl',0)}

// ---- 魚：在水槽裡繞，會從隧道上面游過去
const FLOORK=new Set('f_crb f_swc f_kng f_lob f_cry f_dra f_snc'.split(' '));
const big=k=>{const b=bs(k),q=FI[b]?.kg||[.3,1],w=(q[0]+q[1])/2,v=ITEMS[k].vr;return clamp(.2+.2*Math.pow(w,.42),.24,2.1)*(v=='b'?1.35:v=='s'?.6:1)};
// 三個區：0 前面 1 後面 2 隧道上面
const goal=(f)=>{const s=f.s;f.zn=f.fl?f.zn:f.zn==2?pick([0,1]):Math.random()<.5?f.zn:2;const m=.3+s*.3,x=rn(TK[0]+m,TK[2]-m);if(f.zn==2){f.p=[x,rn(TW_+TR+.12+s*.16,TH-.1-s*.12),rn(TU[0],TU[1])]}else{const[a,b]=f.zn?[TU[1],Z0+15.7]:[TK[1],TU[0]];const e=Math.min(.3+s*.2,(b-a)/2-.1);f.p=[x,f.fl?.36:rn(.6+s*.2,TH-.3-s*.12),rn(a+e,b-e)]}if(f.zn==2||f.pz==2)f.p[1]=Math.max(f.p[1],TW_+TR+.12+s*.16);f.t=rn(4,11)};
function fishes(dt){const a=info(),K=Object.entries(a.f),k=K.map(e=>e.join('.')).join();if(k!==V.k){V.k=k;/* 每一種先放一條，還有位置再放第二條 */const mx=isPhone?34:76,want=[];K.sort((x,y)=>rarOf(bs(y[0]))-rarOf(bs(x[0])));for(let n=0;n<8&&want.length<mx;n++)for(const[id,c]of K)if(c>n&&want.length<mx)want.push(id+'#'+n);const s=new Set(want);for(const[i,f]of V.F)if(!s.has(i)){f.g.removeFromParent();V.F.delete(i)}for(const i of want){if(V.F.has(i))continue;const id=i.split('#')[0],it=ITEMS[id],g=new T.Group(),m=tint(prop(it.i||it.ic),it.vr),sz=A.size[it.i]||[.3,.1,.1],l=Math.max(...sz),s=big(id);m.scale.setScalar(s/l);if(sz[0]>=sz[2])m.rotation.y=-PI/2;m.castShadow=false;g.add(m);V.in.add(g);const f={g,m,s,fl:FLOORK.has(bs(id)),zn:Math.random()*2|0,w:rn(0,6),a:rn(0,6.28),v:0,pt:0};f.pz=f.zn;goal(f);f.x=f.p[0];f.y=f.p[1];f.z=f.p[2];goal(f);V.F.set(i,f)}}
 for(const f of V.F.values()){const dx=f.p[0]-f.x,dy=f.p[1]-f.y,dz=f.p[2]-f.z,d=Math.hypot(dx,dz);if((f.t-=dt)<0||d<.35){f.pz=f.zn;goal(f)}const vm=(f.fl?.1:.34+.16*f.s)*(1+.35*sn(f.w*.13));f.v+=(vm-f.v)*Math.min(1,dt*1.5);f.w+=dt*(3+f.v*9/Math.max(.4,f.s));
  /* 換區的時候，先升到隧道上面再橫過去 */const ov=f.z>TU[0]-.35&&f.z<TU[1]+.35,ly=TW_+TR+.1+f.s*.16,cross=!f.fl&&(f.zn==2||f.pz==2||ov);let ty=f.p[1],sp=f.v;if(cross&&f.y<ly-.06){ty=ly+.1;if(!ov&&(f.zn==2||(f.zn!=f.pz))){/* 還沒升上去，不要往隧道走 */const s=f.z<TC?-1:1;if(Math.abs(f.z-TC)<TR+.6)f.z+=s*dt*.2;sp*=.35}}
  f.a+=clamp(angd(f.a,Math.atan2(dx,dz)),-dt*1.1,dt*1.1);let nx=f.x+sn(f.a)*sp*dt,nz=f.z+cs(f.a)*sp*dt;const m=.16+f.s*.22;nx=clamp(nx,TK[0]+m,TK[2]-m);nz=clamp(nz,TK[1]+Math.min(.5,m*.7),Z0+15.75-Math.min(.5,m*.7));if(f.y<ly-.06&&nz>TU[0]-.12-f.s*.1&&nz<TU[1]+.12+f.s*.1){nz=f.z<TC?TU[0]-.12-f.s*.1:TU[1]+.12+f.s*.1;if(f.z>TU[0]&&f.z<TU[1]){nz=f.z;f.y=ly}}
  f.x=nx;f.z=nz;const vy=clamp(ty-f.y,-.35,.35)*(f.fl?1:.7);f.y+=vy*dt;f.pt+=(clamp(-vy*.9,-.4,.4)-f.pt)*Math.min(1,dt*2);f.g.position.set(f.x,f.y,f.z);f.g.rotation.set(f.pt,f.a+(f.fl?PI/2:sn(f.w)*.1),0,'YXZ')}}
// 白天會有人來逛
const SPT=[[MX-4,TK[1]-1.2,0],[MX+1,TK[1]-1.1,.1],[MX+5.4,TK[1]-1.25,-.1],[MX-5.5,TC-.5,PI],[MX+3,TC+.5,0],[MX+8,TC-.4,PI]],WHO=[{v:'npc1',f:0},{v:'npc2',f:1},{v:'z2',f:0,i:1},{v:'npc3',f:1},{v:'z7',f:0,i:2},{v:'npc4',f:1}];
function men(dt){if((mT-=dt)<0){mT=1.5;const a=info(),h=(G.S.min/60)%24,n=open()&&a.g&&h>=8&&h<18&&!G.atk?Math.min(isPhone?3:6,1+a.g):0;while(MEN.length>n)MEN.pop().kill();while(MEN.length<n){const i=MEN.length,s=SPT[(i*5+G.S.day)%6],w=WHO[(i+G.S.day*2)%6];MEN.push(new Man({...w,x:s[0]+rn(-.3,.3),z:s[1],r:s[2],cs:['Idle_Loop','Idle_FoldArms_Loop','Idle_Loop','Idle_Talking_Loop']}))}}for(const m of MEN)m.update(dt);if(MEN.length&&Math.random()<dt*.05){const m=pick(MEN);if(Math.hypot(m.x-G.P.x,m.z-G.P.z)<9)m.say2(talk())}}
export const says=()=>lines(MEN);
export function tick(dt){const S=G.S,P=G.P;if(!S||G.title||!BD)return;const d=Math.hypot(Math.max(0,X0-P.x,P.x-X0-28),Math.max(0,Z0-P.z,P.z-Z0-16)),near=inPort(P.x)&&!G.un&&d<(isPhone?58:80),cl=d<13;loop('sewl',near&&open()&&d<8?.1*(1-d/8):0);if(!near){if(V)kill();return}if(!V)V=build();V.in.visible=cl;for(const l of V.L)l.on=cl&&open();if(!cl){if(MEN.length)for(const m of MEN)m.update(dt);return}
 const a=info(),o=a.s===7,t=performance.now()/1000,fu=o?clamp((S.min-a.t)/14,0,1):0;V.y=o?.4+(TH-.38)*fu:.42;V.wt.position.y=V.y+sn(t*1.3)*.012;V.wt.visible=fu<1;V.wt.material.color.setHex(o?0x2f8aa8:0x3a4a2a);V.top.visible=fu>=1;V.bg.visible=o;for(const m of V.hz)m.visible=fu>.5;V.ck.visible=!(a.s&1);for(const s of V.sg)s.material.emissiveIntensity=o?.8:0;
 for(const[m,t_,op]of V.ca){m.visible=o;t_.offset.set(t*.021+sn(t*.3)*.02,t*.014);m.material.opacity=op*fu*(.85+.15*sn(t*1.7))}V.top.userData.t.offset.set(t*.017,t*.011);for(const[w,p]of W){w.rotation.z=sn(t*.8+p)*.07;w.rotation.x=cs(t*.63+p)*.05}
 if(fu>=1)fishes(dt);else for(const f of V.F.values())f.g.visible=false;if(fu>=1)for(const f of V.F.values())if(!f.g.visible)f.g.visible=true;if(o&&(V.bt-=dt)<0&&d<14){V.bt=rn(.1,.35);const x=rn(TK[0]+1,TK[2]-1),z=Math.random()<.5?rn(TK[1]+.4,TU[0]-.3):rn(TU[1]+.3,Z0+15.4);puff(x,.5,z,{vy:rn(.5,.9),c:0xd8f6ff,a:.4,s0:.03,s1:.06,life:rn(2.4,4)})}
 if(o&&fu<1&&d<20&&Math.random()<dt*2)sfx('water',.3,.7);men(dt);
 if(d<2&&!S.flags.aq0){S.flags.aq0=1;G.ui.banner('月牙灣水族館',o?'走進隧道看看':'停電很久了。修好玻璃、幫浦、發電機，就能把魚放進來',false,4800);if(!o)S.log.push([S.day,'月牙灣旁邊有一間廢棄的水族館。修好玻璃、幫浦、潮汐發電機，就可以把釣到的魚放進去。'])}}
export const dbg=()=>({V,st,MEN,put,get,box,gaze,TK,TU});
