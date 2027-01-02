// 7.1 房屋結構：看著平面圖，一格一格排樓上的牆、門、窗、陽台、樓梯、電梯、滑索
import {G,gain} from './actors.js';
import {TN,Gd,FZ} from './town.js';
import {ITEMS} from './data.js';
import {mkS,mkLift,fn} from './floors.js';
import * as Hf from './hf.js';
import * as Rb from './rebuild.js';
import * as O from './ops.js';
import * as g from './game.js';
import {sfx} from './sfx.js';
const U={k:2,t:'wall',r:0,z:0,msg:'',sel:null};
export const C={wall:{wood:1,nails:2},door:{wood:3,nails:4},win:{wood:2,glassp:1,nails:2},bal:{wood:1,nails:2},st:{wood:8,nails:10},el:{metal:14,parts:8,wire:4},zip:{rope:3,metal:3},up:{wood:24,nails:40,metal:10}};
const T_=[['wall','牆'],['door','門'],['win','窗'],['del','拆掉'],['bal','陽台'],['st','樓梯'],['el','電梯'],['zip','滑索']];
const TIP={wall:'點格線放一面牆。外牆拆掉的地方也能補回來。',door:'點格線裝門。外牆的門，外面要先有陽台。',win:'點格線裝窗戶。',del:'點牆、門、窗、滑索拆掉，外牆拆了會變成有欄杆的開口。點陽台、電梯也能拆，拿回一半材料。',bal:'在房子外面按住拖出一個範圍。底下可以是空的。',st:'往上一層的樓梯。按「轉方向」再點位置，箭頭指的是上樓的方向。',el:'一座電梯通到每一層，有電才會動。按「轉方向」換門的方向。',zip:'點外牆的格線。從那裡可以直接滑到院子。'};
const col={0:'#e4dcc0',1:'#4a3a24',2:'#b8742a',3:'#3f8fb0'};
const ks=()=>{const n=Hf.n_();return[1,...Array.from({length:n},(_,i)=>i+2),n+2]};
const nm=k=>k===1?'一樓':k===Hf.n_()+2?'頂樓':fn(k);
const isR=()=>U.k===Hf.n_()+2;
const okT=t=>U.k===1?t==='st':isR()?t==='zip'||t==='del':true;
export function html({bt,cost}){const n=Hf.n_();if(!ks().includes(U.k))U.k=n?2:1;if(!okT(U.t))U.t=U.k===1?'st':isR()?'zip':'wall';const cu=O.costOf(C.up);
 return`<div class="hpg"><div><div class="tabs">${ks().map(k=>`<button class="${k===U.k?'on':''}" data-a="hpk:${k}">${nm(k)}</button>`).join('')}</div><div class="tabs hpt">${T_.filter(([t])=>okT(t)).map(([t,n])=>`<button class="${t===U.t?'on':''}" data-a="hpt:${t}">${n}</button>`).join('')}</div><p class="dfn">${TIP[U.t]}${U.t!='del'?`<br>每${U.t=='bal'?'格':'個'}：${cost(O.costOf(C[U.t]))}`:''}</p><p class="hpm${U.bad?' no':''}">${U.msg||'&nbsp;'}</p><div class="bts">${U.t=='st'||U.t=='el'?bt('hpr','轉方向'):''}${bt('hpz',U.z?'縮小':'放大',{c:'o'})}</div></div><div class="hpw${U.z?' z':''}"><canvas id="hpc"></canvas></div></div>
 <h3>樓層</h3><p>現在樓上有 ${n} 層，再上去是頂樓，最多 ${Hf.MAXN} 層。頂樓的東西會自動搬到新的頂樓。一樓加蓋房間，樓上也會跟著變大。</p><div class="bts">${n<Hf.MAXN?bt('hpu:1',`加蓋${n?'第 '+(n+2)+' 層':'二樓'}`,{d:!O.can(cu)}):''}${n>1?bt('hpu:-1','拆掉'+fn(n+1),{c:'r'}):''}</div>${n<Hf.MAXN?`<p>加蓋一層：${cost(cu)}</p>`:''}<p>房間的牆面、地板、天花板，站在那一層打開「換房間的樣子」就能換。</p>`}
// 畫面上看得到的範圍：房子外面多留幾格給陽台
const view=()=>{const h=TN.home,m=5;return{x0:h.x0-m,z0:h.z0-m,x1:h.x1+m,z1:h.z1+m}};
let cv=null,PT=null,DR=null;
export function mount(c){cv=c;if(!c)return;const w=c.parentElement.clientWidth,v=view(),s=Math.max(9,Math.min(26,w/(v.x1-v.x0),innerWidth>innerHeight&&innerWidth>640?Math.max(200,innerHeight-104):Math.max(210,innerHeight*.5)/(v.z1-v.z0)))*(U.z?2:1);c.s=s;const dp=Math.min(2,devicePixelRatio||1);c.style.width=s*(v.x1-v.x0)+'px';c.style.height=s*(v.z1-v.z0)+'px';c.width=s*(v.x1-v.x0)*dp;c.height=s*(v.z1-v.z0)*dp;c.dp=dp;draw();
 const pos=e=>{const r=c.getBoundingClientRect();return{x:v.x0+(e.clientX-r.left)/s,z:v.z0+(e.clientY-r.top)/s}};let id=null,sx=0,sy=0;
 c.onpointerdown=e=>{id=e.pointerId;sx=e.clientX;sy=e.clientY;try{c.setPointerCapture(id)}catch(q){}PT=pos(e);DR=PT;draw();e.preventDefault()};
 c.onpointermove=e=>{if(id==null){if(e.pointerType=='mouse'){PT=pos(e);DR=null;draw()}return}if(e.pointerId!==id)return;PT=pos(e);draw()};
 c.onpointerup=e=>{if(e.pointerId!==id)return;id=null;PT=pos(e);const a=PT,b=DR;DR=null;use(a,b);if(e.pointerType!='mouse')PT=null;G.ui.re?.()};
 c.onpointercancel=()=>{id=null;DR=PT=null;draw()};c.onpointerleave=()=>{if(id==null){PT=null;draw()}}}
// 離手指最近的格線
const near=p=>{const fx=Math.round(p.x),fz=Math.round(p.z),dx=Math.abs(p.x-fx),dz=Math.abs(p.z-fz);return dz<dx?{ax:true,p:fz,q:Math.floor(p.x)}:{ax:false,p:fx,q:Math.floor(p.z)}};
const r2=v=>Math.round(v*4)/4;
const stAt=p=>{const ax=U.r%2===0,d=U.r<2?1:-1,L=3,W=1.1;/* 靠牆時貼緊 */let c=r2(ax?p.x:p.z),o=ax?p.z:p.x;const w=Math.round(o);o=Math.abs(o-w)<1?w+(o>=w?1:-1)*(.13+W/2):r2(o);return{q:mkS(ax,d,c,o,L,W),s:[ax?1:0,d,c,+o.toFixed(3),L,W].join()}};
const elAt=p=>mkLift(Math.round(p.x-.15)+.15,Math.round(p.z-.15)+.15,U.r%2?'S':'E');
const balAt=(a,b)=>{const x0=Math.floor(Math.min(a.x,b.x)),z0=Math.floor(Math.min(a.z,b.z));return[x0,z0,Math.floor(Math.max(a.x,b.x))+1,Math.floor(Math.max(a.z,b.z))+1]};
const fail=t=>{U.msg=t;U.bad=1;sfx('err',.5)},done=(t,s='build')=>{U.msg=t;U.bad=0;sfx(s,.7)};
const pay=c=>{const q=O.costOf(c);if(!O.can(q)){fail('材料不夠：'+O.costTxt(q));return false}O.pay(q);return true};
const back=c=>{const o={};for(const k in c){const n=Math.floor(c[k]/2);if(n>0)o[k]=n}if(Object.keys(o).length)for(const k in o)O.give(k,o[k])};
const need=()=>{if(O.tool('hammer')||O.tool('saw'))return true;fail('要有鐵鎚或鋸子');return false};
const set=L=>{Rb.set(L);gain('carp',2);G.ui.hud()};
// 這一格牆的門窗如果開著或釘了木板，狀態一起清掉
const wipe=(k,e)=>{delete G.S.ops[`${Hf.floors()[k-2]?.b.id}.h${e.ax?'x':'z'}${e.p}_${e.q}`]};
const stand=(k,r)=>{const P=G.P,f=G.fl;if((f?.k||1)!==k||f&&!f.home)return false;const z=P.z-(f?.dz||0);return P.x>r[0]-.3&&P.x<r[2]+.3&&z>r[1]-.3&&z<r[3]+.3};
function use(p,d){const k=U.k,H=Rb.HM(),t=U.t;if(!okT(t))return;if(!O.atH(G.P.x,G.P.z,14))return fail('要在家裡才能動工');if(!need())return;const g_=Hf.grid(k);
 if(t=='st'){const{q,s}=stAt(p);if(k===Hf.n_()+2)return fail('頂樓上面沒有樓層了');const w=Hf.okStair(k,q);if(w)return fail(w);if(stand(k,q.rect)||stand(k+1,q.rect))return fail('你站在那裡，先走開');if(!pay(C.st))return;set([['h.s.'+k,s]]);return done(`${nm(k)}往上的樓梯搬到這裡了`)}
 if(t=='el'){const l=elAt(p),w=Hf.okLift(l);if(w)return fail(w);if(!pay(C.el))return;set([['h.e',[l.x,l.z,l.d].join()]]);return done('電梯裝好了，每一層都能搭')}
 if(t=='bal'){const r=balAt(p,d||p),ox=Hf.org();if((r[2]-r[0])*(r[3]-r[1])>40)return fail('太大了，一次最多 40 格');const at=(x,z)=>{x-=ox[0];z-=ox[1];return x<0||z<0||x>=Hf.W0||z>=Hf.W0?-1:g_[z*Hf.W0+x]};let tc=null,n=0;for(let z=r[1];z<r[3];z++)for(let x=r[0];x<r[2];x++){const v=at(x,z);if(v<0)return fail('離房子太遠了');if(v===1)return fail('和房間重疊了，要放在房子外面');if(v===2)continue;n++;for(const[a,b,e]of[[x-1,z,[false,x,z]],[x+1,z,[false,x+1,z]],[x,z-1,[true,z,x]],[x,z+1,[true,z+1,x]]])if(at(a,b)===1)(tc||(tc=[])).push(e);else if(at(a,b)===2)tc=tc||[]}
  if(!n)return fail('那裡已經是陽台了');if(!tc)return fail('要貼著房子或別的陽台');const c={wood:C.bal.wood*n,nails:C.bal.nails*n};if(!pay(c))return;const L=[[`h.b.${k}.${r.join('.')}`,1]];/* 第一次貼到房子：中間開一扇門 */if(tc.length&&!tc.some(e=>H[Hf.wkey(k,...e)]===2||H[Hf.wkey(k,...e)]===4)){const m=tc.filter(e=>e[0]===tc[0][0]&&e[1]===tc[0][1]),e=m[m.length>>1];L.push([Hf.wkey(k,...e),2])}set(L);return done(`陽台蓋好了，${n} 格`)}
 const e=near(p),E=Hf.edge(g_,k,e.ax,e.p,e.q),key=Hf.wkey(k,e.ax,e.p,e.q),zk=`h.z.${k}.${e.ax?'x':'z'}.${e.p}.${e.q}`,rf=isR();
 const oa=Hf.edge(g_,k,e.ax,e.p,e.q),out=oa.a===0||oa.b===0,any=oa.a>0||oa.b>0;
 if(t=='zip'){if(!any||!out)return fail('要點最外面的那一圈');if(H[zk])return fail('這裡已經有滑索了');const gz={ax:e.ax,out:oa.a===0?-1:1,gx:e.ax?e.q+.5:e.p,gz:e.ax?e.p:e.q+.5};if(!Hf.zipTo(gz))return fail('下面沒有空的地方可以落地');if(!pay(C.zip))return;set([[zk,1]]);return done('滑索裝好了')}
 if(t=='del'){if(H[zk]){back(C.zip);set([[zk,0]]);return done('滑索拆掉了')}const l=Hf.liftQ();if(l&&p.x>l.rect[0]&&p.x<l.rect[2]&&p.z>l.rect[1]&&p.z<l.rect[3]){back(C.el);set([['h.e',0]]);return done('電梯拆掉了')}
  const ed=Math.min(Math.abs(p.x-Math.round(p.x)),Math.abs(p.z-Math.round(p.z)));if(E.v>0&&E.v<4&&ed<.34){if(E.in){wipe(k,e);back(C[['','wall','door','win'][E.v]]);set([[key,0]]);return done('拆掉了','break1')}if(E.ext){wipe(k,e);back(C.wall);set([[key,4]]);return done('外牆打開了'+(out?'，自動裝上欄杆':''))}}
  for(const q in H)if(q.startsWith(`h.b.${k}.`)){const[,,,x0,z0,x1,z1]=q.split('.').map(Number);if(p.x>x0&&p.x<x1&&p.z>z0&&p.z<z1){const f=Hf.floors()[k-2],in_=b=>b.x>x0&&b.x<x1&&b.z-f.dz>z0&&b.z-f.dz<z1&&b.z>=f.z0&&b.z<f.z1;if(G.B.some(in_)||G.S.drops.some(in_))return fail('陽台上還有東西，先搬走');if(G.fl===f&&in_(G.P))return fail('你站在那裡，先走開');const n=(x1-x0)*(z1-z0);back({wood:n,nails:n*2});const L=[[q,0]];/* 變成懸空的門補成牆 */for(const w in H)if(w.startsWith(`h.w.${k}.`)&&(H[w]===2)){const[,,,a,pp,qq]=w.split('.'),P=+pp,Q=+qq,cx=a=='x'?Q+.5:P,cz=a=='x'?P:Q+.5;if(cx>=x0-.01&&cx<=x1+.01&&cz>=z0-.01&&cz<=z1+.01&&Hf.edge(g_,k,a=='x',P,Q).ext)L.push([w,0])}set(L);return done('陽台拆掉了')}}return fail('這裡沒有東西可以拆')}
 if(!E.in&&!E.ext)return fail('要點房子裡面或外牆的格線');const V={wall:1,door:2,win:3}[t];if(E.v===V)return fail('這裡已經是'+{1:'牆',2:'門',3:'窗戶'}[V]+'了');if(t=='door'&&E.ext&&out)return fail('外面是空的，先蓋陽台再裝門');
 /* 樓梯、家具擋在格線上就不能放牆 */if(!E.v||E.v===4){const f=Hf.floors()[k-2],cx=e.ax?e.q+.5:e.p,cz=(e.ax?e.p:e.q+.5)+f.dz,hw=e.ax?.5:.14,hd=e.ax?.14:.5;let w=null;Gd.near(cx,cz,.6,c=>{if(c.off||c.w||c.rail||c.op||Math.abs(c.x-cx)>=c.hw+hw-.04||Math.abs(c.z-cz)>=c.hd+hd-.04)return;w=c.stair?'樓梯或電梯在那裡':'那裡有東西，先搬開';return true});if(w)return fail(w);for(const d_ of[0,-1]){const q=Hf.stairQ(k+d_);if(!q)continue;const r=d_?q.lt:q.lf;if(cx+hw>r[0]&&cx-hw<r[2]&&cz-f.dz+hd>r[1]&&cz-f.dz-hd<r[3]&&V!==2)return fail('會擋到樓梯口')}if(G.fl===f&&Math.abs(G.P.x-cx)<hw+.3&&Math.abs(G.P.z-cz)<hd+.3)return fail('你站在那裡，先走開')}
 if(!pay(C[t]))return;wipe(k,e);set([[key,E.ext&&V===1?(H[key]===4||H[key]?1:1):V]]);done({wall:'牆',door:'門',win:'窗戶'}[t]+'裝好了')}
export function act(c,x){U.msg='';U.bad=0;if(c=='k'){U.k=+x}else if(c=='t')U.t=x;else if(c=='r')U.r=(U.r+1)%4;else if(c=='z')U.z^=1;else if(c=='u'){const n=Hf.n_(),d=+x;if(!O.atH(G.P.x,G.P.z,14))return fail('要在家裡才能動工');if(!need())return;if(d>0){if(n>=Hf.MAXN||!pay(C.up))return;const L=[['h.n',n+1]];set(L);const s=Hf.findStair(n+2);/* 原本通到頂樓的樓梯還在，新的一層再往上接一座 */if(s)set([['h.s.'+(n+2),s]]);gain('carp',20);U.k=n+2;done(s?`${fn(n+2)}蓋好了，頂樓的東西也搬上去了`:`${fn(n+2)}蓋好了。沒有地方放往頂樓的樓梯，自己選一個位置`)}
  else{if(n<2)return;if(!Hf.emptyK(n+1))return fail(fn(n+1)+'還有東西，先搬走');if(G.fl?.home&&G.fl.k===n+1)return fail('你站在那一層，先下樓');const L=[['h.n',n-1],['h.s.'+(n+1),0]];for(const q in Rb.HM())if(q.startsWith(`h.w.${n+1}.`)||q.startsWith(`h.b.${n+1}.`)||q.startsWith(`h.z.${n+1}.`)||q.startsWith(`h.z.${n+2}.`))L.push([q,0]);back(C.up);set(L);U.k=n;done(fn(n+1)+'拆掉了')}}}
const P2=6.283;
function draw(){const c=cv;if(!c)return;const x=c.getContext('2d'),v=view(),s=c.s,k=U.k,n=Hf.n_(),[ox,oz]=Hf.org(),g_=Hf.grid(k),at=(a,b)=>{a-=ox;b-=oz;return a<0||b<0||a>=Hf.W0||b>=Hf.W0?0:g_[b*Hf.W0+a]},X=a=>(a-v.x0)*s,Z=a=>(a-v.z0)*s;x.setTransform(c.dp,0,0,c.dp,0,0);x.fillStyle='#8f9a6c';x.fillRect(0,0,c.width,c.height);
 const below=k>1?Hf.grid(k-1):null;for(let z=v.z0;z<v.z1;z++)for(let a=v.x0;a<v.x1;a++){const t=at(a,z);if(t){x.fillStyle=t===1?'#e4d6b0':t===2?'#c8b088':'#b8b8ae';x.fillRect(X(a),Z(z),s+.5,s+.5)}}
 x.strokeStyle='rgba(0,0,0,.13)';x.lineWidth=1;x.beginPath();for(let a=v.x0;a<=v.x1;a++){x.moveTo(X(a),0);x.lineTo(X(a),c.height)}for(let z=v.z0;z<=v.z1;z++){x.moveTo(0,Z(z));x.lineTo(c.width,Z(z))}x.stroke();
 const f=k>1?Hf.floors()[k-2]:null,dz=f?f.dz:0;
 /* 擺在這一層的東西 */x.fillStyle='rgba(90,70,40,.35)';const bx=(a,z,hw,hd)=>x.fillRect(X(a-hw),Z(z-dz-hd),hw*2*s,hd*2*s);if(k===1){for(const q of TN.home.fur)if(!q.gone)bx(q.x,q.z,q.hw,q.hd);for(const b of G.B)if(b.z<FZ-2&&b.hw)bx(b.x,b.z,b.hw,b.hd)}else if(f)for(const b of G.B)if(b.z>=f.z0&&b.z<f.z1)bx(b.x,b.z,b.hw,b.hd);
 const ln=(ax,p,q,w,l=1)=>{x.lineWidth=w;x.beginPath();if(ax){x.moveTo(X(q),Z(p));x.lineTo(X(q+l),Z(p))}else{x.moveTo(X(p),Z(q));x.lineTo(X(p),Z(q+l))}x.stroke()};x.lineCap='square';
 if(k===1){x.strokeStyle=col[1];for(const q of TN.home.segs)ln(q.ax,q.p,q.q0,s*.2,q.q1-q.q0);for(const o of TN.home.ops){x.strokeStyle=o.k=='win'?col[3]:col[2];ln(o.ax,o.ax?o.z:o.x,o.at-o.w/2,s*.24,o.w)}}
 else for(const ax of[true,false])for(let p=ax?v.z0:v.x0;p<=(ax?v.z1:v.x1);p++)for(let q=ax?v.x0:v.z0;q<(ax?v.x1:v.z1);q++){const e=Hf.edge(g_,k,ax,p,q),a=ax?at(q,p-1):at(p-1,q),b=ax?at(q,p):at(p,q);if(e.v>0&&e.v<4){x.strokeStyle=col[e.v];ln(ax,p,q,s*(e.v===1?.2:.26))}else if((a===0)!==(b===0)){x.strokeStyle='#5a6066';x.setLineDash([s*.2,s*.2]);ln(ax,p,q,s*.1);x.setLineDash([])}}
 const arrow=(q,c_,t)=>{const r=q.rect;x.fillStyle=c_;x.fillRect(X(r[0]),Z(r[1]),(r[2]-r[0])*s,(r[3]-r[1])*s);x.strokeStyle='#fff';x.lineWidth=Math.max(1.5,s*.12);const a=q.ft,b=q.tp;x.beginPath();x.moveTo(X(a.x+(b.x-a.x)*.2),Z(a.z+(b.z-a.z)*.2));const ex=X(a.x+(b.x-a.x)*.8),ez=Z(a.z+(b.z-a.z)*.8),h=Math.atan2(b.z-a.z,b.x-a.x);x.lineTo(ex,ez);for(const u of[-.6,.6]){x.moveTo(ex,ez);x.lineTo(ex-Math.cos(h+u)*s*.5,ez-Math.sin(h+u)*s*.5)}x.stroke();if(t){x.fillStyle='#1c1a14';x.font=`800 ${Math.max(10,s*.62)}px "Qianye TC",sans-serif`;x.textAlign='center';x.fillText(t,X((r[0]+r[2])/2),Z(r[1])-s*.18)}};
 const u=Hf.stairQ(k),d=Hf.stairQ(k-1);if(u&&k<=n+1)arrow(u,'#4c7a4acc','往上');if(d)arrow(d,'#7a5a3acc','往下');const l=Hf.liftQ();const lf=(l,c_)=>{x.fillStyle=c_;x.fillRect(X(l.rect[0]),Z(l.rect[1]),2*s,2*s);x.fillStyle='#ffffffaa';x.fillRect(X(l.fr[0]),Z(l.fr[1]),(l.fr[2]-l.fr[0])*s,(l.fr[3]-l.fr[1])*s);x.fillStyle='#fff';x.font=`800 ${s*.7}px "Qianye TC",sans-serif`;x.textAlign='center';x.fillText('電梯',X(l.x),Z(l.z)+s*.25)};if(l)lf(l,'#2c4a5acc');
 if(f)for(const z of f.zip){const a=z.gx,b=z.gz,nx=z.ax?0:z.out,nz=z.ax?z.out:0;x.strokeStyle='#d8502a';x.lineWidth=s*.14;x.beginPath();x.moveTo(X(a),Z(b));x.lineTo(X(a+nx*3),Z(b+nz*3));x.stroke();x.fillStyle='#d8502a';x.beginPath();x.arc(X(a),Z(b),s*.28,0,P2);x.fill()}
 {const P=G.P,q=G.fl;if(q?q.home&&q.k===k:k===1&&!G.un){x.fillStyle='#d83a2a';x.beginPath();x.arc(X(P.x),Z(P.z-(q?.dz||0)),s*.3,0,P2);x.fill();x.strokeStyle='#fff';x.lineWidth=2;x.stroke()}}
 // 手指現在指的地方
 if(!PT)return;if(U.t=='st'&&k<=n+1){const{q}=stAt(PT),w=Hf.okStair(k,q);arrow(q,w?'#c83a2acc':'#3aa04acc','')}else if(U.t=='el'){const q=elAt(PT);lf(q,Hf.okLift(q)?'#c83a2acc':'#3aa04acc')}else if(U.t=='bal'){const r=balAt(PT,DR||PT);x.fillStyle='#3aa04a88';x.fillRect(X(r[0]),Z(r[1]),(r[2]-r[0])*s,(r[3]-r[1])*s)}else{const e=near(PT);x.strokeStyle='#ffb400';ln(e.ax,e.p,e.q,s*.34);if(DR){/* 手指蓋住的時候，旁邊放大一格給你看 */x.strokeStyle='#ffb40066';ln(e.ax,e.p,e.q,s*.7)}}}
export const reset=()=>{cv=null;PT=DR=null;U.k=G.fl?.home?G.fl.k:2;U.msg='';U.bad=0};
