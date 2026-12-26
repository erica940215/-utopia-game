// 遠景：近處的街區才有細節，更遠的地方用簡單的地面、房子、樹撐到霧裡。只有第三人稱用得到
import {A,T,surf} from './assets.js';
import {X,isPhone} from './gfx.js';
import {TN,W,H,P,GX,GZ,RW,roadV,roadH,typ} from './town.js';
import {ST,GRC} from './stream.js';
import * as Wt from './water.js';
const CS=32,NX=W/CS,NZ=H/CS;let F=null,key='',kt=0;
// 近處地面貼圖的平均顏色，遠處才接得起來
const avg=n=>{const t=A.tex[n];const im=(t?.map||t)?.image;if(!im)return[.4,.4,.35];const c=document.createElement('canvas');c.width=c.height=4;const x=c.getContext('2d',{willReadFrequently:true});try{x.drawImage(im,0,0,4,4);const d=x.getImageData(0,0,4,4).data;let r=0,g=0,b=0;for(let i=0;i<64;i+=4){r+=d[i];g+=d[i+1];b+=d[i+2]}return[r/4080,g/4080,b/4080]}catch{return[.4,.4,.35]}};
const C1=new T.Color(),C2=new T.Color();const mix=(n,c,k=1)=>{const a=AV[n]||(AV[n]=avg(n));C1.setRGB(a[0],a[1],a[2],T.SRGBColorSpace).multiply(C2.set(c)).multiplyScalar(k);return'#'+C1.getHexString()};let AV={};
function paint(){const k=2,c=document.createElement('canvas');c.width=W*k;c.height=H*k;const x=c.getContext('2d');x.scale(k,k);const g=t=>GRC[t]||['grass',0xaeb294];
 for(let j=0;j<GZ;j++)for(let i=0;i<GX;i++){const q=g(typ(i,j));x.fillStyle=mix(q[0],q[1],.93);x.fillRect(i*P,j*P,P,P)}
 // 大片明暗，跟近處的地面一樣不會整片同色
 for(let i=0;i<900;i++){const u=Math.random()*W,v=Math.random()*H,r=4+Math.random()*12;x.globalAlpha=.05;x.fillStyle=i%2?'#1c2410':'#d8c890';x.beginPath();x.arc(u,v,r,0,7);x.fill()}x.globalAlpha=1;
 const as=mix('asphalt',0xafaeaa),cc=mix('concrete',0xc4c0b4);for(const[w,col]of[[RW+1.5,cc],[RW,as]]){x.fillStyle=col;for(let a=0;a<=GX;a++)for(let b=0;b<GZ;b++)if(roadV(a,b))x.fillRect(a*P-w,b*P-RW,w*2,P+RW*2);for(let a=0;a<GX;a++)for(let b=0;b<=GZ;b++)if(roadH(a,b))x.fillRect(a*P-RW,b*P-w,P+RW*2,w*2)}
 for(const p of TN.pads){if(p.m=='line')continue;x.fillStyle=p.m=='asphalt'?as:mix(p.m,p.c||0xffffff);x.fillRect(p.x-p.w/2,p.z-p.d/2,p.w,p.d)}
 for(const t of TN.trees){x.globalAlpha=.4;x.fillStyle='#1d2614';x.beginPath();x.arc(t.x,t.z,t.t=='bush'?.6:1.9*t.s,0,7);x.fill()}x.globalAlpha=1;
 for(const l of Wt.LK||[]){x.fillStyle='#3d5257';x.beginPath();for(let a=0;a<=48;a++){const q=a/48*6.2832,s=Math.sin(q),e=Math.cos(q);let r=0;for(let u=1;u<60;u+=.5)if(Wt.sd(l,l.x+s*u,l.z+e*u)<0)r=u;const m=[l.x+s*r,l.z+e*r];a?x.lineTo(...m):x.moveTo(...m)}x.fill()}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
// 牆面：遠看只剩窗戶的暗塊
const wallMat=()=>{const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.9});m.onBeforeCompile=s=>{s.vertexShader='varying vec3 vF;varying vec3 vN2;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvF=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;vN2=normal;');s.fragmentShader='varying vec3 vF;varying vec3 vN2;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n{float u=abs(vN2.x)>.5?vF.z:vF.x;float w=step(.3,fract(u/3.4))*step(fract(u/3.4),.68)*step(.9,mod(vF.y,3.05))*step(mod(vF.y,3.05),2.05);diffuseColor.rgb*=mix(1.,.3,w);}')};m.customProgramCacheKey=()=>'farw';return m};
const inst=(g,m,n)=>{const o=new T.InstancedMesh(g,m,n);o.frustumCulled=false;o.castShadow=false;o.receiveShadow=false;o.matrixAutoUpdate=false;return o};
const vcol=(g,f)=>{g=g.index?g.toNonIndexed():g;g.computeVertexNormals();const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const q=f(p.getX(i),p.getY(i),p.getZ(i));c[i*3]=q[0];c[i*3+1]=q[1];c[i*3+2]=q[2]}g.setAttribute('color',new T.BufferAttribute(c,3));return g};
function treeGeo(pine){const L=[],leaf=pine?[.055,.085,.045]:[.1,.15,.05],tr=[.09,.065,.045];const add=(g,x,y,z,s)=>{g.scale(...s);g.translate(x,y,z);L.push(vcol(g,(a,b)=>{const k=.72+.5*Math.min(1,b/6)+(Math.sin(a*7+b*5)*.12);return leaf.map(v=>v*k)}))};
 if(pine){for(const[y,r,h]of[[2.4,1.9,2.6],[4,1.45,2.4],[5.5,.95,2.1]])add(new T.CylinderGeometry(.02,r,h,7),0,y,0,[1,1,1])}else{add(new T.SphereGeometry(1.35,8,6),0,4.1,0,[1.15,1,1.1]);add(new T.SphereGeometry(1,7,5),.95,3.4,.4,[1,.9,1]);add(new T.SphereGeometry(.95,7,5),-.8,3.2,-.5,[1,.9,1.1]);add(new T.SphereGeometry(.8,7,5),.1,5.1,-.3,[1,.9,1])}
 const t=new T.CylinderGeometry(.13,.2,pine?1.8:3.2,5);t.translate(0,pine?.9:1.6,0);L.push(vcol(t,()=>tr));for(const g of L)g.deleteAttribute('uv');return T.BufferGeometryUtils.mergeGeometries(L)}
let MT=null;const mats=()=>MT||(MT={g:new T.MeshStandardMaterial({roughness:1,color:0xffffff}),o:new T.MeshStandardMaterial({roughness:1,color:0xffffff}),w:wallMat(),r:new T.MeshStandardMaterial({roughness:.85,color:0xffffff}),t:new T.MeshStandardMaterial({roughness:1,vertexColors:true}),tg:treeGeo(false),pg:treeGeo(true)});
// 給 warm.js：先把用到的材質編好
export const samples=()=>{const m=mats();return{one:[m.g,m.o],many:[m.w,m.r],tree:[m.t,m.tg]}};
// 換一座小鎮：遠景的地面要重畫
export function wipe(){if(MT?.g.map){MT.g.map.dispose();MT.g.map=null}}
export function build(){kill();const M=mats(),g=new T.Group();if(!M.g.map){M.g.map=paint();const a=mix('grass',0xaeb294,.8);M.o.color.set(a)}
 const tg=new T.BufferGeometry(),n=NX*NZ,pos=new Float32Array(n*12),uv=new Float32Array(n*8),nr=new Float32Array(n*12),ix=new Uint16Array(n*6);for(let b=0;b<NZ;b++)for(let a=0;a<NX;a++){const i=b*NX+a;[[0,0],[0,1],[1,1],[1,0]].forEach(([u,v],k)=>{pos.set([(a+u)*CS,-.05,(b+v)*CS],i*12+k*3);uv.set([(a+u)/NX,1-(b+v)/NZ],i*8+k*2);nr.set([0,1,0],i*12+k*3)})}tg.setAttribute('position',new T.BufferAttribute(pos,3));tg.setAttribute('uv',new T.BufferAttribute(uv,2));tg.setAttribute('normal',new T.BufferAttribute(nr,3));tg.setIndex(new T.BufferAttribute(ix,1).setUsage(T.DynamicDrawUsage));const ground=new T.Mesh(tg,M.g);ground.frustumCulled=false;
 // 鎮外：平地加一圈樹林
 const og=[];for(const[a,c,d,e]of[[-300,-300,W+300,0],[-300,H,W+300,H+300],[-300,0,0,H],[W,0,W+300,H]]){const q=new T.PlaneGeometry(d-a,e-c);q.rotateX(-Math.PI/2);q.translate((a+d)/2,-.05,(c+e)/2);og.push(q)}const out=new T.Mesh(T.BufferGeometryUtils.mergeGeometries(og),M.o);
 const B=TN.blds.filter(b=>!b.hid),wl=inst(new T.BoxGeometry(1,1,1),M.w,B.length),rf=inst(new T.BoxGeometry(1,1,1),M.r,B.length),pg=new T.BufferGeometry();pg.setAttribute('position',new T.Float32BufferAttribute([-.5,0,-.5,-.5,0,.5,-.5,1,0,.5,0,.5,.5,0,-.5,.5,1,0,-.5,0,.5,.5,0,.5,.5,1,0,-.5,0,.5,.5,1,0,-.5,1,0,.5,0,-.5,-.5,0,-.5,-.5,1,0,.5,0,-.5,-.5,1,0,.5,1,0],3));pg.computeVertexNormals();const rg=inst(pg,M.r,B.length);
 const c=new T.Color();B.forEach((b,i)=>{const a=A.tex[b.ext]?avg_(b.ext):[.55,.55,.5];c.setRGB(...a,T.SRGBColorSpace).multiply(C2.set(b.col));wl.setColorAt(i,c);const q=avg_(b.flat&&b.ext!='corr'?'asphalt':'corr');c.setRGB(...q,T.SRGBColorSpace).multiply(C2.set(b.flat&&b.rcol==0x8a4a3c?0xa8a49c:b.rcol));rf.setColorAt(i,c);rg.setColorAt(i,c)});
 // 樹：鎮上的加上鎮外一圈
 const tr=TN.trees.filter(t=>t.t!='bush'),ex=[];let s=7;const rnd=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};for(let i=0;i<(isPhone?420:900);i++){const e=rnd()*2*(W+H),d=3+rnd()**1.6*70;const[x,z]=e<W?[e,-d]:e<W+H?[W+d,e-W]:e<2*W+H?[e-W-H,H+d]:[-d,e-2*W-H];ex.push({x,z,s:.85+rnd()*.7,r:rnd()*6.3,t:rnd()<.62?'pine1':'tree1',ex:1})}
 const all=[...tr,...ex],mk=pine=>{const L=all.filter(t=>t.t.startsWith('pine')===pine),o=inst(pine?M.pg:M.tg,M.t,L.length);o.L=L;return o};const t1=mk(false),t2=mk(true);
 for(const o of[ground,out,wl,rf,rg,t1,t2]){o.userData.sh=1;g.add(o)}g.updateMatrixWorld(true);g.updateMatrixWorld=()=>{};X.scene.add(g);F={g,ground,wl,rf,rg,t1,t2,B};key=''}
const avg_=n=>AV[n]||(AV[n]=avg(n));
export const kill=()=>{if(F){F.g.removeFromParent();F.ground.geometry.dispose();for(const k of['wl','rf','rg','t1','t2'])F[k].dispose();F=null}};
const M4=new T.Matrix4(),Q=new T.Quaternion(),UP=new T.Vector3(0,1,0),V=new T.Vector3(),S=new T.Vector3(),QH=new T.Quaternion().setFromAxisAngle(UP,Math.PI/2),Q0=new T.Quaternion();
// 近處蓋好的街區、房子，遠景就讓開
export function tick(P,un){const on=X.tp&&!un;if(!on){if(F)F.g.visible=false;return}if(!F||F.g.parent!==X.scene)build();F.g.visible=true;if(--kt>0)return;kt=12;let k=(P.x>>4)+','+(P.z>>4)+';'+ST.ch.size+','+ST.bl.size;for(const q of ST.ch.keys())k+=q;if(k===key)return;key=k;
 const has=(x,z)=>ST.ch.has(Math.floor(x/CS)+','+Math.floor(z/CS));
 {const ix=F.ground.geometry.index,a=ix.array;let n=0;for(let b=0;b<NZ;b++)for(let c=0;c<NX;c++){if(ST.ch.has(c+','+b))continue;const i=(b*NX+c)*4;a[n++]=i;a[n++]=i+1;a[n++]=i+2;a[n++]=i;a[n++]=i+2;a[n++]=i+3}ix.needsUpdate=true;F.ground.geometry.setDrawRange(0,n)}
 {let n=0,m=0,f=0;const D=210,col=(o,i,j)=>{const c=o.instanceColor.array,s=o.userData.c||(o.userData.c=c.slice());c[i*3]=s[j*3];c[i*3+1]=s[j*3+1];c[i*3+2]=s[j*3+2]};F.B.forEach((b,j)=>{if(ST.bl.has(b.id)||Math.abs(b.cx-P.x)>D||Math.abs(b.cz-P.z)>D)return;const q0=b.r0||[b.x0,b.z0,b.x1,b.z1],w=q0[2]-q0[0],d=q0[3]-q0[1];const hh=b.h+(b.up||0)*3.05;M4.compose(V.set(b.cx,hh/2,b.cz),Q0,S.set(w,hh,d));F.wl.setMatrixAt(n,M4);col(F.wl,n++,j);if(b.flat){M4.compose(V.set(b.cx,hh+.22,b.cz),Q0,S.set(w+.3,.6,d+.3));F.rf.setMatrixAt(f,M4);col(F.rf,f++,j)}else{const al=w>=d,s=(al?d:w)/2+.55;M4.compose(V.set(b.cx,b.h-.05,b.cz),al?Q0:QH,S.set((al?w:d)+.9,Math.tan(.36)*s,s*2));F.rg.setMatrixAt(m,M4);col(F.rg,m++,j)}});for(const[o,c]of[[F.wl,n],[F.rf,f],[F.rg,m]]){o.count=c;o.visible=c>0;o.instanceMatrix.needsUpdate=true;o.instanceColor.needsUpdate=true}}
 for(const o of[F.t1,F.t2]){let n=0;const R=isPhone?120:175;for(const t of o.L){const a=t.x-P.x,b=t.z-P.z;if(a*a+b*b>R*R||!t.ex&&has(t.x,t.z))continue;M4.compose(V.set(t.x,t.y||0,t.z),Q.setFromAxisAngle(UP,t.r),S.setScalar(t.s*(o===F.t2?.98:1.02)));o.setMatrixAt(n++,M4)}o.count=n;o.visible=n>0;o.instanceMatrix.needsUpdate=true}}
