// 新道具：醫療、投擲物、保養、弩箭回收、夜視鏡、命中提示
import * as Ff from './ff.js';
import {A,T,prop} from './assets.js';
import {X,fx,puff} from './gfx.js';
import {G,lvl,bf,rn,clamp,blast,eqh,gain,angd,shoot,setSmoke,setStep,KN} from './actors.js';
import {ITEMS,WEAPONS,gs} from './data.js';
import {Gd} from './town.js';
import {bldAt} from './stream.js';
import {sfx} from './sfx.js';
import {dressGun} from './rig.js';
import * as O from './ops.js';
import * as L from './life.js';
import * as g from './game.js';
const TUNE={harm:[1,1.12,1.26,1.5,1.26,1.12,1],mbox:[1.5,1.26,1.68,1.5,1.26,1,1.12,1.26,1]},TKS={harm:'很久沒聽到音樂了',mbox:'發條轉完了，最後一個音拖得很長',album:'照片裡的人在海邊。不知道他們現在在哪',plush:'布偶不會說話，但也不會走掉',snowg:'小房子裡下雪了，裡面的人什麼都不知道',ctrl:'破了自己的紀錄',cards:'一個人玩接龍，差一張就解開'};
export const THROW=['gren','pipeb','molo','tkn','shur','cryo','tnt','flashb','smokeb','flare','bait','gutb'];
export const pickThrow=()=>{const S=G.S;return S.thr&&S.inv[S.thr]>0?S.thr:THROW.find(k=>S.inv[k]>0)||null};
// 回傳 true 表示這個道具由這裡處理
export function use(k,eat){const S=G.S,ui=G.ui,say=g.say,hp=n=>S.hp=Math.min(g.maxHp(),S.hp+n);
 if(k=='suture'){ui.close();g.useMed(k);return true}
 if(k=='tourn'){if(!S.wounds.some(w=>!w.band))return say('現在沒有在流血'),true;eat(.7,'綁止血帶',()=>{O.take(k);for(const w of S.wounds)if(!w.band)w.b=.004;gain('aid',4);say('血止住了。還是要找時間包紮');sfx('cloth',.7);ui.hud()});return true}
 if(k=='cureS'){if(!(S.inf>0))return say('你沒有被感染。這是要打在殭屍身上的'),true;eat(1.2,'幫自己打解藥',()=>{O.take(k);S.inf=0;hp(20);say('身體裡那個聲音不見了');sfx('cure',.6);ui.hud()});return true}
 if(k=='morph'){eat(.9,'注射嗎啡',()=>{O.take(k);S.pain=Math.max(S.pain,720);hp(25);S.mood=Math.min(100,S.mood+6);say('疼痛慢慢退了');sfx('ok2',.6);ui.hud()});return true}
 if(k=='adren'){eat(.6,'注射腎上腺素',()=>{O.take(k);S.adr=90;S.st=100;S.en=Math.min(100,S.en+20);say('心跳得很快！九十秒內不會累');sfx('ok2',.7);ui.hud()});return true}
 if(k=='inhal'){eat(.7,'用吸入器',()=>{O.take(k);S.st=100;S.adr=Math.max(S.adr||0,60);say('呼吸順多了');sfx('ok2',.5);ui.hud()});return true}
 if(k=='icepk'){eat(1.4,'冰敷',()=>{O.take(k);S.pain=Math.max(S.pain,240);hp(6);say('腫的地方消下去一點');sfx('cloth',.6);ui.hud()});return true}
 if(k=='sleepp'){eat(.8,'吃安眠藥',()=>{O.take(k);S.slp=S.min+480;say('眼皮開始變重。趁現在去睡');sfx('ok',.5);ui.hud()});return true}
 if(ITEMS[k].tk){const T_=S.tkT||(S.tkT={}),it=ITEMS[k];if(S.min-(T_[k]??-1e9)<it.tk)return say(`剛剛才玩過，再等 ${Math.ceil((it.tk-(S.min-T_[k]))/60)} 小時會比較有感覺`),true;ui.close();g.busy(3,it.n=='口琴'?'吹口琴':it.n=='相簿'?'翻相簿':'拿著'+it.n+'發呆',()=>{T_[k]=S.min;S.mood=Math.min(100,S.mood+it.mood);TUNE[k]?.forEach((f,i)=>setTimeout(()=>sfx(k=='mbox'?'ring':'coin',.35,f),i*(k=='mbox'?230:190)));G.hooks.tune?.(k);say(TKS[k]||'心情好了一點');ui.hud()},{anim:'Interact'});return true}
 if(k=='saline'){ui.close();g.busy(2.4,'打點滴',()=>{O.take(k);S.water=Math.min(100,S.water+40);S.sal=(S.sal||0)+45;gain('aid',6);say('體力慢慢回來了');ui.hud()},{anim:'Fixing_Kneeling'});return true}
 if(k=='medk'){ui.close();g.busy(3.4,'處理所有傷口',()=>{O.take(k);for(const w of S.wounds){w.band=1;w.cl=1;w.sep=0;w.t*=.6;if(w.fr)w.spl=1}hp(60);gain('aid',16);say('傷口都處理好了');sfx('ok2',.6);ui.hud()},{anim:'Fixing_Kneeling'});return true}
 if(k=='repk'){const w=S.weps[S.cur],x=w&&WEAPONS[w.id];if(!x||x.t!='melee'||!x.dur)return say('先把要保養的近戰武器拿在手上',1),true;if(w.id=='torch')return say('火把燒完就沒了，沒辦法保養',1),true;if(w.dur>=x.dur*.95)return say(`${x.n}還很好，不用保養`),true;ui.close();g.busy(2.6,'保養'+x.n,()=>{O.take(k);w.dur=Math.min(x.dur,w.dur+x.dur*.6);gain('mech',6);say(`${x.n}保養好了`);sfx('metal2',.6);ui.hud()},{anim:'Fixing_Kneeling'});return true}
 if(THROW.includes(k)){S.thr=k;say(`投擲時會用${ITEMS[k].n}`);sfx('click',.5);ui.hud();ui.re();return true}
 return false}

// ---- 投擲物落地。ro 是隊友丟的，只演畫面；煙霧大家都要知道，因為會擋住殭屍的視線
G.smk=[];const FL=[],PB=[],BO=[];
export function land(p){const x=p.tx,z=p.tz;
 if(p.id=='smokeb'){sfx('hiss',.9,1,x,z);G.smk.push({x,z,r:1.2,R:4.4,t:14});return true}
 if(p.id=='flashb'){sfx('fbang',1,1,x,z);X.muz.position.set(x,1.6,z);X.muz.intensity=260;for(let i=0;i<10;i++)puff(x+rn(-.3,.3),.8,z+rn(-.3,.3),{vx:rn(-3,3),vy:rn(0,3),vz:rn(-3,3),c:0xffffff,a:4,s0:.8,s1:.1,life:.22,add:true});if(Math.hypot(G.P.x-x,G.P.z-z)<4)G.flashT=1;if(!p.ro){stun(x,z,6.5,4);if(G.net)G.ev({e:'sn',x:+x.toFixed(1),z:+z.toFixed(1),r:6.5,t:4});G.nz(x,z,40,'boom')}return true}
 if(p.id=='cryo'){sfx('hiss',1,.8,x,z);sfx('glass1',.6,1.4,x,z);for(let i=0;i<26;i++){const a=rn(0,6.28),r=rn(.3,3.4);puff(x+Math.sin(a)*r,rn(.2,1.2),z+Math.cos(a)*r,{vx:Math.sin(a)*1.4,vy:.3,vz:Math.cos(a)*1.4,c:0xcdeeff,a:.7,s0:.5,s1:1.7,life:rn(1.2,2.2)})}if(!p.ro){freeze(x,z,3.8,8);if(G.net)G.ev({e:'fz',x:+x.toFixed(1),z:+z.toFixed(1)});G.nz(x,z,12,'glass')}return true}
 if(KN.has(p.id)){if(p.ro)return true;const z=zAt(p.tx,p.tz,1.15);if(!z&&Ff.on())Ff.at(p.tx,p.tz,.9,66,p.x0,p.z0);if(z){const q=z.mode<2?1.6:1,cr=Math.random()<.15;z.damage((p.id=='shur'?48:66)*q*(1+.05*lvl('melee')+.08*bf('str'))*(cr?2:1),(z.x-p.x0)/9,(z.z-p.z0)/9,1.2,cr);sfx('flesh'+(1+(Math.random()*3|0)),.7,1.1,x,z.z);if(!p.ro)G.hooks.hitm(z,cr);gain('melee',1.4)}else{sfx('metal1',.35,1.6,x,p.tz);fx.spark(x,.6,p.tz,2)}if(Math.random()<.82)G.hooks.bolt(x+rn(-.3,.3),p.tz+rn(-.3,.3),p.id);return true}
 if(p.id=='flare'){if(p.dm&&!p.ro){const e=zAt(p.tx,p.tz,1.3);if(e){e.damage(p.dm,(e.x-p.x0)/9,(e.z-p.z0)/9,1.6);e.afx?.({b:6});G.hooks.hitm(e,0)}}const m=prop('flares');m.position.set(x,.06,z);m.rotation.y=rn(0,6);X.scene.add(m);const l={x,y:1.1,z,i:46,r:16,c:0xff5a3a,always:1,flick:1,core:1};G.lamps.push(l);FL.push({x,z,t:32,k:0,m,l,ro:p.ro});sfx('hiss',.7,1.2,x,z);return true}
 if(p.id=='pipeb'){const m=prop('pipeb');m.position.set(x,.05,z);X.scene.add(m);PB.push({x,z,t:2.6,k:0,m,ro:p.ro});return true}
 if((p.id=='a40'||p.id=='rocket')&&p.ro)return true;
 return p.ro}
export function freeze(x,z,r,t){for(const e of G.Z){if(e.dead||Math.hypot(e.x-x,e.z-z)>r+e.rad)continue;e.frz=t*(e.t.boss?.3:1);e.m.userData.flash.value=.2;if(!e.net){e.st=Math.max(e.st,e.frz);e.pend=0;e.sn=Math.max(e.sn||0,e.frz)}}}
export function stun(x,z,r,t){for(const e of G.Z)if(!e.dead&&!e.net&&Math.hypot(e.x-x,e.z-z)<r&&Gd.los(x,z,(e.x-x)/(Math.hypot(e.x-x,e.z-z)||1),(e.z-z)/(Math.hypot(e.x-x,e.z-z)||1),Math.hypot(e.x-x,e.z-z),1)>=Math.hypot(e.x-x,e.z-z)-.6){e.st=Math.max(e.st,e.t.boss?t*.35:t);e.pend=0;e.sn=e.st;if(e.mode<2)e.wake(x,z,6)}}
// 煙霧裡看不到
export const smoked=(x0,z0,x1,z1)=>{for(const s of G.smk){const r=s.r*.8,dx=x1-x0,dz=z1-z0,l=dx*dx+dz*dz||1,t=clamp(((s.x-x0)*dx+(s.z-z0)*dz)/l,0,1);if(Math.hypot(x0+dx*t-s.x,z0+dz*t-s.z)<r)return true}return false};
setSmoke(smoked);
// ---- 弩箭：沒斷的可以撿回來
const zAt=(x,z,r)=>{let b=null;for(const e of G.Z){if(e.dead)continue;const d=Math.hypot(e.x-x,e.z-z)-e.rad*.5;if(d<r){r=d;b=e}}return b};
const BM_={bolt:['boltp',.32,-1.1,.9],arrow:['arrow1',.62,-1.1,1],harp:['harp1',.74,-1.05,1],tkn:['tknife',.2,2.7,1.1],shur:['i_shur',.03,0,.8]};
G.hooks.bolt=(x,z,k='bolt')=>{if(BO.length>30){BO[0].m.removeFromParent();BO.shift()}const[n,y,r,s]=BM_[k]||BM_.bolt,m=prop(n);m.scale.set(s,s,s);m.position.set(x,y+G.gy(x,z),z);m.rotation.set(0,rn(0,6),r+rn(-.12,.12));X.scene.add(m);BO.push({x,z,m,k,t:0})};
// ---- 命中提示
G.hooks.hitm=(z,hd)=>{const d=z.dead||z.hp<=0;G.hm={x:z.x,y:1.5*(z.s||1),z:z.z,t:d?.34:.2,k:d?2:hd?1:0};sfx(d?'killm':'hitm',d?.4:.28,hd?1.25:1)};
let nv=null;
export function reset(){G.smk.length=0;FL.length=PB.length=BO.length=0;nv=null;G.hm=null;G.flashT=0}
export function tick(dt){const S=G.S,P=G.P;if(G.hm&&(G.hm.t-=dt)<=0)G.hm=null;if(G.flashT>0)G.flashT=Math.max(0,G.flashT-dt*.7);
 if(S.adr>0){S.adr-=dt;S.st=100;if(S.adr<=0){S.adr=0;g.say('腎上腺素退了，好累');S.en=Math.max(5,S.en-12)}}if(S.sal>0){const q=Math.min(S.sal,dt*1.5);S.sal-=q;S.hp=Math.min(g.maxHp(),S.hp+q)}
 for(let i=G.smk.length-1;i>=0;i--){const s=G.smk[i];s.t-=dt;s.r+=(s.R-s.r)*Math.min(1,dt*1.6);if(s.t<=0){G.smk.splice(i,1);continue}s.k=(s.k||0)-dt;while(s.k<0){s.k+=.05;const a=rn(0,6.3),q=Math.sqrt(Math.random())*s.r*.85;puff(s.x+Math.cos(a)*q,rn(.2,1.5),s.z+Math.sin(a)*q,{vy:rn(.05,.35),vx:rn(-.2,.2),vz:rn(-.2,.2),c:0xb9b9ae,a:.42*Math.min(1,s.t*.5),s0:1.1,s1:2.4,life:rn(1.6,2.6),drag:.4})}}
 for(let i=FL.length-1;i>=0;i--){const f=FL[i];f.t-=dt;f.l.i=46*Math.min(1,f.t*.3);if(Math.random()<dt*26)puff(f.x+rn(-.05,.05),.15,f.z+rn(-.05,.05),{vx:rn(-.6,.6),vy:rn(1,2.6),vz:rn(-.6,.6),c:0xff6a3a,a:3,s0:.12,s1:.03,life:.35,add:true,g:3});if(Math.random()<dt*5)fx.smoke(f.x,.4,f.z,0xa8685a,.3);f.k-=dt;if(f.k<0){f.k=2.2;if(!f.ro)L.noise(f.x,f.z,30,'horn')}if(f.t<=0){f.m.removeFromParent();const j=G.lamps.indexOf(f.l);if(j>=0)G.lamps.splice(j,1);FL.splice(i,1)}}
 for(let i=PB.length-1;i>=0;i--){const b=PB[i];b.t-=dt;b.k-=dt;if(b.k<0){b.k=Math.max(.09,b.t*.17);sfx('click',.8,1.8,b.x,b.z);fx.spark(b.x,.15,b.z,2,0xff5030);if(!b.ro)L.noise(b.x,b.z,20,'horn')}if(b.t<=0){b.m.removeFromParent();PB.splice(i,1);if(!b.ro)blast(b.x,b.z,3.7,165,true)}}
 for(let i=BO.length-1;i>=0;i--){const b=BO[i];b.t+=dt;if(!P.dead&&!P.car&&Math.hypot(P.x-b.x,P.z-b.z)<.95){O.give(b.k);sfx('pick',.35,1.4);b.m.removeFromParent();BO.splice(i,1);G.ui.hud()}else if(b.t>300){b.m.removeFromParent();BO.splice(i,1)}}
 // 夜視鏡
 const on=!!eqh('nv')&&G.nt>.25&&!P.dead;if(on){if(!nv){nv={x:P.x,y:4.2,z:P.z,i:0,r:22,c:0x8dffb0,always:1,core:1};G.lamps.push(nv)}nv.x=P.x;nv.z=P.z;nv.i=30*Math.min(1,(G.nt-.2)*2)}else if(nv){const j=G.lamps.indexOf(nv);if(j>=0)G.lamps.splice(j,1);nv=null}X.nv=on?1:0}
// ---- 改槍畫面上那把槍：用同一個繪圖器畫到小畫布
let gt=null,gs_=null;G.hooks.gunPic=(cv,id,mods)=>{if(!cv||!A.geo[WEAPONS[id].m])return;const W=640,H=300,r=X.r;if(!gt){gt=new T.WebGLRenderTarget(W,H,{samples:4});gs_=new T.Scene();const a=new T.DirectionalLight(0xfff2dc,2.6);a.position.set(-2,4,5);const b=new T.DirectionalLight(0x9fc4ff,1.1);b.position.set(3,1,-3);gs_.add(a,b,new T.AmbientLight(0xffffff,.35))}gs_.environment=X.scene.environment;gs_.environmentIntensity=.8;const m=prop(WEAPONS[id].m);dressGun(m,id,mods);if(m.userData.las)m.userData.las.visible=m.userData.dot.visible=false;gs_.add(m);m.updateMatrixWorld(true);const b=new T.Box3().setFromObject(m,true),c=b.getCenter(new T.Vector3()),z=b.getSize(new T.Vector3());const hw=Math.max(z.x/2*1.12,z.y/2*1.25*W/H),hh=hw*H/W,cam=new T.OrthographicCamera(-hw,hw,hh,-hh,.01,20);cam.position.set(c.x-.35,c.y+.5,c.z+4);cam.lookAt(c);
 const o=r.getRenderTarget(),cc=new T.Color(),ca=r.getClearAlpha();r.getClearColor(cc);const ac=r.autoClear,sh=r.shadowMap.enabled;r.autoClear=true;r.setRenderTarget(gt);r.setClearColor(0,0);r.clear();r.render(gs_,cam);const d=new Uint8Array(W*H*4);r.readRenderTargetPixels(gt,0,0,W,H,d);r.setRenderTarget(o);r.setClearColor(cc,ca);r.autoClear=ac;gs_.remove(m);const x=cv.getContext('2d'),I=x.createImageData(W,H),D_=I.data;for(let y=0;y<H;y++)for(let i=0;i<W;i++){const p=((H-1-y)*W+i)*4,q=(y*W+i)*4,a=d[p+3];for(let k=0;k<3;k++)D_[q+k]=255*Math.pow(Math.min(1,d[p+k]/255*1.25),.4545);D_[q+3]=a}x.putImageData(I,0,0)};
// ---- 新陷阱
// 捕獸夾和空罐：殭屍踩到時呼叫。回傳要被定住幾秒
export function step(z,b){if(b.d.trap=='bear'){if(b.us||z.t.boss&&Math.random()<.5)return 0;b.us=1;trapLook(b);sfx('snap',1,1,b.x,b.z);fx.blood(b.x,.4,b.z,0,0,8);z.damage(b.d.dmg*(1+.45*((b.lv||1)-1)),0,0,0);b.hp-=12;G.nz(b.x,b.z,9,'hit');return z.t.boss?1.2:6}
 if(!(b.cool>0)){b.cool=7;sfx('cans',.9,rn(.9,1.1),b.x,b.z);const P=G.P,dx=b.x-P.x,dz=b.z-P.z,d=Math.hypot(dx,dz);b.alT=6;if(d>5&&d<90)g.say(`${['南','東南','東','東北','北','西北','西','西南'][Math.round(Math.atan2(dx,dz)/(Math.PI/4)+8)%8]}邊的空罐響了，大約 ${Math.round(d/5)*5} 公尺`,1);if(G.sleep)G.hooks.wake('空罐警鈴響了！');b.hp-=2}return 0}
export function trapLook(b){if(b.t=='bear'&&b.m)b.m.scale.set(b.us?.8:1,b.us?1.9:1,b.us?.3:1)}
const LN=(b,t)=>Math.atan2(-(t.z-b.z),t.x-b.x)-b.g.rotation.y;
export function trapTick(b,dt){
 if(b.t=='bear'){if(b.us!==b.uso){b.uso=b.us;trapLook(b)}return}
 if(b.t=='sgt'){b.cd=(b.cd||0)-dt;if(b.cd>0||!G.auth)return;const a=b.r*Math.PI/2,s=Math.sin(a),c=Math.cos(a);const t=G.Z.find(z=>{if(z.dead)return false;const dx=z.x-b.x,dz=z.z-b.z,d=Math.hypot(dx,dz);return d<b.d.range&&(dx*s+dz*c)/(d||1)>.86&&Gd.los(b.x+s*.4,b.z+c*.4,dx/d,dz/d,d)>=d-.6});if(!t)return;b.cd=.25;if(!(O.has('a12')||G.S.inv.a12>0)){if(!b.warn){b.warn=1;g.say('霰彈陷阱附近沒有霰彈',1)}return}b.warn=0;if(!G.sg||Math.random()<.1)O.pay({a12:1});b.cd=.95;if(!G.sg)b.hp-=1;const mx=b.x+s*.45,mz=b.z+c*.45,ta=Math.atan2(t.x-b.x,t.z-b.z);fx.muzzle(mx,.68,mz,s,c,1.3);sfx('g_shotgun',.6,rn(.9,1.05),b.x,b.z);if(G.net)G.ev({e:'fr',w:'sgt',x:+mx.toFixed(1),z:+mz.toFixed(1),r:+a.toFixed(2)});L.noise(b.x,b.z,42,'gun');for(let i=0;i<9;i++){const q=ta+rn(-.17,.17);shoot(b.x,b.z,mx,.68,mz,Math.sin(q),Math.cos(q),7.5,15*(1+.35*((b.lv||1)-1)),1,false)}return}
 if(b.t=='flmt'){const t=g.near1(b,b.d.range+1);const on=t&&(b.fu>0);if(t){const e=angd(b.head.rotation.y,LN(b,t));b.head.rotation.y+=e*Math.min(1,dt*7);b.aim=Math.abs(e)<.3;if(G.auth&&!(b.fu>0)){if(O.has('fuel')){if(!G.sg||Math.random()<.1){O.pay({fuel:1});O.give('jerry')}b.fu=60;g.say('噴火塔裝上一桶汽油')}else if(!b.warn){b.warn=1;g.say('噴火塔附近沒有汽油',1)}}else b.warn=0}else b.head.rotation.y+=Math.sin(b.id+performance.now()*.0006)*dt*.3;
  if(on&&b.aim){const w=b.head.rotation.y+b.g.rotation.y,s=Math.cos(w),c=-Math.sin(w);if(G.auth)b.fu-=dt*(G.sg?.1:1);for(let i=0;i<3;i++){const k=rn(6,9);puff(b.x+s*.75,.86,b.z+c*.75,{vx:s*k+rn(-1,1),vy:rn(-.4,1),vz:c*k+rn(-1,1),c:Math.random()<.5?0xff7a20:0xffc050,a:2.2,s0:.16,s1:1.3,life:rn(.45,.7),add:true,drag:1.2})}b.sT=(b.sT||0)-dt;if(b.sT<0){b.sT=.24;sfx('flame',.5,rn(.9,1.1),b.x,b.z);if(G.auth){L.noise(b.x,b.z,18,'gen');for(const z of G.Z){if(z.dead)continue;const dx=z.x-b.x,dz=z.z-b.z,d=Math.hypot(dx,dz);if(d<b.d.range&&(dx*s+dz*c)/(d||1)>.86&&Gd.los(b.x,b.z,dx/d,dz/d,d)>=d-.5){z.damage(13*(1+.35*((b.lv||1)-1)),dx/d,dz/d,.15);z.bu=3}}}}}}}
setStep(step);
