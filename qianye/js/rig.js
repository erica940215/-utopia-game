// 動作細節：在播好的動作上面再加一層。傾身、看人、呼吸、跛腳、中彈往後甩、換彈的手、拋殼、槍上的配件、身上的裝備
import {A,T,U,prop,paintMat} from './assets.js';
import {X} from './gfx.js';
import {WEAPONS,MODS,ITEMS,modsOf} from './data.js';
import {sfx,ear} from './sfx.js';
import * as Lk from './look.js';
import {has as hasHQ} from './hq.js';
import {GFH,GFL} from './gunfit.js';
const PI=Math.PI,cl=(x,a,b)=>Math.min(b,Math.max(a,x)),rn=(a,b)=>a+Math.random()*(b-a);
const ang=(a,b)=>{let d=(b-a)%(PI*2);if(d>PI)d-=PI*2;if(d<-PI)d+=PI*2;return d};
const P_=new T.Quaternion(),E_=new T.Quaternion(),I_=new T.Quaternion(),eu=new T.Euler(0,0,0,'YXZ'),V=new T.Vector3(),V2=new T.Vector3(),M4=new T.Matrix4();
const TR=['Hips','Abdomen','Torso','Chest','Neck','Head','ShoulderL','ShoulderR','UpperArmL','LowerArmL','UpperArmR','LowerArmR','UpperLegL','LowerLegL','UpperLegR','LowerLegR'];
// 混合器不會重寫沒變化的骨頭，所以每次先放回原位，播完動作再記下來，最後才加上自己的轉動
export class Rig{constructor(k){this.root=k.root;this.B=k.B;this.b=TR.map(n=>k.B[n]);this.q=this.b.map(b=>b.quaternion.clone())}
 pre(){for(let i=0;i<this.b.length;i++)this.b[i].quaternion.copy(this.q[i])}
 post(){for(let i=0;i<this.b.length;i++)this.q[i].copy(this.b[i].quaternion)}
 // 用角色自己的方向轉一根骨頭：x 往前傾、y 往左轉、z 往右倒
 turn(n,x,y,z){const b=this.B[n];P_.identity();for(let p=b.parent;p&&p!==this.root;p=p.parent)P_.premultiply(p.quaternion);eu.set(x,y,z);E_.setFromEuler(eu);I_.copy(P_).invert();b.quaternion.premultiply(P_).premultiply(E_).premultiply(I_)}
 // 往原本站直的姿勢收一點，用在跛腳
 ease(n,k){const b=this.B[n],j=A.chars.joints.find(j=>j.n.replace('.','')==n);if(j)b.quaternion.slerp(E_.fromArray(j.q),k)}}
// 彈簧：受力之後甩過去再晃回來
export class Spring{constructor(k=130,c=13){this.k=k;this.c=c;this.x=this.y=this.z=this.vx=this.vy=this.vz=0}
 hit(x,y,z){this.vx+=x;this.vy+=y;this.vz+=z}
 tick(dt){for(let n=dt>.02?2:1,h=dt/n;n--;){this.vx+=(-this.k*this.x-this.c*this.vx)*h;this.vy+=(-this.k*this.y-this.c*this.vy)*h;this.vz+=(-this.k*this.z-this.c*this.vz)*h;this.x+=this.vx*h;this.y+=this.vy*h;this.z+=this.vz*h}return this}
 get on(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.vx)*.05+Math.abs(this.vz)*.05>.002}}

// ---- 彈殼、空彈匣：彈出去、落地、滾幾下，過一會消失
const BN=56,bt=[];let bm=null,bi=0,bd=0;const KD={br:[.0065,.03,.0065,.78,.55,.2],sh:[.012,.055,.012,.55,.09,.06],rf:[.0062,.05,.0062,.74,.5,.18],mg:[.022,.15,.03,.05,.052,.055],gr:[.02,.06,.02,.6,.45,.15]},qa=new T.Quaternion(),va=new T.Vector3(),sa=new T.Vector3(),ca=new T.Color();
export const bits={
 init(s){if(!bm){const g=new T.CylinderGeometry(1,1,1,7);g.scale(1,1,1);bm=new T.InstancedMesh(g,new T.MeshStandardMaterial({roughness:.38,metalness:.75,envMapIntensity:.9}),BN);bm.frustumCulled=false;bm.castShadow=false;bm.instanceColor=new T.InstancedBufferAttribute(new Float32Array(BN*3).fill(1),3);for(let i=0;i<BN;i++)bt.push({t:0})}for(const b of bt)b.t=0;bm.count=0;s.add(bm)},
 add(k,x,y,z,vx,vy,vz){if(!bm)return;const b=bt[bi],d=KD[k];Object.assign(b,{t:k=='mg'?9:6,k,x,y,z,vx,vy,vz,a:rn(0,6),b:rn(0,6),wa:rn(-14,14),wb:rn(-14,14),n:0,d,st:0});ca.setRGB(d[3],d[4],d[5]);bm.setColorAt(bi,ca);bm.instanceColor.needsUpdate=true;bi=(bi+1)%BN;bd=1},
 tick(dt){if(!bm||!bd)return;let any=0;for(let i=0;i<BN;i++){const b=bt[i];if(b.t<=0){bm.setMatrixAt(i,M4.makeScale(0,0,0));continue}any=1;b.t-=dt;if(!b.st){b.vy-=11*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.a+=b.wa*dt;b.b+=b.wb*dt;const f=.05+b.d[0];if(b.y<f&&b.vy<0){b.y=f;b.n++;if(b.n==1&&Math.hypot(b.x-ear.x,b.z-ear.z)<9)sfx(b.k=='mg'?'mclick':'brass',b.k=='mg'?.3:b.k=='sh'?.12:.2,b.k=='sh'?.6:rn(.9,1.15));if(b.n>2||b.vy>-.9)b.st=1;else{b.vy*=-.38;b.vx*=.55;b.vz*=.55;b.wa*=.5}b.a=PI/2*Math.round(b.a/(PI/2)-.5)+PI/2}}const s=Math.min(1,b.t*1.6);qa.setFromEuler(eu.set(b.st?PI/2:b.a,b.b,0));bm.setMatrixAt(i,M4.compose(va.set(b.x,b.y,b.z),qa,sa.set(b.d[0]*s,b.d[1]*s,b.d[2]*s)))}bm.count=BN;bm.instanceMatrix.needsUpdate=true;if(!any){bm.count=0;bd=0}}};

// ---- 把配件裝到槍的模型上
const HC=(m,k,x,y,z=0)=>{const c=prop(k);c.position.set(x,y,z);m.add(c);return c};
const tint_=(m,k)=>{const q=paintMat(k);m.traverse(o=>{if(o.isMesh&&o.material===A.mats.prop&&!o.userData.keep)o.material=q})};
const AT_={m_red:'at_red',m_scope:'at_scope',m_holo:'at_holo',m_therm:'at_therm',m_snip:'at_snip',m_drum:'at_drum',m_fast:'at_fast',m_clip:'at_clip',m_grip:'at_grip',m_angl:'at_angl',m_lamp:'at_lamp',m_laser:'at_laser',m_bip:'at_bip',m_pad:'at_pad',m_trg:'at_trg',m_auto:'at_auto',m_card:'at_card',m_rng:'at_rng'};
// 位置從模型表面量出來（gunfit.js），寫實的槍和一般的槍形狀不同，各用各的，才不會浮在空中
export function dressGun(m,id,mods){const w=WEAPONS[id],t=w?.mt;if(!t)return;const F=(hasHQ(w.m)&&GFH[id])||GFL[id];if(!F)return;const L=modsOf({m:mods}),has=k=>L.includes(k);let[mx,my,mz]=F.muz;
 if(has('m_long')){HC(m,'at_long',mx+.045,my-.011,mz);mx+=.09}if(has('m_sil'))HC(m,'at_sil',mx+.075,my-.0175,mz);if(has('m_silh'))HC(m,'at_silh',mx+.07,my-.032,mz);if(has('m_comp'))HC(m,'at_comp',mx+.03,my-.018,mz);if(has('m_choke'))HC(m,'at_choke',mx+.02,my-.022,mz);
 if(has('m_brk'))HC(m,'at_brk',mx+.02,my-.015,mz);if(has('m_bayo'))HC(m,'at_bayo',mx-.05,my-.03,mz);if(has('m_short'))HC(m,'at_short',mx-.05,my-.013,mz);if(has('m_match'))HC(m,'at_match',mx-.12,my-.013,mz);
 for(const k of L){const f=F[k];if(!f?.length)continue;const n=k=='m_ext'?(w.cl=='sg'?'at_long':'at_ext'):k=='m_stk'||k=='m_fold'?(F.st?'at_pad':k=='m_stk'?'at_stk':'at_fold'):AT_[k];if(n)HC(m,n,f[0],f[1],f[2]).scale.setScalar(f[3])}
 for(const k of L){const q=MODS[k].mod;if(q.pt)tint_(m,q.pt);else if(q.ch&&t.chm){const c=HC(m,q.ch,F.chm[0],F.chm[1],.012);c.scale.setScalar(1.25);c.userData.keep=1;m.userData.chm=c}}
 const la=has('m_laser')&&F.m_laser;if(la){const y=la[1]+.014,x=la[0]+.04;const g=new T.CylinderGeometry(.0035,.0035,1,5,1,true);g.rotateZ(PI/2);g.translate(.5,0,0);const l=new T.Mesh(g,LM||(LM=new T.MeshBasicMaterial({color:0xff2a1a,transparent:true,opacity:.42,blending:T.AdditiveBlending,depthWrite:false})));l.position.set(x,y,mz);m.add(l);m.userData.las=l;const d=new T.Mesh(DG||(DG=new T.SphereGeometry(.022,8,6)),LD||(LD=new T.MeshBasicMaterial({color:0xff5a3a,transparent:true,opacity:.9,blending:T.AdditiveBlending,depthWrite:false})));m.add(d);m.userData.dot=d}}
let LM,DG,LD;

// ---- 換彈：左手的路線、槍的傾斜。u 從 0 到 1
const sm=x=>x*x*(3-2*x),seg=(u,a,b)=>cl((u-a)/(b-a),0,1),lp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
// 回傳 {p 左手在槍上的位置，或 h 在腰間的比例, tz 槍口上下, tx 槍身左右翻}
export function reloadPose(rl,w,u){const fg=w.f?[w.f[0],w.f[1]-.05,0]:[w.g[0]+.03,w.g[1]-.02,.02],mg=w.mt?.mag?[w.mt.mag[0],Math.max(.03,w.mt.mag[1]+.04),.01]:[w.g[0]+.14,w.g[1]-.02,.02],b=Math.sin(PI*Math.min(1,u*1.04));
 if(rl=='shell'){const pt=[w.g[0]+.2,w.g[1]+.005,.02];return{p:pt,h:u<.42?1-sm(seg(u,.05,.4)):sm(seg(u,.6,1)),tx:.75,tz:-.12}}
 if(rl=='rev')return{p:[w.g[0]+.08,w.g[1]+.05,.05],h:u<.3?0:u<.7?Math.sin(PI*seg(u,.3,.7))**.6:0,tx:-.5*b,tz:u<.34?1.15*sm(seg(u,0,.16)):1.15*(1-sm(seg(u,.36,.55)))-.35*Math.sin(PI*seg(u,.5,1)),bk:u>.86?sm(seg(u,.86,1)):0,fg};
 if(rl=='break')return{p:[w.g[0]+.16,w.g[1]+.05,.02],h:u<.25?0:Math.sin(PI*seg(u,.25,.62)),tx:.15*b,tz:-.95*sm(seg(u,0,.18))*(1-sm(seg(u,.8,.95))),bk:u>.88?sm(seg(u,.88,1)):0,fg};
 if(rl=='bow'||rl=='sling')return{p:fg,h:0,tx:rl=='bow'?.12*b:0,tz:-.1*b,fg};
 if(rl=='xbow')return{p:lp([w.f[0]+.08,w.f[1]+.03,0],[w.g[0]+.14,w.g[1]+.05,0],sm(seg(u,.18,.52))),h:u<.55?0:Math.sin(PI*seg(u,.55,.86)),tx:0,tz:-1.05*sm(seg(u,0,.18))*(1-sm(seg(u,.78,1))),bk:u>.88?sm(seg(u,.88,1)):0,fg};
 const p=u<.14?lp(fg,mg,sm(seg(u,0,.14))):u<.8?mg:lp(mg,fg,sm(seg(u,.8,1)));return{p,h:u<.24?0:u<.66?Math.sin(PI*seg(u,.24,.66))**.7:0,tx:.42*b,tz:.3*b+(u>.66&&u<.8?.12*Math.sin(PI*seg(u,.66,.8)):0)}}
// 換彈途中該發出的聲音和掉出來的東西
export const RT={mag:[[.24,'out'],[.68,'in'],[.88,'slide']],bolt:[[.24,'out'],[.66,'in'],[.86,'bolt']],shell:[[.46,'shell']],rev:[[.2,'dump'],[.52,'in'],[.9,'snap']],break:[[.2,'dump2'],[.5,'shell'],[.88,'snap']],xbow:[[.5,'draw'],[.8,'shell']],bow:[[.27,'quiv'],[.66,'draw']],sling:[[.24,'quiv'],[.5,'draw']]};
export function reloadFx(P,w,k,q){const m=P.wm,v=q?.35:.62;const at=(x,y)=>{V.set(x,y,0);m?m.localToWorld(V):V.set(P.x,1.2,P.z);return V},s=Math.sin(P.ry),c=Math.cos(P.ry),g=w.g;
 if(k=='out'){sfx(/^(revolver|magnum)$/.test(w.m)?'reload':'magout',v,1,P.x,P.z);const p=at(w.mt?.mag?.[0]??g[0]+.1,w.mt?.mag?.[1]??g[1]);if(w.rl=='mag'&&w.cl!='lmg'||w.cl=='sr')bits.add('mg',p.x,p.y,p.z,c*.4,-.4,-s*.4)}else if(k=='in')sfx('magin',v,1,P.x,P.z);else if(k=='slide')sfx('slide',v,w.cl=='pis'?1.15:.92,P.x,P.z);else if(k=='bolt')sfx('boltc',v,1,P.x,P.z);else if(k=='shell')sfx('shellin',v,1,P.x,P.z);else if(k=='snap')sfx('slide',v,.85,P.x,P.z);else if(k=='draw')sfx('creak',v*(w.rl=='xbow'?.7:.4),w.rl=='xbow'?1.5:2,P.x,P.z);else if(k=='quiv')sfx('cloth',v*.4,1.5,P.x,P.z);
 else{const n=k=='dump'?6:2,p=at(g[0]+.08,g[1]+.04);for(let i=0;i<n;i++)bits.add(k=='dump'?'br':'sh',p.x+rn(-.02,.02),p.y,p.z+rn(-.02,.02),rn(-.5,.5)-s*.3,rn(-.4,.3),rn(-.5,.5)-c*.3);sfx('magout',v*.8,1.2,P.x,P.z)}}
// 開槍之後拋殼
export function eject(P,w){if(w.rl=='rev'||w.rl=='break'||w.cl=='gl'||w.qt)return;const m=P.wm;V.set(w.g[0]+.12,w.g[1]+.06,.02);m?m.localToWorld(V):V.set(P.x,1.35,P.z);const s=Math.sin(P.ry),c=Math.cos(P.ry),k=w.cl=='sg'?'sh':/ar|lmg|sr/.test(w.cl)?'rf':'br',f=rn(1.3,2.1);bits.add(k,V.x,V.y,V.z,-c*f-s*rn(0,.6),rn(1.2,2.2),s*f-c*rn(0,.6))}

// ---- 身上看得到的裝備。位置是站直張開雙手時的座標
const EQ={bag1:[['Chest','pack',0,1.13,-.23,0,PI,0,.82]],bag2:[['Chest','pack',0,1.06,-.25,0,PI,0,1]],bag3:[['Chest','bag3',0,1,-.27,0,PI,0,.86]],sling:[['Hips','sling',0,.88,-.17,0,PI,0,.8]],helm:[['Head','helm',0,1.6,.05,0,0,0,.84]],mhelm:[['Head','mhelm',0,1.6,.05,0,0,0,.83]],rhelm:[['Head','rhelm',0,1.585,.05,0,0,0,.84]],moto:[['Head','moto',0,1.56,.068,0,0,0,1.2]],cap:[['Head','capr',0,1.725,.055,0,0,0,1.14]],nvg:[['Head','nvg',0,1.63,.14,0,0,0,1]],mask:[['Head','maskm',0,1.6,.125,0,0,0,.95]],gasm:[['Head','gasm',0,1.555,.105,0,0,0,1.06]],vest:[['Chest','vest',0,1,.032,0,0,0,[.94,.84,1.2]]],kevlar:[['Chest','kevlar',0,1,.032,0,0,0,[.94,.84,1.2]]],riot:[['Chest','riotv',0,1,.032,0,0,0,[.9,.84,1.1]]],platec:[['Chest','i_platec',0,.99,.03,0,0,0,[1,.98,1.24]]],hbag:[['Chest','i_hbag',0,.92,-.25,0,PI,0,.84]],duff:[['Chest','i_duff',.0,1.0,-.24,.5,0,.5,.8]],satch:[['Hips','i_satch',.24,.72,.0,0,PI/2,0,.75]],bean:[['Head','i_bean',0,1.7,.05,-.14,0,0,1.34]],hardh:[['Head','i_hardh',0,1.735,.06,-.1,0,0,1.22]],fireh:[['Head','i_fireh',0,1.735,.055,-.1,0,0,1.2]],straw:[['Head','i_straw',0,1.765,.05,-.08,0,0,1.05]],headl:[['Head','i_headl',0,1.72,.05,-.12,0,0,1.2]],goggl:[['Head','i_goggl',0,1.665,.168,0,0,0,1.02]],scarf:[['Neck','i_scarf',0,1.45,.03,0,0,0,1.32]],bandn:[['Head','i_bandn',0,1.52,.168,0,0,0,1.05]],sungl:[['Head','i_sungl',0,1.678,.195,0,0,0,1.15]],oni:[['Head','i_oni',0,1.56,.145,0,0,0,1.08]],tbag:[['Chest','tbag',0,1.0,-.195,0,PI,0,.86]],thelm:[['Head','thelmw',0,1.715,.05,-.1,0,0,1.14]],tmask:[['Head','tmask',0,1.53,.08,0,0,0,1.06]],tvest:[['Chest','tvestw',0,.99,.068,0,0,0,[1.04,.98,1.8]],['Chest','tvpk',0,.99,.245,0,0,0,1]],tleg:[['LowerLegL','tleg1',.116,.1,.035,0,0,0,[1.3,1.12,1.45]],['LowerLegR','tleg1',-.116,.1,.035,0,0,0,[1.3,1.12,1.45]]],tshoe:[['FootL','tshoe1',.117,-.005,.01,0,0,0,1.22],['FootR','tshoe1',-.117,-.005,.01,0,0,0,1.22]],tgl:[['HandL','tgl1',.6,1.45,.085,-PI/2,0,-PI/2,1],['HandR','tgl1',-.6,1.45,.085,-PI/2,0,PI/2,1]],fhat:[['Head','fhat',0,1.735,.045,-.1,0,0,1.16]],fvest:[['Chest','fvestw',0,.99,.068,0,0,0,[1.04,.98,1.8]],['Chest','fvpk',0,1.0,.24,0,0,0,1]],chefh:[['Head','h_chef',0,1.748,.032,-.1,0,0,1.05]],apron:[['Hips','h_apr',0,.985,.035,0,0,0,[1.08,1,1.22]],['Chest','apb',0,1.1,.205,0,0,0,1]],overa:[['Chest','bib1',0,1.07,.205,0,0,0,1]],wader:[['Chest','bib2',0,1.07,.205,0,0,0,1]],tbelt:[['Hips','h_belt',0,.955,0,0,0,0,1.02]],legar:[['LowerLegL','i_legar1',.1,.12,.055,0,0,0,1.18],['LowerLegR','i_legar1',-.1,.12,.055,0,0,0,1.18]],kneep:[['LowerLegL','kneep1',.1,.43,.045,0,0,0,1],['LowerLegR','kneep1',-.1,.43,.045,0,0,0,1]]};
const TINT={rainc:'#d8b020',downj:'#b5472a',firesu:'#c98a2a',labc:'#e6e6e2',camoj:'#5a6240',leath:'#232122',hoodie:'#59636e',jacket:'#5a3a24',ghillie:'#4d5a2c',hazmat:'#c9a21e',fshirt:'#a83a2c',mcov:'#3a5a78'};
// 褲子換色
const TINTP={jeans:'#34506a',cargo:'#7c6a48',tacpa:'#5a5a42',overa:'#34506a',wader:'#46563e',tleg:'#2c3135'};
const TINTS={tshoe:'#1d2124',boots:'#3a2c1e',sneak:'#b8362a',runsh:'#dcdad2',rainb:'#2f5a3a',workb:'#8a5c2c',slipp:'#3a6ab8'};
const pan=eq=>eq?.body=='mcov'?'#3a5a78':TINTP[eq?.legs];
export function attach(k,bone,model,x,y,z,rx=0,ry=0,rz=0,s=1){if(k.hd)void k.mesh.geometry;if(bone=='root'){const m=prop(model);m.matrixAutoUpdate=false;m.matrix.compose(V.set(x,y,z),qa.setFromEuler(new T.Euler(rx,ry,rz)),V2.set(s,s,s));k.root.add(m);return m}const B=k.B[bone],i=A.chars.joints.findIndex(j=>j.n.replace('.','')==bone);const m=prop(model);m.matrixAutoUpdate=false;m.matrix.multiplyMatrices(A.boneInv[i],M4.compose(V.set(x,y,z),qa.setFromEuler(new T.Euler(rx,ry,rz)),Array.isArray(s)?V2.set(...s):V2.set(s,s,s)));m.userData.at=m.matrix.clone();m.userData.mn=model;if(k.hd?.id)A.hplace(k,m,bone);B.add(m);if(k.arm)k.arm.visible=true;return m}
const tg={};function tint(col,pt){const b=A.chars.geo.hero;const vs=b.userData.vs;const key=(col||'')+(pt||'')+(A.lite?1:0);/* 寫實版：同一個人，上衣換色 */if(tg[key])return tg[key];const h=new T.BufferGeometry();for(const a in b.attributes)h.setAttribute(a,b.attributes[a]);h.setIndex(b.index);const s=b.attributes.acol.array,p=b.attributes.position,d=new Uint8Array(s),c1=new T.Color(col||'#000').getRGB({},T.SRGBColorSpace),c2=new T.Color(pt||'#000').getRGB({},T.SRGBColorSpace),q={},t=new T.Color();for(let i=0,j=0;i<d.length;i+=4,j++){const y=p.getY(j),b_=pt?.99:.92,c=y<b_?c2:c1;if(y<.14||y>1.52||y<b_&&!pt||y>=b_&&!col)continue;t.setRGB(d[i]/255,d[i+1]/255,d[i+2]/255,'srgb-linear').getHSL(q,'srgb-linear');if(q.h>.02&&q.h<.095&&q.s>.2&&q.l>.3)continue;const l=.3+Math.min(.62,q.l*1.5);d[i]=Math.min(255,c.r*255*l);d[i+1]=Math.min(255,c.g*255*l);d[i+2]=Math.min(255,c.b*255*l)}h.setAttribute('acol',new T.BufferAttribute(d,4,true));h.boundingSphere=b.boundingSphere;h.boundingBox=b.boundingBox;h.userData={hd:{o:'hero',z:0,top:col||'',pt:pt||''}};return tg[key]=h}
export function wear(P,eq){const L=Object.values(eq||{}).filter(Boolean).sort(),lk=P.lk||'',key=L.join()+(A.lite?1:0)+lk;if(P.eqK===key)return;P.eqK=key;for(const m of P.eqM||[])m.removeFromParent();P.eqM=[];const bw=lk?Lk.parse(lk).bw:0,F=[1,.95,.97,1.07,1.1,1.2][bw];for(const k of L)for(let e of EQ[k]||[])if(A.geo[e[1]]){if(bw&&/^(Chest|Hips|Torso)$/.test(e[0])&&k!='tbag'&&!/^bag|sling|satch|duff|hbag/.test(k)){e=e.slice();const s=e[8]??1,q=Array.isArray(s)?s:[s,s,s];e[8]=[q[0]*F,q[1],q[2]*F];e[4]*=F}P.eqM.push(attach(P.k,...e))}if(lk&&!L.some(k=>FACE.has(k)))for(const e of Lk.AC[Lk.parse(lk).a]?.[1]||[])if(A.geo[e[1]])P.eqM.push(attach(P.k,...e));if(!P.mt)P.k.mesh.geometry=base(eq,lk);if(P.k.hd){void P.k.mesh.geometry;A.hvest(P.k)}}
// 有自訂長相就照著組，沒有就用原本的主角
const FACE=new Set('moto nvg mask gasm goggl scarf bandn sungl oni rhelm tmask thelm'.split(' ')),HATK=new Set('helm mhelm rhelm moto cap nvg bean hardh fireh straw headl thelm fhat chefh'.split(' '));
const base=(eq,lk)=>lk?Lk.geo(lk,{tint:TINT[eq?.body],pant:pan(eq),shoe:TINTS[eq?.feet],hat:HATK.has(eq?.head)}):TINT[eq?.body]||pan(eq)?tint(TINT[eq?.body],pan(eq)):A.chars.geo.hero;
// 變成殭屍的主角：皮膚發灰、衣服髒了、沾著血
const gg={};export function bodyGeo(body,lk){const k=(body||'')+(A.lite?1:0)+(lk||'');if(gg[k])return gg[k];const b=base({body},lk),h=new T.BufferGeometry();for(const a in b.attributes)h.setAttribute(a,b.attributes[a]);h.setIndex(b.index);const s=b.attributes.acol.array,p=b.attributes.position,d=new Uint8Array(s),q={},t=new T.Color();const ns=(x,y,z)=>{const v=Math.sin(Math.floor(x*14)*12.9+Math.floor(y*14)*78.2+Math.floor(z*14)*37.7)*43758.5;return v-Math.floor(v)};for(let i=0,j=0;i<d.length;i+=4,j++){t.setRGB(d[i]/255,d[i+1]/255,d[i+2]/255,'srgb-linear').getHSL(q,'srgb-linear');const x=p.getX(j),y=p.getY(j),z=p.getZ(j),n=ns(x,y,z);if(q.h>.02&&q.h<.095&&q.s>.2&&q.l>.2)t.setHSL(.24+.05*n,.2,Math.min(.5,q.l*.8)*(.75+.35*n),'srgb-linear');else t.setHSL(q.h,q.s*.75,q.l*(.55+.4*n),'srgb-linear');const bl=y>.95&&z>.03?.62:.86;if(n>bl)t.lerp(BLD,.75);d[i]=t.r*255;d[i+1]=t.g*255;d[i+2]=t.b*255}h.setAttribute('acol',new T.BufferAttribute(d,4,true));h.boundingSphere=b.boundingSphere;h.boundingBox=b.boundingBox;h.userData={...b.userData,hd:{...b.userData.hd,z:1}};return gg[k]=h}
const BLD=new T.Color().setRGB(.16,.012,.01,'srgb-linear');
export const eqCode=eq=>Object.values(eq||{}).filter(k=>k&&EQ[k]).join('.');

// ---- 玩家的身體。o：mv 速度、vx vz、drawn、gun、aim 要看的點、hp 0–1、st 體力 0–1、limp、run
export function body(P,dt,o){const r=P.rig,S=P.bs||(P.bs={f:0,l:0,lp:0,lr:0,leg:0,hy:0,hp:0,br:0,ry:P.ry,tr:0,ap:0,lk:0,idle:rn(2,6),iy:0});const s=Math.sin(P.ry),c=Math.cos(P.ry),f=o.vx*s+o.vz*c,l=o.vx*c-o.vz*s,e=k=>1-Math.exp(-dt*k),mv=o.mv;
 const af=cl((f-S.f)/Math.max(dt,.008),-22,22),al=cl((l-S.l)/Math.max(dt,.008),-22,22);S.f=f;S.l=l;const tr=cl(ang(S.ry,P.ry)/Math.max(dt,.008),-9,9);S.ry=P.ry;S.tr+=(tr-S.tr)*e(8);
 S.lp+=(cl(af*.011,-.14,.17)+(o.run?.09:0)-S.lp)*e(7);S.lr+=(cl(-al*.011-S.tr*mv*.0085,-.2,.2)-S.lr)*e(7);
 // 拿著槍橫著走：腿朝走的方向，上半身還是對著前面
 let lg=0;if(o.drawn&&mv>.3){lg=Math.atan2(l,f);if(o.back)lg=ang(PI,lg);lg=cl(lg,-1.15,1.15)}S.leg+=(lg-S.leg)*e(9);
 S.br+=dt*(1.5+(1-o.st)*4.2+(o.run?2:0));const br=Math.sin(S.br)*(.01+.035*(1-o.st)*(1-o.st)+(mv<.2?.006:0));const hu=cl((.38-o.hp)/.38,0,1);
 // 頭看向目標。沒事的時候偶爾轉頭看看四周
 let hy=0,hp=0;if(o.aim){const dx=o.aim.x-P.x,dz=o.aim.z-P.z,d=Math.hypot(dx,dz)||1;hy=ang(P.ry,Math.atan2(dx,dz));if(Math.abs(hy)>1.9)hy=0;hy=cl(hy,-1.05,1.05);hp=cl(Math.atan2((P.crouch?1:1.55)-(o.aim.y??1.4),d),-.3,.5)}else if(mv<.2&&!o.still){S.idle-=dt;if(S.idle<0){S.idle=rn(2.2,6);S.iy=Math.random()<.4?0:rn(-.75,.75)}hy=S.iy}S.hy+=(hy-S.hy)*e(o.aim?9:3);S.hp+=(hp-S.hp)*e(8);
 // 對著倒地或蹲著的目標，槍口會往下
 const ap=o.drawn&&o.aim?cl(Math.atan2((P.crouch?1:1.36)-(o.aim.y??1.25),Math.max(.8,Math.hypot(o.aim.x-P.x,o.aim.z-P.z))),-.12,.6):0;S.ap+=(ap-S.ap)*e(10);P.ap=S.ap;
 const F=P.fl_||(P.fl_=new Spring(140,14)),K=P.kk||(P.kk=new Spring(210,17));F.tick(dt);K.tick(dt);
 if(P.dead){if(mv>.15&&P.clT){/* 倒地爬行：兩手輪流往前撐，身體左右扭 */const a=P.clT*4.2,s=Math.sin(a);r.turn('UpperArmL',-.5-s*.5,0,.15);r.turn('UpperArmR',-.5+s*.5,0,-.15);r.turn('LowerArmL',-.5-.3*s,0,0);r.turn('LowerArmR',-.5+.3*s,0,0);r.turn('UpperLegL',.12*s,0,0);r.turn('UpperLegR',-.12*s,0,0);r.turn('Hips',0,s*.12,0)}return}const st=o.still?.35:1;if(Math.abs(S.leg)>.01)r.turn('Hips',0,S.leg,0);
 r.turn('Abdomen',S.lp*.5*st,-S.leg*.45,S.lr*.6*st);r.turn('Torso',S.lp*.4*st+hu*.16+S.ap*.35+F.z*.6,-S.leg*.35+F.y,S.lr*.3*st-F.x*.6);r.turn('Chest',br+S.ap*.25+F.z*.5-K.z*.5,-S.leg*.2+S.hy*.12+F.y*.6+K.y*.3,-F.x*.4);
 r.turn('Neck',-br*.6-S.lp*.35*st-hu*.05,S.hy*.35,-S.lr*.4*st);r.turn('Head',S.hp-S.lp*.35*st-hu*.08+F.z*.5+K.z*.25,S.hy*.5+F.y,-S.lr*.4*st-F.x*.5);
 if(o.limp>0&&mv>.25){const a=P.cur.lo?.a,ph=a?a.time/(a.getClip().duration||1)*PI*2:0,k=o.limp;r.ease('UpperLegR',.42*k);r.turn('Torso',.05*k,0,.09*k*Math.sin(ph));P.dip=.045*k*Math.max(0,Math.sin(ph))}else P.dip=0}

// ---- 殭屍的身體。每一隻走路的樣子都不太一樣
export function zgait(z){const h=n=>{const x=Math.sin(z.id*12.9898+n*78.233)*43758.5453;return x-Math.floor(x)};return{hu:.02+.34*h(1)*h(1)+(z.t.boss?.1:0),ti:(h(2)-.5)*.75,tw:(h(3)-.5)*.34,dr:!z.t.run&&!z.t.boss&&h(4)<.34?(h(5)<.5?-1:1)*(.35+.4*h(6)):0,al:(h(7)-.35)*1.0,ar:(h(8)-.35)*1.0,sw:.04+.1*h(9),ph:h(10)*6.3,ts:.86+.3*h(11),jaw:h(12)}}
// 趴在地上爬：兩隻手輪流往前抓，身體跟著扭
// 盾牌：站著時擋在前面，倒下就平躺在地上
function shield(z,dt){const m=z.bsM?.[0];if(!m)return;const f=z.dead||z.down>0,q=z.shF=f?Math.min(1,(z.shF||0)+dt*3.2):Math.max(0,(z.shF||0)-.05);const a=z.ac==2&&!f?.1*Math.sin(performance.now()*.012):0;m.matrix.compose(V.set(.1,1*(1-q)+.07*q,.5+a+.25*q),qa.setFromEuler(eu.set(-1.5*q+.05*Math.sin(z.zs.t*2),.1,.04*Math.sin(z.zs.t),'YXZ')),V2.set(.92,.92,.92));m.matrixWorldNeedsUpdate=true}
function crawl(z,dt){const r=z.rig,S=z.zs,F=z.fl_;F.tick(dt);if(z.dead)return;const mv=Math.hypot(z.vx,z.vz),at=z.ac==2?1:0;S.t+=dt*(1.1+mv*5.2+at*5);const a=Math.sin(S.t),b=Math.cos(S.t);S.lu+=(at-S.lu)*(1-Math.exp(-dt*8));
 r.turn('Hips',0,0,.1*a);r.turn('Torso',-.16,.1*a+F.y,.12*a);r.turn('Chest',-.16-.05*b,.08*a,0);r.turn('Neck',-.42,0,0);r.turn('Head',-.62+F.z*.5,.18*Math.sin(S.t*.5)+F.y,0);
 r.turn('UpperArmL',-2.15-.5*a-.35*S.lu,0,.22);r.turn('UpperArmR',-2.15+.5*a-.35*S.lu,0,-.22);r.turn('LowerArmL',-.35-.55*Math.max(0,b),0,0);r.turn('LowerArmR',-.35-.55*Math.max(0,-b),0,0)}
export function zbody(z,dt,near){if(z.t.low)return crawl(z,dt);const r=z.rig,g=z.gt,S=z.zs,e=k=>1-Math.exp(-dt*k),F=z.fl_;F.tick(dt);const mv=Math.hypot(z.vx,z.vz);S.t+=dt*(1.2+mv*2.1);const ch=z.mode==2?1:0;S.ch+=(ch-S.ch)*e(3);S.rc+=((near&&z.ac!=2?cl(1.35-z.pdT*.16,0,1):0)*S.ch-S.rc)*e(4);
 // 打人時整個人往前撲
 let lu=0;if(z.ac==2&&z.a===z.attA){const c=z.attA.getClip().duration,u=(z.attA.time%c)/c;lu=Math.sin(PI*cl((u-.12)/.5,0,1))}S.lu+=(lu-S.lu)*e(14);
 let hy=0,hp=0;if(ch&&z.tg&&near){hy=cl(ang(z.ry,Math.atan2(z.tg.x-z.x,z.tg.z-z.z)),-1,1);hp=z.tg.crouch?.22:0}S.hy+=(hy-S.hy)*e(6);
 if(z.dead||z.down>0){if(z.t.sh)shield(z,dt);if(F.on){r.turn('Torso',F.z*.6,F.y,-F.x*.6);r.turn('Head',F.z*.8,F.y,-F.x*.8)}return}
 const sw=Math.sin(S.t*2+g.ph),s2=Math.sin(S.t*.73+g.ph*2),k=z.t.run&&mv>1.3?.4:1,w=g.sw*k;
 r.turn('Hips',0,0,(g.dr?.1*Math.sin(S.t*2)*Math.sign(g.dr):0)*k);r.turn('Torso',(g.hu*(1-.3*S.ch)+S.lu*.42)*k+F.z*.7,g.tw+s2*w+F.y,sw*w*.7-F.x*.7);r.turn('Chest',S.lu*.2+F.z*.6,-g.tw*.4+F.y*.7,-F.x*.6);
 r.turn('Neck',-g.hu*.5*k,S.hy*.4,g.ti*.35);r.turn('Head',-g.hu*.35*k+hp-S.lu*.3+F.z*.9+.05*sw,S.hy*.45+s2*.12*(1-S.ch)+F.y,g.ti*.65*(1-.4*S.ch)-F.x*.9);
 /* 舉著盾牌 */if(z.t.sh){shield(z,0);r.turn('UpperArmL',-.62,-.35,0);r.turn('LowerArmL',-.75,0,0)} const up=S.rc*k;if(z.ac!=2){r.turn('UpperArmL',-(g.al*.55*(1-up)+up*.62),0,0);r.turn('UpperArmR',-(g.ar*.55*(1-up)+up*(.5+.2*g.jaw)),0,0)}
 if(g.dr&&mv>.15&&!z.t.run){r.ease(g.dr>0?'UpperLegL':'UpperLegR',Math.abs(g.dr)*.75);r.ease(g.dr>0?'LowerLegL':'LowerLegR',Math.abs(g.dr)*.9)}}
