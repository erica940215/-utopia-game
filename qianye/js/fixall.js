// 4.5 防禦一鍵修復：同一種防禦一次修好，材料直接用身上和倉庫裡的
import {ITEMS,BUILD} from './data.js';
import {G,lvl,gain} from './actors.js';
import {TN} from './town.js';
import * as O from './ops.js';
import * as g from './game.js';
import {sfx} from './sfx.js';
import {fx} from './gfx.js';
import {tell,RX} from './bus.js';
const say=(t,b)=>G.say(t,b),RNG=70;
export const matOf=d=>d.cost.metal||d.cost.parts?'metal':d.cost.wire?'wire':d.cost.sand?'sand':d.cost.wood?'wood':'metal';
const isD=b=>b.t!='mine'&&b.t!='fur'&&b.d?.k=='防禦'&&!b.d.till&&b.hp<b.max*.98;
const near=b=>Math.hypot(b.x-G.P.x,b.z-G.P.z)<RNG||O.atH(b.x,b.z,30)&&O.atH(G.P.x,G.P.z,30);
const perFix=b=>lvl('carp')>=10?b.max:b.max*(.45+.05*lvl('carp'));
// 門窗：只算自己家裝好、還沒壞光的
const opsD=()=>O.atH(G.P.x,G.P.z,30)?TN.home.ops.filter(o=>!o.gone&&o.k!='gap'&&!o.hole&&o.hp>0&&o.hp<o.max-1):[];
export function groups(){const m=new Map();for(const b of G.B)if(isD(b)&&near(b)){const e=m.get(b.t)||m.set(b.t,{t:b.t,n:b.d.n,L:[],m:matOf(b.d),c:0,dead:0}).get(b.t);e.L.push(b);e.c+=Math.max(1,Math.ceil((b.max-b.hp)/perFix(b)));if(b.hp<=0)e.dead++}
 const w=opsD();if(w.length)m.set('_op',{t:'_op',n:'門窗',L:w,m:'wood',c:w.reduce((s,o)=>s+Math.max(1,Math.ceil((o.max-o.hp)/(lvl('carp')>=10?o.max:110+20*lvl('carp')))),0),dead:0});return[...m.values()].sort((a,b)=>b.L.length-a.L.length)}
export const total=t=>{let n=0;for(const b of G.B)if(b.t==t)n++;return n};
export function run(t){const e=groups().find(e=>e.t==t);if(!e)return say('這一種都是好的');if(!O.has1(e.m))return say(`沒有${ITEMS[e.m].n}了`,1);G.ui.close?.();
 const f=()=>{const e=groups().find(e=>e.t==t);if(!e)return;let left=O.cnt1(e.m),used=0,done=0,part=0;for(const b of e.L.sort((a,b)=>b.hp/b.max-a.hp/a.max)){let u=0;const ful=()=>t=='_op'?b.hp>=b.max-1:b.hp>=b.max*.98;while(!ful()&&left>0&&u<12){if(t=='_op'){b.hp=lvl('carp')>=10?b.max:Math.min(b.max,b.hp+110+20*lvl('carp'));O.saveOp(b)}else O.fixBuild(b,1);left--;used++;u++}if(u){fx.dust(b.x,b.z,3);ful()?done++:part++}if(left<=0)break}
  if(!used)return say('材料不夠',1);O.pay({[e.m]:used},1);sfx('build',1);gain('carp',Math.min(24,2*used));g.tickMin(3+done*2);const r=e.L.length-done;say(`修好 ${done} 個${e.n}，用了 ${ITEMS[e.m].n} ${used}${r>0?`。還有 ${r} 個沒修完，${ITEMS[e.m].n}不夠`:''}`,r>0);G.ui.hud()};
 g.busy(Math.min(9,1.4+.45*e.L.length),`修復全部${e.n}`,f,{anim:'Fixing_Kneeling',tick:()=>{if(Math.random()<.06)sfx('build',.4)}})}
export const btnTxt=e=>`修好全部${e.n}（${e.L.length} 個，${ITEMS[e.m].n} ${e.c}）`;
