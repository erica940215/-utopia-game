// 隨機事件。排程只在單人或房主這邊跑；地圖上留下來的東西（空投箱、求救的人……）記在 S.mk，會存檔也會同步給隊友
import {T,prop,character} from './assets.js';
import {X,fx,puff,isPhone,seen} from './gfx.js';
import {G,rn,pick,clamp,minD,people,blast,burn,gain,late} from './actors.js';
import {TN,Gd,W,H,onRoad} from './town.js';
import {bldAt} from './stream.js';
import * as O from './ops.js';
import * as C from './cars.js';
import * as L from './life.js';
import * as Mood from './mood.js';
import {dirT} from './stash.js';
import * as g from './game.js';
import {ITEMS} from './data.js';
import * as Fm from './fam.js';
import * as Fk from './folk.js';
import * as Dg from './dog.js';
import * as Ct from './cast.js';
import * as Sw from './sewer.js';
import {sfx,ear} from './sfx.js';
const ri=(a,b)=>Math.floor(rn(a,b+1)),ss=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
const D8=['南邊','東南邊','東邊','東北邊','北邊','西北邊','西邊','西南邊'],dir=(x,z)=>D8[Math.round(Math.atan2(x-G.P.x,z-G.P.z)/(Math.PI/4)+8)%8];
export const MK={drop:{n:'空投補給',c:'#d8452c',cap:140,t:'撬開箱子'},cache:{n:'藏起來的補給',c:'#d9902a',cap:80,t:'打開箱子'},heli:{n:'墜機殘骸',c:'#8a4a2a',cap:140,t:'搜索殘骸'},surv:{n:'求救的人',c:'#2f8f6a'},hide:{n:'躲起來的人',c:'#2f8f6a'},dog:{n:'流浪狗',c:'#a8642c'},trap:{n:'可疑的箱子',c:'#8a2a22',cap:120,t:'打開箱子'},camp:{n:'沒有人的帳篷',c:'#6a6a4a',cap:90,t:'翻找帳篷'},cast:{n:'廣播說的地方',c:'#c98a1c'}};
// 還不該讓玩家知道的標記；廣播說的地方在走近之前不會說破
export const sec=m=>m.bc?!m.kn:m.k=='cache'||m.k=='trap'||(m.k=='hide'||m.k=='dog')&&!m.kn,mkOf=m=>m.bc&&!m.sn?MK.cast:MK[m.k];
const PW1=['電來了。冰箱又開始嗡嗡響。','電來了，趁現在煮飯、加油。','路燈一盞一盞亮起來，電來了。'],PW0=['又停電了。','燈閃了兩下，又停電了。','停電了。冰箱的東西要快點吃。'];
export function init(S){if(!Array.isArray(S.mk))S.mk=[];for(const m of S.mk)m.air=0;for(const k of['fogS','fogE','stE','gridB'])S[k]=S[k]||0;S.evh=S.evh||[]}
const HEL=new Map();let V=new Map(),AIR=[],CF=[],HC=null,bT=6,hT=0;
export function clear(){HEL.clear();V=new Map();AIR=[];CF=[];HC=null;G.flkT=0}
// 濃霧 0～1
export const fog=()=>{const S=G.S;return S?.fogE>S?.min?ss(0,22,S.min-S.fogS)*ss(0,30,S.fogE-S.min):0};
export const storm=()=>G.S?.stE>G.S?.min;
export const sale=()=>G.S?.phase=='prep'&&G.S.flags.sale>G.S.min?.7:1;

// ---- 找一塊空地
const pt=()=>{const L_=people(),p=pick(L_.some(p=>p.x<W)?L_.filter(p=>p.x<W):L_);return Sw.isU(p.z)?{x:p.x,z:Sw.fz(p.z)}:p};
function open(r0,r1,rad){for(let k=0;k<70;k++){const q=pt(),p=L.spot(q.x,q.z,r0,r1,true);if(!p)continue;const[x,z]=p;if(x<14||z<14||x>W-14||z>H-14||minD(x,z)<r0-6)continue;let ok=1;for(let i=0;i<12&&ok;i++){const a=i*.5236,r=i%2?rad:rad*.55;if(Gd.blocked(x+Math.sin(a)*r,z+Math.cos(a)*r)||bldAt(x+Math.sin(a)*r,z+Math.cos(a)*r))ok=0}if(ok)return[+x.toFixed(2),+z.toFixed(2)]}return null}
export function mark(k,x,z,o={}){const S=G.S,m={id:S.bid++,k,x,z,t:Math.round(S.min),...o};S.mk.push(m);return m}
function loot(m,L_,k=1){const c=G.S.cont['m'+m.id]={};for(const[tb,q]of L_){const r=O.roll(tb,'ev'+m.id+tb+G.S.seed,k*(q||1));for(const i in r)c[i]=(c[i]||0)+r[i]}return c}
const add=(c,o)=>{for(const k in o)c[k]=(c[k]||0)+o[k]};
export const zs=(x,z,n,ty,r=6,tm=160)=>{for(let i=0;i<n;i++){const p=L.spot(x,z,r*.5,r*1.6,true)||[x+rn(-r,r),z+rn(-r,r)];G.mz.push({x:p[0],z:p[1],t:pick(ty),tx:x+rn(-2,2),tz:z+rn(-2,2),tm})}};
const log=t=>{const S=G.S;S.log.push([Math.max(0,S.day),t]);if(S.log.length>90)S.log.splice(1,1)};
const fire=m=>{if(G.net)G.ev({e:'ev',...m});recv(m)};
const lock=()=>[1.2,1,.85,1.4][G.S.diff];

// ---- 各種事件。回傳 false 表示這次不成立，換別的
const E={
 air(){const p=open(38,72,2.2);if(!p)return false;const q=people().sort((a,b)=>Math.hypot(a.x-p[0],a.z-p[1])-Math.hypot(b.x-p[0],b.z-p[1]))[0];const m=mark('drop',p[0],p[1],{air:1,sm:G.S.min+210});const c=loot(m,[['army',1],['ward',.8],[pick(['armory','kitchen','ammo','tools']),.8]],lock());add(c,{water:2,mre:2});if(Math.random()<.3)add(c,{serum:1});fire({k:'air',i:m.id,x:p[0],z:p[1],px:q.x,pz:q.z});g.wban('運輸機飛過','降落傘掛著一箱補給，紅煙會標出位置');log(`運輸機在${zone(p[0],p[1])}附近投下一箱補給。`)},
 alarm(){const c=near(24,46,c=>!c.wreck&&!c.own&&!c.siren);if(!c)return false;fire({k:'alarm',i:c.id})},
 surv(quiet){const c=near(32,78,c=>(c.wreck||c.hp<=0)&&c.h<2.6)||near(32,78,c=>!c.own&&c.key!=2&&c.h<2.4);if(!c)return false;if(c.hp>0){c.hp=0;c.alarm=false;C.saveCar(c)}const m=mark('surv',+c.x.toFixed(2),+c.z.toFixed(2),{y:+(c.h*.98).toFixed(2),d:G.S.min+260,...(Fm.on()&&!Fm.full()?(f=>({f,v:f.v}))(Fm.make()):{v:pick(['npc1','npc2','npc3','npc4'])}),r:+rn(0,6.28).toFixed(2),ci:c.id});zs(c.x,c.z,Math.round(ri(4,6)*[.7,1,1.3,.45][G.S.diff]+late()*.3),['walker','walker','walker','runner'],4,240);if(quiet)return m;fire({k:'help',i:m.id});g.wsay('有人在喊救命，被困在'+zone(c.x,c.z)+'附近的車頂上');log(`有人被殭屍困在${zone(c.x,c.z)}附近的車頂上求救。`)},
 herd(){const q=pt();if(q.x>W)return false;const a=rn(0,6.283),s=pick([-1,1])*rn(13,20),sx=Math.sin(a),cz=Math.cos(a),x0=clamp(q.x-sx*58+cz*s,6,W-6),z0=clamp(q.z-cz*58-sx*s,6,H-6),x1=clamp(q.x+sx*95+cz*s,6,W-6),z1=clamp(q.z+cz*95-sx*s,6,H-6);if(Math.hypot(x0-q.x,z0-q.z)<34)return false;const n=Math.min(isPhone?18:26,Math.round((11+late()*1.2)*[.7,1,1.25,.45][G.S.diff]));for(let i=0;i<n;i++)G.mz.push({x:clamp(x0+rn(-7,7),3,W-3),z:clamp(z0+rn(-7,7),3,H-3),t:Math.random()<.08?'runner':'walker',tx:x1+rn(-5,5),tz:z1+rn(-5,5),tm:260});fire({k:'herd',x:x0,z:z0});g.wsay(`一大群殭屍從${D8[Math.round(Math.atan2(x0-q.x,z0-q.z)/(Math.PI/4)+8)%8]}走過來。牠們只是路過，別出聲`,1)},
 storm(){const S=G.S;if(storm()||S.rain)return false;S.stE=S.min+rn(130,230);S.rain=1;fire({k:'bolt'});g.wban('雷雨','雨聲會蓋掉你的腳步和開門聲');log('下起雷雨。雨聲很大，牠們比較聽不見。')},
 fog(){const S=G.S;if(fog()>0||storm())return false;S.fogS=S.min;S.fogE=S.min+rn(150,250);g.wban('起霧了','你看不遠，牠們也一樣')},
 fire(){const c=near(24,48,c=>!c.wreck&&!c.own&&c.key!=2&&c.hp>0&&!bldAt(c.x,c.z));if(!c)return false;fire({k:'fire',i:c.id});g.wsay(`${dir(c.x,c.z)}有輛車燒起來了，離它遠一點！`,1)},
 radio(){const p=open(60,150,1.2);if(!p)return false;const m=mark('cache',p[0],p[1],{r:+rn(0,6.28).toFixed(2)});add(loot(m,[[pick(['ward','kitchen']),1],[pick(['armory','tools','army']),.8]],lock()),{can:2,bandage:1});fire({k:'radio'});g.wsay(`收音機：「……我在${zone(p[0],p[1])}附近埋了一箱東西，我回不去了，給你們吧……」`);log(`收音機裡有人說，他在${zone(p[0],p[1])}附近藏了一箱補給。${dirT({x:p[0],z:p[1]})}，土堆上插著木條。`)},
 power(){const S=G.S;if(g.gridOn())return false;S.gridB=S.min+rn(80,140);fire({k:'power',on:1});g.wban('電來了','全鎮的燈突然亮起，不知道能撐多久');log('停電的小鎮突然恢復供電一下子。')},
 crash(){const S=G.S;if(S.flags.hcr)return false;const p=open(52,95,4.2);if(!p)return false;S.flags.hcr=1;const m=mark('heli',p[0],p[1],{air:1,sm:S.min+900,r:+rn(0,6.28).toFixed(2)});add(loot(m,[['army',1.4],['armory',1],['ward',.7]],lock()),{antib:1,a556:30});zs(p[0],p[1],Math.round(ri(5,7)*[.7,1,1.3,.45][S.diff]),['armor','walker','armor','runner'],7,60);fire({k:'crash',i:m.id,x:p[0],z:p[1]});g.wban('直升機失控了',`它拖著黑煙往${zone(p[0],p[1])}墜落`,true);log(`一架軍用直升機墜毀在${zone(p[0],p[1])}附近。上面應該還有軍方物資。`)},
 // 災變前
 police(){if(!C.aiCar('police',19))return false;g.wsay(pick(['一輛警車鳴著笛衝過去。','警笛聲從醫院方向傳來。']))},
 conv(){const map={};let n=0;for(let i=0;i<3;i++)if(C.aiCar(i==1?'truck':'trucka',9.5,{cv:map,lag:i}))n++;if(!n)return false;g.wsay('軍方車隊開進鎮上。沒有人說是為了什麼。')},
 flick(){fire({k:'flick'})},
 sale(){const S=G.S;if(S.flags.sale)return false;S.flags.sale=Math.round(S.min)+100;sfx('ok2',.7);const h=S.flags.sale%1440;g.wban('限時特賣',`全鎮商店打七折，到 ${h/60|0}:${String(h%60).padStart(2,'0')} 為止`)},
 fall(){fire({k:'fall'});const S=G.S;setTimeout(()=>{if(G.S===S&&S.phase=='prep'&&!G.title&&C.aiCar('ambul',14))g.say('救護車來了。這是今天的第幾輛？')},9000)}};
// 權重：和天數、時間有關
const wt=()=>{const S=G.S,h=(S.min%1440)/60,day=h>6.5&&h<18.5;return S.phase=='prep'?{police:2,conv:h>12?2:.8,flick:h>14?2.4:.8,sale:S.flags.sale?0:h<17?2:0,fall:h>11?2.2:.7}:{air:day?3:.4,alarm:1.8,surv:day?3:1,herd:2.2,storm:1.8,fog:h>3&&h<8?4:.6,fire:1.5,power:0,crash:S.day>=4&&h>7&&h<21?2.4:0}};
const last=S=>S.evh.slice(-2);
// 泥土或草地上的空位：帳篷和埋東西用
export const soil=(a,b,r)=>{let q=null;for(let i=0;i<24;i++){const p=open(a,b,r);if(!p)break;q=q||p;if([[0,0],[r,0],[-r,0],[0,r],[0,-r]].every(([u,v])=>!onRoad(p[0]+u,p[1]+v)&&!G.hooks.paved?.(p[0]+u,p[1]+v)))return p}return q};
export const E_=E,open_=open,fire_=m=>fire(m),loot_=(m,L,k=1,x)=>add(loot(m,L,lock()*k),x||{}),buried=(a,b)=>{const p=soil(a,b,1.2);if(!p)return null;const m=mark('cache',p[0],p[1],{r:+rn(0,6.28).toFixed(2)});add(loot(m,[[pick(['ward','kitchen']),1],[pick(['armory','tools','army']),.8]],lock()),{can:2,bandage:1});return m};
function roll(){const S=G.S,w=wt();for(const k of last(S))w[k]=0;const act=S.mk.filter(m=>!m.o);if(act.filter(m=>m.k=='drop').length>1)w.air=0;if(act.some(m=>m.k=='surv'))w.surv=0;if(act.filter(m=>m.k=='cache').length>1)w.radio=0;if(S.phase!='prep'&&!S.flags.ev1){S.flags.ev1=1;if(run('air'))return}
 for(let t=0;t<5;t++){let tot=0;for(const k in w)tot+=w[k];if(tot<=0)return;let r=Math.random()*tot;for(const k in w){r-=w[k];if(r<=0&&w[k]>0){if(run(k))return;w[k]=0;break}}}}
export function run(k){const S=G.S;if(E[k]()===false)return false;S.evh.push(k);if(S.evh.length>4)S.evh.shift();return true}
const next=()=>{const S=G.S;S.evn=S.min+(S.phase=='prep'?rn(70,120):rn(170,320))};
const near=(r0,r1,ok)=>{const L_=G.cars.filter(c=>{if(c.ai||c===G.drv||c===G.ride||G.mates.some(m=>m.car===c)||c.rem||Math.hypot(c.vx||0,c.vz||0)>.2||!ok(c))return false;const d=minD(c.x,c.z);return d>r0&&d<r1});return L_.length?pick(L_):null};
export function zone(x,z){let b=null,m=1e9;for(const q of TN.zones){const d=Math.hypot(q.x-x,q.z-z);if(d<m){m=d;b=q}}return b?b.k=='home'?'你家':b.n:'鎮上'}

// ---- 兩邊都會執行的畫面與聲音
export function recv(m){const S=G.S,P=G.P;if(!S||!P)return;
 if(m.k=='air'){const a=Math.atan2(m.x-m.px,m.z-m.pz);AIR.push({i:m.i,x:m.x,z:m.z,sx:Math.sin(a),cz:Math.cos(a),a,d:-78,t:0});sfx('plane',.95)}
 else if(m.k=='alarm'){const c=C.byId(m.i);if(c){c.alarm=false;c.siren=26;G.say(`${dir(c.x,c.z)}有車子的警報響了，附近的殭屍都會過去`,1)}}
 else if(m.k=='help')sfx('help',.8);
 else if(m.k=='herd'){sfx('z2',.5,.75);setTimeout(()=>sfx('z3',.45,.7),700)}
 else if(m.k=='bolt')strike(.5);
 else if(m.k=='ls'){strike(0);fx.spark(m.x,.4,m.z,16,0xbfd8ff);fx.boom(m.x,m.z,1.4)}
 else if(m.k=='fire'){const c=C.byId(m.i);if(c)CF.push({c,t:11})}
 else if(m.k=='radio')sfx('radio',.9);
 else if(m.k=='trap'){sfx('alarm',1,1,m.x,m.z);sfx('siren',.45,1.3);X.shake=Math.max(X.shake,.15)}
 else if(m.k=='power'){G.ltT=0;sfx(m.on?'zap':'metal1',.6,m.on?.7:.5);if(m.on)G.flkT=1.6}
 else if(m.k=='crash'){const a=rn(0,6.28);HC={i:m.i,x:m.x,z:m.z,a,t:0};sfx('drone',.8,.6)}
 else if(m.k=='flick'){G.flkT=2.6;sfx('zap',.35,.6);G.say('所有的燈同時閃了幾下。')}
 else if(m.k=='fall'){const n=(G.npc||[]).filter(n=>!n.st&&!n.dn).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0];if(n&&Math.hypot(n.x-P.x,n.z-P.z)<34){n.faint();setTimeout(()=>G.S===S&&G.say('「有人昏倒了！快叫救護車！」',1),1500)}else G.say('遠處有人大喊：「快叫救護車！」')}
 else if(m.k=='mk'&&G.auth){const q=S.mk.find(q=>q.id===m.i);if(q)Object.assign(q,m.d)}
 else if(m.k=='cache'&&G.auth)cacheAt(m.x,m.z)}
function strike(k){Mood.bolt();const d=k?rn(.3,2.4):.08;setTimeout(()=>sfx(d<1?'thunder1':'thunder2',k?rn(.55,.95)*(1-d*.12):1,rn(.85,1.1)),d*1000)}

// ---- 地圖上的東西
function build(m){const e={m,g:new T.Group(),k:m.k,t:0};const add=(n,x=0,y=0,z=0,r=0,s=1)=>{const q=prop(n);q.position.set(x,y,z);q.rotation.y=r;q.scale.setScalar(s);e.g.add(q);return q};e.g.position.set(m.x,.02,m.z);
 if(m.k=='drop'){add('drpbox',0,0,0,m.id*1.3);const c=add('chutef',1.7,0,-1.3,m.id,1);e.c=Gd.solid(m.x,m.z,.62,.5,{})}
 else if(m.k=='cache'){add('mapbox',0,0,0,m.r||0);e.c=Gd.solid(m.x,m.z,.36,.3,{})}
 else if(m.k=='heli'){const h=add('heli',0,-.12,0,m.r||0);h.rotation.z=.22;h.rotation.x=.08;const ro=add('rotor',1.6,.12,1.9,1.1);ro.rotation.z=.06;add('drpbox',-1.9,0,2.3,.6);e.c=Gd.solid(m.x,m.z,1.35,1.35,{see:1});e.l={x:m.x,y:1.2,z:m.z,i:26,r:11,c:0xff8a3a,always:1,flick:1,core:1}}
 else if(m.k=='trap'){add('drpbox',0,0,0,m.r||0);add('u_radio',.05,.62,0,(m.r||0)+.4);add('u_speak',.95,0,.35,m.r+.8);for(const[a,b,c]of[[1.9,.8,.4],[-1.6,1.7,2.2],[.4,-2.2,4]])add(a>0?'dead1':'dead2',a,.0,b,c);e.c=Gd.solid(m.x,m.z,.62,.5,{});e.l={x:m.x,y:1.1,z:m.z,i:9,r:6,c:0xff4a2a,always:1,flick:1,core:1}}
 else if(m.k=='camp'){add('tent',0,0,0,m.r||0);add('bonfire',2.1,0,.6,1);add('pack',1.2,0,-.9,2);e.c=Gd.solid(m.x,m.z,.9,.9,{see:1})}
 else if(m.k=='dog'){e.h=Dg.build(m);e.g.visible=false}
 else{const k=e.ch=character(m.f?.v||m.v||'npc1');if(m.f)e.lk=Fk.dressUp(k,m.f);e.go=(n,t)=>go(e,n,t);e.g.add(k.root);k.root.rotation.y=m.r||0;e.g.position.y=m.y||1.4;go(e,'Idle_Talking_Loop')}
 X.scene.add(e.g);return e}
function go(e,n,ts=1){if(e.n===n)return;e.n=n;const a=e.ch.act(n);a.reset().play();a.timeScale=ts;if(e.a)e.a.crossFadeTo(a,.2,false);e.a=a}
function rm(e){e.g.removeFromParent();e.h?.kill?.();e.lk?.off();if(e.c)Gd.unsolid(e.c);lampOff(e);e.ch?.mesh.skeleton.dispose()}
const lampOff=e=>{if(!e.on)return;e.on=0;const i=G.lamps.indexOf(e.l);if(i>=0)G.lamps.splice(i,1)};
const smoke=(x,z,dt,c,k=1)=>{if(Math.random()<dt*9*k)puff(x+rn(-.15,.15),.9,z+rn(-.15,.15),{vy:rn(1.6,2.8),vx:rn(.1,.7),vz:rn(-.3,.2),c,a:.3,s0:.35,s1:rn(2.2,3.4),life:rn(2.4,3.6),drag:.25})};
export function done(m){return m.o||m.k!='surv'&&m.k!='hide'&&m.k!='dog'&&G.S.cont['m'+m.id]&&!Object.keys(G.S.cont['m'+m.id]).length}
function marks(dt){const S=G.S,P=G.P,ids=new Set();for(const m of S.mk){if(m.air)continue;ids.add(m.id);const d=Math.hypot(m.x-P.x,m.z-P.z);let e=V.get(m.id);if(!e){if(d>95)continue;V.set(m.id,e=build(m))}e.m=m;e.t+=dt;e.g.visible=d<(isPhone?62:80);if(d>70)continue;
  if(m.sm>S.min){if(m.k=='drop')smoke(m.x+.9,m.z+.6,dt,0x8a2a22);else{smoke(m.x,m.z,dt,0x2a2724,.9);if(Math.random()<dt*9)fx.fire(m.x+rn(-.9,.9),m.z+rn(-.9,.9),.9)}if(e.l&&!e.on){e.on=1;G.lamps.push(e.l)}}else if(m.k=='trap'){if(!e.on){e.on=1;G.lamps.push(e.l)}if((HEL.get(m.id)||0)<2&&(e.rt=(e.rt||0)-dt)<0&&!m.tg&&d<34){e.rt=4.2;HEL.set(m.id,(HEL.get(m.id)||0)+1);sfx('rvo1',.5,1,m.x,m.z);sfx('stat',.16,.9,m.x,m.z)}}else lampOff(e);
  if(m.bc&&!m.sn&&d<(m.k=='trap'?0:m.k=='hide'?16:13)){set(m,{sn:1});if(G.auth)Ct.outcome(m.id,{hide:'真的有人在求救',surv:'真的有人在求救',cache:'東西真的在那裡',camp:'來晚了一步',dog:'找到走散的狗'}[m.k]||'');if(m.k=='camp'){G.say('帳篷裡的人已經變成牠們了……',1);S.mood=Math.max(0,S.mood-4)}}
  if(m.k=='dog')Dg.wild(e,m,dt);else if(m.k=='surv')surv(e,m,d,dt);else if(m.k=='hide')Fk.wait(e,m,d,dt)}
 for(const[id,e]of V)if(!ids.has(id)&&!e.lv){rm(e);V.delete(id)}}
// 被困的人：在車頂上喊，救下來就跑走
function surv(e,m,d,dt){const P=G.P;if(m.jn){e.g.visible=false;return}if(m.o){if(!e.lv){e.lv=.01;e.w=Math.atan2(m.x-P.x,m.z-P.z)+rn(-.6,.6);go(e,'Jog_Fwd_Loop',1.15)}e.lv+=dt;const r=e.ch.root,p=e.g.position;p.y=Math.max(.02,p.y-dt*(1+e.lv*7));let u=p.x+Math.sin(e.w)*3.9*dt,v=p.z+Math.cos(e.w)*3.9*dt;if(p.y<.1&&(Gd.blocked(u,v)||bldAt(u,v)))e.w+=1.1;else{p.x=u;p.z=v}r.rotation.y=e.w;e.ch.mixer.update(dt);if(e.lv>9||Math.hypot(p.x-P.x,p.z-P.z)>45){e.g.visible=false}return}
 const c=C.byId(m.ci);if(c){e.g.position.x=c.x;e.g.position.z=c.z}e.ch.mixer.update(dt);e.ch.root.rotation.y+=clamp(ang(e.ch.root.rotation.y,Math.atan2(P.x-m.x,P.z-m.z)),-2*dt,2*dt);
 /* 每個人只喊兩聲，喊完就揮手 */if((HEL.get(m.id)||0)<2&&d<56&&(e.h=(e.h??1.2)-dt)<0){e.h=rn(5,7);HEL.set(m.id,(HEL.get(m.id)||0)+1);const v=Math.max(0,1-d/62);sfx('help',v*.8,rn(.95,1.05));if(d<40)e.say=performance.now()+2600;if(G.auth&&minD(m.x,m.z)<64)L.noise(m.x,m.z,17,'voice')}}
const ang=(a,b)=>{let d=(b-a)%6.28318;if(d>3.14159)d-=6.28318;if(d<-3.14159)d+=6.28318;return d};
export const sayAt=()=>{const o=[],t=performance.now();for(const e of V.values())if(e.say>t)o.push([e.g.position.x,e.g.position.y+2.1,e.g.position.z,e.txt||'救命！我在上面！',1]);return o.concat(Fk.says(),Dg.says())};
const cacheAt=(x,z)=>{for(let k=0;k<50;k++){const p=L.spot(x,z,45,130,true);if(!p||p[0]<14||p[1]<14||p[0]>W-14||p[1]>H-14)continue;const m=mark('cache',+p[0].toFixed(2),+p[1].toFixed(2),{r:1});add(loot(m,[['armory',1],['ward',1],['tools',.6]],lock()),{can:3,water:2});log(`他把補給藏在${zone(p[0],p[1])}附近，${dirT({x:p[0],z:p[1]})}，土堆上插著木條。`);return m}};
// 地圖上的東西以房主為準；隊友這邊改了就告訴房主
export const set=(m,f)=>{Object.assign(m,f);if(G.net&&!G.auth)/* f 是寄件人，內容要放別的欄位 */G.ev({e:'ev',k:'mk',i:m.id,d:f})};
export function rescue(m){if(m.o)return;set(m,{o:1,e:Math.round(G.S.min)});const S=G.S;S.mood=Math.min(100,S.mood+14);gain('aid',10);sfx('ok2',.8);const e=V.get(m.id);if(Math.random()<.45){g.say('「謝謝你！我的補給藏在別的地方，你拿去吧。」位置寫在任務的紀錄裡');if(G.auth)cacheAt(m.x,m.z);else G.ev({e:'ev',k:'cache',x:m.x,z:m.z});log('你救下車頂上的人。他把藏補給的地方告訴你。')}else{const it=O.roll(pick(['ward','kitchen','armory','tools']),'rs'+m.id+S.seed,1);add(it,{can:1,water:1});const P=G.P;g.dropAt(P.x+Math.sin(P.ry)*.7,P.z+Math.cos(P.ry)*.7,it);g.say('「謝謝你……這些給你，我要去找我女兒。」他留下一包東西');log('你救下車頂上的人。他留下一包東西給你。')}G.ui.hud()}
// 互動選項，給 acts.js 用
export function acts(add){const S=G.S,P=G.P;for(const m of S.mk||[]){if(m.air||m.o)continue;const d=Math.hypot(m.x-P.x,m.z-P.z);if(m.k=='surv'){if(d<3.6)add(d*.3,m.x,m.z,-.3,()=>({x:m.x,z:m.z,y:(m.y||1.4)+1.9,n:'求救的人',acts:[{n:`叫${Fm.ta(m.f)}下來`,do:()=>m.f&&Fm.on()&&!Fm.full()?G.ui.open('meet',{m:m.id}):rescue(m),off:G.Z.some(z=>!z.dead&&Math.hypot(z.x-m.x,z.z-m.z)<6.5)?'還不敢下來，先清掉附近的殭屍':null}]}));continue}
  if(m.k=='dog'){Dg.wildAct(add,m,V.get(m.id));continue}if(m.k=='trap'&&!m.tg)continue;if(m.k=='hide'){if(m.f&&d<(m.dr?2.4:2)&&(m.dr||bldAt(m.x,m.z)===bldAt(P.x,P.z)))add(d*.35,m.x,m.z,m.dr?-.8:-.25,()=>({x:m.x,z:m.z,y:1.95,n:m.f.n,acts:[{n:`跟${Fm.ta(m.f)}說話`,do:()=>{if(!m.kn)set(m,{kn:1});G.ui.open('meet',{m:m.id})},off:null}]}));continue}const r=m.k=='heli'?3.1:1.75;if(d<r)add(d*.4,m.x,m.z,-.2,()=>{const q=MK[m.k],go=()=>{if(!m.op)set(m,{op:1});G.ui.open('cont',{id:'m'+m.id,n:q.n,cap:q.cap});sfx('latch',.7)};return{x:m.x,z:m.z,y:1.1,n:q.n,acts:[{n:m.op?'查看':q.t,do:()=>m.op?go():g.busy(m.k=='cache'?1.6:2.6,q.t,go,{anim:'Fixing_Kneeling'}),off:null}]}})}}

// ---- 飛過去投箱子的運輸機
function air(dt){for(let i=AIR.length-1;i>=0;i--){const a=AIR[i],P=G.P;a.t+=dt;if(!a.p){a.p=prop('cargop');a.p.rotation.y=a.a;X.scene.add(a.p)}a.d+=dt*23;if(a.p.parent){a.p.position.set(a.x+a.sx*a.d,15.5+Math.sin(a.t)*.2,a.z+a.cz*a.d);if(a.d>95)a.p.removeFromParent()}
  if(a.d>0&&!a.b){const b=a.b=new T.Group(),c=prop('chute'),x=prop('drpbox');c.position.y=4.4;b.add(c,x);a.y=14;X.scene.add(b)}
  if(a.b){a.y-=dt*(a.y>12.5?3:1.35);const s=Math.sin(a.t*1.3)*.09;a.b.position.set(a.x+Math.sin(a.t*.7)*a.y*.05,Math.max(0,a.y),a.z);a.b.rotation.set(s*.6,a.t*.12,s);if(a.y<=0){a.b.removeFromParent();fx.dust(a.x,a.z,10);sfx('metal3',.8,.7,a.x,a.z);X.shake=Math.max(X.shake,.12*Math.max(0,1-Math.hypot(P.x-a.x,P.z-a.z)/30));AIR.splice(i,1);if(G.auth){const m=G.S.mk.find(m=>m.id===a.i);if(m){m.air=0;L.noise(a.x,a.z,58,'horn')}}}}}}
// 失控墜落的直升機
function crash(dt){const h=HC;if(!h)return;if(!h.g){h.g=new T.Group();h.g.add(prop('heli'));h.ro=prop('rotor');h.ro.position.y=2.95;h.g.add(h.ro);X.scene.add(h.g)}h.t+=dt;const k=Math.min(1,h.t/7.5),r=(1-k)*64,a=h.a+k*1.5,y=.3+16*(1-k*k);const x=h.x+Math.sin(a)*r,z=h.z+Math.cos(a)*r;h.g.position.set(x,y,z);h.g.rotation.set(.18*k,h.t*(1+k*5),.32*k);h.ro.rotation.y+=dt*24;for(let i=0;i<2;i++)if(Math.random()<dt*26)puff(x+rn(-.5,.5),y+1.4,z+rn(-.5,.5),{vy:.6,c:0x1e1c1a,a:.6,s0:.6,s1:2.8,life:rn(1.6,2.6),drag:.2});if(Math.random()<dt*20)puff(x,y+1.3,z,{vy:.4,c:0xff7a20,a:1.6,s0:.6,s1:.15,life:.4,add:true});if((h.n=(h.n||0)-dt)<0){h.n=.7;sfx('drone',Math.max(0,1-Math.hypot(x-G.P.x,z-G.P.z)/75)*.9,.6+k*.3)}
 if(k>=1){h.g.removeFromParent();fx.boom(h.x,h.z,6);sfx('boom',Math.max(.35,1-Math.hypot(h.x-G.P.x,h.z-G.P.z)/110),.75);HC=null;if(G.auth){const m=G.S.mk.find(m=>m.id===h.i);if(m)m.air=0;L.noise(h.x,h.z,80,'boom')}}}
function cfire(dt){for(let i=CF.length-1;i>=0;i--){const f=CF[i],c=f.c;f.t-=dt;const x=c.x+Math.sin(c.r)*c.hl*.6,z=c.z+Math.cos(c.r)*c.hl*.6;if(minD(x,z)<70){if(Math.random()<dt*(26-f.t))puff(x+rn(-.3,.3),c.h*.62,z+rn(-.3,.3),{vy:rn(1.2,2.4),c:Math.random()<.6?0xff7a20:0xffb545,a:1.5,s0:.6,s1:.12,life:rn(.35,.7),add:true});if(Math.random()<dt*7)puff(x,c.h,z,{vy:1.6,vx:.3,c:0x24211e,a:.5,s0:.5,s1:2.6,life:2.2,drag:.2})}if(!f.l){f.l={x,y:1.4,z,i:26,r:10,c:0xff8a3a,always:1,flick:1,core:1};G.lamps.push(f.l)}if(f.t<=0){const j=G.lamps.indexOf(f.l);if(j>=0)G.lamps.splice(j,1);CF.splice(i,1);if(G.auth){blast(c.x,c.z,4.6,230);burn(c.x,c.z,1.9,16);if(c!==G.drv&&C.kept(c)){c.hp=0;c.on=false;c.alarm=false;C.saveCar(c)}else if(c!==G.drv){c.wreck=true;c.hp=0;c.on=false;c.alarm=false;C.saveCar(c);C.repaint(c)}else c.hp=0}}}}

// ---- 每一幀
export function tick(dt){const S=G.S;if(!S||!G.P)return;if(G.flkT>0)G.flkT-=dt;air(dt);crash(dt);cfire(dt);marks(dt);
 if(storm()&&!G.sleep&&(bT-=dt)<0){bT=rn(6,17);strike(1);if(G.auth&&Math.random()<.13){const q=pick(people()),p=L.spot(q.x,q.z,15,34,true);if(p){const m={k:'ls',x:+p[0].toFixed(1),z:+p[1].toFixed(1)};fire(m);burn(m.x,m.z,1.1,5);L.noise(m.x,m.z,50,'boom')}}}
 if(!G.auth||G.over||G.title||G.net&&!G.net.on)return;
 if((hT-=dt)<0){hT=1;if(S.stE){if(S.min>=S.stE){S.stE=0;S.rain=0;g.wsay('雨停了。')}else S.rain=1}if(S.gridB&&S.min>=S.gridB)S.gridB=0;/* 電來了、又停了 */if(g.gridOut()){const on=g.gridOn()?1:0;if(S.gridW==null)S.gridW=on;else if(S.gridW!==on){S.gridW=on;if(on){fire({k:'power',on:1});g.wsay(PW1[Math.random()*PW1.length|0])}else if(S.day>S.gridD||(S.min%1440)/60>S.gridH+.2){fire({k:'power'});g.wsay(PW0[Math.random()*PW0.length|0],1)}}}if(S.fogE&&S.min>=S.fogE)S.fogE=S.fogS=0;
  for(let i=S.mk.length-1;i>=0;i--){const m=S.mk[i];if(m.air)continue;const far=minD(m.x,m.z);if(m.k=='hide'||m.k=='dog'||m.k=='trap'||m.k=='camp')continue;if(m.k=='surv'){if(m.o){if(m.jn||S.min-(m.e||0)>40&&far>8)S.mk.splice(i,1)}else if(S.min>m.d&&far>42){S.mk.splice(i,1);if(far<120)g.wsay('車頂上的求救聲停了。',1)}continue}if(!m.o&&done(m)){m.o=1;m.e=Math.round(S.min)}if(m.o&&m.k!='heli'&&S.min-m.e>500&&far>60||!m.o&&m.k=='drop'&&S.min-m.t>4300&&far>80){delete S.cont['m'+m.id];S.mk.splice(i,1)}}}
 if(S.evn==null)next();
 const live=S.phase!='prep';if(live&&!S.flags.ev0){S.flags.ev0=1;if(S.day<=1)S.evn=1440+rn(425,470)}
 if(S.min<S.evn)return;if(G.sleep||G.atk||G.evac||G.count||HC||G.P.dead||live&&S.min<1440+400){S.evn=S.min+rn(15,35);return}
 roll();next()}
