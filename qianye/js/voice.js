// 4.6 語音聊天：每兩個人之間直接連一條聲音的線，配對靠原本的多人連線傳。
// 平常只聽，要自己打開才會用到麥克風；離開房間就把麥克風還回去。
// 兩個隊友彼此連不上的話，請房主幫忙轉：房主把聽到的聲音再送一份過去。
import {G} from './actors.js';
import {UZ} from './town.js';
import {ear,au,unlock,sfx,bg} from './sfx.js';
import * as Ks from './keys.js';
import * as ui from './ui.js';
const ICE=[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}];
const touch=matchMedia('(pointer:coarse)').matches,$=s=>document.querySelector(s),now=()=>performance.now(),uid=()=>Math.random().toString(36).slice(2,9);
export const can=()=>typeof RTCPeerConnection!='undefined'&&!self.claude;
// ---- 設定只存在這台裝置：手機和電腦的習慣不一樣
const DEF={on:1,way:touch?'open':'ptt',near:0,v:1,dev:''};let set={...DEF};try{Object.assign(set,JSON.parse(localStorage.getItem('qyfx-vc')||'{}'))}catch{}
const keep=()=>{try{localStorage.setItem('qyfx-vc',JSON.stringify(set))}catch{}};
export const cfg=()=>set;
// D：直接連的線（對方代號） V：房主轉來的（說話的人） F：我當房主幫忙轉的（說話的人>聽的人）
const D=new Map(),V=new Map(),F=new Map(),shh=new Set();
let mic=null,mst=null,muted=false,hold=false,busy=false,told=false,lvS=null,myL=0,myT=0,run=false,sent='';
const track=()=>mic,net=()=>G.net&&!G.title?G.net:null,mate=id=>G.mates.find(m=>m.id===id);
const away=()=>touch&&document.hidden;
export const live=()=>!!mic&&(set.way=='ptt'?hold:!muted)&&!away();
export const micOn=()=>!!mic;
const st=h=>({k:'st',m:!set.on||!can()?0:mic?2:1,u:mic&&set.way=='open'&&muted?1:0,...(h?{h:1}:{})});
const send=(id,o)=>{if(G.net)G.ev({e:'vc',to:id,...o})};
const news=()=>{const o=st(),k=o.m+''+o.u;if(k===sent)return;sent=k;for(const M of G.mates)if(M.vh)send(M.id,o)};
const apply=()=>{if(mic)mic.enabled=live();draw()};

// ---- 播放：聲音 → 悶 → 大小 → 左右 → 語音總音量
let out=null;function bus(){const c=au();if(!c)return null;if(!out||out.context!==c){out=c.createGain();out.gain.value=set.v;const k=c.createDynamicsCompressor();k.threshold.value=-20;k.ratio.value=4;k.attack.value=.004;k.release.value=.2;out.connect(k).connect(c.destination)}return out}
function wire(L){const o=bus();if(!o||L.g||!L.tr||L.tx)return;const c=o.context,s=L.src=c.createMediaStreamSource(L.ms);const a=L.an=c.createAnalyser();a.fftSize=512;s.connect(a);const f=L.lp=c.createBiquadFilter();f.type='lowpass';f.frequency.value=2e4;f.Q.value=.3;L.g=c.createGain();L.g.gain.value=0;s.connect(f).connect(L.g);let e=L.g;if(c.createStereoPanner){L.pn=c.createStereoPanner();e.connect(L.pn);e=L.pn}e.connect(o)}
const TD=new Float32Array(512);const level=a=>{if(!a)return 0;a.getFloatTimeDomainData(TD);let s=0;for(let i=0;i<512;i++)s+=TD[i]*TD[i];return Math.sqrt(s/512)};
// 走近才聽得到：五公尺內正常，四十公尺外聽不到，隔牆會悶
function place(M,L,t){let g=1,lp=2e4,pan=0;if(set.near&&!(M.car&&M.car===(G.drv||G.ride))){const P=G.P;let dz=M.z-P.z;if(Math.abs(dz)>UZ/2){dz-=Math.sign(dz)*UZ;g=.45;lp=900}const dx=M.x-P.x,d=Math.hypot(dx,dz);g*=d<5?1:d>40?0:(1-(d-5)/35)**1.5;if(d>8)lp=Math.min(lp,Math.max(1400,15000*Math.exp(-d/22)));if(lp>900&&d>2.5&&ear.occ?.(M.x,M.z)){lp=Math.min(lp,1500);g*=.75}pan=Math.max(-.7,Math.min(.7,(dx*Math.cos(ear.az)-dz*Math.sin(ear.az))/14))}if(shh.has(M.id))g=0;L.g.gain.setTargetAtTime(g,t,.08);L.lp.frequency.setTargetAtTime(lp,t,.08);L.pn?.pan.setTargetAtTime(pan,t,.08)}

// ---- 連線
const ga=pc=>new Promise(r=>{if(pc.iceGatheringState=='complete')return r();const t=setTimeout(r,1800);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState=='complete'){clearTimeout(t);r()}})});
const thin=s=>s.replace(/useinbandfec=1/g,'useinbandfec=1;usedtx=1;maxaveragebitrate=28000');
function shut(m,k){const L=m.get(k);if(!L)return;m.delete(k);clearTimeout(L.to);L.pc.onconnectionstatechange=L.pc.ontrack=null;try{L.pc.close()}catch{}for(const n of[L.src,L.lp,L.g,L.pn])try{n?.disconnect()}catch{}if(L.el){L.el.srcObject=null;L.el=null}/* 這條線斷了，幫別人轉的也一起收掉，讓對方重新來要 */if(m===D)for(const[q,f]of[...F])if(f.from===k||f.dst===k)drop(q)}
const drop=q=>{const f=F.get(q);if(f){shut(F,q);send(f.dst,{k:'sx',v:f.from})}};
function mk(m,k,i,x={}){shut(m,k);const pc=new RTCPeerConnection({iceServers:self.__rt?[]:ICE}),L={pc,i,t:now(),ok:false,...x};m.set(k,L);
 pc.ontrack=e=>{if(L.tx)return;L.tr=e.track;L.ms=new MediaStream([e.track]);/* 有的瀏覽器要接一個靜音的播放器，聲音才會進得來 */const a=L.el=new Audio();a.muted=true;a.srcObject=L.ms;a.play?.().catch(()=>{});try{wire(L)}catch(q){console.error(q)}};
 pc.onconnectionstatechange=()=>{if(m.get(k)!==L)return;const s=pc.connectionState;if(s=='connected'){L.ok=true;L.bad=0;clearTimeout(L.to);if(m===D){const M=mate(k);if(M){M.vn=0;M.vb=false}shut(V,k)}}else if(s=='failed')lost(m,k,L);else if(s=='disconnected'){clearTimeout(L.to);L.to=setTimeout(()=>{if(pc.connectionState!='connected')lost(m,k,L)},7000)}};
 L.to=setTimeout(()=>{if(!L.ok)lost(m,k,L)},12000);return L}
function lost(m,k,L){if(m.get(k)!==L)return;if(m===F)return drop(k);shut(m,k);if(m===D){const M=mate(k);if(M){M.vn=(M.vn||0)+1;M.vt=now()+1500*M.vn;if(M.vn>1)M.vb=true}}}
const okL=(m,k,L)=>m.get(k)===L;
async function dial(M){if(self.__rt?.nv?.(G.net.me,M.id)){M.vn=9;M.vb=true;return}const i=uid(),L=mk(D,M.id,i);try{L.s=L.pc.addTransceiver('audio',{direction:'sendrecv'}).sender;if(mic)await L.s.replaceTrack(track());await L.pc.setLocalDescription(await L.pc.createOffer());await ga(L.pc);if(okL(D,M.id,L))send(M.id,{k:'of',i,d:L.pc.localDescription.sdp})}catch(e){console.error(e);lost(D,M.id,L)}}
// 有人要聽另一個連不到的人：把收到的聲音再送過去
async function fwd(from,to){const q=from+'>'+to,S=D.get(from);if(!S?.ok||!S.tr||!mate(to)||F.has(q))return;const i=uid(),L=mk(F,q,i,{tx:1,from,dst:to});try{L.pc.addTransceiver(S.tr,{direction:'sendonly',streams:[S.ms]});await L.pc.setLocalDescription(await L.pc.createOffer());await ga(L.pc);if(okL(F,q,L))send(to,{k:'so',v:from,i,d:L.pc.localDescription.sdp})}catch(e){console.error(e);drop(q)}}
async function answer(M,m,k,o,kind){if(m===D&&self.__rt?.nv?.(G.net.me,M.id))return;const L=mk(m,k,o.i);try{await L.pc.setRemoteDescription({type:'offer',sdp:thin(o.d)});if(m===D){const t=L.pc.getTransceivers()[0];t.direction='sendrecv';L.s=t.sender;if(mic)await L.s.replaceTrack(track())}await L.pc.setLocalDescription(await L.pc.createAnswer());await ga(L.pc);if(okL(m,k,L))send(M.id,{k:kind,i:o.i,d:L.pc.localDescription.sdp,...(o.v?{v:o.v}:{})})}catch(e){console.error(e);lost(m,k,L)}}
const RX={
 st(o,M){M.vs={m:o.m|0,u:o.u?1:0};if(o.h){shut(D,M.id);M.vn=0;M.vb=false;M.vt=0;M.vh=1;send(M.id,st())}if(!o.m)shut(D,M.id)},
 of(o,M){if(set.on)answer(M,D,M.id,o,'an')},
 an(o,M){const L=D.get(M.id);if(L?.i===o.i)L.pc.setRemoteDescription({type:'answer',sdp:thin(o.d)}).catch(e=>{console.error(e);lost(D,M.id,L)})},
 rq(o,M){if(G.auth)fwd(o.of,M.id)},
 so(o,M){if(set.on&&!M.no&&!D.get(o.v)?.ok)answer(M,V,o.v,o,'sa')},
 sa(o,M){const q=o.v+'>'+M.id,L=F.get(q);if(L?.i===o.i)L.pc.setRemoteDescription({type:'answer',sdp:thin(o.d)}).catch(()=>drop(q))},
 sx(o,M){if(!M.no)shut(V,o.v)}};
G.hooks.vc=(o,M)=>{if(M&&can())RX[o.k]?.(o,M)};

// ---- 麥克風
const WHY={NotAllowedError:touch?'沒有麥克風權限。到手機設定，打開這個程式的麥克風':'沒有麥克風權限。點網址列左邊的圖示，允許麥克風',NotFoundError:'找不到麥克風',NotReadableError:'麥克風正被別的程式使用',OverconstrainedError:'找不到選的那支麥克風'};
async function take(quiet){if(busy)return false;const md=navigator.mediaDevices;if(!md?.getUserMedia){ui.toast('這個瀏覽器不能用麥克風',1);return false}busy=true;draw();let s=null;try{s=await md.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1,...(set.dev?{deviceId:{ideal:set.dev}}:{})}})}catch(e){busy=false;draw();ui.toast(self.qyApp&&e.name=='NotAllowedError'?'沒有麥克風權限。到 Windows 設定的「隱私權」打開麥克風':WHY[e.name]||'麥克風打不開',1);redo();return false}busy=false;
 /* 等權限的時候已經離開房間，就不要留著 */if(!net()){s.getTracks().forEach(t=>t.stop());draw();return false}
 free();mst=s;/* 送出去的是複製的那一份，原本的只拿來看音量，沒按說話鍵時也測得到 */const raw=s.getAudioTracks()[0];mic=raw.clone();mic.enabled=false;raw.onended=()=>{if(mic&&mst===s){give();ui.toast('麥克風拔掉了',1)}};unlock();const c=au();if(c)try{lvS=[c.createMediaStreamSource(s),c.createAnalyser()];lvS[1].fftSize=512;lvS[0].connect(lvS[1])}catch{lvS=null}
 for(const L of D.values())L.s?.replaceTrack(mic).catch(()=>{});apply();news();redo();if(!quiet&&!told){told=true;ui.toast(set.way=='ptt'?touch?'麥克風開了。按著按鈕說話':`麥克風開了。按住 ${Ks.t('KeyU')} 說話`:touch?'麥克風開了，再按一下就靜音':`麥克風開了，按 ${Ks.t('KeyU')} 靜音`)}return true}
function free(){if(mst)for(const t of mst.getTracks()){t.onended=null;t.stop()}mic?.stop();try{lvS?.[0].disconnect()}catch{}mst=mic=lvS=null;myL=0}
function give(){free();hold=false;muted=false;for(const L of D.values())L.s?.replaceTrack(null).catch(()=>{});news();draw();redo()}
const asked=async()=>{try{return(await navigator.permissions.query({name:'microphone'})).state}catch{return'prompt'}};
// 按下、放開說話鍵（鍵盤和畫面上的按鈕都走這裡）
export async function down(){if(!net()||!G.net.on||!can())return;if(!set.on)return ui.open('vox');if(set.way=='ptt')hold=true;if(!mic){if(busy)return;/* 電腦上滑鼠可能鎖在畫面裡，瀏覽器跳出來的詢問會按不到，先開設定畫面 */if(!touch&&await asked()!='granted'){hold=false;return ui.open('vox')}muted=false;await take();return}if(set.way=='open'){muted=!muted;sfx('click',.5,muted?.8:1.2);news()}apply()}
export function up(){if(!hold)return;hold=false;apply()}
const redo=()=>{if(ui.now()=='vox')ui.redraw()};
export const cmd={
 on(){set.on=set.on?0:1;keep();if(!set.on){give();for(const k of[...D.keys()])shut(D,k);for(const k of[...V.keys()])shut(V,k)}news();draw()},
 mic(){if(mic)give();else{muted=false;take()}},mute(){muted=!muted;news();apply()},
 way(v){set.way=v;hold=false;muted=false;keep();news();apply()},near(v){set.near=+v;keep()},
 dev(v){set.dev=devs[+v]?.deviceId||'';keep();if(mic)take(1)},
 shh(id){shh.has(id)?shh.delete(id):shh.add(id)},
 re(){for(const m of[D,V])for(const k of[...m.keys()])shut(m,k);for(const M of G.mates){M.vn=0;M.vb=false;M.vt=0;if(M.vh)send(M.id,st(1))}}};
export const vol=v=>{set.v=v;keep();if(out)out.gain.value=v};
let devs=[];export const mics=async()=>{try{const L=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind=='audioinput'&&d.label&&d.deviceId!='communications');const k=L.map(d=>d.deviceId).join();if(k!==devs.map(d=>d.deviceId).join()){devs=L;redo()}}catch{}return devs};
export const info=()=>({on:!!set.on,mic:!!mic,busy,muted,live:live(),way:set.way,near:set.near,v:set.v,devs,dev:mst?.getAudioTracks()[0]?.getSettings?.().deviceId||set.dev});
export const isShh=id=>shh.has(id);
// 名單上寫的字
export const say=M=>{const s=M.vs;if(!s)return'';if(!s.m)return'關掉語音';if(!set.on)return'';if(shh.has(M.id))return'你把他靜音了';const c=D.get(M.id)?.ok||V.get(M.id)?.ok;if(s.m==2)return c?(s.u?'麥克風靜音':'麥克風開著')+(D.get(M.id)?.ok?'':'（房主轉送）'):M.vb?'語音連不上':'語音連線中…';return mic&&!c&&M.vb?'語音連不上':'麥克風沒開'};

// ---- 畫面上的按鈕
const B=$('#vox'),IC='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3Z" fill="currentColor"/><path d="M6 11.5a6 6 0 0 0 12 0M12 17.5V21M8.5 21h7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path class="x" d="M4 4l16 16" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';B.innerHTML=IC+(touch?'':'<kbd></kbd>');
let bk='',pk='';function draw(){const l=live(),k=!mic?busy?'w':'off':l?'on':set.way=='ptt'?'rdy':'mut';if(k!==bk){bk=k;B.className=k;B.setAttribute('aria-label',{w:'等待麥克風',off:'打開麥克風',on:'正在說話',rdy:'按住說話',mut:'取消靜音'}[k])}}
function seat(){const T=$('#talk'),h=T.hidden||!set.on||!can();if(B.hidden!==h)B.hidden=h;if(h||T.offsetParent===null)return;const k=T.offsetLeft+T.offsetWidth+6+','+T.offsetTop+','+T.offsetHeight;if(k!==pk){pk=k;const[a,b,c]=k.split(',');B.style.left=a+'px';B.style.top=b+'px';B.style.height=c+'px'}if(!touch){const e=B.lastChild,t=Ks.t('KeyU');if(e.textContent!==t)e.textContent=t}}
B.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();unlock();try{B.setPointerCapture(e.pointerId)}catch{}down()});for(const n of['pointerup','pointercancel','lostpointercapture'])B.addEventListener(n,up);B.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('blur',up);document.addEventListener('visibilitychange',()=>{if(document.hidden)hold=false;apply()});
// 切到別的視窗時，還在語音的話繼續聽得到隊友（遊戲的聲音照樣關掉）
bg.f=()=>run&&[...D.values(),...V.values()].some(L=>L.ok);

// ---- 每 0.12 秒看一次：該連的連、該收的收、誰在說話
function stop(){run=false;free();hold=muted=false;sent='';shh.clear();for(const m of[D,V,F])for(const k of[...m.keys()])shut(m,k);draw()}
let n=0;function tick(){const N=net();if(!N||!can()){if(run&&(!G.net||G.title)){stop();seat()}if(!B.hidden)seat();return}run=true;n++;const go=N.rdy;const t=now(),T=au()?.currentTime,ids=new Set();
 for(const M of G.mates){ids.add(M.id);if(!M.on||!go)continue;if(!M.vh){M.vh=1;send(M.id,st(1))}const s=M.vs,L=D.get(M.id),need=set.on&&s?.m&&(mic||s.m==2);
  if(need&&!L&&N.me<M.id&&!((M.vn||0)>3)&&t>(M.vt||0))dial(M);
  /* 直接連不上：請房主轉 */if(need&&!L?.ok&&M.no&&!G.auth&&s.m==2&&!V.has(M.id)&&(M.vb||t-(M.vw=M.vw||t)>6000)&&t>(M.vq||0)){M.vq=t+8000;const h=G.mates.find(m=>!m.no);if(h)send(h.id,{k:'rq',of:M.id})}if(L?.ok||!need)M.vw=0;
  const R=L?.ok?L:V.get(M.id);let v=0;if(R?.ok){if(!R.g)try{wire(R)}catch(e){console.error(e)}if(R.g&&T!=null){place(M,R,T);v=level(R.an)}}if(v>.012)M.vk=t+380;const tk=t<(M.vk||0)&&!shh.has(M.id);if(tk!==!!M.tk)M.tk=tk}
 for(const m of[D,V])for(const k of[...m.keys()])if(!ids.has(k))shut(m,k);for(const[q,f]of[...F])if(!ids.has(f.from)||!ids.has(f.dst))drop(q);
 for(const e of document.querySelectorAll('#mate [data-m]'))e.classList.toggle('spk',!!mate(e.dataset.m)?.tk);
 myL=mic&&lvS?level(lvS[1]):0;if(live()&&myL>.012)myT=t+300;B.classList.toggle('hot',t<myT);const b=$('#vlv');if(b)b.style.width=Math.min(100,(mic?myL:0)*700).toFixed(0)+'%';if(n%6==1){seat();draw()}}
setInterval(()=>{try{tick()}catch(e){console.error(e)}},120);
export const dbg=()=>({D:[...D].map(([k,L])=>[k,L.pc.connectionState,L.ok]),V:[...V].map(([k,L])=>[k,L.pc.connectionState]),F:[...F].map(([k,L])=>[k,L.pc.connectionState]),myL,lv:Object.fromEntries([...D,...V].filter(([,L])=>L.an).map(([k,L])=>[k,+level(L.an).toFixed(4)])),g:Object.fromEntries([...D,...V].filter(([,L])=>L.g).map(([k,L])=>[k,+L.g.gain.value.toFixed(3)]))});
