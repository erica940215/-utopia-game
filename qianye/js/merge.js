// 家裡擺了很多東西時，把不會動的併成幾大塊一次畫完。動到哪裡，那一塊就先拆開，安靜一下再併回去
import {A,T} from './assets.js';
import {X} from './gfx.js';
import {G} from './actors.js';
const CELL=12,OK=new Set(['fur','wallw','crate','planter','rain','plot','tpit','compost','scare','solar','lamp','sandbag','spikes','wire','elec']);
const M=new Map(),N3=new T.Matrix3();let sc=null,sT=0,J=null;
const key=b=>Math.floor(b.x/CELL)*1000+Math.floor(b.z/CELL);
// 這件東西的每個零件都是一般道具或作物材質才併，玻璃、會動的留著自己畫
function parts(b,out){let ok=true;b.g.traverse(o=>{if(!o.visible||!ok)return;if(o.isMesh){const m=o.material;if(o.isInstancedMesh||o.isSkinnedMesh||m!==A.mats.prop&&m!==A.mats.crop||!o.geometry.attributes.acol)ok=false;else out?.push(o)}else if(o.isLight||o.isPoints||o.isLine)ok=false});return ok}
const can=b=>OK.has(b.t)&&b.g&&!(b.shk>0)&&!(b.t=='fur'&&b.ft=='tank');
function loosen(c,t=1.4){c.t=t;if(!c.on)return;c.on=false;for(const m of c.m){m.removeFromParent();m.geometry.dispose()}c.m=[];for(const b of c.L){b.mg=0;b.g.visible=true}X.shd()}
// 這件東西的樣子變了、要拿走、被打了，先叫這個
export const pull=(b,t)=>{b.mv=(b.mv||0)+1;const c=b.mgc;if(c)loosen(c,t)};
G.hooks.mv=pull;
function* job(c){const L=c.w,by=new Map();for(const b of L){const P=[];if(!parts(b,P))continue;b.g.updateWorldMatrix(true,true);for(const o of P){const k=o.material;let q=by.get(k);if(!q)by.set(k,q=[]);q.push(o)}}yield;const out=[];
 for(const[mat,O]of by){let n=0,ni=0;for(const o of O){n+=o.geometry.attributes.position.count;ni+=o.geometry.index.count}const P=new Float32Array(n*3),N=new Int8Array(n*3),C=new Uint8Array(n*4),R=new Uint8Array(n*2),Q=O.some(o=>o.geometry.attributes.tq)?new Uint16Array(n*4):null,I=n<65536?new Uint16Array(ni):new Uint32Array(ni);let v=0,x=0,w=0;const B=new T.Box3().makeEmpty(),p_=new T.Vector3();yield;
  for(const o of O){const g=o.geometry,p=g.attributes.position.array,q=g.attributes.normal.array,k=g.attributes.position.count,e=o.matrixWorld.elements,f=N3.getNormalMatrix(o.matrixWorld).elements;for(let i=0;i<k*3;i+=3){const a=p[i],b=p[i+1],d=p[i+2],j=v*3+i;P[j]=e[0]*a+e[4]*b+e[8]*d+e[12];P[j+1]=e[1]*a+e[5]*b+e[9]*d+e[13];P[j+2]=e[2]*a+e[6]*b+e[10]*d+e[14];B.expandByPoint(p_.set(P[j],P[j+1],P[j+2]));const s=q[i],t=q[i+1],u=q[i+2],X_=f[0]*s+f[3]*t+f[6]*u,Y_=f[1]*s+f[4]*t+f[7]*u,Z_=f[2]*s+f[5]*t+f[8]*u,l=127/(Math.sqrt(X_*X_+Y_*Y_+Z_*Z_)||1);N[j]=X_*l;N[j+1]=Y_*l;N[j+2]=Z_*l}
   C.set(g.attributes.acol.array,v*4);R.set(g.attributes.mr.array,v*2);if(Q&&g.attributes.tq)Q.set(g.attributes.tq.array,v*4);const y=g.index.array;for(let i=0;i<y.length;i++)I[x+i]=y[i]+v;v+=k;x+=y.length;if((w+=k)>2200){w=0;yield}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3,true));g.setAttribute('acol',new T.BufferAttribute(C,4,true));g.setAttribute('mr',new T.BufferAttribute(R,2,true));if(Q)g.setAttribute('tq',new T.BufferAttribute(Q,4));g.setIndex(new T.BufferAttribute(I,1));g.boundingSphere=B.getBoundingSphere(new T.Sphere());const m=new T.Mesh(g,mat);m.castShadow=m.receiveShadow=true;m.matrixAutoUpdate=false;m.layers.mask=2;out.push(m);yield}
 return out}
const sum=L=>{let h=L.length+(A.hqOn?.()?1e6:0);for(const b of L)h=(Math.imul(h,31)+b.id*7+(b.mv||0)*131+(b.x*20|0)+(b.z*20|0)*3+b.r*17+(b.hp>0?1:0))|0;return h};
// 每一格呼叫一次，只花一點點時間
export function tick(dt){if(sc!==X.scene){sc=X.scene;M.clear();J=null;sT=0}for(const c of M.values())if(c.t>0)c.t-=dt;
 if((sT-=dt)<0){sT=.6;const P=G.P,W=new Map();for(const b of G.B){if(!can(b)||Math.abs(b.x-P.x)>60||Math.abs(b.z-P.z)>60)continue;const k=key(b);let L=W.get(k);if(!L)W.set(k,L=[]);L.push(b)}
  for(const[k,L]of W){let c=M.get(k);if(!c)M.set(k,c={on:false,m:[],L:[],w:null,h:0,t:.8});c.w=L.length>3?L:null}
  for(const[k,c]of M){const L=W.get(k);if(!L){if(!c.on)M.delete(k);else if(!c.L.some(b=>G.B.includes(b)))loosen(c)}}}
 if(!J){for(const c of M.values()){if(!c.w||c.t>0)continue;const h=sum(c.w);if(c.on&&c.h===h)continue;if(c.on)loosen(c,0);J={c,h,g:job(c)};break}if(!J)return}
 const t0=performance.now();for(;;){const r=J.g.next();if(r.done){const{c,h}=J;J=null;if(c.t>0||!c.w||sum(c.w)!==h){for(const m of r.value)m.geometry.dispose();return}c.m=r.value;c.h=h;c.on=true;c.L=c.w.filter(b=>parts(b));for(const b of c.L){b.mg=1;b.mgc=c;b.g.visible=false}for(const m of c.m)X.scene.add(m);X.shd();return}if(performance.now()-t0>.9)return}}
export const count=()=>{let n=0,m=0;for(const c of M.values())if(c.on){n+=c.L.length;m+=c.m.length}return[n,m]};
