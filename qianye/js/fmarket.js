// 5.2 霧港清晨魚市：天亮前開三個小時。每天缺的魚不一樣，稀有的可以拍賣，換平常買不到的東西
import {A,T,prop} from './assets.js';
import {X,fx,puff,isPhone} from './gfx.js';
import {G,rn,pick,lvl,gain,clamp,people} from './actors.js';
import {TN,Gd,PX0,inPort} from './town.js';
import {ITEMS,rarOf,RN5,HID,FNEW} from './data.js';
import * as O from './ops.js';
import * as g from './game.js';
import * as Ci from './cinema.js';
import * as Mn from './mini.js';
import * as Fz from './fresh.js';
import {FI} from './fish.js';
import {Man,lines} from './npc.js';
import {sfx,loop} from './sfx.js';
const say=(t,b)=>G.say(t,b),PI=Math.PI,sn=Math.sin,cs=Math.cos,bs=k=>ITEMS[k]?.base||k;
export const OPEN=[210,390],C0={x:PX0+292,z:318.5}; // 三點半到六點半
const md=()=>((G.S?.min||0)%1440+1440)%1440;
export const on=()=>{const m=md();return !!G.S&&g.live()&&!!G.S.flags.pt1&&m>=OPEN[0]&&m<OPEN[1]};
export const far=(x,z)=>Math.hypot(x-C0.x,z-C0.z);
const dy=()=>Math.floor((G.S.min+200)/1440);
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const shf=(L,r)=>L.map(k=>[r(),k]).sort((a,b)=>a[0]-b[0]).map(e=>e[1]);
// ---- 今天缺什麼、太多什麼
const EX=['clam','razr','oyst','urch','kelp','star','pearl'];
let WT=null;
export function want(d=dy()){if(WT&&WT.d===d)return WT;const r=rng(d*9176+(G.S.seed||0)+5),L=Object.keys(FI).filter(k=>!/^f_(gld|mut)$/.test(k)),c=shf(L.filter(k=>rarOf(k)<3),r),h=shf(L.filter(k=>rarOf(k)==3),r);return WT={d,up:[c[0],c[1],h[0],shf(EX.slice(0,4),r)[0]],dn:[c[2],c[3],c[4]]}}
export const dem=k=>{const w=want(),b=bs(k);return w.up.includes(b)?2.5:w.dn.includes(b)?.5:1};
const fresh=k=>{const d=Fz.soon(k,['me']);return d==null?1:d<=0?.5:1};
// 一條值幾張魚市券
export const val=k=>{const p=ITEMS[k]?.p||4,v=p<60?p/12:5+Math.pow(p-60,.6)/3;return v*dem(k)*fresh(k)*(1+.02*lvl('fish'))*(G.S.inv.aqbdg>0?1.1:1)};
export const sellable=()=>Object.keys(G.S.inv).filter(k=>G.S.inv[k]>0&&(FI[bs(k)]||EX.includes(k)));
export const isAuc=k=>rarOf(bs(k))>=3&&!!FI[bs(k)]||!!ITEMS[k].vr&&ITEMS[k].vr!='s'||k=='pearl';
export const tok=()=>G.S.inv.ftk||0;
export function sell(k,all){const S=G.S;if(!on()||!(S.inv[k]>0))return;const v=val(k),n=all?S.inv[k]:Math.max(1,Math.ceil(1/v-1e-6));if(n>S.inv[k])return say(`這種魚要 ${n} 條才換得到一張`,1);const t=Math.floor(n*v+1e-6);if(t<1)return say('太少了，湊多一點再來',1);O.take(k,n);O.give('ftk',t);gain('fish',2);sfx('coin',.8);say(`賣掉 ${ITEMS[k].n} ×${n}，拿到 ${t} 張魚市券`);G.ui.hud()}
const BY=[{n:'罐頭陳',k:1,c:'#8a4a2a',h:'#c8b89a',t:'bd',L:['加！','我要了','再加','做罐頭剛好']},{n:'白帽師傅',k:1.05,c:'#e8e4da',h:'#f4f2ec',t:'',L:['這條給我','加一點','今天菜單有了','漂亮']},{n:'獨眼婆',k:.97,c:'#4a3a5a',h:'#2a2430',t:'eye',L:['哼，加','老太婆要了','再多一張','別跟我搶']}];
export function auction(k){const S=G.S;if(!on()||!(S.inv[k]>0))return;const v=Math.max(2,val(k));G.ui.close();O.take(k);Mn.open('auc',{k,n:ITEMS[k].n,v,by:BY,done:r=>{if(G.S!==S)return;if(r?.ok){O.give('ftk',r.pr);gain('fish',8);say(`${ITEMS[k].n}賣了 ${r.pr} 張魚市券`);if(r.pr>v*1.35)S.mood=Math.min(100,S.mood+4)}else{O.give(k);say('沒有賣掉，魚收回來了')}G.ui.hud();if(on())G.ui.open('fmk',{t:'賣魚'})}})}

// ---- 換東西：每天八樣，每個人每樣一天一次
const GD=[['icebx',1,26],['fnote',1,14],['rb_car',1,20],['rb_sea',1,24],['rr_elec',1,26],['rr_drag',1,16],['rr_fast',1,14],['rl_pe',1,8],['bt_glo',6,9],['bt_egi',1,8],['bt_frg',1,7],['chum',5,8],['trapi',2,9],['neti',1,12],['cwood',2,8],['engine',1,12],['fuel',2,8],['saline',3,10],['antib',2,14],['medk',1,26],['w:harpg',1,34],['harp',8,10],['m_red',1,36],['nvg',1,44],['parts',4,10],['batt',8,6],['s_shroom',3,8],['s_mango',1,9],['gren',2,18],['a556',30,12],['a12',16,10],['wine',3,9],['tbox',1,18],['pz_lant',1,10]];
export function goods(){const d=dy(),r=rng(d*3571+(G.S.seed||0)+91),ok=p=>p[0].startsWith('w:')||ITEMS[p[0]],o=[];
 /* 一條活的魚，優先拿水族館還沒有的 */const h=new Set(Object.keys(G.S.v7?.aq?.f||{}).map(bs)),L=shf(Object.keys(FI).filter(k=>!['f_mut','f_gld'].includes(k)&&rarOf(k)<4),r),f=L.find(k=>!h.has(k))||L[0];o.push([f,1,Math.max(4,Math.round((ITEMS[f].p||10)/5)+3),1]);
 if(!(G.S.inv.icebx>0))o.push(GD[0]);for(const p of shf(GD.slice(1).filter(ok),r)){if(o.length>=9)break;o.push(p)}return o}
const me=()=>{const S=G.S,d=dy();if(!S.fmk||S.fmk.d!==d)S.fmk={d,b:{},f:S.fmk?.f||0};return S.fmk};
export const sold=i=>!!me().b[i];
export function buy(i){const p=goods()[+i],q=me();if(!p||q.b[i])return;if(tok()<p[2]){sfx('err',.5);return say(`魚市券不夠，要 ${p[2]} 張`,1)}O.take('ftk',p[2]);q.b[i]=1;O.give(p[0],p[1]);say(`換到 ${O.itm(p[0]).n}${p[1]>1?' ×'+p[1]:''}`);sfx('ok2',.6);G.ui.hud()}
// 老漁夫的紙條
export function note(){const F=G.M.hb||(G.M.hb={}),L=HID.map((h,i)=>i).filter(i=>!F[i]);if(!L.length)return say('上面寫的配方你都知道了');const i=pick(L);F[i]=1;g.saveMeta();O.take('fnote');const h=HID[i];G.ui.banner('紙條上寫著：'+h[1],h[0].map(k=>ITEMS[k].n).join('＋')+'，專釣'+h[2].slice(0,3).map(f=>ITEMS[f].n).join('、'),false,6000);sfx('page',.8);G.ui.hud()}
// ---- 面板
export function html({icon,bt},t){const w=want(),n=tok();if(t=='賣魚'){const L=sellable().sort((a,b)=>val(b)-val(a));return `<p><b class="ok">今天缺：</b>${w.up.map(k=>ITEMS[k].n).join('、')}（兩倍半）<br>今天太多：${w.dn.map(k=>ITEMS[k].n).join('、')}（半價）</p>`+(L.map(k=>{const v=val(k),a=isAuc(k),q=dem(k),one=Math.max(1,Math.ceil(1/v-1e-6)),c=G.S.inv[k];return `<div class="row">${icon(k)}<div><b>${ITEMS[k].n} ×${c}${FI[bs(k)]?`<em class="rt r${rarOf(bs(k))}">${RN5[rarOf(bs(k))]}</em>`:''}</b><small>${a?`行情大約 ${Math.round(v)} 張`:v>=1?`一條 ${v.toFixed(1)} 張`:`${one} 條換一張`}${q>1?'　<b class="ok">今天很缺</b>':q<1?'　<span class="no">今天太多</span>':''}${fresh(k)<1?'　<span class="no">不新鮮，半價</span>':''}</small></div>${a?bt('fma:'+k,'拍賣'):bt('fms:'+k,one>1?`賣 ${one}`:'賣 1',{c:'o',d:c<one})+(c>one?bt('fmS:'+k,`全賣 ${Math.floor(c*v+1e-6)} 張`,{d:c*v<1}):'')}</div>`}).join('')||'<p>身上沒有魚，也沒有海鮮。</p>')}
 return goods().map((p,i)=>{const it=O.itm(p[0]),s=sold(i);return `<div class="row${s?' off':''}">${icon(it.ic&&p[0].startsWith('w:')?it.ic:p[0])}<div><b>${it.n}${p[1]>1?' ×'+p[1]:''}${p[3]?'<em class="rt r2">活的</em>':''}</b><small>${p[3]?'可以直接放進水族館或養魚池':it.d||it.cat||''}</small></div>${s?'<em class="nw">換走了</em>':bt('fmb:'+i,`${p[2]} 張`,{d:n<p[2]})}</div>`}).join('')+'<p class="dfn">每天換一批，同一樣一天換一次。</p>'}

// ---- 靠近
const SL=[{k:'s',x:C0.x+10.5,z:C0.z,n:'拍賣台'},{k:'b',x:C0.x-9.6,z:C0.z+3.4,n:'換東西的棚子'}];
export function acts(add){if(!on())return;const P=G.P;if(P.car||G.un||far(P.x,P.z)>26)return;for(const s of SL){const d=Math.hypot(P.x-s.x,P.z-s.z);if(d>2.5)continue;add(d*.3,s.x,s.z,-.05,()=>({x:s.x,z:s.z,y:1.5,n:s.n+(tok()?`・你有 ${tok()} 張魚市券`:''),acts:s.k=='s'?[{n:'賣魚、拍賣',do:()=>{hi(0);G.ui.open('fmk',{t:'賣魚'})}},{n:'看換什麼',do:()=>G.ui.open('fmk',{t:'換東西'})}]:[{n:'換東西',do:()=>{hi(4);G.ui.open('fmk',{t:'換東西'})}}]}))}
 for(const m of MEN){const d=Math.hypot(m.x-P.x,m.z-P.z);if(d<1.6)add(d*.6+.25,m.x,m.z,-.05,()=>({x:m.x,z:m.z,y:1.9,n:m.o.n||'漁會的人',acts:[{n:'聊聊',do:()=>{m.face(P);m.say2(talk())}}]}))}}
const hi=i=>{const m=MEN[i];if(m){m.face(G.P);m.say2(pick(i?['慢慢看，今天的貨不錯','券夠不夠？']:['來來來，放上來我看看','今天有什麼好貨？']))}};
const talk=()=>{const w=want();return pick([`今天大家都在找${ITEMS[w.up[0]].n}。`,`${ITEMS[w.up[2]].n}？有多少收多少。`,`${ITEMS[w.dn[0]].n}太多了，賣不到什麼價錢。`,'天亮就收攤，動作快。','我們有人拿魚叉守著，牠們不敢過來。','吊胃口可以，不要太超過，獨眼婆脾氣很差。','剛撈上來的最好賣，放到快壞只剩半價。'])};

// ---- 場景
const RO=[{n:'拍賣的阿海伯',v:'z3',f:0,i:1,h:['apr'],x:10.9,z:-1.15,r:-PI/2+.5,cs:['Idle_Talking_Loop','Idle_Loop','Idle_FoldArms_Loop']},{n:'罐頭陳',v:'z1',f:0,i:2,x:7.6,z:1.5,r:PI/2+.35},{n:'白帽師傅',v:'npc3',f:0,i:0,h:['chef','apr'],x:7.1,z:-.1,r:PI/2},{n:'獨眼婆',v:'z8',f:1,i:1,h:['gls'],x:7.5,z:-1.7,r:PI/2-.35},{n:'棚子的老闆',v:'npc1',f:0,i:1,h:['belt'],x:-9.9,z:4.7,r:PI},{n:'守夜的',v:'z7',f:0,i:0,h:['helm','vest'],x:-13.4,z:-3.6,r:-PI/2,w:1},{n:'守夜的',v:'z2',f:0,i:2,h:['helm','vest'],x:13.6,z:4.4,r:PI/2,w:1}];
let V=null,MEN=[],nT=0,gT=0,o0=false;
const TBL=[['fm_tb',-5.2,-3.1,0],['fm_tb',-1.9,-3.1,0],['fm_tb2',1.4,-3.1,0],['fm_tb2',-5.2,3.3,PI],['fm_tb',-1.9,3.3,PI],['fm_tb',1.4,3.3,PI]],PO=[[-12,-5.6],[-6,-5.6],[0,-5.6],[6,-5.6],[12,-5.6],[-12,5.8],[-6,5.8],[0,5.8],[6,5.8],[12,5.8]],LN=[[0,1],[1,2],[2,3],[3,4],[5,6],[6,7],[7,8],[8,9],[0,6],[6,2],[2,8],[8,4]];
function build(){const r=new T.Group(),c=[];X.scene.add(r);const at=(x,z)=>[C0.x+x,C0.z+z],put=(m,x,z,ry=0,y=0)=>{const o=prop(m);o.position.set(C0.x+x,y,C0.z+z);o.rotation.y=ry;o.castShadow=!isPhone;o.receiveShadow=true;r.add(o);return o},sol=(x,z,a,b,o)=>{const[u,v]=at(x,z);if(!G.cars.some(q=>Math.hypot(q.x-u,q.z-v)<1.6)&&Math.hypot(G.P.x-u,G.P.z-v)>Math.max(a,b)+.4)c.push(Gd.solid(u,v,a,b,o||{}))};
 for(const[m,x,z,a]of isPhone?TBL.filter((_,i)=>i%3!=1):TBL){put(m,x,z,a);sol(x,z,1.12,.5)}put('fm_au',11.6,0,-PI/2);sol(11.7,0,.5,.72);put('fm_scl',11.2,2.2,-PI/2);sol(11.2,2.2,.2,.24);put('fm_tn1',-9.8,4,0);put('fm_tn2',11.6,0,PI/2);put('fm_tb2',-9.7,3.5,PI,0);sol(-9.7,3.5,1,.44);for(const[x,z]of[[-12.2,4.6],[-12.1,3.6],[5,4.6],[4.9,-4.4],[-8.2,-4.3]]){put('p_fcra' in A.geo?'p_fcra':'pcrate',x,z,x*2);sol(x,z,.36,.36)}
 const N=[],W=[];for(const[x,z]of PO){const[u,v]=at(x,z);if(Gd.blocked(u,v))continue;put('cin_pst',x,z);c.push(Gd.solid(u,v,.1,.1,{see:1}))}for(const[a,b]of LN){const p=PO[a],q=PO[b],n=8,f=u=>3.36-sn(u*PI)*.4;for(let i=0;i<n;i++){const u=(i+.5)/n;N.push([C0.x+p[0]+(q[0]-p[0])*u,f(u),C0.z+p[1]+(q[1]-p[1])*u]);for(const w of[i/n,(i+1)/n])W.push(C0.x+p[0]+(q[0]-p[0])*w,f(w)+.03,C0.z+p[1]+(q[1]-p[1])*w)}}
 const M4=new T.Matrix4(),bl=new T.InstancedMesh(A.geo.cin_blb,A.mats.prop,N.length);N.forEach((p,i)=>bl.setMatrixAt(i,M4.makeTranslation(...p)));bl.frustumCulled=false;r.add(bl);const wg=new T.BufferGeometry();wg.setAttribute('position',new T.Float32BufferAttribute(W,3));r.add(new T.LineSegments(wg,new T.LineBasicMaterial({color:0x1c1b18})));
 const s1=Ci.sign('霧 港 魚 市',3.4,.62,'#1f4a66','#ffe39a',{e:.8});s1.position.set(C0.x+10.2,3.3,C0.z);s1.rotation.y=-PI/2;r.add(s1);const s2=Ci.sign('換東西',1.7,.44,'#1f4a66','#fff2c8',{e:.7});s2.position.set(C0.x-9.8,2.66,C0.z+2.7);s2.rotation.y=PI;r.add(s2);
 const L=[[-9.5,2.4,2.6,0xffd9a0,26,8],[-3.6,2.8,0,0xffe2b8,40,11],[2.6,2.8,0,0xffe2b8,36,10],[9.4,2.7,0,0xffd6a0,40,10]].map(([x,y,z,c,i,r])=>({x:C0.x+x,y,z:C0.z+z,i,r,c,always:1,core:1,on:true}));G.lamps.push(...L);for(const o of RO){if(isPhone&&o.w)continue;const m=new Man({...o,x:C0.x+o.x,z:C0.z+o.z});MEN.push(m);if(o.w){const h=prop('harpgw' in A.geo?'harpgw':'spearw' in A.geo?'spearw':'pipew');h.position.set(C0.x+o.x+.35,0,C0.z+o.z);h.rotation.x=-PI/2+.06;h.position.y=.02;r.add(h)}}G.navT=0;return{r,c,L}}
function kill(){if(!V)return;for(const l of V.L){const i=G.lamps.indexOf(l);if(i>=0)G.lamps.splice(i,1)}for(const c of V.c)Gd.unsolid(c);V.r.traverse(o=>{if(o.material?.map){o.material.map.dispose();o.material.dispose()}});V.r.removeFromParent();V=null;for(const m of MEN)m.kill();MEN=[];G.navT=0}
export function clear(){kill();G.fmk=false;o0=false;WT=null}
export const says=()=>lines(MEN);
let iM=0;
// 保冰箱：隊友自己背包的期限，由自己往後延（房主的在 fresh.js 算）
function ice(){const S=G.S;if(G.auth||!(S.inv.icebx>0)){iM=S.min;return}const d=S.min-iM;if(d<20)return;iM=S.min;if(d<600)for(const k in S.fzm||{})for(const b of S.fzm[k])b[1]=Math.round(b[1]+d*2/3)}
export function tick(dt){const S=G.S,P=G.P;if(!S||G.title)return;ice();const o=on(),d=far(P.x,P.z),near=o&&inPort(P.x)&&!G.un&&d<100;if(o!==o0){o0=o;if(o&&inPort(P.x))say('碼頭那邊亮起燈，魚市開始了');if(!o){if(G.ui.now()=='fmk')G.ui.close();if(d<60&&V)say('天亮了，魚市收攤')}}
 G.fmk=near;if(near)loop('m_mkt',d<60?.16*(1-d/60):0);if(!near){if(V)kill();return}if(!V)V=build();for(const m of MEN)m.update(dt);
 if(d<24&&!me().f){me().f=1;O.give('ftk',5);setTimeout(()=>{if(G.S===S)say('第一次來魚市。阿海伯塞給你 5 張魚市券')},1200);sfx('coin',.8);S.log.push([S.day,'霧港碼頭南邊，每天凌晨三點半到六點半有魚市。稀有的魚可以拍賣，用魚市券換東西。'])}
 if((nT-=dt)<0&&d<18){nT=rn(7,14);const m=pick(MEN);if(m&&!(m.say?.u>performance.now()))m.say2(pick(m.o.w?['這邊我看著','海面今天很平']:['新鮮的，剛上岸！','秤過才算數','這條眼睛還是亮的','欸，那條是我的']))}
 /* 守夜的人：靠太近的殭屍會被打掉 */if(G.auth&&(gT-=dt)<0){gT=1.1;for(let i=G.mz.length-1;i>=0;i--)if(far(G.mz[i].x,G.mz[i].z)<30&&!G.mz[i].u)G.mz.splice(i,1);const z=G.Z.find(z=>!z.dead&&!z.t.bid&&far(z.x,z.z)<19);if(z){sfx('g_xbow',.6,1,C0.x,C0.z);z.damage(140,z.x-C0.x,z.z-C0.z,1);fx.blood?.(z.x,1.2,z.z,0,0,4)}}}
export const marks=()=>G.S?.flags.pt1&&G.S.day>=1?[[C0.x,C0.z,on()?'魚市（開著）':'清晨魚市']]:[];
export const dbg=()=>({V,MEN,want,goods,me,dy});
