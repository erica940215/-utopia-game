// 開場先把著色器、貼圖、延後建立的模型都準備好。不然第一次看到某樣東西時，畫面會停一下
import {A,T,animal,beast,paintMat} from './assets.js';
import {X,cutProp,isPhone} from './gfx.js';
import {gmat,GRC,readyMats} from './stream.js';
import {bankMat} from './water.js';
import {mats as sewer} from './sewer.js';
import {samples as cellar} from './base.js';
import {crackMat} from './rebuild.js';
import {mats as homeMk} from './homemk.js';
import {Zombie} from './actors.js';
import {warm as HDw,HD} from './hd.js';
import {character} from './assets.js';
let G_=null;const done=new Set();
// 每一種「材質 × 畫法」放一個小樣本：之後真的用到時，瀏覽器直接拿編好的來用
function samples(){if(G_)return G_;readyMats();const g=G_=new T.Group();const P=new T.PlaneGeometry(.02,.02),V=A.geo.plank,LG=new T.BufferGeometry();LG.setAttribute('position',new T.BufferAttribute(new Float32Array(6),3));
 const M4=new T.Matrix4().makeScale(.01,.01,.01),W=new T.Color(1,1,1),tx=A.tex.smoke;
 const add=(geo,m,k='')=>{let q;if(k.includes('i')){q=new T.InstancedMesh(geo,m,1);q.setMatrixAt(0,M4);if(k.includes('c'))q.setColorAt(0,W)}else if(k.includes('l'))q=new T.LineSegments(geo,m);else{q=new T.Mesh(geo,m);if(geo===V)q.scale.setScalar(.01)}q.castShadow=k.includes('s');q.receiveShadow=true;q.frustumCulled=false;g.add(q);return q};
 const S=o=>new T.MeshStandardMaterial(o),B=o=>new T.MeshBasicMaterial(o),D=T.DoubleSide,tr={transparent:true,depthWrite:false};
 // 頂點色的東西：道具、角色、草、作物、樹葉
 const dep=t=>new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:t,alphaTest:.45,side:D});cutProp();crackMat();homeMk();
 for(const k of['','i','ic'])add(V,A.mats.prop,k+'s');add(V,paintMat('blk'),'s');for(const k of['grass','crop','cutp'])for(const i of['','i'])add(V,A.mats[k],i+'s');
 for(const k in A.mats)if(k.startsWith('leaf_'))for(const i of['','i'])add(P,A.mats[k],i+'s').customDepthMaterial=dep(A.mats[k].map);
 for(const f of[()=>animal('deer'),()=>beast('cow'),()=>{const k=character('z1');void k.mesh.geometry;return k}])try{const q=f();q.root.scale.setScalar(.01);g.add(q.root)}catch{}
 // 地面、牆面、招牌
 for(const k in A.mats){const m=A.mats[k];if(['prop','char','grass','crop','cutp'].includes(k)||k.startsWith('leaf_'))continue;add(P,m,'s')}
 for(const[t,c]of[...Object.values(GRC),['asphalt',0xafaeaa],['grass',0xaeb294]]){const m=gmat(t,c);add(P,m);if(t!='asphalt')add(P,bankMat(m))}
 for(const m of cellar())add(P,m,m.transparent?'':'s');
 {const m=sewer();for(const k in m)if(m[k].isMaterial)add(P,m[k],m[k].transparent?'':'s')}
 // 其他零散的材質，參數和遊戲裡用到的一樣就好
 for(const m of[S({}),S({side:D}),S({transparent:true}),S(tr),S({map:tx}),/* 霧港的遠景地面 */S({map:tx,alphaTest:.5}),S({map:tx,emissiveMap:tx,emissive:0xffffff}),B({}),B(tr),B({...tr,side:D,fog:false}),B({...tr,map:tx}),B({...tr,map:tx,fog:false}),B({...tr,map:tx,fog:false,side:D}),B({map:tx,toneMapped:false}),B({...tr,map:tx,fog:false,toneMapped:false})])add(P,m,'s');
 for(const m of[S({}),B(tr),B({...tr,map:tx}),B({...tr,map:tx,fog:false})])add(P,m,'i');add(P,S({}),'ic');for(const o of[{},{transparent:true},{transparent:true,fog:false}])add(LG,new T.LineBasicMaterial(o),'l');
 g.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh)o.userData.sh=1});return g}
// 貼圖先送進顯示卡
function textures(){const r=X.r,s=new Set(Object.values(A.tex));samples().traverse(o=>{const m=o.material;if(m)for(const k of['map','normalMap','emissiveMap'])if(m[k])s.add(m[k])});for(const t of s)try{r.initTexture(t)}catch{}}
const target=q=>q>0?X.comp?.renderTarget2||null:null;
// 編好目前畫質要用的全部著色器。瀏覽器會在背後同時編好幾個，不會卡住
// q：要準備哪一種畫質，不給就是目前這種。換畫質前先呼叫，換的時候就不會停住
export async function prep(q=X.q){const r=X.r,k=(q>0?1:0)+','+(q>1);if(done.has(k))return;if(q>0&&!X.comp)return;done.add(k);const g=samples(),rt=r.getRenderTarget(),st=r.shadowMap.type;g.position.set(X.cam.position.x,-6,X.cam.position.z);X.scene.add(g);try{r.setRenderTarget(target(q));r.shadowMap.type=q>1?T.PCFSoftShadowMap:T.PCFShadowMap;const p=r.compileAsync(X.scene,X.cam);r.setRenderTarget(rt);r.shadowMap.type=st;await Promise.race([p,new Promise(f=>setTimeout(f,isPhone?14000:9000))])}catch(e){console.error(e);r.setRenderTarget(rt)}}
// 樣本跟著畫一格，把影子用的著色器和貼圖也一起準備好，然後收走
export function flush(render){const g=samples();textures();X.scene.add(g);X.shd?.(1);render();render();g.removeFromParent()}
// ---- 延後建立的模型：趁標題畫面、開選單的時候一個一個做
let Q=null;const list=()=>{if(!Q){Q=Object.keys(A.geo).filter(k=>Object.getOwnPropertyDescriptor(A.geo,k)?.get);const w=k=>k.startsWith('nm_')?0:/\d$/.test(k)?1:2;Q.sort((a,b)=>w(a)-w(b))}return Q};
export function models(ms){const t=performance.now(),L=list();while(L.length&&performance.now()-t<ms)void A.geo[L.shift()];return L.length}
let n=0,zi=0;const ZV=['z1','z2','z3','z4','z5','z6','z7','z8','z9','za','zswat','zb1','zb2','zb3','zb4','zb5','zb6','zb7','zb8','zb9','zb10','zb11','zb12','zb13','zb14','zcrw','zspt','zlep','zhaz'];
export function idle(title,paused,cost){n++;if(!(title?n%2==0:paused?n%4==0:n%45==0&&cost<5))return;if(Q?.length){void A.geo[Q.shift()];return}if(HDw(X.r))return;if(zi<ZV.length*2){Zombie.stock(ZV[zi%ZV.length],1+(zi/ZV.length|0));zi++}}
