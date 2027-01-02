// 7.0 博士的毒液：五種顏色、五種效果，任何裝備都擋不住。丟過來、碎開、留一灘，踩到就中毒
import {T} from './assets.js';
import {X,fx,puff,isPhone} from './gfx.js';
import {G,rn} from './actors.js';
import {Gd} from './town.js';
import {bldAt} from './stream.js';
import {mrx,tele} from './boss.js';
import {sfx} from './sfx.js';
const PI=Math.PI;
// [顏色名, 顏色, 短的說明, 完整說明, 中毒幾秒]
export const PSN=[['綠',0x4ad83a,'扣血','腐蝕：每秒扣血，離開後還會再扣一陣子',5],['紫',0xa84aff,'變慢','麻痺：走路、跑步都變慢',6],['藍',0x3a8aff,'沒力','脫力：體力一直流失，沒辦法跑',6],['橘',0xff8a1a,'手抖','手抖：打出去的傷害只剩六成，槍也打不準',8],['白',0xe8efe8,'模糊','模糊：眼前一片白，看不清楚遠處',6]];
export const css=i=>'#'+PSN[i][1].toString(16).padStart(6,'0');
const ef=()=>G.P?.psn||(G.P&&(G.P.psn=[0,0,0,0,0]))||[0,0,0,0,0];
export const on=i=>(G.P?.psn?.[i]||0)>0;
export const left=i=>G.P?.psn?.[i]||0;
let PD=[],FL=[],dT=0,pg=null;
const geo=()=>pg||(pg=(()=>{const g=new T.CircleGeometry(1,40),p=g.attributes.position;for(let i=1;i<p.count;i++){const a=i/(p.count-2)*6.28318,k=.93+.06*Math.sin(a*3)+.05*Math.sin(a*5+1);p.setXY(i,p.getX(i)*k,p.getY(i)*k)}g.rotateX(-PI/2);return g})());
const hit=(c,t)=>{const E=ef(),P=G.P;if(P.dead||G.god)return;for(const i of c){if(!(E[i]>0)){sfx('vomit',.3,1.3);G.say(`${PSN[i][0]}色毒液：${PSN[i][3]}`,1)}E[i]=Math.max(E[i],t||PSN[i][4])}};
// 一灘毒。c：顏色編號，兩個就是混合毒液
function pud(x,z,r,c,t){const g=new T.Group(),n=c.length;const mk=(s,col,o,y)=>{const m=new T.Mesh(geo(),new T.MeshBasicMaterial({color:col,transparent:true,opacity:o,depthWrite:false}));m.scale.set(s,1,s);m.position.y=y;m.userData.o=o;g.add(m);return m};mk(1.06,0x0a0c0a,.5,0);mk(1,PSN[c[0]][1],.62,.006);if(n>1){const m=mk(.62,PSN[c[1]][1],.85,.012);m.rotation.y=2}mk(.34,0xffffff,.16,.018);g.position.set(x,.075,z);g.rotation.y=rn(0,6.3);g.scale.setScalar(.1);X.scene.add(g);PD.push({g,x,z,r,c,t,T:t,k:0,q:0});if(PD.length>26){PD[0].t=Math.min(PD[0].t,.4)}}
mrx.pthr=m=>{const c=m.c,o=new T.Group();c.forEach((i,k)=>{const q=new T.Mesh(new T.SphereGeometry(.13,10,8),new T.MeshBasicMaterial({color:PSN[i][1]}));q.position.set(k*.1,k*.06,0);o.add(q)});X.scene.add(o);if(m.q!==0)sfx('swing1',.5,.8,m.x0,m.z0);tele(m.x,m.z,m.r,m.t,{c:PSN[c[0]][1]});FL.push({o,m,t:0})};
// 直接在地上冒出來（腳邊、第三階段滿地都是）
mrx.ppud=m=>tele(m.x,m.z,m.r,m.t,{c:PSN[m.c[0]][1],fn(){burst(m.x,m.z,m.r,m.c);pud(m.x,m.z,m.r,m.c,m.l||7)}});
// 針筒：一條直線，被射到就中那個顏色的毒
mrx.pdart=m=>tele(m.x,m.z,m.r,m.t,{len:m.len,a:m.a,c:PSN[m.c][1],fn(){const s=Math.sin(m.a),c=Math.cos(m.a),P=G.P;for(let i=0;i<3;i++)fx.tracer(m.x+c*rn(-.15,.15),1.4,m.z-s*rn(-.15,.15),m.x+s*m.len,1.1,m.z+c*m.len,PSN[m.c][1]);if(m.q!==0)sfx('g_sling',.4,1.4,m.x,m.z);if(P.dead||P.roT>0)return;const dx=P.x-m.x,dz=P.z-m.z,f=dx*s+dz*c,l=Math.abs(dx*c-dz*s);if(f<0||f>m.len+.3||l>m.r+.26)return;G.hooks.bme(P.x-s*.8,P.z-c*.8,2.4,m.d,{s:'boss'});hit([m.c])}});
const burst=(x,z,r,c)=>{sfx('glass1',.5,.9,x,z);sfx('hiss',.5,1.2,x,z);for(let i=0;i<(isPhone?8:16);i++)puff(x+rn(-.3,.3),.25,z+rn(-.3,.3),{c:PSN[c[i%c.length]][1],a:.65,vx:rn(-3,3),vz:rn(-3,3),vy:rn(.8,2.8),s0:.14,s1:.5,life:.6,drag:1})};
export const clear=()=>{for(const a of[...PD.map(a=>a.g),...FL.map(f=>f.o)])a.removeFromParent();PD=[];FL=[];if(G.P)G.P.psn=[0,0,0,0,0]};
// 地上的字：顏色看不出來也知道是什麼
export const tags=()=>PD.filter(a=>a.t>.8&&a.q>.9&&Math.hypot(a.x-G.P.x,a.z-G.P.z)<16).map(a=>[a.x,.35,a.z,a.c.map(i=>PSN[i][2]).join('＋'),css(a.c[0])]);
export const any=()=>PD.length>0||ef().some(v=>v>0);
export function tick(dt){const P=G.P,E=ef();
 for(let i=FL.length-1;i>=0;i--){const f=FL[i],m=f.m;f.t+=dt/m.t;const u=Math.min(1,f.t);f.o.position.set(m.x0+(m.x-m.x0)*u,1.9*(1-u)+.1+Math.sin(u*PI)*2,m.z0+(m.z-m.z0)*u);f.o.rotation.x+=dt*8;if(Math.random()<dt*30)puff(f.o.position.x,f.o.position.y,f.o.position.z,{c:PSN[m.c[0]][1],a:.4,s0:.08,s1:.24,life:.35});if(u>=1){f.o.removeFromParent();FL.splice(i,1);burst(m.x,m.z,m.r,m.c);pud(m.x,m.z,m.r,m.c,m.l||7);if(!P.dead&&Math.hypot(P.x-m.x,P.z-m.z)<m.r)G.hooks.bme(m.x,m.z,m.r,m.d,{s:'boss'})}}
 for(let i=PD.length-1;i>=0;i--){const a=PD[i];a.t-=dt;a.q=Math.min(1,a.q+dt*5);a.g.scale.setScalar(a.r*a.q);const o=Math.min(1,a.t/.8);for(const m of a.g.children)m.material.opacity=m.userData.o*o;if(a.t<=0){a.g.removeFromParent();for(const m of a.g.children)m.material.dispose();PD.splice(i,1);continue}
  if(a.t>.3&&!P.dead&&!(P.roT>0)&&Math.hypot(P.x-a.x,P.z-a.z)<a.r*.94)hit(a.c);
  if(Math.random()<dt*(isPhone?3:7)){const c=PSN[a.c[Math.random()*a.c.length|0]][1],r=Math.sqrt(Math.random())*a.r*.85,q=rn(0,6.3);puff(a.x+Math.cos(q)*r,.1,a.z+Math.sin(q)*r,{c,a:.5,vy:rn(.3,.9),s0:.07,s1:.28,life:.8})}}
 let any_=0;for(let i=0;i<5;i++)if(E[i]>0){E[i]=Math.max(0,E[i]-dt);any_=1}if(!any_||P.dead){if(P.dead)E.fill(0);return}
 const S=G.S;if(E[0]>0&&(dT-=dt)<0){dT=.5;const d=1.9*[.8,1,1.2,.5][S.diff];/* 直接扣，護甲、面具都沒用 */S.hp=Math.max(0,S.hp-d);G.hurtFx=Math.max(G.hurtFx||0,.25);S.why='psn';if(S.hp<=0&&!P.dead)P.die()}
 if(E[1]>0)P.slowT=Math.max(P.slowT||0,.15);if(E[2]>0){S.st=Math.max(0,S.st-16*dt);P.puffed=1}
 if(Math.random()<dt*5){const L=[0,1,2,3,4].filter(i=>E[i]>0),i=L[Math.random()*L.length|0];puff(P.x+rn(-.25,.25),rn(.5,1.6),P.z+rn(-.25,.25),{c:PSN[i][1],a:.5,vy:.6,s0:.05,s1:.2,life:.6})}}
export const dmgK=()=>on(3)?.6:1,sprK=()=>on(3)?2.2:1,fog=()=>Math.min(1,left(4)/1.2);
