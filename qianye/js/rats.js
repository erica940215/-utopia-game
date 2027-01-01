// 感染老鼠：成群、跑得快、打一下就死。和殭屍放在同一個清單裡，所以槍、近戰、爆炸都打得到
import {A,T} from './assets.js';
import {X,fx,puff,seen} from './gfx.js';
import {G,Zombie,nid,rn,pick,clamp,angd,nearP,numK} from './actors.js';
import {Gd,UZ} from './town.js';
import {ratMat} from './models8.js';
import {ZT} from './data.js';
import {sfx} from './sfx.js';
const pool=[],MAX=72,NB=[0,0,0],o={x:0,z:0,out:0};let im=null,ia=null,sq=0;
const isU=z=>z>UZ-2;
const squeak=(v,x,z,r=1)=>{const t=performance.now();if(t-sq<130)return;sq=t;sfx(Math.random()<.5?'rat1':'rat2',v,rn(.85,1.2)*r,x,z)};
export class Rat{squeak(v){squeak(v,this.x,this.z)}afx(){}constructor(){this.root=new T.Object3D();this.m={userData:{flash:{value:0}},dispose(){}};this.v='rat';this.k={root:this.root,mesh:{skeleton:{dispose(){}}}}}
 reset(type,x,z,opt){const t=this.t=ZT.rat;this.type='rat';this.id=opt.id||nid();this.y=.2;this.net=!!opt.id;this.nb=null;this.by=0;this.tg=null;this.ac=0;this.sr=1;this.loot=null;this.s=.3;this.rad=.24;this.arm=0;this.x=x;this.z=z;this.ry=rn(0,6.3);this.max=this.hp=1;this.sz=rn(.86,1.18);this.spd=t.spd*rn(.88,1.12);this.cd=rn(.3,1);this.st=0;this.vx=this.vz=this.kx=this.kz=0;this.mode=opt.mode||0;this.tx=opt.tx??x;this.tz=opt.tz??z;this.tm=rn(.2,2);this.sT=rn(0,.3);this.voice=rn(.5,7);this.home=opt.home||null;this.hunt=false;this.vis=true;this.dead=false;this.dt=0;this.down=0;this.rage=0;this.pend=0;this.hold=0;this.pd=99;this.ph=rn(0,6);this.run=0;this.bk=0;this.lp=0;this.fl=0;this.rl=0;this.sd=Math.random();this.w=Math.random()<.5?1:-1;this.lost=0;this.sR=9.5;this.lpT=.26;this.lpS=4.6;this.hitR=.95;this.rng=1.25;this.yy=0;this.m.userData.flash.value=0;this.root.visible=true;return this}
 wake(x,z,t=5){if(this.mode==2||this.net)return;this.mode=1;this.tx=x;this.tz=z;this.tm=t}
 alert(){if(this.mode==2)return;this.mode=2;this.lost=0;squeak(.5,this.x,this.z);for(const z of G.Z)if(z!==this&&!z.dead&&z.t.rat&&z.mode<2&&Math.hypot(z.x-this.x,z.z-this.z)<6)z.mode=2}
 fall(){}flinch(){}dress(){}undress(){}
 damage(d,dx=0,dz=0,kn=.5){if(this.dead||!(d>0))return;if(this.net){G.ev({e:'zh',i:this.id,d:1,x:+dx.toFixed(2),z:+dz.toFixed(2),k:1,c:0});fx.blood(this.x,.2,this.z,dx,dz,4);return}this.die(dx,dz,kn)}
 die(dx=0,dz=0,kn=1){this.dead=true;this.dt=0;this.kx=(dx||rn(-.4,.4))*rn(2,4)*Math.min(1.6,.6+kn*.4);this.kz=(dz||rn(-.4,.4))*rn(2,4)*Math.min(1.6,.6+kn*.4);this.yv=rn(1.6,3);this.yy=.05;this.spn=rn(-9,9);this.m.userData.flash.value=0;if(!this.net){G.hooks.kill?.(this);if(G.net)G.ev({e:'zd',i:this.id,x:+dx.toFixed(2),z:+dz.toFixed(2),b:this.by,l:{},p:[+this.x.toFixed(2),+this.z.toFixed(2)]})}fx.blood(this.x,.2,this.z,dx,dz,6);fx.pool(this.x,this.z,rn(.22,.34)*(this.t.dog?1.8:1));this.t.dog?sfx('whine',.6,.6,this.x,this.z):sfx('rat2',.55,rn(1.15,1.4),this.x,this.z);sfx('flesh2',.35,1.4,this.x,this.z);
  // 死了幾隻，剩下的會先嚇跑
  if(!this.net)for(const z of G.Z)if(z!==this&&!z.dead&&z.t.rat&&Math.hypot(z.x-this.x,z.z-this.z)<4&&Math.random()<.3)z.fl=rn(.8,2)}
 mv(vx,vz,dt){const nx=this.x+vx*dt,nz=this.z+vz*dt,b=Gd.blocked(this.x,this.z);let h=0;if(b||!Gd.blocked(nx,this.z))this.x=nx;else h=1;if(b||!Gd.blocked(this.x,nz))this.z=nz;else h=1;return h}
 update(dt,n){if(!this.net&&!this.dead){const k=numK().m;if(k!==(this.ck||1)){const q=k/(this.ck||1);this.max*=q;this.hp*=q;this.ck=k}}this.pd=Math.hypot(G.P.x-this.x,G.P.z-this.z)||.01;if(this.dead){this.dt+=dt;if(this.yv!=null&&!this.t.dog){this.yv-=12*dt;this.yy+=this.yv*dt;this.rl+=this.spn*dt;if(this.yy<=0){this.yy=0;this.yv=null;this.rl=Math.PI*(Math.random()<.5?1:-1)*rn(.42,.58)}}const q=Math.exp(-dt*5);this.mv(this.kx,this.kz,dt);this.kx*=q;this.kz*=q;this.run*=q;this.root.visible=true;return this.dt<(this.t.dog?45:16)&&this.pd<60}
  if(this.net)return this.puppet(dt,n);
  const P=this.tg=G.mates.length?nearP(this.x,this.z,1):G.P,same=isU(P.z)===isU(this.z),dx=P.x-this.x,dz=P.z-this.z,pd=Math.hypot(dx,dz)||.01;this.cd-=dt;this.st-=dt;this.fl-=dt;this.bk-=dt;
  if((this.sT-=dt)<0){this.sT=.24;const cl=same&&pd<18&&Gd.los(this.x,this.z,dx/pd,dz/pd,pd)>=pd-.3;if(P===G.P)this.see(cl);else this.see();const R=(P.crouch?.53:1)*this.sR*(P.run?1.25:1)*[.85,1,1.1,.7][G.S.diff];if(!P.dead&&cl&&pd<R){this.alert();this.lost=0}else if(this.mode==2&&!this.hunt&&(this.lost+=.24)>(P.dead?1:5)){this.mode=0;this.tm=rn(.4,2)}}
  let tx=0,tz=0,sp=0;if(this.mode&&(this.voice-=dt)<0){this.voice=rn(1.2,4.5);this.squeak(.32)}
  if(this.lp>0){/* 撲上去 */this.lp-=dt;sp=this.lpS;tx=this.lx;tz=this.lz;this.yy=Math.sin(clamp(1-this.lp/this.lpT,0,1)*Math.PI)*.34;if(this.lp<=0){this.yy=0;if(!P.dead&&same&&!P.car&&Math.hypot(P.x-this.x,P.z-this.z)<this.hitR){G.hooks.bite(this.t.dmg*(this.ck||1)*[.75,1,1.2,.5][G.S.diff],this,P);this.squeak(.5)}this.bk=rn(.35,.8);this.w=-this.w}}
  else if(this.hold>0){this.hold-=dt}
  else if(this.fl>0||this.bk>0){tx=-dx/pd;tz=-dz/pd;const a=this.w*(this.fl>0?.35:.9),c=Math.cos(a),k=Math.sin(a);[tx,tz]=[tx*c+tz*k,tz*c-tx*k];sp=this.spd*(this.fl>0?1.05:.85)}
  else if(this.mode==2&&same){const br=(P.nav||G.nav).dir(this.x,this.z,o);tx=o.x;tz=o.z;/* 狗會撞門 */if(this.t.dog&&br&&br.hp>0&&!br.open&&this.cd<=0){this.cd=this.t.rate;G.hooks.smash(br,this.t.dmg*(this.ck||1)*[.42,.52,.72,.28][G.S.diff],this)}if(pd<3.2&&Gd.los(this.x,this.z,dx/pd,dz/pd,pd)>=pd-.3){tx=dx/pd;tz=dz/pd}/* 左右亂竄 */const a=Math.sin(this.ph*.23+this.sd*20)*(pd>1.6?.62:.15),c=Math.cos(a),k=Math.sin(a);[tx,tz]=[tx*c+tz*k,tz*c-tx*k];sp=this.spd;if(pd<this.rng&&!P.dead){sp*=.35;if(this.cd<=0&&!P.car){this.cd=this.t.rate*rn(.85,1.4);this.lp=this.lpT;this.lx=dx/pd;this.lz=dz/pd}}}
  else if(this.mode==1){this.tm-=dt;const ex=this.tx-this.x,ez=this.tz-this.z,e=Math.hypot(ex,ez);if(e<1.2||this.tm<0)this.mode=0;else{const N=G.nav;if(N.ok&&Math.hypot(N.x-this.tx,N.z-this.tz)<6){N.dir(this.x,this.z,o);tx=o.x;tz=o.z}else{tx=ex/e;tz=ez/e}sp=this.spd*.72}}
  else if((this.tm-=dt)<0){/* 平常：竄一小段、停下來聞 */this.go=!this.go;this.tm=this.go?rn(.25,.9):rn(.5,3);if(this.go){const a=this.ry+rn(-1.6,1.6);this.gx=Math.sin(a);this.gz=Math.cos(a)}if(!this.t.dog&&this.pd<14&&Math.random()<.12)squeak(.16,this.x,this.z)}
  else if(this.go){tx=this.gx;tz=this.gz;sp=1.9}
  if(this.st>0)sp*=.2;const q=1-Math.exp(-dt*(this.lp>0?30:11));this.vx+=(tx*sp-this.vx)*q;this.vz+=(tz*sp-this.vz)*q;
  let sx=0,sz=0;for(let i=(n+G.tick)%2;i<G.Z.length;i+=2){const z=G.Z[i];if(z===this||z.dead)continue;const ex=this.x-z.x,ez=this.z-z.z,d2=ex*ex+ez*ez,rr=z.t.rat?.42:.55;if(d2<rr*rr&&d2>1e-5){const e=Math.sqrt(d2),u=(rr-e)/e;sx+=ex*u;sz+=ez*u}}
  if(this.mv(this.vx+this.kx+sx*6,this.vz+this.kz+sz*6,dt)&&this.go){this.go=0;this.tm=.1}this.kx*=Math.exp(-dt*7);this.kz*=Math.exp(-dt*7);this.pose(dt);return true}
 see(c){if(c==null){const d=this.pd;c=d<20&&Gd.los(this.x,this.z,(G.P.x-this.x)/d,(G.P.z-this.z)/d,d,1)>=d-.4}this.vT=c?.9:(this.vT||0)-.24;this.vis=this.vT>0||this.pd<1.2}
 pose(dt){const v=Math.hypot(this.vx,this.vz);if(v>.25)this.ry+=angd(this.ry,Math.atan2(this.vx,this.vz))*(1-Math.exp(-dt*14));this.run+=(clamp(v/2.6,0,1)-this.run)*Math.min(1,dt*12);this.ph+=dt*(v>.2?6+v*7.5:0);this.root.visible=this.vis||X.tp&&this.pd<24}
 puppet(dt,n){const q=G.net&&this.nb?.at(G.net.view,NB);if(q){const h=Math.max(dt,.004),e=Math.min(1,dt*12);this.vx+=(clamp((q[0]-this.x)/h,-8,8)-this.vx)*e;this.vz+=(clamp((q[1]-this.z)/h,-8,8)-this.vz)*e;this.x=q[0];this.z=q[1];this.ry=q[2]}if((this.sT-=dt)<0){this.sT=.24;this.see()}this.yy=this.ac==2?.16:0;const r=this.ry;this.pose(dt);this.ry=r;if(this.mode&&(this.voice-=dt)<0){this.voice=rn(1.2,4.5);this.squeak(.32)}return true}
 remove(){this.root.visible=false;this.id=0;if(pool.length<40)pool.push(this)}}
Zombie.rat=(x,z,opt)=>(pool.pop()||new Rat()).reset('rat',x,z,opt||{});

// ---- 全部一起畫
const M4=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),P3=new T.Vector3(),S3=new T.Vector3();
export function start(){const g=A.geo.rat.clone();ia=new T.InstancedBufferAttribute(new Float32Array(MAX*4),4);ia.setUsage(T.DynamicDrawUsage);g.setAttribute('ia',ia);im=new T.InstancedMesh(g,ratMat(),MAX);im.instanceMatrix.setUsage(T.DynamicDrawUsage);im.count=0;im.frustumCulled=false;im.castShadow=false;im.receiveShadow=true;X.scene.add(im)}
export function draw(){if(!im)return;let n=0;for(const z of G.Z){if(!z.t.rat||n>=MAX||!z.root.visible||!z.dead&&!z.vis&&!X.tp||z.pd>46||!seen(z.x,.2,z.z,.6))continue;const y=(G.gy?.(z.x,z.z)||0),s=z.dead&&z.dt>13?-(z.dt-13)*.05:0;/* 在水裡只露出背 */P3.set(z.x,(y<-.2?-.2:y)+(z.yy||0)+(z.dead&&z.yv==null?.12*z.sz:0)+s,z.z);Q.setFromEuler(E.set(z.lp>0?-.35:0,z.ry,z.rl,'YXZ'));M4.compose(P3,Q,S3.setScalar(z.sz));im.setMatrixAt(n,M4);ia.setXYZW(n,z.ph%62.83,z.dead?0:z.run,z.sd,z.mode==2?0:z.go?.2:.8);n++}
 im.count=n;im.visible=n>0;if(n){im.instanceMatrix.needsUpdate=true;ia.needsUpdate=true}}
