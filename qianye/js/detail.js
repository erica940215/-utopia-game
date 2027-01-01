// 4.0 材質細節：木紋、金屬刮痕、布料、牆腳的髒污、地板的磨痕、貼圖的大片明暗。
// 全部在著色器裡算，不用多載貼圖。畫質「流暢」時整段跳過，「均衡」只算顏色，「高畫質」再加上表面起伏
import * as T from '../vendor/three.js';
export const uDt=new Float32Array(1);
for(const k of['standard','physical'])T.ShaderLib[k].uniforms.uDt={value:uDt};
// 雜訊存成一張小貼圖：比每個點現算快很多，遠看時會自動變平滑，不會閃
export const noise=(()=>{const n=256,d=new Uint8Array(n*n);let s=20261226;for(let i=0;i<d.length;i++){s=(s*48271)%2147483647;d[i]=s>>>9&255}const t=new T.DataTexture(d,n,n,T.RedFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.unpackAlignment=1;t.needsUpdate=true;t.clone=()=>t;return t})();
for(const k of['standard','physical'])T.ShaderLib[k].uniforms.uNz={value:noise};
// 手機的「均衡」只算十幾公尺內的，遠的本來就看不太出來
const ph=matchMedia('(pointer:coarse)').matches;export const level=q=>{uDt[0]=ph&&q==1?.7:q};
const K=T.ShaderChunk;
K.lights_pars_begin='uniform float uDt[1];uniform sampler2D uNz;\nfloat nz(vec2 p){return texture2D(uNz,p*.00390625).r;}float nq(vec2 p,vec2 a,vec2 b){return textureGrad(uNz,p*.00390625,a*.00390625,b*.00390625).r;}\n'+K.lights_pars_begin;
// 由高度差推出表面起伏
const FN=`
/* 長度是零的時候直接用原本的法線：不然有些顯示卡會算出「不是數字」，再被泛光放大成一整塊黑 */
vec3 sn(vec3 v,vec3 d){float l=dot(v,v);return l>1e-18&&l<1e18?v*inversesqrt(l):d;}
vec3 dtC(vec3 N,vec3 a,vec3 b,float hx,float hy,float k){a*=1000.;b*=1000.;vec3 r=cross(b,N),s=cross(N,a);float d=dot(a,r);return sn(abs(d)*N-(d<0.?-1000.:1000.)*(hx*r+hy*s)*k,N);}
`;
K.lights_pars_begin+=FN;
// ---- 貼圖材質：牆、地板、路面、屋頂
K.normal_fragment_maps+=`
#ifdef SDET
float ds=length(vViewPosition);if(uDt[0]>.5&&(uDt[0]>.9||ds<15.)){float lf=uDt[0]>.9?1.:1.-smoothstep(9.,15.,ds);vec3 b0=diffuseColor.rgb;float r0=roughnessFactor;vec3 wp=cameraPosition-vViewPosition*mat3(viewMatrix),gn=nonPerturbedNormal*mat3(viewMatrix),vA=dFdx(-vViewPosition),vB=dFdy(-vViewPosition),wA=vA*mat3(viewMatrix),wB=vB*mat3(viewMatrix);float up=abs(gn.y),lu=dot(diffuseColor.rgb,vec3(.3,.59,.11)),h=0.;
 float kd=1.-smoothstep(10.,26.,ds),kn=1.-smoothstep(2.5,8.,ds);
 if(up>.6){vec2 q=wp.xz,gx=wA.xz,gy=wB.xz;float a=nq(q*.42,gx*.42,gy*.42),b=nq(q*1.9+7.,gx*1.9,gy*1.9),c=nq(q*6.3+3.,gx*6.3,gy*6.3),f=nq(q*37.,gx*37.,gy*37.);
  diffuseColor.rgb*=mix(.78,1.16,a*.55+b*.3+c*.15)*mix(1.,.9+.2*f,kn);
  /* 走過的地方磨得比較亮，角落積灰 */
  float w=smoothstep(.45,.8,nq(q*.9+21.,gx*.9,gy*.9));roughnessFactor=clamp(roughnessFactor*mix(1.06,.72,w*(1.-c*.5))+(.5-lu)*.16,.18,1.);
#ifdef SOUT
  /* 戶外：裂縫裡的泥土、油漬、落塵 */
  float ol=smoothstep(.74,.9,nq(q*.63+40.,gx*.63,gy*.63)*.6+nq(q*2.7+12.,gx*2.7,gy*2.7)*.4);diffuseColor.rgb*=1.-ol*.34;roughnessFactor=mix(roughnessFactor,.55,ol*.6);
  float mu=smoothstep(.55,.85,nq(q*.23+90.,gx*.23,gy*.23)*.6+c*.4);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.86,.78,.64),mu*.55);
#else
  float sc=smoothstep(.87,.93,nq(vec2(q.x*1.3+q.y*.4,q.y*16.),gx*vec2(1.3,16.),gy*vec2(1.3,16.)))*step(.55,b);diffuseColor.rgb*=1.-sc*.16*kd;
#endif
  h=c*.5+f*.4;}
 else{bool zz=abs(gn.x)>abs(gn.z);vec2 q=vec2(zz?wp.z:wp.x,wp.y),gx=vec2(zz?wA.z:wA.x,wA.y),gy=vec2(zz?wB.z:wB.x,wB.y);float a=nq(q*.55,gx*.55,gy*.55),b=nq(q*vec2(2.3,1.7)+5.,gx*vec2(2.3,1.7),gy*vec2(2.3,1.7)),f=nq(q*29.,gx*29.,gy*29.),y=wp.y;
#ifdef SOUT
  diffuseColor.rgb*=mix(.8,1.13,a*.6+b*.4)*mix(1.,.92+.16*f,kn);
  /* 牆腳濺上來的泥水 */
  float g=(1.-smoothstep(.0,.75,y-(b-.5)*.7))*smoothstep(-.05,.02,y);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.5,.45,.36),g*.7);
  /* 雨水流過的直條痕跡、屋簷下的黑漬 */
  float st=nq(vec2(q.x*5.2,q.y*.33+3.),gx*vec2(5.2,.33),gy*vec2(5.2,.33)),sk=smoothstep(.58,.9,st)*smoothstep(.3,.75,a+.2);diffuseColor.rgb*=1.-sk*.3;
  float tp=smoothstep(1.9,2.75,y+(st-.5)*1.1)*(1.-smoothstep(2.75,3.1,y));diffuseColor.rgb*=1.-tp*.2;
  roughnessFactor=clamp(roughnessFactor+(.5-lu)*.12-sk*.1,.2,1.);
#else
  /* 室內牆面：手摸過的地方發黃，牆角比較暗 */
  diffuseColor.rgb*=mix(.93,1.05,a*.6+b*.4)*mix(1.,.965+.07*f,kn);
  float g=(1.-smoothstep(.0,.28,y-(b-.5)*.2))*smoothstep(-.05,.02,y);diffuseColor.rgb*=1.-g*.2;
  float hd=(1.-smoothstep(.0,.5,abs(y-1.15)))*smoothstep(.62,.85,b*.7+a*.3);diffuseColor.rgb*=mix(vec3(1.),vec3(.93,.88,.78),hd*.6);
  float ck=nq(q*vec2(3.1,2.7)+nq(q*7.,gx*7.,gy*7.)*.9,gx*vec2(3.1,2.7),gy*vec2(3.1,2.7));ck=1.-smoothstep(.0,.018,abs(ck-.5));diffuseColor.rgb*=1.-ck*.16*smoothstep(.6,.8,a)*kd;
#endif
  h=f*.5+nq(q*8.,gx*8.,gy*8.)*.5;}
 diffuseColor.rgb=mix(b0*.97,diffuseColor.rgb,lf);roughnessFactor=mix(r0,roughnessFactor,lf);float hx=dFdx(h),hy=dFdy(h);if(uDt[0]>1.5&&ds<12.)normal=dtC(normal,vA,vB,hx*.0036,hy*.0036,1.-smoothstep(5.,12.,ds));
}
#endif
#ifdef VDET
#ifdef HQT
if(!hq)
#endif
if(uDt[0]>.5){vec3 vA=dFdx(-vViewPosition),vB=dFdy(-vViewPosition),dx=dFdx(vPo),dy=dFdy(vPo);float ds=length(vViewPosition),kd=1.-(uDt[0]>.9?smoothstep(12.,26.,ds):smoothstep(6.,13.,ds)),kn=1.-smoothstep(3.,8.,ds);if(kd>.01){vec3 n=abs(vNo),c=vCol.rgb,p=vPo;vec2 q=n.y>n.x&&n.y>n.z?p.xz:n.x>n.z?p.zy:p.xy;bool top=n.y>n.x&&n.y>n.z;vec2 gx=top?dx.xz:n.x>n.z?dx.zy:dx.xy,gy=top?dy.xz:n.x>n.z?dy.zy:dy.xy;float ro=vMR.x,me=vMR.y*255.,bs=0.,lu=dot(c,vec3(.3,.59,.11));vec2 bf=vec2(46.);
 float big=nq(q*2.7+p.zx*.3,gx*2.7,gy*2.7),md=nq(q*13.+3.,gx*13.,gy*13.);
#ifdef VCHAR
 /* 布料：織紋和髒污；皮膚：毛孔和血色 */
 bool sk=c.r>c.g*1.25&&c.g>c.b*1.05&&lu>.12&&ro<.8;
 if(sk){float f=nq(q*230.,gx*230.,gy*230.);diffuseColor.rgb*=mix(vec3(.93,.86,.84),vec3(1.05,1.03,1.02),big*.5+md*.5)*mix(1.,.95+.1*f,kn);roughnessFactor=mix(.42,.62,md);bf=vec2(190.);bs=.0005;}
 else{float f=.5*(nq(q*vec2(330.,46.),gx*vec2(330.,46.),gy*vec2(330.,46.))+nq(q*vec2(46.,330.)+9.,gx*vec2(46.,330.),gy*vec2(46.,330.))),fd=smoothstep(.2,.85,nq(q*vec2(9.,5.)+big*2.,gx*vec2(9.,5.),gy*vec2(9.,5.)));diffuseColor.rgb*=mix(.8,1.12,big*.4+md*.3+fd*.3)*mix(1.,.76+.48*f,kn);roughnessFactor=clamp(max(ro,.62)*(.94+.12*md),.4,1.);bf=vec2(58.,33.);bs=.0026;
  float mu=(1.-smoothstep(.02,.5,p.y))*md;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.12,.095,.065),mu*.35*step(.5,ro));}
#else
 int cl=me<15.5?int(me+.5):0;
 if(cl==0){if(me>90.&&ro<.7)cl=5;else if(ro>.55&&c.r>c.b*1.55&&c.r>c.g*1.08&&c.g-c.b>(c.r-c.b)*.12&&lu>.012&&lu<.55)cl=1;else if(me>60.)cl=10;else cl=ro>.8?8:7;}
 if(cl==1){/* 木頭：沿著長邊的木紋和節、磨白的邊 */
  vec2 w=top?q.yx:q,wx=top?gx.yx:gx,wy=top?gy.yx:gy;float v=nq(vec2(w.x*3.1+nq(q*2.,gx*2.,gy*2.)*1.3,w.y*.7),wx*vec2(3.1,.7),wy*vec2(3.1,.7)),g=nq(vec2(w.x*74.+v*11.,w.y*3.1),wx*vec2(74.,3.1),wy*vec2(74.,3.1)),e=nq(vec2(w.x*23.+v*6.,w.y*1.4+4.),wx*vec2(23.,1.4),wy*vec2(23.,1.4)),rg=.5+.5*sin((w.x*17.+v*7.+nq(w*vec2(4.,.9),wx*vec2(4.,.9),wy*vec2(4.,.9))*3.)*6.28);diffuseColor.rgb*=mix(1.,.6+.52*(g*.45+e*.35)+.34*rg*.6,kd);diffuseColor.rgb*=mix(vec3(.88,.86,.84),vec3(1.12,1.08,1.02),v);roughnessFactor=clamp(roughnessFactor*(.78+.4*g),.3,1.);bf=top?vec2(3.,62.):vec2(62.,3.);bs=.0012;}
 else if(cl==2){/* 布：經緯線和起毛 */
  float f=.5*(nq(q*vec2(210.,30.),gx*vec2(210.,30.),gy*vec2(210.,30.))+nq(q*vec2(30.,210.)+9.,gx*vec2(30.,210.),gy*vec2(30.,210.))),u=nq(q*61.,gx*61.,gy*61.);diffuseColor.rgb*=mix(.84,1.12,big*.5+md*.5)*mix(1.,.7+.42*f+.18*u,kn);roughnessFactor=.97;bf=vec2(120.);bs=.0015;}
 else if(cl==3){/* 皮革：細毛孔、幾道坐出來的皺褶，常坐的地方發亮 */
  float f=nq(q*140.,gx*140.,gy*140.),u=nq(q*vec2(19.,11.)+md,gx*vec2(19.,11.),gy*vec2(19.,11.)),ck=1.-smoothstep(.0,.035,abs(u-.5));ck*=smoothstep(.5,.75,big);diffuseColor.rgb*=mix(.8,1.12,big*.6+md*.4)*(1.-ck*.2*kn)*mix(1.,.93+.14*f,kn);roughnessFactor=mix(.34,.66,big*.6+f*.4);bf=vec2(74.);bs=.0012;}
 else if(cl==4){/* 陶瓷、搪瓷：水垢和小缺角 */
  float st=smoothstep(.55,.9,nq(vec2(q.x*11.,q.y*1.3),gx*vec2(11.,1.3),gy*vec2(11.,1.3)))*(top?.3:1.);diffuseColor.rgb*=mix(.95,1.03,big)*mix(vec3(1.),vec3(.87,.81,.68),st*.45);roughnessFactor=mix(.14,.34,md*st+.2*big);
  float ch=smoothstep(.9,.95,nq(q*9.7+big*3.,gx*9.7,gy*9.7));diffuseColor.rgb*=1.-ch*.35;}
 else if(cl==5){/* 金屬：刷紋、刮痕、鏽 */
  float s=nq(top?q*vec2(2.,230.):q*vec2(230.,2.),gx*(top?vec2(2.,230.):vec2(230.,2.)),gy*(top?vec2(2.,230.):vec2(230.,2.))),r=smoothstep(.69,.77,nq(q*3.7+9.,gx*3.7,gy*3.7)*.5+md*.24+nq(q*39.,gx*39.,gy*39.)*.16+nq(q*97.,gx*97.,gy*97.)*.1);diffuseColor.rgb*=mix(1.,.955+.09*s,kn)*mix(.9,1.06,big*.6+md*.4);roughnessFactor=clamp(roughnessFactor*(.84+.3*s+.24*big),.16,1.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.2,.085,.035)*(.6+.7*md),r*.5*kd);roughnessFactor=mix(roughnessFactor,.95,r*.7);metalnessFactor*=1.-r*.8;bf=top?vec2(2.,150.):vec2(150.,2.);bs=.0003;
  float sc=smoothstep(.92,.97,nq(q*vec2(9.,33.)+md*2.,gx*vec2(9.,33.),gy*vec2(9.,33.)));diffuseColor.rgb*=1.+sc*.5*kd;}
 else if(cl==10){/* 烤漆鐵件：邊緣掉漆露出鏽 */
  float r=smoothstep(.71,.77,nq(q*4.7+9.,gx*4.7,gy*4.7)*.48+md*.26+nq(q*39.,gx*39.,gy*39.)*.16+nq(q*97.,gx*97.,gy*97.)*.1);diffuseColor.rgb*=mix(.86,1.08,big*.6+md*.4);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.075,.035)*(.5+.9*md),r*.75*kd);roughnessFactor=mix(clamp(roughnessFactor*(.85+.3*md),.2,1.),.95,r);bf=vec2(33.);bs=.0005+r*.0016;}
 else if(cl==6){/* 葉子：葉脈和嫩葉 */
  float f=nq(q*52.,gx*52.,gy*52.);diffuseColor.rgb*=mix(vec3(.78,.86,.72),vec3(1.14,1.1,.92),big*.4+md*.6)*(.9+.2*f);bf=vec2(52.);bs=.0014;}
 else if(cl==11){float f=nq(q*64.,gx*64.,gy*64.);diffuseColor.rgb*=mix(.84,1.1,md*.6+f*.4);bf=vec2(64.);bs=.0014;}
 else if(ro>.2){/* 石頭、水泥、紙、塑膠、橡膠 */
  float f=nq(q*46.,gx*46.,gy*46.),u=nq(q*121.,gx*121.,gy*121.),gk=cl==7?.35:cl==9?.55:1.;diffuseColor.rgb*=mix(1.,mix(.8,1.14,big*.4+md*.3+f*.3)*mix(1.,.92+.16*u,kn),kd*gk);roughnessFactor=clamp(roughnessFactor*(.88+.24*md),.2,1.);bs=.0016*gk;
  float ch=smoothstep(.86,.94,nq(q*8.3+big*3.,gx*8.3,gy*8.3))*gk;diffuseColor.rgb*=1.-ch*.22*kd;}
 else{/* 烤漆車殼、玻璃：洗車後留下的水痕和灰 */
  float f=nq(q*vec2(4.,1.1)+2.,gx*vec2(4.,1.1),gy*vec2(4.,1.1)),u=nq(q*23.,gx*23.,gy*23.);diffuseColor.rgb*=mix(.93,1.03,f);roughnessFactor=clamp(roughnessFactor+big*.14+u*.03,.12,1.);}
 /* 靠近地面的地方沾泥灰 */
 if(vPo.y>-.06&&vPo.y<1.1){float du=(1.-smoothstep(.02,.95,vPo.y))*smoothstep(.2,.75,big*.6+md*.4)*(top?.18:1.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.108,.078),du*(cl==5||cl==4?.24:.4)*kd);roughnessFactor=mix(roughnessFactor,.95,du*.5);}
#endif
 /* 起伏：同一個投影面上多取兩點算斜率，換面的地方才不會有雜點 */
 if(uDt[0]>1.5&&ds<9.&&bs>0.){vec2 a=gx*bf,b=gy*bf,u=q*bf;float h=nq(u,a,b);normal=dtC(normal,vA,vB,(nq(u+a,a,b)-h)*bs,(nq(u+b,a,b)-h)*bs,1.-smoothstep(3.5,9.,ds));}
}}
#endif
`;
// 最後一道：這個點如果算壞了就用暗一點的底色，太亮的壓住，不讓它進後製
K.common+=`
bvec3 nf(vec3 v){return equal(floatBitsToUint(v)&uvec3(0x7F800000u),uvec3(0x7F800000u));}
`;
K.opaque_fragment=`{bvec3 bd=nf(outgoingLight);if(bd.x||bd.y||bd.z){bvec3 b2=nf(diffuseColor.rgb);outgoingLight=b2.x||b2.y||b2.z?vec3(.02):clamp(diffuseColor.rgb,0.,1.)*.08;}outgoingLight=clamp(outgoingLight,vec3(0.),vec3(400.));}
`+K.opaque_fragment;
