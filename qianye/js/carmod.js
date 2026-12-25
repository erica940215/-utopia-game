// 改車：裝零件、車頂機槍、車上睡覺和煮飯
import {A,T,prop} from './assets.js';
import {X,fx} from './gfx.js';
import {G,rn,clamp,angd,lvl,gain,shoot} from './actors.js';
import {Gd} from './town.js';
import {ITEMS,RECIPES,WEAPONS,CSLOT,CPS,cpOk} from './data.js';
import * as Ft from './carfit.js';
import * as C from './cars.js';
import * as O from './ops.js';
import * as g from './game.js';
import {sleep,trunk} from './acts.js';
import {sfx} from './sfx.js';
const say=(t,b)=>G.say(t,b);
export const partsOf=Ft.partsOf;
export const can=c=>!c.wreck&&!c.lock&&!c.ai&&c.rem!==2&&c!==G.drv;
export const recipe=k=>RECIPES.find(r=>r.id==k);
export const near=c=>{const P=G.P,s=Math.sin(c.r),k=Math.cos(c.r),dx=P.x-c.x,dz=P.z-c.z;return Math.max(Math.abs(dx*k-dz*s)-c.hw,Math.abs(dx*s+dz*k)-c.hl)<2.2};
const busyWith=c=>G.mates.some(m=>m.car===c);
// 為什麼不能裝
export function why(c,k,make){if(!cpOk(c.m,k))return'這台車裝不了';if(!O.tool('wrench'))return'要有扳手';if(busyWith(c))return'車上有人';if(make){const r=recipe(k);if(!r)return'只能撿到';if(r.lv&&lvl(r.lv[0])<r.lv[1])return(r.lv[0]=='mech'?'機械':'木工')+` 要 ${r.lv[1]} 級`;if(!O.can(O.costOf(r.c)))return'材料不夠'}else if(!O.exact(k))return'沒有這個零件';return null}
// 換上去：油量照公升換算，換下來的零件拿回身上
function apply(c,p){const t0=c.d.tk;C.setParts(c,p.join('.'));if(t0!==c.d.tk)c.fuel=Math.min(100,c.fuel*t0/c.d.tk);C.saveCar(c);G.ui.hud()}
const work=(c,t,n,fn)=>{G.ui.close();const P=G.P;P.ry=Math.atan2(c.x-P.x,c.z-P.z);g.busy(t,n,()=>{fn();sfx('metal3',.8);sfx('build',.5);G.nz(c.x,c.z,12,'hammer');g.tickMin(12);G.ui.open('car',{c:c.id})},{anim:'Fixing_Kneeling'})};
export function install(c,k,make){const w=why(c,k,make);if(w)return say(w,1);const s=ITEMS[k].car.s,old=Ft.partIn(c,s);work(c,3-.16*lvl('mech'),'裝'+ITEMS[k].n,()=>{if(why(c,k,make))return say('東西不夠了',1);if(make){O.pay(O.costOf(recipe(k).c));gain('mech',12)}else O.payX(k);if(old)O.give(old);apply(c,[...partsOf(c).filter(x=>x!==old),k]);gain('mech',8);G.hooks.nw?.('car',{n:ITEMS[k].n});say(`${c.d.n}裝上了${ITEMS[k].n}`+(k=='cp_mg'?'。開車時按住射擊':k=='cp_camp'?'。停好車就能進去睡覺、煮東西':''))})}
export function remove(c,k){if(!O.tool('wrench'))return say('要有扳手',1);if(busyWith(c))return say('車上有人',1);work(c,1.8,'拆'+ITEMS[k].n,()=>{if(!partsOf(c).includes(k))return;apply(c,partsOf(c).filter(x=>x!==k));O.give(k)})}
export const paints=c=>C.tints(c.m);
export function paint(c,i){c.ti=i;C.saveCar(c);C.repaint(c);sfx('hiss',.6,1.2);G.ui.open('car',{c:c.id})}
// 面板上的數值：名稱、現在、原廠
export function stats(c){const d=c.d,b=Ft.stat(d.b,c.m,[]);const R=x=>x.v,L=[['極速',x=>x.v,30,x=>Math.round(x.v*3.6)+' km/h'],['加速',x=>x.a,12],['撞擊',x=>x.rm*Math.sqrt(x.m),4],['耐撞',x=>1/(1-x.ar)/Math.sqrt(x.rs),6],['越野',x=>x.off||.6,1],['過彎',x=>x.gr||1,1.6],['載重',x=>x.c,330,x=>x.c+' 公斤'],['續航',x=>1/x.f,3.2],['安靜',x=>1/x.nz,2.3]];return L.map(([n,f,m,t])=>{const v=f(d),u=f(b),p=Math.round((v/u-1)*100);return{n,w:clamp(Math.sqrt(v/m),.05,1),p,t:t?t(d):null}})}
// ---- 車上的床和爐子
export const bed=c=>c&&!c.wreck&&!c.lock?c.d.on.camp?.95:c.d.on.tent?.75:0:0;
export function rest(c){if(G.drv===c){if(Math.hypot(c.vx,c.vz)>1.2)return say('先停車',1);C.exit(true)}sleep(bed(c),null,c)}
export function cook(c){if(c===G.drv&&Math.hypot(c.vx,c.vz)>1.2)return say('先停車',1);if(c.fuel<1)return say('車子沒油，爐子點不著',1);G.ui.open('cook')}
export function acts(c,q){const b=bed(c);if(b)q(c.d.on.camp?'進去睡覺':'上去睡覺',()=>rest(c));if(c.d.on.camp)q('用車上的爐子',()=>cook(c),c.fuel<1?'車子沒油，爐子點不著':null)}

// ---- 車頂機槍。車上沒有別人就由駕駛開槍，有乘客就交給乘客
const RG=27,W0=()=>({...WEAPONS.lmg,cl:'lmg',s:'g_heavy',sil:0,noise:62});let WP=null;
export const gun=()=>{const c=G.drv||G.ride;return c&&c.d.on.mg?c:null};
export const ammo=c=>(G.S.inv.a556||0)+(G.S.cont['c'+c.id]?.a556||0);
const mine=c=>c===G.ride?!(c.mgB>G.tick):!busyWith(c);
function take(c){const S=G.S;if(S.inv.a556>0){if(--S.inv.a556<=0)delete S.inv.a556;return true}const t=S.cont['c'+c.id];if(t?.a556>0){if(--t.a556<=0)delete t.a556;return true}return false}
const pos=c=>{const[z,y]=Ft.mount(c.m,partsOf(c)),s=Math.sin(c.r),k=Math.cos(c.r);return[c.x+s*z,c.z+k*z,y+.5]};
let nT=0,evT=0;
export function tick(dt){const I=G.input,P=G.P;for(const c of G.cars){if(!c.mgm)continue;const v=c.mga||0,w=c.mgw??0,d=angd(v,w);c.mga=v+clamp(d,-6*dt,6*dt);c.mgm.rotation.y=c.mga;c.mgk=Math.max(0,(c.mgk||0)-dt*7);c.mgm.position.y=Ft.mount(c.m,partsOf(c))[1];c.mgm.rotation.x=-(c.mgk||0)*.03;if(c.heat>0&&!(c.mgF>G.tick))c.heat=Math.max(0,c.heat-dt*(c.hot?.36:.42));if(c.hot&&c.heat<.3)c.hot=0}
 const c=gun();if(!c||P.dead||G.sleep||P.busy){return}const on=I.gun&&!G.paused;c.mgT=(c.mgT||0)-dt;const[ox,oz,oy]=pos(c);
 // 找目標：滑鼠指的方向，或最近看得到的
 let want=null,tg=null;if((I.mouse||X.tp&&I.fire)&&I.aimP&&on)want=Math.atan2(I.aimP.x-ox,I.aimP.z-oz);else if((nT-=dt)<0||c.mgt&&(c.mgt.dead)){nT=.15;let bd=RG;c.mgt=null;for(const z of G.Z){if(z.dead||!z.vis)continue;const dx=z.x-ox,dz=z.z-oz,d=Math.hypot(dx,dz);const w=d-(z.t.boss?4:0)+(z.mode<2?6:0);if(d<RG&&w<bd&&Gd.los(ox,oz,dx/d,dz/d,d,1)>=d-.6){bd=w;c.mgt=z}}}
 tg=c.mgt;if(want==null&&tg&&!tg.dead)want=Math.atan2(tg.x-ox,tg.z-oz);if(want!=null)c.mgw=angd(0,want-c.r);else c.mgw=0;
 if(!on)return;if(!mine(c)){if(c.mgS!==1){c.mgS=1;say(c===G.drv?'車上有乘客，機槍由他操作':'隊友正在用機槍')}return}
 if(want==null)want=c.r+(c.mga||0);if(Math.abs(angd(c.r+(c.mga||0),want))>.22||c.mgT>0)return;
 if(c.hot){if(!(c.hT>G.tick)){c.hT=G.tick+40;sfx('mclick',.6)}return}if(!take(c)){c.mgT=.5;sfx('mclick',.7);if(!(c.aT>G.tick)){c.aT=G.tick+180;say('機槍沒子彈了。把步槍彈帶在身上或放後車廂',1)}return}
 WP=WP||W0();c.mgT=.105;c.mgF=G.tick+8;c.mgk=1;c.heat=(c.heat||0)+.024;if(c.heat>=1){c.heat=1;c.hot=1;say('槍管過熱了，等一下',1);sfx('hiss',.7)}
 const a=c.r+c.mga+rn(-1,1)*.045,dx=Math.sin(a),dz=Math.cos(a);// 從車身外面開始算，才不會打到自己的車
 const la=Math.abs(angd(0,a-c.r)),r0=Math.min(c.hw/Math.max(.01,Math.abs(Math.sin(la))),c.hl/Math.max(.01,Math.abs(Math.cos(la))))+.4;shoot(c.x+dx*r0,c.z+dz*r0,ox+dx*1.1,oy,oz+dz*1.1,dx,dz,RG,34*(1+.03*lvl('gun')),2,true,WP);flash(c,ox+dx*1.15,oy,oz+dz*1.15,dx,dz);G.nz(c.x,c.z,60,'gun');X.shake=Math.max(X.shake,.05);G.hooks.hud?.();
 if(G.net&&(evT=G.tick)){G.ev({e:'mg',c:c.id,a:+c.mga.toFixed(2)})}}
function flash(c,x,y,z,dx,dz){fx.muzzle(x,y,z,dx,dz,1.15);WP=WP||W0();sfx('g_rifle',.55,rn(.72,.8),x,z)}
export function recv(m){const c=C.byId(m.c);if(!c||!c.d.on.mg)return;c.mgw=c.mga=m.a;c.mgk=1;c.mgB=G.tick+50;const[ox,oz,oy]=pos(c),a=c.r+m.a,dx=Math.sin(a),dz=Math.cos(a);flash(c,ox+dx*1.15,oy,oz+dz*1.15,dx,dz);fx.tracer(ox+dx*1.2,oy,oz+dz*1.2,ox+dx*18,1.2,oz+dz*18)}

// ---- 面板裡的預覽圖
let gt=null,sc=null;export function pic(cv,c){if(!cv)return;const W=720,H=400,r=X.r;if(!gt){gt=new T.WebGLRenderTarget(W,H,{samples:4});sc=new T.Scene();const a=new T.DirectionalLight(0xfff2dc,2.7);a.position.set(3,6,4);const b=new T.DirectionalLight(0x9fc4ff,1);b.position.set(-4,2,-3);sc.add(a,b,new T.AmbientLight(0xffffff,.4))}sc.environment=X.scene.environment;sc.environmentIntensity=.8;const gp=new T.Group(),m=new T.Mesh(C.geo(c.m,c.ti,c.wreck),A.mats.prop);gp.add(m);const L=partsOf(c),k=Ft.kitGeo(c.m,L);if(k)gp.add(new T.Mesh(k,A.mats.prop));if(c.d.on.mg){const[z,y]=Ft.mount(c.m,L),t=prop('cp_mgt');t.position.set(0,y,z);gp.add(t)}gp.rotation.y=.72;sc.add(gp);gp.updateMatrixWorld(true);const b=new T.Box3().setFromObject(gp,true),ct=b.getCenter(new T.Vector3()),z=b.getSize(new T.Vector3()),hw=Math.max(z.x/2*1.06,(z.y/2+z.z*.09)*1.04*W/H),hh=hw*H/W,cam=new T.OrthographicCamera(-hw,hw,hh,-hh,.01,60);cam.position.set(ct.x,ct.y+3.8,ct.z+12);cam.lookAt(ct);
 const o=r.getRenderTarget(),cc=new T.Color(),ca=r.getClearAlpha();r.getClearColor(cc);const ac=r.autoClear;r.autoClear=true;r.setRenderTarget(gt);r.setClearColor(0,0);r.clear();r.render(sc,cam);const d=new Uint8Array(W*H*4);r.readRenderTargetPixels(gt,0,0,W,H,d);r.setRenderTarget(o);r.setClearColor(cc,ca);r.autoClear=ac;sc.remove(gp);const x=cv.getContext('2d'),im=x.createImageData(W,H),D_=im.data;for(let y=0;y<H;y++)for(let i=0;i<W;i++){const p=((H-1-y)*W+i)*4,q=(y*W+i)*4;for(let k=0;k<3;k++)D_[q+k]=255*Math.pow(Math.min(1,d[p+k]/255*1.2),.4545);D_[q+3]=d[p+3]}x.putImageData(im,0,0)}
