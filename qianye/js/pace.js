// 調速：量螢幕更新率和每格時間，跟不上就先降解析度，再降畫質；夠快就慢慢加回來。只管判斷，不碰畫面
const FL=[.55,.6,.7],SNAP=[24,30,40,48,50,60,72,75,90,100,120,144,165,180,240,360];
const med=a=>{const b=[...a].sort((x,y)=>x-y);return b[b.length>>1]};
const snap=h=>{let b=0;for(const s of SNAP)if(Math.abs(s-h)<Math.abs(b-h))b=s;return Math.abs(b-h)<b*.07?b:h};
export class Pace{
 // h：now()、cap() 目標幀數、lock() 玩家自己選的畫質（null＝自動）、canQ() 現在能不能換畫質、set(q,rs)、tip(種類,幀數)
 constructor(h){this.h=h;this.xd=0;this.xw=25000;this.xh=0;this.hz=60;this.q=1;this.rs=1;this.fps=60;this.lt=0;this.lr=-1e9;this.k=0;this.iv=[];this.m=0;this.clear()}
 clear(){this.f=[];this.s=0;this.bad=this.good=this.sad=0;this.base=null;this.top=1;this.hold=0;this.wt=30000;this.skip=1}
 // 停畫幾格，量螢幕真正的更新率。遊戲慢的時候量到的間隔不準，不能拿來當更新率
 probe(n=14){this.m=n;this.mv=[]}
 get div(){return Math.max(1,Math.ceil(this.hz/(this.h.cap()*1.5)-.08))+this.xd}
 get goal(){return Math.max(1000*this.div/this.hz,1000/Math.min(60,this.h.cap()*1.02))}
 // 手機：已經降到底還是忽快忽慢時，改成固定一個比較低但穩定的速度，看起來比 60、35、50 跳來跳去順很多。之後會再試著加回來
 steady(m,now){const d=this.div+1,t=1000*d/this.hz;if(!this.h.phone||this.xd||t>34||m>t*1.5)return false;this.xd=1;this.xh=now+this.xw;this.xw=Math.min(6e5,this.xw*2);this.k=0;this.f=[];this.s=0;this.skip=1;this.bad=this.good=0;return true}
 beat(t){const d=t-this.lt;this.lt=t;if(this.m){this.m--;if(this.mv.length||this.m<11)this.mv.push(d);if(!this.m){const v=this.mv.filter(d=>d>2&&d<60);if(v.length>4){this.hz=snap(1000/med(v));this.clear()}}this.k=0;return!this.m}
  // 平常只會往上修：偶爾出現更短的間隔，表示螢幕其實更快
  if(d>2&&d<60){this.iv.push(d);if(this.iv.length>=60){const p=this.iv.sort((a,b)=>a-b)[6];this.iv.length=0;if(1000/p>this.hz*1.12)this.hz=snap(1000/p)}}
  // 照時間算，不照次數算：慢的時候瀏覽器叫得比較少，照次數會多跳一格
  const n=this.div;if(n>1&&t-this.lr<(n-.5)*1000/this.hz)return false;this.lr=t;return true}
 set(q,rs){this.q=q;this.rs=rs;this.skip=1;this.f=[];this.s=0;this.h.set(q,rs)}
 // 每畫一格呼叫一次，ms 是和上一格的間隔
 frame(ms){this.f.push(ms);this.s+=ms;if(this.s<800||this.f.length<6&&this.s<2500)return;const a=this.f.sort((x,y)=>x-y),n=Math.max(1,a.length-Math.ceil(a.length*.1));let m=0;for(let i=0;i<n;i++)m+=a[i];m/=n;this.fps=1000*a.length/this.s;this.f=[];this.s=0;this.ms=m;if(this.skip){this.skip--;return}
  const e=this.goal,L=this.h.lock(),now=this.h.now();
  if(L!=null){/* 自己選的畫質不換；高畫質連解析度都不動，只提醒 */if(m>Math.max(24,e*1.4)){if(++this.sad==8)this.h.tip('lock',this.fps)}else this.sad=0;if(L>1)return}
  if(m>e*1.15){this.good=0;if(++this.bad>=(m>e*2.6?1:2)){this.bad=0;this.lower(m,e,now,L!=null)}return}
  this.bad=0;this.base=null;if(this.xd&&now>this.xh&&m<e*1.06&&(this.h.cost?.()??0)<1000*(this.div-1)/this.hz*.6){this.xd=0;this.skip=1;this.good=0;return}if(m<e*1.06&&!this.xd&&this.rs<1&&++this.good>=8){this.good=0;const top=now>this.hold?1:this.top;if(this.rs+.06<=top)this.set(this.q,Math.min(1,this.rs+.08))}}
 lower(m,e,now,lk){/* 手機的瓶頸在程式（不是畫面）時，降解析度只會變糊不會變快，直接改成穩定的速度 */if(this.h.phone){const c=this.h.cost?.()||0;if(c>e*.8&&m<c*1.6+3){if(!this.steady(m,now))this.bad=-5;return}}const B=this.base||(this.base={m,q:this.q,rs:this.rs}),fl=FL[this.q];
  if(this.rs>fl+.02){const r=Math.max(fl,this.rs-(m>e*1.8?.24:.12));/* 這一級撐不住，隔越來越久才再試一次 */this.top=Math.max(fl,this.rs-.07);this.wt=Math.min(6e5,this.wt*2);this.hold=now+this.wt;return this.set(this.q,r)}
  if(this.q>0&&!lk){if(!this.h.canQ())return;this.top=1;this.hold=0;this.wt=30000;this.set(this.q-1,1);this.h.tip('down',this.fps);return}
  if(this.steady(m,now))return;
  // 降到底還是一樣慢：瓶頸不在畫面。更新率被鎖住的話，把畫質還回去
  if(m>B.m*.86&&B.m<45&&(B.q!==this.q||B.rs-this.rs>.1)){this.hz=snap(1000*this.div/m);this.base=null;return this.set(B.q,B.rs)}
  if(!this.low){this.low=1;this.h.tip('floor',this.fps)}}}
