// 畫面：渲染器、鏡頭、光影、後製、粒子、血跡
import {A,T,U,surf,vmat} from './assets.js';
import {level} from './detail.js';
export const X={q:1,shake:0,az:0,pi:.2,zoom:1,tp:false,cam:null,scene:null,r:null,W:1,H:1};
export const CUT={pl:{value:new T.Vector3()},dir:{value:new T.Vector2(0,1)},on:{value:1},rc:{value:[new T.Vector4(),new T.Vector4(),new T.Vector4(),new T.Vector4()]}};
const V=new T.Vector3(),V2=new T.Vector3();
export const isPhone=matchMedia('(pointer:coarse)').matches;
// 照不到的點光源、手電筒直接跳過，白天等於免費
{const K=T.ShaderChunk,s=K.lights_fragment_begin.split('#if ( NUM_DIR_LIGHTS');s[0]=s[0].replaceAll('RE_Direct( directLight','if ( directLight.visible ) RE_Direct( directLight');K.lights_fragment_begin=s.join('#if ( NUM_DIR_LIGHTS')}
// 全場共用的天氣參數：時間、雲量、地面濕度、正在下雨。所有標準材質讀同一份
X.uW=new Float32Array(4);for(const k of['standard','physical'])T.ShaderLib[k].uniforms.uW={value:X.uW};
{const K=T.ShaderChunk;K.lights_pars_begin='uniform vec4 uW;float wh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\n'+K.lights_pars_begin+'\n/* 一次查表代替四次亂數，手機快很多 */float wn(vec2 p){vec2 f=fract(p);return texture2D(uNz,(floor(p)+f*f*(3.-2.*f)+.5)*.00390625).r;}\n';
 // 影子圖的邊緣慢慢淡掉，看遠處時才不會有一條明顯的界線
 K.shadowmap_pars_fragment=K.shadowmap_pars_fragment.replace('return mix( 1.0, shadow, shadowIntensity );','vec2 sE=abs(shadowCoord.xy*2.-1.);shadow=mix(shadow,1.,smoothstep(.82,.98,max(sE.x,sE.y)));return mix( 1.0, shadow, shadowIntensity );');
 if(isPhone){const a=K.shadowmap_pars_fragment,i=a.indexOf('#if defined( SHADOWMAP_TYPE_PCF )'),j=a.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )');if(i>0&&j>i)K.shadowmap_pars_fragment=a.slice(0,i)+`#if defined( SHADOWMAP_TYPE_PCF )
vec2 sz=shadowMapSize,sp=shadowCoord.xy*sz-.5,sf=fract(sp);sp=(floor(sp)+.5)/sz;vec2 sx=1./sz;
shadow=mix(mix(texture2DCompare(shadowMap,sp,shadowCoord.z),texture2DCompare(shadowMap,sp+vec2(sx.x,0.),shadowCoord.z),sf.x),mix(texture2DCompare(shadowMap,sp+vec2(0.,sx.y),shadowCoord.z),texture2DCompare(shadowMap,sp+sx,shadowCoord.z),sf.x),sf.y);
`+a.slice(j);else console.warn('shadow')}
 // 雲影：太陽光被慢慢飄過的雲遮住一部分
 const a='vec3 geometryPosition = - vViewPosition;';let L=K.lights_fragment_begin.replace(a,a+`\nfloat cloudK=1.;if(uW.y>.01){vec2 cw=(cameraPosition+geometryPosition*mat3(viewMatrix)).xz*.021+uW.x*vec2(.021,.009);float cn=wn(cw)*.62+wn(cw*2.3+5.)*.38;cloudK=mix(1.,.42+.58*smoothstep(.3,.58,cn),uW.y);}`);
 const i=L.indexOf('#if ( NUM_DIR_LIGHTS');L=L.slice(0,i)+L.slice(i).replace('RE_Direct( directLight','directLight.color*=cloudK;RE_Direct( directLight');K.lights_fragment_begin=L;
 // 戶外地面：下雨變深變亮，低窪處積水反光，雨滴打出漣漪
 K.lights_physical_fragment=`#ifdef OUTW
if(uW.z>.004){vec3 wp=cameraPosition-vViewPosition*mat3(viewMatrix);vec3 gn=normalize(normal*mat3(viewMatrix));float up=smoothstep(.55,.95,gn.y);float pn=wn(wp.xz*.27)*.56+wn(wp.xz*.8+9.)*.3+wn(wp.xz*2.7+3.)*.14;float pud=smoothstep(.57,.74,pn)*up*uW.z*float(OUTW);
diffuseColor.rgb*=mix(1.,mix(.66,.34,pud),uW.z*(.3+.7*up));roughnessFactor=mix(roughnessFactor,mix(.5,.22,pud),uW.z*up);
vec2 rp=wp.xz*5.;vec2 rc=floor(rp);float rt=fract(wh(rc)+uW.x*1.3);vec2 rd=fract(rp)-.5-.25*(vec2(wh(rc+3.),wh(rc+7.))-.5);float rr=length(rd);float rg=sin((rr-rt*.5)*42.)*smoothstep(.12,.0,abs(rr-rt*.5))*(1.-rt)*uW.w;
vec3 un=vec3(rd/max(rr,.02)*rg*.16,0.);normal=normalize(mix(normal,mat3(viewMatrix)*normalize(vec3(un.x,1.,un.y)),pud*.92));
#ifdef USE_FOG
float fr=.1+.9*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),4.);totalEmissiveRadiance+=fogColor*pud*fr*.55;
#endif
}
#endif
`+K.lights_physical_fragment}
// 目前畫面看得到的範圍（多留一圈，陰影和移動時才不會突然跳出來）
const FR=new T.Frustum(),PM=new T.Matrix4(),SP=new T.Sphere(),VC={x:1e9,y:0,z:0,a:0,f:0};
export const seen=(x,y,z,r)=>{SP.center.set(x,y,z);SP.radius=r+2.4;return FR.intersectsSphere(SP)||!!X.gv&&FR2.intersectsSphere(SP)};
// 7.0 人在樓上：X.gv 是「換回地面上真正的位置」要平移多少。窗外的小鎮用平移過的鏡頭再看一次
const FR2=new T.Frustum(),GM4=new T.Matrix4(),GMI=new T.Matrix4();const gfr=P=>{const v=X.gv;if(!v)return;GM4.copy(X.cam.matrixWorld);GM4.elements[13]+=v.y;GM4.elements[14]+=v.z;GMI.copy(GM4).invert();FR2.setFromProjectionMatrix(PM.multiplyMatrices(P,GMI))};X.vreset=()=>{VC.x=1e9;VC.t=0};
// 先畫小鎮、再畫這一層，共用同一份深度
export const two=go=>{const v=X.gv,c=X.cam;if(!v)return go(0);const p=c.position,y=p.y,z=p.z,s=X.scene,bg=s.background,k=X.sky?.visible;p.y+=v.y;p.z+=v.z;c.updateMatrixWorld();self.__qyS=1;try{go(1)}finally{self.__qyS=0;p.y=y;p.z=z;c.updateMatrixWorld()}s.background=null;if(X.sky)X.sky.visible=false;s.matrixWorldAutoUpdate=false;try{go(2)}finally{s.background=bg;if(X.sky)X.sky.visible=k;s.matrixWorldAutoUpdate=true}};
const WC=new T.PerspectiveCamera(),LQ=new T.Quaternion(0,0,0,0),LP=new T.Vector3(1e9,0,0);let lf=0;
// 第三人稱：轉頭很頻繁，所以多抓一圈角度，轉超過七度或走超過兩公尺才重算
function viewTp(){const c=X.cam;if(!VC.t||LP.distanceToSquared(c.position)>2.6||Math.abs(LQ.dot(c.quaternion))<.9983||Math.abs(c.fov-lf)>3){VC.t=1;VC.x=1e9;LP.copy(c.position);LQ.copy(c.quaternion);lf=c.fov;c.updateMatrixWorld();const t=Math.tan(c.fov*Math.PI/360),e=.15,v=Math.atan(t)+e,h=Math.min(1.45,Math.atan(t*c.aspect)+e);WC.fov=v*360/Math.PI;WC.aspect=Math.tan(h)/Math.tan(v);WC.near=.1;WC.far=c.far;WC.updateProjectionMatrix();FR.setFromProjectionMatrix(PM.multiplyMatrices(WC.projectionMatrix,c.matrixWorldInverse));gfr(WC.projectionMatrix);return true}return false}
export function view(){if(X.tp)return viewTp();VC.t=0;const c=X.cam,p=c.position,q=c.quaternion;if(Math.abs(p.x-VC.x)+Math.abs(p.z-VC.z)+Math.abs(p.y-VC.y)<.9&&Math.abs(q.x-VC.a)+Math.abs(q.y-VC.f)<.02&&VC.p===c.projectionMatrix.elements[0])return false;VC.x=p.x;VC.y=p.y;VC.z=p.z;VC.a=q.x;VC.f=q.y;VC.p=c.projectionMatrix.elements[0];c.updateMatrixWorld();FR.setFromProjectionMatrix(PM.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse));gfr(c.projectionMatrix);return true}

export const cutIn=s=>{s.uniforms.cP=CUT.pl;s.uniforms.cD=CUT.dir;s.uniforms.cO=CUT.on;s.uniforms.cR=CUT.rc;s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
  {vec4 w4=vec4(transformed,1.);
  #ifdef USE_INSTANCING
  w4=instanceMatrix*w4;
  #endif
  vW=(modelMatrix*w4).xyz;}`);
  s.fragmentShader='varying vec3 vW;uniform vec3 cP;uniform vec2 cD;uniform float cO;uniform vec4 cR[4];\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
  float lim=9.;for(int i=0;i<4;i++){vec4 r=cR[i];if(vW.x>r.x&&vW.z>r.y&&vW.x<r.z&&vW.z<r.w){float cd=dot(vW.xz-cP.xz,cD);lim=mix(2.6,.72,smoothstep(-.7,.5,cd))*cO+(1.-cO)*9.;break;}}if(vW.y>lim)discard;`).replace('#include <dithering_fragment>','#include <dithering_fragment>\nif(vW.y>lim-.05&&lim<2.55)gl_FragColor.rgb*=.35;')};
// 頂點色道具（窗簾）也能跟著牆一起被切開
export const cutProp=()=>{if(A.mats.cutp)return A.mats.cutp;const m=vmat();const f=m.onBeforeCompile;m.side=T.DoubleSide;m.onBeforeCompile=s=>{f(s);cutIn(s)};m.customProgramCacheKey=()=>'cutp';return A.mats.cutp=m};
// 會自動「切開」擋住主角的牆。rc 是目前要切開的房子範圍，其他房子保持完整
export function cutMat(name,o={},k){const key='cut'+name+(k||JSON.stringify(o));if(A.mats[key])return A.mats[key];const b=typeof name=='string'&&A.tex[name]?surf(name,o).clone():new T.MeshStandardMaterial({color:name,roughness:.8,...o});
 b.side=T.DoubleSide;b.onBeforeCompile=cutIn;b.customProgramCacheKey=()=>'cut3';return A.mats[key]=b}

// 光錐的邊緣要淡掉，不然平視時像一個帳篷
 export const softEdge=m=>{m.onBeforeCompile=s=>{s.vertexShader='varying float vE;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{vec3 nn=normal;\n#ifdef USE_INSTANCING\nnn=mat3(instanceMatrix)*nn;\n#endif\nfloat e=abs(dot(normalize(normalMatrix*nn),normalize(mvPosition.xyz)));vE=e*e*exp(-dot(mvPosition.xyz,mvPosition.xyz)*.00035)*1.25;}');s.fragmentShader='varying float vE;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.a*=vE;')};m.customProgramCacheKey=()=>'cone';return m};
/* 底圖多久可以重畫一次：開車時街景一直補進來，手機不必每次都重畫 */const SHW=isPhone?480:140;const SMZ=isPhone?[896,1024,1536]:[1024,1536,2048];
// ---- 影子。不會動的（房子、樹、圍籬、家具）先畫成一張底圖留著，走遠了或有東西變了才重畫；
// 每一格只把底圖抄過來，再補上會動的人、殭屍、車。圖層：0 會動的、1 不會動的、2 只給影子用的替身
const SH={s:null,run:0,dirty:true,t:0,u:1e9,v:1e9,n:0,d:new T.Vector3(),x:new T.Vector3(1,0,0),y:new T.Vector3(0,1,0),half:27,step:6,sd:38,cull:null,draws:0};X.SH=SH;
// 場景裡不會動的東西變了，叫一聲就會重畫底圖。now＝馬上，不等
X.shd=now=>{SH.dirty=true;if(now)SH.t=0};
export const calm=g=>{g.traverse(o=>{if(o.isMesh)o.layers.mask=2});return g};
function shadowKit(r){const gl=r.getContext(),clr=r.clear.bind(r),srt=r.setRenderTarget.bind(r);
 r.clear=(a,b,c)=>{const sh=X.sun?.shadow,t=SH.run?r.getRenderTarget():null;if(SH.run===3&&t===SH.s){clr();X.cam.layers.mask=6;return}
  if(SH.run===1&&t&&t===sh.map){const m=sh.map;SH.run=2;if(!SH.s||SH.s.width!==m.width||SH.s.height!==m.height){SH.s?.dispose();SH.s=new T.WebGLRenderTarget(m.width,m.height,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});SH.need=true}
   if(SH.need){sh.updateMatrices(X.sun);SH.cull?.(sh.getFrustum());sh.map=SH.s;SH.run=3;r.shadowMap.needsUpdate=true;r.shadowMap.render([X.sun],X.scene,X.cam);sh.map=m;SH.run=2;SH.need=false;SH.n++}
   const P=r.properties,fs=P.get(SH.s).__webglFramebuffer,fm=P.get(m).__webglFramebuffer;gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fs);gl.blitFramebuffer(0,0,m.width,m.height,0,0,m.width,m.height,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fm);X.cam.layers.mask=1;return}
  clr(a,b,c)};
 r.setRenderTarget=(t,a,b)=>{if(SH.run===2&&t!==X.sun.shadow.map&&t!==SH.s){SH.run=0;X.cam.layers.mask=3}return srt(t,a,b)}}
// 太陽的位置對齊影子圖的格點，走動時影子邊緣才不會一直閃；離開目前這張底圖的範圍才換位置
const S1=new T.Vector3(),S2=new T.Vector3(),UPY=new T.Vector3(0,1,0);
function sunAt(){const s=X.sun,sd=X.sunDir;if(!s||!sd)return;const tx=SH.half*2/s.shadow.mapSize.x,q=tx*Math.round(SH.step/tx);const turn=SH.d.distanceToSquared(sd)>3e-5;if(turn){SH.d.copy(sd);SH.x.crossVectors(UPY,sd).normalize();SH.y.crossVectors(sd,SH.x)}
 let u=foc.dot(SH.x),v=foc.dot(SH.y);if(turn||Math.abs(u-SH.u)>q*.62||Math.abs(v-SH.v)>q*.62){SH.u=Math.round(u/q)*q;SH.v=Math.round(v/q)*q;SH.w=foc.dot(SH.d);SH.move=true;s.target.position.copy(S1.copy(SH.x).multiplyScalar(SH.u)).add(S2.copy(SH.y).multiplyScalar(SH.v)).addScaledVector(SH.d,SH.w);s.position.copy(SH.d).multiplyScalar(SH.sd).add(s.target.position)}}
// 影子的範圍：從上往下看只要一小塊，第三人稱要大一圈
const shCam=()=>{const c=X.sun.shadow.camera,h=SH.half;Object.assign(c,{near:1,far:SH.sd*2.1,left:-h,right:h,top:h,bottom:-h});c.updateProjectionMatrix();SH.u=1e9;X.shd(1)};
// 切換視角：鏡頭的視野、遠近範圍、影子範圍一起換
const glow=()=>{const b=X.bloom;if(b&&X.comp){b.strength=X.tp?.3:.42;b.threshold=X.tp?.96:.86}};export function tpv(on){if(X.tp===on)return;X.tp=on;const c=X.cam;SH.half=on?isPhone?34:40:27;SH.step=on?isPhone?11:8:6;SH.sd=on?72:38;c.near=on?.13:1;c.far=on?230:150;if(!on)c.fov=34;c.updateProjectionMatrix();glow();if(X.sun)shCam();VC.x=1e9;VC.t=0;X.shd(1);for(const f of X.tpf||[])f(on)}
export function init(canvas,q){X.q=q;level(q);const r=X.r=new T.WebGLRenderer({canvas,antialias:q<1,powerPreference:'high-performance'});r.shadowMap.enabled=true;r.shadowMap.type=q>1?T.PCFSoftShadowMap:T.PCFShadowMap;r.toneMapping=T.ACESFilmicToneMapping;r.info.autoReset=false;shadowKit(r);
 X.cam=new T.PerspectiveCamera(34,1,1,150);X.cam.layers.mask=3;X.env=new T.PMREMGenerator(r).fromScene(new T.RoomEnvironment(),.04).texture;resize()}
// 總像素有上限，4K 螢幕才不會一次要畫八百萬點
const CAP=isPhone?[.8e6,1.05e6,2.4e6]:[1.3e6,2.3e6,4.2e6];
const ratio=()=>{const p=Math.max(.5,Math.min(devicePixelRatio||1,[1,1.5,2][X.q])),k=Math.sqrt(CAP[X.q]/(X.W*X.H*p*p));return Math.max(.35,p*Math.min(1,k)*(X.rs||1))};
// 手機跑不動時先關反鋸齒（最花記憶體頻寬），再降解析度
const aaN=()=>isPhone&&(X.rs||1)<.97?0:2;
// 動態解析度：只改渲染大小，不重建後製
export function scale(v){X.rs=v;const p=ratio();if(isPhone&&X.comp&&X.cq<2){const t=X.comp.renderTarget2,n=aaN();if(t.samples!==n){t.samples=n;t.dispose()}}X.r.setPixelRatio(p);X.r.setSize(X.W,X.H,false);if(X.comp)X.comp.setPixelRatio(p)}
export function resize(){const W=innerWidth,H=innerHeight;X.W=W;X.H=H;const p=ratio();X.r.setPixelRatio(p);X.r.setSize(W,H,false);X.cam.aspect=W/H;X.cam.updateProjectionMatrix();if(!X.scene)return;if(X.comp&&X.cq===X.q){X.comp.setPixelRatio(p);X.comp.setSize(W,H)}else buildPost()}
export function quality(q,rs=1){X.q=q;level(q);X.rs=rs;X.fn=0;if(X.sun){X.sun.shadow.map?.dispose();X.sun.shadow.map=null;SH.u=1e9;X.shd(1);X.sun.shadow.mapSize.setScalar(SMZ[q])}resize()}
// 顯示卡的名字，還有瀏覽器是不是根本沒用到它
export function gpu(gl){let n='';try{const e=gl.getExtension('WEBGL_debug_renderer_info');n=String(gl.getParameter(e?e.UNMASKED_RENDERER_WEBGL:gl.RENDERER)||'')}catch{}const soft=/swiftshader|llvmpipe|softpipe|basic render|software/i.test(n),disc=/nvidia|geforce|\brtx|\bgtx|quadro|radeon (rx|pro|r9|r7|hd [78])|\barc.{0,6}[ab]\d{3}/i.test(n),weak=!soft&&!disc&&/intel|\buhd\b|iris|radeon.{0,6}(graphics|vega|\d{3}m)|vega \d+/i.test(n);const m=/^ANGLE \([^,]*, ?(.+?)(?: \(0x|,| Direct3D| OpenGL|\)$)/.exec(n);return{raw:n,name:soft?'沒有使用（用處理器代替）':(m?m[1]:n).replace(/\((TM|R)\)/gi,'').replace(/\s+/g,' ').trim(),soft,weak,disc}}

// 色調對應、轉色彩空間、調色一次做完，少畫兩輪
const Grade={uniforms:{tDiffuse:{value:null},uT:{value:0},uHurt:{value:0},uV:{value:.62},uNight:{value:0},uRed:{value:0},tB:{value:null},tC:{value:null},uB:{value:0}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 vUv;uniform sampler2D tDiffuse;uniform sampler2D tB,tC;uniform float uB;uniform float uT,uHurt,uNight,uRed,uV;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 bool bad(vec4 c){return any(equal(floatBitsToUint(c.rgb)&uvec3(0x7F800000u),uvec3(0x7F800000u)));}
 void main(){gl_FragColor=texture2D(tDiffuse,vUv);/* 壞掉的點拿旁邊的來補 */if(bad(gl_FragColor)){gl_FragColor=texture2D(tDiffuse,vUv+vec2(.0025,.0));if(bad(gl_FragColor))gl_FragColor=texture2D(tDiffuse,vUv-vec2(.0,.004));if(bad(gl_FragColor))gl_FragColor=vec4(0.,0.,0.,1.);}
 if(uB>0.)gl_FragColor.rgb+=(texture2D(tB,vUv).rgb*.95+texture2D(tC,vUv).rgb*1.5)*uB;
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 vec3 c=gl_FragColor.rgb;float l=dot(c,vec3(.299,.587,.114));vec2 q=vUv-.5;float v=dot(q,q);
 c=mix(vec3(l),c,mix(1.12,.86,uNight));c+=mix(vec3(.012,.006,-.012),vec3(-.012,.0,.02),1.-smoothstep(.0,.5,l))*.9;c=mix(c,c*c*(3.-2.*c),.32);c=mix(c,vec3(l)*vec3(1.15,.55,.42),uRed*.35);
 c*=1.-v*(uV+uNight*.35);c+=(h(vUv+fract(uT))-.5)*.022;c=mix(c,vec3(.45,.02,.01),clamp(uHurt*v*2.6,0.,.75));gl_FragColor=vec4(c,1.);}`};
// 牆角陰影需要的法線直接從深度算，不用把整個場景再畫一遍
const Nrm={uniforms:{tDepth:{value:null},pi:{value:new T.Matrix4()}},vertexShader:Grade.vertexShader,fragmentShader:`varying vec2 vUv;uniform highp sampler2D tDepth;uniform mat4 pi;float d(ivec2 p){return texelFetch(tDepth,p,0).x;}vec3 w(vec2 u,float z){vec4 c=pi*vec4(vec3(u,z)*2.-1.,1.);return c.xyz/c.w;}
 void main(){vec2 s=vec2(textureSize(tDepth,0));ivec2 p=ivec2(vUv*s);float c=d(p);if(c>=1.){gl_FragColor=vec4(.5,.5,1.,1.);return;}float l2=d(p-ivec2(2,0)),l1=d(p-ivec2(1,0)),r1=d(p+ivec2(1,0)),r2=d(p+ivec2(2,0)),b2=d(p-ivec2(0,2)),b1=d(p-ivec2(0,1)),t1=d(p+ivec2(0,1)),t2=d(p+ivec2(0,2));vec2 u=(vec2(p)+.5)/s,e=1./s;vec3 o=w(u,c);
 vec3 x=abs(2.*l1-l2-c)<abs(2.*r1-r2-c)?o-w(u-vec2(e.x,0.),l1):w(u+vec2(e.x,0.),r1)-o;vec3 y=abs(2.*b1-b2-c)<abs(2.*t1-t2-c)?o-w(u-vec2(0.,e.y),b1):w(u+vec2(0.,e.y),t1)-o;vec3 n=cross(x,y);float l=dot(n,n);gl_FragColor=vec4((l>1e-30?n*inversesqrt(l):vec3(0.,0.,1.))*.5+.5,1.);}`};
// 手機用的泛光：四張小圖就做完（電腦版要畫十三次，手機每換一次畫布都很貴）
const LBV=Grade.vertexShader,lbm=f=>new T.ShaderMaterial({uniforms:{t:{value:null},t2:{value:null},p:{value:new T.Vector2()},h:{value:.9}},vertexShader:LBV,fragmentShader:'varying vec2 vUv;uniform sampler2D t,t2;uniform vec2 p;uniform float h;'+f,depthTest:false,depthWrite:false,toneMapped:false});
class LiteBloom{constructor(w,h,s){this.enabled=true;this.needsSwap=false;this.clear=false;this.renderToScreen=false;this.strength=s;this.threshold=.9;const o={type:T.HalfFloatType,depthBuffer:false};this.r=[0,1,2,3].map(()=>new T.WebGLRenderTarget(1,1,o));
  /* 先挑出亮的地方，壞掉的點在這裡濾掉 */
  this.a=lbm('vec3 g(vec2 u){vec3 c=texture2D(t,u).rgb;c=clamp(c,vec3(0.),vec3(60.));if(!(c.r>=0.&&c.g>=0.&&c.b>=0.))c=vec3(0.);return c*smoothstep(h,h+.01,dot(c,vec3(.299,.587,.114)));}void main(){gl_FragColor=vec4((g(vUv+p)+g(vUv-p)+g(vUv+vec2(p.x,-p.y))+g(vUv+vec2(-p.x,p.y)))*.25,1.);}');
  const d='vec4 b(vec2 u){return texture2D(t,u);}';this.b=lbm(d+'void main(){gl_FragColor=b(vUv)*.25+(b(vUv+p)+b(vUv-p)+b(vUv+vec2(p.x,-p.y))+b(vUv+vec2(-p.x,p.y)))*.1875;}');
  this.c=lbm(d+'void main(){vec2 q=p*1.6;gl_FragColor=(b(vUv+vec2(q.x,0.))+b(vUv-vec2(q.x,0.))+b(vUv+vec2(0.,q.y))+b(vUv-vec2(0.,q.y))+b(vUv+p)+b(vUv-p)+b(vUv+vec2(p.x,-p.y))+b(vUv+vec2(-p.x,p.y)))*.125*.62+texture2D(t2,vUv)*.38;}');{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,2,0,0,2],2));this.q=new T.Mesh(g,this.a);this.q.frustumCulled=false;this.cam=new T.OrthographicCamera(-1,1,1,-1,0,1)}this.setSize(w,h)}
 setSize(w,h){this.r.forEach((r,i)=>{const k=[4,8,16,8][i];r.setSize(Math.max(1,w/k|0),Math.max(1,h/k|0))})}
 go(r,m,t,o,px,t2){m.uniforms.t.value=t.texture;if(t2)m.uniforms.t2.value=t2.texture;m.uniforms.p.value.set(px/t.width,px/t.height);this.q.material=m;r.setRenderTarget(o);r.render(this.q,this.cam)}
 render(r,w,b){const[R0,R1,R2,R3]=this.r,ac=r.autoClear;r.autoClear=false;this.a.uniforms.h.value=this.threshold;this.go(r,this.a,b,R0,1);this.go(r,this.b,R0,R1,1);this.go(r,this.b,R1,R2,1);this.go(r,this.c,R2,R3,1.2,R1);r.autoClear=ac;const u=X.grade.uniforms;u.tB.value=R0.texture;u.tC.value=R3.texture;u.uB.value=this.strength}
 dispose(){for(const r of this.r)r.dispose();for(const m of[this.a,this.b,this.c])m.dispose();this.q.geometry.dispose()}}
function buildPost(){const old=X.comp;/* 換場景時沿用同一套後製，不必重編 */if(old&&X.cq===X.q){for(const p of old.passes)if(p.scene&&p.camera)p.scene=X.scene;return}if(old){for(const p of old.passes)p.dispose?.();X.nr?.dispose();X.nr=null;old.dispose()}const {r,scene,cam,W,H,q}=X;X.cq=q;X.comp=X.grade=null;if(q<1)return;const pr=r.getPixelRatio(),rt=new T.WebGLRenderTarget(W*pr,H*pr,{type:T.HalfFloatType,depthBuffer:false});const c=X.comp=new T.EffectComposer(r,rt);
 // 只有畫場景的那張需要反鋸齒和深度，後面幾輪都用普通的
 const A_=c.renderTarget1,B_=c.renderTarget2;B_.depthBuffer=true;/* 深度只有高畫質的牆角陰影會用到，其他不用搬出來 */B_.resolveDepthBuffer=q>1&&!isPhone;B_.resolveStencilBuffer=false;B_.samples=q>1?(pr>1.4?2:4):aaN();B_.qyInv=isPhone&&q<2;/* 手機：用完就丟的東西不要搬回記憶體 */const cr=c.render.bind(c);c.render=dt=>{c.writeBuffer=A_;c.readBuffer=B_;cr(dt)};
 {const rp=new T.RenderPass(scene,cam),r0=rp.render.bind(rp);rp.render=(a,b,d,e,f)=>two(n=>{rp.clear=n<2;r0(a,b,d,e,f);rp.clear=true});c.addPass(rp)}
 if(q>1&&!isPhone){const g=new T.GTAOPass(scene,cam,W,H),D=new g.depthTexture.constructor(W,H);D.format=1026;D.type=1014;B_.depthTexture=D;const N=X.nr=new T.WebGLRenderTarget(W/2,H/2,{depthBuffer:false}),np=new T.ShaderPass(Nrm);np.uniforms.tDepth.value=D;const nm=N.texture;g.normalRenderTarget.dispose();g.setGBuffer(D,nm);
  g.updateGtaoMaterial({radius:.55,distanceExponent:1.4,thickness:1,scale:1.1,samples:12,screenSpaceRadius:false});g.blendIntensity=.85;
  // 半解析度算就夠，反正最後會模糊
  const ss=g.setSize.bind(g),gr=g.render.bind(g),gd=g.dispose.bind(g);g.setSize=(w,h)=>{w=Math.max(1,w>>1);h=Math.max(1,h>>1);N.setSize(w,h);ss(w,h)};g.render=(r,w,b,dt,m)=>{np.uniforms.pi.value.copy(cam.projectionMatrixInverse);np.renderToScreen=false;np.render(r,N,b,dt,m);gr(r,w,b,dt,m)};g.dispose=()=>{gd();np.dispose()};c.addPass(g)}
 if(isPhone&&q<2){const b=X.bloom=new LiteBloom(W*pr,H*pr,.42);c.addPass(b);X.grade=new T.ShaderPass(Grade);c.addPass(X.grade);glow();c.setPixelRatio(pr);c.setSize(W,H);return}
 const b=X.bloom=new T.UnrealBloomPass(new T.Vector2(W/2,H/2),.42,.55,.86);/* 一個壞點經過泛光會變成一大塊黑，所以進泛光之前先濾掉 */{const m=b.materialHighPassFilter,k='vec4 texel = texture2D( tDiffuse, vUv );';if(m.fragmentShader.includes(k)){m.fragmentShader=m.fragmentShader.replace(k,k+'if(any(equal(floatBitsToUint(texel.rgb)&uvec3(0x7F800000u),uvec3(0x7F800000u))))texel=vec4(0.,0.,0.,1.);texel.rgb=clamp(texel.rgb,vec3(0.),vec3(400.));');m.needsUpdate=true}else console.warn('bloom')}c.addPass(b);X.grade=new T.ShaderPass(Grade);c.addPass(X.grade);glow();c.setPixelRatio(pr);c.setSize(W,H)}

// ---- 天空：地平線接著霧的顏色，往上變深；太陽、慢慢飄的雲、晚上有星星和月亮
const SK={uH:{value:new T.Color()},uZ:{value:new T.Color()},uS:{value:new T.Vector3(0,1,0)},uC:{value:new T.Color()},uL:{value:new T.Color()},uD:{value:new T.Color()},uK:{value:new T.Vector4(.5,0,1,1)},uT:null};X.SK=SK;let skM=null;
function skyDome(){if(!skM){SK.uT=U.time;skM=new T.ShaderMaterial({uniforms:SK,side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',fragmentShader:`varying vec3 vD;uniform vec3 uH,uZ,uS,uC,uL,uD;uniform vec4 uK;uniform float uT;
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 d=normalize(vD);float y=max(d.y,0.),g=pow(1.-y,4.2);vec3 c=mix(uZ,uH,min(1.,g+smoothstep(.09,.0,d.y)));float s=max(dot(d,uS),0.),low=smoothstep(-.02,.1,d.y);
if(uK.y>.01&&d.y>.02){vec2 q=d.xz/(1.+d.y)*46.;vec2 i=floor(q),f=fract(q)-.5;float r=h1(i);float st=smoothstep(.985,1.,r)*smoothstep(.16,.02,length(f-vec2(h1(i+7.)-.5,h1(i+13.)-.5)*.6));c+=st*uK.y*(.6+.4*sin(uT*2.+r*900.))*smoothstep(.04,.3,d.y)*.8;}
c+=uC*(pow(s,900.)*uK.w*14.+pow(s,60.)*.28+pow(s,7.)*.16)*low;
if(uK.z>.5&&d.y>.015){vec2 p=d.xz/(d.y+.16)*1.15+uT*vec2(.0052,.0021);float n=vn(p)*.5+vn(p*2.1+3.)*.27+vn(p*4.6+9.)*.15+vn(p*9.7+1.)*.08;float k=smoothstep(uK.x,uK.x+.3,n);float b=vn(p*1.7+uS.xz*.35+20.)*.5+n*.5;vec3 cc=mix(uL,uD,smoothstep(.3,.75,b)*k)+uC*pow(s,9.)*.3;c=mix(c,cc,k*smoothstep(.015,.2,d.y)*.86);}
gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`})}const m=new T.Mesh(new T.SphereGeometry(1,24,16),skM);m.frustumCulled=false;m.renderOrder=9;m.visible=X.tp;m.castShadow=m.receiveShadow=false;(X.tpf||(X.tpf=[]))[0]=v=>{if(X.sky)X.sky.visible=v&&!X.under};return m}
// ---- 場景共用的燈光組（數量固定，避免重編譯）
export function newScene(){const s=X.scene=new T.Scene();s.environment=X.env;s.environmentIntensity=.45;s.fog=new T.FogExp2(0x9aa39a,.012);s.background=new T.Color(0x9aa39a);
 const sun=X.sun=new T.DirectionalLight(0xfff0d8,3);sun.castShadow=true;sun.shadow.mapSize.setScalar(SMZ[X.q]);shCam();sun.shadow.bias=-.0006;sun.shadow.normalBias=.035;s.add(sun,sun.target);
 X.sky=skyDome();s.add(X.sky);
 X.hemi=new T.HemisphereLight(0xcfe0ee,0x5b5442,1);s.add(X.hemi);X.pts=[];for(let i=0;i<(X.nl||(X.nl=X.q?6:4));i++){const p=new T.PointLight(0xffc98a,0,9,1.6);s.add(p);X.pts.push(p)}
 const f=X.flash=new T.SpotLight(0xfff2d8,0,17,.52,.6,1.3);s.add(f,f.target);X.muz=new T.PointLight(0xffb35a,0,7,1.7);s.add(X.muz);
 fxInit(s);buildPost();return s}
// 調色用的暫存顏色輪流用，不要每一格都生新的
const CP=[...Array(24)].map(()=>new T.Color()),CQ=new T.Color(),K1=new T.Color(),K2=new T.Color();let ci=0;const C=(a,b,t)=>CP[ci=(ci+1)%24].set(a).lerp(CQ.set(b),t);
const lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
// 依時間調整天光。min=當日分鐘
export function sky(min,{indoor=0,red=0,rain=0,fog=0,storm=0}={}){const h=min/60;const day=sm(5.2,7.5,h)*(1-sm(18.2,20.2,h));const gold=Math.max(sm(5,6.3,h)*(1-sm(7,9.5,h)),sm(16,18.3,h)*(1-sm(19,20.3,h)));const nt=1-day;U.night.value=nt;
 const a=Math.min(1,Math.max(0,(h-5.5)/13.5));const an=lerp(-1.05,1.05,a);const s=X.sun;const el=nt>.5?1.1:lerp(.42,1.15,Math.sin(a*Math.PI));(X.sunDir||(X.sunDir=new T.Vector3())).set(Math.sin(an)*Math.cos(el),Math.sin(el),Math.cos(an)*.55+.12).normalize();if(nt>.6)X.sunDir.set(-.45,.85,.3).normalize();
 s.color.copy(C(C(0xfff3e0,0xffa25c,gold),0x8c9cbc,nt));s.intensity=(lerp(1.25,3.1,day)+gold*.5)*(1-rain*.55)*(1-red*.25);X.hemi.color.copy(C(C(0xcfe2f2,0xffc9a0,gold*.5),0x424c60,nt));X.hemi.groundColor.copy(C(0x6b6350,0x141a24,nt));X.hemi.intensity=lerp(1.02,.72,day)*(1-rain*.2);X.scene.environmentIntensity=lerp(.18,.3,day);
 if(red){s.color.lerp(K1.set(0xff5a3a),red*.6);X.hemi.color.lerp(K1.set(0x9a3a2a),red*.5)}
 if(indoor){X.hemi.intensity=lerp(X.hemi.intensity,.8-red*.35,indoor*.5);s.intensity*=1-.34*indoor*day}
 const fg=C(C(C(0xa9b4ae,0xd9a878,gold*.75),0x0c1018,nt),0x7d8486,rain*.4*day);if(red)fg.lerp(K1.set(0x5a2018),red*.5);X.scene.fog.color.copy(fg);X.scene.background.copy(fg);if(fog)fg.lerp(K1.set(0xaeb4b0).lerp(K2.set(0x1a2028),nt),fog*.8);if(storm)fg.multiplyScalar(.82);X.scene.fog.color.copy(fg);X.scene.background.copy(fg);if(fog)s.intensity*=1-.55*fog;if(storm)s.intensity*=.62;X.scene.fog.density=(X.tp?lerp(.0086,.0165,nt):lerp(.011,.019,nt))+rain*.008+fog*.0145;X.r.toneMappingExposure=lerp(1.2,1.0,day);
 if(X.tp){s.intensity*=1.16;X.hemi.intensity*=1.08}if(X.tp)skyCol(day,nt,gold,rain,storm,red,fog);
 if(X.grade){X.grade.uniforms.uV.value=X.tp?.4:.62;X.grade.uniforms.uNight.value=nt;X.grade.uniforms.uRed.value=red}return nt}
const Z1=new T.Color(),Z2=new T.Color();
function skyCol(day,nt,gold,rain,storm,red,fog){const f=X.scene.fog.color,wet=Math.min(1,rain*.85+storm*.3+fog*.7);SK.uH.value.copy(f);SK.uS.value.copy(X.sunDir);
 Z1.set(0x4f7d9c).lerp(Z2.set(0x5d6f8e),gold*.6).lerp(Z2.set(0x0a1124),nt).lerp(Z2.set(0x6d7678).multiplyScalar(1-.92*nt),wet);if(red)Z1.lerp(Z2.set(0x3a1412),red*.6);SK.uZ.value.copy(Z1);
 SK.uC.value.copy(X.sun.color).multiplyScalar((nt>.6?.55:1)*(1-wet*.9));SK.uL.value.set(0xc4ccca).lerp(Z2.set(0xe8b48a),gold*.7).lerp(Z2.set(0x141a26),nt).lerp(Z2.copy(f),wet*.5);SK.uD.value.set(0x7f8a8e).lerp(Z2.set(0x8a6a62),gold*.6).lerp(Z2.set(0x090c14),nt).lerp(Z2.set(0x565e60).multiplyScalar(1-.9*nt),wet*.6);if(red){SK.uL.value.lerp(Z2.set(0x8a3a26),red*.5);SK.uD.value.lerp(Z2.set(0x3a1410),red*.5)}
 SK.uK.value.set(.47-.2*wet,sm(.55,.95,nt)*(1-wet),X.q||!isPhone?1:0,nt>.6?.12:1)}

// ---- 鏡頭
const foc=new T.Vector3();
export function camera(dt,p,look,snap,far=1){const k=snap?1:1-Math.exp(-dt*6);const port=X.H>X.W,po=port&&isPhone?1.7:0;V.set(p.x+look.x+Math.sin(X.az)*po,0,p.z+look.z+Math.cos(X.az)*po);foc.lerp(V,k);X.fz=snap?far:(X.fz||1)+(far-(X.fz||1))*(1-Math.exp(-dt*1.8));const d=(port?22:16.5)*X.zoom*X.fz,pt=(port?.98:.9)-(X.tilt||0);const az=X.az;const c=X.cam;V2.set(Math.sin(az)*Math.cos(pt),Math.sin(pt),Math.cos(az)*Math.cos(pt)).multiplyScalar(d);c.position.copy(foc).add(V2);c.position.y+=.8;
 if(X.shake>.001){c.position.x+=(Math.random()-.5)*X.shake;c.position.y+=(Math.random()-.5)*X.shake;X.shake*=Math.exp(-dt*7)}c.lookAt(foc.x,.8+foc.y,foc.z);CUT.dir.value.set(Math.sin(az),Math.cos(az));CUT.pl.value.set(p.x,0,p.z);
 sunAt()}
// 換到地上或地下時，鏡頭跟著平移過去，畫面才不會跳
export const FC=foc,shSun=()=>sunAt();
export function camShift(dz,dy){X.shift=(X.shift||0)+dy;foc.z+=dz;foc.y+=dy;X.cam.position.z+=dz;X.cam.position.y+=dy}
// 把最近的燈分配給固定數量的點光源
const LB=[],LD=new Float64Array(12);
export function lamps(list,p,nt,pow=1){const N_=X.pts.length;let m=0;for(const l of list){if(l.on===false)continue;const a=l.x-p.x,b=l.z-p.z,d=a*a+b*b;if(d>900)continue;let i=m<N_?m++:d<LD[N_-1]?N_-1:-1;if(i<0)continue;while(i>0&&LD[i-1]>d){LD[i]=LD[i-1];LB[i]=LB[i-1];i--}LD[i]=d;LB[i]=l}for(let i=0;i<N_;i++){const q=X.pts[i];if(i>=m){q.intensity=0;continue}const l=LB[i];q.position.set(l.x,l.y,l.z);q.color.set(l.c||0xffc98a);q.distance=l.r||9;const n=l.always?(l.core?1:l.i>20?.45+nt*.55:.16+nt*.76):nt;const f=l.flick?(.72+.28*Math.sin(U.time.value*13+l.x)*Math.sin(U.time.value*7.3)):1;q.intensity=(l.i||14)*n*f*(l.fire?1:pow)}}

// ---- 特效
const N=700;let pi=0;const P={};
function fxInit(s){const g=new T.BufferGeometry();P.pos=new Float32Array(N*3);P.col=new Float32Array(N*4);P.siz=new Float32Array(N);P.vel=new Float32Array(N*3);P.life=new Float32Array(N);P.max=new Float32Array(N);P.gr=new Float32Array(N);P.sz=new Float32Array(N*2);P.a=new Float32Array(N);P.drag=new Float32Array(N);
 g.setAttribute('position',new T.BufferAttribute(P.pos,3));g.setAttribute('pc',new T.BufferAttribute(P.col,4));g.setAttribute('ps',new T.BufferAttribute(P.siz,1));P.g=g;
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{t:{value:A.tex.smoke},h:{value:600}},vertexShader:'attribute vec4 pc;attribute float ps;varying vec4 c;uniform float h;void main(){c=pc;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=ps*h/-m.z;}',fragmentShader:'uniform sampler2D t;varying vec4 c;void main(){float a=texture2D(t,gl_PointCoord).a;float k=abs(c.a);gl_FragColor=vec4(c.rgb*a*min(k,1.),c.a<0.?0.:a*k);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});P.m=m;const o=new T.Points(g,m);o.frustumCulled=false;o.renderOrder=5;s.add(o);
 P.dec=[1,2,3].map(i=>{const im=new T.InstancedMesh(A.geo['blood'+i],new T.MeshStandardMaterial({color:0x4a0a08,roughness:.35,transparent:true,opacity:.82,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),40);im.count=0;im.n=0;im.receiveShadow=true;im.frustumCulled=false;s.add(im);return im});
 P.tr=[...Array(18)].map(()=>{const m=new T.Mesh(new T.BoxGeometry(1,.025,.025),new T.MeshBasicMaterial({color:0xffd890,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));m.visible=false;s.add(m);m.t=0;return m});P.ti=0;
 {const q=new T.PlaneGeometry(.2,.5);q.rotateX(-Math.PI/2);const m=P.skm=new T.InstancedMesh(q,new T.MeshBasicMaterial({color:0x0b0b0c,transparent:true,opacity:.42,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}),260);m.count=0;m.n=0;m.frustumCulled=false;s.add(m)}
 P.scorch=[];const rg=new T.BufferGeometry();P.rain=new Float32Array(1100*6);rg.setAttribute('position',new T.BufferAttribute(P.rain,3));P.rm=new T.LineSegments(rg,new T.LineBasicMaterial({color:0xaec4d4,transparent:true,opacity:.28}));P.rm.frustumCulled=false;P.rm.visible=false;s.add(P.rm);for(let i=0;i<1100;i++){P.rain[i*6]=Math.random()*40-20;P.rain[i*6+1]=Math.random()*16;P.rain[i*6+2]=Math.random()*40-20}}
// add=true 用加亮混合（火、火花）
export function puff(x,y,z,{vx=0,vy=0,vz=0,c=0x888888,a=.5,s0=.3,s1=1,life=1,g=0,add=false,drag=1.5}={}){const i=pi=(pi+1)%N,j=i*3,q=i*4,k=K1.set(c);P.pos[j]=x;P.pos[j+1]=y;P.pos[j+2]=z;P.vel[j]=vx;P.vel[j+1]=vy;P.vel[j+2]=vz;P.col[q]=k.r;P.col[q+1]=k.g;P.col[q+2]=k.b;P.col[q+3]=add?-a:a;P.a[i]=add?-a:a;P.life[i]=P.max[i]=life;P.gr[i]=g;P.sz[i*2]=s0;P.sz[i*2+1]=s1;P.drag[i]=drag}
const rn=(a,b)=>a+Math.random()*(b-a);
const sM=new T.Matrix4(),sQ=new T.Quaternion(),sU=new T.Vector3(0,1,0),s1=new T.Vector3(1,1,1);
export const fx={
 skid(x,z,r){const m=P.skm;const i=m.n++%260;m.setMatrixAt(i,sM.compose(V.set(x,.03,z),sQ.setFromAxisAngle(sU,r),s1));m.count=Math.min(260,m.n);m.instanceMatrix.needsUpdate=true},
 blood(x,y,z,dx=0,dz=0,n=6){for(let i=0;i<n;i++)puff(x,y,z,{vx:dx*rn(1,4)+rn(-1,1),vy:rn(.3,2.4),vz:dz*rn(1,4)+rn(-1,1),c:0x5e0c08,a:.95,s0:rn(.1,.2),s1:.05,life:rn(.3,.55),g:9});puff(x,y,z,{vx:dx,vz:dz,c:0x6a100c,a:.45,s0:.25,s1:.8,life:.35})},
 pool(x,z,s=1){const m=P.dec[Math.random()*3|0];const i=m.n++%40;m.setMatrixAt(i,new T.Matrix4().compose(new T.Vector3(x,.035+Math.random()*.01,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.random()*6.3),new T.Vector3(s,1,s)));m.count=Math.min(40,m.n);m.instanceMatrix.needsUpdate=true},
 spark(x,y,z,n=5,c=0xffc060){for(let i=0;i<n;i++)puff(x,y,z,{vx:rn(-3,3),vy:rn(1,4),vz:rn(-3,3),c,a:3,s0:.09,s1:.02,life:rn(.15,.4),g:10,add:true,drag:.5})},
 dust(x,z,n=4,c=0x8d8570){for(let i=0;i<n;i++)puff(x+rn(-.3,.3),.15,z+rn(-.3,.3),{vx:rn(-1,1),vy:rn(.2,.8),vz:rn(-1,1),c,a:.35,s0:.3,s1:1.1,life:rn(.5,1)})},
 muzzle(x,y,z,dx,dz,k=1){if(k>.5){puff(x,y,z,{vx:dx*2,vz:dz*2,c:0xffb050,a:5,s0:.5*k,s1:.2,life:.06,add:true});puff(x+dx*.22,y,z+dz*.22,{vx:dx*5,vz:dz*5,c:0xfff0c0,a:5,s0:.26*k,s1:.05,life:.045,add:true});for(let i=0;i<2;i++)puff(x+dx*.2,y,z+dz*.2,{vx:dx*rn(5,11)+rn(-1.6,1.6),vy:rn(-.6,1.4),vz:dz*rn(5,11)+rn(-1.6,1.6),c:0xffb860,a:3,s0:.06,s1:.015,life:rn(.08,.16),add:true})}puff(x+dx*.15,y,z+dz*.15,{vx:dx*1.5,vy:.5,vz:dz*1.5,c:0xaaa69a,a:k>.5?.24:.34,s0:.15,s1:.6*Math.max(.8,k),life:.5});X.muz.position.set(x+dx*.4,y+.2,z+dz*.4);X.muz.intensity=k>.5?11*k:1.4},
 tracer(x,y,z,ex,ey,ez,c=0xffd890){const m=P.tr[P.ti++%18];const L=Math.hypot(ex-x,ey-y,ez-z);m.scale.x=L;m.position.set((x+ex)/2,(y+ey)/2,(z+ez)/2);m.rotation.set(0,-Math.atan2(ez-z,ex-x),Math.asin((ey-y)/(L||1)));m.material.color.set(c);m.t=.07;m.visible=true},
 fire(x,z,s=1){puff(x+rn(-.3,.3)*s,rn(.1,.3),z+rn(-.3,.3)*s,{vy:rn(1.1,2.2)*s,vx:rn(-.2,.2),vz:rn(-.2,.2),c:Math.random()<.6?0xff7a20:0xffb545,a:rn(.8,1.8),s0:.55*s,s1:.12,life:rn(.35,.7),add:true,drag:.4});if(Math.random()<.25)puff(x,1*s,z,{vy:1.4,c:0x2a2724,a:.3,s0:.4*s,s1:1.6*s,life:1.6})},
 boom(x,z,r=3){for(let i=0;i<16;i++){const a=Math.random()*6.3,k=Math.random();puff(x,.5,z,{vx:Math.cos(a)*r*2.6*k,vy:rn(1,5),vz:Math.sin(a)*r*2.6*k,c:i%3?0xff7a1a:0xffd070,a:3,s0:rn(.6,1.3),s1:.3,life:rn(.25,.6),add:true,drag:3})}for(let i=0;i<14;i++){const a=Math.random()*6.3;puff(x,.4,z,{vx:Math.cos(a)*r*1.4*Math.random(),vy:rn(.5,3),vz:Math.sin(a)*r*1.4*Math.random(),c:0x2e2a26,a:.55,s0:.8,s1:rn(2,3.4),life:rn(1,2.2),drag:2})}fx.spark(x,.5,z,14);X.shake=Math.max(X.shake,.7);X.muz.position.set(x,1.5,z);X.muz.intensity=140},
 zap(x,z){for(let i=0;i<5;i++)puff(x+rn(-.6,.6),rn(.2,1.2),z+rn(-.3,.3),{c:0x9fd8ff,a:4,s0:.14,s1:.03,life:.16,add:true})},
 smoke(x,y,z,c=0x55504a,s=.5){puff(x,y,z,{vy:rn(.5,1),vx:rn(-.15,.15),vz:rn(-.15,.15),c,a:.28,s0:s,s1:s*3,life:rn(1.5,2.6),drag:.3})},
 clear(){P.life.fill(0);P.siz.fill(0);P.dec.forEach(m=>{m.count=0;m.n=0});P.skm.count=P.skm.n=0}};
export function fxFol(p){if(P.rm)P.rm.position.set(p.x,0,p.z)}
export function fxTick(dt,p,rain){for(let i=0;i<N;i++){if(P.life[i]<=0){P.siz[i]=0;continue}P.life[i]-=dt;const k=Math.max(0,P.life[i]/P.max[i]);const j=i*3,d=Math.exp(-dt*P.drag[i]);P.vel[j]*=d;P.vel[j+1]=P.vel[j+1]*d-P.gr[i]*dt;P.vel[j+2]*=d;P.pos[j]+=P.vel[j]*dt;P.pos[j+1]=Math.max(.03,P.pos[j+1]+P.vel[j+1]*dt);P.pos[j+2]+=P.vel[j+2]*dt;P.siz[i]=P.sz[i*2+1]+(P.sz[i*2]-P.sz[i*2+1])*k;P.col[i*4+3]=P.a[i]*Math.min(1,k*2)}
 P.g.attributes.position.needsUpdate=P.g.attributes.pc.needsUpdate=P.g.attributes.ps.needsUpdate=true;P.m.uniforms.h.value=(X.comp?X.r.getPixelRatio():X.r.getPixelRatio())*X.H/(2*Math.tan(X.cam.fov*Math.PI/360));
 for(const m of P.tr)if(m.visible){m.t-=dt;m.material.opacity=Math.max(0,m.t/.07);if(m.t<=0)m.visible=false}X.muz.intensity*=Math.exp(-dt*22);if(X.muz.intensity<.05)X.muz.intensity=0;
 P.rm.visible=rain>0;if(rain>0){P.rm.position.set(p.x,0,p.z);const a=P.rain,n=rain>1?1100:520;P.rm.geometry.setDrawRange(0,n*2);P.rm.material.opacity=rain>1?.36:.28;for(let i=0;i<(rain>1?5:2);i++)if(Math.random()<dt*40)puff(p.x+rn(-13,13),.05,p.z+rn(-11,11),{vy:.5,c:0xb8c8d4,a:.32,s0:.1,s1:.3,life:.22});for(let i=0;i<n;i++){let y=a[i*6+1]-dt*17;if(y<0){y+=16;a[i*6]=rn(-20,20);a[i*6+2]=rn(-20,20)}a[i*6+1]=y;a[i*6+3]=a[i*6]+.06;a[i*6+4]=y+.55;a[i*6+5]=a[i*6+2]}P.rm.geometry.attributes.position.needsUpdate=true}}
export function render(){X.pre?.();if(self.__nr)return;X.r.info.reset();{const m=X.r.shadowMap,k=X.soft?6:isPhone&&X.q<2?2:1,t=performance.now();m.autoUpdate=false;/* 新場景的第一格燈光還沒登記好，影子晚一格畫 */const u=X.scene.userData,f0=!u.f0;u.f0=1;const go=!f0&&((X.fn=(X.fn||0)+1)%k==0||!X.sun?.shadow.map||SH.move);m.needsUpdate=go;if(go){if(SH.move||SH.dirty&&t-SH.t>SHW||!SH.s){SH.need=true;SH.move=SH.dirty=false;SH.t=t}SH.run=1}}const sl=X.r.shadowMap.needsUpdate&&SH.need;if(!sl)X.gcull?.();const q=X.diag&&tq();if(X.comp){X.grade.uniforms.uT.value=U.time.value%10;X.comp.render()}else two(n=>{X.r.autoClear=n<2;X.r.render(X.scene,X.cam);X.r.autoClear=true});if(!sl)X.gback?.();SH.run=0;X.cam.layers.mask=3;q&&q()}
// 量顯示卡真正花的時間（打開「顯示幀數」才量）
const TQ={e:undefined,w:[],b:null};function tq(){const gl=X.r.getContext();if(TQ.e===undefined)TQ.e=gl.getExtension('EXT_disjoint_timer_query_webgl2')||null;const e=TQ.e;if(!e)return;while(TQ.w.length&&gl.getQueryParameter(TQ.w[0],gl.QUERY_RESULT_AVAILABLE)){const o=TQ.w.shift();if(!gl.getParameter(e.GPU_DISJOINT_EXT)){const v=gl.getQueryParameter(o,gl.QUERY_RESULT)/1e6;X.gms=X.gms==null?v:X.gms+(v-X.gms)*.1}gl.deleteQuery(o)}if(TQ.w.length>5)return;const o=gl.createQuery();gl.beginQuery(e.TIME_ELAPSED_EXT,o);return()=>{gl.endQuery(e.TIME_ELAPSED_EXT);TQ.w.push(o)}}
export function project(x,y,z,o){/* 人在樓上，標記在地面上 */const v=X.gv;V.set(x,v&&z<600?y-v.y:y,v&&z<600?z-v.z:z).project(X.cam);if(V.z>=1){/* 在鏡頭後面 */o.x=o.y=-9999;return false}o.x=(V.x*.5+.5)*X.W;o.y=(-V.y*.5+.5)*X.H;return V.z<1}
const ray=new T.Raycaster(),pl=new T.Plane(new T.Vector3(0,1,0),0);
export function ground(sx,sy,h=0){ray.setFromCamera(new T.Vector2(sx/X.W*2-1,-(sy/X.H)*2+1),X.cam);pl.constant=-h;return ray.ray.intersectPlane(pl,new T.Vector3())}
