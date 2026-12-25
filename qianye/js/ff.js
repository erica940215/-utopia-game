// 隊友傷害：房主開了才有。開槍的人這邊判斷打到誰，送給那個人自己扣血
import {G,angd,clamp} from './actors.js';
import {Gd} from './town.js';
import {sfx} from './sfx.js';
export const on=()=>!!(G.net&&G.S?.ff&&G.mates.length);
const ok=M=>M.on&&!M.dead&&!M.car;
const K=.42,Q=new Map();
// 同一瞬間的好幾顆彈丸、火焰合在一起送
export function hit(M,d,x,z){const q=Q.get(M.id)||{d:0,M};q.d+=d*K;q.x=x;q.z=z;Q.set(M.id,q);G.hm={x:M.x,y:1.4,z:M.z,t:.2,k:0};if(Q.size==1&&!q.q){q.q=1;setTimeout(flush,60)}}
function flush(){for(const[id,q]of Q){G.ev({e:'pd',to:id,d:Math.round(clamp(q.d,1,60)*10)/10,x:+q.x.toFixed(1),z:+q.z.toFixed(1)});sfx('hitm',.3,.8)}Q.clear()}
// 子彈路徑上最近的隊友：回傳 [距離, 隊友]
export function ray(ox,oz,dx,dz,max,my,vt){let r=null;for(const M of G.mates){if(!ok(M))continue;const rx=M.x-ox,rz=M.z-oz,t=rx*dx+rz*dz;if(t<.3||t>max||r&&t>r[0]||Math.abs(rx*dz-rz*dx)>.34)continue;if(vt&&t>1.1){const y=my+vt.s*t-(G.gy?.(M.x,M.z)||0);if(y<-.1||y>(M.crouch?1.35:1.85))continue}r=[t,M]}return r}
// 前面一片：近戰、電鋸、火焰
export function arc(P,range,a,d){for(const M of G.mates){if(!ok(M))continue;const dx=M.x-P.x,dz=M.z-P.z,q=Math.hypot(dx,dz)||.01;if(q<range+.3&&Math.abs(angd(P.ry,Math.atan2(dx,dz)))<a&&(q<1||Gd.los(P.x,P.z,dx/q,dz/q,q,1)>=q-.4))hit(M,d,P.x,P.z)}}
export function at(x,z,r,d,sx,sz){for(const M of G.mates)if(ok(M)&&Math.hypot(M.x-x,M.z-z)<r)return hit(M,d,sx,sz),true;return false}
