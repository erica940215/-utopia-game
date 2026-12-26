// 露天電影院：修好放映機，附近的殭屍會過來站好，安靜看完整部片。片子播完，牠們會一起轉頭看你
import {A,T,U,prop} from './assets.js';
import {X,fx,puff,isPhone} from './gfx.js';
import {G,rn,pick,clamp,angd,gain,lvl,people,nearP} from './actors.js';
import {AO,TN,Gd,UZ} from './town.js';
import {bldAt} from './stream.js';
import {ITEMS} from './data.js';
import {Field} from './nav.js';
import * as O from './ops.js';
import * as g from './game.js';
import * as Fl from './film.js';
import {ask,tell,RX,v7} from './bus.js';
import {sfx,loop} from './sfx.js';
const say=(t,b)=>G.say(t,b);
export const C={x:488,z:96,sx:488,sz:77.6,bx:488,bz:111.6};
const LEN=[487.9,4.31,111.3];
// 隨機小鎮：整塊搬到別的地方。O_ 是目前搬了多少
let O_={x:0,z:0};
export function lay(){const d={x:AO.c.x-O_.x,z:AO.c.z-O_.z};O_={...AO.c};SL=null;C.x+=d.x;C.sx+=d.x;C.bx+=d.x;C.z+=d.z;C.sz+=d.z;C.bz+=d.z;LEN[0]+=d.x;LEN[2]+=d.z;for(const c of CARS){c[1]+=d.x;c[2]+=d.z}for(const A_ of[SPK,PST])for(const p of A_){p[0]+=d.x;p[1]+=d.z}}
// S.v7.cin = {f 修好了沒, r 有哪幾部片, p 正在放哪一部(-1 沒有), t 幾分開演, d 哪一天放過, n 放過幾次, a 上次來了幾隻}
const st=()=>{const v=v7();return v.cin||(v.cin={f:0,r:[0],p:-1,t:0,d:0,n:0,a:0})};
export const info=()=>st();
export const playing=()=>{const c=G.S?.v7?.cin;return!!c&&c.p>=0};
const now=()=>G.S.min-st().t;
const inLot=(x,z,m=0)=>Math.abs(x-C.x)<21+m&&z>C.sz+3-m&&z<118+O_.z+m;
export const far=(x,z)=>Math.hypot(x-C.x,z-C.z);

// ---- 小鎮生成完才加在最後面：清掉樹，擺銀幕、放映室、舊車
const CARS=[['sedan',477.2,90.6,.05],['van',481.6,91,-.04],['suv2',494.2,90.4,.03],['pickup',498.8,91.2,-.06],['sedan2',472.6,97.6,.02],['taxi',485.8,98.2,0],['suv',503.2,97.2,.05]],SPK=[[479.4,89.4],[496.5,89.4],[470.4,96.8],[475.2,97],[483.4,97],[488.4,97],[500.8,96.8],[491.8,89.6]];
const PST=[[468.4,80],[468.4,92],[468.4,104],[468.4,116.4],[507.6,80],[507.6,92],[507.6,104],[507.6,116.4],[479,117],[497,117]],STR=[[0,1],[1,2],[2,3],[4,5],[5,6],[6,7],[3,8],[9,7]];
export function gen(){const inn=(x,z)=>x>465.5+O_.x&&x<510.5+O_.x&&z>71.5+O_.z&&z<118.6+O_.z;TN.trees=TN.trees.filter(t=>{if(!inn(t.x,t.z))return true;if(t.c)Gd.unsolid(t.c);if(t.q)Gd.unsolid(t.q);return false});for(const p of TN.props)if(!p.hid&&inn(p.x,p.z)){p.hid=1;const c=p.c||p.soft;if(c){Gd.unsolid(c);p.soft=null}}
 const P=(m,x,z,r=0,hw=0,hd=0,o={})=>{TN.props.push({i:TN.props.length,m,x,z,r,s:o.s||1,y:o.y||0,tint:o.tint||null,k:1});if(hw)Gd.solid(x+(o.ox||0),z+(o.oz||0),hw,hd,{see:o.see})};
 TN.pads.push({m:'ground',x:488+O_.x,z:95.6+O_.z,w:43,d:44,y:.011,uv:5,c:0xa89c86});P('cin_scr',C.sx,C.sz,0,8.9,2.05,{oz:-1.75,see:1});P('cin_bth',C.bx,C.bz,Math.PI,2.3,1.75,{see:1});for(const s of[-1,1])P('cin_big',C.sx+s*11.2,C.sz+1.6,-s*.35,.62,.5);
 for(const[m,x,z,r]of CARS){const s=A.size[m];P(m,x,z,Math.PI+r,s[0]/2-.04,s[2]/2-.06)}for(const[x,z]of SPK)P('cin_sp',x,z,Math.PI,.2,.2);for(const[x,z]of PST)P('cin_pst',x,z,0,.12,.12);
 for(const[x,z,r]of[[483.4,108.8,.1],[492.8,108.6,-.1]])P('benchc' in A.geo?'benchc':'bench',x+O_.x,z+O_.z,Math.PI+r,.9,.3);P('cooler',491+O_.x,112.9+O_.z,0,.3,.25);P('barrel',484.9+O_.x,112.4+O_.z,0,.32,.32);
 TN.zones.push({n:'星光露天電影院',x:C.x,z:C.z,k:'cine'})}

// ---- 觀眾的位置：一排一排，避開車子
let SL=null;const seats=()=>{if(SL)return SL;SL=[];for(let r=0;r<13;r++){const z=84.6+O_.z+r*1.75;for(let i=0;i<20;i++){const x=C.x+((i%2?1:-1)*(Math.floor(i/2)+.5+(r%2)*.45))*1.62+(((i*7+r*13)%5)-2)*.07;if(Math.abs(x-C.x)<18&&!Gd.blocked(x,z)&&!Gd.blocked(x+.3,z)&&!Gd.blocked(x-.3,z))SL.push([x,z,Math.atan2(C.sx-x,C.sz-z)])}}return SL};
const nav=new Field();let nvT=-1e9;
const goable=z=>!z.dead&&!z.net&&!z.t.rat&&!z.t.boss&&!z.t.bid&&!z.t.hu&&!z.ep&&z.z<UZ-2;
let hT=0,took=new Set(),endT=0,cnt=0;
function host(dt){const S=G.S,c=st();
 if(endT>0){endT-=dt;if(endT<=0)scatter()}
 if(c.p<0)return;const t=now();if(t>=Fl.T||S.v7.cin.stop)return finish();if((hT-=dt)>0)return;hT=.5;
 if(performance.now()-nvT>9e4){nvT=performance.now();nav.flow(C.x,C.z+2,2600)}
 took.clear();for(const z of G.Z)if(z.cin)took.add(z.cin.i);const L=seats();let n=0;
 for(const z of G.Z){if(!goable(z)){if(z.cin)z.cin=null;continue}const d=far(z.x,z.z);if(z.cin){if(d<34)n++;continue}if(z.roT>S.min||d>175)continue;const p=nearP(z.x,z.z),pd=Math.hypot(p.x-z.x,p.z-z.z);if(z.mode==2&&(pd<13||z.hunt)||z.home&&z.bi)continue;let i=0;while(i<L.length&&took.has(i))i++;if(i>=L.length)continue;/* 前面幾排先坐滿，留一點變化 */if(i<L.length-3&&Math.random()<.25)i+=1+(Math.random()*2|0);if(took.has(i))continue;took.add(i);z.cin={i,x:L[i][0],z:L[i][1],a:L[i][2]};z.mode=0;z.lost=0}
 for(const m of G.mz){if(m.u||m.h||m.z>UZ-2)continue;const dx=C.x-m.x,dz=C.z-4-m.z,d=Math.hypot(dx,dz);if(d>185)continue;if(d>11){const v=Math.min(d,1.9);m.x+=dx/d*v;m.z+=dz/d*v;m.tx=C.x;m.tz=C.z;m.tm=30}else{m.tm=0;n++}}
 cnt=Math.max(cnt,n)}
// 往座位走。回傳擋路的門
G.hooks.cinDir=(z,o)=>{const s=z.cin;if(s.e){o.x=o.z=0;const p=nearP(z.x,z.z);s.a=Math.atan2(p.x-z.x,p.z-z.z);return null}const dx=s.x-z.x,dz=s.z-z.z,d=Math.hypot(dx,dz);s.d=d;if(d<.35){o.x=o.z=0;s.w=1;return null}if(s.w&&d<1.1){o.x=o.z=0;return null}s.w=0;if(d<12&&Gd.los(z.x,z.z,dx/d,dz/d,d)>d-.3){o.x=dx/d;o.z=dz/d;return null}
 if(!inLot(z.x,z.z,3)&&nav.ok&&nav.at(z.x,z.z)<65000)return nav.dir(z.x,z.z,o);let tx=dx/d,tz=dz/d;if(!(s.t2>G.tick)&&Gd.blocked(z.x+tx*.8,z.z+tz*.8)){s.da=0;for(const q of[.7,-.7,1.3,-1.3,2,-2]){const a=q*(s.ds||(s.ds=Math.random()<.5?1:-1)),k=Math.cos(a),n=Math.sin(a),u=tx*k+tz*n,w=tz*k-tx*n;if(!Gd.blocked(z.x+u*.9,z.z+w*.9)&&!Gd.blocked(z.x+u*1.8,z.z+w*1.8)){s.da=a;break}}s.t2=G.tick+(s.da?80:20);if(Math.random()<.05)s.ds=-s.ds}if(s.t2>G.tick&&s.da){const k=Math.cos(s.da),n=Math.sin(s.da),u=tx*k+tz*n;tz=tz*k-tx*n;tx=u}o.x=tx;o.z=tz;return null};
G.hooks.cinSpd=z=>z.cin.e||z.cin.w?0:z.cin.d>9?2.5:z.cin.d>2.5?1.5:.8;
// 槍聲、爆炸、喇叭：離得近的會回過神
export const noise=(x,z,r)=>{if(!G.auth||!playing())return;for(const e of G.Z)if(e.cin&&Math.hypot(e.x-x,e.z-z)<Math.min(45,r*.75)&&Math.random()<.45)rouse(e)};
function rouse(z){z.cin=null;z.roT=G.S.min+40;z.alert()}
function start(f){const S=G.S,c=st();c.p=f;c.t=S.min;c.d=S.day;c.n=(c.n||0)+1;c.stop=0;cnt=0;hT=0;nvT=-1e9;S.log.push([S.day,`在露天電影院放了《${Fl.FILMS[f].n}》。`]);tell('cin',{t:'st'});begin()}
function begin(){sfx('latch',.7);sfx('hiss',.4,.7);const d=far(G.P.x,G.P.z);if(d<140)G.ui.banner('電影開演','附近街上的殭屍會過來看。大約三個小時，別開槍、別開車靠近')}
function finish(){const S=G.S,c=st(),f=c.p;for(const z of G.Z)if(z.cin&&far(z.x,z.z)<40)cnt=Math.max(cnt,1);c.a=cnt;c.p=-1;c.stop=0;endT=2.4;for(const z of G.Z)if(z.cin)z.cin.e=1;tell('cin',{t:'end'});ending();G.hooks.nw?.('cine',{n:Fl.FILMS[f].n,k:cnt})}
function ending(){const d=far(G.P.x,G.P.z);if(d<70&&!G.un){sfx('sting',.55,.8);say('片子播完了。牠們一起轉過頭，看著你',1);X.shake=Math.max(X.shake,.12)}else if(d<190)say('電影播完了，街上又要熱鬧起來了',1)}
function scatter(){for(const z of G.Z){if(!z.cin)continue;const p=nearP(z.x,z.z),d=Math.hypot(p.x-z.x,p.z-z.z);z.cin=null;if(!p.dead&&d<46&&!(p.car&&d>30)){z.lx=p.x;z.lz=p.z;z.alert()}else{const a=rn(0,6.28),r=rn(30,80);z.wake(z.x+Math.sin(a)*r,z.z+Math.cos(a)*r,50)}}for(const m of G.mz)if(far(m.x,m.z)<16){const a=rn(0,6.28),r=rn(50,120);m.tx=C.x+Math.sin(a)*r;m.tz=C.z+Math.cos(a)*r;m.tm=140}}
RX.cin=(d,M)=>{const c=st();if(d.t=='st')begin();else if(d.t=='end')ending();else if(!G.auth)return;else if(d.t=='fix'){c.f=1;g.wsay('露天電影院的放映機修好了')}else if(d.t=='reel'){if(!c.r.includes(d.i))c.r=[...c.r,d.i]}else if(d.t=='go'){if(c.f&&c.p<0&&c.r.includes(d.f))start(d.f)}else if(d.t=='off'){if(c.p>=0)c.stop=1}};

// ---- 放映室
const FIX={parts:4,wire:2,tape:1,pbulb:1};
export const why=()=>{const S=G.S,c=st(),h=Math.floor(S.min/60)%24;return!g.live()?'現在是白天，管理員不讓你碰':c.p>=0?'正在放':!(h>=19||h<4)?'天黑才看得清楚，晚上七點以後再來':c.d===S.day&&c.n||h<4&&c.d===S.day-1?'今晚放過了，燈泡要休息':G.atk?'屍群就在外面，沒有人有空看電影':!O.has('fuel')?'要一桶汽油給發電機':null};
export function show(f){if(why())return say(why(),1);g.busy(2.6,'上片',()=>{if(why())return say(why(),1);O.pay({fuel:1});O.give('jerry');gain('mech',6);ask('cin',{t:'go',f})},{anim:'Interact'})}
export const stop=()=>ask('cin',{t:'off'});
function bring(){const S=G.S,c=st();for(const k of Object.keys(S.inv)){const m=/^reel([1-5])$/.exec(k);if(m&&S.inv[k]>0){const i=+m[1]-1;O.take(k,S.inv[k]);if(!c.r.includes(i)){ask('cin',{t:'reel',i});if(!G.auth)c.r=[...c.r,i];say(`《${Fl.FILMS[i].n}》放進片庫了`)}}}}
export function acts(add){const P=G.P;if(P.car||far(P.x,P.z)>40)return;const S=G.S,c=st(),x=clamp(P.x,C.bx-1.3,C.bx+1.3),z=C.bz+1.8,d=Math.hypot(P.x-x,P.z-z);if(d<1.75)add(d*.5,x,z,0,()=>{const L=[],q=(n,f,o)=>L.push({n,do:f,off:o||null});if(!g.live())q('買爆米花（$5）',()=>{if(S.money<5)return say('錢不夠',1);S.money-=5;O.give('popc');sfx('coin',.8);G.ui.hud()});else if(!c.f)q('修理放映機',()=>g.busy(6,'修理放映機',()=>{if(!O.can(FIX))return say('材料不夠',1);O.pay(FIX);gain('mech',30);sfx('ok2',.7);ask('cin',{t:'fix'});G.ui.hud()},{anim:'Interact',tick:()=>{if(Math.random()<.05)sfx('metal3',.4,rn(.9,1.2))}}),O.can(FIX)?null:`要 ${O.costTxt(FIX)}`);q(c.p>=0?'放映室（放映中）':'放映室',()=>{bring();G.ui.open('cine')});if(c.p>=0)q('關掉放映機',()=>stop());return{x,z,y:1.4,n:c.f||!g.live()?'星光露天電影院':'放映機壞了',acts:L}})}
// 面板上的劇照
const SI=[];export const still=i=>{if(SI[i])return SI[i];const k=document.createElement('canvas');k.width=Fl.W;k.height=Fl.H;Fl.draw(k.getContext('2d'),i,[45,122,70,95,72][i],1);return SI[i]=k.toDataURL('image/jpeg',.8)};
export const left=()=>Math.max(0,Fl.T-now());

// ---- 畫面
let V=null,dT=0;const M4=new T.Matrix4();
function build(){const r=new T.Group();X.scene.add(r);const cv=document.createElement('canvas');cv.width=Fl.W;cv.height=Fl.H;const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.generateMipmaps=false;tx.minFilter=T.LinearFilter;const w=16.9,h=w*Fl.H/Fl.W,sc=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tx,toneMapped:false}));sc.position.set(C.sx,6.75,C.sz+.09);r.add(sc);
 const a=LEN,b=[[-w/2,h/2],[w/2,h/2],[w/2,-h/2],[-w/2,-h/2]].map(([x,y])=>[C.sx+x,6.75+y,C.sz+.2]),P=[];for(let i=0;i<4;i++)P.push(...a,...b[i],...b[(i+1)%4]);const bg=new T.BufferGeometry();bg.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));const bm=new T.Mesh(bg,new T.MeshBasicMaterial({color:0xfff4d8,transparent:true,opacity:.05,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));bm.renderOrder=5;r.add(bm);
 const pj=prop('cin_prj');pj.position.set(487.9+O_.x,3.15,111.95+O_.z);r.add(pj);const R1=prop('cin_rel'),R2=prop('cin_rel');R1.position.set(488.07+O_.x,5.02,111.68+O_.z);R2.position.set(488.07+O_.x,3.7,112.3+O_.z);R2.scale.setScalar(.85);r.add(R1,R2);
 const N=[];for(const[p,q]of STR){const A_=PST[p],B_=PST[q],n=9;for(let i=0;i<n;i++){const u=(i+.5)/n;N.push([A_[0]+(B_[0]-A_[0])*u,3.35-Math.sin(u*3.14)*.55,A_[1]+(B_[1]-A_[1])*u])}}const bl=new T.InstancedMesh(A.geo.cin_blb,A.mats.prop,N.length);N.forEach((p,i)=>bl.setMatrixAt(i,M4.makeTranslation(...p)));bl.frustumCulled=false;r.add(bl);
 const wl=[];for(const[p,q]of STR){const A_=PST[p],B_=PST[q];for(let i=0;i<10;i++)for(const u of[i/10,(i+1)/10])wl.push(A_[0]+(B_[0]-A_[0])*u,3.36-Math.sin(u*3.14)*.55,A_[1]+(B_[1]-A_[1])*u)}const wg=new T.BufferGeometry();wg.setAttribute('position',new T.BufferAttribute(new Float32Array(wl),3));r.add(new T.LineSegments(wg,new T.LineBasicMaterial({color:0x1c1b18})));
 const sg=sign('星光露天電影院',8.6,1.25);sg.position.set(C.sx,1.25,C.sz+.16);r.add(sg);const s2=sign('爆米花・汽水',2.6,.42,'#a8322a','#f6ecd2');s2.position.set(C.bx,2.78,C.bz+1.62);r.add(s2);
 const l1={x:C.sx,y:5.4,z:C.sz+8,i:0,r:24,c:0xe9e4d4,always:1,core:1,on:false},l2={x:C.bx,y:2.1,z:C.bz+2.6,i:0,r:8,c:0xffd28a,always:1,core:1,on:false},l3=[[469.5,98],[506.5,98],[488,116]].map(([x,z])=>({x:x+O_.x,y:3,z:z+O_.z,i:0,r:12,c:0xffcf8a,always:1,core:1,on:false}));G.lamps.push(l1,l2,...l3);return{r,cv,cx:cv.getContext('2d'),tx,sc,bm,R1,R2,bl,L:[l1,l2,...l3],l1,l2,l3,pop:new Map()}}
export function sign(t,w,h,bg='#23211f',fg='#ffd98a',o={}){const k=document.createElement('canvas'),S=Math.min(96,880/w);k.width=Math.round(w*S);k.height=Math.round(h*S);const c=k.getContext('2d');c.fillStyle=bg;c.fillRect(0,0,k.width,k.height);c.strokeStyle=fg;c.lineWidth=k.height*.035;c.strokeRect(k.height*.06,k.height*.06,k.width-k.height*.12,k.height*.88);let f=k.height*.66;c.font=`900 ${f}px "Noto Sans TC",sans-serif`;const m=c.measureText(t).width;if(m>k.width*.9){f*=k.width*.9/m;c.font=`900 ${f}px "Noto Sans TC",sans-serif`}c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';c.fillText(t,k.width/2,k.height*.53);const x=new T.CanvasTexture(k);x.colorSpace=T.SRGBColorSpace;x.anisotropy=4;return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:x,emissiveMap:x,emissive:0xffffff,emissiveIntensity:o.e??.35,roughness:.8}))}
function kill(){if(!V)return;for(const l of V.L){const i=G.lamps.indexOf(l);if(i>=0)G.lamps.splice(i,1)}for(const m of V.pop.values())m.removeFromParent();V.tx.dispose();V.r.traverse(o=>{if(o.material?.map){o.material.map.dispose();o.material.dispose()}});V.r.removeFromParent();V=null}
export function clear(){kill();endT=0;SL=null;nav.ok=false;loop('m_film',0);loop('proj',0)}
export function tick(dt){const S=G.S,P=G.P;if(!S||G.title)return;if(G.auth&&g.live())host(dt);const c=S.v7?.cin,d=far(P.x,P.z),on=!!c&&c.p>=0,near=d<118&&!G.un;
 loop('m_film',on&&!G.un&&d<80?.5*(1-d/80)**1.3:0);{const b=Math.hypot(P.x-C.bx,P.z-C.bz);loop('proj',on&&!G.un&&b<15?.2*(1-b/15):0)}
 if(!near){if(V)kill();return}if(!V)V=build();if(d<46&&c&&!S.flags.cin0){S.flags.cin0=1;if(g.live())say('這裡是露天電影院。放映室的窗口可以修放映機')}
 const nt=G.nt>.35,lit=!!c?.f&&nt;V.bl.visible=lit;for(const l of V.l3){l.on=lit&&!on;l.i=9}V.l2.on=lit;V.l2.i=on?7:12;V.sc.visible=on;V.bm.visible=on;V.l1.on=on;
 if(on){const t=now();if((dT-=dt)<0){dT=d>60?.25:X.q?.085:.125;const b=Fl.draw(V.cx,c.p,clamp(t,0,Fl.T-.01),isPhone);V.tx.needsUpdate=true;V.br=b}V.l1.i=26+74*(V.br||.3);V.bm.material.opacity=.022+.05*(V.br||.3)*(.94+.06*Math.sin(U.time.value*31));V.R1.rotation.x-=dt*2.2;V.R2.rotation.x-=dt*2.9;if(inLot(P.x,P.z)&&!P.dead)S.mood=Math.min(100,S.mood+dt*.12)}
 // 有幾隻手上拿著爆米花
 for(const z of G.Z){const ok=(on||z.cin)&&!z.dead&&z.id%4==1&&!z.t.rat&&inLot(z.x,z.z)&&Math.hypot(z.vx,z.vz)<.3&&z.k?.B.HandR;let m=V.pop.get(z);if(ok&&!m){m=prop('v_popc');z.k.B.HandR.add(m);const s=z.k.B.HandR.getWorldScale(new T.Vector3());m.scale.setScalar(.9/s.x);m.position.set(0,.06/s.x,.03/s.x);V.pop.set(z,m)}else if(!ok&&m){m.removeFromParent();V.pop.delete(z)}}for(const[z,m]of V.pop)if(!G.Z.includes(z)){m.removeFromParent();V.pop.delete(z)}}
export const dbg=()=>({V,seats,nav,start,finish,cnt:()=>cnt});
