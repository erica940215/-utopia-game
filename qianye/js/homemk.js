// 家的標示：屋頂上的光柱、走近時地上的框，遠近都認得出來。設定裡可以關
import {T,A} from './assets.js';
import {G} from './actors.js';
import {X} from './gfx.js';
import {TN} from './town.js';
let g=null,beam=null,ring=null;
const vs='varying vec2 vU;varying vec3 vP;void main(){vU=uv;vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}';
export const mats=()=>{if(!A.mats.hbm){A.mats.hbm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,fog:false,uniforms:{a:{value:1},c:{value:new T.Color(0x7fe0a8)}},vertexShader:vs,fragmentShader:'varying vec2 vU;varying vec3 vP;uniform float a;uniform vec3 c;void main(){float e=pow(sin(vU.x*3.14159),1.6);float h=pow(1.-vU.y,1.5);gl_FragColor=vec4(c,1.)*(e*h*a);}'});A.mats.hbr=new T.MeshBasicMaterial({color:0x7fe0a8,transparent:true,opacity:.5,depthWrite:false,fog:false})}return[A.mats.hbm,A.mats.hbr]};
function build(){const[m,r]=mats(),h=TN.home;g=new T.Group();beam=new T.Group();for(let i=0;i<2;i++){const q=new T.Mesh(new T.PlaneGeometry(3.4,46),m);q.position.y=23+3;q.rotation.y=i*Math.PI/2;q.renderOrder=6;beam.add(q)}beam.position.set(h.cx,0,h.cz);
 ring=new T.Group();const x0=h.x0-.7,x1=h.x1+.7,z0=h.z0-.7,z1=h.z1+.7,t=.13;for(const[x,z,w,d]of[[(x0+x1)/2,z0,x1-x0,t],[(x0+x1)/2,z1,x1-x0,t],[x0,(z0+z1)/2,t,z1-z0],[x1,(z0+z1)/2,t,z1-z0]]){const q=new T.Mesh(new T.PlaneGeometry(w,d).rotateX(-Math.PI/2),r);q.position.set(x,.075,z);q.renderOrder=3;ring.add(q)}g.add(beam,ring);g.userData.k=key()}
const key=()=>{const h=TN.home;return[h.x0,h.x1,h.z0,h.z1].join()};
export const on=()=>(G.M.hl??1)!==0;
export function tick(P,inn){if(!TN.home)return;const v=on()&&!G.un&&!G.title;if(!v){if(g)g.visible=false;return}if(!g||g.parent!==X.scene||g.userData.k!==key()){g?.removeFromParent();build();X.scene.add(g)}g.visible=true;const h=TN.home,d=Math.hypot(P.x-h.cx,P.z-h.cz);beam.visible=X.tp&&d>16;if(beam.visible){A.mats.hbm.uniforms.a.value=Math.min(1,(d-16)/22)*(.2+.5*(G.nt||0));const s=Math.min(3.2,Math.max(1,d/60));beam.scale.set(s,1,s)}ring.visible=!inn&&d<46;if(ring.visible)A.mats.hbr.opacity=(.3+.12*Math.sin(performance.now()/600))*Math.min(1,(46-d)/12)}
