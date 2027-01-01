// 4.5 新的魚：拿原本的魚換顏色、比例，再加上自己的特徵
import {A,T} from './assets.js';
import {re} from './models5.js';
import {FNEW} from './data.js';
const Cy=(r,h,n=8,r2=r)=>new T.CylinderGeometry(r2,r,h,n),Sp=(r,n=10)=>new T.SphereGeometry(r,n,Math.ceil(n*.7)),H=Math.PI/2;
// 體型：長、高、厚的比例（x 是頭尾方向時）
const SH={cul:[1.15,.9,.9],bre:[.95,1.2,.9],bbr:[1,1.1,1],rsb:[1,1.08,1],hai:[1.7,.75,.45],flt:[1.05,1.3,.45],puf:[.85,1.25,1.7],mah:[1.1,1.15,.8],amb:[1,1.1,1],swo:[1.05,1,.95],oct:[.9,1,1.3],hom:[.95,1.1,1],sau:[1.25,.75,.8],mrm:[1.1,1,1.1],bkc:[1.05,1,1],opa:[.9,1.35,.6],oar:[1.5,.8,.7],gsq:[1.2,1,1],mar:[1.15,.95,.9],ele:[1.15,1.1,1.1]};
export function build21(){for(const id in FNEW){const k=id.slice(2),f=FNEW[id],sz=A.size[f.src],lx=sz[0]>=sz[2];const h=SH[k]||[1,1,1],s=f.sz,sc=lx?[s*h[0],s*h[1],s*h[2]]:[s*h[2],s*h[1],s*h[0]];
 let add=null;const G0=A.geo[f.src];if(!G0.boundingBox)G0.computeBoundingBox();const g=G0.boundingBox,L=(lx?sz[0]:sz[2])*s*h[0],hy=(g.min.y+g.max.y)/2*sc[1];
 if(k=='swo'||k=='mar'||k=='tri'){/* 頭在哪一頭：比較粗的那一半 */const p=A.geo[f.src].attributes.position,a=[0,0],n=[0,0];for(let i=0;i<p.count;i++){const v=lx?p.getX(i):p.getZ(i),c=(lx?g.min.x+g.max.x:g.min.z+g.max.z)/2,q=(v-c)/((lx?sz[0]:sz[2])/2);if(Math.abs(q)>.8){const j=q>0?1:0;a[j]+=Math.abs(p.getY(i)-hy/sc[1]);n[j]++}}const e=a[1]/(n[1]||1)<a[0]/(n[0]||1)?1:-1,c=((lx?g.min.x+g.max.x:g.min.z+g.max.z)/2)*(lx?sc[0]:sc[2]);
  if(k=='swo'||k=='mar'){const b=L*.32,x=c+e*(L/2+b*.42);add=[[Cy(L*.012,b,8,L*.002),'#26384e',lx?x:0,hy,lx?0:x,lx?0:e*H,0,lx?-e*H:0,.4,.2]]}else{const x=c+e*L*.33;add=[[Sp(L*.035),'#f2ecd0',lx?x:0,g.max.y*sc[1]*.86,lx?0:x,0,0,0,.2],[Sp(L*.018),'#141414',lx?x:0,g.max.y*sc[1]*.86+L*.026,lx?0:x,0,0,0,.15]]}}
 re('w2_'+k,f.src,f.col,sc,add)}}
