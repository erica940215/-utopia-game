// 音效與配樂
let ctx,buf={},raw,master,mus,cur,vol={s:.9,m:.55};export const ear={x:0,z:0,up:0};const last={};let loops={};
export async function loadAudio(){try{raw=await (await fetch('assets/audio.json')).json()}catch(e){raw={}}}
export function unlock(){if(ctx){if(ctx.state=='suspended')ctx.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C||!raw)return;ctx=new C();master=ctx.createGain();master.gain.value=vol.s;const cp=ctx.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=5;master.connect(cp).connect(ctx.destination);mus=ctx.createGain();mus.gain.value=vol.m;mus.connect(ctx.destination);
 for(const k in raw){const b=atob(raw[k]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);ctx.decodeAudioData(u.buffer,d=>{buf[k]=d;if(want===k)music(k,true)},()=>{})}raw=null}
export function volume(s,m){vol.s=s;vol.m=m;if(ctx){master.gain.value=s;mus.gain.value=m}}
export function sfx(n,v=1,r=1,x,z){if(!ctx||!buf[n]||v<=0)return;const t=ctx.currentTime;if(last[n]&&t-last[n]<.035)return;last[n]=t;let g=v,pan=0;if(x!=null){/* 人在地下室：樓上的聲音悶悶地傳下來 */if(ear.up&&z<ear.up-2){z+=ear.up;g*=.36}const d=Math.hypot(x-ear.x,z-ear.z);g*=Math.max(0,1-d/30)**1.5;pan=Math.max(-.7,Math.min(.7,(x-ear.x)/14));if(g<.01)return}const s=ctx.createBufferSource();s.buffer=buf[n];s.playbackRate.value=r;const a=ctx.createGain();a.gain.value=g;s.connect(a);if(pan&&ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=pan;a.connect(p).connect(master)}else a.connect(master);s.start()}
let want=null;
export function music(n,force){if(want===n&&!force)return;want=n;if(!ctx||!buf[n]&&n)return;const t=ctx.currentTime;if(cur){const c=cur;c.g.gain.cancelScheduledValues(t);c.g.gain.setValueAtTime(c.g.gain.value,t);c.g.gain.linearRampToValueAtTime(0,t+2);c.s.stop(t+2.1);cur=null}if(!n)return;const s=ctx.createBufferSource();s.buffer=buf[n];s.loop=true;const g=ctx.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+2.5);s.connect(g).connect(mus);s.start();cur={s,g}}
export function loop(n,v,r){if(!ctx||!buf[n])return;let l=loops[n];if(!l){if(v<=0)return;const s=ctx.createBufferSource();s.buffer=buf[n];s.loop=true;const g=ctx.createGain();g.gain.value=0;s.connect(g).connect(master);s.start();l=loops[n]={g,s}}if(r)l.s.playbackRate.setTargetAtTime(r,ctx.currentTime,.12);l.g.gain.setTargetAtTime(v,ctx.currentTime,r?.12:.4)}

// 切到背景時整個靜音，回來再接著播
if(typeof document!='undefined')document.addEventListener('visibilitychange',()=>{if(!ctx)return;document.hidden?ctx.suspend():ctx.resume()});
