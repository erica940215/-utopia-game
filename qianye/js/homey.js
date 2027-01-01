// 夜市帶回家的東西：魚缸、紅燈籠、布偶
import {tint} from './bait.js';
import {A,T,U,prop} from './assets.js';
import {X} from './gfx.js';
import {G,rn,pick,clamp} from './actors.js';
import {ITEMS,FNEW} from './data.js';
import {bldAt} from './stream.js';
import * as O from './ops.js';
import {ask,RX} from './bus.js';
import {sfx} from './sfx.js';
export const CAP=6,LIVE=new Set([...'f_gld f_koi f_moo f_bln f_lch f_shr f_ayu f_cru f_til f_mut f_snk'.split(' '),...Object.keys(FNEW).filter(k=>FNEW[k].li)]);
const say=(t,b)=>G.say(t,b),fish=b=>b.ex?.f||[];
RX.tk=d=>{const b=G.B.find(b=>b.id==d.b);if(!b)return;const f=[...fish(b)];if(d.k){if(f.length<CAP)f.push(d.k)}else f.splice(d.i,1);b.ex={...b.ex,f}};
export const title=b=>{const f=fish(b);if(!f.length)return'空的魚缸';const n={};for(const k of f)n[k]=(n[k]||0)+1;return'魚缸・'+Object.entries(n).map(([k,c])=>ITEMS[k].n+(c>1?' ×'+c:'')).join('、')};
export function tank(b,q){const S=G.S,f=fish(b);if(f.length)q('看魚',()=>{const k='tk'+b.id;if(S.flags[k]===S.day)return say(pick(['牠們游過來，以為你要餵','水泡一顆一顆往上','看久了，外面的聲音變小了']));S.flags[k]=S.day;S.mood=Math.min(100,S.mood+3+f.length*1.5);say('看著牠們游來游去，心情好了一點');G.ui.hud()});
 const L=Object.keys(S.inv).filter(k=>LIVE.has(k.replace(/(_[sbwg])?([@~].*)?$/,''))&&S.inv[k]>0).sort((a,b)=>(ITEMS[b].ql||0)-(ITEMS[a].ql||0)).slice(0,3);for(const k of L){const id=k.replace(/[@~].*$/,'');q(`放${ITEMS[id].n}進去`,()=>{if(fish(b).length>=CAP)return;O.take(k);ask('tk',{b:b.id,k:id});sfx('splash1' in A?'splash1':'water',.5,1.3);say(`${ITEMS[id].n}放進魚缸了`);G.ui.hud()},f.length>=CAP?'魚缸滿了':null)}
 if(f.length)q('撈一隻出來',()=>{const f=fish(b);if(!f.length)return;const i=f.length-1;O.give(f[i]);ask('tk',{b:b.id,i});sfx('water',.4,1.4);G.ui.hud()});if(!f.length&&!L.length)q('養魚',()=>say('夜市撈到的金魚，或釣到的小魚，都可以放進來'))}
// ---- 畫面：靠近才擺出來
const V=new Map(),LM=new Map();let T0=0,wm=null;
function mk(b){const r=new T.Group();r.position.set(b.x,bldAt(b.x,b.z)?.045:0,b.z);r.rotation.y=b.r*Math.PI/2;if(!wm)wm=new T.MeshBasicMaterial({color:0x5ab4d0,transparent:true,opacity:.2,depthWrite:false});const w=new T.Mesh(new T.BoxGeometry(.95,.36,.37),wm);w.position.y=.9;w.renderOrder=3;r.add(w);X.scene.add(r);const v={r,k:'',F:[],w};V.set(b.id,v);return v}
const drop=(id,v)=>{v.w.geometry.dispose();v.r.removeFromParent();V.delete(id)};
export function clear(){for(const[id,v]of[...V])drop(id,v);for(const l of LM.values()){const i=G.lamps.indexOf(l);if(i>=0)G.lamps.splice(i,1)}LM.clear()}
export function tick(dt){const P=G.P;if((T0-=dt)<0){T0=.7;const s=new Set(),q=new Set();if(!G.un)for(const b of G.B){if(b.t!='fur'||!(b.hp>0))continue;const d=Math.hypot(b.x-P.x,b.z-P.z);if(b.ft=='ftank'&&d<20){s.add(b.id);const v=V.get(b.id)||mk(b);v.b=b}else if(b.ft=='lantn'&&d<48){q.add(b.id);if(!LM.has(b.id)){const l={x:b.x,y:1.45,z:b.z,i:15,r:7.5,c:0xff7a48,always:1,core:1,on:true};LM.set(b.id,l);G.lamps.push(l)}}}for(const[id,v]of[...V])if(!s.has(id))drop(id,v);for(const[id,l]of[...LM])if(!q.has(id)){const i=G.lamps.indexOf(l);if(i>=0)G.lamps.splice(i,1);LM.delete(id)}}
 for(const v of V.values()){const f=fish(v.b),k=f.join();if(k!==v.k){v.k=k;for(const m of v.F)m.g.removeFromParent();v.F=f.map((id,i)=>{const g=new T.Group(),vr=id.match(/_([sbwg])$/)?.[1],m=tint(prop(ITEMS[id].i||ITEMS[id].ic||id),vr),s=A.size[ITEMS[id].i||id]||[.3,.1,.1],l=Math.max(...s);m.scale.setScalar((id.startsWith('f_gld')?.13:.19)*(vr=='b'?1.3:vr=='s'?.65:1)/l);if(s[0]>=s[2])m.rotation.y=-Math.PI/2;g.add(m);v.r.add(g);return{g,m,x:rn(-.3,.3),y:rn(.8,1.02),z:rn(-.1,.1),a:rn(0,6.28),t:rn(1,4),v:rn(.05,.1),w:rn(0,6),u:rn(.8,1.02)}})}
  for(const q of v.F){q.t-=dt;q.w+=dt*(6+q.v*50);if(q.t<0){q.t=rn(1.4,5);q.v=rn(.03,.13);q.u=rn(.78,1.04);q.b=q.a+rn(-1.4,1.4)}if(Math.abs(q.x)>.34||Math.abs(q.z)>.11)q.b=Math.atan2(-q.x*.6,-q.z*1.6);let e=(q.b??q.a)-q.a;while(e>Math.PI)e-=6.283;while(e<-Math.PI)e+=6.283;q.a+=clamp(e,-dt*2.4,dt*2.4);q.x=clamp(q.x+Math.sin(q.a)*q.v*dt,-.38,.38);q.z=clamp(q.z+Math.cos(q.a)*q.v*dt,-.13,.13);q.y+=(q.u-q.y)*Math.min(1,dt*.6);q.g.position.set(q.x,q.y,q.z);q.g.rotation.y=q.a+Math.sin(q.w)*.13}}}
