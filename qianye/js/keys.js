// 自訂按鍵。程式裡一律用「原本的按鍵」當名字，這裡負責把玩家真的按下去的鍵換過去。改過的存在 G.M.kb
import {G} from './actors.js';
// c：共用（走路和開車都能用） w：走路 d：開車。同一個鍵在走路和開車可以做不同的事
export const ACT=[
 ['移動',[['KeyW','往前','c'],['KeyS','往後','c'],['KeyA','往左','c'],['KeyD','往右','c'],['ShiftLeft','跑步','w'],['KeyC','蹲下','w']]],
 ['戰鬥',[['Mouse0','攻擊、開槍','c'],['Mouse2','瞄準','c'],['KeyR','換彈（擺東西時旋轉）','w'],['Space','翻滾（冷卻 10 秒）','w'],['KeyX','推開殭屍','w'],['KeyQ','換下一把武器（擺東西時反向轉）','w'],['KeyG','丟投擲物','w'],['KeyH','快速治療','w']]],
 ['互動',[['KeyE','互動、放下','w'],['KeyF','更多動作','w'],['KeyZ','叫狗','w'],['KeyL','手電筒','w'],['KeyT','時間加速','w']]],
 ['畫面',[['KeyV','換視角','w'],['AltLeft','按住出現游標','c'],['Tab','背包','c'],['KeyI','倉庫','w'],['KeyB','製作','w'],['KeyM','地圖','c'],['KeyK','身體狀況','c'],['KeyJ','任務','c'],['KeyP','看報紙','w'],['KeyN','聽廣播','c'],['KeyY','喊話（多人）','c'],['KeyU','說話、靜音（語音聊天）','c']]],
 ['開車',[['d.Space','手煞車','d'],['d.KeyE','下車','d'],['d.KeyV','喇叭','d'],['d.KeyL','車燈','d'],['d.KeyX','熄火、接線發動','d'],['d.KeyT','後車廂','d']]]];
const ALL=ACT.flatMap(g=>g[1]),INF=new Map(ALL.map(a=>[a[0],a])),raw=id=>id.startsWith('d.')?id.slice(2):id;
const B=()=>G.M.kb||{};
export const code=id=>{const v=B()[id];return v===undefined?raw(id):v};
export const custom=()=>Object.keys(B()).length;
// 沒被別人占走的話，這些鍵也一樣有用
const ALIAS={ArrowUp:'KeyW',ArrowDown:'KeyS',ArrowLeft:'KeyA',ArrowRight:'KeyD'},SAME={ShiftRight:'ShiftLeft',AltRight:'AltLeft'};
let T_=null;export const dirty=()=>{T_=null};
function table(){if(T_)return T_;const w={},d={};for(const[id,,c]of ALL){const k=code(id),me=B()[id]!==undefined;if(!k)continue;/* 新加的鍵撞到玩家自己設過的，以玩家的為準 */if(c!='d'&&(me||!w[k]))w[k]=id;if(c!='w'&&(me||!d[k]))d[k]=raw(id)}for(const t of[w,d]){for(const a in ALIAS)if(!t[a])t[a]=ALIAS[a];for(const a in SAME)if(!t[a]&&code(SAME[a])==SAME[a]&&t[SAME[a]]==SAME[a])t[a]=SAME[a]}if(!d.KeyF&&code('d.KeyE')=='KeyE')d.KeyF='KeyE';return T_={w,d}}
// 真的按下去的鍵 → 原本的按鍵。沒有用途就是空字串
export const map=(k,car)=>{const t=table()[car?'d':'w'];return t[k]||''};
export const mouse=(b,car)=>map('Mouse'+b,car);
const NM={Space:'空白鍵',Tab:'Tab',ShiftLeft:'Shift',ShiftRight:'右 Shift',ControlLeft:'Ctrl',ControlRight:'右 Ctrl',AltLeft:'Alt',AltRight:'右 Alt',Enter:'Enter',NumpadEnter:'數字區 Enter',Backspace:'Backspace',Delete:'Delete',Insert:'Insert',Home:'Home',End:'End',PageUp:'PageUp',PageDown:'PageDown',CapsLock:'Caps Lock',Backquote:'`',Minus:'-',Equal:'=',BracketLeft:'[',BracketRight:']',Backslash:'\\',Semicolon:';',Quote:"'",Comma:',',Period:'.',Slash:'/',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Mouse0:'左鍵',Mouse1:'中鍵',Mouse2:'右鍵',Mouse3:'側鍵（後）',Mouse4:'側鍵（前）',NumpadAdd:'數字區 +',NumpadSubtract:'數字區 -',NumpadMultiply:'數字區 *',NumpadDivide:'數字區 /',NumpadDecimal:'數字區 .'};
export const nm=k=>!k?'沒設定':NM[k]||(k.startsWith('Key')?k.slice(3):k.startsWith('Digit')?k.slice(5):k.startsWith('Numpad')?'數字區 '+k.slice(6):k);
// 寫在說明裡的按鍵名稱
export const t=id=>nm(code(id));
export const kbd=id=>`<kbd>${t(id)}</kbd>`;
export const move=()=>{const L=['KeyW','KeyA','KeyS','KeyD'].map(t);return L.every(k=>k.length==1)?L.join(''):L.join('、')};
// 不能拿來設定的：Esc 一定是關閉／設定，數字鍵 1 到 9 固定換武器，F5、F11、F12 是瀏覽器的
const NO=k=>k=='Escape'||/^Digit[1-9]$/.test(k)||/^F\d+$/.test(k)||/^(Meta|OS|Context|Lang|Kana|Conv|NonConv|Audio|Media|Volume|Print|Scroll|Pause|NumLock)/.test(k)||!k;
const clash=(a,b)=>a=='c'||b=='c'||a==b;
// 換按鍵。撞到別的動作就兩邊互換；互換後又會撞到的話，那個動作先留空
export function set(id,k){if(NO(k))return{no:1};const A=INF.get(id),old=code(id);if(old===k)return{};const kb={...B()},put=(i,v)=>{if(v===raw(i))delete kb[i];else kb[i]=v},get=i=>kb[i]===undefined?raw(i):kb[i];const hit=ALL.filter(a=>a[0]!=id&&clash(a[2],A[2])&&get(a[0])===k);put(id,k);const sw=[],lost=[];for(const h of hit){const free=old&&!ALL.some(a=>a[0]!=h[0]&&clash(a[2],h[2])&&get(a[0])===old);put(h[0],free?old:'');(free?sw:lost).push(h[1])}G.M.kb=kb;if(!Object.keys(kb).length)delete G.M.kb;dirty();return{sw,lost}}
export const reset=()=>{delete G.M.kb;dirty()};
// 等玩家按下一個鍵。cb(鍵) 或 cb(null) 取消
let W=null;export const waiting=()=>W?.id;
export function listen(id,cb){stop();const end=k=>{stop();cb(k)};const kd=e=>{e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;end(e.code=='Escape'?null:e.code)},md=e=>{if(e.button==0&&!e.target.closest?.('[data-k="'+id+'"]')){/* 點到別的地方就取消。等這一下點完再重畫，不然那一下會點空 */stop();addEventListener('click',()=>setTimeout(()=>cb(null),0),{capture:true,once:true});return}e.preventDefault();e.stopImmediatePropagation();const b=e.button;/* 放開時的 click、右鍵選單不要再觸發別的 */const eat=v=>{v.preventDefault();v.stopImmediatePropagation()};const Ns=b==0?['click']:['auxclick','contextmenu'];for(const n of Ns)addEventListener(n,eat,{capture:true,once:true});setTimeout(()=>{for(const n of Ns)removeEventListener(n,eat,{capture:true})},400);end('Mouse'+b)};addEventListener('keydown',kd,true);addEventListener('mousedown',md,true);W={id,off(){removeEventListener('keydown',kd,true);removeEventListener('mousedown',md,true)}}}
export function stop(){W?.off();W=null}
export const label=id=>INF.get(id)?.[1];
