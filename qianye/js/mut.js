// 4.1 新種類的殭屍：招式、倒下時的效果、感染犬。招式的演出（圈圈、跳撲、毒氣）沿用首領那一套
import {A,T} from './assets.js';
import {X,fx,puff,isPhone} from './gfx.js';
import {G,Zombie,rn,pick,clamp,angd,people,burn,minD} from './actors.js';
import {Gd,UZ} from './town.js';
import {ZT,MUT,HSUB} from './data.js';
import {send,play,sp,me,later,mrx} from './boss.js';
import {Rat} from './rats.js';
import {Hound} from './dog.js';
import {bldAt} from './stream.js';
import {sfx} from './sfx.js';
const F2=v=>+v.toFixed(2),PI=Math.PI;
// 那一天開始會遇到的種類，抽一種。night：天黑或在屋子裡才有夜行者
export const roll=(day,night)=>{const L=MUT.filter(([k,d])=>day>=d&&(k!='stalk'||night));let t=L.reduce((s,e)=>s+e[2],0)*Math.random();for(const e of L)if((t-=e[2])<=0)return e[0];return null};
export const chance=day=>day<1?0:Math.min(.2,.035+day*.012);
export const horde=(k,day)=>{const q=HSUB[k];if(!q||day<3||Math.random()>q[1]*Math.min(1,(day-1)/8))return k;const L=q[0].filter(n=>day>=MUT.find(e=>e[0]==n)[1]);return L.length?pick(L):k};

// ---- 手電筒有沒有照到牠
const lit=z=>{for(const p of people()){if(p.dead)continue;const on=p===G.P?X.flash.on&&!p.car:p.fl;const c=p.car;if(!on&&!(c?.lights))continue;const dx=z.x-p.x,dz=z.z-p.z,d=Math.hypot(dx,dz);if(d>15||d<.1)continue;const a=c?c.r:p.ry;if(Math.abs(angd(a,Math.atan2(dx,dz)))<.44&&Gd.los(p.x,p.z,dx/d,dz/d,d,1)>=d-.5)return true}return false};

// 持槍員警：先畫線，零點幾秒後才開槍
const gun=(z,P,t)=>{const a=z.ry=Math.atan2(P.x+(P.vx||0)*.15-z.x,P.z+(P.vz||0)*.15-z.z);sp(z,'gaim',t+.12);send('beam',{i:z.id,x:F2(z.x),z:F2(z.z),r:.28,len:F2(Math.max(2,Gd.los(z.x,z.z,Math.sin(a),Math.cos(a),16,1))),a:F2(a),t,d:13,f:'gun',w:.12,an:['Pistol_Idle_Loop',t+.3]})};
// ---- 腦袋（只有房主跑）。回傳 true 表示這一格由招式接手
G.hooks.mai=(z,dt,pd,dx,dz,P)=>{const t=z.t,k=z.type,day=G.S.diff;z.cT=(z.cT??(k=='leap'?rn(0,.4):rn(.6,2)))-dt;z.slw=1;const df=[1.2,1,.85,1.5][day],see=()=>Gd.los(z.x,z.z,dx/pd,dz/pd,pd,1)>=pd-.5,face=q=>z.ry+=angd(z.ry,Math.atan2(dx,dz))*(1-Math.exp(-dt*q));
 if(k=='stalk'){if((z.ltT=(z.ltT||0)-dt)<0){z.ltT=.2;const L=lit(z);if(L&&!z.lt_&&z.pd<18){sfx('z4',.35,1.7,z.x,z.z);puff(z.x,1.5,z.z,{c:0xdfe8ff,a:.2,s0:.3,s1:1,life:.4})}z.lt_=L}z.slw=z.lt_?.26:G.nt<.3&&!z.bi&&z.z<UZ?.45:1;return false}
 if(z.S){z.sT_-=dt;const S=z.S;
  if(S=='aim'){face(7);if(z.sT_<=0){/* 吐出去 */const v=.7,x=P.x+(P.vx||0)*v*.6,y=P.z+(P.vz||0)*v*.6;send('acid',{i:z.id,x0:F2(z.x+Math.sin(z.ry)*.3),z0:F2(z.z+Math.cos(z.ry)*.3),x:F2(x+rn(-.4,.4)),z:F2(y+rn(-.4,.4)),r:1.35,t:v,d:10});sp(z,'rest',.55);return true}}
  if(S=='gaim'){face(z.sT_>.28?9:0);if(z.sT_<=0){z.S=null;if(--z.jn>0){gun(z,P,.5);return true}sp(z,'rest',.5)}return true}
  if(S=='crou'){face(9);if(z.sT_<=0){const l=clamp(pd+.3,2,7.4),a=Math.atan2(dx,dz);let x=z.x+Math.sin(a)*l+(P.vx||0)*.22,y=z.z+Math.cos(a)*l+(P.vz||0)*.22;if(Gd.blocked(x,y)||Gd.los(z.x,z.z,dx/pd,dz/pd,pd)<pd-.5){z.S=null;return false}z.ry=a;sp(z,'jump',.52);send('jump',{i:z.id,x0:F2(z.x),z0:F2(z.z),x:F2(x),z:F2(y),r:1.15,t:.52,h:1.5,d:13,an:['NinjaJump_Start',.52]});sfx('z4',.6,1.45,z.x,z.z);return true}}
  if(S=='jump'&&z.sT_<=0){sp(z,'rest',.85);z.weak=1;send('an',{i:z.id,an:['NinjaJump_Land',.8,.7]});return true}
  if(S=='wind'){face(3.5);if(z.sT_<=0){z.ry=z.ca;sp(z,'charge',1.25);z.hitC=0;send('an',{i:z.id,an:['Sprint_Loop',1.25,1.7]});sfx('chg',.6,1.05,z.x,z.z);return true}}
  if(S=='charge'){const v=8.6,s=Math.sin(z.ca),c=Math.cos(z.ca),q=z.rad+.3;let hit=null;for(let i=0;i<2;i++){const nx=z.x+s*v*dt*.5,nz=z.z+c*v*dt*.5;if(Gd.blocked(nx+s*q,nz+c*q)||Gd.blocked(nx+s*q+c*q*.6,nz+c*q-s*q*.6)||Gd.blocked(nx+s*q-c*q*.6,nz+c*q+s*q*.6)){hit=[nx+s*q,nz+c*q];break}z.x=nx;z.z=nz}
   if(!z.hitC)for(const p of people())if(!p.dead&&Math.hypot(p.x-z.x-s*.6,p.z-z.z-c*.6)<z.rad+.85){z.hitC=1;send('hit',{x:F2(z.x-s*.4),z:F2(z.z-c*.4),r:z.rad+1.8,d:22,kn:7});z.sT_=Math.min(z.sT_,.12)}
   for(const e of G.Z)if(e!==z&&!e.dead&&!e.t.boss&&Math.hypot(e.x-z.x,e.z-z.z)<z.rad+.55)e.fall?.();
   if(hit){const br=Gd.brk.get(Gd.i(hit[0],hit[1]));if(br&&br.hp>0)G.hooks.smash(br,150,z);send('crash',{x:F2(hit[0]),z:F2(hit[1]),i:z.id,an:['Hit_Knockback',.8]});sp(z,'stun',2.6);z.weak=1;return true}if(z.sT_<=0){z.S=null;z.cT=2.4*df}}
  if(z.sT_<=0&&z.S===S){z.S=null;z.weak=0;z.bT=0}return true}
 if(z.sn>0||z.hold>0||z.mode<2||P.dead||P.z>UZ-2!==z.z>UZ-2)return false;
 if(k=='spit'){if(pd>2.6&&pd<11&&see()){if(z.cT<=0){z.cT=rn(2.8,4.2)*df;sp(z,'aim',.6);send('an',{i:z.id,an:['Hit_Chest',.62]});sfx('vomit' in A?'vomit':'z3',.6,.75,z.x,z.z);return true}/* 站在這個距離等下一口 */if(pd>4&&pd<9.5&&z.cT<2.4){z.slw=.02;face(5)}}return false}
 if(k=='zgun'){if(pd>1.9&&pd<15&&see()){if(z.cT<=0){z.cT=rn(2.6,3.8)*df;z.jn=Math.random()<.5?2:1;gun(z,P,.85);return true}if(pd<9&&z.cT<1.8){z.slw=.02;face(6)}}return false}
 if(z.cT>0)return false;
 if(k=='leap'){if(pd>2.1&&pd<7&&!P.car&&see()){z.cT=rn(2.4,3.8)*df;sp(z,'crou',.34);send('an',{i:z.id,an:['Crouch_Idle_Loop',.36]});return true}z.cT=.15}
 else if(k=='giant'){if(pd>4&&pd<12&&see()&&Math.random()<.7){z.cT=rn(4.5,6.5)*df;z.ca=Math.atan2(dx,dz);sp(z,'wind',.95);send('line',{i:z.id,x:F2(z.x),z:F2(z.z),r:.9,len:F2(Math.min(11,pd+4)),a:F2(z.ca),t:.95,an:['Hit_Chest',.95]});sfx('roar2',.6,1.15,z.x,z.z);return true}if(pd<2.6+z.rad&&!P.car){z.cT=rn(3,4.4)*df;sp(z,'rest',1.25);send('slam',{i:z.id,x:F2(z.x+dx/pd),z:F2(z.z+dz/pd),r:2.3,t:.85,d:20,an:['TreeChopping_Loop',1.25]});return true}z.cT=.3}
 return false};
// 傷害倍率：盾牌擋正面、招式放空之後比較脆弱
G.hooks.mdm=(z,dx,dz)=>{if(z.weak)return 1.5;if(z.t.sh&&(dx||dz)&&!(z.down>0)&&!(z.sn>0)&&!(z.st>.3)){const f=dx*Math.sin(z.ry)+dz*Math.cos(z.ry);if(f<-.35){fx.spark(z.x+Math.sin(z.ry)*.6,1.2,z.z+Math.cos(z.ry)*.6,3);if(Math.random()<.6)sfx('metal3',.4,rn(.9,1.2),z.x,z.z);if(!(G.S.flags.shhint)){G.S.flags.shhint=1;G.say('盾牌擋住了。推開牠，或繞到背後打',1)}return .16}}return 1};
// 倒下時
G.hooks.mdie=z=>{const x=z.x,y=z.z,k=z.type;if(k=='fire')later(.5,()=>{if(!z.net)burn(x,y,1.05,4.5);fx.fire(x,y,1)});else if(k=='haz'){if(!z.net)later(.6,()=>send('gas',{x:F2(x),z:F2(y),r:2.5,t:9}));sfx('hiss',.7,1,x,y)}else if(k=='spit'){for(let i=0;i<8;i++)puff(x,1.3,y,{c:0x9adf3a,a:.5,vx:rn(-1.6,1.6),vz:rn(-1.6,1.6),vy:rn(.5,2),s0:.15,s1:.5,life:.6});pud(x,y,1.1,5)}
 else if(k=='nest'){for(let i=0;i<10;i++)fx.blood(x,1,y,rn(-1,1),rn(-1,1),3);sfx('rat1',.7,.9,x,y);if(!z.net)later(.35,()=>{for(let i=0,n=G.S.diff==3?2:3;i<n;i++){const a=rn(0,6.3),u=x+Math.sin(a)*.4,v=y+Math.cos(a)*.4,b=Gd.blocked(u,v),r=Zombie.get('rat',b?x:u,b?y:v,{mode:2});r.fl=rn(.2,.6);G.Z.push(r)}})}};

// ---- 酸液：飛過去、濺開、留一灘
let AC=[],FL=[],mG=null,mP=null;const geo=()=>mG||(mG=new T.IcosahedronGeometry(.13,1)),pg=()=>mP||(mP=(()=>{const g=new T.CircleGeometry(1,22),p=g.attributes.position;for(let i=1;i<p.count;i++){const k=.78+.3*Math.abs(Math.sin(i*2.7)*Math.cos(i*1.3));p.setXY(i,p.getX(i)*k,p.getY(i)*k)}g.rotateX(-PI/2);return g})());
const mt=()=>new T.MeshBasicMaterial({color:0x9ae83a,transparent:true,opacity:.95,depthWrite:false}),mq=()=>new T.MeshBasicMaterial({color:0x86c62c,transparent:true,opacity:.5,depthWrite:false});
function pud(x,z,r,t){if(!X.scene)return;const m=new T.Mesh(pg(),mq());m.position.set(x,(bldAt(x,z)?.07:.045)+(G.gy?.(x,z)||0),z);m.rotation.y=rn(0,6.3);m.scale.setScalar(.1);X.scene.add(m);AC.push({m,x,z,r,t,k:0,q:0})}
mrx.acid=(m,z)=>{const o=new T.Mesh(geo(),mt());X.scene.add(o);sfx('swing1',.4,.7,m.x0,m.z0);FL.push({o,m,t:0})};
export function reset(){for(const a of[...AC.map(a=>a.m),...FL.map(f=>f.o)])a.removeFromParent();AC=[];FL=[]}
export function tick(dt){const P=G.P;
 for(let i=FL.length-1;i>=0;i--){const f=FL[i],m=f.m;f.t+=dt/m.t;const u=Math.min(1,f.t);f.o.position.set(m.x0+(m.x-m.x0)*u,1.5*(1-u)+.05+Math.sin(u*PI)*1.1,m.z0+(m.z-m.z0)*u);if(Math.random()<dt*40)puff(f.o.position.x,f.o.position.y,f.o.position.z,{c:0x9adf3a,a:.4,s0:.08,s1:.2,life:.35});if(u>=1){f.o.removeFromParent();f.o.material.dispose();FL.splice(i,1);sfx('flesh2',.6,1.5,m.x,m.z);sfx('hiss',.35,1.5,m.x,m.z);for(let k=0;k<9;k++)puff(m.x,.15,m.z,{c:0x9adf3a,a:.55,vx:rn(-2,2),vz:rn(-2,2),vy:rn(.6,2.2),s0:.1,s1:.35,life:.5});if(me(m.x,m.z,m.r,m.d,{s:'acid'})&&Math.random()<.2&&!P.dead)G.say('酸液噴到你了，快離開那一灘',1);pud(m.x,m.z,m.r,5)}}
 for(let i=AC.length-1;i>=0;i--){const a=AC[i];a.t-=dt;a.q=Math.min(1,a.q+dt*6);a.m.scale.setScalar(a.r*a.q);a.m.material.opacity=.5*Math.min(1,a.t);if(a.t<=0){a.m.removeFromParent();a.m.material.dispose();AC.splice(i,1);continue}if(!P.dead&&!P.car&&!(P.roT>0)&&Math.hypot(P.x-a.x,P.z-a.z)<a.r*.92){P.slowT=Math.max(P.slowT||0,.3);if((a.k-=dt)<0){a.k=.55;P.hurt(3*[.8,1,1.2,.5][G.S.diff],a.x,a.z,'acid')}}if(Math.random()<dt*5)puff(a.x+rn(-.6,.6)*a.r,.08,a.z+rn(-.6,.6)*a.r,{c:0xa8e84a,a:.3,vy:.35,s0:.06,s1:.2,life:.6})}}

// ---- 感染犬：腦袋沿用老鼠那套（跑、繞、撲），身體是狗
const EY={husky:new Set(['207,224,234','12,11,10']),shiba:new Set(['217,207,192','12,9,6'])},GEO={};function sick(kd){if(GEO[kd])return GEO[kd];const b=A.geo[kd],h=new T.BufferGeometry();for(const k in b.attributes)h.setAttribute(k,b.attributes[k]);h.setIndex(b.index);const s=b.attributes.acol.array,p=b.attributes.position,d=new Uint8Array(s),ns=(x,y,z)=>{const v=Math.sin(x*12.9+y*78.2+z*37.7)*43758.5;return v-Math.floor(v)};for(let i=0,j=0;i<d.length;i+=4,j++){const x=p.getX(j),y=p.getY(j),z=p.getZ(j),l=(s[i]*.3+s[i+1]*.59+s[i+2]*.11),n=ns(Math.floor(x*4),Math.floor(y*4),Math.floor(z*4)),m=.42+.4*n;d[i]=Math.min(255,l*m*1.02);d[i+1]=Math.min(255,l*m*.98);d[i+2]=Math.min(255,l*m*.84);if(n>.74){d[i]=96+40*ns(x,y,z);d[i+1]=18;d[i+2]=14}/* 眼睛發紅光 */const e=s[i]+','+s[i+1]+','+s[i+2];if(EY[kd].has(e)&&y>2.16&&y<2.3&&z>1.9&&z<2.14&&Math.abs(x)>.08){d[i]=255;d[i+1]=64;d[i+2]=20;d[i+3]=255}}h.setAttribute('acol',new T.BufferAttribute(d,4,true));h.boundingSphere=b.boundingSphere;h.boundingBox=b.boundingBox;return GEO[kd]=h}
const dp=[];export class ZDog extends Rat{constructor(){super();const h=this.h=new Hound(Math.random()<.6?0:2);h.mesh.geometry=sick(h.kd);h.sz_=1.06;this.root=h.root;this.k={root:h.root,mesh:h.mesh};this.v='zdog'}
 reset(type,x,z,opt){const h=this.h;super.reset(type,x,z,opt);const t=this.t=ZT.zdog;this.type='zdog';this.v='zdog';this.s=.62;this.rad=.36;this.sz=1;this.spd=t.spd*rn(.9,1.1)*(G.S?.diff==3?.85:1);const df=[.8,1,1.25,.5][G.S?.diff??1];this.max=this.hp=opt.hp||t.hp*df*rn(.85,1.15);this.hunt=!!opt.hunt;this.sR=15;this.lpT=.36;this.lpS=6.6;this.hitR=1.1;this.rng=2.1;this.voice=rn(1,6);this.vis=true;h.dead=false;h.n=null;h.x=x;h.z=z;h.ry=this.ry;if(h.root.parent!==X.scene)X.scene.add(h.root);h.root.rotation.z=0;h.jy=0;h.play('idle');return this}
 alert(){if(this.mode==2)return;this.mode=2;this.lost=0;sfx('growl',.6,.72,this.x,this.z);for(const z of G.Z)if(z!==this&&!z.dead&&z.t.dog&&z.mode<2&&Math.hypot(z.x-this.x,z.z-this.z)<14){z.mode=2;z.lost=0}}
 damage(d,dx=0,dz=0,kn=.5,crit){if(this.dead||!(d>0))return;if(this.net){G.ev({e:'zh',i:this.id,d:+d.toFixed(1),x:+dx.toFixed(2),z:+dz.toFixed(2),k:+kn.toFixed(2),c:crit?1:0});fx.blood(this.x,.45,this.z,dx,dz,4);return}if(G.net&&d>4)G.net.fx.push([this.id,crit?1:0]);if(this.mode<2)this.alert();this.hp-=d;fx.blood(this.x,.45,this.z,dx,dz,crit?7:4);this.kx+=dx*kn*3;this.kz+=dz*kn*3;if(d>10)this.st=Math.max(this.st,.3);if(this.hp<=0)this.die(dx,dz,kn);else if(Math.random()<.5)sfx('whine',.45,.72,this.x,this.z)}
 afx(o){if(this.dead||this.net)return;if(o.s)this.st=Math.max(this.st,o.s);if(o.b)this.damage(8+o.b*3,0,0,0)}
 die(dx=0,dz=0,kn=1){super.die(dx,dz,kn);this.h.play('die',1.5,.08);this.yv=null;this.yy=0;this.rl=0;if(!this.net&&!this.by)G.S.kills++}
 squeak(v){sfx(Math.random()<.5?'growl':'bark2',v*.9,rn(.62,.75),this.x,this.z)}
 update(dt,n){const a=super.update(dt,n),h=this.h;h.x=this.x;h.z=this.z;h.ry=this.ry;h.jy=this.dead?0:(this.yy||0)*1.4;h.hid=!(this.dead||this.vis||X.tp&&this.pd<34);h.lt=!this.dead&&this.mode==2?this.tg:null;h.wag=0;if(!this.dead){const v=Math.hypot(this.vx,this.vz);if(this.lp>0||this.ac==2)h.play('bite',2.2,.06);else h.play(v>2.2?'run':v>.25?'walk':'idle',v>2.2?clamp(v/4.2,.7,1.5):v>.25?clamp(v/1.1,.6,1.8):1)}h.draw(dt);if(!a)h.root.visible=false;return a}
 pose(dt){const v=Math.hypot(this.vx,this.vz);if(v>.25)this.ry+=angd(this.ry,Math.atan2(this.vx,this.vz))*(1-Math.exp(-dt*11));this.ph+=dt*2}
 remove(){this.h.root.visible=false;this.id=0;if(dp.length<8)dp.push(this);else this.h.kill()}}
Zombie.dog=(x,z,opt)=>(dp.pop()||new ZDog()).reset('zdog',x,z,opt||{});
export const stock=n=>{if(dp.length>=n)return false;const d=new ZDog();d.h.root.visible=false;dp.push(d);return true};
