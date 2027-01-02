// 7.0 學習書：只有學校找得到。從三項技能挑一項，升 1 到 3 級，看完就沒了
import {G,lvl,xpl} from './actors.js';
import {SKILLS} from './data.js';
import * as O from './ops.js';
import * as g from './game.js';
import {sfx} from './sfx.js';
// 三項是隨機抽的，存起來，關掉再打開也不會換
export function pool(){const S=G.S,ok=Object.keys(SKILLS).filter(k=>lvl(k)<10);let p=(S.stb||[]).filter(k=>ok.includes(k));while(p.length<Math.min(3,ok.length)){const k=ok[Math.random()*ok.length|0];if(!p.includes(k))p.push(k)}S.stb=p;return p}
export function open(){if(!(G.S.inv.studyb>0))return;if(g.nearDanger())return G.say('附近有殭屍，靜不下心',1);if(G.nt>.55&&!g.litHere())return G.say('太暗了，看不清楚字',1);G.ui.open('study')}
export function read(k){const S=G.S;if(!(S.inv.studyb>0)||!pool().includes(k))return;G.ui.close();g.busy(4,'讀學習書',()=>{if(!(S.inv.studyb>0)||lvl(k)>=10)return;const a=lvl(k),n=1+Math.floor(Math.random()*3),b=Math.min(10,a+n);O.take('studyb');S.stb=null;S.sk[k]=Math.max(S.sk[k]||0,xpl(k)[b]);G.hooks.lvup?.(k,b);sfx('win',.6);G.ui.banner(`${SKILLS[k]}　${a} → ${b} 級`,`這一次升了 ${b-a} 級`,false);G.ui.hud()},{anim:G.P.sit?'Sitting_Idle_Loop':'Idle_TalkingPhone_Loop',sit:1})}
