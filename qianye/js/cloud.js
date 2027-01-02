// 帳號與雲端存檔：登入同一個帳號，網頁和手機 App 會接著同一份進度玩。沒登入也能玩，只是進度留在這台。
// 判斷方式：記住上次對齊時的版本號和內容摘要。只有一邊有新進度就自動用新的，兩邊都有就讓玩家選。
import {G} from './actors.js';
import * as g from './game.js';
import {KEYS} from './net.js';
const URL_='https://pujvupwghochfklrgvtq.supabase.co/rest/v1/rpc/',K='qyfx-acc',SV=44,SLOTS=['solo','solo2','solo3','co','co2','co3'];
export const SITE='https://erica940215.github.io/-utopia-game/qianye/';
// 這幾項是裝置自己的設定，不跟著帳號走
const DEV=['vs','vm','q','fps','sf','ui','bs','ba','uz','kb','wz','mt','th','hl','qh'];
// Claude 的網頁連不到外面，只能用存檔碼
export const can=!self.claude;
let A=null,keyN=0,q=Promise.resolve(),nq=0,tried=-1e9,ver=0;const dirty={},last={};
export const C={st:'off',cf:null,at:0,old:{}}; // st：off 沒登入、ok、sync 同步中、net 沒網路、auth 要重新登入、cf 等玩家選、ver 雲端比較新
const ui=()=>G.ui,now=()=>performance.now();
const ld=()=>{try{A=JSON.parse(localStorage.getItem(K)||'null')}catch(e){A=null}return A},sv=()=>{try{localStorage.setItem(K,JSON.stringify(A))}catch(e){}};
export const on=()=>!!(can&&A?.token),me=()=>A?.token?{id:A.id,name:A.name}:null,busy=()=>nq>0;
// 一次只做一件事
const lock=f=>{nq++;const p=q.then(f).finally(()=>{nq--;paint()});q=p.catch(()=>{});return p};
export const settle=ms=>Promise.race([q,new Promise(r=>setTimeout(r,ms))]);
async function rpc(fn,b,keep){const c=new AbortController(),t=setTimeout(()=>c.abort(),15000);try{for(;;){const k=KEYS[keyN],h={'content-type':'application/json',apikey:k};if(keyN)h.authorization='Bearer '+k;const r=await fetch((self.__rt?.rpc||URL_)+fn,{method:'POST',headers:h,body:JSON.stringify(b),signal:c.signal,keepalive:!!keep,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});if(r.status==401&&keyN<KEYS.length-1){keyN++;continue}if(!r.ok)throw new Error('http '+r.status);return await r.json()}}finally{clearTimeout(t)}}
// ---- 內容摘要
const hash=s=>{let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return(4294967296*(2097151&b)+(a>>>0)).toString(36)};
const dev=()=>self.qyApp?'電腦版':location.host=='appassets.androidplatform.net'?'手機 App':matchMedia('(pointer:coarse)').matches?'手機網頁':'電腦網頁';
// 一格一份。輪迴、記憶這些共用的（M）跟著單人第 1 格走，舊版程式也讀得懂
function snap(s){const{t,raw}=g.rd(s),i=g.slotInfo(s),m=s=='solo',none=raw=='null';let mj='',k='0';if(m){const M={};for(const k of Object.keys(G.M).sort())if(!DEV.includes(k))M[k]=G.M[k];if(none&&!A?.rev?.solo&&!M.loops&&!M.pts&&!M.best&&!Object.keys(M.ends||{}).length)return null;mj=`"M":${JSON.stringify(M)},`;k=JSON.stringify([M.loops,M.pts,M.perks,M.ends])}else if(none&&!A?.rev?.[s])return null;/* 刪掉的格子，別台也要跟著清 */
 const j=`{${mj}"S":${raw}}`,h=hash(j);return{j,t,h,hs:hash(`[${raw},${k}]`),sh:hash(raw),info:{v:SV,h,dev:dev(),...i,t,loops:G.M.loops||0,pts:G.M.pts||0}}}
const based=(s,rev,L)=>{A.rev[s]=rev;A.h[s]=L.h;A.hs[s]=L.hs;(A.sh||(A.sh={}))[s]=L.sh;delete A.try?.[s];sv()};
const mine=(s,c,L)=>!!c.info?.h&&(c.info.h===L?.h||!!A.try?.[s]?.includes(c.info.h)); // 雲端那份就是這台送的
export const info=s=>snap(s)?.info||null;
// ---- 送上去
async function push(s,force,keep){const L=snap(s);if(!L)return{};if(!force&&L.h===A.h[s])return{same:1};dirty[s]=0;last[s]=now();const data=await g.zip(L.j),T=A.try||(A.try={});T[s]=[...(T[s]||[]),L.h].slice(-6);sv();const r=await rpc('qy_push',{p_token:A.token,p_slot:s,p_data:data,p_info:L.info,p_base:A.rev[s]||0,p_force:!!force},keep&&data.length<55000);
 if(r.rev){based(s,r.rev,L);C.at=Date.now();return r}
 if(r.e=='conflict'){/* 上一次其實有送到，只是沒收到回覆 */if(r.info?.h&&A.try[s].includes(r.info.h)){A.rev[s]=r.rev;A.h[s]=r.info.h;sv();return push(s,force,keep)}C.st='cf';return r}
 if(r.e=='auth')expire();return r}
function expire(){A={out:{id:A.id,rev:A.rev,h:A.h,hs:A.hs,sh:A.sh},was:A.name};sv();C.st='auth'}
// 兩台各玩不同格的時候，共用的部分取比較多的那邊，不用玩家選
const mx=(a,b)=>{const o={...a};for(const k in b||{})o[k]=typeof b[k]=='number'&&typeof o[k]=='number'?Math.max(o[k],b[k]):o[k]??b[k];return o};
const mergeM=(a,b)=>{const o={...b,...a};for(const k of['loops','pts','best','kills'])o[k]=Math.max(a[k]||0,b[k]||0);for(const k of['perks','known','ends','tp'])if(a[k]||b[k])o[k]=mx(a[k],b[k]);return o};
async function adopt(s,c,o){o=o||JSON.parse(await g.unzip(c.data));const t=c.info?.t||Date.now();if(s!='solo')g.put(s,t,o.S?JSON.stringify(o.S):'');else{if(!o.M)throw new Error('bad');const M=G.M,k={};for(const d of DEV)if(M[d]!=null)k[d]=M[d];g.setSaved({t,M:{...o.M,...k,tp:{...o.M.tp,...M.tp},known:{...o.M.known,...M.known}},S:o.S||null})}const L=snap(s);if(L)based(s,c.rev,L);else{A.rev[s]=c.rev;sv()}C.at=Date.now();ver++}
async function merge(c,L){const b=A.sh?.solo;if(!b||!c.data||!G.title)return false;const o=JSON.parse(await g.unzip(c.data));if(!o.M)return false;const ch=hash(JSON.stringify(o.S||null));if(L.sh!==b&&ch!==b&&L.sh!==ch)return false;/* 這一格兩邊都玩過，還是要選 */const M=mergeM(JSON.parse(L.j).M,o.M);if(L.sh===b)await adopt('solo',c,{M,S:o.S});else{g.setSaved({t:L.t,M,S:JSON.parse(L.j).S},1);A.rev.solo=c.rev;sv();ver++}await push('solo');return true}
// ---- 對齊：只在標題畫面換進度
async function align(){ld();if(!on())return;C.st='sync';paint();tried=now();const r=await rpc('qy_pull',{p_token:A.token,p_have:A.rev});if(r.e)return expire();if(r.name)A.name=r.name;C.cf=null;C.old={};let st='ok';
 for(const s of SLOTS){const c=r.saves?.[s],L=snap(s);if(c?.old)C.old[s]=c.old;if(!c){if(L){A.rev[s]=0;A.h[s]='';await push(s)}continue}
  if(c.info?.v>SV){st='ver';continue}
  if(c.rev===A.rev[s]){if(L&&L.h!==A.h[s])await push(s);continue}
  if(L&&mine(s,c,L)){A.rev[s]=c.rev;A.h[s]=c.info.h;if(c.info.h===L.h)A.hs[s]=L.hs;sv();if(L.h!==A.h[s])await push(s);continue}
  if(!L||L.hs===A.hs[s]){if(!G.title)st='cf';else await adopt(s,c);continue}
  if(s=='solo'&&await merge(c,L))continue;
  C.cf={s,c,L:L.info};st='cf';break}
 if(C.st!='auth')C.st=st;sv()}
const fail=e=>{C.st='net';C.why=String(e?.message||e)};
export function sync(){if(!on())return Promise.resolve();return lock(()=>align().catch(fail)).then(()=>{if(C.cf&&G.title)ui().ask()})}
// 玩家選要用哪一份。沒選的那份放進備份格
export function pick(w){const f=C.cf;if(!f)return Promise.resolve(false);return lock(async()=>{try{const s=f.s;if(w=='cloud'){/* 先把這台的送上去，再和雲端那份對調，這台的就留在備份格 */if(!f.step&&snap(s)){const r=await push(s,true);if(r.e)throw new Error(r.e);f.step=1}if(f.step){const r=await rpc('qy_restore',{p_token:A.token,p_slot:s});if(r.e)throw new Error(r.e);f.step=0}const r=await rpc('qy_pull',{p_token:A.token,p_have:{}});if(!r.saves?.[s]?.data)throw new Error('empty');await adopt(s,r.saves[s])}else{const r=await push(s,true);if(r.e)throw new Error(r.e)}C.cf=null;C.st='ok';return true}catch(e){fail(e);return false}})}
// 換回被蓋掉的那份（只在標題畫面）
export const restore=s=>lock(async()=>{try{const r=await rpc('qy_restore',{p_token:A.token,p_slot:s});if(r.e)return false;const p=await rpc('qy_pull',{p_token:A.token,p_have:{}});await adopt(s,p.saves[s]);C.old[s]=p.saves[s].old;C.st='ok';return true}catch(e){fail(e);return false}});
// ---- 登入、登出
const E={name:'名字要 2 到 10 個字，不能有空白和符號',pw:'密碼至少要 6 個字',taken:'這個名字已經有人用了，換一個吧',many:'今天建立的帳號太多了，明天再試',bad:'名字或密碼不對',auth:'登入過期了，請重新登入'},er=r=>r.e=='wait'?`試太多次了，${Math.ceil(r.s/60)} 分鐘後再試`:E[r.e]||'沒有成功，請再試一次',NET='連不上伺服器，檢查一下網路再試';
export async function enter(mk,name,pw){name=name.trim();if(!name)return'還沒填名字';if(mk&&(name.length<2||/\s/.test(name)))return E.name;if(pw.length<(mk?6:1))return mk?E.pw:'還沒填密碼';let r;try{r=await rpc(mk?'qy_signup':'qy_login',{p_name:name,p_pw:pw,p_dev:dev()})}catch(e){return NET}if(r.e)return er(r);const o=A?.out?.id===r.id?A.out:null;A={id:r.id,name:r.name,token:r.token,rev:o?.rev||{},h:o?.h||{},hs:o?.hs||{},sh:o?.sh||{},try:{}};sv();C.st='sync';return''}
export async function free(name){try{const r=await rpc('qy_free',{p_name:name.trim()});return r.e?E.name:r.free?'':E.taken}catch(e){return NET}}
export async function out(all){if(!on())return;await lock(async()=>{for(const s of SLOTS)try{await push(s)}catch(e){}try{await rpc('qy_logout',{p_token:A.token,p_all:!!all})}catch(e){}expire();C.st='off';C.cf=null;C.old={}})}
export async function passwd(p){if(p.length<6)return E.pw;try{const r=await rpc('qy_passwd',{p_token:A.token,p_new:p});return r.ok?'':er(r)}catch(e){return NET}}
export async function erase(p){try{const r=await rpc('qy_delete',{p_token:A.token,p_pw:p});if(!r.ok)return er(r);A=null;sv();C.st='off';C.cf=null;return''}catch(e){return NET}}
// ---- 玩的時候：隔一陣子送一次，離開畫面時馬上送
export function flush(){if(!on()||C.st=='cf'||C.st=='ver')return;for(const s of SLOTS)if(dirty[s])lock(()=>push(s,false,true).then(r=>{if(!r.e)C.st='ok'}).catch(fail))}
async function beat(){if(!on()||nq||document.hidden)return;if(G.title){if(C.st=='net'&&now()-tried>30000)sync();return}if(C.st=='cf'||C.st=='ver')return;for(const s of SLOTS)if(dirty[s]&&now()-(last[s]??-1e9)>(dirty[s]>1?4000:75000)){last[s]=now();await lock(()=>push(s).then(r=>{if(!r.e)C.st='ok';else if(r.e=='conflict')ui().toast('另一台裝置也有新的進度。回標題時再選要用哪一份',1)}).catch(fail))}}
// 回到畫面上：另一台是不是玩得更後面了
function back(){if(!on()||nq)return;if(G.title){if(now()-tried>4000)sync();return}if(G.net||G.over||!G.S||C.st=='cf')return;lock(async()=>{try{const r=await rpc('qy_pull',{p_token:A.token,p_have:A.rev});if(r.e)return expire();const s=g.sid('solo'),c=r.saves?.[s];if(!c||c.rev===A.rev[s]||G.title||G.net||G.over||!G.S)return;const L=snap(s);if(mine(s,c,L)){A.rev[s]=c.rev;A.h[s]=c.info.h;sv();return}if(c.info?.v>SV){C.st='ver';return}C.cf={s,c,L:L?.info,run:1};C.st='cf'}catch(e){}}).then(()=>{if(C.cf?.run)ui().ask()})}
export const line=()=>!can?'':({off:'還沒登入，進度只存在這台裝置',auth:'登入過期了，請重新登入',sync:'同步中…',net:'連不上網路，連上後會自動同步',cf:'兩邊的進度不一樣，要選一份',ver:'雲端的進度來自比較新的版本，請先更新遊戲',ok:'已同步'})[C.st]||'';
function paint(){const e=document.querySelector('#acl');if(e)e.textContent=head();const f=document.querySelector('#acs');if(f)f.textContent=line();if(G.title&&ver){ver=0;ui()?.title();ui()?.slRe()}}
export const head=()=>!can?'':on()?`${A.name}・${line()}`:C.st=='auth'?line():'';
export function init(){if(!can)return;ld();G.hooks.saved=(s,u)=>{dirty[s]=Math.max(dirty[s]||0,u?2:1)};document.addEventListener('visibilitychange',()=>document.hidden?flush():back());addEventListener('pagehide',flush);addEventListener('online',()=>{if(G.title)sync();else for(const s of SLOTS)if(dirty[s])dirty[s]=2});setInterval(beat,5000);if(on())sync()}
export const _t={rpc,snap,get A(){return A},align,back,beat,dirty,last};
