// 4.0 每個模型的每一塊是什麼材質。以前整包家具都用同一種「有點金屬、有點亮」的參數，看起來像塑膠
// 把種類記在金屬那一格裡（1–15 是代號，著色器看代號決定反光和紋路）
const C={wood:[1,155],fab:[2,250],lea:[3,120],cer:[4,45],met:[5,105],leaf:[6,150],pla:[7,115],sto:[8,235],pap:[9,235],pnt:[10,110],food:[11,130],rub:[12,215]};
const G_={
 wood:'bunk bed bedking books chair chair2 door door2 door5 dresser dresser2 dresser3 tvst kc kc2 kd kd1 night night2 shelf shelf1 shelf2 shelfs stool table tables log bonfire chair3 barrel chest chest2 pallet pallet2 tb1 tb2 hammer u_ctable u_rtable u_ltable u_xtable u_desk u_drawer u_shelf u_shelfl u_ward u_bench u_bstool u_chair u_coat ktable parch wtorch torch bat crate kitcd cloth guitar pick boat rod rod4 axe shovel spear',
 fab:'rug1 rug2 rugr sofa sofa3 sofaL armch curtain pack bandage tent towel u_loung u_bedr u_bedp canopen_ oldsofa rope',lea:'sofa2',
 cer:'bath sink toilet tp plate shower mug',met:'washer fridge ksink knife pan pot propane radio revolver sawed pistol can canred compass bin binbig beartrap jerry padl hatch_ fire lampf stove saw sdriver wrench bucket key anvil grind scissors tackle nails lockpick lantern machete doorg oven chestc chesto',
 leaf:'plant1 plant2 plant3 plant4 plantd corn1 corn2 corn3 corn4 tomato1 tomato2 tomato3 tomato4 carrot1 carrot2 carrot3 carrot4 lettuce1 lettuce2 lettuce3 lettuce4 pumpkin1 pumpkin2 pumpkin3 pumpkin4 beet1 beet2 beet3 beet4 sberry1 sberry2 sberry3 sberry4 melon1 melon2 melon3 melon4 wheat1 wheat2 wheat3 wheat4 lily willow',
 food:'tomatoc carrotc cornc lettucec pumpkinc beetc sberryc melonc wheatc worm',sto:'mrock1 mrock3 mrock5 rock1 rock2 rock3 skull fbone cinder barrier',pap:'match smokes mapr bprint book bookopen cbox',pla:'lamps2 lampd lampt phone battery aid aid2 flare binl lure',rub:'wheel wheels',pnt:'stopsign slight2 tlight2 hydrant cone drum tlight pipes contg contr'};
const MAP={};for(const k in G_)for(const n of G_[k].split(' '))MAP[n]=k;
export function classify(name,g){const k=MAP[name];if(!k)return;const c=g.attributes.acol.array,m=g.attributes.mr.array,P=g.attributes.position.array,n=m.length/2;let y0=1e9,y1=-1e9;for(let i=0;i<n;i++){const y=P[i*3+1];if(y<y0)y0=y;if(y>y1)y1=y}
 for(let i=0;i<n;i++){const r=c[i*4],q=c[i*4+1],b=c[i*4+2],hi=Math.max(r,q,b),lo=Math.min(r,q,b),s=hi?(hi-lo)/hi:0,wd=r>=q&&q>=b&&s>.22&&hi>26&&q-b>(r-b)*.28,h=(P[i*3+1]-y0)/(y1-y0||1);let t=k;if(c[i*4+3]>40)continue;
  if(k=='wood')t=wd?'wood':/^(bed|bunk)/.test(name)&&hi>40?'fab':s<.16&&hi>205?'fab':s<.2&&hi<205?(/^(bed|bunk|chair)/.test(name)?'fab':'met'):'pnt';
  else if(k=='fab')t=wd&&h<.16&&/sofa|arm|loung/.test(name)?'wood':'fab';else if(k=='lea')t=h<.14&&hi<140||s<.45&&hi<125?'wood':'lea';
  else if(k=='cer')t=s<.2&&hi<165?'met':'cer';else if(k=='met')t=wd&&s>.35?'wood':s>.3?'pnt':hi>205?'cer':'met';
  else if(k=='leaf')t=q>=r*.92?'leaf':wd?(s>.55&&hi>150?'cer':'sto'):'food';
  const v=C[t];m[i*2]=v[1];m[i*2+1]=v[0]}
 g.attributes.mr.needsUpdate=true}
