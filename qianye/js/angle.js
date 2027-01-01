// 5.0 釣魚的其他部分：沉在水底的東西、上鎖的漁具櫃、蝦籠和漁網、養魚池、魚油燈、河豚毒
import {A,T,prop} from './assets.js';
import {X,fx,puff} from './gfx.js';
import {G,rn,pick,lvl,gain,clamp} from './actors.js';
import {TN,Gd,onRoad,PX0} from './town.js';
import {ITEMS,BUILD,RODS} from './data.js';
import {FI,mvOf} from './fish.js';
import {RX,ask,v7} from './bus.js';
import {stream,bldAt} from './stream.js';
import * as O from './ops.js';
import * as g from './game.js';
import * as Wt from './water.js';
import * as Fz from './fresh.js';
import * as Sw from './sewer.js';
import * as Ro from './rod.js';
import * as Ba from './bait.js';
import {sfx} from './sfx.js';
const say=(t,b)=>G.say(t,b),F2=v=>Math.round(v*100)/100;

// ================= 釣到怪東西 =================
const PK=Object.keys(ITEMS).filter(k=>ITEMS[k].rp&&!ITEMS[k].one);
const list=o=>Object.entries(o).map(([k,n])=>`${O.itm(k).n}${n>1?' ×'+n:''}`).join('、');
export function odd(t,w,GW){const S=G.S;if(t=='gun'){const k=pick(GW);O.give(k);const n=O.itm(k).n;if(k=='w:harpg')O.give('harp',3);if(k=='w:revolver')O.give('a9',6);G.hooks.nw?.('fish',{n,kg:O.itm(k).w});return['鉤到一把'+n,'泡在水裡很久了，還能用']}
 if(t=='key'){const e=LOCK[keyFor(w)];O.give(e.key);S.log.push([S.day,`釣到一把生鏽的鑰匙，${e.hint}`]);return['鉤到一把生鏽的鑰匙',e.hint]}
 const it={};const add=(k,n)=>it[k]=(it[k]||0)+n;for(const tb of[pick(['stash','ward','stash','armory']),pick(['tools','guns','drawer'])]){const r=O.roll(tb,Math.random(),1);for(const k in r)if(k!='note')add(k,r[k])}if(Math.random()<.5)add(pick(PK),1);if(Math.random()<.4)add(pick(['ring','watch']),1);if(!Object.keys(it).length)add('metal',4);for(const k in it)if(ITEMS[k]||k.startsWith('w:'))O.give(k,it[k]);else delete it[k];if(O.bagW()>O.bagCap()*1.15)say('箱子裡的東西很重，背包快背不動了',1);return['拉起一個沉在水底的箱子',list(it)]}

// ================= 上鎖的漁具櫃：鑰匙沉在水裡 =================
export const LOCK={lake:{key:'k_lake',n:'湖邊的漁具櫃',hint:'木牌上寫著「湖」，附近應該有鎖著的櫃子',w:['lake','wood','farm']},park:{key:'k_park',n:'荷花池的工具櫃',hint:'鑰匙圈上刻著荷花，可能是公園用的',w:['park','town','sewer']},port:{key:'k_port',n:'漁會的漁具櫃',hint:'刻著「霧港漁會」，碼頭那邊找找看',w:['sea','deep']}};
const IN={lake:[['gearf',2],['tools',1],{rb_gla:1,rr_drag:1,lure:6,'w:harpg':1,harp:6,trapi:2}],park:[['drawer',1],['tools',1.4],{rb_car:1,rl_pe:1,ring:2,watch:2,bread:3,fert:6}],port:[['gearf',2],['garage',1.4],{rb_sea:1,rr_elec:1,batt:6,fuel:2,engine:1,cwood:2,flare:3,neti:1}]};
export const keyFor=w=>{const S=G.S;for(const k in LOCK)if(LOCK[k].w.includes(w)&&!S.flags['lk_'+k]&&!(S.inv[LOCK[k].key]>0))return k;return null};
let LV=new Map(),lkT=0;
// 每一台電腦算出來的位置都一樣：從固定的點往外找第一個空地
function spotOf(k){const l=Wt.LK.find(l=>l.k==(k=='port'?'sea':k));if(!l)return null;let bx,bz;if(k=='port'){bx=PX0+205;bz=322}else if(l.docks?.[0]){const d=l.docks[0],e=Math.atan2(d.x-l.x,d.z-l.z);bx=d.x+Math.sin(e)*9;bz=d.z+Math.cos(e)*9}else{bx=l.x+l.rx+4;bz=l.z}
 const ok=(x,z)=>{for(let a=-1.5;a<=1.5;a+=.5)for(let b=-1;b<=2;b+=.5){const i=Gd.i(x+a,z+b);if(i<0||Gd.base[i]===255||Gd.bf[i])return false}return!onRoad(x,z)&&!onRoad(x,z+2)&&!bldAt(x,z)&&!bldAt(x,z+1.6)&&(k=='port'||!Wt.lakeAt(x,z,1.2)&&!Wt.lakeAt(x,z+1.5,.6))};
 for(let q=0;q<46;q+=1)for(let i=0;i<(q?Math.ceil(q*3):1);i++){const a=i/(q?Math.ceil(q*3):1)*6.28318,x=Math.round((bx+Math.sin(a)*q)*2)/2,z=Math.round((bz+Math.cos(a)*q)*2)/2;if(ok(x,z))return[x,z]}return null}
let SP={};export const spots=()=>SP;
// 產生小鎮的時候就把位置定下來，擋住的格子也一起放好
export function gen(){SP={};LV=new Map();for(const k in LOCK){const p=spotOf(k);if(p){SP[k]={x:p[0],z:p[1]};Gd.solid(p[0],p[1],.86,.46,{see:0})}}}
function lockT(){const P=G.P,Q=spots();for(const k in Q){const s=Q[k],d=Math.hypot(s.x-P.x,s.z-P.z),o=!!G.S.flags['lk_'+k];let v=LV.get(k);if(d<52&&(!v||v.o!==o)){v?.m.removeFromParent();const m=prop(o?'tshed1':'tshed0');m.position.set(s.x,0,s.z);X.scene.add(m);X.shd();LV.set(k,v={m,o})}else if(d>=60&&v){v.m.removeFromParent();LV.delete(k)}}}
function unlock(k){const S=G.S,e=LOCK[k],id='lk_'+k;S.flags[id]=1;O.take(e.key);const it={};for(const r of IN[k])if(Array.isArray(r)){const o=O.roll(r[0],'lk'+k+r[0],r[1]);for(const i in o)if(i!='note')it[i]=(it[i]||0)+o[i]}else for(const i in r)it[i]=(it[i]||0)+r[i];for(const i in it)if(!ITEMS[i]&&!i.startsWith('w:'))delete it[i];S.cont[id]=it;sfx('latch',.9);sfx('metal1',.7);G.ui.banner(e.n,'鎖打開了');S.log.push([S.day,`打開了${e.n}。`]);gain('srch',20);lockT();G.ui.open('cont',{id,n:e.n,cap:120})}

// ================= 蝦籠和漁網：房主記在 S.v7.an.tr =================
const MX=8,an=()=>{const v=v7();return v.an||(v.an={tr:[],n:1})};
export const traps=()=>G.S?.v7?.an?.tr||[];
let TV=new Map(),GONE=new Set();
RX.trp=(d,M)=>{const a=an();if(a.tr.length>=MX*2)return;a.tr.push({i:a.n++,k:d.k,l:d.l,x:F2(d.x),z:F2(d.z),r:F2(d.r||0),m:Math.round(G.S.min),b:d.b?1:0})};
RX.trx=d=>{const a=an();a.tr=a.tr.filter(t=>t.i!==d.i)};
const TN_={trap:'蝦籠',net:'漁網'},LIM={trap:42,net:30};
const hrs=t=>Math.max(0,(G.S.min-t.m)/60);
function look(t){const h=hrs(t),L=LIM[t.k];return h<5?`才放 ${Math.floor(h)} 小時，再等等`:h<10?'有東西進去了，放過夜會更多':h<=L?'裡面很多東西在動，可以收了':h<L*1.9?'放太久了，可能被別的東西吃掉一些':'繩子鬆掉了，裡面大概什麼都不剩'}
function put(k,s){const S=G.S,P=G.P,it=k=='trap'?'trapi':'neti';if(traps().filter(t=>t.l===s.l.k).length>=MX)return say('這裡放太多了，換個水域',1);const b=['guts','worm','bread'].find(b=>S.inv[b]>0);g.busy(1.8,'放'+TN_[k],()=>{if(!(S.inv[it]>0))return;O.take(it);if(b)O.take(b);let x=P.x,z=P.z;for(let q=1.6;q<3.4;q+=.2){x=P.x+Math.sin(s.a)*q;z=P.z+Math.cos(s.a)*q}ask('trp',{k,l:s.l.k,x,z,r:s.a,b:b?1:0});Wt.splash(x,z,1);sfx('water',.6,.9);gain('fish',4);say(b?`放好了，裡面放了${ITEMS[b].n}。明天再來收`:'放好了，沒有餌會少一點。明天再來收');G.ui.hud()},{anim:'Fixing_Kneeling'})}
const POOL={lake:['f_shr','f_crb','f_eel','f_cry','f_prw'],wood:['f_shr','f_crb','f_eel','f_ayu'],park:['f_shr','f_cry','f_gam'],farm:['f_shr','f_cry','f_prw','f_lch','f_ssw'],town:['f_shr','f_cry','f_lch'],sewer:['f_bln','f_lch','f_alb','f_ele'],sea:['f_shr','f_crb','f_swc','f_lob','f_oct']};
// 收籠子：放了多久決定有幾隻、有沒有壞掉
export function haul(t){const h=hrs(t),L=LIM[t.k],late=h>L,o={};let n=t.k=='trap'?Math.min(7,Math.floor(h/3.2)*rn(.7,1.15)+(t.b?1.4:0)):Math.min(12,Math.floor(h/2.1)*rn(.7,1.1)+(t.b?2:0));n*=1+.03*lvl('fish');if(late)n*=h>L*1.9?0:.35;n=Math.floor(n);const F=t.k=='trap'?(POOL[t.l]||POOL.lake).map(k=>[k,1/(1+(FI[k]?.p||.2)*2.4)]):Object.keys(FI).filter(k=>FI[k][t.l]&&FI[k].p<.62&&FI[k].t!='N').map(k=>[k,FI[k][t.l]]);const S_=F.reduce((s,e)=>s+e[1],0);while(n-->0&&S_>0){let r=Math.random()*S_;for(const[k,w]of F)if((r-=w)<=0){o[k]=(o[k]||0)+(t.k=='trap'&&/shr|cry|prw|lch/.test(k)?2:1);break}}
 return{o,bad:late&&Math.random()<(h>L*1.9?1:.5),late,h}}
function take(t){if(GONE.has(t.i))return;g.busy(2,'收'+TN_[t.k],()=>{if(GONE.has(t.i)||!traps().some(q=>q.i===t.i))return say('隊友收走了',1);GONE.add(t.i);const r=haul(t);ask('trx',{i:t.i});Wt.splash(t.x,t.z,1);sfx('water',.7,.9);for(const k in r.o)O.give(k,r.o[k]);const R=G.M.fish||(G.M.fish={});for(const k in r.o){const q=R[k]||(R[k]=[0,0]);q[0]+=r.o[k];q[1]=Math.max(q[1],F2(FI[k].kg[0]*1.4))}if(Object.keys(r.o).length){g.saveMeta();Ba.full()}if(r.bad){const b=t.k=='trap'?{wire:1}:{rope:1};for(const k in b)O.give(k,b[k]);say(t.k=='trap'?'籠子被咬破了，只剩一點鐵絲':'網子破掉了，只剩一條繩子',1)}else O.give(t.k=='trap'?'trapi':'neti');const s=list(r.o);say(s?'收到 '+s:r.late?'放太久，裡面的都被吃光了':'裡面還沒有東西',!s);gain('fish',5+Object.values(r.o).reduce((a,b)=>a+b,0)*2);g.tickMin(6);G.ui.hud()},{anim:'Fixing_Kneeling'})}
function trapT(){const P=G.P,L=traps();for(const[i,m]of TV)if(!L.some(t=>t.i===i&&Math.hypot(t.x-P.x,t.z-P.z)<56)){m.removeFromParent();TV.delete(i)}for(const t of L)if(!TV.has(t.i)&&!GONE.has(t.i)&&!Sw.isU(t.z)===!G.un&&Math.hypot(t.x-P.x,t.z-P.z)<48){const m=prop(t.k=='trap'?'tbuoy':'tbuoy2');m.rotation.y=t.r+(t.k=='trap'?0:Math.PI/2);X.scene.add(m);TV.set(t.i,m)}}
const bob=()=>{const t=performance.now()/1000;for(const q of traps()){const m=TV.get(q.i);if(m)m.position.set(q.x,Wt.lv(q.x)+.01+Math.sin(t*1.6+q.i*2)*.025,q.z)}};
export function shoreActs(q,s){const S=G.S;if(S.inv.trapi>0)q(`放蝦籠（${S.inv.trapi}）`,()=>put('trap',s));if(S.inv.neti>0&&s.l.k!='sewer')q(`放漁網（${S.inv.neti}）`,()=>put('net',s))}
export function acts(add){const P=G.P,S=G.S;if(P.car)return;const Q=spots();for(const k in Q){const s=Q[k],d=Math.hypot(Math.max(0,Math.abs(P.x-s.x)-.86),Math.max(0,Math.abs(P.z-s.z)-.46));if(d>1.05)continue;const e=LOCK[k],o=S.flags['lk_'+k];add(d,s.x,s.z,0,()=>({x:s.x,z:s.z,y:1.4,n:e.n,acts:o?[{n:'打開',do:()=>{S.cont['lk_'+k]=S.cont['lk_'+k]||{};G.ui.open('cont',{id:'lk_'+k,n:e.n,cap:120})}}]:[{n:'用鑰匙打開',do:()=>g.busy(1.4,'開鎖',()=>unlock(k)),off:S.inv[e.key]>0?null:'鎖得很緊，撬不開。鑰匙好像掉進水裡了'}]}))}
 for(const t of traps()){if(GONE.has(t.i))continue;const d=Math.hypot(t.x-P.x,t.z-P.z);if(d<4.1)add(d*.25,t.x,t.z,-.1,()=>({x:t.x,z:t.z,y:.5,n:TN_[t.k]+(hrs(t)>=10&&hrs(t)<=LIM[t.k]?'・可以收了':''),acts:[{n:'收'+TN_[t.k],do:()=>take(t)},{n:'看看',do:()=>say(look(t))}]}))}}
export const marks=()=>{const o=[];for(const k in spots())if(G.S.inv[LOCK[k].key]>0)o.push([SP[k].x,SP[k].z,LOCK[k].n]);for(const t of traps())if(!GONE.has(t.i)&&!Sw.isU(t.z))o.push([t.x,t.z,TN_[t.k]+(hrs(t)>=10?hrs(t)>LIM[t.k]?'（放太久）':'（可以收）':''),1]);return o};

// ================= 養魚池 =================
export const PCAP=12;
const fk=k=>k.replace(/_[12sbwg]$/,''),fsh=b=>b.an||(b.an=[]);
// 剛釣起來、還活著的才能養
export const alive=k=>{const q=FI[fk(k)];if(!q||!(G.S.inv[k]>0))return false;const d=Fz.soon(k,['me']);return d==null||d>=1};
const stp=k=>{const[a,b]=FI[k].kg;return{a,b,t:Math.min(b*.8,a+(b-a)*.55)}};
export function pondAdd(b,k){const L=fsh(b),q=fk(k);if(L.length>=PCAP)return say('池子滿了',1);if(!(G.S.inv[k]>0))return;O.take(k);L.push([q,F2(stp(q).a*1.3+ITEMS[q].w*.3)]);sfx('water',.6,1.2);gain('rear',3);show(b);G.ui.hud()}
// 撈起來：養得越大，切出越多魚肉
export function pondGet(b,i){const L=fsh(b),f=L[i];if(!f)return;L.splice(i,1);const[k,kg]=f,big=kg>=stp(k).t*.98;O.give(k+(big&&Math.random()<.4?'_1':''));if(big&&ITEMS[k].fv>1)O.give('fish',Math.ceil(ITEMS[k].fv/2));sfx('water',.6,1);say(`撈起${ITEMS[k].n}，${kg<1?(kg*1000|0)+' 公克':kg.toFixed(1)+' 公斤'}${big?'，養得很肥':''}`);show(b);G.ui.hud()}
export const FEED={guts:3,worm:1,bread:2,corn:1.5,feed:3,meatr:2};
export function pondFeed(b,k){if(!(G.S.inv[k]>0))return;if((b.fd||0)>=10)return say('還有很多沒吃完',1);O.take(k);b.fd=F2(Math.min(10,(b.fd||0)+FEED[k]));sfx('water',.35,1.5);for(let i=0;i<8;i++)puff(b.x+rn(-1.2,1.2),.5,b.z+rn(-.8,.8),{vy:1,c:0xcfe0e0,a:.5,s0:.06,s1:.03,life:.4,g:6});gain('rear',2);G.ui.hud()}
const spd_=b=>(b.fd||0)>0;
// 每小時：房主算
export function hour(h){const S=G.S;let el=0;for(const b of G.B){if(b.hp<=0)continue;if(b.t=='olamp'&&b.fu>0&&(h>=18||h<6))b.fu=Math.max(0,b.fu-60);if(b.t!='pond')continue;const L=fsh(b);if(!L.length)continue;el+=L.filter(f=>f[0]=='f_ele').length;const ok=spd_(b);if(ok){b.fd=F2(Math.max(0,b.fd-.035*L.length));for(const f of L){const q=stp(f[0]);if(f[1]<q.t)f[1]=F2(Math.min(q.t,f[1]+(q.t-q.a)/60*(1+.04*lvl('rear'))+.002))}}
  if(h==6&&ok){const C={};for(const f of L)if(f[1]>=stp(f[0]).t*.45)C[f[0]]=(C[f[0]]||0)+1;for(const k in C)if(C[k]>1&&L.length<PCAP&&Math.random()<.5){const n=Math.min(PCAP-L.length,ITEMS[k].w<.5?2:1);for(let i=0;i<n;i++)L.push([k,F2(stp(k).a)]);if(Math.hypot(b.x-G.P.x,b.z-G.P.z)<60)say(`養魚池裡多了 ${n} 條小${ITEMS[k].n}`)}}show(b)}
 if(el)S.pw=Math.min(180,S.pw+el*.7)}
// 水面和游來游去的魚
const PV=new Map();let wm=null;
const wMat=()=>wm||(wm=new T.MeshStandardMaterial({color:0x1d3a3c,roughness:.12,metalness:.1,transparent:true,opacity:.82,envMapIntensity:.7}));
export function show(b){const v=PV.get(b);if(v)v.k=''}
function pondT(dt){const P=G.P;for(const[b,v]of PV)if(!G.B.includes(b)||b.hp<=0||Math.hypot(b.x-P.x,b.z-P.z)>34){v.g.removeFromParent();PV.delete(b)}for(const b of G.B){if(b.t!='pond'||b.hp<=0||Math.hypot(b.x-P.x,b.z-P.z)>28)continue;let v=PV.get(b);if(!v){const gr=new T.Group(),w=new T.Mesh(new T.PlaneGeometry(3.74,2.72).rotateX(-Math.PI/2),wMat());w.position.y=.33;w.renderOrder=2;gr.add(w);b.g.add(gr);PV.set(b,v={g:gr,k:'',f:[]})}
  const key=fsh(b).map(f=>f[0]).join();if(v.k!==key){v.k=key;for(const f of v.f)f.m.removeFromParent();v.f=fsh(b).slice(0,8).map((f,i)=>{const m=prop(ITEMS[f[0]].i),z=A.size[ITEMS[f[0]].i],l=Math.max(z[0],z[2]),s=clamp(.3+Math.min(.42,f[1]*.05),.28,.72)/l;m.scale.setScalar(s);v.g.add(m);return{m,lx:z[0]>=z[2],a:i*1.7,r:.35+(i%4)*.2,s:.35+.12*((i*7)%5),h:.335+(i%3)*.012}})}
  for(const f of v.f){f.a+=dt*f.s;const x=Math.cos(f.a)*1.45*f.r,z=Math.sin(f.a)*1.0*f.r,d=Math.atan2(-Math.sin(f.a)*1.45,Math.cos(f.a));f.m.position.set(x,f.h,z);f.m.rotation.set(0,d+(f.lx?-Math.PI/2:0)+Math.sin(f.a*9)*.12,0)}}}
export const title=b=>`養魚池　${fsh(b).length}/${PCAP} 條`;
export function bldActs(b,q){const S=G.S;if(b.t=='pond'&&b.hp>0){q('看看池子',()=>G.ui.open('pond',{b}));const k=Object.keys(FEED).find(k=>S.inv[k]>0&&ITEMS[k]);q('餵魚',()=>{pondFeed(b,k);say(`丟了${ITEMS[k].n}下去，夠吃 ${days(b)}`)},k?(b.fd||0)>=10?'還有很多沒吃完':null:'要有魚內臟、飼料、玉米、吐司或蚯蚓')}
 if(b.t=='olamp'&&b.hp>0)q(b.fu>0?`加魚油（還能亮 ${Math.ceil(b.fu/60)} 小時）`:'倒魚油點燈',()=>{O.take('fisho');O.give('empty');b.fu=(b.fu||0)+720;sfx('water',.5,1.3);sfx('zap',.15);say(`可以亮 ${Math.ceil(b.fu/60)} 小時`);G.ui.hud()},S.inv.fisho>0?b.fu>2200?'還有很多油':null:'要有魚油。到「製作」的「釣具」用魚內臟熬');
 if((b.t=='genr'||b.t=='solar')&&S.inv.f_ele>0)q('接上電鰻（充 20 度）',()=>g.busy(2,'接電鰻',()=>{if(!(S.inv.f_ele>0))return;O.take('f_ele');O.give('fish',1);ask('elp',{n:20});sfx('zap',.8);say('電鰻放完電了。充了 20 度')}))}
RX.elp=d=>{G.S.pw=Math.min(180,G.S.pw+clamp(+d.n||0,0,20))};
const days=b=>{const n=fsh(b).length;return n?`${Math.max(.1,(b.fd||0)/(.035*n*24)).toFixed(1)} 天`:'很久'};
export function pondHtml({icon,bt},b){const S=G.S,L=fsh(b);const mine=Object.keys(S.inv).filter(k=>S.inv[k]>0&&FI[fk(k)]);return `<p>${L.length?(b.fd||0)>0?`飼料還夠 ${days(b)}。有吃飽才會長大、生小魚。`:'<span class="no">沒有飼料了，魚不會長大也不會生</span>':'把剛釣到的魚放進來養。同一種養兩條以上會生小魚。'}</p><div class="bts">${Object.keys(FEED).filter(k=>S.inv[k]>0&&ITEMS[k]).map(k=>bt('pof:'+k,`餵${ITEMS[k].n}（${S.inv[k]}）`,{c:'o',d:(b.fd||0)>=10})).join('')}</div><h3>池子裡 <small>${L.length}/${PCAP}</small></h3>${L.map(([k,w],i)=>{const t=stp(k).t,p=Math.min(100,Math.round(w/t*100));return `<div class="row">${icon(k)}<div><b>${ITEMS[k].n}</b><small>${w<1?(w*1000|0)+' 公克':w.toFixed(1)+' 公斤'}　${p>=98?'養大了':`長到 ${p}%`}${k=='f_ele'?'　每小時發電 0.7 度':''}</small></div>${bt('pog:'+i,'撈起來',{c:p>=98?'':'o'})}</div>`}).join('')||'<p>還沒有魚。</p>'}<h3>身上的魚</h3>${mine.map(k=>`<div class="row">${icon(k)}<div><b>${ITEMS[k].n} ×${S.inv[k]}</b><small>${alive(k)?'還活著':'已經不新鮮，養不活了'}</small></div>${bt('pop:'+k,'放進去',{d:!alive(k)||L.length>=PCAP})}</div>`).join('')||'<p>沒有魚。</p>'}`}
export const pop=(b,k)=>{if(alive(k))pondAdd(b,k)};

// ================= 身上直接用的東西 =================
export function use(k){const S=G.S,it=ITEMS[k];if(it?.cat=='釣具'&&(k.startsWith('bt_')||k.startsWith('b.')||k=='chum')){G.ui.open('bait');return true}if(k=='rod'||it?.rp){G.ui.open('rodp');return true}if(k=='trapi'||k=='neti'){say('走到水邊，選「放'+(k=='trapi'?'蝦籠':'漁網')+'」');return true}if(k=='fisho'){say('倒進魚油燈。到「製作」的「據點」可以做');return true}if(LOCK[k.slice(2)]?.key===k){say(LOCK[k.slice(2)].hint);return true}
 if(k=='ptox'){G.ui.close();g.busy(1.6,'塗河豚毒',()=>{if(!(S.inv.ptox>0))return;O.take('ptox');O.give('empty');S.flags.ptx=(S.flags.ptx||0)+12;sfx('cloth',.6);say(`接下來 ${S.flags.ptx} 支箭有毒。弓、弩、魚叉槍都算`);G.ui.hud()},{anim:'Interact'});return true}return false}
export const usable=k=>/^(bt_|b\.|chum$)/.test(k)||k=='rod'||k=='ptox'||k=='trapi'||k=='neti'||k=='fisho'||!!ITEMS[k]?.rp||!!LOCK[k.slice(2)]&&k[0]=='k';

// ================= 每一格 =================
let sT=0,was=null;
export function tick(dt){const S=G.S;if(!S||G.title)return;if(was!==S){was=S;clear()}if((sT-=dt)<0){sT=.5;lockT();trapT()}bob();pondT(dt);
 for(const b of G.B)if(b.t=='olamp'&&b.lp){const o=b.hp>0&&b.fu>0&&G.nt>.3;b.lp.on=o;if(o&&Math.random()<dt*2&&Math.hypot(b.x-G.P.x,b.z-G.P.z)<16)puff(b.x,1.3,b.z,{vy:.4,c:0x6a665e,a:.16,s0:.05,s1:.2,life:.9})}}
export function clear(){for(const m of TV.values())m.removeFromParent();TV.clear();GONE.clear();for(const v of LV.values())v.m.removeFromParent();LV.clear();PV.clear();sT=0}
