// 家的收藏室：展示架上擺釣到的大魚、首領的戰利品、稀有的槍。湊滿一組就有小獎勵，擺著才算
// 每個架子擺了什麼，和櫃子一樣存在 S.cont[架子的編號]，所以存檔、多人都跟櫃子走
import {A,T,prop} from './assets.js';
import {G,pick} from './actors.js';
import {ITEMS,WEAPONS,FT,wkey} from './data.js';
import {TN} from './town.js';
import {dressGun} from './rig.js';
import * as O from './ops.js';
import * as g from './game.js';
import * as Wh from './wh.js';
import {sfx} from './sfx.js';
const inH=(x,z,r=0)=>{const b=TN.home;return x>b.x0-r&&x<b.x1+r&&z>b.z0-r&&z<b.z1+r};
// 哪一種架子收什麼
export const KN={fish:'釣到的魚',gun:'武器',any:'小東西（吃的除外）',trop:'首領身上的東西'};
const fishId=k=>{const b=ITEMS[k]?.base||k;return/^f_[a-z0-9]+$/.test(b)&&ITEMS[b]?.fv?'sp_'+b.slice(2):ITEMS[k]?.sp?k:null};
export const fits=(t,k)=>{const i=O.itm(k);if(!i?.n)return false;if(t=='fish')return!!fishId(k);if(t=='gun')return!!i.wp;if(t=='trop')return/^tr_|^trophy$|^core$/.test(k);return!i.wp&&!i.live&&i.cat!='任務'&&(i.cat!='食物'||k=='wine')&&!fishId(k)};

// ---- 套組。need 要有哪些；c 只要湊到幾樣；m 擺著的時候有什麼加成（乘上去；mood 是每天早上加的心情）
const FA=['cru','til','car','bas','tro','cat','eel','koi','big'];
export const SETS=[
 {id:'pond',n:'池塘三寶',need:['sp_cru','sp_til','sp_car'],r:'魚上鉤快一成五',m:{bite:.85}},
 {id:'bigf',n:'深水大魚',need:['sp_cat','sp_eel','sp_big'],r:'拉線時，線比較不容易斷',m:{ten:.85}},
 {id:'allf',n:'一整面的魚',need:FA.map(k=>'sp_'+k),r:'每天早上心情 +8',m:{mood:8}},
 {id:'stre',n:'溪邊的一天',need:['sp_ayu','sp_shr','sp_crb','sp_lch'],r:'魚上鉤再快一成',m:{bite:.9}},
 {id:'mons',n:'釣竿撐得住嗎',need:['sp_stu','sp_gra','sp_snk'],r:'拉線時，線更不容易斷',m:{ten:.9}},
 {id:'dark',n:'看不見的地方',need:['sp_bln','sp_mut','sp_moo'],r:'比較不容易被發現（8%）',m:{vis:.92}},
 {id:'strm',n:'一條溪的顏色',need:['sp_zac','sp_acr','sp_kuh','sp_opp','sp_rbt'],c:4,r:'魚上鉤又快半成',m:{bite:.95}},
 {id:'gold',n:'難得一見',need:['sp_gko','sp_glo','sp_alb','sp_tri'],c:2,r:'每天早上心情 +5',m:{mood:5}},
 {id:'deep',n:'外海的大傢伙',need:['sp_mah','sp_amb','sp_cob','sp_shk','sp_swo'],c:3,r:'拉線時，線更不容易斷',m:{ten:.93}},
 {id:'boss',n:'四大首領',need:['tr_doc','tr_cap','tr_que','tr_hun'],r:'對首領的傷害多一成二',m:{boss:1.12}},
 {id:'four',n:'小鎮的另外四個',need:['tr_bld','tr_cmd','tr_pe','tr_pil'],r:'受到的傷害少 5%',m:{hurt:.95}},
 {id:'port',n:'霧港的六個名字',need:['tr_lit','tr_but','tr_war','tr_clo','tr_spo','tr_lev'],c:5,r:'對首領的傷害再多一成',m:{boss:1.1}},
 {id:'seaf',n:'海的味道',need:['sp_mac','sp_squ','sp_grp','sp_tun'],c:3,r:'魚上鉤又快一成',m:{bite:.9}},
 {id:'col',n:'煉油廠的傳說',need:['trophy','core'],r:'受到的傷害少 6%',m:{hurt:.94}},
 {id:'auto',n:'步槍牆',need:['w:rifle','w:ak','w:m4','w:bullpup'],c:3,r:'換彈快一成二',m:{rl:.88}},
 {id:'hand',n:'口袋裡的脾氣',need:['w:pistol','w:revolver','w:magnum','w:apistol'],c:3,r:'開槍後座力小一成五',m:{rc:.85}},
 {id:'long',n:'一發就夠',need:['w:sniper','w:dmr','w:xbow'],r:'比較不容易被發現（一成）',m:{vis:.9}},
 {id:'heavy',n:'重火力',need:['w:lmg','w:gl','w:amr'],r:'爆炸傷害多一成五',m:{blast:1.15}},
 {id:'quie',n:'安靜的獵人',need:['w:bow','w:cbow','w:slshot'],r:'射出去的箭更容易撿回來',m:{arp:1.3}},
 {id:'movi',n:'老電影裡的槍',need:['w:lever','w:dbl','w:tommy'],r:'開槍後座力小一成二',m:{rc:.88}},
 {id:'farw',n:'農夫的怒火',need:['w:scythe','w:sickle','w:pitch'],r:'近戰傷害多 6%',m:{mel:1.06}},
 {id:'blade',n:'刀、刀、吉他',need:['w:katana','w:machete','w:guitar'],r:'近戰傷害多 8%',m:{mel:1.08}},
 {id:'book',n:'讀書人的櫃子',need:['bk_carp','bk_mech','bk_cook','bk_farm','bk_aid','bk_gun','bk_rear','bk_fish'],c:5,r:'學東西快一成',m:{xp:1.1}},
 {id:'old',n:'以前的日子',need:['watch','novel','smokes','wine'],r:'每天早上心情 +6',m:{mood:6}},
];
export const needN=s=>s.c||s.need.length;
// 家裡所有的展示架
export const racks=()=>(G.B||[]).filter(b=>b.t=='fur'&&b.hp>0&&FT[b.ft]?.disp&&inH(b.x,b.z,2));
const id_=k=>k.startsWith('w:')?'w:'+k.split(':')[1]:k;
export function have(){const s=new Set();for(const b of racks()){const c=G.S.cont[b.fid];for(const k in c||{})if(c[k]>0)s.add(id_(k))}return s}
export const prog=()=>{const h=have();return SETS.map(s=>{const n=s.need.filter(k=>h.has(k)).length;return{...s,h:s.need.map(k=>h.has(k)),got:n,ok:n>=needN(s)}})};
export const count=()=>racks().reduce((s,b)=>s+Object.values(G.S.cont[b.fid]||{}).reduce((a,n)=>a+n,0),0);

// ---- 每秒看一次：加成、剛湊滿的套組
let T_=0,sig='',was=null;
export function clear(){G.sh=null;sig='';T_=0;was=null}
export function tick(dt){const S=G.S;if(!S||G.title){G.sh=null;return}if(was!==S){was=S;sig='-';T_=0}if((T_-=dt)>0)return;T_=1;const L=racks(),q=L.map(b=>b.fid+JSON.stringify(S.cont[b.fid]||0)).join();if(q===sig)return;const first=sig=='-';sig=q;const m={};for(const s of prog()){if(!s.ok)continue;for(const k in s.m)m[k]=k=='mood'?(m[k]||0)+s.m[k]:(m[k]||1)*s.m[k];if(!S.flags['sh_'+s.id]&&!first)done(s)}G.sh=m}
function done(s){const S=G.S;S.flags['sh_'+s.id]=S.day||1;const M=G.M;M.sets=M.sets||{};const nw=!M.sets[s.id];M.sets[s.id]=1;const pt=nw?3:1;M.pts+=pt;g.saveMeta();S.mood=Math.min(100,S.mood+12);S.log.push([Math.max(0,S.day),`收藏室湊滿了「${s.n}」。`]);sfx('win',.6);G.ui.banner(`湊滿「${s.n}」`,`${s.r}・記憶 +${pt}`);G.hooks.nw?.('set',{n:s.n})}
export const mood=()=>G.sh?.mood||0;

// ---- 擺上去、拿下來。東西從背包、家裡的櫃子拿
const box=b=>G.S.cont[b.fid]||(G.S.cont[b.fid]={});
export const items=b=>{const o=[],c=box(b);for(const k in c)for(let i=0;i<c[k];i++)o.push(k);return o.slice(0,FT[b.ft].disp.p.length)};
export function cands(b){const t=FT[b.ft].disp.k,o={},S=G.S,ad=(k,n)=>{if(n>0&&fits(t,k))o[k]=(o[k]||0)+n};S.weps.forEach(w=>{if(!w.lk)ad(wkey(w),1)});for(const s of O.sources())for(const k in s)ad(k,s[k]);if(Wh.atHome())for(const s of Wh.spots())if(!O.sources().includes(s.c))for(const k in s.c)ad(k,s.c[k]);
 const nd=new Set(),h=have();for(const s of SETS)for(const k of s.need)if(!h.has(k))nd.add(k);const nw=k=>{const q=fishId(k)||id_(k);return nd.has(q)?0:h.has(q)?2:1};return Object.entries(o).sort((a,b)=>nw(a[0])-nw(b[0])||(O.itm(b[0]).p||0)-(O.itm(a[0]).p||0)).map(([k,n])=>({k,n,nw:nw(k)==0}))}
function take(k){const S=G.S;if(k.startsWith('w:')){const i=S.weps.findIndex(w=>!w.lk&&wkey(w)===k);if(i>=0){const w=S.weps[i],am=WEAPONS[w.id].ammo;if(am&&w.mag)S.inv[am]=(S.inv[am]||0)+w.mag;S.weps.splice(i,1);if(S.cur==i)S.cur=-1;else if(S.cur>i)S.cur--;G.P.setW();return true}}
 for(const s of[...O.sources(),...(Wh.atHome()?Wh.spots().map(s=>s.c):[])])if(s[k]>0){s[k]--;if(!s[k])delete s[k];G.src=null;return true}return false}
export function put(b,k){const d=FT[b.ft].disp;if(items(b).length>=d.p.length)return g.say('擺滿了，先拿一樣下來',1);if(!fits(d.k,k)||!take(k))return;const q=d.k=='fish'?fishId(k):k,c=box(b);c[q]=(c[q]||0)+1;b.dkk=null;show(b);T_=0;sfx(d.k=='gun'?'metal2':'wood1',.5);G.ui.hud()}
export function pull(b,k){const c=box(b);if(!(c[k]>0))return;c[k]--;if(!c[k])delete c[k];b.dkk=null;show(b);T_=0;const S=G.S;O.give(k);G.src=null;sfx('pick',.6);G.ui.hud()}
export function look(b){const S=G.S,n=items(b).length;if(S.flags.shl!==S.day&&n){S.flags.shl=S.day;S.mood=Math.min(100,S.mood+Math.min(10,3+count()));g.say(pick(['看著看著，心情好了起來','每一樣都有一段故事','擦了擦灰塵，擺得更整齊一點']))}G.ui.open('show',{b})}

// ---- 畫在架子上
let glass=null;
export function show(b){const d=FT[b.ft].disp,L=items(b),k=L.join();if(b.dkk===k)return;b.dkk=k;for(const m of b.dkm||[])m.removeFromParent();b.dkm=[];
 if(d.glass&&!b.gls){glass=glass||new T.MeshStandardMaterial({color:0xd6ecec,transparent:true,opacity:.12,roughness:.06,metalness:0,envMapIntensity:1.6,depthWrite:false});b.gls=new T.Mesh(new T.BoxGeometry(.94,1.42,.43),glass);b.gls.position.set(0,1.08,.005);b.gls.renderOrder=3;b.g.add(b.gls)}
 L.forEach((k,i)=>{const[x,y,z,mx]=d.p[i],it=O.itm(k),w=it.wp&&WEAPONS[it.wp],m=w?w.m:it.i||k;if(!A.geo[m])return;const s=A.size[m],bb=A.geo[m].boundingBox||(A.geo[m].computeBoundingBox(),A.geo[m].boundingBox),o=prop(m),h=new T.Group();
  if(d.k=='gun'||w){const q=(w.sc||1)*Math.min(1.12,mx/Math.max(...s)/(w.sc||1));o.scale.setScalar(q);if(w.t=='gun'&&!w.bow){if(it.m)dressGun(o,it.wp,it.m);o.position.set(-(bb.min.x+bb.max.x)/2*q,-(bb.min.y+bb.max.y)/2*q+.03,0)}else if(s[1]>s[0]&&s[1]>s[2]){o.rotation.z=Math.PI/2;o.position.set((bb.min.y+bb.max.y)/2*q,0,0)}else if(s[2]>s[0]){o.rotation.y=Math.PI/2;o.position.set(-(bb.min.z+bb.max.z)/2*q,-(bb.min.y+bb.max.y)/2*q,0)}else o.position.set(-(bb.min.x+bb.max.x)/2*q,-(bb.min.y+bb.max.y)/2*q,0)}
  else if(d.k=='fish'){/* 背朝上，側面朝外 */const lg=Math.max(s[0],s[2]),th=Math.min(s[0],s[2]),q=Math.min(2.4,.34/s[1],mx/lg*(.62+.38*Math.min(1,(ITEMS[k].w||1)/2))),t=s[2]>s[0],c=bb.getCenter(new T.Vector3());o.rotation.y=t?Math.PI/2:0;o.scale.setScalar(q);o.position.copy(c.multiplyScalar(-q).applyEuler(o.rotation));h.position.z=th*q/2+.012}
  else{const q=Math.min(1.7,mx/Math.max(...s));o.scale.setScalar(q);o.position.set(-(bb.min.x+bb.max.x)/2*q,-bb.min.y*q,-(bb.min.z+bb.max.z)/2*q);h.rotation.y=.18*((i%2)*2-1)}
  o.castShadow=false;const r=new T.Group();r.position.set(x,y,z);r.add(h);h.add(o);b.g.add(r);b.dkm.push(r)})}
G.hooks.shows=show;
