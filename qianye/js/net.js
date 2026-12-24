// 連線層：用房號在 Supabase Realtime 的廣播頻道找到對方，再讓兩支手機直接互連（WebRTC）。
// 直連不通（部分行動網路）就改走廣播轉送。兩條路都可能掉封包，重要訊息自己編號、重送。
const URL_='wss://pujvupwghochfklrgvtq.supabase.co/realtime/v1';
// 這兩把是可公開的用戶端金鑰，只拿來開廣播頻道，不讀寫資料表
const KEYS=['sb_publishable_jHEGIwFLfpGOriA-ijixGg_dytbHXQH','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB1anZ1cHdnaG9jaGZrbHJndnRxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTM4OTgzOTQsImV4cCI6MjEwOTQ3NDM5NH0.jN0UniBBgs1h_Lt9MEE2IJ-6uvxJo6T2zzLzRnZs9sQ'];
export const VER=6,MAXG=2; // 房主以外最多幾個人
const ICE=[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}];
const wait=ms=>new Promise(r=>setTimeout(r,ms)),now=()=>performance.now(),uid=()=>Math.random().toString(36).slice(2,10);
export const myId=()=>{let i;try{i=localStorage.getItem('qyfx-id');if(!i){i=uid();localStorage.setItem('qyfx-id',i)}}catch{i=uid()}return self.__rt?.id||i};
let mod=null;
// 頻道：同一個房號的人都在裡面，只負責收發
class Chan{constructor(code){this.code=code}
 async open(){mod=mod||await import('../vendor/realtime.js');let err=null;for(const k of KEYS){if(this.dead)return;try{await this.sub(k);return}catch(e){err=e;this.drop()}}throw err}
 sub(key){return new Promise((ok,no)=>{const c=this.cl=new mod.RealtimeClient(self.__rt?.url||URL_,{params:{apikey:key},timeout:8000});const ch=this.ch=c.channel('qyfx-'+this.code,{config:{broadcast:{self:false,ack:false}}});let done=false;const t=setTimeout(()=>{if(!done){done=true;no(new Error('timeout'))}},9000);ch.on('broadcast',{event:'s'},m=>this.sig?.(m.payload)).on('broadcast',{event:'d'},m=>{if(m.payload)this.data?.(m.payload)});ch.subscribe((s,e)=>{if(s=='SUBSCRIBED'){this.up=true;if(!done){done=true;clearTimeout(t);ok()}}else if(s=='CHANNEL_ERROR'||s=='TIMED_OUT'||s=='CLOSED'){this.up=false;if(!done){done=true;clearTimeout(t);no(e||new Error(s))}}});c.connect()})}
 drop(){try{this.ch?.unsubscribe();this.cl?.disconnect()}catch{}this.ch=this.cl=null;this.up=false}
 cast(ev,p){if(!this.up||!this.ch)return;try{this.ch.send({type:'broadcast',event:ev,payload:p})}catch{}}}
// 房主：一個頻道，每位隊友各一條連線
export class Room{constructor(code,on){this.host=true;this.id=myId();this.c=new Chan(code);this.on=on;this.links=[]}
 async open(){this.c.sig=m=>this.sig(m);this.c.data=p=>{if(p.f!==this.id)for(const l of this.links)l.recv(p,false)};await this.c.open();clearInterval(this.beat);this.beat=setInterval(()=>{for(const l of[...this.links])l.tick()},400)}
 get relays(){return this.links.filter(l=>l.sid&&!l.way).length}
 sig(m){if(!m||this.dead)return;if(m.k!='join'){for(const l of[...this.links])l.sig(m);return}
  if(m.v!==VER)return this.c.cast('s',{k:'no',to:m.id,why:'ver'});let l=this.links.find(l=>l.peer===m.id);const ok=()=>this.c.cast('s',{k:'ok',to:m.id,id:this.id,sid:l.sid});if(l&&l.fresh&&now()-l.fresh<6000&&!l.got)return ok();
  if(l)l.lost('re');else if(this.links.length>=MAXG){const old=this.links.find(l=>now()-l.last>9000);if(!old)return this.c.cast('s',{k:'no',to:m.id,why:'full'});old.lost('gone')}
  l=new Link(this.c,this.on,this);this.links.push(l);l.begin(m.id,uid());ok()}
 gone(l){const i=this.links.indexOf(l);if(i>=0)this.links.splice(i,1)}
 close(){if(this.dead)return;this.c.cast('s',{k:'bye',id:this.id});this.dead=true;this.c.dead=true;clearInterval(this.beat);for(const l of this.links){l.dead=true;l.closeRtc();l.sid=null}this.links=[];setTimeout(()=>this.c.drop(),500)}}
export class Link{
 constructor(chan,on,room){this.c=chan;this.on=on;this.room=room;this.host=!!room;this.id=myId();this.sid=null;this.peer=null;this.direct=false;this.reset()}
 reset(){this.q=[];this.seq=0;this.ack=0;this.rx=new Map();this.ofs=null;this.jit=40;this.last=now();this.dl=0;this.rtt=0;this.sent=new Map();this.parts={};this.sT=-1;this.pt=null}
 // 隊友端：開頻道、找房主
 static join(code,on){return new Link(new Chan(code),on)}
 async open(){this.c.sig=m=>this.sig(m);this.c.data=p=>{if(p.f!==this.id)this.recv(p,false)};await this.c.open();if(this.dead)return;this.beat=setInterval(()=>this.tick(),400);this.hello()}
 cast(ev,p){this.c.cast(ev,p)}
 async hello(){while(!this.dead&&!this.sid){this.cast('s',{k:'join',id:this.id,v:VER});await wait(1300)}}
 sig(m){if(!m||this.dead)return;if(m.k=='bye'){if(m.id===this.peer)this.lost('bye');return}
  if(m.to!==this.id)return;if(!this.host){if(m.k=='ok'&&!this.sid){this.begin(m.id,m.sid);this.rtc(true);return}if(m.k=='no')return this.on.no?.(m.why)}
  if(m.sid===this.sid){if(m.k=='offer')this.rtc(false,m.sdp);else if(m.k=='answer')this.pc?.setRemoteDescription({type:'answer',sdp:m.sdp}).catch(()=>{})}}
 begin(peer,sid){this.reset();this.peer=peer;this.sid=sid;this.fresh=now();this.got=false;this.tries=0;this.closeRtc();this.on.up?.(this)}
 lost(why){if(!this.sid)return;this.closeRtc();this.sid=null;this.room?.gone(this);this.on.lost?.(why,this);this.peer=null;if(!this.host&&!this.dead&&why!='bye')this.hello()}
 tick(){const t=now();if(!this.sid)return;const q=t-this.last;const w=q>4500;if(w!==!!this.weak){this.weak=w;this.on.weak?.(w,this)}if(q>22000)return this.lost('gone');if(!this.host&&!this.direct&&this.pc===null&&this.tries<5&&t>this.nx)this.rtc(true)}
 // ---- 直連
 closeRtc(){const p=this.pc;this.pc=null;this.dc=null;this.direct=false;this.nx=now()+9000;try{p?.close()}catch{}}
 async rtc(first,sdp){if(self.__rt?.relay||typeof RTCPeerConnection=='undefined'){this.pc=null;this.tries=9;return}this.closeRtc();const pc=this.pc=new RTCPeerConnection({iceServers:self.__rt?[]:ICE}),sid=this.sid;this.tries++;const hook=dc=>{dc.onopen=()=>{if(this.pc!==pc)return;this.dc=dc;this.direct=true;this.dl=now()};dc.onclose=()=>{if(this.dc===dc)this.closeRtc()};dc.onmessage=e=>{if(this.pc!==pc)return;this.dl=now();try{this.recv(JSON.parse(e.data),true)}catch(x){console.error(x)}}};
  pc.onconnectionstatechange=()=>{if(this.pc===pc&&/failed|closed/.test(pc.connectionState))this.closeRtc()};
  const ga=()=>new Promise(r=>{if(pc.iceGatheringState=='complete')return r();const t=setTimeout(r,1800);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState=='complete'){clearTimeout(t);r()}})});
  try{if(first){hook(pc.createDataChannel('g',{ordered:false,maxRetransmits:0}));await pc.setLocalDescription(await pc.createOffer());await ga();if(this.sid===sid)this.cast('s',{k:'offer',to:this.peer,sid,sdp:pc.localDescription.sdp});setTimeout(()=>{if(this.pc===pc&&!this.direct)this.closeRtc()},12000)}
   else{pc.ondatachannel=e=>hook(e.channel);await pc.setRemoteDescription({type:'offer',sdp});await pc.setLocalDescription(await pc.createAnswer());await ga();if(this.sid===sid)this.cast('s',{k:'answer',to:this.peer,sid,sdp:pc.localDescription.sdp})}}catch(e){if(this.pc===pc)this.closeRtc()}}
 // ---- 收送
 get ok(){return!!this.sid}
 get way(){return this.direct&&this.dc?.readyState=='open'&&now()-this.dl<3200}
 get hz(){return this.way?15:this.many?5:7}
 send(m){if(!this.sid)return;this.q.push({n:++this.seq,m,at:-1e9,len:JSON.stringify(m).length})}
 big(k,o){const s=JSON.stringify(o),n=Math.ceil(s.length/6000);for(let i=0;i<n;i++)this.send({e:'#',k,i,n,d:s.slice(i*6000,(i+1)*6000)})}
 flush(s){if(!this.sid)return;const t=now(),d=this.way,rto=d?240:900,p={f:this.id,i:this.sid,t:Math.round(t),a:this.ack};if(this.pt!=null)p.e=[this.pt,Math.round(t-this.pr)];if(s)p.s=s;const L=[];let n=0;for(const e of this.q){if(t-e.at<rto)continue;if(L.length&&n+e.len>9000)break;L.push([e.n,e.m]);e.at=t;n+=e.len}if(L.length)p.q=L;
  if(d&&this.dc.bufferedAmount<250000){try{this.dc.send(JSON.stringify(p));this.n1=(this.n1||0)+1;return}catch{}}this.cast('d',p);this.n2=(this.n2||0)+1}
 recv(p,dr){if(this.dead||p.i!==this.sid)return;const t=now();this.last=t;this.got=true;this.pt=p.t;this.pr=t;const d=t-p.t;if(this.ofs==null||d<this.ofs)this.ofs=d;else this.ofs+=(d-this.ofs)*.0015;this.jit+=(Math.min(400,d-this.ofs)-this.jit)*.06;if(p.e)this.rtt+=(Math.max(0,t-p.e[0]-p.e[1])-this.rtt)*.15;
  if(p.a)while(this.q.length&&this.q[0].n<=p.a)this.q.shift();
  if(p.s&&!(p.t<this.sT))this.sT=p.t,this.on.state?.(p.s,p.t,this);
  if(p.q){for(const[n,m]of p.q)if(n>this.ack)this.rx.set(n,m);while(this.rx.has(this.ack+1)){const m=this.rx.get(++this.ack);this.rx.delete(this.ack);try{if(m.e=='#'){const o=this.parts[m.k]=m.i?this.parts[m.k]||[]:[];o.push(m.d);this.on.part?.(m.k,o.length/m.n,this);if(o.length==m.n){delete this.parts[m.k];this.on.msg?.({e:m.k,d:JSON.parse(o.join(''))},this)}}else this.on.msg?.(m,this)}catch(x){console.error(x)}}}}
 // 對方時鐘的「現在」往回退一點，讓畫面平順
 view(){return now()-(this.ofs||0)-Math.min(420,(this.way?95:190)+this.jit*1.8)}
 close(){if(this.dead)return;this.cast('s',{k:'bye',id:this.id});this.dead=true;this.c.dead=true;clearInterval(this.beat);this.closeRtc();this.sid=null;setTimeout(()=>this.c.drop(),500)}}
// 時間軸緩衝：依對方時間插值
export class Track{constructor(n){this.n=n;this.b=[]}
 push(t,v){const b=this.b;if(b.length&&t<=b[b.length-1][0])return;b.push([t,v]);if(b.length>14)b.shift()}
 at(t,out){const b=this.b;if(!b.length)return null;let i=b.length-1;while(i>0&&b[i][0]>t)i--;const a=b[i],c=b[i+1];if(!c||t<=a[0]){// 沒有更新的就照最後速度往前推一點點
   const p=b[i-1],e=Math.min(160,t-a[0]);for(let k=0;k<this.n;k++)out[k]=p&&e>0&&k<2?a[1][k]+(a[1][k]-p[1][k])/(a[0]-p[0])*e:a[1][k];return out}const f=(t-a[0])/(c[0]-a[0]);for(let k=0;k<this.n;k++){let d=c[1][k]-a[1][k];if(k==2){d%=6.283185;if(d>3.1416)d-=6.283185;if(d<-3.1416)d+=6.283185}out[k]=a[1][k]+d*(k<2&&Math.abs(d)>9?1:f)}return out}}
