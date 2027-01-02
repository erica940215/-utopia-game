// 永久模式：死掉不重來。過一段時間在家裡醒來，小鎮、房子、天數、倉庫都留著
import {G} from './actors.js';
import {TN,Gd} from './town.js';
import * as O from './ops.js';
import * as D from './data.js';
import * as g from './game.js';
import * as L from './life.js';
import * as Cp from './camp.js';
import * as Farm from './farm.js';
import * as Lv from './live.js';
import * as Wt from './water.js';
import * as Ec from './echo.js';
import * as Sw from './sewer.js';
import {sfx,music,loop} from './sfx.js';
const {WEAPONS,ITEMS}=D;
export const on=()=>!!(G.S?.perm&&!G.net);
let busy=0;export const reset=()=>{busy=0};
// 倒下：等動作演完、沒有面板開著，再醒來
export function down(q){if(busy)return;const S=G.S;busy=1;if(!q){music(null);sfx('sting',1);loop('engine',0)}if(G.carry){g.cancelCarry();if(G.carry){G.carry=null;G.ui.endBuild()}}else if(G.build)G.ui.endBuild();
 const ok=()=>G.S===S&&!G.title,go=()=>{if(!ok()||!q&&!G.P.dead){busy=0;return}if(G.paused){setTimeout(go,300);return}G.ui.fade(true,'……');setTimeout(()=>{busy=0;if(ok())wake()},800)};setTimeout(go,q?60:2400)}
// 睡著時的時間：一小時一小時過，農作物、天氣照常，但不會吃掉飽足和水分
export function pass(to){const S=G.S;for(let n=0;S.min<to-.01&&n<200;n++){const h=Math.floor(S.min/60);S.min=Math.min(to,(h+1)*60);const q=Math.floor(S.min/60);if(q!=h){if(S.phase=='prep'){Farm.hour(q%24);Lv.hour(q%24)}else g.hourly(q%24)}}}
export function wake(){const S=G.S,P=G.P,easy=S.diff==3||!!G.sg,rs=Cp.at(),H=rs.H,at={x:P.x,z:P.z};let lost=0;G.hooks.nw?.('fall');const sw=G.sg?null:Ec.shadow(easy);
 if(!easy){const it={};for(const k in S.inv)if(ITEMS[k]?.cat!='任務'){it[k]=S.inv[k];delete S.inv[k]}for(const w of S.weps){if(w===sw)continue;const k=D.wkey(w);it[k]=(it[k]||0)+1;const am=WEAPONS[w.id].ammo;if(am&&w.mag)it[am]=(it[am]||0)+w.mag}S.weps=[];S.cur=-1;if(Object.keys(it).length||sw){Wt.dry(at);const d=g.dropAt(at.x,at.z,it);d.me=1;lost=1}}
 // 屍群找到你之後就散了；沒趕上的直升機也走了
 const hd=!!G.atk&&!G.sg;if(!G.sg)G.atk=null;if(G.evac){G.evac.h?.removeFromParent();const i=G.lamps.indexOf(G.evac.l);if(i>=0)G.lamps.splice(i,1);G.evac=null;S.evac=0}
 if(hd){for(let i=G.mz.length-1;i>=0;i--)if(G.mz[i].u)G.mz.splice(i,1);for(let i=G.Z.length-1;i>=0;i--)if(G.Z[i].hunt){G.Z[i].remove();G.Z.splice(i,1)}}
 P.x=rs.x;P.z=rs.z;P.vx=P.vz=0;P.y=0;P.sit=null;P.busy=null;P.crouch=false;G.sleep=null;G.drv=null;G.ride=null;P.car=null;Sw.sync();
 // 時間：被屍群打倒就到隔天早上，平常過六小時。不會睡過下一波屍群
 const day=Math.floor(S.min/1440)*1440,m=S.min-day;let to=S.min+360;if(S.phase=='prep')to=Math.max(S.min,Math.min(S.min+60,D.OUTBREAK-60));else if(hd)to=day+(m<390?390:1440+390);else if(g.tonight()&&m<1320)to=Math.max(S.min,Math.min(to,day+1260));if(G.sg)to=S.min;const t0=S.min;pass(to);
 // 醒來的地方要是安全的
 const far=(x,z)=>Math.hypot(Math.max(0,H.x0-x,x-H.x1),Math.max(0,H.z0-z,z-H.z1))> (G.sg?0:26);if(G.sg)P.inv=5;else for(let i=G.mz.length-1;i>=0;i--)if(!far(G.mz[i].x,G.mz[i].z))G.mz.splice(i,1);if(!G.sg)for(let i=G.Z.length-1;i>=0;i--){const z=G.Z[i];if(!far(z.x,z.z)){z.remove();G.Z.splice(i,1)}}
 if(Gd.blocked(P.x,P.z)){const q=L.spot(P.x,P.z,.4,4);if(q){P.x=q[0];P.z=q[1]}}
 S.inf=0;S.abx=0;S.flags.fev=0;S.wounds=[];S.fallk=0;S.hp=Math.round(g.maxHp()*(easy?.9:.6));S.st=100;S.en=Math.max(S.en,55);S.food=Math.max(S.food,45);S.water=Math.max(S.water,45);S.mood=Math.max(25,S.mood-(easy?0:12));S.falls=(S.falls||0)+1;S.why=null;
 P.dead=false;P.one=null;P.inv=G.sg?6:4;P.setW();if(lost)S.way={x:at.x,z:at.z};S.log.push([Math.max(0,S.day),`你倒下了。${Math.round((to-t0)/60)?`${Math.round((to-t0)/60)} 個小時後，`:''}你在${rs.n}醒來。`]);
 G.ui.fade(false);G.ui.hud();G.ui.carUI();G.ui.banner(`在${rs.n}醒來`,G.sg?'爆發夜裡倒下不會掉東西，繼續守':easy?'輕鬆難度，身上的東西都還在':lost?sw?`東西掉在倒下的地方，跟著白色箭頭可以撿回來。${WEAPONS[sw.id].n}被「你的影子」拿走了`:'身上的東西掉在倒下的地方，跟著白色箭頭可以撿回來':'');g.save()}
