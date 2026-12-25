// 4.0 新槍的尺寸表：模型和拿法、配件位置都從這裡算，兩邊才不會對不上
// 長槍：by 槍管高度 r 機匣[後,前] rt rb 機匣在槍管上下多高 rw 寬 bl 槍口 br 槍管粗 hg 護木[到哪,樣式,半高] st 槍托[到哪,樣式,下沉] mag[x,樣式,長,寬] gx 握把 sg 瞄具樣式 c 顏色[金屬,握把護木,點綴]
export const GS={
 smg45:{by:.2,r:[-.17,.1],rt:.026,rb:.03,rw:.044,bl:.235,br:.0095,hg:[.15,'round',.021],st:[-.4,'wire',.03],mag:[.045,'str',.15,.03],gx:-.125,sg:'iron',c:['#2f3336','#26292b','#4a4f52']},
 mpsd:{by:.205,r:[-.2,.06],rt:.027,rb:.03,rw:.046,bl:.36,br:.021,hg:[.2,'rib',.03],st:[-.43,'fix',.035],mag:[.015,'cur',.17,.028],gx:-.15,sg:'drum',c:['#24282a','#1b1d1e','#3a3f42'],sup:1},
 carb:{by:.2,r:[-.19,.07],rt:.024,rb:.03,rw:.042,bl:.42,br:.0095,hg:[.27,'mlok',.022],st:[-.44,'skel',.02],mag:[-.15,'grip',.12,.026],gx:-.15,sg:'rail',c:['#2a2e31','#1f2224','#c56a1e']},
 burst:{by:.225,r:[-.21,.1],rt:.024,rb:.04,rw:.044,bl:.46,br:.0095,hg:[.3,'round',.026],st:[-.46,'fix',.02],mag:[-.02,'str',.17,.03],gx:-.18,sg:'carry',c:['#33383b','#1d1f20','#4b5054']},
 akm:{by:.225,r:[-.23,.09],rt:.024,rb:.036,rw:.044,bl:.45,br:.0095,hg:[.25,'wood',.022],st:[-.49,'wood',.05],mag:[-.01,'cur',.2,.034],gx:-.19,sg:'leaf',c:['#2c2e2f','#8a4a22','#b8783e'],gas:1},
 scar:{by:.235,r:[-.24,.27],rt:.03,rb:.034,rw:.05,bl:.45,br:.011,hg:[.27,'none',.03],st:[-.48,'adj',.025],mag:[-.02,'str',.17,.036],gx:-.2,sg:'rail',c:['#a98a5c','#8f744a','#2a2b2a']},
 svd:{by:.215,r:[-.23,.08],rt:.024,rb:.036,rw:.042,bl:.68,br:.0095,hg:[.27,'wood',.024],st:[-.54,'thumb',.05],mag:[-.03,'cur',.11,.036],gx:-.2,sg:'leaf',c:['#26292b','#7a3d1c','#a5672f'],gas:1,fh:1},
 hunt22:{by:.13,r:[-.13,.06],rt:.017,rb:.016,rw:.03,bl:.5,br:.0085,hg:[.24,'stock',.018],st:[-.44,'hunt',.045],mag:[-.02,'str',.05,.02],gx:-.17,sg:'iron',c:['#3a3f42','#8d5a2e','#c9a56b'],bolt:1},
 auto12:{by:.225,r:[-.23,.13],rt:.034,rb:.036,rw:.058,bl:.44,br:.0145,hg:[.3,'rib',.034],st:[-.47,'fix',.03],mag:[.02,'drum',.19,.07],gx:-.18,sg:'carry',c:['#2b2f31','#1c1e1f','#7a2a22']},
 lsg:{by:.145,r:[-.17,.05],rt:.022,rb:.03,rw:.036,bl:.5,br:.0135,hg:[.3,'wood',.02],st:[-.5,'wood',.05],mag:[.1,'tube',.36,.011],gx:-.2,sg:'bead',c:['#5a5f62','#7c4322','#b08d3e'],lev:1},
 gpmg:{by:.265,r:[-.26,.12],rt:.036,rb:.04,rw:.056,bl:.6,br:.013,hg:[.44,'shroud',.026],st:[-.52,'fix',.03],mag:[-.02,'belt',.16,.1],gx:-.21,sg:'leaf',c:['#34393b','#1e2021','#b8903a'],bip:1,fh:1},
 tranq:{by:.15,r:[-.16,.08],rt:.02,rb:.026,rw:.034,bl:.46,br:.0115,hg:[.26,'poly',.02],st:[-.46,'skel',.03],mag:[.1,'tank',.24,.016],gx:-.18,sg:'scope',c:['#3a4a3c','#28342a','#d8a020']},
 // 短槍：sl 滑套[後,前] by 高 gl 握把長
 mousep:{k:'p',by:.085,sl:[-.07,.075],sh:.024,sw:.021,gl:.07,bl:.08,br:.0045,c:['#b9c0c4','#ece2cc','#8b9195']},
 p45:{k:'p',by:.125,sl:[-.115,.12],sh:.031,sw:.029,gl:.105,bl:.125,br:.007,c:['#3a3f42','#6b3a1d','#8b9195'],ham:1},
 silp:{k:'p',by:.118,sl:[-.11,.06],sh:.028,sw:.026,gl:.1,bl:.23,br:.0165,c:['#26292b','#1b1d1e','#4b5054'],sup:1},
 snub:{k:'v',by:.112,bl:.075,br:.0075,cy:.021,gl:.085,c:['#8b9195','#4a2a18','#b9c0c4']},
 handc:{k:'v',by:.15,bl:.24,br:.0135,cy:.031,gl:.12,c:['#b9c0c4','#1f1f20','#d9d4c0'],rib:1}};
// 特殊造型的槍：直接寫好位置
const X={gauss:{g:[-.2,.1],f:[.12,.12],muz:.52,mt:{sight:[-.06,.235],und:[.16,.09],stk:[-9,0]}},trip:{g:[-.23,.07],f:[.12,.11],muz:.52,mt:{und:[.14,.08],bar:1}},minig:{g:[-.18,.2],f:[.02,.31],muz:.56,mt:{}},rpg:{g:[-.02,.09],f:[.2,.09],muz:.48,mt:{sight:[.02,.235]}},glp:{g:[-.13,.06],muz:.17,mt:{sight:[-.02,.142]}},zapg:{g:[-.19,.1],f:[.13,.1],muz:.42,mt:{sight:[-.06,.215],und:[.14,.085]}},rxbow:{g:[-.18,.06],f:[.1,.08],muz:.36,mt:{sight:[-.04,.2],und:[.12,.055]}}};
const R4=v=>Math.round(v*1e4)/1e4;
export function fitOf(id){if(X[id])return X[id];const s=GS[id],[m]=[s];if(!s)return null;
 if(s.k=='p')return{g:[R4(s.sl[0]+.03),R4(s.by-.055)],muz:R4(s.bl+.005),mt:{...(s.sup?{}:{muz:[s.bl,s.by]}),sight:[-.02,R4(s.by+s.sh/2)],und:[R4((s.sl[1])*.62),R4(s.by-s.sh/2-.017)],mag:[R4(s.sl[0]+.012),R4(s.by-s.sh/2-s.gl)],stk:[R4(s.sl[0]-.01),R4(s.by-.015)]}};
 if(s.k=='v')return{g:[-.085,R4(s.by-.06)],muz:R4(s.bl+.005),mt:{sight:[.03,R4(s.by+s.br+(s.rib?.014:.006))],...(s.bl>.2?{und:[.14,R4(s.by-s.br-.02)],bar:1}:{})}};
 const lo=s.by-s.rb,h=s.hg;const mt={sight:[R4((s.r[0]+s.r[1])/2+.01),R4(s.by+s.rt+(s.sg=='carry'?.034:.006))],und:[R4((s.r[1]+h[0])/2+.03),R4(s.by-(h[2]||.02)-.002)],bar:1};
 if(!s.sup)mt.muz=[s.bl+(s.fh?.03:0),s.by];if(/^(str|cur|drum|grip)$/.test(s.mag[1]))mt.mag=[s.mag[0],R4(lo-s.mag[2]*.92)];if(!/wood|thumb|hunt/.test(s.st[1]))mt.stk=[R4(s.r[0]-.005),R4(s.by-.012)];
 return{g:[s.gx,R4(lo-.035)],f:[R4(s.r[1]+(h[0]-s.r[1])*.55),R4(s.by-(h[2]||.02)*.7)],muz:R4(s.bl+(s.fh?.035:.012)),mt}}
export const SPECIAL=Object.keys(X);
