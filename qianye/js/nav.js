// 尋路：以主角為中心的 80 公尺範圍流場。殭屍照著距離往下走，遇到可破壞的東西就開打
import {Gd,CW,CH} from './town.js';
// 一次只算一張圖，分好幾格慢慢算，算完才整張換上去；桶子用串列，不會一直產生垃圾
const N=160,NN=N*N,B=512,DX=[1,-1,0,0,1,1,-1,-1],DZ=[0,0,1,-1,1,-1,1,-1],DC=[10,10,10,10,14,14,14,14];
const hd=new Int16Array(B),nx=new Int16Array(NN),pv=new Int16Array(NN),Q=[];let J=null;
const put=(k,b)=>{const h=hd[b];nx[k]=h;pv[k]=-1;if(h>=0)pv[h]=k;hd[b]=k};
const cut=(k,b)=>{const a=pv[k],c=nx[k];if(a>=0)nx[a]=c;else hd[b]=c;if(c>=0)pv[c]=a};
function begin(f){const{x,z,lim}=f.q;f.q=null;const D=f.e||(f.e=new Uint16Array(NN)),cx=Math.floor(x*2),cz=Math.floor(z*2),ox=Math.max(0,Math.min(CW-N,cx-N/2)),oz=Math.max(0,Math.min(CH-N,cz-N/2)),s=(cz-oz)*N+cx-ox;D.fill(65535);hd.fill(-1);J={f,D,ox,oz,x,z,lim,c:0,n:0};if(cx-ox<0||cz-oz<0||cx-ox>=N||cz-oz>=N){J=null;f.ok=false;return}
 if(!Gd.base[cz*CW+cx]){D[s]=0;put(s,0);J.n=1}else for(let r=1;r<5&&!J.n;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){if(Math.max(Math.abs(a),Math.abs(b))!==r)continue;const gx=cx+a,gz=cz+b,i=gx-ox,j=gz-oz;if(i<0||j<0||i>=N||j>=N||Gd.base[gz*CW+gx])continue;const ux=(gx+.5)/2-x,uz=(gz+.5)/2-z,l=Math.hypot(ux,uz)||1;if(Gd.los(x,z,ux/l,uz/l,l)<l-.05)continue;D[j*N+i]=r*10;put(j*N+i,r*10);J.n++}}
// 做到時間用完為止；ms 給很大就是一次算完
function run(ms){const{D,ox,oz,lim}=J,base=Gd.base,bf=Gd.bf,cm=Gd.cm,t0=performance.now();let c=J.c,n=J.n,w_=0;
 while(n>0&&c<lim){const k=hd[c%B];if(k<0){c++;continue}cut(k,c%B);n--;const i=k%N,j=k/N|0,g0=(j+oz)*CW+i+ox;for(let e=0;e<8;e++){const a=i+DX[e],b=j+DZ[e];if(a<0||b<0||a>=N||b>=N)continue;const m=b*N+a,o=D[m];if(o<=c+DC[e])continue;const g=g0+DZ[e]*CW+DX[e];if(base[g])continue;if(e>3&&(base[g-DX[e]]||base[g-DZ[e]*CW]||bf[g-DX[e]]||bf[g-DZ[e]*CW]))continue;let w=DC[e];if(cm[g])w+=160;if(bf[g]){const o=Gd.brk.get(g);w+=o?o.pg?420:(o.k=='win'?95:o.fence?60:o.ref?80:55)+Math.min(150,(o.hp||0)*.18|0):0}const d=c+w;if(d<o){if(o!==65535)cut(m,o%B);else n++;D[m]=d;put(m,d%B)}}
  if(++w_>300){w_=0;if(performance.now()-t0>ms){J.c=c;J.n=n;return false}}}
 const f=J.f;f.e=f.d;f.d=D;f.ox=ox;f.oz=oz;f.x=J.x;f.z=J.z;f.ok=true;J=null;return true}
// 每一格呼叫一次
export function navTick(ms=.8){if(J){if(!run(ms))return}const f=Q.shift();if(f?.q){begin(f);if(J)run(ms)}}
export class Field{constructor(){this.d=new Uint16Array(NN).fill(65535);this.e=null;this.q=null;this.x=this.z=1e9;this.ox=0;this.oz=0;this.ok=false}
 // 平常排隊慢慢算；第一次用才當場算完
 flow(x,z,lim=2600){this.q={x,z,lim};if(this.ok){if(!Q.includes(this))Q.push(this);return}while(J)run(1e9);const i=Q.indexOf(this);if(i>=0)Q.splice(i,1);if(!this.q)return;begin(this);if(J)run(1e9)}
 at(x,z){const i=Math.floor(x*2)-this.ox,j=Math.floor(z*2)-this.oz;return i<0||j<0||i>=N||j>=N?65535:this.d[j*N+i]}
 // 回傳前進方向，前方有障礙物時回傳那個物件
 dir(x,z,o){o.out=0;const i=Math.floor(x*2)-this.ox,j=Math.floor(z*2)-this.oz;if(i<1||j<1||i>=N-1||j>=N-1){const d=Math.hypot(this.x-x,this.z-z)||1;o.x=(this.x-x)/d;o.z=(this.z-z)/d;o.out=1;return null}let best=this.d[j*N+i],bi=-1;if(best===65535)best=65534;for(let e=0;e<8;e++){const a=i+DX[e],b=j+DZ[e],v=this.d[b*N+a];if(v<best){const g=(b+this.oz)*CW+a+this.ox;if(e>3&&(Gd.base[g-DX[e]]||Gd.base[g-DZ[e]*CW]))continue;best=v;bi=e}}
  if(bi<0){const d=Math.hypot(this.x-x,this.z-z)||1;o.x=(this.x-x)/d;o.z=(this.z-z)/d;return Gd.brk.get(Gd.i(x+o.x*.6,z+o.z*.6))||null}const a=i+DX[bi]+this.ox,b=j+DZ[bi]+this.oz;const tx=(a+.5)/2-x,tz=(b+.5)/2-z,l=Math.hypot(tx,tz)||1;o.x=tx/l;o.z=tz/l;return Gd.brk.get(b*CW+a)||null}}
