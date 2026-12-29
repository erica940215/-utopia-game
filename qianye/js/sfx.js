// 音效與配樂。4.0：每個音有好幾個版本輪流放，加上距離變悶、隔牆變悶、室內和下水道的回音、遠處的槍聲晚一點到
let ctx,buf={},raw,master,mus,cur,vol={s:.9,m:.55};const last={},lastV={};let loops={};
// x,z 耳朵位置；up 在地下室時樓上的高度；az 鏡頭方向；env 所在環境 out／room／hall／cave；occ(x,z) 兩邊隔著牆就回傳 1
export const ear={x:0,z:0,up:0,az:0,tp:false,env:'out',occ:null};
const phone=typeof matchMedia!='undefined'&&matchMedia('(pointer:coarse)').matches;
export async function loadAudio(){try{raw=await (await fetch('assets/audio.json')).json()}catch(e){raw={}}}
// 同一組的編號音（step1、step2…）都從同一組裡輪流挑
const AL={};for(const k of['step','wstep','gstep','tstep','cstep','sstep','mstep','pstep'])for(let i=1;i<6;i++)AL[k+i]=k;for(const i of[1,2,3])AL['z'+i]='zv';AL.flesh='flesh1';AL.metal='metal2';AL.splash1='splash1';
// 聽得到多遠（公尺），沒寫的是 30
const RNG={boom:170,boom2:200,g_heavy:140,g_sniper:130,g_dmr:120,g_lever:115,g_rifle:110,g_762:110,g_mag:100,g_shotgun:100,g_saw:100,g_mini:100,g_rpg:120,g_rail:120,g_45:80,g_pistol:80,g_smg:85,g_sentry:70,g_22:55,g_gl:60,fbang:90,g_sil:24,roar1:90,roar2:75,boss:80,scrm:70,siren:120,horn:80,alarm:60,slam:45,glass2:42,wood3:42,bell:70,drum:60,bark1:50,bark2:50,zdie:34};
const DRY=/^(click|back|ok2?|err|sel|open|close|win|sting|coin|page|pen|beep|hitm|killm|radio|stat|rvo\d|m_)/,GUN=/^(g_|boom|fbang|slam)/;
let IR=null;
// 回音：用程式做出房間、大廳、下水道、戶外街道四種空間
function space(){const mk=(d,t60,lp,pre,E)=>{const n=ctx.sampleRate*d|0,b=ctx.createBuffer(2,n,ctx.sampleRate);for(let c=0;c<2;c++){const a=b.getChannelData(c);let y=0,z=0;const k=Math.exp(-6.283*lp/ctx.sampleRate),p=pre*ctx.sampleRate|0;for(let i=p;i<n;i++){const t=(i-p)/ctx.sampleRate;y=(1-k*(1-Math.min(.6,t*.5)*.3))*(Math.random()*2-1)*Math.pow(10,-3*t/t60)+k*y*.98;z+=(y-z)*.6;a[i]=z}for(const[t,g]of E){const i=(t*(1+c*.07)*ctx.sampleRate)|0;for(let q=0;q<90&&i+q<n;q++)a[i+q]+=g*(Math.random()*2-1)*Math.exp(-q/28)}let s=0;for(let i=0;i<n;i++)s+=a[i]*a[i];s=1/Math.sqrt(s||1);for(let i=0;i<n;i++)a[i]*=s}return b};
 const q=phone?.6:1;IR={};for(const[k,b,g]of[['room',mk(.45*q+.1,.32,4200,.004,[[.009,.5],[.017,.35],[.026,.3]]),.5],['hall',mk(1.1*q+.1,.95,3800,.012,[[.02,.4],[.041,.35],[.07,.25]]),.55],['cave',mk(1.9*q+.1,1.9,2300,.018,[[.03,.5],[.066,.4],[.11,.35],[.17,.25]]),.85],['out',mk(1.6*q+.1,1.5,1500,.09,[[.12,.55],[.21,.4],[.34,.3],[.5,.18]]),.4]]){const c=ctx.createConvolver();c.normalize=false;c.buffer=b;const o=ctx.createGain();o.gain.value=g;c.connect(o).connect(master);IR[k]=c}}
export function unlock(){if(ctx){if(ctx.state=='suspended')ctx.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C||!raw)return;ctx=new C();master=ctx.createGain();master.gain.value=vol.s;const cp=ctx.createDynamicsCompressor();cp.threshold.value=-13;cp.knee.value=10;cp.ratio.value=5;cp.attack.value=.002;cp.release.value=.16;master.connect(cp).connect(ctx.destination);mus=ctx.createGain();mus.gain.value=vol.m;mus.connect(ctx.destination);try{space()}catch{IR=null}
 // 一次解一小批，第一次點畫面時才不會頓一下；常用的先解
 const pri=k=>/^(click|ok|back|open|close|err|sel|m_)/.test(k)?0:/^(.?step|g_|z|flesh|swing|wood|metal|door|mag|slide)/.test(k)?1:2,L=Object.keys(raw).sort((a,b)=>pri(a)-pri(b)),R=raw;raw=null;let on=0;
 const one=()=>{const k=L.shift();if(!k)return;on++;const b=atob(R[k]),n=b.length,u=new Uint8Array(n);for(let i=0;i<n;i++)u[i]=b.charCodeAt(i);delete R[k];const fin=()=>{on--;setTimeout(one,0)};ctx.decodeAudioData(u.buffer,d=>{const[g,v]=k.split('~');/* 壓縮格式開頭可能有一小段空白，跳過去才不會慢半拍 */if(!g.startsWith('m_')){const a=d.getChannelData(0),m=Math.min(a.length,3000);let i=0;while(i<m&&Math.abs(a[i])<.0015)i++;d.o=Math.max(0,i-24)/d.sampleRate}else d.o=0;(buf[g]||(buf[g]=[]))[v?v-1:0]=d;if(want===g)music(g,true);fin()},fin)};for(let i=0;i<4;i++)one()}
// 語音聊天要用同一個聲音裝置；bg.f 回傳 true 代表切到背景也不能整個停
export const au=()=>ctx,bg={f:null};
export function volume(s,m){vol.s=s;vol.m=m;if(ctx){master.gain.value=s;mus.gain.value=m}}
export const has=n=>!!buf[AL[n]||n];
let act=0;const MAXV=phone?22:44;
export function sfx(n,v=1,r=1,x,z){n=AL[n]||n;const B=buf[n];if(!ctx||!B||v<=0||ctx.state!='running')return;const t=ctx.currentTime;if(last[n]&&t-last[n]<.03)return;
 let g=v,pan=0,lp=0,dl=0,send=DRY.test(n)?0:GUN.test(n)?.75:.24;const env=ear.env;
 if(x!=null){const R=RNG[n]||30;/* 人在地下室：樓上的聲音悶悶地傳下來 */if(ear.up&&z<ear.up-2){z+=ear.up;g*=.36;lp=700}const d=Math.hypot(x-ear.x,z-ear.z);if(d>=R)return;g*=R>30?(1-d/R)**1.6/(1+d/26):(1-d/30)**1.5;
  /* 左右聲道照鏡頭的方向 */const q=(x-ear.x)*Math.cos(ear.az)-(z-ear.z)*Math.sin(ear.az);pan=ear.tp?q/(d+2.5)*.85:Math.max(-.7,Math.min(.7,q/14));
  if(d>7)lp=Math.min(lp||2e4,Math.max(420,15000*Math.exp(-d/(R*.32))));if(d>2.5&&ear.occ?.(x,z)){lp=Math.min(lp||2e4,1100);g*=.62}
  if(d>30)dl=d/343;if(GUN.test(n))send=Math.min(1.6,.75+d/45);else send=Math.min(.7,.24+d/70);if(g<.008)return}
 if(act>=MAXV&&g<.25||act>=MAXV*1.5)return;last[n]=t;
 let i=0;if(B.length>1){i=Math.random()*B.length|0;if(i===lastV[n])i=(i+1)%B.length;lastV[n]=i}const b=B[i]||B[0];if(!b)return;
 const s=ctx.createBufferSource();s.buffer=b;s.playbackRate.value=send?r*(.97+Math.random()*.06):r;const a=ctx.createGain();a.gain.value=g;let o=s;if(lp&&lp<14000){const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;f.Q.value=.3;o.connect(f);o=f}o.connect(a);let e=a;if(Math.abs(pan)>.02&&ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=pan;a.connect(p);e=p}e.connect(master);
 if(IR&&send&&(env!='out'||GUN.test(n)||n=='zdie'||n=='scrm'||n.startsWith('roar'))){const w=ctx.createGain();w.gain.value=send*(env=='cave'?1.15:env=='room'?.8:1);e.connect(w).connect(IR[env]||IR.out)}
 act++;s.onended=()=>{act--};s.start(t+dl,b.o||0)}
let want=null;
export function music(n,force){if(want===n&&!force)return;want=n;if(!ctx||!buf[n]&&n)return;const t=ctx.currentTime;if(cur){const c=cur;c.g.gain.cancelScheduledValues(t);c.g.gain.setValueAtTime(c.g.gain.value,t);c.g.gain.linearRampToValueAtTime(0,t+2);c.s.stop(t+2.1);cur=null}if(!n)return;const s=ctx.createBufferSource();s.buffer=buf[n][0];s.loop=true;const g=ctx.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+2.5);s.connect(g).connect(mus);s.start();cur={s,g}}
// 一直響的聲音。f：把高音切掉多少（赫茲），引擎重踩油門時比較亮、鬆開比較悶
export function loop(n,v,r,f){if(!ctx||!buf[n])return;let l=loops[n];if(!l){if(v<=0)return;const b=buf[n][0],s=ctx.createBufferSource();s.buffer=b;s.loop=true;s.loopStart=b.o||0;s.loopEnd=b.duration-((b.e??=tailGap(b)));const g=ctx.createGain(),q=ctx.createBiquadFilter();q.type='lowpass';q.frequency.value=f||18000;q.Q.value=.4;g.gain.value=0;s.connect(q).connect(g).connect(master);s.start(0,b.o||0);l=loops[n]={g,s,q}}const t=ctx.currentTime;if(r)l.s.playbackRate.setTargetAtTime(r,t,.12);if(f)l.q.frequency.setTargetAtTime(f,t,.15);l.g.gain.setTargetAtTime(v,t,r?.12:.4)}
const tailGap=b=>{const a=b.getChannelData(0);let i=a.length-1,m=0;while(i>0&&m<3000&&Math.abs(a[i])<.0015){i--;m++}return m/b.sampleRate};

// 切到背景時整個靜音，回來再接著播
if(typeof document!='undefined')document.addEventListener('visibilitychange',()=>{if(!ctx)return;if(!document.hidden){ctx.resume();volume(vol.s,vol.m)}else if(bg.f?.()){master.gain.value=0;mus.gain.value=0}else ctx.suspend()});
