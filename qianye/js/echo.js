// 上一輪的自己：在死掉的地方變成一隻特別的殭屍，穿著當時的裝備、拿著當時的武器。旁邊有一本日記
// 永久模式和多人不會重來，改成「你的影子」：背包掉在原地，手上的武器被影子拿走
import {A,T,prop} from './assets.js';
import {X,fx,puff} from './gfx.js';
import {G,Zombie,rn,pick,clamp,angd,minD,people,lvl,shotSnd} from './actors.js';
import {TN,Gd,W,H as HH,lx} from './town.js';
import * as Ar from './arms.js';
import {ITEMS,WEAPONS,ZT,SKILLS,STORY,wkey,modsOf} from './data.js';
import * as Sr from './search.js';
import {bldAt} from './stream.js';
import {attach,wear,dressGun,bodyGeo,eqCode} from './rig.js';
import * as Lk from './look.js';
import {sfx} from './sfx.js';
import * as Bs from './boss.js';
import * as C from './cars.js';
import * as Hs from './stash.js';
import * as Sw from './sewer.js';
import * as Bm from './base.js';
import * as O from './ops.js';
import * as g from './game.js';
import * as L from './life.js';
import * as Fm from './fam.js';
const PI=Math.PI,F2=v=>+v.toFixed(2);
const al=new Map(),hps={},pos=new Map(),obj=new Map(),look=new Map();let kT=0;
const nid=()=>Date.now().toString(36)+(Math.random()*1296|0).toString(36);
export const placeN=(x,z)=>{if(Sw.isU(z))return Bm.mine(x,z)?'你家的地下室':Hs.where({x,z:Sw.fz(z)})+(Bm.at(x,z)?'的地下室':'底下的下水道');const b=bldAt(x,z);return b?b.own?'你家':b.name+'裡':Hs.where({x,z})};
// 這個世界裡有哪些：一般模式看上幾輪，永久和多人看這一輪留下的影子
export const list=()=>[...(G.net?[]:G.M.past||[]),...(G.S?.sh||[])];
export const active=()=>g.live()?list().filter(p=>!p.dn):[];

// ---- 記下倒下時的樣子
const main=()=>{const S=G.S;return S.weps[S.cur]||S.weps.find(w=>WEAPONS[w.id].t=='gun')||S.weps[0]||null};
const WHYD={z:'牠們太多了。我不該讓自己被圍住。',boss:'那隻大的比我想的還快。下次先看清楚紅圈再動。',gas:'我沒戴面具就走進綠煙裡。',bleed:'我以為血會自己停。繃帶永遠要留三捲。',inf:'被咬之後我拖太久了。血清在醫院和大樓裡。',starve:'櫃子空了好幾天。水和罐頭要先囤，不要最後才想。',crash:'我開太快了。',boom:'我離爆炸太近。',fire:'火燒過來的時候我沒有退路。',echo:'我死在自己的槍下。',rv:'廢車場的人比我狠。'};
// 這段時間做過的事
function did(){const S=G.S,o=[],h=(S.hordes||[]).filter(h=>h.done).length,f=G.B.filter(b=>b.ft).length,b=G.B.length-f,s=Sr.list().length,x=Object.values(S.hs||{}).filter(v=>v&4).length,bs=Bs.DEF.filter(d=>S.flags['bn'+d.id]).map(d=>ZT['b_'+d.id].n);if(h)o.push(`守住了 ${h} 波屍群`);if(s)o.push(`翻過 ${s} 間房子`);if(x)o.push(`找到 ${x} 處藏起來的補給`);if(b>0)o.push(`蓋了 ${b} 個工事和菜圃`);if(f)o.push(`自己做了 ${f} 件家具`);if(bs.length)o.push('打倒過'+bs.join('、'));const fn=Fm.on()?Fm.lives().map(p=>p.n):[];if(fn.length)o.push(`讓${fn.join('、')}住進家裡`);let k=null,m=1;for(const q in SKILLS)if(lvl(q)>m){m=lvl(q);k=q}if(k)o.push(`最拿手的是${SKILLS[k]}，練到 ${m} 級`);const c=S.lc!=null&&C.byId(S.lc),L=c?C.partsOf(c):[];if(L.length)o.push(`${c.own?'皮卡':c.d.b.n}裝了${L.map(k=>ITEMS[k].n).join('、')}`);return o}
function entry(){const S=G.S,P=G.P,w=main(),d0=S.flags.fd??0;const lg=S.log.filter(e=>e[0]>=d0&&!/^紙條|你倒下了|收音機|傳來|全鎮停電|水龍頭/.test(e[1])&&!Object.values(STORY.d).includes(e[1])).slice(-8).map(e=>[e[0],e[1].slice(0,90)]);return{id:nid(),x:F2(P.x),z:F2(P.z),day:S.day,n:S.perm||G.net?(S.falls||0)+1:(G.M.loops||0)+1,eq:Object.values(S.eq).filter(Boolean),lk:Lk.mine(),w:w?w.id+(w.m?'|'+w.m:''):'',gn:Math.min(2,(S.inv.gren||0)+(S.inv.pipeb||0)),why:S.why||'',k:S.kills,km:F2((S.km||0)/1000),lg,did:did(),run:S.seed}}
const KEEP={彈藥:.5,醫療:.5,配件:1,車件:1,投擲:1,書:1,裝備:1};
export function remember(){const S=G.S,M=G.M;if(G.net||!g.live()||S.why=='quit')return;const p=entry();p.it={};for(const w of S.weps){const k=wkey(w);p.it[k]=(p.it[k]||0)+1}for(const k of p.eq)p.it[k]=(p.it[k]||0)+1;for(const k in S.inv){const q=ITEMS[k]?.k_??KEEP[ITEMS[k]?.cat];if(q&&!ITEMS[k].live)p.it[k]=(p.it[k]||0)+Math.ceil(S.inv[k]*q)}for(const k of['core','trophy'])if(S.inv[k])p.it[k]=S.inv[k];
 const c=S.lc!=null&&C.byId(S.lc);if(c&&c.p&&!c.wreck)p.car=[c.m,F2(c.x),F2(c.z),+c.r.toFixed(3),Math.max(12,c.fuel*.5|0),45,1,0,c.ti,0,0,3,c.p];M.past=[...(M.past||[]).filter(q=>!q.dn),p].slice(-3)}
// 改成不重來：剛剛留下的那一筆收回
export function forget(){const M=G.M;if(M.past?.at(-1)?.run===G.S.seed)M.past.pop()}
// 永久模式倒下：回傳要留給影子的武器，剩下的還是掉在原地
export function shadow(easy){const S=G.S;if(!g.live())return null;const p=entry(),w=main();S.flags.fd=S.day;p.sh=1;if(!easy&&w){p.wk=wkey(w);const am=WEAPONS[w.id].ammo;p.am=am&&w.mag?[am,w.mag]:0}else if(easy)p.ez=1;if(G.net&&!G.auth){delete p.lg;G.ev({e:'shd',d:p});return p.wk?w:null}if(G.net){delete p.lg;p.nm='房主';p.ow=G.net.me}add(p);return p.wk?w:null}
export function add(p){const S=G.S;if(!p||typeof p.x!='number'||typeof p.z!='number')return;p.eq=(Array.isArray(p.eq)?p.eq:[]).filter(k=>ITEMS[k]?.slot).slice(0,8);p.w=WEAPONS[String(p.w||'').split('|')[0]]?String(p.w):'';S.sh=S.sh||[];S.sh.push(p);single();const L_=S.sh.filter(q=>!q.dn);if(L_.length>(G.net?10:3))vanish(L_[0])}
// 同一個人最多一隻影子：舊的消失，牠拿的武器掉在原地
const who=p=>!p.nm||p.nm=='房主'?'':p.nm;
function vanish(o){const q=spot(o),z=al.get(o.id);let x=q.x,y=q.z;if(z&&!z.dead){x=z.x;y=z.z;const f=Bs.free(x,y);x=f[0];y=f[1];puff(z.x,1,z.z,{c:0x3a3f48,a:.5,s0:.5,s1:2.4,life:.9});strip(z);z.remove();const i=G.Z.indexOf(z);if(i>=0)G.Z.splice(i,1)}al.delete(o.id);delete hps[o.id];if(o.wk){const it={[o.wk]:1};if(o.am)it[o.am[0]]=o.am[1];g.dropAt(x,y,it).me=1;G.S.log.push([Math.max(0,G.S.day),`${nameOf(o)}不見了，${WEAPONS[o.wk.split(':')[1]]?.n||'武器'}掉在原地。`])}o.dn=1;o.wk=0;o.am=0;clean()}
function single(){const S=G.S,K=new Map();for(const p of S.sh||[]){if(p.dn)continue;const k=who(p);if(K.has(k))vanish(K.get(k));K.set(k,p)}}

// ---- 站的位置：不能在家裡、牆裡、水裡或鎖起來的廠區
function spot(p){let q=pos.get(p.id);if(q)return q;let x=p.x,z=p.z;/* 倒在下水道的，爬上來在人孔旁邊等你 */if(Sw.isU(z)){z=Sw.fz(z);const m=Sw.nearMH(x,z);if(m){x=m.x;z=m.z}}const H=TN.home;const hd=Math.hypot(Math.max(0,H.x0-x,x-H.x1),Math.max(0,H.z0-z,z-H.z1));if(hd<20){const a=Math.atan2(x-H.cx,z-H.cz)||.6,r=Math.hypot(H.x1-H.x0,H.z1-H.z0)/2+24;x=H.cx+Math.sin(a)*r;z=H.cz+Math.cos(a)*r;if(z>H.z1-4&&Math.abs(x-H.cx)<14)x+=18}if(Bs.inPl(x,z)&&!G.S.flags.rgate){x=Bs.PL.gx;z=516}x=lx(x,8);z=clamp(z,8,HH-8);const f=Bs.free(x,z);q={x:f[0],z:f[1]};
 // 日記放在旁邊
 q.bx=q.x+.9;q.bz=q.z+.7;for(const[a,b]of[[.9,.7],[-.9,.7],[.9,-.7],[-.9,-.7],[0,1.1],[0,0]])if(!Gd.blocked(q.x+a,q.z+b)){q.bx=q.x+a;q.bz=q.z+b;break}pos.set(p.id,q);return q}
export const at=p=>spot(p);
export function reset(){al.clear();pos.clear();look.clear();for(const o of obj.values()){o.m?.removeFromParent()}obj.clear();for(const k in hps)delete hps[k];kT=0;if(G.M.past)G.M.past=G.M.past.filter(p=>!(p.dn&&p.run!==G.S.seed&&p.dr!==G.S.seed))}

// ---- 穿上當時的東西
const cls=w=>WEAPONS[w?.split('|')[0]];
function dress(z,q,w,nm,lk){strip(z);lk=Lk.clean(lk);const E=z.ep={k:z.k,mt:1,eqM:[],eqK:null,lk};const eq=Object.fromEntries(q.filter(k=>ITEMS[k]?.slot).map(k=>[ITEMS[k].slot,k]));wear(E,eq);z.k.mesh.geometry=bodyGeo(eq.body,lk);z.nm=nm;const[id,mods]=(w||'').split('|'),d=WEAPONS[id];z.gw=null;if(d&&A.geo[d.m]){if(d.t=='gun'){const m=attach(z.k,'HandR',d.m,-.75+d.g[0],1.315-d.g[1],.03,0,PI,0,1);if(mods)dressGun(m,id,mods);if(m.userData.las)m.userData.las.visible=m.userData.dot.visible=false;E.wm=m}else{const q=Ar.grip(id),s_=d.sc||1;E.wm=id=='shieldw'?attach(z.k,'HandR',d.m,-.6,1.3,.16,0,0,0,1):q[0]?attach(z.k,'HandR',d.m,-.73-q[1]*s_,1.3-q[2]*s_,.05-q[3]*s_,0,0,0,s_):attach(z.k,'HandR',d.m,-.73-q[1]*s_,1.3+q[3]*s_,.05-q[2]*s_,1.57,0,0,s_)}E.wm.userData.m0=E.wm.matrix.clone();z.gw=d}}
// 瞄準時槍口對準前方
const M1=new T.Matrix4(),M2=new T.Matrix4(),V1=new T.Vector3(),V2=new T.Vector3(1,1,1),Q1=new T.Quaternion(),E1=new T.Euler();
function level(z){const m=z.ep?.wm;if(!m||z.gw?.t!='gun')return;const on=z.bT>0&&z.bA?.getClip().name=='Pistol_Idle_Loop'&&!z.dead;if(!on){if(m.userData.lv){m.userData.lv=0;m.matrix.copy(m.userData.m0)}return}m.userData.lv=1;const h=z.k.B.HandR;z.k.root.updateMatrixWorld(true);V1.setFromMatrixPosition(h.matrixWorld);const g_=z.gw.g,s=Math.sin(z.ry),c=Math.cos(z.ry);V1.x-=s*g_[0];V1.z-=c*g_[0];V1.y-=g_[1]-.02;M1.compose(V1,Q1.setFromEuler(E1.set(0,z.ry-PI/2,0)),V2);m.matrix.copy(M2.copy(h.matrixWorld).invert().multiply(M1))}
export function strip(z){const E=z.ep;if(!E)return;for(const m of E.eqM)m.removeFromParent();E.wm?.removeFromParent();z.ep=null;z.nm=null}
G.hooks.unecho=strip;
export const nameOf=p=>p.nm&&p.ow!==G.net?.me?p.nm+'的影子':p.sh||p.nm?'你的影子':'上一輪的你';
// 隊友那邊：房主告訴我牠穿什麼
export function seen(m){look.set(m.i,m)}

// ---- 動作：會用你的槍瞄準、會揮你的武器、會丟你的手榴彈
const SHOT={sg:[1,22,.85,9],ar:[4,7,.36,18],lmg:[6,6,.4,18],smg:[4,6,.36,14],pis:[2,9,.32,15],sr:[1,26,.3,20],xb:[1,20,.3,18],bow:[1,20,.3,18],nail:[5,4,.34,9],fl:[6,5,.6,7],fg:[1,20,.5,16]};
G.hooks.ecai=(z,dt,pd,dx,dz,P)=>{const p=z.ec||{},w=z.gw;z.cT=(z.cT??2)-dt;const df=[1.15,1,.85,1.5][G.S.diff];const see=Gd.los(z.x,z.z,dx/pd,dz/pd,pd,1)>=pd-.6;
 if(!z.woke){if(z.mode<2)return false;z.woke=1;z.cT=1.5;Bs.sp(z,'look',1.2);Bs.sb(z,'an',{i:z.id,an:['Zombie_Idle_Loop',1.2]});return true}
 if(!p.sh&&Bs.ph2(z)){if((z.ec?.gn??9)<2&&z.ec)z.ec.gn=2;return true}const B2=!!z.ph2;
 if(z.S){z.sT_-=dt;if(z.S=='aim'){if(z.sT_>.3)z.ry+=angd(z.ry,z.ca)*(1-Math.exp(-dt*12))}else if(z.S!='shot')z.ry+=angd(z.ry,Math.atan2(dx,dz))*(1-Math.exp(-dt*5));
  if(z.sT_<=0){if(z.S=='aim'){const q=SHOT[w?.cl]||SHOT.pis;z.ry=z.ca;Bs.sb(z,'shot',{i:z.id,x:F2(z.x),z:F2(z.z),a:F2(z.ca),len:F2(z.cl_),n:q[0],d:q[1],r:q[2],w:p.w});Bs.sp(z,'shot',.25+q[0]*.1);z.weak=1;return true}if(B2&&z.S=='shot'&&!z.ag&&!P.dead&&see&&pd<16){/* 第二階段：馬上再瞄一次 */z.ag=1;z.weak=0;const q=SHOT[w?.cl]||SHOT.pis,a=z.ca=Math.atan2(dx+(P.vx||0)*.3,dz+(P.vz||0)*.3),len=Math.min(q[3],Gd.los(z.x,z.z,Math.sin(a),Math.cos(a),q[3],1));z.cl_=len;Bs.sp(z,'aim',.55);Bs.sb(z,'line',{x:F2(z.x),z:F2(z.z),r:q[2],len:F2(len),a:F2(a),t:.55,i:z.id,an:['Pistol_Idle_Loop',1.2]});return true}z.ag=0;z.S=null;z.weak=0;z.bT=0}return true}
 if(z.mode<2||P.dead||z.sn>0||z.cT>0)return false;const a=Math.atan2(dx,dz);
 if(p.gn>0&&pd>5&&pd<14&&see&&Math.random()<.4){p.gn--;z.cT=rn(3.4,4.6)*df;Bs.sp(z,'cast',1);Bs.sb(z,'throw',{i:z.id,x0:F2(z.x),z0:F2(z.z),y0:1.7,x:F2(P.x+(P.vx||0)*.5),z:F2(P.z+(P.vz||0)*.5),r:2.8,t:1.25,d:24,m:'gren',s:1.3,h:2.4,an:['OverhandThrow',.9]});if(B2)Bs.sb(z,'throw',{x0:F2(z.x),z0:F2(z.z),y0:1.7,x:F2(P.x+rn(-3,3)),z:F2(P.z+rn(-3,3)),r:2.4,t:1.5,d:14,m:'molo',s:1.2,h:2.8,fire:1});return true}
 if(w?.t=='gun'&&pd>2.4&&pd<16&&see){const q=SHOT[w.cl]||SHOT.pis;z.cT=rn(2.6,4.2)*df;/* 有時會抓你移動的方向提前瞄 */const ld=rn(0,.85),a=z.ca=Math.atan2(dx+(P.vx||0)*ld,dz+(P.vz||0)*ld),len=Math.min(q[3],Gd.los(z.x,z.z,Math.sin(a),Math.cos(a),q[3],1));z.cl_=len;Bs.sp(z,'aim',.88);Bs.sb(z,'line',{x:F2(z.x),z:F2(z.z),r:q[2],len:F2(len),a:F2(a),t:.88,i:z.id,an:['Pistol_Idle_Loop',1.6]});return true}
 if(w?.t!='gun'&&pd>=4&&pd<9.5&&see){/* 沒有槍就跳過來 */z.cT=rn(2.8,4.2)*df;let x=P.x+(P.vx||0)*.35,y=P.z+(P.vz||0)*.35;if(Gd.blocked(x,y)){x=P.x;y=P.z}z.ry=a;Bs.sp(z,'cast',1.25);Bs.sb(z,'jump',{i:z.id,x0:F2(z.x),z0:F2(z.z),x:F2(x),z:F2(y),r:1.7,t:.74,d:w?16:13,h:1.6,an:['NinjaJump_Start',.74]});return true}
 if(pd<4.4){z.cT=rn(2.2,3.4)*df;Bs.sp(z,'cast',.95);Bs.sb(z,'slam',{i:z.id,x:F2(z.x+dx/pd*Math.min(1.5,pd)),z:F2(z.z+dz/pd*Math.min(1.5,pd)),r:1.75,t:.65,d:w&&w.t!='gun'?20:14,an:[w&&w.t!='gun'?'Sword_Attack':'Punch_Cross',.95]});if(B2)Bs.wv(z,.7,7,11);return true}
 return false};
// 開槍：每個人只算自己有沒有站在紅線上
export function shot(m){const w=cls(m.w)||WEAPONS.pistol,s=Math.sin(m.a),c=Math.cos(m.a);for(let i=0;i<m.n;i++)Bs.later(i*.11,()=>{if(w.fl)return Ar.spray({x:m.x,z:m.z,ry:m.a},w,false,5);if(!w.qt)fx.muzzle(m.x+s*.9,1.4+(m.y||0),m.z+c*.9,s,c,1);shotSnd(w,rn(.92,1.02),.9,m.x,m.z);const u=rn(-.05,.05);fx.tracer(m.x+s,1.4+(m.y||0),m.z+c,m.x+Math.sin(m.a+u)*m.len,1.2,m.z+Math.cos(m.a+u)*m.len);const P=G.P;if(P.dead)return;const dx=P.x-m.x,dz=P.z-m.z,f=dx*s+dz*c,l=Math.abs(dx*c-dz*s);if(f<0||f>m.len+.5||l>m.r+(P.car?1:.3))return;if(P.car){P.car.hp=Math.max(1,P.car.hp-m.d*.3);sfx('metal3',.6,1,P.x,P.z);return}let a=0;for(const k in G.S.eq)if(G.S.eq[k])a+=ITEMS[G.S.eq[k]].arm||0;P.inv=0;P.hurt(m.d*[.8,1,1.2,.5][G.S.diff]*(1-Math.min(.6,a*.65)),m.x,m.z,m.s||'echo');if(i==0&&Math.random()<(m.s?.13:.22))g.wound('cut')})}

// ---- 倒下
G.hooks.eckill=z=>{const S=G.S,p=z.ec;if(!p)return;al.delete(p.id);delete hps[p.id];const it=p.sh?{}:{...p.it};if(p.wk)it[p.wk]=1;if(p.am)it[p.am[0]]=(it[p.am[0]]||0)+p.am[1];if(p.sh&&!p.wk)Object.assign(it,O.roll('corpse','ec'+p.id,2));if(p.sh)it.tag=1;const q=Bs.free(z.x,z.z);if(Object.keys(it).length)g.dropAt(q[0],q[1],it);p.dn=1;p.dr=S.seed;const pt=p.sh?1:4;G.M.pts+=pt;g.saveMeta();sfx('win',.7);const ws=p.w&&(p.wk||!p.sh)?WEAPONS[p.w.split('|')[0]].n:'';g.ui_.banner(p.sh?nameOf(p)+'倒下了':'你放下了上一輪的自己',ws?`${ws}掉在地上。記憶 +${pt}`:`記憶 +${pt}`,false);S.mood=Math.min(100,S.mood+(p.sh?8:18));S.log.push([S.day,p.sh?`打倒了${nameOf(p)}。`:'遇見了上一輪的自己，讓他好好休息了。']);if(G.net)G.ev({e:'bx',k:'ecd',nm:p.nm,ow:p.ow,w:ws});clean();g.save()};
function clean(){const S=G.S;if(S.sh)S.sh=S.sh.filter(p=>!(p.dn&&(p.rd||!p.lg)));if(G.M.past)G.M.past=G.M.past.filter(p=>!(p.dn&&p.rd))}

// ---- 日記
export const title=p=>p.sh?`第 ${p.n} 次倒下`:`第 ${p.n} 輪`;
export function pages(p){const o=[];o.push(p.sh?`這是我第 ${p.n} 次倒下。那天是第 ${p.day} 天，在${p.pl||'路邊'}。`:`這是第 ${p.n} 輪。我撐到第 ${p.day} 天，最後倒在${p.pl||'路邊'}。`);if(p.did?.length)o.push('這段時間我'+p.did.join('，')+'。');for(const[d,t]of p.lg||[])o.push(`<b>第 ${Math.max(0,d)} 天</b>　${t}`);const w=p.w&&WEAPONS[p.w.split('|')[0]].n,md=p.w?modsOf({m:p.w.split('|')[1]||''}).map(k=>ITEMS[k].n).join('、'):'';o.push(`殺了 ${p.k} 隻，開了 ${p.km} 公里。${w?`手上一直是那把${w}${md?`，裝了${md}`:''}。`:'到最後手上什麼都沒有。'}`);if(p.car)o.push('車停在附近。改了那麼多，丟在那裡好可惜。');o.push(WHYD[p.why]||'我把看到的都寫下來了。');o.push(p.sh?'撿到這本的話，表示我又站起來了。':'如果你是下一個我，槍給你。別再走一樣的路。');return o}
function read(p){const M=G.M;p.rd=1;const q=spot(p);p.pl=p.pl||placeN(p.x,p.z);M.dia=[...(M.dia||[]),{t:title(p),d:p.day,x:pages(p)}].slice(-12);const pt=p.sh?1:3;M.pts+=pt;G.S.mood=Math.min(100,G.S.mood+6);const o=obj.get(p.id);if(o){o.m.removeFromParent();obj.delete(p.id)}clean();g.saveMeta();sfx('page',.8);g.ui_.story(title(p)+'的日記',M.dia.at(-1).x.join('<br><br>')+`<br><br><i>記憶 +${pt}。之後可以在「任務」的「日記」再看。</i>`)}
export function acts(add_){if(G.net||!g.live())return;const P=G.P;for(const p of list()){if(p.rd||!p.lg)continue;const q=spot(p),d=Math.hypot(P.x-q.bx,P.z-q.bz);if(d<1.5)add_(d*.5,q.bx,q.bz,.2,()=>({x:q.bx,z:q.bz,y:.5,n:p.sh?'沾血的日記':'你的字跡',acts:[{n:'讀日記',do:()=>read(p),off:null}]}))}}

// ---- 每一格
export function tick(dt){const S=G.S,P=G.P;
 for(const z of G.Z)if(z.t.bid=='echo'&&z.ep)level(z);
 for(const z of G.Z)if(z.t.bid=='echo'&&z.net&&!z.ep){const m=look.get(z.id);if(m)dress(z,String(m.q||'').split('.'),m.w,nameOf(m),m.lk)}
 kT-=dt;if(kT>0||!g.live())return;kT=.7;
 // 日記：走近才放
 if(!G.net)for(const p of list()){const q=spot(p);p.pl=p.pl||placeN(p.x,p.z);const d=Math.hypot(P.x-q.bx,P.z-q.bz),v=!p.rd&&p.lg&&d<46;let o=obj.get(p.id);if(v&&!o){const m=new T.Group(),b=prop('bookopen');const bz=A.size.bookopen;b.scale.setScalar(.42/Math.max(bz[0],bz[2]));b.rotation.set(-PI/2,0,.6);b.position.y=.05;const c=prop('lantern'),lz=A.size.lantern;c.scale.setScalar(.36/lz[1]);c.position.set(.42,0,.12);m.add(c);m.add(b);m.position.set(q.bx,bldAt(q.bx,q.bz)?.05:G.gy(q.bx,q.bz),q.bz);X.scene.add(m);const l={x:q.bx+.3,y:.5,z:q.bz,i:7,r:4.5,c:0xffa850,always:1,flick:1,core:1};G.lamps.push(l);obj.set(p.id,{m,l})}else if(!v&&o){o.m.removeFromParent();const i=G.lamps.indexOf(o.l);if(i>=0)G.lamps.splice(i,1);obj.delete(p.id)}}
 if(!G.auth)return;if(G.S.sh?.length>1)single();
 // 上一輪改過的車還停在那裡
 if(!G.net)for(const p of G.M.past||[])if(p.car&&!p.cs){p.cs=1;const c=p.car,q=C.room(c[0],c[1],c[2],c[3]);if(q){const a=[...c];a[1]=F2(q[0]);a[2]=F2(q[1]);S.cars['te'+p.id]=a;C.applyCar('te'+p.id,a)}g.saveMeta()}
 for(const p of active()){const q=spot(p);let z=al.get(p.id);if(z&&(z.dead||!G.Z.includes(z))){if(!z.dead)hps[p.id]=z.hp/z.max;al.delete(p.id);z=null}
  if(z){if(G.net&&(z.lkT=(z.lkT||0)-.7)<0){z.lkT=3;G.ev({e:'bx',k:'ec',i:z.id,q:p.eq.join('.'),w:p.w,nm:p.nm,ow:p.ow,lk:p.lk||''})}if(minD(z.x,z.z)>64){hps[p.id]=Math.min(1,z.hp/z.max+.15);strip(z);z.remove();G.Z.splice(G.Z.indexOf(z),1);al.delete(p.id)}else if(z.mode<2){if(z.hp<z.max&&minD(z.x,z.z)>16)z.hp=Math.min(z.max,z.hp+z.max*.02);/* 平常只在倒下的地方附近走動 */if(Math.hypot(z.x-q.x,z.z-q.z)>7)z.wake(q.x,q.z,6)}continue}
  if(minD(q.x,q.z)>44)continue;const dy=Math.min(20,p.day||1),df=[.8,1,1.2,.55][S.diff];z=Zombie.get('echo',q.x,q.z,{s:1.03,hp:1.3*(p.sh?190+9*dy:300+22*dy)*df});if(hps[p.id])z.hp=z.max*hps[p.id];let ar=0;for(const k of p.eq)ar+=ITEMS[k].arm||0;z.arm=Math.min(.42,ar*.6);z.ec=p;z.cT=2;z.brk_=0;z.sm=0;dress(z,p.eq,p.w,nameOf(p),p.lk);al.set(p.id,z);G.Z.push(z);if(G.net)G.ev({e:'bx',k:'ec',i:z.id,q:p.eq.join('.'),w:p.w,nm:p.nm,ow:p.ow,lk:p.lk||''});
  if(!S.flags['ec'+p.id]){S.flags['ec'+p.id]=1;g.wsay(p.nm?'前面有個影子，穿著我們的衣服':p.sh?'前面有個人影，穿著你的衣服':'前面有個人影。那件衣服……是你的',1);sfx('z2',.5,.7,q.x,q.z)}}}
export const tip=z=>z.gw?.t=='gun'?'牠會用你的槍。看到紅線就往旁邊閃，開完槍那一下最好打':'牠會揮你的武器。看到紅圈就退開，揮空那一下最好打';
