import {fitOf} from './gunspec.js';
// 所有數值都在這裡。要調難度、加物品、改戰利品，改這個檔就好
export const PREP_START=8*60, OUTBREAK=19*60, FINAL_DAY=14;
// food 飽足 water 水分 en 精神 mood 心情 hp 生命 rot 幾天會壞
export const ITEMS={
 can:{n:'豆子罐頭',w:.6,cat:'食物',food:24,p:9,i:'can'}, canred:{n:'番茄湯罐頭',w:.6,cat:'食物',food:18,water:10,p:9,i:'canred'}, mre:{n:'軍用口糧',w:.7,cat:'食物',food:48,mood:3,p:30,i:'mre'},
 bread:{n:'吐司',w:.4,cat:'食物',food:18,rot:5,p:6,i:'bread'}, chips:{n:'洋芋片',w:.2,cat:'食物',food:12,mood:6,p:5,i:'chips'}, candy:{n:'糖果棒',w:.1,cat:'食物',food:8,mood:7,p:3,i:'candy'}, choco:{n:'巧克力',w:.1,cat:'食物',food:10,mood:10,p:4,i:'choco'}, cookie:{n:'餅乾',w:.1,cat:'食物',food:8,mood:5,p:3,i:'cookie'}, jam:{n:'果醬',w:.5,cat:'食物',food:14,mood:4,p:7,i:'jam'}, pickle:{n:'醃黃瓜',w:.5,cat:'食物',food:12,p:7,i:'pickle'}, flour:{n:'麵粉',w:1,cat:'食物',food:4,p:6,i:'flour'},
 steakr:{n:'生牛排',w:.5,cat:'食物',food:12,raw:1,rot:2,p:14,i:'steakr',mv:1}, cheese:{n:'起司',w:.3,cat:'食物',food:16,mood:3,rot:6,p:9,i:'cheese'}, butter:{n:'奶油',w:.2,cat:'食物',food:12,rot:8,p:6,i:'butter'}, berry:{n:'草莓',w:.1,cat:'食物',food:5,water:4,mood:3,rot:3,p:4,i:'berry'}, lemon:{n:'檸檬',w:.1,cat:'食物',food:3,water:4,rot:9,p:2,i:'lemon'}, onion:{n:'洋蔥',w:.2,cat:'食物',food:5,rot:12,p:2,i:'onion'}, potato:{n:'馬鈴薯',w:.2,cat:'食物',food:9,rot:14,p:2,i:'potato'}, pizza:{n:'外帶披薩',w:.8,cat:'食物',food:40,mood:12,rot:3,p:18,i:'pizza'}, burger:{n:'漢堡',w:.3,cat:'食物',food:28,mood:8,rot:2,p:9,i:'burger'}, cake:{n:'草莓蛋糕',w:.3,cat:'食物',food:20,mood:16,rot:3,p:12,i:'cake'},
 tomato:{n:'番茄',w:.2,cat:'食物',food:8,water:6,rot:6,p:2,i:'tomatoc'},carrot:{n:'紅蘿蔔',w:.2,cat:'食物',food:9,rot:10,p:2,i:'carrotc'},corn:{n:'玉米',w:.3,cat:'食物',food:13,rot:9,p:3,i:'cornc'},pumpkin:{n:'南瓜',w:1,cat:'食物',food:24,rot:20,p:6,i:'pumpkinc'},
 lettuce:{n:'高麗菜',w:.5,cat:'食物',food:11,water:4,rot:8,p:3,i:'lettucec'},spud:{n:'地瓜',w:.3,cat:'食物',food:12,rot:18,p:2,i:'beetc'},melon:{n:'西瓜',w:1.6,cat:'食物',food:16,water:30,mood:6,rot:10,p:8,i:'melonc'},wheat:{n:'小麥',w:.15,cat:'材料',p:1,i:'wbag'},
 fish:{n:'魚肉',w:.3,cat:'食物',food:10,raw:1,rot:1.5,p:8,i:'fmeat',fv:1},f_cru:{n:'鯽魚',w:.4,cat:'食物',food:9,raw:1,rot:1.5,p:8,i:'fcru',fv:1},f_til:{n:'吳郭魚',w:.7,cat:'食物',food:11,raw:1,rot:1.5,p:10,i:'ftil',fv:1},f_car:{n:'鯉魚',w:1.4,cat:'食物',food:14,raw:1,rot:1.5,p:16,i:'fcar',fv:2},f_bas:{n:'鱸魚',w:1.2,cat:'食物',food:14,raw:1,rot:1.5,p:20,i:'fbas',fv:2},f_tro:{n:'鱒魚',w:.8,cat:'食物',food:13,raw:1,rot:1.5,p:18,i:'ftro',fv:2},f_cat:{n:'鯰魚',w:1.8,cat:'食物',food:14,raw:1,rot:1.5,p:18,i:'fcat',fv:3},f_eel:{n:'鰻魚',w:.9,cat:'食物',food:15,raw:1,rot:1.5,p:30,i:'feel',fv:2},f_koi:{n:'錦鯉',w:1,cat:'食物',food:12,mood:-8,raw:1,rot:1.5,p:40,i:'fkoi',fv:1},f_big:{n:'大青魚',w:7,cat:'食物',food:20,raw:1,rot:2,p:60,i:'fbig',fv:9},
 gfish:{n:'烤魚',w:.3,cat:'食物',food:30,mood:9,rot:3,i:'fgr'},fsoup:{n:'鮮魚湯',w:.6,cat:'食物',food:42,water:22,mood:12,rot:3,i:'fsoup'},dfish:{n:'魚乾',w:.15,cat:'食物',food:18,mood:2,rot:60,p:9,i:'fdr'},gspud:{n:'烤地瓜',w:.3,cat:'食物',food:27,mood:8,rot:4,i:'spudc'},cabb:{n:'炒高麗菜',w:.4,cat:'食物',food:26,water:6,mood:7,rot:3,i:'cabst'},
 steak:{n:'煎牛排',w:.5,cat:'食物',food:48,mood:14,rot:4,i:'steak'}, hmeal:{n:'家常菜',w:.45,cat:'食物',food:34,water:12,mood:7,rot:3,i:'pot',ic:'stew'}, stew:{n:'熱燉菜',w:.6,cat:'食物',food:50,water:18,mood:12,rot:4,i:'pot'}, gegg:{n:'雞蛋',w:.06,cat:'食物',food:7,raw:1,rot:12,p:4,i:'hegg'}, milk:{n:'牛奶',w:.6,cat:'食物',food:12,water:22,mood:2,rot:3,p:8,i:'milkb'}, smilk:{n:'羊奶',w:.6,cat:'食物',food:11,water:22,mood:2,rot:3,p:9,i:'smilkb'}, cmeat:{n:'雞肉',w:.4,cat:'食物',food:12,raw:1,rot:2,p:9,i:'mchk',mv:1}, pmeat:{n:'豬肉',w:.5,cat:'食物',food:14,raw:1,rot:2,p:12,i:'mpork',mv:1}, mmeat:{n:'羊肉',w:.5,cat:'食物',food:13,raw:1,rot:2,p:14,i:'mlamb',mv:1}, meat:{n:'生肉',w:.5,cat:'食物',food:12,raw:1,rot:2,i:'mpork'}, shroom:{n:'蘑菇',w:.1,cat:'食物',food:6,rot:5,p:5,i:'shrm'},
 eggs:{n:'煎蛋',w:.15,cat:'食物',food:26,mood:8,rot:3,i:'doml'}, hmilk:{n:'熱牛奶',w:.6,cat:'食物',food:16,water:26,en:6,mood:12,rot:2,i:'dmilk'}, jerky:{n:'肉乾',w:.15,cat:'食物',food:24,mood:4,rot:60,p:10,i:'jerkm'},
 egg:{n:'馬鈴薯煎餅',w:.3,cat:'食物',food:32,mood:9,rot:4,i:'pancake'}, ramen:{n:'泡麵',w:.2,cat:'食物',food:26,water:8,mood:8,p:5,i:'ramen'},
 rawater:{n:'生水',w:.6,cat:'食物',water:26,raw:1,i:'bottle'}, water:{n:'瓶裝水',w:.6,cat:'食物',water:32,p:4,i:'bottle'}, empty:{n:'空瓶',w:.1,cat:'材料',p:1,i:'bottle2'}, soda:{n:'汽水',w:.5,cat:'食物',water:18,mood:6,p:5,i:'canopen'}, coffee:{n:'咖啡',w:.3,cat:'食物',water:10,en:22,mood:4,p:6,i:'coffee'}, wine:{n:'紅酒',w:1,cat:'食物',water:8,mood:26,alc:1,p:20,i:'wine'},
 bandage:{n:'繃帶',w:.1,cat:'醫療',p:12,i:'bandage'}, aid:{n:'急救箱',w:.8,cat:'醫療',p:55,i:'aid2'}, alcohol:{n:'消毒酒精',w:.3,cat:'醫療',p:14,i:'alco'}, pills:{n:'止痛藥',w:.1,cat:'醫療',p:12,i:'pills'}, antib:{n:'抗生素',w:.1,cat:'醫療',p:60,i:'antib'}, vita:{n:'維他命',w:.1,cat:'醫療',en:14,p:15,i:'vita'}, serum:{n:'實驗血清',w:.1,cat:'醫療',i:'stim'}, splint:{n:'夾板',w:.5,cat:'醫療',i:'plank'}, smokes:{n:'香菸',w:.05,cat:'其他',mood:22,p:12,i:'smokes'},
 wood:{n:'木板',w:1.2,cat:'材料',p:6,i:'log'}, nails:{n:'釘子',w:.02,cat:'材料',p:.4,q:20,i:'nails'}, metal:{n:'廢金屬',w:1.4,cat:'材料',p:9,i:'scrapm'}, parts:{n:'電子零件',w:.3,cat:'材料',p:18,i:'phone'}, wire:{n:'鐵絲',w:.8,cat:'材料',p:8,i:'coil'}, cloth:{n:'布料',w:.2,cat:'材料',p:4,i:'curtain'}, sand:{n:'空沙包',w:.4,cat:'材料',p:4,i:'sandbag'}, powder:{n:'火藥',w:.3,cat:'材料',p:16,i:'powder'}, tape:{n:'膠帶',w:.2,cat:'材料',p:7,i:'tape'}, rope:{n:'繩子',w:.6,cat:'材料',p:9,i:'rope'}, engine:{n:'引擎零件',w:3,cat:'材料',p:45,i:'wheel'},
 fuel:{n:'汽油桶',w:4,cat:'材料',p:22,i:'jerry'}, jerry:{n:'空油桶',w:.8,cat:'工具',p:12,i:'jerry'},
 hammer:{n:'鐵鎚',w:1,cat:'工具',p:16,i:'hammer',one:1}, saw:{n:'鋸子',w:.8,cat:'工具',p:18,i:'saw',one:1}, sdriver:{n:'螺絲起子',w:.2,cat:'工具',p:9,i:'sdriver',one:1}, wrench:{n:'扳手',w:1,cat:'工具',p:18,i:'wrench',one:1}, lockpick:{n:'開鎖工具',w:.1,cat:'工具',p:40,i:'lockpick',one:1}, cutter:{n:'破壞剪',w:2,cat:'工具',p:60,i:'cutter',one:1}, lighter:{n:'打火機',w:.05,cat:'工具',p:4,i:'match',one:1}, flash:{n:'手電筒',w:.4,cat:'工具',p:22,i:'torch',one:1}, watering:{n:'水桶',w:1,cat:'工具',p:12,i:'bucket',one:1}, hoe:{n:'鋤頭',w:1.6,cat:'工具',p:16,i:'hoe',one:1}, rod:{n:'釣竿',w:.8,cat:'工具',p:35,i:'rod4',one:1}, lure:{n:'假餌',w:.03,cat:'工具',p:12,i:'lure'},
 bag1:{n:'書包',w:.8,cat:'裝備',cap:8,slot:'bag',p:40,i:'pack',one:1}, bag2:{n:'登山背包',w:1.4,cat:'裝備',cap:16,slot:'bag',p:130,i:'pack',one:1}, vest:{n:'防刺背心',w:3,cat:'裝備',arm:.35,slot:'body',p:260,i:'vest',one:1}, jacket:{n:'皮外套',w:1.8,cat:'裝備',arm:.2,slot:'body',p:90,i:'jacket',one:1}, helm:{n:'防護頭盔',w:1,cat:'裝備',arm:.12,slot:'head',p:80,i:'helm',one:1},
 bk_carp:{n:'木工手冊',w:.5,cat:'書',sk:'carp',p:18,i:'book'}, bk_mech:{n:'汽車維修手冊',w:.5,cat:'書',sk:'mech',p:18,i:'book'}, bk_cook:{n:'家庭食譜',w:.5,cat:'書',sk:'cook',p:15,i:'book'}, bk_farm:{n:'農作入門',w:.5,cat:'書',sk:'farm',p:15,i:'book'}, bk_aid:{n:'急救手冊',w:.5,cat:'書',sk:'aid',p:18,i:'book'}, bk_gun:{n:'射擊教範',w:.5,cat:'書',sk:'gun',p:22,i:'book'}, bk_rear:{n:'畜牧入門',w:.5,cat:'書',sk:'rear',p:15,i:'book'}, bk_fish:{n:'釣魚入門',w:.5,cat:'書',sk:'fish',p:15,i:'book'}, novel:{n:'小說',w:.4,cat:'書',mood:20,p:9,i:'bookopen'},
 a9:{n:'9mm 子彈',w:.012,cat:'彈藥',p:.7,i:'a9',q:30}, a556:{n:'5.56 步槍彈',w:.013,cat:'彈藥',p:1.5,i:'a556',q:30}, a12:{n:'12 號霰彈',w:.04,cat:'彈藥',p:1.8,i:'a12',q:12}, a308:{n:'.308 狙擊彈',w:.03,cat:'彈藥',p:3.5,i:'a308',q:10},
 worm:{n:'蚯蚓',w:.01,cat:'材料',p:1,i:'wormb',q:5}, fert:{n:'肥料',w:.5,cat:'材料',p:6,i:'fertb'}, feed:{n:'飼料',w:.5,cat:'材料',p:3,i:'feedb',q:2}, dogfd:{n:'狗糧',w:.4,cat:'材料',p:6,i:'dfood'}, wool:{n:'羊毛',w:.3,cat:'材料',p:8,i:'woolb'},
 a_hen:{n:'雞',w:2.5,cat:'其他',i:'hen',live:'hen'}, a_sheep:{n:'羊',w:60,cat:'其他',i:'sheep',live:'sheep'}, a_pig:{n:'豬',w:60,cat:'其他',i:'pig',live:'pig'}, a_cow:{n:'牛',w:120,cat:'其他',i:'cow',live:'cow'},
 molo:{n:'燃燒瓶',w:.6,cat:'投擲',i:'molo'}, gren:{n:'破片手榴彈',w:.5,cat:'投擲',i:'gren'}, bait:{n:'噪音誘餌',w:1,cat:'投擲',i:'radio'},
 s_tomato:{n:'番茄種子',w:.01,cat:'種子',p:6,i:'tomato1',seed:'tomato'}, s_carrot:{n:'紅蘿蔔種子',w:.01,cat:'種子',p:5,i:'carrot1',seed:'carrot'}, s_corn:{n:'玉米種子',w:.01,cat:'種子',p:8,i:'corn1',seed:'corn'}, s_pumpkin:{n:'南瓜種子',w:.01,cat:'種子',p:12,i:'pumpkin1',seed:'pumpkin'}, s_lettuce:{n:'高麗菜種子',w:.01,cat:'種子',p:4,i:'lettuce1',seed:'lettuce'}, s_spud:{n:'地瓜苗',w:.02,cat:'種子',p:5,i:'beet1',seed:'spud'}, s_berry:{n:'草莓苗',w:.02,cat:'種子',p:10,i:'sberry1',seed:'berry'}, s_melon:{n:'西瓜種子',w:.01,cat:'種子',p:12,i:'melon1',seed:'melon'}, s_wheat:{n:'小麥種子',w:.01,cat:'種子',p:4,i:'wheat2',seed:'wheat'},
 r_board:{n:'無線電電路板',w:.5,cat:'任務',i:'board',one:1}, r_ant:{n:'軍用天線',w:2,cat:'任務',i:'antenna',one:1}, r_bat:{n:'軍規電池',w:2,cat:'任務',i:'battery',one:1}, disc1:{n:'資料碟 甲',w:.1,cat:'任務',i:'disc',one:1}, disc2:{n:'資料碟 乙',w:.1,cat:'任務',i:'disc',one:1}, disc3:{n:'資料碟 丙',w:.1,cat:'任務',i:'disc',one:1}, c4:{n:'C4 炸藥',w:1.5,cat:'任務',i:'c4'}, tag:{n:'兵籍牌',w:.02,cat:'其他',i:'tag'}, watch:{n:'手錶',w:.1,cat:'其他',i:'compass'}, note:{n:'寫著字的紙條',w:.01,cat:'其他',i:'notep'}, news4:{n:'第 4 天的早報',w:.05,cat:'其他',i:'notep',d:'上面有「撤離」和「根除」要用的東西在哪裡，隨時可以再打開看'},
};
// ---- 品質與自由料理。這些東西不逐一列出來，看名字就算得出是什麼
// 有品質的食材：番茄 tomato、優質番茄 tomato_1、極品番茄 tomato_2
export const QB=new Set('tomato carrot corn pumpkin lettuce spud berry melon wheat f_cru f_til f_car f_bas f_tro f_cat f_eel f_koi f_big gegg milk smilk cmeat pmeat mmeat steakr shroom'.split(' '));
export const QN=['','優質','極品'],QF=[1,1.35,1.8];
// 食材：[效果, 強度, 種類]。種類 m 肉 f 魚 e 蛋 v 菜 u 水果 g 麵 d 奶
export const ING={tomato:['reg',1,'v'],carrot:['gun',1.1,'v'],corn:['sta',1,'v'],pumpkin:['def',1.3,'v'],lettuce:['imm',1,'v'],spud:['cap',1,'v'],berry:['luk',1,'u'],melon:['spd',1.3,'u'],wheat:['sta',.7,'g'],flour:['sta',.8,'g'],potato:['cap',.8,'v'],onion:['imm',.8,'v'],lemon:['imm',1,'u'],
 fish:['reg',.6,'f'],f_cru:['reg',1,'f'],f_til:['gun',1.1,'f'],f_car:['def',1.2,'f'],f_bas:['reg',1.6,'f'],f_tro:['spd',1.4,'f'],f_cat:['snk',1.5,'f'],f_eel:['str',1.8,'f'],f_koi:['luk',2,'f'],f_big:['str',2.6,'f'],
 gegg:['str',.9,'e'],milk:['def',1,'d'],smilk:['reg',1,'d'],cheese:['def',1.1,'d'],butter:['sta',.8,'d'],meat:['str',1.1,'m'],cmeat:['spd',1.2,'m'],pmeat:['cap',1.3,'m'],steakr:['str',1.4,'m'],mmeat:['def',1.4,'m'],shroom:['snk',1.2,'v'],can:['sta',.6,'v'],canred:['reg',.5,'v'],jam:['luk',.5,'u'],pickle:['imm',.5,'v']};
const SN={meat:'豬肉',steakr:'牛肉',gegg:'蛋',fish:'魚',can:'豆子',canred:'番茄',flour:'麵',pickle:'黃瓜',jam:'果醬'};
// 料理效果：名稱、說明、每一級多少
export const BF={str:['力量','近戰傷害',8,'+%'],gun:['專注','槍械傷害',5,'+%'],spd:['輕快','走路和跑步',4,'+%'],sta:['耐力','體力消耗',9,'-%'],def:['護體','受到的傷害',6,'-%'],reg:['回復','生命恢復',100,'+%'],imm:['抗病','感染和發炎',13,'-%'],snk:['輕巧','腳步聲',11,'-%'],cap:['負重','背包多背',2,'+公斤'],luk:['好運','種出、釣到好東西的機會',25,'+%']};
export const bfTxt=(k,l)=>{const b=BF[k],v=b[2]*l;return`${b[1]} ${b[3][0]}${v}${b[3].slice(1)=='%'?'%':' '+b[3].slice(1)}`};
// 料理的名字：d.種類.主料.配料.品質.效果一.效果二.幾小時.飽足.水分.心情
export const DT={soup:['fsoup',(a,b)=>a+b+'湯'],cream:['d_cream',(a,b)=>a+b+'濃湯'],pie:['egg',(a,b)=>(a=='麵'||a=='小麥'?b||'原味':a+(b=='麵'||b=='小麥'?'':b))+'煎餅'],fruit:['d_fruit',(a,b)=>a+b+'盤'],stew:['stew',(a,b)=>b?a+'燉'+b:'燉'+a],fish:['gfish',(a,b)=>'烤'+a+b],meat:['d_meat',(a,b)=>'烤'+a+b],egg:['eggs',(a,b)=>b?b+'炒蛋':'荷包蛋'],stir:['cabb',(a,b)=>'炒'+a+b]};
const sn=k=>k?SN[k]||ITEMS[k]?.n||'':'';
function dish(k){const p=k.split('.'),t=DT[p[1]];if(!t||p.length<11)return;const q=Math.min(2,+p[4]||0),ef=[p[5],p[6]].filter(Boolean).map(e=>[e.slice(0,3),+e.slice(3)]).filter(e=>BF[e[0]]&&e[1]>0);return{n:QN[q]+t[1](sn(p[2]),sn(p[3])),w:.45,cat:'食物',food:+p[8]||0,water:+p[9]||0,mood:+p[10]||0,rot:3+q,ql:q,ic:t[0],i:'pot',ef,h:+p[7]||0,dish:1,hot:1,hp:Math.max(2,Math.round((+p[8]||0)*.16))+q*2}}
// 5.1 特別的個體。q 算幾級品質 p 價錢 f 份量
export const VR={s:{n:'迷你',q:0,p:1.2,f:.5,t:'只有正常的三分之一大'},b:{n:'巨大',q:1,p:2.4,f:2,t:'比正常的大一倍，能切出更多魚肉'},w:{n:'白化',q:2,p:5,f:1,t:'全身雪白，非常少見'},g:{n:'金色',q:2,p:9,f:1,t:'全身金色，釣一輩子也不一定會遇到'}};
const vari=(k,v)=>{const b=ITEMS[k],r=VR[v];return{...b,n:r.n+b.n,ql:r.q,q:0,base:k,ic:k,vr:v,w:b.w*(v=='s'?.4:v=='b'?1.9:1),food:Math.round(b.food*QF[r.q]*(v=='s'?.5:1)),mood:Math.max(0,b.mood||0)+r.q*3,p:Math.round((b.p||4)*r.p),fv:Math.max(1,Math.round((b.fv||1)*r.f)),d:r.t}};
const perf=k=>{const b=ITEMS[k];if(!b||b.cat!='食物'||b.raw||!b.food)return;return{...b,n:'完美的'+b.n,base:k,ic:b.ic||k,pf:1,q:0,food:Math.round(b.food*1.15),mood:(b.mood||0)+6,p:Math.round((b.p||4)*1.6),...(b.ef?{ef:b.ef.map(([e,l])=>[e,Math.min(5,l+1)]),h:(b.h||6)+1}:{})}};
function calc(k){if(k.startsWith('bp_')){const w=WEAPONS[k.slice(3)],e_=!w&&ITEMS[k.slice(3)];if(e_)return{n:e_.n+'圖紙',w:.05,cat:'書',p:220,ic:'bprint',i:'bprint',use:1,bp:k.slice(3),d:'讀完之後，就能在工作台做'+e_.n};return w&&{n:w.n+'圖紙',w:.05,cat:'書',p:w.t=='gun'?160:70,ic:'bprint',i:'bprint',use:1,bp:k.slice(3),d:'讀完之後，就能在工作台做'+w.n}}if(k.endsWith('_p')&&k[1]!='_')return perf(k.slice(0,-2));const vm=/^(f_[a-z0-9]+)_([sbwg])$/.exec(k);if(vm&&VR[vm[2]]&&QB.has(vm[1]))return vari(vm[1],vm[2]);if(k.startsWith('b.'))return mixB(k);const m=/^(.+)_([12])$/.exec(k);if(m&&QB.has(m[1])){const b=ITEMS[m[1]],q=+m[2],f=QF[q];return{...b,n:QN[q]+b.n,ql:q,q:0,base:m[1],ic:m[1],food:b.food&&Math.round(b.food*f),water:b.water&&Math.round(b.water*f),mood:Math.max(0,b.mood||0)+q*3,p:Math.round((b.p||1)*(1+q))}}return k.startsWith('d.')?dish(k):undefined}
Object.setPrototypeOf(ITEMS,new Proxy({},{get(t,k){if(typeof k!='string')return t[k];const v=k.length<90&&(k.includes('_')||k[1]=='.')?calc(k):undefined;if(v)Object.defineProperty(ITEMS,k,{value:v});return v??t[k]}}));
// 只用在圖示的模型
export const ICX={bt_mix:'bt_mix',bt_hid:'bt_hid',d_cream:'dcrm',d_fruit:'dfrt',d_meat:'dmeat'};
// g=握把 f=護木（模型座標） dur=耐用次數 noise=噪音半徑
export const WEAPONS={
 fist:{n:'徒手',t:'melee',dmg:9,rate:.62,range:1.35,arc:.9,w:0,sta:3},
 knife:{n:'獵刀',t:'melee',dmg:26,rate:.5,range:1.4,arc:.8,w:.3,p:25,m:'knife',dur:45,sta:3}, hammerw:{n:'大鐵鎚',sc:2,t:'melee',dmg:58,rate:1,range:1.75,arc:1.1,w:3,p:45,m:'hammer',dur:120,sta:9}, crow:{n:'撬棍',t:'melee',dmg:34,rate:.72,range:1.7,arc:1.1,w:1.6,p:35,m:'crow',dur:170,sta:6}, wrenchw:{n:'大扳手',sc:1.35,t:'melee',dmg:28,rate:.6,range:1.45,arc:1,w:1.2,p:18,m:'wrench',dur:110,sta:5},
 machete:{n:'開山刀',t:'melee',dmg:40,rate:.58,range:1.7,arc:1.1,w:.9,p:45,m:'machete',dur:75,sta:5}, bat:{n:'鐵絲球棒',t:'melee',dmg:42,rate:.75,range:1.9,arc:1.4,w:1.5,p:40,m:'bat',dur:80,sta:7}, axe:{n:'消防斧',t:'melee',dmg:70,rate:.98,range:1.9,arc:1.15,w:2.6,p:80,m:'axe',dur:95,sta:9}, spear:{n:'木矛',t:'melee',dmg:36,rate:.75,range:2.4,arc:.5,w:1.2,m:'spear',dur:28,sta:5}, shovel:{n:'鐵鏟',t:'melee',dmg:36,rate:.85,range:2,arc:1.2,w:2,p:30,m:'shovel',dur:90,sta:7},
 pistol:{n:'制式手槍',t:'gun',dmg:26,rate:.26,range:17,mag:12,ammo:'a9',spr:.05,rel:1.4,s:'g_pistol',w:1,p:180,m:'hgun',g:[-.06,.05],muz:.13,noise:38}, revolver:{n:'左輪手槍',t:'gun',dmg:54,rate:.55,range:19,mag:6,ammo:'a9',spr:.04,rel:2.1,s:'g_45',w:1.2,p:290,m:'revolver',g:[-.1,.03],muz:.15,noise:44},
 smg:{n:'衝鋒槍',t:'gun',dmg:18,rate:.09,range:15,mag:32,ammo:'a9',spr:.09,rel:1.8,s:'g_smg',auto:1,w:2.6,p:520,m:'smg',g:[-.17,.1],f:[.03,.2],muz:.31,noise:42}, shotgun:{n:'霰彈槍',t:'gun',dmg:18,pel:8,rate:.8,range:11,mag:6,ammo:'a12',spr:.18,rel:2.5,s:'g_shotgun',kick:1,w:3.4,p:380,m:'shotgun',g:[-.24,.06],f:[.16,.09],muz:.5,noise:55},
 rifle:{n:'軍用步槍',t:'gun',dmg:34,rate:.12,range:23,mag:30,ammo:'a556',spr:.05,rel:2,s:'g_rifle',auto:1,w:3.6,p:950,m:'rifle',g:[-.2,.16],f:[.15,.24],muz:.45,noise:58}, ak:{n:'突擊步槍',t:'gun',dmg:40,rate:.135,range:22,mag:30,ammo:'a556',spr:.065,rel:2.1,s:'g_762',auto:1,w:4,m:'rifle2',g:[-.3,.15],f:[.16,.27],muz:.44,noise:60}, sniper:{n:'獵用步槍',t:'gun',dmg:190,rate:1.25,range:34,mag:5,ammo:'a308',spr:.006,rel:2.6,s:'g_sniper',pierce:3,w:5,p:900,m:'sniper',g:[-.24,.07],f:[.12,.13],muz:.58,noise:65},
};
export const BUILD={
 tent:{n:'帳篷',d:'搭在野外的落腳處',cost:{tent:1},hp:999,camp:1,s:[3,4],m:'camptent',k:'營地',box:60},beacon:{n:'庇護所信標',d:'放在野外的房子裡，那棟房子就是你的第二個家',cost:{beacon:1},hp:999,camp:1,s:[1,1],m:'campbcn',k:'營地'},
 wallw:{n:'木牆',d:'擋路也擋視線，自己圍一圈據點',cost:{wood:3,nails:4},hp:320,block:1,see:1,s:[2,.5],m:'wallw',k:'據點',lv:0}, crate:{n:'儲物箱',d:'可以放 60 公斤東西',cost:{wood:5,nails:4},hp:120,block:1,s:[1,1],m:'woodc',k:'據點',box:60}, fire:{n:'營火',d:'沒電也能煮東西，會發光',cost:{wood:3},hp:80,trap:'camp',s:[1,1],m:'bonfire',k:'據點',cook:1}, planter:{n:'種植箱',d:'不用翻土，水泥地也能擺，土也乾得慢',cost:{wood:5,nails:4},hp:120,block:1,s:[2,1],m:'planter',k:'農務'}, rain:{n:'集雨桶',d:'每天 2 瓶水，下雨 6 瓶',cost:{metal:2,wood:2},hp:150,block:1,s:[1,1],m:'rainb',k:'農務'}, plot:{n:'菜圃',d:'用鋤頭或鐵鏟翻土，要在草地或泥地上',cost:{},hp:60,soil:1,s:[2,2],m:'plot',k:'農務'}, compost:{n:'堆肥桶',d:'放進生鮮和魚，一天後變成肥料',cost:{wood:4,nails:4},hp:120,block:1,s:[1,1],m:'compost',k:'農務'}, sprink:{n:'灑水器',d:'每天早上幫 4 公尺內的作物澆水。停水後要靠旁邊的集雨桶',cost:{metal:2,parts:1,wire:1},hp:60,block:1,s:[1,1],m:'sprink',k:'農務',lv:1}, coop:{n:'雞舍',d:'養 6 隻雞，每天生蛋。晚上雞會自己進屋睡',cost:{wood:8,nails:10,wire:2},hp:260,block:1,s:[3,2],m:'coop',k:'農務',live:1}, pen:{n:'畜欄',d:'養羊、豬、牛，共 4 格，牛占 2 格。要蓋在草地或泥地上',cost:{wood:12,nails:16},hp:380,block:1,s:[5,4],m:'pen',k:'農務',live:1,soil:1}, scare:{n:'稻草人',d:'9 公尺內的作物比較不會長蟲',cost:{wood:2,cloth:2},hp:60,block:1,s:[1,1],m:'scare',k:'農務'}, solar:{n:'太陽能板',d:'白天每小時充 4 度電。喪屍不會打它',cost:{metal:3,parts:4},hp:120,block:1,s:[2,1],m:'solar',k:'據點',lv:1}, genr:{n:'燃油發電機',d:'燒 1 桶汽油換 60 度電，會吵。喪屍不會打它',cost:{metal:5,parts:3},hp:200,block:1,s:[2,1],m:'genr',k:'據點',lv:2}, lamp:{n:'庭院燈',d:'便宜的照明',cost:{metal:1,parts:1},hp:60,block:1,s:[1,1],m:'lampp',k:'據點'},
 sandbag:{n:'沙包牆',d:'擋住去路，逼牠們停下來挨子彈',cost:{sand:3},hp:280,block:1,s:[2,1],m:'sandbags',k:'防禦'}, spikes:{n:'尖刺路障',d:'持續刺傷並減速，會磨損',cost:{wood:4},hp:170,trap:'spike',dps:24,slow:.45,s:[2,1],m:'spikes',k:'防禦'}, wire:{n:'蛇腹鐵絲網',d:'大幅減速，很耐用',cost:{wire:3,wood:1},hp:300,trap:'wire',dps:7,slow:.72,s:[2,1],m:'wirecoil',k:'防禦'}, mine:{n:'爆炸陷阱',d:'踩到就炸，用一次',cost:{powder:2,metal:1},hp:1,trap:'mine',boom:170,rad:3.4,s:[1,1],m:'mine',k:'防禦',lv:1}, trench:{n:'燃油溝',d:'點燃一片火海，每次耗 1 桶汽油',cost:{metal:2,wood:2},hp:999,trap:'fire',s:[3,1],m:'trench',k:'防禦',lv:1}, elec:{n:'通電柵網',d:'電擊麻痺，要有電',cost:{metal:3,wire:2,parts:2},hp:260,trap:'elec',dps:40,slow:.6,power:2,s:[2,1],m:'elecgrid',k:'防禦',lv:2}, saw:{n:'電鋸陷阱',d:'絞碎一切，很耗電也很吵',cost:{metal:5,parts:3,wood:2},hp:320,trap:'saw',dps:110,slow:.3,power:4,s:[2,1],m:'sawtrap',k:'防禦',lv:3}, sentry:{n:'自動武器站',d:'自動射擊，吃 5.56 子彈和電',cost:{metal:8,parts:7},hp:240,block:1,power:3,s:[1,1],m:'sentryb',k:'防禦',dmg:16,range:13,rate:.26,lv:4}, spot:{n:'探照燈',d:'光下的殭屍受傷 +35%',cost:{metal:3,parts:3},hp:140,block:1,power:1,s:[1,1],m:'spotb',k:'防禦',range:10,lv:1}, decoy:{n:'引誘裝置',d:'用聲音把附近屍群引過來',cost:{parts:4,wood:2},hp:420,block:1,power:1,s:[1,1],m:'decoy',k:'防禦',range:22,lv:1},
};
// sk 需要的技能等級 tool 需要的工具
export const RECIPES=[
 {id:'nails',q:15,n:'釘子 ×15',c:{metal:1},k:'材料'},{id:'cloth',q:3,n:'撕窗簾、舊衣 → 布料 ×3',c:{jacket:1},k:'材料'},{id:'sand',q:3,n:'空沙包 ×3',c:{cloth:2},k:'材料'},{id:'rope',q:1,n:'布繩 ×1',c:{cloth:3},k:'材料'},
 {id:'bandage',q:2,n:'布繃帶 ×2',c:{cloth:1},k:'醫療',anywhere:1},{id:'splint',q:1,n:'夾板 ×1',c:{wood:1,cloth:1},k:'醫療',anywhere:1},
 {w:'spear',n:'木矛',c:{wood:1,tape:1},k:'武器',anywhere:1},{w:'bat',n:'鐵絲球棒',c:{wood:2,wire:1,nails:6},k:'武器'},{id:'molo',q:2,n:'燃燒瓶 ×2',c:{fuel:1,cloth:1,empty:2},k:'武器',ret:{jerry:1}},{id:'gren',q:1,n:'土製手榴彈',c:{metal:2,powder:3},k:'武器',lv:['mech',2]},{id:'bait',q:2,n:'噪音誘餌 ×2',c:{parts:2,tape:1},k:'武器'},
 {id:'a9',q:45,n:'9mm 子彈 ×45',c:{metal:1,powder:1},k:'彈藥',lv:['gun',2]},{id:'a12',q:20,n:'霰彈 ×20',c:{metal:1,powder:1},k:'彈藥',lv:['gun',2]},{id:'a556',q:45,n:'步槍彈 ×45',c:{metal:2,powder:2},k:'彈藥',lv:['gun',3]},{id:'a308',q:15,n:'狙擊彈 ×15',c:{metal:2,powder:2},k:'彈藥',lv:['gun',3]},
 {id:'rod',q:1,n:'土製釣竿',c:{wood:1,wire:1},k:'材料',anywhere:1},{id:'hoe',q:1,n:'鋤頭',c:{wood:1,metal:1},k:'材料'},{id:'lure',q:2,n:'假餌 ×2',c:{metal:1},k:'材料'},{id:'flour',q:1,n:'麵粉（磨小麥）',c:{wheat:4},k:'材料'},{id:'feed',q:5,n:'飼料 ×5（磨玉米）',c:{corn:2},k:'材料',anywhere:1},{id:'cloth',q:3,n:'羊毛 → 布料 ×3',c:{wool:1},k:'材料'},
 {id:'engine',q:1,n:'拼湊引擎零件',c:{metal:3,parts:2,tape:1},k:'材料',lv:['mech',1]},{id:'lockpick',q:1,n:'土製開鎖工具',c:{wire:1,metal:1},k:'材料',lv:['mech',1]},
];
export const COOK=[{id:'gfish',q:1,n:'烤魚',c:{fish:1}},{id:'fsoup',q:2,n:'鮮魚湯 ×2',c:{fish:2,onion:1,water:1}},{id:'dfish',q:4,n:'燻魚乾 ×4（放很久）',c:{fish:4,wood:1}},{id:'water',q:4,n:'煮開水 ×4',c:{rawater:4}},{id:'eggs',q:1,n:'煎蛋',c:{gegg:2}},{id:'hmilk',q:1,n:'熱牛奶',c:{milk:1}},{id:'cheese',q:1,n:'起司',c:{milk:3},lv:2},{id:'jerky',q:3,n:'肉乾 ×3（放很久）',c:{meat:3,wood:1}},{id:'gspud',q:2,n:'烤地瓜 ×2',c:{spud:2}},{id:'cabb',q:2,n:'炒高麗菜 ×2',c:{lettuce:2}},{id:'steak',q:1,n:'煎牛排',c:{steakr:1}},{id:'stew',q:2,n:'罐頭燉菜 ×2',c:{can:1,canred:1,water:1}},{id:'stew',q:2,n:'蔬菜湯 ×2',c:{potato:2,onion:1,water:1}},{id:'stew',q:2,n:'田園湯 ×2',c:{tomato:2,carrot:2,water:1}},{id:'stew',q:3,n:'南瓜玉米濃湯 ×3',c:{pumpkin:1,corn:2,water:1}},{id:'egg',q:2,n:'馬鈴薯煎餅 ×2',c:{potato:2,flour:1}},{id:'bread',q:2,n:'烤麵包 ×2',c:{flour:1,water:1}},{id:'pizza',q:1,n:'自製披薩',c:{flour:1,tomato:1,cheese:1},lv:2}];
export const CROPS={tomato:{n:'番茄',days:2,y:5},carrot:{n:'紅蘿蔔',days:2,y:5},corn:{n:'玉米',days:3,y:6},pumpkin:{n:'南瓜',days:4,y:4},lettuce:{n:'高麗菜',days:1.5,y:4},spud:{n:'地瓜',days:2.5,y:7,g:'beet'},berry:{n:'草莓',days:2.5,y:7,g:'sberry',re:1.2},melon:{n:'西瓜',days:4,y:4,g:'melon'},wheat:{n:'小麥',days:2.5,y:12,g:'wheat'}};
export const SKILLS={melee:'近戰',gun:'射擊',carp:'木工',mech:'機械',cook:'烹飪',farm:'農耕',aid:'急救',sneak:'潛行',fit:'體能',fish:'釣魚',rear:'畜牧',srch:'搜索'};
export const XPL=[0,40,110,220,380,600,900,1300,1800,2500,3400];
export const ZT={
 walker:{n:'遊蕩者',hp:72,spd:1.05,dmg:7,rate:1.35,v:['z1','z2','z3','z4','z5','z6','z7','z8','z9','za'],s:1,xp:1}, crawler:{n:'蹣跚者',hp:52,spd:.62,dmg:6,rate:1.5,v:['z5','z3','z9','z1'],s:.98,xp:1}, runner:{n:'狂奔者',hp:52,spd:3.2,dmg:6,rate:.9,v:['z6','z2','za','z7'],s:.98,run:1,xp:3}, brute:{n:'腫脹者',hp:260,spd:.9,dmg:18,rate:1.7,v:['z5','z3'],s:1.28,fat:1.35,xp:5,burst:1}, armor:{n:'感染特警',hp:200,spd:1.15,dmg:11,rate:1.2,v:['zswat'],s:1.06,arm:.5,xp:4,drop:'tag'}, scream:{n:'尖嘯者',hp:90,spd:1.4,dmg:5,rate:1.1,v:['z8'],s:1.02,scream:1,xp:4}, boss:{n:'暴君',hp:2860,spd:1.7,dmg:37.4,rate:1.6,v:['zswat'],s:1.75,fat:1.15,arm:.7,boss:1,xp:60},
 rat:{n:'感染老鼠',hp:1,spd:4.3,dmg:3.4,rate:1.25,v:['rat'],s:.3,rat:1,xp:.5},
};
// 聲音傳多遠（乘在原本的公尺數上）。喇叭、爆炸、誘餌照舊
export const VERS='7.3';// 標題畫面上的版本
export const NZK={step:.8,hit:.8,build:.8,hammer:.8,bang:.85,break:.85,glass:.85,voice:.8,gun:.9,car:.88,crash:.9};
export const HORDES=[{day:3,n:'便利街屍群',size:18,mix:{walker:9,runner:1}},{day:5,n:'地鐵站屍群',size:26,mix:{walker:8,runner:2}},{day:7,n:'體育館屍群',size:36,mix:{walker:7,runner:2,brute:1}},{day:9,n:'高速公路屍群',size:44,mix:{walker:6,runner:2,armor:2,scream:1}},{day:11,n:'市政廳屍群',size:50,mix:{walker:6,runner:3,armor:2,brute:1,scream:1}},{day:14,n:'百萬屍潮',size:68,mix:{walker:6,runner:3,armor:3,brute:2,scream:1},boss:1}];
export const PERKS={money:{n:'先見之明',d:'開局多 $400',max:5,c:3},pack:{n:'負重訓練',d:'背包多背 4 公斤',max:4,c:2},gun:{n:'射擊記憶',d:'槍械傷害 +8%，開局射擊技能 +1',max:4,c:3},hand:{n:'工兵本能',d:'建造省 8% 材料，開局木工、機械 +1',max:4,c:3},body:{n:'老兵體魄',d:'生命上限 +10，耐力消耗 -6%',max:5,c:2},immune:{n:'抗體',d:'被咬後感染機率 -12%，惡化變慢',max:4,c:4},clue:{n:'記得的地方',d:'開局就知道 2 個藏匿點的位置',max:3,c:3},gear:{n:'床底的箱子',d:'開局帶手槍和 48 發子彈，再升一級換成霰彈槍',max:2,c:5}};
export const STORY={
 intro:['你記得很清楚。第十四天的夜裡，彈匣空了，門也倒了。','然後你醒了。早上八點，陽光照在你自己家的地板上。','電視還在播天氣預報。再過十一個小時，晚上七點，這座小鎮就會死。','這一次整座鎮你都能去。開車出門，把該拿的拿回來，老兵。'],
 d:{1:'收音機斷斷續續：「……軍方頻道仍在運作……任何倖存者……待在屋子裡……等待進一步的消息……」',2:'天亮了。街上安靜得不正常。那些昨天還在遛狗的鄰居，現在在院子裡搖搖晃晃地站著。',4:'門口的早報比平常厚。頭版寫著怎麼離開這裡，還有怎麼讓這一切停下來。',6:'收音機：「感染源頭指向恆生生技大樓地下的培養槽。如果有人能炸掉它……」',8:'屍群開始往同一個方向移動。你認得這個方向。',10:'夜空裡有直升機飛過。它沒有停，可是它在找人。',12:'地圖上所有的紅點，正在匯成一個。',14:'第十四天。你上一次死去的那個晚上。'},
};
// 戰利品表：[物品, 權重, 最少, 最多]。w: 開頭是武器
export const LOOT={
 fridge:{n:[2,5],t:[['steakr',3,1,2],['cheese',3,1,1],['butter',2,1,1],['gegg',2.5,2,5],['milk',2,1,2],['berry',2,1,4],['lemon',2,1,3],['tomato',4,1,3],['carrot',3,1,3],['soda',5,1,3],['water',4,1,2],['pizza',1,1,1],['cake',1,1,1],['jam',2,1,1],['pickle',2,1,1]]},
 kitchen:{n:[1,4],t:[['can',6,1,3],['canred',5,1,3],['ramen',5,1,3],['bread',3,1,1],['flour',2,1,1],['potato',4,1,4],['onion',4,1,3],['cookie',3,1,2],['chips',3,1,2],['coffee',2,1,2],['w:knife',1,1,1],['lighter',1,1,1],['wine',1,1,1],['empty',3,1,2]]},
 closet:{n:[1,3],t:[['cloth',8,1,4],['jacket',1.6,1,1],['bag1',1.4,1,1],['bag2',.35,1,1],['w:bat',.5,1,1],['a9',.8,8,20],['w:pistol',.25,1,1],['watch',1,1,1],['novel',1,1,1]]},
 drawer:{n:[1,3],t:[['bandage',2,1,2],['pills',2,1,1],['lighter',2,1,1],['smokes',3,1,2],['tape',3,1,1],['flash',1.4,1,1],['cloth',4,1,2],['novel',2,1,1],['candy',2,1,2],['a9',.8,6,18],['w:knife',.5,1,1],['watch',2,1,1],['parts',1,1,1],['sdriver',.7,1,1],['note',1.5,1,1]]},
 bath:{n:[1,3],t:[['bandage',5,1,2],['alcohol',3,1,1],['pills',4,1,1],['vita',3,1,1],['antib',.6,1,1],['cloth',3,1,2]]},
 books:{n:[1,3],t:[['novel',8,1,1],['bk_carp',2,1,1],['bk_mech',2,1,1],['bk_cook',2,1,1],['bk_farm',2,1,1],['bk_aid',2,1,1],['bk_gun',1,1,1],['bk_fish',1.6,1,1],['note',1.4,1,1]]},
 tools:{n:[2,4],t:[['nails',7,8,24],['wood',6,1,4],['metal',5,1,3],['tape',4,1,2],['wire',3,1,2],['hammer',2.2,1,1],['saw',2,1,1],['sdriver',2.2,1,1],['wrench',2,1,1],['rope',2,1,1],['fuel',1.4,1,1],['jerry',1.4,1,1],['engine',1,1,1],['w:crow',1.2,1,1],['w:shovel',1,1,1],['w:axe',.7,1,1],['sand',2,1,4],['hoe',1,1,1],['rod',.9,1,1]]},
 trash:{n:[0,2],t:[['empty',6,1,3],['cloth',2,1,1],['metal',2,1,1],['can',1,1,1],['chips',1,1,1]]}, box:{n:[1,4],t:[['cloth',3,1,3],['nails',3,5,15],['can',2,1,4],['water',2,1,4],['parts',2,1,2],['tape',2,1,2],['novel',1,1,1],['empty',2,1,4],['sand',2,2,5],['ramen',2,1,4]]},
 desk:{n:[1,3],t:[['novel',2,1,1],['tape',2,1,1],['parts',3,1,1],['candy',2,1,2],['coffee',2,1,1],['smokes',2,1,1],['pills',1,1,1],['flash',1,1,1],['note',1.8,1,1]]}, corpse:{n:[0,2],t:[['note',.8,1,1],['smokes',3,1,1],['watch',3,1,1],['candy',2,1,1],['cloth',4,1,1],['lighter',1,1,1],['bandage',1.5,1,1],['a9',1,4,10],['pills',1,1,1],['w:knife',.3,1,1]]}, trunk:{n:[0,3],t:[['jerry',2,1,1],['fuel',1,1,1],['wrench',2,1,1],['tape',2,1,1],['water',2,1,3],['rope',2,1,1],['cloth',2,1,2],['w:crow',1,1,1],['w:bat',.7,1,1],['engine',1,1,1],['flash',1,1,1],['bag1',.6,1,1],['rod',.8,1,1],['lure',.8,1,2]]},
 mart:{n:[4,8],shop:1,t:[['can',6,2,6],['canred',6,2,6],['ramen',5,2,6],['chips',4,1,4],['candy',4,1,4],['choco',4,1,4],['cookie',4,1,4],['bread',3,1,3],['flour',3,1,3],['jam',2,1,2],['pickle',2,1,2],['coffee',2,1,3],['bandage',1,1,2],['lighter',1,1,1]]}, cooler:{n:[4,7],shop:1,t:[['water',8,2,8],['soda',7,2,8],['wine',2,1,2],['cheese',2,1,2],['steakr',2,1,2],['butter',2,1,2],['gegg',3,3,8],['milk',3,1,4],['cmeat',2,1,3],['pmeat',2,1,3],['berry',2,1,4],['cake',1,1,1]]}, veg:{n:[2,3],shop:1,t:[['potato',4,3,8],['onion',4,2,6],['tomato',4,2,6],['carrot',4,2,6],['corn',4,2,6],['lemon',2,1,5],['pumpkin',1,1,1]]}, till:{n:[0,2],t:[['smokes',4,1,3],['candy',4,1,3],['lighter',3,1,1],['watch',1,1,1]]},
 hard:{n:[4,7],shop:1,t:[['nails',6,20,60],['wood',7,4,10],['metal',4,2,6],['wire',4,2,5],['tape',4,1,4],['hammer',2,1,1],['saw',2,1,1],['sdriver',2,1,1],['wrench',2,1,1],['rope',2,1,3],['sand',3,4,10],['jerry',2,1,2],['w:crow',1.4,1,1],['w:axe',1,1,1],['w:shovel',1,1,1],['cutter',1.2,1,1],['flash',1,1,1],['watering',2.4,1,1],['hoe',2.4,1,1],['rod',2.2,1,1],['lure',1.6,1,3],['fert',2,1,4],['feed',2.4,4,10]]}, pharm:{n:[4,7],shop:1,t:[['bandage',7,2,6],['alcohol',5,1,4],['pills',5,1,4],['vita',4,1,4],['aid',2,1,2],['antib',1.6,1,2]]}, seeds:{n:[6,7],shop:1,t:[['s_lettuce',4,2,4],['s_spud',4,2,4],['s_berry',2,1,3],['s_melon',2,1,3],['s_wheat',3,2,5],['fert',2,1,3],['s_tomato',4,1,4],['s_carrot',4,1,4],['s_corn',3,1,3],['s_pumpkin',3,1,3],['bk_farm',1,1,1]]}, ward:{n:[1,4],t:[['bandage',6,1,4],['alcohol',4,1,2],['pills',4,1,2],['antib',1.8,1,1],['aid',1.4,1,1],['cloth',3,1,3],['vita',2,1,1],['splint',1,1,1]]},
 ammo:{n:[3,5],shop:1,t:[['a9',6,30,90],['a12',5,12,36],['a556',3,30,60],['a308',3,10,20],['powder',8,3,8],['bk_gun',1,1,1]]}, guns:{n:[1,2],shop:1,t:[['w:pistol',4,1,1],['w:revolver',2,1,1],['w:shotgun',3,1,1],['w:sniper',2,1,1],['w:smg',.8,1,1],['w:rifle',.7,1,1],['w:machete',2,1,1],['w:knife',2,1,1]]}, armory:{n:[2,4],t:[['a9',5,24,60],['a12',4,10,24],['a556',3,20,60],['vest',1.6,1,1],['helm',1.6,1,1],['w:pistol',2,1,1],['w:shotgun',2,1,1],['w:smg',1,1,1],['w:rifle',.8,1,1],['tag',1,1,1],['gren',.6,1,2]]}, elecs:{n:[3,6],shop:1,t:[['parts',9,2,6],['wire',4,1,4],['flash',2,1,2],['tape',2,1,2],['sdriver',1,1,1],['bk_mech',1,1,1]]}, army:{n:[2,4],t:[['mre',5,1,4],['a556',5,30,90],['a9',3,30,60],['gren',2,1,2],['powder',6,3,7],['aid',2,1,1],['antib',1,1,1],['vest',1,1,1],['helm',1,1,1],['fuel',2,1,2],['bag2',1,1,1],['w:ak',.6,1,1],['w:rifle',.8,1,1],['tag',2,1,2]]}, food:{n:[2,5],t:[['burger',4,1,2],['potato',4,2,5],['steakr',3,1,3],['cmeat',2,1,3],['pmeat',2,1,2],['gegg',2,2,6],['onion',3,1,4],['can',3,1,4],['flour',3,1,2],['coffee',3,1,3],['w:knife',2,1,1],['soda',3,1,4]]}, ware:{n:[2,6],t:[['wood',5,3,8],['metal',5,2,6],['parts',3,1,4],['wire',3,1,4],['nails',4,20,50],['can',3,3,8],['water',3,3,8],['cloth',3,2,6],['fuel',2,1,2],['engine',2,1,2],['sand',3,4,10],['rope',2,1,2]]}, labs:{n:[1,3],t:[['serum',1.4,1,1],['antib',3,1,2],['alcohol',3,1,2],['parts',3,1,3],['pills',2,1,2],['powder',2,1,3]]}, farm:{n:[2,4],t:[['s_tomato',3,1,3],['s_corn',3,1,3],['s_carrot',3,1,3],['s_pumpkin',3,1,2],['rope',3,1,2],['fuel',3,1,2],['w:shovel',2,1,1],['w:axe',1.4,1,1],['wood',3,2,6],['wire',2,1,3],['watering',2,1,1],['hoe',2.4,1,1],['s_spud',3,2,4],['s_wheat',3,2,6],['s_melon',2,1,3],['fert',2.4,1,4],['feed',4,3,8],['bk_rear',.8,1,1],['w:sniper',.35,1,1]]}, school:{n:[0,3],t:[['bag1',2,1,1],['candy',4,1,2],['novel',3,1,1],['tape',3,1,1],['cookie',3,1,2],['cloth',2,1,1]]}, mail:{n:[0,1],t:[['novel',2,1,1],['candy',1,1,1],['s_tomato',2,1,1],['parts',1,1,1],['pills',1,1,1],['note',1.6,1,1]]},
};
// 家具：c 戰利品表 cap 容量 dis 拆解所得 wt 搬動重量 其他旗標決定能做什麼
export const FT={
 fridge:{n:'冰箱',m:'fridge',c:'fridge',cap:40,dis:{metal:2,parts:1},cold:1}, stovek:{n:'烤箱爐台',m:'oven',c:'trash',cap:10,dis:{metal:2,parts:1},cook:1}, ksink:{n:'流理台',m:'ksink',c:'kitchen',cap:15,dis:{wood:1,metal:1},water:1,wash:1}, kd:{n:'廚房抽屜',m:'kd',c:'kitchen',cap:20,dis:{wood:2}}, kc2:{n:'廚房櫃',m:'kc2',c:'kitchen',cap:20,dis:{wood:2}}, kup:{n:'吊櫃',m:'kc',y:1.5,c:'kitchen',cap:15,dis:{wood:2},top:1},
 dtable:{n:'餐桌',m:'table',s:[.9,1.24,.9],dis:{wood:4},wt:14}, ctable:{n:'茶几',m:'tables',s:[.85,.68,.85],dis:{wood:2},wt:8}, chair:{n:'椅子',m:'chair',sit:1,dis:{wood:1},wt:4}, sofa:{n:'沙發',m:'sofa2',sit:1,sleep:.6,c:'trash',cap:8,dis:{wood:2,cloth:3},wt:22}, sofa3:{n:'皮沙發',m:'sofa3',sit:1,sleep:.65,c:'trash',cap:8,dis:{wood:2,cloth:3},wt:24}, armch:{n:'單人沙發',m:'armch',sit:1,dis:{wood:1,cloth:2},wt:13}, tvst:{n:'電視櫃',m:'tvst',c:'drawer',cap:20,dis:{wood:3},tv:1}, tvst2:{n:'電視櫃',m:'dresser3',c:'drawer',cap:20,dis:{wood:3},tv:1}, books:{n:'書櫃',m:'books',c:'books',cap:30,dis:{wood:4},wt:24}, lampf:{n:'立燈',m:'lampf',light:1,dis:{metal:1,parts:1},wt:4}, plant:{n:'盆栽',m:'plant2',plant:1,wt:6}, plantb:{n:'大盆栽',m:'plantd',s:1.3,plant:1,wt:7}, fire:{n:'壁爐',m:'fire',cook:1,fire:1},
 bed:{n:'單人床',m:'bed',sleep:1,c:'trash',cap:10,dis:{wood:3,cloth:3},wt:26}, bedk:{n:'雙人床',m:'bedking',sleep:1.1,c:'drawer',cap:12,dis:{wood:4,cloth:4},wt:34}, bunk:{n:'上下鋪',m:'bunk',sleep:.95,c:'trash',cap:10,dis:{wood:4,cloth:3},wt:30}, night:{n:'床頭櫃',m:'night',c:'drawer',cap:10,dis:{wood:1},wt:7,lamp:1}, dresser:{n:'五斗櫃',m:'dresser',c:'closet',cap:30,dis:{wood:3},wt:22}, wardrobe:{n:'衣櫃',m:'wardrobe',c:'closet',cap:50,dis:{wood:5},wt:32}, desk:{n:'書桌',m:'deskw',c:'desk',cap:15,dis:{wood:3},wt:15,pc:1},
 toilet:{n:'馬桶',m:'toilet',toilet:1,dis:{metal:1}}, bsink:{n:'洗手台',m:'sink',c:'bath',cap:8,water:1,wash:1,dis:{metal:1},mir:1}, bath:{n:'浴缸',m:'bath',s:.92,water:1,wash:1}, shower:{n:'淋浴間',m:'shower',wash:1,water:1}, washer:{n:'洗衣機',m:'washer',c:'trash',cap:15,dis:{metal:2,parts:1},wt:28}, shelf:{n:'置物架',m:'shelf',s:.85,c:'tools',cap:50,dis:{wood:3},wt:18}, shelfn:{n:'窄架',m:'shelf1',c:'box',cap:20,dis:{wood:2},wt:10}, cbox:{n:'紙箱',m:'cbox',c:'box',cap:20,dis:{},wt:3}, bin:{n:'垃圾桶',m:'bin',c:'trash',cap:10,dis:{},wt:2}, binl:{n:'大垃圾桶',m:'binl',c:'trash',cap:20,dis:{metal:1},wt:6}, dump:{n:'子母車',m:'dumpster',c:'trash',cap:60,dis:{metal:3}}, mail:{n:'信箱',m:'mailbox',c:'mail',cap:3,dis:{metal:1}},
 wbench:{n:'工作台',m:'wbench',c:'tools',cap:40,craft:1,dis:{wood:4}}, mapt:{n:'地圖桌',m:'mapt',map:1,dis:{wood:3}}, radio:{n:'無線電桌',m:'radiot',radio:1,c:'desk',cap:10}, phone:{n:'電話',m:'phonet',phone:1}, locker:{n:'置物櫃',m:'locker',c:'closet',cap:30,dis:{metal:2}}, lockers:{n:'學生置物櫃',m:'locker',c:'school',cap:20,dis:{metal:2}}, lockera:{n:'軍用櫃',m:'locker',c:'army',cap:40,dis:{metal:2}}, acrate:{n:'軍用箱',m:'crate',c:'army',cap:60}, tcrate:{n:'工具箱',m:'crate',c:'tools',cap:60}, scrate:{n:'倉庫木箱',m:'woodc',c:'ware',cap:60,dis:{wood:3}}, gsafe:{n:'槍櫃',m:'gsafe',c:'armory',cap:50,lock:1},
 gond:{n:'貨架',m:'gondola',s:[.92,1,.95],c:'mart',cap:60,goods:1}, gondh:{n:'五金架',m:'gondola',s:[.92,1,.95],c:'hard',cap:60,goods:1}, gondp:{n:'藥品架',m:'gondola',s:[.92,1,.95],c:'pharm',cap:60,goods:1}, gonds:{n:'種子架',m:'gondola',s:[.92,1,.95],c:'seeds',cap:60,goods:1}, gonde:{n:'電器架',m:'gondola',s:[.92,1,.95],c:'elecs',cap:60,goods:1}, gonda:{n:'彈藥架',m:'gondola',s:[.92,1,.95],c:'ammo',cap:60,goods:1}, gondw:{n:'倉儲架',m:'gondola',s:[.92,1.2,.95],c:'ware',cap:80,goods:1}, grack:{n:'槍架',m:'rack',c:'guns',cap:40,goods:1}, cooler:{n:'冷藏櫃',m:'cooler',c:'cooler',cap:50,cold:1,dis:{metal:3,parts:2}}, vegb:{n:'蔬果箱',m:'vegt',c:'veg',cap:20}, vegb2:{n:'蔬果箱',m:'vegc',c:'veg',cap:20}, vegb3:{n:'蔬果箱',m:'vegp',c:'veg',cap:20}, counter:{n:'櫃台',m:'counter',c:'till',cap:20,till:1}, vend:{n:'自動販賣機',m:'vend',c:'cooler',cap:20,vend:1,dis:{metal:3,parts:2}},
 stove:{n:'餐廳爐台',m:'stove',s:1.05,cook:1,dis:{metal:3}}, ktable:{n:'料理台',m:'kitcd',c:'food',cap:30,dis:{metal:2}}, clothr:{n:'餐桌',m:'cloth',dis:{wood:3},wt:14}, stool:{n:'圓凳',m:'stool',s:[1.12,.68,1.12],sit:1,dis:{wood:1},wt:3}, bench:{n:'長椅',m:'bench',sit:1,dis:{wood:2},wt:10}, desk2:{n:'辦公桌',m:'desk2',c:'desk',cap:20,dis:{metal:1,parts:1},pc:1}, server:{n:'伺服器機櫃',m:'server',c:'elecs',cap:20,dis:{metal:2,parts:3}}, gurney:{n:'病床',m:'gurney',sleep:.8,dis:{metal:2,cloth:1},wt:16}, medcab:{n:'藥品櫃',m:'medcab',c:'ward',cap:30,dis:{metal:1}}, sdesk:{n:'課桌椅',m:'sdesk',sit:1,c:'school',cap:5,dis:{wood:1,metal:1},wt:7}, board:{n:'黑板',m:'bboard'}, pew:{n:'教堂長椅',m:'pew',sit:1,sleep:.45,dis:{wood:4},wt:25}, altar:{n:'祭壇',m:'altar',c:'drawer',cap:20,pray:1}, hay:{n:'乾草堆',m:'hay',sleep:.6,wt:18}, fshelf:{n:'農具架',m:'shelf',s:.85,c:'farm',cap:50,dis:{wood:3}}, labd:{n:'實驗桌',m:'desk2',c:'labs',cap:20,dis:{metal:1}}, tank:{n:'培養槽',m:'tankb'}, bars:{n:'牢房鐵欄',m:'bars'}, pump:{n:'加油機',m:'pump',pump:1}, slide:{n:'溜滑梯',m:'slide'}, swing:{n:'鞦韆',m:'swing'}, rug:{n:'地毯',m:'rug2',flat:1,s:1.7}, rugr:{n:'圓地毯',m:'rugr',flat:1,s:1.3},
};

// 坐的位置（以家具自己的座標算）：h 座面高 f 座面前緣 s 可以坐的格子。躺：lay [左右, 前後, 高度, 轉向]
export const SEAT={chair:{h:.39,f:.2,s:[0]},sofa:{h:.47,f:.43,s:[-.48,.48]},sofa3:{h:.46,f:.45,s:[-.78,0,.78]},armch:{h:.46,f:.45,s:[0]},stool:{h:.47,f:.18,s:[0]},bench:{h:.45,f:.24,s:[-.42,.42]},sdesk:{h:.44,f:-.1,s:[0]},pew:{h:.48,f:.2,s:[-.9,-.3,.3,.9]},toilet:{h:.5,f:.34,s:[0]}};
export const LAY={bed:[0,0,.42,0],bedk:[-.36,0,.38,0],bunk:[0,0,.42,0],gurney:[0,0,.83,1],hay:[0,0,.6,1],sofa:[0,.1,.47,1],sofa3:[0,.12,.47,1],pew:[0,.02,.48,1]};

// ================= 2.2 新增：槍、配件、裝備、食物、工具 =================
// cl 種類 rc 每發後座 act 動作 rl 裝填方式 mt 配件的位置（模型座標）
const W_=(k,o)=>Object.assign(WEAPONS[k],o);
W_('pistol',{cl:'pis',rc:.22,rl:'mag',mt:{muz:[.12,.128],sight:[-.02,.142],und:[.07,.098],mag:[-.105,.0]}});W_('revolver',{cl:'rev',rc:.5,rl:'rev',mt:{muz:[.14,.127],sight:[-.02,.137],bar:1}});
W_('smg',{cl:'smg',rc:.085,rl:'mag',mt:{muz:[.31,.296],sight:[.02,.355],und:[.17,.27],mag:[.02,0],stk:[-.3,.32],bar:1}});W_('shotgun',{cl:'sg',rc:.7,rl:'shell',act:'pump',mt:{muz:[.49,.135],sight:[-.1,.152],und:[.1,.075],mag:[.44,.1],bar:1}});
W_('rifle',{cl:'ar',rc:.11,rl:'mag',mt:{muz:[.44,.28],sight:[-.2,.362],und:[.1,.235],mag:[-.1,0],stk:[-.44,.29],bar:1}});W_('ak',{cl:'ar',rc:.14,rl:'mag',mt:{muz:[.44,.325],sight:[-.25,.385],und:[.12,.275],mag:[-.03,0],stk:[-.42,.32],bar:1}});
W_('sniper',{cl:'sr',rc:.9,rl:'bolt',act:'bolt',mt:{muz:[.57,.165],und:[.15,.115],mag:[-.1,.11],bar:1}});
Object.assign(WEAPONS,{
 apistol:{n:'全自動手槍',t:'gun',cl:'pis',dmg:22,rate:.1,range:15,mag:18,ammo:'a9',spr:.075,rel:1.5,s:'g_smg',auto:1,rc:.13,rl:'mag',w:1.1,p:360,m:'apistol',g:[-.12,.06],muz:.16,noise:40,mt:{muz:[.15,.122],sight:[0,.137],und:[.08,.078],mag:[-.13,.005],stk:[-.145,.11]}},
 magnum:{n:'大口徑手槍',t:'gun',cl:'pis',dmg:68,rate:.42,range:20,mag:8,ammo:'a9',spr:.045,rel:1.7,s:'g_mag',kick:.6,rc:.55,rl:'mag',w:1.8,p:520,m:'magnum',g:[-.1,.07],muz:.14,noise:50,mt:{muz:[.125,.172],sight:[-.02,.193],und:[.07,.11],mag:[-.115,0]}},
 pdw:{n:'微型衝鋒槍',t:'gun',cl:'smg',dmg:15,rate:.068,range:13,mag:30,ammo:'a9',spr:.105,rel:1.5,s:'g_smg',auto:1,rc:.075,rl:'mag',w:1.8,p:430,m:'pdw',g:[-.16,.13],f:[.08,.2],muz:.22,noise:40,mt:{muz:[.215,.221],sight:[-.02,.265],und:[.1,.203],mag:[.005,0],stk:[-.215,.235]}},
 smg2:{n:'戰術衝鋒槍',t:'gun',cl:'smg',dmg:22,rate:.088,range:18,mag:30,ammo:'a9',spr:.06,rel:1.8,s:'g_smg',auto:1,rc:.07,rl:'mag',w:2.9,p:760,m:'smg2',g:[-.12,.1],f:[.12,.15],muz:.37,noise:42,mt:{muz:[.355,.187],sight:[.05,.228],und:[.2,.158],mag:[.02,0],bar:1}},
 sawed:{n:'鋸短霰彈槍',t:'gun',cl:'sg',dmg:19,pel:10,rate:.28,range:8,mag:2,ammo:'a12',spr:.27,rel:1.7,s:'g_saw',kick:1.2,rc:.9,rl:'break',w:2.2,p:240,m:'sawedw',g:[-.17,.07],f:[.08,.1],muz:.3,noise:52,mt:{und:[.16,.092]}},
 combat:{n:'戰鬥霰彈槍',t:'gun',cl:'sg',dmg:19,pel:8,rate:.42,range:12,mag:8,ammo:'a12',spr:.16,rel:2.8,s:'g_shotgun',kick:1,rc:.55,rl:'shell',w:3.8,p:780,m:'combat',g:[-.22,.07],f:[.17,.1],muz:.5,noise:56,mt:{muz:[.49,.145],sight:[-.06,.163],und:[.22,.085],mag:[.44,.108],bar:1}},
 m4:{n:'特戰步槍',t:'gun',cl:'ar',dmg:36,rate:.105,range:25,mag:30,ammo:'a556',spr:.042,rel:1.9,s:'g_rifle',auto:1,rc:.095,rl:'mag',w:3.4,p:1250,m:'m4',g:[-.2,.13],f:[.14,.2],muz:.46,noise:58,mt:{muz:[.445,.235],sight:[-.04,.262],und:[.16,.205],mag:[-.02,0],bar:1}},
 bullpup:{n:'犢牛式步槍',t:'gun',cl:'ar',dmg:32,rate:.082,range:22,mag:36,ammo:'a556',spr:.055,rel:2.1,s:'g_rifle',auto:1,rc:.1,rl:'mag',w:3.3,m:'bullpup',g:[-.1,.12],f:[.14,.16],muz:.38,noise:57,mt:{muz:[.37,.228],sight:[.05,.282],und:[.22,.163],mag:[-.33,0]}},
 dmr:{n:'精準步槍',t:'gun',cl:'sr',dmg:92,rate:.36,range:31,mag:10,ammo:'a308',spr:.014,rel:2.2,s:'g_dmr',pierce:2,rc:.4,rl:'mag',w:4.6,p:1500,m:'dmr',g:[-.25,.1],f:[.08,.11],muz:.57,noise:62,sc2:1,mt:{muz:[.56,.158],und:[.13,.112],mag:[-.12,.1],bar:1}},
 amr:{n:'反器材步槍',t:'gun',cl:'sr',dmg:460,rate:1.7,range:38,mag:5,ammo:'a308',spr:.004,rel:3.2,s:'g_heavy',pierce:7,kick:1.4,rc:1.2,rl:'bolt',act:'bolt',w:9,m:'amr',g:[-.32,.22],f:[.06,.29],muz:.72,noise:80,sc2:1,boom:1,mt:{muz:[.7,.312],mag:[-.12,.22]}},
 lmg:{n:'輕機槍',t:'gun',cl:'lmg',dmg:36,rate:.078,range:24,mag:120,ammo:'a556',spr:.075,rel:4.2,s:'g_762',auto:1,rc:.075,rl:'mag',w:8.5,slow:.9,m:'lmg',g:[-.22,.15],f:[.18,.27],muz:.53,noise:64,mt:{muz:[.51,.275],sight:[0,.325],und:[.2,.25],bar:1}},
 gl:{n:'榴彈發射器',t:'gun',cl:'gl',dmg:210,rate:.9,range:22,mag:6,ammo:'a40',spr:.03,rel:3.4,s:'g_gl',kick:1,rc:.6,rl:'shell',nade:1,w:5.2,m:'gl',g:[.06,.05],f:[.2,.12],muz:.38,noise:30,mt:{sight:[.18,.198],und:[.24,.088]}},
 xbow:{n:'十字弓',t:'gun',cl:'xb',dmg:96,rate:.5,range:22,mag:1,ammo:'bolt',spr:.012,rel:1.7,s:'g_xbow',rc:.2,rl:'xbow',pierce:2,sil:1,w:2.6,p:420,m:'xbow',g:[-.18,.05],f:[.1,.07],muz:.36,noise:4,mt:{sight:[-.02,.14],und:[.12,.055],stk:[-9,0]}},
 pan:{n:'平底鍋',t:'melee',dmg:30,rate:.62,range:1.45,arc:1.2,w:1.4,p:14,m:'pan',dur:200,sta:5,bl:1}, baton:{n:'警棍',t:'melee',dmg:27,rate:.46,range:1.6,arc:1.1,w:.8,p:40,m:'baton',dur:180,sta:3.5,bl:1}, pipew:{n:'鐵水管',t:'melee',dmg:35,rate:.76,range:1.8,arc:1.2,w:2,p:12,m:'pipew',dur:160,sta:6.5,bl:1}, cleaver:{n:'剁骨刀',t:'melee',dmg:44,rate:.56,range:1.45,arc:1,w:.9,p:35,m:'cleaver',dur:80,sta:4.5},
 katana:{n:'武士刀',t:'melee',dmg:64,rate:.54,range:2.05,arc:1.35,w:1.2,p:380,m:'katana',dur:115,sta:5}, sawbat:{n:'鋸片球棒',t:'melee',dmg:58,rate:.78,range:1.95,arc:1.35,w:2,m:'sawbat',dur:95,sta:7.5}, guitar:{n:'電吉他',t:'melee',dmg:48,rate:.9,range:1.95,arc:1.5,w:3,p:60,m:'guitar',dur:40,sta:8,bl:1}, pickax:{n:'十字鎬',t:'melee',dmg:78,rate:1.05,range:1.85,arc:.9,w:3,p:45,m:'pickax',dur:130,sta:9.5}, chainsaw:{n:'電鋸',t:'melee',dmg:26,rate:.13,range:1.85,arc:.85,w:6,p:260,m:'chainsaw',dur:600,sta:1.1,saw:1,noise:30},
});
// ---- 槍枝配件。s 裝在哪 ml 乘上去的 ad 加上去的 cl 哪幾種槍能裝
export const SLOTS={muz:'槍口',bar:'槍管',sight:'瞄具',mag:'彈匣',und:'下掛',stk:'槍托'};
const M=(n,s,w,p,d,cl,ml,ad,x)=>({n,w,p,cat:'配件',i:x?.i,mod:{s,d,cl:cl.split(' '),ml:ml||{},ad:ad||{},...x}});
export const MODS={
 m_sil:M('消音器','muz',.4,320,'槍聲只傳平常的三成遠，威力少一點','pis smg ar sr lmg',{noise:.3,dmg:.95},0,{sil:1,i:'at_sil'}), m_silh:M('自製消音器','muz',.4,0,'槍聲只傳一半遠，偶爾會打裂','pis smg ar',{noise:.5,dmg:.9,spr:1.08},0,{sil:1,brk:.02,i:'at_silh'}),
 m_comp:M('槍口制退器','muz',.2,180,'連續射擊時穩很多，聲音大一點','pis smg ar lmg sr',{rc:.55,noise:1.1},0,{i:'at_comp'}), m_choke:M('縮喉管','muz',.2,140,'霰彈不容易散開，打得遠一點','sg',{spr:.62},{range:2.5},{i:'at_choke'}),
 m_long:M('加長重槍管','bar',.7,240,'威力和射程都變好','rev smg sg ar sr lmg',{dmg:1.14,range:1.15,noise:1.05},0,{i:'at_long'}),
 m_red:M('紅點鏡','sight',.2,220,'瞄得更準','pis rev smg sg ar lmg gl xb',{spr:.72},0,{i:'at_red'}), m_scope:M('四倍鏡','sight',.5,420,'射程變長、非常準，瞄準時看得更遠','ar lmg xb',{spr:.55,range:1.25},0,{sc2:1,i:'at_scope'}),
 m_ext:M('加長彈匣','mag',.3,160,'多裝一半子彈','pis smg ar sr sg',{mag:1.5,rel:1.12},0,{i:'at_ext'}), m_drum:M('彈鼓','mag',1.3,460,'裝彈量兩倍半，換起來慢','smg ar',{mag:2.5,rel:1.45},0,{i:'at_drum'}), m_fast:M('快拔彈匣套','mag',.1,150,'換彈快三分之一','pis smg ar',{rel:.65},0,{i:'at_fast'}),
 m_grip:M('前握把','und',.3,130,'連射和邊走邊打更穩','smg ar sg lmg gl',{rc:.62,mvp:.8},0,{i:'at_grip'}), m_lamp:M('戰術燈','und',.2,120,'拿著槍就有光，比手電筒亮','pis smg sg ar gl xb lmg',{},0,{lamp:1,i:'at_lamp'}), m_laser:M('雷射指示器','und',.1,260,'不用瞄也準，看得到會打在哪','pis smg sg ar xb lmg',{spr:.76,mvp:.7},0,{las:1,i:'at_laser'}), m_bip:M('兩腳架','und',.9,210,'站著不動或蹲下時，後座力和散布剩三分之一','sr lmg',{},0,{bip:1,i:'at_bip'}),
 m_stk:M('戰術槍托','stk',.6,190,'抵著肩膀打，後座力變小','pis smg ar',{rc:.68,spr:.88},0,{i:'at_stk'}),
};
Object.assign(ITEMS,MODS);
const SK=Object.keys(SLOTS);
export const modsOf=e=>e?.m?e.m.split('.').map(k=>'m_'+k).filter(k=>MODS[k]):[];
// 配件的效果寫成數字。每一項：[文字, 1 變好 0 變差]
export const CLN={pis:'手槍',rev:'左輪',smg:'衝鋒槍',sg:'霰彈槍',ar:'步槍',sr:'狙擊槍',lmg:'機槍',gl:'榴彈槍',xb:'弩',rk:'火箭筒',dt:'麻醉槍',en:'電弧槍',fl:'噴火器',fg:'信號槍',nail:'釘槍'};
const FXN={dmg:['威力',1],range:['射程',1],mag:['彈量',1],noise:['槍聲',0],spr:['子彈散開',0],rc:['後座力',0],rel:['換彈時間',0],mvp:['走動時散開',0],rate:['射擊間隔',0]};
export const modFx=k=>{const m=MODS[k]?.mod;if(!m)return[];const o=[];for(const q in FXN)if(m.ml[q]&&m.ml[q]!=1){const[n,up]=FXN[q],p=Math.round((m.ml[q]-1)*100);o.push([`${n} ${p>0?'+':'−'}${Math.abs(p)}%`,(p>0)==!!up?1:0])}if(m.ad.range)o.push([`射程 +${m.ad.range} 公尺`,1]);if(m.ad.pierce)o.push([`多打穿 ${m.ad.pierce} 隻`,1]);return o};
export const modCl=k=>{const L=MODS[k].mod.cl.filter(c=>CLN[c]);return L.length>9?'大部分的槍':L.map(c=>CLN[c]).join('、')};
export const packMods=L=>L.slice().sort((a,b)=>SK.indexOf(MODS[a].mod.s)-SK.indexOf(MODS[b].mod.s)).map(k=>k.slice(2)).join('.');
export const slotsOf=id=>{const w=WEAPONS[id];return w?.mt?SK.filter(s=>w.mt[s]&&Object.values(MODS).some(m=>m.mod.s==s&&m.mod.cl.includes(w.cl))):[]};
export const fits=(id,k)=>{const w=WEAPONS[id],m=MODS[k]?.mod;return!!(w?.mt&&m&&w.mt[m.s]&&m.cl.includes(w.cl)&&!(id=='xbow'&&m.s=='stk')&&!(k=='m_auto'&&(w.auto||w.act||w.brst)))};
// 裝上配件後的數值。同一種組合只算一次
const GC={};export function gs(e){if(!e)return WEAPONS.fist;const b=WEAPONS[e.id];if(!e.m||b.t!='gun')return b;const k=e.id+'|'+e.m;if(GC[k])return GC[k];const o={...b,mvp:b.mvp||1};let w=0;for(const i of modsOf(e)){const it=MODS[i],m=it.mod;for(const q in m.ml)o[q]=(o[q]??1)*m.ml[q];for(const q in m.ad)o[q]=(o[q]??1)+m.ad[q];for(const q of['sil','lamp','las','bip','sc2','brk','auto','ign','th','bay'])if(m[q])o[q]=m[q];if(m.slug&&b.pel){o.dmg*=b.pel*.74;o.pel=0;o.pierce=2}w+=m.gw??it.w}o.mag=Math.round(o.mag);o.dmg=Math.round(o.dmg*10)/10;o.w=+(b.w+w).toFixed(2);if(/long/.test(e.m))o.muz+=.09;if(/sil/.test(e.m))o.muz+=.15;return GC[k]=o}
// 武器放進櫃子時的代號：w:種類:耐久:配件
export const wkey=e=>{const w=WEAPONS[e.id],d=w.dur?Math.round(e.dur):'';return'w:'+e.id+(e.m?`:${d}:${e.m}`:d!==''?':'+d:'')};

// ---- 彈藥、食物、裝備、工具。sl 裝備欄 arm 防護 spd 速度 snk 腳步聲 inf 感染機率 vis 被看見的距離 gas 防毒 nv 夜視 mdu 近戰磨損 rl 換彈
Object.assign(ITEMS,{
 a40:{n:'40mm 榴彈',w:.23,cat:'彈藥',p:26,i:'a40',q:1}, bolt:{n:'弩箭',w:.06,cat:'彈藥',p:4,i:'boltp',q:5},
 apple:{n:'蘋果',w:.2,cat:'食物',food:9,water:7,mood:2,rot:12,p:2,i:'fapple'}, banana:{n:'香蕉',w:.15,cat:'食物',food:12,mood:3,rot:5,p:2,i:'fbanana'}, orange:{n:'柳橙',w:.2,cat:'食物',food:7,water:11,mood:2,rot:12,p:2,i:'forange'}, grape:{n:'葡萄',w:.3,cat:'食物',food:9,water:9,mood:5,rot:4,p:5,i:'fgrape'}, pine:{n:'鳳梨',w:1.2,cat:'食物',food:18,water:20,mood:6,rot:8,p:7,i:'fpine'},
 pap:{n:'甜椒',w:.2,cat:'食物',food:6,water:4,rot:7,p:3,i:'fpap'}, eggp:{n:'茄子',w:.3,cat:'食物',food:8,rot:7,p:3,i:'fegg'}, broc:{n:'花椰菜',w:.3,cat:'食物',food:9,rot:6,p:3,i:'fbroc'}, chili:{n:'辣椒',w:.05,cat:'食物',food:2,mood:1,rot:20,p:2,i:'fchili'}, rice:{n:'白米',w:.8,cat:'食物',food:3,p:8,i:'fbag'}, oil:{n:'食用油',w:.5,cat:'食物',food:3,p:7,i:'foil'}, honey:{n:'蜂蜜',w:.4,cat:'食物',food:16,mood:8,p:14,i:'fhoney'},
 pbut:{n:'花生醬',w:.4,cat:'食物',food:26,mood:5,p:9,i:'fpbut'}, tuna:{n:'鮪魚罐頭',w:.3,cat:'食物',food:22,p:8,i:'ftuna'}, spam:{n:'午餐肉',w:.4,cat:'食物',food:30,p:10,i:'spam'}, saus:{n:'香腸',w:.2,cat:'食物',food:16,mood:3,rot:6,p:6,i:'fsaus'}, bacon:{n:'培根',w:.2,cat:'食物',food:14,mood:4,rot:6,p:7,i:'fbacon'}, cereal:{n:'玉米片',w:.4,cat:'食物',food:22,mood:3,p:7,i:'cereal'},
 hotdog:{n:'熱狗堡',w:.25,cat:'食物',food:26,mood:7,rot:2,p:7,i:'fhotdog'}, donut:{n:'甜甜圈',w:.1,cat:'食物',food:12,mood:11,rot:4,p:4,i:'fdonut'}, sandw:{n:'三明治',w:.2,cat:'食物',food:24,mood:5,rot:2.5,p:6,i:'fsandw'}, taco:{n:'塔可餅',w:.25,cat:'食物',food:25,mood:7,rot:2,p:7,i:'ftaco'}, sushi:{n:'握壽司',w:.2,cat:'食物',food:20,mood:10,rot:1.5,p:10,i:'fsushi'}, bento:{n:'便當',w:.6,cat:'食物',food:46,mood:10,rot:2,p:14,i:'fbento'}, rball:{n:'飯糰',w:.15,cat:'食物',food:18,mood:3,rot:2.5,p:4,i:'frball'}, pudd:{n:'布丁',w:.15,cat:'食物',food:9,mood:9,rot:6,p:3,i:'fpud'}, cupc:{n:'杯子蛋糕',w:.1,cat:'食物',food:10,mood:10,rot:4,p:4,i:'fcup'}, ham:{n:'火腿',w:1,cat:'食物',food:44,mood:8,rot:25,p:20,i:'fham'}, bague:{n:'法國麵包',w:.3,cat:'食物',food:22,rot:5,p:5,i:'fbag2'},
 juice:{n:'柳橙汁',w:.5,cat:'食物',food:4,water:24,mood:4,rot:14,p:5,i:'fjuice'}, energy:{n:'能量飲料',w:.35,cat:'食物',water:14,en:26,mood:3,p:7,i:'fenergy'}, beer:{n:'啤酒',w:.5,cat:'食物',water:12,mood:15,alc:.5,p:5,i:'beer'}, teab:{n:'茶包',w:.02,cat:'食物',food:0,p:2,i:'teab'}, tea:{n:'熱茶',w:.3,cat:'食物',water:24,en:10,mood:9,rot:2,i:'ftea'}, frap:{n:'蜂蜜冰茶',w:.4,cat:'食物',water:30,en:14,mood:14,rot:2,i:'ffrap'},
 omurice:{n:'蛋包飯',w:.5,cat:'食物',food:50,mood:14,rot:3,i:'frice'}, turkey:{n:'烤全雞',w:1.4,cat:'食物',food:80,mood:24,rot:4,i:'fturkey'}, ribs:{n:'蜜汁肋排',w:.6,cat:'食物',food:58,mood:18,rot:4,i:'fribs'}, pasta:{n:'番茄肉醬麵',w:.5,cat:'食物',food:52,mood:13,rot:3,i:'fpasta'}, pie:{n:'水果派',w:.5,cat:'食物',food:34,mood:20,rot:5,i:'fpie'}, waffle:{n:'蜂蜜鬆餅',w:.2,cat:'食物',food:26,mood:15,rot:4,i:'fwaffle'},
 // 裝備
 sling:{n:'腰包',w:.4,cat:'裝備',cap:4,slot:'bag',p:25,i:'sling',one:1}, bag3:{n:'軍用大背包',w:2,cat:'裝備',cap:25,slot:'bag',p:320,i:'bag3',one:1},
 hoodie:{n:'連帽外套',w:.8,cat:'裝備',arm:.08,slot:'body',p:30,i:'hoodie',one:1}, kevlar:{n:'防彈背心',w:4,cat:'裝備',arm:.42,slot:'body',p:420,i:'kevlar',one:1}, riot:{n:'鎮暴護甲',w:7,cat:'裝備',arm:.6,spd:.95,slot:'body',i:'riotv',one:1}, ghillie:{n:'偽裝服',w:2,cat:'裝備',arm:.1,vis:.68,slot:'body',p:240,i:'ghillie',one:1}, hazmat:{n:'防護衣',w:2.5,cat:'裝備',arm:.12,gas:.5,inf:.4,slot:'body',i:'hazmat',one:1},
 cap:{n:'棒球帽',w:.1,cat:'裝備',arm:.02,slot:'head',p:10,i:'capr',one:1}, moto:{n:'安全帽',w:1.2,cat:'裝備',arm:.15,slot:'head',p:60,i:'moto',one:1}, mhelm:{n:'軍用鋼盔',w:1.5,cat:'裝備',arm:.3,wnd:.75,bom:.55,aim:.88,slot:'head',p:180,i:'mhelm',one:1}, rhelm:{n:'鎮暴頭盔',w:1.8,cat:'裝備',arm:.24,slot:'head',i:'rhelm',one:1}, nvg:{n:'夜視鏡',w:.7,cat:'裝備',arm:.02,nv:1,slot:'head',i:'nvg',one:1},
 mask:{n:'口罩',w:.02,cat:'裝備',inf:.8,slot:'face',p:4,i:'maskm',one:1}, gasm:{n:'防毒面具',w:.8,cat:'裝備',inf:.55,gas:1,arm:.03,slot:'face',p:150,i:'gasm',one:1},
 gloves:{n:'工作手套',w:.2,cat:'裝備',arm:.04,mdu:.7,slot:'hand',p:14,i:'gloves',one:1}, tglov:{n:'戰術手套',w:.2,cat:'裝備',arm:.05,rl:.86,mdu:.85,slot:'hand',p:75,i:'tglov',one:1},
 cargo:{n:'工作褲',w:.7,cat:'裝備',cap:3,arm:.03,slot:'legs',p:35,i:'cargo',one:1}, kneep:{n:'護膝',w:1,cat:'裝備',arm:.1,leg:.5,slot:'legs',p:60,i:'kneep',one:1},
 sneak:{n:'運動鞋',w:.6,cat:'裝備',spd:1.05,snk:.75,slot:'feet',p:45,i:'sneak',one:1}, boots:{n:'軍靴',w:1.4,cat:'裝備',arm:.06,spd:1.02,leg:.7,slot:'feet',p:90,i:'boots',one:1},
 // 醫療
 suture:{n:'縫合包',w:.2,cat:'醫療',p:40,i:'suture',d:'縫好最嚴重的傷口：止血、消毒，好得很快'}, tourn:{n:'止血帶',w:.1,cat:'醫療',p:18,i:'tourn',d:'一次止住全身的血，馬上生效'}, morph:{n:'嗎啡',w:.05,cat:'醫療',i:'morph',d:'生命 +25，十二小時不受傷口疼痛影響'}, adren:{n:'腎上腺素',w:.05,cat:'醫療',p:60,i:'adren',d:'九十秒內體力用不完，跑得更快'}, saline:{n:'點滴',w:.7,cat:'醫療',p:35,i:'saline',d:'水分 +40，慢慢恢復 45 生命'}, medk:{n:'軍用急救包',w:1.2,cat:'醫療',i:'medk',d:'處理所有傷口，生命 +60'},
 // 工具與投擲
 tbox:{n:'工具組',w:3.2,cat:'工具',p:95,i:'tbox',one:1,d:'抵得上鐵鎚、鋸子、螺絲起子和扳手'}, binoc:{n:'望遠鏡',w:.7,cat:'工具',p:55,i:'binoc',one:1,d:'帶在身上，鏡頭可以拉得更遠，小地圖也看得到遠處的殭屍'}, repk:{n:'武器保養組',w:.8,cat:'工具',p:45,i:'repk',use:1,d:'手上的近戰武器恢復六成耐用'},
 flare:{n:'信號彈',w:.2,cat:'投擲',p:18,i:'flares',d:'照亮一大片，也會把殭屍引過去'}, smokeb:{n:'煙霧彈',w:.4,cat:'投擲',p:40,i:'smokeb',d:'煙裡的殭屍看不到人'}, flashb:{n:'震撼彈',w:.4,cat:'投擲',p:55,i:'flashb',d:'附近的殭屍會暈四秒'}, pipeb:{n:'鐵管炸彈',w:.8,cat:'投擲',i:'pipeb',d:'比手榴彈小一點的爆炸，倒數時會吸引殭屍'},
 // 小 Boss 和大 Boss 才有的東西
 core:{n:'變異核心',w:.4,cat:'材料',i:'core',d:'從首領身上取出來的，能做最好的裝備'}, keyc:{n:'煉油廠門禁卡',w:.02,cat:'任務',i:'keyc',one:1}, trophy:{n:'巨顎',w:3,cat:'其他',mood:0,i:'trophy',one:1},
});
export const SLOTE={bag:'背包',body:'身體',head:'頭部',face:'臉',hand:'手',legs:'腿',feet:'腳'};
Object.assign(ITEMS.gren,{p:70});Object.assign(ITEMS.bait,{d:'丟出去會一直響，把附近的殭屍引過去'});
// 新食材的料理效果與新菜色
Object.assign(ING,{apple:['sta',1,'u'],banana:['sta',1.1,'u'],orange:['imm',1.3,'u'],grape:['luk',1.1,'u'],pine:['reg',1.3,'u'],pap:['spd',1,'v'],eggp:['snk',1.1,'v'],broc:['def',1.1,'v'],chili:['str',1.4,'v'],rice:['cap',.9,'r'],honey:['reg',1.4,'s'],pbut:['str',.8,'s'],tuna:['gun',1,'f'],spam:['cap',.9,'m'],saus:['sta',1,'m'],bacon:['str',1.1,'m'],ham:['def',1.4,'m'],oil:['spd',.6,'s']});
Object.assign(SN,{rice:'飯',honey:'蜂蜜',pbut:'花生',tuna:'鮪魚',oil:'',spam:'午餐肉'});
Object.assign(DT,{rice:['omurice',(a,b)=>/米|飯/.test(a)?'白飯':a+b+'炒飯'],bbq:['d_bbq',(a,b)=>a+b+'烤串'],salad:['d_salad',(a,b)=>a+b+'沙拉']});Object.assign(ICX,{d_bbq:'fskew',d_salad:'fsalad'});for(const k of['apple','banana','orange','grape','pine','pap','eggp','broc','chili'])QB.add(k);
COOK.push({id:'tea',q:2,n:'熱茶 ×2',c:{teab:1,water:1}},{id:'frap',q:2,n:'蜂蜜冰茶 ×2',c:{teab:1,honey:1,water:1},lv:1},{id:'rball',q:3,n:'飯糰 ×3',c:{rice:1,tuna:1}},{id:'sandw',q:2,n:'三明治 ×2',c:{bread:1,cheese:1,tomato:1}},{id:'omurice',q:2,n:'蛋包飯 ×2',c:{rice:1,gegg:2,tomato:1},lv:1},{id:'pasta',q:2,n:'番茄肉醬麵 ×2',c:{flour:1,canred:1,meat:1},lv:1},{id:'waffle',q:3,n:'蜂蜜鬆餅 ×3',c:{flour:1,gegg:1,honey:1},lv:1},{id:'ribs',q:2,n:'蜜汁肋排 ×2',c:{pmeat:2,honey:1},lv:2},{id:'pie',q:2,n:'水果派 ×2',c:{flour:1,apple:2,butter:1},lv:2},{id:'bento',q:2,n:'便當 ×2',c:{rice:1,gegg:1,meat:1,broc:1},lv:2},{id:'turkey',q:1,n:'烤全雞',c:{cmeat:3,oil:1,onion:1},lv:3});
// ---- 製作
RECIPES.push(
 {id:'suture',q:1,n:'縫合包',c:{cloth:1,wire:1,alcohol:1},k:'醫療',lv:['aid',1]},{id:'tourn',q:2,n:'止血帶 ×2',c:{cloth:2,metal:1},k:'醫療',anywhere:1},{id:'mask',q:2,n:'布口罩 ×2',c:{cloth:1},k:'醫療',anywhere:1},{id:'medk',q:1,n:'軍用急救包',c:{aid:1,suture:1,antib:1},k:'醫療',lv:['aid',3]},{id:'saline',q:1,n:'點滴',c:{water:1,pills:1,alcohol:1},k:'醫療',lv:['aid',2]},
 {w:'pipew',n:'鐵水管',c:{metal:2},k:'武器'},{w:'cleaver',n:'剁骨刀',c:{metal:3,wood:1},k:'武器'},{w:'sawbat',n:'鋸片球棒',c:{wood:2,metal:3,nails:8},k:'武器',lv:['mech',2]},{w:'xbow',n:'十字弓',c:{wood:4,metal:3,wire:2,rope:1},k:'武器',lv:['mech',2]},{w:'katana',n:'武士刀',c:{metal:8,core:1,cloth:2},k:'武器',lv:['mech',4]},{id:'repk',q:1,n:'武器保養組',c:{cloth:1,oil:1,metal:1},k:'武器'},
 {id:'pipeb',q:1,n:'鐵管炸彈',c:{metal:1,powder:2,tape:1},k:'武器',lv:['mech',1]},{id:'smokeb',q:2,n:'煙霧彈 ×2',c:{metal:1,powder:1,flour:1},k:'武器',lv:['mech',1]},{id:'flashb',q:1,n:'震撼彈',c:{metal:1,powder:2,parts:1},k:'武器',lv:['mech',3]},{id:'flare',q:2,n:'信號彈 ×2',c:{powder:1,tape:1,cloth:1},k:'武器'},
 {id:'bolt',q:20,n:'弩箭 ×20',c:{wood:1,metal:1},k:'彈藥',anywhere:1},{id:'a40',q:5,n:'40mm 榴彈 ×5',c:{metal:2,powder:4},k:'彈藥',lv:['gun',4]},
 {id:'m_silh',q:1,n:'自製消音器',c:{metal:2,cloth:1,tape:1},k:'改槍',lv:['mech',1]},{id:'m_ext',q:1,n:'加長彈匣',c:{metal:3,wire:1},k:'改槍',lv:['mech',2]},{id:'m_fast',q:1,n:'快拔彈匣套',c:{cloth:2,tape:2},k:'改槍'},{id:'m_grip',q:1,n:'前握把',c:{wood:1,metal:1,tape:1},k:'改槍',lv:['mech',1]},{id:'m_lamp',q:1,n:'戰術燈',c:{flash:1,tape:1},k:'改槍'},{id:'m_stk',q:1,n:'戰術槍托',c:{metal:3,cloth:1},k:'改槍',lv:['mech',2]},{id:'m_comp',q:1,n:'槍口制退器',c:{metal:3},k:'改槍',lv:['mech',2]},{id:'m_choke',q:1,n:'縮喉管',c:{metal:2},k:'改槍',lv:['mech',1]},{id:'m_long',q:1,n:'加長重槍管',c:{metal:5,parts:1},k:'改槍',lv:['mech',3]},{id:'m_bip',q:1,n:'兩腳架',c:{metal:3,wire:1},k:'改槍',lv:['mech',2]},{id:'m_laser',q:1,n:'雷射指示器',c:{parts:4,metal:1},k:'改槍',lv:['mech',3]},{id:'m_red',q:1,n:'紅點鏡',c:{parts:3,metal:1},k:'改槍',lv:['mech',3]},{id:'m_drum',q:1,n:'彈鼓',c:{metal:6,wire:2,parts:1},k:'改槍',lv:['mech',4]},{id:'m_sil',q:1,n:'消音器',c:{metal:6,core:1},k:'改槍',lv:['mech',4]},
 {id:'cargo',q:1,n:'工作褲',c:{cloth:5,rope:1},k:'裝備'},{id:'sling',q:1,n:'腰包',c:{cloth:4,rope:1},k:'裝備'},{id:'gloves',q:1,n:'工作手套',c:{cloth:3},k:'裝備'},{id:'kneep',q:1,n:'護膝',c:{cloth:2,metal:2},k:'裝備'},{id:'ghillie',q:1,n:'偽裝服',c:{cloth:6,rope:3},k:'裝備',lv:['sneak',2]},{id:'bag3',q:1,n:'軍用大背包',c:{bag2:1,cloth:6,rope:2,core:1},k:'裝備'},{id:'riot',q:1,n:'鎮暴護甲',c:{kevlar:1,metal:8,core:2},k:'裝備',lv:['mech',4]},
);
RECIPES.find(r=>r.id=='gren').lv=['mech',2];
Object.assign(BUILD,{
 wallm:{n:'鐵皮牆',d:'比木牆耐打一倍以上',cost:{metal:4,wood:1,nails:4},hp:760,block:1,see:1,s:[2,.5],m:'wallm',k:'據點',lv:2},
 bear:{n:'捕獸夾',d:'夾住一隻，牠六秒動不了。用過要走過去重新打開',cost:{metal:3,wire:1},hp:140,trap:'bear',dmg:95,s:[1,1],m:'beartrap',k:'防禦'}, cans:{n:'空罐警鈴',d:'殭屍碰到會響，告訴你從哪邊來',cost:{wire:1,empty:2},hp:80,trap:'cans',s:[2,1],m:'cansl',k:'防禦'},
 sgt:{n:'霰彈陷阱',d:'殭屍走到面前就開火，吃霰彈，不用電',cost:{metal:4,wood:2,wire:1},hp:200,block:1,s:[1,1],m:'sgtrap',k:'防禦',range:4.2,lv:1}, flmt:{n:'噴火塔',d:'對靠近的屍群噴火，每桶汽油大約噴一分鐘',cost:{metal:8,parts:4,wire:2},hp:260,block:1,s:[1,1],m:'flmb',k:'防禦',range:6,lv:3},
});
// ---- 戰利品
{const A=(t,...L)=>LOOT[t]?.t.push(...L);
A('fridge',['juice',3,1,2],['pudd',2,1,3],['apple',3,1,3],['grape',1.5,1,1],['pap',2,1,2],['broc',2,1,2],['saus',2,1,3],['bacon',2,1,2],['ham',.5,1,1],['beer',2.5,1,3],['sandw',1,1,1]);A('kitchen',['rice',3,1,2],['oil',2.4,1,1],['honey',1,1,1],['pbut',2,1,1],['tuna',4,1,3],['spam',3,1,2],['cereal',3,1,1],['teab',2.4,1,3],['banana',2,1,3],['w:pan',1,1,1],['w:cleaver',.5,1,1],['dogfd',.6,1,2]);A('hard',['dogfd',1,2,4]);
A('closet',['hoodie',2,1,1],['cap',1.4,1,1],['cargo',.9,1,1],['sneak',1.1,1,1],['sling',.8,1,1],['boots',.4,1,1],['w:guitar',.35,1,1],['w:katana',.05,1,1],['gloves',.8,1,1]);A('drawer',['mask',1.4,1,3],['binoc',.35,1,1],['m_lamp',.12,1,1],['energy',1,1,1]);A('bath',['mask',2,1,3],['tourn',1.2,1,1],['suture',.6,1,1]);
A('tools',['gloves',1.6,1,1],['w:pipew',1.4,1,1],['w:pickax',.6,1,1],['w:chainsaw',.18,1,1],['tbox',.35,1,1],['repk',.9,1,1],['m_fast',.14,1,1],['kneep',.6,1,1],['moto',.6,1,1]);A('box',['mask',1,2,5],['tuna',1.4,2,5],['energy',1.2,2,4],['moto',.4,1,1]);A('desk',['energy',1.4,1,1],['teab',1.2,1,3],['donut',1,1,2]);A('corpse',['tourn',.6,1,1],['energy',.7,1,1],['m_fast',.05,1,1]);A('trunk',['gloves',.9,1,1],['moto',.6,1,1],['flare',1.2,1,2],['tbox',.3,1,1],['binoc',.4,1,1],['cap',.6,1,1]);
A('mart',['rice',4,1,3],['oil',3,1,2],['tuna',4,2,5],['spam',3,2,4],['pbut',2,1,2],['honey',1.6,1,2],['cereal',3,1,3],['teab',2.4,2,4],['donut',3,1,3],['cupc',2,1,3],['bague',2,1,2],['mask',1.4,2,4],['dogfd',2,2,4]);A('cooler',['juice',5,2,5],['energy',5,2,6],['beer',4,2,6],['pudd',3,2,4],['bento',2,1,3],['rball',3,1,4],['sandw',3,1,3],['sushi',2,1,3],['saus',3,2,4],['bacon',2,1,3],['ham',1,1,1]);A('veg',['apple',4,3,8],['banana',4,3,8],['orange',4,3,8],['grape',2,1,3],['pap',3,2,5],['eggp',3,2,4],['broc',3,2,4],['chili',2,2,6],['pine',1.4,1,2]);LOOT.veg.n=[3,5];
A('hard',['gloves',3,1,2],['tbox',1,1,1],['kneep',1,1,1],['moto',1,1,1],['repk',1.6,1,2],['w:pipew',1.6,1,1],['w:pickax',1,1,1],['w:chainsaw',.7,1,1]);A('pharm',['mask',4,2,5],['tourn',3,1,3],['suture',2.4,1,2],['saline',2,1,2],['adren',1,1,1]);A('ward',['suture',2,1,2],['tourn',2,1,2],['saline',2.4,1,2],['adren',1,1,1],['morph',.6,1,1],['mask',3,1,4],['hazmat',.18,1,1]);
A('ammo',['bolt',3,10,20],['m_fast',2,1,1],['m_ext',2.2,1,1],['m_grip',2,1,1],['m_lamp',2,1,1],['m_choke',1.6,1,1],['m_red',1.8,1,1],['m_laser',1,1,1],['m_stk',1.4,1,1],['m_comp',1.4,1,1],['m_scope',.9,1,1],['m_long',1.1,1,1],['m_bip',1,1,1],['m_sil',.9,1,1],['m_drum',.7,1,1]);LOOT.ammo.n=[4,7];
A('guns',['w:xbow',2,1,1],['w:sawed',1.4,1,1],['w:magnum',1,1,1],['w:apistol',.8,1,1],['w:pdw',.7,1,1],['w:combat',.6,1,1],['w:dmr',.35,1,1],['ghillie',1,1,1],['binoc',1,1,1]);A('armory',['kevlar',1.2,1,1],['mhelm',.8,1,1],['w:baton',2,1,1],['w:combat',.8,1,1],['w:smg2',.8,1,1],['w:apistol',1,1,1],['m_sil',.5,1,1],['m_red',.8,1,1],['m_laser',.6,1,1],['m_lamp',1,1,1],['m_ext',.8,1,1],['flashb',1.4,1,2],['smokeb',1.4,1,2],['tglov',1,1,1],['gasm',.6,1,1]);
A('army',['kevlar',1,1,1],['mhelm',1.4,1,1],['boots',1.4,1,1],['tglov',1.2,1,1],['gasm',1,1,1],['bag3',.4,1,1],['w:m4',.5,1,1],['w:bullpup',.3,1,1],['w:dmr',.3,1,1],['m_scope',.6,1,1],['m_grip',.8,1,1],['m_drum',.4,1,1],['m_bip',.5,1,1],['m_sil',.4,1,1],['m_comp',.6,1,1],['smokeb',1.4,1,2],['flare',1.2,1,3],['medk',.6,1,1],['morph',.8,1,1],['a40',.4,1,2],['nvg',.14,1,1]);A('food',['rice',3,1,3],['oil',2.4,1,2],['saus',2,1,4],['taco',2,1,3],['hotdog',2,1,3],['pap',2,1,3],['chili',1.4,1,4],['w:pan',1.4,1,1],['w:cleaver',1.6,1,1]);A('ware',['tbox',.5,1,1],['gloves',1,1,3],['w:chainsaw',.2,1,1],['energy',1.4,3,8],['rice',1.4,2,4]);A('labs',['hazmat',.5,1,1],['gasm',.8,1,1],['adren',1,1,1],['suture',1.4,1,2]);A('farm',['honey',1.4,1,2],['gloves',1.4,1,1],['w:pickax',.8,1,1],['w:chainsaw',.4,1,1],['apple',2,2,5]);A('school',['cap',1.2,1,1],['sneak',1,1,1],['w:guitar',.4,1,1],['juice',1.4,1,2]);A('till',['donut',1.4,1,2],['energy',1,1,1]);
// 首領的箱子
LOOT.mini={n:[6,8],t:[['core',9,1,1],['m_sil',3,1,1],['m_red',2,1,1],['m_scope',2,1,1],['m_laser',2,1,1],['m_drum',2,1,1],['m_comp',2,1,1],['m_ext',2,1,1],['kevlar',2,1,1],['mhelm',2,1,1],['tglov',2,1,1],['gasm',2.4,1,1],['bag3',1,1,1],['medk',2.4,1,1],['morph',2,1,2],['adren',2,1,2],['a556',3,40,80],['a12',3,16,30],['a308',2,12,20],['a40',1.4,2,4],['w:m4',1.2,1,1],['w:bullpup',1.2,1,1],['w:smg2',1.2,1,1],['w:combat',1.2,1,1],['w:dmr',1,1,1],['w:katana',1,1,1],['tag',2,2,4]]};
LOOT.vault={n:[9,12],t:[['core',9,2,3],['w:gl',5,1,1],['w:amr',4,1,1],['w:lmg',5,1,1],['a40',6,6,12],['a308',4,20,40],['a556',4,90,180],['riot',4,1,1],['rhelm',4,1,1],['nvg',4,1,1],['m_drum',2,1,1],['m_sil',3,1,1],['m_scope',2,1,1],['serum',3,1,1],['medk',3,1,2],['parts',3,6,12],['engine',2,1,3],['fuel',3,2,4]]};
LOOT.plant={n:[2,4],t:[['fuel',5,1,3],['jerry',2,1,1],['metal',5,2,6],['parts',4,1,4],['wire',3,1,4],['powder',5,3,7],['gasm',1,1,1],['hazmat',.7,1,1],['gloves',2,1,1],['tbox',.6,1,1],['w:pickax',.8,1,1],['w:pipew',1.4,1,1],['a12',1.4,8,16],['a556',1.4,20,40],['engine',1.6,1,2],['energy',2,1,3]]};}
// ================= 2.8 新增：更多武器 =================
// 近戰：stun 暈幾秒 kd 打倒的機率 bld 流血幾秒 ign 著火幾秒 cr 多的要害機率 mx 一次打到幾隻 kn 打退的力道 grd 擋下後剩多少傷害 end 壞掉時的說法 d 特色
// 遠程：qt 沒有槍口火光也不拋殼 arw 射出去可以撿回來的東西 arp 撿得回來的機率 fl 噴火 tip 給玩家看的特色
Object.assign(WEAPONS,{
 taser:{n:'電擊棒',t:'melee',dmg:16,rate:.62,range:1.6,arc:.9,w:.7,p:170,m:'taserw',dur:70,sta:3,stun:2.6,end:'沒電了',d:'打中的殭屍會抽搐兩秒多，動不了'},
 chainw:{n:'鐵鍊',t:'melee',dmg:30,rate:.8,range:2.6,arc:1.9,w:1.8,p:22,m:'chainww',dur:200,sta:7,mx:4,kd:.14,kn:1.6,bl:1,d:'甩得很遠很寬，一次掃到四隻'},
 flail:{n:'流星錘',t:'melee',dmg:92,rate:1.35,range:2.4,arc:1.5,w:4.6,p:90,m:'flailww',dur:110,sta:12,mx:3,kd:.5,kn:3,bl:1,d:'慢，但打中多半會倒地'},
 sickle:{n:'鐮刀',t:'melee',dmg:36,rate:.5,range:1.5,arc:1.1,w:.6,p:24,m:'sicklew',dur:70,sta:3.5,bld:8,d:'割傷的殭屍會一直流血'},
 scythe:{n:'大鐮刀',t:'melee',dmg:62,rate:1.15,range:2.5,arc:2.2,w:2.8,p:95,m:'scythew',dur:70,sta:10,mx:6,bld:5,d:'大範圍橫掃，一次六隻，還會流血'},
 golf:{n:'高爾夫球桿',t:'melee',dmg:40,rate:.78,range:2,arc:1.1,w:.5,p:42,m:'golfw',dur:50,sta:5.5,cr:.25,kn:3,bl:1,d:'四分之一的機會敲中腦袋'},
 knuck:{n:'指虎',t:'melee',dmg:21,rate:.34,range:1.3,arc:.9,w:.2,p:38,m:'knuckw',dur:300,sta:2.2,cr:.1,bl:1,d:'出拳很快，不太費力，很耐用'},
 torch:{n:'火把',t:'melee',dmg:15,rate:.7,range:1.6,arc:1,w:.8,p:8,m:'torchw',dur:240,sta:4.5,ign:5,end:'燒完了',d:'拿著就有光，打中會著火。會慢慢燒完，下雨燒得更快'},
 shieldw:{n:'防暴盾',t:'melee',dmg:20,rate:.85,range:1.5,arc:1.3,w:4.5,p:260,m:'shieldww',dur:260,sta:7,mx:4,kd:.4,kn:4.5,slow:.86,grd:.3,end:'被打破了',bl:1,d:'舉著就能擋住前面七成的傷害。攻擊是用盾撞開'},
 pitch:{n:'乾草叉',t:'melee',dmg:47,rate:.82,range:2.6,arc:.55,w:1.9,p:40,m:'pitchw',dur:85,sta:6,mx:2,d:'刺得遠，殭屍還沒摸到你就先中招'},
 bow:{n:'獵弓',t:'gun',cl:'bow',qt:1,arw:'arrow',arp:.7,dmg:62,rate:.4,range:21,mag:1,ammo:'arrow',spr:.028,rel:1.15,s:'g_bow',rc:.1,rl:'bow',sil:1,w:1,p:130,m:'boww',fly:'arrow1',bow:'bow',g:[0,-.01],f:[-.12,.05],muz:.25,noise:3,tip:'沒有聲音，箭多半撿得回來。趁牠沒發現時射傷害更高'},
 cbow:{n:'複合弓',t:'gun',cl:'bow',qt:1,arw:'arrow',arp:.78,dmg:104,rate:.4,range:28,mag:1,ammo:'arrow',spr:.012,rel:1,s:'g_bow',rc:.12,rl:'bow',pierce:2,sil:1,w:1.8,p:640,m:'cboww',fly:'arrow2',bow:'cbow',g:[0,-.01],f:[-.14,.05],muz:.25,noise:3,tip:'比獵弓準也更有力，能穿過兩隻'},
 slshot:{n:'彈弓',t:'gun',cl:'bow',qt:1,dmg:22,rate:.3,range:14,mag:1,ammo:'ball',spr:.04,rel:.55,s:'g_sling',rc:.05,rl:'sling',sil:1,w:.3,p:18,m:'slingw',fly:'ball1',bow:'slshot',g:[0,-.05],f:[-.09,.13],muz:.1,noise:2,tip:'很便宜，沒有聲音，打不痛'},
 nailg:{n:'釘槍',t:'gun',cl:'nail',qt:1,dmg:15,rate:.12,range:9,mag:40,ammo:'nails',spr:.085,rel:1.7,s:'g_nail',auto:1,rc:.05,rl:'mag',w:2.4,p:150,m:'nailgw',fly:'nail1',g:[-.05,.055],muz:.19,noise:13,tip:'吃蓋東西用的釘子，聲音不大，打不遠'},
 flamet:{n:'噴火器',t:'gun',cl:'fl',qt:1,fl:1,dmg:7,rate:.07,range:8,mag:60,ammo:'fgas',spr:.1,rel:3,s:'flame',auto:1,rc:.02,rl:'mag',w:9,slow:.9,p:1400,m:'flamew',g:[-.17,.08],f:[.126,.14],muz:.5,noise:20,tip:'前面一整片都燒到，離開火焰還會繼續燒'},
 pipeg:{n:'土製獵槍',t:'gun',cl:'sg',dmg:17,pel:8,rate:.5,range:9,mag:1,ammo:'a12',spr:.17,rel:1.6,s:'g_shotgun',kick:1.2,rc:1,rl:'break',w:2,p:70,m:'pipegw',g:[-.185,.055],f:[.1,.12],muz:.46,noise:50,tip:'自己做得出來的槍，一次只能裝一發'},
 flareg:{n:'信號槍',t:'gun',cl:'fg',dmg:55,rate:.6,range:20,mag:1,ammo:'flare',spr:.02,rel:1.5,s:'g_gl',rc:.35,rl:'break',nade:'flare',w:.9,p:140,m:'flaregw',g:[-.085,.035],muz:.15,noise:26,tip:'打中會燒起來，落點亮半分鐘，會把殭屍引過去'},
 harpg:{n:'魚叉槍',t:'gun',cl:'xb',qt:1,arw:'harp',arp:.95,dmg:150,rate:.6,range:19,mag:1,ammo:'harp',spr:.014,rel:2.2,s:'g_xbow',rc:.25,rl:'xbow',pierce:4,sil:1,w:2.4,p:280,m:'harpgw',fly:'harp1',g:[-.21,.05],f:[.1,.125],muz:.6,noise:5,tip:'一次貫穿四隻，魚叉幾乎都撿得回來'},
 lever:{n:'槓桿步槍',t:'gun',cl:'sr',dmg:96,rate:.58,range:28,mag:8,ammo:'a308',spr:.016,rel:3.6,s:'g_lever',act:'lever',pierce:2,rc:.42,rl:'shell',w:3.4,p:760,m:'leverw',g:[-.225,.07],f:[.15,.125],muz:.57,noise:60,mt:{muz:[.555,.14],und:[.14,.1],bar:1},tip:'一發一發裝，隨時能停下來開火'},
 dbl:{n:'雙管獵槍',t:'gun',cl:'sg',dmg:21,pel:9,rate:.3,range:13,mag:2,ammo:'a12',spr:.14,rel:1.9,s:'g_saw',kick:1.1,rc:.85,rl:'break',w:3.2,p:360,m:'dblw',g:[-.235,.065],f:[.12,.12],muz:.56,noise:56,mt:{und:[.12,.09],bar:1},tip:'兩發很快打完，近距離很兇'},
 tommy:{n:'老式衝鋒槍',t:'gun',cl:'smg',dmg:21,rate:.082,range:16,mag:50,ammo:'a9',spr:.08,rel:2.2,s:'g_smg',auto:1,rc:.085,rl:'mag',w:4.6,p:820,m:'tommyw',g:[-.155,.055],f:[.21,.125],muz:.45,noise:45,mt:{muz:[.44,.165],sight:[-.06,.19],bar:1},tip:'大彈鼓，一次五十發'},
});
Object.assign(ITEMS,{
 arrow:{n:'箭',w:.05,cat:'彈藥',p:3,i:'arrowp',q:6,d:'獵弓和複合弓用的，射出去多半撿得回來'}, ball:{n:'鋼珠',w:.01,cat:'彈藥',p:.3,i:'ballp',q:30,d:'彈弓用的'}, harp:{n:'魚叉',w:.4,cat:'彈藥',p:14,i:'harpp',q:1,d:'魚叉槍用的'}, fgas:{n:'噴火燃料',w:.05,cat:'彈藥',p:1.2,i:'fgasp',q:60,d:'噴火器用的。工作台可以用汽油調'},
 tkn:{n:'飛刀',w:.15,cat:'投擲',p:15,i:'tknife',d:'沒有聲音，大多撿得回來'},
});
// 槍和槍彈比較少見、比較貴。弓、彈弓、釘槍和自己做的不算
for(const[k,d]of Object.entries({knife:'輕，出手快',hammerw:'很重，一下就把牠們打退',crow:'很耐用，撬門撬箱子都用得到',wrenchw:'小把、結實，敲起來很順手',machete:'出手快，砍得痛',bat:'揮得寬，一次三隻',axe:'一下很重，也能拿來撬門',spear:'刺得遠，但很快就斷',shovel:'能打也能挖地',pan:'很耐打，敲下去很響',baton:'輕、快、耐用',pipew:'便宜又耐用',cleaver:'近身砍得很深',katana:'最利的一把，又快又寬',sawbat:'揮得寬，也很痛',guitar:'一次掃一片，很快就壞',pickax:'一下最重，但很慢',chainsaw:'按住會一直鋸，要加油，很吵'}))WEAPONS[k].d=d;
W_('xbow',{qt:1,fly:'bolt1',arw:'bolt',arp:.62,tip:'聲音很小，弩箭多半撿得回來。趁牠沒發現時射傷害更高'});
export const FIRE=k=>{const w=WEAPONS[k];return!!(w&&w.t=='gun'&&!w.qt&&k!='pipeg'&&k!='flareg')};
export const AMR=new Set(['a9','a12','a556','a308','a40']);
for(const k in WEAPONS)if(FIRE(k)&&WEAPONS[k].p&&!['lever','dbl','tommy'].includes(k))WEAPONS[k].p=Math.round(WEAPONS[k].p*1.2/10)*10;
for(const[k,p]of[['a9',.9],['a12',2.3],['a556',1.9],['a308',4.4],['a40',32],['powder',18]])ITEMS[k].p=p;

RECIPES.push(
 {w:'slshot',n:'彈弓',c:{wood:1,cloth:1,tape:1},k:'武器',anywhere:1},{w:'torch',n:'火把',c:{wood:1,cloth:2},k:'武器',anywhere:1},{w:'bow',n:'獵弓',c:{wood:3,rope:1,tape:1},k:'武器'},{w:'chainw',n:'鐵鍊',c:{metal:4},k:'武器'},{w:'knuck',n:'指虎',c:{metal:2},k:'武器',lv:['mech',1]},{w:'sickle',n:'鐮刀',c:{metal:2,wood:1},k:'武器',lv:['mech',1]},{w:'pipeg',n:'土製獵槍',c:{metal:4,wood:1,wire:1,tape:1},k:'武器',lv:['mech',1]},
 {w:'scythe',n:'大鐮刀',c:{metal:4,wood:3},k:'武器',lv:['mech',2]},{w:'flail',n:'流星錘',c:{metal:8,wood:1},k:'武器',lv:['mech',2]},{w:'taser',n:'電擊棒',c:{parts:4,metal:1,tape:1},k:'武器',lv:['mech',2]},{w:'shieldw',n:'防暴盾',c:{metal:9,wire:1,cloth:1},k:'武器',lv:['mech',2]},{w:'harpg',n:'魚叉槍',c:{metal:6,wire:2,wood:1},k:'武器',lv:['mech',2]},{w:'nailg',n:'釘槍',c:{parts:5,metal:4},k:'武器',lv:['mech',3]},{w:'flamet',n:'噴火器',c:{metal:7,parts:4,wire:2,jerry:1},k:'武器',lv:['mech',4]},
 {id:'tkn',q:2,n:'飛刀 ×2',c:{metal:1,cloth:1},k:'武器',lv:['mech',1]},{id:'arrow',q:15,n:'箭 ×15',c:{wood:1,nails:4},k:'彈藥',anywhere:1},{id:'ball',q:75,n:'鋼珠 ×75',c:{metal:1},k:'彈藥'},{id:'harp',q:5,n:'魚叉 ×5',c:{metal:2,wire:1},k:'彈藥'},{id:'fgas',q:150,n:'噴火燃料 ×150',c:{fuel:1,tape:1},k:'彈藥',ret:{jerry:1}});
{const A=(t,...L)=>LOOT[t]?.t.push(...L);
A('closet',['w:golf',.13,1,1],['w:knuck',.08,1,1],['w:bow',.03,1,1],['w:cbow',.01,1,1],['w:tommy',.01,1,1],['w:lever',.012,1,1],['w:dbl',.015,1,1]);A('drawer',['w:slshot',.09,1,1],['ball',.14,10,25],['w:knuck',.04,1,1]);A('tools',['w:nailg',.16,1,1],['w:chainw',.36,1,1],['w:sickle',.22,1,1],['w:slshot',.13,1,1]);A('box',['w:golf',.13,1,1],['w:slshot',.13,1,1],['w:harpg',.02,1,1],['w:bow',.03,1,1],['ball',.25,10,30]);A('trunk',['w:golf',.2,1,1],['w:chainw',.28,1,1],['w:flareg',.2,1,1]);
A('hard',['w:nailg',.8,1,1],['w:chainw',1,1,1],['w:sickle',1,1,1],['w:pitch',.8,1,1],['ball',1.2,20,50]);A('guns',['w:bow',2.4,1,1],['w:cbow',1,1,1],['w:lever',1.2,1,1],['w:dbl',1.8,1,1],['w:tommy',.35,1,1],['w:flareg',1,1,1],['w:harpg',.8,1,1]);LOOT.guns.n=[2,3];A('ammo',['arrow',4,8,20],['ball',2,20,50],['harp',1,1,3],['flare',1,1,3],['tkn',1.4,2,4]);LOOT.ammo.n=[5,8];
A('armory',['w:shieldw',1.4,1,1],['w:taser',1.6,1,1],['w:flareg',.8,1,1],['w:tommy',.25,1,1]);A('army',['w:flamet',.16,1,1],['fgas',.3,20,40],['w:flareg',1,1,1],['tkn',.6,1,3]);A('farm',['w:sickle',1.8,1,1],['w:scythe',1.2,1,1],['w:pitch',2,1,1],['w:dbl',.8,1,1],['w:lever',.45,1,1],['w:bow',.6,1,1],['arrow',.8,4,10]);
A('ware',['w:nailg',.24,1,1],['w:chainw',.45,1,1],['w:pitch',.18,1,1]);A('school',['w:slshot',.5,1,1],['w:golf',.3,1,1],['w:bow',.35,1,1],['arrow',.5,4,8]);A('corpse',['w:knuck',.12,1,1],['w:taser',.08,1,1]);A('mini',['w:cbow',1.2,1,1],['w:tommy',1,1,1],['w:lever',1,1,1],['w:flamet',.7,1,1],['arrow',1.4,12,24]);A('vault',['w:flamet',3,1,1],['fgas',3,80,160]);A('plant',['w:flamet',.25,1,1],['fgas',1,20,60],['w:chainw',1,1,1],['w:flareg',.6,1,1]);}
// ---- 自己做家具。FMK：材料和需要的木工等級；k 分類
Object.assign(FT,{
 wardn:{n:'木衣櫃',m:'u_ward',cap:60,dis:{wood:4},wt:26}, shelfo:{n:'開放式層架',m:'u_shelf',cap:55,dis:{wood:3},wt:16}, shelfl:{n:'矮層架',m:'u_shelfl',cap:32,dis:{wood:2},wt:10}, drawn:{n:'邊桌抽屜',m:'u_drawer',cap:16,dis:{wood:1},wt:7}, chestw:{n:'大木箱',m:'u_chest',cap:130,dis:{wood:5,metal:1},wt:24}, wrack:{n:'武器架',m:'u_rack',cap:90,rack:1,dis:{wood:4},wt:15},
 chairr:{n:'圓背椅',m:'u_chair',sit:1,dis:{wood:1},wt:4}, bstool:{n:'高腳椅',m:'u_bstool',sit:1,dis:{wood:1},wt:4}, benchc:{n:'軟墊長椅',m:'u_bench',sit:1,dis:{wood:2,cloth:1},wt:9}, loung:{n:'布沙發椅',m:'u_loung',sit:1,dis:{wood:1,cloth:3},wt:13}, bedr:{n:'睡袋',m:'u_bedr',sleep:.72,flat2:1,dis:{cloth:3},wt:3},
 deskn:{n:'木書桌',m:'u_desk',cap:18,dis:{wood:3},wt:15}, ltable:{n:'長邊桌',m:'u_ltable',dis:{wood:2},wt:9}, xtable:{n:'交叉腳餐桌',m:'u_xtable',dis:{wood:3},wt:14}, rtable:{n:'圓餐桌',m:'u_rtable',dis:{wood:3},wt:14}, ctab2:{n:'木茶几',m:'u_ctable',dis:{wood:2},wt:8},
 stoveb:{n:'鐵桶爐',m:'u_stove',cook:1,fire:1,dis:{metal:3},wt:18}, coat:{n:'衣帽架',m:'u_coat',cap:12,dis:{wood:1},wt:4}, pottd:{n:'盆栽',m:'u_pot',plant:1,dis:{},wt:4}, bearw:{n:'熊頭標本',m:'u_bear',deco:3,dis:{},wt:4}, tgt:{n:'射擊標靶',m:'u_target',tgt:1,dis:{wood:2},wt:8}, trow:{n:'巨顎戰利品',m:'trophy',deco:8,dis:{},wt:6},
});
export const FMK={chestw:{c:{wood:7,nails:8,metal:2},lv:1,k:'收納'},shelfo:{c:{wood:5,nails:6},k:'收納'},shelfl:{c:{wood:3,nails:4},k:'收納'},wardn:{c:{wood:6,nails:8},lv:1,k:'收納'},wrack:{c:{wood:6,nails:6,cloth:1},lv:1,k:'收納'},drawn:{c:{wood:2,nails:4},k:'收納'},coat:{c:{wood:2,nails:2},k:'收納'},
 wbench:{c:{wood:6,nails:10,metal:2},k:'工作'},stoveb:{c:{metal:5,wire:1},lv:1,k:'工作'},deskn:{c:{wood:4,nails:6},k:'工作'},tgt:{c:{wood:3,nails:4,cloth:1},k:'工作'},
 bedr:{c:{cloth:5,rope:1},k:'坐臥'},bed:{c:{wood:5,nails:8,cloth:4},lv:1,k:'坐臥'},chairr:{c:{wood:2,nails:4},k:'坐臥'},bstool:{c:{wood:2,nails:3},k:'坐臥'},benchc:{c:{wood:3,nails:4,cloth:2},k:'坐臥'},loung:{c:{wood:3,nails:4,cloth:5},lv:2,k:'坐臥'},sofa:{c:{wood:4,nails:6,cloth:6},lv:2,k:'坐臥'},
 xtable:{c:{wood:4,nails:6},k:'擺設'},rtable:{c:{wood:4,nails:6},lv:1,k:'擺設'},ltable:{c:{wood:3,nails:4},k:'擺設'},ctab2:{c:{wood:3,nails:4},k:'擺設'},lampf:{c:{metal:2,parts:1,cloth:1},k:'擺設'},pottd:{c:{wood:1,fert:1},k:'擺設'},rug:{c:{cloth:6},k:'擺設'},bearw:{c:{cloth:4,wood:1,rope:1},lv:3,k:'擺設'},trow:{c:{trophy:1,wood:1},k:'擺設'}};
Object.assign(SEAT,{chairr:{h:.46,f:.2,s:[0]},bstool:{h:.78,f:.17,s:[0]},benchc:{h:.45,f:.2,s:[-.2,.2]},loung:{h:.42,f:.34,s:[0]}});Object.assign(LAY,{bedr:[0,0,.14,0]});
// ---- 首領。hp 血量 r 重新出現要幾天 wear 身上的裝備 [骨頭, 模型, x, y, z, rx, ry, rz, 大小]
const PI_=Math.PI;Object.assign(ZT,{
 b_doc:{n:'腐毒醫師',hp:1235,spd:1.35,dmg:17.6,rate:1.5,v:['zhaz'],s:1.32,arm:.15,boss:1,bid:'doc',xp:30,att:'Punch_Cross',wear:[['Chest','bs_tanks',0,1.11,-.25,-.5,PI_,0,.92]]},
 b_cap:{n:'鎮暴隊長',hp:1170,spd:1.3,dmg:26.4,rate:1.6,v:['zswat'],s:1.34,fat:1.08,arm:.35,boss:1,bid:'cap',shield:1,xp:30,drop:'tag',att:'Sword_Attack',wear:[['LowerArmL','bs_shield',.52,1.32,.16,0,0,-1.57,.95],['Head','rhelm',0,1.585,.05,0,0,0,.86],['HandR','baton',-.72,1.3,.05,1.57,0,0,1.5]]},
 b_que:{n:'尖嘯女王',hp:1274,spd:1.55,dmg:16.5,rate:1.2,v:['z8'],s:1.3,boss:1,bid:'que',xp:30,att:'Zombie_Scratch',wear:[['Head','bs_jaw',0,1.46,.03,0,0,0,.95],['Chest','bs_spine',0,1.2,-.08,0,0,0,1]]},
 b_hun:{n:'潛獵者',hp:1365,spd:3.7,dmg:19.8,rate:.75,v:['zadv'],s:1.12,run:1,boss:1,bid:'hun',xp:30,att:'Zombie_Scratch',wear:[['HandR','bs_claw',-.78,1.33,.03,0,0,1.57,.8],['HandL','bs_claw',.78,1.33,.03,0,0,-1.57,.8],['Chest','bs_spine',0,1.15,-.06,0,0,0,.8]]},
 b_col:{n:'巨顎',hp:9100,spd:1.7,dmg:37.4,rate:1.9,v:['z5'],s:2.45,fat:1.28,arm:.5,boss:1,bid:'col',big:1,xp:150,att:'Sword_Attack',wear:[['HandR','bs_fist',-.74,1.32,.03,0,0,1.57,.8],['HandL','bs_fist',.74,1.32,.03,0,0,-1.57,.8],['Chest','bs_plate',0,1.28,.17,0,0,0,.95],['UpperArmL','bs_plate',.3,1.42,.0,1.57,0,1.57,.5],['UpperArmR','bs_plate',-.3,1.42,.0,1.57,0,-1.57,.5],['Chest','bs_spine',0,1.2,-.1,0,0,0,1.02],['Head','bs_jaw',0,1.5,.07,0,0,0,1.15],['UpperLegL','bs_plate',.12,.72,.09,0,0,0,.42]]},
});
Object.assign(FT,{pcrate:{n:'工業箱',m:'x_case',s:.78,c:'plant',cap:60}, pdrum:{n:'工具推車',m:'crate',c:'tools',cap:60}, vlt:{n:'廠長的保險庫',m:'x_vault',c:'vault',cap:140,vault:1}});

// ---- 改車。s 裝在哪 ml 乘上去的 ad 加上去的 on 裝了就有的功能
export const CSLOT={front:'車頭',roof:'車頂',bed:'後段',eng:'引擎',tank:'油箱',tire:'輪胎',body:'車身'};
{const C=(n,s,w,p,d,o={})=>({n,w,p,cat:'車件',i:o.i,car:{s,d,ml:o.ml||{},ad:o.ad||{},on:o.on||'',no:o.no||'',only:o.only||''}});
Object.assign(ITEMS,{
 cp_bar:C('防撞桿','front',7,160,'撞殭屍比較痛，車頭不容易壞',{i:'cp_bar',ml:{rm:1.3,rs:.5,v:.99}}),
 cp_plow:C('車頭鏟子','front',14,0,'一路鏟過去，撞殭屍幾乎不傷車，也能推開擋路的車',{i:'cp_plow',ml:{rm:1.7,rs:.12,v:.95,kq:.35,m:1.2}}),
 cp_spike:C('尖刺車頭','front',9,0,'撞下去傷害最高，但是車頭還是會壞',{i:'cp_spike',ml:{rm:2.6,rs:.65,v:.98}}),
 cp_rack:C('車頂架','roof',7,120,'後車廂多放 50 公斤',{i:'cp_rack',ad:{c:50},ml:{v:.98}}),
 cp_lbar:C('車頂探照燈','roof',4,140,'晚上照得更遠更寬',{i:'cp_lbar',on:'lb'}),
 cp_mg:C('車頂機槍','roof',15,0,'開車時也能射擊，自動對準最近的。用步槍彈',{i:'cp_mgi',on:'mg',ml:{v:.97}}),
 cp_tent:C('車頂帳篷','roof',9,180,'停好車就能睡覺',{i:'cp_tent',on:'tent',ml:{v:.96}}),
 cp_camp:C('露營廂','bed',18,0,'車上有床和爐子，能睡覺、煮東西，再多放 40 公斤',{i:'cp_camp',on:'camp',ad:{c:40},ml:{v:.92,a:.88,f:1.1,m:1.15},only:'pickup flat van deliv ambul suv suv2 truck'}),
 cp_box:C('後段工具箱','bed',10,130,'後車廂多放 80 公斤',{i:'cp_box',ad:{c:80},ml:{v:.97},only:'pickup flat van deliv ambul suv suv2 truck'}),
 cp_turbo:C('渦輪引擎','eng',6,380,'跑得更快、起步更猛，比較耗油也比較吵',{i:'cp_turbo',ml:{v:1.13,a:1.32,f:1.2,nz:1.2}}),
 cp_quiet:C('消音排氣管','eng',4,150,'引擎聲只傳一半遠，比較不會引來殭屍',{i:'cp_quiet',ml:{nz:.45,v:.99}}),
 cp_eco:C('省油化油器','eng',2,120,'同樣的油多跑一半的路',{i:'cp_eco',ml:{f:.65,a:.97}}),
 cp_tank:C('加大油箱','tank',8,150,'油箱變兩倍大',{i:'cp_tank',ml:{tk:2,v:.99}}),
 cp_off:C('越野胎','tire',8,240,'草地、泥地也跑得快，雨天不打滑',{i:'cp_off',on:'grip',ad:{off:.3},no:'tractor'}),
 cp_hub:C('輪轂尖刺','tire',5,0,'開車時會割傷貼在車邊的殭屍',{i:'cp_hub',on:'hub',no:'tractor'}),
 cp_plate:C('裝甲鋼板','body',14,0,'車子受到的傷害少四成',{i:'cp_plate',on:'plate',ml:{v:.94,a:.93,m:1.15},ad:{ar:.4},no:'tractor'}),
 cp_net:C('車窗鐵網','body',5,60,'車窗不會被打破，牠們抓不到你',{i:'cp_net',on:'net',no:'tractor'}),
});
RECIPES.push(
 {id:'cp_bar',q:1,n:'防撞桿',c:{metal:6},k:'改車',lv:['mech',1]},{id:'cp_plow',q:1,n:'車頭鏟子',c:{metal:12,parts:2},k:'改車',lv:['mech',3]},{id:'cp_spike',q:1,n:'尖刺車頭',c:{metal:8,nails:20},k:'改車',lv:['mech',2]},
 {id:'cp_rack',q:1,n:'車頂架',c:{metal:5,rope:1},k:'改車',lv:['mech',1]},{id:'cp_lbar',q:1,n:'車頂探照燈',c:{parts:4,metal:2,wire:1},k:'改車',lv:['mech',1]},{id:'cp_tent',q:1,n:'車頂帳篷',c:{cloth:12,metal:3,rope:2},k:'改車',lv:['carp',1]},{id:'cp_mg',q:1,n:'車頂機槍',c:{metal:12,parts:10,wire:3,core:1},k:'改車',lv:['mech',4]},
 {id:'cp_box',q:1,n:'後段工具箱',c:{wood:6,metal:4},k:'改車',lv:['carp',1]},{id:'cp_camp',q:1,n:'露營廂',c:{wood:16,metal:8,cloth:8,parts:3},k:'改車',lv:['carp',3]},
 {id:'cp_quiet',q:1,n:'消音排氣管',c:{metal:4,cloth:2,parts:1},k:'改車',lv:['mech',2]},{id:'cp_eco',q:1,n:'省油化油器',c:{parts:4,wire:1},k:'改車',lv:['mech',2]},{id:'cp_turbo',q:1,n:'渦輪引擎',c:{engine:1,metal:4,parts:3},k:'改車',lv:['mech',4]},
 {id:'cp_tank',q:1,n:'加大油箱',c:{jerry:2,metal:3},k:'改車',lv:['mech',1]},{id:'cp_off',q:1,n:'越野胎',c:{metal:6,wire:2,tape:2},k:'改車',lv:['mech',2]},{id:'cp_hub',q:1,n:'輪轂尖刺',c:{metal:5,nails:15},k:'改車',lv:['mech',2]},
 {id:'cp_plate',q:1,n:'裝甲鋼板',c:{metal:14,nails:10},k:'改車',lv:['mech',3]},{id:'cp_net',q:1,n:'車窗鐵網',c:{metal:3,wire:4},k:'改車',lv:['mech',1]});
const A=(t,...L)=>LOOT[t]?.t.push(...L);
A('trunk',['cp_quiet',.16,1,1],['cp_lbar',.16,1,1],['cp_net',.18,1,1]);A('tools',['cp_eco',.13,1,1],['cp_tank',.13,1,1],['cp_turbo',.07,1,1],['cp_off',.1,1,1],['cp_rack',.08,1,1]);A('mini',['cp_mg',.5,1,1],['cp_turbo',.6,1,1],['cp_plate',.5,1,1]);A('vault',['cp_mg',1,1,1]);A('plant',['cp_plow',.25,1,1],['cp_turbo',.2,1,1],['cp_plate',.2,1,1],['cp_hub',.2,1,1]);
}
export const CPS=Object.keys(ITEMS).filter(k=>ITEMS[k].car);
export const cpOk=(m,k)=>{const c=ITEMS[k].car;if(/^(pickupa|trucka)$/.test(m)&&(c.s=='front'||c.s=='body'||c.s=='bed'))return false;if(m=='tractor'&&c.s=='roof')return false;return !(c.no&&c.no.split(' ').includes(m))&&!(c.only&&!c.only.split(' ').includes(m))};
// 上一輪的自己
ZT.echo={n:'上一輪的你',hp:520,spd:1.75,dmg:16.5,rate:1.15,v:['hero'],s:1.03,boss:1,bid:'echo',xp:20,att:'Punch_Cross'};
// ---- 2.6：收藏室。disp：k 能擺什麼，p 每一格 [x, y, z, 最長, 往後仰]
Object.assign(FT,{
 dfish:{n:'魚標本架',m:'dp_fish',dis:{wood:4},wt:14,disp:{k:'fish',p:[[0,.57,.05,.86],[0,1.01,.05,.86],[0,1.45,.05,.86]]}},
 dgun:{n:'展示槍架',m:'dp_gun',dis:{wood:5},wt:20,disp:{k:'gun',p:[[0,1.57,.03,1.15],[0,1.21,.03,1.15],[0,.85,.03,1.15],[0,.49,.03,1.15]]}},
 dcase:{n:'玻璃展示櫃',m:'dp_case',dis:{wood:3,metal:2},wt:24,disp:{k:'any',glass:1,p:[[-.24,1.322,0,.34],[.24,1.322,0,.34],[-.24,.842,0,.34],[.24,.842,0,.34],[-.24,.365,0,.34],[.24,.365,0,.34]]}},
 dped:{n:'戰利品台',m:'dp_ped',dis:{wood:3},wt:16,disp:{k:'trop',p:[[0,.832,0,.42],[-.52,.552,0,.42],[.52,.432,0,.42]]}},
});
Object.assign(FMK,{dfish:{c:{wood:5,nails:8},k:'收藏'},dgun:{c:{wood:6,nails:8,cloth:2},lv:1,k:'收藏'},dcase:{c:{wood:4,metal:4,parts:1,nails:6},lv:1,k:'收藏'},dped:{c:{wood:5,nails:6,cloth:2},k:'收藏'}});
Object.assign(ITEMS,{
 tr_doc:{n:'醫師的面具',w:1,cat:'收藏',i:'tr_doc',one:1,d:'腐毒醫師臉上的面具'},tr_cap:{n:'隊長的盾牌',w:3,cat:'收藏',i:'tr_cap',one:1,d:'鎮暴隊長的盾，上面滿是抓痕'},tr_que:{n:'女王的下顎',w:1,cat:'收藏',i:'tr_que',one:1,d:'尖嘯女王就是用這個叫的'},tr_hun:{n:'獵者的利爪',w:1,cat:'收藏',i:'tr_hun',one:1,d:'潛獵者的爪子，還是很利'},
 // 狗穿的
 dgv1:{n:'狗用布背心',w:.4,cat:'狗用品',p:30,i:'dgv1i',dog:'v',arm:.28,one:1,d:'少受兩成八的傷'},dgv2:{n:'狗用防彈背心',w:1.6,cat:'狗用品',p:120,i:'dgv2i',dog:'v',arm:.55,one:1,d:'少受五成五的傷'},dgl:{n:'項圈燈',w:.1,cat:'狗用品',p:35,i:'dgli',dog:'c',one:1,d:'晚上和下水道裡，牠走到哪就亮到哪'},
});
// 魚放上架子就做成標本，不能吃，也不會壞
for(const k of Object.keys(ITEMS))if(/^f_[a-z]+$/.test(k)&&ITEMS[k].fv)ITEMS['sp_'+k.slice(2)]={n:ITEMS[k].n+'標本',w:ITEMS[k].w*.7,cat:'收藏',i:ITEMS[k].i,ic:k,sp:k,d:'做好的標本，放多久都不會壞'};
RECIPES.push({id:'dgv1',q:1,n:'狗用布背心',c:{cloth:6,rope:1},k:'裝備'},{id:'dgv2',q:1,n:'狗用防彈背心',c:{vest:1,metal:2,cloth:3},k:'裝備'},{id:'dgl',q:1,n:'項圈燈',c:{flash:1,cloth:1,tape:1},k:'裝備'});

// ================= 2.7：更多魚、作物、果樹、動物、料理 =================
const F_=(n,w,food,rot,p,i,o)=>({n,w,cat:'食物',food,rot,p,i,...o});
Object.assign(ITEMS,{
 garlic:F_('大蒜',.1,3,25,2,'v_garlic'),ginger:F_('薑',.15,3,25,3,'v_ginger'),scal:F_('青蔥',.1,3,6,2,'v_scal'),soy:F_('黃豆',.2,8,60,3,'v_soy'),cane:F_('甘蔗',.6,10,15,3,'v_cane',{water:8,mood:3}),sunf:F_('葵花子',.1,7,60,3,'v_sunf',{mood:2}),
 mango:F_('芒果',.3,12,6,5,'v_mango',{water:9,mood:6}),guava:F_('芭樂',.3,13,9,3,'v_guava',{water:8,mood:3}),herb:F_('藥草',.05,1,14,8,'v_herb',{hp:5,d:'森林和水邊有野生的。可以入菜，也是做解藥的材料'}),sugar:F_('糖',.3,4,0,5,'v_sugar'),tofu:F_('豆腐',.3,16,4,5,'v_tofu'),
 dmeat:F_('鴨肉',.5,13,2,11,'v_dmeat',{raw:1,mv:1}),gomeat:F_('鵝肉',.6,15,2,13,'v_dmeat',{raw:1,mv:1}),vmeat:F_('鹿肉',.5,14,2,16,'v_vmeat',{raw:1,mv:1}),rabm:F_('兔肉',.4,12,2,10,'v_rabm',{raw:1,mv:1}),degg:F_('鴨蛋',.08,9,12,5,'v_degg',{raw:1}),
 f_lch:F_('泥鰍',.1,7,1.5,6,'w_lch',{raw:1,fv:1}),f_gra:F_('草魚',3.2,16,1.5,26,'w_gra',{raw:1,fv:4}),f_snk:F_('雷魚',1.6,14,1.5,22,'w_snk',{raw:1,fv:2}),f_ayu:F_('香魚',.2,9,1.5,14,'w_ayu',{raw:1,fv:1}),f_shr:F_('溪蝦',.1,6,1.5,8,'w_shr',{raw:1,fv:1}),f_crb:F_('毛蟹',.3,9,2,20,'w_crb',{raw:1,fv:1}),f_tur:F_('甲魚',1.4,13,3,28,'w_tur',{raw:1,fv:2}),f_stu:F_('鱘魚',16,24,2,120,'w_stu',{raw:1,fv:14}),
 f_gld:F_('金魚',.05,2,3,12,'w_gld',{raw:1,fv:1,mood:-10,d:'可以養在魚缸裡'}),f_moo:F_('月光魚',.5,12,2,60,'w_moon',{raw:1,fv:1,d:'晚上才會浮上來，身體會發光'}),f_bln:F_('盲魚',.2,8,1.5,18,'w_bln',{raw:1,fv:1,d:'只有下水道裡有，沒有眼睛'}),f_mut:F_('變種魚',1.2,13,1.5,30,'w_mut',{raw:1,fv:2,d:'下水道裡長歪的魚。煮熟就沒事，生吃會感染'}),
 // 活的動物
 a_duck:{n:'鴨',w:2.5,cat:'其他',i:'duck',live:'duck'},a_goose:{n:'鵝',w:4,cat:'其他',i:'goose',live:'goose'},a_rabbit:{n:'兔子',w:1.6,cat:'其他',i:'rabbit',live:'rabbit'},a_alpaca:{n:'羊駝',w:60,cat:'其他',i:'alpaca',live:'alpaca'},a_donkey:{n:'驢子',w:110,cat:'其他',i:'donkey',live:'donkey'},a_horse:{n:'馬',w:150,cat:'其他',i:'horse',live:'horse'},
 saddle:{n:'馬鞍',w:4,cat:'工具',p:90,i:'saddle',one:1,d:'有馬鞍才能騎馬，跑得快、沒有引擎聲、不用汽油'},
 // 料理。ef 效果 h 幾小時
 lurou:F_('滷肉飯',.5,56,3,0,'d_lurou',{mood:16,ef:[['cap',2]],h:6}),beefn:F_('牛肉麵',.7,64,2.5,0,'d_beefn',{water:20,mood:20,ef:[['str',3],['sta',1]],h:7}),popch:F_('鹽酥雞',.3,38,2,0,'d_popch',{mood:20,ef:[['spd',2]],h:5}),boba:F_('珍珠奶茶',.5,14,1.5,0,'d_boba',{water:28,en:16,mood:24,ef:[['sta',2]],h:5}),scpan:F_('蔥油餅',.3,34,3,0,'d_scpan',{mood:11,ef:[['spd',1]],h:5}),
 tcup:F_('三杯雞',.5,54,3,0,'d_tcup',{mood:18,ef:[['gun',3]],h:7}),gduck:F_('薑母鴨',.7,62,3,0,'d_gduck',{water:24,mood:22,ef:[['def',3],['reg',2]],h:8}),dumpl:F_('水餃',.4,46,3,0,'d_dumpl',{mood:13,ef:[['cap',2]],h:6}),congee:F_('鹹粥',.6,40,2.5,0,'d_congee',{water:24,mood:11,ef:[['reg',2]],h:6}),hotpot:F_('麻辣鍋',.8,66,2,0,'d_hotpot',{water:16,mood:26,ef:[['str',4]],h:6}),
 pcake:F_('鳳梨酥',.1,16,30,9,'d_pcake',{mood:13,ef:[['luk',1]],h:6}),gsaus:F_('烤香腸',.2,28,3,0,'d_gsaus',{mood:13,ef:[['sta',2]],h:5}),dsaus:F_('大腸包小腸',.4,48,2,0,'d_dsaus',{mood:17,ef:[['cap',3]],h:6}),shroy:F_('蝦仁煎',.4,40,2,0,'d_shroy',{mood:16,ef:[['luk',2]],h:6}),tangh:F_('糖葫蘆',.1,11,5,0,'d_tangh',{mood:17,ef:[['spd',1]],h:4}),
 wcake:F_('車輪餅',.1,17,4,0,'d_wcake',{mood:14,ef:[['sta',1]],h:5}),gcorn:F_('烤玉米',.3,26,3,0,'d_gcorn',{mood:11,ef:[['sta',2]],h:5}),frys:F_('炸薯條',.2,26,2,0,'d_frys',{mood:13,ef:[['cap',1]],h:5}),mice:F_('芒果冰',.5,18,.6,0,'d_mice',{water:26,mood:26,ef:[['luk',3]],h:5}),stofu:F_('臭豆腐',.4,36,3,0,'d_stofu',{mood:15,ef:[['snk',3]],h:5,d:'味道很重，殭屍比較分不出你在哪裡'}),
 crabs:F_('清蒸毛蟹',.4,42,2,0,'d_crabs',{mood:22,ef:[['def',3],['luk',1]],h:7}),eelr:F_('鰻魚飯',.5,60,2.5,0,'d_eelr',{mood:22,ef:[['str',3],['cap',1]],h:7}),ayug:F_('鹽烤香魚',.3,38,2.5,0,'d_ayug',{mood:16,ef:[['spd',3]],h:6}),fhead:F_('砂鍋魚頭',.8,58,3,0,'d_fhead',{water:26,mood:20,ef:[['cap',3],['def',1]],h:8}),turts:F_('甲魚湯',.7,48,3,0,'d_turts',{water:28,mood:14,ef:[['reg',4]],h:8}),
 soym:F_('豆漿',.5,14,3,0,'d_soym',{water:28,mood:7}),kimch:F_('泡菜',.3,12,45,5,'d_kimch',{water:3,mood:6,ef:[['imm',2]],h:6}),venis:F_('炭烤鹿排',.5,56,3,0,'d_venis',{mood:20,ef:[['spd',3],['str',1]],h:7}),burg2:F_('手作牛肉堡',.4,58,2.5,0,'d_burg2',{mood:19,ef:[['str',2],['sta',1]],h:6}),popc:F_('爆米花',.1,12,8,3,'v_popc',{mood:11}),
});
delete ITEMS.sugar.rot;
ITEMS.antler={n:'鹿角',w:2,cat:'收藏',p:60,i:'antlr',one:1,d:'公鹿的角，可以擺在收藏室'};
// 種子和樹苗。[作物, 種子的名字, 價錢, 圖示]
for(const[k,n,p,i]of[['onion','洋蔥苗',5,'onion3'],['garlic','蒜瓣',5,'garlic3'],['scal','蔥苗',4,'scal3'],['ginger','種薑',6,'ginger2'],['potato','種薯',5,'potato2'],['pap','甜椒種子',8,'pap2'],['eggp','茄子種子',8,'eggp2'],['chili','辣椒種子',7,'chili2'],['broc','花椰菜種子',7,'broc2'],['rice','稻種',8,'rice2'],['soy','黃豆種子',6,'soy2'],['cane','甘蔗苗',9,'cane2'],['sunf','向日葵種子',7,'sunf2'],['pine','鳳梨苗',14,'pine2'],['grape','葡萄苗',16,'grape2'],['shroom','菇種',9,'shroom2'],['herb','藥草苗',15,'herb2'],['teat','茶樹苗',14,'teat2'],['apple','蘋果樹苗',30,'applet1'],['orange','柳橙樹苗',30,'oranget1'],['lemon','檸檬樹苗',28,'lemont1'],['mango','芒果樹苗',36,'mangot1'],['guava','芭樂樹苗',30,'guavat1'],['banana','香蕉苗',26,'banana1']])ITEMS['s_'+k]={n,w:/t1$|banana1/.test(i)?.4:.01,cat:'種子',p,i,seed:k};
// re 收完再長幾天 tr 果樹，要種在樹穴 pl 只能種在種植箱 it 收成的東西和作物名字不同
Object.assign(CROPS,{onion:{n:'洋蔥',days:2.5,y:5},garlic:{n:'大蒜',days:2.5,y:6},scal:{n:'青蔥',days:1.5,y:7},ginger:{n:'薑',days:3,y:5},potato:{n:'馬鈴薯',days:2.5,y:7},pap:{n:'甜椒',days:3,y:5,re:1.5},eggp:{n:'茄子',days:3,y:5,re:1.5},chili:{n:'辣椒',days:2.5,y:9,re:1.2},broc:{n:'花椰菜',days:2.5,y:4},rice:{n:'水稻',days:3.5,y:3},soy:{n:'黃豆',days:3,y:8},cane:{n:'甘蔗',days:4,y:5},sunf:{n:'向日葵',days:3,y:7},pine:{n:'鳳梨',days:4.5,y:3},grape:{n:'葡萄',days:4,y:5,re:2},shroom:{n:'蘑菇',days:2,y:5,re:1.2,pl:1},herb:{n:'藥草',days:3,y:3,re:1.6},teat:{n:'茶樹',days:4,y:5,re:1.6,it:'teab'},
 apple:{n:'蘋果樹',days:6,y:8,re:2.2,tr:1},orange:{n:'柳橙樹',days:6,y:8,re:2.2,tr:1},lemon:{n:'檸檬樹',days:6,y:7,re:2,tr:1},mango:{n:'芒果樹',days:7,y:8,re:2.5,tr:1},guava:{n:'芭樂樹',days:5.5,y:7,re:2,tr:1},banana:{n:'香蕉',days:5,y:9,re:2.5,tr:1}});
for(const k of'onion potato garlic ginger scal soy cane sunf mango guava lemon herb rice f_lch f_gra f_snk f_ayu f_shr f_crb f_tur f_stu f_gld f_moo f_bln f_mut dmeat gomeat vmeat rabm degg'.split(' '))QB.add(k);
Object.assign(ING,{garlic:['imm',1.4,'v'],ginger:['def',1.2,'v'],scal:['spd',.9,'v'],soy:['cap',1.1,'v'],cane:['sta',1.1,'u'],sunf:['gun',1,'v'],mango:['luk',1.3,'u'],guava:['imm',1.4,'u'],herb:['reg',1.8,'v'],sugar:['sta',.9,'s'],tofu:['def',1.2,'v'],dmeat:['sta',1.4,'m'],gomeat:['gun',1.5,'m'],vmeat:['spd',1.9,'m'],rabm:['snk',1.3,'m'],degg:['cap',1.1,'e'],
 f_lch:['sta',1.1,'f'],f_gra:['cap',1.5,'f'],f_snk:['str',1.6,'f'],f_ayu:['spd',1.5,'f'],f_shr:['luk',1.2,'f'],f_crb:['def',1.7,'f'],f_tur:['reg',2.2,'f'],f_stu:['def',2.8,'f'],f_gld:['luk',.8,'f'],f_moo:['snk',2.6,'f'],f_bln:['snk',1.6,'f'],f_mut:['str',2.2,'f']});
Object.assign(SN,{garlic:'蒜',ginger:'薑',scal:'蔥',sugar:'',vmeat:'鹿肉',degg:'鴨蛋'});
for(const k of Object.keys(ITEMS))if(/^f_[a-z]+$/.test(k)&&ITEMS[k].fv&&!ITEMS['sp_'+k.slice(2)])ITEMS['sp_'+k.slice(2)]={n:ITEMS[k].n+'標本',w:ITEMS[k].w*.7,cat:'收藏',i:ITEMS[k].i,ic:k,sp:k,d:'做好的標本，放多久都不會壞'};
COOK.push({id:'gcorn',q:2,n:'烤玉米 ×2',c:{corn:2}},{id:'gsaus',q:2,n:'烤香腸 ×2',c:{saus:2,garlic:1}},{id:'ayug',q:2,n:'鹽烤香魚 ×2',c:{f_ayu:2}},{id:'popc',q:3,n:'爆米花 ×3',c:{corn:1,butter:1}},{id:'frys',q:2,n:'炸薯條 ×2',c:{potato:2,oil:1}},{id:'soym',q:3,n:'豆漿 ×3',c:{soy:2,sugar:1,water:2}},{id:'tofu',q:3,n:'豆腐 ×3',c:{soy:3,water:1}},{id:'sugar',q:2,n:'熬糖 ×2',c:{cane:3}},{id:'oil',q:1,n:'榨葵花油',c:{sunf:5}},{id:'kimch',q:3,n:'泡菜 ×3（放很久）',c:{lettuce:2,chili:1,garlic:1}},
 {id:'scpan',q:3,n:'蔥油餅 ×3',c:{flour:1,scal:2,oil:1},lv:1},{id:'tangh',q:3,n:'糖葫蘆 ×3',c:{berry:4,sugar:1},lv:1},{id:'wcake',q:4,n:'車輪餅 ×4',c:{flour:1,soy:1,sugar:1},lv:1},{id:'congee',q:3,n:'鹹粥 ×3',c:{rice:1,f_shr:2,water:1,scal:1},lv:1},{id:'popch',q:2,n:'鹽酥雞 ×2',c:{cmeat:2,oil:1,garlic:1},lv:1},{id:'lurou',q:3,n:'滷肉飯 ×3',c:{rice:1,pmeat:1,gegg:1,sugar:1},lv:1},{id:'dumpl',q:3,n:'水餃 ×3',c:{flour:1,pmeat:1,lettuce:1},lv:1},{id:'boba',q:2,n:'珍珠奶茶 ×2',c:{teab:1,milk:1,sugar:1,spud:1},lv:1},{id:'burg2',q:2,n:'手作牛肉堡 ×2',c:{bread:1,steakr:1,cheese:1},lv:1},{id:'crabs',q:2,n:'清蒸毛蟹 ×2',c:{f_crb:2,ginger:1},lv:1},{id:'stofu',q:2,n:'臭豆腐 ×2',c:{tofu:2,oil:1,kimch:1},lv:1},
 {id:'shroy',q:2,n:'蝦仁煎 ×2',c:{f_shr:2,gegg:2,spud:1},lv:2},{id:'dsaus',q:2,n:'大腸包小腸 ×2',c:{rice:1,saus:2,garlic:1},lv:2},{id:'mice',q:2,n:'芒果冰 ×2',c:{mango:2,milk:1,sugar:1},lv:2},{id:'pcake',q:5,n:'鳳梨酥 ×5（放很久）',c:{flour:1,butter:1,pine:1},lv:2},{id:'tcup',q:2,n:'三杯雞 ×2',c:{cmeat:2,ginger:1,garlic:1,oil:1},lv:2},{id:'eelr',q:2,n:'鰻魚飯 ×2',c:{f_eel:1,rice:1,sugar:1},lv:2},{id:'venis',q:2,n:'炭烤鹿排 ×2',c:{vmeat:2,garlic:1},lv:2},{id:'beefn',q:3,n:'牛肉麵 ×3',c:{flour:1,steakr:1,scal:1,water:1},lv:2},
 {id:'turts',q:2,n:'甲魚湯 ×2',c:{f_tur:1,ginger:1,herb:1,water:1},lv:3},{id:'fhead',q:4,n:'砂鍋魚頭 ×4',c:{f_gra:1,tofu:1,lettuce:1,water:1},lv:3},{id:'gduck',q:3,n:'薑母鴨 ×3',c:{dmeat:2,ginger:2,herb:1,water:1},lv:3},{id:'hotpot',q:4,n:'麻辣鍋 ×4',c:{chili:3,meat:2,tofu:1,lettuce:1,water:1},lv:3});
// 食譜分類
const KC_={飲料:'water tea frap hmilk boba soym',點心:'pie waffle popc tangh wcake pcake mice frys cheese sugar gspud',飯麵:'bread pizza rball sandw omurice pasta bento lurou beefn dumpl congee scpan dsaus eelr burg2 egg',魚:'gfish fsoup dfish ayug crabs shroy fhead turts',菜:'stew cabb kimch tofu stofu gcorn oil'};
const KM_={};for(const k in KC_)for(const i of KC_[k].split(' '))KM_[i]=k;export const KCS=['現在能做','飯麵','肉','魚','菜','點心','飲料'];export const kcOf=r=>KM_[r.id]||'肉';
Object.assign(BUILD,{
 tpit:{n:'樹穴',d:'種果樹用的。種一次，之後每隔幾天就能採果子',cost:{},hp:90,soil:1,s:[2,2],m:'tpit',k:'農務',till:1},
 tread:{n:'殭屍跑步機',d:'把套住的殭屍關進去，前面吊一塊肉，牠就會一直跑，日夜都發電。肉吃完沒換，牠會自己出來。外面的喪屍不會打它',cost:{metal:10,wood:4,wire:3,parts:4,rope:1},hp:300,block:1,s:[2,3],m:'tread',k:'據點',lv:2},
 hive:{n:'蜂箱',d:'旁邊有開花的作物或果樹就會產蜂蜜，附近的作物收成也多一點',cost:{wood:4,nails:8,cloth:1},hp:90,block:1,s:[1,1],m:'hive',k:'農務'},
});
BUILD.plot.till=1;BUILD.coop.n='禽舍';BUILD.coop.d='養雞、鴨、鵝、兔子，共 10 格。同品種養兩隻，幾天就會生小的。晚上會自己進屋睡';BUILD.pen.d='養羊、豬、羊駝、驢子、牛、馬，共 8 格，大隻的占 2 格。同品種養兩隻，最多四天就會生小的。要蓋在草地或泥地上';
Object.assign(ITEMS,{pbulb:{n:'放映機燈泡',w:.3,cat:'材料',p:45,i:'pbulb',one:1,d:'露天電影院的放映機少了這個'},...Object.fromEntries(['第八號月台','小黑找回家','海上寄來的信','舞會散場以後','豆腐店大亂鬥'].map((n,i)=>['reel'+(i+1),{n:`片子《${n}》`,w:1.4,cat:'收藏',p:30,i:'reel'+(i+1),one:1,d:'帶到露天電影院的放映室就能放'}]))});
{const A=(t,...L)=>LOOT[t]?.t.push(...L);A('elecs',['pbulb',2.6,1,1],['reel5',.7,1,1]);A('school',['pbulb',.7,1,1],['reel2',.7,1,1],['reel3',.7,1,1]);A('books',['reel4',.35,1,1],['reel3',.3,1,1]);A('desk',['reel5',.4,1,1],['reel4',.4,1,1]);A('till',['reel2',.3,1,1]);A('ware',['pbulb',.5,1,1])}
Object.assign(ITEMS,{cpole:{n:'捕捉桿',w:2,cat:'工具',p:45,i:'cpole',one:1,d:'長桿子前面有繩圈。趁殭屍倒地、被夾住，或還沒發現你的時候套上去'},vsam:{n:'病毒樣本',w:.1,cat:'材料',p:40,i:'vsam',d:'從殭屍身上抽的血。做解藥要用'}});
RECIPES.push({id:'cpole',q:1,n:'捕捉桿',c:{wood:2,rope:1,wire:1},k:'裝備'},{id:'saddle',q:1,n:'馬鞍',c:{cloth:6,rope:2,metal:2},k:'裝備',lv:['rear',1]});
{const A=(t,...L)=>LOOT[t]?.t.push(...L);
A('seeds',...'onion garlic scal ginger potato pap eggp chili broc rice soy cane sunf shroom'.split(' ').map(k=>['s_'+k,2.6,2,4]),...'pine grape teat'.split(' ').map(k=>['s_'+k,1.5,1,3]),...'apple orange lemon mango guava banana'.split(' ').map(k=>['s_'+k,1.5,1,1]),['s_herb',.9,1,2]);LOOT.seeds.n=[10,13];
A('farm',...'onion potato garlic ginger rice soy cane'.split(' ').map(k=>['s_'+k,1.1,2,4]),['s_apple',.6,1,1],['s_orange',.6,1,1],['s_banana',.6,1,1],['s_guava',.6,1,1],['saddle',.7,1,1],['sugar',1,1,2]);
A('kitchen',['garlic',2,1,3],['ginger',1.6,1,2],['sugar',1.8,1,2],['soy',1.2,2,5]);A('fridge',['scal',1.8,1,3],['tofu',1.6,1,2],['guava',1.2,1,2],['mango',1,1,2],['f_shr',.7,2,4]);A('veg',['garlic',3,2,5],['ginger',3,2,4],['scal',3,2,5],['mango',2,1,4],['guava',2.4,2,5],['tofu',2,1,3],['cane',1,1,3]);A('mart',['sugar',3,1,3],['soy',2,2,6],['popc',1.4,1,2],['pcake',1.2,1,4]);A('cooler',['tofu',2.4,1,4],['dmeat',1.4,1,2],['f_shr',1.4,2,6],['soym',2,1,3]);A('food',['garlic',2,1,3],['sugar',2,1,3],['ginger',1.6,1,2],['oil',1.4,1,1]);A('pharm',['herb',1.6,1,3],['s_herb',.8,1,2]);A('labs',['herb',2,1,3],['s_herb',1.4,1,2]);A('ward',['herb',1,1,2]);A('mail',['s_scal',2,1,3],['s_sunf',2,1,3]);A('ware',['s_soy',1,2,5],['s_rice',1,2,4])}

// ---- 夜市
Object.assign(ITEMS,{ntok:{n:'夜市代幣',w:.002,cat:'其他',i:'ntok',d:'瓶蓋敲出來的，只有廢車場的夜市收'},pz_lant:{n:'紅燈籠',w:2,cat:'其他',p:40,i:'nm_lst',fu:'lantn',d:'擺在家裡，晚上會亮，不用電'},pz_bear:{n:'大布偶',w:1.2,cat:'其他',p:40,i:'nm_bear',fu:'bearp',d:'擺在家裡，每天看一眼心情會好'},pz_tank:{n:'魚缸',w:9,cat:'其他',p:90,i:'ftank',fu:'ftank',d:'擺在家裡，可以養金魚和小魚'}});
Object.assign(FT,{lantn:{n:'紅燈籠',m:'nm_lst',dis:{wood:1,cloth:1},wt:3},bearp:{n:'大布偶',m:'nm_bear',deco:5,dis:{cloth:3},wt:2},ftank:{n:'魚缸',m:'ftank',tank:1,dis:{metal:1,parts:1},wt:15}});
Object.assign(FT,{pbagt:{n:'拳擊沙袋',m:'tr_bag',play:'pbag',trn:'fit',dis:{cloth:3,metal:2},wt:32},bellt:{n:'鈴鐺繩架',m:'tr_bell',play:'bell',trn:'sneak',dis:{wood:3,rope:1},wt:18},plankt:{n:'踩點木板',m:'tr_plank',play:'creak',trn:'sneak',dis:{wood:3},wt:16}});
Object.assign(FMK,{pbagt:{c:{cloth:6,sand:4,rope:2,metal:2},k:'鍛鍊'},bellt:{c:{wood:5,nails:6,rope:2,metal:2},k:'鍛鍊'},plankt:{c:{wood:6,nails:10},k:'鍛鍊'},dumb:{c:{metal:8,parts:1},lv:1,k:'鍛鍊'},bpres:{c:{metal:8,parts:2,cloth:2},lv:2,k:'鍛鍊'}});
FMK.ftank={c:{metal:3,parts:1,tape:2,sand:1},lv:2,k:'擺設'};

// ---- 解藥
Object.assign(ITEMS,{cureS:{n:'解藥',w:.05,cat:'醫療',i:'cureS',one:1,use:1,d:'打在倒地、被套住或還沒發現你的殭屍身上，他會變回原來的人。自己被咬了也能用'}});
FT.labt={n:'實驗桌',m:'labt',lab:1,dis:{metal:3,parts:1,wood:2},wt:26};FMK.labt={c:{metal:5,parts:3,wire:2,wood:4,empty:2},lv:0,k:'工作',fm:1};
LOOT.labs?.t.push(['vsam',1.6,1,2]);LOOT.corpse?.t.push(['vsam',.5,1,1]);

// ================= 2.8 新增：地下室 =================
Object.assign(FT,{winer:{n:'酒架',m:'bm_wine',c:'cellw',cap:30,dis:{wood:3},wt:22},barl:{n:'酒桶',m:'bm_barl',c:'cellw',cap:25,dis:{wood:3,metal:1},wt:28},cansh:{n:'罐頭架',m:'bm_cans',c:'stash',cap:60,dis:{metal:3},wt:24},tirer:{n:'輪胎架',m:'bm_tires',c:'garage',cap:40,dis:{metal:3},wt:26}});
LOOT.cellw={n:[2,4],t:[['wine',7,1,3],['beer',4,1,3],['cheese',2.4,1,2],['pickle',2.4,1,2],['ham',1.4,1,1],['juice',1.6,1,3],['empty',2,2,4],['jam',1.4,1,2]]};
LOOT.stash={n:[3,6],t:[['can',7,3,7],['canred',6,2,5],['water',7,3,8],['mre',3,1,3],['rice',3,1,3],['tuna',3,2,4],['spam',3,2,4],['bandage',3,2,4],['aid',1.2,1,1],['antib',.9,1,1],['pills',1.6,1,2],['fuel',1.2,1,1],['lighter',1.4,1,1],['a9',.8,8,20],['a12',.6,4,8]]};
LOOT.garage={n:[1,3],t:[['engine',1.6,1,1],['wrench',2,1,1],['metal',4,1,4],['parts',3,1,3],['fuel',2,1,1],['jerry',1.6,1,1],['tape',2.4,1,2],['wire',2,1,2],['w:crow',.8,1,1]]};
// ================= 3.0 改建 =================
Object.assign(ITEMS,{stone:{n:'石塊',w:1.5,cat:'材料',p:2,i:'stone1'}});
Object.assign(BUILD,{wallst:{n:'石牆',d:'比鐵皮牆更耐打。石塊來自敲牆和挖地下室',cost:{stone:6},hp:1300,block:1,see:1,s:[2,.5],m:'wallst',k:'據點',lv:1},
 opd:{n:'裝一扇門',d:'選一面牆，直接開口裝門。裡面外面都可以',cost:{wood:5,nails:8,parts:1},s:[1,1],op:2,m:'ic_opd',k:'改建'},opw:{n:'裝一扇窗',d:'選一面牆，直接開口裝窗戶。可以再釘木板、裝窗簾',cost:{wood:4,nails:6,parts:1},s:[1,1],op:3,m:'ic_opw',k:'改建'},
 rm33:{n:'房間 3×3',d:'小倉庫、狗屋',cost:{wood:14,nails:20},s:[3,3],room:[3,3],m:'ic_room',k:'改建'},rm44:{n:'房間 4×4',d:'一間臥室',cost:{wood:22,nails:32},s:[4,4],room:[4,4],m:'ic_room',k:'改建'},rm64:{n:'房間 6×4',d:'工作間、放一排櫃子',cost:{wood:32,nails:46},s:[6,4],room:[6,4],m:'ic_room',k:'改建'},rm66:{n:'房間 6×6',d:'大廳，可以放很多東西',cost:{wood:44,nails:64},s:[6,6],room:[6,6],m:'ic_room',k:'改建'},
 dg23:{n:'通道 2×3',d:'接到更遠的地方',cost:{wood:2},s:[2,3],dig:[2,3],m:'ic_dig',k:'改建'},dg33:{n:'小間 3×3',d:'附一盞燈',cost:{wood:4,nails:4},s:[3,3],dig:[3,3],m:'ic_dig',k:'改建'},dg44:{n:'房間 4×4',d:'附一盞燈',cost:{wood:7,nails:8},s:[4,4],dig:[4,4],m:'ic_dig',k:'改建'},dg65:{n:'大間 6×5',d:'附一盞燈，可以多停一台車',cost:{wood:12,nails:14},s:[6,5],dig:[6,5],m:'ic_dig',k:'改建'}});
// 改建用的工具：五金行一定有，其他放工具的地方偶爾找得到
LOOT.hard.t.push(['w:hammerw',1.6,1,1]);LOOT.tools.t.push(['w:hammerw',.8,1,1]);LOOT.garage.t.push(['w:hammerw',.8,1,1]);LOOT.ware?.t.push(['w:hammerw',.6,1,1]);
WEAPONS.hammerw.d='很重，一下就把牠們打退。敲得破牆';WEAPONS.pickax.d='一下最重，但很慢。可以挖地下室';WEAPONS.shovel.d='能打，也能挖地、挖地下室';
// ================= 3.1 補血與用藥 =================
Object.assign(ITEMS,{
 bandaid:{n:'OK 繃',w:.02,cat:'醫療',p:4,i:'bndaid'},salve:{n:'藥草膏',w:.1,cat:'醫療',p:26,i:'salvej'},
 htea:{n:'藥草茶',w:.3,cat:'食物',water:22,mood:6,hp:12,rot:3,i:'ftea',ic:'tea'}});
// 處理一處傷口的方法：t 幾秒 band 止血包好 cl 消毒 q 癒合時間剩幾成 hp 補多少 small 只能用在小傷 limb 只能用在手腳
export const TREAT={bandage:{a:'包紮',t:1.6,band:1,hp:4},bandaid:{a:'貼 OK 繃',t:.8,band:1,hp:5,small:1},salve:{a:'敷藥草膏',t:1.7,band:1,cl:1,q:.8,hp:10},alcohol:{a:'消毒',t:1.4,cl:1},aid:{a:'用急救箱',t:2.3,band:1,cl:1,q:.6,hp:30},suture:{a:'縫合',t:3.2,band:1,cl:1,q:.42,hp:8},splint:{a:'上夾板',t:1.6,spl:1,q:.55,limb:1}};
// 藥品效果：一次寫清楚，背包、身體狀況、教學都用同一份
for(const[k,d]of Object.entries({
 bandage:'包紮一處傷口：馬上止血，癒合快將近三倍，生命 +4',
 bandaid:'貼住一處抓傷或割傷：馬上止血，生命 +5。撕裂傷和咬傷貼不住',
 salve:'敷一處傷口：止血、消毒，癒合時間少兩成，生命 +10。沒有傷口也能用',
 alcohol:'消毒一處傷口：發炎會好，之後也不會再發炎',
 aid:'一處傷口止血、消毒，癒合時間少四成，生命 +30。沒有傷口時生命 +45',
 suture:'最嚴重的一處傷口：止血、消毒，癒合時間只剩四成，生命 +8',
 splint:'固定一處手或腳的撕裂傷、割傷、咬傷：癒合時間只剩一半，走路和揮砍幾乎不受影響',
 tourn:'全身還在流的血馬上止住。只是應急，之後還是要包紮',
 medk:'全身每一處傷口都止血、消毒，癒合時間少四成，生命 +60',
 pills:'止痛八小時：受傷造成的變慢、變弱減半，心情也不會因為傷口一直掉。心情 +3',
 morph:'生命 +25，心情 +6。止痛十二小時：受傷造成的變慢、變弱減半',
 antib:'感染退 14 點，接下來 15 小時惡化速度剩一成。所有傷口的發炎馬上好。不能根治感染',
 serum:'感染完全消失，生命 +30。很少見，醫院、生技大樓和首領身上才有',
 vita:'一天內比較不會感染和發炎，機率少三成',
 saline:'水分 +40，接下來 30 秒慢慢恢復 45 生命',
 adren:'90 秒內體力用不完、跑得快 14%，精神 +20。藥效退了會累，精神 -12',
 cureS:'打在倒地、被套住或還沒發現你的殭屍身上，他會變回原來的人。自己用：感染完全消失，生命 +20',
 smokes:'體力 -20。要有打火機',
 herb:'可以直接嚼。兩把加一塊布能做藥草膏，加水能煮藥草茶。森林和水邊有野生的，也是做解藥的材料'}))if(ITEMS[k])ITEMS[k].d=d;
ITEMS.herb.hp=3;
COOK.push({id:'htea',q:2,n:'藥草茶 ×2',c:{herb:1,water:1}});KM_.htea='飲料';
RECIPES.push({id:'salve',q:1,n:'藥草膏',c:{herb:2,cloth:1},k:'醫療',anywhere:1});
// 自己煮的熱食會補一點生命；乾糧、放很久的東西不會
const hotHp=f=>Math.max(2,Math.round(f*.16));
for(const r of COOK){const i=ITEMS[r.id];if(!i||i.cat!='食物'||i.raw||(i.food||0)<14||i.rot>6||!i.rot)continue;i.hot=1;i.hp=hotHp(i.food)}
for(const k of['steak','hmeal','stew','eggs','egg'])if(ITEMS[k]){ITEMS[k].hot=1;ITEMS[k].hp=hotHp(ITEMS[k].food)}
LOOT.bath.t.push(['bandaid',4,1,3],['salve',.5,1,1]);LOOT.drawer.t.push(['bandaid',1.3,1,2]);LOOT.desk.t.push(['bandaid',1,1,2]);LOOT.corpse.t.push(['bandaid',.8,1,1]);LOOT.mart.t.push(['bandaid',1.6,2,4]);LOOT.pharm.t.push(['bandaid',4,2,6],['salve',2.4,1,3]);LOOT.ward.t.push(['bandaid',2,1,3],['salve',1.2,1,2]);LOOT.trunk?.t.push(['bandaid',1,1,2]);
// ================= 4.0 新增：槍、近戰、彈藥 =================
// brst 一次連發幾顆 blr 爆炸範圍 slp 睡著幾秒 chn 電弧跳幾隻 trc 彈道顏色 bay 推開時刺刀的傷害
{const G_=(id,o)=>{WEAPONS[id]={t:'gun',m:'g_'+id,...o,...fitOf(id)}};
G_('mousep',{n:'袖珍手槍',cl:'pis',dmg:17,rate:.17,range:12,mag:8,ammo:'a22',spr:.07,rel:1.1,s:'g_22',rc:.12,rl:'mag',w:.35,p:130,noise:22,tip:'輕到感覺不到重量，聲音也小，適合剛開始用'});
G_('p45',{n:'點四五手槍',cl:'pis',dmg:43,rate:.24,range:16,mag:8,ammo:'a45',spr:.055,rel:1.5,s:'g_45',rc:.34,rl:'mag',w:1.2,p:330,noise:42,tip:'子彈又大又重，打中會往後退'});
G_('silp',{n:'內建消音手槍',cl:'pis',dmg:27,rate:.2,range:16,mag:10,ammo:'a22',spr:.04,rel:1.4,s:'g_sil',sil:1,rc:.1,rl:'mag',w:1.1,p:620,noise:8,tip:'一出廠就很安靜，十公尺外聽不到'});
G_('snub',{n:'短管左輪',cl:'rev',dmg:48,rate:.34,range:11,mag:5,ammo:'a45',spr:.08,rel:2.3,s:'g_45',rc:.45,rl:'rev',w:.7,p:240,noise:44,tip:'小小一把，近距離很痛，不會卡彈'});
G_('handc',{n:'掌中砲',cl:'rev',dmg:170,rate:.62,range:24,mag:5,ammo:'a50',spr:.035,rel:2.8,s:'g_heavy',kick:1.1,rc:.95,rl:'rev',pierce:2,w:2.6,p:1300,noise:68,tip:'一發能打穿兩隻，手會被震得很痛'});
G_('smg45',{n:'點四五衝鋒槍',cl:'smg',dmg:31,rate:.108,range:17,mag:25,ammo:'a45',spr:.07,rel:1.9,s:'g_45',auto:1,rc:.1,rl:'mag',w:3.1,p:640,noise:42,tip:'射速慢，但每一發都重，很好控制'});
G_('mpsd',{n:'消音衝鋒槍',cl:'smg',dmg:22,rate:.082,range:17,mag:30,ammo:'a9',spr:.055,rel:1.8,s:'g_sil',sil:1,auto:1,rc:.055,rl:'mag',w:3.3,p:1350,noise:10,tip:'整把槍就是一支消音器，連射也很安靜'});
G_('carb',{n:'手槍彈卡賓槍',cl:'smg',dmg:35,rate:.16,range:24,mag:20,ammo:'a9',spr:.028,rel:1.6,s:'g_smg',rc:.08,rl:'mag',w:2.6,p:560,noise:40,tip:'用手槍彈，卻打得跟步槍一樣遠、一樣準'});
G_('burst',{n:'三連發步槍',cl:'ar',dmg:38,rate:.4,brst:3,range:25,mag:30,ammo:'a556',spr:.034,rel:1.9,s:'g_rifle',rc:.09,rl:'mag',w:3.3,p:1150,noise:57,tip:'扣一下打三發，省子彈又準'});
G_('akm',{n:'木托突擊步槍',cl:'ar',dmg:48,rate:.112,range:23,mag:30,ammo:'a762',spr:.07,rel:2.1,s:'g_762',auto:1,rc:.16,rl:'mag',w:3.9,p:1080,noise:61,tip:'後座力大，但很耐用、很痛'});
G_('scar',{n:'重型突擊步槍',cl:'ar',dmg:60,rate:.125,range:28,mag:20,ammo:'a762',spr:.04,rel:2,s:'g_762',auto:1,rc:.17,rl:'mag',pierce:2,w:4,p:1650,noise:62,tip:'步槍裡最重的一擊，能打穿兩隻'});
G_('svd',{n:'半自動狙擊槍',cl:'sr',dmg:108,rate:.4,range:33,mag:10,ammo:'a762',spr:.014,rel:2.3,s:'g_762',pierce:2,rc:.42,rl:'mag',w:4.4,p:1700,noise:62,sc2:1,tip:'不用拉槍機，可以一發接一發'});
G_('hunt22',{n:'小口徑獵槍',cl:'sr',dmg:40,rate:.7,range:26,mag:10,ammo:'a22',spr:.012,rel:2,s:'g_22',act:'bolt',rc:.14,rl:'bolt',w:2.2,p:260,noise:15,tip:'很準、聲音小，拿來打獵和偷偷解決落單的'});
G_('auto12',{n:'全自動霰彈槍',cl:'sg',dmg:17,pel:8,rate:.2,range:12,mag:20,ammo:'a12',spr:.19,rel:3,s:'g_shotgun',auto:1,kick:.7,rc:.5,rl:'mag',w:5.5,p:1900,noise:60,tip:'按住就一直噴，幾秒鐘清空一條走廊'});
G_('trip',{n:'三管獵槍',cl:'sg',dmg:21,pel:9,rate:.26,range:13,mag:3,ammo:'a12',spr:.15,rel:2.1,s:'g_shotgun',kick:1.1,rc:.85,rl:'break',w:3.9,p:520,noise:57,tip:'比雙管多一發，多的那發常常救命'});
G_('lsg',{n:'槓桿霰彈槍',cl:'sg',dmg:22,pel:8,rate:.62,range:13,mag:6,ammo:'a12',spr:.15,rel:2.9,s:'g_shotgun',act:'lever',kick:1,rc:.7,rl:'shell',w:3.5,p:480,noise:56,tip:'老西部片裡的那種，一發一發裝'});
G_('gpmg',{n:'通用機槍',cl:'lmg',dmg:54,rate:.09,range:27,mag:100,ammo:'a762',spr:.08,rel:4.6,s:'g_762',auto:1,rc:.1,rl:'mag',pierce:2,w:10.5,slow:.86,p:2600,noise:67,tip:'彈鏈供彈，守門口用的'});
G_('minig',{n:'轉輪機槍',cl:'lmg',dmg:35,rate:.045,range:24,mag:300,ammo:'a762',spr:.11,rel:6.5,s:'g_mini',auto:1,rc:.03,rl:'mag',w:18,slow:.7,noise:74,tip:'每秒二十幾發。拿著走不快，彈藥也很快就沒了'});
G_('rpg',{n:'火箭筒',cl:'rk',dmg:640,rate:1.2,range:34,mag:1,ammo:'rocket',nade:'rocket',blr:6,spr:.02,rel:3.2,s:'g_rpg',kick:1.3,rc:1.1,rl:'break',w:7,p:2400,noise:75,tip:'一整群直接不見。站太近自己也會飛出去'});
G_('glp',{n:'單發榴彈槍',cl:'gl',dmg:205,rate:.5,range:19,mag:1,ammo:'a40',nade:1,spr:.03,rel:1.6,s:'g_gl',kick:1,rc:.6,rl:'break',w:1.7,p:780,noise:32,tip:'輕便的榴彈發射器，打一發裝一發'});
G_('tranq',{n:'麻醉槍',cl:'dt',qt:1,dmg:6,rate:.8,range:24,mag:5,ammo:'dart',spr:.012,rel:2.4,s:'g_xbow',act:'bolt',sil:1,slp:16,rc:.12,rl:'bolt',fly:'dartf',w:2.7,p:680,noise:3,tip:'打中會睡十六秒。想抓活的、想繞過去都很方便'});
G_('zapg',{n:'電弧槍',cl:'en',qt:1,dmg:36,rate:.3,range:14,mag:24,ammo:'cell',spr:.03,rel:2.2,s:'g_arc',auto:1,stun:1.5,chn:3,trc:0x7ad8ff,rc:.05,rl:'mag',w:4.5,noise:16,tip:'電會從一隻跳到旁邊三隻，每隻都抽搐一下'});
G_('gauss',{n:'電磁步槍',cl:'sr',qt:1,dmg:350,rate:.95,range:40,mag:8,ammo:'cell',spr:.004,rel:2.6,s:'g_rail',pierce:14,boom:1,trc:0x9fe8ff,rc:.6,rl:'mag',w:7,noise:34,sc2:1,tip:'一條直線全部貫穿，沒有火藥味，只有臭氧味'});
G_('rxbow',{n:'連發弩',cl:'xb',qt:1,arw:'bolt',arp:.62,dmg:60,rate:.5,range:20,mag:6,ammo:'bolt',spr:.022,rel:3,s:'g_xbow',rc:.16,rl:'mag',pierce:1,sil:1,fly:'bolt1',w:3.4,p:760,noise:4,tip:'上面的木盒一次裝六支箭，不用每次重新拉弦'});
}
Object.assign(WEAPONS,{
 bokken:{n:'木刀',t:'melee',dmg:29,rate:.5,range:1.95,arc:1.2,w:.7,p:45,m:'m_bokken',dur:130,sta:3.8,kd:.1,bl:1,d:'輕又長，不容易累'},
 rapier:{n:'西洋劍',t:'melee',dmg:54,rate:.5,range:2.45,arc:.34,w:1,p:260,m:'m_rapier',dur:90,sta:4,cr:.26,d:'只能刺正前方，但很容易刺中要害'},
 saber:{n:'軍刀',t:'melee',dmg:50,rate:.52,range:2,arc:1.45,w:1,p:240,m:'m_saber',dur:110,sta:4.6,bld:4,d:'揮得快又寬，傷口會流血'},
 mace:{n:'釘頭錘',t:'melee',dmg:74,rate:.95,range:1.8,arc:1.1,w:3,p:120,m:'m_mace',dur:200,sta:8.5,kd:.3,bl:1,d:'三成機會打倒，非常耐用'},
 tomah:{n:'戰術斧',t:'melee',dmg:56,rate:.66,range:1.65,arc:1,w:.9,p:110,m:'m_tomah',dur:120,sta:5,cr:.12,d:'單手拿的小斧頭，出手快，也能撬門'},
 icep:{n:'冰鎬',t:'melee',dmg:61,rate:.74,range:1.75,arc:.8,w:.8,p:85,m:'m_icep',dur:120,sta:5.5,cr:.2,d:'尖端很容易敲進腦袋'},
 hook:{n:'肉鉤',t:'melee',dmg:42,rate:.58,range:1.5,arc:.9,w:.7,p:30,m:'m_hook',dur:140,sta:4,bld:9,d:'鉤一下，血會流很久'},
 stops:{n:'路牌',t:'melee',dmg:66,rate:1.2,range:2.45,arc:1.95,w:5.5,m:'m_stops',dur:90,sta:11,mx:5,kd:.36,kn:3,bl:1,d:'從路口拔下來的。一次拍倒一排'},
 oar:{n:'船槳',t:'melee',dmg:38,rate:.85,range:2.4,arc:1.6,w:1.8,p:30,m:'m_oar',dur:75,sta:6.4,mx:4,kn:2.4,bl:1,d:'很長，一次推開四隻'},
 hockey:{n:'曲棍球棍',t:'melee',dmg:43,rate:.74,range:2.2,arc:1.4,w:.7,p:40,m:'m_hockey',dur:80,sta:5,kn:3.4,bl:1,d:'輕、長，打中會彈開一段距離'},
 umbr:{n:'長雨傘',t:'melee',dmg:19,rate:.48,range:1.85,arc:.6,w:.5,p:12,m:'m_umbr',dur:60,sta:2.6,cr:.18,d:'很輕，用戳的。每個家裡都有一把'},
 gsword:{n:'巨劍',t:'melee',dmg:138,rate:1.18,range:2.7,arc:1.95,w:6,m:'m_gsword',dur:240,sta:13,mx:6,kd:.4,bld:5,d:'用變異核心打出來的。一劍掃倒一整圈'},
});
Object.assign(ITEMS,{
 a22:{n:'.22 小口徑彈',w:.004,cat:'彈藥',p:.5,i:'a22p',q:24,d:'便宜、聲音小，威力也小'},a45:{n:'.45 手槍彈',w:.02,cat:'彈藥',p:1.4,i:'a45p',q:14,d:'大顆的手槍彈'},a762:{n:'7.62 步槍彈',w:.024,cat:'彈藥',p:2.8,i:'a762p',q:14,d:'比一般步槍彈重，打得穿'},
 a50:{n:'.50 大口徑彈',w:.12,cat:'彈藥',p:9,i:'a50p',q:4,d:'掌中砲用的'},rocket:{n:'火箭彈',w:2.2,cat:'彈藥',p:160,i:'rocketp',q:1,d:'火箭筒用的'},cell:{n:'電能匣',w:.15,cat:'彈藥',p:16,i:'cellp',q:3,d:'電弧槍和電磁步槍用的'},dart:{n:'麻醉鏢',w:.02,cat:'彈藥',p:12,i:'dartp',q:3,d:'麻醉槍用的，用藥丸和酒精調出來'},
});
for(const k of['a22','a45','a762','a50'])AMR.add(k);
// ---- 更多配件。新的位置：扳機、彈種、側邊、塗裝、吊飾
{const old=Object.keys(SLOTS);Object.assign(SLOTS,{trg:'扳機',amm:'彈種',sid:'側邊',pnt:'塗裝',chm:'吊飾'});SK.push('trg','amm','sid','pnt','chm');
const ALL='pis rev smg sg ar sr lmg gl xb fl fg nail rk dt en',GN='pis rev smg ar sr lmg';
const N={
 m_brk:M('防火帽','muz',.15,120,'槍口火光變小，聲音少一成，比較準','pis smg ar lmg sr',{noise:.9,spr:.9},0,{i:'at_brk'}), m_bayo:M('刺刀','muz',.4,110,'推開殭屍時會刺下去，傷害很高','smg ar sr sg',{},0,{bay:58,i:'at_bayo'}),
 m_short:M('短槍管','bar',.3,130,'走動時準很多、換彈快一點，射程短兩成','smg sg ar lmg',{range:.8,mvp:.55,rel:.92,dmg:.96},0,{i:'at_short',gw:-.4}), m_match:M('比賽級槍管','bar',.4,420,'散布少四成，威力多一點','rev smg ar sr sg',{spr:.6,dmg:1.05},0,{i:'at_match'}),
 m_trg:M('輕扳機','trg',.05,170,'射速快一成五',GN+' sg gl xb',{rate:.86},0,{i:'at_trg'}), m_auto:M('全自動改裝','trg',.1,520,'改成按住就連發，比較不準','pis ar sr sg',{spr:1.25,rate:.82},0,{auto:1,i:'at_auto'}),
 m_ap:M('穿甲彈','amm',.1,260,'多打穿一隻，對穿護甲的殭屍很有用',GN,{},{pierce:1},{i:'at_ap'}), m_hp:M('空尖彈','amm',.1,220,'威力多兩成',GN,{dmg:1.2},0,{i:'at_hp'}), m_inc:M('燃燒彈頭','amm',.1,300,'打中會燒起來，威力少一成',GN,{dmg:.9},0,{ign:3,i:'at_inc'}), m_sub:M('亞音速彈','amm',.1,150,'聲音少四成，威力少一成','pis rev smg ar sr',{noise:.6,dmg:.9},0,{i:'at_sub'}),
 m_slug:M('獨頭彈','amm',.1,190,'整把散彈變成一大顆，打得遠又準','sg',{spr:.22,range:1.7},0,{slug:1,i:'at_slug'}), m_drag:M('龍息彈','amm',.1,280,'噴出一片火花，打中就燒起來','sg',{dmg:.85},0,{ign:4,i:'at_drag'}),
 m_card:M('側掛彈袋','sid',.2,110,'子彈就在手邊，換彈快三成','sg sr lmg gl rk xb',{rel:.7},0,{i:'at_card'}), m_rng:M('測距儀','sid',.2,240,'射程多一成五、散布少一成','ar sr smg lmg xb dt',{range:1.15,spr:.9},0,{i:'at_rng'}),
 m_holo:M('全像瞄具','sight',.3,320,'比紅點鏡更清楚，散布少四成','pis rev smg sg ar lmg gl xb en rk',{spr:.6},0,{i:'at_holo'}), m_therm:M('熱像瞄具','sight',.7,0,'瞄準時看得到四十公尺內的體溫，晚上和煙裡也行','smg ar sr lmg xb dt en',{spr:.7},0,{th:1,sc2:1,i:'at_therm'}), m_snip:M('八倍鏡','sight',.7,680,'射程多四成，瞄準時非常準','sr ar xb dt',{spr:.42,range:1.4},0,{sc2:1,i:'at_snip'}),
 m_angl:M('斜握把','und',.2,150,'換彈快一點，散布少一成五','smg ar sg lmg',{rel:.9,spr:.85},0,{i:'at_angl'}), m_pad:M('緩衝托墊','stk',.2,90,'後座力少兩成五','smg ar',{rc:.75},0,{i:'at_pad'}), m_fold:M('折疊槍托','stk',.3,160,'邊走邊打準很多','pis smg ar',{mvp:.55,rc:.88},0,{i:'at_fold'}), m_clip:M('並聯彈匣','mag',.4,210,'兩個彈匣綁在一起，換彈快一半，裝彈多一點','smg ar',{rel:.5,mag:1.15},0,{i:'at_clip'}),
};
const P_={blk:'霧黑',des:'沙漠迷彩',jun:'叢林迷彩',snw:'雪地迷彩',red:'血紅',gld:'黃金',neo:'霓虹',tig:'虎紋',pnk:'櫻花',skl:'骸骨'},CH={bear:'小熊',skul:'骷髏頭',bell:'鈴鐺',cat:'招財貓',star:'星星',tag:'兵籍牌'};
for(const k in P_)N['m_p'+k]=M(P_[k]+'塗裝','pnt',.1,k=='gld'?900:70,'換顏色，不影響威力',ALL,{},0,{pt:k,i:'pt_'+k});
for(const k in CH)N['m_c'+k]=M(CH[k]+'吊飾','chm',.01,30,'掛在槍上晃來晃去',ALL,{},0,{ch:'ch_'+k,i:'ch_'+k});
Object.assign(MODS,N);Object.assign(ITEMS,N);
for(const k in WEAPONS){const w=WEAPONS[k];if(w.t!='gun'||w.bow)continue;const t=w.mt||(w.mt={}),s=t.sight||[0,w.g[1]+.12];t.pnt=1;t.chm=[+(w.g[0]+.045).toFixed(3),+(w.g[1]+.015).toFixed(3)];if(k=='flareg'||w.fl||k=='nailg')continue;t.trg=1;if(!w.nade&&!['xb','dt','en'].includes(w.cl)&&!w.qt)t.amm=1;t.sid=[+(s[0]+.02).toFixed(3),+(s[1]-.045).toFixed(3)]}
}
// ---- 做得出來的
RECIPES.push(
 {id:'a22',q:60,n:'.22 小口徑彈 ×60',c:{metal:1,powder:1},k:'彈藥'},{id:'a45',q:45,n:'.45 手槍彈 ×45',c:{metal:1,powder:1},k:'彈藥',lv:['gun',1]},{id:'a762',q:45,n:'7.62 步槍彈 ×45',c:{metal:2,powder:2},k:'彈藥',lv:['gun',2]},{id:'a50',q:10,n:'.50 大口徑彈 ×10',c:{metal:2,powder:3},k:'彈藥',lv:['gun',3]},{id:'rocket',q:2,n:'火箭彈 ×2',c:{metal:4,powder:5,fuel:1,tape:1},k:'彈藥',lv:['mech',4],ret:{jerry:1}},{id:'cell',q:10,n:'電能匣 ×10',c:{batt:2,parts:1,wire:1},k:'彈藥',lv:['mech',2]},{id:'dart',q:8,n:'麻醉鏢 ×8',c:{pills:1,alcohol:1,metal:1},k:'彈藥',lv:['aid',1]},
 {w:'hook',n:'肉鉤',c:{metal:2,wood:1},k:'武器'},{w:'mace',n:'釘頭錘',c:{metal:6,wood:2,nails:12},k:'武器',lv:['mech',2]},{w:'saber',n:'軍刀',c:{metal:6,cloth:1,lthr:1},k:'武器',lv:['mech',3]},{w:'bokken',n:'木刀',c:{wood:3,cloth:1},k:'武器',lv:['carp',1]},{w:'gsword',n:'巨劍',c:{metal:18,core:3,lthr:2},k:'武器',lv:['mech',6]},
 {w:'glp',n:'單發榴彈槍',c:{metal:9,wood:2,spring:2},k:'武器',lv:['mech',4]},{w:'tranq',n:'麻醉槍',c:{metal:5,parts:2,spring:2,glue:1},k:'武器',lv:['mech',3]},{w:'rxbow',n:'連發弩',c:{xbowp:0,wood:6,metal:4,spring:3,rope:1},k:'武器',lv:['mech',4]},{w:'zapg',n:'電弧槍',c:{parts:8,chip:2,wire:5,batt:4,metal:4},k:'武器',lv:['mech',5]},{w:'gauss',n:'電磁步槍',c:{parts:12,chip:4,wire:8,core:3,metal:10},k:'武器',lv:['mech',7]},
 {id:'m_brk',q:1,n:'防火帽',c:{metal:2},k:'改槍',lv:['mech',1]},{id:'m_bayo',q:1,n:'刺刀',c:{metal:3,tape:1},k:'改槍'},{id:'m_short',q:1,n:'短槍管',c:{metal:3},k:'改槍',lv:['mech',1]},{id:'m_match',q:1,n:'比賽級槍管',c:{metal:7,parts:2},k:'改槍',lv:['mech',4]},{id:'m_trg',q:1,n:'輕扳機',c:{spring:2,metal:1},k:'改槍',lv:['mech',2]},{id:'m_auto',q:1,n:'全自動改裝',c:{spring:4,parts:3,metal:2},k:'改槍',lv:['mech',5]},
 {id:'m_ap',q:1,n:'穿甲彈',c:{metal:4,powder:4},k:'改槍',lv:['gun',3]},{id:'m_hp',q:1,n:'空尖彈',c:{metal:3,powder:3},k:'改槍',lv:['gun',2]},{id:'m_inc',q:1,n:'燃燒彈頭',c:{powder:4,chem:2},k:'改槍',lv:['gun',3]},{id:'m_sub',q:1,n:'亞音速彈',c:{metal:3,powder:1},k:'改槍',lv:['gun',1]},{id:'m_slug',q:1,n:'獨頭彈',c:{metal:4,powder:2},k:'改槍',lv:['gun',1]},{id:'m_drag',q:1,n:'龍息彈',c:{powder:4,chem:2,metal:1},k:'改槍',lv:['gun',3]},
 {id:'m_card',q:1,n:'側掛彈袋',c:{cloth:2,lthr:1},k:'改槍'},{id:'m_angl',q:1,n:'斜握把',c:{plas:2,metal:1},k:'改槍',lv:['mech',1]},{id:'m_pad',q:1,n:'緩衝托墊',c:{plas:2,cloth:1},k:'改槍'},{id:'m_fold',q:1,n:'折疊槍托',c:{metal:3,spring:1},k:'改槍',lv:['mech',2]},{id:'m_clip',q:1,n:'並聯彈匣',c:{metal:3,tape:1,spring:1},k:'改槍',lv:['mech',1]},{id:'m_holo',q:1,n:'全像瞄具',c:{parts:4,chip:1,glassp:1},k:'改槍',lv:['mech',4]},{id:'m_therm',q:1,n:'熱像瞄具',c:{parts:6,chip:3,glassp:2,core:1},k:'改槍',lv:['mech',6]},{id:'m_rng',q:1,n:'測距儀',c:{parts:3,chip:1,glassp:1},k:'改槍',lv:['mech',3]},{id:'m_snip',q:1,n:'八倍鏡',c:{parts:3,glassp:4,metal:2},k:'改槍',lv:['mech',4]},
 ...Object.keys(MODS).filter(k=>MODS[k].mod.s=='pnt'&&k!='m_pgld').map(k=>({id:k,q:1,n:MODS[k].n,c:{chem:1,cloth:1},k:'改槍'})),...['bear','cat','star'].map(k=>({id:'m_c'+k,q:1,n:MODS['m_c'+k].n,c:{cloth:1,wire:1},k:'改槍'})),{id:'m_cskul',q:1,n:'骷髏頭吊飾',c:{metal:1},k:'改槍'},{id:'m_cbell',q:1,n:'鈴鐺吊飾',c:{metal:1},k:'改槍'},{id:'m_ctag',q:1,n:'兵籍牌吊飾',c:{tag:1},k:'改槍'});
delete RECIPES.find(r=>r.w=='rxbow').c.xbowp;
// ---- 新食物、裝備、材料、藥品、工具、小東西
// tk 拿來玩可以讓心情變好，隔幾分鐘（遊戲時間）才能再玩 fir 不怕火 mdm 近戰傷害 lite 頭上有燈 lk 掉落多一點
{const F=(n,w,p,i,o)=>({n,w,p,cat:'食物',i:'i_'+i,...o}),E=(n,w,slot,p,i,o)=>({n,w,cat:'裝備',slot,p,i:'i_'+i,one:1,...o}),K=(n,w,p,i,o)=>({n,w,cat:'收藏',p,i:'i_'+i,...o});
Object.assign(ITEMS,{
 cornc:F('玉米罐頭',.4,7,'cornc',{food:22,can:1}),peachc:F('水蜜桃罐頭',.4,9,'peachc',{food:18,water:10,mood:6,can:1}),baoz:F('肉包',.15,4,'baoz',{food:24,mood:5,rot:2.5}),moonc:F('月餅',.12,9,'moonc',{food:22,mood:12,rot:14}),icec:F('冰淇淋',.15,5,'icec',{food:8,water:6,mood:15,rot:.4}),yakt:F('乳酸飲料',.12,3,'yakt',{water:9,mood:4,rot:12}),
 cocoa:F('熱可可',.3,6,'cocoa',{food:8,water:16,en:12,mood:14,rot:2}),elecp:F('電解質粉',.03,5,'elecp',{water:16,en:8}),pbar:F('營養棒',.07,6,'pbar',{food:20,en:6}),pean:F('花生',.2,3,'pean',{food:14,rot:40}),nori:F('海苔',.03,4,'nori',{food:5,mood:3}),ricew:F('米酒',.6,8,'ricew',{water:4,mood:9,alc:.7}),whisk:F('威士忌',.7,38,'whisk',{water:3,mood:20,alc:1}),marsh:F('棉花糖',.1,4,'marsh',{food:7,mood:9}),
 oden:F('關東煮',.5,8,'oden',{food:34,water:14,mood:11,rot:2}),teaegg:F('茶葉蛋',.06,2,'teaegg',{food:15,mood:3,rot:4}),puffc:F('泡芙',.08,5,'puffc',{food:10,mood:12,rot:2}),macar:F('馬卡龍',.04,8,'macar',{food:6,mood:14,rot:8}),curry:F('咖哩飯',.6,12,'curry',{food:54,mood:15,rot:3}),shaob:F('燒餅油條',.2,5,'shaob',{food:28,mood:8,rot:1.5}),bloodc:F('豬血糕',.12,4,'bloodc',{food:17,mood:7,rot:2}),soupd:F('小籠包',.25,9,'soupd',{food:32,mood:14,rot:1.5}),
 herbj:F('仙草凍',.35,5,'herbj',{food:8,water:22,mood:9,rot:3}),aiyu:F('愛玉檸檬',.4,5,'aiyu',{water:32,mood:11,rot:3}),papam:F('木瓜牛奶',.45,6,'papam',{food:10,water:26,mood:10,rot:2}),
 satch:E('側背包',.7,'bag',45,'satch',{cap:7}),duff:E('旅行袋',1.1,'bag',80,'duff',{cap:15,spd:.97}),hbag:E('登山重裝背包',2.6,'bag',520,'hbag',{cap:32,spd:.97}),
 rainc:E('雨衣',.6,'body',35,'rainc',{arm:.05,inf:.9}),downj:E('羽絨外套',.7,'body',90,'downj',{arm:.13}),platec:E('插板背心',6,'body',760,'platec',{arm:.52,cap:4,spd:.97}),firesu:E('消防衣',3,'body',0,'firesu',{arm:.24,fir:.12,gas:.7}),labc:E('白袍',.4,'body',30,'labc',{arm:.02,inf:.8}),camoj:E('迷彩外套',.9,'body',85,'camoj',{arm:.1,vis:.85,cap:2}),leath:E('騎士皮衣',1.8,'body',160,'leath',{arm:.2}),
 bean:E('毛帽',.1,'head',12,'bean',{arm:.02}),hardh:E('工地安全帽',.5,'head',25,'hardh',{arm:.13}),fireh:E('消防頭盔',1.2,'head',0,'fireh',{arm:.18,fir:.6}),straw:E('斗笠',.3,'head',10,'straw',{arm:.02}),headl:E('頭燈',.2,'head',55,'headl',{arm:.01,lite:1,d:'不用拿手電筒，頭轉到哪就亮到哪'}),
 goggl:E('護目鏡',.2,'face',40,'goggl',{arm:.02,gas:.55}),scarf:E('圍巾',.2,'face',15,'scarf',{inf:.9}),bandn:E('頭巾面罩',.05,'face',8,'bandn',{inf:.85}),sungl:E('墨鏡',.05,'face',20,'sungl',{arm:.01}),oni:E('鬼面具',.4,'face',0,'oni',{arm:.06,mdm:1.06}),
 rubg:E('絕緣手套',.2,'hand',18,'rubg',{arm:.03,inf:.92}),weldg:E('焊工手套',.4,'hand',30,'weldg',{arm:.07,fir:.7}),spikg:E('尖刺護手',.7,'hand',0,'spikg',{arm:.08,mdm:1.1}),
 jeans:E('牛仔褲',.7,'legs',28,'jeans',{arm:.05}),tacpa:E('戰術褲',.8,'legs',110,'tacpa',{arm:.06,cap:5}),legar:E('鋼製護腿',3,'legs',210,'legar',{arm:.17,leg:.3,spd:.96}),
 workb:E('鋼頭鞋',1.6,'feet',60,'workb',{arm:.08,leg:.6}),rainb:E('雨鞋',.9,'feet',20,'rainb',{arm:.03,inf:.95}),runsh:E('競速跑鞋',.4,'feet',130,'runsh',{spd:1.08,snk:.9}),slipp:E('藍白拖',.2,'feet',6,'slipp',{snk:.55,spd:.98,d:'台灣人的正式服裝。走路很安靜'}),
 batt:{n:'電池',w:.03,cat:'材料',p:3,i:'i_batt'},spring:{n:'彈簧',w:.02,cat:'材料',p:4,i:'i_spring'},chem:{n:'化學藥劑',w:.4,cat:'材料',p:14,i:'i_chem'},lthr:{n:'皮革',w:.5,cat:'材料',p:12,i:'i_lthr'},chip:{n:'晶片',w:.03,cat:'材料',p:26,i:'i_chip'},glue:{n:'強力膠',w:.1,cat:'材料',p:5,i:'i_glue'},plas:{n:'塑膠片',w:.1,cat:'材料',p:2,i:'i_plas'},glassp:{n:'玻璃片',w:.3,cat:'材料',p:3,i:'i_glassp'},
 inhal:{n:'吸入器',w:.05,cat:'醫療',p:22,i:'i_inhal',d:'體力馬上全滿，一分鐘內不會累'},icepk:{n:'冰敷袋',w:.3,cat:'醫療',p:8,i:'i_icepk',d:'生命 +6，止痛四小時：受傷造成的變慢、變弱減半'},sleepp:{n:'安眠藥',w:.02,cat:'醫療',p:16,i:'i_sleepp',d:'吃了再睡：精神恢復快五成。八小時內有效'},caff:{n:'咖啡因片',w:.02,cat:'醫療',p:9,i:'i_caff',en:38,d:'精神 +38'},iod:{n:'優碘',w:.1,cat:'醫療',p:7,i:'i_iod',d:'消毒一處傷口：發炎會好，之後也不會再發炎。比酒精慢一點'},
 mtool:{n:'萬用工具鉗',w:.3,cat:'工具',p:70,i:'i_mtool',one:1,d:'抵得上螺絲起子和破壞剪，還很輕'},flint:{n:'打火石',w:.05,cat:'工具',p:15,i:'i_flint',one:1,d:'抵得上打火機，永遠不會沒油'},canop:{n:'開罐器',w:.15,cat:'工具',p:8,i:'i_canop',one:1,d:'帶在身上，罐頭吃得乾淨，飽足多三成'},pstove:{n:'卡式爐',w:2.4,cat:'工具',p:65,i:'i_pstove',fu:'campst',use:1,d:'擺在地上就能煮東西，不用電也不用瓦斯管'},
 tnt:{n:'炸藥包',w:2,cat:'投擲',p:0,i:'i_tnt',d:'爆炸範圍是手榴彈的一倍半，先跑再說'},cryo:{n:'液氮罐',w:.7,cat:'投擲',p:60,i:'i_cryo',d:'炸開的範圍內全部凍住八秒，凍住的殭屍受到的傷害多三成五'},shur:{n:'手裡劍',w:.05,cat:'投擲',p:8,i:'i_shur',d:'沒有聲音，丟得快，大多撿得回來'},
 harm:K('口琴',.1,20,'harm',{use:1,tk:360,mood:9,d:'吹一段，心情變好。家人聽到也會開心'}),mbox:K('音樂盒',.5,60,'mbox',{use:1,tk:480,mood:12,d:'轉緊發條，會播一首很短的歌'}),album:K('相簿',.6,0,'album',{use:1,tk:720,mood:10,d:'別人家的相簿。每一頁都有人在笑'}),plush:K('兔子布偶',.2,18,'plush',{use:1,tk:480,mood:8,d:'一隻耳朵有點脫線'}),snowg:K('雪花球',.4,28,'snowg',{use:1,tk:480,mood:6,d:'搖一搖，小房子就下雪了'}),
 coinc:K('古錢幣',.05,45,'coinc',{d:'三枚，中間有方孔'}),toyr:K('鐵皮機器人',.4,40,'toyr',{d:'發條還會動'}),vinyl:K('黑膠唱片',.2,30,'vinyl',{d:'封套上寫著「夏天的最後一首」'}),cam:K('老相機',.7,85,'cam',{d:'裡面還有半卷底片'}),ring:K('戒指',.01,120,'ring',{d:'內側刻了兩個人的名字'}),medal:K('勳章',.05,70,'medal',{d:'有人很珍惜它，擦得很亮'}),
 ctrl:K('掌上遊戲機',.3,70,'ctrl',{use:1,tk:480,mood:12,d:'電池還有一格'}),cards:K('撲克牌',.1,6,'cards',{use:1,tk:360,mood:7,d:'少了一張紅心七'}),
});}
for(const k of['can','canred','tuna','spam'])ITEMS[k].can=1;
Object.assign(FT,{campst:{n:'卡式爐',m:'campst',cook:1,camp:1,dis:{metal:2},wt:4}});
Object.assign(TREAT,{iod:{a:'消毒',t:2,cl:1}});
// 新食物也能入菜
for(const[k,v]of Object.entries({cornc:['sta',1,'v'],peachc:['reg',1.1,'u'],pean:['str',.9,'s'],nori:['imm',.9,'v'],ricew:['luk',1.1,'s'],marsh:['spd',.8,'s']}))ING[k]=v;
COOK.push({id:'cocoa',q:2,n:'熱可可 ×2',c:{choco:1,milk:1}},{id:'curry',q:2,n:'咖哩飯 ×2',c:{rice:1,potato:1,carrot:1,meat:1},lv:1},{id:'baoz',q:4,n:'肉包 ×4',c:{flour:1,pmeat:1,scal:1},lv:1},{id:'soupd',q:3,n:'小籠包 ×3',c:{flour:1,pmeat:1,ginger:1},lv:3},{id:'oden',q:2,n:'關東煮 ×2',c:{tofu:1,gegg:1,saus:1,water:1},lv:1},{id:'teaegg',q:4,n:'茶葉蛋 ×4',c:{gegg:4,teab:1}},{id:'puffc',q:4,n:'泡芙 ×4',c:{flour:1,gegg:1,butter:1,sugar:1},lv:2},{id:'macar',q:5,n:'馬卡龍 ×5',c:{sugar:1,gegg:2,berry:1},lv:4},{id:'icec',q:2,n:'冰淇淋 ×2',c:{milk:1,sugar:1,berry:1},lv:1},{id:'moonc',q:3,n:'月餅 ×3',c:{flour:1,gegg:1,sugar:1,oil:1},lv:2},{id:'shaob',q:2,n:'燒餅油條 ×2',c:{flour:1,oil:1}},{id:'aiyu',q:2,n:'愛玉檸檬 ×2',c:{lemon:1,sugar:1,water:1}});
RECIPES.push(
 {id:'batt',q:2,n:'電池 ×2',c:{metal:1,chem:1},k:'材料',lv:['mech',1]},{id:'spring',q:3,n:'彈簧 ×3',c:{wire:1},k:'材料'},{id:'glue',q:2,n:'強力膠 ×2',c:{chem:1},k:'材料',anywhere:1},{id:'chem',q:1,n:'化學藥劑',c:{fert:1,alcohol:1},k:'材料'},{id:'plas',q:2,n:'塑膠片 ×2',c:{empty:2},k:'材料',anywhere:1},{id:'glassp',q:2,n:'玻璃片 ×2',c:{sand:1,fuel:1},k:'材料',ret:{jerry:1}},{id:'chip',q:1,n:'晶片',c:{parts:3,plas:1},k:'材料',lv:['mech',3]},{id:'lthr',q:1,n:'皮革',c:{cloth:2,oil:1},k:'材料'},
 {id:'tnt',q:1,n:'炸藥包',c:{powder:6,chem:1,tape:1,wire:1},k:'武器',lv:['mech',4]},{id:'cryo',q:2,n:'液氮罐 ×2',c:{chem:2,metal:2},k:'武器',lv:['mech',3]},{id:'shur',q:4,n:'手裡劍 ×4',c:{metal:1},k:'武器',lv:['mech',1]},
 {id:'headl',q:1,n:'頭燈',c:{flash:1,cloth:1,batt:1},k:'裝備'},{id:'satch',q:1,n:'側背包',c:{lthr:2,rope:1},k:'裝備'},{id:'hbag',q:1,n:'登山重裝背包',c:{bag2:1,lthr:3,rope:2,metal:2},k:'裝備',lv:['carp',3]},{id:'leath',q:1,n:'騎士皮衣',c:{lthr:4,cloth:1},k:'裝備'},{id:'platec',q:1,n:'插板背心',c:{vest:1,metal:7,lthr:2},k:'裝備',lv:['mech',4]},{id:'spikg',q:1,n:'尖刺護手',c:{gloves:1,metal:2,nails:8},k:'裝備'},{id:'legar',q:1,n:'鋼製護腿',c:{metal:7,lthr:2},k:'裝備',lv:['mech',2]},{id:'downj',q:1,n:'羽絨外套',c:{wool:3,cloth:4},k:'裝備'},{id:'scarf',q:1,n:'圍巾',c:{wool:1},k:'裝備',anywhere:1},{id:'bandn',q:1,n:'頭巾面罩',c:{cloth:1},k:'裝備',anywhere:1},
 {id:'icepk',q:2,n:'冰敷袋 ×2',c:{chem:1,plas:1},k:'醫療'},{id:'sleepp',q:1,n:'安眠藥',c:{pills:1,herb:1},k:'醫療',lv:['aid',1]},{id:'inhal',q:1,n:'吸入器',c:{chem:1,plas:1,herb:1},k:'醫療',lv:['aid',2]},{id:'mtool',q:1,n:'萬用工具鉗',c:{metal:3,spring:1},k:'工具',lv:['mech',2]},{id:'pstove',q:1,n:'卡式爐',c:{metal:4,fuel:1},k:'工具',ret:{jerry:1}},{id:'harm',q:1,n:'口琴',c:{metal:1,wood:1},k:'工具',lv:['carp',2]});
{const A=(t,...L)=>LOOT[t]?.t.push(...L);
A('fridge',['yakt',2,1,4],['papam',1,1,1],['icec',.8,1,1],['puffc',.7,1,2],['cocoa',.4,1,1],['whisk',.3,1,1]);A('kitchen',['cornc',4,1,3],['peachc',2.4,1,2],['pean',1.4,1,2],['nori',1.4,1,2],['ricew',1.2,1,1],['canop',.7,1,1],['plas',1,1,2],['glassp',.6,1,2],['pstove',.22,1,1],['moonc',.5,1,2],['flint',.25,1,1]);
A('closet',['jeans',1.8,1,1],['downj',.7,1,1],['bean',1,1,1],['scarf',1.1,1,1],['satch',.6,1,1],['duff',.4,1,1],['leath',.35,1,1],['rainc',.7,1,1],['workb',.5,1,1],['runsh',.25,1,1],['slipp',1,1,1],['sungl',.5,1,1],['w:umbr',1,1,1],['w:hockey',.18,1,1],['w:bokken',.08,1,1],['w:saber',.02,1,1],['w:rapier',.02,1,1],['album',.5,1,1],['plush',.5,1,1],['medal',.15,1,1],['oni',.05,1,1],['a45',.3,6,14],['w:p45',.09,1,1],['w:snub',.09,1,1],['cam',.2,1,1]);
A('drawer',['batt',2,1,4],['glue',1.2,1,1],['spring',.6,1,2],['cards',.8,1,1],['harm',.3,1,1],['ring',.25,1,1],['coinc',.25,1,1],['caff',.6,1,1],['bandn',.4,1,1],['mtool',.15,1,1],['a22',.5,8,20],['w:mousep',.14,1,1],['w:snub',.06,1,1],['a45',.25,5,12],['ctrl',.35,1,1],['inhal',.4,1,1],['sleepp',.5,1,1],['pbar',.8,1,2]);A('bath',['iod',2.4,1,1],['icepk',.8,1,1],['sleepp',.9,1,1],['elecp',.8,1,2],['chem',.6,1,1],['slipp',.7,1,1]);A('books',['album',.9,1,1],['vinyl',.7,1,1],['cards',.8,1,1],['mbox',.3,1,1],['snowg',.4,1,1]);
A('tools',['spring',1.4,1,4],['glue',1.6,1,1],['plas',1,1,3],['headl',.5,1,1],['mtool',.3,1,1],['w:hook',.5,1,1],['w:tomah',.25,1,1],['w:icep',.14,1,1],['weldg',.5,1,1],['rubg',.7,1,1],['hardh',.7,1,1],['workb',.5,1,1],['chem',.6,1,1],['lthr',.6,1,2]);A('trash',['plas',2,1,2],['glassp',1.2,1,2],['batt',.5,1,1]);A('box',['plas',1.4,1,4],['toyr',.3,1,1],['snowg',.3,1,1],['vinyl',.5,1,2],['duff',.4,1,1],['plush',.4,1,1],['batt',1,2,4],['w:oar',.12,1,1],['w:hockey',.12,1,1],['moonc',.5,2,4],['cornc',1,2,5]);A('desk',['chip',.4,1,1],['batt',1.2,1,3],['pbar',1,1,2],['caff',.7,1,1],['mbox',.12,1,1],['snowg',.3,1,1],['glue',1,1,1],['ctrl',.3,1,1]);
A('corpse',['batt',.6,1,2],['ring',.4,1,1],['a22',.4,5,12],['a45',.3,4,9],['pbar',.7,1,1],['w:mousep',.06,1,1]);A('trunk',['headl',.5,1,1],['rainc',.7,1,1],['w:umbr',.8,1,1],['w:icep',.14,1,1],['w:oar',.2,1,1],['w:hockey',.2,1,1],['duff',.6,1,1],['pstove',.4,1,1],['icepk',.4,1,1],['a22',.3,10,24],['w:hunt22',.03,1,1]);
A('mart',['cornc',4,2,5],['peachc',3,1,4],['pean',2,1,3],['nori',2,1,3],['marsh',2,1,2],['pbar',3,2,5],['batt',2,2,6],['moonc',1.2,1,4],['glue',1,1,2],['ricew',1.6,1,2],['cards',.6,1,1],['canop',.8,1,1],['elecp',1.6,1,3],['w:umbr',.8,1,1]);A('cooler',['yakt',4,3,8],['icec',2.4,1,3],['papam',2.4,1,3],['aiyu',2,1,2],['herbj',2,1,2],['puffc',2,1,4],['teaegg',2,2,5],['oden',1.4,1,2],['baoz',2,2,5]);A('till',['batt',1.4,1,3],['pbar',1.4,1,2],['caff',.6,1,1]);
A('hard',['spring',2,2,6],['glue',2.4,1,4],['plas',2,2,6],['glassp',1.6,2,5],['batt',2,2,6],['headl',1.6,1,1],['mtool',.9,1,1],['hardh',1.6,1,1],['workb',1.4,1,1],['weldg',1.2,1,1],['rubg',1.4,1,1],['pstove',1.4,1,1],['rainc',1,1,1],['chem',1.4,1,3],['w:hook',1.2,1,1],['w:tomah',.7,1,1],['w:mace',.3,1,1],['lthr',1.2,1,3],['flint',1,1,1]);A('pharm',['iod',5,1,4],['icepk',3,1,3],['sleepp',2.4,1,2],['caff',2.4,1,3],['inhal',2,1,2],['elecp',2.4,2,5],['goggl',.7,1,1]);A('ward',['iod',3,1,2],['icepk',2.4,1,2],['inhal',1.4,1,1],['sleepp',1.4,1,1],['labc',.9,1,1],['goggl',.6,1,1],['chem',.8,1,1]);
A('ammo',['a22',6,40,120],['a45',5,20,60],['a762',3,20,50],['a50',.9,4,10],['dart',1,2,6],['shur',1.2,3,8],['m_brk',1.6,1,1],['m_bayo',1.2,1,1],['m_short',1.2,1,1],['m_match',.8,1,1],['m_trg',1.4,1,1],['m_ap',1,1,1],['m_hp',1.2,1,1],['m_sub',1,1,1],['m_slug',1.4,1,1],['m_drag',.7,1,1],['m_card',1.4,1,1],['m_rng',1,1,1],['m_holo',1.1,1,1],['m_snip',.6,1,1],['m_angl',1.4,1,1],['m_pad',1.4,1,1],['m_fold',1,1,1],['m_clip',1.2,1,1],...Object.keys(MODS).filter(k=>MODS[k].mod.s=='pnt'||MODS[k].mod.s=='chm').map(k=>[k,k=='m_pgld'?.05:.32,1,1]));LOOT.ammo.n=[8,12];
A('guns',['w:mousep',2.4,1,1],['w:p45',2,1,1],['w:snub',2,1,1],['w:hunt22',2.4,1,1],['w:carb',1.2,1,1],['w:lsg',1.4,1,1],['w:trip',1.1,1,1],['w:smg45',.6,1,1],['w:akm',.5,1,1],['w:burst',.45,1,1],['w:silp',.4,1,1],['w:handc',.4,1,1],['w:svd',.3,1,1],['w:rxbow',.9,1,1],['w:tranq',.9,1,1],['w:saber',.8,1,1],['w:rapier',.6,1,1],['w:tomah',1.4,1,1],['camoj',1.2,1,1],['headl',1,1,1]);LOOT.guns.n=[3,5];
A('armory',['a45',3,16,40],['a762',1.6,12,30],['w:p45',1.4,1,1],['w:mpsd',.4,1,1],['w:smg45',.8,1,1],['w:auto12',.22,1,1],['w:burst',.5,1,1],['platec',.7,1,1],['m_holo',.8,1,1],['m_ap',.6,1,1],['m_trg',.7,1,1],['m_brk',.9,1,1],['headl',1,1,1],['tacpa',1,1,1],['dart',.6,2,5],['w:tranq',.3,1,1],['m_pblk',.5,1,1],['goggl',.8,1,1]);
A('army',['a762',4,24,70],['a50',.8,4,8],['rocket',.3,1,1],['w:akm',.5,1,1],['w:scar',.3,1,1],['w:svd',.25,1,1],['w:gpmg',.12,1,1],['w:rpg',.1,1,1],['w:glp',.35,1,1],['tnt',.5,1,1],['platec',.8,1,1],['tacpa',1.2,1,1],['camoj',1.2,1,1],['m_therm',.14,1,1],['m_snip',.4,1,1],['m_auto',.35,1,1],['m_bayo',1,1,1],['m_pjun',.5,1,1],['m_pdes',.5,1,1],['m_ctag',.4,1,1],['cell',.4,2,5],['medal',.3,1,1],['headl',1,1,1],['pbar',1.6,2,5]);
A('elecs',['batt',7,3,9],['chip',4,1,3],['headl',1.4,1,1],['ctrl',1.4,1,1],['plas',2,1,3],['spring',2,1,4],['cell',.5,1,3],['cam',.7,1,1]);A('food',['cornc',3,2,4],['curry',1.4,1,2],['soupd',1.2,1,3],['oden',1.4,1,2],['ricew',1.6,1,2],['shaob',1.4,1,3],['w:hook',1.4,1,1]);A('ware',['plas',3,2,6],['glassp',2,2,5],['lthr',2,1,4],['spring',2,2,5],['chem',1.6,1,3],['hardh',1,1,2],['workb',1,1,1],['batt',2,3,8],['w:mace',.12,1,1],['duff',.6,1,1]);
A('labs',['chem',4,1,3],['chip',2.4,1,2],['cell',1.4,1,4],['labc',1.4,1,1],['goggl',1.6,1,1],['cryo',1,1,2],['inhal',1,1,1],['dart',1,2,5]);A('farm',['w:hook',1.4,1,1],['straw',1.6,1,1],['rainb',1.4,1,1],['lthr',2,1,3],['w:hunt22',.7,1,1],['a22',1.4,16,40],['pean',1.6,1,4],['w:lsg',.3,1,1]);A('school',['cards',1.2,1,1],['harm',.6,1,1],['runsh',.6,1,1],['w:hockey',.6,1,1],['w:bokken',.6,1,1],['toyr',.5,1,1],['glue',1.4,1,2],['batt',1.2,1,2],['pbar',1.4,1,2]);
A('mini',['a762',2,24,50],['a50',1.4,5,12],['w:scar',1.1,1,1],['w:auto12',1,1,1],['w:gpmg',.8,1,1],['w:rpg',.5,1,1],['rocket',1,1,2],['w:handc',1.1,1,1],['w:mpsd',1.1,1,1],['w:svd',1,1,1],['m_therm',1,1,1],['m_auto',1.2,1,1],['m_ap',1.2,1,1],['m_inc',1.2,1,1],['m_pgld',.5,1,1],['platec',1.6,1,1],['hbag',.8,1,1],['cell',1.2,4,10],['oni',.5,1,1],['tnt',1.2,1,2]);A('vault',['w:minig',3,1,1],['w:rpg',4,1,1],['rocket',5,2,4],['a762',5,120,240],['w:gauss',1.6,1,1],['cell',4,8,16],['a50',3,12,24],['m_therm',2,1,1],['m_pgld',2,1,1],['tnt',3,2,4]);
A('plant',['chem',4,1,4],['weldg',1.6,1,1],['firesu',.4,1,1],['spring',2,2,5],['cryo',.9,1,2],['tnt',.4,1,1],['a762',1,15,30],['hardh',1.6,1,1],['cell',.6,1,3]);A('stash',['cornc',4,2,6],['peachc',3,1,4],['pbar',3,2,5],['batt',2,2,6],['iod',1.6,1,2],['a45',.7,8,20],['a22',.8,16,40],['pstove',.5,1,1],['whisk',.5,1,1]);A('garage',['spring',1.6,1,4],['batt',1.2,1,3],['w:oar',.5,1,1],['headl',.6,1,1],['glue',1.4,1,1]);A('cellw',['whisk',2,1,2],['ricew',3,1,3]);A('mail',['pbar',.6,1,1],['batt',.5,1,2]);}
// ---- 改車：更多零件。新的位置：車燈、懸吊、排氣管、車窗、車側、車尾、內裝、貼紙
Object.assign(CSLOT,{lamp:'車燈',susp:'懸吊',exh:'排氣管',win:'車窗',side:'車側',rear:'車尾',int:'內裝',dec:'貼紙'});
{const C=(n,s,w,p,d,o={})=>({n,w,p,cat:'車件',i:o.i,car:{s,d,ml:o.ml||{},ad:o.ad||{},on:o.on||'',no:o.no||'',only:o.only||''}}),V={};
Object.assign(V,{
 cp_fog:C('黃色霧燈','lamp',2,90,'照得比較寬，起霧和下雨時看得清楚',{i:'cp_fog',on:'fog'}),cp_neon:C('底盤燈條','lamp',1.5,120,'車底發光。沒什麼用，就是很帥',{i:'cp_neon',on:'neon'}),
 cp_siren:C('警笛燈','roof',4,160,'按喇叭會響警笛，把一大片殭屍都引過來',{i:'cp_siren',on:'sir'}),cp_solar:C('車頂太陽能板','roof',8,320,'白天會慢慢把油補回來，一天大約一成',{i:'cp_solar',on:'sol',ml:{v:.98}}),
 cp_lift:C('升高懸吊','susp',9,260,'底盤變高，草地、泥地跑得更快，撞殭屍比較不傷車',{i:'cp_lifti',ad:{off:.2},ml:{rs:.8,gr:.94},no:'tractor'}),cp_low:C('低重心懸吊','susp',6,240,'轉彎比較利，不會甩尾。離開馬路會慢一點',{i:'cp_low',ad:{off:-.1},ml:{gr:1.22},no:'tractor'}),
 cp_rac:C('熱熔胎','tire',7,260,'在馬路上起步和過彎都更快，草地上變慢',{i:'cp_rac',ml:{a:1.14,v:1.04,gr:1.1},ad:{off:-.12},no:'tractor'}),
 cp_nitro:C('氮氣加速','eng',7,480,'開車時按跑步鍵（手機把搖桿推到底）噴出去兩秒多，十四秒後能再用',{i:'cp_nitro',on:'nos'}),cp_v8:C('大排氣量引擎','eng',16,620,'極速和加速都多兩成，很耗油、很吵',{i:'cp_v8',ml:{v:1.2,a:1.22,f:1.65,nz:1.4,m:1.08}}),cp_elec:C('電動馬達','eng',10,560,'幾乎沒有聲音，也很省，極速低一點',{i:'cp_elec',ml:{nz:.15,f:.4,a:1.25,v:.9}}),
 cp_pipe:C('直通排氣管','exh',4,130,'加速快一點，聲音大兩成五',{i:'cp_pipe',ml:{a:1.08,v:1.03,nz:1.25}}),cp_fire:C('噴火排氣管','exh',6,0,'踩油門時往後噴火，追在後面的會燒起來',{i:'cp_fire',on:'flm',ml:{f:1.12,nz:1.1}}),
 cp_bull:C('防彈玻璃','win',9,340,'車窗不會破，整台車少受一成傷',{i:'cp_bulli',on:'bull',ad:{ar:.1},no:'tractor'}),
 cp_blade:C('車側利刃','side',9,0,'擦過去就割傷，比輪轂尖刺痛一倍',{i:'cp_blade',on:'blade',no:'tractor'}),cp_can:C('油桶架','side',6,110,'油箱多五成，後車廂多放 15 公斤',{i:'cp_can',ml:{tk:1.5},ad:{c:15},no:'tractor'}),
 cp_spare:C('備胎架','rear',9,90,'後面多一層緩衝，少受一成傷',{i:'cp_spare',ad:{ar:.1},no:'tractor'}),cp_spkr:C('大音響','rear',11,210,'開車時放音樂，心情慢慢變好。殭屍也聽得到',{i:'cp_spkr',on:'mus',ml:{nz:1.25},no:'tractor'}),
 cp_seat:C('賽車座椅','int',8,190,'撞車時自己少受六成傷',{i:'cp_seat',on:'seat'}),cp_ice:C('車用冰箱','int',12,230,'有油的時候，後車廂的食物不會壞',{i:'cp_ice',on:'ice'}),cp_med:C('車用醫藥箱','int',3,150,'坐在車上會慢慢止血、補血',{i:'cp_med',on:'med'}),cp_gps:C('導航螢幕','int',1,260,'開車時小地圖看得更遠，也看得到遠處的殭屍',{i:'cp_gps',on:'gps'}),
});
for(const[k,n]of Object.entries({str:'賽車條紋',flm:'火焰',skl:'骷髏',num:'七號',paw:'貓掌',cam:'迷彩',hrt:'愛心',tag:'塗鴉'}))V['dc_'+k]=C(n+'貼紙','dec',.1,35,'貼在兩邊車門上，不影響性能',{i:'dc_'+k});
Object.assign(ITEMS,V);CPS.push(...Object.keys(V));
const Q=(id,c,lv,n=ITEMS[id].n)=>({id,q:1,n,c,k:'改車',...(lv?{lv:['mech',lv]}:{})});
RECIPES.push(Q('cp_fog',{parts:2,glassp:2,wire:1},1),Q('cp_neon',{parts:2,plas:2,wire:2,batt:1},1),Q('cp_siren',{parts:4,plas:2,wire:2},2),Q('cp_solar',{parts:6,glassp:4,chip:1,metal:3},4),Q('cp_lift',{metal:8,spring:6},3),Q('cp_low',{metal:6,spring:4},3),Q('cp_rac',{plas:4,metal:4,glue:2},3),Q('cp_nitro',{metal:5,chem:4,parts:2},4),Q('cp_v8',{engine:2,metal:8,parts:4},5),Q('cp_elec',{engine:1,batt:12,chip:2,wire:6},5),Q('cp_pipe',{metal:5},1),Q('cp_fire',{metal:6,fuel:1,parts:2},3),Q('cp_bull',{glassp:8,glue:3,metal:4},3),Q('cp_blade',{metal:10,wire:2},2),Q('cp_can',{jerry:2,metal:2,rope:1},1),Q('cp_spare',{metal:4,rope:1},1),Q('cp_spkr',{parts:6,wood:4,wire:3},2),Q('cp_seat',{metal:3,cloth:4,lthr:2},1),Q('cp_ice',{parts:4,plas:4,metal:3},2),Q('cp_med',{aid:1,plas:1},0),Q('cp_gps',{chip:2,parts:3,glassp:1},3),...['str','flm','skl','num','paw','cam','hrt','tag'].map(k=>Q('dc_'+k,{glue:1,plas:1},0)));
const A=(t,...L)=>LOOT[t]?.t.push(...L);A('trunk',['cp_fog',.14,1,1],['cp_spare',.12,1,1],['cp_seat',.1,1,1],['cp_med',.12,1,1],['cp_gps',.1,1,1],['dc_str',.1,1,1],['dc_paw',.08,1,1]);A('garage',['cp_lift',.35,1,1],['cp_low',.3,1,1],['cp_rac',.35,1,1],['cp_nitro',.25,1,1],['cp_v8',.15,1,1],['cp_pipe',.45,1,1],['cp_can',.4,1,1],['cp_spkr',.3,1,1],['cp_neon',.3,1,1],['dc_flm',.3,1,1],['dc_num',.3,1,1],['dc_tag',.3,1,1]);A('tools',['cp_pipe',.08,1,1],['cp_fog',.08,1,1],['dc_skl',.08,1,1]);A('elecs',['cp_gps',.5,1,1],['cp_spkr',.4,1,1],['cp_neon',.4,1,1],['cp_solar',.25,1,1]);A('plant',['cp_fire',.3,1,1],['cp_blade',.3,1,1]);A('mini',['cp_nitro',.6,1,1],['cp_v8',.4,1,1],['cp_elec',.4,1,1],['cp_bull',.6,1,1]);A('vault',['cp_elec',1,1,1],['cp_solar',1,1,1]);A('armory',['cp_siren',.4,1,1],['cp_bull',.3,1,1]);
}
// ================= 4.0 東區：店裡的家具和裡面的東西 =================
{const F=(k,n,m,o)=>{if(FT[k])throw Error('FT '+k);FT[k]={n,m,...o}};
F('brsh','麵包架','f_brsh',{c:'bakery',cap:50,goods:1,dis:{wood:3}});F('toysh','玩具架','f_toysh',{c:'toys',cap:50,goods:1,dis:{wood:3}});F('booksh','書架','f_booksh',{c:'bookst',cap:50,goods:1,dis:{wood:4}});F('flws','花架','f_flws',{c:'flowr',cap:30,goods:1,dis:{wood:2}});
F('barch','理髮椅','f_barch',{sit:1,dis:{metal:2,cloth:1},wt:22});F('mirw','梳妝台','f_mirw',{c:'salon',cap:15,mir2:1,dis:{wood:2}});F('pcd','電腦桌','f_pcd',{c:'netc',cap:12,pc:1,dis:{metal:1,parts:3}});F('gchr','電競椅','f_gchr',{sit:1,dis:{metal:1,cloth:1},wt:9});
F('arcm','大型電玩','f_arcm',{play:'arc',dis:{metal:2,parts:4}});F('claw','夾娃娃機','claw',{play:'claw',dis:{metal:2,parts:2}});F('tread','跑步機','f_tread',{play:'run',trn:'fit',dis:{metal:3,parts:2}});F('dumb','啞鈴架','f_dumb',{c:'gymn',cap:30,play:'lift',trn:'fit',dis:{metal:5}});F('bpres','臥推架','f_bpres',{play:'lift',trn:'fit',dis:{metal:5}});
F('tell','銀行櫃台','f_tell',{c:'tillb',cap:20,till:1,dis:{wood:3,glassp:1}});F('atm','提款機','f_atm',{c:'atm',cap:10,dis:{metal:3,parts:3}});F('sdep','保險箱牆','f_sdep',{c:'sdep',cap:40,lock:1});F('postr','包裹架','f_postr',{c:'parcel',cap:50,dis:{wood:3}});F('herbc','中藥櫃','f_herbc',{c:'tcm',cap:40,goods:1,dis:{wood:5}});
F('cagep','寵物籠','f_cagep',{c:'pets',cap:30,goods:1,dis:{metal:3}});F('jewc','珠寶櫃','f_jewc',{c:'jewel',cap:20,goods:1,dis:{wood:2,glassp:2}});F('piano','鋼琴','f_piano',{play:'piano',dis:{wood:6,wire:4}});F('tickm','售票機','f_tickm',{c:'atm',cap:10,dis:{metal:3,parts:3}});F('seatr','候車椅','f_seatr',{sit:1,dis:{metal:2},wt:20});
F('xray','行李檢查機','f_xray',{c:'bagg',cap:20,dis:{metal:4,parts:4}});F('carou','行李轉盤','f_carou',{c:'bagg',cap:60,dis:{metal:5}});F('altar2','神桌','f_altar2',{c:'offer',cap:30,pray:2});F('drumb','大鼓','f_drum',{play:'drum',dis:{wood:3,lthr:2}});F('stoolr','紅塑膠椅','stoolr',{sit:1,dis:{plas:1},wt:1});F('ftabl','折疊桌','ftabl',{dis:{metal:2},wt:8});
F('fcart','攤車','fcart1',{c:'cartf',cap:20,dis:{metal:3,wood:1}});F('fcart2','攤車','fcart2',{c:'cartf',cap:20,dis:{metal:3,wood:1}});F('drinkb','飲料吧台','counter',{c:'drinkb',cap:30,goods:1,dis:{wood:3}});F('drm2','汽油桶','barrel',{c:'fueld',cap:20,dis:{metal:1}});
Object.assign(SEAT,{barch:{h:.55,f:.22,s:[0]},gchr:{h:.5,f:.18,s:[0]},seatr:{h:.47,f:.2,s:[-.9,-.3,.3,.9]},stoolr:{h:.45,f:.14,s:[0]}});
const L=(k,a,b,sh,...t)=>{LOOT[k]={n:[a,b],...(sh?{shop:1}:{}),t}};
L('bakery',4,7,1,['bread',7,2,5],['bague',4,1,3],['donut',4,1,4],['cupc',3,1,3],['cake',2,1,1],['puffc',3,1,4],['macar',2,2,4],['cookie',3,1,3],['pie',2,1,1],['pcake',3,2,4],['butter',2,1,1],['flour',2,1,2]);
L('toys',3,6,1,['plush',3,1,1],['toyr',1.4,1,1],['cards',2,1,1],['ctrl',1,1,1],['batt',4,2,6],['snowg',1,1,1],['mbox',.8,1,1],['w:slshot',1,1,1],['ball',2,10,20],['candy',3,1,3],['plas',3,1,3],['w:bat',1,1,1]);
L('bookst',3,6,1,['novel',8,1,2],['bk_carp',2,1,1],['bk_mech',2,1,1],['bk_cook',2,1,1],['bk_farm',2,1,1],['bk_aid',2,1,1],['bk_gun',1,1,1],['bk_fish',1.6,1,1],['bk_rear',1.6,1,1],['tape',2,1,2],['glue',2,1,1],['album',1,1,1],['vinyl',1,1,1],['cards',1,1,1]);
L('flowr',2,4,1,['s_sunf',3,1,3],['s_herb',2,1,2],['s_berry',2,1,2],['fert',3,1,3],['watering',1,1,1],['wire',1,1,1],['herb',2,1,3],['s_lemon',.7,1,1],['s_orange',.7,1,1]);
L('salon',1,3,0,['alcohol',3,1,1],['cloth',3,1,3],['w:knife',.6,1,1],['bean',.8,1,1],['scarf',1,1,1],['sungl',1,1,1],['chem',1,1,1]);
L('netc',1,3,0,['parts',4,1,3],['ramen',4,1,2],['energy',4,1,2],['chip',1.6,1,1],['soda',3,1,2],['smokes',1,1,1],['ctrl',.5,1,1],['wire',2,1,2],['caff',1,1,1]);
L('gymn',1,3,0,['pbar',4,1,4],['elecp',3,1,3],['energy',3,1,2],['water',3,1,3],['icepk',2,1,1],['runsh',.8,1,1],['kneep',1,1,1],['bandage',2,1,2],['sneak',1,1,1]);
L('tillb',1,3,0,['tape',3,1,2],['candy',2,1,2],['coinc',.8,1,1],['watch',1,1,1],['coffee',2,1,1],['w:baton',.4,1,1],['a9',.8,8,20]);L('atm',0,2,0,['chip',3,1,1],['parts',4,1,2],['wire',2,1,2],['coinc',.4,1,1]);
L('sdep',4,7,0,['ring',4,1,1],['coinc',4,1,2],['watch',4,1,2],['medal',1.4,1,1],['m_pgld',.8,1,1],['w:revolver',1,1,1],['w:magnum',.7,1,1],['a45',2,12,24],['note',2,1,1],['album',2,1,1],['mbox',1.2,1,1],['a50',.7,4,8]);
L('parcel',2,5,0,['novel',2,1,1],['parts',2,1,3],['batt',2,1,3],['cloth',2,1,3],['tape',3,1,2],['mtool',.8,1,1],['headl',.8,1,1],['boots',.6,1,1],['downj',.6,1,1],['m_red',.35,1,1],['m_cbear',.4,1,1],['m_ccat',.4,1,1],['dc_paw',.4,1,1],['pcake',1.4,1,3],['pstove',.6,1,1],['bag2',.4,1,1],['toyr',.5,1,1],['w:bow',.25,1,1],['note',1,1,1]);
L('tcm',4,7,1,['herb',8,2,6],['ginger',4,1,3],['salve',3,1,2],['htea',3,1,2],['pills',2,1,2],['vita',2,1,2],['s_herb',2,1,3],['s_ginger',2,1,2],['honey',2,1,1],['antler',.4,1,1],['ricew',2,1,2]);
L('pets',2,5,1,['dogfd',7,2,6],['feed',4,2,5],['dgl',1,1,1],['dgv1',1,1,1],['cloth',2,1,2],['f_gld',1,1,2],['vita',1,1,1]);L('jewel',2,4,0,['ring',5,1,2],['watch',5,1,2],['coinc',2,1,1],['mbox',.8,1,1],['m_pgld',.4,1,1],['m_cbell',.5,1,1]);
L('bagg',3,6,0,['cloth',5,1,4],['novel',2,1,1],['jeans',2,1,1],['hoodie',2,1,1],['downj',1,1,1],['cam',1,1,1],['whisk',1.4,1,1],['pcake',2,1,3],['bandaid',2,1,3],['pills',2,1,1],['sungl',1.4,1,1],['duff',1,1,1],['snowg',1,1,1],['album',.8,1,1],['batt',2,1,3],['choco',2,1,3],['medal',.3,1,1]);
L('offer',2,4,0,['apple',5,1,4],['orange',5,1,4],['pine',2,1,1],['ricew',4,1,2],['cookie',3,1,2],['lighter',3,1,1],['candy',2,1,3],['moonc',2,1,2],['pz_lant',.6,1,1],['peachc',2,1,2]);
L('cartf',1,4,0,['saus',4,1,4],['oil',3,1,1],['flour',2,1,2],['gegg',3,2,5],['teaegg',2,1,3],['bloodc',2,1,2],['fuel',.8,1,1],['corn',2,1,3],['lighter',1,1,1],['w:knife',1,1,1],['ntok',.6,1,2]);
L('drinkb',3,6,1,['boba',4,1,3],['tea',4,1,3],['juice',4,1,3],['aiyu',3,1,2],['papam',3,1,2],['herbj',3,1,2],['frap',2,1,2],['teab',4,2,6],['sugar',3,1,3],['milk',2,1,2],['lemon',2,1,3]);
L('fueld',1,2,0,['fuel',4,1,2],['jerry',1,1,1]);}
// ================= 4.0 故事裡的東西 =================
{const Q=(n,i,d)=>({n,w:.1,cat:'任務',p:0,i,d}),K=(n,w,p,i,o={})=>({n,w,cat:'收藏',p,i,...o});
Object.assign(ITEMS,{q_bag:Q('小滿的書包','sy_bag','在停住的火車上找到的，要拿給陳站長'),q_wall:Q('小滿的畫','sy_draw','貼在高中教室裡的，要拿給陳站長'),q_prop:Q('飛機螺旋槳','sy_prop','從斷翼的飛機上拆下來的，要拿給林機長'),q_chart:Q('航圖','sy_chart','畫著往東的路線，要拿給林機長'),q_let:Q('阿明的信','sy_lets','沒有寄出去的信，要拿給阿春婆婆'),q_mail:Q('沒送到的信','sy_lets','郵差老許剩下的信，地址標在任務裡'),q_key:Q('金庫鑰匙','i_ring','老王交接給你的，開得了前夜銀行後面的櫃子'),
whis:K('站長的哨子',.05,60,'sy_whis',{use:1,tk:360,mood:8,d:'吹一聲，好像聽得到有車要進站'}),sciss:K('美鳳的剪刀',.1,40,'sy_card',{d:'很利。刀柄上纏著布，磨得很薄'}),q_tape:K('小樹的錄音帶',.05,40,'sy_tape',{use:1,tk:720,mood:14,d:'「各位聽眾晚安，這裡是前夜電台。」'}),
amj:{...ITEMS.leath,n:'阿明的外套',i:ITEMS.leath.i,p:0,d:'只穿過一次。內側用紅線繡了一個「明」字',arm:(ITEMS.leath.arm||0)+.06}});}

// ================= 4.1 新增：更多種類的殭屍 =================
// ai 有自己的招式（mut.js）、low 在地上爬、fp 不怕火、sh 拿盾牌、qt 走路沒聲音、mut 變異太深，血清救不回來、lt 掉的東西 [物品,機率,最少,最多]
ZT.walker.v=[...ZT.walker.v,'zb1','zb2','zb3','zb4','zb5','zb6','zb7','zb8','zb9','zb10','zb11','zb12','zb13','zb14'];
ZT.crawler.v=['z5','z3','z9','z1','zb11','zb12','zb8','zb2'];ZT.runner.v=['z6','z2','za','z7','zb4','zb14','zb13','zb3'];ZT.brute.v=['z5','z3','zb7'];ZT.scream.v=['z8','zb1','zb12'];
Object.assign(ZT,{
 creep:{n:'爬行者',d:'下半身沒了，用手拖著身體爬。很矮，草叢裡看不清楚，會抓你的腳踝',hp:42,spd:.95,dmg:7,rate:1.15,v:['zcrw'],s:1,low:1,mut:1,xp:1.5},
 spit:{n:'吐酸者',d:'停在幾公尺外朝你吐酸液。地上會留一灘，別站在裡面。脖子上的囊會發光',hp:88,spd:1.05,dmg:6,rate:1.5,v:['zspt'],s:1.02,ai:1,mut:1,xp:4,lt:[['alcohol',.12,1,1]]},
 leap:{n:'飛撲者',d:'蹲著等你靠近，然後一口氣跳過來。看到地上的圈就往旁邊閃',hp:64,spd:3,dmg:9,rate:.95,v:['zlep'],s:1,run:1,ai:1,mut:1,xp:4,idl:'Crouch_Idle_Loop'},
 giant:{n:'巨臂者',d:'右手長成一大塊肉，會衝撞和砸地。撞到牆會暈，那時候最好打',hp:460,spd:1.05,dmg:24,rate:1.9,v:['ztnk'],s:1.2,fat:1.06,arm:.1,ai:1,big1:1,mut:1,xp:14,lt:[['parts',.8,2,4],['metal',.6,2,5],['aid',.25,1,1]]},
 fire:{n:'焦屍消防員',d:'燒不死，火焰噴射器和汽油彈都沒用。倒下時身上的餘火會散開',hp:150,spd:1.05,dmg:11,rate:1.35,v:['zfir'],s:1.05,arm:.3,ai:1,fp:1,mut:1,xp:5,wear:[['Head','i_fireh',0,1.735,.055,-.1,0,0,1.2]],lt:[['firesu',.1,1,1],['fireh',.14,1,1],['w:axe:60',.12,1,1]]},
 haz:{n:'防護衣感染者',d:'背上的氣瓶會漏。倒下之後那裡會有一陣子毒氣，戴防毒面具就沒事',hp:112,spd:.95,dmg:8,rate:1.4,v:['zhaz'],s:1,arm:.12,ai:1,mut:1,xp:4,wear:[['Chest','bs_tanks',0,1.1,-.2,-.5,PI_,0,.62]],lt:[['hazmat',.1,1,1],['gasm',.12,1,1],['pills',.2,1,1]]},
 stalk:{n:'夜行者',d:'晚上才出來，走路沒有聲音。怕光，用手電筒照牠會變得很慢',hp:74,spd:3.5,dmg:10,rate:.9,v:['zstk'],s:1.08,run:1,ai:1,qt:1,mut:1,xp:5},
 shld:{n:'鎮暴盾牌手',d:'正面打不太動。推開牠、繞到背後，或是用爆炸',hp:170,spd:.9,dmg:12,rate:1.4,v:['zswat'],s:1.06,arm:.25,ai:1,sh:1,mut:1,xp:6,drop:'tag',att:'Sword_Attack',wear:[['root','bs_shield',.1,1,.52,0,.1,0,.92],['Head','rhelm',0,1.585,.05,0,0,0,.84]],lt:[['w:baton:60',.16,1,1],['w:shieldw:110',.1,1,1]]},
 nest:{n:'鼠巢者',d:'身體裡住著老鼠。打倒牠之後，老鼠會跑出來',hp:125,spd:.8,dmg:9,rate:1.5,v:['znst'],s:1.08,fat:1.06,ai:1,mut:1,xp:4},
 zdog:{n:'感染犬',d:'兩三隻一起行動，跑得很快，會撲上來咬',hp:36,spd:4.7,dmg:7.5,rate:1.2,v:['zdog'],s:.62,dog:1,mut:1,xp:2.5},
});
// 幾天之後才會出現、有多常見
export const MUT=[['creep',1,3],['zdog',2,2.2],['haz',3,1.7],['spit',3,2],['fire',4,1.5],['leap',4,2],['nest',5,1.4],['stalk',5,1.6],['shld',6,1.3],['giant',8,.8]];
// 屍潮裡，原本的種類有時候換成新的：原本是誰 → [哪幾種, 機率]
export const HSUB={walker:[['creep','haz','spit','zdog'],.13],runner:[['leap','zdog'],.3],armor:[['shld','fire'],.35],brute:[['nest','giant'],.4],scream:[['spit'],.25]};
// 哪種房子裡會遇到哪種打扮
export const ZDRESS={hosp:['zb1','zb8','zb1','zb8','z8'],school:['zb2','zb3'],hsch:['zb2','zb3'],diner:['zb7','zb13'],mkt:['zb7','zb12','zb11'],fire:['z3'],hangar:['zb9'],offc:['zb6','z4'],bank:['zb6','z4'],post:['zb13','zb6'],gymh:['zb14','zb4'],ware:['z3','zb10'],stat:['zb5','zb6'],term:['zb5','zb6','z4'],temp:['zb11','zb12'],church:['zb11','zb12','z4']};

// ================= 4.2 霧港：六隻頭目、海裡的魚、漁具和獎品 =================
Object.assign(ZT,{
 b_lit:{n:'守燈人',hp:1750,spd:1.4,dmg:19,rate:1.5,v:['zhaz'],s:1.42,boss:1,bid:'lit',xp:45,att:'Sword_Attack',wear:[['Head','pb_souw',0,1.62,.02,0,0,0,1.02],['Hips','pb_coat',0,.84,.12,-.12,0,0,.6],['Hips','pb_coat',0,.84,-.14,-.1,PI_,0,.6],['HandR','pb_lamp',-1.2,1.31,.03,0,0,-1.57,1.05]]},
 b_but:{n:'罐頭屠夫',hp:2100,spd:1.45,dmg:28,rate:1.7,v:['zb7'],s:1.55,fat:1.26,arm:.1,boss:1,bid:'but',xp:50,att:'Sword_Attack',wear:[['Hips','pb_apr',0,.88,.14,-.12,0,0,.82],['HandR','pb_clea',-.76,1.3,.12,1.57,0,0,1.15],['HandL','pb_hook',1.4,1.31,.03,0,0,1.57,.82]]},
 b_war:{n:'典獄長',hp:1950,spd:1.6,dmg:22,rate:1.3,v:['zb9'],s:1.44,arm:.2,boss:1,bid:'war',xp:50,drop:'tag',att:'Sword_Attack',wear:[['Head','pb_wcap',0,1.735,.045,0,0,0,.98],['HandR','pb_ebat',-.75,1.3,.1,1.57,0,0,1.3],['Hips','pb_keys',.2,.92,.05,0,1.2,0,.9]]},
 b_clo:{n:'小丑團長',hp:1800,spd:2.1,dmg:18,rate:1.1,v:['z4'],s:1.36,boss:1,bid:'clo',xp:50,att:'Punch_Cross',wear:[['Head','pb_ston',0,1.66,0,0,0,.12,1],['Head','pb_nose',0,1.55,.13,0,0,0,1],['Chest','pb_ruff',0,1.42,.01,0,0,0,1.1],['HandR','pb_cane',-.75,1.3,.1,1.57,0,0,1.1]]},
 b_spo:{n:'孢子母體',hp:2700,spd:.62,dmg:24,rate:1.8,v:['znst'],s:1.75,fat:1.4,boss:1,bid:'spo',xp:55,att:'Zombie_Scratch',wear:[['Head','pb_crow',0,1.6,0,0,0,0,1.35],['Chest','pb_spb',0,1.34,-.06,0,0,0,1.15],['Hips','pb_spb',.02,.98,-.12,0,0,0,.8],['UpperArmL','pb_pod',.32,1.32,.0,0,0,0,.42],['UpperArmR','pb_pod',-.32,1.3,.0,0,0,0,.5],['UpperLegR','pb_pod',-.12,.62,.08,0,0,0,.34]]},
 b_lev:{n:'潮汐巨獸',hp:9800,spd:1.75,dmg:38,rate:1.9,v:['ztnk'],s:2.3,fat:1.26,arm:.45,boss:1,bid:'lev',big:1,xp:180,att:'Sword_Attack',wear:[['HandL','pb_crab',.74,1.31,.02,0,0,-1.57,1.05],['HandR','pb_anch',-.76,1.3,1.25,-1.57,0,0,.86],['Chest','pb_shel',0,1.36,-.08,0,PI_,0,1.05],['Hips','pb_shel',0,1,-.12,0,PI_,0,.8],['UpperArmL','pb_shel',.3,1.42,0,-1.57,0,0,.62],['UpperArmR','pb_shel',-.3,1.42,0,-1.57,0,0,.7],['Head','pb_shel',0,1.62,-.02,-1.3,0,0,.42]]},
 b_bld:{n:'拆樓工頭',hp:1480,spd:1.35,dmg:25,rate:1.6,v:['zb10'],s:1.48,fat:1.16,arm:.12,boss:1,bid:'bld',xp:38,att:'Sword_Attack',wear:[['Head','pb_hhat',0,1.735,.045,0,0,0,.92],['Torso','pb_hiv',0,1.25,.062,0,0,0,.92],['HandR','pb_sled',-.75,1.3,.1,1.57,0,0,.8],['HandL','pb_wball',.75,1.29,.03,0,0,-1.57,1]]},
 b_cmd:{n:'重裝士官',hp:1760,spd:1.15,dmg:24,rate:1.5,v:['zb9'],s:1.5,fat:1.16,arm:.28,boss:1,bid:'cmd',xp:42,drop:'tag',att:'Punch_Cross',wear:[['Head','pb_bere',0,1.745,.045,0,0,0,.95],['Torso','pb_ammo',0,1.24,-.15,0,PI_,0,.9],['Torso','pb_belt',0,1.22,.045,0,0,0,1],['HandR','pb_mgun',-.75,1.29,.14,1.57,0,0,1]]},
 b_pe:{n:'體育老師',hp:1390,spd:2.35,dmg:19,rate:1,v:['zb14'],s:1.36,boss:1,bid:'pe',xp:36,att:'Punch_Cross',wear:[['Head','pb_hbnd',0,1.745,.045,0,0,0,.94],['Torso','pb_bib',0,1.25,.062,0,0,0,.92],['Chest','pb_whis',0,1.38,.045,0,0,0,1],['HandL','pb_meg',.76,1.3,.08,1.57,0,0,.95]]},
 b_pil:{n:'末班機長',hp:1600,spd:1.6,dmg:21,rate:1.2,v:['z4'],s:1.42,boss:1,bid:'pil',xp:40,att:'Sword_Attack',wear:[['Head','pb_pcap',0,1.735,.045,0,0,0,.95],['Chest','pb_pil',0,1.2,.035,0,0,0,1.02],['HandR','pb_wand',-.75,1.3,.1,1.57,0,0,1.2],['HandL','pb_wand',.75,1.3,.1,1.57,0,0,1.2]]},
 clod:{n:'小丑分身',hp:46,spd:2.2,dmg:8,rate:1.1,v:['z4'],s:1.36,xp:1,wear:[['Head','pb_ston',0,1.66,0,0,0,.12,1],['Head','pb_nose',0,1.55,.13,0,0,0,1],['Chest','pb_ruff',0,1.42,.01,0,0,0,1.1]]},
});
Object.assign(ZDRESS,{cann:['zb7','z5'],pris:['zb4','z3'],qlab:['zb1','zb8'],pstat:['zb5']});
Object.assign(WEAPONS,{
 anchorw:{n:'船錨',t:'melee',dmg:112,rate:1.24,range:2.1,arc:1.6,w:6.5,m:'anchorw',dur:320,sta:11,bl:1,d:'從潮汐巨獸手上搶來的。一下掃倒一片，非常重'},
 shockb:{n:'典獄長的電棍',t:'melee',dmg:36,rate:.5,range:1.7,arc:1,w:1,m:'shockb',dur:260,sta:3.6,stun:1.1,d:'打到就會麻一下，動不了'},
 hookw:{n:'長柄肉鉤',t:'melee',dmg:52,rate:.56,range:1.75,arc:1,w:1.3,m:'hookw',dur:190,sta:4.4,bld:4,d:'鉤到會一直流血'},
});
Object.assign(ITEMS,{
 tr_bld:{n:'工頭的安全帽',w:.5,cat:'收藏',i:'tr_bld',one:1,d:'帽子裡面寫著「安全第一」'},tr_cmd:{n:'士官的兵籍牌',w:.2,cat:'收藏',i:'tr_cmd',one:1,d:'兩面都磨到看不清名字'},tr_pe:{n:'老師的哨子',w:.1,cat:'收藏',i:'tr_pe',one:1,d:'吹一聲，全校都會跑起來'},tr_pil:{n:'機長的帽子',w:.4,cat:'收藏',i:'tr_pil',one:1,d:'最後一班飛機沒有起飛'},
 tr_lit:{n:'守燈人的提燈',w:1,cat:'收藏',i:'tr_lit',one:1,d:'燈芯怎麼吹都不會滅'},tr_but:{n:'屠夫的大刀',w:2,cat:'收藏',i:'tr_but',one:1,d:'刀背上刻著每一天殺了幾隻'},tr_war:{n:'典獄長的鑰匙圈',w:.5,cat:'收藏',i:'tr_war',one:1,d:'一間牢房一把，每一把都磨亮了'},
 tr_clo:{n:'團長的高帽子',w:.5,cat:'收藏',i:'tr_clo',one:1,d:'帽子裡面是空的。大概吧'},tr_spo:{n:'母體的菌傘',w:1,cat:'收藏',i:'tr_spo',one:1,d:'已經烤乾了，不會再長'},tr_lev:{n:'巨獸的螯',w:3,cat:'收藏',i:'tr_lev',one:1,d:'夾得斷鐵鍊'},
 f_mac:F_('鯖魚',.6,12,1.5,14,'w_mac',{raw:1,fv:2,d:'霧港的海裡才有'}),f_squ:F_('小卷',.3,9,1.5,14,'w_squ',{raw:1,fv:1,d:'霧港的海裡才有，晚上比較多'}),f_grp:F_('石斑魚',2.4,18,1.5,34,'w_grp',{raw:1,fv:3,d:'躲在防波堤的石頭縫裡'}),f_tun:F_('黑鮪魚',22,30,2,160,'w_tun',{raw:1,fv:16,d:'力氣很大，拉線要慢慢來'}),
 squid:F_('烤小卷',.2,30,3,0,'d_squid',{mood:17,ef:[['luk',2]],h:6}),sashi:F_('生魚片拼盤',.4,44,1,0,'d_sashi',{mood:26,ef:[['str',2],['spd',2]],h:7}),
});
for(const k of['f_mac','f_squ','f_grp','f_tun']){QB.add(k);ITEMS['sp_'+k.slice(2)]={n:ITEMS[k].n+'標本',w:ITEMS[k].w*.7,cat:'收藏',i:ITEMS[k].i,ic:k,sp:k,d:'做好的標本，放多久都不會壞'}}
Object.assign(ING,{f_mac:['sta',1.6,'f'],f_squ:['luk',1.3,'f'],f_grp:['def',1.9,'f'],f_tun:['str',2.9,'f']});
COOK.push({id:'squid',q:2,n:'烤小卷 ×2',c:{f_squ:2}},{id:'sashi',q:2,n:'生魚片拼盤 ×2',c:{f_tun:1,ginger:1}});
Object.assign(LOOT,{
 gearf:{n:[2,4],t:[['rope',4,1,2],['lure',4,1,3],['worm',4,2,6],['rod',1.6,1,1],['empty',2,1,3],['knife',0,1,1],['w:knife',1.4,1,1],['w:hook',1,1,1],['w:oar',1.2,1,1],['tape',2,1,1],['cloth',2,1,3],['raint',.4,1,1],['harp',1.6,2,5],['w:harpg',.35,1,1],['flash',1.2,1,1],['flare',1.4,1,2],['w:flareg',.6,1,1]].filter(e=>e[1]>0&&(e[0].startsWith('w:')?WEAPONS[e[0].slice(2)]:ITEMS[e[0]]))},
 seafd:{n:[1,3],t:[['f_mac',5,1,3],['f_squ',4,1,3],['f_crb',3,1,2],['f_shr',4,2,5],['f_grp',1.4,1,1],['dfish',2.4,1,2]]},
 canny:{n:[2,4],t:[['tuna',7,2,6],['can',6,2,5],['canred',4,1,4],['spam',4,1,4],['cornc',3,1,3],['peachc',2.4,1,2],['oil',2,1,2],['empty',2,1,3],['metal',2,1,3]]},
 prisn:{n:[1,3],t:[['cloth',4,1,2],['smokes',3,1,2],['novel',2,1,1],['choco',2,1,2],['ramen',3,1,2],['pills',2,1,1],['lockpick',2.4,1,2],['w:knuck',1,1,1],['w:icep',.6,1,1],['bandage',2,1,2],['coin',1,1,4],['w:pipew',1.2,1,1]].filter(e=>e[0].startsWith('w:')?WEAPONS[e[0].slice(2)]:ITEMS[e[0]])},
 prize:{n:[1,3],t:[['plush',5,1,2],['candy',5,2,5],['toyr',3,1,1],['m_cbear',1.2,1,1],['m_ccat',1.2,1,1],['m_cstar',1.2,1,1],['m_ppnk',.7,1,1],['m_pneo',.7,1,1],['firew',2,1,2],['soda',3,1,2],['popc',3,1,2],['cookie',2,1,3]].filter(e=>ITEMS[e[0]])},
});
Object.assign(FT,{
 fcr:{n:'保麗龍魚箱',m:'p_fcra',c:'seafd',cap:40},gearb:{n:'漁具箱',m:'crate',c:'gearf',cap:50},canpl:{n:'罐頭棧板',m:'p_canp',c:'canny',cap:140},prizb:{n:'獎品攤位',m:'p_boot',c:'prize',cap:50},prlk:{n:'囚犯置物櫃',m:FT.locker.m,c:'prisn',cap:25},
 canlf:{n:'罐頭輸送帶',m:'p_canl',dis:{metal:6,parts:2},wt:60},vatf:{n:'殺菌釜',m:'p_vat',dis:{metal:8},wt:120},hangf:{n:'吊掛架',m:'p_hang',dis:{metal:4},wt:50},fungf:{n:'巨大菇類',m:'p_fung',dis:{shroom:3},wt:40},
});

// ================= 4.5 =================
// 火藥在更多地方找得到
for(const[k,...e]of[['armory',4,3,7],['guns',4,2,6],['hard',1.6,1,3],['ware',1.4,1,4],['tools',1,1,2],['garage',.8,1,2],['farm',.9,1,3],['stash',1.6,2,4],['mini',2,3,6],['corpse',.35,1,2]])if(LOOT[k])LOOT[k].t.push(['powder',...e]);
// 新的魚。每一格：名字、重量、飽食、價錢、照哪個模型改、顏色[色,混多少,亮度]、大小、出幾份魚肉、入菜效果、效果量、
// 力氣、幾公斤、出現的水域、時間、吃假餌、能養在魚缸、說明
const FS=[
 ['zac','溪哥',.12,7,9,'w_ayu',['#7fb8c8',.5,2.2],.8,1,'spd',1.2,.18,[.04,.16],{wood:5,farm:2},'d',0,1,'溪邊最常見的小魚，一群一群的'],
 ['acr','石賓',.4,11,15,'ftro',['#9a8a4a',.6,2],.9,1,'sta',1.6,.42,[.15,.9],{wood:4.5},'d',0,0,'身上有七條黑帶，喜歡躲在石頭底下'],
 ['kuh','苦花',.6,13,22,'ftro',['#c8c2a0',.65,2.2],1,2,'def',1.6,.52,[.2,1.4],{wood:3},'d',1,0,'水很乾淨的溪才有'],
 ['opp','馬口魚',.2,9,13,'w_ayu',['#d8806a',.55,2.2],.95,1,'spd',1.5,.3,[.06,.28],{wood:3,lake:1},'d',1,1],
 ['gam','大肚魚',.02,2,3,'w_gld',['#9aa08a',.85,2.1],.6,1,'luk',.4,.05,[.005,.02],{park:4,town:4,farm:3,sewer:.8},'',0,1,'哪裡都能活，煮湯剛好'],
 ['bet','蓋斑鬥魚',.03,2,16,'w_gld',['#3a6ab8',.7,2.3],.8,1,'luk',1,.06,[.01,.03],{farm:2,park:1.4},'',0,1,'顏色很漂亮，養在魚缸裡會張開鰭'],
 ['wcf','塘虱魚',.9,13,14,'fcat',['#4a4438',.75,2.2],.9,2,'reg',1.5,.5,[.3,2],{farm:4,town:2,sewer:1.6},'nr'],
 ['mrm','鱸鰻',3,22,48,'feel',['#8a7440',.7,2.3],1.5,3,'str',2.4,.85,[1.5,9],{wood:1.2,lake:.8},'n',1,0,'很大一條，力氣也很大'],
 ['ssw','黃鱔',.3,10,18,'feel',['#c89a3a',.7,2.3],.75,1,'sta',1.7,.35,[.1,.5],{farm:3.5,town:.6},'nr'],
 ['cul','曲腰魚',1.4,15,26,'w_mac',['#cfd4d2',.75,2.2],1.2,2,'spd',1.9,.62,[.6,3.6],{lake:3},'d',1],
 ['rbt','虹鱒',.9,14,26,'ftro',['#d88a94',.5,2.4],1.1,2,'str',1.6,.55,[.4,2.6],{wood:2.4,lake:.6},'d',1],
 ['bre','武昌魚',.8,13,17,'fcru',['#8a96a0',.6,2.2],1.25,2,'cap',1.3,.4,[.4,2],{lake:2.4,farm:1.5}],
 ['red','紅尼羅',.8,14,18,'ftil',['#e0705a',.65,2.4],1.05,2,'sta',1.4,.35,[.3,1.6],{farm:3,town:3,park:1}],
 ['plc','琵琶鼠',.7,8,4,'fcat',['#6a4a2a',.8,2.2],.85,1,'def',1,.45,[.2,1.2],{town:2.4,sewer:3,park:1.2,farm:1},'',0,1,'皮很硬，本來是人家養來清魚缸的'],
 ['bhd','大頭鰱',5,20,34,'fbig',['#8a8a78',.6,2.2],.8,5,'cap',2.2,.82,[3,16],{lake:1.6,farm:1}],
 ['bkc','青魚',7,22,46,'w_gra',['#2f3a48',.8,2.4],1.25,6,'str',2.3,.9,[4,24],{lake:.8},'d',0,0,'最愛吃螺，拉起來像拖一塊石頭'],
 ['gko','黃金鯉',1.4,8,70,'fkoi',['#e8b02a',.85,2.6],1.05,1,'luk',2.6,.4,[.6,3.2],{park:.5,lake:.12},'',0,1,'全身金色，很難得'],
 ['cry','小龍蝦',.1,8,12,'w_shr',['#a8281e',.85,2.4],1.25,1,'str',.9,.08,[.02,.08],{farm:3,lake:1.5,town:1.6,park:1}],
 ['prw','泰國蝦',.15,10,22,'w_shr',['#3a6a9a',.8,2.4],1.4,1,'luk',1.4,.12,[.04,.2],{farm:2.2,lake:1},'n',0,0,'兩隻藍色的大螯'],
 ['alb','白子鯰',1,13,30,'fcat',['#f2e2dc',.9,2.8],.95,2,'reg',1.8,.52,[.4,2.6],{sewer:2.6},'',0,1,'沒有曬過太陽，整隻是白的'],
 ['tri','三眼魚',.8,10,40,'w_mut',['#8ab84a',.6,2.4],.9,1,'luk',2,.6,[.3,1.8],{sewer:1},'',1,1,'多了一隻眼睛。煮熟就沒事'],
 ['glo','夜光鰻',.5,12,55,'feel',['#3ae0c0',.8,3],.95,1,'sta',2.6,.6,[.2,1.2],{sewer:.9,wood:.35},'N',0,1,'晚上才出來，在黑暗裡會發亮'],
 ['bbr','黑鯛',.9,15,24,'fcru',['#3a4248',.7,2.3],1.3,2,'def',1.7,.5,[.3,2.4],{sea:4.5},'n'],
 ['rsb','嘉鱲魚',1.2,17,36,'fcru',['#e0705e',.7,2.5],1.35,2,'reg',1.9,.55,[.4,3.4],{sea:2.8},'d',0,0,'紅色的，過年才捨得買'],
 ['hai','白帶魚',.8,14,22,'w_mac',['#d8dee2',.92,2.9],1.2,2,'spd',1.7,.52,[.3,1.8],{sea:4},'n',1],
 ['mah','鬼頭刀',5,22,52,'fbig',['#4aa86a',.7,2.4],.85,5,'str',2.3,.88,[3,15],{sea:1.2},'d',1,0,'出水的時候是金綠色的'],
 ['amb','紅魽',4,21,58,'w_tun',['#c8a070',.65,2.4],.5,4,'str',2.4,.86,[2.5,14],{sea:1.3},'d',1],
 ['cob','海鱺',5,21,46,'w_snk',['#4a4238',.7,2.2],1.35,5,'cap',2.2,.84,[3,16],{sea:1.2},'',1],
 ['hom','竹筴魚',.25,9,10,'w_mac',['#7fa07a',.6,2.3],.8,1,'sta',1.2,.25,[.1,.4],{sea:6},'d'],
 ['sau','秋刀魚',.15,9,9,'w_mac',['#6a84a8',.7,2.3],.75,1,'spd',1.1,.18,[.08,.2],{sea:5},'n'],
 ['flt','比目魚',1.2,15,32,'fcru',['#8a7250',.85,2.2],1.4,2,'def',1.8,.46,[.4,3],{sea:2.2},'',0,0,'兩隻眼睛長在同一邊'],
 ['oct','章魚',1.2,14,28,'w_squ',['#a84a3a',.75,2.4],1.4,2,'luk',1.9,.5,[.4,3],{sea:2.2},'n',1],
 ['lob','龍蝦',.9,16,64,'w_shr',['#7a2a34',.85,2.5],2,2,'str',2.2,.3,[.4,1.8],{sea:1.1},'n',0,0,'以前一隻要好幾千塊'],
 ['swc','花蟹',.4,12,24,'w_crb',['#4a6a9a',.65,2.4],1.15,1,'def',1.5,.3,[.15,.6],{sea:3},'n'],
 ['puf','河豚',.6,4,30,'fcru',['#d8c878',.75,2.4],.95,1,'luk',1.5,.4,[.2,1],{sea:1.8},'',0,1,'生氣的時候會鼓起來。內臟有毒，煮之前要處理乾淨'],
 ['shk','小鯊魚',9,24,90,'w_tun',['#6a7680',.85,2.2],.62,7,'cap',2.6,.95,[6,30],{sea:.6},'n',1,0,'小心牠的牙齒'],
 ['swo','旗魚',18,28,150,'w_tun',['#2a4a80',.7,2.4],.92,13,'str',2.8,1,[30,150],{sea:.3},'d',1,0,'上顎像一把長劍，拉上來要很久'],
 ['sba','海鱸',1.6,16,30,'fbas',['#a8b0b0',.7,2.3],1.2,2,'sta',1.8,.6,[.6,4.5],{sea:3},'d',1],
 // 5.0
 ['ele','電鰻',2.6,13,44,'feel',['#4a463c',.8,2.2],1.35,2,'spd',2.2,.66,[1.2,7],{wood:.7,farm:.8,sewer:1.1},'n',1,1,'身上帶電。養在池裡能幫家裡發電，也能拿來充電池'],
 ['lan','燈籠魚',.3,7,22,'w_gld',['#2c3350',.85,2.2],1.1,1,'luk',1.8,.2,[.08,.5],{deep:5},'n',0,0,'住在很深的地方，肚子上有一排小燈'],
 ['opa','月魚',9,20,95,'fbig',['#d0705a',.75,2.5],.9,7,'reg',2.7,.8,[14,62],{deep:1.5},'d',0,0,'圓得像一個盤子，肉是溫的'],
 ['mar','藍槍魚',22,28,190,'w_tun',['#1f4f9a',.75,2.7],1.05,15,'spd',3,1,[70,280],{deep:.75},'d',1,0,'海裡游得最快的魚之一，會整條跳出水面'],
 ['oar','皇帶魚',12,16,110,'feel',['#c9d0d6',.85,2.9],2.1,7,'sta',2.7,.78,[10,48],{deep:.6},'N',0,0,'老人家說，看到牠浮上來就快要地震了'],
 ['gsq','大王魷',14,20,120,'w_squ',['#a8402e',.8,2.5],2.2,9,'luk',2.6,.9,[18,110],{deep:.8},'N',1,0,'眼睛跟碗一樣大'],
 ['bet2','大目鮪',16,26,130,'w_tun',['#3c4e6a',.7,2.4],.85,11,'str',2.7,.96,[26,120],{deep:1.6},'',1],
 // 5.1 湖
 ['ysh','銀魚',.03,4,8,'w_ayu',['#dfe8ec',.9,2.8],.6,1,'imm',1,.06,[.01,.04],{lake:4},'d',0,1,'身體幾乎是透明的，一撈一大把'],
 ['wht','白鰱',2.4,14,18,'fbig',['#b9c0bd',.7,2.5],.72,3,'sta',1.7,.55,[.8,7],{lake:2.2,farm:1}],
 ['rdf','赤眼鱒',1,13,24,'w_gra',['#a86a4a',.6,2.3],.7,2,'spd',1.7,.5,[.4,2.6],{lake:2,wood:.5},'d',1],
 ['glp','鱤魚',6,22,74,'w_gra',['#c8b25a',.75,2.5],1.1,6,'gun',2.6,.92,[3,24],{lake:.7},'d',1,0,'湖裡跑最快的獵手，別的魚看到牠都會散開'],
 ['gdc','金鯽',.5,10,60,'fcru',['#e0b04a',.85,2.6],1.1,1,'luk',2.2,.3,[.2,1.2],{lake:.45,farm:.4},'',0,1,'一整群灰色的鯽魚裡，才會有一條金的'],
 // 林中水潭
 ['gby','蝦虎魚',.05,4,7,'w_snk',['#8a7a52',.7,2.3],.35,1,'snk',1.1,.08,[.01,.06],{wood:3.2,farm:1},'',0,1,'肚子上有吸盤，黏在石頭上'],
 ['dmp','爬岩鰍',.06,5,9,'w_lch',['#6a7a52',.7,2.3],.8,1,'sta',1.1,.12,[.02,.08],{wood:3}],
 ['wtr','七星鱧',.9,13,24,'w_snk',['#3f5a4a',.7,2.3],.8,2,'def',1.7,.56,[.4,2],{wood:1.4},'nr',1],
 ['brn','褐鱒',1.2,14,30,'ftro',['#a07a3a',.65,2.3],1.15,2,'reg',1.8,.58,[.5,3.4],{wood:1.5},'d',1],
 ['skr','櫻花鉤吻鮭',.7,15,120,'ftro',['#e08aa0',.7,2.7],1,2,'reg',3,.6,[.3,1.6],{wood:.28},'d',1,1,'冰河時期留下來的魚。只有最乾淨、最冷的水裡才有'],
 // 荷花池
 ['ogr','蘭壽金魚',.12,3,26,'w_gld',['#e0562a',.8,2.6],1.5,1,'luk',1,.06,[.04,.2],{park:1.8},'',0,1,'頭上長了一團肉瘤，游得很慢'],
 ['blc','黑蝶尾',.08,3,30,'w_gld',['#26242a',.9,2.2],1.35,1,'snk',1.3,.06,[.03,.14],{park:1.3},'',0,1,'尾巴張開像一隻黑蝴蝶'],
 ['sho','昭和錦鯉',1.3,9,54,'fkoi',['#c2422e',.45,2.3],1.1,1,'luk',2.1,.38,[.7,3.4],{park:1.3},'',0,1],
 ['tnc','丹頂錦鯉',1.5,9,150,'fkoi',['#f6f2ea',.85,3],1.15,1,'luk',3,.42,[.8,3.8],{park:.26},'d',0,1,'全身雪白，只有頭頂一個紅圓點'],
 ['trt','巴西龜',.9,10,14,'w_tur',['#4f7a3a',.6,2.3],.7,1,'def',1.5,.4,[.3,1.8],{park:2,town:1.2},'d',0,1,'被人放生的，眼睛後面有兩條紅線'],
 // 灌溉水塘
 ['mud','大鱗泥鰍',.12,7,10,'w_lch',['#8a7238',.7,2.3],1.3,1,'reg',1.3,.16,[.05,.24],{farm:3.4},'nr'],
 ['ric','稻田魚',.2,7,9,'ftil',['#b08a4a',.7,2.4],.6,1,'sta',1.2,.2,[.08,.4],{farm:3.2},'d',0,1,'插秧的時候放進田裡養的'],
 ['pcu','巴沙魚',2.2,14,20,'fcat',['#8f9aa4',.75,2.5],1.1,3,'cap',1.8,.56,[.8,6],{farm:2.2,town:.8}],
 ['blt','藍吳郭',.9,12,16,'ftil',['#5a86b0',.65,2.5],1.1,2,'gun',1.5,.36,[.3,1.8],{farm:2.6,town:1.8}],
 // 社區魚塘
 ['osc','地圖魚',.7,10,26,'ftil',['#3a2a24',.7,2.1],1,1,'gun',1.7,.44,[.2,1.3],{town:2.2},'',1,1,'身上的花紋像地圖，會認人'],
 ['pac','紅腹水虎',.6,11,38,'ftil',['#a8382a',.65,2.4],.85,1,'str',2.1,.52,[.2,1.2],{town:1},'',1,1,'一口小鋸子。有人嫌牠太會吃，倒進魚塘裡'],
 ['flw','花羅漢',.8,10,56,'ftil',['#e0705a',.7,2.7],1.15,1,'luk',2,.4,[.3,1.6],{town:.9},'',1,1,'額頭越大越值錢'],
 ['arw','銀龍魚',1.8,13,130,'w_mac',['#e6d9a0',.85,3],1.35,2,'luk',2.8,.66,[.8,4],{town:.3},'n',1,1,'以前一條可以換一台車'],
 // 下水道
 ['jly','玻璃魚',.05,3,14,'w_bln',['#c8dce0',.9,3],.7,1,'snk',1.5,.08,[.01,.07],{sewer:2.4},'',0,1,'看得到骨頭和心臟'],
 ['irn','鐵皮鯽',.8,9,16,'fcru',['#6a6f72',.85,2.3],1.1,1,'def',1.9,.36,[.3,1.6],{sewer:2.2},'',0,0,'鱗片硬得像鐵片，會卡住菜刀'],
 ['rte','鼠尾鰻',.6,10,24,'feel',['#8a6a62',.75,2.3],.85,1,'snk',1.9,.5,[.2,1.4],{sewer:1.5},'n'],
 ['two','雙頭魚',1.1,11,76,'w_mut',['#7a5a8a',.65,2.4],1.05,2,'str',2.7,.64,[.5,3],{sewer:.55},'',1,1,'兩個頭會搶同一個餌'],
 ['sil','水銀魚',1.4,8,160,'w_mac',['#8fa4d8',.95,3.2],.9,1,'imm',3,.74,[.5,3.2],{sewer:.26},'N',1,1,'像一攤會游的水銀，實驗室的編號是零'],
 // 海
 ['bfs','虱目魚',1,14,16,'w_mac',['#7f9a8e',.7,2.5],1.3,2,'sta',1.6,.44,[.3,2.2],{sea:4}],
 ['had','午仔魚',.5,13,22,'fbas',['#cfd0c4',.7,2.6],.8,1,'reg',1.6,.36,[.2,1.4],{sea:2.8},'d'],
 ['sal','剝皮魚',.5,12,18,'fcru',['#8a8a7a',.75,2.3],1.05,1,'imm',1.5,.34,[.2,1.2],{sea:3}],
 ['fly','飛魚',.35,11,20,'w_mac',['#3f6aa8',.7,2.6],1,1,'spd',1.9,.4,[.15,.6],{sea:2.8,deep:1},'n',0,0,'會跳出水面飛一大段'],
 ['soq','軟絲',.9,13,34,'w_squ',['#c88aa8',.75,2.7],1.3,1,'luk',1.8,.4,[.3,2.4],{sea:2},'n',1],
 ['sak','櫻花蝦',.02,4,12,'w_shr',['#e86a7a',.9,2.8],.5,1,'luk',1,.04,[.005,.02],{sea:3.2},'n',0,0,'小小一隻，炒飯最香'],
 ['con','海鰻',2.4,16,34,'feel',['#8a8f8a',.75,2.4],1.6,3,'str',2.1,.72,[.8,7],{sea:1.8},'n',1],
 ['par','鸚哥魚',1.6,13,40,'fcru',['#3aa89a',.75,2.7],1.4,2,'imm',1.9,.5,[.5,4],{sea:1.5},'d',0,0,'嘴巴像鸚鵡，會咬珊瑚'],
 ['stn','石頭魚',.8,12,68,'fcru',['#6a5040',.85,2],1.05,2,'def',2.5,.46,[.3,1.8],{sea:.8},'',1,0,'長得跟石頭一樣，背上的刺有毒'],
 ['dra','七彩龍蝦',1.8,18,190,'w_shr',['#3a8ab0',.8,2.9],2.5,3,'str',3.1,.44,[.8,3.6],{sea:.24},'n',0,0,'整隻都是彩色的，以前只有飯店大廳看得到'],
 // 外海
 ['lfn','黃鰭鮪',18,27,140,'w_tun',['#c8a83a',.5,2.5],.95,12,'str',2.8,.97,[30,140],{deep:1.5},'d',1],
 ['slp','鱈魚',3,17,38,'fcat',['#9aa294',.7,2.5],1.3,4,'reg',2.1,.58,[1.2,9],{deep:2.6}],
 ['dgr','深海石斑',5,20,64,'fcru',['#8a3a2e',.8,2.3],1.8,5,'def',2.5,.8,[2,20],{deep:1.5}],
 ['snc','松葉蟹',1,15,54,'w_crb',['#c8643a',.8,2.6],1.7,2,'def',2.2,.36,[.4,2],{deep:1.5},'n'],
 ['ang','鮟鱇魚',4,17,72,'fcat',['#3a3230',.9,2],1.25,4,'sta',2.5,.66,[1.5,14],{deep:.9},'n',1,0,'頭上掛著一盞小燈，用來釣別的魚'],
 ['vip','毒蛇魚',.4,7,66,'feel',['#26303a',.9,2.2],.8,1,'snk',2.5,.5,[.1,.9],{deep:.9},'N',1,0,'牙齒比臉還長，嘴巴閉不起來'],
 ['kng','帝王蟹',3.6,22,110,'w_crb',['#a8342a',.85,2.5],2.5,5,'cap',2.8,.5,[1.5,8],{deep:.75}],
 ['ghs','幽靈鯊',6,18,180,'w_tun',['#c4c8d4',.9,3],.6,5,'snk',3.2,.86,[3,20],{deep:.24},'N',1,0,'眼睛是綠的，游過去一點聲音都沒有'],
 ['coe','腔棘魚',20,20,260,'fbas',['#3a5078',.85,2.3],2.6,10,'cap',3.2,.94,[20,95],{deep:.2},'n',1,0,'大家以為牠六千萬年前就消失了']];
export const FNEW={};for(const[k,n,w,food,p,src,col,sz,fv,ef,ea,pw,kg,at,t,hu,li,d]of FS){const id='f_'+k;ITEMS[id]=F_(n,w,food,1.5,p,'w2_'+k,{raw:1,fv,...(d?{d}:{})});QB.add(id);ITEMS['sp_'+k]={n:n+'標本',w:w*.7,cat:'收藏',i:'w2_'+k,ic:id,sp:id,d:'做好的標本，放多久都不會壞'};ING[id]=[ef,ea,'f'];FNEW[id]={src,col,sz,li,hu,f:{p:pw,kg,...at,...(t?{t}:{})}}}
for(const[k,v]of[['swo',1.5],['shk',1.8],['mah',3],['amb',2.4],['cob',2],['hai',1.4],['oct',.9],['rsb',1.2]])FNEW['f_'+k].f.deep=v;
LOOT.seafd.t.push(['f_hom',4,1,3],['f_sau',4,1,4],['f_swc',2,1,2],['f_bbr',1.6,1,1],['f_lob',.5,1,1]);
// 所有家具都能搬。只有固定在牆上、或和任務有關的除外
export const FIXD=new Set(['tank','vlt','bars','pump','sdep','carou']);
{const W={fridge:70,stovek:55,ksink:45,kd:28,kc2:30,kup:18,tvst:20,tvst2:20,fire:90,toilet:30,bsink:22,bath:75,shower:40,dump:80,mail:12,wbench:45,mapt:30,radio:30,phone:3,server:60,vend:85,stove:70,counter:60,ktable:35,desk2:32,cooler:75,swing:45,slide:45,rug:6,rugr:6,piano:95,gsafe:70,atm:90,xray:95,board:14,altar:45,altar2:35,drm2:18,fcr:6,gearb:14,canpl:60,pdrum:35,flws:14,mirw:22,drumb:26};for(const k in FT)if(!FT[k].wt&&!FIXD.has(k)){FT[k].wt=W[k]||(FT[k].cap>60?48:34);/* 原本沒有重量的：一樣走近就能互動 */FT[k].wn=1}}
// 4.5.1 近戰打得到的範圍：量過每把武器揮動時尖端掃到哪裡，照模型放大 5%～10%。[距離 +%, 左右 +%]
const MRG={fist:[5,5],knife:[7,5],hammerw:[6,10],crow:[10,10],wrenchw:[9,10],machete:[6,7],bat:[9,7],axe:[7,10],spear:[7,5],shovel:[7,10],pan:[9,5],baton:[7,5],pipew:[8,10],cleaver:[6,5],katana:[8,7],sawbat:[9,10],guitar:[9,7],pickax:[8,10],chainsaw:[8,5],taser:[7,5],chainw:[5,5],flail:[5,7],sickle:[6,5],scythe:[6,5],golf:[10,10],knuck:[6,5],torch:[6,10],shieldw:[5,5],pitch:[7,5],bokken:[10,10],rapier:[5,5],saber:[9,5],mace:[8,10],tomah:[6,10],icep:[8,10],hook:[7,5],stops:[6,5],oar:[8,5],hockey:[9,7],umbr:[9,5],gsword:[7,5],anchorw:[9,5],shockb:[9,10],hookw:[7,10]};
for(const k in WEAPONS){const w=WEAPONS[k];if(w.t!='melee')continue;const[r,a]=MRG[k]||[7,7];/* 一次能打幾隻不變 */w.mx=w.mx||(w.arc>1?3:1);w.range=+(w.range*(1+r/100)).toFixed(3);w.arc=+(w.arc*(1+a/100)).toFixed(3)}

// ================= 5.0 釣魚 =================
// 釣竿的四個部位。數值都是倍數：bt 上鉤 wn 反應時間 tn 線繃緊的速度 lm 線能撐多少 rl 收線 sl 鬆線多久不會脫鉤 bg 大魚 jk 怪東西 cs 拋得多遠 ql 品質（加的）
export const RODS={body:'竿身',reel:'捲線器',line:'釣線',hook:'魚鉤'};
const RP=(n,s,m,p,i,d,o={})=>({n,w:.25,cat:'釣具',p,i,rp:{s,...m},d,...o});
Object.assign(ITEMS,{
 rb_bam:RP('竹竿身','body',{wn:1.45,tn:1.12},30,'rb_bam','很軟，浮標一動手就知道。遇到大魚比較吃力'),
 rb_gla:RP('玻纖竿身','body',{tn:.82,bt:.9},70,'rb_gla','耐拉，線不容易繃。有點重，魚比較會怕'),
 rb_car:RP('碳纖竿身','body',{cs:1.5,rl:1.12,sl:.8},130,'rb_car','又輕又硬，拋得遠、收得快。太硬，線一鬆就脫鉤'),
 rb_sea:RP('船釣竿身','body',{tn:.68,bg:1.5,wn:.8,bt:.88},160,'rb_sea','專門對付大魚。短又粗，小魚咬了不太有感覺'),
 rb_bone:RP('鯨骨竿身','body',{tn:.66,bg:1.5,wn:1.2,cs:1.25},0,'rb_bone','「守夜人」嘴裡拿出來的骨頭磨成的。又韌又靈敏',{one:1}),
 rr_fast:RP('高速捲線器','reel',{rl:1.35,tn:1.16},90,'rr_fast','收線快三成五，線也繃得快'),
 rr_drag:RP('重煞車捲線器','reel',{tn:.78,rl:.86},110,'rr_drag','魚衝的時候會自己放線，不容易斷。收得慢'),
 rr_elec:RP('電動捲線器','reel',{rl:1.6,ele:1},180,'rr_elec','收得飛快。釣一條用掉一顆電池，馬達聲會把殭屍引來'),
 rr_cap:RP('船長的捲線器','reel',{rl:1.3,tn:.82},0,'rr_cap','「黑船長」肚子裡吞著的，還很好用',{one:1}),
 rl_thin:RP('細線','line',{bt:1.35,lm:.82},16,'rl_thin','魚看不見，很快就咬。也很容易斷'),
 rl_thick:RP('粗線','line',{lm:1.34,bt:.72},22,'rl_thick','怎麼拉都不太會斷。魚看得到線，比較不咬'),
 rl_pe:RP('編織線','line',{lm:1.18,rl:1.1,sl:.72},48,'rl_pe','又細又韌。沒有彈性，線鬆掉馬上脫鉤'),
 rl_wire:RP('鋼絲前導線','line',{lm:1.25,bt:.66,wr:1},40,'rl_wire','咬不斷，纏住也不會傷到線。魚很容易發現'),
 rl_hair:RP('白鬚線','line',{lm:1.3,bt:1.15},0,'rl_hair','「白鬚」的鬍鬚搓成的線。魚好像聞得到牠，會靠過來',{one:1}),
 rh_small:RP('小鉤','hook',{bt:1.25,bg:.45,ql:.03},8,'rh_small','小魚都吞得下，咬得勤。大魚掛不住'),
 rh_big:RP('大鉤','hook',{bg:1.75,bt:.78},14,'rh_big','小魚吞不下，上來的都比較大條。要等比較久'),
 rh_barb:RP('倒鉤','hook',{sl:2.2,ql:-.05},20,'rh_barb','鬆一點也不會脫鉤。會弄傷魚，比較難出好貨'),
 rh_treb:RP('三本鉤','hook',{jk:2.6,wn:1.25,bt:.9},26,'rh_treb','三個爪子，什麼都鉤得起來，包括沉在水底的東西'),
 rh_iron:RP('鐵嘴鉤','hook',{bg:1.7,sl:1.8},0,'rh_iron','「老鐵嘴」嘴邊那一排鉤子裡最大的一個',{one:1}),
 guts:{n:'魚內臟',w:.15,cat:'材料',p:1,i:'gutsb',d:'很腥。能當魚餌、餵魚，也能做成引殭屍的餌'},
 gutb:{n:'魚腥餌',w:.3,cat:'投擲',p:6,i:'gutbb',d:'丟出去，附近的殭屍會過去找味道，四十五秒'},
 fisho:{n:'魚油',w:.4,cat:'材料',p:9,i:'fishob',d:'倒進魚油燈，一瓶亮十二小時，不用電'},
 ptox:{n:'河豚毒',w:.05,cat:'材料',p:40,i:'ptoxb',use:1,d:'塗在箭上。接下來十二支箭射中會中毒，走不快，血一直掉'},
 trapi:{n:'蝦籠',w:1.4,cat:'釣具',p:26,i:'trapib',d:'放在水邊，隔天來收。裡面會有蝦、蟹、鰻魚'},
 neti:{n:'漁網',w:2.2,cat:'釣具',p:48,i:'netib',d:'放在水邊，隔天來收，一次好幾條。放太久會破'},
 k_lake:{n:'生鏽的鑰匙（湖）',w:.05,cat:'任務',i:'okeyb',one:1,d:'鑰匙圈上掛著一張寫「湖」的木牌'},
 k_park:{n:'生鏽的鑰匙（荷）',w:.05,cat:'任務',i:'okeyb',one:1,d:'鑰匙圈上刻著一朵荷花'},
 k_port:{n:'生鏽的鑰匙（港）',w:.05,cat:'任務',i:'okeyb',one:1,d:'鑰匙圈上刻著「霧港漁會」'},
 cwood:{n:'船底膠',w:1,cat:'材料',p:14,i:'glue2',d:'補船底用的，會堵住漏水的地方'},
});
for(const[k,n,b,w]of[['lake','老鐵嘴','f_stu',60],['wood','白鬚','f_mrm',18],['park','錦繡','f_gko',12],['farm','泥王','f_cat',34],['town','房東','f_snk',20],['sewer','十六號','f_mut',26],['sea','黑船長','f_grp',70],['deep','守夜人','f_shk',90]])ITEMS['sp_L'+k]={n:n+'的標本',w:Math.min(9,w*.12),cat:'收藏',p:160,i:ITEMS[b].i,ic:b,sp:b,lord:k,d:'水域霸主的標本，全鎮只有你有'};
RECIPES.push(
 {id:'rb_bam',q:1,n:'竹竿身',c:{wood:3,rope:1},k:'釣具',anywhere:1},{id:'rb_gla',q:1,n:'玻纖竿身',c:{plas:4,glue:1,wood:1},k:'釣具',lv:['fish',2]},{id:'rb_car',q:1,n:'碳纖竿身',c:{plas:5,glue:2,parts:1},k:'釣具',lv:['fish',4]},{id:'rb_sea',q:1,n:'船釣竿身',c:{metal:3,plas:4,glue:2},k:'釣具',lv:['fish',5]},
 {id:'rr_fast',q:1,n:'高速捲線器',c:{metal:2,parts:2,spring:1},k:'釣具',lv:['fish',2]},{id:'rr_drag',q:1,n:'重煞車捲線器',c:{metal:3,parts:1,spring:2},k:'釣具',lv:['fish',3]},{id:'rr_elec',q:1,n:'電動捲線器',c:{metal:3,parts:3,batt:2,wire:1},k:'釣具',lv:['mech',3]},
 {id:'rl_thin',q:1,n:'細線',c:{cloth:1},k:'釣具',anywhere:1},{id:'rl_thick',q:1,n:'粗線',c:{rope:1},k:'釣具',anywhere:1},{id:'rl_pe',q:1,n:'編織線',c:{rope:1,plas:2},k:'釣具',lv:['fish',3]},{id:'rl_wire',q:1,n:'鋼絲前導線',c:{wire:2},k:'釣具',lv:['fish',2]},
 {id:'rh_small',q:1,n:'小鉤',c:{nails:3},k:'釣具',anywhere:1},{id:'rh_big',q:1,n:'大鉤',c:{metal:1},k:'釣具'},{id:'rh_barb',q:1,n:'倒鉤',c:{metal:1,nails:4},k:'釣具',lv:['fish',2]},{id:'rh_treb',q:1,n:'三本鉤',c:{metal:2,nails:6},k:'釣具',lv:['fish',3]},
 {id:'trapi',q:1,n:'蝦籠',c:{wood:2,wire:2},k:'釣具'},{id:'neti',q:1,n:'漁網',c:{rope:3,plas:2},k:'釣具'},
 {id:'guts',q:3,n:'殺魚取內臟 ×3',c:{fish:1},k:'釣具',anywhere:1},{id:'gutb',q:2,n:'魚腥餌 ×2',c:{guts:3,cloth:1},k:'釣具',anywhere:1},{id:'fisho',q:1,n:'熬魚油',c:{guts:3,fish:1,empty:1},k:'釣具'},{id:'ptox',q:1,n:'取河豚毒',c:{f_puf:1,empty:1},k:'釣具',lv:['fish',3]},{id:'batt',q:6,n:'用電鰻充電池 ×6',c:{f_ele:1,wire:1},k:'釣具'},{id:'cwood',q:1,n:'船底膠',c:{glue:2,fisho:1},k:'釣具'});
for(const[t,...L]of[['gearf',['rl_thick',1.6,1,1],['rl_thin',1.8,1,1],['rh_big',1.8,1,1],['rh_small',1.8,1,1],['rh_barb',1,1,1],['rh_treb',.8,1,1],['rr_fast',.6,1,1],['rr_drag',.5,1,1],['rb_gla',.5,1,1],['rb_car',.3,1,1],['rb_sea',.4,1,1],['trapi',1.6,1,2],['neti',1,1,1],['cwood',1.2,1,1]],['hard',['rl_thick',.7,1,1],['rh_big',.7,1,1],['trapi',.6,1,1],['rr_drag',.25,1,1]]])if(LOOT[t])LOOT[t].t.push(...L);
Object.assign(BUILD,{
 pond:{n:'養魚池',d:'把釣到的魚養起來，最多 12 條。有餵就會長大、生小魚，停電停水都不怕',cost:{wood:8,nails:10,plas:3},hp:420,block:1,s:[4,3],m:'pondb',k:'農務',soil:1,dig:1},
 olamp:{n:'魚油燈',d:'燒魚油，不用電，晚上自己會亮。一瓶亮 12 小時',cost:{metal:1,cloth:1,empty:1},hp:60,block:1,s:[1,1],m:'olampb',k:'據點'}});

// ================= 5.1 餌、稀有度、魚料理 =================
// 稀有度：1 普通 2 少見 3 稀有 4 傳說（5 只有一條，是水域霸主）
const R4=new Set('stu swo mar gsq oar gko skr tnc arw sil dra ghs coe'.split(' ')),R3=new Set('big moo tri glo shk ele mrm opa glp gdc flw two stn ang vip kng tun bet2 lfn bkc lob koi pac'.split(' '));
export const RN5=['','普通','少見','稀有','傳說','只有一條'],RC5=['','#cfd6d2','#7fd08a','#6ab4ff','#d79aff','#ff7a5a'];
export const rarOf=k=>{k=k.slice(2);if(R4.has(k))return 4;if(R3.has(k))return 3;const f=FNEW['f_'+k]?.f;if(!f)return /^(bas|tro|eel|crb|snk|gra|tur|mut|grp)$/.test(k)?2:1;return Math.max(...['lake','wood','park','farm','town','sewer','sea','deep'].map(w=>f[w]||0))<=1.9?2:1};
// 魚的分類。h 掠食 v 吃素 b 底棲 s 小魚 c 蝦蟹烏賊 m 變種 g 會發光 o 觀賞魚 e 鰻魚 d 深海
const TG={v:'cru til car gra big wht bre red bhd gam opp acr ric blt plc had bfs par gko koi sho tnc ogr blc gdc gld rdf',b:'cat eel tur lch wcf alb plc mrm ssw pcu mud dmp flt slp dgr stn ang grp cob con rte stu bkc ele',c:'shr crb squ cry prw oct lob swc soq sak dra snc kng gsq',m:'mut tri bln alb two irn jly sil rte',g:'moo glo lan ang vip sil',o:'koi sho tnc ogr blc gko gld arw flw osc bet',e:'eel mrm ssw glo ele con rte oar vip hai',d:'lan opa mar oar gsq bet2 lfn slp dgr snc ang vip kng ghs coe'};
const TS={};for(const t in TG)for(const k of TG[t].split(' '))(TS['f_'+k]||(TS['f_'+k]=new Set())).add(t);
export const tagsOf=k=>TS[k]||(TS[k]=new Set());
export const TGN={h:'掠食的魚',v:'吃素的魚',b:'底層的魚',s:'小魚',c:'蝦、蟹、烏賊',m:'變種魚',g:'會發光的魚',o:'觀賞魚',e:'鰻魚',d:'深海魚'};
// 餌。sp 上鉤快慢 t 對每一類的倍數 f 特別愛吃的魚 x 其他魚的倍數 re 不會用掉 r 稀有魚的倍數
export const BT={
 worm:{sp:1.25,t:{b:1.2},x:1,d:'什麼魚都吃一點'},
 lure:{sp:1.05,t:{h:2},x:.35,re:1,d:'掠食的魚才會咬，可以一直用'},
 guts:{sp:1.3,t:{h:1.8,b:1.8},x:.6,d:'味道很重，底層和掠食的魚愛吃'},
 corn:{sp:.95,t:{h:.25,v:1.9},x:1,f:['f_gra','f_car'],d:'草魚、鯉魚愛吃'},
 bread:{sp:.85,t:{h:.25,v:1.5,s:1.6},x:1,f:['f_koi'],d:'小魚和錦鯉愛吃'},
 cheese:{sp:.95,t:{b:1.5},x:.5,f:['f_cat','f_wcf','f_pcu','f_slp'],d:'鯰魚和鱈魚聞到就來'},
 berry:{sp:.9,t:{v:1.7,o:1.6,h:.2},x:.6,f:['f_car','f_rdf','f_bre'],d:'又甜又紅，鯉魚愛吃'},
 spud:{sp:.9,t:{v:2,h:.15},x:.6,f:['f_til','f_big','f_wht','f_bhd'],d:'蒸軟捏成團，鰱魚和吳郭魚愛吃'},
 f_shr:{sp:1.1,t:{h:1.5,b:1.3},x:.7,f:['f_grp','f_bbr','f_rsb','f_dgr','f_sba'],d:'石斑、黑鯛最愛'},
 bt_dgh:{sp:1.05,t:{v:2.2,o:2.4,h:.1},x:.5,f:['f_ogr','f_sho','f_bfs'],d:'麵粉加蜂蜜揉的，觀賞魚和虱目魚愛吃'},
 bt_rot:{sp:1,t:{m:3.6,b:1.2},x:.35,f:['f_mut','f_two'],d:'臭到你也受不了，變種魚最愛'},
 bt_fly:{sp:.9,t:{g:5},x:.35,f:['f_moo','f_glo','f_lan'],d:'還在一閃一閃，會發光的魚以為是同伴'},
 bt_hop:{sp:1.2,t:{s:1.3,h:1.2},x:.7,f:['f_tro','f_rbt','f_brn','f_skr','f_opp','f_arw'],d:'在水面掙扎的樣子，鱒魚忍不住'},
 bt_snl:{sp:.85,t:{b:1.2},x:.4,f:['f_bkc','f_tur','f_trt','f_puf','f_par'],d:'硬殼的，青魚和龜才咬得開'},
 bt_mag:{sp:1.45,t:{s:2.6,v:1.2,h:.4},x:.9,f:['f_ayu','f_zac'],d:'小魚一直咬，釣活餌最快'},
 bt_liv:{sp:1.15,t:{b:1.7,e:2.2,h:1.2},x:.45,f:['f_eel','f_mrm','f_con'],d:'血水會散開，鰻魚很遠就來'},
 bt_spn:{sp:.95,t:{h:2.5},x:.2,re:1,f:['f_mac','f_amb','f_bas','f_glp'],d:'湯匙磨的，轉起來閃閃發亮。可以一直用'},
 bt_frg:{sp:.85,t:{h:1.5},x:.15,re:1,f:['f_snk','f_wtr','f_pac','f_osc'],d:'塑膠青蛙，鱧魚看到就撲。可以一直用'},
 bt_egi:{sp:.95,t:{c:2},x:.15,re:1,f:['f_squ','f_soq','f_oct','f_gsq'],d:'木頭削的蝦子，專釣烏賊章魚。可以一直用'},
 bt_glo:{sp:.9,t:{d:2.4,g:3},x:.5,f:['f_ang','f_vip','f_ghs'],d:'在黑暗裡會亮，深海的魚才看得到'},
 none:{sp:.4,t:{},x:1,d:'什麼都沒有，偶爾也會有魚好奇'}};
// 活餌
export const LBT=['f_cru','f_zac','f_gam','f_lch','f_cry','f_squ','f_hom','f_ysh','f_sak','f_sau','f_bet2','f_mah','f_amb','f_tun','meat'];for(const k of LBT)BT[k]={sp:k=='meat'?1:1.1,t:{h:2.4},x:.2,lv:1,d:k=='meat'?'一大塊肉，大魚才吞得下':'活的小魚，掠食的大魚愛吃'};
// 收滿一個水域送的餌：永遠不會用完，只能在那個水域用
export const WB={lake:['bw_lake','湖心飯糰','南湖'],wood:['bw_wood','山泉毛鉤','林中水潭'],park:['bw_park','蓮子糕','荷花池'],farm:['bw_farm','稻香餌','灌溉水塘'],town:['bw_town','社區阿伯的祕方','社區魚塘'],sewer:['bw_sewer','第零號飼料','下水道'],sea:['bw_sea','海女的珍珠','霧港的海'],deep:['bw_deep','深海燈','外海']};
for(const w in WB)BT[WB[w][0]]={sp:1.35,t:{},x:1,r:3.2,re:1,wb:w,d:`只能在${WB[w][2]}用。稀有和傳說的魚多三倍，永遠不會用完`};
const BI=(n,i,d,o={})=>({n,w:.05,cat:'釣具',p:4,i,d,...o});
Object.assign(ITEMS,{
 bt_dgh:BI('蜂蜜麵團','bt_dgh','觀賞魚和虱目魚愛吃'),bt_rot:BI('臭肉','bt_rot','放到發臭的肉。變種魚最愛'),bt_fly:BI('螢火蟲','bt_fly','晚上在水邊抓的。專釣會發光的魚'),bt_hop:BI('蚱蜢','bt_hop','白天在水邊的草裡抓的。鱒魚愛吃'),bt_snl:BI('田螺','bt_snl','水邊撿的。青魚和龜愛吃'),bt_mag:BI('蛆','bt_mag','從內臟養出來的。小魚一直咬'),bt_liv:BI('雞肝','bt_liv','血水會散開。鰻魚愛吃'),
 bt_spn:BI('湯匙亮片','bt_spn','可以一直用。掠食的魚愛咬',{p:26}),bt_frg:BI('塑膠青蛙','bt_frg','可以一直用。鱧魚愛咬',{p:24}),bt_egi:BI('木蝦','bt_egi','可以一直用。專釣烏賊和章魚',{p:30}),bt_glo:BI('夜光餌','bt_glo','深海的魚才看得到',{p:14}),
 feast:{n:'海鮮大餐',w:2,cat:'食物',i:'feastb'},chum:{n:'誘餌粉',w:.3,cat:'釣具',p:8,i:'chumb',d:'在水邊撒一把，一個半小時內上鉤快很多，但是會來什麼魚不一定'},
 ffl:{n:'魚片',w:.15,cat:'食物',food:9,raw:1,rot:2,p:6,i:'fflb',fv:1,d:'切好的魚肉，做什麼都方便'},fhd:{n:'魚頭',w:.5,cat:'食物',food:8,raw:1,rot:2,p:6,i:'fhdb',d:'煮砂鍋最好'},fbn:{n:'魚骨',w:.2,cat:'材料',p:2,i:'fbnb',d:'熬高湯用的'},
});
for(const w in WB)ITEMS[WB[w][0]]={n:WB[w][1],w:0,cat:'釣具',i:WB[w][0],one:1,d:BT[WB[w][0]].d};
// ---- 自己混餌：兩三種揉在一起。代號 b.材料.材料（.材料）
export const MIXX={garlic:['大蒜',{b:1.5,e:1.3}],honey:['蜂蜜',{v:1.4,o:1.6}],chili:['辣椒',{h:1.4,m:1.3}],milk:['牛奶',{s:1.5,o:1.3}],fisho:['魚油',{h:1.5,d:1.4}],shroom:['蘑菇',{m:1.5,g:1.4}],sugar:['糖',{v:1.3,s:1.3}],chem:['化學藥劑',{m:2.2,g:1.6}]};
export const MXOK=k=>!!MIXX[k]||!!BT[k]&&k!='none'&&!BT[k].re&&!(ITEMS[k]?.w>4);
// 隱藏配方：對的材料湊在一起，會變成有名字的餌。[材料, 名字, 特別愛吃的魚, 說明]
export const HID=[[['cheese','garlic','guts'],'鯰魚炸彈',['f_cat','f_wcf','f_alb','f_pcu','f_ele']],[['berry','corn','honey'],'三月的風',['f_car','f_sho','f_tnc','f_gko','f_koi']],[['bt_rot','chem'],'第十六號實驗',['f_two','f_sil','f_tri','f_mut']],[['bt_fly','bt_glo'],'星星掉下來了',['f_moo','f_glo','f_vip','f_lan','f_ghs']],[['bt_hop','honey','worm'],'溪谷的早晨',['f_skr','f_brn','f_rbt','f_tro','f_kuh']],[['bt_snl','f_shr','guts'],'老漁夫便當',['f_bkc','f_stu','f_grp','f_dgr']],[['bt_liv','garlic','worm'],'半夜的敲門聲',['f_mrm','f_eel','f_con','f_ele']],[['bread','milk','sugar'],'小朋友的早餐',['f_ogr','f_blc','f_gld','f_flw','f_arw']],[['f_squ','fisho','guts'],'船長的最後一餐',['f_swo','f_mar','f_bet2','f_lfn','f_shk','f_tun']],[['chili','f_cry','meat'],'辣到跳起來',['f_glp','f_pac','f_snk','f_shk']],[['bt_dgh','spud'],'外婆的地瓜球',['f_bhd','f_wht','f_big','f_til','f_bfs']],[['bt_glo','f_sak','fisho'],'燈塔關掉以後',['f_coe','f_ang','f_oar','f_gsq','f_kng']]];
const HK=new Map(HID.map((h,i)=>[[...h[0]].sort().join('.'),i]));
export const hidOf=k=>HK.get(k.slice(2));
const bn=k=>(MIXX[k]?.[0]||ITEMS[k]?.n||'').replace(/^(蜂蜜)?麵團$/,'麵團');
function mixB(k){const L=k.slice(2).split('.');if(L.length<2||L.length>3||L.some(x=>!MXOK(x)))return;const h=HK.get(L.join('.'));return{n:h!=null?HID[h][1]:L.map(bn).join('')+'餌',w:.06,cat:'釣具',p:8+(h!=null?14:0),i:'bt_mix',ic:h!=null?'bt_hid':'bt_mix',mx:L,d:h!=null?'配方對了。專釣'+HID[h][2].map(f=>ITEMS[f].n).join('、'):'自己揉的，'+L.map(bn).join('、')+'的味道都有'}}
// 這種餌對這條魚的倍數
const one=(B,k,T_)=>{if(B.f?.includes(k))return 4.2;let m=0;for(const t in B.t)if(T_.has(t))m=Math.max(m,B.t[t]);if(m)return m;let lo=1;for(const t in B.t)if(T_.has(t))lo=Math.min(lo,B.t[t]);return lo<1?lo:B.x};
export const btOf=b=>{if(BT[b])return BT[b];const L=ITEMS[b]?.mx;if(!L)return BT.none;const M=L.filter(x=>BT[x]);return BT[b]={sp:M.length?M.reduce((s,x)=>s+BT[x].sp,0)/M.length+.08:.9,mx:L,t:{},x:1,d:ITEMS[b].d}};
export function bMul(b,k){const B=btOf(b),T_=tagsOf(k);if(B.r)return rarOf(k)>2?B.r:1;if(!B.mx)return one(B,k,T_);const h=hidOf(b);let m=0,n=0,x=1;for(const c of B.mx){if(BT[c]){m+=one(BT[c],k,T_);n++}else if(MIXX[c])for(const t in MIXX[c][1])if(T_.has(t))x=Math.max(x,MIXX[c][1][t])}m=(n?m/n:1)*x;return h!=null?HID[h][2].includes(k)?7:m*.5:m}
RECIPES.push({id:'bt_dgh',q:5,n:'蜂蜜麵團 ×5',c:{flour:1,honey:1},k:'釣具',anywhere:1},{id:'bt_rot',q:3,n:'臭肉 ×3',c:{meat:1},k:'釣具',anywhere:1},{id:'bt_mag',q:8,n:'養蛆 ×8',c:{guts:1},k:'釣具',anywhere:1},{id:'bt_liv',q:3,n:'取雞肝 ×3',c:{cmeat:1},k:'釣具',anywhere:1},{id:'bt_spn',q:1,n:'湯匙亮片',c:{metal:1,nails:2},k:'釣具'},{id:'bt_frg',q:1,n:'塑膠青蛙',c:{plas:2,glue:1},k:'釣具'},{id:'bt_egi',q:1,n:'木蝦',c:{wood:1,cloth:1,nails:3},k:'釣具'},{id:'bt_glo',q:4,n:'夜光餌 ×4',c:{f_glo:1,flour:1},k:'釣具',anywhere:1},{id:'bt_glo',q:4,n:'夜光餌 ×4（藥劑）',c:{chem:1,flour:1},k:'釣具'},{id:'chum',q:3,n:'誘餌粉 ×3',c:{guts:2,bread:1},k:'釣具',anywhere:1},{id:'chum',q:3,n:'誘餌粉 ×3（玉米）',c:{guts:2,corn:2},k:'釣具',anywhere:1});
if(LOOT.gearf)LOOT.gearf.t.push(['bt_spn',1,1,1],['bt_frg',.9,1,1],['bt_egi',.9,1,1],['bt_glo',.8,2,4],['chum',1.4,1,3]);
// ---- 魚料理
BF.fsh=['釣運','遇到稀有的魚',20,'+%'];
Object.assign(ING,{ffl:['reg',.9,'f'],fhd:['cap',1.5,'f'],stk:['reg',.2,'s']});
const DS=(id,n,rec,food,mood,ef,h,lv,q=2,o={})=>{ITEMS[id]=F_(n,o.w||.45,food,o.rot||2.5,0,'e_'+id,{mood,ef,h,hot:1,...o});COOK.push({id,q,n:n+(q>1?' ×'+q:'')+(o.rot>20?'（放很久）':''),c:rec,...(lv?{lv}:{})});KM_[id]='魚'};
ITEMS.stk=F_('魚高湯',.5,10,4,6,'e_stk',{water:26,mood:4,hot:1,d:'料理的時候加一份，味道和效果都會變強'});COOK.push({id:'stk',q:2,n:'魚高湯 ×2',c:{fbn:2,water:1}});KM_.stk='魚';
DS('sasi','綜合生魚片',{ffl:3,ginger:1},46,22,[['spd',3],['reg',1]],7,0);
DS('sushi','握壽司',{rice:1,ffl:2},50,20,[['gun',3]],7,1,3);
DS('tunad','鮪魚丼',{f_tun:1,rice:2},74,30,[['str',5],['cap',2]],10,2,4);
DS('fbento','釣客便當',{rice:1,ffl:1,gegg:1,pickle:1},60,18,[['fsh',3],['sta',1]],9,1);
DS('hsao','紅燒魚',{ffl:2,soy:1,scal:1},52,18,[['str',2],['reg',2]],7,0);
DS('sbao','三杯小卷',{f_squ:2,ginger:1,garlic:1},48,20,[['gun',3]],7,1);
DS('fballs','魚丸湯',{ffl:2,flour:1,water:1},44,14,[['def',2]],7,0,3,{water:20});
DS('gsoup','薑絲魚湯',{ffl:2,ginger:1,stk:1},48,16,[['reg',4]],8,1,2,{water:30});
DS('eelx','特上鰻魚飯',{f_mrm:1,rice:2,sugar:1},72,28,[['str',4],['sta',3]],10,3,3,{en:70,d:'吃完整個晚上都不會累'});
DS('fcong','海鮮粥',{rice:1,f_shr:2,f_squ:1,stk:1},54,18,[['reg',3],['imm',2]],8,1,3,{water:26});
DS('fchip','炸魚薯條',{ffl:2,potato:2,oil:1},60,20,[['cap',3]],7,0);
DS('fburg','魚排堡',{bread:1,ffl:1,cheese:1},52,16,[['spd',2],['cap',1]],6,0);
DS('fkim','泡菜魚鍋',{ffl:2,kimch:1,tofu:1,stk:1},62,20,[['imm',4],['str',1]],8,1,3,{water:16});
DS('stgrp','清蒸石斑',{f_grp:1,scal:1,ginger:1},66,26,[['def',4],['reg',2]],9,2,3);
DS('lobg','焗烤龍蝦',{f_lob:1,cheese:1,butter:1},58,32,[['str',4],['luk',2]],9,3);
DS('takoy','章魚燒',{f_oct:1,flour:1,gegg:1},42,24,[['luk',3]],7,1,4);
DS('inkp','墨魚麵',{f_squ:1,flour:1,garlic:1},52,18,[['snk',3]],8,1);
DS('hargo','蝦餃',{f_shr:3,flour:1},40,18,[['spd',3]],7,1,3);
DS('mala','麻辣小龍蝦',{f_cry:3,chili:1,garlic:1},46,26,[['str',3]],7,1);
DS('suan','酸菜魚',{ffl:3,kimch:1,chili:1},60,22,[['sta',4]],8,2,3);
DS('smkt','煙燻鱒魚',{f_rbt:1,wood:1},36,12,[['sta',2]],8,0,3,{rot:40});
DS('bouil','馬賽魚湯',{ffl:2,f_shr:2,tomato:1,stk:1},66,28,[['reg',4],['def',2]],10,3,3,{water:28});
DS('fsung','魚鬆',{ffl:3,sugar:1},22,10,[['cap',1]],6,0,4,{rot:60,w:.1});
DS('fbone','炸魚骨',{fbn:3,oil:1},20,12,[['def',2]],6,0,3,{w:.1});
DS('crabr','蟹黃炒飯',{f_crb:1,rice:1,gegg:1},58,22,[['cap',3],['luk',1]],8,1);
DS('sakur','櫻花蝦炒飯',{f_sak:3,rice:1,scal:1},54,22,[['fsh',2],['luk',2]],8,1);
DS('heil','旗魚黑輪',{f_swo:1,flour:2,oil:1},38,18,[['sta',3],['gun',2]],9,2,10,{rot:12,w:.2});
DS('kcrab','帝王蟹腿',{f_kng:1,butter:1,lemon:1},70,34,[['cap',5],['def',3]],10,3,3);
DS('glojl','夜光凍',{f_glo:1,sugar:1,water:1},24,26,[['snk',4],['fsh',2]],9,2,3,{water:14,d:'在黑暗裡會微微發亮，吃起來像汽水'});
DS('chowd','鱈魚巧達湯',{f_slp:1,milk:1,potato:1,stk:1},64,26,[['sta',4],['imm',2]],9,2,4,{water:22});
DS('fugu','河豚生魚片',{f_puf:1,lemon:1},40,36,[['str',5],['spd',4],['gun',4]],12,0,1,{fugu:1,d:'毒沒有去乾淨會中毒，烹飪等級越高越安全。成功的話，這是最強的一道'});
COOK.push({id:'fhead',q:2,n:'砂鍋魚頭 ×2（用魚頭）',c:{fhd:1,tofu:1,stk:1}});
export const fuguP=l=>Math.min(.98,.45+.055*l);
// 食譜做的菜也要有效果（之前只有自由料理的有）
for(const k of Object.keys(ITEMS))if(ITEMS[k].ef?.length)ITEMS[k].dish=1;

// ================= 5.2 退潮、水族館、清晨魚市、顧火候 =================
Object.assign(ITEMS,{
 clam:{n:'蛤蜊',w:.08,cat:'食物',food:5,raw:1,rot:2.5,p:5,i:'clamb',fv:1,d:'退潮時在月牙灣的沙灘挖的'},
 razr:{n:'竹蟶',w:.1,cat:'食物',food:7,raw:1,rot:2,p:8,i:'razrb',fv:1,d:'躲在鑰匙孔形狀的洞裡，動作慢就縮回去了'},
 oyst:{n:'生蠔',w:.18,cat:'食物',food:9,raw:1,rot:2.5,p:12,i:'oystb',fv:1,d:'用刀從礁石上撬下來的'},
 urch:{n:'海膽',w:.2,cat:'食物',food:8,raw:1,rot:2,p:16,i:'urchb',fv:1,d:'躲在水窪裡，刺很多'},
 kelp:{n:'海帶',w:.15,cat:'食物',food:5,rot:8,p:4,i:'kelpb',d:'被浪沖上來的，煮湯很鮮'},
 star:{n:'海星',w:.1,cat:'收藏',p:12,i:'starb',d:'曬乾了當擺飾。魚市有人收'},
 pearl:{n:'珍珠',w:.01,cat:'收藏',p:120,i:'pearlb',d:'很圓，很亮。魚市的人看到會搶'},
 ftk:{n:'魚市券',w:0,cat:'收藏',i:'ftkb',d:'霧港清晨魚市用的。賣魚拿到，換平常買不到的東西'},
 icebx:{n:'保冰箱',w:1.6,cat:'工具',p:140,i:'icebxb',one:1,d:'帶在身上就有用。背包裡的食物壞得慢三倍'},
 aqbdg:{n:'館長徽章',w:0,cat:'收藏',p:200,i:'aqbdgb',one:1,d:'月牙灣水族館館長。魚市的人看到，出價多一成'},
 fnote:{n:'老漁夫的紙條',w:0,cat:'收藏',i:'fnoteb',use:1,d:'打開來看，會知道一種隱藏的混餌配方'},
});
Object.assign(ING,{clam:['reg',1,'f'],razr:['spd',1.2,'f'],oyst:['str',1.4,'f'],urch:['luk',1.6,'f'],kelp:['imm',1.1,'v']});
DS('clsp','蛤蜊湯',{clam:4,ginger:1,water:1},42,16,[['reg',3]],7,0,2,{water:30});
DS('clgr','蒜炒蛤蜊',{clam:5,garlic:1,chili:1},46,20,[['sta',3]],7,1);
DS('oysg','烤生蠔',{oyst:3,garlic:1},48,24,[['str',3]],7,0);
DS('oyom','蚵仔煎',{oyst:3,gegg:1,flour:1,lettuce:1},62,26,[['str',3],['cap',2]],8,1);
DS('urdn','海膽丼',{urch:3,rice:1},60,34,[['luk',4],['fsh',2]],9,2);
DS('razg','鹽烤竹蟶',{razr:4,lemon:1},44,22,[['spd',4]],8,1);
DS('klps','海帶排骨湯',{kelp:2,pmeat:1,water:1},56,20,[['imm',3],['reg',2]],9,1,3,{water:28});
for(const k of['clsp','clgr','oysg','oyom','urdn','razg','klps'])ITEMS[k].dish=1;
// 顧火候：顧得完美，效果多一級，代號後面加 _p

// ================= 6.0 槍械圖紙 =================
// 原本做不出來的武器，都有一張圖紙。讀過才會出現在製作裡（整個小鎮共用）
ITEMS.bprint={n:'圖紙',w:.05,cat:'書',i:'bprint',p:100};
const BPC={pis:{metal:5,parts:2,spring:2,wood:1},rev:{metal:6,parts:2,spring:2,wood:1},smg:{metal:8,parts:4,spring:3,plas:2},sg:{metal:8,parts:3,spring:2,wood:4},ar:{metal:12,parts:5,spring:3,plas:3},sr:{metal:12,parts:5,spring:3,wood:4},lmg:{metal:18,parts:8,spring:5,engine:1},gl:{metal:12,parts:6,spring:4,plas:2},rk:{metal:16,parts:9,batt:4,engine:1},fg:{metal:3,parts:1,plas:2},bow:{wood:5,rope:3,metal:3,spring:2},xb:{wood:5,rope:2,metal:4,spring:2}};
export const BPW=Object.keys(WEAPONS).filter(k=>k!='fist'&&!RECIPES.some(r=>r.w==k));
for(const k of BPW){const w=WEAPONS[k],g=w.t=='gun',f=Math.min(1.5,Math.max(.75,(w.p||1300)/900)),c={};if(g)for(const[i,n]of Object.entries(BPC[w.cl]||BPC.ar))c[i]=Math.max(1,Math.round(n*(i=='engine'?1:f)));else{c.metal=Math.max(1,Math.round(w.dmg/13));c[k=='umbr'?'cloth':'wood']=w.dmg>50?3:2;if(k=='chainsaw')Object.assign(c,{metal:8,engine:1,parts:3});if(k=='shockb')Object.assign(c,{batt:4,wire:2,parts:2})}RECIPES.push({w:k,n:w.n,c,k:'武器',bp:1})}
export const bpOk=k=>!!G_bp.f?.()?.['bp_'+k];export const G_bp={f:null};
// 每種地方翻到圖紙的機率。軍營、槍店、獵人用品店特別高
export const BPR={armory:.13,guns:.13,army:.16,ammo:.08,mini:.1,vault:.15,elecs:.025,tools:.03,hard:.02,ware:.02,labs:.02,prisn:.05,corpse:.006,garage:.02,stash:.05,sdep:.05};
const BPT=BPW.map(k=>[k,1/(.5+(WEAPONS[k].p||1500)/900)]);
export const bpRoll=(tb,R)=>{const p=BPR[tb]??.012;if(R()>=p)return null;const mil=tb=='army'||tb=='armory'||tb=='guns'||tb=='ammo'||tb=='polarm'||tb=='polamm';const E=BPE.filter(k=>!bpOk(k));if(E.length&&R()<(mil||tb=='vault'||tb=='mini'?.34:.1))return'bp_'+E[Math.min(E.length-1,Math.floor(R()*E.length))];const L=BPT.filter(e=>(!mil||WEAPONS[e[0]].t=='gun')&&!bpOk(e[0]));if(!L.length)return E.length?'bp_'+E[0]:null;let r=R()*L.reduce((a,e)=>a+e[1],0);for(const e of L){r-=e[1];if(r<=0)return'bp_'+e[0]}return'bp_'+L[0][0]};
// 6.0 帳篷、信標
Object.assign(ITEMS,{tent:{n:'帳篷',w:5,cat:'工具',p:120,i:'camptentb',use:1,d:'搭在野外，可以放東西、睡覺、煮東西、當製作台，也能當重生點。不會被破壞，用完收回來'},beacon:{n:'庇護所信標',w:4,cat:'工具',p:160,i:'campbcn',use:1,d:'走進一棟野外的房子再放。那棟房子會變成你的第二個家，物資不再刷新。一次只能放一個，可以收回來'}});
RECIPES.push({id:'tent',q:1,n:'帳篷',c:{cloth:3,wood:3,metal:3,nails:3},k:'裝備'},{id:'beacon',q:1,n:'庇護所信標',c:{parts:3,metal:10,nails:4},k:'裝備'});
// 6.1 結局「死守」
ZT.b_wal={n:'防線',hp:14300,spd:1.75,dmg:60,rate:1.8,v:['z5'],s:3.35,fat:1.22,arm:.2,boss:1,bid:'wal',big:1,xp:400,att:'Sword_Attack',wear:[['Chest','wl_chest',0,1.3,.02,0,0,0,1.08],['Chest','wl_back',0,1.3,0,0,0,0,1],['Head','wl_head',0,1.66,.03,0,0,0,1.02],['UpperArmL','wl_sho',.24,1.44,0,0,0,-.3,1],['UpperArmR','wl_sho',-.24,1.44,0,0,0,.3,1],['HandR','wl_fist',-.76,1.32,.03,0,0,0,1.05],['HandL','wl_fist',.76,1.32,.03,0,0,0,1.05],['UpperLegL','wl_leg',.11,.72,.02,0,0,0,.8],['UpperLegR','wl_leg',-.11,.72,.02,0,0,0,.8]]};
WEAPONS.beam={n:'鋼樑',t:'melee',dmg:158,rate:1.28,range:2.5,arc:1.85,w:7,m:'beamw',dur:600,sta:11,bl:1,mx:4,d:'從「防線」身上拆下來的工字鋼。一揮就是一整排，只有死守成功的人拿得到'};
Object.assign(ITEMS,{wlbdg:{n:'防線徽章',w:0,cat:'收藏',p:900,i:'wlbadge',one:1,d:'死守到最後的人才有。帶在身上：血量上限 +20，家裡的門窗受到的傷害少兩成'}});

// ================= 7.0 樓上：新家具、新物品、新的殭屍和頭目 =================
Object.assign(FT,{pvl:{n:'警用裝備櫃',m:'locker',c:'polarm',cap:60,dis:{metal:2}},pvb:{n:'警用彈藥箱',m:'crate',c:'polamm',cap:60}});

LOOT.polarm={n:[3,5],t:[['w:pistol',3,1,1],['w:shotgun',3,1,1],['w:smg',2.2,1,1],['w:rifle',1.4,1,1],['w:baton',2,1,1],['w:shieldw',1,1,1],['w:taser',1.4,1,1],['kevlar',.9,1,1],['vest',1.6,1,1],['helm',1.6,1,1],['a9',4,20,50],['a12',3,8,20],['a556',2.4,20,50],['smokeb',1.6,1,2],['flashb',1.6,1,2],['medk',.6,1,1]]};
LOOT.polamm={n:[3,5],t:[['a9',5,30,80],['a12',5,10,28],['a556',4,20,60],['a308',2,8,18],['powder',5,3,8],['gren',1.6,1,2],['smokeb',2.4,1,3],['flashb',2.4,1,3],['flare',1.6,1,3]]};
Object.assign(BPR,{polarm:.2,polamm:.08});

// 學校二樓的學生、警局二樓拿槍的員警
Object.assign(ZT,{
 stud:{n:'發狂的學生',d:'只在學校二樓。跑得快、出手也快，不過血少、打人不痛。守住門口一隻一隻打',hp:40,spd:3.75,dmg:4,rate:.48,v:['zb2','zb3'],s:.94,run:1,mut:1,xp:4,wear:[['Chest','pack',0,1.13,-.2,0,PI_,0,.66]]},
 zgun:{n:'持槍員警',d:'只在警局二樓。舉槍時地上會亮一條紅線，馬上離開那條線，或躲到牆後',hp:120,spd:1.2,dmg:9,rate:1.3,v:['zswat'],s:1.04,arm:.15,ai:1,mut:1,xp:7,drop:'tag',wear:[['HandR','smg',-.77,1.3,.05,-1.57,0,PI_,1.1]],lt:[['a9',.7,8,24],['a556',.3,8,20],['w:smg:60',.05,1,1],['w:pistol:60',.08,1,1]]}
});
// 學校一樓、警局牢房、恆生大樓二到十樓。大樓的基準是血 1750、傷害 22；3、6、9 樓 +10%、+20%、+30%，博士 +50%。pk 是招式的傷害倍率
{const B=(k,n,v,s,o)=>{const q=o.q||1;delete o.q;ZT['b_'+k]={n,hp:Math.round(1750*q),dmg:+(22*q).toFixed(1),pk:q,spd:1.5,rate:1.4,v:[v],s,boss:1,bid:k,xp:Math.round(44*q),att:'Punch_Cross',...o}};
B('tea','教師','zb11',1.26,{hp:1020,dmg:13,pk:1,xp:26,spd:1.45,att:'Sword_Attack',wear:[['Head','lb_glas',0,1.63,.13,0,0,0,1],['Chest','lb_tie',0,1.25,.0,0,0,0,1],['HandR','lb_ptr',-.75,1.3,.1,1.57,0,0,1]]});
B('pri','囚犯','zb4',1.5,{hp:2050,dmg:26,pk:1.05,xp:48,spd:1.95,fat:1.14,wear:[['LowerArmR','lb_cuff',-.66,1.31,.0,0,0,0,1],['LowerArmL','lb_cuff',.66,1.31,.0,0,0,0,1],['Neck','lb_neck',0,1.47,.0,0,0,0,1],['Chest','lb_num',0,1.27,.0,0,0,0,1]]});
B('l2','保全主任','zb9',1.42,{spd:1.5,arm:.18,drop:'tag',att:'Sword_Attack',wear:[['Head','lb_gcap',0,1.66,.03,0,0,0,1],['Torso','lb_vest',0,1.24,0,0,0,0,1],['HandR','lb_zap',-.75,1.3,.1,1.57,0,0,1.1]]});
B('l3','藤蔓園丁','zb10',1.5,{q:1.1,spd:1.2,fat:1.08,att:'Zombie_Scratch',wear:[['Head','lb_flow',0,1.7,.0,0,0,0,1.1],['Chest','lb_vine',0,1.24,0,0,0,0,1]]});
B('l4','馴獸員','zb7',1.42,{spd:1.75,att:'Sword_Attack',wear:[['Head','lb_bone',0,1.62,.03,0,0,0,1.1],['Chest','lb_cage',0,1.22,0,0,0,0,1],['HandR','lb_whip',-.75,1.3,.1,1.57,0,0,1]]});
B('l5','冷凍技師','zhaz',1.46,{spd:1.3,wear:[['Chest','lb_icet',0,1.2,0,0,0,0,1],['Chest','lb_ice',0,1.24,0,0,0,0,1],['HandR','lb_icen',-.75,1.3,.1,1.57,0,0,1.15]]});
B('l6','電機工程師','zb10',1.52,{q:1.2,spd:1.4,fat:1.06,wear:[['Head','lb_eelm',0,1.66,.03,0,0,0,1],['Chest','lb_coil',0,1.22,0,0,0,0,1],['HandR','lb_clmp',-.75,1.3,.1,1.57,0,0,1.1],['HandL','lb_clmp',.75,1.3,.1,1.57,0,0,1.1]]});
B('l7','零號病人','zb1',1.34,{spd:3.1,rate:.9,run:1,att:'Zombie_Scratch',wear:[['Head','lb_muzz',0,1.6,.02,0,0,0,1],['Chest','lb_strp',0,1.24,0,0,0,0,1],['Chest','lb_iv',0,1.2,0,0,0,0,1]]});
B('l8','系統管理員','zb6',1.4,{spd:1.45,wear:[['Head','lb_vr',0,1.64,.03,0,0,0,1],['Chest','lb_rack',0,1.2,0,0,0,0,1]]});
B('l9','基因兵器','ztnk',1.72,{q:1.3,spd:1.7,fat:1.1,arm:.12,rate:1.6,att:'Sword_Attack',wear:[['Chest','lb_spin',0,1.25,0,0,0,0,1],['Chest','lb_heart',0,1.27,.03,0,0,0,1],['HandL','lb_claw',.8,1.31,.05,1.57,0,-.5,1.1]]});
B('l10','博士','zb8',1.56,{q:1.5,spd:1.4,p2:.6,drop:'tag',wear:[['Head','lb_gogg',0,1.63,.02,0,0,0,1],['Chest','lb_vial',0,1.2,0,0,0,0,1],['Hips','lb_coat',0,.98,0,0,0,0,1],['HandR','lb_syr',-.75,1.3,.1,1.57,0,0,1.15]]});}
Object.assign(ITEMS,{studyb:{n:'學習書',w:.8,cat:'書',p:160,i:'studyb',use:1,d:'只有在學校找得到。讀完會出現三項技能讓你挑一項，直接升 1 到 3 級。看完就沒了'},tr_l10:{n:'博士的毒液架',w:1,cat:'收藏',i:'tr_l10',one:1,d:'五支試管，五種顏色。蓋子都鎖死了'}});
export const STUDYP=.006;

// ================= 7.1 迫擊炮、新家具 =================
BUILD.mortar={n:'迫擊炮',d:'只能放在頂樓。從上往下看著瞄準，打一發要裝彈 5 秒，爆炸範圍跟手榴彈差不多',cost:{metal:14,parts:5,wood:4},hp:320,block:1,s:[1.1,1.3],m:'mortar',k:'防禦',roof:1,lv:3};
Object.assign(ITEMS,{mshl:{n:'迫擊炮彈',w:1.6,cat:'彈藥',p:38,i:'mshl',d:'頂樓的迫擊炮用的。放在背包或家裡的櫃子都能用'}});
RECIPES.push({id:'mshl',q:2,n:'迫擊炮彈 ×2',c:{metal:2,powder:4,parts:1},k:'彈藥',lv:['mech',2]});
Object.assign(FT,{
 n_mass:{n:'按摩椅',m:'n_mass',play:'mass',sit:1,dis:{metal:3,parts:3,lthr:1},wt:38},n_tub:{n:'木桶澡盆',m:'n_tub',play:'tub',dis:{wood:6,metal:1},wt:34},n_med:{n:'休養床',m:'n_med',play:'med',sleep:1.05,dis:{metal:5,cloth:3},wt:34},n_yoga:{n:'瑜珈墊',m:'n_yoga',play:'yoga',trn:'fit',flat:1,dis:{cloth:2},wt:3},n_study:{n:'讀書桌',m:'n_study',play:'study',c:'books',cap:20,dis:{wood:5},wt:26},n_dart:{n:'飛鏢靶',m:'n_dart',play:'dart',trn:'gun',dis:{wood:3},wt:14},n_cafe:{n:'咖啡機',m:'n_cafe',play:'cafe',c:'trash',cap:15,dis:{wood:3,parts:3},wt:30},n_tele:{n:'望遠鏡',m:'n_tele',play:'tele',dis:{metal:2,glassp:2},wt:12},n_hamm:{n:'吊床',m:'n_hamm',sleep:.85,sit:1,dis:{wood:3,cloth:3},wt:16},n_juke:{n:'點唱機',m:'n_juke',play:'juke',dis:{wood:3,parts:4},wt:44},n_rep:{n:'武器維修台',m:'n_rep',play:'rep',c:'tool',cap:30,dis:{wood:5,metal:3},wt:40},n_bbq:{n:'烤肉架',m:'n_bbq',cook:1,fire:1,dis:{metal:4},wt:16}});
Object.assign(FMK,{n_mass:{c:{metal:4,parts:5,lthr:3,cloth:3},lv:3,k:'坐臥'},n_hamm:{c:{wood:5,cloth:5,rope:3},lv:1,k:'坐臥'},n_med:{c:{metal:6,cloth:5},lv:2,k:'坐臥'},n_tub:{c:{wood:10,metal:2,nails:8},lv:2,k:'坐臥'},n_yoga:{c:{cloth:4},k:'鍛鍊'},n_dart:{c:{wood:4,nails:4,cloth:1},lv:1,k:'鍛鍊'},n_study:{c:{wood:8,nails:10,parts:1},lv:2,k:'工作'},n_rep:{c:{wood:7,nails:10,metal:5},lv:2,k:'工作'},n_cafe:{c:{wood:4,metal:3,parts:4},lv:2,k:'工作'},n_bbq:{c:{metal:6,wire:1},lv:1,k:'工作'},n_tele:{c:{metal:4,glassp:4,parts:1},lv:2,k:'擺設'},n_juke:{c:{wood:5,parts:6,glassp:2},lv:3,k:'擺設'}});
SEAT.n_mass={h:.45,f:.22,s:[0]};SEAT.n_hamm={h:.55,f:.1,s:[0]};Object.assign(LAY,{n_med:[0,0,.62,0],n_hamm:[0,0,.52,0],bpres:[0,.3,.5,0]});

// ================= 7.2 軍用裝備調整、戰術套裝、休閒套裝 =================
// 軍用的不輸一般民用的，也不會超過自己能做出來的最好那一件
Object.assign(ITEMS.mhelm,{arm:.26,wnd:.92});delete ITEMS.mhelm.aim;delete ITEMS.mhelm.bom;ITEMS.gasm.inf=.72;
Object.assign(ITEMS.kevlar,{arm:.45,wnd:.92});Object.assign(ITEMS.bag3,{cap:28});
Object.assign(ITEMS.tglov,{n:'軍用手套',arm:.08,mdu:.7});Object.assign(ITEMS.boots,{arm:.08,spd:1.08,leg:.6,snk:.9});
Object.assign(ITEMS.tacpa,{n:'軍用長褲',arm:.12,leg:.5});Object.assign(ITEMS.camoj,{arm:.2});
Object.assign(ITEMS,{
 tbag:{n:'戰術背包',w:2.4,cat:'裝備',cap:30,eqw:0,slot:'bag',p:900,i:'tbag',one:1},
 thelm:{n:'戰術夜視頭盔',w:2,cat:'裝備',arm:.4,nv:1,hear:1,hsc:.25,hsd:1.25,slot:'head',p:1200,i:'thelm',one:1},
 tmask:{n:'戰術面罩',w:.5,cat:'裝備',inf:.7,gas:1,snk:.9,slot:'face',p:700,i:'tmask',one:1},
 tvest:{n:'戰術特里克防彈衣',w:6.5,cat:'裝備',arm:.65,spd:.9,wup:.25,slot:'body',p:1500,i:'tvest',one:1},
 tgl:{n:'戰術手套',w:.3,cat:'裝備',arm:-.2,dmg:1.2,rl:.8,rc:.95,slot:'hand',p:800,i:'tgl',one:1},
 tleg:{n:'戰術腿甲',w:3.4,cat:'裝備',arm:.3,leg:.2,spd:.95,slot:'legs',p:900,i:'tleg',one:1},
 tshoe:{n:'戰術鞋子',w:1.1,cat:'裝備',spd:1.1,snk:.2,rcd:6,crawl:1,slot:'feet',p:800,i:'tshoe',one:1},
 fhat:{n:'漁夫帽',w:.1,cat:'裝備',arm:.02,gsk:{fish:1},set:'fish',slot:'head',p:30,i:'fhat',one:1},
 fvest:{n:'釣魚背心',w:.7,cat:'裝備',arm:.05,cap:4,bite:.9,gsk:{fish:1},set:'fish',slot:'body',p:70,i:'fvest',one:1},
 wader:{n:'防水青蛙褲',w:1.4,cat:'裝備',arm:.04,wet:1,gsk:{fish:1},set:'fish',slot:'legs',p:80,i:'wader',one:1},
 fshirt:{n:'格紋工作襯衫',w:.5,cat:'裝備',arm:.05,gsk:{farm:1},set:'farm',slot:'body',p:35,i:'fshirt',one:1},
 overa:{n:'農夫吊帶褲',w:.9,cat:'裝備',arm:.05,cap:3,gsk:{farm:1},set:'farm',slot:'legs',p:50,i:'overa',one:1},
 chefh:{n:'廚師帽',w:.1,cat:'裝備',arm:.01,gsk:{cook:1},set:'cook',slot:'head',p:25,i:'chefh',one:1},
 apron:{n:'廚師圍裙',w:.4,cat:'裝備',arm:.04,gsk:{cook:2},set:'cook',slot:'body',p:35,i:'apron',one:1},
 mcov:{n:'技工連身服',w:1,cat:'裝備',arm:.08,cap:2,gsk:{mech:1},set:'mech',slot:'body',p:60,i:'mcov',one:1},
 tbelt:{n:'工具腰帶',w:.8,cat:'裝備',cap:9,gsk:{mech:1,carp:1},set:'mech',slot:'bag',p:60,i:'tbelt',one:1}});
// 本來就有的也算進套裝裡
ITEMS.rainb.set='fish';ITEMS.rainb.gsk={fish:1};ITEMS.straw.set='farm';ITEMS.straw.gsk={farm:1};ITEMS.gloves.set='farm';ITEMS.weldg.set='mech';ITEMS.weldg.gsk={mech:1};ITEMS.hardh.set='mech';
// 湊滿三件多一個效果
export const GSET={fish:{n:'漁夫裝',d:'咬鉤再快 15%，更容易遇到稀有的魚'},farm:{n:'農夫裝',d:'每次收成多 1 到 2 個'},cook:{n:'廚師裝',d:'煮東西有兩成機率多一份',c:2},mech:{n:'技工裝',d:'修理、拆東西快兩成'}};
export const gsetOf=eq=>{const c={};for(const s in eq||{}){const k=ITEMS[eq[s]]?.set;if(k)c[k]=(c[k]||0)+1}return Object.keys(c).filter(k=>c[k]>=(GSET[k].c||3))};
// 戰術裝備的圖紙
export const BPE=['tbag','thelm','tmask','tvest','tgl','tleg','tshoe'];
RECIPES.push({id:'tbag',q:1,n:'戰術背包',c:{cloth:14,lthr:4,rope:3,metal:4},k:'裝備',bp:1,lv:['carp',3]},{id:'thelm',q:1,n:'戰術夜視頭盔',c:{metal:12,plas:6,parts:5,wire:4,batt:3,nvg:1},k:'裝備',bp:1,lv:['mech',4]},{id:'tmask',q:1,n:'戰術面罩',c:{plas:5,cloth:4,lthr:2,parts:2},k:'裝備',bp:1,lv:['mech',2]},{id:'tvest',q:1,n:'戰術特里克防彈衣',c:{metal:22,cloth:10,lthr:5,kevlar:1},k:'裝備',bp:1,lv:['mech',4]},{id:'tgl',q:1,n:'戰術手套',c:{lthr:4,cloth:4,plas:2,metal:2},k:'裝備',bp:1,lv:['carp',2]},{id:'tleg',q:1,n:'戰術腿甲',c:{metal:14,lthr:4,cloth:6},k:'裝備',bp:1,lv:['mech',3]},{id:'tshoe',q:1,n:'戰術鞋子',c:{lthr:6,cloth:5,plas:3,rope:1},k:'裝備',bp:1,lv:['carp',3]});
const LA_=(t,...r)=>{if(LOOT[t])LOOT[t].t.push(...r)};
LA_('gearf',['fhat',7,1,1],['fvest',6,1,1],['wader',5,1,1],['rainb',4,1,1]);LA_('seafd',['rainb',1.4,1,1],['wader',.8,1,1],['fhat',.6,1,1]);LA_('farm',['fshirt',1.6,1,1],['overa',1.6,1,1]);LA_('seeds',['straw',2,1,1],['gloves',2,1,1],['overa',1,1,1]);LA_('flowr',['straw',1,1,1],['gloves',1.4,1,1]);LA_('closet',['fshirt',.9,1,1],['overa',.35,1,1],['fhat',.35,1,1]);LA_('trunk',['fvest',.2,1,1],['fhat',.3,1,1],['tbelt',.3,1,1]);LA_('kitchen',['apron',.7,1,1]);LA_('food',['apron',1.6,1,1],['chefh',1.6,1,1]);LA_('bakery',['apron',2,1,1],['chefh',2.4,1,1]);LA_('tools',['tbelt',.7,1,1],['mcov',.6,1,1]);LA_('hard',['tbelt',1.6,1,1],['mcov',1.2,1,1]);LA_('garage',['mcov',2,1,1],['tbelt',1.6,1,1]);LA_('cartf',['mcov',1.6,1,1]);LA_('ware',['mcov',.7,1,1],['tbelt',.7,1,1]);
