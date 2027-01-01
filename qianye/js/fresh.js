// 食材的期限：每一份都記得什麼時候壞。換地方放不會重新算，先拿的是最快到期的那份
// S.fzm 自己身上的、S.fz[櫃子] 家裡和車上的：{食物:[[數量,壞掉的時間（分鐘）],…]}。多人時櫃子的由房主記
import {G} from './actors.js';
import {TN} from './town.js';
import {bldAt} from './stream.js';
import {ITEMS,FT} from './data.js';
import * as g from './game.js';
import * as Cu from './cure.js';
const DAY=1440,M6=360;
export const rot=k=>ITEMS[k]?.rot||0;
const spot=id=>{const f0=TN.fur.get(id),f=f0&&!f0.gone?f0:null,m=f?null:G.B.find(b=>b.fid==id);return{f,m,t:f?.t||m?.ft}};
// 自己的櫃子、箱子、車子、地上那堆才一份一份記
export const mine=id=>{const{f,m}=spot(id);return f?!!f.b.own:!!m||/^(B|c|d)/.test(id)};
// 停電時冰箱撐得久一點：停電越久才壞得越快，而且是放外面的三分之一
const warm=()=>g.gridOut()?Math.max(0,1.35*(1-g.gridFrac())-.35)/3:0;
// 這個地方現在壞的速度、平均的速度（1 是放在外面，0 是不會壞）
export function env(id){if(id=='me')return G.S?.inv.icebx>0?{r:1/3,a:1/3}:{r:1,a:1};if(id[0]=='c'&&!TN.fur.has(id)&&G.cars.some(c=>'c'+c.id==id&&c.d.on.ice&&c.fuel>1))return{r:0,a:0,cold:1};const{f,m,t}=spot(id);if(!t||!FT[t].cold)return{r:1,a:1};const z=f||m;if(g.powered(z.x,z.z)&&(!g.gridOn()||!g.gridOut()))return{r:0,a:0,cold:1};const a=warm(),o=Math.max(.04,1-g.gridFrac());return{r:g.powered(z.x,z.z)?0:Math.min(1/3,a/o),a,cold:1}}
// ---- 對帳：數量變少的先放進 pool，別的地方變多就接過去，接不到的才是新的
let gift_=[],nw_=[];const now=()=>performance.now();
const sum=L=>{let n=0;for(const b of L)n+=b[0];return n};
function add(L,n,e){e=Math.round(e);const q=L.find(b=>Math.abs(b[1]-e)<120);if(q){q[1]=Math.min(q[1],e);q[0]+=n}else L.push([n,e]);L.sort((a,b)=>a[1]-b[1]);while(L.length>8){let i=1,d=1e9;for(let j=1;j<L.length;j++)if(L[j][1]-L[j-1][1]<d){d=L[j][1]-L[j-1][1];i=j}L[i-1][0]+=L[i][0];L.splice(i,1)}}
function cut(L,n,o){while(n>0&&L.length){const q=Math.min(n,L[0][0]);o?.push([q,L[0][1]]);L[0][0]-=q;n-=q;if(L[0][0]<=0)L.shift()}}
function locs(){const S=G.S,o=[['me',S.inv,S.fzm||(S.fzm={})]],F=S.fz||(S.fz={});for(const id in S.cont){const c=S.cont[id];let h=!!F[id];if(!h)for(const k in c)if(rot(k)){h=true;break}if(!h||!mine(id))continue;o.push([id,c,F[id]||(F[id]={})])}for(const id in F)if(!S.cont[id])o.push([id,{},F[id]]);return o}
export function rec(){const S=G.S;if(!S||!TN.home)return;S.fzh??=S.min;const t=now(),L=locs(),pool={},up=[],don=[];gift_=gift_.filter(e=>t-e.t<15e3);nw_=nw_.filter(e=>t-e.t<15e3);
 for(const[id,c,F]of L){for(const k in F){const h=sum(F[k]),n=rot(k)?Math.max(0,c[k]||0):0;if(h>n)cut(F[k],h-n,pool[k]||(pool[k]=[]));if(!F[k].length)delete F[k]}for(const k in c)if(rot(k)&&c[k]>0){const h=F[k]?sum(F[k]):0;if(c[k]>h)up.push([id,F,k,c[k]-h])}}
 for(const[id,F,k,n0]of up){let n=n0;const B=F[k]||(F[k]=[]),P=pool[k];while(n>0&&P?.length){const q=Math.min(n,P[0][0]),e=P[0][1];add(B,q,e);if(G.net&&!G.auth&&id!='me')don.push([k,q,e]);P[0][0]-=q;n-=q;if(P[0][0]<=0)P.shift()}
  for(const e of gift_){if(n<=0)break;if(e.k!==k||e.n<=0)continue;const q=Math.min(n,e.n);add(B,q,e.e);e.n-=q;n-=q}
  if(n>0){const e=Math.round(S.min+rot(k)*DAY);add(B,n,e);if(G.net&&G.auth&&id!='me')nw_.push({id,k,n,e,t})}}
 for(const id in S.fz)if(!Object.keys(S.fz[id]).length)delete S.fz[id];if(don.length)G.ev({e:'frz',L:don})}
// 房主：隊友放進來的東西，期限跟著過來
export function gift(L){if(!Array.isArray(L))return;rec();for(const[k,n0,e]of L.slice(0,60)){let n=+n0;if(!rot(k)||!(n>0)||!(e<=G.S.min+rot(k)*DAY+5))continue;for(const q of nw_){if(n<=0)break;if(q.k!==k||q.n<=0)continue;const B=G.S.fz[q.id]?.[k],b=B?.find(b=>Math.abs(b[1]-q.e)<120);if(!b)continue;const m=Math.min(n,q.n,b[0]);b[0]-=m;if(b[0]<=0)B.splice(B.indexOf(b),1);add(B,m,e);q.n-=m;n-=m}if(n>0)gift_.push({k,n,e,t:now()})}}
// 每小時：放在冰的地方，期限往後延
export function hour(){if(!G.auth)return;rec();const S=G.S,F=S.fz,t=Math.max(0,Math.min(4320,S.min-S.fzh));S.fzh=S.min;for(const id in F){const r=env(id).r;if(r<1)for(const k in F[id])for(const b of F[id][k])b[1]=Math.round(b[1]+t*(1-r))}}
// 每天早上六點把過期的丟掉
export function toss(only,cb){rec();const S=G.S;const go=(c,F)=>{for(const k in F){const o=[];while(F[k].length&&F[k][0][1]<=S.min)o.push(F[k].shift());const n=Math.min(c[k]||0,sum(o));if(!F[k].length)delete F[k];if(n>0){c[k]-=n;if(!(c[k]>0))delete c[k];cb(k,n)}}};go(S.inv,S.fzm);if(!only)for(const id in S.fz)if(S.cont[id])go(S.cont[id],S.fz[id])}
let tT=0;export function tick(dt){if((tT-=dt)>0||!G.S||G.title)return;tT=1.3;rec()}
export const reset=()=>{gift_=[];nw_=[]};
// ---- 給畫面看的
const nx6=()=>{const m=G.S.min;return(Math.floor((m-M6)/DAY)+1)*DAY+M6};
// 還能過幾個早上。99 是冰著不會壞
export function left(e,a=1){if(!(a>.004))return 99;const E=G.S.min+(e-G.S.min)/a,m0=nx6();return Math.min(98,E<=m0?0:Math.ceil((E-m0)/DAY-1e-6))}
export const txt=d=>d>=99?'冰著':d<=0?(G.S.min%DAY<M6?'今早壞':'明早壞'):d+' 天';
export const cls=d=>d>=99?'ice':d<=0?'c0':d<=2?'c1':'c2';
export const say=d=>d>=99?'冰著，不會壞':d<=0?(G.S.min%DAY<M6?'今天早上就會壞':'明天早上就會壞'):`還能放 ${d} 天`;
// 某樣東西在哪些地方、各剩幾天：[[數量,天數,地方,冰著嗎]]
export function rows(k,ids){const S=G.S,o=[];if(!rot(k))return o;for(const id of ids){const F=id=='me'?S.fzm:S.fz?.[id];const B=F?.[k];if(!B)continue;const v=env(id);for(const[n,e]of B){const d=left(e,v.a),q=o.find(r=>r[1]==d&&r[2]==id);if(q)q[0]+=n;else o.push([n,d,id,v.cold?1:0])}}return o.sort((a,b)=>a[1]-b[1])}
export const soon=(k,ids)=>{const r=rows(k,ids);return r.length?r[0][1]:null};
export const ids=()=>['me',...Object.keys(G.S.fz||{})];
// 快到期的：兩天內會壞的，最急的排前面
export function hot(ids,d=2){const o=[],K=new Set();for(const id of ids)for(const k in(id=='me'?G.S.fzm:G.S.fz?.[id])||{})K.add(k);for(const k of K){let n=0,m=99;for(const[q,l]of rows(k,ids))if(l<=d){n+=q;m=Math.min(m,l)}if(n)o.push([k,n,m])}return o.sort((a,b)=>a[2]-b[2]||b[1]-a[1])}
