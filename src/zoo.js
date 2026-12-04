/* =========================================================
   動物園（第二階段）：俯視建造、需求模擬、門票、離線收益
   建築與數值都來自 data/buildings.json 與 config.zoo
   ========================================================= */
const zooScene=new THREE.Scene();
zooScene.background=new THREE.Color(0xb7ccdc);
zooScene.fog=new THREE.Fog(0xb7ccdc,110,230);
zooScene.add(new THREE.HemisphereLight(0xeaf4ff,0x8a9aa6,0.85));
const zsun=new THREE.DirectionalLight(0xfff1dc,0.75); zsun.position.set(30,60,20); zooScene.add(zsun);
const zooCam=new THREE.PerspectiveCamera(50,1,0.5,500);
function zooResize(){ zooCam.aspect=innerWidth/innerHeight; zooCam.updateProjectionMatrix(); }
addEventListener('resize',zooResize); zooResize();

let zAchT=0, zChT=0;
let zooActive=false, zooBaseBuilt=false, zooRoot=null, zTool='select', zSelUid=null, zooAcc=0, zSaveT=0, zHudT=0;
const zooCamT={x:0,z:4,d:48};
const zooBMeshes=new Map();   // uid → THREE.Group
let zooAnimals=[];            // 動畫中的動物 {mesh,a,tx,tz,hop,wait}
const zooStats={visitors:0,coinsPerMin:0,heatOn:true};
const ZC=()=>DATA.config.zoo, GN=()=>ZC().gridSize, TS=()=>ZC().tile;
const bdef=t=>DATA.buildingById[t];
const SOCIAL_GROUP=['群居','小群','群聚','魚群'];

function ensureZoo(){
  if(save.zoo) return;
  const g=GN();
  save.zoo={ buildings:[{uid:1,type:'gate',x:Math.floor(g/2)-1,z:g-1,rot:0}], animals:[], unplaced:{...save.collection},
             coins:ZC().startCoins, fuelDebt:0, lastTick:Date.now(), nextUid:2 };
  migrateAnimals();
}
const tileCenter=(b)=>{ const d=bdef(b.type); return { x:(b.x+d.size[0]/2-GN()/2)*TS(), z:(b.z+d.size[1]/2-GN()/2)*TS() }; };
const tileDist=(a,b)=>{ const d1=bdef(a.type), d2=bdef(b.type); return Math.hypot((a.x+d1.size[0]/2)-(b.x+d2.size[0]/2),(a.z+d1.size[1]/2)-(b.z+d2.size[1]/2)); };
const findB=uid=>save.zoo.buildings.find(b=>b.uid===uid);
function occupancy(){ const m=new Map(); for(const b of save.zoo.buildings){ const d=bdef(b.type); if(!d) continue;
    if(b.poly){ for(let i=0;i<d.size[0];i++) for(let j=0;j<d.size[1];j++){ const x=(b.x+i+0.5-GN()/2)*TS(), z=(b.z+j+0.5-GN()/2)*TS(); if(pointInPoly(x,z,b.poly)) m.set((b.x+i)+','+(b.z+j),b.uid); } continue; } for(let i=0;i<d.size[0];i++) for(let j=0;j<d.size[1];j++) m.set((b.x+i)+','+(b.z+j),b.uid); } return m; }
function canPlace(d,x,z){ if(x<0||z<0||x+d.size[0]>GN()||z+d.size[1]>GN()) return false; const o=occupancy(); for(let i=0;i<d.size[0];i++) for(let j=0;j<d.size[1];j++) if(o.has((x+i)+','+(z+j))) return false; return true; }
const resOf=k=>k==='coins'?save.zoo.coins:k==='research'?(save.zoo.research||0):(save.resources[k]||0);
const resName=k=>k==='coins'?'金幣':k==='research'?'研究':(DATA.itemsById[k]?DATA.itemsById[k].name:k);
const affordable=c=>Object.entries(c).every(([k,v])=>resOf(k)>=v);
function pay(c,sign){ for(const [k,v] of Object.entries(c)){ if(k==='coins') save.zoo.coins+=sign*v; else if(k==='research') save.zoo.research=(save.zoo.research||0)+sign*v; else save.resources[k]=(save.resources[k]||0)+sign*v; } }
const costText=c=>Object.entries(c).map(([k,v])=>`${resName(k)} ${v}`).join('・')||'免費';

/* ---------- 場景 ---------- */
function buildZooBase(){
  zooBaseBuilt=true;
  const side=GN()*TS();
  const snowG=new THREE.Mesh(new THREE.PlaneGeometry(400,400),M(0xe6eff5)); snowG.rotation.x=-Math.PI/2; snowG.position.y=-0.05; zooScene.add(snowG);
  buildTerrainMesh();
  zGrid=new THREE.GridHelper(side,GN(),0x90a4b2,0xa9bac6); zGrid.position.y=0.06; zGrid.material.transparent=true; zGrid.material.opacity=0.45; zGrid.visible=false; zooScene.add(zGrid);
  // 圍牆（入口處留缺口）
  const wall=M(0x6b7178), cap=M(0xf2f6fa), h=2.2, half=side/2;
  const gx0=(Math.floor(GN()/2)-1-GN()/2)*TS(), gx1=gx0+2*TS();
  const segs=[[-half,-half,half,-half],[-half,-half,-half,half],[half,-half,half,half],[-half,half,gx0,half],[gx1,half,half,half]];
  for(const [x0,z0,x1,z1] of segs){
    const w=Math.max(0.6,Math.abs(x1-x0)), d=Math.max(0.6,Math.abs(z1-z0));
    const m=box(w,h,d,wall); m.position.set((x0+x1)/2,h/2,(z0+z1)/2); zooScene.add(m);
    const c=box(w+0.1,0.18,d+0.1,cap); c.position.set(m.position.x,h+0.05,m.position.z); zooScene.add(c);
  }
  // 停靠在北側的火車
  if(trainGroup){ const t=trainGroup.clone(); t.rotation.y=Math.PI/2; t.position.set(-14,0,-half-7); zooScene.add(t);
    for(const x of [-0.75,0.75]){ const r=box(120,0.12,0.12,0x50565e); r.position.set(0,0.12,-half-7+x); zooScene.add(r); }
    const plat=box(46,0.5,4,0x8a8f95); plat.position.set(0,0.25,-half-3.5); zooScene.add(plat); }
  // 外圍的樹
  const trunk=M(0x2b2420), pine=M(0x2f4a3e), snowCap=M(0xf2f6fa);
  for(let i=0;i<60;i++){
    const a=Math.random()*Math.PI*2, r=half+10+Math.random()*60, x=Math.cos(a)*r, z=Math.sin(a)*r;
    if(z<-half-2&&z>-half-12) continue;
    const hh=3+Math.random()*3, A=DATA.assets, at=A?staticAsset(A.nature.snowTrees[Math.floor(Math.random()*A.nature.snowTrees.length)],{height:hh*1.2}):null;
    if(at){ const w=new THREE.Group(); w.add(at); w.position.set(x,0,z); w.rotation.y=Math.random()*6.28; zooScene.add(w); continue; }
    const g=new THREE.Group();
    const tr=cyl(0.15,0.25,hh,trunk,6); tr.position.y=hh/2; g.add(tr);
    const c=new THREE.Mesh(new THREE.ConeGeometry(1.2+Math.random()*0.6,hh*0.8,7),pine); c.position.y=hh*0.75; g.add(c);
    const s=new THREE.Mesh(new THREE.ConeGeometry(0.7,0.8,7),snowCap); s.position.y=hh*1.1; g.add(s);
    g.position.set(x,0,z); zooScene.add(g);
  }
  zooRoot=new THREE.Group(); zooScene.add(zooRoot);
  zPropRoot=new THREE.Group(); zooScene.add(zPropRoot);
  // 預覽框與選取框
  zGhost=new THREE.Mesh(new THREE.BoxGeometry(1,0.3,1),new THREE.MeshBasicMaterial({color:0x7cc8e8,transparent:true,opacity:0.45,depthWrite:false}));
  zGhost.visible=false; zooScene.add(zGhost);
  zSelBox=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial({color:0xff9a3c,wireframe:true}));
  zSelBox.visible=false; zooScene.add(zSelBox);
}
let zGhost=null, zSelBox=null;

function makeBuildingMesh(b){
  const d=bdef(b.type), c=tileCenter(b), W=d.size[0]*TS(), D=d.size[1]*TS(), g=new THREE.Group();
  g.position.set(c.x,ZH(c.x,c.z),c.z); g.userData.uid=b.uid;
  if(d.kind==='path'){ const p=box(W,0.08,D,hex(d.color)); p.position.y=0.04; g.add(p); }
  else if(d.kind==='habitat'&&d.free){ g.add(makeFenceMesh(b,c)); }
  else if(d.kind==='habitat'){
    const gr=box(W-0.2,0.1,D-0.2,hex(d.ground)); gr.position.y=0.05; if(!d.house&&!d.water){ gr.material=gr.material.clone(); gr.material.transparent=true; gr.material.opacity=0.45; } g.add(gr);
    if(d.water){ const w=box(W-1.2,0.05,D-1.2,new THREE.MeshPhongMaterial({color:0x2a6f99,shininess:90,transparent:true,opacity:0.9})); w.position.y=0.11; g.add(w); }
    const fm=M(hex(d.fence)), fh=d.house?2.6:1.0;
    if(d.house){
      const glass=box(W-0.4,fh,D-0.4,new THREE.MeshPhongMaterial({color:0xcfe9f0,transparent:true,opacity:0.32,shininess:100,depthWrite:false})); glass.position.y=fh/2+0.1; g.add(glass);
      for(const [sx,sz] of [[-1,-1],[1,-1],[-1,1],[1,1]]){ const p=box(0.15,fh,0.15,fm); p.position.set(sx*(W/2-0.2),fh/2+0.1,sz*(D/2-0.2)); g.add(p); }
    } else {
      for(const [w,dd,x,z] of [[W,0.12,0,-D/2+0.06],[W,0.12,0,D/2-0.06],[0.12,D,-W/2+0.06,0],[0.12,D,W/2-0.06,0]]){ const f=box(w,fh,dd,fm); f.position.set(x,fh/2,z); g.add(f); }
    }
  }
  else if(d.kind==='feeder'){ const f=box(1.1,0.9,1.1,hex(d.color)); f.position.y=0.45; g.add(f); const t=box(1.4,0.2,1.4,0x5a4434); t.position.y=0.95; g.add(t); }
  else if(d.kind==='heater'){
    const h=cyl(0.45,0.55,1.2,hex(d.color),10); h.position.y=0.6; g.add(h);
    const pipe=cyl(0.12,0.12,0.9,0x15181d,6); pipe.position.y=1.6; g.add(pipe);
    const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:DOT,color:0xff9a3c,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})); glow.scale.set(3.4,3.4,1); glow.position.y=0.8; g.add(glow); g.userData.glow=glow;
  }
  else if(d.kind==='facility'){
    const hgt=d.service==='restroom'?2.2:d.service==='rest'?0.3:2.8;
    if(d.service==='rest'){ const pad=box(W-0.3,0.15,D-0.3,0xa8a098); pad.position.y=0.08; g.add(pad); for(const [x,z] of [[-0.5,0],[0.5,0]]){ const bn=box(1.2,0.45,0.4,0x6a4a32); bn.position.set(x*W/2,0.3,z); g.add(bn); } const tr=sph(0.8,0x3f6f3a); tr.position.set(0,2,-D/2+0.5); g.add(tr); const tk=cyl(0.1,0.12,1.6,0x5a4030,6); tk.position.set(0,0.8,-D/2+0.5); g.add(tk); }
    else { const bd=box(W-0.4,hgt,D-0.4,0xe8e0d0); bd.position.y=hgt/2; g.add(bd); const rf=box(W,0.3,D,hex(d.color)); rf.position.y=hgt+0.15; g.add(rf); const sg=box(Math.min(1.6,W-0.6),0.4,0.06,hex(d.color)); sg.position.set(0,hgt-0.5,D/2-0.17); g.add(sg); const dr=box(0.7,1.4,0.05,0x3a2e2a); dr.position.set(0,0.7,D/2-0.18); g.add(dr); }
  }
  else if(d.kind==='utility'){
    if(b.type==='solar_panel'){ for(const x of [-0.5,0.5]){ const p=box(1.6,0.06,1.0,hex(d.color)); p.position.set(0,0.8,x*1.6); p.rotation.x=-0.5; g.add(p); const l=box(0.08,0.8,0.08,0x2b3038); l.position.set(0,0.4,x*1.6); g.add(l); } }
    else { const bd=box(W-0.6,2,D-0.6,hex(d.color)); bd.position.y=1; g.add(bd); const st=cyl(0.25,0.3,2.2,0x2b3038,8); st.position.set(W/4,3,-D/4); g.add(st);
      if(d.util==='water'){ const t=cyl(0.8,0.8,1.2,0x9fd2ea,14); t.position.set(-W/4,2.6,D/4); g.add(t); } }
  }
  else if(d.kind==='transport'){
    const pl=box(W-0.2,0.5,D-0.2,0xa8a098); pl.position.y=0.25; g.add(pl);
    for(const [x,z] of [[-1,-1],[1,-1],[-1,1],[1,1]]){ const p=box(0.15,3,0.15,0x4a4f56); p.position.set(x*(W/2-0.4),1.75,z*(D/2-0.4)); g.add(p); }
    const rf=box(W,0.2,D,hex(d.color)); rf.position.y=4.3; g.add(rf);
    const sg=box(1.4,0.4,0.06,0xf2efe6); sg.position.set(0,3.9,D/2-0.1); g.add(sg);
  }
  else if(d.kind==='cooler'||d.kind==='waterreg'){ const u=box(0.9,1.0,0.9,hex(d.color)); u.position.y=0.5; g.add(u); const gr=box(0.7,0.08,0.05,0x2a2c30); gr.position.set(0,0.75,0.46); g.add(gr); const f=cyl(0.3,0.3,0.05,0x2a2c30,12); f.rotation.x=Math.PI/2; f.position.set(0,0.4,0.46); g.add(f); }
  else if(d.kind==='staff'){
    const hgt=2.4, bd=box(W-0.4,hgt,D-0.4,0xe0d8c8); bd.position.y=hgt/2; g.add(bd); const rf=box(W,0.3,D,hex(d.color)); rf.position.y=hgt+0.15; g.add(rf);
    const sg=box(Math.min(1.4,W-0.6),0.35,0.06,hex(d.color)); sg.position.set(0,hgt-0.4,D/2-0.17); g.add(sg); const dr=box(0.7,1.4,0.05,0x3a2e2a); dr.position.set(0,0.7,D/2-0.18); g.add(dr);
    if(d.role==='vet'||d.role==='quarantine'){ const cr=box(0.5,0.15,0.07,0xc84a4a), cr2=box(0.15,0.5,0.07,0xc84a4a); cr.position.set(0,hgt-0.4,D/2-0.12); cr2.position.copy(cr.position); g.add(cr,cr2); }
  }
  else if(d.kind==='gate'){
    const pm=M(hex(d.color));
    for(const s of [-1,1]){ const p=box(0.6,3.4,0.6,pm); p.position.set(s*(W/2-0.3),1.7,0); g.add(p); }
    const beam=box(W,0.5,0.7,pm); beam.position.y=3.4; g.add(beam);
    const sign=box(W*0.7,0.6,0.1,0xff9a3c); sign.position.set(0,2.8,0.4); g.add(sign);
  }
  return g;
}
function rebuildZoo(){
  registerAllFreeHabs();
  for(const g of zooBMeshes.values()) zooRoot.remove(g);
  zooBMeshes.clear();
  for(const b of save.zoo.buildings){ const g=makeBuildingMesh(b); zooRoot.add(g); zooBMeshes.set(b.uid,g); }
  refreshTerrain(); rebuildProps(); rebuildZooAnimals(); updateSelBox(); rebuildTram();
}
function rebuildZooAnimals(){
  for(const a of zooAnimals) zooRoot.remove(a.mesh);
  zooAnimals=[];
  for(const a of save.zoo.animals){
    const hb=findB(a.habitat); if(!hb) continue;
    const sp=DATA.speciesById[a.species]; if(!sp) continue;
    const m=makeModel(sp); const c=tileCenter(hb), d=bdef(hb.type);
    const hw=d.size[0]*TS()/2-0.8, hd=d.size[1]*TS()/2-0.8;
    if(hb.poly){ const q=randomInPoly(hb.poly); m.position.set(q.x,ZH(q.x,q.z)+0.1,q.z); } else m.position.set(c.x+(Math.random()*2-1)*hw,ZH(c.x,c.z)+0.1,c.z+(Math.random()*2-1)*hd); m.scale.setScalar(isAdult(a)?1.3:0.7);
    zooRoot.add(m);
    zooAnimals.push({mesh:m,a,c,hw,hd,poly:hb.poly,tx:m.position.x,tz:m.position.z,hop:Math.random()*6,wait:Math.random()*3});
  }
}
function updateSelBox(){
  const b=zSelUid&&findB(zSelUid);
  if(!b){ zSelBox.visible=false; return; }
  const d=bdef(b.type), c=tileCenter(b);
  zSelBox.visible=true; zSelBox.rotation.y=0; zSelBox.scale.set(d.size[0]*TS()+0.2,1.4,d.size[1]*TS()+0.2); zSelBox.position.set(c.x,ZH(c.x,c.z)+0.7,c.z);
}

/* ---------- 模擬：需求、溫度、門票 ---------- */
function heatersOn(){ return zooStats.heatOn; }
function habitatTemp(b){
  const d=bdef(b.type); if(waterRegulated(b)) return autoTemp(b);
  let t=(d.baseTemp==='auto'?autoTemp(b):(d.baseTemp||0))+(d.baseTemp==='auto'?0:worldTempOffset(b)+coolerOffset(b));
  if(heatersOn()) for(const h of save.zoo.buildings){ const hd=bdef(h.type); if(hd.kind==='heater' && isWorking(h) && tileDist(h,b)<=hd.radius+Math.max(...d.size)/2) t+=hd.heat; }
  return t;
}
function autoTemp(b){ const sp=save.zoo.animals.filter(a=>a.habitat===b.uid).map(a=>DATA.speciesById[a.species]).filter(Boolean); if(!sp.length) return 15; const lo=Math.max(...sp.map(s=>s.tempRange[0])), hi=Math.min(...sp.map(s=>s.tempRange[1])); return Math.round(lo<=hi?(lo+hi)/2:sp.reduce((t,s)=>t+(s.tempRange[0]+s.tempRange[1])/2,0)/sp.length); }
function habitatFed(b){ const d=bdef(b.type); return save.zoo.buildings.some(f=>{ const fd=bdef(f.type); return fd.kind==='feeder' && isWorking(f) && tileDist(f,b)<=fd.radius+Math.max(...d.size)/2; }); }
function simulate(min){
  const Z=ZC(), zoo=save.zoo;
  // 暖爐耗煤
  const heaters=zoo.buildings.filter(b=>bdef(b.type).kind==='heater');
  if(heaters.length){
    zoo.fuelDebt+=heaters.reduce((s,h)=>s+bdef(h.type).fuelPerMin,0)*min;
    while(zoo.fuelDebt>=1 && (save.resources.fuel||0)>0){ save.resources.fuel--; zoo.fuelDebt--; }
    zooStats.heatOn=(save.resources.fuel||0)>0 || zoo.fuelDebt<1;
  } else zooStats.heatOn=true;
  worldStep(); ensureOps(); ensureResearch(); envDirty(); const rf=RF(), SR=DATA.config.speciesResearch; opsBeforeAnimals(min);
  const temps=new Map(), fed=new Map(), counts=new Map();
  for(const a of zoo.animals){ const k=a.habitat+'|'+a.species; counts.set(k,(counts.get(k)||0)+1); }
  let attract=0;
  for(const a of zoo.animals){
    const b=findB(a.habitat), sp=DATA.speciesById[a.species]; if(!b||!sp) continue;
    if(!temps.has(b.uid)){ temps.set(b.uid,habitatTemp(b)); fed.set(b.uid,habitatFed(b)); }
    a.food=Math.max(0,(a.food??80)-Z.foodDecayPerMin*min);
    while(a.food<Z.feedRefillAt && fed.get(b.uid) && (save.resources.feed||0)>=1){ if(Math.random()<rf.feedEfficiency) save.resources.feed--; a.food=Math.min(100,a.food+Z.feedRefillAmount); }
    const T=temps.get(b.uid), tempOK=T>=sp.tempRange[0]&&T<=sp.tempRange[1];
    const socialOK=!SOCIAL_GROUP.includes(sp.social) || counts.get(b.uid+'|'+a.species)>=2;
    const target=Math.max(0,Math.min(40,a.food/30*40)+(tempOK?40:0)+(socialOK?20:5)-animalOpsPenalty(a,b)-elderPenalty(a)+careHappyDelta(a,b)+rf.happinessBonus+knowLevel(a.species)*SR.happinessPerLevel);
    const h=a.happy??60, step=Z.happinessPerMin*min;
    a.happy=Math.abs(target-h)<=step?target:h+Math.sign(target-h)*step;
    attract+=sp.attract*a.happy/100*(0.8+0.1*(a.stars||2))*(isAdult(a)?1:1.25)*elderAttract(a)*geneSizeMult(a)*(b.poly&&barrierDef(b.barrier).opaque?0.5:1)*(bdef(b.type).walk?FAC().walkAttract:1)*(1+knowLevel(a.species)*SR.attractPerLevel);
  }
  opsEconomy(attract*escapeAttract(),min); computeRating();
  breedingStep(min); agingStep(min); escapeStep(min); fightStep(min); contagionStep(min);
  zoo.lastTick=Date.now();
}
function catchUp(){
  const zoo=save.zoo, Z=ZC();
  let m=Math.min(Z.offlineCapMinutes,Math.max(0,(Date.now()-(zoo.lastTick||Date.now()))/60000));
  // 只有生涯在離線時繼續運作；沙盒與挑戰離開時暫停（挑戰中去遠征 20 分鐘內仍會計時）
  if(modeOf()==='sandbox' || modeOf()==='visit' || (modeOf()==='coop'&&!(coopZoo&&coopZoo.host)) || (modeOf()==='challenge' && m>20)) m=0;
  if(m<0.05){ simulate(0); return null; }
  const c0=zoo.coins, f0=save.resources.feed||0, total=m, b0=zooBirthLog.length, d0=zooDeathLog.length;
  while(m>0){ const s=Math.min(1,m); simulate(s); m-=s; }
  const births=zooBirthLog.length-b0, deaths=zooDeathLog.length-d0; zooBirthLog=[]; zooDeathLog=[];
  return { minutes:Math.round(total), coins:Math.floor(zoo.coins-c0), feed:f0-(save.resources.feed||0), births, deaths };
}

/* ---------- 進出園區 ---------- */
function enterZoo(){
  ensureZoo(); migrateAnimals(); ensureTerrain();
  if(!zooBaseBuilt) buildZooBase();
  rebuildZoo(); chResolved=!!save.chResult;
  const away=catchUp();
  zooActive=true; state='zoo'; zTool='select'; zSelUid=null; updateSelBox();
  screenEl.hidden=true; $('hud').hidden=true; $('touch').hidden=true; $('touch').classList.remove('walk');
  $('zooUI').hidden=false; $('zWalkExit').hidden=true; $('zMain').hidden=false; $('zPanel').hidden=true; challengeHud(); storyHud();
  $('zModeTag').textContent=modeOf()==='visit'?`參觀：${visitName}`:MODE_NAME[modeOf()]; $('zModeTag').hidden=modeOf()==='career'; $('zParks').hidden=modeOf()!=='career'; $('zShare').hidden=modeOf()==='visit'||modeOf()==='coop'; $('zGift').hidden=modeOf()!=='coop'; $('zGo').hidden=$('zShop').hidden=modeOf()==='visit'; if(modeOf()==='coop'){ czHud(); czSetInZoo(true); } $('zJoinExp').hidden=!czPendingExp;
  if(document.exitPointerLock) document.exitPointerLock();
  renderZooTools(); updateZooHud();
  if(away && away.minutes>=1) toast(`離開的 ${away.minutes} 分鐘裡：門票 +${away.coins} 金幣，吃掉飼料 ${away.feed}${away.births?`，出生了 ${away.births} 隻寶寶`:''}${away.deaths?`，有 ${away.deaths} 隻動物壽終正寢`:''}`);
  else if(!save.zoo.animals.length) toast(Object.values(save.zoo.unplaced).some(n=>n>0)?'先蓋一座棲地，再把救回來的動物放進去':'先出發遠征，把動物救回來');
  persist();
}
function leaveZooForExpedition(node){
  simulate(0); persist();
  zooActive=false; $('zooUI').hidden=true; $('zPanel').hidden=true;
  if(coop&&coop.zoo){ coop.host=true; czSetInZoo(false); }
  travelEvent(node,()=>startExpedition(node));
}

/* ---------- 介面 ---------- */
function updateZooHud(){
  const z=save.zoo;
  $('zRes').innerHTML=worldChip()+`<span class="zstar"><i>評價</i><b>${'★'.repeat(opsStats.rating)}</b></span>`+[['金幣',Math.floor(z.coins)],['研究',Math.floor(z.research||0)],...DATA.items.filter(i=>i.core||(!i.consumable&&(save.resources[i.id]||0)>0)).map(i=>[i.name,Math.floor(save.resources[i.id]||0)]),['遊客',zooStats.visitors]]
    .map(([n,v])=>`<span><i>${esc(n)}</i><b class="num">${v}</b></span>`).join('')
    +(zooStats.heatOn?'':'<span class="warnchip">煤炭用完，暖爐停了</span>')+(opsStats.unpaid?'<span class="warnchip">金幣不夠發薪水</span>':'')+(opsStats.coverage<0.8?'<span class="warnchip">飼育員不足</span>':'')+((z.escaped||[]).length?`<span class="warnchip">${z.escaped.length} 隻動物逃走了，保全正在找</span>`:'');
  const avail=Object.values(z.unplaced).reduce((a,b)=>a+b,0);
  $('zPool').textContent=avail?`待安置 ${avail}`:'';
}
function renderZooTools(){
  const _row=$('zTools').querySelector('.ztoolrow'), _tabs=$('zTools').querySelector('.ztabs'), _sl=_row?_row.scrollLeft:0, _tl=_tabs?_tabs.scrollLeft:0, _tab=zTab;
  renderZooToolsInner();
  const r2=$('zTools').querySelector('.ztoolrow'), t2=$('zTools').querySelector('.ztabs'); if(r2&&_tab===zTab) r2.scrollLeft=_sl; if(t2) t2.scrollLeft=_tl;
}
function renderZooToolsInner(){
  const tools=zTab==='facility'?[{id:'select',name:'選取',sub:'查看・放動物'},{id:'demolish',name:'拆除',sub:`退還 ${Math.round(ZC().demolishRefund*100)}%`},{id:'draw_hab',name:'畫棲地',sub:'自由形狀・選圍欄'}]
    .concat(DATA.buildings.filter(b=>b.buildable!==false).map(b=>({id:b.id,name:b.name,sub:buildingUnlocked(b)?costText(b.cost):`需要研究：${DATA.researchById[b.requires].name}`,cost:b.cost,locked:!buildingUnlocked(b)})))
    :[{id:'select',name:'選取',sub:'調整物件'},{id:'demolish',name:'拆除',sub:'物件與設施'},...creativeTools()];
  $('zTools').innerHTML=`<div class="ztabs">${Z_TABS.map(([id,n])=>`<button type="button" class="ztab${zTab===id?' on':''}" data-ztab="${id}">${n}</button>`).join('')}<span class="zopts">${creativeOptions()}</span></div>
    <div class="ztoolrow">${tools.map(t=>`<button type="button" class="ztool${zTool===t.id?' on':''}${(t.cost&&!affordable(t.cost))||t.locked?' poor':''}" data-tool="${t.id}">${t.swatch?`<i class="sw" style="background:${t.swatch}"></i>`:''}<b>${esc(t.name)}</b><span>${esc(t.sub)}</span></button>`).join('')}</div>`;
  $('zTools').querySelectorAll('[data-ztab]').forEach(el=>el.onclick=()=>{ zTab=el.dataset.ztab; zTool='select'; zGhost.visible=false; renderZooTools(); });
  $('zTools').querySelectorAll('.ztool').forEach(el=>el.onclick=()=>{ zTool=el.dataset.tool; zGhost.visible=false; zMoveUid=null; if(zDraw&&zTool!=='draw_hab') cancelDrawHab(); if(zTool==='draw_hab'){ zDraw={pts:[]}; renderDrawBar(); } if(zTool==='bp_import'){ zTool='select'; bpImportPanel(); } if(zTool.startsWith('bpl_')){ const bp=blueprints().find(b=>'bpl_'+b.id===zTool); if(bp) bpPanel(bp); } if(zTool==='bp_save') bpSel=null;
    if(zTool!=='select'){ zSelUid=null; zSelProp=null; zSelBox.visible=false; $('zPanel').hidden=true; }
    if(zGrid) zGrid.visible=!!bdef(zTool)||zGrid.visible&&zTab==='facility';
    renderZooTools(); });
  wireCreativeOptions();
}
function openHabitatPanel(b){
  const d=bdef(b.type), z=save.zoo, inside=z.animals.filter(a=>a.habitat===b.uid), T=habitatTemp(b), fed=habitatFed(b);
  const ok=id=>DATA.speciesById[id]&&d.accepts.includes(DATA.speciesById[id].category);
  const cand=Object.entries(z.unplaced).filter(([id,n])=>n>0&&ok(id));
  const stored=(z.stored||[]).filter(a=>ok(a.species));
  const full=inside.length>=d.capacity;
  const bar=(v,cls='')=>`<span class="zbar ${cls}"><i style="width:${Math.round(v)}%"></i></span>`;
  const sexIcon=a=>a.sex==='M'?'<span class="sx m">♂</span>':'<span class="sx f">♀</span>';
  const note=habitatBreedNote(b);
  $('zPanel').innerHTML=`
    <div class="zp-head"><div><b>${esc(d.name)}</b><span>${T}°C・${inside.length}/${d.capacity} 隻・${fed?'有飼料站':'<em>附近沒有飼料站</em>'}</span></div><button type="button" class="zclose" id="zpClose" aria-label="關閉">✕</button></div>
    ${note?`<div class="zp-note">${note}</div>`:''}
    ${freeBarrierHtml(b)}${assignHtml(b)}${habitatCareHtml(b)}
    ${inside.length?inside.map(a=>{ const sp=DATA.speciesById[a.species], tOK=T>=sp.tempRange[0]&&T<=sp.tempRange[1], adult=isAdult(a);
      return `<div class="zp-row"><div class="zp-name"><b>${sexIcon(a)} ${esc(nameOf(a))} <span class="stars">${STAR_TXT(a.stars)}</span></b>
          <span class="genes">${genesTxt(a)}</span><span>${a.act?`正在${ACT_NAME[a.act]||'散步'}・`:''}${stageOf(a)==='老年'?'<em>老年</em>':stageOf(a)}${a.preg?'・懷孕中':''}${a.gen?`・第 ${a.gen} 代`:''}・適溫 ${sp.tempRange[0]}～${sp.tempRange[1]}°C${tOK?'':'・<em>溫度不合</em>'}</span></div>
        <div class="zp-bars"><label>幸福${bar(a.happy??60,(a.happy??60)<40?'low':'')}</label><label>飽足${bar(a.food??80,(a.food??80)<30?'low':'')}</label>${agingOff()?'':`<label>壽命${bar(Math.max(0,100-lifeFrac(a)*100),lifeFrac(a)>=AG().elderAt?'low':'')}</label>`}</div>
        <div class="zp-btns"><button type="button" class="zmini" data-breed="${a.id}">${a.breed?'避孕：關':'避孕中'}</button><button type="button" class="zmini" data-out="${a.id}">移出</button><button type="button" class="zmini" data-rel="${a.id}">野放</button>${a.sick?`<button type="button" class="zmini add" data-quar="${a.id}">送隔離</button>`:''}</div></div>`; }).join('')
      :`<p class="zp-empty">這裡還沒有動物。</p>`}
    <div class="zp-add">${full?'<span class="zp-empty">已經住滿了，寶寶要等有空位才會出生</span>'
      :(cand.length||stored.length)?[...stored.map(a=>`<button type="button" class="zmini add" data-st="${a.id}">放入 ${a.sex==='M'?'♂':'♀'} ${esc(nameOf(a))} ${'★'.repeat(a.stars)}</button>`),
          ...cand.map(([id,n])=>`<button type="button" class="zmini add" data-in="${id}">放入新的 ${esc(DATA.speciesById[id].name)}（${n}）</button>`)].join('')
      :`<span class="zp-empty">沒有可以放進${esc(d.name)}的${d.accepts.map(c=>DATA.config.categories[c].name).join('、')}生物</span>`}</div>
    <p class="zp-empty">同種、一公一母、都成年而且幸福度 ${BR().minHappy} 以上，就有機會懷孕。寶寶的星等接近父母的平均。${agingOff()?'':'動物會慢慢變老：老年動物不再繁殖、幸福度和吸引力稍微下降，壽命走完後會安詳離開。星等越高活得越久。'}</p>`;
  $('zPanel').hidden=false;
  const after=()=>{ rebuildZooAnimals(); simulate(0); openHabitatPanel(b); updateZooHud(); persist(); };
  wireHabitatCare(b); wireAssign(b); wireFreeBarrier(b);
  $('zPanel').querySelectorAll('[data-quar]').forEach(el=>el.onclick=()=>{ const a=z.animals.find(x=>x.id===el.dataset.quar); if(a&&sendToQuarantine(a)){ toast(`${nameOf(a)} 送去隔離區了`); after(); } });
  $('zpClose').onclick=()=>{ $('zPanel').hidden=true; zSelUid=null; updateSelBox(); };
  $('zPanel').querySelectorAll('[data-in]').forEach(el=>el.onclick=()=>{ const id=el.dataset.in; z.unplaced[id]--; z.animals.push(newIndividual(id,b.uid)); after(); });
  $('zPanel').querySelectorAll('[data-st]').forEach(el=>el.onclick=()=>{ const i=z.stored.findIndex(a=>a.id===el.dataset.st); if(i<0) return; const a=z.stored.splice(i,1)[0]; a.habitat=b.uid; z.animals.push(a); after(); });
  $('zPanel').querySelectorAll('[data-out]').forEach(el=>el.onclick=()=>{ const i=z.animals.findIndex(a=>a.id===el.dataset.out); if(i<0) return; const a=z.animals.splice(i,1)[0]; delete a.preg; a.habitat=null; z.stored.push(a); after(); });
  $('zPanel').querySelectorAll('[data-breed]').forEach(el=>el.onclick=()=>{ const a=z.animals.find(a=>a.id===el.dataset.breed); if(a){ a.breed=!a.breed; after(); } });
  $('zPanel').querySelectorAll('[data-rel]').forEach(el=>el.onclick=()=>{
    if(el.dataset.confirm!=='1'){ el.dataset.confirm='1'; el.textContent='確定野放？'; el.classList.add('add'); return; }
    const i=z.animals.findIndex(a=>a.id===el.dataset.rel); if(i<0) return; const a=z.animals.splice(i,1)[0];
    const r=releaseAnimal(a); toast(`${nameOf(a)} 回到野外了。保育成果：研究 +${r.research}、金幣 +${r.coins}、保育點數 +${r.cp}`); after();
  });
}

/* ---------- 點擊與鏡頭 ---------- */
const zRay=new THREE.Raycaster(), zNdc=new THREE.Vector2(), zPlane=new THREE.Plane(new THREE.Vector3(0,1,0),0), zHit=new THREE.Vector3();
function screenToTile(cx,cy){
  const h=groundHit(cx,cy); if(!h) return null; zHit.copy(h);
  return { x:Math.floor(zHit.x/TS()+GN()/2), z:Math.floor(zHit.z/TS()+GN()/2) };
}
function placeOffset(d,t){ return { x:t.x-Math.floor((d.size[0]-1)/2), z:t.z-Math.floor((d.size[1]-1)/2) }; }
function zooTap(cx,cy){
  if(zMoveUid){ moveProp(cx,cy); return; }
  if(zTool.startsWith('t_')) return;
  if(zTool==='draw_hab'){ drawHabTap(cx,cy); return; }
  if(zTool==='bp_save'||zTool.startsWith('bpl_')){ bpTap(cx,cy); return; }
  if(zTool.startsWith('p_')){ placeProp(cx,cy); return; }
  if(zTool==='select'||zTool==='demolish'){
    const p=pickProp(cx,cy);
    if(p&&zTool==='select'){ zSelUid=null; zSelProp=p.uid; selPropBox(p); openPropPanel(p); return; }
    if(p&&zTool==='demolish'){ const d=pdef(p.type); save.zoo.props=save.zoo.props.filter(x=>x.uid!==p.uid); const g=zPropMeshes.get(p.uid); if(g){ zPropRoot.remove(g); zPropMeshes.delete(p.uid); }
      const refund={}; for(const [k,v] of Object.entries(d.cost)) refund[k]=Math.floor(v*(ZC().propRefund||0.5)); pay(refund,1); persist(); updateZooHud(); toast(`拆除${d.name}`); return; }
  }
  const t=screenToTile(cx,cy); if(!t) return;
  const z=save.zoo, uid=occupancy().get(t.x+','+t.z);
  if(zTool==='select'){
    const b=uid&&findB(uid);
    if(!b){ zSelUid=null; updateSelBox(); $('zPanel').hidden=true; return; }
    zSelUid=b.uid; updateSelBox();
    const d=bdef(b.type);
    if(d.kind==='habitat') openHabitatPanel(b);
    else { $('zPanel').hidden=true;
      if(d.kind==='feeder') toast(`飼料站：半徑 ${d.radius} 格內的棲地會自動餵食（倉庫飼料 ${Math.floor(save.resources.feed||0)}）`);
      else if(d.kind==='heater') toast(`暖爐：半徑 ${d.radius} 格內的棲地 +${d.heat}°C，會慢慢消耗煤炭`);
      else if(d.kind==='staff') toast(`${d.name}：${d.desc}${d.role==='quarantine'?`・目前 ${(save.zoo.quar||[]).length}/${quarantineCap()} 隻`:''}${d.role==='rest'?`・員工 ${totalStaff()}/${restCapacity()} 人有地方休息`:''}`);
      else if(d.kind==='facility') toast(`${d.name}：可服務 ${d.serves} 位遊客・狀況 ${Math.round(b.cond??100)}%${isWorking(b)?'':'（損壞中，需要技工）'}`);
      else toast(d.name); }
    return;
  }
  if(zTool==='demolish'){
    const b=uid&&findB(uid); if(!b) return;
    const d=bdef(b.type);
    if(d.buildable===false){ toast(`${d.name}不能拆除`); return; }
    for(const a of z.animals.filter(a=>a.habitat===b.uid)) z.unplaced[a.species]=(z.unplaced[a.species]||0)+1;
    z.animals=z.animals.filter(a=>a.habitat!==b.uid);
    z.buildings=z.buildings.filter(x=>x.uid!==b.uid);
    const refund={}; for(const [k,v] of Object.entries(d.cost)) refund[k]=Math.floor(v*ZC().demolishRefund);
    pay(refund,1); rebuildZoo(); simulate(0); updateZooHud(); renderZooTools(); persist();
    toast(`拆除${d.name}，退還 ${costText(refund)}`);
    return;
  }
  const d=bdef(zTool); if(!d) return;
  if(!buildingUnlocked(d)){ toast(`要先在研究所完成「${DATA.researchById[d.requires].name}」`); return; }
  const p=placeOffset(d,t);
  if(!canPlace(d,p.x,p.z)){ toast('這裡放不下'); return; }
  if(!affordable(d.cost)){ toast(`不夠：需要 ${costText(d.cost)}`); return; }
  pay(d.cost,-1);
  const b={uid:z.nextUid++,type:d.id,x:p.x,z:p.z,rot:0};
  z.buildings.push(b);
  { const c=tileCenter(b), hw=d.size[0]*TS()/2, hd=d.size[1]*TS()/2; flattenRect(c.x-hw,c.z-hd,c.x+hw,c.z+hd,1.5); afterTerrainEdit(); }
  const g=makeBuildingMesh(b); zooRoot.add(g); zooBMeshes.set(b.uid,g);
  simulate(0); updateZooHud(); renderZooTools(); persist();
  if(d.kind==='habitat'){ zTool='select'; zSelUid=b.uid; updateSelBox(); renderZooTools(); openHabitatPanel(b); }
}
function updateGhost(cx,cy){
  const d=bdef(zTool);
  if(!d||state!=='zoo'){ zGhost.visible=false; return; }
  const t=screenToTile(cx,cy); if(!t){ zGhost.visible=false; return; }
  const p=placeOffset(d,t), ok=canPlace(d,p.x,p.z)&&affordable(d.cost);
  zGhost.visible=true; zGhost.scale.set(d.size[0]*TS(),1,d.size[1]*TS());
  { const gx=(p.x+d.size[0]/2-GN()/2)*TS(), gz=(p.z+d.size[1]/2-GN()/2)*TS(); zGhost.position.set(gx,ZH(gx,gz)+0.15,gz); }
  zGhost.material.color.setHex(ok?0x7cc8e8:0xff5d5d);
}
const zPtrs=new Map(); let zDrag=0, zPinch=0;
canvas.addEventListener('pointerdown',e=>{ if(state!=='zoo') return; zPtrs.set(e.pointerId,{x:e.clientX,y:e.clientY}); zDrag=0;
  if(zPtrs.size===1&&zTool.startsWith('t_')&&e.button!==2){ const h=groundHit(e.clientX,e.clientY); if(h) zBrushing={x:h.x,z:h.z,target:ZH(h.x,h.z),tool:zTool}; }
  if(zPtrs.size===2){ zBrushing=null; const [a,b]=[...zPtrs.values()]; zPinch=Math.hypot(a.x-b.x,a.y-b.y); } });
canvas.addEventListener('contextmenu',e=>{ if(state==='zoo') e.preventDefault(); });
canvas.addEventListener('pointermove',e=>{
  if(state!=='zoo') return;
  const p=zPtrs.get(e.pointerId);
  if(!p){ if(e.pointerType==='mouse') updateGhost(e.clientX,e.clientY); return; }
  const dx=e.clientX-p.x, dy=e.clientY-p.y; p.x=e.clientX; p.y=e.clientY;
  if(zPtrs.size===1){
    zDrag+=Math.abs(dx)+Math.abs(dy);
    if(zBrushing){ const h=groundHit(e.clientX,e.clientY); if(h){ zBrushing.x=h.x; zBrushing.z=h.z; } return; }
    if(isPathTool()&&e.button!==2){ zDrag=99; pathDragAt(e.clientX,e.clientY); return; }   // 選步道時拖曳一路鋪（兩指或右鍵移動畫面）
    if(zDrag>6){ const k=zooCamT.d*0.0022; zooCamT.x-=dx*k; zooCamT.z-=dy*k; const lim=GN()*TS()/2; zooCamT.x=Math.max(-lim,Math.min(lim,zooCamT.x)); zooCamT.z=Math.max(-lim,Math.min(lim+6,zooCamT.z)); }
    if(e.pointerType==='mouse') updateGhost(e.clientX,e.clientY);
  } else if(zPtrs.size===2){
    const [a,b]=[...zPtrs.values()], dd=Math.hypot(a.x-b.x,a.y-b.y);
    if(zPinch) zooCamT.d=Math.max(14,Math.min(80,zooCamT.d*zPinch/dd)); zPinch=dd; zDrag=99;
    const k=zooCamT.d*0.0011; zooCamT.x-=dx*k; zooCamT.z-=dy*k;
  }
});
const zUp=e=>{ if(!zPtrs.has(e.pointerId)) return; pathDragEnd(); if(zBrushing){ zBrushing=null; afterTerrainEdit(); persist(); zPtrs.delete(e.pointerId); return; } const single=zPtrs.size===1; zPtrs.delete(e.pointerId); if(state==='zoo'&&single&&zDrag<=6) zooTap(e.clientX,e.clientY); if(zPtrs.size<2) zPinch=0; };
canvas.addEventListener('pointerup',zUp); canvas.addEventListener('pointercancel',e=>zPtrs.delete(e.pointerId));
canvas.addEventListener('wheel',e=>{ if(state!=='zoo') return; e.preventDefault(); zooCamT.d=Math.max(14,Math.min(80,zooCamT.d*(1+Math.sign(e.deltaY)*0.1))); },{passive:false});

/* ---------- 第一人稱逛園 ---------- */
function startZooWalk(){
  state='zoowalk'; $('zMain').hidden=true; $('zPanel').hidden=true; $('zWalkExit').hidden=false; zGhost.visible=false; zSelBox.visible=false;
  const g=save.zoo.buildings.find(b=>b.type==='gate'), c=g?tileCenter(g):{x:0,z:GN()*TS()/2-2};
  player.pos.set(c.x,0,c.z-1.5); player.yaw=0; player.pitch=-0.05;
  if(isTouch){ $('touch').hidden=false; $('touch').classList.add('walk'); } else tryLock();
}
function endZooWalk(){
  state='zoo'; $('zMain').hidden=false; $('zWalkExit').hidden=true; $('touch').hidden=true; $('touch').classList.remove('walk');
  if(document.exitPointerLock) document.exitPointerLock(); updateSelBox();
}

/* ---------- 每幀 ---------- */
function zooUpdate(dt){
  if(toastT>0){ toastT-=dt; if(toastT<=0) $('toast').style.opacity=0; }
  if(state==='mode'||state==='chend') return;
  zooAcc+=dt; if(zooAcc>=0.5&&coopZoo&&!coopZoo.host) zooAcc=0;
  if(zooAcc>=0.5){ simulate(zooAcc/60); zooAcc=0; if(coopZoo) czBroadcast(false);
    if(zooBirthLog.length){ const names=[...new Set(zooBirthLog.map(a=>DATA.speciesById[a.species].name))]; toast(`出生了：${names.join('、')}寶寶 ×${zooBirthLog.length}`); zooBirthLog=[]; rebuildZooAnimals(); persist(); const b=zSelUid&&findB(zSelUid); if(b&&!$('zPanel').hidden&&bdef(b.type).kind==='habitat') openHabitatPanel(b); }
    if(zooDeathLog.length){ toast(zooDeathLog.length===1?`${nameOf(zooDeathLog[0])} 年紀大了，安詳地離開了。牠的名字留在紀念牆上。`:`${zooDeathLog.length} 隻動物年老離開了，名字都留在紀念牆上。`); zooDeathLog=[]; rebuildZooAnimals(); persist(); const b=zSelUid&&findB(zSelUid); if(b&&!$('zPanel').hidden&&bdef(b.type).kind==='habitat') openHabitatPanel(b); } }
  zSaveT+=dt; if(zSaveT>=ZC().autosaveSeconds){ zSaveT=0; persist(); }
  zHudT+=dt; if(zHudT>=0.5){ zHudT=0; updateZooHud(); }
  zAchT=(zAchT||0)+dt; if(zAchT>=5){ zAchT=0; checkAchievements(); }
  zChT=(zChT||0)+dt; if(zChT>=1){ zChT=0; challengeHud(); checkChallenge(); }
  storyTick(dt);
  updatePeople(dt); updateTram(dt); updateBubbles(dt); updateWorldVisual(dt);
  if(zBrushing&&state==='zoo'){ applyBrush(zBrushing.x,zBrushing.z,zBrushing.tool,dt); refreshTerrain(); }
  if(state==='zoo'){ const px=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0), pz=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0);
    if(px||pz){ const lim=GN()*TS()/2; zooCamT.x=Math.max(-lim,Math.min(lim,zooCamT.x+px*zooCamT.d*0.6*dt)); zooCamT.z=Math.max(-lim,Math.min(lim+6,zooCamT.z+pz*zooCamT.d*0.6*dt)); } }
  for(const g of zooBMeshes.values()) if(g.userData.glow) g.userData.glow.material.opacity=heatersOn()?0.55+Math.sin(clock.elapsedTime*3)*0.15:0;
  for(const z of zooAnimals){
    const m=z.mesh;
    const gy=ZH(m.position.x,m.position.z);
    const lift=DATA.speciesById[z.a.species]&&DATA.speciesById[z.a.species].category==='aquatic'?0.35:0;
    if(animalBehave(z,dt,gy,lift)) continue;
    if(z.wait>0){ z.wait-=dt; if(z.act!=='swim') m.position.y=gy+0.1+lift; setAnim(m,'idle'); continue; }
    const dx=z.tx-m.position.x, dz=z.tz-m.position.z, d=Math.hypot(dx,dz);
    if(d<0.2){ if(z.poly){ const q=randomInPoly(z.poly); z.tx=q.x; z.tz=q.z; } else { z.tx=z.c.x+(Math.random()*2-1)*z.hw; z.tz=z.c.z+(Math.random()*2-1)*z.hd; } z.wait=1+Math.random()*4; continue; }
    const s=Math.min(d,dt*1.4); m.position.x+=dx/d*s; m.position.z+=dz/d*s; m.rotation.y=Math.atan2(dx,dz); setAnim(m,'walk');
    z.hop+=dt*10; if(!(z.act==='swim'&&gy<TRN().waterLevel)) m.position.y=gy+0.1+lift+(isAnimated(m)?0:Math.abs(Math.sin(z.hop))*0.12);
  }
  if(state==='zoowalk'){
    let ix=(keys.KeyD?1:0)-(keys.KeyA?1:0)+joy.x, iz=(keys.KeyS?1:0)-(keys.KeyW?1:0)+joy.y;
    const il=Math.hypot(ix,iz); if(il>1){ix/=il;iz/=il;}
    const sp=sprint?6.5:3.6, sy=Math.sin(player.yaw), cy=Math.cos(player.yaw);
    player.pos.x+=(ix*cy+iz*sy)*sp*dt; player.pos.z+=(-ix*sy+iz*cy)*sp*dt;
    const lim=GN()*TS()/2-0.6; player.pos.x=Math.max(-lim,Math.min(lim,player.pos.x)); player.pos.z=Math.max(-lim,Math.min(lim+4,player.pos.z));
    if(il>0.1) player.bob+=dt*8;
    camera.position.set(player.pos.x,Math.max(ZH(player.pos.x,player.pos.z),TRN().waterLevel)+1.65+(il>0.1?Math.sin(player.bob)*0.05:0),player.pos.z); camera.rotation.set(player.pitch,player.yaw,0);
  } else {
    const cy=ZH(zooCamT.x,zooCamT.z); zooCam.position.set(zooCamT.x,cy+zooCamT.d*0.82,zooCamT.z+zooCamT.d*0.58); zooCam.lookAt(zooCamT.x,cy,zooCamT.z);
  }
}

$('zWalk').onclick=()=>startZooWalk();
$('zWalkExit').onclick=()=>endZooWalk();
$('zDex').onclick=()=>{ $('zooUI').hidden=true; showDex(); };
$('zGo').onclick=()=>showMap();
$('zMode').onclick=()=>{ persist(); showModeSelect(); };
$('zLab').onclick=()=>{ $('zooUI').hidden=true; showLab(); };
$('zJoinExp').onclick=()=>czJoinPending();
$('zPhoto').onclick=()=>enterPhoto();
$('phShot').onclick=()=>takePhoto();
$('phExit').onclick=()=>exitPhoto();
$('zGift').onclick=()=>{ $('zooUI').hidden=true; showCoopGift(); };
$('zParks').onclick=()=>{ $('zooUI').hidden=true; showParks(); };
$('zShare').onclick=()=>{ $('zooUI').hidden=true; showShare(); };
$('zMarket').onclick=()=>{ $('zooUI').hidden=true; showMarket(); };
$('zOps').onclick=()=>{ $('zooUI').hidden=true; showOps(); };
$('zShop').onclick=()=>{ $('zooUI').hidden=true; showWorkshop(); };
$('zCtrl').hidden=!isTouch; $('zCtrl').onclick=()=>{ $('zooUI').hidden=true; startCtrlEdit(); };
