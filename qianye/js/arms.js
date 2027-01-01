// 武器的拿法和特效：雙手握柄、刀口方向、弓弦、鐵鍊、火把、盾牌、噴火、飛出去的箭
import * as Ff from './ff.js';
import {A,T,prop} from './assets.js';
import {X,fx,puff} from './gfx.js';
import {G,rn,clamp,angd,lvl,bf} from './actors.js';
import {WEAPONS} from './data.js';
import {BOWS} from './models13.js';
import {Gd} from './town.js';
import {bldAt} from './stream.js';
import {sfx} from './sfx.js';
const V3=T.Vector3,V=new V3(),S=new V3(),E=new V3(),N=new V3(),ax=new V3(),t=new V3(),t2=new V3(),Y=new V3(0,1,0),W=new T.Matrix4(),q=new T.Quaternion(),q2=new T.Quaternion(),EU=new T.Euler(),PI=Math.PI;
const seg=(u,a,b)=>clamp((u-a)/(b-a),0,1),sm=x=>x*x*(3-2*x),lerp=(a,b,u)=>a+(b-a)*u;
// ---- 近戰怎麼拿。[握柄朝向, 刀口朝向, 右手握在模型的哪裡, 左手在柄上離右手多遠 [平常, 揮的時候], 收起來掛哪]
const HD={knife:['y','x',[0,.05,0],0,1],hammerw:['y','x',[0,.1,0],[.26,-.13]],crow:['y','z',[0,.16,0],[.26,-.12]],wrenchw:['y','x',[0,.05,0],0,1],machete:['z','x',[0,.029,-.2]],bat:['z','x',[.004,.071,-.34],[-.1,-.1]],axe:['y','-x',[.06,.28,0],[.32,-.2]],spear:['z','x',[-.007,.071,-.25],[.4,-.28]],shovel:['y','z',[0,.42,0],[.34,-.28]],
 pan:['-z','-y',[0,.045,.16],0,1],baton:['y','x',[0,.08,0],0,1],pipew:['y','x',[0,.14,0]],cleaver:['y','x',[0,.06,0],0,1],katana:['y','-x',[0,.2,0],[-.12,-.12]],sawbat:['z','x',[0,.071,-.32],[-.1,-.1]],guitar:['z','x',[-.025,.04,-.32],[-.1,-.1]],pickax:['y','x',[0,.22,0],[.32,-.14]],
 taser:['y','x',[0,.08,0],0,1],flail:['y','x',[0,.12,0]],sickle:['y','x',[0,.07,0],0,1],scythe:['y','x',[0,.6,0],[.36,-.3]],golf:['y','x',[0,.16,0],[-.09,-.09]],knuck:['y','x',[0,-.075,0],0,1],torch:['y','x',[0,.15,0]],pitch:['y','z',[0,.5,0],[.38,-.32]],chainw:['y','x',[0,.2,0],0,1],
 bokken:['y','x',[0,.13,0],[-.08,-.08]],rapier:['y','x',[0,.11,0],0,1],saber:['y','x',[0,.1,0],0,1],mace:['y','x',[0,.1,0]],tomah:['y','x',[0,.08,0],0,1],icep:['y','x',[0,.12,0]],hook:['y','x',[0,.08,0],0,1],stops:['y','z',[0,.42,0],[.34,-.3]],oar:['y','z',[0,.38,0],[.34,-.28]],hockey:['y','x',[0,.24,0],[.32,-.2]],umbr:['y','x',[0,.2,0]],beam:['y','x',[0,-.12,0],[.24,-.1]],anchorw:['y','x',[0,-.12,0],[.24,-.1]],shockb:['y','x',[0,-.02,0],0,1],hookw:['y','x',[0,0,0],0,1],gsword:['y','x',[0,.1,0],[.1,.1]],x:['y','x',[0,.1,0]]};
const AX={x:[1,0,0],'-x':[-1,0,0],y:[0,1,0],'-y':[0,-1,0],z:[0,0,1],'-z':[0,0,-1]},BQ={};
// 模型座標 → 握柄朝上、刀口朝 +x
const bq=id=>BQ[id]||(BQ[id]=(()=>{const h=HD[id]||HD.x,s=new V3(...AX[h[0]]),e=new V3(...AX[h[1]]),z=new V3().crossVectors(e,s);return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().set(e.x,e.y,e.z,0,s.x,s.y,s.z,0,z.x,z.y,z.z,0,0,0,0,1))})());
const place=(m,id,E_,S_)=>{N.crossVectors(E_,S_);W.makeBasis(E_,S_,N);m.quaternion.setFromRotationMatrix(W).multiply(bq(id))};
// 掛在別人手上時要用的握點：[模型是不是朝 z, x, y, z]
export const grip=id=>{const h=HD[id]||HD.x;return[h[0]=='z',...h[2]]};
export const CHN=id=>id=='chainw'||id=='flail';
// 做出手上那把。弓和鐵鍊是好幾塊拼起來的，才拉得動、甩得動
export function make(id){const w=WEAPONS[id];
 if(w.bow){const b=BOWS[w.bow],g=new T.Group(),o={b,s:[]};const add=(n)=>{const m=prop(n);g.add(m);return m};add(b.r);if(b.l){o.u=add(b.l);o.d=add(b.l);o.u.position.set(b.piv[0],b.piv[1],0);o.d.position.set(b.piv[0],-b.piv[1],0)}for(let i=0;i<2+(b.cab?2:0);i++)o.s.push(add(b.c));o.a=add(b.a);if(b.pch)o.p=add('pouch1');g.userData.bw=o;return g}
 if(CHN(id)){const g=new T.Group(),o={id,L:[]};o.st=prop(w.m);g.add(o.st);if(id=='flail'){o.h=prop('flailh');o.b=prop('flailb');g.add(o.h,o.b)}for(let i=0;i<(id=='flail'?3:10);i++){const m=prop('chseg');g.add(m);o.L.push(m)}g.userData.ch=o;return g}
 const m=prop(w.m);if(id=='torch')m.userData.tor=1;return m}
// ---- 近戰武器每一格放在哪。ik 是兩節手臂的反向運動
export function hold(P,m,id,ik){const h=HD[id]||HD.x,B=P.k.B,sc=WEAPONS[id].sc||1,s=Math.sin(P.ry),c=Math.cos(P.ry),dt=P.fdt||.016,ch=m.userData.ch;
 if(id=='shieldw')return shield(P,m,s,c,ik);
 const o=P.hE||(P.hE={s:new V3(s,.6,c),e:new V3(s*.4,-1,c*.4)});P.sw=(P.sw||0)+((P.one?1:0)-(P.sw||0))*(1-Math.exp(-dt*24));
 if(id=='torch'&&P.sw<.98){/* 火把舉在前面 */t.set(P.x+s*.36-c*.36,P.root.position.y+(P.crouch?.84:1.2),P.z+c*.36+s*.36);B.WrR.getWorldPosition(V);t.lerp(V,P.sw);ik(B.UpperArmR,B.LowerArmR,B.WrR,t,s,c,-1)}
 B.WrR.getWorldPosition(V);B.LowerArmR.getWorldPosition(t);ax.copy(V).sub(t).normalize();const two=h[3];
 if(id=='torch')S.set(s*.32,.94,c*.32);else if(two)S.set(s*.5+c*.42,.76,c*.5-s*.42);else S.set(s*.8,.62,c*.8);S.normalize().lerp(ax,P.sw).normalize();
 // 刀口跟著揮的方向走；沒在揮就朝前下方
 E.copy(S).sub(o.s);const sp=E.length()/Math.max(dt,.004);o.s.copy(S);if(sp>2.2&&P.sw>.4)E.normalize();else E.set(s*.45,-1,c*.45).normalize();E.addScaledVector(S,-E.dot(S));if(E.lengthSq()>.03)o.e.lerp(E.normalize(),1-Math.exp(-dt*20));E.copy(o.e).addScaledVector(S,-o.e.dot(S));if(E.lengthSq()<1e-4)E.set(-c,0,s);E.normalize();
 if(P.k.hd?.id){/* 寫實的手：握在拳頭中間 */B.HandR.getWorldPosition(V);B.Middle2R.getWorldPosition(t2);V.lerp(t2,.82)}else V.addScaledVector(ax,.055);const g=ch?.h||m;
 if(ch){ch.st.visible=false;for(const l of ch.L)l.visible=true;if(ch.b)ch.b.visible=ch.h.visible=true;m.position.set(0,0,0);m.quaternion.identity()}
 if(id!='chainw'){place(g,id,E,S);t.set(...h[2]).multiplyScalar(sc).applyQuaternion(g.quaternion);g.position.copy(V).sub(t)}
 if(ch){if(ch.h)t2.copy(V).addScaledVector(S,.468-h[2][1]);else t2.copy(V);chain(P,ch,t2,dt)}
 if(two&&!P.busy){t.copy(V).addScaledVector(S,lerp(two[0],two[1],P.sw));ik(B.UpperArmL,B.LowerArmL,B.PaL,t,s,c)}
 if(id=='torch')flameTop(P,m,dt)}
// 沒拿在手上：長的斜背在背後，短的插在腰邊
export function stow(P,m,id){const h=HD[id]||HD.x,B=P.k.B,w=WEAPONS[id],s=Math.sin(P.ry),c=Math.cos(P.ry),ch=m.userData.ch;let g=m;if(ch){g=ch.st;g.visible=true;for(const l of ch.L)l.visible=false;if(ch.b)ch.b.visible=ch.h.visible=false;m.position.set(0,0,0);m.quaternion.identity();P.chP=null}
 if(id=='shieldw'){B.Chest.getWorldPosition(V);m.quaternion.setFromEuler(EU.set(0,P.ry+PI,0,'XYZ'));m.position.set(V.x-s*.27,V.y-.12,V.z-c*.27);return}
 const G_=A.geo[w.m];if(!G_.boundingBox)G_.computeBoundingBox();G_.boundingBox.getCenter(t).multiplyScalar(w.sc||1);
 if(h[4]){B.UpperLegR.getWorldPosition(V);S.set(-s*.14,-1,-c*.14).normalize();N.set(-c,0,s);E.crossVectors(S,N).normalize();place(g,id,E,S);t.applyQuaternion(g.quaternion);g.position.set(V.x-c*.15-t.x,V.y-.04-t.y,V.z+s*.15-t.z)}
 else{B.Chest.getWorldPosition(V);S.set(-c*.5,.86,s*.5).normalize();N.set(-s,0,-c);E.crossVectors(S,N).normalize();place(g,id,E,S);t.applyQuaternion(g.quaternion);g.position.set(V.x-s*.2-t.x,V.y-.06-t.y,V.z-c*.2-t.z)}}
// ---- 盾牌：舉在身體前面，撞的時候往前推
function shield(P,m,s,c,ik){const B=P.k.B,dt=P.fdt||.016;P.sw=0;const o=P.one,u=o&&o.up=='Shield_Dash'?1-o.t/o.d:-1,ps=u>=0?Math.sin(PI*clamp(u*1.5,0,1)):0,y=P.root.position.y+(P.crouch?.62:.98);P.shY=(P.shY??y)+(y-(P.shY??y))*Math.min(1,dt*14);P.shK=(P.shK||0)*Math.exp(-dt*9);const f=.46+.3*ps-.12*(P.shK||0);
 m.quaternion.setFromEuler(EU.set(-.05-.1*ps+.12*(P.shK||0),P.ry+.06,0,'YXZ'));m.position.set(P.x+s*f+c*.03,P.shY+.02*ps,P.z+c*f-s*.03);
 t.set(.05,.0,-.15).applyQuaternion(m.quaternion).add(m.position);ik(B.UpperArmL,B.LowerArmL,B.WrL,t,s,c);t.set(-.12,-.12,-.15).applyQuaternion(m.quaternion).add(m.position);if(u<0||u>.6)ik(B.UpperArmR,B.LowerArmR,B.WrR,t,s,c,-1)}
// 擋下前面來的攻擊，回傳還剩多少傷害
export function guard(P,x,z,d){const w=WEAPONS.shieldw,e=P.wep?.();if(P.wid!='shieldw'||!P.drawn||e?.id!='shieldw'||x==null)return 1;const dx=x-P.x,dz=z-P.z,l=Math.hypot(dx,dz);if(l<.25||Math.abs(angd(P.ry,Math.atan2(dx,dz)))>1.15)return 1;P.shK=1;sfx('metal'+(1+(Math.random()*3|0)),.75,rn(.8,.95));for(let i=0;i<3;i++)fx.spark(P.x+dx/l*.5,rn(.8,1.3),P.z+dz/l*.5,1);e.dur-=d*.16+.6;if(e.dur<=0){const S=G.S;S.weps.splice(S.weps.indexOf(e),1);S.cur=-1;P.setW();G.say('防暴盾被打破了！',1);sfx('glass1',.9)}G.hooks.hud?.();return w.grd}
// ---- 鐵鍊：一節一節算，會甩、會垂、會拖在地上
const SGL=.0915;
function chain(P,o,a,dt){const n=o.L.length+1,b=o.b?.075:0;let c=P.chP;if(!c||c.n!==n||Math.hypot(c.p[0]-a.x,c.p[2]-a.z)>1.6){c=P.chP={n,p:new Float32Array(n*3),q:new Float32Array(n*3)};for(let i=0;i<n;i++){c.p[i*3]=c.q[i*3]=a.x;c.p[i*3+1]=c.q[i*3+1]=a.y-i*SGL;c.p[i*3+2]=c.q[i*3+2]=a.z}}
 const p=c.p,k=c.q,st=Math.min(4,Math.max(1,Math.ceil(dt/.017))),h=Math.min(.02,dt/st),gy=P.root.position.y+.03,sw=P.sw||0,F=(o.b?95:120)*sw;
 for(let j=0;j<st;j++){p[0]+=(a.x-p[0])*(j+1)/st;p[1]+=(a.y-p[1])*(j+1)/st;p[2]+=(a.z-p[2])*(j+1)/st;for(let i=1;i<n;i++){const f=i/(n-1)*F;for(let d=0;d<3;d++){const x=i*3+d,v=(p[x]-k[x])*.965;k[x]=p[x];p[x]+=clamp(v,-.32,.32)+((d==1?-11:0)+f*(d==0?ax.x:d==1?ax.y+.18:ax.z))*h*h}if(p[i*3+1]<gy)p[i*3+1]=gy}
  for(let r=0;r<7;r++)for(let i=1;i<n;i++){const u=i*3,e=u-3,x=p[u]-p[e],y=p[u+1]-p[e+1],z=p[u+2]-p[e+2],l=Math.sqrt(x*x+y*y+z*z)||1e-4,g=(l-SGL)/l,A_=i==1?0:.5,B_=i==1?1:.5;p[e]+=x*g*A_;p[e+1]+=y*g*A_;p[e+2]+=z*g*A_;p[u]-=x*g*B_;p[u+1]-=y*g*B_;p[u+2]-=z*g*B_}}
 for(let i=0;i<n-1;i++){const u=i*3,m=o.L[i];t.set(p[u+3]-p[u],p[u+4]-p[u+1],p[u+5]-p[u+2]);const l=t.length()||1e-4;t.divideScalar(l);m.quaternion.setFromUnitVectors(Y,t);if(i&1)m.quaternion.multiply(q2.setFromAxisAngle(Y,PI/2));m.position.set((p[u]+p[u+3])/2,(p[u+1]+p[u+4])/2,(p[u+2]+p[u+5])/2)}
 if(o.b){const u=(n-1)*3;t.set(p[u-3]-p[u],p[u-2]-p[u+1],p[u-1]-p[u+2]).normalize();o.b.quaternion.setFromUnitVectors(Y,t);o.b.position.set(p[u]-t.x*b,p[u+1]-t.y*b,p[u+2]-t.z*b);if(o.b.position.y<gy+.05)o.b.position.y=gy+.05}}
// ---- 弓和彈弓：左手拉弦。R 是裝箭的進度
export function bow(P,m,w,R,dx,dz,ik){const o=m.userData.bw;if(!o)return;const b=o.b,dt=P.fdt||.016,sl=!!b.pch,mt=P.mt&&P.mag==null,mag=P.mt?(P.mag??1):P.wep()?.mag||0,rd=mag>0&&P.recoil<(mt?.02:.6),u=R?1-P.rel/P.relD:-1,want=u>=0?sm(seg(u,sl?.5:.64,.98)):rd?1:0;P.bd=want<(P.bd||0)?want:lerp(P.bd||0,want,1-Math.exp(-dt*16));
 string(o,P.bd,u<0?rd:u>(sl?.44:.56),u<0&&P.recoil>.12?Math.sin(P.recoil*60)*.02*P.recoil:0);
 const nx=lerp(b.nk[0],b.nk[1],P.bd);t.set(nx-.03,b.y-.035,.012).applyQuaternion(m.quaternion).add(m.position);if(u>=0){const h=u<.3?sm(seg(u,.04,.26)):1-sm(seg(u,sl?.3:.4,sl?.46:.6));if(h>0){/* 伸手去背後的箭袋、腰上的袋子拿 */const B=P.k.B;if(sl){B.Hips.getWorldPosition(t2);t2.x+=dz*.2+dx*.06;t2.z+=-dx*.2+dz*.06}else{B.Chest.getWorldPosition(t2);t2.x+=dz*.2-dx*.05;t2.z+=-dx*.2-dz*.05;t2.y+=.3}t.lerp(t2,h)}}ik(P.k.B.UpperArmL,P.k.B.LowerArmL,P.k.B.WrL,t,dx,dz)}
// 弦、弓臂和箭的樣子。d 拉開多少 a 有沒有搭箭 v 放箭後的抖動
export function string(o,d,a,v=0){const b=o.b,nx=lerp(b.nk[0],b.nk[1],d)+v;const li=(m,x0,y0,z0,x1,y1,z1)=>{t.set(x1-x0,y1-y0,z1-z0);const l=t.length()||1e-4;m.quaternion.setFromUnitVectors(Y,t.divideScalar(l));m.scale.set(b.s,l,b.s);m.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2)};
 if(b.l){const f=b.fx*d-v*.4;o.u.rotation.z=f;o.d.rotation.set(PI,0,0);o.d.rotation.z=-f;o.d.quaternion.setFromAxisAngle(N.set(0,0,1),-f).multiply(q2.setFromAxisAngle(E.set(1,0,0),PI));const c=Math.cos(f),s=Math.sin(f),tx=b.tip[0]*c-b.tip[1]*s+b.piv[0]-(b.cab?.04:0),ty=b.tip[0]*s+b.tip[1]*c+b.piv[1];li(o.s[0],tx,ty,0,nx,b.y,0);li(o.s[1],nx,b.y,0,tx,-ty,0);if(b.cab){li(o.s[2],tx+.055,ty,.006,tx+.055,-ty,.006);li(o.s[3],tx+.062,ty,-.006,tx+.062,-ty,-.006)}}
 else b.fork.forEach((p,i)=>li(o.s[i],p[0],p[1],p[2],nx,b.y-.02*d,p[2]*.2));
 if(o.p)o.p.position.set(nx-.004,b.y-.02*d,0);o.a.visible=!!a;o.a.position.set(nx+(b.pch?.006:0),b.y-(b.pch?.02*d:0),b.pch?0:.012)}
// ---- 火把：火焰和跟著走的光。沒更新的燈會自己關掉
const LP=new Map();
function flameTop(P,m,dt){m.updateMatrixWorld();t.set(0,.56,0).applyMatrix4(m.matrixWorld);const vx=P.vx||0,vz=P.vz||0;let l=LP.get(P);if(!l){l={x:0,y:0,z:0,i:0,r:14,c:0xff9a48,always:1,fire:1,flick:1,core:1,k:0};LP.set(P,l);G.lamps.push(l);G.ltT=0}l.x=t.x+Math.sin(P.ry)*.55;l.y=t.y+.75;l.z=t.z+Math.cos(P.ry)*.55;l.i=Math.min(24,l.i+dt*70);l.tk=G.tick;
 l.k+=dt*46;while(l.k>1){l.k--;puff(t.x+rn(-.03,.03),t.y+rn(-.04,.03),t.z+rn(-.03,.03),{vx:vx*.35+rn(-.12,.12),vy:rn(.7,1.5),vz:vz*.35+rn(-.12,.12),c:Math.random()<.55?0xff7a22:0xffb84a,a:2.3,s0:rn(.1,.17),s1:.02,life:rn(.22,.42),add:true})}if(Math.random()<dt*3)puff(t.x,t.y+.35,t.z,{vy:.8,vx:vx*.2,vz:vz*.2,c:0x3a3632,a:.2,s0:.1,s1:.5,life:1.1});
 if(P===G.P&&!G.paused){const S=G.S,e=P.wep();if(e?.id=='torch'){e.dur-=dt*(S.rain&&!bldAt(P.x,P.z)&&!G.un?1.5:.55);if((l.sT=(l.sT||0)-dt)<0){l.sT=rn(.5,.9);sfx('flame',.045,rn(.7,.9));G.hooks.hud?.()}if(e.dur<=0){S.weps.splice(S.weps.indexOf(e),1);S.cur=-1;P.setW();G.say('火把燒完了',1);sfx('hiss',.3,1.4);G.hooks.hud?.()}}}}
// 兩手沒空的時候：搜東西、坐著，就先插在旁邊；搬東西時夾在肩膀上
export function plant(P,m){const s=Math.sin(P.ry),c=Math.cos(P.ry),y=P.root.position.y,cy=!!G.carry&&P===G.P;P.sw=0;if(cy){P.k.B.Chest.getWorldPosition(V);S.set(-c*.3,.95,s*.3).normalize();E.set(s,0,c);E.addScaledVector(S,-E.dot(S)).normalize();place(m,'torch',E,S);m.position.set(V.x-c*.26,V.y-.1,V.z+s*.26)}else{S.set(-c*.12,.99,s*.12).normalize();E.set(s,0,c);E.addScaledVector(S,-E.dot(S)).normalize();place(m,'torch',E,S);m.position.set(P.x-c*.55+s*.1,y+.12,P.z+s*.55+c*.1)}m.visible=true;flameTop(P,m,P.fdt||.016)}
export const lit=P=>P.wid=='torch'&&!!P.wm?.visible;
// ---- 打中之後：電暈、流血、著火、倒地
export function after(z,w){if(z.dead)return;const o={};let n=0;if(w.stun){o.s=w.stun;n=1;sfx('zap',.55,rn(1.1,1.3),z.x,z.z);for(let i=0;i<4;i++)fx.spark(z.x+rn(-.2,.2),rn(.8,1.5),z.z+rn(-.2,.2),2,0x9fd4ff);X.muz.position.set(z.x,1.4,z.z);X.muz.intensity=8}if(w.bld){o.l=w.bld;n=1}if(w.slp){o.s=w.slp*(z.t.boss?.2:1);if(!z.t.boss)o.k=1;n=1;for(let i=0;i<5;i++)puff(z.x+rn(-.2,.2),1.9,z.z+rn(-.2,.2),{c:0x9ad88a,a:.4,s0:.1,s1:.4,life:1.2,vy:.5})}if(w.ign){o.b=w.ign;n=1;for(let i=0;i<4;i++)fx.fire(z.x+rn(-.2,.2),z.z+rn(-.2,.2),.8)}if(w.kd&&Math.random()<w.kd){o.k=1;n=1}if(n)z.afx?.(o)}
// ---- 電弧：跳到旁邊幾隻，畫幾段閃電
export function bolt(x,y,z,ex,ey,ez,c=0x9fe0ff){let a=[x,y,z];const n=4;for(let i=1;i<=n;i++){const u=i/n,j=i<n?.22:0,b=[x+(ex-x)*u+rn(-j,j),y+(ey-y)*u+rn(-j,j),z+(ez-z)*u+rn(-j,j)];fx.tracer(...a,...b,c);a=b}}
export function chainZ(z,w,d){const hit=new Set([z]);let c=z;for(let i=0;i<w.chn;i++){let b=null,bd=5;for(const e of G.Z){if(e.dead||hit.has(e))continue;const q=Math.hypot(e.x-c.x,e.z-c.z);if(q<bd&&(q<1||Gd.los(c.x,c.z,(e.x-c.x)/q,(e.z-c.z)/q,q,1)>=q-.4)){bd=q;b=e}}if(!b)break;bolt(c.x,1.2,c.z,b.x,1.2,b.z);b.damage(d*(.75-.15*i),(b.x-c.x)/bd,(b.z-c.z)/bd,.4);if(!b.dead)b.afx?.({s:w.stun});fx.spark(b.x,1.3,b.z,2,0x9fd4ff);hit.add(b);c=b}}
// ---- 噴火器。mine：自己噴的才算傷害
export function spray(P,w,mine,k=2){const s=Math.sin(P.ry),c=Math.cos(P.ry),y=(P.crouch?.96:1.3)+(P.root?.position.y||0),d0=.35+w.muz,x=P.x+s*d0,z=P.z+c*d0;const wl=Gd.los(P.x,P.z,s,c,w.range,1);
 for(let i=0;i<k;i++){const v=rn(10.5,15)*Math.min(1,wl/6.2+.25);puff(x+s*rn(0,.25),y,z+c*rn(0,.25),{vx:s*v+c*rn(-1.7,1.7),vy:rn(-.7,1.2),vz:c*v-s*rn(-1.7,1.7),c:Math.random()<.5?0xff7418:0xffc452,a:2.3,s0:.13,s1:rn(1.15,1.8),life:rn(.44,.66),add:true,drag:1.5})}
 if(Math.random()<.16*k)puff(x+s*3,y+.4,z+c*3,{vx:s*2,vy:1.6,vz:c*2,c:0x2a2622,a:.26,s0:.5,s1:1.8,life:1.4});if(Math.random()<.1*k)fx.fire(P.x+s*Math.min(wl-.4,rn(3,w.range)),P.z+c*Math.min(wl-.4,rn(3,w.range)),1.1);X.muz.position.set(x+s*1.6,y+.4,z+c*1.6);X.muz.intensity=11;P.flT=(P.flT||0)-w.rate*k/2;if(P.flT<=0){P.flT=.23;sfx('flame',.5,rn(.92,1.08),P.x,P.z)}
 if(!mine)return;P.flN=(P.flN||0)+1;if(P.flN%3)return;if(Ff.on())Ff.arc(P,w.range-.4,.42,w.dmg*3);for(const e of G.Z){if(e.dead)continue;const a=e.x-P.x,b=e.z-P.z,d=Math.hypot(a,b)||.01;if(d>w.range+e.rad||(a*s+b*c)/d<(d<1.5?.55:.86)||Gd.los(P.x,P.z,a/d,b/d,d)<d-.5)continue;e.damage((e.t.fp?.12:1)*w.dmg*3*(1+.03*lvl('gun')+.05*bf('gun')),a/d,b/d,.12);if(!(e.bu>2.2))e.afx?.({b:4})}const H=[...G.npc||[],...G.hu||[],...G.wl||[]];for(const n of H){if(n.dead)continue;const a=n.x-P.x,b=n.z-P.z,d=Math.hypot(a,b)||.01;if(d>w.range||(a*s+b*c)/d<.88)continue;n.hu?G.hooks.hush(n,w.dmg*2,a/d,b/d):n.wl?n.shot(w.dmg*2,a/d,b/d):0}
 if(wl<w.range-.3)G.hooks.swing?.({...w,dmg:w.dmg*1.6,quiet:1},null)}
// ---- 飛出去的箭、鋼珠、釘子
const FY=[],PO={};
export function fly(kind,x,y,z,ex,ey,ez,v=58){const L=Math.hypot(ex-x,ey-y,ez-z);if(L<.2)return;const P_=PO[kind]||(PO[kind]=[]);let m=P_.pop();if(!m)m=prop(kind);m.visible=true;m.position.set(x,y,z);m.rotation.set(0,-Math.atan2(ez-z,ex-x),Math.asin(clamp((ey-y)/L,-1,1)),'YZX');X.scene.add(m);FY.push({m,kind,x,y,z,ex,ey,ez,t:0,d:Math.max(.03,L/v)})}
export function tick(dt){for(let i=FY.length-1;i>=0;i--){const f=FY[i];f.t+=dt/f.d;if(f.t>=1){f.m.removeFromParent();PO[f.kind].push(f.m);FY.splice(i,1);continue}f.m.position.set(f.x+(f.ex-f.x)*f.t,f.y+(f.ey-f.y)*f.t,f.z+(f.ez-f.z)*f.t)}
 for(const[P,l]of LP)if(G.tick-l.tk>2){LP.delete(P);const i=G.lamps.indexOf(l);if(i>=0)G.lamps.splice(i,1);G.ltT=0}}
export function reset(){for(const f of FY)f.m.removeFromParent();FY.length=0;LP.clear()}
