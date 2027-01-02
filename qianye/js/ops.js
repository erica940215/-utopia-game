// 門窗、圍籬、容器、搬動的家具、自己蓋的東西
import {bpRoll as D_bp,STUDYP} from './data.js';
import {A,T,U,prop} from './assets.js';
import {X,fx,puff,calm} from './gfx.js';
import {G,rn,pick,perk,lvl,gain,bf} from './actors.js';
import {TN,Gd,FZ,flAt} from './town.js';
import {ST,showOp,setFence,dirty,bldAt} from './stream.js';
import {ITEMS,WEAPONS,BUILD,LOOT,FT,CROPS,QB,MODS,gs,modsOf,FIRE,AMR} from './data.js';
import {sfx} from './sfx.js';
import {dressGun} from './rig.js';
import * as Farm from './farm.js';
import * as Lv from './live.js';
const H=Math.PI/2;
// 有種子的亂數，同一輪同一個櫃子永遠開出一樣的東西
export const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0};
export const rng=s=>{let a=(hash(String(s))^Math.imul(G.S.seed||1,2654435761))>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
// ---- 物品
export const itm=k=>{if(k.startsWith('w:')){const[,id,d,m]=k.split(':'),w=WEAPONS[id],e=m?{id,m}:null;return{n:w.n+(m?'（改）':''),w:e?gs(e).w:w.w,cat:'武器',p:(w.p||0)+(e?modsOf(e).reduce((s,i)=>s+(MODS[i].p||0),0):0),ic:'w_'+id,wp:id,dur:d?+d:null,m:m||'',one:1}}const i=ITEMS[k];return{...i,ic:i?.ic||k}};
export const wt=o=>{let s=0;for(const k in o){const w=itm(k).w*o[k];if(w===w)s+=w}return s};
// 數量壞掉的（不是正常的數字）清掉，不然重量會變成 NaN，什麼都拿不起來
export const clean=o=>{for(const k in o)if(!(o[k]>0&&o[k]<1e9))delete o[k];return o};
export function heal(S){clean(S.inv);for(const k in S.cont||{})if(S.cont[k])clean(S.cont[k]);else delete S.cont[k];for(const w of S.weps||[]){if(!(w.mag>0))w.mag=0;if(!(w.dur>0))w.dur=0}}
export const bagW=()=>wt(G.S.inv)+G.S.weps.reduce((s,w)=>s+gs(w).w,0)+(ITEMS[G.S.eq.bag]?.eqw===0?0:Object.values(G.S.eq).reduce((s,k)=>s+(k?ITEMS[k].w*.4:0),0));
export const bagCap=()=>16+(G.S.ld?.[0]=='donkey'?45:0)+2*bf('cap')+4*perk('pack')+.7*lvl('fit')+Object.values(G.S.eq).reduce((s,k)=>s+(k&&ITEMS[k].cap||0),0);
export function give(k,n=1){const S=G.S;if(!(n>0))return;if(k.startsWith('w:')){const i=itm(k),w=WEAPONS[i.wp];for(let j=0;j<n;j++)S.weps.push({id:i.wp,dur:i.dur!=null?(w.dur?Math.max(1,i.dur):i.dur):(w.dur?Math.round(w.dur*rn(.55,1)):0),mag:0,...(i.m?{m:i.m}:{})});if(S.cur<0&&!S.hb){S.cur=S.weps.length-1;G.P?.setW()}return}S.inv[k]=(S.inv[k]||0)+n}
export function take(k,n=1){const S=G.S;if(!(n>0))return;S.inv[k]=(S.inv[k]||0)-n;if(!(S.inv[k]>0))delete S.inv[k]}
// ---- 容器
// 槍和槍彈比較少見：新兵、老兵、最後一人、輕鬆。商店架上的槍不變，只有子彈變少；首領的獎勵不變
const GK=[.84,.72,.62,.94],AQ=[1.03,.94,.86,1.09],SCR=new Map();for(const t in LOOT)for(const e of LOOT[t].t)SCR.set(e[0],e[0].startsWith('w:')?FIRE(e[0].slice(2))?1:0:AMR.has(e[0])?2:0);
export const roll=(tb,seed,k=1,q)=>{const T_=LOOT[tb],R=rng(seed),o={};if(!T_)return o;const df=G.S?.diff??1,rw=tb=='mini'||tb=='vault',W1=[1,rw||T_.shop?1:GK[df],rw||T_.shop?1:AQ[df]],qk=rw?1:AQ[df];const L=T_.t.filter(e=>e[1]>0).map(e=>[e[0],e[1]*W1[SCR.get(e[0])],e[2],e[3]]);let n=Math.round((T_.n[0]+R()*(T_.n[1]-T_.n[0]))*k);const used=new Set();while(n-->0&&used.size<L.length){let tot=0;for(const e of L)if(!used.has(e))tot+=e[1];let r=R()*tot;for(const e of L){if(used.has(e))continue;r-=e[1];if(r<=0){used.add(e);let c=e[2]+Math.floor(R()*(e[3]-e[2]+1)),key=e[0];if(SCR.get(key)==2)c=Math.max(1,Math.round(c*qk));if(key.startsWith('w:')&&WEAPONS[key.slice(2)].dur)key+=':'+Math.round(WEAPONS[key.slice(2)].dur*(.5+R()*.5));o[key]=(o[key]||0)+c;break}}}{const b=tb!='till'&&tb!='tillb'&&D_bp(tb,R);if(b)o[b]=1}if(tb=='school'&&R()<STUDYP)o.studyb=1;if(q)for(const k of q)o[k]=(o[k]||0)+1;return o};
// 4.3 撤離、根除要用的東西，第 4 天早上以前到處都找不到。舊存檔沒有 qg，照原本的規則
export const EQ=['r_bat','r_board','r_ant','disc1','disc2','disc3','c4'];
export const early=()=>!!G.S?.flags?.qg&&G.S.day<4;
const fq=f=>f.q&&early()?f.q.filter(k=>!EQ.includes(k)):f.q;
// 第 4 天早上：已經翻過的櫃子也要補進去
export function lateQ(){const S=G.S;if(!S.flags.qg||S.flags.q4||S.day<4)return;S.flags.q4=1;for(const f of TN.fur.values()){const q=(f.q||[]).filter(k=>EQ.includes(k));if(!q.length)continue;f._g=null;const m=G.B.find(b=>b.fid==f.id);if(f.gone&&!m){const it={};for(const k of q)it[k]=1;G.hooks.dropAt?.(f.x,f.z,it);continue}if(!S.cont[f.id]&&!S.rg?.[f.id]&&!f.gone)continue;const c=S.cont[f.id]||(S.cont[f.id]=peek(f));for(const k of q)c[k]=(c[k]||0)+1}}
// ---- 4.4 頭目區物資 +20%；建材倉庫另外 +10%、軍營的子彈另外 +20%。都照原本的數量各算各的再相加
const PC=64;let zT=null,zL=null;
const zones=()=>{if(zL&&zT===TN.blds)return zL;zT=TN.blds;const L=[],B=p=>TN.blds.find(b=>b.plan==p),ce=(b,k,o={})=>b&&L.push({k,x0:Math.floor(b.cx/PC)*PC,z0:Math.floor(b.cz/PC)*PC,x1:Math.floor(b.cx/PC)*PC+PC,z1:Math.floor(b.cz/PC)*PC+PC,...o});
 for(const p of['hosp','police','church','lab','hsch'])ce(B(p),p);ce(B('ware'),'ware',{all:.1});ce(B('hangar'),'base',{am:.2});const t=B('term');if(t)L.push({k:'airport',x0:t.cx-140,z0:0,x1:t.cx+120,z1:PC*2});if(TN.plant){const p=TN.plant;L.push({k:'plant',x0:p.x0-2,z0:p.z0-2,x1:p.x1+2,z1:p.z1+4})}
 for(const[x,z]of G.hooks.bossAt?.()||[])L.push({k:'port',x0:x-30,z0:z-30,x1:x+30,z1:z+30});return zL=L};
export const zoneOf=f=>{const x=f.x,z=f.z;return zones().find(q=>x>=q.x0&&x<q.x1&&z>=q.z0&&z<q.z1)||null};
// 某個櫃子裡的某樣東西是原本的幾倍
export const mult=(f,k)=>{const z=f._bz===undefined?(f._bz=zoneOf(f)):f._bz;if(!z||f.b?.own)return 1;return 1+.2+(z.all||0)+(z.am&&ITEMS[k]?.cat=='彈藥'?z.am:0)};
// 不是整數的部分用機率補，平均起來剛好。同一個櫃子每次算出來都一樣，多人才不會對不上。任務要用的東西不加
const boost=(f,n,o)=>{if((f._bz===undefined?(f._bz=zoneOf(f)):f._bz)==null)return o;for(const k in o){if(ITEMS[k]?.cat=='任務'||ITEMS[k]?.one)continue;const v=o[k]*mult(f,k),i=Math.floor(v+1e-9);o[k]=i+(v-i>1e-9&&rng(f.id+'+'+n+k)()<v-i?1:0)}return o};
export function peek(f){const S=G.S;if(!S)return null;if(S.cont[f.id])return S.cont[f.id];const n=Math.floor(Math.abs(S.rg?.[f.id]||0));if(f._s===S.seed&&f._n===n&&f._d===S.diff&&f._e===early()&&f._g)return f._g;const d=FT[f.t]||{};f._s=S.seed;f._n=n;f._d=S.diff;f._e=early();if(n)return f._g=reroll(f,n);const sh=LOOT[d.c]?.shop;return f._g=boost(f,0,roll(d.c,f.id,(sh?1:[1.3,1.1,.85,1.55][S.diff])*(f.b?.own?1.2:1),fq(f)))}
// 還沒有人動過的樣子（多人對帳用）
export const fresh=f=>{const n=Math.floor(Math.abs(G.S.rg?.[f.id]||0));if(n)return reroll(f,n);const d=FT[f.t]||{};return boost(f,0,roll(d.c,f.id,(LOOT[d.c]?.shop?1:[1.3,1.1,.85,1.55][G.S.diff])*(f.b?.own?1.2:1),fq(f)))};
// 過幾天後補進來的：比原本少，任務物品不會再出現
export const reroll=(f,n)=>boost(f,n,roll(FT[f.t]?.c,f.id+'~'+n,[.75,.6,.5,.95][G.S.diff]));
export const cont=f=>{const S=G.S;return S.cont[f.id]||(S.cont[f.id]=peek(f))};
ST.cont=peek;
export const capOf=f=>f.cap||FT[f.t]?.cap||20;

// ---- 門窗
export const BD=[0,260,620,1300];const BO=[0,180,360,760];
export const omax=o=>o.k=='win'?(o.glass?55:0)+BD[o.lvl]:o.gone?0:o.base+BD[o.lvl];
export function saveOp(o){G.S.ops[o.id]=[Math.round(o.hp),o.lvl,o.open?1:0,o.lock?1:0,o.curt?1:0,o.glass?1:0,o.gone?1:0]}
export function syncOp(o,keep=true){o.max=omax(o);const solid=o.hp>0&&!o.open&&(o.k!='win'?!o.gone:true);for(const i of o.cells)solid?Gd.setBrk(i,o):Gd.clrBrk(i,o);if(o.k!='win'){o.c.off=o.open||o.gone;o.ang=o.open?1.5:0}const see=o.k=='win'?(o.curt?3:o.lvl>1&&o.hp>0?4:0):solid?2:0;Gd.wline(o.ax,o.ax?o.z:o.x,o.at-o.w/2,o.at+o.w/2,see);showOp(o);G.navT=0;if(keep)saveOp(o)}
export function initOps(){const S=G.S;for(const b of TN.flr.length?[...TN.blds,...TN.flr.map(f=>f.b)]:TN.blds){const R=rng(b.id+'ops');for(const o of b.ops){if(o.k=='gap')continue;o.base=o.base||o.max;o.lvl=0;o.open=false;o.gone=false;o.glass=o.k=='win';o.curt=false;o.lock=false;o.fl=R()<.5?1:-1;const own=b.own,house=b.kind=='house';if(o.k=='win')o.curt=!own&&house&&R()<.35;else if(!o.ext){if(o.steel)o.lock=!own;else o.open=R()<.5}else if(!own){o.lock=b.kind=='shop'||b.kind=='barn'?!o.front:R()<(o.front?.55:.75);if(b.kind=='shed')o.lock=R()<.5}
  const s=o.sk6?null:S.ops[o.id];if(o.sk6){o.lock=true}if(s&&S.dv!==2&&s[1]>0&&s[0]>0)s[0]=Math.round(Math.min(1.02,s[0]/((o.k=='win'?s[5]?55:0:o.base)+BO[s[1]]))*((o.k=='win'?s[5]?55:0:o.base)+BD[s[1]]));/* 舊存檔：木板變耐用了 */if(s){o.lvl=s[1];o.open=!!s[2];o.lock=!!s[3];o.curt=!!s[4];o.glass=!!s[5];o.gone=!!s[6]}o.hp=s?s[0]:omax(o);o.shk=0;syncOp(o,false)}}}
export function setOpen(o,v,q){if(o.open==v)return;o.open=v;syncOp(o);if(!q)sfx(o.gar?'metal1':v?'door1':'door2',.5,o.gar?.7:1,o.x,o.z)}
export function breakOp(o,q){if(o.k=='win')o.glass=false;else o.gone=true;o.hp=0;o.lvl=0;o.open=false;o.lock=false;syncOp(o);if(!q){sfx(o.k=='win'?'glass1':o.steel||o.gar?'metal1':'wood1',1,.9,o.x,o.z);shards(o);G.nz(o.x,o.z,o.k=='win'?16:14,'break');if(o.b.own){G.say(`${o.name}被攻破了！`,1);X.shake=.3}}}
export function shards(o){for(let i=0;i<9;i++)puff(o.x+rn(-.4,.4),rn(.6,1.8),o.z+rn(-.3,.3),{vx:rn(-2,2),vy:rn(0,3),vz:rn(-2,2),c:o.k=='win'?0xbfd8e0:0x6d5236,a:.9,s0:.16,s1:.05,life:.7,g:9})}
// 門窗前面站不下那麼多隻：同一扇最多三隻使得上力，車庫門五隻
const crowd=(a,z)=>{if(!z)return 1;const t=U.time.value,m=a._cw||(a._cw=new Map());m.set(z,t);let n=0;for(const[k,v]of m)if(t-v>2.2||t<v||k.dead)m.delete(k);else n++;const c=a.gar?5:a.k=='win'||a.k=='door'?3:4;return n>c?c/n:1};
export function smash(a,d,z){if(a.pg&&z)return;if(z&&a.b===TN.home&&G.S.inv.wlbdg>0)d*=.8;a.hp-=d*crowd(a,z);a.shk=.15;G.nz(a.x,a.z,7,'bang');if(G.sleep)G.hooks.wake('有東西在撞門窗！');if(a.k=='win'||a.k=='door'){sfx(a.k=='win'&&a.lvl==0?'glass2':a.steel||a.gar||a.lvl>2?'metal2':'wood'+(1+(Math.random()*3|0)),.55,rn(.85,1.1),a.x,a.z);if(Math.random()<.5)fx.dust(a.x+rn(-.4,.4),a.z+rn(-.2,.2),2);if(a.hp<=0)breakOp(a);else{if(a.k=='win'&&a.glass&&a.hp<a.max-40){a.glass=false;a.max-=55;sfx('glass1',.8,1,a.x,a.z);syncOp(a)}saveOp(a)}}
 else if(a.fence){sfx(a.k=='fence'||a.k=='hedge'?'wood2':'metal2',.45,rn(.85,1.1),a.x,a.z);if(a.hp<=0)breakFence(a)}else if(a.ref==1){sfx(BUILD[a.t]?.m=='sandbags'?'flesh2':'wood2',.5,rn(.85,1.1),a.x,a.z);if(a.hp<=0)wreck(a)}}
export function breakFence(f,q){f.dead=true;f.hp=0;for(const i of f.cells)Gd.clrBrk(i,f);f.c.off=true;setFence(f);G.S.fen[f.id]=1;G.navT=0;if(!q){sfx('wood1',.8,1.1,f.x,f.z);for(let i=0;i<6;i++)puff(f.x+rn(-.8,.8),rn(.4,1.2),f.z+rn(-.3,.3),{vx:rn(-2,2),vy:rn(1,3),vz:rn(-2,2),c:0x7d6a50,a:.9,s0:.18,s1:.06,life:.7,g:9})}}
export function initFences(){for(const f of TN.fences){f.dead=!!G.S.fen[f.id];f.open=f.gate&&!!G.S.flags.gate;f.hp=f.max;f.c.off=f.dead||f.open;for(const i of f.cells)f.dead||f.open?Gd.clrBrk(i,f):Gd.setBrk(i,f);setFence(f)}}
export function openGate(){const g=TN.gate;G.S.flags.gate=1;g.open=true;g.c.off=true;for(const i of g.cells)Gd.clrBrk(i,g);setFence(g);G.navT=0;sfx('metal1',1)}

// ---- 家具：從房子裡拿掉（搬走或拆掉）
export function dropFur(f){f.gone=true;if(f.c){Gd.unsolid(f.c);f.c=null}G.S.gone[f.id]=1;dirty(f.b);G.navT=0}
export function initFur(){for(const b of TN.all)for(const f of b.fur){const g=!!G.S.gone[f.id];if(g&&!f.gone){f.gone=true;if(f.c){Gd.unsolid(f.c);f.c=null}}}}

// ---- 工事與搬動過的家具
const spec=b=>b.t=='fur'?furSpec(b.ft):BUILD[b.t];
const fsp={};export function furSpec(t){if(fsp[t])return fsp[t];const d=FT[t],s=A.size[d.m]||[1,1,1],k=Array.isArray(d.s)?d.s:[d.s||1,d.s||1,d.s||1];return fsp[t]={n:d.n,m:d.m,s:[s[0]*k[0],s[2]*k[2]],hp:40+(d.wt||10)*7,block:d.flat||d.flat2||d.top?0:1,flat:d.flat||d.top,yo:d.top?d.y:0,rack:d.rack,disp:d.disp,cost:d.dis||{},k:'家具',sc:k,fur:1,h:s[1]*k[1]}}
// 吊櫃：背後有牆就掛在牆上，沒有就放在地上
export const hang=(d,x,z,r)=>{if(!d.yo)return 0;const a=r*Math.PI/2+Math.PI;return Gd.los(x,z,Math.sin(a),Math.cos(a),1.2,1)<=d.s[1]/2+.25?d.yo:0};
export const size=(d,r)=>{const q=r%2;return[d.s[q?1:0]/2,d.s[q?0:1]/2]};
// 會發電的東西：喪屍不會去打
export const PWG=new Set(['solar','genr','tread']);
// 不會動的擺設，影子畫在底圖上就好
const MOVE=new Set(['saw','sentry','flmt','spot','genr','tread','decoy']);export const still=b=>{if(!MOVE.has(b.t)&&!b.d.live)calm(b.g);G.hooks.mv?.(b);X.shd()};
export function spawnBuild(b){const d=spec(b);b.d=d;b.ref=1;b.pg=PWG.has(b.t)||d.camp?1:0;const g=b.g=new T.Group();g.position.set(b.x,bldAt(b.x,b.z)?.045:0,b.z);g.rotation.y=b.r*H;const m=prop(d.m);if(d.sc)m.scale.set(...d.sc);if(d.yo)m.position.y=hang(d,b.x,b.z,b.r);g.add(m);b.m=m;if(b.t=='fur'){const f=FT[b.ft];if(f.tv){const t=prop('tv');t.position.y=A.size[d.m][1]+.03;g.add(t)}if(f.rack)rackShow(b);if(f.disp)G.hooks.shows(b);if(f.lamp){const t=prop('lampt');t.position.y=A.size[d.m][1]+.03;g.add(t)}}
 if(b.t=='sentry'){b.head=prop('sentryh');b.head.position.y=.98;g.add(b.head)}if(b.t=='flmt'){b.head=prop('flmh');b.head.position.y=.84;b.head.rotation.order='YXZ';const h=b.head;b.head=new T.Group();b.head.position.y=.84;h.position.y=0;h.rotation.y=Math.PI/2;b.head.add(h);g.add(b.head)}if(b.t=='spot'){b.head=prop('spoth');b.head.position.y=1.9;g.add(b.head);G.lamps.push(b.lp={x:b.x,y:2.4,z:b.z,i:46,r:13,c:0xfff0cf,on:false,core:1})}if(b.t=='saw')b.bl=[-.45,.1,.65].map(x=>{const s=prop('sawblade');s.position.set(x,.36,0);g.add(s);return s});if(b.t=='lamp')G.lamps.push(b.lp={x:b.x,y:1.95,z:b.z,i:16,r:10,c:0xffd29a});if(b.t=='olamp')G.lamps.push(b.lp={x:b.x,y:1.1,z:b.z,i:15,r:9,c:0xffb45a,always:1,flick:1,core:1,on:false});if(b.t=='fire')G.lamps.push(b.lp={x:b.x,y:.8,z:b.z,i:22,r:10,c:0xff9a4a,always:1,flick:1,core:1,on:b.lit>0});if(Farm.bed(b))Farm.attach(b);if(d.till){g.position.y=0;m.castShadow=false}if(d.live)g.position.y=0
 still(b);X.scene.add(g);const[hw,hd]=size(d,b.r);b.hw=hw;b.hd=hd;b.name=d.n;b.max=d.hp*(1+.5*((b.lv||1)-1));if(b.hp==null)b.hp=b.max;if(d.camp){/* 帳篷、信標不會被破壞 */Object.defineProperty(b,'hp',{get:()=>b.max,set(){},enumerable:true,configurable:true});if(b.t=='tent')b.c=Gd.solid(b.x,b.z,hw-.25,hd-.2,{see:1});G.lamps.push(b.lp=b.t=='tent'?{x:b.x,y:1,z:b.z,i:13,r:7,c:0xffb868,always:1,core:1}:{x:b.x,y:1.1,z:b.z,i:7,r:5,c:0x7fe0c0,always:1,core:1})}if(d.block){b.c=Gd.addCol({x:b.x,z:b.z,hw:Math.max(.06,hw-.05),hd:Math.max(.06,(d.s[1]<.6&&!d.fur?Math.min(hd,b.r%2?hd:.22):hd)-.04),ref:b});if(d.s[1]<.6&&b.r%2&&!d.fur)b.c.hw=.16;b.cl=[];Gd.rect(b.x,b.z,Math.max(.2,hw-.05),Math.max(.2,hd-.05),i=>{if(!Gd.base[i]&&!Gd.bf[i]){Gd.setBrk(i,b);b.cl.push(i)}});if(d.see)Gd.wline(b.r%2==0,Math.round(b.r%2?b.x:b.z),(b.r%2?b.z:b.x)-hw*(b.r%2?0:1)-hd*(b.r%2?1:0),(b.r%2?b.z:b.x)+hw*(b.r%2?0:1)+hd*(b.r%2?1:0),1)}else if(d.trap)Gd.rect(b.x,b.z,hw,hd,i=>G.trap.set(i,b));G.B.push(b);if(b.hp<=0)wreck(b,true);G.navT=0}
const uncell=b=>{for(const i of b.cl||[])Gd.clrBrk(i,b);if(b.d.see)Gd.wline(b.r%2==0,Math.round(b.r%2?b.x:b.z),(b.r%2?b.z:b.x)-1,(b.r%2?b.z:b.x)+1,0)};
// 武器架上掛著真的放在裡面的武器
export function rackShow(b){const c=G.S.cont[b.fid]||{},k=Object.keys(c).filter(k=>k.startsWith('w:')&&c[k]>0).join();if(b.rkk===k)return;b.rkk=k;for(const m of b.rkm||[])m.removeFromParent();b.rkm=[];const L=[];for(const q of k?k.split(','):[])for(let i=0;i<c[q]&&L.length<6;i++)L.push(q);L.forEach((q,i)=>{const[,id,,m]=q.split(':'),w=WEAPONS[id];if(!w?.m||!A.geo[w.m])return;const g=new T.Group(),o=prop(w.m),z=A.size[w.m],y=1.5-(i/2|0)*.4,x=L.length>1&&Math.max(...z)<.62?(i%2?.33:-.33):(i%2?.08:-.08);o.scale.setScalar(w.sc||1);if(w.t=='gun'&&!w.bow){if(m)dressGun(o,id,m);o.position.y=-z[1]*.6}else if(w.grd){o.scale.setScalar(.46);o.position.y=.02}else if(z[1]>z[0]&&z[1]>z[2]){o.rotation.z=Math.PI/2;o.position.x=w.bow?0:z[1]/2}else if(z[2]>z[0])o.rotation.y=Math.PI/2;g.add(o);g.position.set(x,y,.1+(i%2)*.035);b.g.add(g);b.rkm.push(g)});still(b)}
export function rmBuild(b){G.hooks.mv?.(b,.4);X.shd();uncell(b);if(b.d.live)Lv.drop(b);for(const[i,x]of G.trap)if(x===b)G.trap.delete(i);b.g.removeFromParent();if(b.c)b.d.camp?Gd.unsolid(b.c):Gd.rmCol(b.c);if(b.lp)G.lamps.splice(G.lamps.indexOf(b.lp),1);G.B.splice(G.B.indexOf(b),1);const L=G.S.build;const k=L.findIndex(x=>x.id==b.id);if(k>=0)L.splice(k,1);G.navT=0}
export function wreck(b,q){G.hooks.mv?.(b);X.shd();b.hp=0;uncell(b);if(b.t=='fur'||b.t=='wallw'||b.t=='crate'){if(!q){sfx('wood1',.9,1,b.x,b.z);fx.dust(b.x,b.z,8);const c=b.t=='crate'||b.t=='fur'?G.S.cont[b.fid||'B'+b.id]:null;if(c&&Object.keys(c).length)G.hooks.drop?.(b.x,b.z,c)}rmBuild(b);return}b.g.rotation.z=.12;b.g.position.y=-.16;b.g.scale.y=.72;if(b.c)b.c.off=true;if(b.lp)b.lp.on=false;if(b.d.live&&!q)Lv.broke(b);if(!q){G.say(`${b.name}被拆毀了`,1);sfx('metal1',.8,.9,b.x,b.z);fx.dust(b.x,b.z,8);fx.spark(b.x,.6,b.z,8)}}
export function fixBuild(b,q){G.hooks.mv?.(b);X.shd();const was=b.hp<=0;b.hp=lvl('carp')>=10?b.max:Math.min(b.max,b.hp+b.max*(.45+.05*lvl('carp')));if(was){b.g.rotation.z=0;b.g.position.y=0;b.g.scale.y=1;if(b.c)b.c.off=false;for(const i of b.cl||[])Gd.setBrk(i,b);if(b.lp&&b.t!='fire'&&b.t!='olamp')b.lp.on=true}if(!q)sfx('build',.8);G.navT=0}
// 手指點得到、放得到的距離
// 在家附近可以放得很遠，隔著房間也行（從上往下看的時候）；在外面是 16 公尺，中間不能有牆
export const homeR=(x,z)=>atH(x,z,34)&&atH(G.P.x,G.P.z,34);
export const reach=()=>atH(G.P.x,G.P.z,34)?32:16;
export const seeTo=(x,z)=>{const P=G.P,d=Math.hypot(x-P.x,z-P.z);if(!X.tp&&homeR(x,z))return true;return Gd.los(P.x,P.z,(x-P.x)/(d||1),(z-P.z)/(d||1),Math.max(0,d-.3))>=d-.35};
export function okPlace(t,x,z,r,ft){const d=t=='fur'?furSpec(ft):BUILD[t];const[hw,hd]=size(d,r);const P=G.P;if(Math.hypot(x-P.x,z-P.z)>reach())return false;if(d.yo&&G.B.some(b=>b.d.yo&&Math.abs(b.x-x)<b.hw+hw-.1&&Math.abs(b.z-z)<b.hd+hd-.1))return false;if(d.roof&&!flAt(x,z)?.roof)return false;if(d.soil&&!Farm.okSoil(x,z))return false;{const f=z>FZ-2?flAt(x,z):null;if(f?.home&&![[hw,hd],[-hw,hd],[hw,-hd],[-hw,-hd]].every(([a,b])=>f.cell(x+a*.92,z+b*.92)))return false}if(Gd.near(x,z,Math.max(hw,hd)+.2,c=>!c.off&&!(d.flat&&(c.f||c.ref))&&Math.abs(c.x-x)<c.hw+hw-.07&&Math.abs(c.z-z)<c.hd+hd-.07))return false;if(!d.flat)for(const b of G.B)if(!b.d.flat&&Math.abs(b.x-x)<b.hw+hw-.1&&Math.abs(b.z-z)<b.hd+hd-.1)return false;for(const c of G.cars)if(Math.hypot(c.x-x,c.z-z)<c.hw+Math.max(hw,hd)+.3)return false;for(const e of G.Z)if(!e.dead&&Math.abs(e.x-x)<hw+.3&&Math.abs(e.z-z)<hd+.3)return false;if(d.block&&Math.abs(P.x-x)<hw+.28&&Math.abs(P.z-z)<hd+.28)return false;if(!d.fur&&d.k=='據點'&&(t=='solar'||t=='rain'&&bldAt(x,z)?.under)&&bldAt(x,z))return false;if(d.k=='農務'&&bldAt(x,z))return false;return seeTo(x,z)}
export const cropShow=b=>Farm.show(b);
// ---- 找材料：身上、附近的容器、旁邊車子的後車廂
// 在不在自己家附近（r 是離房子幾公尺），地下室也算
export const atH=(x,z,r=8)=>{const b=TN.home,hb=TN.bms?.find(u=>u.own);if(!b)return false;if(z>FZ-2)return!!flAt(x,z)?.home;if(hb&&z>=hb.z0-60)return hb.at(x,z)>=0;return x>b.x0-r&&x<b.x1+r&&z>b.z0-r&&z<b.z1+r};
// w：不管人在哪裡，都算上家裡倉庫的東西。蓋東西、做家具、一鍵修復時用
const bldW=()=>!!(G.build&&!G.carry||G.bt);
export const srcOf=()=>{const w=bldW();if(!G.src||G.srcW!==w){G.src=sources(w);G.srcW=w}return G.src};
export function sources(w=bldW()){const S=G.S,P=G.P,L=[S.inv];const b=bldAt(P.x,P.z),hb=TN.bms?.find(u=>u.own),ow=b?.own||w||atH(P.x,P.z);if(ow&&!b?.own){for(const f of hb?[...TN.home.fur,...hb.fur]:TN.home.fur)if(!f.gone&&S.cont[f.id])L.push(S.cont[f.id]);if(b)for(const f of b.fur)if(!f.gone&&f._sr&&S.cont[f.id])L.push(S.cont[f.id])}else if(b){for(const f of ow&&hb&&!b.bc?[...TN.home.fur,...hb.fur]:b.fur)if(!f.gone&&S.cont[f.id]&&(b.own||f._sr))L.push(S.cont[f.id])}for(const x of G.B){if(Math.hypot(x.x-P.x,x.z-P.z)>14&&!(ow&&hb&&(x.z>=hb.z0&&hb.at(x.x,x.z)>=0||bldAt(x.x,x.z)===TN.home)))continue;if(x.d?.disp)continue;const c=S.cont[x.d?.box?'B'+x.id:x.fid||''];if(c)L.push(c)}for(const c of G.cars)if(Math.hypot(c.x-P.x,c.z-P.z)<(b?.own?18:7)&&S.cont['c'+c.id])L.push(S.cont['c'+c.id]);return L}
// 「魚肉」可以用任何一種魚代替，大魚抵好幾份；「生肉」也是。有品質的食材，食譜都能用，會先用普通的
const ALT={},vq=k=>QB.has(k)?[k,k+'_1',k+'_2',...(k[0]=='f'&&k[1]=='_'?['s','b','w','g'].map(v=>k+'_'+v):[])]:[k],val=(k,i)=>k=='fish'||k=='ffl'?ITEMS[i].fv||1:1;
export const alts=k=>ALT[k]||(ALT[k]=k=='ffl'?['ffl',...alts('fish').filter(i=>i!='ffl')]:k=='fish'||k=='meat'?Object.keys(ITEMS).filter(i=>ITEMS[i][k=='fish'?'fv':'mv']).flatMap(vq).sort((a,b)=>(ITEMS[a].ql||0)-(ITEMS[b].ql||0)||val(k,a)-val(k,b)):vq(k));
export const cnt=k=>{let n=0;const L=alts(k);for(const o of srcOf())for(const i of L)if(o[i]>0)n+=o[i]*val(k,i);return n};
export const has=(k,n=1)=>cnt(k)>=n;
export const can=(c,w)=>Object.keys(c).every(k=>(w?cnt1(k):cnt(k))>=c[k]);
export function pay(c,w){const L=w?sources(true):sources();for(const k in c){let n=c[k];for(const i of alts(k)){const v=val(k,i);for(const o of L){const t=Math.min(Math.ceil(n/v),o[i]||0);if(t>0){o[i]-=t;if(o[i]<=0)delete o[i];n-=t*v}if(n<=0)break}if(n<=0)break}if(n<0&&(k=='fish'||k=='ffl'))give(k,-n)}G.src=null}
export const cnt1=k=>{let n=0;for(const o of sources(true))for(const i of alts(k))if(o[i]>0)n+=o[i]*val(k,i);return n},has1=(k,n=1)=>cnt1(k)>=n;
export const exact=k=>{let n=0;for(const o of srcOf())n+=o[k]||0;return n};
export function payX(k,n=1){for(const o of sources()){const t=Math.min(n,o[k]||0);if(t>0){o[k]-=t;if(o[k]<=0)delete o[k];n-=t}if(n<=0)break}G.src=null;return n<=0}
export const costOf=c=>{const k=1-.08*perk('hand')-(lvl('carp')>=6?.15:lvl('carp')>=3?.08:0);return Object.fromEntries(Object.entries(c).map(([a,b])=>[a,Math.max(1,Math.round(b*k))]))};
export const costTxt=c=>Object.entries(c).map(([k,v])=>`${ITEMS[k].n} ${cnt(k)}/${v}`).join('、');
const TALT={sdriver:'mtool',cutter:'mtool',lighter:'flint'};const TB=new Set(['hammer','saw','sdriver','wrench']);export const tool=k=>G.S.inv[k]>0||has(k)||TALT[k]&&(G.S.inv[TALT[k]]>0||has(TALT[k]))||TB.has(k)&&(G.S.inv.tbox>0||has('tbox'));
export const blade=()=>tool('saw')||G.S.weps.some(w=>['knife','machete','axe','katana','cleaver','sawbat','chainsaw','sickle','scythe'].includes(w.id));
