/* 烏托邦・自製場景素材：樹木、武器（第一人稱手持）、火車頭與車廂
   依賴 lib.js（UTOPIA_LIB）。每個建構函式回傳 Rig；export.py 會輸出成 models/<檔名>.glb */
(function(){
const {T,hash,noise3,col,mix,smooth,rng,SPH,CYL,CYLC,CONE,BOX,TOR,between,Rig}=UTOPIA_LIB;
const PI=Math.PI, SNOW=0xf0f4f7;
const snowy=(base,cover=0.5,minUp=0.3)=>(u,w,n)=>{ const k=noise3(w.x*2.3+7,w.y*2.3,w.z*2.3); return (n.y>minUp&&k>1-cover)?mix(base,SNOW,smooth(1-cover,1-cover+0.08,k)*smooth(minUp,minUp+0.25,n.y)):col(base); };

/* =========================================================
   樹木
   ========================================================= */
function starCone(rad,ht,seg,ph,droop){
  const g=CONE(rad,ht,seg,3), p=g.attributes.position;
  for(let i=0;i<p.count;i++){ let x=p.getX(i),y=p.getY(i),z=p.getZ(i); const rr=Math.hypot(x,z)/rad; if(rr<1e-4) continue;
    const a=Math.atan2(z,x), f=1+0.26*Math.cos(a*7+ph)+0.12*Math.cos(a*13+ph*2)+0.06*Math.cos(a*23+ph*3);
    x*=f; z*=f; y-=ht*droop*rr*rr; p.setXYZ(i,x,y,z); }
  g.computeVertexNormals(); return g;
}
function spruce(id,{h=7,R=1.7,snow=true,seed=1,tiers=11}={}){
  const r=rng(seed), G=new Rig(id);
  G.add('root',CYL(0.1,0.2,h*0.86,8),{p:[0,h*0.86,0],c:0x4b3527,fur:0.3,jit:0.015,jf:7,seed});
  for(let i=0;i<tiers;i++){
    const t=i/(tiers-1), y=h*(0.15+0.81*t), rad=R*Math.pow(1-t,0.85)*(0.85+0.3*r())+0.12, ht=h*(0.22-0.1*t);
    const green=mix(0x1b3426,0x2c4a33,0.3+0.5*r());
    G.add('root',starCone(rad,ht,14,r()*6,0.22),{p:[0,y,0],r:[0,r()*PI,0],jit:0.07*rad,jf:3,seed:seed+i,fur:0.25,ao:0.45,
      c:snow?(u,w,n)=>{ const k=noise3(w.x*2.6+seed,w.y*3,w.z*2.6); return n.y>0.25&&k>0.4?mix(green,SNOW,smooth(0.4,0.52,k)):(n.y<-0.2?mix(green,0x0d1a12,0.5):green); }:green});
  }
  if(snow) G.add('root',SPH(10,6),{p:[0,0.02,0],s:[R*0.9,0.06,R*0.9],c:0xe8eef2,fur:0.05,ao:0});
  return G.finish();
}
function branchTree(G,{h,seed,trunk,lean=0.08,mains=10,depth=2,bark,tipFn,snow,r0=0.17,spread=1}){
  const r=rng(seed), top=[lean*h*(r()-0.5),h,lean*h*(r()-0.5)];
  G.add('root',between([0,0,0],top,r0,r0*0.35,10),{c:trunk,fur:0.15,jit:0.012,jf:9,seed});
  const add=(a,dir,len,rad,d)=>{
    const b=[a[0]+dir.x*len,a[1]+dir.y*len,a[2]+dir.z*len];
    G.add('root',between(a,b,rad,rad*0.55,d===0?7:5),{c:bark,fur:0.12});
    if(d<depth){ const n=2+(r()<0.5?1:0);
      for(let k=0;k<n;k++){ const nd=dir.clone().add(new T.Vector3(r()-0.5,r()*0.6,r()-0.5).multiplyScalar(1.1)).normalize(); add(b,nd,len*(0.55+0.15*r()),rad*0.6,d+1); } }
    else if(tipFn) tipFn(b,len,r);
  };
  for(let i=0;i<mains;i++){
    const t=0.32+0.62*(i/(mains-1)), a=[top[0]*t,h*t,top[2]*t], ang=i*2.4+r(), up=0.55+0.5*r()+t*0.3;
    const dir=new T.Vector3(Math.cos(ang),up,Math.sin(ang)).normalize();
    add(a,dir,h*(0.32-0.18*t)*spread*(0.8+0.4*r()),r0*(0.55-0.22*t),0);
  }
}
function birch(id,{h=8,snow=true,leaves=false,seed=3}={}){
  const G=new Rig(id);
  const bark=(u,w,n)=>{ if(snow&&n.y>0.55) return SNOW; const k=noise3(w.x*4,w.y*10,w.z*4); if(w.y<0.6) return mix(0x5f5a54,0xd9d5cc,smooth(0.1,0.6,w.y)); return k>0.68?0x2b2724:mix(0xe8e4db,0xcfc9bd,noise3(w.x*20,w.y*3,w.z*20)); };
  const twig=snow?(u,w,n)=>n.y>0.5?SNOW:0x5a4e48:0x5a4e48;
  branchTree(G,{h,seed,trunk:bark,bark:twig,mains:leaves?10:14,depth:2,r0:0.2,snow,
    tipFn:leaves?(b,len,r)=>G.add('root',SPH(7,5),{p:b,s:[0.8+0.3*r(),0.6+0.2*r(),0.8+0.3*r()],jit:0.18,jf:4,seed:r()*9,fur:0.3,ao:0.45,c:(u,w)=>mix(0x4d7a2a,0x8fa443,noise3(w.x*3,w.y*3,w.z*3))}):null});
  return G.finish();
}
function deadTree(id,{h=6,snow=true,seed=5}={}){
  const G=new Rig(id), bark=snow?snowy(0x3b3531,0.55,0.45):0x3b3531;
  branchTree(G,{h,seed,trunk:bark,bark,mains:6,depth:1,r0:0.24,lean:0.18,spread:1.2});
  return G.finish();
}
function broadleaf(id,{h=6,snow=false,seed=7}={}){
  const G=new Rig(id), r=rng(seed);
  const leaf=(u,w,n)=>{ const g=mix(0x2f5a26,0x5f8a34,noise3(w.x*1.7,w.y*1.7,w.z*1.7)); if(snow&&n.y>0.35&&noise3(w.x*2+3,w.y*2,w.z*2)>0.38) return mix(g,SNOW,smooth(0.35,0.6,n.y)); return g; };
  branchTree(G,{h:h*0.7,seed,trunk:0x4a3627,bark:0x4a3627,mains:5,depth:1,r0:0.22,spread:0.9,
    tipFn:(b)=>G.add('root',SPH(10,8),{p:b,s:[1.1+0.5*r(),0.9+0.3*r(),1.1+0.5*r()],jit:0.25,jf:2.2,seed:r()*9,fur:0.25,ao:0.5,c:leaf})});
  G.add('root',SPH(12,9),{p:[0,h*0.78,0],s:[1.8,1.3,1.8],jit:0.3,jf:2,seed,fur:0.25,ao:0.5,c:leaf});
  return G.finish();
}

/* =========================================================
   武器（第一人稱手持）：握把在原點、槍口朝 +Z；muzzle 節點標示槍口
   ========================================================= */
const STEEL=0x3d4045, DARK=0x1b1d20, BLUED=0x262a30;
const wood=(a=0x5a361f,b=0x8a5a30)=>(u,w)=>mix(a,b,noise3(w.x*70,w.y*70,w.z*5));
const ax=(r,len,s=12)=>[CYLC(r,r,len,s),[PI/2,0,0]];
function addTube(G,r,len,z,y,c,mat='metal',x=0,s=12){ const [g,rot]=ax(r,len,s); G.add('root',g,{p:[x,y,z],r:rot,c,mat,fur:0.05,ao:0.2}); }
function muzzle(G,p){ G.node('muzzle',null,p); }

function flareGun(){
  const G=new Rig('u_w_flare_gun'), OR=0xd9541a;
  G.add('root',BOX(0.034,0.11,0.046),{p:[0,-0.05,-0.012],r:[0.28,0,0],c:(u)=>Math.abs(Math.sin(u.y*40))>0.85?0xa63c10:OR,mat:'gloss'});
  G.add('root',BOX(0.04,0.045,0.13),{p:[0,0.018,0.035],c:OR,mat:'gloss'});
  addTube(G,0.021,0.17,0.09,0.035,OR,'gloss',0,16);
  addTube(G,0.025,0.02,0.17,0.035,DARK,'metal',0,16);
  addTube(G,0.016,0.006,0.181,0.035,0x050505,'fur',0,12);
  G.add('root',TOR(0.02,0.0045,6,14,PI),{p:[0,-0.008,0.03],r:[0,PI/2,PI],c:OR,mat:'gloss'});
  G.add('root',BOX(0.008,0.022,0.01),{p:[0,-0.012,0.03],c:DARK,mat:'metal'});
  G.add('root',BOX(0.012,0.02,0.02),{p:[0,0.045,-0.035],r:[-0.4,0,0],c:DARK,mat:'metal'});
  G.add('root',CYLC(0.006,0.006,0.05,8),{p:[0,0.0,0.0],r:[0,0,PI/2],c:DARK,mat:'metal'});
  muzzle(G,[0,0.035,0.19]); return G.finish();
}
function shotgun(){
  const G=new Rig('u_w_shotgun');
  G.add('root',BOX(0.046,0.075,0.21),{p:[0,0.035,0.05],c:BLUED,mat:'metal',fur:0.06});
  addTube(G,0.0115,0.56,0.43,0.062,BLUED); addTube(G,0.012,0.42,0.36,0.03,BLUED);
  G.add('root',BOX(0.054,0.05,0.17),{p:[0,0.03,0.34],c:(u,w)=>Math.abs(Math.sin(w.z*180))>0.8?0x3a2414:wood()(u,w),fur:0.08});
  G.add('root',SPH(6,5),{p:[0,0.075,0.7],s:[0.004,0.004,0.004],c:0xd8c070,mat:'gloss'});
  G.add('root',BOX(0.04,0.07,0.34),{p:[0,0.0,-0.21],r:[-0.12,0,0],c:wood()});
  G.add('root',BOX(0.042,0.085,0.02),{p:[0,-0.02,-0.385],r:[-0.12,0,0],c:DARK});
  G.add('root',BOX(0.034,0.085,0.045),{p:[0,-0.03,-0.035],r:[0.4,0,0],c:wood()});
  G.add('root',TOR(0.024,0.004,6,14,PI),{p:[0,-0.004,0.03],r:[0,PI/2,PI],c:BLUED,mat:'metal'});
  G.add('root',BOX(0.006,0.026,0.008),{p:[0,0.0,0.03],c:DARK,mat:'metal'});
  muzzle(G,[0,0.062,0.72]); return G.finish();
}
function rifle(){
  const G=new Rig('u_w_rifle');
  G.add('root',BOX(0.045,0.055,0.6),{p:[0,0.02,0.15],c:wood(0x4e2e18,0x7a4a26)});
  G.add('root',BOX(0.04,0.11,0.26),{p:[0,-0.015,-0.27],r:[-0.1,0,0],c:wood(0x4e2e18,0x7a4a26)});
  G.add('root',BOX(0.042,0.12,0.018),{p:[0,-0.02,-0.4],r:[-0.1,0,0],c:DARK});
  addTube(G,0.0095,0.66,0.52,0.052,BLUED); addTube(G,0.017,0.17,0.06,0.056,BLUED,'metal',0,14);
  G.add('root',between([0,0.06,0.0],[0.052,0.045,-0.012],0.005,0.005,6),{c:BLUED,mat:'metal'});
  G.add('root',SPH(8,6),{p:[0.056,0.044,-0.013],s:[0.011,0.011,0.011],c:BLUED,mat:'metal'});
  addTube(G,0.015,0.24,0.06,0.112,DARK,'metal',0,16); addTube(G,0.022,0.05,0.2,0.112,DARK,'metal',0,16); addTube(G,0.019,0.04,-0.075,0.112,DARK,'metal',0,16);
  addTube(G,0.019,0.004,0.226,0.112,0x2d5b82,'gloss',0,16); addTube(G,0.016,0.004,-0.096,0.112,0x2d5b82,'gloss',0,16);
  for(const z of [0.0,0.12]) G.add('root',BOX(0.02,0.04,0.02),{p:[0,0.085,z],c:DARK,mat:'metal'});
  G.add('root',BOX(0.032,0.07,0.04),{p:[0,-0.03,-0.07],r:[0.35,0,0],c:wood(0x4e2e18,0x7a4a26)});
  G.add('root',TOR(0.02,0.004,6,14,PI),{p:[0,-0.006,-0.01],r:[0,PI/2,PI],c:BLUED,mat:'metal'});
  muzzle(G,[0,0.052,0.86]); return G.finish();
}
function machineGun(){
  const G=new Rig('u_w_machine_gun'), OD=0x4b5135;
  G.add('root',BOX(0.06,0.1,0.32),{p:[0,0.035,0.07],c:DARK,mat:'metal',fur:0.08});
  const [sg,sr]=ax(0.03,0.4,16);
  G.add('root',sg,{p:[0,0.05,0.43],r:sr,mat:'metal',fur:0.05,c:(u)=>{ const a=Math.atan2(u.z,u.x); return (Math.sin(a*8)>0.55&&Math.sin(u.y*70)>0.4)?0x060606:STEEL; }});
  addTube(G,0.01,0.16,0.7,0.05,DARK); addTube(G,0.017,0.06,0.79,0.05,DARK,'metal',0,10);
  G.add('root',CYLC(0.075,0.075,0.065,22),{p:[0,-0.06,0.08],r:[0,0,PI/2],c:(u)=>Math.hypot(u.x,u.z)>0.06?OD:0x343826,mat:'metal'});
  G.add('root',TOR(0.05,0.008,6,14,PI),{p:[0,0.085,0.1],r:[0,PI/2,0],c:DARK,mat:'metal'});
  G.add('root',BOX(0.048,0.085,0.27),{p:[0,0.015,-0.2],r:[-0.06,0,0],c:OD});
  G.add('root',BOX(0.036,0.085,0.045),{p:[0,-0.05,-0.03],r:[0.35,0,0],c:OD});
  G.add('root',between([0.012,0.01,0.6],[0.016,0.0,0.32],0.004,0.004,5),{c:DARK,mat:'metal'});
  G.add('root',between([-0.012,0.01,0.6],[-0.016,0.0,0.32],0.004,0.004,5),{c:DARK,mat:'metal'});
  G.add('root',BOX(0.01,0.025,0.05),{p:[0,0.095,0.52],c:DARK,mat:'metal'});
  muzzle(G,[0,0.05,0.83]); return G.finish();
}
function flamethrower(){
  const G=new Rig('u_w_flamethrower'), RED=0x9c2419, STL=0x7c8086;
  addTube(G,0.018,0.62,0.31,0.045,STL);
  const [sh,shr]=ax(0.028,0.2,14);
  G.add('root',sh,{p:[0,0.045,0.5],r:shr,mat:'metal',c:(u)=>{ const a=Math.atan2(u.z,u.x); return (Math.sin(a*6)>0.5&&Math.sin(u.y*90)>0.3)?0x111111:0x55595e; }});
  addTube(G,0.03,0.07,0.64,0.045,DARK,'metal',0,14); addTube(G,0.022,0.004,0.676,0.045,0x0a0a0a,'fur',0,12);
  const [cg,cr]=ax(0.05,0.3,18);
  G.add('root',cg,{p:[0,-0.04,0.2],r:cr,mat:'gloss',c:(u)=>{ const z=u.y; if(z>0.05&&z<0.09) return (Math.sin(Math.atan2(u.z,u.x)*10)>0?0xe0b020:0x111111); return RED; }});
  G.add('root',SPH(12,8),{p:[0,-0.04,0.35],s:[0.05,0.05,0.03],c:RED,mat:'gloss'});
  G.add('root',SPH(12,8),{p:[0,-0.04,0.05],s:[0.05,0.05,0.03],c:RED,mat:'gloss'});
  G.add('root',CYLC(0.012,0.012,0.03,10),{p:[0,0.012,0.38],c:DARK,mat:'metal'});
  G.add('root',TOR(0.06,0.008,6,16,PI*0.9),{p:[0,-0.0,0.0],r:[0,PI/2,0.3],c:DARK});
  G.add('root',BOX(0.03,0.09,0.035),{p:[0,-0.03,0.0],r:[0.3,0,0],c:DARK});
  G.add('root',BOX(0.028,0.08,0.03),{p:[0,-0.0,0.47],r:[0.15,0,0],c:DARK});
  G.add('root',BOX(0.012,0.012,0.03),{p:[0,0.012,0.64],c:STL,mat:'metal'});
  G.add('root',SPH(8,6),{p:[0,0.012,0.662],s:[0.007,0.007,0.007],c:0x4aa8ff,mat:'glow',fur:0,ao:0});
  muzzle(G,[0,0.045,0.69]); return G.finish();
}
function iceAxe(){
  const G=new Rig('u_w_ice_axe'), HEAD=0x9aa1a8;
  G.add('root',between([0,-0.32,0],[0,0.4,0],0.016,0.014,10),{c:(u,w)=>w.y<0.02?(Math.sin(w.y*120)>0.6?0x0f0f10:0x222326):0x2f6fa8,mat:'gloss',fur:0.04});
  G.add('root',CONE(0.016,0.06,8),{p:[0,-0.35,0],r:[PI,0,0],c:HEAD,mat:'metal'});
  G.add('root',BOX(0.02,0.05,0.05),{p:[0,0.41,0],c:HEAD,mat:'metal'});
  const pick=[[0,0.415,0.02],[0,0.405,0.09],[0,0.385,0.15],[0,0.35,0.2]];
  for(let i=0;i<pick.length-1;i++) G.add('root',between(pick[i],pick[i+1],0.009-i*0.002,0.008-i*0.002,4),{s:[1,1,1],c:HEAD,mat:'metal'});
  G.add('root',BOX(0.045,0.01,0.07),{p:[0,0.41,-0.05],r:[0.25,0,0],c:HEAD,mat:'metal'});
  G.add('root',TOR(0.03,0.005,5,12),{p:[0,-0.22,0],r:[0,PI/2,0],c:0xd04a2a});
  G.node('muzzle',null,[0,0.35,0.2]); return G.finish();
}

/* =========================================================
   火車：軌距 1.5 m；底部為車輪底（遊戲會往上抬到軌道面）
   ========================================================= */
const FRAME=0x1e2023, RIM=0x8e9194, BUFF=0x7c2a1f;
function wheel(G,x,y,z,rad,th=0.13,face=0x232427){
  G.add('root',CYLC(rad,rad,th,22),{p:[x,y,z],r:[0,0,PI/2],mat:'metal',fur:0.05,ao:0.15,
    c:(u)=>{ const rr=Math.hypot(u.x,u.z)/rad; return rr>0.86?RIM:(rr<0.25?0x3a3b3e:(Math.sin(Math.atan2(u.z,u.x)*8)>0.7&&rr<0.8?0x0d0d0e:face)); }});
}
function frostTop(base,amt=0.5){ return (u,w,n)=>{ const b=col(typeof base==='function'?base(u,w,n):base), k=noise3(w.x*1.8,w.y*1.8,w.z*1.8); return n.y>0.55&&k>1-amt?mix(b,SNOW,smooth(1-amt,1-amt+0.12,k)):b; }; }
function chassis(G,len){
  G.add('root',BOX(2.5,0.32,len),{p:[0,1.06,0],c:FRAME,mat:'metal'});
  for(const s of [-1,1]) G.add('root',BOX(0.1,0.42,len),{p:[s*1.32,1.02,0],c:0x2a2d31,mat:'metal'});
  for(const s of [-1,1]){
    G.add('root',BOX(2.9,0.36,0.16),{p:[0,1.08,s*len/2],c:BUFF});
    for(const x of [-0.95,0.95]){ G.add('root',CYLC(0.09,0.09,0.32,10),{p:[x,1.08,s*(len/2+0.22)],r:[PI/2,0,0],c:DARK,mat:'metal'}); G.add('root',CYLC(0.2,0.2,0.05,14),{p:[x,1.08,s*(len/2+0.38)],r:[PI/2,0,0],c:0x444649,mat:'metal'}); }
    G.add('root',BOX(0.16,0.14,0.4),{p:[0,1.0,s*(len/2+0.22)],c:DARK,mat:'metal'});
  }
  for(const bz of [-(len/2-2.1),len/2-2.1]){
    G.add('root',BOX(2.1,0.3,2.7),{p:[0,0.64,bz],c:FRAME,mat:'metal'});
    for(const s of [-1,1]) G.add('root',BOX(0.12,0.42,2.5),{p:[s*1.0,0.55,bz],c:0x2a2c2f,mat:'metal'});
    for(const dz of [-0.78,0.78]){ for(const s of [-1,1]) wheel(G,s*0.78,0.46,bz+dz,0.46); G.add('root',CYLC(0.06,0.06,1.7,8),{p:[0,0.46,bz+dz],r:[0,0,PI/2],c:DARK,mat:'metal'}); }
    for(const s of [-1,1]) G.add('root',CYLC(0.08,0.08,0.3,8,4),{p:[s*1.0,0.86,bz],c:0x6a6d70,mat:'metal'});
  }
}
function arcRoof(G,len,top,half,R,color,extra=0.15){
  const a=Math.asin(half/R), g=new T.CylinderGeometry(R,R,len+extra*2,28,1,true,-a,2*a);
  G.add('root',g,{p:[0,top-R,0],r:[-PI/2,0,0],c:frostTop(color,0.6),fur:0.1,ao:0.1});
  G.add('root',BOX(half*2+0.06,0.1,len+extra*2),{p:[0,top-R*(1-Math.cos(a))-0.02,0],c:color,mat:'metal'});
}
function windows(G,zs,y,w,h,c,x=1.52,both=true){ for(const z of zs) for(const s of (both?[-1,1]:[1])) G.add('root',BOX(0.04,h,w),{p:[s*x,y,z],mat:'glow',fur:0.05,ao:0,c:(u)=>mix(c,0x6b3a10,smooth(-0.1,-0.6,u.y)*0.4)}); }
function ladder(G,x,z,y0,y1){ for(const dx of [-0.2,0.2]) G.add('root',between([x+dx,y0,z],[x+dx,y1,z],0.025,0.025,5),{c:0x2b2d30,mat:'metal'}); for(let y=y0+0.3;y<y1;y+=0.35) G.add('root',between([x-0.2,y,z],[x+0.2,y,z],0.018,0.018,5),{c:0x2b2d30,mat:'metal'}); }

const CL=10.8, BY=1.22; // 車廂長、車身底高
function carBody(G,color,h=2.9){ G.add('root',BOX(3.0,h,CL-0.4),{p:[0,BY+h/2,0],c:color,mat:'metal',fur:0.08}); return BY+h; }
function car(type){
  const G=new Rig('u_car_'+type); chassis(G,CL);
  const zsW=n=>Array.from({length:n},(_,i)=>-(CL-2)/2+i*((CL-2)/(n-1)));
  if(type==='cargo'){
    const RUST=0x7a3424, top=carBody(G,(u,w)=>{ const rib=((w.z/0.55)%1+1)%1<0.12; return mix(rib?0x5a2418:RUST,0x8c4a2e,noise3(w.x*2,w.y*2,w.z*0.7)*0.6); });
    for(const s of [-1,1]){ G.add('root',BOX(0.07,2.4,2.6),{p:[s*1.53,BY+1.35,0],c:(u,w)=>Math.abs(w.z)>1.2||((w.z/0.45)%1+1)%1<0.1?0x5d2618:0x8a3c26,mat:'metal'});
      G.add('root',BOX(0.08,0.08,3.0),{p:[s*1.56,BY+2.62,0.2],c:0x2a2c2f,mat:'metal'}); G.add('root',between([s*1.6,BY+1.1,1.0],[s*1.6,BY+1.6,1.0],0.025,0.025,5),{c:0xb8b8b8,mat:'metal'}); }
    arcRoof(G,CL-0.4,top+0.32,1.55,3.4,0x4c2a20); ladder(G,1.0,CL/2-0.15,BY+0.1,top);
  }
  if(type==='animal'){
    G.add('root',BOX(2.8,2.6,CL-0.6),{p:[0,BY+1.3,0],c:0x16120e});
    for(const s of [-1,1]){ for(let i=0;i<8;i++) G.add('root',BOX(0.07,0.2,CL-0.4),{p:[s*1.5,BY+0.25+i*0.33,0],c:wood(0x5e4128,0x8a6640),fur:0.15});
      for(const z of zsW(7)) G.add('root',BOX(0.12,2.75,0.14),{p:[s*1.55,BY+1.37,z],c:0x3b2a1c}); }
    for(const z of [-CL/2+0.2,CL/2-0.2]) G.add('root',BOX(3.0,2.7,0.1),{p:[0,BY+1.35,z],c:wood(0x5e4128,0x8a6640)});
    arcRoof(G,CL-0.4,BY+3.15,1.55,3.4,0x3c3228);
    for(let i=0;i<5;i++) G.add('root',SPH(8,6),{p:[(i%2?0.6:-0.6),BY+0.45,-3.5+i*1.7],s:[0.55,0.35,0.5],jit:0.08,jf:5,seed:i,c:0xc9a45a,fur:0.3});
  }
  if(type==='tank'){
    carBody(G,0x3d4a52,1.0);
    for(const s of [-1,1]){ G.add('root',BOX(0.03,1.75,CL-0.5),{p:[s*1.5,BY+1.9,0],mat:'glass',c:0xbfe7ef,fur:0,ao:0});
      for(const z of zsW(6)) G.add('root',BOX(0.09,1.8,0.09),{p:[s*1.52,BY+1.9,z],c:0x2a3136,mat:'metal'}); }
    for(const s of [-1,1]){ G.add('root',BOX(1.66,0.03,CL-0.5),{p:[s*0.75,BY+3.15,0],r:[0,0,s*-0.33],mat:'glass',c:0xc8ecf2,fur:0,ao:0}); G.add('root',BOX(0.08,0.08,CL-0.4),{p:[s*1.52,BY+2.82,0],c:0x2a3136,mat:'metal'}); }
    G.add('root',BOX(0.1,0.1,CL-0.4),{p:[0,BY+3.44,0],c:0x2a3136,mat:'metal'});
    G.add('root',BOX(1.4,1.0,3.6),{p:[0,BY+1.5,-2.2],mat:'gloss',c:(u)=>u.y>0.35?0x3f8db0:0x1f5d7a});
    for(let i=0;i<9;i++){ const z=0.8+(i%3)*1.4, x=(Math.floor(i/3)-1)*0.85; G.add('root',BOX(0.6,0.35,0.6),{p:[x,BY+1.18,z],c:0x5a3d28}); G.add('root',SPH(8,6),{p:[x,BY+1.65,z],s:[0.38,0.45,0.38],jit:0.1,jf:6,seed:i,c:(u,w)=>mix(0x2f6b2a,0x6fa040,noise3(w.x*4,w.y*4,w.z*4)),fur:0.3}); }
    G.add('root',SPH(8,6),{p:[0,BY+2.8,0],s:[0.12,0.12,0.12],c:0xfff0c8,mat:'glow',fur:0,ao:0});
  }
  if(type==='turret'){
    const OL=0x4d5340; G.add('root',BOX(3.0,1.0,CL-0.4),{p:[0,BY+0.5,0],c:OL,mat:'metal'});
    for(let i=0;i<14;i++){ const s=i<7?-1:1, z=-4.2+(i%7)*1.4; G.add('root',SPH(8,6),{p:[s*1.2,BY+1.2,z],s:[0.32,0.2,0.62],jit:0.03,jf:6,seed:i,c:0xa8946a,fur:0.25}); }
    G.add('root',BOX(2.3,2.9,2.6),{p:[0,BY+1.0+1.45,0],c:frostTop(OL,0.6),mat:'metal'});
    for(const s of [-1,1]) for(const z of [-0.6,0.6]) G.add('root',BOX(0.05,0.12,0.5),{p:[s*1.16,BY+3.2,z],c:0x0a0a0a});
    G.add('root',CYLC(1.05,1.15,0.18,20),{p:[0,BY+3.95,0],c:0x2e3229,mat:'metal'});
    ladder(G,0,1.32,BY+1.0,BY+3.9);
    for(const z of [-3.8,3.8]) G.add('root',BOX(1.0,0.6,1.0),{p:[0,BY+1.3,z],c:0x3d4232,mat:'metal'});
  }
  if(type==='armor'){
    const AR=0x4f5651, top=carBody(G,frostTop(AR,0.5),2.6);
    for(const s of [-1,1]){ G.add('root',BOX(0.12,0.9,CL-0.3),{p:[s*1.35,top+0.3,0],r:[0,0,s*0.45],c:frostTop(0x464d48,0.55),mat:'metal'});
      for(const y of [BY+0.15,BY+1.3,BY+2.45]) for(let z=-4.9;z<=4.9;z+=0.35) G.add('root',SPH(5,4),{p:[s*1.51,y,z],s:[0.035,0.035,0.035],c:0x2d3230,mat:'metal'});
      for(const z of [-3,-1,1,3]) G.add('root',BOX(0.04,0.1,0.6),{p:[s*1.52,BY+1.8,z],c:0x070707}); }
    G.add('root',BOX(1.8,0.14,CL-0.4),{p:[0,top+0.68,0],c:frostTop(0x464d48,0.6),mat:'metal'});
  }
  if(type==='kitchen'||type==='bunk'||type==='lab'){
    const P={kitchen:[0x6e2b2b,0xd8c9a2,0xffc373],bunk:[0x2b3d5a,0xc9a65a,0xffcf86],lab:[0xb9c1c5,0xe0702a,0xc4ecff]}[type];
    const top=carBody(G,(u,w)=>{ const y=w.y-BY; if(y>1.05&&y<1.2) return P[1]; if(y<0.25) return mix(P[0],0x111111,0.35); return P[0]; });
    const n=type==='bunk'?9:type==='lab'?5:6, zs=zsW(n);
    windows(G,zs.map(z=>z),BY+1.85,type==='bunk'?0.6:0.85,0.75,P[2]);
    if(type==='bunk') for(const z of zs) for(const s of [-1,1]) if(hash(z,s,3)>0.6) G.add('root',BOX(0.045,0.74,0.6),{p:[s*1.525,BY+1.85,z],c:0x3a2c4a});
    for(const s of [-1,1]) for(const z of [-CL/2+0.5,CL/2-0.5]) G.add('root',BOX(0.05,2.2,0.7),{p:[s*1.53,BY+1.4,z],c:mix(P[0],0x000000,0.3)});
    arcRoof(G,CL-0.4,top+0.36,1.55,3.4,type==='lab'?0x8d969b:0x2c2a2a);
    if(type==='kitchen'){ G.add('root',CYLC(0.12,0.12,1.0,10),{p:[0.6,top+0.8,2.4],c:0x222222,mat:'metal'}); G.add('root',CYLC(0.26,0.13,0.14,10),{p:[0.6,top+1.36,2.4],c:0x222222,mat:'metal'});
      for(const z of [-2,0]) G.add('root',BOX(0.5,0.25,0.7),{p:[0,top+0.42,z],c:0x55504a,mat:'metal'}); }
    if(type==='bunk') for(const z of [-3,0,3]) G.add('root',BOX(0.45,0.2,0.45),{p:[0,top+0.42,z],c:0x3a3a3a,mat:'metal'});
    if(type==='lab'){ G.add('root',between([-0.6,top+0.3,-2.5],[-0.6,top+1.5,-2.5],0.05,0.05,6),{c:0xb0b0b0,mat:'metal'});
      G.add('root',new T.SphereGeometry(1,18,8,0,PI*2,0,0.95),{p:[-0.6,top+1.55,-2.5],r:[0.7,0.4,0],s:[0.65,0.25,0.65],c:0xe4e6e8,mat:'gloss'});
      G.add('root',between([0.7,top+0.3,1.5],[0.7,top+2.0,1.5],0.02,0.015,5),{c:0x999999,mat:'metal'});
      G.add('root',SPH(6,5),{p:[0.7,top+2.02,1.5],s:[0.05,0.05,0.05],c:0xff5040,mat:'glow',fur:0,ao:0});
      G.add('root',BOX(1.2,0.5,1.6),{p:[0.2,top+0.55,3.2],c:0x6f777c,mat:'metal'}); }
  }
  return G.finish();
}
function loco(){
  const G=new Rig('u_train_loco'), GRN=0x22403a, BRASS=0xb28c4b, RED=0x8a2a1e;
  G.add('root',BOX(2.4,0.42,10.6),{p:[0,1.1,0],c:FRAME,mat:'metal'});
  for(const s of [-1,1]){
    for(const z of [-1.55,0.15,1.85]) wheel(G,s*0.8,0.78,z,0.78,0.15,0x1a1b1d);
    for(const z of [3.6,4.5]) wheel(G,s*0.8,0.42,z,0.42);
    wheel(G,s*0.8,0.5,-3.7,0.5);
    G.add('root',BOX(0.07,0.13,3.7),{p:[s*0.98,0.82,0.15],c:RED,mat:'metal'});
    G.add('root',between([s*1.0,0.95,0.6],[s*1.05,1.15,2.9],0.05,0.05,6),{c:0x9a9da0,mat:'metal'});
    G.add('root',CYLC(0.33,0.33,1.05,16),{p:[s*1.05,1.16,3.15],r:[PI/2,0,0],c:frostTop(GRN,0.5),mat:'metal'});
    G.add('root',BOX(0.55,0.06,6.2),{p:[s*1.25,1.5,1.4],c:0x2b2d30,mat:'metal'});
    G.add('root',between([s*0.98,2.9,-1.2],[s*0.98,2.9,4.0],0.025,0.025,6),{c:BRASS,mat:'metal'});
    G.add('root',between([s*0.7,1.75,-1.3],[s*0.7,1.75,3.8],0.045,0.045,6),{c:0x3a3c3f,mat:'metal'});
  }
  G.add('root',CYLC(0.96,0.96,5.4,26),{p:[0,2.45,1.35],r:[PI/2,0,0],c:frostTop(GRN,0.55),mat:'metal',fur:0.08});
  for(const z of [-0.8,0.6,2.0,3.4]) G.add('root',CYLC(0.985,0.985,0.09,26),{p:[0,2.45,z],r:[PI/2,0,0],c:BRASS,mat:'metal'});
  G.add('root',CYLC(0.99,0.99,0.95,26),{p:[0,2.45,4.5],r:[PI/2,0,0],c:frostTop(0x1a1b1d,0.5),mat:'metal'});
  G.add('root',CYLC(0.86,0.86,0.07,26),{p:[0,2.45,5.0],r:[PI/2,0,0],c:(u)=>Math.hypot(u.x,u.z)<0.12?0x8a8d90:0x202124,mat:'metal'});
  for(const y of [2.1,2.8]) G.add('root',BOX(0.9,0.07,0.04),{p:[0.25,y,5.05],c:0x7a7d80,mat:'metal'});
  G.add('root',CYLC(0.3,0.36,1.15,16),{p:[0,3.85,4.4],c:frostTop(0x151618,0.5),mat:'metal'}); G.add('root',CYLC(0.44,0.3,0.28,16),{p:[0,4.52,4.4],c:0x151618,mat:'metal'});
  G.add('root',SPH(16,10),{p:[0,3.32,2.1],s:[0.42,0.45,0.55],c:BRASS,mat:'metal'}); G.add('root',SPH(14,10),{p:[0,3.3,0.4],s:[0.36,0.36,0.42],c:frostTop(GRN,0.6),mat:'metal'});
  G.add('root',CYLC(0.07,0.09,0.35,8),{p:[0,3.55,-0.7],c:BRASS,mat:'metal'});
  G.add('root',BOX(0.48,0.44,0.38),{p:[0,3.62,4.95],c:0x1a1b1d,mat:'metal'});
  G.add('root',CYLC(0.17,0.17,0.04,16),{p:[0,3.62,5.15],r:[PI/2,0,0],c:0xfff3cc,mat:'glow',fur:0,ao:0});
  G.add('root',BOX(2.9,0.42,0.22),{p:[0,1.15,5.3],c:RED});
  for(const x of [-0.95,0.95]) G.add('root',CYLC(0.18,0.18,0.06,14),{p:[x,1.15,5.45],r:[PI/2,0,0],c:0x444649,mat:'metal'});
  for(const s of [-1,1]) G.add('root',BOX(0.12,1.3,2.1),{p:[s*0.72,0.7,6.0],r:[-0.35,-s*0.8,0],mat:'metal',
    c:(u,w,n)=>{ const base=w.y<0.25?0x8c8f92:RED; return n.y>0.3&&noise3(w.x*3,w.y*3,w.z*3)>0.45?mix(base,SNOW,0.85):base; }});
  // 駕駛室
  G.add('root',BOX(3.0,2.75,3.1),{p:[0,2.72,-2.9],c:(u,w)=>w.y<1.6?mix(GRN,0x0d0d0d,0.3):GRN,mat:'metal'});
  windows(G,[-2.4,-3.5],3.35,0.75,0.6,0xffb35a,1.52);
  for(const x of [-0.75,0.75]) G.add('root',BOX(0.7,0.55,0.04),{p:[x,3.4,-1.33],mat:'glow',c:0xffb35a,fur:0,ao:0});
  G.add('root',BOX(0.9,2.0,0.04),{p:[1.52,2.4,-2.95],r:[0,PI/2,0],c:0x101010});
  arcRoof({add:(id,g,o)=>{ o.p[2]=-2.9; G.add(id,g,o); }},3.5,4.45,1.65,3.0,0x1a1b1d,0);
  // 煤水櫃
  G.add('root',BOX(2.8,1.5,1.5),{p:[0,1.98,-5.1],c:frostTop(GRN,0.4),mat:'metal'});
  for(let i=0;i<10;i++) G.add('root',SPH(7,5),{p:[-0.9+(i%4)*0.6,2.8,-5.5+Math.floor(i/4)*0.45],s:[0.35,0.22,0.3],jit:0.06,jf:8,seed:i,c:(u,w,n)=>n.y>0.6&&hash(i,1,2)>0.5?0xdfe6ea:0x0e0e10,mat:'gloss',fur:0.3});
  G.add('root',BOX(2.9,0.36,0.16),{p:[0,1.08,-5.9],c:BUFF});
  for(const x of [-0.95,0.95]) G.add('root',CYLC(0.09,0.09,0.3,10),{p:[x,1.08,-6.1],r:[PI/2,0,0],c:DARK,mat:'metal'});
  return G.finish();
}

const W={};
const def=(file,build,meta)=>W[file]={build,...(meta||{})};
def('u_tree_spruce_snow',()=>spruce('u_tree_spruce_snow',{h:7.5,R:1.8,seed:11}),{group:'tree',name:'積雪雲杉'});
def('u_tree_spruce_snow_small',()=>spruce('u_tree_spruce_snow_small',{h:4.2,R:1.5,seed:23,tiers:6}),{group:'tree',name:'積雪雲杉（矮）'});
def('u_tree_spruce',()=>spruce('u_tree_spruce',{h:7,R:1.7,seed:31,snow:false}),{group:'tree',name:'雲杉'});
def('u_tree_birch_snow',()=>birch('u_tree_birch_snow',{h:8,seed:41}),{group:'tree',name:'積雪白樺'});
def('u_tree_birch',()=>birch('u_tree_birch',{h:7.5,seed:43,snow:false,leaves:true}),{group:'tree',name:'白樺'});
def('u_tree_dead_snow',()=>deadTree('u_tree_dead_snow',{h:5.5,seed:51}),{group:'tree',name:'積雪枯樹'});
def('u_tree_broadleaf',()=>broadleaf('u_tree_broadleaf',{h:6.5,seed:61}),{group:'tree',name:'闊葉樹'});
def('u_tree_broadleaf_snow',()=>broadleaf('u_tree_broadleaf_snow',{h:6,seed:67,snow:true}),{group:'tree',name:'積雪闊葉樹'});
def('u_w_flare_gun',flareGun,{group:'weapon',name:'信號槍'});
def('u_w_shotgun',shotgun,{group:'weapon',name:'獵槍'});
def('u_w_rifle',rifle,{group:'weapon',name:'步槍'});
def('u_w_machine_gun',machineGun,{group:'weapon',name:'機槍'});
def('u_w_flamethrower',flamethrower,{group:'weapon',name:'火焰噴射器'});
def('u_w_ice_axe',iceAxe,{group:'weapon',name:'冰斧'});
def('u_train_loco',loco,{group:'train',name:'蒸汽火車頭'});
for(const [t,n] of [['cargo','貨運車廂'],['animal','動物車廂'],['tank','水槽溫室車廂'],['turret','砲塔車廂'],['armor','裝甲車廂'],['kitchen','廚房車廂'],['lab','研究車廂'],['bunk','宿舍車廂']])
  def('u_car_'+t,()=>car(t),{group:'train',name:n});
window.UTOPIA_WORLD=W;
})();
