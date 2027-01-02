// 種田：翻土、播種、澆水、施肥、除蟲、收成，還有野外和別人院子裡的菜
import {A,T,Batch} from './assets.js';
import {X,fx,puff} from './gfx.js';
import {G,rn,pick,lvl,gain,clamp,gset} from './actors.js';
import {TN,Gd,onRoad,flAt} from './town.js';
import {bldAt} from './stream.js';
import {ITEMS,CROPS,BUILD} from './data.js';
import {TREES} from './models10.js';
import * as O from './ops.js';
import * as g from './game.js';
import * as Wt from './water.js';
import * as Ck from './cook.js';
import {sfx} from './sfx.js';
const say=(t,b)=>G.say(t,b);
export const bed=b=>b.t=='plot'||b.t=='planter'||b.t=='tpit';
const HOLD={plot:26,planter:40,tpit:60}; // 澆一次水可以維持幾小時
// 這種作物能不能種在這裡：果樹要樹穴，蘑菇要種植箱
export const okBed=(b,crop)=>{const c=CROPS[crop];return c.tr?b.t=='tpit':b.t!='tpit'&&(!c.pl||b.t=='planter')};
const it_=k=>CROPS[k].it||k;
// 旁邊有沒有蜂箱
export const bees=b=>G.B.some(h=>h.t=='hive'&&h.hp>0&&Math.hypot(h.x-b.x,h.z-b.z)<14);
export const CAN=10; // 水桶裝滿可以澆幾塊
export const digger=()=>O.tool('hoe')?'hoe':G.S.weps.some(w=>w.id=='shovel')?'shovel':null;
const ripe=b=>b.crop&&(b.grow||0)>=CROPS[b.crop].days;
// 能不能翻土：不是馬路、人行道、水泥地、室內、水邊
const HARD=/asphalt|concrete|paving|line/;let PG=null;
export function soil(x,z){if(!PG){PG=new Map();for(const p of TN.pads)if(HARD.test(p.m))for(let a=Math.floor((p.x-p.w/2)/8);a<=Math.floor((p.x+p.w/2)/8);a++)for(let b=Math.floor((p.z-p.d/2)/8);b<=Math.floor((p.z+p.d/2)/8);b++){const k=a+b*1000;(PG.get(k)||PG.set(k,[]).get(k)).push(p)}}
 if(bldAt(x,z)||onRoad(x,z)||onRoad(x+1.7,z)||onRoad(x-1.7,z)||onRoad(x,z+1.7)||onRoad(x,z-1.7)||Wt.lakeAt(x,z,1.4))return false;return!(PG.get(Math.floor(x/8)+Math.floor(z/8)*1000)||[]).some(p=>Math.abs(x-p.x)<p.w/2+.05&&Math.abs(z-p.z)<p.d/2+.05)}
export const okSoil=(x,z)=>!!flAt(x,z)?.roof||z<1200&&[[0,0],[.9,.9],[-.9,.9],[.9,-.9],[-.9,-.9]].every(([a,b])=>soil(x+a,z+b));

// ---- 畫面：整塊菜圃的作物併成一個模型，種再多也不會變慢
const cache=new Map();
const BIG=/pumpkin|melon|sberry|pine|sunf|broc|cane|grape|teat/,ROW=/rice|wheat/;
function patch(b){const c=CROPS[b.crop],st=Math.min(4,1+Math.floor((b.grow||0)/c.days*3.01)),n=(c.g||b.crop)+st,k=n+b.t+(A.lite?1:0);let q=cache.get(k);if(q)return q;const B=new Batch();const big=BIG.test(n),s_=/pine|teat/.test(n)?.92:/grape|cane|sunf/.test(n)?.95:.78;
 if(b.t=='planter')for(let i=0;i<(big?3:5);i++)B.add(n,big?-.6+i*.6:-.76+i*.38,0,i%2?.14:-.14,/grape/.test(n)?0:i*1.7,big?s_*.78:.85);
 else if(big)for(let i=0;i<5;i++)B.add(n,[-.55,.55,0,-.55,.55][i],0,[-.6,-.6,.02,.62,.62][i],/grape/.test(n)?0:i*1.9,s_);
 else if(ROW.test(b.crop))for(let r=0;r<3;r++)for(let i=0;i<9;i++)B.add(n,-.84+i*.21,0,-.62+r*.62+(i%2?.06:-.06),i*1.3+r,b.crop=='rice'?.8:1.15);
 else for(let r=0;r<3;r++)for(let i=0;i<4;i++)B.add(n,-.72+i*.48+(r%2?.08:-.08),0,-.62+r*.62,i*1.7+r*2.1,.95);
 q=B.build(999).children[0].geometry;cache.set(k,q);return q}
// 果樹：樹苗、小樹、大樹、結果子
const msh=(n,m)=>{const q=new T.Mesh(A.geo[n],m||A.mats.crop);q.castShadow=q.receiveShadow=true;return q};
export function tree(k,st){const g_=new T.Group();if(k=='banana'){g_.add(msh('banana'+st));return g_}if(st<2){g_.add(msh(k+'t1'));return g_}const t=TREES[k],s=t.k*[0,0,.5,.78,1][st],mt=A.mats['leaf_'+A.leafOf[t.t]],a=msh(t.t+'_bark',A.mats.prop),l=msh(t.t+'_leaf',mt);l.customDepthMaterial=mt.userData.dep||(mt.userData.dep=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:mt.map,alphaTest:.45,side:T.DoubleSide}));for(const m of[a,l]){m.scale.setScalar(s);g_.add(m)}if(st>3)g_.add(msh('tf_'+k,A.mats.prop));return g_}
const stg=b=>Math.min(4,1+Math.floor((b.grow||0)/CROPS[b.crop].days*3.01));
export function show(b){if(!b.pl)return;G.hooks.mv?.(b);X.shd();const w=b.wet>0?1:0;if(b.t!='planter'&&b.m)b.m.geometry=A.geo[b.t+(w?'w':'')];b._w=w;for(const m of[...b.pl.children])m.removeFromParent();if(!b.crop)return;b._s=stg(b);if(CROPS[b.crop].tr){const m=tree(b.crop,b._s);m.rotation.y=(b.id||0)*1.7%6.28;b.pl.add(m)}else{const m=new T.Mesh(patch(b),A.mats.crop);m.castShadow=m.receiveShadow=true;m.layers.mask=2;b.pl.add(m)}
 if(b.bg)for(let i=0;i<7;i++){const q=new T.Mesh(bugG||(bugG=new T.SphereGeometry(.035,6,5)),bugM||(bugM=new T.MeshStandardMaterial({color:0x1d1a12,roughness:.5})));const pl=b.t=='planter';q.position.set((i/6-.5)*1.5,.24+.06*(i%3),((i*5)%7/7-.5)*(pl?.3:1.4));q.scale.set(1,.6,1.5);b.pl.add(q)}}
let bugG,bugM;
export const attach=b=>{b.pl=new T.Group();b.pl.position.y=b.t=='planter'?.44:b.t=='tpit'?.04:.07;b.g.add(b.pl);show(b)};

// ---- 每小時長一點。乾掉就停，有蟲長得慢
export function hour(h){const S=G.S,B=G.B.filter(b=>bed(b)&&b.hp>0);if(h==5)sprinkle(B);hives(h);
 for(const b of B){if(S.rain&&g.live())b.wet=Math.max(b.wet||0,8);const was=b.wet>0;
  if(b.crop){const c=CROPS[b.crop];if(was){b.grow=+Math.min(c.days,(b.grow||0)+(b.fz?1.5:1)*(b.bg?.35:1)*(1+.03*lvl('farm'))*(c.tr&&S.rain?1.15:1)/24).toFixed(3);b.dr=0}else b.dr=(b.dr||0)+1;if(h==6&&!ripe(b)&&!b.bg&&(b.grow||0)>.3){const sc=G.B.some(q=>q.t=='scare'&&q.hp>0&&Math.hypot(q.x-b.x,q.z-b.z)<9);if(Math.random()<(sc?.02:.13)*(lvl('farm')>=6?0:1-.05*lvl('farm'))){b.bg=1;if(home(b))say(`${c.n}長蟲了，靠過去可以抓掉`,1)}}}
  if(was)b.wet=Math.max(0,b.wet-1);const st=b.crop?Math.min(4,1+Math.floor((b.grow||0)/CROPS[b.crop].days*3.01)):0;if(st!==(b._s||0)||(b.wet>0?1:0)!==b._w||b.bg)show(b)}
 for(const b of G.B)if(b.t=='compost'&&b.hp>0&&b.og>0){const q=Math.min(b.og,.1);b.og=+(b.og-q).toFixed(2);b.gp=+((b.gp||0)+q).toFixed(2);if(b.gp>=.5-1e-6){b.gp=+(b.gp-.5).toFixed(2);b.fn=(b.fn||0)+1}}}
const home=b=>Math.hypot(b.x-G.P.x,b.z-G.P.z)<60;
function sprinkle(B){for(const s of G.B){if(s.t!='sprink'||s.hp<=0)continue;const L=B.filter(b=>Math.hypot(b.x-s.x,b.z-s.z)<4.6);if(!L.length)continue;let ok=g.waterOn();if(!ok){const r=G.B.find(q=>q.t=='rain'&&q.hp>0&&q.wtr>0&&Math.hypot(q.x-s.x,q.z-s.z)<6);const n=Math.ceil(L.length/3);if(r){r.wtr=Math.max(0,r.wtr-n);ok=true}}if(!ok)continue;for(const b of L){b.wet=Math.max(b.wet||0,HOLD[b.t]);show(b)}s.on=6}}
// 灑水器噴水的樣子
export function tick(dt){beeTick();for(const s of G.B)if(s.t=='sprink'){if(!(s.on>0))continue;s.on-=dt;if(Math.hypot(s.x-G.P.x,s.z-G.P.z)>26)continue;s.m.rotation.y+=dt*7;for(let i=0;i<2;i++){const a=rn(0,6.283),v=rn(1.5,3.6);puff(s.x,.62,s.z,{vx:Math.sin(a)*v,vy:rn(1.4,2.4),vz:Math.cos(a)*v,c:0xcfe4ea,a:.4,s0:.08,s1:.05,life:.7,g:6,drag:.2})}}}
// ---- 蜂箱：旁邊的作物越多，蜂蜜越多。收的時候沒有煙會被叮
const flw=h=>G.B.reduce((s,b)=>s+(bed(b)&&b.crop&&(b.grow||0)>.3&&Math.hypot(b.x-h.x,b.z-h.z)<14?CROPS[b.crop].tr||b.crop=='sunf'?2:1:0),0);
function hives(h){if(h<7||h>18||G.S.rain)return;for(const b of G.B)if(b.t=='hive'&&b.hp>0){const n=Math.min(8,flw(b));if(!n)continue;const e=b.ex||(b.ex={h:0});e.h=+Math.min(6,(e.h||0)+n*.032).toFixed(2)}}
export const honey=b=>Math.floor((b.ex?.h||0)+1e-6);
export function hiveActs(b,q){const n=honey(b),k=flw(b);if(n)q(`收蜂蜜（${n}）`,()=>{const sm=['lighter','wtorch','torch'].some(k=>O.tool(k))||G.S.eq?.body=='hazmat';g.busy(2.4,'收蜂蜜',()=>{const n=honey(b);if(!n)return;b.ex={...b.ex,h:+(b.ex.h-n).toFixed(2)};O.give('honey',n);gain('farm',6+n*2);gain('rear',3);sfx('pack',.7);if(!sm){G.P.hurt(4,b.x,b.z,'bee');say(`拿到蜂蜜 ×${n}，被叮了好幾下。帶打火機燻一下就不會`,1)}else say(`拿到蜂蜜 ×${n}`);G.ui.hud()},{anim:'Farm_Harvest'})});q('看看蜜蜂',()=>say(k?`附近有 ${k} 份花開著，${n<6?'蜜蜂忙得很':'蜂蜜滿了，快收'}`:'附近沒有作物，蜜蜂沒有花可以採。14 公尺內種東西就會產蜜',!k))}
let BE=null;const BM=new T.Matrix4(),BQ=new T.Quaternion(),BV=new T.Vector3(),B1=new T.Vector3(1.5,1.5,1.5),BU=new T.Vector3(0,1,0);
function beeTick(){const P=G.P;let h=null,m=17;if(!G.un&&G.nt<.55&&!G.S.rain)for(const b of G.B)if(b.t=='hive'&&b.hp>0){const d=Math.hypot(b.x-P.x,b.z-P.z);if(d<m){m=d;h=b}}if(!h){if(BE)BE.visible=false;return}if(!BE||BE.geometry!==A.geo.beeone||!BE.parent){BE=new T.InstancedMesh(A.geo.beeone,A.mats.prop,9);BE.frustumCulled=false;X.scene.add(BE)}BE.visible=true;const t=performance.now()/1000;for(let i=0;i<9;i++){const a=t*(.5+.13*i)+i*2.1,r=.35+.7*Math.abs(Math.sin(t*.31+i*1.7))+(i>5?1.2:0);BV.set(h.x+Math.sin(a)*r,.55+.35*Math.sin(t*1.3+i*2.3)+(i%3)*.18,h.z+.2+Math.cos(a*1.1)*r);BQ.setFromAxisAngle(BU,a+1.57);BE.setMatrixAt(i,BM.compose(BV,BQ,B1))}BE.instanceMatrix.needsUpdate=true}
// 丟掉的食物變成堆肥
export function scraps(kg){const b=G.B.find(b=>b.t=='compost'&&b.hp>0&&(b.og||0)<10);if(!b||kg<=0)return false;b.og=+Math.min(10,(b.og||0)+kg).toFixed(2);return true}

// ---- 水
const wcan=()=>G.S.flags.wcan||0;
export const hasCan=()=>G.S.inv.watering>0;
export function fillAct(q,cost){if(!hasCan()||wcan()>=CAN)return;q(`裝滿水桶（${wcan()}/${CAN}）`,()=>g.busy(1.2,'裝水',()=>{if(cost&&!cost())return;G.S.flags.wcan=CAN;sfx('water',.8);say(`水桶裝滿了，可以澆 ${CAN} 塊`)}))}
const round=(b,f,r=4.4)=>G.B.filter(q=>bed(q)&&q.hp>0&&Math.hypot(q.x-b.x,q.z-b.z)<r&&f(q)).sort((a,c)=>Math.hypot(a.x-b.x,a.z-b.z)-Math.hypot(c.x-b.x,c.z-b.z));
export const dryB=b=>b.crop&&!ripe(b)&&!(b.wet>4);
function water(b){const S=G.S,L=round(b,dryB);if(!L.length)return say('都澆過了');const tap=g.waterOn()&&bldAt(b.x,b.z);let n=hasCan()&&wcan()>0?wcan():0;const bot=n?0:(S.inv.rawater||0)+(S.inv.water||0);if(tap)n=99;if(!n&&!bot)return say(hasCan()?'水桶空了。到水龍頭、集雨桶或水邊裝滿':'要有水。帶水桶去裝，或用瓶裝水',1);const T_=L.slice(0,n||Math.min(1,bot));
 g.busy(.9+.35*T_.length,T_.length>1?`澆水（${T_.length} 塊）`:'澆水',()=>{for(const q of T_){q.wet=HOLD[q.t];q.dr=0;show(q);for(let i=0;i<5;i++)puff(q.x+rn(-.8,.8),.5,q.z+rn(-.8,.8),{vy:-.6,c:0xbfd8e0,a:.4,s0:.12,s1:.06,life:.45,g:4})}if(!tap){if(hasCan()&&wcan()>0)S.flags.wcan=Math.max(0,wcan()-T_.length);else{O.take(S.inv.rawater>0?'rawater':'water');O.give('empty')}}sfx('water',.7);gain('farm',3*T_.length);G.ui.hud()},{anim:'Farm_Watering'})}
// 收一塊：放進 got。家人幫忙收的時候也用這個
export function reap(q,got,lv=lvl('farm')){if(!ripe(q))return false;const c=CROPS[q.crop];let n=c.y+(q.t!='planter'?1:0)+Math.floor(lv*.5)+(lv>=10?2:0)+(q.fz?1:0)+(bees(q)?1+(c.y>6?1:0):0);if(gset('farm'))n+=1+(Math.random()<.5?1:0);if(q.bg)n=Math.ceil(n*.5);if(q.dr>60)n=Math.ceil(n*.6);Ck.rolls(got,it_(q.crop),n,q.bg?.03:.09+(q.fz?.13:0)+.022*lv-(q.dr>30?.06:0));if(!c.re&&(lv>=3||Math.random()<.8))got['s_'+q.crop]=(got['s_'+q.crop]||0)+(Math.random()<(lv>=3?.6:.35)?2:1);if(c.re)q.grow=c.days-c.re;else{q.crop=null;q.grow=0}q.fz=0;q.bg=0;q.dr=0;show(q);return true}
export const isRipe=ripe;
export const wet1=q=>{q.wet=HOLD[q.t];q.dr=0;show(q)};
export const debug1=q=>{q.bg=0;show(q)};
export const sow1=(q,crop)=>{q.crop=crop;q.grow=0;q.bg=0;q.fz=0;q.dr=0;show(q)};
const TR=q=>CROPS[q.crop]?.tr;
function harvest(b){const L=round(b,ripe);g.busy(.9+.4*L.length,L.length>1?`收成（${L.length} 塊）`:'收成',()=>{const got={};for(const q of L)if(reap(q,got))gain('farm',12);for(const k in got)O.give(k,got[k]);G.hooks.nw?.('crop',{n:Object.values(got).reduce((a,b)=>a+b,0)});sfx('pack',.7);if(Ck.best(got))sfx('ok2',.5);say('收成 '+Ck.list(got));G.ui.hud()},{anim:'Farm_Harvest'})}
export function sow(b,k){if(!okBed(b,ITEMS[k].seed))return say(CROPS[ITEMS[k].seed].tr?'果樹要種在樹穴裡':'蘑菇要種在種植箱裡',1);const L=round(b,q=>!q.crop&&q.t==b.t);const n=Math.min(L.length,O.cnt(k),b._all?99:1);g.busy(.8+.35*n,'播種',()=>{let m=0;for(const q of L.slice(0,n)){if(q.crop||!O.has(k))continue;O.pay({[k]:1});q.crop=ITEMS[k].seed;q.grow=0;q.bg=0;q.fz=0;q.dr=0;show(q);m++;gain('farm',2)}G.S.flags.lsd=k;sfx('gstep1',.8);say(`種下${CROPS[ITEMS[k].seed].n}${m>1?` ×${m} 塊`:''}。記得澆水`);G.ui.hud()},{anim:'Farm_PlantSeed'})}
// 菜圃和種植箱能做的事
export function acts(b,q){const S=G.S,c=CROPS[b.crop];
 if(!b.crop){const ls=S.flags.lsd,near=round(b,q=>!q.crop&&q.t==b.t).length;if(ls&&O.has(ls)&&okBed(b,ITEMS[ls].seed)){const n=Math.min(near,O.cnt(ls));q(`種${CROPS[ITEMS[ls].seed].n}${n>1?`（${n} 塊）`:''}`,()=>{b._all=1;sow(b,ls)})}q(b.t=='tpit'?'選樹苗':'選種子',()=>{b._all=0;G.ui.open('seed',b)})}
 else{const pc=Math.floor((b.grow||0)/c.days*100);if(ripe(b)){const n=round(b,ripe).length;q(`收成${c.n}${n>1?`（${n} 塊）`:''}`,()=>harvest(b))}
  if(b.bg)q('抓蟲',()=>{const L=round(b,q=>q.bg);g.busy(.8+.5*L.length,'抓蟲',()=>{for(const x of L){x.bg=0;show(x)}gain('farm',5);sfx('gstep2',.6);say('蟲抓乾淨了');if(Math.random()<.4)O.give('worm',2)},{anim:'Fixing_Kneeling'})});
  if(!ripe(b)){const d=round(b,dryB).length;if(d)q(`澆水${hasCan()?`（水桶 ${wcan()}）`:''}`,()=>water(b));else q(`長到 ${pc}%`,()=>say(`${c.n}長到 ${pc}%，大約還要 ${Math.max(1,Math.ceil((c.days-(b.grow||0))*24/(b.fz?1.5:1)))} 小時。土還濕著`))
   if(!b.fz)q('施肥',()=>{const L=round(b,x=>x.crop&&!ripe(x)&&!x.fz).slice(0,O.cnt('fert'));g.busy(.7+.3*L.length,'施肥',()=>{for(const x of L){O.pay({fert:1});x.fz=1}gain('farm',4*L.length);sfx('gstep3',.7);say(`施了 ${L.length} 塊，長得快五成`)},{anim:'Farm_PlantSeed'})},O.has('fert')?null:'沒有肥料。堆肥桶可以自己做')}
  q(c.tr?'砍掉果樹':'剷掉作物',()=>g.busy(c.tr?2.6:1.2,c.tr?'砍樹':'剷掉',()=>{if(c.tr&&(b.grow||0)>1)O.give('wood',b._s>2?3:1);b.crop=null;b.grow=0;b.bg=b.fz=0;show(b);sfx('gstep2',.7)},{anim:'Farm_Harvest'}))}}
export const title=b=>{const c=CROPS[b.crop];if(!c)return{plot:'空的菜圃',tpit:'空的樹穴',planter:'空的種植箱'}[b.t];return c.n+(ripe(b)?'・熟了':b.bg?'・長蟲了':b.dr>60?'・快枯了':b.wet>0?'・土還濕':'・土乾了')};
export const urgent=b=>b.crop?ripe(b)||b.bg||!(b.wet>4):1;
export function compost(b,q){if(b.fn>0)q(`拿出肥料 ×${b.fn}`,()=>{O.give('fert',b.fn);b.fn=0;sfx('pack',.6);gain('farm',3);G.ui.hud()});q(`放進廚餘（${(b.og||0).toFixed(1)}/10 公斤）`,()=>G.ui.open('comp',b))}
export const scrapList=()=>{const o={};for(const s of O.sources())for(const k in s){const i=ITEMS[k];if(i&&s[k]>0&&(i.rot&&i.rot<30||k=='wheat'||k=='wheat_1'||k=='wheat_2'))o[k]=(o[k]||0)+s[k]}return Object.entries(o).sort((a,b)=>(ITEMS[a[0]].rot||99)-(ITEMS[b[0]].rot||99))};
export function dig(b,n){const S=G.S;const c=n;let k=Math.min(c[1],Math.floor((10-(b.og||0))/ITEMS[c[0]].w+1e-6));if(k<=0)return say('堆肥桶滿了',1);O.pay({[c[0]]:k});b.og=+((b.og||0)+k*ITEMS[c[0]].w).toFixed(2);sfx('drop',.5)}

// ---- 翻土：放在建造模式裡，一塊一塊挖
export function till(b,done){if(!digger())return say('要有鋤頭或鐵鏟才能翻土',1);if(G.P.busy)return;if(G.S.st<12)return say('喘不過氣了',1);const x=b.x,z=b.z,r=b.r;g.busy(digger()=='hoe'?1.5:2.3,'翻土',()=>{G.P.spend(9);const n={id:G.S.bid++,t:b.t||'plot',x,z,r,lv:1};G.S.build.push(n);O.spawnBuild(n);fx.dust(x,z,8,0x5b4129);sfx('gstep1',.9);sfx('gstep3',.7);G.nz(x,z,7,'step');gain('farm',4);g.tickMin(5);if(Math.random()<.45){const k=1+(Math.random()*2|0);O.give('worm',k);say(`挖到蚯蚓 ×${k}`)}G.ui.hud();done?.()},{anim:'TreeChopping_Loop',tick:()=>{if(Math.random()<.06){sfx('gstep'+(1+(Math.random()*3|0)),.6);fx.dust(x+rn(-.6,.6),z+rn(-.6,.6),2,0x5b4129)}}})}

// ---- 野外的玉米田、別人後院的菜
const PK=new Map(),key=(x,z)=>Math.floor(x/4)+Math.floor(z/4)*1000,hs=i=>{const h=Math.sin(i*91.7+13.1)*43758.5453;return h-Math.floor(h)};
let N0=0;export const gen2=()=>{for(const p of TN.props)if(p.hid&&p.x>640-9)for(const[,L]of PK){const i=L.indexOf(p);if(i>=0)L.splice(i,1)}scan(N0)};
export function gen(){PK.clear();PG=null;scan(0)}
function scan(n0){N0=TN.props.length;TN.props.forEach((p,i)=>{if(p.hid||i<n0)return;if(p.wild){p.pi=i;const k=key(p.x,p.z);(PK.get(k)||PK.set(k,[]).get(k)).push(p);return}const v=/^(tomato|carrot|corn|lettuce|pumpkin)([234])$/.exec(p.m);if(!v)return;p.pi=i;if(p.crop){p.m=hs(i)<.24?'corn4':'corn3';if(p.m!='corn4')return;p.it='corn'}else{p.veg=1;if(v[2]!='4')return;p.it=v[1]}const k=key(p.x,p.z);(PK.get(k)||PK.set(k,[]).get(k)).push(p)})}
// 野外的藥草、蘑菇、野草莓，四天後會再長出來
export const gone=p=>{const v=G.S?.px?.['c'+p.pi];return!!v&&!(p.wild&&G.S.day-v>=4)};
export function wild(add){const S=G.S,P=G.P;if(!PK.size)return;let b=null,bd=1.35;for(let a=-1;a<2;a++)for(let c=-1;c<2;c++)for(const p of PK.get(Math.floor(P.x/4)+a+(Math.floor(P.z/4)+c)*1000)||[]){if(gone(p)||p.crop&&hs(p.pi+7)<(S.day-3)*.11)continue;const d=Math.hypot(p.x-P.x,p.z-P.z);if(d<bd&&!bldAt(p.x,p.z)){bd=d;b=p}}if(!b)return;const it=b.it;
 add(bd*.6,b.x,b.z,.25,()=>({x:b.x,z:b.z,y:.9,n:b.wild?'野生的'+ITEMS[it].n:b.crop?'玉米田':'後院的菜',acts:[{n:`採${ITEMS[it].n}`,do:()=>g.busy(.8,'採收',()=>{if(gone(b))return say('已經被採走了');pickd(b);const n=b.crop?1:b.wild?pick([1,2,2]):pick([1,1,2]);const o=Ck.rolls({},it,n,b.wild?.14+.02*lvl('farm'):.05);for(const k in o)O.give(k,o[k]);const sd=Math.random()<.22;if(sd)O.give('s_'+it);say(`＋ ${Ck.list(o)}${sd?`、${ITEMS['s_'+it].n}`:''}`);sfx('gstep2',.6);gain('farm',1.5);G.ui.hud()},{anim:'Farm_Harvest'}),off:g.live()||b.wild?null:'別人種的，現在拿會被報警'}]}))}
export function pickd(p){(G.S.px||(G.S.px={}))['c'+p.pi]=Math.max(1,G.S.day);if(p.vi)p.vi[0].hide(p.vi[1])}
export function synced(k){const p=TN.props[+k.slice(1)];if(p?.vi)p.vi[0].hide(p.vi[1])}
