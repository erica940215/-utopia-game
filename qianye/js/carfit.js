// 車子裝了零件之後的數值和外觀
import {A,T} from './assets.js';
import {ITEMS,CPS,cpOk} from './data.js';
export const partsOf=c=>c.p?c.p.split('.').filter(k=>ITEMS[k]?.car):[];
export const partIn=(c,s)=>partsOf(c).find(k=>ITEMS[k].car.s==s);
// 出廠就有鏟子、鋼板的車
const PRE={pickupa:{rm:1.6,rs:.2,kq:.5},trucka:{rm:1.9,rs:.15,kq:.4}};
export function stat(base,m,p){const d={rm:1,rs:1,kq:1,nz:1,tk:1,gr:1,ar:0,off:.6,...base,...PRE[m],on:{},kit:0,fx:0};d.b=base;d.fx=p.includes('cp_plow')?.55:p.includes('cp_spike')?.42:p.includes('cp_bar')?.15:0;for(const k of p){const c=ITEMS[k].car;for(const i in c.ml)d[i]*=c.ml[i];for(const i in c.ad)if(i=='ar')d.ar=1-(1-d.ar)*(1-c.ad.ar);else if(i=='off')d.off=Math.max(.35,Math.min(1,d.off+c.ad.off));else d[i]+=c.ad[i];if(c.on)d.on[c.on]=1;d.kit++}d.f/=d.tk;return d}
// 每款車的安裝位置。r 車頂 [前後, 高, 半寬, 長] h 引擎蓋 [前後, 高] w 輪子 [後, 前, 半徑] b 後斗 [前後, 底板高]
const FIT={
 pickup:{r:[.3,1.77,.72,1.05],h:[1.5,1.3],w:[-1.27,1.69,.43],b:[-1.38,.7]}, pickupa:{r:[.2,1.86,.72,1.05],h:[1.5,1.38],w:[-1.32,1.64,.43]}, flat:{r:[.72,1.57,.66,.85],h:[1.5,1.06],w:[-1.16,1.43,.36],b:[-1.12,.7]},
 truck:{r:[-.2,2.52,1.0,3],h:[2.02,1.3],w:[-1.63,1.51,.43]}, trucka:{r:[-.1,2.74,1.05,2.6],h:[1.95,1.36],w:[-1.79,1.35,.43]},
 suv:{r:[-.6,1.57,.66,1.9],h:[1.3,1.0],w:[-1.04,1.29,.36]}, suv2:{r:[-.65,1.57,.66,2.2],h:[1.35,1.0],w:[-1.19,1.27,.36]}, sedan:{r:[-.25,1.57,.62,1.15],h:[1.35,.92],w:[-1.1,1.18,.36]}, sedan2:{r:[-.25,1.52,.62,1.15],h:[1.3,1.05],w:[-1.07,1.15,.4]}, hatch:{r:[-.5,1.54,.62,1.5],h:[1.1,1.02],w:[-1.08,1.14,.4]},
 taxi:{r:[-.25,1.58,.62,1.15],h:[1.35,.95],w:[-1.18,1.26,.36]}, police:{r:[-.55,1.43,.62,.95],h:[1.35,.92],w:[-1.2,1.2,.36]}, van:{r:[-.4,2.01,.78,2.4],h:[1.9,1.13],w:[-1.28,1.37,.38]}, deliv:{r:[-1.1,2.64,.95,3.2],h:[2.1,1.25],w:[-1.04,1.85,.42]}, ambul:{r:[-.9,2.69,.82,2],h:[2.1,1.13],w:[-1.47,1.72,.38]},
 sports:{r:[-.45,1.78,.62,1.1],h:[1.55,1.26],w:[-1.6,1.57,.43]}, sportsa:{r:[-.45,1.78,.62,1.1],h:[1.55,1.4],w:[-1.6,1.57,.43]}, fireT:{r:[-1,2.75,.95,3],h:[2.75,2.38],w:[-1.36,1.98,.42]}, garb:{r:[1.45,2.12,.8,.6],h:[2.2,1.15],w:[-.96,1.95,.4]}, tractor:{r:[-.6,2.92,.7,1.2],h:[1.2,1.62],w:[-1.05,1.32,.5]}};
const F_=m=>FIT[m]||FIT.sedan,M4=(x,y,z,s=[1,1,1],ry=0)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,ry,0)),new T.Vector3(...s));
// 機槍座在哪裡（車子自己的座標）
export function mount(m,p){const f=F_(m),z=A.size[m];let[rz,ry]=f.r;if(f.b&&p.includes('cp_camp')){ry=f.b[1]+1.98;rz=f.b[0]+.5}else if(!f.b&&f.r[3]>1.7)rz+=f.r[3]*.2;return[rz,ry,z]}
// 貼紙離車身最寬處多遠（車門通常比輪拱內縮一點）
const SX={};let RC=null;
function sideX(m,y,z){const k=m+y.toFixed(2);if(SX[k]!=null)return SX[k];RC=RC||new T.Raycaster();const o=new T.Mesh(A.geo[m],new T.MeshBasicMaterial({side:T.DoubleSide}));let x=0;for(const dz of[-.5,-.2,.1,.4])for(const dy of[-.1,.12]){RC.set(new T.Vector3(5,y+dy,z+dz),new T.Vector3(-1,0,0));const h=RC.intersectObject(o)[0];if(h)x=Math.max(x,h.point.x)}return SX[k]=x||A.size[m][0]/2-.06}
const cache=new Map();
export function kitGeo(m,p){const key=m+'|'+[...p].sort().join('.');if(cache.has(key))return cache.get(key);const f=F_(m),Z=A.size[m],hw=Z[0]/2,hl=Z[2]/2,ws=Z[0]/2.0,[rz,ry]=mount(m,p),L=[];const add=(g,x,y,z,s,r)=>L.push([g,M4(x,y,z,s,r)]);const midW=(f.w[0]+f.w[1])/2;
 for(const k of p)switch(k){
 case'cp_bar':case'cp_plow':case'cp_spike':add(k,0,m=='tractor'?.1:0,hl-.02,[ws*(k=='cp_plow'?1:.97),1,1]);break;
 case'cp_rack':case'cp_tent':{const l=Math.min(1.25,Math.max(.72,(p.includes('cp_camp')&&f.b?2.2:f.r[3])/1.45));add(k,0,ry,rz,[Math.min(1.35,f.r[2]/.64),1,l]);break}
 case'cp_lbar':add(k,0,ry,rz+(p.includes('cp_camp')&&f.b?.95:f.r[3]*.36),[f.r[2]/.66,1,1]);break;
 case'cp_mg':add(k,0,ry,rz);break;
 case'cp_camp':if(f.b)add(k,0,f.b[1],f.b[0],[Math.min(1,hw/1.0),1,1]);else{add('cp_campv',0,f.r[1],f.r[0]-.1*f.r[3],[f.r[2]/.72,1,Math.min(1.3,f.r[3]/1.9)]);add('cp_ladd',.36,f.r[1]+.25,-hl+.02,[1,Math.max(.8,f.r[1]/1.6),1])}break;
 case'cp_box':if(f.b&&!p.includes('cp_camp'))add(k,0,f.b[1],f.b[0],[Math.min(1,hw*.94),1,1]);else add('cp_boxv',0,.95,-hl+.03);break;
 case'cp_turbo':add(k,0,f.h[1]-.02,f.h[0]);break;
 case'cp_quiet':add(k,-hw*.58,.3,-hl+.12);break;
 case'cp_tank':add(k,hw-.16,.46,midW+.05,[1,1,m=='tractor'?.7:1]);break;
 case'cp_fog':add(k,0,.46,hl+.0,[ws*.95,1,1]);break;
 case'cp_neon':add(k,0,.2,0,[hw*2,1,hl*1.9]);break;
 case'cp_siren':add(k,0,ry,rz+(p.includes('cp_camp')&&f.b?.95:f.r[3]*.2),[f.r[2]/.62,1,1]);break;
 case'cp_solar':add(k,0,ry,rz,[Math.min(1.35,f.r[2]/.62),1,Math.min(1.2,Math.max(.62,f.r[3]/1.5))]);break;
 case'cp_lift':for(const z of[f.w[0],f.w[1]])for(const q of[-1,1])add(k,q*(hw-.3),f.w[2]+.12,z);break;
 case'cp_low':add(k,0,.17,hl-.1,[ws*.98,1,1]);break;
 case'cp_nitro':if(f.b&&!p.includes('cp_camp'))add(k,0,f.b[1]+.12,f.b[0]+.55);else add(k,0,Math.min(1.05,f.h[1]),-hl+.02);break;
 case'cp_v8':case'cp_elec':add(k,0,f.h[1]-.03,f.h[0]);break;
 case'cp_pipe':add(k,0,.3,-hl+.02,[ws*.95,1,1]);break;
 case'cp_fire':add(k,0,.62,-hl+.2,[ws/.86*.88,1,1]);break;
 case'cp_bull':{const yb=f.h[1]-.04,l=Math.min(f.r[3]+.55,2.6);add(k,0,yb,f.r[0]+.05,[(f.r[2]+.17)*2,f.r[1]-yb+.02,l]);break}
 case'cp_blade':for(const q of[-1,1])add(k,q*(hw-.03),.42,midW,[1,1,Math.max(.6,(f.w[1]-f.w[0]-.95)/1.65)],q<0?Math.PI:0);break;
 case'cp_can':add(k,-hw+.02,.95,midW-.25,[1,1,1],Math.PI);break;
 case'cp_spare':add(k,0,.88,-hl+.02);break;
 case'cp_spkr':if(f.b&&!p.includes('cp_camp')&&!p.includes('cp_box'))add(k,0,f.b[1],f.b[0]-.55,[hw,1,1]);else add(k,0,.72,-hl-.1,[.8,.8,.7]);break;
 case'cp_rac':for(const z of[f.w[0],f.w[1]])for(const q of[-1,1]){const s=f.w[2]/.42;add(k,q*(hw-.13),f.w[2],z,[s,s,s],q<0?Math.PI:0)}break;
 case'cp_off':case'cp_hub':{const s=f.w[2]/.42*(k=='cp_off'?1.06:1);for(const z of[f.w[0],f.w[1]])for(const q of[-1,1])add(k,q*(hw-(k=='cp_off'?.13:.05)),f.w[2],z,[s,s,s],q<0?Math.PI:0);break}
 case'cp_plate':for(const q of[-1,1])add(k,q*(hw-.05),.74,midW,[1,1,Math.max(.6,(f.w[1]-f.w[0]-.95)/1.65)],q<0?Math.PI:0);break;
 case'cp_net':{const yb=f.h[1]-.04,l=Math.min(f.r[3]+.55,2.6);add(k,0,yb,f.r[0]+.05,[(f.r[2]+.2)*2,f.r[1]-yb+.03,l]);break}}
 for(const k of p)if(k.startsWith('dc_'))for(const q of[-1,1])add(q>0&&A.geo[k+'2']?k+'2':k,q*(sideX(m,f.w[2]+.36,midW)+.012),f.w[2]+.36,midW,[1,1,Math.min(1.1,(f.w[1]-f.w[0]-.2)/2.2)],q<0?Math.PI:0);
 if(!L.length){cache.set(key,null);return null}
 const G_=L.map(([n,M])=>{const s=A.geo[n],o=new T.BufferGeometry();for(const a of['position','normal','acol','mr'])if(s.attributes[a])o.setAttribute(a,s.attributes[a].clone());o.setIndex(s.index.clone());o.applyMatrix4(M);return o});const g=T.BufferGeometryUtils.mergeGeometries(G_);g.computeBoundingSphere();g.computeBoundingBox();cache.set(key,g);return g}
export const flush=()=>{cache.clear();for(const k in SX)delete SX[k]};
export const lift=c=>(c.p?.includes('cp_off')?.05:0)+(c.p?.includes('cp_lift')?.13:0)-(c.p?.includes('cp_low')?.04:0);
export {cpOk,CPS};
