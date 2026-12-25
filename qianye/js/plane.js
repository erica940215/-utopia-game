// 4.0 坐飛機離開：機棚裡那架白色的飛機、暖車時守住它、起飛的過場
import {A,T,prop} from './assets.js';
import {X,fx,puff,isPhone,FC,CUT,shSun} from './gfx.js';
import {G,rn,pick,clamp,minD,people,late} from './actors.js';
import {TN,Gd} from './town.js';
import {ITEMS} from './data.js';
import {stream} from './stream.js';
import * as L from './life.js';
import * as g from './game.js';
import {tell,RX} from './bus.js';
import {sfx,loop} from './sfx.js';
const PI=Math.PI,HP=PI/2,say=(t,b)=>G.say(t,b),WARM=70;
const st=()=>G.S?.v7?.sy?.fl||null;
let C=null,V=null,E=null,CI=null;
export const place=P=>{C=P.pln};
const D=()=>C?Math.hypot(G.P.x-C[0],G.P.z-C[1]):1e9;
const props=(g_,two)=>[1,-1].map(q=>{const p=prop('aprop');p.position.set(q*2.7,1.72,2.58);p.visible=q>0||two;p.castShadow=true;g_.add(p);return p});
function build(){const r=new T.Group(),m=prop('aplane');m.castShadow=m.receiveShadow=true;r.add(m);const s=st()?.s??-1,pr=props(r,s>=3);const u=prop('sy_urn');u.position.set(-.38,2.12,4.35);u.scale.setScalar(.8);r.add(u);r.position.set(C[0],.03,C[1]);r.traverse(o=>{if(o.isMesh)o.userData.sh=1});X.scene.add(r);const c=[Gd.solid(C[0],C[1]+.4,1.05,5.6,{see:1}),...[-1,1].map(q=>Gd.solid(C[0]+q*2.7,C[1]+1.2,.5,1.5)),...[-1,1].map(q=>Gd.solid(C[0]+q*1.75,C[1]+.3,.3,.35))];G.navT=0;X.shd?.();return{r,m,pr,c,s,sp:0}}
function kill(){if(!V)return;V.r.removeFromParent();for(const c of V.c)Gd.unsolid(c);V=null;G.navT=0;X.shd?.()}
export function clear(){kill();E=null;if(CI)stopC();loop('eng_p',0)}
// ---- 暖車
const on=()=>!!E;
function start(){if(G.net&&!G.auth)return G.ev({e:'x7',k:'pls',d:1});if(E||!st()||st().s<7)return;if(!g.live())return;E={t:0,hp:100,w:0,go:0};tell('pl',{a:'st'});begun()}
RX.pls=()=>start();
function begun(){E=E||{t:0,hp:100,w:0,go:0};G.ui.banner('引擎發動了',`暖車要 ${WARM} 秒。別讓殭屍碰到飛機`,true);sfx('engine',.9,.7,C[0],C[1])}
RX.pl=(d,M)=>{if(d.a=='st')begun();else if(d.a=='u'&&!G.auth){E=E||{hp:100,w:0,go:0};E.t=d.t;E.hp=d.hp;if(d.r)E.r=1}else if(d.a=='off'){E=null;off_()}else if(d.a=='rdy'){if(!E)E={hp:100,w:0,go:0};E.t=WARM;E.r=1;rdy()}else if(d.a=='fly'){fly(d.n)}};
const off_=()=>{G.ui.banner('引擎停了','牠們把管線扯壞了。清乾淨之後可以再發動一次',true);sfx('metal1',.9)};
const rdy=()=>{G.ui.banner('可以走了！','所有人上飛機',false,5200);sfx('ok2',.9)};
let uT=0;
function host(dt){const S=G.S,k=[.7,1,1.3,.4][S.diff];E.t+=dt;const nP=Math.max(1,people().filter(p=>!p.dead&&Math.hypot(p.x-C[0],p.z-C[1])<60).length);
 if((E.w-=dt)<0&&E.t<WARM+60){E.w=7.5;L.noise(C[0],C[1]+8,90,'horn');const n=Math.round((4+E.t/16+late()*.3)*k*(1+.4*(nP-1))),room=Math.max(2,(isPhone?26:40)-G.Z.length-G.mz.filter(m=>m.pn).length);for(let i=0;i<Math.min(n,room);i++){const a=rn(-1.9,1.9),r=rn(44,58),p=L.spot(C[0]+Math.sin(a)*r,C[1]+Math.cos(a)*r,0,7,true);if(p)G.mz.push({x:p[0],z:p[1],t:pick(['walker','walker','runner','walker','runner','armor']),u:1,pn:1,tx:C[0],tz:C[1]+7,tm:90})}}
 // 碰到機身就會壞
 let h=0;for(const z of G.Z){if(z.dead)continue;const dx=Math.max(0,Math.abs(z.x-C[0])-1.2),dz=Math.max(0,Math.abs(z.z-C[1])-6);if(Math.hypot(dx,dz)<1.5)h++;if(z.mode!=2&&Math.hypot(z.x-C[0],z.z-C[1])>9&&Math.random()<dt*.4)z.wake?.(C[0]+rn(-2,2),C[1]+7,20)}if(h){E.hp-=dt*Math.min(6,1.3*h)*[.6,1,1.25,.35][S.diff];if(Math.random()<dt*2)sfx('metal'+(1+(Math.random()*3|0)),.5,rn(.8,1.1),C[0],C[1])}
 if((uT-=dt)<0){uT=.7;tell('pl',{a:'u',t:+E.t.toFixed(1),hp:Math.round(E.hp),r:E.r||0})}
 if(E.hp<=0){E=null;tell('pl',{a:'off'});off_();return}
 if(E.t>=WARM&&!E.r){E.r=1;tell('pl',{a:'rdy'});rdy()}
 if(E.r&&E.go){const A_=people().filter(p=>!p.dead);if(A_.every(p=>Math.hypot(p.x-C[0],p.z-C[1])<8)||(E.gt=(E.gt||0)+dt)>25){const n=A_.length+fam();tell('pl',{a:'fly',n});fly(n)}}}
// 家人：跟在身邊的，還有在家的，都算有位子
const fam=()=>Object.values(G.S.fam||{}).filter(p=>p.st=='fol'||p.st=='home').length;
RX.plb=()=>{if(E?.r)E.go=1};
function board(){if(!E?.r)return;if(G.auth)E.go=1;else G.ev({e:'x7',k:'plb',d:1});if(G.net)say('等其他人靠近飛機')}
export function acts(add){if(!V||G.P.car)return;const s=st()?.s??-1,P=G.P,dx=Math.max(0,Math.abs(P.x-C[0])-1.1),dz=Math.max(0,Math.abs(P.z-C[1]-.4)-5.6),d=Math.hypot(dx,dz);if(d>2.2)return;const x=clamp(P.x,C[0]-1,C[0]+1),z=clamp(P.z,C[1]-4,C[1]+5);add(d*.5+.1,x,z,s>=7?-.5:.2,()=>({x,z,y:1.6,n:'白色的飛機',acts:s>=7?E?[E.r?{n:'上飛機',do:board,off:null}:{n:`暖車中，還要 ${Math.ceil(WARM-E.t)} 秒`,do:()=>{},off:'引擎還沒熱'}]:[{n:`發動引擎（暖車 ${WARM} 秒，很吵）`,do:start,off:g.live()?null:'還不是時候'}]:[{n:'看一看',do:()=>say(s<0?'擦得很亮。左邊少了一個螺旋槳':s<3?'左邊的螺旋槳還沒裝上去':s==4||s==3?'油箱是空的':'聽林機長的'),off:null}]}))}
export const hud=()=>E?{t:E.t,w:WARM,hp:E.hp,r:E.r}:null;
// ---- 起飛
const cam=(t,o)=>{const c=X.cam,a=CI.r;let p,l;if(t<4.2){p=[-9-t*.6,2.1,-7+t*1.2];l=[0,2,2]}else if(t<8.2){p=[10,1.6+(t-4.2)*.4,9];l=[0,2.2,0]}else if(t<12.4){const u=(t-8.2)/4.2;p=[-13+u*4,3.4+u*1.4,-15-u*4];l=[0,2,6]}else if(t<16.2){/* 回頭看：小鎮在後面越來越小 */const u=(t-12.4)/3.8;p=[9-u*4,5+u*2.4,17+u*4];l=[0,-1.4,-10]}else{/* 海 */const u=Math.min(1,(t-16.2)/4.4);p=[-7+u*3,4.6+u*1.4,-19-u*5];l=[0,2.4,26]}
 const w=v=>new T.Vector3(...v).applyAxisAngle(new T.Vector3(0,1,0),HP).add(a.position);c.position.copy(w(p));c.position.y=Math.max(.8,c.position.y);if(c.fov!==52){c.fov=52;c.updateProjectionMatrix()}c.lookAt(w(l));const f=X.scene.fog;if(f&&t>10.5){const k=Math.min(1,(t-10.5)/2.4);if(f.density!=null)f.density*=1-.72*k;else{f.near+=(90-f.near)*k;f.far+=(620-f.far)*k}}CI.ln.visible=t>15.6;if(c.far<2400){c.far=2400;c.updateProjectionMatrix()}c.updateMatrixWorld();const P=G.P;P.root.visible=false;if(P.wm)P.wm.visible=false};
function fly(n){if(CI)return;E=null;kill();loop('eng_p',0);G.ui.close?.();G.paused=false;const R=TN.rw,r=new T.Group(),m=prop('aplane');m.castShadow=true;r.add(m);const pr=props(r,1);r.rotation.y=HP;r.position.set(R.x0+16,.03,R.z);X.scene.add(r);for(const z of G.Z)z.remove?.();G.Z.length=0;const sea=new T.Group(),sm=new T.Mesh(new T.PlaneGeometry(1500,3000).rotateX(-HP),new T.MeshBasicMaterial({color:0x5f8294})),ln=new T.Mesh(new T.PlaneGeometry(5000,9).rotateY(-HP),new T.MeshBasicMaterial({color:0xfff0c4,fog:false,transparent:true,opacity:.9}));sm.position.set(1400+750,.3,32);ln.position.set(2880,3,32);sea.add(sm,ln);X.scene.add(sea);CI={t:0,far:X.cam.far,sea,ln,r,pr,n:n||1,v:0,x:R.x0+16,y:0,sun:0};const P=G.P;P.x=P.px=R.x0+16;P.z=P.pz=R.z;P.root.visible=false;document.body.classList.add('cine');G.S.flags.pln=n||1;sfx('engine',1,.9);const f=document.createElement('div');f.id='cfade';f.className='on';document.body.append(f);CI.f=f;stream(P.x,P.z,true);setTimeout(()=>f.classList.remove('on'),260)}
function stopC(){CI.r.removeFromParent();CI.sea.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});CI.sea.removeFromParent();X.cam.far=CI.far;X.cam.updateProjectionMatrix();CI.f?.remove();document.body.classList.remove('cine');loop('eng_p',0);CI=null;G.cine=null;if(G.P)G.P.root.visible=true}
function cine(dt){const c=CI;c.t+=dt;const t=c.t;c.v=Math.min(46,c.v+dt*(t<2?1.5:5.2));c.x+=c.v*dt;const lift=Math.max(0,t-7);c.y=lift<3?.9*lift*lift:8.1+(lift-3)*5.4;c.r.position.set(c.x,.03+c.y,TN.rw.z);c.r.rotation.set(0,HP,0);c.r.rotateX(-Math.min(.22,Math.max(0,(t-6.6)*.13)));for(const p of c.pr)p.rotation.z+=dt*44;const P=G.P;P.x=P.px=t>12.2?1146:Math.min(1272,c.x);P.z=P.pz=TN.rw.z;P.vx=P.vz=0;if(t<9.4&&Math.random()<dt*20)fx.dust(c.x-6,TN.rw.z+rn(-3,3),1);loop('eng_p',Math.min(.9,.4+t*.06),1+Math.min(.35,t*.03));if(t>18.5&&!c.fd){c.fd=1;c.f.classList.add('on')}if(t>20.4&&!c.done){c.done=1;stopC();G.win='plane'}}
export const flying=()=>!!CI;
// ---- 每一格
let tT=0;
export function tick(dt){if(!C||!G.S)return;if(CI){cine(dt);G.cine=()=>CI&&cam(CI.t);return}const d=D(),s=st()?.s??-1,q=st();if((tT-=dt)<0){tT=.5;const w=d<118&&!G.un&&!(q&&q.s>=9);if(w&&!V)V=build();else if(!w&&V&&!E)kill();if(V&&V.s!==s){V.s=s;V.pr[1].visible=s>=3}}
 if(E&&G.auth)host(dt);else if(E)E.t+=dt;if(E&&G.P.dead&&!G.net){E=null}
 if(V){const sp=E?Math.min(44,6+E.t*1.4):0;V.sp+=(sp-V.sp)*Math.min(1,dt*1.5);if(V.sp>.05){for(const p of V.pr)p.rotation.z+=dt*V.sp;V.r.position.y=.03+(E?Math.sin(performance.now()*.05)*.006:0);if(Math.random()<dt*V.sp*.4)fx.dust(C[0]+rn(-3,3),C[1]-7+rn(-2,1),1)}loop('eng_p',d<90&&V.sp>1?Math.min(.75,V.sp/44)*(1-d/90)**1.2:0,.7+V.sp/90)}}
export const dbg=()=>({get E(){return E},get CI(){return CI},get V(){return V},start,fly,WARM,host});
