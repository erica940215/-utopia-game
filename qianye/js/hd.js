// 4.7 寫實人物：微軟 Rocketbox 的人物（MIT 授權），改綁到遊戲原本的骨架，所有動作、裝備、武器照舊。
// 原本的模型都還在：遊戲其他地方一樣指定原本的模型，這裡在畫的時候換成寫實版。可以隨時切換
import {A,T,U} from './assets.js';
export const HD={on:false,ok:false,cam:null,fr:0,P:{},live:new Set()};
const DIR='assets/hd/',nm=s=>s.replace('.','');
// ---- 每個原本的模型，換成誰。同一種殭屍有好幾個人可以選，每一隻不一樣
const MAP={hero:['m05'],
 npc1:['f13'],npc2:['m14'],npc3:['bf4'],npc4:['m08'],
 z1:['m01','m06','m12','m16'],z2:['m10','sp4','m20'],z3:['co7','co4'],z4:['bm1','bm5','bm3'],z5:['bm7','wd1'],z6:['m09','m02','m11'],z7:['f01','f08','f13'],z8:['mf1','f17','f05'],z9:['f03','f07','f14'],za:['m04','m18'],zswat:['po2'],zhaz:['fi2'],zadv:['m07','gar'],
 zb1:['mf1','mf2'],zb2:['m20','m16'],zb3:['f12','f08'],zb4:['sw2'],zb5:['sf1'],zb6:['bf3','bf1','f02'],zb7:['m14','bm7'],zb8:['mm3','mm4'],zb9:['po6'],zb10:['cof'],zb11:['m03','m13'],zb12:['bf2','f09'],zb13:['del'],zb14:['sp2','sp4']};
// 自己捏的人：原本的九套衣服各對到一個人。4.7 之後可以直接選人
export const MEN=[['m05','老兵'],['m09','黑 T 恤'],['m20','連帽上衣'],['m07','獵裝外套'],['bm3','西裝'],['bm4','背心襯衫'],['m11','短袖襯衫'],['m12','牛仔外套'],['sp4','運動背心'],['m06','紅上衣'],['m10','運動外套'],['m04','爆炸頭'],['m18','灰帽 T'],['m14','大叔'],['po6','便衣警察'],['mi2','軍人'],['wd1','工裝'],['gar','園丁']];
export const WOM=[['f04','皮外套'],['f01','粉紅襯衫'],['f07','短版外套'],['f08','灰 T 恤'],['bf4','套裝'],['f11','洋裝'],['f14','針織外套'],['f13','背心'],['sw2','運動服'],['f12','連帽外套'],['f17','綠上衣'],['f05','西裝外套'],['f03','紫上衣'],['f09','長外套'],['f15','藍襯衫'],['mf2','醫生'],['cof','工地'],['sf1','保全']];
export const HAIR={m05:'灰白短髮、落腮鬍',m09:'黑長髮束起',m20:'棕色短髮',m07:'黑色刺短髮',bm3:'西裝頭',bm4:'光頭',m11:'紅棕短髮',m12:'極短黑髮',sp4:'深棕短髮',m06:'棕色長捲髮',m10:'側分黑髮',m04:'爆炸頭',m18:'兜帽',m14:'稀疏短髮',po6:'平頭',mi2:'軍帽',wd1:'鴨舌帽、山羊鬍',gar:'灰髮、落腮鬍',f04:'金髮包頭',f01:'金髮馬尾',f07:'棕髮後梳',f08:'黑長直髮',bf4:'低馬尾',f11:'捲髮側馬尾',f14:'棕色短髮',f13:'金色短髮',sw2:'黑馬尾',f12:'齊瀏海馬尾',f17:'丸子頭',f05:'黑色鮑伯頭',f03:'黑色中長髮',f09:'棕髮盤起',f15:'紅棕長捲髮',mf2:'深棕馬尾',cof:'安全帽',sf1:'保全帽'};
export const who=c=>{const L=c.g?WOM:MEN;return(L[c.r?c.r-1:c.b]||L[0])[0]};
// 7.2 每個人臉上的膚色（從貼圖量的），換頭、換膚色時兩邊對得起來
const SKN={m05:[0.5395,0.2384,0.1559],m09:[0.5029,0.2502,0.1441],m20:[0.4764,0.2159,0.147],m07:[0.4452,0.1861,0.0908],bm3:[0.6105,0.2831,0.1714],bm4:[0.4233,0.1714,0.1046],m11:[0.7231,0.3231,0.1946],m12:[0.1046,0.0423,0.0212],sp4:[0.5089,0.2232,0.1356],m06:[0.552,0.2582,0.1529],m10:[0.5089,0.2195,0.0844],m04:[0.1779,0.0742,0.0382],m18:[0.0648,0.0247,0.013],m14:[0.552,0.227,0.1301],po6:[0.4793,0.2307,0.1441],mi2:[0.3968,0.147,0.0578],wd1:[0.2462,0.0987,0.0369],gar:[0.5149,0.2542,0.1651],f04:[0.5647,0.2623,0.162],f01:[0.5333,0.2582,0.1529],f07:[0.5333,0.2482,0.1485],f08:[0.5029,0.2542,0.147],bf4:[0.5711,0.2705,0.1651],f11:[0.5457,0.2462,0.1248],f14:[0.552,0.2502,0.1329],f13:[0.552,0.2582,0.1384],sw2:[0.521,0.2582,0.1441],f12:[0.5241,0.2365,0.1329],f17:[0.6105,0.2874,0.1651],f05:[0.5089,0.227,0.1329],f03:[0.4969,0.2177,0.1301],f09:[0.4678,0.2033,0.1132],f15:[0.5271,0.2307,0.1301],mf2:[0.5647,0.2684,0.1651],cof:[0.552,0.2542,0.1356],sf1:[0.521,0.2462,0.1384]};
// 身形：手臂、胸、肚子、腿各往外長多少公尺
export const BW=[null,[-.006,-.012,-.022,-.01],[-.003,-.006,-.011,-.005],[.017,.02,.002,.012],[.007,.012,.028,.01],[.014,.022,.06,.02]];
export const fOf=c=>{if(!c.f)return null;return((c.g?WOM:MEN)[c.f-1]||[])[0]||null};
// ---- 載入
async function person(id){const P=HD.P[id];if(P)return P.job||P;const o=HD.P[id]={id};o.job=(async()=>{const G=u=>fetch(DIR+u).then(r=>{if(!r.ok)throw Error(u+' '+r.status);return r}),big=HD.big?.has(id);
  const im=(u,k)=>G(u).then(r=>r.blob()).then(b=>createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none',...(k<1?{resizeWidth:Math.round(1536*k),resizeHeight:Math.round(1024*k),resizeQuality:'high'}:{})}));
  const[b,c,n]=await Promise.all([G(id+'.bin').then(r=>r.arrayBuffer()),im(id+'.webp',big?1:.6667),im(id+'_n.webp',1)]);
  const L=new Uint32Array(b,0,1)[0],h=o.h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,L))),B=4+L,V=(k,Ty,z)=>new Ty(b,B+h.off[k],h.n*z);
  const q=V('p',Uint16Array,3),p=new Float32Array(h.n*3),s=h.s/65535;for(let i=0;i<p.length;i++)p[i]=q[i]*s+h.min[i%3];
  const at={position:new T.BufferAttribute(p,3),normal:new T.BufferAttribute(V('n',Int8Array,3),3,true),uv:new T.BufferAttribute(V('u',Uint16Array,2),2,true),skinIndex:new T.BufferAttribute(V('j',Uint8Array,4),4),skinWeight:new T.BufferAttribute(V('w',Uint8Array,4),4,true),hx:new T.BufferAttribute(V('h',Uint8Array,4),4,true)};
  o.geo=h.li.map((n,i)=>{const g=new T.BufferGeometry();for(const k in at)g.setAttribute(k,at[k]);g.setIndex(new T.BufferAttribute(new Uint16Array(b,B+h.off['i'+i],n),1));g.boundingSphere=new T.Sphere(new T.Vector3(0,.9,0),1.3);g.boundingBox=new T.Box3(new T.Vector3(-1,0,-1),new T.Vector3(1,1.9,1));return g});
  const tx=(i,c)=>{const t=new T.Texture(i);t.flipY=false;t.premultiplyAlpha=false;if(c)t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;/* 送進顯示卡之後，記憶體裡的那份就不用留 */t.onUpdate=()=>{t.onUpdate=null;const s=t.source.data;t.source.data={width:s.width,height:s.height};s.close?.()};return t};
  o.map=tx(c,1);o.nor=tx(n);o.ib=h.ib.map(m=>new T.Matrix4().fromArray(m));o.job=null;return o})().catch(e=>{console.error(e);delete HD.P[id];throw e});return o.job}
export const ready=id=>{const P=HD.P[id];return P&&!P.job?P:null};
const ALL=()=>[...new Set([...Object.values(MAP).flat(),...MEN.map(a=>a[0]),...WOM.map(a=>a[0]),...Object.values(BOSS).flat()])];
export async function load(cb,mine){HD.big=new Set(['m05',...(mine||[])]);const L=ALL();let n=0,i=0;const w=async()=>{while(i<L.length){await person(L[i++]).catch(()=>{});cb?.(++n/L.length)}};await Promise.all([w(),w(),w(),w(),w(),w()]);HD.ok=L.filter(ready).length>L.length*.6;return HD.ok}
// 首領和特別的人固定用同一個
// 首領、變種：指定的人、特別的皮膚、要多加或不要的東西
// k 皮膚：1 半截 2 酸 3 暗紅 4 巨臂 5 夜行 6 焦 7 鼠巢 8 孢子　no 不要的配件　nh 拿掉本來戴的安全帽
export const SP={creep:{w:'m13',k:1},spit:{w:'m16',k:2,add:'sac'},leap:{w:'m18',k:3,add:'claw'},giant:{w:'bm7',k:4,add:'spk'},stalk:{w:'sp4',k:5},fire:{w:'fi6',k:6,no:['i_fireh']},nest:{w:'wd1',k:7,add:'nest'},haz:{w:'fi2'},shld:{w:'po2'},
 boss:{w:'bm7'},b_doc:{w:'mm4'},b_cap:{w:'po2'},b_que:{w:'f11'},b_hun:{w:'m07',k:3},b_col:{w:'wd1',k:4,both:1},b_lit:{w:'gar'},b_but:{w:'m14'},b_war:{w:'sm1',no:['pb_wcap']},b_clo:{w:'bm1',top:'#7a2436',pt:'#4a2a66'},clod:{w:'bm1',top:'#7a2436',pt:'#4a2a66'},b_spo:{w:'bm7',k:8,add:'nest'},b_lev:{w:'bm7',k:4,both:1,cold:1},b_bld:{w:'co4',no:['pb_hhat']},b_wal:{w:'wd1',k:4,both:1},b_cmd:{w:'mi2',no:['pb_bere']},b_pe:{w:'sp4'},b_pil:{w:'pl1',no:['pb_pcap']}};
export const BOSS=Object.fromEntries(Object.entries(SP).map(([k,v])=>[k,[v.w]]));
// 家人的職業、劇情人物：固定的長相 [男, 女]
const JOB={cook:['m14','chf'],nurse:['mm3','mf1'],hunter:['wd1','f04'],farmer:['gar','f17'],carp:['co4','cof'],mech:['m11','sw2'],guard:['po6','sf1'],music:['m04','f12']};
const STY={sytr:'bm4',syfl:'pl1',syam:'bf2',sygt:'m04',syhr:'f14',sygd:'gar',sycl:'f15'};
const hs=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))%99991;return h/99991};
const CAP=new Set('co7 co4 cof fi2 fi6 po2 po3 sf1 sm1 pl1 mi1 mi2 chf del wd1 m18'.split(' '));
const WM=new Set('f01 f02 f03 f04 f05 f07 f08 f09 f11 f12 f13 f14 f15 f17 bf1 bf2 bf3 bf4 chf cof mf1 mf2 sf1 sw2'.split(' '));
// 人：同一個人每次看到都一樣（隊友那邊也一樣）。戴帽子的職業就挑沒戴帽子的人
export function person_(k,p,hat){const S=k.hd;if(!S)return;S.fx=hs((p.n||p.id||'')+(p.v||''));S.tp='';const f=p.f?1:0,w=STY[p.id]||(p.h?null:JOB[p.j]?.[f])||null;S.nh=p.id=='syfl';S.wf=w&&(STY[p.id]||!(hat&&CAP.has(w)))?w:null;S.sx=p.f==null?null:f;S.key='#'}

// ---- 材質：貼圖 ＋ 換衣服顏色 ＋ 殭屍的皮膚、髒汙、血
const base=[];
// 背心蓋住哪裡（人物站直的座標）：胸口、背、兩條肩帶
const VG=`float vgm(vec3 p){float x=abs(p.x),b=smoothstep(1.015,1.035,p.y)*(1.-smoothstep(1.375,1.40,p.y))*(1.-smoothstep(.185+.0*p.y,.20,x-(p.y<1.25?.03:0.)));float s=smoothstep(1.36,1.38,p.y)*(1.-smoothstep(1.52,1.54,p.y))*smoothstep(.052,.066,x)*(1.-smoothstep(.135,.15,x));return max(b,s);}
`;
export function mat(P,o,fl){const m=new T.MeshStandardMaterial({map:P.map,normalMap:P.nor,roughness:1,metalness:0,envMapIntensity:.62,alphaTest:.5,side:T.DoubleSide,shadowSide:T.FrontSide});const u=m.userData.u={uFlash:fl||{value:0},uNight:U.night,uZ:{value:o.z||0},uSd:{value:new T.Vector3(...(o.sd||[0,0,0]))},uTp:{value:new T.Vector4(0,0,0,0)},uPt:{value:new T.Vector4(0,0,0,0)},uLu:{value:new T.Vector2(...P.h.lu)},uSk:{value:new T.Vector3(1,1,1)},uJaw:{value:o.z?.2:0},uJp:{value:new T.Vector3(...P.h.jp)},uEy:{value:new T.Vector3(...P.h.ey)},uGo:{value:new T.Vector4(.5,.5,.5,0)},uKd:{value:new T.Vector4(0,0,0,0)},uVe:{value:new T.Vector4(0,0,0,0)},uVy:{value:P.h.top>1.775?0:-.055},uCt:{value:new T.Vector4(0,0,0,0)},uHr:{value:new T.Vector4(0,0,0,0)},uHk:{value:new T.Vector4(1,0,0,0)},uSo:{value:new T.Vector4(0,0,0,0)},uBw:{value:new T.Vector4(0,0,0,0)},uTime:U.time};m.userData.flash=u.uFlash;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader='attribute vec4 hx;varying vec4 vHx;varying vec3 vPr;uniform float uJaw;uniform vec3 uJp;uniform vec4 uKd,uVe,uBw;uniform float uVy;\n'+VG+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
vHx=hx;vPr=position;if(dot(abs(uBw),vec4(1.))>.0005){float ax=abs(position.x),y=position.y,bd=1.-smoothstep(.2,.26,ax),cw=uBw.y*smoothstep(1.1,1.24,y)*(1.-smoothstep(1.38,1.48,y))*bd,bw=uBw.z*exp(-pow((y-1.05)/.125,2.))*bd;/* 變瘦用縮的，外套和裡面的衣服才不會穿出來 */if(uBw.z<0.){transformed.xz*=1.+(cw+bw)*5.;cw=bw=0.;}transformed+=normal*(uBw.x*smoothstep(.16,.23,ax)*smoothstep(1.2,1.28,y+ax*.62)*(1.-smoothstep(.5,.58,ax))+cw+bw*(.62+.38*clamp(position.z*12.,-1.,1.))+uBw.w*smoothstep(.12,.3,y)*(1.-smoothstep(.86,1.0,y)));}if(uVe.w>.5){float v=vgm(position-vec3(0.,uVy,0.));transformed+=normal*v*(uVe.w>1.5?.030:.021);}if(uJaw>.001&&hx.w>.01){float a=uJaw*hx.w,c=cos(a),n=sin(a);vec3 d=transformed-uJp;transformed=uJp+vec3(d.x,d.y*c-d.z*n,d.z*c+d.y*n);}
if(uKd.x>3.5&&uKd.x<4.5){/* 腫起來的手臂 */float ax=uKd.z>.5?abs(position.x):-position.x,b=smoothstep(.15,.30,ax)*smoothstep(.9,1.02,position.y+ax*.5);transformed+=normal*b*(.052+.03*sin(position.y*31.+ax*17.)+.022*sin(position.y*67.+position.z*53.));}
else if(uKd.x>4.5&&uKd.x<5.5)transformed-=normal*.013*(1.-hx.w)*step(position.y,1.56);
else if(uKd.x>6.5)transformed+=normal*.05*smoothstep(.34,.0,length((position-vec3(0.,1.12,.08))*vec3(1.,.9,.8)));`);
  s.fragmentShader=`varying vec4 vHx;varying vec3 vPr;uniform float uFlash,uNight,uZ;uniform vec3 uSd,uSk,uEy;uniform vec4 uTp,uPt,uGo,uKd;uniform float uTime;uniform vec2 uLu;
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
`+VG+`uniform vec4 uVe,uCt,uHr,uSo,uHk;uniform float uVy;float hWet=0.;vec3 hEm=vec3(0.);
`+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
{vec3 c=diffuseColor.rgb;float lu=dot(c,vec3(.2126,.7152,.0722)),eye=step(.93,vHx.x),sk=clamp(vHx.x/.78,0.,1.)*(1.-eye);
 /* 換頭：身體留下脖子以下，頭留下脖子以上。長頭髮跟著頭走 */
 vec3 hp=vPr-uEy;float hx_=abs(vPr.x),fr_=step(-.05,hp.z)*step(hp.y,.03)*step(hx_,.060),f2_=step(-.05,hp.z)*step(hp.y,.006)*step(hx_,.054);/* 臉的正面：嘴唇、眉毛、鬍子不算頭髮 */
 float rg_=smoothstep(-.36,-.30,hp.y)*(1.-smoothstep(.2,.24,hx_))*(1.-uHk.y*step(.0,hp.z+.06)*step(hp.y,-.14));
 float hm_=(1.-smoothstep(.2,.45,max(vHx.x,max(vHx.y,vHx.z))))*rg_;
 float hk_=max(hm_*(1.-f2_),rg_*(1.-fr_)*step(-.14,hp.y)*(1.-step(.3,vHx.y))*max(1.-smoothstep(.34,.46,lu/uHk.x),smoothstep(.505,.56,c.g/max(c.r,.001))*uHk.z))*(1.-eye);
 if(uCt.x>.5){float cy=uCt.y+max(0.,hx_-.052)*1.3-min(0.,vPr.z-.03)*.55-(uCt.x>1.5?.012:0.);bool up=vPr.y>cy&&vHx.y<.5||hp.y>-.085;if(max(hm_*(1.-f2_),hk_*step(vPr.z,0.))>.5)up=true;if(uCt.x<1.5?up:!up)discard;}
 c=mix(c,uHr.rgb*clamp(pow(lu/max(uHr.a,.004),.55),.35,1.7),step(.001,uHr.a)*hk_);
 c=mix(c,uSo.rgb*clamp(pow(lu/.05,.6),.3,2.),uSo.a*(1.-smoothstep(.1,.13,vPr.y))*(1.-sk));
 c=mix(c,uTp.rgb*clamp(pow(lu/max(uLu.x,.012),.8),0.,2.6),uTp.a*vHx.y);c=mix(c,uPt.rgb*clamp(pow(lu/max(uLu.y,.012),.8),0.,2.6),uPt.a*vHx.z);c*=mix(vec3(1.),uSk,sk);
 if(uVe.w>.5&&vHx.x<.93){vec3 p=vPr-vec3(0.,uVy,0.);float v=vgm(p);if(v>.32){float fr=step(0.,p.z+.01),row=fract(p.y*21.),col=fract(p.x*24.+.5);vec3 g=uVe.rgb*(.75+.5*n3(p*260.)*.5+.25*n3(p*30.));
  /* 一排一排的織帶、車線、前面的彈匣袋 */float web=smoothstep(.06,.12,row)*(1.-smoothstep(.5,.56,row));g*=mix(1.,1.45,web*step(p.y,1.36));g*=1.-.45*web*(1.-smoothstep(.02,.05,abs(col-.5)))*step(p.y,1.36);
  if(uVe.w>1.5&&fr>.5&&p.y<1.2&&p.y>1.05){float c3=fract(p.x*9.5+.5);float ed=min(min(c3,1.-c3)/9.5,min(1.2-p.y,p.y-1.05));g=uVe.rgb*(1.15+.3*n3(p*90.))*mix(.35,1.,smoothstep(.0,.006,ed));g*=1.-.4*(1.-smoothstep(.0,.004,abs(p.y-1.155)));}
  g*=1.-.55*(1.-smoothstep(.32,.5,v));if(p.x>.022&&fr>.5&&p.y>1.24&&p.y<1.31&&p.x<.082&&uVe.w<1.5)g=vec3(.55,.56,.55)*(.8+.2*n3(p*200.));c=g;sk=0.;}}
 if(uZ>.01){vec3 q=vPr+uSd;float a=n3(q*3.3),b=n3(q*9.7),d=n3(q*27.),e=n3(q*71.),g=n3(q*173.);float l=dot(c,vec3(.2126,.7152,.0722));
  /* 皮膚：失血發青，凹陷的眼窩，爛掉的斑塊，細細的血管 */
  vec3 ap=vec3(abs(vPr.x),vPr.y,vPr.z)-uEy;float so=1.-smoothstep(.012,.05,length(ap*vec3(.8,1.15,.7))),ck=1.-smoothstep(.01,.045,length(ap-vec3(.014,-.058,-.012)));
  vec3 s=mix(vec3(l),c,.42)*mix(vec3(.84,.88,.70),vec3(.72,.76,.80),smoothstep(.3,.7,a))*(.60+.34*b+.12*e);s*=1.-.62*so;s*=1.-.3*ck;s=mix(s,s*vec3(.9,.62,.60),so*.7);
  float ve=(1.-smoothstep(.0,.03,abs(n3(q*21.+vec3(b,d,a)*1.6)-.5)))*smoothstep(.45,.65,b);s=mix(s,s*vec3(.55,.46,.58),ve*.5);
  float rf=a*.5+b*.3+d*.14+e*.06,ro=smoothstep(.545,.66,rf);s=mix(s,mix(vec3(.10,.052,.030),vec3(.045,.026,.016),smoothstep(.62,.72,rf))*(.6+.9*e),ro*.8);
  /* 衣服：褪色、沾泥 */
  vec3 k=mix(vec3(l),c,.62)*(.42+.36*b+.14*d+.08*g);float mu=smoothstep(.40,.72,a*.46+b*.3+d*.12+e*.12+max(0.,.4-vPr.y)*.7);k=mix(k,vec3(.062,.047,.031)*(.55+.7*d+.4*g),mu*.75);
  c=mix(k,s,sk);
  /* 血：嘴巴附近、胸前、手上最多。往下流的痕跡、噴到的小點、乾掉的邊緣 */
  float hm=1.-smoothstep(.02,.15,length((vPr-vec3(0.,uGo.w-.02,.13))*vec3(1.,.62,.8))),hc=1.-smoothstep(.05,.36,length((vPr-vec3(0.,uGo.w-.3,.12))*vec3(1.05,.66,.7))),hh=smoothstep(.48,.6,abs(vPr.x));
  float dr=n3(vec3(q.x*46.,q.y*4.2,q.z*46.)),am=.34*uGo.x+.27*hm*uGo.y+.19*hc*uGo.y+.18*hh*uGo.z;
  float f=a*.30+b*.26+d*.16+dr*.16+e*.08+g*.04+am-.86;float bl=smoothstep(-.012,.05,f),sp=smoothstep(.80,.84,n3(q*58.))*smoothstep(-.16,-.03,f)*.85;bl=max(bl,sp);
  float th=smoothstep(.0,.17,f);vec3 bc=mix(vec3(.105,.013,.009),vec3(.040,.006,.005),th);bc=mix(bc,vec3(.040,.013,.008),(1.-smoothstep(.0,.03,abs(f-.012)))*.55)*(.65+.55*e+.2*g);c=mix(c,bc*mix(.75+.9*l,1.,th),bl*(.62+.34*th));hWet=bl*th*smoothstep(.35,.6,d);
  /* 變種 */
  if(uKd.x>.5){float K=uKd.x,l2=dot(c,vec3(.2126,.7152,.0722));
   if(K<1.5){float y=vPr.y-uKd.y-(d-.5)*.10-(b-.5)*.09;if(y<0.)discard;float w=1.-smoothstep(.0,.10,y);c=mix(c,vec3(.15,.012,.010)*(.5+e),w);hWet=max(hWet,w*.8);if(!gl_FrontFacing)c=vec3(.07,.007,.006)*(.6+e);}
   else if(K<2.5){c=mix(c,c*vec3(.62,1.12,.42)+vec3(.0,.012,.0),.22+.6*sk+.22*vHx.y);float w=smoothstep(.55,.68,a*.5+b*.5)*(1.-smoothstep(.9,1.4,vPr.y+0.)*.0);c=mix(c,vec3(.16,.26,.03)*(.5+d),w*.6);hWet=max(hWet,w*.7);}
   else if(K<3.5)c=mix(c,c*vec3(.9,.42,.42),.55);
   else if(K<4.5){float ax=uKd.z>.5?abs(vPr.x):-vPr.x,w=smoothstep(.17,.25,ax)*smoothstep(.95,1.05,vPr.y+ax*.5);float v2=1.-smoothstep(.0,.07,abs(n3(q*13.+b)-.5));vec3 m2=mix(vec3(.34,.105,.085),vec3(.19,.045,.045),b)*(.55+.7*d);m2=mix(m2,vec3(.42,.24,.19),smoothstep(.55,.75,e)*.35);m2=mix(m2,vec3(.10,.02,.045),v2*.6);if(uKd.w>.5)m2=mix(m2,vec3(.10,.16,.15)*(.6+d),.6);c=mix(c,m2,w);hWet=max(hWet,w*(.35+.4*d));if(uKd.w>.5)c=mix(c,c*vec3(.6,.85,.85),.6);}
   else if(K<5.5){c=vec3(.018,.019,.024)*(.5+1.1*b+.5*e)*(.75+.5*l2);hWet=max(hWet,.55*d);}
   else if(K<6.5){float cr=1.-smoothstep(.0,.045,abs(n3(q*12.+b*1.5)-.5)),h=cr*smoothstep(.34,.5,a);c=mix(c*.16,vec3(.018,.015,.013)*(.5+e),.72);hEm=vec3(1.,.27,.035)*h*(1.1+.7*sin(uTime*2.3+a*17.));hWet=0.;}
   else{float w=smoothstep(.36,.18,length((vPr-vec3(0.,1.12,.12))*vec3(1.,.85,.7))+(b-.5)*.16);vec3 m2=K>7.5?mix(vec3(.13,.09,.16),vec3(.20,.17,.10),b):vec3(.13,.016,.014);c=mix(c,m2*(.45+.9*d),w*.92);hWet=max(hWet,w*.8);if(K>7.5)c=mix(c,c*vec3(.85,.8,.95)+vec3(.012,.010,.016),.6);}}
  /* 眼睛：瞳孔剩一點影子，上面一層白霧 */
  c=mix(c,mix(vec3(.50,.50,.41),c*vec3(1.5,1.4,1.),.38)*(.7+.35*d),eye);}
 diffuseColor.rgb=c;}`).replace('#include <roughnessmap_fragment>',`vec4 hN=texture2D(normalMap,vNormalMapUv);float roughnessFactor=clamp(hN.b,.24,1.);roughnessFactor=mix(roughnessFactor,.27,hWet*.85);`)
  .replace('#include <normal_fragment_maps>',T.ShaderChunk.normal_fragment_maps.replace('texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0','vec3(hN.xy*2.-1.,0.)').replace('mapN.xy *= normalScale;','mapN.xy*=normalScale;mapN.z=sqrt(max(.05,1.-dot(mapN.xy,mapN.xy)));'))
  .replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=vec3(1.,.25,.15)*uFlash;if(uZ>.01)totalEmissiveRadiance+=hEm+step(.93,vHx.x)*(uKd.x>4.5&&uKd.x<5.5?vec3(1.6,1.7,1.9):vec3(.85,.8,.5)*(.04+uNight*.5));`)};
 m.customProgramCacheKey=()=>'hd1';return m}
const col=(h,k=1)=>{const c=new T.Color(h);return[c.r*k,c.g*k,c.b*k]};
// ---- 一個模型的標籤：這是誰、是不是殭屍、衣服什麼顏色
const RT=['#5a6b7d','#7a3f34','#5b6b45','#8a7a5a','#4a4a52','#7d6a80','#9a8f7c','#3f5f6b'];
const POOL=[['m01','m02','m06','m07','m08','m09','m10','m11','m12','m13','m16','m20','m03','bm6'],['f01','f02','f04','f05','f07','f08','f09','f13','f14','f15','f17','bf4']];
function pickOf(t,seed,S){let L=t.who?[t.who]:t.z&&SP[S.tp]?[SP[S.tp].w]:S.wf?[S.wf]:MAP[t.o]||null;if(L&&!t.z&&!t.who&&!S.wf&&S.sx!=null&&t.o!='hero'){/* 名單上的男女要對得上 */L=L.filter(i=>WM.has(i)==!!S.sx&&!CAP.has(i));if(!L.length)L=POOL[S.sx]}if(!L)return null;const ok=L.filter(ready);return ok.length?ok[Math.floor(seed*997)%ok.length]:null}
// 膚色、髮色、鞋子、身形。沒選膚色又換了頭：身體跟著臉的膚色
function paint(u,id,t){const me=SKN[id],to=t.sk||(t.face&&t.face!==id?SKN[t.face]:null);if(to&&me)u.uSk.value.set(...to.map((v,i)=>Math.max(.05,Math.min(8,v/me[i]))));if(t.hr&&!CAP.has(id))u.uHr.value.set(...col(t.hr),HLU[id]||.014);if(me)u.uHk.value.set(me[0]*.2126+me[1]*.7152+me[2]*.0722,id=='mf2'?1:0,/^f(04|01|13|17)$/.test(id)?1:0,0);if(t.sh)u.uSo.value.set(...col(t.sh),.85);if(t.bw)u.uBw.value.set(...BW[t.bw])}
// 頭：另一個人的同一套骨架，只畫脖子以上
function head(k,t,S){const id=t?.face,P=id&&S.id&&id!==S.id?ready(id):null,ct=S.mt?.userData.u.uCt.value;if(!P){if(S.hm){S.hm.visible=false;S.hm.P=null}ct?.set(0,0,0,0);if(id&&S.id&&id!==S.id)person(id).then(()=>{S.key='#'}).catch(()=>{});return}
 if(!S.hm){const h=S.hm=new T.SkinnedMesh(P.geo[0],S.mt);h.skeleton=new T.Skeleton(k.mesh.skeleton.bones,P.ib);h.bindMatrix.copy(k.mesh.bindMatrix);h.bindMatrixInverse.copy(k.mesh.bindMatrixInverse);h.castShadow=h.receiveShadow=true;h.frustumCulled=false;h.P=P;Object.defineProperty(h,'geometry',{configurable:true,get(){return h.P.geo[S.lod]},set(){}});k.mesh.add(h)}
 const h=S.hm;h.P=P;h.visible=true;h.skeleton.boneInverses=P.ib;h.material?.userData?.u&&h.material!==S.mt&&h.material.dispose();const M=h.material=mat(P,{z:0,sd:[0,0,0]},S.m?.userData?.flash),u=M.userData.u;paint(u,id,{...t,bw:0,sk:t.sk});const y=P.h.ey[1]-.15;u.uCt.value.set(2,y,1,0);ct.set(1,S.p.h.ey[1]-.15,1,0);}
// 每個人頭髮原本多亮，換髮色時用
const HLU={m05:.016,m09:.013,m20:.017,m07:.005,bm3:.011,m11:.045,m12:.006,sp4:.022,m06:.022,m10:.004,m04:.01,m18:.004,m14:.024,po6:.013,gar:.016,f04:.3,f01:.15,f07:.014,f08:.013,bf4:.014,f11:.008,f14:.038,f13:.3,sw2:.006,f12:.011,f17:.17,f05:.007,f03:.005,f09:.033,f15:.05,mf2:.014,sf1:.01};
// 給 assets.js 的 character() 用：把 geometry 和 material 換成會自己選的
export function hook(k){const m=k.mesh,St={g:m.geometry,m:m.material,id:null,mt:null,lod:0,fr:-1,seed:Math.random(),key:''};k.hd=St;if(HD.live.size>500)for(const r of HD.live)if(!r.deref())HD.live.delete(r);HD.live.add(new WeakRef(k));
 const sync=()=>{if(St.key!=='#'&&St.a===St.g&&St.b===St.m&&St.c===HD.on&&St.d===St.fx&&St.e===St.tp)return;St.a=St.g;St.b=St.m;St.c=HD.on;St.d=St.fx;St.e=St.tp;const t=HD.on&&St.g?.userData?.hd,id=t?pickOf(t,St.fx??St.seed,St):null;const key=id?id+JSON.stringify(t)+(St.fx??St.seed)+(St.tp||''):'';if(key===St.key)return;St.key=key;const P=id&&ready(id),was=St.id;St.id=P?id:null;if(St.id!==was)bonesOf(k,P);if(!P){head(k,null,St);return gear(k,null)}
  const z=t.z?1:0,s=St.fx??St.seed,r=n=>{const x=Math.sin(s*917.3+n*78.2)*43758.5;return x-Math.floor(x)};St.mt?.dispose();const M=St.mt=mat(P,{z,sd:[r(1)*9,r(2)*9,r(3)*9]},St.m?.userData?.flash),u=M.userData.u;St.p=P;
  u.uGo.value.set(z?r(4)**1.6:0,z?.35+.65*r(5):0,z?.3+.7*r(6):0,P.h.jp[1]);
  if(t.top)u.uTp.value.set(...col(t.top),.88);else if(t.i||z&&r(7)<.45)u.uTp.value.set(...col(RT[Math.floor(r(8)*RT.length)]),.62);if(t.pt)u.uPt.value.set(...col(t.pt),.88);paint(u,id,t);if(z)u.uJaw.value=.08+.26*r(9);const q=z&&SP[St.tp]||null;if(q){u.uKd.value.set(q.k||0,q.k==1?.5:0,q.both||0,q.cold||0);if(q.top)u.uTp.value.set(...col(q.top),.9);if(q.pt)u.uPt.value.set(...col(q.pt),.9);if(q.k>3)u.uJaw.value=.34}gear(k,q);head(k,t,St)};
 St.sync=sync;
 Object.defineProperty(m,'geometry',{configurable:true,get(){if(!HD.on)return St.g;sync();if(!St.id)return St.g;if(St.fr!==HD.fr){St.fr=HD.fr;const c=HD.cam,e=m.matrixWorld.elements;let d=c?Math.hypot(e[12]-c.position.x,e[14]-c.position.z,e[13]-c.position.y):0;d*=HD.lk||1;const L=St.lod;/* 換精細度留一點空間，才不會在邊界一直跳 */const D=[4.2,12,26];let n=d<D[0]?0:d<D[1]?1:d<D[2]?2:3;if(n!==L&&Math.abs(d-D[Math.min(n,L)])<.5)n=L;St.lod=St.fix??n}return St.p.geo[St.lod]},set(g){St.g=g}});
 Object.defineProperty(m,'material',{configurable:true,get(){if(!HD.on)return St.m;sync();return St.id?St.mt:St.m},set(v){St.m=v}});
 return k}
// 變種身上長出來的東西：一團一團的囊、爪子、骨刺
let PG=null;function lump(L){const P=[],N=[],C=[],M=[],I=[];for(const e of L){if(e.k){const g=new T.ConeGeometry(e.w,e.l,7,4).toNonIndexed(),p=g.attributes.position;/* 尖的那頭彎一點 */for(let i=0;i<p.count;i++){const u=p.getY(i)/e.l+.5;p.setZ(i,p.getZ(i)-u*u*e.l*.16)}g.translate(0,e.l/2,0);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),e.d));g.translate(e.x,e.y,e.z);g.computeVertexNormals();const n=g.attributes.normal,k=new T.Color(e.c).convertLinearToSRGB(),o=P.length/3;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i)*127,n.getY(i)*127,n.getZ(i)*127);C.push(k.r*235,k.g*235,k.b*235,0);M.push(120,20);I.push(o+i)}continue}const[x,y,z,sx,sy,sz,c,gl,r=.4]=e;const g=new T.IcosahedronGeometry(1,2),o=P.length/3,p=g.attributes.position,k=new T.Color(c).convertLinearToSRGB();for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),d=p.getZ(i),w=1+.09*Math.sin(a*7+x*90)+.07*Math.sin(b*9+d*5+z*70);P.push(x+a*sx*w,y+b*sy*w,z+d*sz*w);const q=new T.Vector3(a/sx,b/sy,d/sz).normalize();N.push(q.x*127,q.y*127,q.z*127);const h=.72+.28*b;C.push(k.r*255*h,k.g*255*h,k.b*255*h,gl*255);M.push(r*255,20);I.push(o+i)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(N),3,true));g.setAttribute('acol',new T.BufferAttribute(new Uint8Array(C.map(v=>Math.max(0,Math.min(255,v)))),4,true));g.setAttribute('mr',new T.BufferAttribute(new Uint8Array(M),2,true));g.setIndex(I);return g}
function parts(){if(PG)return PG;const r=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(77),cone=(x,y,z,l,w,dx,dy,dz,c)=>{return[{k:1,x,y,z,l,w,d:new T.Vector3(dx,dy,dz).normalize(),c}]};
 const sac=[];for(const[x,y,z,s]of[[0,1.49,.115,.052],[.066,1.485,.085,.043],[-.068,1.475,.085,.047],[.036,1.43,.135,.04],[-.034,1.42,.14,.044],[.0,1.385,.15,.033],[.095,1.44,.06,.034],[-.1,1.43,.055,.03]])sac.push([x,y,z,s,s*1.12,s,'#7fae22',.55,.25]);
 const nest=[];for(let i=0;i<11;i++){const a=(r()-.5)*2.1,y=.95+r()*.36,s=.022+r()*.03,x=Math.sin(a)*.15,z=.05+Math.cos(a)*.12;nest.push([x,y,z,s,s*1.1,s,i%3?'#4a0d0c':'#1c0a0b',0,.3]);if(i%3==0)nest.push([x+.006,y+.006,z+s*.85,.006,.006,.004,'#ffcf6a',1,.3])}
 const spk=[];for(const[x,y,z,l]of[[-.30,1.38,-.05,.11],[-.36,1.33,-.05,.13],[-.43,1.27,-.04,.12],[-.5,1.20,-.02,.1],[-.26,1.42,-.04,.08]])spk.push(...cone(x,y,z,l,.017,-.35,.75,-.55,'#c9b994'));
 const claw=s=>[0,1,2,3].flatMap(i=>cone(s*.632,1.0-.004*i,.128-i*.021,.2,.0105,s*.3,-.93,.2,'#d8ceb0'));
 PG={sac:[['Neck',lump(sac)]],nest:[['Torso',lump(nest)]],spk:[['UpperArmR',lump(spk)]],claw:[['HandL',lump(claw(1))],['HandR',lump(claw(-1))]]};return PG}
function gear(k,q){const S=k.hd;for(const m of S.ad||[])m.removeFromParent();S.ad=null;S.q=q;if(q?.add&&S.p){S.ad=parts()[q.add].map(([b,g])=>{const m=new T.Mesh(g,A.mats.prop),i=A.chars.joints.findIndex(j=>nm(j.n)==b);m.castShadow=true;m.matrixAutoUpdate=false;m.matrix.copy(S.p.ib[i]);k.B[b].add(m);return m});if(k.arm)k.arm.visible=true}
 for(const b of BL)for(const c of k.B[b].children)if(c.userData.at)place(k,c,b);vest(k)}
const BL=['HandL','HandR','Head','Neck','Chest','Hips','Torso','Abdomen'];
// 換骨架尺寸，手上拿的東西跟著移到新的手掌
function bonesOf(k,P){const J=A.chars.joints,b=k.bones;for(let i=2;i<b.length;i++){b[i].position.fromArray(P?P.h.t[i]:J[i].t);if(!b[i].matrixAutoUpdate)b[i].updateMatrix()}k.mesh.skeleton.boneInverses=P?P.ib:A.boneInv;wrist(k,P)}
const GRIP=8.5e-4,V=new T.Vector3(),M_=new T.Matrix4();
export function wrist(k,P){for(const s of['L','R']){const w=k.B['Wr'+s],h=k.B['Hand'+s];if(!w)continue;w.position.copy(h.position);const p=k.B['Pa'+s];p.position.copy(h.position);if(P){const l=h.position.length();w.position.multiplyScalar(1-GRIP/l);p.position.multiplyScalar(1+7e-4/l)}}}
// 掛在骨頭上的東西：m0 是原本模型用的位置
// 寫實的身體比較厚、臉比較平：背心撐大、背包往後、眼鏡往臉上靠
// 防彈背心直接長在身體上：把胸口那一塊往外撐一點，畫成背心。每個人都合身
const VM={vest:['#2b3a52',1],kevlar:['#17191c',1],riotv:['#131416',2],i_platec:['#5b5638',2],tvestw:['#1f2326',2],fvestw:['#8f7f50',1.6]};
export function vest(k){const S=k.hd;if(!S?.id)return;let v=null;for(const c of k.B.Chest.children){const q=VM[c.userData.mn];if(q)v=q}const u=S.mt.userData.u.uVe.value;v?u.set(...col(v[0]),v[1]):u.set(0,0,0,0)}
const VEST=/^(pb_bib|pb_hiv|pb_pil|pb_belt|h_med|tvpk|fvpk|bib1|bib2|apb)$/,BAG=/^(tbag|pack|bag3|i_hbag|i_duff|bs_tanks|bs_spine|pb_ammo|sling)$/,FZ={i_sungl:[0,-.047],h_gls:[-.012,-.027,.92],rv_mask:[-.012,-.022,.84],rv_mask2:[-.012,-.022,.84],helm:[-.01,-.01,.9],mhelm:[-.01,-.01,.9],thelmw:[-.012,-.008,.92],tmask:[0,-.012,.96],fhat:[-.01,-.01,.95],rhelm:[0,-.006,.93],moto:[0,-.01,.92],i_scarf:[0,-.01,1.05],h_chef:[.006,-.01,1.0],i_straw:[-.02,0],i_goggl:[0,-.022],i_bandn:[.0,-.01],pb_nose:[.09,.045],maskm:[0,-.01],gasm:[0,-.012],i_oni:[0,-.008]};
const ZP={tvpk:.245,fvpk:.24,apb:.205};
const Jx={},AD=new T.Matrix4(),AI=new T.Matrix4();
function adj(P,bone,n){const i=Jx[bone]??(Jx[bone]=A.chars.joints.findIndex(j=>nm(j.n)==bone)),t=P.h.ts;let sx=1,sz=1,sy=1,y=0,z=0;const v=VEST.test(n);if(!v&&!BAG.test(n)&&!FZ[n])return false;AI.copy(A.boneInv[i]).invert();const J=AI.elements,jy=J[13],jz=J[14];
 if(v){const f=t[0]+.012,b=Math.min(t[1],.16)+.012;sx=Math.max(1,(t[2]+.012)/.146);sz=(f+b)/.237;z=f-.149*sz;const zi=ZP[n];if(zi)z=f+(n=='apb'?.078:.034)-zi*sz;y=/^(pb_belt|h_med)$/.test(n)?0:P.h.top>1.775?.018:-.02}else if(BAG.test(n))z=-(Math.min(t[1],.15)-.088)*(bone=='Hips'?.6:1);else{const q=FZ[n],k=q[2]||1;sx=sy=sz=k;y=q[0]+(jy+.1)*(1-k);z=q[1]+.02*(1-k)}
 AD.set(sx,0,0,0,0,sy,0,y,0,0,sz,jz*(1-sz)+z,0,0,0,1);AD.multiply(AI);AD.premultiply(A.boneInv[i]);return true}
export function place(k,c,bone){const P=k.hd?.id?k.hd.p:null,m=c.userData.at;c.matrix.copy(m);if(P&&!/^Hand/.test(bone)&&adj(P,bone,c.userData.mn))c.matrix.premultiply(AD);if(P&&/^Hand/.test(bone))c.matrix.premultiply(M_.makeTranslation(0,-GRIP,0));const no=P&&k.hd.q?.no||null;if(no?.includes(c.userData.mn)||P&&/^h_(old|bun)$/.test(c.userData.mn)||P&&k.hd.nh&&c.userData.mn=='h_plt'||P&&(VM[c.userData.mn]||/^bib\d$/.test(c.userData.mn))){c.visible=false;c.userData.hh=1}else if(c.userData.hh){c.visible=true;c.userData.hh=0}c.matrixWorldNeedsUpdate=true}
export function frame(cam){HD.fr++;HD.cam=cam}
export function set(on){HD.on=!!on&&HD.ok;for(const r of HD.live){const k=r.deref();if(!k){HD.live.delete(r);continue}k.hd.key='#';if(!HD.on){if(k.hd.id){k.hd.id=null;bonesOf(k,null);gear(k,null)}k.hd.key=''}else k.hd.sync()}}

A.hook=hook;A.hdOn=()=>HD.on;A.hplace=place;A.hvest=vest;
// 趁標題畫面，一次一張把貼圖送進顯示卡，遊戲中才不會停一下
let wq=null;export function warm(r){if(!HD.on)return false;wq??=Object.values(HD.P).filter(P=>P.map).flatMap(P=>[P.map,P.nor]);const t=wq.shift();if(!t)return false;if(t.onUpdate)try{r.initTexture(t)}catch{}return true}
