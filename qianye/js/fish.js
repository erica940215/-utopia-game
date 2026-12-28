// 釣魚：拋竿、等魚、提竿、拉線。每個水域的魚不一樣，早晚、下雨也不一樣
import {A,T,prop} from './assets.js';
import {X,fx} from './gfx.js';
import {G,rn,pick,lvl,gain,clamp,angd,shm} from './actors.js';
import {ITEMS,FNEW} from './data.js';
import * as O from './ops.js';
import * as g from './game.js';
import * as Wt from './water.js';
import * as Ev from './events.js';
import * as Farm from './farm.js';
import * as Ck from './cook.js';
import * as Sw from './sewer.js';
import * as Ks from './keys.js';
import {sfx} from './sfx.js';
const $=s=>document.querySelector(s),say=(t,b)=>G.say(t,b);
// p 力氣 0～1；kg 重量範圍；lake/wood/park/farm/town 各水域的多寡；t 什麼時候比較多（d 清晨黃昏、n 晚上、r 下雨）
export const FI={f_cru:{p:.12,kg:[.15,.7],lake:3,wood:3,park:5,farm:6,town:5},f_til:{p:.25,kg:[.3,1.4],lake:2,park:5,farm:4,town:6},f_car:{p:.45,kg:[.8,4.5],lake:3,park:3,farm:4,town:3},f_bas:{p:.55,kg:[.5,3.2],lake:5,wood:2,town:1,t:'d'},f_tro:{p:.42,kg:[.3,1.8],lake:1,wood:7,t:'d'},f_cat:{p:.6,kg:[.7,5],lake:2,wood:2,farm:4,town:2,t:'n'},f_eel:{p:.5,kg:[.3,1.3],lake:1,wood:3,farm:2,town:1,t:'nr'},f_koi:{p:.35,kg:[.6,3],park:1.6},f_big:{p:.95,kg:[8,26],lake:.55,t:'d'},
 // 2.7。sewer 下水道；t 有 N 的只有晚上才有
 f_shr:{p:.05,kg:[.01,.05],lake:1.5,wood:3,farm:2,town:1,park:1},f_lch:{p:.1,kg:[.04,.16],wood:2,farm:5,town:3,park:1},f_ayu:{p:.3,kg:[.08,.32],wood:5,t:'d'},f_crb:{p:.3,kg:[.1,.36],lake:2,wood:2.5,t:'n'},f_snk:{p:.66,kg:[.8,3.6],lake:1.6,wood:1,farm:2,town:1,t:'nr'},f_gra:{p:.74,kg:[2,11],lake:2.2,farm:2.5,town:1},f_tur:{p:.55,kg:[.6,3.2],farm:1.2,town:1.2,park:.8,lake:.8},f_gld:{p:.05,kg:[.02,.09],park:2.2},f_moo:{p:.62,kg:[.3,1.3],wood:1.3,lake:.45,t:'N'},f_stu:{p:1,kg:[18,72],lake:.24,t:'n'},f_bln:{p:.22,kg:[.08,.45],sewer:6},f_mut:{p:.72,kg:[.5,4.4],sewer:2.4},
 // 4.2 霧港的海
 f_mac:{p:.4,kg:[.3,1.2],sea:6,t:'d'},f_squ:{p:.15,kg:[.1,.5],sea:4,t:'n'},f_grp:{p:.72,kg:[1.2,9],sea:2.6},f_tun:{p:1,kg:[40,190],sea:.36,t:'d'}};FI.f_crb.sea=2;FI.f_shr.sea=1.6;
for(const k in FNEW)FI[k]=FNEW[k].f;FI.f_eel.sewer=2.2;FI.f_cat.sewer=1.6;FI.f_lch.sewer=1.5;
const BAIT={worm:[1.25,'蚯蚓'],lure:[1.05,'假餌'],corn:[.9,'玉米'],bread:[.8,'吐司'],none:[.4,'空鉤']};
const HUNT=new Set(['f_mac','f_grp','f_tun','f_bas','f_tro','f_big','f_cat','f_snk','f_stu','f_mut','f_moo',...Object.keys(FNEW).filter(k=>FNEW[k].hu)]); // 吃假餌的掠食魚
let F=null,view=null,MV=new Map(),bait=null,held=false,back=null;
// 鏡頭往浮標那邊讓；直式手機畫面窄，改成把水面轉到上方
export const look=()=>F?[Math.sin(F.a)*2.6,Math.cos(F.a)*2.6]:null;
export const on=()=>!!F;
const has=k=>k=='none'||G.S.inv[k]>0;
const best=()=>['worm','lure'].find(has)||'none';
const hour=()=>g.now()/60;
// 今天在這個水域釣掉幾條，釣多了就比較不上鉤
const FK=l=>'fsh'+l.id,taken=l=>{const v=G.S.flags[FK(l)]||0;return Math.floor(v/100)==G.S.day?v%100:0},CAPN={sea:16,lake:12,wood:9,park:6,farm:7,town:6,sewer:7};
// 下水道的水道也能釣
const wet=(x,z)=>Sw.isU(z)?Sw.cell(x,Sw.fz(z))===2:Wt.wet(x,z);
const UL={id:'u',k:'sewer',n:'下水道的水'};
const shoreU=(x,z,ry)=>{let b=null,bs=0;for(let i=0;i<16;i++){const a=i*Math.PI/8;let n=0;for(const r of[1.5,2.2,2.9,3.6,4.3]){if(!wet(x+Math.sin(a)*r,z+Math.cos(a)*r)){if(n)break;continue}n++}if(n<3)continue;const s=n+(3.2-Math.abs(angd(ry,a)))*.8;if(s>bs){bs=s;b=a}}return b==null?null:{l:UL,a:b}};
const shoreA=(x,z,ry)=>Sw.isU(z)?shoreU(x,z,ry):Wt.shore(x,z,ry);
const stock=l=>clamp(1-taken(l)/CAPN[l.k],.14,1);
function odds(l){const h=hour(),d=h>4.5&&h<8||h>16.5&&h<20,n=h>=20||h<=4.5,b=F?.bait||'none',o=[];for(const k in FI){const f=FI[k];let w=f[l.k]||0;if(!w)continue;if(f.t=='N'){if(!n)continue}else if(f.t){const ok=f.t.includes('d')&&d||f.t.includes('n')&&n||f.t.includes('r')&&G.S.rain;w*=ok?2.1:.55}if(b=='lure')w*=HUNT.has(k)?2:.35;if(b=='corn'||b=='bread')w*=HUNT.has(k)?.25:1.3;if(k=='f_big'||k=='f_stu'||k=='f_moo'||k=='f_tun')w*=1+lvl('fish')*.16;o.push([k,w])}return o}
const draw=o=>{let r=Math.random()*o.reduce((s,e)=>s+e[1],0);for(const e of o){r-=e[1];if(r<=0)return e[0]}return o[0][0]};
const waitT=l=>{const h=hour(),k=(h>4.5&&h<8||h>16.5&&h<20?1.4:h>11&&h<14?.8:1)*(G.S.rain?1.2:1)*(1+.07*lvl('fish'))*BAIT[F.bait][0]*stock(l)/shm('bite');return clamp(rn(7,15)/k,3,40)};

// ---- 畫面上的竿、線、浮標。自己和隊友共用
class View{constructor(ch){this.ch=ch;this.rod=prop('rod4');this.bob=prop('bobber');const n=this.n=14,g_=new T.BufferGeometry();g_.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));this.line=new T.Line(g_,new T.LineBasicMaterial({color:0xe8ece6,transparent:true,opacity:.6}));this.line.frustumCulled=false;X.scene.add(this.rod,this.bob,this.line);this.pt=.7;this.q=new T.Quaternion()}
 update(dt,ry,bx,by,bz,pt,sh=0,sag=.5){const h=V1;this.ch.B.HandR.getWorldPosition(h);this.pt+=(pt-this.pt)*Math.min(1,dt*7);const p=this.pt+rn(-sh,sh),d=V2.set(Math.sin(ry)*Math.cos(p),Math.sin(p),Math.cos(ry)*Math.cos(p));this.q.setFromUnitVectors(UP,d);this.rod.quaternion.copy(this.q);this.rod.position.copy(h).addScaledVector(d,-.42);const tx=h.x+d.x*1.86,ty=h.y+d.y*1.86,tz=h.z+d.z*1.86;this.bob.position.set(bx,by,bz);const a=this.line.geometry.attributes.position;for(let i=0;i<this.n;i++){const u=i/(this.n-1);a.setXYZ(i,tx+(bx-tx)*u,ty+(by+.1-ty)*u-Math.sin(u*Math.PI)*sag,tz+(bz-tz)*u)}a.needsUpdate=true}
 kill(){this.rod.removeFromParent();this.bob.removeFromParent();this.line.removeFromParent();this.line.geometry.dispose()}}
const V1=new T.Vector3(),V2=new T.Vector3(),UP=new T.Vector3(0,1,0);

// ---- 流程：cast 拋 → wait 等 → bite 咬 → reel 拉 → done
const send=s=>{if(G.net&&F)G.ev({e:'fi',s,x:+F.bx.toFixed(1),z:+F.bz.toFixed(1)})};
export function start(l,a){const P=G.P,S=G.S;if(F||P.busy)return;if(!(S.inv.rod>0))return say('要有釣竿',1);if(g.nearDanger(9))return say('殭屍太近了，先處理牠們',1);if(!bait||!has(bait))bait=best();P.ry=a;P.seat(P.x,P.z,a,0,{anim:'Pistol_Idle_Loop',fish:1});back=null;F={l,a,st:'',t:0,k:0,bait,by:Wt.WL,az:X.az,port:!X.tp&&X.H>X.W};view=new View(P.k);cast();ui()}
function cast(){const P=G.P;if(!has(bait))bait=best();F.bait=bait;let q=2.4;for(let r=2.6;r<7.4;r+=.3)if(wet(P.x+Math.sin(F.a)*r,P.z+Math.cos(F.a)*r))q=r;else if(q>2.6)break;q=Math.max(2.2,q-rn(.3,1.6));const a=F.a+rn(-.07,.07);F.tx=P.x+Math.sin(a)*q;F.tz=P.z+Math.cos(a)*q;if(!wet(F.tx,F.tz)){F.tx=P.x+Math.sin(F.a)*q;F.tz=P.z+Math.cos(F.a)*q}F.bx=P.x;F.bz=P.z;F.by=1.6;F.st='cast';F.t=.85;F.res=null;sfx('swing1',.45,1.25);P.once('OverhandThrow',.8);send(1);setTimeout(()=>send(1),900)}
export function stop(q){if(!F)return;if(G.net)G.ev({e:'fi',s:0});if(F.port)back={az:F.az,t:1};if(F.fish)F.fish.removeFromParent();F=null;view?.kill();view=null;held=false;if(G.P.sit?.fish)G.P.stand();ui();if(!q)sfx('pack',.4)}
// 按下／放開主要按鈕
export function press(v){if(!F)return;if(!v){held=false;return}if(F.st=='wait'){sfx('swing2',.35,1.3);if(Math.random()<.35)spend();F.st='done';F.res=['太早提竿了','浮標整個沉下去再拉'];ui();return}if(F.st=='bite')return hook();if(F.st=='done'){cast();ui();return}held=true}
export function swapBait(){if(!F)return;const L=Object.keys(BAIT).filter(has);bait=L[(L.indexOf(bait)+1)%L.length];sfx('click',.5);if(F.st=='wait'||F.st=='done'){F.bait=bait;if(F.st=='wait')F.t=Math.max(F.t,waitT(F.l)*.6)}ui()}
const spend=()=>{if(F.bait!='none'&&F.bait!='lure'&&!(lvl('fish')>=3&&Math.random()<.4)){O.take(F.bait);if(!has(F.bait))bait=null}G.ui.hud()};
function hook(){const o=odds(F.l);const lv=lvl('fish'),r=Math.random();F.junk=null;if(r<.03&&!F.nob)F.junk='note';else if(r<.055+.004*lv)F.junk='box';else if(lv<6&&r<.15-.008*lv)F.junk=pick(['empty','cloth','metal','empty']);F.id=draw(o);const f=FI[F.id];const u=Math.random()**1.7;F.kg=f.kg[0]+(f.kg[1]-f.kg[0])*u;F.p=F.junk?F.junk=='box'?.4:.06:clamp(f.p*(.75+.5*u),.05,1);F.st='reel';F.hi=0;F.d=F.junk?.45:.62+F.p*.38;F.ten=.3;F.sg=0;F.st2=rn(.7,1.5);F.slk=0;F.hot=0;F.t=0;held=true;sfx('swing2',.4,1.1);Wt.splash(F.bx,F.bz,.8);sfx('water',.4,1.3,F.bx,F.bz);G.nz(F.bx,F.bz,7,'step');send(3);ui()}
function lose(t,s,brk){spend();if(brk&&F.bait=='lure'&&Math.random()<.6)O.take('lure');F.st='done';F.res=[t,s];sfx('back',.5);gain('fish',2);send(1);ui()}
function land(){const S=G.S,f=FI[F.id];spend();F.st='done';Wt.splash(F.bx,F.bz,1.2);sfx('water',.6,1,F.bx,F.bz);sfx('ok2',.55);const fk=FK(F.l);
 if(F.junk){let t;if(F.junk=='note'){O.give('note');O.give('empty');t=['釣到一個瓶子','裡面塞著一張紙條，到背包打開看']}else if(F.junk=='box'){const it=O.roll(pick(['armory','tools','ward','drawer']),Math.random(),1);delete it.note;for(const k in it)O.give(k,it[k]);t=['釣到一個生鏽的鐵盒',Object.entries(it).map(([k,n])=>`${O.itm(k).n} ×${n}`).join('、')||'裡面是空的']}else{O.give(F.junk);t=['釣到'+ITEMS[F.junk].n,'不是魚，不過還有用']}F.res=t;gain('fish',5)}
 else{/* 魚的品質：大條的、線沒繃過頭的、時段對的比較容易出好貨 */const Q=F.q=Ck.roll(.09+.02*lvl('fish')+.14*(F.kg-f.kg[0])/(f.kg[1]-f.kg[0])+(F.hi>.92?0:.07)+(F.bait=='lure'?.03:0));const two=lvl('fish')>=10&&Math.random()<.25;O.give(Ck.qk(F.id,Q),two?2:1);if(two)say('一竿釣上兩條！');if(Q)sfx('ok2',.6);const big=F.kg>f.kg[0]+(f.kg[1]-f.kg[0])*.62;if(big)O.give('fish',Math.ceil(ITEMS[F.id].fv/2));S.flags[fk]=S.day*100+taken(F.l)+1;const R=G.M.fish||(G.M.fish={}),r=R[F.id]||(R[F.id]=[0,0]);const first=!r[0],rec=F.kg>r[1];r[0]++;r[1]=Math.max(r[1],+F.kg.toFixed(2));g.saveMeta();G.hooks.nw?.('fish',{n:ITEMS[F.id].n,kg:F.kg,r:rec&&!first&&F.kg>1});S.mood=Math.min(100,S.mood+(F.id=='f_big'||F.id=='f_stu'?12:F.id=='f_moo'?8:3+(rec&&!first?3:0)));gain('fish',7+f.p*16);F.res=[`${ITEMS[Ck.qk(F.id,F.q)].n}　${F.kg.toFixed(F.kg<1?2:1)} 公斤`,F.q&&!first?`${F.q>1?'極品':'優質'}！入菜效果更強`:first?'第一次釣到這種魚':rec?'破了自己的紀錄！':big?'很肥，多切出一些魚肉':`這裡今天釣了 ${taken(F.l)} 條`];F.win=1;if(first||rec&&F.kg>3)sfx('win',.4);if(taken(F.l)==CAPN[F.l.k]-2)say('這裡的魚變少了，明天再來，或換個地方')}
 send(1);G.ui.hud();ui()}
export function tick(dt){const P=G.P;for(const[M,m]of MV){if(!M.on||!m.s||M.car){m.v.kill();MV.delete(M)}else{m.t+=dt;const u=Math.min(1,m.t/.85);m.v.update(dt,M.ry,M.x+(m.x-M.x)*u,u<1?1.5*(1-u)+Math.sin(u*3.14)*1.6:Wt.WL+(m.s>=2?-.1:0)+Math.sin(m.t*2)*.012,M.z+(m.z-M.z)*u,m.s==3?1.05:.62,m.s==3?.03:0,m.s==3?.05:.45)}}
 if(back&&!F){X.az+=angd(X.az,back.az)*Math.min(1,dt*6);if((back.t-=dt)<0)back=null}if(F?.port&&F.k<1.8)X.az+=angd(X.az,F.a+Math.PI)*Math.min(1,dt*4);
 if(F&&X.tp&&F.k<1.1){const k=Math.min(1,dt*5);X.az+=angd(X.az,F.a+Math.PI)*k;X.pi+=(.34-X.pi)*k}if(!F)return;if(!P.sit?.fish||P.dead||G.paused&&!G.net){if(!P.sit?.fish||P.dead)stop(1);return}
 if(g.nearDanger(6)&&!F.wr){F.wr=1;say('有殭屍靠近！',1)}else if(F.wr&&!g.nearDanger(9))F.wr=0;
 let by=Wt.WL,pt=.62,sh=0,sag=.45;F.k+=dt;
 if(F.st=='cast'){F.t-=dt;const u=clamp(1-F.t/.85,0,1);F.bx=P.x+(F.tx-P.x)*u;F.bz=P.z+(F.tz-P.z)*u;by=1.7*(1-u)+Math.sin(u*Math.PI)*1.7+Wt.WL*u;pt=u<.35?1.7:.55;if(F.t<=0){F.st='wait';F.t=waitT(F.l);F.nb=rn(1.5,4);Wt.splash(F.bx,F.bz,.6);sfx('water',.25,1.7,F.bx,F.bz);ui()}}
 else if(F.st=='wait'){F.t-=dt;by+=Math.sin(F.k*2.1)*.014;F.nb-=dt;if(F.nb<.35&&F.t>1){by-=.045*Math.sin((.35-F.nb)/.35*Math.PI);if(F.nb<=0){F.nb=rn(1.6,5);Wt.ripple(F.bx,F.bz,.45,.4)}}if(F.t<=0){F.st='bite';F.t=(G.ui.touch?1.35:1.1)+.06*lvl('fish');Wt.splash(F.bx,F.bz,.5);sfx('water',.6,1.25,F.bx,F.bz);sfx('sel',.7);try{navigator.vibrate?.([70,40,70])}catch(e){}send(2);ui()}}
 else if(F.st=='bite'){F.t-=dt;by-=.16+.05*Math.sin(F.k*30);pt=.5;if(Math.random()<dt*8)Wt.ripple(F.bx,F.bz,.6,.5);if(F.t<=0)lose('魚跑掉了',F.bait=='none'||F.bait=='lure'?'浮標沉下去就要馬上拉':'餌也被吃掉了')}
 else if(F.st=='reel')by=reel(dt,by);
 else{by+=Math.sin(F.k*2.1)*.014;pt=1.15;if(F.win){F.win=0;F.fish=prop(ITEMS[F.id].i);X.scene.add(F.fish);F.ft=2.6}}
 if(F&&F.fish){F.ft-=dt;const m=F.fish;m.position.set(P.x+Math.sin(F.a)*.75,1.15+Math.sin(F.k*5)*.03,P.z+Math.cos(F.a)*.75);m.rotation.set(-1.25+Math.sin(F.k*22)*.12*Math.max(0,F.ft-1),F.a+1.2,0,'YXZ');if(F.ft<=0||F.st!='done'){m.removeFromParent();F.fish=null}}
 if(!F)return;if(F.st=='reel'){pt=.75+F.ten*.42;sh=F.sg>0?.03:F.ten>.75?.015:0;sag=.35*(1-F.ten)}F.by=by;view.update(dt,P.ry,F.bx,by,F.bz,pt,sh,sag);bars()}
function reel(dt,by){const lv=lvl('fish'),p=F.p;F.st2-=dt;if(F.sg>0){F.sg-=dt;if(F.sg<=0){F.st2=rn(.9,2)+(1-p);ui()}}else if(F.st2<=0&&!F.junk){F.sg=rn(.5,.8)+p*rn(.3,.8);F.sd=pick([-1,1]);Wt.splash(F.bx,F.bz,.5+p);sfx('water',.35,1.2,F.bx,F.bz);ui()}
 const s=F.sg>0;F.ten+=(held?(s?.62+.95*p:.13+.24*p)*shm('ten')*(1-.035*lv):s?-.35:-.72)*dt;F.ten=clamp(F.ten,0,1.05);F.hi=Math.max(F.hi||0,F.ten);F.d+=(held?(s?.03*p-.05:-(.23-.1*p)*(1+.045*lv)):s?.1*p+.02:.025)*dt;F.d=Math.min(1,F.d);
 const P=G.P,L=1.7+F.d*4.6;const w=F.a+(F.sw=(F.sw||0)+((s?F.sd*.5:0)-(F.sw||0))*Math.min(1,dt*3));let x=P.x+Math.sin(w)*L,z=P.z+Math.cos(w)*L;if(!wet(x,z)){x=P.x+Math.sin(F.a)*Math.max(L,2.2);z=P.z+Math.cos(F.a)*Math.max(L,2.2)}F.bx+=(x-F.bx)*Math.min(1,dt*6);F.bz+=(z-F.bz)*Math.min(1,dt*6);if(Math.random()<dt*(s?14:5))Wt.ripple(F.bx,F.bz,s?1:.5,.5);if(held&&(F.ck=(F.ck||0)-dt)<0){F.ck=.11;sfx('click',.16,1.6)}
 if(F.ten>=1){F.hot+=dt;if(F.hot>.28+.02*lv)return lose('線斷了！','魚用力的時候放開，等牠停下來再拉',1),by}else F.hot=Math.max(0,F.hot-dt);
 if(F.ten<=.01){F.slk+=dt;if(F.slk>2.4)return lose('魚脫鉤了','線不能一直鬆著'),by}else F.slk=0;if(F.d<=.03)land();return by-.08}

// ---- 操作面板
function ui(){const b=$('#fish');if(!b)return;document.body.classList.toggle('fishing',!!F);b.hidden=!F;if(!F)return;const s=F.st,r=F.res;const T_={cast:['拋竿…',''],wait:['等魚上鉤','浮標整個沉下去再拉'],bite:['上鉤了！','快拉！'],reel:[F.sg>0?'魚在用力，放開！':'按住拉線',F.sg>0?'等牠停下來再拉':'線繃到紅色就放開'],done:r||['','']}[s];const go={cast:'…',wait:'提竿',bite:'拉！',reel:'按住拉線',done:'再拋一次'}[s];const n=G.S.inv[bait]||0;
 b.className=s+(F.sg>0?' sg':'');b.innerHTML=`<div class="ft"><b>${T_[0]}</b><small>${T_[1]}</small></div>${s=='reel'?'<div class="fb"><span>線</span><u class="tn"><i></i></u></div><div class="fb"><span>距離</span><u class="ds"><i></i></u></div>':''}<div class="fa"><button data-f="b">餌：${BAIT[bait||'none'][1]}${bait&&bait!='none'?' '+n:''}</button><button class="go" data-f="go">${G.ui.touch?'':Ks.kbd('Space')}${go}</button><button data-f="x">收竿</button></div>`;bars()}
function bars(){if(F?.st!='reel')return;const b=$('#fish'),t=b.querySelector('.tn'),d=b.querySelector('.ds');if(!t)return;t.firstChild.style.transform=`scaleX(${Math.min(1,F.ten)})`;t.className='tn'+(F.ten>.78?' hot':F.ten<.08?' low':'');d.firstChild.style.transform=`scaleX(${1-F.d})`}
export function init(){const b=$('#fish');b.addEventListener('pointerdown',e=>{const k=e.target.closest('[data-f]')?.dataset.f;e.preventDefault();if(k=='b')return swapBait();if(k=='x')return stop();press(true)});for(const n of['pointerup','pointercancel'])addEventListener(n,()=>{if(F)press(false)});b.addEventListener('contextmenu',e=>e.preventDefault())}
export function recv(m,M){if(!M)return;let w=MV.get(M);if(!m.s){w?.v.kill();MV.delete(M);return}const nw=!w||Math.hypot(w.x-m.x,w.z-m.z)>3&&m.s==1;if(!w)MV.set(M,w={v:new View(M.k),t:0});w.s=m.s;w.x=m.x;w.z=m.z;if(nw)w.t=0;if(m.s>=2){Wt.splash(m.x,m.z,.7);sfx('water',.4,1.2,m.x,m.z)}}
export function reset(){F=null;view=null;MV.clear();held=false;ui()}

// ---- 水邊能做的事
export function acts(add){const P=G.P,S=G.S;if(P.car||P.sit)return;const s=shoreA(P.x,P.z,P.ry);if(!s)return;if(s.l===UL&&!(S.inv.rod>0))return;const x=P.x+Math.sin(s.a)*1.5,z=P.z+Math.cos(s.a)*1.5;add(.75,x,z,.15,()=>{const L=[],q=(n,do_,off)=>L.push({n,do:do_,off:off||null});q('釣魚',()=>start(s.l,s.a),S.inv.rod>0?null:'沒有釣竿。五金行有賣，也可以用木板和鐵絲做');if(s.l===UL)return{x,z,y:.1,n:s.l.n,acts:L};const n=S.inv.empty||0;q('裝生水',()=>g.busy(.8+n*.3,'裝水',()=>{O.take('empty',n);O.give('rawater',n);sfx('water',.8);say(`裝了 ${n} 瓶生水，煮開再喝。澆菜可以直接用`);G.ui.hud()}),s.l.k=='sea'?'海水太鹹，煮開也不能喝':n>0?null:'要有空瓶');if(s.l.k!='sea')Farm.fillAct(q);q('挖蚯蚓',()=>g.busy(2,'挖蚯蚓',()=>{const k=1+Math.floor(Math.random()*3+lvl('fish')*.2);O.give('worm',k);say(`挖到蚯蚓 ×${k}`);sfx('gstep2',.7);gain('fish',1);g.tickMin(6)},{anim:'Fixing_Kneeling'}),Farm.digger()?null:'要有鋤頭或鐵鏟');q('洗把臉',()=>g.busy(1.6,'清洗',()=>{let c=0;for(const w of S.wounds)if(!w.cl&&Math.random()<.4){w.cl=1;c++}S.mood=Math.min(100,S.mood+(S.flags.wash==S.day?1:5));S.flags.wash=S.day;sfx('water',.7);say(c?'洗掉傷口上的髒東西':'清爽多了')},{anim:'Fixing_Kneeling'}));if(L[0].off){const i=L.findIndex(a=>!a.off);if(i>0)L.unshift(...L.splice(i,1))}return{x,z,y:.1,n:s.l.n,acts:L}})}
// 釣魚紀錄頁
export function book(){const R=G.M.fish||{},W_={lake:Wt.LK[0].n,wood:'林中水潭',park:'荷花池',farm:'灌溉水塘',town:'社區魚塘',sewer:'下水道',sea:'霧港的海'},TM={d:'清晨、黃昏',n:'晚上',nr:'晚上、下雨',N:'只有晚上'};return Object.keys(FI).map(k=>{const f=FI[k],r=R[k];return{k,n:ITEMS[k].n,c:r?.[0]||0,kg:r?.[1]||0,w:Object.keys(W_).filter(w=>f[w]).sort((a,b)=>f[b]-f[a]).map(w=>W_[w]).join('、'),t:TM[f.t]||'整天'}})}
