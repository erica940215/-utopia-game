// 啟動、輸入、主迴圈
import './fast.js';
import {A,T,U,load,vmat} from './assets.js';
import {X,init,resize,quality,scale,gpu,ground,isPhone,sky,camera,render,lamps,fxTick,CUT} from './gfx.js';
import {build} from './models.js';
import {build2} from './models2.js';
import {build3} from './models3.js';
import {build4} from './models4.js';
import {build5,build5b} from './models5.js';
import {build6} from './models6.js';
import {build7} from './models7.js';
import {build8} from './models8.js';
import {build9} from './models9.js';
import {build10} from './models10.js';
import {build11} from './models11.js';
import {build12} from './models12.js';
import {build13} from './models13.js';
import {build14} from './models14.js';
import {build15} from './models15.js';
import {build16} from './models16.js';
import {build17,build17b} from './models17.js';
import {build18} from './models18.js';
import {build19} from './models19.js';
import {build20} from './models20.js';
import {build21} from './models21.js';
import {build22} from './models22.js';
import {build23} from './models23.js';
import {build24} from './models24.js';
import {build25} from './models25.js';
import {build26} from './models26.js';
import {build27} from './models27.js';
import {build28} from './models28.js';
import {build29} from './models29.js';
import './acting.js';
import * as Ar from './arms.js';
import * as Fm from './fam.js';
import * as Fk from './folk.js';
import * as Cm from './carmod.js';
import * as Wt from './water.js';
import * as Farm from './farm.js';
import * as Lv from './live.js';
import * as Ck from './cook.js';
import * as Fi from './fish.js';
import * as Bo from './boat.js';
import * as Rd from './ride.js';
import * as Wi from './wild.js';
import * as Td from './tread.js';
import * as Ci from './cinema.js';
import * as Mk from './market.js';
import * as Mn from './mini.js';
import * as Hy from './homey.js';
import * as Cu from './cure.js';
import * as Hs from './stash.js';
import * as Sr from './search.js';
import * as Gu from './guide.js';
import * as Df from './def.js';
import * as Pm from './perm.js';
import {G} from './actors.js';
import * as Ks from './keys.js';
import * as Hb from './hb.js';
import * as Sn from './skin.js';
import * as g from './game.js';
import * as ui from './ui.js';
import * as O from './ops.js';
import * as C from './cars.js';
import * as L from './life.js';
import * as Ev from './events.js';
import * as Wh from './wh.js';
import * as acts from './acts.js';
import * as co from './coop.js';
import * as Vo from './voice.js';
import * as Hd from './hd.js';
import * as Hq from './hq.js';
import * as Lk from './look.js';
import * as Cl from './cloud.js';
import * as Sw from './sewer.js';
import * as Bm from './base.js';
import * as Rb from './rebuild.js';
import * as Dg from './dog.js';
import * as Ct from './cast.js';
import * as Sh from './show.js';
import * as Nw from './news.js';
import * as Rv from './rival.js';
import * as Du from './dogup.js';
import * as Rt from './rats.js';
import {Pace} from './pace.js';
import {ST,stream,bldAt} from './stream.js';
import * as Mood from './mood.js';
import * as Cam from './cam.js';
import * as Far from './far.js';
import {TN,Gd} from './town.js';
import {BUILD,FT} from './data.js';
import {loadAudio,unlock,volume,sfx} from './sfx.js';
import * as Wm from './warm.js';
import * as B2 from './boss2.js';
import './boss3.js';
import './boss4.js';
import './boss5.js';
import './furn.js';
const $=s=>document.querySelector(s);const I=G.input;
g.setUI(ui);g.loadLocal();
{const c=document.createElement('canvas'),gl=c.getContext('webgl2',{powerPreference:'high-performance'});if(!gl){$('#boot small').textContent=isPhone?'這台裝置的瀏覽器元件太舊，畫不出 3D。請到 Play 商店更新「Android System WebView」或 Chrome 再開一次。':'瀏覽器沒有打開圖形加速，畫不出 3D。到瀏覽器的「設定」→「系統」，打開「在可用時使用圖形加速」，重新啟動瀏覽器再試一次。';throw new Error('no webgl2')}X.gpu=gpu(gl);X.soft=X.gpu.soft;gl.getExtension('WEBGL_lose_context')?.loseContext()}
let k0=null;try{k0=JSON.parse(localStorage.getItem('qyfx-gpu')||'null')}catch{}if(k0?.n!==X.gpu.name)k0=null;
const q0=G.M.q??(X.soft?0:k0?.q??(isPhone||X.gpu.weak?1:2));G.maxZ=isPhone?22:36;A.lite=q0<2;ST.dens=isPhone&&q0<2?.45:1;
try{await Promise.all([load(v=>{$('#boot i').style.width=(v*100).toFixed(0)+'%'}),loadAudio(),document.fonts?.ready])}catch(e){$('#boot small').textContent='素材讀取失敗，請重新整理。'+e.message;throw e}
G.hooks.hdWant=()=>self.__hd??G.M.hd??(isPhone||X.soft||X.gpu.weak?0:1);if(G.hooks.hdWant()){const s=$('#boot p'),i=$('#boot i');s.textContent='讀取寫實人物';try{await Hd.load(v=>{i.style.width=(v*100).toFixed(0)+'%'},[Hd.who(Lk.parse(G.M.lk)),Hd.fOf(Lk.parse(G.M.lk))].filter(Boolean))}catch(e){console.error(e)}Hd.set(1)}{const o=X.pre;X.pre=()=>{o?.();Hd.frame(X.cam)}}
build();build2();build3();build4();build5();build5b();build6();build7();build8();build9();build10();build11();build12();build13();build14();build15();build16();build17();build17b();build18();build19();build20();build21();build22();build23();build24();build25();build26();build27();build28();build29();Fi.init();init($('#gl'),q0);volume(G.M.vs??.9,G.M.vm??.55);
Hq.init(X.r);G.hooks.hqWant=()=>self.__hq??G.M.hq??(isPhone||X.soft||X.gpu.weak?0:1);if(G.hooks.hqWant()){$('#boot p').textContent='讀取寫實場景';try{await Hq.load(v=>{$('#boot i').style.width=(v*100).toFixed(0)+'%'});Hq.set(1)}catch(e){console.error(e)}}
// ---- 迴圈：高更新率螢幕不多畫（省電、不燙）；跑不動先降解析度，還是不行才降畫質
let last=performance.now(),az=0;const QN=['流暢','均衡','高畫質'];
const F=new Pace({now:()=>performance.now(),cap:()=>G.M.fps||60,lock:()=>G.M.q??null,canQ:()=>!G.title&&!G.P?.busy,phone:isPhone,cost:()=>F.cpu||0,
 // 改大小會先清空畫布，要等下一格開始畫之前才改，不然會閃一下
 set(q,rs){const go=()=>{F.want=()=>{if(q!==X.q)g.setQ(q);scale(rs);keep()}};q!==X.q?Wm.prep(q).then(go):go()},
 tip(k,f){f=Math.round(f);if(k=='lock')ui.toast(X.q>0?`這台跑「${QN[X.q]}」大約 ${f} 幀。到設定把畫質改成「自動」會順很多`:`大約只有 ${f} 幀。設定裡可以看是不是沒用到顯示卡`);else if(k=='down'){if(!F.told){F.told=1;ui.toast('為了順暢，已自動調低畫質')}}else if(k=='floor'&&!isPhone)ui.toast('已經調到最省，還是跑不順。設定裡可以看是不是沒用到顯示卡')}});
F.cap=()=>G.M.fps||60;
// 記住這台適合的畫質，下次開場直接用
function keep(){if(G.M.q!=null)return;try{localStorage.setItem('qyfx-gpu',JSON.stringify({n:X.gpu.name,q:X.q,rs:+(X.rs||1).toFixed(2)}))}catch{}}
G.hooks.autoQ=()=>{delete G.M.q;g.saveMeta();if(X.soft||isPhone){g.setQ(X.soft?0:1);scale(X.soft?.55:1)}else bench();F.q=X.q;F.rs=X.rs||1;F.clear()};G.hooks.pq=()=>{F.q=X.q;F.rs=1;F.clear()};
// 開場先畫幾格測速，挑一個跑得動的畫質（只有「自動」才測）
async function bench(){if(isPhone||X.gpu.soft)return;const gl=X.r.getContext(),px=new Uint8Array(4),one=()=>{const a=performance.now();render();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);return performance.now()-a},t=()=>{one();one();let m=1e9;for(let i=0;i<4;i++){m=Math.min(m,one());if(m>120)break}return m},e=16.7,fit=(m,k,f)=>Math.max(f,Math.min(1,Math.sqrt(k*e/m)));
 try{if((X.rs||1)<1)scale(1);await Wm.prep();let m=t();F.b=[[X.q,+m.toFixed(1)]];const to=async q=>{g.setQ(q);scale(1);await Wm.prep();m=t();F.b.push([q,+m.toFixed(1)])};
  if(X.q==0&&m<e*.4){await to(1);if(m>e*.95)await to(0)}if(X.q==1&&m<e*.24){await to(2);if(m>e*.62)await to(1)}else if(X.q==2&&m>e*.95)await to(1);if(X.q==1&&m>e*1.7)await to(0);const r=fit(m,X.q>1?.62:.7,[.55,.6,.7][X.q]);if(r<.97)scale(r)}catch(e){console.error(e)}F.q=X.q;F.rs=X.rs;keep()}
function diag(ms){F.cpu=F.cpu==null?ms:F.cpu+(ms-F.cpu)*.05;const f=$('#fps');if(!f)return;const s=!!G.M.sf&&!G.title;if(f.hidden===s)f.hidden=!s;X.diag=s;if(!s)return;if((F.dt=(F.dt||0)+1)%20)return;const c=X.r.domElement;f.textContent=`${Math.round(F.fps)} 幀・${QN[X.q]}・${c.width}×${c.height}・${X.gms!=null?`顯示卡 ${X.gms.toFixed(1)}・`:''}程式 ${F.cpu.toFixed(1)} 毫秒・螢幕 ${Math.round(F.hz)}Hz${X.gpu.name?'・'+X.gpu.name:''}`}
function frame(t){requestAnimationFrame(frame);if(self.__hold)return;if(!F.beat(t))return;const ms=t-last;last=t;const a=performance.now();const w=F.want;F.want=null;w?.();step(Math.max(0,Math.min(.05,ms/1000)));{const c=performance.now()-a;diag(c);Wm.idle(G.title,G.paused,c)}if(!document.hidden&&ms<700)F.frame(ms)}

// 標題背景：黃昏的家
G.hooks.backdrop=()=>{G.title=true;const b=g.backdrop();Sn.dress(b);g.load(b);Sn.apply();pose()};const pose=()=>{const s=spT=Sn.spot(),P=G.P;P.x=P.px=s.x;P.z=P.pz=s.z;P.ry=s.ry;P.update(0.001)};let spT=null;G.hooks.skin=k=>{if(!G.title)return Sn.apply();if(k=='w'||k=='o'||k=='s')G.hooks.backdrop();else Sn.apply()};
G.hooks.backdrop();if(G.M.q==null){if(X.soft)scale(.55);else if(k0)scale(k0.rs)}F.q=X.q;F.rs=X.rs||1;{const s=$('#boot p'),i=$('#boot i');s.textContent='準備畫面';i.style.width='100%';await new Promise(f=>setTimeout(f,30));await Wm.prep();step(.016);if(G.M.q==null)await bench();await Wm.prep();Wm.flush(()=>step(.016));Wm.models(isPhone?500:900)}F.probe();last=performance.now();ui.lay();ui.title();$('#boot').style.opacity=0;setTimeout(()=>$('#boot').remove(),600);g.initCloud();Cl.init();

// ---- 放置預覽
let gh=null,ghT=null;const gm=[0x9fe07a,0xe0523a,0xe8c15a].map(c=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:.5,depthWrite:false}));
// 大的東西要放遠一點，不然會壓到自己
const big=b=>{const d=BUILD[b.t];if(!d||!d.live)return 0;const q=b.r%2,r=G.P.ry;return Math.min(5,(d.s[q?1:0]/2+.65)/Math.max(.01,Math.abs(Math.sin(r))),(d.s[q?0:1]/2+.65)/Math.max(.01,Math.abs(Math.cos(r))))};
// 家具靠近牆就自動貼上去、背對牆；自己轉過方向之後就不再幫忙轉
const DR=[[0,1],[1,0],[0,-1],[-1,0]];
function hug(b,x,z){const d=O.furSpec(b.ft);if(d.flat&&!d.yo)return[x,z,b.r];let w=-1,wd=1e9;for(let i=0;i<4;i++){const q=Gd.los(x,z,DR[i][0],DR[i][1],1.7,1)-(b.man?O.size(d,b.r)[i%2?0:1]:d.s[1]/2);if(q<wd&&(!b.man||i==(b.r+2)%4)){wd=q;w=i}}if(w<0||wd>.75)return[x,z,b.r];const r=b.man?b.r:(w+2)%4,[ux,uz]=DR[w];let n=0,ox=x,oz=z,hit=false;/* 一點一點往牆推，推到放不下為止 */let ok=O.okPlace('fur',x,z,r,b.ft);for(let k=0;k<(ok?26:22);k++){const s=ok?.04:-.05,nx=ox+ux*s,nz=oz+uz*s,o=O.okPlace('fur',nx,nz,r,b.ft);if(ok&&!o)break;ox=nx;oz=nz;if(!ok&&o){hit=true;break}}return ok||hit?[Math.round(ox*100)/100,Math.round(oz*100)/100,r]:[x,z,r]}
let fpm=null,rgh=null;
// 改建：整間房間的外框。指到哪裡就自動貼到最近、放得下的位置
function rghost(b,d){if(gh){gh.removeFromParent();fpm?.removeFromParent();gh=null;ghT=null}if(!rgh||rgh.parent!==X.scene){rgh=new T.Group();const g=new T.BoxGeometry(1,1,1),m=new T.Mesh(g,gm[0]),l=new T.LineSegments(new T.EdgesGeometry(g),new T.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.75,fog:false}));rgh.add(m,l);rgh.m=m;rgh.l=l;X.scene.add(rgh)}
 let x,z;const P=G.P,R=Rb.RC_-1;if(b.fx!=null){x=b.fx;z=b.fz}else if(X.tp){const q=ground(X.W/2,X.H/2,.05);let a=q?q.x-P.x:-Math.sin(X.az)*20,c=q?q.z-P.z:-Math.cos(X.az)*20;const e=Math.hypot(a,c),m=Math.min(R,G.un?6.5:9);if(e>m){a*=m/e;c*=m/e}x=P.x+a;z=P.z+c}else if(I.mouse&&!ui.touch){const q=ground(I.sx,I.sy,.05);x=q?q.x:P.x;z=q?q.z:P.z}else{x=P.x+Math.sin(P.ry)*4;z=P.z+Math.cos(P.ry)*4}
 b.px_=x;b.pz_=z;const sk=Math.round(x*2)+','+Math.round(z*2)+','+b.r+','+(G.tick>>4);if(sk!==b.sk){b.sk=sk;const q=b.aim=Rb.aim(b),r=q.r;b.x=(r[0]+r[2])/2;b.z=(r[1]+r[3])/2+(q.un?Rb.UZ_:0);b.far=!q.why&&Math.hypot(b.x-P.x,b.z-P.z)>Rb.RC_;b.ok=!q.why&&!b.far;ui.bnote(q.why||(b.far?'再走近一點':''))}
 const r=b.aim.r,h=d.room?2.45:2.3;rgh.visible=true;rgh.position.set(b.x,h/2+.04,b.z);rgh.scale.set(r[2]-r[0]-.04,h,r[3]-r[1]-.04);rgh.m.material=gm[b.ok?0:b.far?2:1];rgh.l.material.color.set(b.ok?0xbfffb0:b.far?0xffe08a:0xff9a86)}
function ghost(){const b=G.build;if(rgh&&!(b&&BUILD[b.t]?.k=='改建')){rgh.removeFromParent();rgh=null}if(b&&BUILD[b.t]?.k=='改建')return rghost(b,BUILD[b.t]);if(!b){if(gh){gh.removeFromParent();fpm?.removeFromParent();gh=null;ghT=null}return}const key=b.t+(b.ft||''),d=b.t=='fur'?O.furSpec(b.ft):BUILD[b.t];if(ghT!==key||gh?.parent!==X.scene){gh?.removeFromParent();gh=new T.Mesh(A.geo[d.m],gm[0]);if(d.sc)gh.scale.set(...d.sc);ghT=key;X.scene.add(gh);if(!fpm){const g=new T.PlaneGeometry(1,1);g.rotateX(-Math.PI/2);fpm=new T.Mesh(g,gm[0]);const a=new T.Mesh(new T.CircleGeometry(.13,3,-Math.PI/2-.0),gm[0]);a.rotation.x=-Math.PI/2;a.position.set(0,.002,.5);fpm.add(a);fpm.arrow=a}X.scene.add(fpm);b.sk=null}
 const d_=d;let x,z;const P=G.P;if(b.fx!=null){x=b.fx;z=b.fz}else if(X.tp){const q=ground(X.W/2,X.H/2,.05);let m=O.reach()-.2;let a=q?q.x-P.x:-Math.sin(X.az)*40,c=q?q.z-P.z:-Math.cos(X.az)*40;const d=Math.hypot(a,c)||1;/* 看得到多遠就放多遠，碰到牆就停在牆前面 */if(d>1.2){const l=Gd.los(P.x,P.z,a/d,c/d,Math.min(d,m),1);if(l<Math.min(d,m)-.05)m=Math.max(1.1,l-(b.t=='fur'?.45:Math.max(d_.s[0],d_.s[1])/2+.12))}if(d>m){a*=m/d;c*=m/d}x=P.x+a;z=P.z+c}else if(I.mouse&&!ui.touch){const q=ground(I.sx,I.sy,.05);if(q){x=q.x;z=q.z}else{x=P.x;z=P.z}}else{const k=b.t=='fur'?1.55:big(b)||1.9;x=P.x+Math.sin(P.ry)*k;z=P.z+Math.cos(P.ry)*k}
 const st=b.t=='fur'?20:2;x=Math.round(x*st)/st;z=Math.round(z*st)/st;const sk=x+','+z+','+b.r+','+(G.tick>>3);if(sk!==b.sk){b.sk=sk;if(b.t=='fur')[x,z,b.r]=hug(b,x,z);b.x=x;b.z=z;const far=Math.hypot(b.x-P.x,b.z-P.z)>O.reach();b.ok=!far&&O.okPlace(b.t,b.x,b.z,b.r,b.ft);b.far=far}
 if(b.lx!=null&&Math.hypot(b.x-b.lx,b.z-b.lz)>.45)b.lx=null;gh.visible=fpm.visible=b.lx==null;gh.position.set(b.x,.05+(d_.yo?O.hang(d_,b.x,b.z,b.r):0)+(bldAt(b.x,b.z)?.045:0),b.z);{const w=b.r*Math.PI/2;let d=(w-(b.sr??w))%6.28318;if(d>3.1416)d-=6.28318;if(d<-3.1416)d+=6.28318;b.sr=Math.abs(d)<.02?w:w-d*.68;gh.rotation.y=b.sr}gh.material=gm[b.ok?0:b.far?2:1];const[hw,hd]=O.size(d,b.r);fpm.material=fpm.arrow.material=gh.material;fpm.position.set(b.x,.085,b.z);fpm.rotation.y=b.r*Math.PI/2;fpm.scale.set((b.r%2?hd:hw)*2,1,(b.r%2?hw:hd)*2);fpm.arrow.scale.set(1/fpm.scale.x,1/fpm.scale.z,1);fpm.arrow.position.z=.5+.17/fpm.scale.z}
// 點一下就放那。太遠會自己走過去再放
function putAt(){const b=G.build;if(!b)return;if(BUILD[b.t]?.k=='改建'){/* 手指：先選位置，按「動工」才蓋 */if(ui.touch&&!I.mouse){b.sk=null;return}ghost();return ui.tryPlace()}ghost();if(b.far){const d=Math.hypot(b.x-G.P.x,b.z-G.P.z);if(d>O.reach()+18)return ui.toast('太遠了，走近一點',1);b.go={x:b.x,z:b.z,r:b.r,t:Math.min(9,d*.42+1)};b.fx=b.x;b.fz=b.z;return}ui.tryPlace();if(G.build)G.build.fx=null}
function walkTo(dt){const b=G.build,q=b?.go;if(!q)return;if(Math.hypot(I.mx,I.mz)>.2){b.go=null;b.fx=null;return}q.t-=dt;const P=G.P,dx=q.x-P.x,dz=q.z-P.z,d=Math.hypot(dx,dz);if(d<O.reach()-1.4){b.go=null;b.sk=null;b.fx=q.x;b.fz=q.z;ghost();ui.tryPlace();if(G.build)G.build.fx=null;return}if(q.t<0||P.busy){b.go=null;b.fx=null;return ui.toast('走不過去，換個位置',1)}const c=Math.cos(X.az),s=Math.sin(X.az),u=dx/d,v=dz/d;I.mx=(u*c-v*s)*.9;I.mz=(u*s+v*c)*.9}

// ---- 鍵盤滑鼠
// 有望遠鏡，鏡頭可以拉得更遠
const zMax=()=>G.S?.inv.binoc>0?2.6:1.9;
const K={};const off=()=>G.title||G.paused;
// 按住 Alt：游標出現，可以點按鈕、小地圖；放開就回到轉視角。左右兩個 Alt 都可以
const phA=e=>e.code=='AltLeft'||e.code=='AltRight',isAlt=e=>!typing(e)&&Ks.map(e.code,G.drv)=='AltLeft';addEventListener('keydown',e=>{if(phA(e))/* 不然瀏覽器或視窗會跳去選單 */e.preventDefault();if(!isAlt(e))return;e.preventDefault();if(X.tp&&!off()&&!alt){alt=true;I.fire=I.ads=false;hidC(false)}},true);addEventListener('keyup',e=>{if(phA(e))e.preventDefault();if(isAlt(e)||phA(e))alt=false},true);addEventListener('blur',()=>{alt=false});
const typing=e=>/INPUT|TEXTAREA/.test(e.target.tagName||'')&&e.target.type!='range';
// 實體按鍵先換成動作（按鍵可以自訂），Dn 記住按下去的時候是哪個動作，放開時才對得上
const Dn={},ctrlB=()=>Object.values(G.M.kb||{}).some(v=>/^Control/.test(v));
addEventListener('keydown',e=>{if(typing(e)){if(e.code=='Escape')ui.close();return}if(e.repeat){if(Dn[e.code]&&!off())e.preventDefault();return}self.__kb=1;const c=e.code=='Escape'||/^Digit[1-9]$/.test(e.code)?e.code:Ks.map(e.code,G.drv);if(e.code=='Tab'||e.code=='Space'||c&&!off()&&(!e.ctrlKey&&!e.metaKey||ctrlB()))e.preventDefault();if(!c)return;Dn[e.code]=c;K[c]=1;unlock();press(c)});
addEventListener('keyup',e=>{const c=Dn[e.code];if(!c)return;delete Dn[e.code];release(c)});
addEventListener('blur',()=>{for(const k in K)K[k]=0;for(const k in Dn)delete Dn[k];I.fire=I.ads=false;I.mx=I.mz=0});
// 把 Ctrl 設成按鍵的人，在網頁上按到 Ctrl+W 會關掉分頁，先問一下
addEventListener('beforeunload',e=>{if(!self.qyApp&&!G.title&&ctrlB())e.preventDefault()});
const fireDn=()=>{if(off())return;if(ui.moreOpen())ui.hideMore();if(Fi.on())Fi.press(true);else if(G.build)putAt();else I.fire=true},aimDn=x=>{rot=x;rd=0;I.ads=true};
function release(c){K[c]=0;if(c=='Space'||c=='KeyE'||c=='Mouse0')Fi.press(false);if(c=='KeyU')Vo.up();if(c=='Mouse2'){/* 擺家具時點一下瞄準鍵也能轉 */if(rot!=null&&rd<(X.tp?14:5)&&G.build&&!off())ui.turnB();rot=null;I.ads=false}if(c=='Mouse0')I.fire=false}
function press(c){const P=G.P;if(c=='Escape'){/* 一次只退一層：先關眼前的介面，什麼都沒開才跳設定 */const had_=Mn.on()||Fi.on()||ui.menuUp()||!!G.build||!$('#panel').hidden;if(had_)escT=performance.now();if(Mn.on())return Mn.close();if(Fi.on()&&$('#panel').hidden)return Fi.stop();if(ui.menuUp())ui.menuOff();else if(G.build&&!G.carry)ui.endBuild();else if(!$('#panel').hidden)ui.close();else if(!G.title)ui.open('gear');return}if(c=='KeyU')return Vo.down();if(off()){if(/^Digit[1-8]$/.test(c)&&ui.hovKey(+c[5]-1))return;if(['Tab','KeyM','KeyB','KeyK','KeyE','KeyI'].includes(c)&&!G.title)ui.close();return}
 if(c=='Mouse0')return fireDn();if(c=='Mouse2')return aimDn(I.sx||0);if(G.sleep&&(c=='KeyE'||c=='Space'))return g.getUp();
 if(Fi.on()){if(c=='Space'||c=='KeyE')return Fi.press(true);if(c=='KeyQ')return Fi.swapBait();if(c=='KeyF'||c=='KeyX')return Fi.stop()}
 if(c=='KeyY')return ui.talk();if(c=='KeyN'&&Ct.now())return ui.hearCast();if(/^Digit/.test(c)&&ui.talkKey(+c[5]-1))return;
 if(G.drv){({KeyE:()=>Bo.on()?g.act():C.exit(),KeyF:()=>Bo.on()?ui.more():C.exit(),KeyV:()=>C.horn(),KeyL:()=>ui.lightsT(),KeyX:()=>acts.hotwire(),KeyT:()=>acts.trunk(),KeyM:()=>ui.open('map'),Tab:()=>ui.open('bag'),KeyK:()=>ui.open('health'),KeyJ:()=>ui.open('log')}[c]||(()=>{}))();return}
 if(ui.moreOpen()&&/^Digit/.test(c))return ui.moreKey(+c[5]-1);
 ({KeyR:()=>G.build?ui.turnB():P.reload(),Space:()=>P.roll(),KeyX:()=>P.shove(),KeyC:()=>ui.crouch(),KeyE:()=>G.build?ui.tryPlace():g.act(),KeyF:()=>ui.more(),KeyG:()=>ui.doThrow(),KeyH:()=>g.quickHeal(),KeyB:()=>ui.mb.build.click(),KeyM:()=>ui.mb.map.click(),Tab:()=>ui.mb.bag.click(),KeyK:()=>ui.mb.body.click(),KeyJ:()=>ui.mb.log.click(),KeyI:()=>ui.mb.ware.click(),KeyT:()=>ui.cycle(),KeyL:()=>ui.lightsT(),KeyV:()=>ui.camT(),KeyZ:()=>Dg.quick(),KeyP:()=>ui.readNews(),KeyN:()=>ui.hearCast(),KeyQ:()=>G.build?ui.turnB(-1):Hb.nextW(1)}[c]||(()=>{if(/^Digit/.test(c)){const i=+c[5]-1;if(i<Hb.N)Hb.select(i)}}))()}
const cv=$('#gl');cv.addEventListener('contextmenu',e=>e.preventDefault());let rot=null,rd=0;
// ---- 第三人稱：把滑鼠鎖在畫面裡，移動滑鼠就是轉視角
let escT=-1e9,escD=false;addEventListener('keydown',e=>{if(e.code=='Escape')escD=true},true);addEventListener('keyup',e=>{if(e.code=='Escape'){escD=false;if(performance.now()-escT<1500)escT=performance.now()}},true);addEventListener('blur',()=>{escD=false});
let lk=false,lA=0,nolk=false,had=false,bye=false,alt=false,tries=0,lT=0,lF=0,wl=false;/* 只有真的在用滑鼠轉視角時才把游標藏起來 */let hc=false;const hidC=v=>{if(v!==hc){hc=v;document.body.classList.toggle('hidc',v)}};const live=()=>X.tp&&!off()&&!G.over&&!alt&&!ui.menuUp()&&(I.mouse||!ui.touch);
const turn=(a,b)=>{if(Math.abs(a)>600||Math.abs(b)>600)return;const k=.0016*Cam.sens();Cam.look(a*k,b*k*(G.M.iy?-1:1))};
async function lock(click){if(lk||nolk||!cv.requestPointerLock)return;lT=performance.now();const f=e=>{const m=String(e?.message||'');if(/sandbox/i.test(m)||click&&!had&&++lF>1)nolk=true};try{await cv.requestPointerLock({unadjustedMovement:true})}catch(e){if(e?.name=='NotSupportedError')try{await cv.requestPointerLock()}catch(q){f(q)}else f(e)}}
function unlock_(){if(lk){bye=true;document.exitPointerLock()}}
document.addEventListener('pointerlockchange',()=>{lk=document.pointerLockElement===cv;if(lk){had=true;lF=0;lA=performance.now();if(!live())unlock_()}else{I.fire=I.ads=false;const w=live()&&!bye,t=performance.now();bye=false;/* 瀏覽器自己收走滑鼠＝按了 Esc。剛用 Esc 關掉介面的那一下不算；其他時候照 Esc 的規則一層一層退 */if(w&&t-escT>500&&!escD)press('Escape');/* 釣魚、擺東西時按 Esc，退出後還是在玩，要重新試著鎖回滑鼠 */if(w){tries=0;lT=t+300}}});
addEventListener('mousemove',e=>{if(lk&&live()&&performance.now()-lA>70){rd+=Math.abs(e.movementX)+Math.abs(e.movementY);turn(e.movementX,e.movementY)}});
const hint=$('#lkh');function lkTick(dt){const w=live();hidC(w&&I.mouse&&(lk||nolk));if(w!==wl){wl=w;tries=0;lT=0}if(!w)unlock_();else if(!lk&&!nolk&&I.mouse&&tries<3&&/* Esc 還按著就鎖滑鼠，會馬上又被收走 */!escD&&performance.now()-escT>220&&performance.now()-lT>650){tries++;lock()}const h=!(w&&!lk&&!nolk&&I.mouse&&tries>1);if(hint.hidden!==h)hint.hidden=h;
 /* 有些網頁框架不准鎖滑鼠：改成移動就轉，碰到邊邊會繼續轉 */if(w&&nolk&&I.mouse){const x=I.sx/innerWidth,y=I.sy/innerHeight,s=dt*2.6*(G.M.ms||1),q=(v,a)=>v<a?v/a-1:v>1-a?1-(1-v)/a:0;const a=q(x,.09),b=q(y,.07);if(a||b)Cam.look(a*s,b*s*.5)}}
addEventListener('pointermove',e=>{if(e.pointerType!='mouse')return;I.mouse=true;if(X.tp){if(!lk&&nolk&&live()){const a=e.clientX-I.sx,b=e.clientY-I.sy;rd+=Math.abs(a)+Math.abs(b);turn(a*1.3,b*1.3)}I.sx=e.clientX;I.sy=e.clientY;return}I.sx=e.clientX;I.sy=e.clientY;if(rot!=null){rd+=Math.abs(e.clientX-rot);X.az-=(e.clientX-rot)*.006;rot=e.clientX}});
// 滑鼠用 mousedown：按住右鍵時再按左鍵，pointerdown 不會再來一次
let tcT=-1e9;addEventListener('pointerdown',e=>{if(e.pointerType!='mouse')tcT=performance.now()},true);const fake=()=>performance.now()-tcT<900;
cv.addEventListener('mousedown',e=>{unlock();if(fake()||X.tp&&alt)return;/* 點旁邊的空地：把選單收起來，回到轉視角 */if(X.tp&&!off()&&ui.menuUp()){ui.menuOff();if(!lk&&!nolk)lock(1);return}if(X.tp&&!off()&&!lk&&!nolk){lock(1);if(!nolk)return}const c=Ks.mouse(e.button,G.drv);if(!c)return;if(e.button==1)e.preventDefault();Dn['Mouse'+e.button]=c;if(c=='Mouse2')aimDn(e.clientX);else if(c=='Mouse0')fireDn();else{K[c]=1;press(c)}});addEventListener('mouseup',e=>{if(fake())return;const k='Mouse'+e.button,c=Dn[k];delete Dn[k];if(c)release(c);else if(e.button==0){I.fire=false;I.ads=false;rot=null}});for(const n of['mousedown','mouseup'])addEventListener(n,e=>{if(e.button>2)e.preventDefault()});
// 滾輪：平常切換物品欄；擺東西時轉方向；按住 Alt（或在設定裡改）是拉遠拉近。觸控板一次滑動會送很多下，要隔一點時間
let whT=0,whA=0;addEventListener('wheel',e=>{if(off())return;const s=Math.sign(e.deltaY);if(!s)return;const zm=()=>{X.zoom=Math.min(zMax(),Math.max(.6,X.zoom*(1+s*.08)))};if(e.altKey||alt||G.M.wz||G.drv||G.ride)return zm();const n=performance.now();if(n-whT>220)whA=0;whA+=Math.abs(e.deltaY)*(e.deltaMode==1?33:e.deltaMode==2?300:1);if(whA<28&&n-whT<220){whT=n;return}if(n-whT<45)return;whT=n;whA=0;if(G.build)return ui.turnB(s);if(Fi.on())return;Hb.cycle(s)},{passive:true});
// ---- 觸控：左半邊搖桿、右半邊轉鏡頭、雙指縮放
const st=$('#stick'),kn=st.firstElementChild;let js=null;const tp=new Map();let pin=0;
// 按下去的時候量一次中心就好；往外推到底會跑
let jc=[0,0,52];const joy=(x,y)=>{const R=jc[2];let dx=(x-jc[0])/R,dz=(y-jc[1])/R;const l=Math.hypot(dx,dz);if(l>1){dx/=l;dz/=l}I.mx=l<.14?0:dx;I.mz=l<.14?0:dz;const pr=!G.drv&&l>(I.pr?1.25:1.55);if(pr!==!!I.pr){I.pr=pr;st.classList.toggle('run',pr)}kn.style.transform=`translate(${dx*R*.8}px,${dz*R*.8}px)`};
const jend=()=>{js=null;I.pr=false;st.classList.remove('run','go');I.mx=I.mz=0;kn.style.transform='';st.style.left=st.style.bottom=st.style.top=''};
function tdown(e){if(e.pointerType=='mouse')return;I.mouse=false;unlock();if(off())return;if(ui.moreOpen())ui.hideMore();const x=e.clientX,y=e.clientY;if(js==null&&x<innerWidth*.46&&y>innerHeight*.42){js=e.pointerId;const r=st.getBoundingClientRect();if(Math.hypot(x-r.left-r.width/2,y-r.top-r.height/2)>70){st.style.left=(x-r.width/2)+'px';st.style.bottom='auto';st.style.top=(y-r.height/2)+'px'}{const q=st.getBoundingClientRect();jc=[q.left+q.width/2,q.top+q.height/2,q.width*.394]}st.classList.add('go');joy(x,y);return}if(G.build&&!tp.size&&!bp){bp={id:e.pointerId,x,y};if(!X.tp)finger(x,y);return}if(bp){tp.set(bp.id,[bp.x,bp.y]);bp=null;if(G.build)G.build.fx=null}tp.set(e.pointerId,[x,y])}
// 擺放時：手指點哪裡就放哪裡，按住可以拖著看位置
let bp=null;function finger(x,y){const b=G.build,q=b&&ground(x,y,.05);if(q){b.go=null;b.fx=q.x;b.fz=q.z}}
cv.addEventListener('pointerdown',tdown);st.addEventListener('pointerdown',tdown);
addEventListener('pointermove',e=>{if(e.pointerId===js)return joy(e.clientX,e.clientY);if(bp&&e.pointerId===bp.id){if(X.tp){/* 第三人稱：拖著是轉視角，點一下才放 */const a=e.clientX-bp.x,b=e.clientY-bp.y;if(!bp.l&&Math.hypot(a,b)<9)return;bp.l=1;Cam.look(a*.0062*(G.M.ts||1),b*.0046*(G.M.ts||1)*(G.M.iy?-1:1));bp.x=e.clientX;bp.y=e.clientY;return}bp.x=e.clientX;bp.y=e.clientY;return finger(bp.x,bp.y)}if(fp&&e.pointerId===fp.id){const dx=e.clientX-fp.x,dy=e.clientY-fp.y;if(X.tp){Cam.look(dx*.0046*(G.M.ts||1),dy*.0036*(G.M.ts||1)*(G.M.iy?-1:1));fp.x=e.clientX;fp.y=e.clientY;return}if(Math.hypot(dx,dy)>22){I.aim=true;const l=Math.hypot(dx,dy);I.ax=dx/l;I.az=dy/l}return}const t=tp.get(e.pointerId);if(!t)return;if(tp.size>=2){t[0]=e.clientX;t[1]=e.clientY;const[a,b]=[...tp.values()];const d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pin)X.zoom=Math.min(zMax(),Math.max(.6,X.zoom*pin/d));pin=d}else{if(X.tp)Cam.look((e.clientX-t[0])*.0062*(G.M.ts||1),(e.clientY-t[1])*.0046*(G.M.ts||1)*(G.M.iy?-1:1));else X.az-=(e.clientX-t[0])*.007;t[0]=e.clientX;t[1]=e.clientY}});
const tup=e=>{if(e.pointerId===js)jend();if(bp&&e.pointerId===bp.id){const q=bp;bp=null;if(X.tp&&!q.l&&G.build)finger(q.x,q.y);if(G.build&&e.type=='pointerup'&&!off()&&!(X.tp&&q.l))putAt();else if(G.build)G.build.fx=null}if(fp&&e.pointerId===fp.id){fp=null;I.fire=I.aim=false;ui.pb.fire.classList.remove('dn')}tp.delete(e.pointerId);if(tp.size<2)pin=0};addEventListener('pointerup',tup);addEventListener('pointercancel',tup);
let fp=null;ui.pb.fire.addEventListener('pointerdown',e=>{e.preventDefault();if(e.pointerType!='mouse')I.mouse=false;fp={id:e.pointerId,x:e.clientX,y:e.clientY};I.fire=true;ui.pb.fire.classList.add('dn')});
document.addEventListener('gesturestart',e=>e.preventDefault());document.addEventListener('dblclick',e=>e.preventDefault());
for(const e of['touchend','click'])addEventListener(e,unlock,{passive:true});let rz=0;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{const w=F.want;F.want=()=>{w?.();resize()};F.probe()},120)});document.addEventListener('visibilitychange',()=>{if(!document.hidden)F.probe();if(document.hidden){I.fire=false;if(G.net){if(G.auth&&!G.title)g.save();return}if(!G.title&&!G.over){if(!G.paused&&!g.nearDanger(14)&&!G.carry)g.save();if(!G.paused&&!G.carry)ui.open('gear')}}});

export function step(dt){Cam.sync();if(self.__g)lkTick(dt);if(G.title){az+=dt*.045;U.time.value+=dt;X.az=Math.sin(az)*.5+.25;const zs=X.zoom;X.tilt=.2;X.zoom=X.H>X.W?2.1:1.95;const h=TN.home,sc=Sn.get('s'),sk_=Sn.sky(),rn=sk_.rain||0;const p=sc?{x:spT.x+(X.H>X.W?0:-3),z:spT.z+2}:{x:h.cx+(X.H>X.W?4:-1),z:h.z1+(X.H>X.W?8:5)};const nt=sky(sk_.m,{indoor:0,red:sk_.red||0,rain:rn,fog:sk_.fog||0});G.P.k.mixer.update(dt);C.carsTick(dt);CUT.on.value=0;for(const e of ST.bl.values())e.roof.visible=true;if(X.tp){if(sc)Sn.cam(az*1.6,spT);else Cam.title(az*1.6);Far.tick(G.P,false)}else camera(dt,p,{x:0,z:0},true);lamps([...ST.lamps,...h.lights],p,.95);fxTick(dt,p,rn);Mood.tick(dt,{G,ST,TN,Gd,bldAt,sfx:()=>{},p,nt,rain:rn,ind:null,car:true,hour:sk_.m/60,power:true,live:false});render();ui.overlay();CUT.on.value=1;X.zoom=zs;return}
 {const k=(a,b)=>(K[a]||K[b]?1:0);const mx=k('KeyD')-k('KeyA'),mz=k('KeyS')-k('KeyW');if(js==null){const l=Math.hypot(mx,mz)||1;I.mx=mx/l*.9;I.mz=mz/l*.9;I.kx=mx;I.kz=mz;if(mx||mz)I.touchDrive=false}else I.touchDrive=true;I.run=!!K.ShiftLeft||!!I.runT||!!I.pr;if(G.drv&&js==null)I.brake=!!K.Space||ui.pb.brk.classList.contains('dn')}
 if(X.tp)I.aimP=Cam.aim();else if(I.mouse)I.aimP=ground(I.sx,I.sy,.9);walkTo(dt);ghost();{const mg=Cm.gun();if(G.build||(G.drv||G.ride)&&!mg||G.hold)I.fire=false;I.gun=!!mg&&I.fire}if(G.net&&G.paused){I.mx=I.mz=I.kx=I.kz=0;I.fire=I.brake=false}g.update(dt)}
requestAnimationFrame(frame);
// 多人時切到別的分頁，瀏覽器會停掉畫面更新，房主一停大家都不能動。用背景計時器繼續算，只是不畫
let bg=null;const bgStop=()=>{bg?.terminate();bg=null};
document.addEventListener('visibilitychange',()=>{if(!document.hidden||!G.net||G.title)return bgStop();if(bg)return;try{const u=URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),50)'],{type:'text/javascript'}));bg=new Worker(u);URL.revokeObjectURL(u)}catch(e){return}last=performance.now();for(const k in K)K[k]=0;I.mx=I.mz=I.kx=I.kz=0;bg.onmessage=()=>{if(!document.hidden||!G.net||G.title)return bgStop();const t=performance.now(),ms=Math.min(400,t-last);last=t;self.__nr=1;try{for(let d=ms;d>0;d-=50)step(Math.min(50,d)/1000)}finally{self.__nr=0}}});
self.__g={Cam,Ar,Bm,Rd,Wi,Td,Ci,Mk,Mn,Hy,Cu,Nw,Rv,Sw,Dg,Ct,Rt,Sh,Du,Fm,Fk,Lv,Ck,Ev,Wh,Wt,Farm,Fi,Hs,Sr,Gu,Df,Pm,F,G,g,ui,X,step,I,O,C,L,ST,TN,Gd,T,A,acts,co,Cl,Vo,Hd,Hq};
// 給手機 App 的返回鍵用：能關的先關，遊戲中開設定，標題畫面才真的離開
self.__back=()=>{if(Fi.on()&&$('#panel').hidden){Fi.stop();return true}if(ui.moreOpen()){ui.hideMore();return true}if(G.build&&!G.carry){ui.endBuild();return true}if(!$('#panel').hidden){const a=$('#panel [data-a="close"]');if(a){ui.close();return true}return true}if(G.title)return false;if(!G.over&&!G.sleep&&!G.carry)ui.open('gear');return true};
self.__save=()=>{if(G.title||G.over||!G.S||G.carry||g.nearDanger(14)&&G.S.phase!='prep')return false;g.save();Cl.flush();return true};
