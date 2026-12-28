// 4.5 拆解：武器、裝備、「其他」分類的東西拆成材料；報廢車和自己的車拆零件
import {ITEMS,WEAPONS,RECIPES,modsOf,wkey} from './data.js';
import {G,rn,lvl,gain} from './actors.js';
import * as O from './ops.js';
import * as g from './game.js';
import * as Wh from './wh.js';
import * as C from './cars.js';
import * as Ft from './carfit.js';
import {tell,RX} from './bus.js';
import {sfx} from './sfx.js';
import {fx} from './gfx.js';
const say=(t,b)=>G.say(t,b),R1=v=>Math.max(1,Math.round(v));
const list=o=>Object.entries(o).map(([k,n])=>`${O.itm(k).n} ×${n}`).join('、');
export {list};
// 「其他」裡每一樣拆出來是什麼
const X_={smokes:{cloth:1},tag:{metal:1},watch:{parts:1,glassp:1},note:{cloth:1},news4:null,trophy:{lthr:4,metal:2},ntok:{metal:1},pz_lant:{wood:1,cloth:2},pz_bear:{cloth:4},pz_tank:{glassp:3,metal:1},antler:{wood:2},harm:{metal:1},mbox:{parts:1,spring:1,wood:1},album:{cloth:1,lthr:1},plush:{cloth:2},snowg:{glassp:1,plas:1},coinc:{metal:1},toyr:{metal:1,spring:1,parts:1},vinyl:{plas:2},cam:{parts:2,glassp:1},ring:{metal:1},medal:{metal:1},ctrl:{parts:2,plas:1,chip:1},cards:{plas:1},whis:{plas:1},sciss:{metal:1},q_tape:null,novel:{cloth:1,glue:1},
 tr_doc:{lthr:1,glassp:1},tr_cap:{metal:4,plas:2},tr_que:{lthr:1,metal:1},tr_hun:{metal:2},tr_bld:{plas:3,cloth:1},tr_cmd:{metal:1},tr_pe:{plas:1},tr_pil:{cloth:2,metal:1},tr_lit:{metal:2,glassp:2},tr_but:{metal:3,wood:1},tr_war:{metal:2},tr_clo:{cloth:3},tr_spo:{chem:1,cloth:1},tr_lev:{metal:3,lthr:2},dgv1:{cloth:3},dgv2:{cloth:2,metal:2,lthr:1},dgl:{parts:1,batt:1,lthr:1}};
// 武器：木頭握把的、會通電的
const WD=/^(bat|sawbat|bokken|spear|axe|shovel|pickax|hammerw|scythe|pitch|sickle|oar|hockey|guitar|golf|torch|tomah|umbr|cleaver|sniper|dbl|lever|hunt22|shotgun|sawed|bow|cbow|slshot|xbow|rxbow|tommy|ak|akm|pipeg|stops)$/,EL=/^(taser|shockb|zapg|gauss|chainsaw|flamet)$/;
const HARD=/^(helm|mhelm|rhelm|moto|hardh|fireh|vest|kevlar|platec|riot|legar|kneep|workb|spikg|weldg)$/,ELE=/^(nvg|headl)$/,LT=/^(jacket|leath|boots|workb|gloves|tglov|saddle|amj)$/,GL=/^(goggl|sungl|gasm|moto)$/;
// 這樣東西拆得出什麼。不能拆就回傳 null
// 做得出來的東西，同一種材料最多拿回七成五，不然可以一直做、一直拆來刷材料
let RC=null;const rcp=k=>{if(!RC){RC={};for(const r of RECIPES){const id=r.w||r.id,o=RC[id]||(RC[id]={});for(const m in r.c){const v=r.c[m]/(r.q||1)*.75;o[m]=Math.min(o[m]??1e9,v)}}}return RC[k]};
export function yieldOf(k){const y=raw(k);if(!y)return null;const c=rcp(O.itm(k).wp||O.itm(k).base||k);if(c)for(const m in y)if(c[m]!=null&&y[m]>c[m])y[m]=c[m]>=1?Math.floor(c[m]):+c[m].toFixed(2);return y}
function raw(k){const i=O.itm(k);if(!i?.n||i.live||i.cat=='任務')return null;const o={},ad=(a,n)=>{if(ITEMS[a]&&n>0)o[a]=(o[a]||0)+n};
 if(i.wp){const w=WEAPONS[i.wp];if(!w||i.wp=='fist'||i.wp=='c4')return null;const q=w.dur&&i.dur!=null?.45+.55*Math.min(1,i.dur/w.dur):1,W=i.w||1;if(w.t=='gun'){const wd=WD.test(i.wp);if(w.bow||/^(bow|cbow|slshot)$/.test(i.wp)){ad('wood',2);ad('rope',1)}else{ad('metal',R1(W*(wd?.6:.85)));if(wd)ad('wood',R1(W*.35));ad('parts',R1(W*.35));if(w.auto||W>4)ad('spring',2)}}else{const wd=WD.test(i.wp);if(wd){ad('wood',R1(W*.8*q));if(W>.9&&!/bokken|bat$|oar|guitar|torch|umbr|spear/.test(i.wp))ad('metal',R1(W*.4*q))}else ad('metal',R1(W*.8*q));if(/umbr|torch/.test(i.wp))ad('cloth',1)}if(EL.test(i.wp)){ad('parts',2);ad('wire',1)}return o}
 if(i.cat=='裝備'||i.cat=='狗用品'){if(X_[k])return{...X_[k]};const W=i.w||.3;if(HARD.test(k)){ad('metal',R1(W*.7));ad('cloth',1)}else if(LT.test(k)){ad('lthr',R1(W*.9));ad('cloth',1)}else ad('cloth',R1(W*2.6+.6));if(/^(vest|kevlar|platec|riot)$/.test(k))ad('cloth',2);if(ELE.test(k)){ad('parts',k=='nvg'?3:1);ad('batt',1)}if(GL.test(k))ad('glassp',1);if(/^(rainc|rainb|hazmat|goggl)$/.test(k))ad('plas',2);return o}
 if(k in X_)return X_[k]?{...X_[k]}:null;if(i.cat=='書')return{cloth:2,glue:1};if(k.startsWith('sp_'))return{wood:R1((i.w||.3)*.4+.6),cloth:1};if(k.startsWith('reel'))return{plas:2,metal:1};if(i.cat=='種子')return null;if(i.cat=='收藏')return{metal:1,plas:1};return null}
// 拆 n 個。技能高一點，拿回來的多一點
const gainOf=(k,n)=>{const y=yieldOf(k);if(!y)return null;const o={},m=Math.max(lvl('mech'),lvl('carp'));for(const a in y){let v=y[a]*n*(1+.03*m);v=Math.floor(v)+(Math.random()<v%1?1:0);if(v>0)o[a]=v}const i=O.itm(k);if(i.wp&&i.m)for(const q of modsOf({id:i.wp,m:i.m}))o[q]=(o[q]||0)+n;return o};
export const text=(k,n=1)=>{const y=yieldOf(k);return y?Object.entries(y).map(([a,v])=>v<1?`${ITEMS[a].n}（不一定有）`:`${ITEMS[a].n} ${v*n}`).join('、'):''};
// 從背包拆：k 是東西的編號，武器用 #第幾把
export function bag(k,n=1){const S=G.S;let id=k,w=null;if(k[0]=='#'){w=S.weps[+k.slice(1)];if(!w)return;id=wkey(w);n=1}else n=Math.min(n,S.inv[k]||0);if(!(n>0)||!yieldOf(id))return;run(id,n,()=>{if(w){const i=S.weps.indexOf(w);if(i<0)return null;const am=WEAPONS[w.id].ammo;S.weps.splice(i,1);if(S.cur==i)S.cur=-1;else if(S.cur>i)S.cur--;G.P.setW();const o=gainOf(id,1);if(am&&w.mag>0)o[am]=(o[am]||0)+w.mag;return o}n=Math.min(n,S.inv[k]||0);if(!n)return null;O.take(k,n);return gainOf(id,n)},o=>{for(const a in o)O.give(a,o[a])})}
// 從倉庫拆：材料直接放回倉庫
export function store(k,n=1){if(!Wh.atHome())return say('回到家才能拆倉庫裡的東西',1);if(!yieldOf(k))return;run(k,n,()=>{const m=Wh.pull(k,n);return m?gainOf(k,m):null},o=>{if(G.auth){const l=Wh.stow(o);if(Object.keys(l).length)g.dropAt(G.P.x,G.P.z,l)}else for(const a in o)O.give(a,o[a])})}
function run(id,n,take,put){const i=O.itm(id);G.ui.close();g.busy(Math.min(7,1.3+.35*n+(i.w||0)*.12),`拆解${i.n}${n>1?` ×${n}`:''}`,()=>{const o=take();if(!o)return say('東西不見了',1);put(o);G.src=null;sfx(o.metal?'metal2':'rip',.7);gain(o.metal||o.parts?'mech':'carp',Math.min(12,2+n));g.tickMin(3+n);say('拆出 '+(list(o)||'一堆碎片'));G.ui.hud()},{anim:'Fixing_Kneeling',tick:()=>{if(Math.random()<.05)sfx('chop',.35)}})}

// ================= 車子 =================
const bigK=c=>Math.max(.7,Math.min(1.9,(c.d.c||40)/70+.55));
// 報廢車：比以前多一倍左右
export function wreckY(c){const m=lvl('mech'),k=bigK(c),o={metal:R1((4+rn(0,3)+m*.45)*k),parts:R1((1+rn(0,1.6)+m*.12)*k)};if(Math.random()<.4+.05*m)o.engine=1;if(Math.random()<.55)o.wire=1+(Math.random()*2|0);if(Math.random()<.5)o.glassp=1+(Math.random()*2|0);if(Math.random()<.35)o.plas=1+(Math.random()*2|0);if(Math.random()<.3)o.spring=2;return o}
// 還能開的車：一定比報廢車多。裝上去的零件原樣拿回來
export function ownY(c){const m=lvl('mech'),k=bigK(c),h=.75+.25*Math.max(0,c.hp)/100;const o={metal:R1((15+m*.8)*k*h),parts:R1((7+m*.4)*k*h),engine:c.hp>60?2:1,wire:R1(4*k),glassp:R1(1+c.glass),plas:R1(4*k),spring:4,lthr:2,cloth:R1(4*k)};for(const p of Ft.partsOf(c))if(ITEMS[p])o[p]=(o[p]||0)+1;return o}
export const canStrip=c=>c&&!c.wreck&&!c.ai&&(c.own||c.key||G.S.flags['dv'+c.id]);
export const carWhy=c=>c===G.drv||c===G.ride||C.riders(c)>0||c.rem||G.mates.some(m=>m.car===c)?'車上還有人':!O.tool('wrench')?'要有扳手':g.nearDanger(14)?'附近有殭屍':null;
export function stripCar(c){if(!canStrip(c)||carWhy(c))return;G.ui.close();g.busy(9-.35*lvl('mech'),'拆解'+(c.own?'你的皮卡':c.d.n),()=>{if(!G.cars.includes(c)||carWhy(c))return say(carWhy(c)||'車子不見了',1);const S=G.S,o=ownY(c),b=S.cont['c'+c.id];if(b&&Object.keys(b).length)g.dropAt(c.x+rn(-1,1),c.z+rn(-1,1),b);delete S.cont['c'+c.id];const cans=Math.min(Math.floor(c.fuel*c.d.tk/30),O.cnt('jerry'));for(let i=0;i<cans;i++){O.payX('jerry');O.give('fuel')}
  /* 材料很重，放在地上慢慢搬 */g.dropAt(c.x,c.z,o);S.flags['xc'+c.id]=S.day||1;tell('xcar',{id:c.id});const cx=c.x,cz=c.z;gone(c.id);sfx('metal1',1,.8);fx.dust(c.x,c.z,12);gain('mech',30);G.nz(c.x,c.z,16,'hammer');g.tickMin(45);say(`車子拆完了，材料放在地上：${list(o)}`);S.log.push([Math.max(0,S.day),`拆掉了${c.own?'自己的皮卡':'一台'+c.d.n}。`]);G.ui.hud()},{anim:'Fixing_Kneeling',tick:()=>{if(Math.random()<.06){sfx(Math.random()<.5?'metal2':'metal3',.5);G.nz(c.x,c.z,12,'hammer')}}})}
export function gone(id){const c=C.byId(id);if(c)C.remove(c);delete G.S.cars[id]}
RX.xcar=d=>{G.S.flags['xc'+d.id]=1;gone(d.id)};
