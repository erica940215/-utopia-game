// 4.5 背刺處決：蹲著摸到怪物背後，一刀解決。菁英怪：身上東西比較多，屍體也留得比較久
import {G,gain,lvl,rn,angd} from './actors.js';
import {Gd} from './town.js';
import {sfx} from './sfx.js';
import {fx,X} from './gfx.js';
import * as O from './ops.js';
// 摸到背後了沒：牠還沒發現你、你在蹲著、站在牠背後
export const back=(z,P)=>{const dx=P.x-z.x,dz=P.z-z.z,d=Math.hypot(dx,dz)||.01;return Math.sin(z.ry)*dx/d+Math.cos(z.ry)*dz/d<-.15};
const okZ=(z,P)=>!z.dead&&!z.t.hu&&!z.t.rat&&z.t!==undefined&&z.mode<2&&!(z.down>0)&&!z.cin?.e;
export function target(P=G.P){if(!P||!P.crouch||P.dead||P.car||P.busy||P.sit||G.carry||G.build)return null;let b=null,m=1.75;for(const z of G.Z){if(!okZ(z,P))continue;const dx=z.x-P.x,dz=z.z-P.z,d=Math.hypot(dx,dz);if(d-z.rad*.5>m||!back(z,P)||Math.abs(angd(P.ry,Math.atan2(dx,dz)))>(d<.9?2.2:1.25))continue;if(d>.6&&Gd.los(P.x,P.z,dx/d,dz/d,d,1)<d-.45)continue;m=d-z.rad*.5;b=z}return b}
// 首領和暴君一刀殺不死，會先扣掉一大塊血
const big=z=>z.t.boss;
let q=null;
export function exec(z,P=G.P){if(q||!z||P.cd>0)return false;const S=G.S;P.ry=Math.atan2(z.x-P.x,z.z-P.z);P.cd=.75;P.rel=0;P.hit=null;P.once(P.weapon?.().t=='gun'||P.wid=='fist'?'Punch_Cross':'Sword_Attack',.62);sfx('swing1',.35,.8);P.spend(4);
 q={z,t:.24,S};if(!z.net)z.sn=Math.max(z.sn||0,.5);return true}
export function tick(dt){if(!q)return;if(q.S!==G.S){q=null;return}if((q.t-=dt)>0)return;const z=q.z,P=G.P;q=null;if(z.dead||P.dead)return;const d=Math.hypot(z.x-P.x,z.z-P.z)||.01;if(d>2.6)return;const dx=(z.x-P.x)/d,dz=(z.z-P.z)/d,b=big(z);
 z.damage(b?z.max*.12:99999,dx,dz,b?.5:1.4,1);fx.blood(z.x,1.25*z.s,z.z,dx,dz,10);sfx('flesh2',.8,.9,z.x,z.z);sfx('flesh1',.6,1.1,z.x,z.z);X.shake=Math.max(X.shake,.18);G.nz(P.x,P.z,2,'hit');gain('sneak',b?20:12);gain('melee',3);if(!b)G.say('處決');else G.say(`背刺！${z.t.n}少了一大塊血`)}
G.hooks.exe=(P)=>{if(P!==G.P)return false;const z=target(P);return z?exec(z,P):false};
export function acts(add){const P=G.P,z=target(P);if(!z)return;add(-1.4,z.x,z.z,0,()=>({x:z.x,z:z.z,y:1.9*z.s,n:z.t.n,acts:[{n:big(z)?'背刺':'處決',do:()=>exec(z),off:null}]}))}

// ---- 菁英怪：特警、腫脹者、尖嘯者、會招式的變種、暴君、首領
export const elite=z=>!!(z.t.boss||z.t.mut&&!z.t.rat||['armor','brute','scream'].includes(z.type));
export const KEEP=300;// 屍體留五分鐘（一般的 72 秒）
const E=[['bandage',5,1,3],['aid',1.5,1,1],['antib',1.2,1,1],['pills',2,1,2],['a9',5,10,24],['a12',3,4,10],['a556',3,10,24],['a45',2,8,16],['powder',5,2,4],['parts',4,1,3],['metal',4,2,4],['cloth',3,2,4],['wire',2,1,2],['mre',2,1,2],['can',3,1,2],['water',3,1,2],['batt',2,1,3],['lockpick',1.5,1,2],['gren',.8,1,1],['core',.35,1,1]];
G.hooks.elt=z=>{if(!elite(z)||z.t.bid||z.t.boss)return;const L=z.loot||(z.loot={}),n=(z.t.big1||z.type=='brute'?3:2)+(Math.random()<.35+.02*lvl('srch')?1:0),used=new Set();for(let i=0;i<n;i++){let t=0;for(const e of E)if(!used.has(e))t+=e[1];let r=Math.random()*t;for(const e of E){if(used.has(e))continue;if((r-=e[1])<=0){used.add(e);if(O.itm(e[0])?.n)L[e[0]]=(L[e[0]]||0)+e[2]+Math.floor(Math.random()*(e[3]-e[2]+1));break}}}};
G.hooks.keepT=z=>elite(z)?KEEP:72;
