/* 烏托邦・自製動物模型（程序建模，three.js r128）
   每隻動物 = 節點骨架（Group）＋ 每個節點一個合併網格（頂點色）＋ 動畫片段
   面向 +Z、腳底 y=0、單位約為公尺；遊戲會依 species 的 height 再縮放 */
(function(){
const T = THREE;

/* ---------- 雜訊（讓毛色不死板） ---------- */
function hash(x,y,z){ const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453; return s-Math.floor(s); }
function noise3(x,y,z){
  const ix=Math.floor(x),iy=Math.floor(y),iz=Math.floor(z),fx=x-ix,fy=y-iy,fz=z-iz,u=t=>t*t*(3-2*t);
  let r=0; for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<2;c++){
    r+=(a?u(fx):1-u(fx))*(b?u(fy):1-u(fy))*(c?u(fz):1-u(fz))*hash(ix+a,iy+b,iz+c); }
  return r;
}
const col = h => new T.Color(h);
const mix = (a,b,t) => col(a).lerp(col(b), Math.max(0,Math.min(1,t)));
const smooth = (e0,e1,x) => { const t=Math.max(0,Math.min(1,(x-e0)/(e1-e0))); return t*t*(3-2*t); };

/* ---------- 幾何 ---------- */
const SPH = (w=18,h=14) => new T.SphereGeometry(1,w,h);
const CYL = (rt,rb,h,s=12) => { const g=new T.CylinderGeometry(rt,rb,h,s,1); g.translate(0,-h/2,0); return g; }; // 頂端在原點，往下長
const CONE = (r,h,s=10) => new T.ConeGeometry(r,h,s);

/* ---------- 骨架 ---------- */
function Rig(name){
  this.name=name; this.root=new T.Group(); this.root.name=name;
  this.nodes={root:this.root}; this.parts={root:[]};
}
Rig.prototype.node=function(id,parent,pos,rot){
  const g=new T.Group(); g.name=this.name+'_'+id;
  g.position.set(pos[0],pos[1],pos[2]); if(rot) g.rotation.set(rot[0],rot[1],rot[2]);
  g.userData.p0=g.position.clone(); g.userData.r0=g.rotation.clone(); g.userData.s0=g.scale.clone();
  this.nodes[parent||'root'].add(g); this.nodes[id]=g; this.parts[id]=[]; return g;
};
/* 加一個部件：geo 為單位形狀；o.p 位置、o.r 旋轉、o.s 縮放；o.c 顏色（數字或函式 (u,w,n)=>hex/Color）；o.fur 毛色雜訊；o.mat 'gloss' 光澤材質 */
Rig.prototype.add=function(id,geo,o){ this.parts[id].push({geo,o:o||{}}); return this; };

function bake(part){
  const {geo,o}=part; const g=geo.clone(); g.deleteAttribute('uv'); if(g.attributes.uv2) g.deleteAttribute('uv2');
  const pos=g.attributes.position, n=pos.count, unit=[];
  for(let i=0;i<n;i++) unit.push(new T.Vector3().fromBufferAttribute(pos,i));
  const m=new T.Matrix4().compose(
    new T.Vector3(...(o.p||[0,0,0])),
    new T.Quaternion().setFromEuler(new T.Euler(...(o.r||[0,0,0]))),
    new T.Vector3(...(o.s||[1,1,1])));
  g.applyMatrix4(m);
  const P=g.attributes.position, N=g.attributes.normal, cols=new Float32Array(n*3);
  const fur=o.fur===undefined?0.16:o.fur, ao=o.ao===undefined?0.28:o.ao, w=new T.Vector3(), nn=new T.Vector3();
  for(let i=0;i<n;i++){
    w.fromBufferAttribute(P,i); nn.fromBufferAttribute(N,i);
    let c=typeof o.c==='function'?o.c(unit[i],w,nn):(o.c===undefined?0x888888:o.c); c=c.isColor?c.clone():col(c);
    const f=1+fur*(noise3(w.x*38,w.y*38,w.z*38)-0.5)+fur*0.5*(noise3(w.x*9,w.y*9,w.z*9)-0.5);
    const a=(1-ao)+ao*(nn.y*0.5+0.5);
    cols[i*3]=c.r*f*a; cols[i*3+1]=c.g*f*a; cols[i*3+2]=c.b*f*a;
  }
  g.setAttribute('color',new T.BufferAttribute(cols,3));
  return g;
}
Rig.prototype.finish=function(){
  const mats={
    fur:new T.MeshStandardMaterial({vertexColors:true,roughness:0.92,metalness:0,name:'fur'}),
    gloss:new T.MeshStandardMaterial({vertexColors:true,roughness:0.22,metalness:0,name:'gloss'})
  };
  for(const id in this.parts){
    const groups={};
    for(const p of this.parts[id]){ const k=p.o.mat||'fur'; (groups[k]=groups[k]||[]).push(bake(p)); }
    for(const k in groups){
      const geo=groups[k].length>1?T.BufferGeometryUtils.mergeBufferGeometries(groups[k]):groups[k][0];
      const mesh=new T.Mesh(geo,mats[k]); mesh.name=this.nodes[id].name+'_'+k; this.nodes[id].add(mesh);
    }
  }
  this.root.updateMatrixWorld(true);
  return this;
};

/* ---------- 動畫：用公式取樣成關鍵影格 ---------- */
/* fn(a, ph) 回傳 {節點id:{r:[dx,dy,dz], p:[dx,dy,dz], s:[x,y,z]}}，a=0..2π */
Rig.prototype.clip=function(name,dur,samples,fn){
  const times=[], data={};
  for(let i=0;i<=samples;i++){
    const ph=i/samples, f=fn(ph*Math.PI*2,ph); times.push(+(ph*dur).toFixed(4));
    for(const id in f){ const d=data[id]=data[id]||{r:[],p:[],s:[]}; const v=f[id]; if(v.r) d.r.push(v.r); if(v.p) d.p.push(v.p); if(v.s) d.s.push(v.s); }
  }
  const tracks=[], q=new T.Quaternion(), e=new T.Euler();
  for(const id in data){
    const node=this.nodes[id], d=data[id], r0=node.userData.r0, p0=node.userData.p0;
    if(d.r.length===times.length){ const v=[]; let prev=null; for(const r of d.r){ e.set(r0.x+r[0],r0.y+r[1],r0.z+r[2]); q.setFromEuler(e); if(prev&&prev.dot(q)<0) q.set(-q.x,-q.y,-q.z,-q.w); prev=q.clone(); v.push(q.x,q.y,q.z,q.w); } tracks.push(new T.QuaternionKeyframeTrack(node.name+'.quaternion',times,v)); }
    if(d.p.length===times.length){ const v=[]; for(const p of d.p) v.push(p0.x+p[0],p0.y+p[1],p0.z+p[2]); tracks.push(new T.VectorKeyframeTrack(node.name+'.position',times,v)); }
    if(d.s.length===times.length){ const v=[]; for(const s of d.s) v.push(s[0],s[1],s[2]); tracks.push(new T.VectorKeyframeTrack(node.name+'.scale',times,v)); }
  }
  (this.clips=this.clips||[]).push(new T.AnimationClip(name,dur,tracks));
  return this;
};

/* ---------- 共用部件 ---------- */
function eye(rig,id,x,y,z,r){
  for(const s of [-1,1]){
    rig.add(id,SPH(10,8),{p:[s*x,y,z],s:[r,r,r*0.8],c:0x0d0b0a,mat:'gloss',fur:0,ao:0});
  }
}
/* 腿：頂端在節點原點，往下 len；r0 上粗、r1 下細；paw 腳掌顏色 */
function leg(rig,id,len,r0,r1,c,paw,pawLen){
  rig.add(id,SPH(12,10),{p:[0,-r0*0.2,0],s:[r0*1.15,r0*1.3,r0*1.2],c});
  rig.add(id,CYL(r0,r1,len-r1*0.6,12),{c});
  rig.add(id,SPH(12,8),{p:[0,-len+r1*0.55,r1*0.35],s:[r1*1.15,r1*0.6,(pawLen||r1*1.5)],c:paw===undefined?c:paw});
}
/* 四足步態 */
function quadClips(rig,o){
  const L=['legFL','legFR','legBL','legBR'], ph={legFL:0,legBR:0,legFR:Math.PI,legBL:Math.PI};
  const tails=o.tails||[];
  const gait=(amp,bob,roll,head)=>a=>{
    const f={body:{p:[0,bob*Math.cos(2*a),0],r:[0,0,roll*Math.sin(a)]},neck:{r:[head*Math.cos(2*a),0,0]}};
    for(const l of L) f[l]={r:[amp*Math.sin(a+ph[l]),0,0]};
    tails.forEach((t,i)=>f[t]={r:[0,(o.tailSway||0.15)*Math.sin(a-i*0.6),0]});
    if(o.extra) Object.assign(f,o.extra(a,'walk'));
    return f;
  };
  rig.clip('Walk',o.walkDur||1.1,24,gait(o.stride||0.42,o.bob||0.012,o.roll||0.04,0.05));
  rig.clip('Gallop',o.runDur||0.62,20,gait((o.stride||0.42)*1.45,(o.bob||0.012)*2.2,(o.roll||0.04)*0.6,0.09));
  rig.clip('Idle',4,40,a=>{
    const f={body:{p:[0,0.004*Math.sin(2*a),0]},neck:{r:[0.06*Math.sin(2*a),0.35*Math.sin(a),0.05*Math.sin(a)]}};
    for(const l of L) f[l]={r:[0,0,0]};
    tails.forEach((t,i)=>f[t]={r:[0.03*Math.sin(a*2-i),(o.tailSway||0.15)*0.8*Math.sin(a*2-i*0.7),0]});
    if(o.extra) Object.assign(f,o.extra(a,'idle'));
    return f;
  });
  rig.clip('Eating',3,36,a=>{
    const down=smooth(0,0.25,Math.sin(a/2)) ; // 0→1→0
    const f={body:{p:[0,0,0]},neck:{r:[(o.eatPitch||0.9)*down+0.06*down*Math.sin(a*6),0.08*Math.sin(a),0]}};
    for(const l of L) f[l]={r:[l.startsWith('legF')?-0.12*down:0,0,0]};
    tails.forEach((t,i)=>f[t]={r:[0,(o.tailSway||0.15)*0.5*Math.sin(a*2-i),0]});
    if(o.extra) Object.assign(f,o.extra(a,'eat',down));
    return f;
  });
}

/* =========================================================
   1. 國王企鵝
   ========================================================= */
function penguin(){
  const R=new Rig('u_penguin');
  R.node('hips',null,[0,0.14,0]);
  R.node('footL','hips',[0.075,-0.115,0.05]); R.node('footR','hips',[-0.075,-0.115,0.05]);
  R.node('flipL','hips',[0.19,0.5,0.0],[0,0,0.12]); R.node('flipR','hips',[-0.19,0.5,0.0],[0,0,-0.12]);
  R.node('head','hips',[0,0.66,0.01]);
  const BACK=0x4f5a66, BLACK=0x111316, WHITE=0xf3f0e8, ORANGE=0xf2a12e, YEL=0xf6cf6a;
  // 身體：正面白肚、上胸橘黃漸層、黑色分界線、背部藍灰
  const penCol=(u,w)=>{
    const s=u.z-(0.02+0.62*u.x*u.x);
    if(s>0.07){ if(u.y>0.35) return mix(WHITE,u.y>0.72?ORANGE:YEL,smooth(0.35,0.85,u.y)); return WHITE; }
    if(s>-0.04) return BLACK;
    return mix(BACK,0x2c333b,smooth(0.2,0.95,u.y));
  };
  R.add('hips',SPH(28,22),{p:[0,0.3,0],s:[0.2,0.37,0.19],c:penCol});
  R.add('hips',SPH(24,18),{p:[0,0.1,0.01],s:[0.235,0.2,0.215],c:(u,w)=>penCol({x:u.x,y:-0.2+u.y*0.3,z:u.z},w)});
  // 尾巴
  R.add('hips',CONE(0.05,0.12,8),{p:[0,0.0,-0.15],r:[-2.2,0,0],s:[1.2,1,0.5],c:BLACK});
  // 脖子
  R.add('head',SPH(18,14),{p:[0,-0.04,0],s:[0.11,0.12,0.11],c:u=>u.z>0.25?mix(YEL,ORANGE,smooth(0,0.8,u.y)):BLACK});
  // 頭
  R.add('head',SPH(22,16),{p:[0,0.06,0.01],s:[0.105,0.105,0.12],c:BLACK,fur:0.08});
  // 耳斑（橘色水滴）
  for(const s of [-1,1]) R.add('head',SPH(14,10),{p:[s*0.088,0.035,-0.02],r:[0.35,0,s*0.15],s:[0.03,0.055,0.035],c:u=>mix(0xf7b43a,0xf08b1e,smooth(-0.5,0.8,-u.y))});
  // 喙：細長、下緣橘粉色
  R.add('head',CONE(0.022,0.17,12),{p:[0,0.045,0.19],r:[Math.PI/2+0.12,0,0],c:u=>u.z>0.004&&u.y<0.04?0xe8834a:0x15171a,fur:0.03});
  eye(R,'head',0.058,0.085,0.085,0.012);
  // 鰭狀肢：外側深色、內側白
  for(const [id,s] of [['flipL',1],['flipR',-1]]) R.add(id,SPH(14,12),{p:[0,-0.19,0],s:[0.022,0.2,0.07],c:u=>u.x*s>0?0x323a43:WHITE,fur:0.06});
  // 腳
  for(const id of ['footL','footR']) R.add(id,SPH(12,8),{p:[0,0,0.04],s:[0.05,0.022,0.085],c:0x2a2522,fur:0.05});
  R.finish();
  const waddle=(amp,bob,dur,name)=>R.clip(name,dur,24,a=>({
    hips:{r:[0.05,0,amp*Math.sin(a)],p:[0,bob*Math.abs(Math.sin(a)),0]},
    footL:{p:[0,0.025*Math.max(0,Math.sin(a)),0.06*Math.sin(a)]},
    footR:{p:[0,0.025*Math.max(0,-Math.sin(a)),-0.06*Math.sin(a)]},
    flipL:{r:[0,0,0.35+0.1*Math.sin(2*a)]}, flipR:{r:[0,0,-0.35-0.1*Math.sin(2*a)]},
    head:{r:[-0.04,0,-amp*0.6*Math.sin(a)]}
  }));
  waddle(0.13,0.012,0.9,'Walk'); waddle(0.2,0.025,0.55,'Gallop');
  R.clip('Idle',4.5,45,a=>({
    hips:{r:[0,0,0],p:[0,0.004*Math.sin(2*a),0]},
    footL:{p:[0,0,0]}, footR:{p:[0,0,0]},
    flipL:{r:[0,0,0.05+0.12*Math.max(0,Math.sin(3*a))**4]}, flipR:{r:[0,0,-0.05-0.12*Math.max(0,Math.sin(3*a))**4]},
    head:{r:[0.08*Math.sin(2*a)-0.05,0.5*Math.sin(a),0.06*Math.sin(a)]}
  }));
  R.clip('Eating',3,36,a=>{ const d=smooth(0,0.3,Math.sin(a/2)); return {
    hips:{r:[0.45*d,0,0],p:[0,0,0]}, footL:{p:[0,0,0]}, footR:{p:[0,0,0]},
    flipL:{r:[0,0,0.25*d]}, flipR:{r:[0,0,-0.25*d]},
    head:{r:[0.5*d+0.25*d*Math.max(0,Math.sin(a*7)),0,0]}
  }; });
  return R;
}

/* =========================================================
   2. 大貓熊
   ========================================================= */
function panda(){
  const R=new Rig('u_panda'), W=0xf0ece2, B=0x161618;
  R.node('body',null,[0,0.56,0]);
  R.node('legFL','body',[0.2,-0.08,0.36]); R.node('legFR','body',[-0.2,-0.08,0.36]);
  R.node('legBL','body',[0.21,-0.06,-0.38]); R.node('legBR','body',[-0.21,-0.06,-0.38]);
  R.node('neck','body',[0,0.1,0.52]); R.node('tail','body',[0,0.12,-0.66]);
  const bodyCol=(u,w)=>{ // 黑色肩帶繞過背、延伸到前腿
    const band=w.z>0.08&&w.z<0.44-0.25*Math.max(0,w.y);
    if(band) return B; if(w.z>=0.08&&w.y<0.06) return B; if(w.y<-0.24) return 0x2a2a2c; return W; };
  R.add('body',SPH(30,22),{p:[0,0.02,-0.02],s:[0.36,0.35,0.6],c:bodyCol});
  R.add('body',SPH(24,18),{p:[0,0.0,-0.3],s:[0.37,0.36,0.34],c:W});
  R.add('body',SPH(24,18),{p:[0,0.04,0.3],s:[0.35,0.38,0.32],c:bodyCol});
  R.add('tail',SPH(10,8),{p:[0,-0.02,-0.03],s:[0.07,0.06,0.06],c:W});
  for(const id of ['legFL','legFR']) leg(R,id,0.48,0.13,0.1,B);
  for(const id of ['legBL','legBR']) leg(R,id,0.5,0.15,0.1,B);
  // 頭
  R.add('neck',SPH(20,16),{p:[0,0,0.02],s:[0.22,0.22,0.2],c:W});
  R.add('neck',SPH(28,22),{p:[0,0.08,0.14],s:[0.25,0.23,0.23],c:W});
  R.add('neck',SPH(18,14),{p:[0,0.0,0.31],s:[0.13,0.095,0.12],c:W});
  R.add('neck',SPH(14,10),{p:[0,0.045,0.42],s:[0.05,0.035,0.03],c:0x111111,mat:'gloss',fur:0});
  R.add('neck',SPH(10,8),{p:[0,-0.035,0.41],s:[0.04,0.012,0.02],c:0x2a2224,fur:0});
  for(const s of [-1,1]){
    R.add('neck',SPH(16,12),{p:[s*0.095,0.125,0.315],r:[0.2,s*0.35,s*0.55],s:[0.06,0.085,0.035],c:B,fur:0.05});
    R.add('neck',SPH(16,12),{p:[s*0.17,0.28,0.08],r:[0,s*0.3,0],s:[0.085,0.08,0.045],c:B});
  }
  eye(R,'neck',0.1,0.135,0.345,0.017);
  R.finish();
  quadClips(R,{stride:0.38,walkDur:1.25,runDur:0.7,bob:0.014,roll:0.05,eatPitch:0.75,tails:['tail'],tailSway:0.2});
  return R;
}

/* =========================================================
   3. 無尾熊
   ========================================================= */
function koala(){
  const R=new Rig('u_koala'), G=0x7e7a75, GD=0x625e5a, CR=0xe9e2d2;
  R.node('body',null,[0,0.31,0]);
  R.node('legFL','body',[0.12,-0.06,0.17]); R.node('legFR','body',[-0.12,-0.06,0.17]);
  R.node('legBL','body',[0.13,-0.05,-0.16]); R.node('legBR','body',[-0.13,-0.05,-0.16]);
  R.node('neck','body',[0,0.11,0.24]);
  R.node('earL','neck',[0.155,0.17,0.04]); R.node('earR','neck',[-0.155,0.17,0.04]);
  R.add('body',SPH(26,20),{p:[0,0.02,-0.02],s:[0.2,0.21,0.29],c:(u,w)=>mix(G,CR,smooth(-0.35,-0.75,u.y)),fur:0.22});
  R.add('body',SPH(18,14),{p:[0,0.0,-0.2],s:[0.2,0.2,0.15],c:(u)=>{ const sp=u.z<-0.3&&u.y>-0.2&&noise3(u.x*6,u.y*6,u.z*6)>0.62; return sp?0xd8d4cc:mix(G,CR,smooth(-0.35,-0.75,u.y)); },fur:0.22});
  for(const id of ['legFL','legFR','legBL','legBR']) leg(R,id,0.27,0.075,0.055,GD,0x3b3633,0.08);
  R.add('neck',SPH(26,20),{p:[0,0.06,0.07],s:[0.165,0.15,0.15],c:u=>u.y<-0.45&&u.z>0.1?CR:G,fur:0.2});
  R.add('neck',SPH(16,14),{p:[0,0.035,0.205],s:[0.048,0.075,0.05],c:0x1f1c1b,mat:'gloss',fur:0.02,ao:0.1});
  eye(R,'neck',0.072,0.105,0.185,0.013);
  for(const [id,s] of [['earL',1],['earR',-1]]){
    R.add(id,SPH(20,16),{s:[0.1,0.09,0.035],r:[0,s*0.25,s*0.2],c:u=>{ const rr=Math.hypot(u.x,u.y);
      if(u.z>0&&rr<0.72) return mix(0xf4f1ea,0xc9c4bd,smooth(0.3,0.72,rr)); if(rr>0.82) return 0xe6e2dc; return G; },fur:0.28});
  }
  R.finish();
  quadClips(R,{stride:0.45,walkDur:1.0,runDur:0.55,bob:0.01,roll:0.05,eatPitch:0.6,
    extra:(a,k)=>({earL:{r:[0,0,0.12*Math.max(0,Math.sin(a*3))**6]},earR:{r:[0,0,-0.12*Math.max(0,Math.sin(a*3+1))**6]}})});
  return R;
}

/* =========================================================
   4. 小貓熊
   ========================================================= */
function redPanda(){
  const R=new Rig('u_redpanda'), RU=0xb94a1e, RD=0x7a2c12, BK=0x231913, WH=0xf1ebe0, CRM=0xdcae7a;
  R.node('body',null,[0,0.29,0]);
  R.node('legFL','body',[0.085,-0.05,0.19]); R.node('legFR','body',[-0.085,-0.05,0.19]);
  R.node('legBL','body',[0.09,-0.03,-0.18]); R.node('legBR','body',[-0.09,-0.03,-0.18]);
  R.node('neck','body',[0,0.07,0.27]);
  R.node('tail1','body',[0,0.05,-0.27],[0.12,0,0]);
  R.node('tail2','tail1',[0,0,-0.12],[-0.08,0,0]);
  R.node('tail3','tail2',[0,0,-0.12],[-0.06,0,0]);
  R.node('tail4','tail3',[0,0,-0.11],[-0.04,0,0]);
  R.add('body',SPH(26,20),{p:[0,0.02,0],s:[0.145,0.15,0.3],c:(u,w)=>mix(RU,BK,smooth(-0.15,-0.6,u.y)),fur:0.2});
  for(const id of ['legFL','legFR']) leg(R,id,0.24,0.055,0.04,BK,BK,0.06);
  for(const id of ['legBL','legBR']) leg(R,id,0.26,0.065,0.042,BK,BK,0.065);
  // 尾巴：深淺相間的環紋
  const seg=[0.075,0.07,0.062,0.05];
  ['tail1','tail2','tail3','tail4'].forEach((id,i)=>{
    R.add(id,SPH(16,14),{p:[0,0,-0.065],s:[seg[i],seg[i],0.085],c:u=>{ const z=(u.z+1)/2; return (Math.floor(z*2+i*0.5)%2)?CRM:(i===3&&u.z<-0.5?RD:RU); },fur:0.25});
  });
  // 頭
  R.add('neck',SPH(16,12),{p:[0,-0.01,0],s:[0.1,0.1,0.1],c:(u)=>u.y<-0.3?BK:RU});
  R.add('neck',SPH(26,20),{p:[0,0.06,0.08],s:[0.135,0.12,0.12],c:u=>{
    const ax=Math.abs(u.x);
    if(u.z>0.45&&ax>0.28&&ax<0.48&&u.y<0.15&&u.y>-0.6) return RD;              // 淚痕
    if(u.z>0.5&&u.y<0.15) return WH;                                         // 臉頰
    if(u.z>0.25&&u.y>0.3&&ax>0.12&&ax<0.5) return WH;                         // 眉斑
    if(u.y<-0.55) return BK;
    return mix(RU,0xd0602a,smooth(0,0.8,u.y)); },fur:0.18});
  R.add('neck',SPH(16,12),{p:[0,0.025,0.19],s:[0.062,0.05,0.07],c:WH});
  R.add('neck',SPH(10,8),{p:[0,0.045,0.255],s:[0.022,0.016,0.014],c:0x111111,mat:'gloss',fur:0});
  eye(R,'neck',0.052,0.095,0.175,0.013);
  for(const s of [-1,1]) R.add('neck',SPH(14,12),{p:[s*0.1,0.165,0.05],r:[0,s*0.35,s*0.25],s:[0.05,0.06,0.02],c:u=>(u.z>0&&Math.hypot(u.x,u.y)<0.62)?0x4a2414:WH});
  R.finish();
  quadClips(R,{stride:0.5,walkDur:0.85,runDur:0.45,bob:0.01,roll:0.04,eatPitch:0.85,tails:['tail1','tail2','tail3','tail4'],tailSway:0.22});
  return R;
}

/* =========================================================
   5. 臺灣穿山甲
   ========================================================= */
function pangolin(){
  const R=new Rig('u_pangolin'), SK=0x6e5646, SC=0x5e4530, SCL=0x9a7d55;
  R.node('body',null,[0,0.16,0]);
  R.node('legFL','body',[0.075,-0.06,0.15]); R.node('legFR','body',[-0.075,-0.06,0.15]);
  R.node('legBL','body',[0.085,-0.05,-0.13]); R.node('legBR','body',[-0.085,-0.05,-0.13]);
  R.node('neck','body',[0,0.02,0.22]);
  R.node('tongue','neck',[0,-0.02,0.2]); R.nodes.tongue.scale.set(1,1,0.05); R.nodes.tongue.userData.s0.set(1,1,0.05);
  R.node('tail1','body',[0,0.01,-0.24],[-0.22,0,0]);
  R.node('tail2','tail1',[0,0,-0.12],[0.1,0,0]);
  R.node('tail3','tail2',[0,0,-0.11],[0.12,0,0]);
  R.node('tail4','tail3',[0,0,-0.1],[0.12,0,0]);
  /* 在橢球上鋪鱗片（像屋瓦一樣往後疊） */
  function scales(id,c,rad,zr,phiMax,rows,around,size){
    const up=new T.Vector3(0,1,0);
    for(let i=0;i<rows;i++){
      const t=zr[1]-(zr[1]-zr[0])*(i/(rows-1));
      for(let j=0;j<around;j++){
        const off=(i%2)*0.5, phi=-phiMax+2*phiMax*((j+off)/(around-1+ (i%2?0:0)));
        if(phi>phiMax+1e-6) continue;
        const r=Math.sqrt(Math.max(0,1-t*t)), d=new T.Vector3(r*Math.sin(phi),r*Math.cos(phi),t);
        const p=new T.Vector3(d.x*rad[0],d.y*rad[1],d.z*rad[2]).add(new T.Vector3(...c));
        const n=new T.Vector3(d.x/rad[0],d.y/rad[1],d.z/rad[2]).normalize();
        const q=new T.Quaternion().setFromUnitVectors(up,n);
        const tilt=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-0.32);
        q.multiply(tilt); const e=new T.Euler().setFromQuaternion(q);
        const h=hash(i*3.1,j*1.7,id.length), sz=size*(0.9+0.2*h);
        p.addScaledVector(n,sz*0.25);
        R.add(id,SPH(6,4),{p:[p.x,p.y,p.z],r:[e.x,e.y,e.z],s:[sz,sz*0.28,sz*1.1],
          c:u=>mix(mix(SC,0x5a4028,h),SCL,smooth(0.45,0.95,-u.z)*0.8),fur:0.06,ao:0.35});
      }
    }
  }
  R.add('body',SPH(24,18),{p:[0,0,0],s:[0.125,0.12,0.25],c:SK,fur:0.1});
  scales('body',[0,0,0],[0.125,0.12,0.25],[-0.88,0.85],1.9,11,9,0.045);
  // 頭：圓錐狀
  R.add('neck',SPH(20,14),{p:[0,0,0.07],s:[0.065,0.06,0.13],c:u=>mix(SK,0x4a3428,smooth(0.6,1,u.z)),fur:0.08});
  scales('neck',[0,0,0.03],[0.065,0.06,0.1],[-0.6,0.45],1.4,4,5,0.03);
  eye(R,'neck',0.04,0.025,0.12,0.008);
  R.add('tongue',CYL(0.006,0.004,0.1,6),{r:[Math.PI/2,0,0],c:0xd8807a,fur:0,mat:'gloss'});
  // 腿與爪
  for(const id of ['legFL','legFR','legBL','legBR']){
    leg(R,id,0.12,0.048,0.036,SK,0x5a4234,0.05);
    for(const k of [-1,0,1]) R.add(id,CONE(0.008,0.05,5),{p:[k*0.016,-0.115,0.07],r:[1.35,0,0],c:0xcdb894,fur:0,mat:'gloss'});
  }
  // 尾巴：逐節變細、上方鋪鱗
  const tr=[0.095,0.075,0.058,0.04];
  ['tail1','tail2','tail3','tail4'].forEach((id,i)=>{
    R.add(id,SPH(16,12),{p:[0,0,-0.065],s:[tr[i],tr[i]*0.8,0.09],c:SK,fur:0.1});
    scales(id,[0,0,-0.065],[tr[i],tr[i]*0.8,0.09],[-0.8,0.8],1.75,3,7,0.03+0.008*(3-i));
  });
  R.finish();
  quadClips(R,{stride:0.4,walkDur:1.3,runDur:0.75,bob:0.006,roll:0.03,eatPitch:0.5,tails:['tail1','tail2','tail3','tail4'],tailSway:0.12,
    extra:(a,k,down)=>({tongue:{s:k==='eat'?[1,1,0.05+1.6*(down||0)*Math.max(0,Math.sin(a*8))]:[1,1,0.05]}})});
  return R;
}

/* 兩點之間的圓柱 */
function between(a,b,r0,r1,seg=8){
  const A=new T.Vector3(...a), B=new T.Vector3(...b), d=B.clone().sub(A), L=d.length();
  const g=new T.CylinderGeometry(r1,r0,L,seg,1); g.translate(0,L/2,0);
  g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()))); g.translate(A.x,A.y,A.z); return g;
}
/* =========================================================
   第二批：共用工具
   ========================================================= */
/* 細胞斑紋：回傳到最近斑點中心的距離（0～約1） */
function cellD(x,y,z){
  const ix=Math.floor(x),iy=Math.floor(y),iz=Math.floor(z); let d=9;
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(let c=-1;c<=1;c++){
    const cx=ix+a+hash(ix+a,iy+b,iz+c), cy=iy+b+hash(iy+b,iz+c,ix+a), cz=iz+c+hash(iz+c,ix+a,iy+b);
    d=Math.min(d,Math.hypot(x-cx,y-cy,z-cz)); }
  return d;
}
/* 尾巴：一串節點，每節往 -Z 長 len；rot 每節的彎曲；col(i,u) 顏色 */
function tailChain(R,parent,pos,rot0,n,len,r0,r1,col,bend){
  const ids=[];
  for(let i=0;i<n;i++){
    const id='tail'+(i+1), r=r0+(r1-r0)*(i/(Math.max(1,n-1)));
    R.node(id,i?ids[i-1]:parent,i?[0,0,-len]:pos,i?[bend||0,0,0]:rot0);
    R.add(id,SPH(14,10),{p:[0,0,-len*0.5],s:[r,r,len*0.62],c:u=>col(i,u),fur:0.2});
    ids.push(id);
  }
  return ids;
}

/* =========================================================
   6. 石虎 / 7. 雲豹（同一套貓科身體，k 為尺寸倍數）
   ========================================================= */
function felid(name,k,o){
  const R=new Rig(name), L=o.legLen*k;
  R.node('body',null,[0,L+0.02*k,0]);
  R.node('legFL','body',[0.065*k,-0.035*k,0.17*k]); R.node('legFR','body',[-0.065*k,-0.035*k,0.17*k]);
  R.node('legBL','body',[0.07*k,-0.025*k,-0.17*k]); R.node('legBR','body',[-0.07*k,-0.025*k,-0.17*k]);
  R.node('neck','body',[0,0.06*k,0.25*k]);
  R.add('body',SPH(28,20),{p:[0,0,0],s:[0.11*k,0.115*k,0.28*k],c:(u,w)=>o.coat(u,w,'body')});
  R.add('body',SPH(18,14),{p:[0,0.02*k,0.17*k],s:[0.105*k,0.12*k,0.13*k],c:(u,w)=>o.coat(u,w,'body')});
  for(const id of ['legFL','legFR']) leg(R,id,L+0.01*k,0.042*k,0.03*k,(u,w)=>o.coat(u,w,'leg'),o.paw,0.045*k);
  for(const id of ['legBL','legBR']) leg(R,id,L+0.005*k,0.052*k,0.03*k,(u,w)=>o.coat(u,w,'leg'),o.paw,0.05*k);
  // 頭
  R.add('neck',SPH(16,12),{p:[0,-0.01*k,-0.01*k],s:[0.07*k,0.075*k,0.08*k],c:(u,w)=>o.coat(u,w,'body')});
  R.add('neck',SPH(24,18),{p:[0,0.04*k,0.07*k],s:[0.085*k,0.078*k,0.08*k],c:(u,w)=>o.head(u,w)});
  R.add('neck',SPH(16,12),{p:[0,0.012*k,0.13*k],s:[0.048*k,0.036*k,0.045*k],c:o.muzzle});
  R.add('neck',SPH(10,8),{p:[0,0.03*k,0.172*k],s:[0.014*k,0.01*k,0.008*k],c:0xc98a86,mat:'gloss',fur:0});
  eye(R,'neck',0.038*k,0.062*k,0.128*k,0.011*k);
  for(const s of [-1,1]) R.add('neck',SPH(14,10),{p:[s*0.055*k,0.112*k,0.04*k],r:[-0.2,s*0.3,s*0.2],s:[0.032*k,0.038*k,0.011*k],c:o.ear});
  const tails=tailChain(R,'body',[0,0.03*k,-0.27*k],[-0.45,0,0],o.tailN,o.tailLen*k,o.tailR[0]*k,o.tailR[1]*k,o.tail,o.tailBend||0.12);
  R.finish();
  quadClips(R,{stride:0.52,walkDur:o.walkDur||0.95,runDur:0.5,bob:0.008*k,roll:0.035,eatPitch:0.8,tails,tailSway:0.18});
  return R;
}
function leopardCat(){
  const BASE=0xb59a6c, CRM=0xebe2cf, DK=0x2a1f17;
  const coat=(u,w,part)=>{
    if(part==='body'&&u.y<-0.45) return mix(BASE,CRM,smooth(-0.45,-0.75,u.y));
    const d=cellD(w.x*24,w.y*24,w.z*18);
    if(d<0.3) return DK;
    return mix(BASE,0xc8b38a,noise3(w.x*9,w.y*9,w.z*9)*0.5);
  };
  return felid('u_leopard_cat',1,{legLen:0.2,coat,paw:0x9a8566,
    head:(u,w)=>{ const ax=Math.abs(u.x);
      if(u.z>0.25&&u.y>0.05&&Math.abs(ax-0.17)<0.06) return 0xf1ece0;   // 額頭白紋
      if(u.z>0.1&&u.y>0.0&&Math.abs(ax-0.32)<0.06) return DK;            // 黑紋
      if(u.y<-0.35&&u.z>0.2) return CRM;
      return BASE; },
    muzzle:(u)=>u.y<0.2?0xf0e9dc:0xd6c4a2,
    ear:(u)=>u.z<0&&Math.hypot(u.x,u.y-0.1)<0.38?0xf3f0ea:(u.z<0?0x1d1714:0xc8b28c),
    tail:(i,u)=>{ const ring=Math.sin((u.z+1)*Math.PI*(i<2?1:1.5)+i*2.2)>0.55; return i===3&&u.z<-0.4?DK:(ring&&i>0?DK:BASE); },
    tailN:4,tailLen:0.075,tailR:[0.032,0.024]});
}
function cloudedLeopard(){
  const BASE=0xb9a47c, IN=0x8f7a56, DK=0x1c1712, CRM=0xe7dcc3;
  const coat=(u,w,part)=>{
    if(part==='body'&&u.y<-0.5) return mix(BASE,CRM,smooth(-0.5,-0.8,u.y));
    const d=cellD(w.x*7.5,w.y*7.5,w.z*5.2);
    if(part==='leg'){ return cellD(w.x*20,w.y*20,w.z*20)<0.3?DK:BASE; }
    if(d<0.34) return mix(IN,BASE,0.25*noise3(w.x*20,w.y*20,w.z*20));
    if(d<0.47) return DK;
    return BASE;
  };
  return felid('u_clouded_leopard',1.75,{legLen:0.17,coat,paw:0x8f7d60,walkDur:1.1,
    head:(u,w)=>{ if(u.y<-0.35&&u.z>0.2) return CRM; return cellD(w.x*40,w.y*40,w.z*40)<0.28?DK:BASE; },
    muzzle:(u)=>u.y<0.2?0xeee4d0:0xcdb994,
    ear:(u)=>u.z<0?0x1d1714:0xb59f78,
    tail:(i,u)=>(Math.sin((u.z+1)*Math.PI+i*Math.PI)>0.35?DK:mix(BASE,IN,0.3)),
    tailN:6,tailLen:0.1,tailR:[0.052,0.042],tailBend:0.1});
}

/* =========================================================
   8. 臺灣獼猴
   ========================================================= */
function macaque(){
  const R=new Rig('u_formosan_macaque'), F=0x76654f, FL=0x8f7f67, BL=0xa79881, FACE=0xd8968a, HND=0x5a4a40;
  R.node('body',null,[0,0.235,0]);
  R.node('legFL','body',[0.075,-0.02,0.17]); R.node('legFR','body',[-0.075,-0.02,0.17]);
  R.node('legBL','body',[0.08,-0.03,-0.15]); R.node('legBR','body',[-0.08,-0.03,-0.15]);
  R.node('neck','body',[0,0.08,0.23]);
  const fur=(u,w)=>u.y<-0.4?mix(F,BL,smooth(-0.4,-0.75,u.y)):mix(F,0x6a5946,noise3(w.x*8,w.y*8,w.z*8)*0.6);
  R.add('body',SPH(26,20),{p:[0,0,0],s:[0.105,0.105,0.22],c:fur,fur:0.22});
  R.add('body',SPH(18,14),{p:[0,0.02,0.13],s:[0.105,0.115,0.11],c:fur,fur:0.22});
  for(const id of ['legFL','legFR']) leg(R,id,0.25,0.038,0.026,FL,HND,0.05);
  for(const id of ['legBL','legBR']) leg(R,id,0.215,0.05,0.028,FL,HND,0.065);
  R.add('neck',SPH(22,18),{p:[0,0.04,0.05],s:[0.085,0.085,0.083],c:(u)=>u.y>0.55?0x6b5a46:F,fur:0.25});
  R.add('neck',SPH(16,12),{p:[0,0.05,0.12],s:[0.06,0.062,0.03],c:FACE,mat:'gloss',fur:0.06,ao:0.1});
  R.add('neck',SPH(14,10),{p:[0,0.012,0.135],s:[0.035,0.028,0.035],c:0xcf8a7e,fur:0.05});
  R.add('neck',SPH(12,8),{p:[0,0.085,0.128],s:[0.058,0.016,0.02],c:0x5f4f3d});      // 眉骨
  for(const s of [-1,1]) R.add('neck',SPH(10,8),{p:[s*0.085,0.05,0.05],s:[0.018,0.026,0.012],r:[0,s*0.5,0],c:0xc48478});
  eye(R,'neck',0.024,0.065,0.145,0.009);
  const tails=tailChain(R,'body',[0,0.04,-0.21],[-0.9,0,0],2,0.06,0.022,0.016,()=>F,0.3);
  R.finish();
  quadClips(R,{stride:0.48,walkDur:0.85,runDur:0.45,bob:0.012,roll:0.05,eatPitch:0.7,tails,tailSway:0.1,
    extra:(a,k,down)=>k==='eat'?{legFL:{r:[-0.9*(down||0)-0.15*(down||0)*Math.sin(a*6),0,-0.1]}}:{}});
  return R;
}

/* =========================================================
   9. 大紅鶴（雙足、S 形頸）
   ========================================================= */
function flamingo(){
  const R=new Rig('u_flamingo'), PK=0xf07f97, PKL=0xf6a8b6, CR=0xe9595f, BLK=0x151517, LEG=0xe0807a;
  R.node('body',null,[0,0.98,0]);
  for(const [id,s] of [['legL',1],['legR',-1]]){ R.node(id,'body',[s*0.06,-0.06,0.0]); R.node(id+'2',id,[0,-0.46,0]); }
  R.node('neck1','body',[0,0.07,0.17],[0.55,0,0]);
  R.node('neck2','neck1',[0,0.2,0],[-1.15,0,0]);
  R.node('neck3','neck2',[0,0.2,0],[0.4,0,0]);
  R.node('head','neck3',[0,0.18,0],[0.3,0,0]);
  R.add('body',SPH(26,20),{p:[0,0,-0.02],s:[0.15,0.13,0.24],c:(u)=>u.y<-0.3?PKL:PK,fur:0.12});
  for(const s of [-1,1]) R.add('body',SPH(20,14),{p:[s*0.1,0.03,-0.05],r:[0.12,0,0],s:[0.06,0.1,0.24],fur:0.1,
    c:(u)=>u.z<-0.45?BLK:(u.y>0.2?mix(CR,PK,0.3):CR)});
  R.add('body',CONE(0.06,0.16,8),{p:[0,0.03,-0.3],r:[-Math.PI/2+0.2,0,0],s:[1.3,1,0.5],c:(u)=>u.y<0?BLK:CR});
  for(const id of ['legL','legR']){
    R.add(id,CYL(0.016,0.013,0.47,8),{c:LEG,fur:0.05});
    R.add(id+'2',SPH(8,6),{s:[0.019,0.022,0.019],c:0xc9655f});
    R.add(id+'2',CYL(0.012,0.011,0.46,8),{c:LEG,fur:0.05});
    R.add(id+'2',SPH(10,6),{p:[0,-0.465,0.04],s:[0.04,0.008,0.07],c:0xc9655f,fur:0.05});
  }
  for(const [id,r0,r1] of [['neck1',0.045,0.035],['neck2',0.035,0.03],['neck3',0.03,0.028]]){
    R.add(id,between([0,0,0],[0,id==='neck3'?0.18:0.2,0],r0,r1,10),{c:PK,fur:0.12});
    R.add(id,SPH(10,8),{s:[r0,r0,r0],c:PK});
  }
  R.add('head',SPH(18,14),{p:[0,0.02,0.02],s:[0.05,0.045,0.06],c:PKL,fur:0.1});
  R.add('head',between([0,0.015,0.06],[0,0.01,0.14],0.028,0.022,10),{c:0xf1d8d0,fur:0.05});
  R.add('head',between([0,0.01,0.14],[0,-0.045,0.2],0.022,0.008,10),{c:(u,w)=>w.z>0.15?BLK:0xf1d8d0,fur:0.03,mat:'gloss'});
  eye(R,'head',0.04,0.03,0.04,0.008);
  R.finish();
  const step=(amp,dur,name)=>R.clip(name,dur,24,a=>{ const L=Math.sin(a), Rr=Math.sin(a+Math.PI);
    return { body:{p:[0,0.012*Math.abs(Math.cos(a)),0],r:[0,0,0.03*Math.sin(a)]},
      legL:{r:[amp*L,0,0]}, legL2:{r:[-Math.max(0,-Math.cos(a))*amp*1.6,0,0]},
      legR:{r:[amp*Rr,0,0]}, legR2:{r:[-Math.max(0,Math.cos(a))*amp*1.6,0,0]},
      neck1:{r:[0.08*Math.sin(2*a),0,0]}, neck2:{r:[-0.06*Math.sin(2*a),0,0]}, neck3:{r:[0,0,0]}, head:{r:[0.05*Math.sin(2*a),0,0]} }; });
  step(0.45,1.2,'Walk'); step(0.65,0.62,'Gallop');
  /* 待機：單腳站立 */
  R.clip('Idle',5,50,a=>({
    body:{p:[0.015,0.0,0],r:[0,0,-0.04]},
    legL:{r:[0,0,0.02]}, legL2:{r:[0,0,0]},
    legR:{r:[-0.9,0,0]}, legR2:{r:[2.6,0,0]},
    neck1:{r:[0.04*Math.sin(a),0.25*Math.sin(a),0]}, neck2:{r:[-0.05*Math.sin(2*a),0,0]}, neck3:{r:[0,0,0]},
    head:{r:[0.1*Math.sin(2*a),0.3*Math.sin(a+1),0]} }));
  /* 吃東西：頭倒過來伸進水裡濾食 */
  R.clip('Eating',3.5,42,a=>{ const d=smooth(0,0.3,Math.sin(a/2));
    return { body:{p:[0,0,0],r:[0.25*d,0,0]}, legL:{r:[0,0,0]}, legL2:{r:[0,0,0]}, legR:{r:[0,0,0]}, legR2:{r:[0,0,0]},
      neck1:{r:[1.3*d,0,0]}, neck2:{r:[0.9*d,0,0]}, neck3:{r:[0.4*d,0.15*d*Math.sin(a*5),0]}, head:{r:[1.1*d+0.12*d*Math.sin(a*9),0,0]} }; });
  return R;
}

/* =========================================================
   10. 馬來貘
   ========================================================= */
function tapir(){
  const R=new Rig('u_malayan_tapir'), BK=0x1b1b1e, WH=0xe6e3dc;
  R.node('body',null,[0,0.6,0]);
  R.node('legFL','body',[0.17,-0.12,0.45]); R.node('legFR','body',[-0.17,-0.12,0.45]);
  R.node('legBL','body',[0.18,-0.1,-0.45]); R.node('legBR','body',[-0.18,-0.1,-0.45]);
  R.node('neck','body',[0,0.08,0.66]);
  const coat=(u,w)=>{ const white=w.z<0.16-0.15*(w.y-0.04)&&w.y>-0.2-0.06*Math.max(0,-w.z-0.4); return white?mix(WH,0xd4d0c8,noise3(w.x*6,w.y*6,w.z*6)*0.5):BK; };
  R.add('body',SPH(30,22),{p:[0,0.04,-0.02],s:[0.32,0.35,0.74],c:coat,fur:0.1});
  R.add('body',SPH(20,16),{p:[0,0.02,0.45],s:[0.3,0.33,0.3],c:coat,fur:0.1});
  for(const id of ['legFL','legFR','legBL','legBR']) leg(R,id,0.52,id.startsWith('legB')?0.11:0.09,0.07,BK,0x2a2a2c,0.08);
  R.add('neck',SPH(20,16),{p:[0,-0.02,0.02],s:[0.2,0.24,0.2],c:BK});
  R.add('neck',SPH(24,18),{p:[0,0.0,0.2],s:[0.15,0.18,0.24],c:BK,fur:0.08});
  R.add('neck',between([0,-0.02,0.4],[0,-0.13,0.53],0.075,0.045,12),{c:0x232326,fur:0.05});
  R.add('neck',SPH(10,8),{p:[0,-0.135,0.535],s:[0.05,0.03,0.04],c:0x141416,mat:'gloss',fur:0});
  for(const s of [-1,1]) R.add('neck',SPH(14,10),{p:[s*0.11,0.17,0.06],r:[-0.3,s*0.3,s*0.25],s:[0.05,0.07,0.02],c:u=>Math.hypot(u.x,u.y)>0.78?WH:BK});
  eye(R,'neck',0.11,0.06,0.3,0.014);
  const tails=tailChain(R,'body',[0,0.12,-0.74],[-1.1,0,0],1,0.07,0.03,0.025,()=>BK,0);
  R.finish();
  quadClips(R,{stride:0.36,walkDur:1.35,runDur:0.75,bob:0.016,roll:0.04,eatPitch:0.85,tails,tailSway:0.15});
  return R;
}

/* =========================================================
   11. 狐獴（待機時站起來放哨）
   ========================================================= */
function meerkat(){
  const R=new Rig('u_meerkat'), T=0xc5a87d, TD=0xa2865e, DK=0x2b2218, BL=0xdcc7a0;
  R.node('body',null,[0,0.1,-0.11]);  // 支點在臀部，才能站起來
  R.node('legBL','body',[0.04,-0.01,0.02]); R.node('legBR','body',[-0.04,-0.01,0.02]);
  R.node('legFL','body',[0.035,-0.01,0.2]); R.node('legFR','body',[-0.035,-0.01,0.2]);
  R.node('neck','body',[0,0.03,0.26]);
  const coat=(u,w)=>{ if(u.y<-0.35) return mix(T,BL,smooth(-0.35,-0.7,u.y)); return (u.y>0.3&&Math.sin(w.z*130)>0.55)?TD:mix(T,TD,noise3(w.x*20,w.y*20,w.z*20)*0.5); };
  R.add('body',SPH(22,16),{p:[0,0.005,0.12],s:[0.055,0.06,0.15],c:coat,fur:0.15});
  for(const id of ['legBL','legBR']) leg(R,id,0.095,0.026,0.014,T,DK,0.025);
  for(const id of ['legFL','legFR']) leg(R,id,0.095,0.02,0.013,T,DK,0.022);
  R.add('neck',SPH(16,12),{p:[0,0.0,0.0],s:[0.035,0.038,0.04],c:T});
  R.add('neck',SPH(20,14),{p:[0,0.025,0.035],s:[0.045,0.042,0.05],c:(u)=>u.y<-0.3?BL:T,fur:0.1});
  R.add('neck',CONE(0.024,0.04,10),{p:[0,0.012,0.082],r:[Math.PI/2+0.15,0,0],c:(u)=>u.y<-0.2?0x3a2d22:mix(T,BL,0.3),fur:0.05});
  for(const s of [-1,1]){
    R.add('neck',SPH(12,8),{p:[s*0.022,0.035,0.068],r:[0,s*0.4,0],s:[0.016,0.012,0.01],c:DK,fur:0});
    R.add('neck',SPH(10,8),{p:[s*0.038,0.05,0.025],r:[0,s*0.6,0],s:[0.011,0.013,0.006],c:DK,fur:0});
  }
  eye(R,'neck',0.023,0.037,0.074,0.006);
  const tails=tailChain(R,'body',[0,0.0,-0.02],[-0.35,0,0],3,0.065,0.013,0.007,(i,u)=>i===2&&u.z<-0.3?DK:T,0.05);
  R.finish();
  quadClips(R,{stride:0.55,walkDur:0.5,runDur:0.3,bob:0.004,roll:0.03,eatPitch:0.6,tails,tailSway:0.1,
    extra:(a,k)=>{ if(k!=='idle') return {};
      const look=0.6*Math.sin(a)+0.2*Math.sin(a*3);
      return { body:{r:[-1.25,0,0],p:[0,-0.012,0]}, legBL:{r:[1.25,0,0]}, legBR:{r:[1.25,0,0]},
        legFL:{r:[0.9,0,-0.15]}, legFR:{r:[0.9,0,0.15]}, neck:{r:[1.2+0.05*Math.sin(2*a),look,0]},
        tail1:{r:[1.45,0,0]}, tail2:{r:[0.02,0.1*Math.sin(a),0]}, tail3:{r:[0.02,0.1*Math.sin(a),0]} }; }});
  return R;
}

/* =========================================================
   12. 小爪水獺
   ========================================================= */
function otter(){
  const R=new Rig('u_small_clawed_otter'), BR=0x5c4230, BRD=0x46301f, CR=0xd9c6a5;
  R.node('body',null,[0,0.12,0]);
  R.node('legFL','body',[0.05,-0.02,0.17]); R.node('legFR','body',[-0.05,-0.02,0.17]);
  R.node('legBL','body',[0.055,-0.015,-0.15]); R.node('legBR','body',[-0.055,-0.015,-0.15]);
  R.node('neck','body',[0,0.025,0.25]);
  const coat=(u,w)=>(u.y<-0.25&&u.z>0.45)?CR:mix(BR,BRD,smooth(0.2,0.9,u.y)*0.7);
  R.add('body',SPH(26,18),{p:[0,0.01,0],s:[0.07,0.068,0.26],c:coat,fur:0.12});
  for(const id of ['legFL','legFR','legBL','legBR']) leg(R,id,0.105,0.026,0.02,BR,0x3b2a1e,0.03);
  R.add('neck',SPH(18,14),{p:[0,0.0,0.0],s:[0.05,0.052,0.06],c:(u)=>u.y<-0.2?CR:BR});
  R.add('neck',SPH(22,16),{p:[0,0.02,0.06],s:[0.055,0.045,0.06],c:(u)=>u.y<-0.05?CR:BR,fur:0.1});
  R.add('neck',SPH(16,12),{p:[0,0.008,0.11],s:[0.04,0.028,0.032],c:CR,fur:0.08});
  R.add('neck',SPH(10,8),{p:[0,0.022,0.139],s:[0.016,0.011,0.008],c:0x1b1412,mat:'gloss',fur:0});
  for(const s of [-1,1]) R.add('neck',SPH(10,8),{p:[s*0.048,0.048,0.035],s:[0.012,0.012,0.006],r:[0,s*0.8,0],c:BRD});
  eye(R,'neck',0.032,0.04,0.1,0.007);
  const tails=tailChain(R,'body',[0,0.01,-0.24],[-0.1,0,0],3,0.085,0.042,0.018,()=>BR,0.06);
  R.finish();
  quadClips(R,{stride:0.6,walkDur:0.6,runDur:0.36,bob:0.006,roll:0.03,eatPitch:0.55,tails,tailSway:0.25,
    extra:(a,k)=>k==='walk'||k==='run'?{body:{p:[0,0.006*Math.cos(2*a),0],r:[0.05*Math.sin(2*a),0,0]}}:{}});
  return R;
}

/* =========================================================
   13. 水豚
   ========================================================= */
function capybara(){
  const R=new Rig('u_capybara'), BR=0x8b6b4a, BRD=0x6d5137;
  R.node('body',null,[0,0.4,0]);
  R.node('legFL','body',[0.15,-0.1,0.34]); R.node('legFR','body',[-0.15,-0.1,0.34]);
  R.node('legBL','body',[0.16,-0.08,-0.33]); R.node('legBR','body',[-0.16,-0.08,-0.33]);
  R.node('neck','body',[0,0.08,0.48]);
  const coat=(u,w)=>mix(BR,BRD,smooth(0.3,0.95,u.y)*0.6+0.25*noise3(w.x*12,w.y*12,w.z*12));
  R.add('body',SPH(28,20),{p:[0,0.03,-0.02],s:[0.25,0.27,0.5],c:coat,fur:0.25});
  R.add('body',SPH(20,14),{p:[0,0.06,-0.32],s:[0.25,0.25,0.22],c:coat,fur:0.25});
  for(const id of ['legFL','legFR']) leg(R,id,0.32,0.065,0.045,BR,0x3e2f22,0.06);
  for(const id of ['legBL','legBR']) leg(R,id,0.34,0.09,0.05,BR,0x3e2f22,0.07);
  R.add('neck',SPH(18,14),{p:[0,-0.01,0.0],s:[0.15,0.17,0.15],c:coat});
  R.add('neck',SPH(24,18),{p:[0,0.02,0.14],s:[0.12,0.14,0.2],c:coat,fur:0.2});
  R.add('neck',SPH(18,14),{p:[0,-0.005,0.29],s:[0.105,0.11,0.1],c:BR,fur:0.18});
  R.add('neck',SPH(12,8),{p:[0,0.03,0.385],s:[0.06,0.03,0.02],c:0x2a1f18,fur:0.05});
  for(const s of [-1,1]) R.add('neck',SPH(10,8),{p:[s*0.075,0.16,0.04],s:[0.025,0.022,0.014],r:[0,s*0.4,0],c:0x4a372a});
  eye(R,'neck',0.1,0.1,0.18,0.012);
  R.finish();
  quadClips(R,{stride:0.32,walkDur:1.2,runDur:0.6,bob:0.012,roll:0.035,eatPitch:0.8});
  return R;
}

/* =========================================================
   14. 環尾狐猴（待機時坐著張手曬太陽）
   ========================================================= */
function ringTailedLemur(){
  const R=new Rig('u_ring_tailed_lemur'), G=0x97908a, GB=0x857262, WH=0xeeebe4, BK=0x17161a, LEN=0.052, N=13;
  R.node('body',null,[0,0.225,-0.12]);  // 支點在臀部，才能坐起來
  R.node('legBL','body',[0.055,-0.02,0.01]); R.node('legBR','body',[-0.055,-0.02,0.01]);
  R.node('legFL','body',[0.05,-0.025,0.22]); R.node('legFR','body',[-0.05,-0.025,0.22]);
  R.node('neck','body',[0,0.045,0.275]);
  const coat=(u,w)=>mix(mix(GB,G,smooth(-0.1,0.7,u.z)),WH,smooth(-0.3,-0.65,u.y));
  R.add('body',SPH(26,18),{p:[0,0,0.11],s:[0.075,0.08,0.18],c:coat,fur:0.2});
  R.add('body',SPH(18,14),{p:[0,-0.002,0.01],s:[0.078,0.082,0.09],c:(u,w)=>mix(GB,WH,smooth(-0.4,-0.75,u.y)),fur:0.2});
  for(const id of ['legBL','legBR']) leg(R,id,0.205,0.042,0.02,G,0x2a282a,0.042);
  for(const id of ['legFL','legFR']) leg(R,id,0.2,0.027,0.018,G,0x2a282a,0.034);
  // 頭：白臉、黑眼圈、尖黑吻、橘色眼睛
  R.add('neck',SPH(16,12),{p:[0,-0.01,-0.01],s:[0.045,0.05,0.06],c:u=>u.y<-0.1?WH:G});
  R.add('neck',SPH(26,20),{p:[0,0.03,0.04],s:[0.056,0.052,0.056],c:u=>u.y>0.5&&u.z<0.75?0x5f5a58:(u.z>0.05||u.y<-0.2?WH:G),fur:0.12});
  R.add('neck',between([0,0.018,0.075],[0,0.008,0.128],0.03,0.014,14),{c:(u,w)=>mix(WH,BK,smooth(0.09,0.105,w.z)),fur:0.06});
  R.add('neck',SPH(12,8),{p:[0,0.009,0.128],s:[0.015,0.013,0.011],c:0x0f0e10,mat:'gloss',fur:0});
  for(const s of [-1,1]){
    R.add('neck',SPH(16,12),{p:[s*0.029,0.042,0.08],r:[-0.2,s*0.5,s*0.4],s:[0.018,0.021,0.013],c:BK,fur:0.04});
    R.add('neck',SPH(12,10),{p:[s*0.032,0.044,0.089],s:[0.0105,0.0105,0.007],c:0xe08a1c,mat:'gloss',fur:0,ao:0});
    R.add('neck',SPH(8,6),{p:[s*0.0335,0.044,0.0948],s:[0.0045,0.0055,0.003],c:0x050505,mat:'gloss',fur:0,ao:0});
    R.add('neck',CONE(0.024,0.05,10),{p:[s*0.044,0.086,0.025],r:[-0.1,0,-s*0.5],s:[1,1,0.55],c:WH,fur:0.15});
  }
  // 尾巴：13 節黑白相間，走路時高高豎起
  const tails=[];
  for(let i=0;i<N;i++){
    const id='tail'+(i+1), r=0.02+0.009*Math.sin(Math.PI*Math.min(1,(i+2)/N)), c=(i%2||i===N-1)?BK:WH;
    R.node(id,i?tails[i-1]:'body',i?[0,0,-LEN]:[0,0.035,-0.06],[i===0?0.75:(i<6?0.13:-0.1),0,0]);
    R.add(id,between([0,0,0],[0,0,-LEN],r,r,14),{c,fur:0.15});
    R.add(id,SPH(14,10),{p:[0,0,i===N-1?-LEN:0],s:[r,r,i===N-1?r*1.6:r],c,fur:0.15});
    tails.push(id);
  }
  R.finish();
  quadClips(R,{stride:0.5,walkDur:0.9,runDur:0.45,bob:0.01,roll:0.04,eatPitch:1.0,tails,tailSway:0.045,
    extra:(a,k)=>{ if(k!=='idle') return {};
      const br=0.02*Math.sin(2*a), f={ body:{r:[-1.2+br,0,0],p:[0,-0.135,0]},
        legBL:{r:[-0.25-br,0,0.4]}, legBR:{r:[-0.25-br,0,-0.4]},
        legFL:{r:[0.45,0,0.95+br]}, legFR:{r:[0.45,0,-0.95-br]},
        neck:{r:[1.0+0.06*Math.sin(2*a),0.45*Math.sin(a),0.05*Math.sin(a)]} };
      tails.forEach((t,i)=>f[t]={r:[i===0?0.5:(i<6?-0.13:0.1),0.09+0.03*Math.sin(a-i*0.4),0]});
      return f; }});
  return R;
}

const ANIMALS={
  penguin:{name:'國王企鵝',build:penguin,height:0.95},
  giant_panda:{name:'大貓熊',build:panda,height:0.8},
  koala:{name:'無尾熊',build:koala,height:0.5},
  red_panda:{name:'小貓熊',build:redPanda,height:0.42},
  formosan_pangolin:{name:'臺灣穿山甲',build:pangolin,height:0.3},
  leopard_cat:{name:'石虎',build:leopardCat,height:0.32},
  clouded_leopard:{name:'雲豹',build:cloudedLeopard,height:0.55},
  formosan_macaque:{name:'臺灣獼猴',build:macaque,height:0.48},
  flamingo:{name:'大紅鶴',build:flamingo,height:1.3},
  malayan_tapir:{name:'馬來貘',build:tapir,height:1.0},
  meerkat:{name:'狐獴',build:meerkat,height:0.17},
  small_clawed_otter:{name:'小爪水獺',build:otter,height:0.25},
  capybara:{name:'水豚',build:capybara,height:0.6},
  ring_tailed_lemur:{name:'環尾狐猴',build:ringTailedLemur,height:0.62}
};
(typeof window!=='undefined'?window:globalThis).UTOPIA_ANIMALS=ANIMALS;
})();
