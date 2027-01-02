// 釣魚：拋竿、等魚、提竿、拉線。每個水域的魚不一樣，早晚、下雨也不一樣
import {A,T,prop} from './assets.js';
import {X,fx} from './gfx.js';
import {G,rn,pick,lvl,gain,clamp,angd,shm,eqv,gset,bf as bfl} from './actors.js';
import {ITEMS,FNEW,BT,WB,VR,btOf,bMul,rarOf,tagsOf,RN5,RC5} from './data.js';
import * as Ba from './bait.js';
import * as O from './ops.js';
import * as g from './game.js';
import * as Aq from './aqua.js';
import * as Wt from './water.js';
import * as Ev from './events.js';
import * as Farm from './farm.js';
import * as Ck from './cook.js';
import * as Sw from './sewer.js';
import * as Ks from './keys.js';
import * as Ro from './rod.js';
import * as Ld from './lord.js';
import * as An from './angle.js';
import * as Bo from './boat.js';
import {sfx} from './sfx.js';
const $=s=>document.querySelector(s),say=(t,b)=>G.say(t,b);
// p 力氣 0～1；kg 重量範圍；lake/wood/park/farm/town 各水域的多寡；t 什麼時候比較多（d 清晨黃昏、n 晚上、r 下雨）
export const FI={f_cru:{p:.12,kg:[.15,.7],lake:3,wood:3,park:5,farm:6,town:5},f_til:{p:.25,kg:[.3,1.4],lake:2,park:5,farm:4,town:6},f_car:{p:.45,kg:[.8,4.5],lake:3,park:3,farm:4,town:3},f_bas:{p:.55,kg:[.5,3.2],lake:5,wood:2,town:1,t:'d'},f_tro:{p:.42,kg:[.3,1.8],lake:1,wood:7,t:'d'},f_cat:{p:.6,kg:[.7,5],lake:2,wood:2,farm:4,town:2,t:'n'},f_eel:{p:.5,kg:[.3,1.3],lake:1,wood:3,farm:2,town:1,t:'nr'},f_koi:{p:.35,kg:[.6,3],park:1.6},f_big:{p:.95,kg:[8,26],lake:.55,t:'d'},
 // 2.7。sewer 下水道；t 有 N 的只有晚上才有
 f_shr:{p:.05,kg:[.01,.05],lake:1.5,wood:3,farm:2,town:1,park:1},f_lch:{p:.1,kg:[.04,.16],wood:2,farm:5,town:3,park:1},f_ayu:{p:.3,kg:[.08,.32],wood:5,t:'d'},f_crb:{p:.3,kg:[.1,.36],lake:2,wood:2.5,t:'n'},f_snk:{p:.66,kg:[.8,3.6],lake:1.6,wood:1,farm:2,town:1,t:'nr'},f_gra:{p:.74,kg:[2,11],lake:2.2,farm:2.5,town:1},f_tur:{p:.55,kg:[.6,3.2],farm:1.2,town:1.2,park:.8,lake:.8},f_gld:{p:.05,kg:[.02,.09],park:2.2},f_moo:{p:.62,kg:[.3,1.3],wood:1.3,lake:.45,t:'N'},f_stu:{p:1,kg:[18,72],lake:.24,t:'n'},f_bln:{p:.22,kg:[.08,.45],sewer:6},f_mut:{p:.72,kg:[.5,4.4],sewer:2.4},
 // 4.2 霧港的海
 f_mac:{p:.4,kg:[.3,1.2],sea:6,t:'d'},f_squ:{p:.15,kg:[.1,.5],sea:4,t:'n'},f_grp:{p:.72,kg:[1.2,9],sea:2.6},f_tun:{p:1,kg:[40,190],sea:.36,t:'d'}};FI.f_crb.sea=2;FI.f_shr.sea=1.6;
for(const k in FNEW)FI[k]=FNEW[k].f;FI.f_tun.deep=2.2;FI.f_squ.deep=1.2;FI.f_grp.deep=.8;FI.f_eel.sewer=2.2;FI.f_cat.sewer=1.6;FI.f_lch.sewer=1.5;
const bName=b=>b=='none'?'空鉤':(BT[b]?.lv&&b!='meat'?'活餌：':'')+(ITEMS[b]?.n||b);
// 每種魚掙扎的樣子：dive 鑽到底、jump 跳出水面、coil 把線捲住、run 往外衝
const MVS={dive:'f_cat f_wcf f_alb f_tur f_snk f_bkc f_flt f_grp f_cob f_crb f_lob f_swc f_mut f_bhd f_stu f_plc f_opa',jump:'f_bas f_tro f_rbt f_kuh f_mah f_swo f_mar f_sba f_moo f_cul f_opp f_ayu',coil:'f_eel f_mrm f_ssw f_hai f_oct f_ele f_glo f_oar f_gsq f_squ'},MV_={};for(const k in MVS)for(const f of MVS[k].split(' '))MV_[f]=k;
export const MVN={dive:'會鑽到水底：一拉一放把牠抬起來',jump:'會跳出水面：跳起來的時候放開',coil:'會把線捲住：連點幾下解開',run:'會往外衝：衝的時候放開'};
export const mvOf=k=>MV_[k]||'run';
const HUNT=new Set(['f_mac','f_grp','f_tun','f_bas','f_tro','f_big','f_cat','f_snk','f_stu','f_mut','f_moo','f_sba',...Object.keys(FNEW).filter(k=>FNEW[k].hu)]); // 吃假餌的掠食魚
let F=null,view=null,MV=new Map(),bait=null,held=false,back=null;
// 鏡頭往浮標那邊讓；直式手機畫面窄，改成把水面轉到上方
export const look=()=>F?[Math.sin(F.a)*2.6,Math.cos(F.a)*2.6]:null;
export const on=()=>!!F;
for(const k in FI){const T_=tagsOf(k);if(HUNT.has(k))T_.add('h');if(FI[k].p<.25&&!T_.has('c'))T_.add('s')}
const has=(k,l=F?.l)=>k=='none'||(BT[k]?.wb?!!G.M.wb?.[BT[k].wb]&&(!l||BT[k].wb==l.k||BT[k].wb=='deep'&&l.far>.25):G.S.inv[k]>0);
// 身上能用的餌：專屬的排最前面，空鉤最後
export const baits=(l=F?.l)=>{const L=Object.values(WB).map(e=>e[0]).filter(k=>has(k,l));for(const k in G.S.inv)if(G.S.inv[k]>0&&k!='none'&&(BT[k]&&!BT[k].wb||k.startsWith('b.')&&ITEMS[k]?.mx)&&!(BT[k]?.lv&&ITEMS[k].w>4&&l?.far==null))L.push(k);L.push('none');return L};
let R_=Ro.st({});
const best=()=>['worm','lure'].find(has)||'none';
const hour=()=>g.now()/60;
// 今天在這個水域釣掉幾條，釣多了就比較不上鉤
const FK=l=>'fsh'+l.id,taken=l=>{const v=G.S.flags[FK(l)]||0;return Math.floor(v/100)==G.S.day?v%100:0},CAPN={sea:16,deep:20,lake:12,wood:9,park:6,farm:7,town:6,sewer:7};
// 下水道的水道也能釣
const wet=(x,z)=>Sw.isU(z)?Sw.cell(x,Sw.fz(z))===2:Wt.wet(x,z);
const UL={id:'u',k:'sewer',n:'下水道的水'};
const shoreU=(x,z,ry)=>{let b=null,bs=0;for(let i=0;i<16;i++){const a=i*Math.PI/8;let n=0;for(const r of[1.5,2.2,2.9,3.6,4.3]){if(!wet(x+Math.sin(a)*r,z+Math.cos(a)*r)){if(n)break;continue}n++}if(n<3)continue;const s=n+(3.2-Math.abs(angd(ry,a)))*.8;if(s>bs){bs=s;b=a}}return b==null?null:{l:UL,a:b}};
const shoreA=(x,z,ry)=>Sw.isU(z)?shoreU(x,z,ry):Wt.shore(x,z,ry);
const stock=l=>clamp(1-taken(l)/(CAPN[l.k]||9),.14,1);
export function odds(l,b=F?.bait||'none'){const h=hour(),d=h>4.5&&h<8||h>16.5&&h<20,n=h>=20||h<=4.5,o=[],fr=l.far||0,R=R_,ch=Ba.chum(l),lk=(gset('fish')?1.35:1)*(1+.4*bfl('fsh'))*(1+Aq.luck())*(1+.03*lvl('fish'));for(const k in FI){const f=FI[k];let w=l.far!=null?(f.sea||0)*(1-fr*.72)+(f.deep||0)*fr*1.6:f[l.k]||0;if(!w||k==b)continue;if(f.t=='N'){if(!n)continue}else if(f.t){const ok=f.t.includes('d')&&d||f.t.includes('n')&&n||f.t.includes('r')&&G.S.rain;w*=ok?2.1:.55}w*=bMul(b,k);const big=f.kg[1];if(R.bg!=1)w*=big>3?R.bg:big<.8?1/R.bg:1;const r=rarOf(k);if(r>2)w*=lk;if(k=='f_big'||k=='f_stu'||k=='f_moo'||k=='f_tun')w*=1+lvl('fish')*.13;/* 撒過餌：什麼都來，差距變小 */if(ch)w=w**.55;o.push([k,w])}return o}
// 換餌的畫面用：這個水域、這種餌，各種魚的機率，從高到低
export function table(l,b){const o=odds(l,b),s=o.reduce((a,e)=>a+e[1],0)||1;return o.map(([k,w])=>[k,w/s]).sort((a,b)=>b[1]-a[1])}
const draw=o=>{let r=Math.random()*o.reduce((s,e)=>s+e[1],0);for(const e of o){r-=e[1];if(r<=0)return e[0]}return o[0][0]};
const waitT=l=>{const h=hour(),k=(h>4.5&&h<8||h>16.5&&h<20?1.4:h>11&&h<14?.8:1)*(G.S.rain?1.2:1)*(1+.07*lvl('fish'))*btOf(F.bait).sp*(Ba.chum(l)?2.1:1)*R_.bt*stock(l)/(eqv('bite')*(gset('fish')?.85:1));return clamp(rn(7,15)/k,3,40)};

const HX=RC5.map(c=>c?parseInt(c.slice(1),16):undefined);HX[1]=undefined;
// ---- 畫面上的竿、線、浮標。自己和隊友共用
class View{constructor(ch){this.ch=ch;this.rod=prop('rod4');this.bob=prop('bobber');const n=this.n=14,g_=new T.BufferGeometry();g_.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));this.line=new T.Line(g_,new T.LineBasicMaterial({color:0xe8ece6,transparent:true,opacity:.6}));this.line.frustumCulled=false;X.scene.add(this.rod,this.bob,this.line);this.pt=.7;this.q=new T.Quaternion()}
 update(dt,ry,bx,by,bz,pt,sh=0,sag=.5){const h=V1;this.ch.B.WrR.getWorldPosition(h);this.pt+=(pt-this.pt)*Math.min(1,dt*7);const p=this.pt+rn(-sh,sh),d=V2.set(Math.sin(ry)*Math.cos(p),Math.sin(p),Math.cos(ry)*Math.cos(p));this.q.setFromUnitVectors(UP,d);this.rod.quaternion.copy(this.q);this.rod.position.copy(h).addScaledVector(d,-.42);const tx=h.x+d.x*1.86,ty=h.y+d.y*1.86,tz=h.z+d.z*1.86;this.bob.position.set(bx,by,bz);const a=this.line.geometry.attributes.position;for(let i=0;i<this.n;i++){const u=i/(this.n-1);a.setXYZ(i,tx+(bx-tx)*u,ty+(by+.1-ty)*u-Math.sin(u*Math.PI)*sag,tz+(bz-tz)*u)}a.needsUpdate=true}
 kill(){this.rod.removeFromParent();this.bob.removeFromParent();this.line.removeFromParent();this.line.geometry.dispose()}}
const V1=new T.Vector3(),V2=new T.Vector3(),UP=new T.Vector3(0,1,0);

// ---- 流程：cast 拋 → wait 等 → bite 咬 → reel 拉 → done
const send=s=>{if(G.net&&F)G.ev({e:'fi',s,x:+F.bx.toFixed(1),z:+F.bz.toFixed(1)})};
export function start(l,a,bo){const P=G.P,S=G.S;if(F||P.busy)return;R_=Ro.st();if(!(S.inv.rod>0))return say('要有釣竿',1);if(g.nearDanger(9))return say('殭屍太近了，先處理牠們',1);if(!bait||!has(bait,l))bait=best();P.ry=a;if(!bo)P.seat(P.x,P.z,a,0,{anim:'Pistol_Idle_Loop',fish:1});back=null;F={l,a,bo,ox:P.x,oz:P.z,st:'',t:0,k:0,bait,by:Wt.lv(P.x),az:X.az,port:!X.tp&&X.H>X.W};view=new View(P.k);cast();ui();if(Ld.LD[l.k]&&!Ld.away(l.k)&&Ld.time(l.k)&&G.S.flags.lsw!==S.day*10+Ld.WK.indexOf(l.k)){S.flags.lsw=S.day*10+Ld.WK.indexOf(l.k);setTimeout(()=>{if(F)say('水底下有一個很大的影子慢慢游過去……')},1600)}}
function cast(){const P=G.P;if(!has(bait))bait=best();F.bait=bait;let q=2.4;for(let r=2.6;r<(F.bo?6.4:7.4)*(.6+.4*R_.cs);r+=.3)if(wet(P.x+Math.sin(F.a)*r,P.z+Math.cos(F.a)*r))q=r;else if(q>2.6)break;q=Math.max(2.2,q-rn(.3,1.6));const a=F.a+rn(-.07,.07);F.tx=P.x+Math.sin(a)*q;F.tz=P.z+Math.cos(a)*q;if(!wet(F.tx,F.tz)){F.tx=P.x+Math.sin(F.a)*q;F.tz=P.z+Math.cos(F.a)*q}F.bx=P.x;F.bz=P.z;F.by=1.6;F.st='cast';F.t=.85;F.res=null;sfx('swing1',.45,1.25);P.once('OverhandThrow',.8);send(1);setTimeout(()=>send(1),900)}
export function stop(q){if(!F)return;if(G.net)G.ev({e:'fi',s:0});if(F.port)back={az:F.az,t:1};if(F.fish)F.fish.removeFromParent();if(F.air)F.air.removeFromParent();if(F.boss){Ld.lost(F.boss);G.P.x=F.ox;G.P.z=F.oz}F=null;view?.kill();view=null;held=false;if(G.P.sit?.fish)G.P.stand();ui();if(!q)sfx('pack',.4)}
// 按下／放開主要按鈕
export function press(v){if(!F)return;if(!v){if(held&&F.st=='reel'){F.rl=(F.rl||0)+1;F.hl=F.ht||0}held=false;return}if(F.st=='wait'){sfx('swing2',.35,1.3);if(Math.random()<.35)spend();F.st='done';F.res=['太早提竿了','浮標整個沉下去再拉'];ui();return}if(F.st=='bite')return hook();if(F.st=='done'){cast();ui();return}if(F.st=='reel'&&!held){F.tap=(F.tap||0)+1;F.ht=0}held=true}
export function swapBait(){if(!F)return;const L=baits();bait=L[(L.indexOf(bait)+1)%L.length];sfx('click',.5);setB()}
const setB=()=>{if(F.st=='wait'||F.st=='done'){F.bait=bait;if(F.st=='wait')F.t=Math.max(F.t,waitT(F.l)*.6)}ui()};
export function useBait(k){if(!F||!has(k))return;bait=k;sfx('click',.5);setB()}
export const now_=()=>F?{l:F.l,b:bait||'none',busy:F.st=='reel'||F.st=='bite'}:null;
const spend=()=>{if(R_.ele&&!F.junk&&F.st=='reel'&&G.S.inv.batt>0)O.take('batt');if(F.bait!='none'&&!btOf(F.bait).re&&!(lvl('fish')>=3&&Math.random()<.4)){O.take(F.bait);if(!has(F.bait))bait=null}G.ui.hud()};
const ODW=['w:harpg','w:anchorw','w:hookw','w:machete','w:revolver','w:katana','w:crow','w:axe'];
// 咬鉤的那一刻就決定是什麼魚，水花的顏色會先透露一點
function plan(){const o=odds(F.l),lv=lvl('fish'),r=Math.random()/R_.jk,far=F.l.far||0;F.junk=F.boss=F.ev=null;F.vr='';F.id=draw(o);
 if(!F.nob&&Ld.roll(F.l.k,F.bait))F.boss=F.l.k;else{const ky=An.keyFor(F.l.k);if(r<.03&&!F.nob)F.junk='note';else if(r<.055+.004*lv)F.junk='box';else if(r<.07+.004*lv+.02*far)F.junk='chest';else if(r<.084+.004*lv)F.junk='gun';else if(r<.1+.004*lv&&ky)F.junk='key';else if(lv<6&&r<.18-.008*lv)F.junk=pick(['empty','cloth','metal','empty'])}
 if(!F.boss&&!F.junk){const q=Math.random()/(1+.25*bfl('luk')+.02*lv),k=F.id,f=FI[k];if(q<.004)F.vr='g';else if(q<.012)F.vr='w';else if(q<.05&&f.kg[1]>.3)F.vr='b';else if(q<.12&&f.kg[1]>.3)F.vr='s'}
 F.rr=F.boss?5:F.junk?0:Math.min(4,rarOf(F.id)+(F.vr=='g'?2:F.vr=='w'?1:0));F.pl=1}
function hook(){const far=F.l.far||0,lv=lvl('fish');if(!F.pl)plan();F.pl=0;
 if(F.boss){const l=Ld.LD[F.boss];F.id=l.f;F.kg=Ld.kg(F.boss);F.p=1;F.ph=0;F.pw=1;F.fo=1;F.gp=1;F.dn=0}else{const f=FI[F.id],u=Math.random()**(1.7/Math.max(.6,(.6+.4*R_.cs)*(1+far*.9)));F.kg=(f.kg[0]+(f.kg[1]-f.kg[0])*u)*({s:.33,b:2}[F.vr]||1);F.p=F.junk?{box:.4,chest:.62,gun:.3}[F.junk]||.06:clamp(f.p*(.75+.5*u)*({s:.5,b:1.25,w:1.1,g:1.25}[F.vr]||1),.05,1)}
 F.mv=F.junk?'':F.boss?'run':mvOf(F.id);F.lm=R_.lm;F.st='reel';F.hi=0;F.d=F.boss?1:F.junk?.45:.62+F.p*.38;F.ten=.3;F.sg=0;F.st2=rn(.7,1.5);F.slk=0;F.hot=0;F.t=0;F.tap=F.rl=F.tp0=F.rl0=0;held=true;sfx('swing2',.4,1.1);Wt.splash(F.bx,F.bz,F.boss?2:.8);sfx('water',F.boss?.9:.4,F.boss?.7:1.3,F.bx,F.bz);G.nz(F.bx,F.bz,R_.ele?16:7,'step');
 if(F.boss){const l=Ld.LD[F.boss],e=Ld.esc(F.boss);G.ui.banner(l.n,e?'牠嘴邊還掛著你的鉤子。牠認得你':l.w+'的霸主咬鉤了',true);sfx('siren',.25,.5);X.shake=.25}
 send(3);ui()}
function lose(t,s,brk){const b=F.boss;spend();if(brk&&btOf(F.bait).re&&!btOf(F.bait).wb&&G.S.inv[F.bait]>0&&Math.random()<.6)O.take(F.bait);F.st='done';F.res=[t,s];F.ev=null;if(b){Ld.lost(b);F.boss=null;G.P.x=F.ox;G.P.z=F.oz;F.res=[Ld.LD[b].n+'跑掉了',s+'。你的鉤子還掛在牠嘴邊，下次牠會認得你'];gain('fish',14)}if(F.air){F.air.removeFromParent();F.air=null}sfx('back',.5);gain('fish',2);send(1);ui()}
function land(){const S=G.S,f=FI[F.id];spend();F.st='done';if(F.air){F.air.removeFromParent();F.air=null}Wt.splash(F.bx,F.bz,1.2);sfx('water',.6,1,F.bx,F.bz);sfx('ok2',.55);const fk=FK(F.l);
 if(F.boss){const b=F.boss,o=Ld.win(b,F.kg);G.P.x=F.ox;G.P.z=F.oz;F.big=Ld.LD[b].sc;F.win=1;F.boss=null;F.res=[`${Ld.LD[b].n}　${F.kg.toFixed(0)} 公斤`,'肚子裡還有：'+(o.join('、')||'什麼都沒有')];G.ui.banner('釣起'+Ld.LD[b].n,`${F.kg.toFixed(0)} 公斤，${Ld.LD[b].w}的霸主`,true);sfx('win',.8);X.shake=.3;gain('fish',90);send(1);G.ui.hud();ui();return}
 if(F.junk){let t;if(F.junk=='chest'||F.junk=='gun'||F.junk=='key'){t=An.odd(F.junk,F.l.k,ODW);if(F.junk=='chest')F.pr='schest',F.win=1}else if(F.junk=='note'){O.give('note');O.give('empty');t=['釣到一個瓶子','裡面塞著一張紙條，到背包打開看']}else if(F.junk=='box'){const it=O.roll(pick(['armory','tools','ward','drawer']),Math.random(),1);delete it.note;for(const k in it)O.give(k,it[k]);t=['釣到一個生鏽的鐵盒',Object.entries(it).map(([k,n])=>`${O.itm(k).n} ×${n}`).join('、')||'裡面是空的']}else{O.give(F.junk);t=['釣到'+ITEMS[F.junk].n,'不是魚，不過還有用']}F.res=t;gain('fish',5)}
 else{/* 魚的品質：大條的、線沒繃過頭的、時段對的比較容易出好貨 */const Q=F.q=Ck.roll(.09+.02*lvl('fish')+.14*(F.kg-f.kg[0])/(f.kg[1]-f.kg[0])+(F.hi>.92?0:.07)+(btOf(F.bait).re?.03:0)+R_.ql);const vr=F.vr,K_=vr?F.id+'_'+vr:Ck.qk(F.id,Q),two=!vr&&lvl('fish')>=10&&Math.random()<.25;O.give(K_,two?2:1);if(two)say('一竿釣上兩條！');if(Q)sfx('ok2',.6);const big=!vr&&F.kg>f.kg[0]+(f.kg[1]-f.kg[0])*.62;if(big)O.give('fish',Math.ceil(ITEMS[F.id].fv/2));if(F.kg>1.2)O.give('guts',F.kg>8?3:1);S.flags[fk]=S.day*100+taken(F.l)+1;const R=G.M.fish||(G.M.fish={}),r=R[F.id]||(R[F.id]=[0,0]);const first=!r[0],rec=F.kg>r[1];r[0]++;r[1]=Math.max(r[1],+F.kg.toFixed(2));const nv=vr&&!((r[2]||0)&VB[vr]);if(vr)r[2]=(r[2]||0)|VB[vr];g.saveMeta();if(first)Ba.full(F.id);G.hooks.nw?.('fish',{n:ITEMS[K_].n,kg:F.kg,r:rec&&!first&&F.kg>1});S.mood=Math.min(100,S.mood+(F.id=='f_big'||F.id=='f_stu'?12:F.id=='f_moo'?8:3+(rec&&!first?3:0)));gain('fish',7+f.p*16+[0,0,3,10,30][rarOf(F.id)]+(vr=='g'?40:vr=='w'?20:vr?4:0));if(first&&!S.flags['mvh_'+F.mv]&&F.mv!='run')S.flags['mvh_'+F.mv]=1;F.res=[`<i class="rr" style="color:${RC5[F.rr||1]}">${RN5[Math.min(4,F.rr||1)]}</i>${ITEMS[K_].n}　${F.kg.toFixed(F.kg<1?2:1)} 公斤`,vr?(nv?'第一次釣到'+VR[vr].n+'的！':'')+VR[vr].t:F.q&&!first?`${F.q>1?'極品':'優質'}！入菜效果更強`:first?'第一次釣到這種魚':rec?'破了自己的紀錄！':big?'很肥，多切出一些魚肉':`這裡今天釣了 ${taken(F.l)} 條`];F.win=1;if(first||rec&&F.kg>3||(F.rr||0)>3)sfx('win',.4);if((F.rr||0)>3)G.ui.banner(ITEMS[K_].n,`${RN5[F.rr>4?4:F.rr]}・${F.kg.toFixed(F.kg<1?2:1)} 公斤`,false);if(taken(F.l)==(CAPN[F.l.k]||9)-2)say('這裡的魚變少了，明天再來，或換個地方')}
 send(1);G.ui.hud();ui()}
export function tick(dt){const P=G.P;for(const[M,m]of MV){if(!M.on||!m.s||M.car){m.v.kill();MV.delete(M)}else{m.t+=dt;const u=Math.min(1,m.t/.85);m.v.update(dt,M.ry,M.x+(m.x-M.x)*u,u<1?1.5*(1-u)+Math.sin(u*3.14)*1.6:Wt.lv(M.x)+(m.s>=2?-.1:0)+Math.sin(m.t*2)*.012,M.z+(m.z-M.z)*u,m.s==3?1.05:.62,m.s==3?.03:0,m.s==3?.05:.45)}}
 if(back&&!F){X.az+=angd(X.az,back.az)*Math.min(1,dt*6);if((back.t-=dt)<0)back=null}if(F?.port&&F.k<1.8)X.az+=angd(X.az,F.a+Math.PI)*Math.min(1,dt*4);
 if(F&&X.tp&&F.k<1.1){const k=Math.min(1,dt*5);X.az+=angd(X.az,F.a+Math.PI)*k;X.pi+=(.34-X.pi)*k}if(!F)return;{const no=P.dead||(F.bo?!Bo.canFish():!P.sit?.fish);if(no||G.paused&&!G.net){if(no){if(F.bo&&!P.dead)say('船開動了，先把線收起來');stop(1)}return}}if(F.bo){const q=Bo.spot();if(q){F.mx=q[0]-(F.qx??q[0]);F.mz=q[1]-(F.qz??q[1]);F.qx=q[0];F.qz=q[1];P.x=q[0];P.z=q[1];F.a+=q[2]-(F.qr??q[2]);F.qr=q[2];F.bx+=F.mx;F.bz+=F.mz;F.tx+=F.mx;F.tz+=F.mz}}
 if(g.nearDanger(6)&&!F.wr){F.wr=1;say('有殭屍靠近！',1)}else if(F.wr&&!g.nearDanger(9))F.wr=0;
 let by=Wt.lv(F.bx),pt=.62,sh=0,sag=.45;F.k+=dt;
 if(F.st=='cast'){F.t-=dt;const u=clamp(1-F.t/.85,0,1);F.bx=P.x+(F.tx-P.x)*u;F.bz=P.z+(F.tz-P.z)*u;by=1.7*(1-u)+Math.sin(u*Math.PI)*1.7+Wt.lv(F.bx)*u;pt=u<.35?1.7:.55;if(F.t<=0){F.st='wait';F.t=waitT(F.l);F.nb=rn(1.5,4);Wt.splash(F.bx,F.bz,.6);sfx('water',.25,1.7,F.bx,F.bz);ui()}}
 else if(F.st=='wait'){F.t-=dt;by+=Math.sin(F.k*2.1)*.014;F.nb-=dt;if(F.nb<.35&&F.t>1){by-=.045*Math.sin((.35-F.nb)/.35*Math.PI);if(F.nb<=0){F.nb=rn(1.6,5);Wt.ripple(F.bx,F.bz,.45,.4)}}if(F.t<=0){F.st='bite';plan();F.t=((G.ui.touch?1.35:1.1)+.06*lvl('fish'))*R_.wn;Wt.splash(F.bx,F.bz,F.rr>2?1.1:.5,HX[F.rr]);if(F.rr>2){sfx('ok2',.35,F.rr>3?1.3:1)}sfx('water',.6,1.25,F.bx,F.bz);sfx('sel',.7);try{navigator.vibrate?.([70,40,70])}catch(e){}send(2);ui()}}
 else if(F.st=='bite'){F.t-=dt;by-=.16+.05*Math.sin(F.k*30);pt=.5;if(Math.random()<dt*8){Wt.ripple(F.bx,F.bz,.6,.5);if(F.rr>1)Wt.splash(F.bx,F.bz,.35+F.rr*.06,HX[F.rr])}if(F.t<=0)lose('魚跑掉了',F.bait=='none'||btOf(F.bait).re?'浮標沉下去就要馬上拉':'餌也被吃掉了')}
 else if(F.st=='reel')by=reel(dt,by);
 else{by+=Math.sin(F.k*2.1)*.014;pt=1.15;if(F.win){F.win=0;F.fish=Ba.tint(prop(F.pr||ITEMS[F.id].i),F.pr||F.big?'':F.vr);if(!F.pr&&!F.big&&(F.vr=='b'||F.vr=='s'))F.fish.scale.setScalar(F.vr=='b'?1.5:.55);F.pr=null;if(F.big)F.fish.scale.setScalar(F.big);X.scene.add(F.fish);F.ft=F.big?5:2.6;F.big=0}}
 if(F&&F.fish){F.ft-=dt;const m=F.fish;m.position.set(P.x+Math.sin(F.a)*.75,1.15+Math.sin(F.k*5)*.03,P.z+Math.cos(F.a)*.75);m.rotation.set(-1.25+Math.sin(F.k*22)*.12*Math.max(0,F.ft-1),F.a+1.2,0,'YXZ');if(F.ft<=0||F.st!='done'){m.removeFromParent();F.fish=null}}
 if(!F)return;if(F.st=='reel'){pt=.75+F.ten*.42;sh=F.boss?.05:F.sg>0||F.ev?.03:F.ten>.75?.015:0;sag=.35*(1-F.ten)}F.by=by;view.update(dt,P.ry,F.bx,by,F.bz,pt,sh,sag);bars()}
// 收線時浮標（魚）的位置：d 是 0 到 1 的距離
function pos(dt,s){const P=G.P,L=1.7+F.d*(F.boss?6.6:4.6),sx=F.bo?P.x:F.boss?P.x:P.x;const w=F.a+(F.sw=(F.sw||0)+((s?F.sd*.5:0)-(F.sw||0))*Math.min(1,dt*3));let x=sx+Math.sin(w)*L,z=P.z+Math.cos(w)*L;if(!wet(x,z)){x=P.x+Math.sin(F.a)*Math.max(L,2.2);z=P.z+Math.cos(F.a)*Math.max(L,2.2)}F.bx+=(x-F.bx)*Math.min(1,dt*6);F.bz+=(z-F.bz)*Math.min(1,dt*6);if(Math.random()<dt*(s?14:5))Wt.ripple(F.bx,F.bz,(s?1:.5)*(F.boss?2:1),.5);if(held&&(F.ck=(F.ck||0)-dt)<0){F.ck=R_.ele?.05:.11;sfx('click',.16,R_.ele?2.2:1.6)}if(held)F.ht=(F.ht||0)+dt}
const taps=()=>{const n=(F.tap||0)-(F.tp0||0);F.tp0=F.tap||0;return n},rels=()=>{const n=(F.rl||0)-(F.rl0||0);F.rl0=F.rl||0;return n};
function snap(dt){if(F.ten>=1){F.hot+=dt;if(F.hot>(.28+.02*lvl('fish'))*(F.boss?1.5:1)){lose('線斷了！',F.boss?'力氣用過頭了':'魚用力的時候放開，等牠停下來再拉',1);return 1}}else F.hot=Math.max(0,F.hot-dt);return 0}
// 魚跳出水面的樣子
function leap(k,sc=1){if(F.air)F.air.removeFromParent();const m=F.air=prop(ITEMS[k].i);m.scale.setScalar(sc);X.scene.add(m);F.at=0;F.ax=F.bx;F.az=F.bz;F.ad=sc>1.2?1.25:.85;F.ah=sc>1.2?1.7:1.1;Wt.splash(F.bx,F.bz,1+sc*.6);sfx('water',.7,sc>1.2?.7:1,F.bx,F.bz)}
function airT(dt){const m=F.air;if(!m)return;F.at+=dt;const u=F.at/F.ad;m.position.set(F.ax+Math.cos(F.a)*(u-.5)*1.4,Wt.lv(F.ax)+Math.sin(Math.min(1,u)*Math.PI)*F.ah,F.az-Math.sin(F.a)*(u-.5)*1.4);m.rotation.set(Math.sin(u*20)*.25,F.a+1.57,1.1-u*2.2);if(u>=1){m.removeFromParent();F.air=null;Wt.splash(F.ax,F.az,1.4*F.ah);sfx('water',.7,.9,F.ax,F.az)}}
const evs={jump(){F.ev='jump';F.et=.6;F.bad=0;F.up=0;Wt.ripple(F.bx,F.bz,1.6,.7)},dive(){F.ev='dive';F.lf=1;F.et=7;taps();rels();Wt.ripple(F.bx,F.bz,1,.6)},coil(){F.ev='coil';F.lf=.5;F.et=6;taps();Wt.splash(F.bx,F.bz,.7)}};
// 各種魚的掙扎。回傳 true 表示這一格已經處理完
function fight(dt){const p=F.p;
 if(F.ev=='jump'){F.et-=dt;if(!F.up){if(F.et<=0){F.up=1;F.et=.85;leap(F.id);ui()}}else{if(held)F.bad+=dt;if(F.et<=0){const b=F.bad>.34;F.ev=null;F.st2=rn(1.6,3);if(b&&Math.random()<.35+.45*p){lose('魚跳起來甩掉了鉤子','牠離開水面的時候要放開');return 1}if(!b)F.d=Math.max(.05,F.d-.09);ui()}}F.ten=clamp(F.ten+(held?.5:-.5)*dt,.06,1);return 1}
 if(F.ev=='dive'){F.et-=dt;if(rels()&&(F.hl||0)>.16){F.lf-=.3+.02*lvl('fish');sfx('swing1',.25,.9)}F.ten=clamp(F.ten+(held?(.75+.7*p)*R_.tn/F.lm:-.95)*dt,.05,1.05);if(snap(dt))return 1;if(F.lf<=0||F.et<=0){if(F.et<=0)F.d=Math.min(1,F.d+.16);else F.d=Math.max(.05,F.d-.06);F.ev=null;F.st2=rn(1.6,3);ui()}return 1}
 if(F.ev=='coil'){F.et-=dt;F.lf+=(.16+.1*p)*dt;const n=taps();if(n){F.lf-=n*(.12+.006*lvl('fish'));sfx('cloth',.3,1.4)}F.ten=clamp(F.ten+(held?.25:-.2)*dt,.06,.95);if(F.lf<=0||F.lf>=1||F.et<=0){if(F.lf>0&&!R_.wr){F.lm=Math.max(.5,F.lm-.16);say('線被纏傷了，比較容易斷',1)}F.ev=null;F.st2=rn(1.8,3.2);ui()}return 1}
 return 0}
function reel(dt,by){const lv=lvl('fish'),p=F.p;airT(dt);if(F.boss)return lord(dt,by);if(F.ev){const e=fight(dt);if(F.st!='reel')return by;pos(dt,0);return by-(F.ev=='dive'?.5:.1)}
 F.st2-=dt;if(F.sg>0){F.sg-=dt;if(F.sg<=0){F.st2=rn(.9,2)+(1-p);ui()}}else if(F.st2<=0&&!F.junk){if(F.mv!='run'&&F.d>.14&&Math.random()<.62){evs[F.mv]();ui()}else{F.sg=rn(.5,.8)+p*rn(.3,.8);F.sd=pick([-1,1]);Wt.splash(F.bx,F.bz,.5+p);sfx('water',.35,1.2,F.bx,F.bz);ui()}}
 const s=F.sg>0;F.ten+=(held?(s?.62+.95*p:.13+.24*p)*shm('ten')*(1-.035*lv)*R_.tn/F.lm:s?-.35:-.72)*dt;F.ten=clamp(F.ten,0,1.05);F.hi=Math.max(F.hi||0,F.ten);F.d+=(held?(s?.03*p-.05:-(.23-.1*p)*(1+.045*lv)*(R_.ele&&!(G.S.inv.batt>0)?1:R_.rl)):s?.1*p+.02:.025)*dt;F.d=Math.min(1,F.d);
 pos(dt,s);if(snap(dt))return by;
 if(F.ten<=.01){F.slk+=dt;if(F.slk>2.4*R_.sl)return lose('魚脫鉤了','線不能一直鬆著'),by}else F.slk=0;if(F.d<=.03)land();return by-.08}
// ---- 水域霸主：三個階段。第一段牠衝、第二段鑽水草、第三段把人往水裡拖
export const PHN=['往外衝','鑽進水草','把你往水裡拖'],PHT=['衝的時候放開，停下來再拉','連點把牠拉出來，線太緊就停一下','牠拖的時候按住站穩，停下來才放開喘口氣'];
function lord(dt,by){const L=Ld.LD[F.boss],e=Math.min(3,Ld.esc(F.boss)),k=L.k[F.ph]*(1+.07*e),lv=lvl('fish'),P=G.P;F.t+=dt;const end=()=>{F.ph++;F.pw=1;F.sg=0;F.st2=1.2;F.ten=.35;F.wd=.4;F.hot=0;taps();leap(F.id,L.sc);X.shake=.2;if(F.ph==2)sfx('siren',.2,.5);send(3);ui()};
 if(F.ph==0){F.st2-=dt;if(F.sg>0){F.sg-=dt;if(!held)F.pw-=dt*.07;if(F.sg<=0){F.st2=rn(.9,1.7);ui()}}else if(F.st2<=0){F.sg=rn(.8,1.5)*k;F.rp=0;F.sd=pick([-1,1]);Wt.splash(F.bx,F.bz,2);sfx('water',.6,.8,F.bx,F.bz);X.shake=Math.max(X.shake,.08);ui()}
  /* 力氣是慢慢加上來的，看到水花再放開也來得及 */F.rp=Math.min(1,(F.rp||0)+dt/.5);const s=F.sg>0;F.ten=clamp(F.ten+(held?(s?.4+1.8*F.rp:.36)*k*(1-.03*lv)*R_.tn*shm('ten')/F.lm:s?-.4:-.6)*dt,0,1.05);if(held&&!s)F.pw-=dt*(.085+.004*lv)*R_.rl/k;F.d=clamp(.55+F.pw*.45,0,1);pos(dt,s);if(snap(dt))return by;if(F.ten<=.01){F.slk+=dt;if(F.slk>2.2*R_.sl)return lose('脫鉤了','線不能一直鬆著'),by}else F.slk=0;if(F.pw<=0)end();return by-.1}
 if(F.ph==1){const n=taps();F.wd+=(.2+.07*Math.sin(F.t*1.7))*k*dt;if(n){F.wd-=n*(.058+.003*lv);F.ten+=n*.085*R_.tn/F.lm;F.pw-=n*.026;sfx('swing1',.2,.8);if(Math.random()<.4)Wt.splash(F.bx,F.bz,.9)}F.wd=Math.max(0,F.wd);F.pw-=dt*(F.wd<.35?.07:.015);F.ten=clamp(F.ten-.42*dt,.04,1.05);F.d=.5+F.wd*.2;pos(dt,0);if(Math.random()<dt*3)puffW(F.bx,F.bz);if(snap(dt))return by;if(F.wd>=1)return lose('線纏死在水草裡',R_.wr?'鋼絲也拉不出來':'被牠扯斷了',1),by;if(F.pw<=0)end();return by-.45}
 // 第三段
 F.st2-=dt;if(F.sg>0){F.sg-=dt;if(F.sg<=0){F.st2=rn(1,1.7);ui()}}else if(F.st2<=0){F.sg=rn(1.2,2.1);F.rp=0;F.sd=pick([-1,1]);Wt.splash(F.bx,F.bz,2.4);sfx('water',.8,.65,F.bx,F.bz);X.shake=Math.max(X.shake,.14);ui()}
 F.rp=Math.min(1,(F.rp||0)+dt/.45);const s=F.sg>0;F.gp=clamp(F.gp+(held?-.24*k:.46)*dt,0,1);const hd=held&&F.gp>0;F.fo=clamp(F.fo+(s?(hd?-.05:-.1-.56*F.rp)*(1-.03*lv):hd?.03:.13)*k**(s?1:0)*dt,0,1);if(hd)F.pw-=dt*(s?.07:.1)*(1+.03*lv)*Math.sqrt(R_.rl)/k;F.ten=clamp(hd?(s?.82:.55)+.05*Math.sin(F.t*9):.15,0,1);F.d=.1+F.pw*.42;
 if(!F.bo){const q=(1-F.fo)*.95;P.x=F.ox+Math.sin(F.a)*q;P.z=F.oz+Math.cos(F.a)*q;if(P.sit){P.sit.x=P.x;P.sit.z=P.z}}pos(dt,s);
 if(F.fo<=0){const b=F.boss;lose('你被拖下水了','腳沒有站穩');X.shake=.5;Wt.splash(P.x+Math.sin(F.a),P.z+Math.cos(F.a),3);sfx('water',1,.7);G.S.st=0;G.S.mood=Math.max(0,G.S.mood-6);P.inv=0;P.hurt(7,P.x,P.z,'crash');setTimeout(()=>stop(1),900);return by}
 if(F.pw<=0){F.d=0;land()}return by-.1}
const puffW=(x,z)=>{Wt.ripple(x+rn(-.6,.6),z+rn(-.6,.6),1.2,.5)};

// ---- 操作面板
const reelT=()=>F.boss?[(F.boss?Ld.LD[F.boss].n:'')+(F.ph==0?F.sg>0?'往外衝，放開！':'停下來了，拉！':F.ph==1?'鑽進水草了！':F.sg>0?'在拖你，按住！':'停了，可以喘口氣'),PHT[F.ph]]:F.ev=='jump'?F.up?['跳起來了，放開！','牠落水之後再拉']:['水面鼓起來了……','準備放開']:F.ev=='dive'?['鑽到水底了','按一下、放一下，把牠抬起來']:F.ev=='coil'?['把線捲住了','快點連點，解開纏住的線']:F.junk=='chest'?['很重的東西','不會動，慢慢拉就好']:[F.sg>0?'魚在用力，放開！':'按住拉線',F.sg>0?'等牠停下來再拉':'線繃到紅色就放開'];
function ui(){const b=$('#fish');if(!b)return;document.body.classList.toggle('fishing',!!F);b.hidden=!F;if(!F)return;const s=F.st,r=F.res;const T_={cast:['拋竿…',''],wait:['等魚上鉤','浮標整個沉下去再拉'],bite:['上鉤了！',F.rr>1?`<em style="color:${RC5[F.rr]}">水花是${['','','綠','藍','紫','紅'][F.rr]}色的，${RN5[F.rr]}的魚！</em>`:'快拉！'],reel:reelT(),done:r||['','']}[s];const go={cast:'…',wait:'提竿',bite:'拉！',reel:F.boss?F.ph==1?'連點！':F.ph==2?'按住站穩':'按住拉線':F.ev=='coil'?'連點！':F.ev=='dive'?'一拉一放':F.ev=='jump'?'放開':'按住拉線',done:'再拋一次'}[s];const n=G.S.inv[bait]||0;
 b.className=s+(s!='reel'?'':(F.sg>0&&!(F.boss&&F.ph==2)||F.ev=='jump'&&F.up?' sg':'')+(F.boss&&F.sg>0&&F.ph==2?' hold':'')+(F.ev&&!F.up||F.boss&&F.ph==1?' ev':''));b.innerHTML=`<div class="ft"><b>${T_[0]}</b><small>${T_[1]}</small></div>${s=='reel'?'<div class="fb"'+(F.boss&&F.ph==2?' hidden':'')+'><span>線</span><u class="tn"><i></i></u></div><div class="fb"><span>'+(F.boss?'牠的力氣':'距離')+'</span><u class="ds"><i></i></u></div>'+(F.boss&&F.ph?'<div class="fb"><span>'+(F.ph==1?'水草':'站穩')+'</span><u class="ex"><i></i></u></div>'+(F.ph==2?'<div class="fb"><span>手力</span><u class="gp"><i></i></u></div>':''):F.ev=='dive'||F.ev=='coil'?'<div class="fb"><span>'+(F.ev=='dive'?'貼底':'纏線')+'</span><u class="ex"><i></i></u></div>':''):''}<div class="fa"><button data-f="b"><small>換餌</small>${bName(bait||'none').replace('活餌：','')}${bait&&bait!='none'&&!BT[bait]?.wb?' '+n:''}</button><button class="go" data-f="go">${G.ui.touch?'':Ks.kbd('Space')}${go}</button><button data-f="x">收竿</button></div>`;bars()}
function bars(){if(F?.st!='reel')return;const b=$('#fish'),t=b.querySelector('.tn'),d=b.querySelector('.ds');if(!t)return;t.firstChild.style.transform=`scaleX(${Math.min(1,F.ten)})`;t.className='tn'+(F.ten>.78?' hot':F.ten<.08?' low':'');d.firstChild.style.transform=`scaleX(${F.boss?clamp(F.pw,0,1):1-F.d})`;const e=b.querySelector('.ex'),q=b.querySelector('.gp');if(e){const v=clamp(F.boss?F.ph==1?F.wd:F.fo:F.lf||0,0,1);e.firstChild.style.transform=`scaleX(${v})`;e.className='ex'+((F.boss&&F.ph==2?v<.35:v>.7)?' hot':'')}if(q)q.firstChild.style.transform=`scaleX(${F.gp})`}
export function init(){const b=$('#fish');b.addEventListener('pointerdown',e=>{const k=e.target.closest('[data-f]')?.dataset.f;e.preventDefault();if(k=='b')return now_()?.busy?0:G.ui.open('bait');if(k=='x')return stop();press(true)});for(const n of['pointerup','pointercancel'])addEventListener(n,()=>{if(F)press(false)});b.addEventListener('contextmenu',e=>e.preventDefault())}
export function recv(m,M){if(!M)return;let w=MV.get(M);if(!m.s){w?.v.kill();MV.delete(M);return}const nw=!w||Math.hypot(w.x-m.x,w.z-m.z)>3&&m.s==1;if(!w)MV.set(M,w={v:new View(M.k),t:0});w.s=m.s;w.x=m.x;w.z=m.z;if(nw)w.t=0;if(m.s>=2){Wt.splash(m.x,m.z,.7);sfx('water',.4,1.2,m.x,m.z)}}
export function reset(){if(F?.air)F.air.removeFromParent();F=null;view=null;MV.clear();held=false;ui()}

// ---- 水邊能做的事
export function acts(add){const P=G.P,S=G.S;if(P.car||P.sit)return;const s=shoreA(P.x,P.z,P.ry);if(!s)return;if(s.l===UL&&!(S.inv.rod>0||S.inv.trapi>0))return;const x=P.x+Math.sin(s.a)*1.5,z=P.z+Math.cos(s.a)*1.5;add(.75,x,z,.15,()=>{const L=[],q=(n,do_,off)=>L.push({n,do:do_,off:off||null});q('釣魚',()=>start(s.l,s.a),S.inv.rod>0?null:'沒有釣竿。五金行有賣，也可以用木板和鐵絲做');if(S.inv.rod>0)q('改釣竿',()=>G.ui.open('rodp'));An.shoreActs(q,s);Ba.shoreActs(q,s);if(s.l===UL)return{x,z,y:.1,n:s.l.n,acts:L};const n=S.inv.empty||0;q('裝生水',()=>g.busy(.8+n*.3,'裝水',()=>{O.take('empty',n);O.give('rawater',n);sfx('water',.8);say(`裝了 ${n} 瓶生水，煮開再喝。澆菜可以直接用`);G.ui.hud()}),s.l.k=='sea'?'海水太鹹，煮開也不能喝':n>0?null:'要有空瓶');if(s.l.k!='sea')Farm.fillAct(q);q('挖蚯蚓',()=>g.busy(2,'挖蚯蚓',()=>{const k=1+Math.floor(Math.random()*3+lvl('fish')*.2);O.give('worm',k);say(`挖到蚯蚓 ×${k}`);sfx('gstep2',.7);gain('fish',1);g.tickMin(6)},{anim:'Fixing_Kneeling'}),Farm.digger()?null:'要有鋤頭或鐵鏟');q('洗把臉',()=>g.busy(1.6,'清洗',()=>{let c=0;for(const w of S.wounds)if(!w.cl&&Math.random()<.4){w.cl=1;c++}S.mood=Math.min(100,S.mood+(S.flags.wash==S.day?1:5));S.flags.wash=S.day;sfx('water',.7);say(c?'洗掉傷口上的髒東西':'清爽多了')},{anim:'Fixing_Kneeling'}));if(L[0].off){const i=L.findIndex(a=>!a.off);if(i>0)L.unshift(...L.splice(i,1))}return{x,z,y:.1,n:s.l.n,acts:L}})}
// 釣魚紀錄頁
export function book(){const R=G.M.fish||{},W_={lake:Wt.LK[0].n,wood:'林中水潭',park:'荷花池',farm:'灌溉水塘',town:'社區魚塘',sewer:'下水道',sea:'霧港的海',deep:'外海'},TM={d:'清晨、黃昏',n:'晚上',nr:'晚上、下雨',N:'只有晚上'};return Object.keys(FI).map(k=>{const f=FI[k],r=R[k];return{k,n:ITEMS[k].n,c:r?.[0]||0,kg:r?.[1]||0,v:r?.[2]||0,r:rarOf(k),w:Object.keys(W_).filter(w=>f[w]).sort((a,b)=>f[b]-f[a]).map(w=>W_[w]).join('、'),t:TM[f.t]||'整天',m:MVN[mvOf(k)]}})}
// 給測試和別的檔案用
export const VB={s:1,b:2,w:4,g:8};
export const dbg=()=>({F,plan,st:R_,cast,hook,land,lose,set:o=>Object.assign(F,o)});export const waters=()=>FI;export {shoreA,wet as wetAt,UL};
