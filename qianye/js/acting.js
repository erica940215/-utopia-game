// 7.2 做事的動作：手真的伸到該去的地方，手上拿著正在用的東西。看正在做什麼（進度條上的字）決定動作
import {T,A,prop} from './assets.js';
import {X} from './gfx.js';
import {G} from './actors.js';
import {ITEMS} from './data.js';
const V=new T.Vector3(),W_=new T.Vector3(),D=new T.Vector3(),Y=new T.Vector3(0,1,0),Q=new T.Quaternion(),Q2=new T.Quaternion(),sn=Math.sin,cs=Math.cos,sm=x=>x*x*(3-2*x),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
// 位置：[往前, 往上（從胸口算）, 往右]。p 手上的東西，pd 它的上面朝哪個方向，o 手握在它的哪個高度
const circ=(c,r,a)=>[c[0]+r*.3*cs(a),c[1]+r*sn(a),c[2]+r*cs(a)];
const KD={
 hammer:{p:'hammer',s:1,o:.05,f:t=>{const c=t%.62/.62,u=c<.62?sm(c/.62):1-sm((c-.62)/.38);return{r:mix([.38,-.24,.07],[.2,.1,.24],u),l:[.38,-.3,-.07],pd:mix([.9,.25,-.3],[-.25,1,.1],u)}}},
 wrench:{p:'wrench',s:.9,o:.05,f:t=>{const a=t*5;return{r:[.37,-.2+.05*sn(a),.07+.06*cs(a)],l:[.4,-.24,-.12],pd:[.7,.6*sn(a),-.6*cs(a)]}}},
 lock:{p:'sdriver',s:.9,o:.06,f:t=>({r:[.35,-.2+.008*sn(t*9),.07],l:[.38,-.19,-.07],pd:[1,.06+.12*sn(t*6),-.25]})},
 pry:{p:'crow',s:.8,o:.3,f:t=>{const q=.5+.5*sn(t*4.5);return{r:[.33,-.02-.2*q,.12],l:[.38,.1-.2*q,-.02],pd:[.55-.2*q,.9-.5*q,-.5]}}},
 pour:{p:'jerry',s:.72,o:.28,f:t=>({r:[.34,-.12+.01*sn(t*3),.1],l:[.38,-.3,-.06],pd:[.86,.2+.06*sn(t*2),-.1]})},
 water:{p:'bottle',s:1,o:.06,f:t=>({r:[.35,-.12+.01*sn(t*3),.08],l:[.36,-.28,-.08],pd:[.85,-.28+.06*sn(t*2),-.2]})},
 wipe:{p:'p_rag',s:1,o:0,f:t=>({r:[.4,-.12+.06*cs(t*2.6),.05+.16*sn(t*5.2)],l:[.24,-.34,-.2],pd:[1,0,0]})},
 cook:{p:'p_spn',s:1,o:.22,f:t=>({r:[.34+.05*cs(t*4.2),-.2,.07+.05*sn(t*4.2)],l:[.34,-.3,-.15],pd:[.3+.15*cs(t*4.2),-1,.15*sn(t*4.2)]})},
 search:{f:t=>{const a=t*3.4;return{r:[.36+.05*sn(a),-.24+.08*cs(a),.12],l:[.36-.05*sn(a),-.24-.08*cs(a),-.12]}}},
 pet:{f:t=>({r:[.36,-.42+.03*sn(t*6),.04+.07*sn(t*3)]})},
 read:{p:'p_book',s:1,c:[.36,-.1,0],pd:[-.62,.78,0],f:t=>{const c=t%2.2,u=c<.45?sn(c/.45*Math.PI):0;return{r:mix([.3,-.17,.14],[.3,-.06,-.02],u),l:[.3,-.17,-.14]}}},
 plan:{p:'bprint',s:1,c:[.37,-.12,0],pd:[-.62,.78,0],f:t=>({r:[.31,-.16,.17],l:[.31,-.16,-.17]})},
 piano:{f:t=>({r:[.36,-.25+.014*sn(t*13),.17+.08*sn(t*1.7)],l:[.36,-.25+.014*sn(t*11+1),-.17+.08*sn(t*1.3+2)]})},
 curl:{p:'p_db',p2:'p_db',s:1,o:0,f:t=>{const e=.5-.5*cs(t*2.6),g=.5+.5*cs(t*2.6);return{r:mix([.06,-.44,.27],[.27,-.06,.2],sm(e)),l:mix([.06,-.44,-.27],[.27,-.06,-.2],sm(g)),pd:[1,0,0],pw:1}}},
 bar:{p:'p_bar',s:1,c2:1,f:t=>{const e=sm(.5-.5*cs(t*2.3));return{r:[0,.2+.25*e,.25],l:[0,.2+.25*e,-.25]}}},
 look:{f:t=>({r:[.31,.2,.09],l:[.35,.19,-.05]})},
 harm:{f:t=>({r:[.23,.15,.06+.02*sn(t*2)],l:[.23,.15,-.06+.02*sn(t*2)]})},
 arm:{p:'bandage',s:.5,o:.03,f:t=>{const c=[.28,-.17,-.02];return{l:c,r:circ([.25,-.17,.0],.08,t*6),pd:[0,.2,1]}}},
 armr:{p:'bandage',s:.5,o:.03,lh:1,f:t=>{const c=[.28,-.17,.02];return{r:c,l:circ([.25,-.17,0],.08,t*6),pd:[0,.2,1]}}},
 leg:{p:'bandage',s:.5,o:.03,f:t=>({r:circ([.34,-.36,.06],.08,t*6),l:[.34,-.4,-.1],pd:[0,.2,1]})},
 body:{p:'bandage',s:.5,o:.03,f:t=>({r:[.22,-.22+.05*sn(t*5),.02+.12*cs(t*5)],l:[.2,-.28,-.12],pd:[0,.2,1]})},
 shot:{p:'sdriver',s:.5,o:.03,f:t=>({l:[.26,-.16,-.06],r:[.27,-.1+.01*sn(t*4),.02],pd:[0,-.8,-.5]})}};
const R=[[/望遠鏡/,'look'],[/口琴/,'harm'],[/鋼琴/,'piano'],[/按摩|泡澡|休養|伸展|沙袋|飛鏢|跑步|鈴鐺|踩點|發呆|廁所|上香|禱告|大鼓|等電梯/,''],[/圖紙|藍圖/,'plan'],[/讀|《|相簿|筆記|報紙|食譜|看信/,'read'],
 [/解藥|點滴|打針|嗎啡|腎上腺素/,'shot'],[/包紮|繃帶|縫|消毒|夾板|止血|傷口|治療|救治|急救|扶起/,'heal'],[/喝水/,''],[/裝水|舀水|加水|取水|澆水/,'water'],[/加油|汽油|抽油/,'pour'],[/硬撬|撬|掀開|撞門|打破|砸/,'pry'],[/鎖|接線|密碼|C4|刷卡|讀取|剪開|電鰻|安裝|電閘/,'lock'],[/清|洗|擦|塗/,'wipe'],[/煮|烤|揉|咖啡|調配|大餐/,'cook'],
 [/製作|加固|釘|蓋|裝門|裝窗|重做|補船|地板門|隔間|動工|改建|修理.*(門|窗|牆|木)/,'hammer'],[/修|拆|改|升級|零件|保養|裝|換/,'wrench'],[/翻|搜|找|撈|挖蚯蚓|看看/,'search'],[/摸|餵|教/,'pet']];
const KEEP=/Farm_|Tree|Throw|Punch|Crouch|Jog|Sitting/;
function pick(P,b){if(b.anim=='Consume')return b.it&&ITEMS[b.it]?'eat':'';if(/舉重/.test(b.label))return P.sit?.lay?'bar':'curl';if(KEEP.test(b.anim)&&!/《|讀|看圖紙/.test(b.label))return'';let k='';for(const[r,v]of R)if(r.test(b.label)){k=v;break}if(k=='heal'){const l=b.label;k=/腿/.test(l)?'leg':/右手/.test(l)?'armr':/軀幹|脖子/.test(l)?'body':'arm'}if(P.sit&&!/^(read|plan|arm|armr|body|shot|piano|leg)$/.test(k))return'';return k}
const drop=P=>{const a=P.ac;if(!a)return;for(const m of a.m)m?.removeFromParent();P.ac=null};
G.hooks.acting=(P,ik,dt)=>{const b=P.busy;if(!b||P.car||P.dead||!P.root.visible){if(P.ac)drop(P);return}let a=P.ac;if(!a||a.b!==b){drop(P);const k=pick(P,b);a=P.ac={b,k,t:0,m:[]};const K=KD[k];if(k=='eat'){const q=A.geo[ITEMS[b.it].i]?ITEMS[b.it].i:b.it;if(A.geo[q]){const m=prop(q),z=A.size[q]||[.1,.1,.1];a.h=z[1];a.s=Math.min(1,.17/Math.max(...z));m.scale.setScalar(a.s);a.m=[m];X.scene.add(m)}}else if(K){if(/^(Interact|Push_Loop)$/.test(b.anim))b.anim='Idle_Loop';for(const p of[K.p,K.p2])if(p&&A.geo[p]){const m=prop(p);m.scale.setScalar(K.s);a.m.push(m);X.scene.add(m)}}}
 if(!a.k)return;a.t+=dt;const B=P.k.B,x=sn(P.ry),z=cs(P.ry);if(a.k=='eat'){const m=a.m[0];if(m){B.WrL.getWorldPosition(V);m.position.set(V.x+x*.05,V.y-a.h*a.s*.45+.03,V.z+z*.05);m.rotation.y=P.ry}return}
 const K=KD[a.k],q=K.f(a.t),w=Math.min(1,a.t/.22,Math.max(0,b.t)/.16),H=P.root.scale.x;B.Chest.getWorldPosition(D);const at=(p,o)=>o.set(D.x+(x*p[0]-z*p[2])*H,D.y+p[1]*H,D.z+(z*p[0]+x*p[2])*H),dir=(p,o)=>o.set(x*p[0]-z*p[2],p[1],z*p[0]+x*p[2]).normalize();
 if(q.r){at(q.r,V);B.WrR.getWorldPosition(W_);V.lerpVectors(W_,V,sm(w));ik(B.UpperArmR,B.LowerArmR,B.WrR,V,x,z,-1)}if(q.l){at(q.l,V);B.WrL.getWorldPosition(W_);V.lerpVectors(W_,V,sm(w));ik(B.UpperArmL,B.LowerArmL,B.WrL,V,x,z)}
 const fa=(m,d)=>{/* 正面朝前，再轉到要的方向 */Q.setFromUnitVectors(Y,d);Q2.setFromAxisAngle(Y,P.ry);m.quaternion.copy(Q).multiply(Q2)};
 const put=(m,bn)=>{if(!m)return;m.visible=w>.3;if(K.c){at(K.c,V);m.position.copy(V);dir(K.pd,V);fa(m,V);return}if(K.c2){B.WrR.getWorldPosition(V);B.WrL.getWorldPosition(W_);m.position.copy(V).add(W_).multiplyScalar(.5);m.position.y+=.05;m.rotation.set(0,P.ry,0);return}B[bn].getWorldPosition(V);dir(q.pd,W_);if(q.pw){m.position.set(V.x+x*.03,V.y-.05,V.z+z*.03);m.rotation.set(0,P.ry,0);return}V.x+=x*.05;V.z+=z*.05;V.y-=.01;m.position.copy(V).addScaledVector(W_,-K.o);fa(m,W_)};
 put(a.m[0],K.lh?'WrL':'WrR');if(a.m[1])put(a.m[1],'WrL')};
