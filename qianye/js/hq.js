// 4.8 寫實家具、槍、車：掃描或手工做的模型，換掉原本的低多邊形版本。
// 做法：A.geo[名稱] 的內容直接換掉，外框大小和原本一樣，所以擺放、碰撞、互動都不用改。
// 貼圖全部放在兩疊「貼圖陣列」裡，和原本的道具共用同一個材質，不會多出繪製次數
import {A,T,U,wear,snap,HQU,vmats} from './assets.js';
import {job} from './hqenc.js';
export const HQ={on:false,ok:false,pg:null,I:null,left:0,raw:false};A.hqOn=()=>HQ.on;
const DIR='assets/hq/',S=new Map();let bin=null,J=null,wk=null,X_=null;
export const init=r=>{X_=r};
// ---- 貼圖陣列
function arr(n,w,raw){n=Math.max(1,n);const lv=[];let t;if(raw){t=new T.DataArrayTexture(new Uint8Array(w*w*4*n),w,w,n);t.generateMipmaps=true}else{for(let s=w;;s>>=1){const b=Math.max(1,s+3>>2);lv.push({data:new Uint8Array(b*b*16*n),width:s,height:s});if(s==1)break}t=new T.CompressedArrayTexture(lv,w,w,n,T.RGBA_S3TC_DXT5_Format,T.UnsignedByteType);t.generateMipmaps=false}
 t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=raw?2:4;t.colorSpace=T.NoColorSpace;t.needsUpdate=true;t.clone=()=>t;return t}
// 還沒讀到的貼圖先塗上平均色
function fill(t,l,c,raw){const q=c.length>3?c:[...c,255];if(raw){const w=t.image.width,d=t.image.data,o=w*w*4*l;for(let i=0;i<w*w*4;i+=4)for(let k=0;k<4;k++)d[o+i+k]=q[k];return}const v=(q[0]*31/255|0)<<11|(q[1]*63/255|0)<<5|q[2]*31/255|0;for(const m of t.mipmaps){const b=Math.max(1,m.width+3>>2),n=b*b*16;for(let i=l*n;i<(l+1)*n;i+=16){m.data[i]=m.data[i+1]=q[3];m.data[i+8]=m.data[i+10]=v;m.data[i+9]=m.data[i+11]=v>>8}}}
function put(t,l,L,raw){if(raw){const w=t.image.width;t.image.data.set(L[0],w*w*4*l)}else t.mipmaps.forEach((m,i)=>m.data.set(L[i],L[i].length*l));return t}
function work(q){if(wk===null){wk=[];try{for(let i=0;i<Math.min(3,Math.max(1,(navigator.hardwareConcurrency||2)-1));i++){const w=new Worker(new URL('./hqenc.js',import.meta.url),{type:'module'});w.cb=new Map();w.onmessage=e=>{const f=w.cb.get(e.data.id);w.cb.delete(e.data.id);f?.(e.data.err?null:e.data.L)};w.onerror=()=>{w.dead=1;for(const f of w.cb.values())f(0);w.cb.clear()};wk.push(w)}}catch{wk=[]}}
 const w=wk.filter(w=>!w.dead).sort((a,b)=>a.cb.size-b.cb.size)[0];if(!w)return job(q).catch(()=>null);return new Promise(f=>{const id=work.n=(work.n||0)+1;w.cb.set(id,r=>r===0?job(q).then(f,()=>f(null)):f(r));w.postMessage({...q,id})})}
// ---- 讀取
export async function load(cb){if(HQ.ok)return true;const[j,b]=await Promise.all([fetch(DIR+'index.json').then(r=>{if(!r.ok)throw Error('hq');return r.json()}),fetch(DIR+'geo.bin').then(r=>{if(!r.ok)throw Error('hq');return r.arrayBuffer()})]);J=j;bin=b;HQ.I=j.I;cb?.(.3);
 const raw=HQ.raw=self.__hqraw||!X_?.extensions?.has('WEBGL_compressed_texture_s3tc'),h=raw?2:1;const TX=[arr(j.L[0].length,512/h,raw),arr(j.L[0].length,256/h,raw),arr(j.L[1].length,1024/h,raw),arr(j.L[1].length,512/h,raw)];HQ.TX=TX;
 for(const k in j.I){if(j.I[k].al||j.I[k].v)continue;const i=j.I[k],g=i.l>=500?2:0,l=i.l%500;fill(TX[g],l,i.c,raw);fill(TX[g+1],l,[128,128,190,255],raw)}
 for(const k in j.I)if(!j.I[k].al)make(k);for(const k in j.I){const a=j.I[k].al;if(a&&S.has(a))S.set(k,{a:S.get(a).a,i:S.get(a).i})}[HQU.uHA.value,HQU.uHN.value,HQU.uHB.value,HQU.uHM.value]=TX;HQ.ok=true;cb?.(1);
 // 貼圖在背後慢慢讀，讀到一張換一張
 const Q=j.P.map((_,i)=>i);HQ.left=j.P.reduce((a,p)=>a+p[2],0);const go=async()=>{while(Q.length){const n=Q.shift(),p=j.P[n];let b=null;for(let r=0;r<3&&!b;r++)try{b=await fetch(DIR+'t'+n+'.webp').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()})}catch{await new Promise(r=>setTimeout(r,900))}const[g,l0,cnt,W]=p,t=TX[g],w=raw?t.image.width:t.mipmaps[0].width,O_={premultiplyAlpha:'none',colorSpaceConversion:'none'};let S_=null;try{S_=b&&await createImageBitmap(new Blob([b],{type:'image/webp'}),O_)}catch{}const q=Array.from({length:cnt},(_,i)=>i);const one=async()=>{while(q.length){const i=q.shift(),l=l0+i,c=2048/W;let L=null;if(S_)try{const m=await createImageBitmap(S_,i%c*W,(i/c|0)*W,W,W,O_);L=await work({m,w,raw});m.close?.()}catch{}if(L){put(t,l,L,raw);if(!raw&&t.up)t.addLayerUpdate(l);if(!raw||HQ.left<5||++t.nn%12==0)t.needsUpdate=true}HQ.left--}};await Promise.all([one(),one(),one()]);S_?.close?.()}};for(const t of TX){t.nn=0;t.onUpdate=()=>{t.up=1}}HQ.done=Promise.all([surfs(),go(),go()]);return true}
// 地面、牆、屋頂、樹葉：整張換掉圖片，材質不用重建
const SF=['floor','grass','ground','paving','plaster','wood','carpet','asphalt','concrete','tile','tile2','tilew','siding','brick','corr','roof'].flatMap(n=>[n,n+'_n']).concat('dirt','Leaves_NormalTree_C','Leaves_TwistedTree_C','Leaf_Pine_C'),SI=new Map();
async function surfs(){const tl=new T.ImageLoader(),q=[...SF];const go=async()=>{while(q.length){const n=q.shift();try{const b=await fetch(DIR+'s/'+n+'.webp').then(r=>{if(!r.ok)throw 0;return r.blob()});const u=URL.createObjectURL(b);let im=await tl.loadAsync(u);URL.revokeObjectURL(u);if(HQ.raw){const c=document.createElement('canvas');c.width=c.height=im.width>>1;c.getContext('2d').drawImage(im,0,0,c.width,c.width);im=c}SI.set(n,{im});if(HQ.on)swap(n,1)}catch{}}};if(!A.tex.imp)try{const b=await fetch(DIR+'s/imp.webp').then(r=>{if(!r.ok)throw 0;return r.blob()}),t=new T.Texture(await tl.loadAsync(URL.createObjectURL(b)));t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.needsUpdate=true;A.tex.imp=t}catch{}await Promise.all([go(),go(),go()])}
function swap(n,on){const v=SI.get(n),t=A.tex[n];if(!v||!t||!!v.on==!!on)return;if(on)v.old=t.image;v.on=on;t.dispose();t.image=on?v.im:v.old;t.anisotropy=on&&!HQ.raw?8:4;if(n.startsWith('roof'))t.repeat.setScalar(on?.42:1);t.needsUpdate=true}
// 有幾把槍的原始模型歪了或偏一邊：z 減掉 斜率×x＋偏移
const ZL={shotgun:[-.015,-.033],rifle2:[0,-.0083],sniper:[0,-.0117],apistol:[.0415,.0079],pdw:[0,.0088],dmr:[0,-.0118],flamew:[0,.054],g_gpmg:[0,-.0133]};
function make(k){const i=HQ.I[k],n=i.n,q=new Uint16Array(bin,i.o[0],n*3),P=new Float32Array(n*3),s=i.s/65535;for(let a=0;a<n*3;a++)P[a]=q[a]*s+i.m[a%3];/* 這把槍的原始模型旁邊多一塊零件，整把槍被擠到旁邊：藏起來、放回中間 */{const l=ZL[k];if(l)for(let a=0;a<n;a++)P[a*3+2]-=l[0]*P[a*3]+l[1]}if(k=='g_akm')for(let a=0;a<n;a++)if(P[a*3+2]<-.05){P[a*3]=-.05;P[a*3+1]=.2;P[a*3+2]=0}else P[a*3+2]-=.122;const u=new Uint16Array(bin,i.o[2],n*2),tq=new Uint16Array(n*4);for(let a=0;a<n;a++){tq[a*4]=u[a*2];tq[a*4+1]=u[a*2+1];tq[a*4+2]=i.l+1;if(i.r)tq[a*4+3]=i.r+1}
 if(i.v){/* 樹葉：只有位置、法線、貼圖座標 */S.set(k,{a:{position:new T.BufferAttribute(P,3),normal:new T.BufferAttribute(new Int8Array(bin,i.o[1],n*3).slice(),3,true),uv:new T.BufferAttribute(u.slice(),2,true)},i:new T.BufferAttribute(new Uint16Array(bin,i.o[3],i.ni).slice(),1)});return}
 const C=new Uint8Array(n*4).fill(255);const G=i.g!=null?new Uint8Array(bin,i.g,n):null;for(let a=0;a<n;a++)C[a*4+3]=G?G[a]:0;if(i.pc)for(let a=0;a<n;a++){C[a*4]=i.pc[0];C[a*4+1]=i.pc[1];C[a*4+2]=i.pc[2]}const R=new Uint8Array(n*2);for(let a=0;a<n*2;a+=2)R[a]=180;
 const at={position:new T.BufferAttribute(P,3),normal:new T.BufferAttribute(new Int8Array(bin,i.o[1],n*3).slice(),3,true),acol:new T.BufferAttribute(C,4,true),mr:new T.BufferAttribute(R,2,true),tq:new T.BufferAttribute(tq,4)};S.set(k,{a:at,i:new T.BufferAttribute(new Uint16Array(bin,i.o[3],i.ni).slice(),1)})}
export const has=k=>HQ.on&&S.has(k);
// 只有寫實版才有的模型（報廢車）
export const geom=k=>{const v=HQ.on&&S.get(k);if(!v)return null;const g=new T.BufferGeometry();for(const n in v.a)g.setAttribute(n,v.a[n]);g.setIndex(v.i);return g};
// ---- 換上、換回
function dress(on){if(on)A.dk?.();for(const[k,v]of S){const g=A.geo[k];if(!g?.attributes?.position)continue;if(on){if(!v.old){v.old=snap(g);v.sz=A.size[k]}wear(g,v.old.t?{...v,t:v}:v);for(const n in g.attributes)if(!v.a[n])g.deleteAttribute(n)}else if(v.old){wear(g,v.old);for(const n in g.attributes)if(!v.old.a[n])g.deleteAttribute(n)}}}
// 畫質切換會把模型換回原樣：放棄舊的備份，再換上一次
A.hqRe=()=>{if(!HQ.on)return;for(const v of S.values())v.old=null;dress(true)};A.hqUn=()=>{if(HQ.on)dress(false)};
export function set(on){on=!!on&&HQ.ok;if(on===HQ.on)return false;if(on)dress(true);HQ.on=on;if(!on)dress(false);for(const n of SI.keys())swap(n,on);for(const m of vmats){if(on)m.defines.HQT='';else delete m.defines.HQT;m.needsUpdate=true}return true}
