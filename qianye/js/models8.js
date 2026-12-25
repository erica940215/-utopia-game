// 下水道的東西、感染老鼠、狗的配件
import {A,T,U,vmat} from './assets.js';
import {mk} from './models.js';
const B=(w,h,d)=>new T.BoxGeometry(w,h,d),Cy=(r,h,n=12,r2=r,o=false)=>new T.CylinderGeometry(r2,r,h,n,1,o),Sp=(r,n=10)=>new T.SphereGeometry(r,n,Math.ceil(n*.7)),To=(r,t,n=20,a=6.2832,k=7)=>new T.TorusGeometry(r,t,k,n,a),Co=(r,h,n=8)=>new T.ConeGeometry(r,h,n),H=Math.PI/2;
const hs=(i,k=1)=>{const h=Math.sin(i*127.1+k*311.7)*43758.5453;return h-Math.floor(h)};
const rs='#6e452b',rs2='#54341f',st='#7d8286',dk='#242726',gm='#3a3e3f',yl='#c79a2a',cn='#8b897f',cn2='#6e6d64';
export function build8(){let L;
 // 橫跨水道的鐵格橋：寬 2.3（跨水道）、長 2
 L=[];for(const s of[-1,1])L.push([B(2.34,.06,.07),rs,0,.03,s*.96,0,0,0,.8,.5],[B(.07,.06,2),rs2,s*1.13,.03,0,0,0,0,.8,.5]);for(let i=0;i<13;i++)L.push([B(.035,.045,1.9),i%4?gm:rs,-.98+i*.163,.028,0,0,0,0,.6,.7]);for(let i=0;i<4;i++)L.push([B(2.2,.03,.03),gm,0,.012,-.72+i*.48,0,0,0,.6,.7]);mk('sw_grat',L);
 // 牆上的管子（長 4 公尺，沿 x）
 L=[[Cy(.13,4,14),rs,0,0,0,0,0,H,.75,.5]];for(const x of[-1.98,0,1.98])L.push([Cy(.17,.09,14),rs2,x,0,0,0,0,H,.7,.55]);for(const x of[-1.1,1.1])L.push([B(.06,.42,.05),dk,x,0,-.16],[B(.05,.05,.2),dk,x,.15,-.1],[B(.05,.05,.2),dk,x,-.15,-.1]);mk('sw_pipe',L);
 L=[[Cy(.055,4,10),st,0,0,0,0,0,H,.5,.7],[Cy(.045,4,10),'#59605c',0,-.16,.01,0,0,H,.6,.6]];for(const x of[-1.4,.2,1.6])L.push([B(.04,.32,.09),dk,x,-.08,-.03]);mk('sw_pipe2',L);
 // 閥門
 L=[[Cy(.17,.3,14),rs2,0,0,0,0,0,H,.7,.55],[Cy(.05,.26,10),gm,0,0,.2,H],[To(.17,.024,20),'#9c3324',0,0,.33,0,0,0,.6,.4]];for(let i=0;i<3;i++)L.push([B(.32,.026,.026),'#9c3324',0,0,.33,0,0,i*1.047,.6,.4]);mk('sw_valve',L);
 // 梯子：貼牆，往上通到人孔
 L=[];for(const s of[-1,1]){L.push([Cy(.026,3.1,8),yl,s*.23,1.55,0,0,0,0,.6,.5]);for(const y of[.3,1.3,2.3])L.push([B(.04,.04,.2),dk,s*.23,y,-.1])}for(let i=0;i<10;i++)L.push([Cy(.02,.46,8),i%3?yl:'#8a6d2a',0,.24+i*.3,0,0,0,H,.6,.5]);mk('sw_lad',L);
 // 緊急照明燈
 L=[[B(.2,.3,.06),gm,0,0,0,0,0,0,.6,.5],[Cy(.075,.2,12),'#ffcf7a',0,0,.09,0,0,0,.3,0,.95],[Cy(.085,.03,12),dk,0,.11,.09],[Cy(.085,.03,12),dk,0,-.11,.09]];for(let i=0;i<6;i++)L.push([Cy(.007,.22,5),dk,Math.sin(i*1.047)*.09,0,.09+Math.cos(i*1.047)*.09]);mk('sw_lamp',L);
 L=L.map(e=>e[1]=='#ffcf7a'?[e[0],'#4a4336',...e.slice(2,8),.5,0,0]:e);mk('sw_lampx',L);
 // 牆上的排水口
 L=[[Cy(.5,.34,22,.5,true),cn,0,0,.08,H,0,0,.95],[To(.5,.07,24),cn2,0,0,.25,0,0,0,.95],[Cy(.47,.02,22),'#070908',0,0,.02,H,0,0,1]];for(let i=0;i<5;i++)L.push([Cy(.018,.94*Math.cos((i-2)*.42),6),rs2,-.36+i*.18,0,.2,0,0,0,.8,.5]);mk('sw_out',L);
 // 垃圾、骨頭堆成的老鼠窩
 L=[];for(let i=0;i<46;i++){const a=hs(i)*6.28,r=Math.sqrt(hs(i,2))*.95,h=(1-r)*.42;L.push([i%3?B(.1+hs(i,3)*.26,.03+hs(i,4)*.05,.08+hs(i,5)*.2):Sp(.06+hs(i,3)*.08,6),['#5a4c38','#6d6350','#8a8170','#4a4030','#77705f','#5d3a2c'][i%6],Math.sin(a)*r,h*hs(i,6)+.03,Math.cos(a)*r,(hs(i,7)-.5)*1.4,a,(hs(i,8)-.5)*1.4,.95])}for(let i=0;i<7;i++){const a=i*.9+.3,r=.3+hs(i,9)*.5;L.push([Cy(.016,.26,6),'#d8cfb8',Math.sin(a)*r,.24*(1-r)+.1,Math.cos(a)*r,H+.3,a*2,.4,.8],[Sp(.028,6),'#d8cfb8',Math.sin(a)*r+.1,.24*(1-r)+.13,Math.cos(a)*r])}mk('sw_nest',L);
 // 睡袋旁邊的提燈
 L=[[Cy(.09,.03,14),dk,0,.015,0],[Cy(.065,.16,12,.055),'#ffdf9a',0,.11,0,0,0,0,.2,0,1],[Cy(.08,.03,14),dk,0,.2,0],[Co(.05,.05,12),dk,0,.24,0],[To(.08,.007,16,3.14),st,0,.22,0]];for(let i=0;i<4;i++)L.push([Cy(.006,.18,5),dk,Math.sin(i*H)*.075,.11,Math.cos(i*H)*.075]);mk('sw_lant',L);
 // 掀開的人孔蓋：洞、鐵框、旁邊斜放的蓋子
 L=[[Cy(.43,.012,28),'#020303',0,.004,0,0,0,0,1],[To(.45,.035,30),'#5a5c5d',0,.012,0,H,0,0,.6,.6]];for(let i=0;i<3;i++)L.push([Cy(.016,.4,6),'#3a3020',0,.011,-.24+i*.12,0,0,H,.7,.5]);
 L.push([Cy(.43,.045,28),'#4b4d4e',.74,.05,.18,.06,0,.05,.6,.65],[To(.4,.014,28),'#2c2e2f',.74,.078,.18,H+.06,0,.05,.6,.6]);for(let i=0;i<4;i++)L.push([To(.08+i*.085,.009,22),'#66696a',.74,.08,.18,H+.06,0,.05,.6,.6]);for(let i=0;i<8;i++)L.push([B(.3,.012,.016),'#2c2e2f',.74+Math.cos(i*.785)*.22,.079,.18+Math.sin(i*.785)*.22,.06,-i*.785,.05]);mk('sw_hole',L);
 // 狗糧：藍色袋子，正面一根骨頭
 L=[[B(.34,.42,.17),'#2f5f8a',0,.21,0,0,0,0,.6],[B(.35,.05,.13),'#234a6d',0,.44,0,0,0,0,.6],[B(.25,.21,.176),'#efe6cf',0,.21,0,0,0,0,.7],[Cy(.018,.12,8),'#8a5a2e',0,.21,.09,0,0,1.2]];for(const s of[-1,1])for(const q of[-1,1])L.push([Sp(.026,8),'#8a5a2e',s*.062+q*-s*.007,.21+s*.022+q*.022,.09]);mk('dfood',L);
 // 塌下來的磚塊
 L=[];for(let i=0;i<34;i++){const a=hs(i)*6.28,r=hs(i,2)**.6*.8;L.push([B(.22,.09,.11),['#6b4638','#7a5242','#5a3d32','#77736a'][i%4],Math.sin(a)*r,.05+(1-r)*.3*hs(i,3),Math.cos(a)*r,hs(i,4)*1.2,a,hs(i,5)*1.2,.95])}mk('sw_brk',L);
 // 蜘蛛網狀的菌絲、青苔團
 L=[];for(let i=0;i<16;i++)L.push([Sp(.05+hs(i)*.07,7).scale(1,.35,1),['#4f6a34','#3d5629','#657a40'][i%3],(hs(i,2)-.5)*.8,.01,(hs(i,3)-.5)*.6,0,0,0,1]);mk('sw_moss',L);
 // 項圈
 L=[[To(.115,.018,20),'#a8322a',0,0,0,H,0,0,.7,.1],[Cy(.03,.008,14),'#d8b24a',0,-.03,.12,H,0,0,.3,.9]];mk('dg_col',L);
 ratGeo()}

// ---- 老鼠：一個模型，腿和尾巴在顯示卡上動
let RM=null;function ratGeo(){const f1='#3b322b',f2='#51463b',sk='#9a5a50',sr='#7e2a22';const P=(n,L)=>{mk(n,L);const g=A.geo[n].clone();return g};
 const lathe=(p,n=14)=>{const g=new T.LatheGeometry(p.map(([r,z])=>new T.Vector2(r,z)),n);g.rotateX(H);return g};// 沿 z 軸
 const body=lathe([[.001,-.235],[.05,-.225],[.088,-.18],[.104,-.11],[.1,-.03],[.086,.05],[.068,.115],[.05,.15],[.001,.155]]).scale(1,.92,1),head=lathe([[.001,-.03],[.05,-.02],[.06,.03],[.052,.075],[.034,.12],[.016,.158],[.001,.166]]);
 const parts=[[0,P('_r0',[[body,f1,0,.115,0],[Sp(.072,10).scale(.75,1,1.05),f1,.062,.095,-.13],[Sp(.072,10).scale(.75,1,1.05),f1,-.062,.095,-.13],[Sp(.05,8).scale(.7,1,1),f1,.05,.09,.08],[Sp(.05,8).scale(.7,1,1),f1,-.05,.09,.08],[Sp(.074,10).scale(.8,.45,1.7),f2,0,.05,-.03],[Sp(.034,7).scale(1,.4,1.3),sr,.06,.175,-.07,0,0,-.7,.45],[Sp(.026,7).scale(1,.4,1.2),sk,-.05,.19,.03,0,0,.6,.5],[Sp(.022,7).scale(1,.4,1),sr,.02,.21,-.14,0,0,0,.45],...[0,1,2,3,4,5,6,7,8,9].map(i=>[Co(.012,.05,5),f2,(hs(i)-.5)*.09,.2-Math.abs(i-5)*.006,-.2+i*.036,-.9,0,(hs(i,2)-.5)*.6])])],
  [6,P('_r6',[[head,f1,0,.14,.13],[Sp(.012,6),'#c98a80',0,.14,.297],[Sp(.03,9).scale(1,1,.35),sk,.042,.195,.13,-.3,.4,0,.7],[Sp(.03,9).scale(1,1,.35),sk,-.042,.195,.13,-.3,-.4,0,.7],[Sp(.0115,8),'#ff5a2a',.036,.163,.205,0,0,0,.2,0,.95],[Sp(.0115,8),'#ff5a2a',-.036,.163,.205,0,0,0,.2,0,.95],[B(.018,.02,.01),'#e8dcb0',0,.112,.27],...[-1,1].flatMap(s=>[0,1,2].map(i=>[Cy(.0016,.07,3),'#b8b0a0',s*.05,.135+i*.008,.25,0,s*(.2+i*.2),H+s*(i-1)*.25]))])],
  ...[[1,.052,.09],[2,-.052,.09],[3,.066,-.13],[4,-.066,-.13]].map(([k,x,z])=>[k,P('_r'+k,[[Cy(.016,.075,7,.012),f1,x,.05,z],[Sp(.018,7).scale(.8,.5,1.7),sk,x,.012,z+.014]])]),
  [5,P('_r5',Array.from({length:11},(_,i)=>[Cy(.0155-i*.0012,.042,6,.0145-i*.0012),i%2?'#8a5a50':'#9a675c',0,.085-Math.min(.055,i*.009),-.235-i*.038,-H-.1,0,0,.7]))]];
 const gs=parts.map(([k,g])=>{const n=g.attributes.position.count,q=new T.BufferGeometry();for(const a of['position','normal','acol','mr'])q.setAttribute(a,g.attributes[a]);q.setIndex(g.index);q.setAttribute('part',new T.BufferAttribute(new Float32Array(n).fill(k),1));return q});
 A.geo.rat=T.BufferGeometryUtils.mergeGeometries(gs);A.geo.rat.scale(1.45,1.45,1.45);A.geo.rat.computeBoundingSphere();A.size.rat=[.35,.32,1];for(const k of[0,1,2,3,4,5,6])delete A.geo['_r'+k];
 const m=RM=vmat();const f=m.onBeforeCompile;m.onBeforeCompile=s=>{f(s);s.vertexShader='attribute float part;attribute vec4 ia;\n'+s.vertexShader.replace('#include <beginnormal_vertex>',`float rk=0.;vec3 rpv=vec3(0.);if(part>.5&&part<4.5){float q=(part<1.5||part>3.5)?0.:3.14159;rk=sin(ia.x+q)*.95*ia.y;rpv=vec3(0.,.1,part<2.5?.13:-.19);}
 #include <beginnormal_vertex>
 if(rk!=0.){float c=cos(rk),n=sin(rk);objectNormal.yz=vec2(objectNormal.y*c-objectNormal.z*n,objectNormal.y*n+objectNormal.z*c);}`).replace('#include <begin_vertex>',`#include <begin_vertex>
 if(rk!=0.){float c=cos(rk),n=sin(rk);vec3 d=transformed-rpv;transformed.yz=rpv.yz+vec2(d.y*c-d.z*n,d.y*n+d.z*c);transformed.y+=max(0.,cos(ia.x+((part<1.5||part>3.5)?0.:3.14159)))*.02*ia.y;}
 if(part>4.5&&part<5.5){float k=clamp((-transformed.z-.34)/.6,0.,1.);transformed.x+=sin(ia.x*.5+k*4.2+ia.z*9.)*.1*k*(.35+ia.y);transformed.y+=.05*k*ia.y+.02*k;}
 if(part>5.5){transformed.y+=sin(ia.x*2.)*.008*ia.y-ia.w*.05;transformed.x+=sin(uTime*7.+ia.z*20.)*.004*(1.-ia.y);}
 transformed.y+=abs(sin(ia.x))*.018*ia.y;`)};m.customProgramCacheKey=()=>'rat'}
export const ratMat=()=>RM;
