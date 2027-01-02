// 玩家的長相：性別、膚色、髮型、髮色、衣服、顏色、配件。存在 G.M.lk（一串數字），多人時會傳給隊友
import {A,T} from './assets.js';
import {G} from './actors.js';
import {MEN,WOM,who,fOf,BW} from './hd.js';
export const SK=['#f0c8a4','#dcab80','#c08a63','#9c6a48','#74492f','#4d3022'];
export const HC=['#241a13','#0f0e10','#4a2c1a','#7a4a26','#b0803e','#d8b468','#8c2f1c','#8d8a86','#dcd9d2','#2f5f8a','#7a3f8c','#c2577a','#3f7a4a'];
export const HN=[['旁分','刺蝟頭','蓬鬆','小馬尾','大鬍子','龐克頭','牛仔帽'],['中長髮','及肩短髮','斜瀏海馬尾','俐落短髮','平頭','龐克頭','兜帽']];
// 每一套：名字、上衣、配色、褲裙、鞋子
export const BD=[[['戰術服','#4d5238','#8a7550','#6b6246','#33291f'],['T 恤牛仔褲','#8b8272','#8b8272','#34475c','#6a2b26'],['連帽衣','#4c4468','#4c4468','#33414f','#e0ddd4'],['探險裝','#5b5a38','#77764a','#6f5a38','#3a342c'],['西裝','#23262c','#6a1f22','#23262c','#17171a'],['皮背心','#1f2022','#cfccc4','#34475c','#1c1c1e'],['吊帶褲','#8a6a36','#b9a57e','#34506a','#7a5a30'],['工地背心','#8f7f62','#8f7f62','#7a5f36','#3a3a3c'],['背心短褲','#b7aa94','#b7aa94','#8a2630','#7a3428']],
 [['戰術服','#5a6068','#2a2c30','#4b545e','#26272a'],['上衣長褲','#c9c6bf','#c9c6bf','#9a5a2e','#3f4246'],['短版外套','#5a2458','#232326','#26262a','#1a1a1c'],['探險裝','#55562f','#74764a','#6c5b33','#54452c'],['套裝','#26282d','#26282d','#26282d','#17171a'],['洋裝','#2f6b3c','#2f6b3c','#2f6b3c','#7a2a26'],['披肩外套','#5a3822','#1f1e1f','#242325','#6b4226'],['工地背心','#c9c6bf','#c9c6bf','#75603a','#232326'],['緊身衣','#1f5a78','#2f86a8','#1d1f23','#5a5f66']]];
export const PC=[null,'#3b4029','#7c6a48','#23262c','#5a6068','#c9c6bf','#7a2420','#b5622a','#c9a22c','#2f6b3c','#25607c','#27365e','#5a2f66','#c06a8a'];
export const PN=['原本','軍綠','卡其','黑','灰','米白','暗紅','橘','黃','綠','青','深藍','紫','粉'];
export const AC=[['無'],['眼鏡',[['Head','h_gls',0,1.702,.163,.04,0,0,1]]],['墨鏡',[['Head','i_sungl',0,1.678,.195,0,0,0,1.15]]],['圍巾',[['Neck','i_scarf',0,1.45,.03,0,0,0,1.32]]],['頭巾',[['Head','i_bandn',0,1.52,.168,0,0,0,1.05]]]];
// 身高、身形
export const HT=[['標準',1],['矮',.92],['稍矮',.96],['稍高',1.035],['高',1.07]];
export const BWN=['標準','很瘦','偏瘦','壯','微胖','胖'];
export const tall=s=>s?HT[parse(s).ht][1]:1;
// 隱藏裝備的外觀（數值照樣有效）
export const HSL=[['head','頭盔、帽子'],['face','面罩、眼鏡'],['body','衣服、背心'],['hand','手套'],['legs','褲子、護腿'],['feet','鞋子'],['bag','背包']];
export const shown=eq=>{const m=G.M?.heq|0;if(!m||!eq)return eq;const o={};for(const s in eq)if(!(m>>HSL.findIndex(e=>e[0]==s)&1))o[s]=eq[s];return o};
const KEY=['g','s','h','hc','b','t','p','a','r','q','f','ht','bw','hq','sh'],LIM=c=>({r:Math.max(MEN.length,WOM.length)+1,q:SK.length+1,g:2,s:SK.length,h:HN[0].length,hc:HC.length,b:BD[0].length,t:PC.length,p:PC.length,a:AC.length,f:Math.max(MEN.length,WOM.length)+1,ht:HT.length,bw:BWN.length,hq:HC.length+1,sh:PC.length});
export const DEF='0.2.0.0.0.0.0.0';
export const parse=s=>{const v=String(s||DEF).split('.').map(n=>n|0),L=LIM(),o={};KEY.forEach((k,i)=>o[k]=Math.max(0,Math.min(L[k]-1,v[i]||0)));return o};
export const code=o=>KEY.map(k=>o[k]|0).join('.');
export const clean=s=>s?code(parse(s)):'';
export const mine=()=>G.M?.lk||'';
export const fem=s=>!!s&&parse(s).g===1;
export const rnd=()=>{const L=LIM(),o={};for(const k of KEY)o[k]=Math.floor(Math.random()*L[k]);if(Math.random()<.4)o.t=0;if(Math.random()<.5)o.p=0;if(Math.random()<.6)o.a=0;if(Math.random()<.7)o.hc=Math.floor(Math.random()*9);if(Math.random()<.75)o.q=0;if(Math.random()<.5)o.f=0;if(Math.random()<.6)o.ht=0;if(Math.random()<.6)o.bw=0;if(Math.random()<.5)o.hq=0;if(Math.random()<.6)o.sh=0;return code(o)};
const hex=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
const C={};
// 戴帽子、頭盔的時候頭髮要壓扁，不然會穿出來
const press=(p,i)=>{const x=p[i],y=p[i+1]-1.655,z=p[i+2]-.035,q=Math.hypot(x/.104,y/.112,z/.118);if(y>-.03&&q>1){const k=1/q;p[i]=x*k;p[i+1]=1.655+y*k;p[i+2]=.035+z*k}};
export function geo(s,o={}){const k=(s||DEF)+(A.lite?'l':'')+(o.tint||'')+(o.pant||'')+(o.shoe||'')+(o.hat?'h':'');if(C[k])return C[k];const c=parse(s),w=c.g?'w':'m',B=A.chars.geo['p'+w+c.b],H=A.chars.geo['h'+w+c.h],bd=BD[c.g][c.b];
 const top=hex(o.tint||PC[c.t]||bd[1]),ac=o.tint?hex(o.tint).map(v=>v*.8):c.t?top.map(v=>Math.min(255,v*.68+18)):hex(bd[2]),bt=hex(o.pant||PC[c.p]||(c.t&&bd[1]===bd[3]?PC[c.t]:bd[3])),sh=hex(o.shoe||PC[c.sh]||bd[4]),sk=hex(SK[c.s]),hr=hex(HC[c.hc]);const TC=[null,sk,hr,top,ac,bt,sh,null,null],NM=[1,.934,.93,.95,.95,.95,.95,1,1];
 const g=new T.BufferGeometry(),P=[B,H],n=P.map(q=>q.attributes.position.count),N=n[0]+n[1];const cat=(a,Ty,z)=>{const r=new Ty(N*z);r.set(P[0].attributes[a].array,0);r.set(P[1].attributes[a].array,n[0]*z);return r};
 const pos=cat('position',Float32Array,3),col=cat('acol',Uint8Array,4),mr=cat('mr',Uint8Array,2);for(let i=0;i<N;i++){const q=mr[i*2+1];mr[i*2+1]=0;const t=TC[q];if(t){const m=NM[q];for(let e=0;e<3;e++)col[i*4+e]=Math.min(255,t[e]*col[i*4+e]/255/m)}if(o.hat&&i>=n[0]&&(q===2||q===7))press(pos,i*3)}
 const nr=cat('normal',Int8Array,3);if(c.bw){const w=BW[c.bw],S=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};for(let i=0;i<N;i++){const ax=Math.abs(pos[i*3]),y=pos[i*3+1],z=pos[i*3+2],bd=1-S(.2,.26,ax),th=w[2]<0,cw=w[1]*S(1.1,1.24,y)*(1-S(1.38,1.48,y))*bd,bw=w[2]*Math.exp(-(((y-1.05)/.125)**2))*bd,d=w[0]*S(.16,.23,ax)*S(1.2,1.28,y+ax*.62)*(1-S(.5,.58,ax))+(th?0:cw+bw*(.62+.38*Math.max(-1,Math.min(1,z*12))))+w[3]*S(.12,.3,y)*(1-S(.86,1,y));if(th){const k=1+(cw+bw)*5;pos[i*3]*=k;pos[i*3+2]*=k}for(let e=0;e<3;e++)pos[i*3+e]+=nr[i*3+e]/127*d}}
 g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nr,3,true));g.setAttribute('acol',new T.BufferAttribute(col,4,true));g.setAttribute('mr',new T.BufferAttribute(mr,2,true));g.setAttribute('skinIndex',new T.BufferAttribute(cat('skinIndex',Uint8Array,4),4));g.setAttribute('skinWeight',new T.BufferAttribute(cat('skinWeight',Uint8Array,4),4,true));
 const ia=B.index.array,ib=H.index.array,I=new Uint16Array(ia.length+ib.length);I.set(ia);for(let i=0;i<ib.length;i++)I[ia.length+i]=ib[i]+n[0];g.setIndex(new T.BufferAttribute(I,1));{const lin=h=>{const q=new T.Color(h);return[q.r,q.g,q.b]};g.userData.hd={o:'pm0',z:0,who:who(c),top:o.tint||PC[c.t]||'',pt:o.pant||PC[c.p]||'',sk:c.q?lin(SK[c.q-1]).map(v=>v*.69):null,face:fOf(c),hr:c.hq?HC[c.hq-1]:'',sh:o.shoe||PC[c.sh]||'',bw:c.bw}}g.computeBoundingSphere();g.computeBoundingBox();
 const L=Object.keys(C);if(L.length>40){C[L[0]].dispose();delete C[L[0]]}return C[k]=g}
