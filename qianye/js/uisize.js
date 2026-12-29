// 3.0 介面大小：畫面上每一塊都能自己放大縮小。大小存在 G.M.uz，跟著帳號設定走
// 放大之後，旁邊和下面的東西會自動讓開；超出畫面就縮到剛好放得下
import {G} from './actors.js';
import * as Ks from './keys.js';
const $=s=>document.querySelector(s);
export const PART=[['all','整體',[],'全部一起放大或縮小'],['st','狀態條',['stat','mood'],'血量、體力、飢餓、口渴'],['mp','小地圖',['mini'],''],['tk','任務和提示',['obj','guide','toasts','cast','paper','mate','talk','vox','say','boss'],'任務、教學、訊息、隊友'],['ck','時間',['clock'],''],['mn','選單按鈕',['menu'],'地圖、背包、設定那一排'],['wp','武器和物品欄',['wpn','hb'],''],['pr','互動按鈕',['prompt','more','busy'],'靠近東西時跳出來的按鈕'],['bt','動作按鈕',['pad'],'攻擊、推開、蹲下',1],['sk','搖桿',['stick'],'',1],['pn','視窗文字',[],'背包、製作、設定這些視窗']];
const LO=.6,HI=1.8,cl=(v,a,b)=>v<a?a:v>b?b:v;
const uz=()=>G.M.uz||(G.M.uz={});
export const raw=k=>uz()[k]||1;
export const z=k=>cl(raw('all')*(k=='all'?1:raw(k)),.5,2.4);
const ID={};for(const[k,,L]of PART)for(const i of L)ID[i]=k;const EL=Object.keys(ID).map(i=>[$('#'+i),ID[i],i]).filter(e=>e[0]);
let touch=false,cmp=()=>false,on=false;
// 手機的按鈕和搖桿本來就能縮放，直接換算成那兩個變數
export function vars(b,c,base){touch=document.body.classList.contains('touch');cmp=c;let p=base*z('bt'),s=base*z('sk');const W=innerWidth,k=(W-24)/(190*p+120*s);if(k<1){p*=k;s*=k}if(W>innerHeight)p=Math.min(p,(innerHeight-100)/190);b.style.setProperty('--bs',p.toFixed(3));b.style.setProperty('--ss',s.toFixed(3));b.style.setProperty('--lb',Math.max(p,s).toFixed(3));b.style.setProperty('--pz',z('pn').toFixed(3));fit(1)}
const any=()=>{const m=uz();for(const k in m)if(k!='pn'&&Math.abs(m[k]-1)>.004)return true;return false};
const put=(e,s,x,y,ox,oy)=>{const q=Math.abs(s-1)<.004&&Math.abs(x)<.5&&Math.abs(y)<.5,k=q?'':`${s.toFixed(3)},${x|0},${y|0},${ox}${oy}`;if(e._uz===k)return;e._uz=k;e.style.scale=q?'':s.toFixed(3);e.style.translate=q?'':`${Math.round(x)}px ${Math.round(y)}px`;e.style.transformOrigin=q?'':`${ox} ${oy}`};
export function fit(){if(!any()){if(on){on=false;for(const[e]of EL)put(e,1,0,0,'0','0')}return}on=true;const W=innerWidth,H=innerHeight,C=cmp(),A=[];
 for(const[e,k,id]of EL){if(e.offsetParent===null||!e.offsetWidth)continue;let w=e.offsetWidth,h=e.offsetHeight,L=e.offsetLeft,T=e.offsetTop,s=z(k),fx=0;const m=/matrix\(([^)]+)\)/.exec(getComputedStyle(e).transform),q=m?m[1].split(',').map(Number):[1,0,0,1,0,0];const c=Math.abs(q[4]+w/2)<2;if(c)L-=w/2;if(C&&(id=='pad'||id=='stick')){fx=1;s=1;if(id=='pad'){L+=w-w*q[0];T+=h-h*q[3];w*=q[0];h*=q[3]}}
  A.push({e,id,w,h,L,T,s,fx,c,hx:c?'C':id=='vox'||L+w/2<W/2?'L':'R',v:T+h/2<H*.52?'T':'B',dx:0,dy:0})}
 const X0=o=>o.hx=='L'?o.L+o.dx:o.hx=='R'?o.L+o.w-o.w*o.s+o.dx:o.L+o.w/2-o.w*o.s/2,Y0=o=>o.v=='T'?o.T+o.dy:o.T+o.h-o.h*o.s+o.dy,X1=o=>X0(o)+o.w*o.s,Y1=o=>Y0(o)+o.h*o.s,lap=(a,b,c,d)=>a<d-1&&c<b-1;
 const D=[],lim=(o,v)=>{o.s=Math.max(Math.min(o.s,1),Math.min(o.s,v))};const grow=(g,n)=>g<=0?n>16?0:g:Math.max(0,g-Math.max(0,n-7));
 // 先排下面的，再排右上、左上、中間
 const ord=o=>(o.v=='B'?0:10)+({R:1,L:2,C:3})[o.hx];A.sort((a,b)=>ord(a)-ord(b)||(a.v=='T'?a.T-b.T:b.T+b.h-a.T-a.h));
 for(const o of A){if(!o.fx){const Vy=[],Vx=[];for(const p of D){if(p.v!==o.v)continue;/* 上下疊著的：往外推或往內收 */const n=o.v=='T'?o.T-(p.T+p.h):p.T-(o.T+o.h);if(n>-4){const nat=lap(p.L,p.L+p.w,o.L,o.L+o.w);if(nat||lap(X0(p),X1(p),X0(o),X1(o))){const g=(o.v=='T'?p.dy:-p.dy)+p.h*(p.s-1),q=grow(g,n);Vy.push(nat?q:Math.max(0,q))}}
    else if(p.hx===o.hx&&o.hx!='C'){const m=o.hx=='L'?o.L-(p.L+p.w):p.L-(o.L+o.w);if(m>-4)Vx.push(grow((o.hx=='L'?p.dx:-p.dx)+p.w*(p.s-1),m))}}
   if(Vy.length)o.dy=Math.max(...Vy)*(o.v=='T'?1:-1);if(Vx.length)o.dx=Math.max(...Vx)*(o.hx=='L'?1:-1);
   // 不能超出畫面，也不能壓到對面的東西
   lim(o,(o.v=='T'?H-6-o.T-o.dy:o.T+o.h+o.dy-6)/o.h);lim(o,(o.hx=='L'?W-6-o.L-o.dx:o.hx=='R'?o.L+o.w+o.dx-6:W-12)/o.w);
   for(const p of D){if(p.hx===o.hx&&o.hx!='C'&&p.v===o.v)continue;if(!lap(X0(p),X1(p),X0(o),X1(o))||!lap(Y0(p),Y1(p),Y0(o),Y1(o)))continue;if(lap(p.L,p.L+p.w,o.L,o.L+o.w)&&p.v!==o.v){lim(o,(o.v=='T'?Y0(p)-6-Y0(o):Y1(o)-6-Y1(p))/o.h)}else{const x=o.hx=='L'?X0(p)-6-X0(o):o.hx=='R'?X1(o)-6-X1(p):2*Math.min(Math.abs(X0(p)-o.L-o.w/2),Math.abs(o.L+o.w/2-X1(p)))-12;lim(o,x/o.w)}}}
  D.push(o)}
 for(const o of A)if(!o.fx)put(o.e,o.s,o.dx,o.dy,o.hx=='R'?'100%':'0',o.v=='T'?'0':'100%');for(const[e]of EL)if(e._uz&&!A.some(o=>o.e===e&&!o.fx))put(e,1,0,0,'0','0')}

// ================= 調整畫面 =================
let ed=null;export const editing=()=>!!ed;
const parts=()=>PART.filter(p=>!p[4]||touch);
export function edit(o){if(ed)return;const D=document,B=D.body;const c=D.createElement('div');c.id='uz';c.innerHTML=`<h4>介面大小<small>${touch?'點':'點'}畫面上的區塊就能調</small></h4><div class="un"><button data-u="-1" aria-label="上一個">‹</button><div><b></b><small></small></div><button data-u="1" aria-label="下一個">›</button></div><div class="ur"><button data-s="-1" aria-label="縮小">−</button><input type="range" min="${LO}" max="${HI}" step=".05" aria-label="大小"><button data-s="1" aria-label="放大">＋</button></div><em></em><div class="ub"><button data-r="1">這一塊恢復</button><button data-r="2">全部恢復</button><button class="go" data-r="0">完成</button></div>`;
 ed={o,c,i:0,rs:[],hud:$('#hud').hidden};B.append(c);B.classList.add('uzm');const keep=(e,p,v)=>{if(!e)return;const old=e[p];ed.rs.push(()=>{e[p]=old});e[p]=v};if(ed.hud)keep($('#hud'),'hidden',false);
 // 平常藏起來的也先擺出來看
 const P=$('#prompt'),pp=$('#prompt .p');if(P.hidden){keep(P,'hidden',false);keep(pp,'innerHTML',`${touch?'':Ks.kbd('KeyE')}<b>打開</b><small>冰箱</small>`)}if(touch)for(const k of['rel','heal','thr','fire','shv','crh'])keep($('#pad .'+k),'hidden',false);if(!$('#obj').textContent.trim())keep($('#obj'),'innerHTML','<p class="c1">任務會寫在這裡</p>');{const t=D.createElement('div');t.textContent='訊息會出現在這裡';t.className='uzt';$('#toasts').append(t);ed.rs.push(()=>t.remove())}
 const s=c.querySelector('input');s.oninput=()=>set(+s.value);c.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.u)pick(ed.i+ +b.dataset.u);else if(b.dataset.s)set(raw(cur()[0])+ +b.dataset.s*.05);else if(b.dataset.r=='0')done();else if(b.dataset.r=='1')set(1);else{G.M.uz={};set(1)}});
 ed.dn=e=>{if(c.contains(e.target))return;e.preventDefault();e.stopImmediatePropagation();let h=null;for(const[k,,L]of parts())for(const i of L){const q=$('#'+i);if(!q||q.offsetParent===null)continue;const r=q.getBoundingClientRect();if(e.clientX>r.left-8&&e.clientX<r.right+8&&e.clientY>r.top-8&&e.clientY<r.bottom+8){const a=r.width*r.height;if(!h||a<h[1])h=[k,a]}}if(h)pick(parts().findIndex(p=>p[0]==h[0]))};
 ed.kd=e=>{e.stopImmediatePropagation();if(e.code=='Escape'||e.code=='Enter'){e.preventDefault();done()}else if(e.code=='ArrowLeft'||e.code=='ArrowRight'){if(e.target!==s){e.preventDefault();set(raw(cur()[0])+(e.code=='ArrowRight'?.05:-.05))}}else if(e.code=='Tab'){e.preventDefault();pick(ed.i+(e.shiftKey?-1:1))}};
 ed.up=e=>{if(!c.contains(e.target)){e.stopImmediatePropagation()}};addEventListener('pointerdown',ed.dn,true);addEventListener('mousedown',ed.dn,true);addEventListener('touchstart',ed.up,{capture:true,passive:true});addEventListener('keydown',ed.kd,true);addEventListener('wheel',ed.up,{capture:true,passive:true});addEventListener('contextmenu',ed.dn,true);addEventListener('click',ed.ck=e=>{if(!c.contains(e.target)){e.preventDefault();e.stopImmediatePropagation()}},true);pick(0)}
const cur=()=>parts()[ed.i];
function pick(i){const L=parts();ed.i=(i+L.length)%L.length;const p=cur(),c=ed.c;c.querySelector('.un b').textContent=p[1];c.querySelector('.un small').textContent=p[3];c.querySelector('.un small').hidden=!p[3];for(const[e]of EL)e.classList.toggle('uzs',p[2].includes(e.id));show()}
function show(){const p=cur(),v=raw(p[0]);ed.c.querySelector('input').value=v;ed.c.querySelector('em').textContent=Math.round(v*100)+'%'}
function set(v){const k=cur()[0];v=Math.round(cl(v,LO,HI)*20)/20;if(v===1)delete uz()[k];else uz()[k]=v;show();ed.o.lay()}
export function done(){if(!ed)return;const q=ed;ed=null;removeEventListener('pointerdown',q.dn,true);removeEventListener('mousedown',q.dn,true);removeEventListener('touchstart',q.up,{capture:true});removeEventListener('keydown',q.kd,true);removeEventListener('wheel',q.up,{capture:true});removeEventListener('contextmenu',q.dn,true);removeEventListener('click',q.ck,true);for(const f of q.rs.reverse())f();for(const[e]of EL)e.classList.remove('uzs');document.body.classList.remove('uzm');q.c.remove();q.o.done()}
