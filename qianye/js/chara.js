// 「你的角色」頁面的預覽：人物站著，按住可以轉
import {A,T,character} from './assets.js';
import {X} from './gfx.js';
import {G} from './actors.js';
import {wear} from './rig.js';
import * as Lk from './look.js';
const W=300,H=430;let gt=null,sc=null,k=null,cv=null,cam=null,ry=.35,sp=0,dg=null,last=0,raf=0,buf=null;
function setup(){if(gt)return;gt=new T.WebGLRenderTarget(W,H,{samples:4});sc=new T.Scene();const a=new T.DirectionalLight(0xfff2dc,2.6);a.position.set(2,4,4);const b=new T.DirectionalLight(0x9fc4ff,1.1);b.position.set(-3,2,-2.5);sc.add(a,b,new T.AmbientLight(0xffffff,.5));cam=new T.PerspectiveCamera(24,W/H,.05,30);cam.position.set(0,1.12,4.9);cam.lookAt(0,.93,0);buf=new Uint8Array(W*H*4)}
function draw(dt){const r=X.r;if(!r)return;setup();sc.environment=X.scene?.environment||null;sc.environmentIntensity=.75;if(!k){k=character('hero');k.hd.fix=0;k.act('Idle_Loop').play();sc.add(k.root);k.arm.visible=true}
 const P=k.pv||(k.pv={k,eqM:[],eqK:null});P.lk=G.M.lk||Lk.DEF;wear(P,{});k.root.scale.setScalar(Lk.tall(P.lk));k.mixer.update(dt);if(!dg)ry+=sp*dt,sp*=Math.exp(-dt*3);k.root.rotation.y=ry;k.root.updateMatrixWorld(true);
 const o=r.getRenderTarget(),cc=new T.Color(),ca=r.getClearAlpha(),ac=r.autoClear,sm=r.shadowMap.autoUpdate;r.getClearColor(cc);r.autoClear=true;r.shadowMap.autoUpdate=false;r.setRenderTarget(gt);r.setClearColor(0,0);r.clear();r.render(sc,cam);r.readRenderTargetPixels(gt,0,0,W,H,buf);r.setRenderTarget(o);r.setClearColor(cc,ca);r.autoClear=ac;r.shadowMap.autoUpdate=sm;
 const x=cv.getContext('2d'),im=x.createImageData(W,H),D=im.data;for(let y=0;y<H;y++)for(let i=0;i<W;i++){const p=((H-1-y)*W+i)*4,q=(y*W+i)*4,a=buf[p+3];if(!a)continue;D[q]=LUT[buf[p]];D[q+1]=LUT[buf[p+1]];D[q+2]=LUT[buf[p+2]];D[q+3]=a}x.putImageData(im,0,0)}
const LUT=Uint8Array.from({length:256},(_,i)=>255*Math.pow(Math.min(1,i/255*1.25),.4545));
const loop=t=>{if(!cv?.isConnected){cv=null;raf=0;return}raf=requestAnimationFrame(loop);if(t-last<42)return;const dt=Math.min(.1,(t-last)/1000);last=t;try{draw(dt)}catch(e){console.error(e);cv=null}};
export function mount(c){cv=c;c.width=W;c.height=H;c.onpointerdown=e=>{e.preventDefault();c.setPointerCapture(e.pointerId);dg=[e.clientX,ry]};c.onpointermove=e=>{if(!dg)return;const n=dg[1]+(e.clientX-dg[0])*.013;sp=(n-ry)*20;ry=n};c.onpointerup=c.onpointercancel=()=>{dg=null;sp=Math.max(-5,Math.min(5,sp))};last=performance.now()-60;draw(.016);if(!raf)raf=requestAnimationFrame(loop)}
// 改了之後，標題畫面和遊戲裡的人物馬上換
export const sync=()=>{const P=G.P;if(!P?.k)return;P.lk=G.M.lk||'';wear(P,Lk.shown(G.S?.eq||{}));P.k.root.scale.setScalar(Lk.tall(P.lk))};
