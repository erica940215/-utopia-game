// 素材載入：把打包好的模型、角色、動作、材質還原成 three.js 物件
import * as T from '../vendor/three.js';
import './detail.js';
import {classify} from './matcls.js';
export const A={lite:false,get vk(){return(this.lite?1:0)+(this.hdOn?.()?2:0)},geo:{},size:{},tex:{},clips:{},chars:null,mats:{},leafOf:{}};
const TEX=['floor','grass','ground','paving','plaster','wood','carpet','asphalt','concrete','tile','tile2','tilew','siding','brick','corr'];
const LEAF=['Leaf_Pine_C','Leaves_NormalTree_C','Leaves_TwistedTree_C'];
export const U={night:{value:0},time:{value:0},wind:{value:.6}};

function b64(s){const b=atob(s),n=b.length,u=new Uint8Array(n);for(let i=0;i<n;i++)u[i]=b.charCodeAt(i);return u.buffer}
async function grab(url,cb){const r=await fetch(url);if(!r.ok)throw Error(url+' '+r.status);if(!r.body?.getReader)return r.json();const rd=r.body.getReader();const ch=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;ch.push(value);n+=value.length;cb(n)}return JSON.parse(await new Blob(ch).text())}

function geo(buf,m){const g=new T.BufferGeometry(),n=m.n;const P=new Uint16Array(buf,m.p,n*3),F=new Float32Array(n*3),k=m.s/65535;for(let i=0;i<n*3;i++)F[i]=P[i]*k+m.min[i%3];
 g.setAttribute('position',new T.BufferAttribute(F,3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(buf,m.nn,n*3).slice(),3,true));
 g.setAttribute('acol',new T.BufferAttribute(new Uint8Array(buf,m.c,n*4).slice(),4,true));g.setAttribute('mr',new T.BufferAttribute(new Uint8Array(buf,m.r,n*2).slice(),2,true));
 g.setIndex(new T.BufferAttribute(new Uint16Array(buf,m.i,m.ni).slice(),1));
 if(m.c2!=null){const h=new T.BufferGeometry();for(const k in g.attributes)h.setAttribute(k,g.attributes[k]);h.setIndex(g.index);h.setAttribute('acol',new T.BufferAttribute(new Uint8Array(buf,m.c2,n*4).slice(),4,true));g.userData.alt=h}
 if(m.uv!=null)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(buf,m.uv,n*2).slice(),2));
 if(m.j!=null){g.setAttribute('skinIndex',new T.BufferAttribute(new Uint8Array(buf,m.j,n*4).slice(),4));g.setAttribute('skinWeight',new T.BufferAttribute(new Uint8Array(buf,m.w,n*4).slice(),4,true));if(g.userData.alt){g.userData.alt.setAttribute('skinIndex',g.attributes.skinIndex);g.userData.alt.setAttribute('skinWeight',g.attributes.skinWeight)}}
 return g}

// 頂點色材質：一種材質畫完所有道具，省下大量繪製次數
// 原版和簡化版兩套都留著，畫質設定決定用哪一套
function pack(g,ix){const M=new Map(),I=new Uint16Array(ix.length);for(let i=0;i<ix.length;i++){let v=M.get(ix[i]);if(v===undefined)M.set(ix[i],v=M.size);I[i]=v}const keep=[...M.keys()],sh=new Map();const cv=g=>{const h=new T.BufferGeometry();for(const k in g.attributes){const a=g.attributes[k];let b=sh.get(a);if(!b){const n=a.itemSize,s=a.array,d=new s.constructor(keep.length*n);keep.forEach((v,i)=>{for(let q=0;q<n;q++)d[i*n+q]=s[v*n+q]});b=new T.BufferAttribute(d,n,a.normalized);sh.set(a,b)}h.setAttribute(k,b)}h.setIndex(h_i);return h},h_i=new T.BufferAttribute(I,1);const h=cv(g);if(g.userData.alt)h.userData.alt=cv(g.userData.alt);return h}
const both=[];export const snap=g=>({a:{...g.attributes},i:g.index,t:g.userData.alt?snap(g.userData.alt):null});
export const wear=(g,v)=>{for(const k in v.a)g.setAttribute(k,v.a[k]);g.setIndex(v.i);g.boundingBox=null;g.computeBoundingSphere();if(v.t)wear(g.userData.alt,v.t)};
const dress=(b,lite)=>{if(lite&&!b.lo)b.lo=snap(pack(b.g,b.ix));b.g.userData.vs=[b.hi,b.lo].filter(Boolean);wear(b.g,lite?b.lo:b.hi)};
const fit=(g,buf,m)=>{if(m.i2==null)return g;const b={g,hi:snap(g),lo:null,ix:new Uint16Array(buf,m.i2,m.n2)};both.push(b);if(A.lite)dress(b,true);return g};
// 直接改模型本體時，原版和簡化版要一起改，不然切換畫質後會變回原樣
// 改模型顏色，原版和簡化版一起改
export function tone(k,r,g_,b_){const g=A.geo[k];if(!g)return;const S=new Set();for(const v of[g.attributes,...both.filter(b=>b.g===g).flatMap(b=>[b.hi,b.lo].filter(Boolean).map(q=>q.a))]){const a=v.acol;if(!a||S.has(a))continue;S.add(a);const d=a.array;for(let i=0;i<d.length;i+=4){d[i]*=r;d[i+1]*=g_;d[i+2]*=b_}a.needsUpdate=true}}
export function bake(k,M){const g=A.geo[k];if(!g)return;const N=new T.Matrix3().getNormalMatrix(M),S=new Set();for(const v of[{a:g.attributes},...both.filter(b=>b.g===g).flatMap(b=>[b.hi,b.lo].filter(Boolean))])for(const[n,f]of[['position',a=>a.applyMatrix4(M)],['normal',a=>a.applyNormalMatrix(N)]]){const a=v.a[n];if(a&&!S.has(a)){S.add(a);f(a);a.needsUpdate=true}}g.computeBoundingBox();g.computeBoundingSphere();const b=g.boundingBox;A.size[k]=[b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z]}
export function models(lite){if(A.lite===lite)return false;A.hqUn?.();A.lite=lite;for(const b of both)dress(b,lite);A.hqRe?.();return true}
// 寫實家具的貼圖陣列（hq.js 讀好之後放進來）；沒開的時候著色器裡完全沒有這一段
const one=()=>{const t=new T.DataArrayTexture(new Uint8Array([128,128,190,255]),1,1,1);t.needsUpdate=true;t.clone=()=>t;return t};
export const HQU={uHA:{value:one()},uHN:{value:one()},uHB:{value:one()},uHM:{value:one()}},vmats=new Set();

const HQF=`
#ifdef HQT
 hq=vTq.z>.5;hN=vec4(.5,.5,.7,1.);hM=0.;{vec2 ga=dFdx(vTq.xy)+vec2(1e-5,0.),gb=dFdy(vTq.xy)+vec2(0.,1e-5);/* 純色的地方變化量是零，有些顯示卡會取錯層 */if(hq){float L=floor(vTq.z-.5);vec4 a;if(L<499.5){a=textureGrad(uHA,vec3(vTq.xy,L),ga,gb);hN=textureGrad(uHN,vec3(vTq.xy,L),ga,gb);}else{L-=500.;a=textureGrad(uHB,vec3(vTq.xy,L),ga,gb);hN=textureGrad(uHM,vec3(vTq.xy,L),ga,gb);}if(a.a<.35)discard;hM=clamp(2.-a.a*2.,0.,1.);
#ifdef HQG
 if(a.a<.55)discard;hM=0.;diffuseColor.rgb=vec3(1.);
#endif
 diffuseColor.rgb*=pow(max(a.rgb,vec3(.004)),vec3(2.2))*mix(vec3(1.),vCol.rgb,hN.a);
#ifdef VDET
 if(vTq.w>.5){/* 燒過、生鏽的報廢車 */vec3 q=vPo;float r=nz(q.zy*31.+q.x*7.)*.45+nz(q.zx*83.+q.y*19.)*.35+nz(q.xy*190.+q.z*41.)*.2;diffuseColor.rgb=mix(diffuseColor.rgb*.16+.006,mix(vec3(.05,.018,.008),vec3(.24,.085,.032),smoothstep(.35,.7,r)),smoothstep(.3,.52,r));hN.z=mix(hN.z,.92,smoothstep(.3,.5,r)*.8+.2);hM*=.2;}
#endif
 }}
if(!hq)
#endif
`,HQN=`
#ifdef HQT
#ifdef HQG
if(hq)normal=normalize(vNormal);/* 草的卡片兩面都朝上受光 */
else
#endif
{vec3 pa=dFdx(-vViewPosition)*100.,pb=dFdy(-vViewPosition)*100.;vec2 ua=dFdx(vTq.xy),ub=dFdy(vTq.xy);if(hq){vec3 q2=cross(pb,normal),q1=cross(normal,pa),tT=q2*ua.x+q1*ub.x,tB=q2*ua.y+q1*ub.y;float m=max(dot(tT,tT),dot(tB,tB));vec2 d=hN.xy*2.-1.;if(m>1e-20&&dot(ua,ua)+dot(ub,ub)>1e-11){/* 純色的地方貼圖座標不動，沒有方向可以算 */float iv=inversesqrt(m);vec3 r=tT*iv*d.x-tB*iv*d.y+normal*sqrt(max(.05,1.-dot(d,d)));normal=normalize(r);}}}
#endif
`;
export function vmat(o={}){const {glow=1,flash=null,sway=0,hqg=0,...rest}=o;const m=new T.MeshStandardMaterial({roughness:1,metalness:1,envMapIntensity:.7,...rest});if(hqg){m.defines.HQG='';vmats.add(m);if(A.hqOn?.())m.defines.HQT=''}if(!sway){m.defines.VDET='';if(glow==.6)m.defines.VCHAR='';else{vmats.add(m);if(A.hqOn?.())m.defines.HQT=''}}const fl=flash||{value:0};m.userData.flash=fl;
 m.onBeforeCompile=s=>{s.uniforms.uNight=U.night;s.uniforms.uFlash=fl;s.uniforms.uTime=U.time;Object.assign(s.uniforms,HQU);/* 一定要放：切換畫質時 three 會直接拿舊的著色器來用，不會再進來這裡 */
  s.vertexShader='attribute vec4 acol;attribute vec2 mr;varying vec4 vCol;varying vec2 vMR;uniform float uTime;\n#ifdef HQT\nattribute vec4 tq;varying vec4 vTq;\n#endif\n#ifdef VDET\nvarying vec3 vPo,vNo;\n#endif\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvCol=vec4(pow(acol.rgb,vec3(2.2)),acol.a);vMR=mr;\n#ifdef HQT\nvTq=vec4(tq.xy/65535.*(tq.w>1.5?tq.w-1.:1.),tq.z,tq.w>.5&&tq.w<1.5?1.:0.);\n#endif\n#ifdef VDET\n{mat4 dm=modelMatrix;\n#ifdef USE_INSTANCING\ndm=dm*instanceMatrix;\n#endif\nvPo=position*vec3(length(dm[0].xyz),length(dm[1].xyz),length(dm[2].xyz));}vNo=normal;\n#endif\n'+(sway?`{vec4 wp=modelMatrix*vec4(position,1.);\n#ifdef USE_INSTANCING\nwp=modelMatrix*instanceMatrix*vec4(position,1.);\n#endif\nfloat k=position.y*${sway.toFixed(2)};transformed.x+=sin(uTime*1.7+wp.x*.6+wp.z*.4)*k;transformed.z+=cos(uTime*1.3+wp.z*.7)*k*.6;}`:''));
  s.fragmentShader='#ifdef HQT\nvarying vec4 vTq;uniform mediump sampler2DArray uHA,uHN,uHB,uHM;bool hq;vec4 hN;float hM;\n#endif\n#ifdef VDET\nvarying vec3 vPo,vNo;\n#endif\nvarying vec4 vCol;varying vec2 vMR;uniform float uNight;uniform vec3 uFlashC;uniform float uFlash;\n'.replace('uniform vec3 uFlashC;','')+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+HQF+'diffuseColor.rgb*=vCol.rgb;').replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(vMR.x,.25,1.);\n#ifdef HQT\nif(hq)roughnessFactor=clamp(hN.z,.09,1.);\n#endif\n').replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+HQN).replace('#include <metalnessmap_fragment>',`float metalnessFactor=vMR.y<.061?(abs(vMR.y*255.-5.)<.5?.82:0.):vMR.y*${glow==.6?'.12':'.75'};${glow==.6?'diffuseColor.rgb*=.86;':'if(vMR.y<.061&&vMR.y>.002)diffuseColor.rgb*=.8;'}
#ifdef HQT
if(hq)metalnessFactor=hM*.85;
#endif
`).replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=vCol.rgb*vCol.a*(.15+uNight*${(2.2*glow).toFixed(1)})+vec3(1.,.25,.15)*uFlash;`)};
 m.customProgramCacheKey=()=>'v'+glow+sway+hqg;return m}
// 槍的塗裝：顏色照模型的位置算出花紋，不用貼圖。全部共用一支著色器
export const PAINT={blk:[0,'#1b1d1f','#33373a','#0f1011'],des:[1,'#b99a66','#8a6a3e','#d8c69c'],jun:[1,'#4d5b34','#262c1a','#75683f'],snw:[1,'#e6eaec','#a8b2b8','#7d8a92'],red:[0,'#9c2119','#5a100c','#c8453a'],gld:[4,'#d8a838','#a87a1c','#fff0b0'],neo:[3,'#22d3c8','#e0389a','#6a3ae0'],tig:[2,'#d87a1c','#1c1512','#f2c27a'],pnk:[1,'#e88aae','#fbe3ea','#c85a86'],skl:[1,'#e6e0cc','#1c1e20','#9a917c']};
export function paintMat(k){const n='pt_'+k;if(A.mats[n])return A.mats[n];const p=PAINT[k]||PAINT.blk,m=vmat(),o=m.onBeforeCompile,u={uPm:{value:p[0]},uPa:{value:new T.Color(p[1])},uPb:{value:new T.Color(p[2])},uPc:{value:new T.Color(p[3])}};
 m.onBeforeCompile=s=>{o(s);Object.assign(s.uniforms,u);s.vertexShader='varying vec3 vPq;\n'+s.vertexShader.replace('vMR=mr;','vMR=mr;vPq=position;');
  s.fragmentShader=`varying vec3 vPq;uniform float uPm;uniform vec3 uPa,uPb,uPc;
float pq(vec3 p){return sin(p.x*1.7+sin(p.y*2.3+p.z)*1.4)+sin(p.y*2.9+sin(p.x*1.9-p.z*1.3)*1.6)+sin(p.z*2.1+p.x*1.1);}
`+s.fragmentShader.replace('if(!hq)\n#endif\ndiffuseColor.rgb*=vCol.rgb;','#endif\ndiffuseColor.rgb*=vCol.rgb;').replace('diffuseColor.rgb*=vCol.rgb;',`{float lu=dot(vCol.rgb,vec3(.3,.6,.1));
#ifdef HQT
 if(hq){lu=clamp(dot(diffuseColor.rgb,vec3(.3,.6,.1))*2.4,.0,.6);diffuseColor.rgb=vec3(1.);}
#endif
 float lq_=lu,sh=.5+sqrt(lu)*1.15;vec3 q=vPq*34.,c=uPa;
 if(uPm>3.5)c=mix(uPa,uPc,smoothstep(.4,2.2,pq(q*.4)));else if(uPm>2.5)c=mix(mix(uPa,uPc,smoothstep(-.25,.15,vPq.x)),uPb,smoothstep(.05,.45,vPq.x));else if(uPm>1.5)c=mix(uPa,uPb,step(.25,sin(q.x*2.3+sin(q.y*1.6+q.x*.5)*1.7+q.z*.6)));else if(uPm>.5){float a=pq(q*.52),b=pq(q*.61+7.3);c=mix(uPa,uPb,step(.55,a));c=mix(c,uPc,step(1.05,b));}else c=mix(uPa,uPb,step(1.3,pq(q*.3)));
 diffuseColor.rgb*=mix(c*sh,vCol.rgb,step(.02,vCol.a));}`).replace(/float metalnessFactor=[^;]+;/,uM())};function uM(){return'float metalnessFactor=uPm>3.5?.92:vMR.y*.3;'}
 m.customProgramCacheKey=()=>'paint';return A.mats[n]=m}
function leafMat(t){const m=new T.MeshStandardMaterial({map:t,alphaTest:.45,side:T.DoubleSide,roughness:.95,metalness:0,envMapIntensity:.5});vmats.add(m);m.onBeforeCompile=s=>{s.uniforms.uTime=U.time;s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>','#ifdef HQT\nnormal=normalize(vNormal);\n#endif\n#include <normal_fragment_maps>');s.vertexShader='uniform float uTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 {float k=clamp(position.y*.02,0.,.14);transformed.x+=sin(uTime*1.1+position.y*.8+position.z)*k;transformed.z+=cos(uTime*.9+position.x)*k;}`)};m.customProgramCacheKey=()=>'leaf';return m}
export function surf(name,o={}){const key=name+JSON.stringify(o);if(A.mats[key])return A.mats[key];const{ns,wet,od,...po}=o;const m=new T.MeshStandardMaterial({map:A.tex[name],normalMap:A.tex[name+'_n'],roughness:.92,metalness:0,envMapIntensity:.6,...po});if(wet!=null)m.defines.OUTW=wet;m.defines.SDET='';if(od||wet!=null)m.defines.SOUT='';if(o.ns)m.normalScale.set(o.ns,o.ns);return A.mats[key]=m}

export async function load(cb){
 const est={c2:6.1e6,chars:3.11e6,props:8.16e6,p2:1.4e6,p3:1.6e6,lv:2.3e5,dg:5e5,bs:6e5},got={c2:0,chars:0,props:0,p2:0,p3:0,lv:0,dg:0,bs:0,tex:0};const total=est.c2+est.chars+est.props+est.p2+est.p3+est.lv+est.dg+est.bs+1.5e6;const rep=()=>cb(Math.min(1,(got.c2+got.chars+got.props+got.p2+got.p3+got.lv+got.dg+got.bs+got.tex)/total));
 const tl=new T.TextureLoader();const T1=(n,srgb,rep_=true)=>fetch('assets/tex/'+n+'.webp').then(r=>{if(!r.ok)throw Error(n);return r.blob()}).then(b=>tl.loadAsync(URL.createObjectURL(b))).then(t=>{if(rep_)t.wrapS=t.wrapT=T.RepeatWrapping;if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;A.tex[n]=t;got.tex+=4e4;rep()});
 const job=[...TEX.flatMap(n=>[T1(n,true),T1(n+'_n',false)]),T1('dirt',true),T1('smoke',true,false),...LEAF.map(n=>T1(n,true).then(()=>{A.tex[n].flipY=false;A.tex[n].needsUpdate=true}))];
 const [C,P,P2,P3,LV,DG,BS,C2]=await Promise.all([grab('assets/chars.json',n=>{got.chars=n;rep()}),grab('assets/props.json',n=>{got.props=n;rep()}),grab('assets/props2.json',n=>{got.p2=n;rep()}),grab('assets/props3.json',n=>{got.p3=n;rep()}),grab('assets/live.json',n=>{got.lv=n;rep()}),grab('assets/dogs.json',n=>{got.dg=n;rep()}),grab('assets/beasts.json',n=>{got.bs=n;rep()}),grab('assets/chars2.json',n=>{got.c2=n;rep()}),...job]);
 for(const Q of[P,P2,P3]){const pb=b64(Q.data);for(const k in Q.meta){const m=Q.meta[k],g=geo(pb,m);classify(k,g);/* 要在換成簡化版之前先切，不然頂點對不上，貨架上的東西會整個消失 */if(m.i3!=null)A.geo[k+'~']=pack(g,new Uint16Array(pb,m.i3,m.n3));A.geo[k]=fit(g,pb,m);A.size[k]=m.sz}}A.leafOf={...P.leaf,bush:P.leaf.tree1};
 const cb_=b64(C.data);const nm=s=>s.replace('.','');A.chars={geo:{},joints:C.joints,arm:new T.Matrix4().fromArray(C.arm),fingers:C.fingers};for(const k in C.meta)A.chars.geo[k]=fit(geo(cb_,C.meta[k]),cb_,C.meta[k]);{const b=b64(C2.data);for(const k in C2.meta)A.chars.geo[k]=fit(geo(b,C2.meta[k]),b,C2.meta[k])}
 /* 寫實人物靠這個標籤知道是誰 */for(const k in A.chars.geo){const g=A.chars.geo[k],z=/^z/.test(k)?1:0;g.userData.hd={o:k,z};if(g.userData.alt)g.userData.alt.userData.hd={o:k,z:0}}
 // 農場動物：牛、豬、羊；還有狗
 A.live={};for(const LV_ of[LV,DG,BS]){const LV=LV_,lb=b64(LV.data),nm=s=>s.replace('.','');for(const k in LV.kinds){const K=LV.kinds[k];A.geo[k]=geo(lb,LV.meta[k]);A.size[k]=LV.meta[k].sz;const an={};for(const n in K.an){const a=K.an[n],J=K.j.length,Q=new Int16Array(lb,a.q,a.n*J*4),PJ=a.mv?a.mv.length:J,P=new Float32Array(lb,a.p,a.n*PJ*3),ts=Float32Array.from({length:a.n},(_,i)=>a.d*i/(a.n-1)),tr=[];K.j.forEach((j,ji)=>{const v=new Float32Array(a.n*4),w=new Float32Array(a.n*3);let mv=0;const pj=a.mv?a.mv.indexOf(ji):ji;for(let f=0;f<a.n;f++){for(let e=0;e<4;e++)v[f*4+e]=Q[(f*J+ji)*4+e]/32767;if(pj>=0)for(let e=0;e<3;e++){w[f*3+e]=P[(f*PJ+pj)*3+e];mv=Math.max(mv,Math.abs(w[f*3+e]-j.t[e]))}}tr.push(new T.QuaternionKeyframeTrack(nm(j.n)+'.quaternion',ts,v));if(mv>1e-3)tr.push(new T.VectorKeyframeTrack(nm(j.n)+'.position',ts,w))});an[n]=new T.AnimationClip(n,a.d,tr)}A.live[k]={k:K.k,j:K.j,an,inv:K.j.map(j=>new T.Matrix4().fromArray(j.ib))}}}
 const low=/^(Hips|UpperLeg|LowerLeg|Foot)/;
 for(const k in C.clips){const c=C.clips[k],nb=C.bones.length;const q=new Int16Array(cb_,c.q,c.n*nb*4),h=new Float32Array(cb_,c.h,c.n*3);const ts=Float32Array.from({length:c.n},(_,i)=>c.d*i/(c.n-1));const tr=[];C.bones.forEach((b,bi)=>{const v=new Float32Array(c.n*4);for(let f=0;f<c.n;f++)for(let j=0;j<4;j++)v[f*4+j]=q[(f*nb+bi)*4+j]/32767;tr.push(new T.QuaternionKeyframeTrack(nm(b)+'.quaternion',ts,v))});tr.push(new T.VectorKeyframeTrack('Hips.position',ts,h));
  A.clips[k]=new T.AnimationClip(k,c.d,tr);A.clips[k+'|up']=new T.AnimationClip(k+'|up',c.d,tr.filter(t=>!low.test(t.name)));A.clips[k+'|lo']=new T.AnimationClip(k+'|lo',c.d,tr.filter(t=>low.test(t.name)))}
 for(const e of['','_n']){const t=A.tex['roof'+e]=new T.Texture(A.tex['corr'+e].image);t.wrapS=t.wrapT=T.RepeatWrapping;if(!e)t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.needsUpdate=true}A.mats.prop=vmat();A.mats.char=vmat({glow:.6});A.mats.grass=vmat({hqg:1,sway:.22,side:T.DoubleSide,color:0x9db76a});A.mats.crop=vmat({sway:.08,side:T.DoubleSide});for(const n of LEAF)A.mats['leaf_'+n]=leafMat(A.tex[n]);
 A.boneInv=C.joints.map(j=>new T.Matrix4().fromArray(j.ib))}

// 一隻四腳動物。act：idle 站著、walk 走路；eat 0–1 低頭吃草
export function beast(kind,skin){const K=A.live[kind],bones=K.j.map(j=>{const b=new T.Bone();b.name=j.n.replace('.','');b.position.fromArray(j.t);b.quaternion.fromArray(j.q);return b});K.j.forEach((j,i)=>{if(j.p>=0)bones[j.p].add(bones[i])});const root=new T.Group(),arm=new T.Group();arm.scale.setScalar(K.k);arm.add(bones[0]);root.add(arm);const g=A.geo[kind],mesh=new T.SkinnedMesh(skin&&g.userData.alt||g,A.mats.prop);mesh.bind(new T.Skeleton(bones,K.inv),new T.Matrix4());mesh.castShadow=true;mesh.receiveShadow=true;mesh.boundingSphere=new T.Sphere(new T.Vector3(0,A.size[kind][1]*K.k*.5,0),A.size[kind][2]*K.k*.75);root.add(mesh);
 const B={};for(const b of bones)B[b.name]=b;const mx=new T.AnimationMixer(root),ac={};for(const n in K.an){ac[n]=mx.clipAction(K.an[n]);ac[n].play();ac[n].setEffectiveWeight(n=='idle'?1:0)}ac.idle.time=Math.random()*5;let w=0;const X_=new T.Vector3(1,0,0),q=new T.Quaternion(),E={cow:[.85,1.05,.1],sheep:[.8,1.05,-.1],pig:[.32,.36,0]}[kind],nb=[[B.Shoulders,E[0]],[B.Neck,E[1]],[B.Head,E[2]]].map(([b,k])=>[b,k,b.quaternion.clone()]);/* 混合器沒變化就不會重寫骨頭，所以每次先放回原位再低頭 */
 return{root,B,update(dt,act,ts,eat){w+=((act=='walk'?1:0)-w)*Math.min(1,dt*6);ac.walk.setEffectiveWeight(w);ac.idle.setEffectiveWeight(1-w);ac.walk.timeScale=ts||1;for(const[b,,o]of nb)b.quaternion.copy(o);mx.update(dt);for(const[b,k,o]of nb){o.copy(b.quaternion);if(eat>.01)b.quaternion.premultiply(q.setFromAxisAngle(X_,eat*k))}}}}
// 動作比較多的動物（馬、驢子、羊駝、鹿、狐狸）。和 beast 用法一樣，多了 run 跑、die 倒下
export function animal(kind,skin){const K=A.live[kind],bs=K.j.map(j=>{const b=new T.Bone();b.name=j.n.replace('.','');b.position.fromArray(j.t);b.quaternion.fromArray(j.q);return b}),root=new T.Group(),arm=new T.Group();arm.scale.setScalar(K.k);K.j.forEach((j,i)=>(j.p>=0?bs[j.p]:arm).add(bs[i]));root.add(arm);const g=A.geo[kind],mesh=new T.SkinnedMesh(skin&&g.userData.alt||g,A.mats.prop);mesh.bind(new T.Skeleton(bs,K.inv),new T.Matrix4());mesh.castShadow=mesh.receiveShadow=true;mesh.boundingSphere=new T.Sphere(new T.Vector3(0,A.size[kind][1]*K.k*.5,0),A.size[kind][1]*K.k*1.1);root.add(mesh);
 const Bn={};for(const b of bs)Bn[b.name]=b;const mx=new T.AnimationMixer(root),ac={},w={};for(const n in K.an){const a=ac[n]=mx.clipAction(K.an[n]);w[n]=n=='idle'?1:0;if(n=='die'){a.setLoop(T.LoopOnce);a.clampWhenFinished=true}a.play();a.setEffectiveWeight(w[n])}if(ac.die)ac.die.paused=true;ac.idle.time=Math.random()*3;ac.eat.time=Math.random()*4;let dead=0;
 return{root,B:Bn,mesh,k:K.k,die(){if(dead||!ac.die)return;dead=1;ac.die.reset().play()},update(dt,act,ts,eat){const on=dead?'die':act!='idle'?act:eat>.35?'eat':'idle';for(const n in ac){const t=n==on?1:0;w[n]+=(t-w[n])*Math.min(1,dt*(n=='die'?14:7));if(w[n]<.004)w[n]=0;ac[n].setEffectiveWeight(w[n]);ac[n].enabled=w[n]>0||n=='die'&&!!dead}if(ac.walk)ac.walk.timeScale=ts||1;if(ac.run)ac.run.timeScale=ts||1;mx.update(dt)}}}
export function prop(name){const m=new T.Mesh(A.geo[name],A.mats.prop);m.castShadow=m.receiveShadow=true;return m}
// 殭屍專用的快速骨架：四十九根骨頭裡有二十八根是手指，殭屍的手指從來不動，
// 直接黏在手掌上算；其他二十一根用最少的乘法一次算完，不必一層一層走下去
let FB=null;const fbk=()=>{if(FB)return FB;const J=A.chars.joints,F=A.chars.fingers.z,nm=s=>s.replace('.',''),n=J.length,fg=new Set(Object.keys(F).map(nm)),q=new T.Quaternion(),one=new T.Vector3(1,1,1),p=new T.Vector3();const body=[],fin=[],par=new Int16Array(n),ib=new Float32Array(n*12),C=new Float32Array(n*12);
 const put=(a,i,m)=>{const e=m.elements;a.set([e[0],e[1],e[2],e[4],e[5],e[6],e[8],e[9],e[10],e[12],e[13],e[14]],i*12)};const fq={};for(const k in F)fq[nm(k)]=F[k];
 J.forEach((j,i)=>{par[i]=j.p;if(j.p>=i)throw Error('骨架順序');put(ib,i,A.boneInv[i]);if(!fg.has(nm(j.n))){body.push(i);return}let m=new T.Matrix4(),h=i;while(fg.has(nm(J[h].n))){m.premultiply(new T.Matrix4().compose(p.fromArray(J[h].t),q.fromArray(fq[nm(J[h].n)]),one));h=J[h].p}par[i]=h;put(C,i,m.multiply(A.boneInv[i]));fin.push(i)});
 return FB={n,body:Int16Array.from(body),fin:Int16Array.from(fin),par,ib,C,W:new Float32Array(n*12)}};
// out(16) = a(12) × b(12)
const mul=(a,i,b,j,o,k)=>{const a0=a[i],a1=a[i+1],a2=a[i+2],a3=a[i+3],a4=a[i+4],a5=a[i+5],a6=a[i+6],a7=a[i+7],a8=a[i+8];for(let c=0;c<4;c++){const x=b[j],y=b[j+1],z=b[j+2];o[k]=a0*x+a3*y+a6*z;o[k+1]=a1*x+a4*y+a7*z;o[k+2]=a2*x+a5*y+a8*z;j+=3;k+=4}o[k-4]+=a[i+9];o[k-3]+=a[i+10];o[k-2]+=a[i+11]};
const BM=new T.Matrix4();function fastBones(root,arm,mesh,bones,sk){const f=fbk(),W=f.W,M=sk.boneMatrices,be=BM.multiplyMatrices(root.matrixWorld,arm.matrix).elements;
 for(let u=0;u<f.body.length;u++){const i=f.body[u],b=bones[i],q=b.quaternion,p=b.position,e=b.matrixWorld.elements,x=q.x,y=q.y,z=q.z,w=q.w,x2=x+x,y2=y+y,z2=z+z,xx=x*x2,xy=x*y2,xz=x*z2,yy=y*y2,yz=y*z2,zz=z*z2,wx=w*x2,wy=w*y2,wz=w*z2;
  const r0=1-yy-zz,r1=xy+wz,r2=xz-wy,r3=xy-wz,r4=1-xx-zz,r5=yz+wx,r6=xz+wy,r7=yz-wx,r8=1-xx-yy;let a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,a10,a11;const pa=f.par[i];
  if(pa<0){a0=be[0];a1=be[1];a2=be[2];a3=be[4];a4=be[5];a5=be[6];a6=be[8];a7=be[9];a8=be[10];a9=be[12];a10=be[13];a11=be[14]}else{const k=pa*12;a0=W[k];a1=W[k+1];a2=W[k+2];a3=W[k+3];a4=W[k+4];a5=W[k+5];a6=W[k+6];a7=W[k+7];a8=W[k+8];a9=W[k+9];a10=W[k+10];a11=W[k+11]}
  const k=i*12;e[0]=W[k]=a0*r0+a3*r1+a6*r2;e[1]=W[k+1]=a1*r0+a4*r1+a7*r2;e[2]=W[k+2]=a2*r0+a5*r1+a8*r2;e[4]=W[k+3]=a0*r3+a3*r4+a6*r5;e[5]=W[k+4]=a1*r3+a4*r4+a7*r5;e[6]=W[k+5]=a2*r3+a5*r4+a8*r5;e[8]=W[k+6]=a0*r6+a3*r7+a6*r8;e[9]=W[k+7]=a1*r6+a4*r7+a7*r8;e[10]=W[k+8]=a2*r6+a5*r7+a8*r8;e[12]=W[k+9]=a0*p.x+a3*p.y+a6*p.z+a9;e[13]=W[k+10]=a1*p.x+a4*p.y+a7*p.z+a10;e[14]=W[k+11]=a2*p.x+a5*p.y+a8*p.z+a11;mul(W,k,f.ib,k,M,i*16)}
 for(let u=0;u<f.fin.length;u++){const i=f.fin[u];mul(W,f.par[i]*12,f.C,i*12,M,i*16)}}
export function character(name,mat){const J=A.chars.joints,nm=s=>s.replace('.','');const bones=J.map(j=>{const b=new T.Bone();b.name=nm(j.n);b.position.fromArray(j.t);b.quaternion.fromArray(j.q);return b});J.forEach((j,i)=>{if(j.p>=0)bones[j.p].add(bones[i])});
 const root=new T.Group(),arm=new T.Group();A.chars.arm.decompose(arm.position,arm.quaternion,arm.scale);arm.add(bones[0]);root.add(arm);
 const sk=new T.Skeleton(bones,A.boneInv);const mesh=new T.SkinnedMesh(A.chars.geo[name],mat||A.mats.char);mesh.bind(sk,new T.Matrix4());mesh.castShadow=true;mesh.receiveShadow=true;mesh.frustumCulled=false;root.add(mesh);const su=sk.update,mw=mesh;root.still=0;
 /* still：骨頭沒動，只有整個人移動。著色器裡的「骨頭→身體」沿用上一次的，身體換成新的位置，結果和全部重算一樣 */
 root.updateMatrixWorld=function(f){if(!this.visible)return;const st=this.still;if(st===4)return;if(st===2){this.updateMatrix();this.matrixWorld.copy(this.matrix);mw.matrixWorld.multiplyMatrices(this.matrixWorld,mw.matrix);return}if(st===1)this.still=3;/* 殭屍身上沒掛東西的時候走快速的 */if(this.fast&&sk.boneTexture&&sk.boneInverses===A.boneInv){if(this.matrixAutoUpdate)this.updateMatrix();this.matrixWorld.copy(this.matrix);mw.matrixWorld.multiplyMatrices(this.matrixWorld,mw.matrix);mw.bindMatrixInverse.copy(mw.matrixWorld).invert();fastBones(this,arm,mw,bones,sk);sk.boneTexture.needsUpdate=true;this.dn=1;return}this.dn=0;T.Object3D.prototype.updateMatrixWorld.call(this,f)};sk.update=function(){if(root.still!==2&&!root.dn)su.call(this)};
 const B={};bones.forEach(b=>B[b.name]=b);const pose=k=>{for(const n in A.chars.fingers[k])B[nm(n)].quaternion.fromArray(A.chars.fingers[k][n])};pose('rest');
 const mixer=new T.AnimationMixer(root),acts={};
 const act=n=>acts[n]||(acts[n]=mixer.clipAction(A.clips[n]));
 for(const s of['L','R'])for(const n of['Wr','Pa']){const w=B[n+s]=new T.Object3D();w.position.copy(B['Hand'+s].position);B['LowerArm'+s].add(w)}
 const K={root,mesh,B,mixer,act,pose,arm,bones};A.hook?.(K);return K}

// 靜態場景合批：同材質的東西併成一個 mesh
// 材質方塊、地板直接寫進陣列，不再一塊一塊建立幾何再合併
const BP=new Float32Array(72),BN=new Int8Array(72),QI=[0,2,1,2,3,1];{const F=[[2,1,0,-1,-1,1],[2,1,0,1,-1,-1],[0,2,1,1,1,1],[0,2,1,1,-1,-1],[0,1,2,1,-1,1],[0,1,2,-1,-1,-1]];let k=0;for(const[u,v,w,a,b,d]of F)for(let y=0;y<2;y++)for(let x=0;x<2;x++){BP[k+u]=(x-.5)*a;BP[k+v]=(y-.5)*b;BP[k+w]=.5*d;BN[k+w]=127*d;k+=3}}
export class Batch{constructor(){this.p=[];this.s=new Map()}
 mat(m){let L=this.s.get(m);if(!L)this.s.set(m,L=[]);return L}
 add(name,x,y,z,ry=0,s=1,tint=null,rx=0,rz=0){this.p.push([name,x,y,z,ry,s,tint,rx,rz]);return this}
 // 貼圖方塊，uv 以公尺計；mat 是 surf() 的回傳
 box(mat,w,h,d,x,y,z,ry=0,uv=2,rx=0,rz=0){this.mat(mat).push([1,w,h,d,x,y,z,ry,uv,rx,rz]);return this}
 plane(mat,w,d,x,y,z,uv=3,ry=0){this.mat(mat).push([0,w,0,d,x,y,z,ry,uv,0,0]);return this}
 build(cell=20){const j=this.job(cell);let r;while(!(r=j.next()).done);return r.value}
 // 可以分好幾格慢慢做完：每處理一段就 yield 一次
 *job(cell=20){const G=new T.Group(),by=new Map();for(const it of this.p){const k=Math.round(it[1]/cell)*4096+Math.round(it[3]/cell);let L=by.get(k);if(!L)by.set(k,L=[]);L.push(it)}
  for(const L of by.values()){let n=0,ni=0;for(const it of L){const g=A.geo[it[0]];n+=g.attributes.position.count;ni+=g.index.count}const P=new Float32Array(n*3),N=new Int8Array(n*3),C=new Uint8Array(n*4),R=new Uint8Array(n*2),Q=L.some(it=>A.geo[it[0]].attributes.tq)?new Uint16Array(n*4):null,I=n<65536?new Uint16Array(ni):new Uint32Array(ni);let o=0,oi=0,w=0;yield;
   for(const[name,x,y,z,ry,sc,t,rx,rz]of L){const g=A.geo[name],p=g.attributes.position.array,q=g.attributes.normal.array,c=g.attributes.position.count;let sx=sc,sy=sc,sz=sc;if(typeof sc!='number'){sx=sc[0];sy=sc[1];sz=sc[2]}
    let m0,m1,m2,m4,m5,m6,m8,m9,m10;const cy=Math.cos(ry),sn=Math.sin(ry);if(!rx&&!rz){m0=cy;m1=0;m2=-sn;m4=0;m5=1;m6=0;m8=sn;m9=0;m10=cy}else{const a=Math.cos(rx),b=Math.sin(rx),e=Math.cos(rz),f=Math.sin(rz),ae=a*e,af=a*f,be=b*e,bf=b*f;m0=cy*e;m4=-cy*f;m8=sn;m1=af+be*sn;m5=ae-bf*sn;m9=-b*cy;m2=bf-ae*sn;m6=be+af*sn;m10=a*cy}
    const un=sx===sy&&sy===sz,ix=1/sx,iy=1/sy,iz=1/sz;for(let i=0,k=o*3;i<c*3;i+=3,k+=3){const a=p[i]*sx,b=p[i+1]*sy,d=p[i+2]*sz;P[k]=m0*a+m4*b+m8*d+x;P[k+1]=m1*a+m5*b+m9*d+y;P[k+2]=m2*a+m6*b+m10*d+z;let u=q[i],v=q[i+1],r=q[i+2];if(!un){u*=ix;v*=iy;r*=iz;const l=127/(Math.sqrt(u*u+v*v+r*r)||1);u*=l;v*=l;r*=l}else if(sx<0){u=-u;v=-v;r=-r}N[k]=m0*u+m4*v+m8*r;N[k+1]=m1*u+m5*v+m9*r;N[k+2]=m2*u+m6*v+m10*r}
    const ca=g.attributes.acol.array;if(t){for(let i=0,k=o*4;i<c*4;i+=4,k+=4){C[k]=Math.min(255,ca[i]*t[0]);C[k+1]=Math.min(255,ca[i+1]*t[1]);C[k+2]=Math.min(255,ca[i+2]*t[2]);C[k+3]=ca[i+3]}}else C.set(ca,o*4);R.set(g.attributes.mr.array,o*2);if(Q&&g.attributes.tq)Q.set(g.attributes.tq.array,o*4);const xa=g.index.array;for(let i=0,l=xa.length;i<l;i++)I[oi+i]=xa[i]+o;o+=c;oi+=xa.length;if((w+=c)>2600){w=0;yield}}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3,true));g.setAttribute('acol',new T.BufferAttribute(C,4,true));g.setAttribute('mr',new T.BufferAttribute(R,2,true));if(Q)g.setAttribute('tq',new T.BufferAttribute(Q,4));g.setIndex(new T.BufferAttribute(I,1));sph(g,P);const m=new T.Mesh(g,A.mats.prop);m.castShadow=m.receiveShadow=true;m.matrixAutoUpdate=false;G.add(m);yield}
  let w=0;for(const[mt,L]of this.s){let n=0,ni=0;for(const e of L){n+=e[0]?24:4;ni+=e[0]?36:6}const P=new Float32Array(n*3),N=new Int8Array(n*3),V=new Float32Array(n*2),I=n<65536?new Uint16Array(ni):new Uint32Array(ni);let o=0,oi=0;
   for(const[k,bw,bh,bd,x,y,z,ry,uv,rx,rz]of L){const c=Math.cos(ry),s=Math.sin(ry);if(k){let m0=c,m1=0,m2=-s,m4=0,m5=1,m6=0,m8=s,m9=0,m10=c;if(rx||rz){const a=Math.cos(rx),b=Math.sin(rx),e=Math.cos(rz),f=Math.sin(rz),ae=a*e,af=a*f,be=b*e,bf=b*f;m0=c*e;m4=-c*f;m8=s;m1=af+be*s;m5=ae-bf*s;m9=-b*c;m2=bf-ae*s;m6=be+af*s;m10=a*c}const ox=ry?0:x,oz=ry?0:z;
     for(let i=0;i<24;i++){const j=i*3,q=(o+i)*3,a=BP[j]*bw,b=BP[j+1]*bh,d=BP[j+2]*bd,u=BN[j],v=BN[j+1],r=BN[j+2];P[q]=m0*a+m4*b+m8*d+x;P[q+1]=m1*a+m5*b+m9*d+y;P[q+2]=m2*a+m6*b+m10*d+z;N[q]=Math.round(m0*u+m4*v+m8*r);N[q+1]=Math.round(m1*u+m5*v+m9*r);N[q+2]=Math.round(m2*u+m6*v+m10*r);const t=(o+i)*2,px=a+ox,py=b+y,pz=d+oz;if(v){V[t]=px/uv;V[t+1]=pz/uv}else if(u){V[t]=pz/uv;V[t+1]=py/uv}else{V[t]=px/uv;V[t+1]=py/uv}}for(let f=0;f<6;f++)for(let i=0;i<6;i++)I[oi++]=o+f*4+QI[i];o+=24}
    else{for(let i=0;i<4;i++){const a=(i&1?.5:-.5)*bw,d=(i&2?.5:-.5)*bd,q=(o+i)*3,t=(o+i)*2;P[q]=c*a+s*d+x;P[q+1]=y;P[q+2]=-s*a+c*d+z;N[q+1]=127;V[t]=(a+x)/uv;V[t+1]=-(d+z)/uv}for(let i=0;i<6;i++)I[oi++]=o+QI[i];o+=4}if((w+=k?6:1)>420){w=0;yield}}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3,true));g.setAttribute('uv',new T.BufferAttribute(V,2));g.setIndex(new T.BufferAttribute(I,1));sph(g,P);const m=new T.Mesh(g,typeof mt=='string'?A.mats[mt]:mt);m.castShadow=!(mt.userData?.noShadow);m.receiveShadow=true;m.matrixAutoUpdate=false;G.add(m)}
  return G}}
// 外包球直接用外框算，不必再掃兩遍
function sph(g,P){let a=1e9,b=1e9,c=1e9,d=-1e9,e=-1e9,f=-1e9;for(let i=0;i<P.length;i+=3){const x=P[i],y=P[i+1],z=P[i+2];if(x<a)a=x;if(x>d)d=x;if(y<b)b=y;if(y>e)e=y;if(z<c)c=z;if(z>f)f=z}const s=new T.Vector3((a+d)/2,(b+e)/2,(c+f)/2);g.boundingSphere=new T.Sphere(s,Math.hypot(d-a,e-b,f-c)/2)}
export {T};
