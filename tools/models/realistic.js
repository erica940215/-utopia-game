/* 烏托邦・寫實動物：SDF 連續皮膚（surface nets）＋骨架蒙皮＋IK 動作
   毛由遊戲在載入時長出來（src/assets.js 的 growFur），模型只存毛的資料：
   uv.x = 毛長(m)；uv2 = 毛的倒伏方向 (y,z)。材質名稱 furskin 代表要長毛 */
(function(){
const T=THREE, {noise3,col,mix,smooth}=UTOPIA_LIB;
/* ---------- SDF ---------- */
const cap=(a,b,ra,rb,bone,k)=>({bone,k,f(x,y,z){ const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],px=x-a[0],py=y-a[1],pz=z-a[2];
  const t=Math.max(0,Math.min(1,(px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz))); return Math.hypot(px-bx*t,py-by*t,pz-bz*t)-(ra+(rb-ra)*t); }});
const ell=(c,r,bone,rot,k)=>{ const m=rot?new T.Matrix4().makeRotationFromEuler(new T.Euler(...rot)).transpose().elements:null;
  return {bone,k,f(x,y,z){ let a=x-c[0],b=y-c[1],d=z-c[2]; if(m){ const A=m[0]*a+m[4]*b+m[8]*d,B=m[1]*a+m[5]*b+m[9]*d,D=m[2]*a+m[6]*b+m[10]*d; a=A;b=B;d=D; }
    const k0=Math.hypot(a/r[0],b/r[1],d/r[2]), k1=Math.hypot(a/r[0]**2,b/r[1]**2,d/r[2]**2); return k1<1e-9?-Math.min(...r):k0*(k0-1)/k1; }}; };
const sminK=(a,b,k)=>{ const h=Math.max(k-Math.abs(a-b),0)/k; return Math.min(a,b)-h*h*k*0.25; };
function field(prims,cuts,K){ return (x,y,z)=>{ let d=9; for(const p of prims) d=sminK(d,p.f(x,y,z),p.k||K); for(const c of cuts||[]) d=-sminK(-d,c.f(x,y,z),0.003); return d; }; }
/* surface nets：把 SDF 變成平滑四邊形網格 */
function mesh(F,lo,hi,v){
  const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/v)+1), [X,Y,Z]=n, g=new Float32Array(X*Y*Z), id=(i,j,k)=>i+X*(j+Y*k);
  for(let k=0;k<Z;k++)for(let j=0;j<Y;j++)for(let i=0;i<X;i++) g[id(i,j,k)]=F(lo[0]+i*v,lo[1]+j*v,lo[2]+k*v);
  const at=new Int32Array(X*Y*Z).fill(-1), pos=[], idx=[];
  for(let k=0;k<Z-1;k++)for(let j=0;j<Y-1;j++)for(let i=0;i<X-1;i++){
    let c=0,sx=0,sy=0,sz=0;
    const e=(a,b,cc,d,ee,f)=>{ const p=g[id(i+a,j+b,k+cc)],q=g[id(i+d,j+ee,k+f)]; if((p<0)!==(q<0)){ const t=p/(p-q); sx+=a+(d-a)*t; sy+=b+(ee-b)*t; sz+=cc+(f-cc)*t; c++; } };
    for(let a=0;a<2;a++)for(let b=0;b<2;b++){ e(0,a,b,1,a,b); e(a,0,b,a,1,b); e(a,b,0,a,b,1); }
    if(c){ at[id(i,j,k)]=pos.length/3; pos.push(lo[0]+(i+sx/c)*v,lo[1]+(j+sy/c)*v,lo[2]+(k+sz/c)*v); }
  }
  const quad=(a,b,c,d,fl)=>{ if(a<0||b<0||c<0||d<0) return; fl?idx.push(a,c,b,a,d,c):idx.push(a,b,c,a,c,d); };
  for(let k=1;k<Z-1;k++)for(let j=1;j<Y-1;j++)for(let i=1;i<X-1;i++){ const s=g[id(i,j,k)]<0;
    if(s!==(g[id(i+1,j,k)]<0)) quad(at[id(i,j-1,k-1)],at[id(i,j,k-1)],at[id(i,j,k)],at[id(i,j-1,k)],!s);
    if(s!==(g[id(i,j+1,k)]<0)) quad(at[id(i-1,j,k-1)],at[id(i-1,j,k)],at[id(i,j,k)],at[id(i,j,k-1)],!s);
    if(s!==(g[id(i,j,k+1)]<0)) quad(at[id(i-1,j-1,k)],at[id(i,j-1,k)],at[id(i,j,k)],at[id(i-1,j,k)],!s); }
  return {pos,idx};
}
/* ---------- 組裝 ---------- */
function Beast(name){ this.name=name; this.root=new T.Group(); this.root.name=name; this.bones=[]; this.b={}; this.w={}; this.clips=[];
  this.out={pos:[],nor:[],col:[],uv:[],uv2:[],si:[],sw:[],idx:[]}; }
Beast.prototype.bone=function(id,parent,p){ const o=new T.Bone(); o.name=this.name+'_'+id; const q=parent?this.w[parent]:[0,0,0];
  o.position.set(p[0]-q[0],p[1]-q[1],p[2]-q[2]); (parent?this.b[parent]:this.root).add(o); this.b[id]=o; this.w[id]=p; o.userData.i=this.bones.length; this.bones.push(o); };
Beast.prototype.push=function(p,n,c,fur,comb,ws){ const o=this.out; o.pos.push(...p); o.nor.push(...n); o.col.push(c.r,c.g,c.b); o.uv.push(fur,0); o.uv2.push(...comb);
  ws=ws.sort((a,b)=>b[1]-a[1]).slice(0,4); const s=ws.reduce((a,b)=>a+b[1],0); for(let i=0;i<4;i++){ o.si.push(ws[i]?this.b[ws[i][0]].userData.i:0); o.sw.push(ws[i]?ws[i][1]/s:0); } return o.pos.length/3-1; };
/* 一塊 SDF 皮膚：skin(p,n,bone) 回傳 {c,fur,comb} */
Beast.prototype.skin=function(prims,cuts,lo,hi,v,K,skin,soft=0.011){
  const F=field(prims,cuts,K), m=mesh(F,lo,hi,v), base=this.out.pos.length/3, e=v*0.6;
  for(let i=0;i<m.pos.length;i+=3){ const x=m.pos[i],y=m.pos[i+1],z=m.pos[i+2];
    const g=new T.Vector3(F(x+e,y,z)-F(x-e,y,z),F(x,y+e,z)-F(x,y-e,z),F(x,y,z+e)-F(x,y,z-e)).normalize();
    const w={}; let best=9,bb; for(const p of prims){ const d=p.f(x,y,z); if(d<best){best=d;bb=p.bone;} w[p.bone]=Math.min(w[p.bone]===undefined?9:w[p.bone],d); }
    const s=skin({x,y,z},g,bb); this.push([x,y,z],[g.x,g.y,g.z],s.c,s.fur,s.comb||[-0.45,-0.9],Object.entries(w).map(([k,d])=>[k,Math.exp(-(d-best)/soft)])); }
  for(const i of m.idx) this.out.idx.push(base+i);
};
Beast.prototype.finish=function(){
  const o=this.out,g=new T.BufferGeometry(),A=(a,n)=>new T.BufferAttribute(new Float32Array(a),n);
  g.setAttribute('position',A(o.pos,3)); g.setAttribute('normal',A(o.nor,3)); g.setAttribute('color',A(o.col,3)); g.setAttribute('uv',A(o.uv,2)); g.setAttribute('uv2',A(o.uv2,2));
  g.setAttribute('skinIndex',new T.BufferAttribute(new Uint16Array(o.si),4)); g.setAttribute('skinWeight',A(o.sw,4)); g.setIndex(new T.BufferAttribute(new Uint16Array(o.idx),1));
  const m=new T.SkinnedMesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:0.8,metalness:0,skinning:true,name:'furskin'})); m.name=this.name+'_skin';
  this.root.add(m); this.root.updateMatrixWorld(true); m.bind(new T.Skeleton(this.bones)); return this;
};
/* fn(a,ph) → {骨頭:{r,p}}，都是相對於原姿勢 */
Beast.prototype.clip=function(name,dur,n,fn){
  const t=[],D={}; for(let i=0;i<=n;i++){ t.push(i/n*dur); const f=fn(i/n*Math.PI*2,i/n); for(const id in this.b){ const v=f[id]||{}, d=D[id]=D[id]||{q:[],p:[],mv:0}; const q=new T.Quaternion().setFromEuler(new T.Euler(...(v.r||[0,0,0]),'ZYX')); d.q.push(q.x,q.y,q.z,q.w);
    const r=this.b[id].position, p=v.p||[0,0,0]; if(v.p) d.mv=1; d.p.push(r.x+p[0],r.y+p[1],r.z+p[2]); } }
  const tr=[]; for(const id in D){ for(let i=4;i<D[id].q.length;i+=4){ const q=D[id].q; if(q[i]*q[i-4]+q[i+1]*q[i-3]+q[i+2]*q[i-2]+q[i+3]*q[i-1]<0) for(let k=0;k<4;k++) q[i+k]*=-1; }
    tr.push(new T.QuaternionKeyframeTrack(this.name+'_'+id+'.quaternion',t,D[id].q)); if(id==='body') tr.push(new T.VectorKeyframeTrack(this.name+'_'+id+'.position',t,D[id].p)); }
  this.clips.push(new T.AnimationClip(name,dur,tr));
};
/* ---------- YZ 平面的姿勢求解（含兩節 IK，腳會踩在地上） ---------- */
const rot=(v,a)=>[v[0]*Math.cos(a)-v[1]*Math.sin(a),v[0]*Math.sin(a)+v[1]*Math.cos(a)];
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
Beast.prototype.pose=function(o){
  const W=this.w, yz=(a,b)=>[W[b][1]-W[a][1],W[b][2]-W[a][2]], f={}, P={},A={};
  const body=o.body||{}; P.body=[W.body[1]+(body.y||0),W.body[2]+(body.z||0)]; A.body=body.r||0; f.body={r:[A.body,body.yaw||0,body.roll||0],p:[0,body.y||0,body.z||0]};
  let par='body'; for(const id of ['spine','chest','neck','head']){ const v=o[id]||[0,0,0]; const d=rot(yz(par,id),A[par]); P[id]=[P[par][0]+d[0],P[par][1]+d[1]]; A[id]=A[par]+v[0]; f[id]={r:v}; par=id; }
  for(const L of ['BL','BR','FL','FR']){ const l=o[L], hind=L[0]==='B', pr=hind?'body':'chest', u='up'+L,k='lo'+L,e='end'+L;
    const h=rot(yz(pr,u),A[pr]), H=[P[pr][0]+h[0],P[pr][1]+h[1]], v0=yz(u,k), v1=yz(k,e), a=Math.hypot(...v0), b=Math.hypot(...v1);
    let d=[l.t[0]-H[0],l.t[1]-H[1]], len=Math.max(Math.abs(a-b)+0.004,Math.min(a+b-0.002,Math.hypot(...d))); const pd=Math.atan2(...d);
    const pk=pd+(hind?1:-1)*Math.acos((a*a+len*len-b*b)/(2*a*len)), K=[a*Math.sin(pk),a*Math.cos(pk)], E=[len*Math.sin(pd),len*Math.cos(pd)], ps=Math.atan2(E[0]-K[0],E[1]-K[1]);
    const wu=Math.atan2(...v0)-pk, wl=Math.atan2(...v1)-ps, sp=(l.splay||0)*(L[1]==='L'?1:-1);
    f[u]={r:[wrap(wu-A[pr]),0,sp]}; f[k]={r:[wrap(wl-wu),0,0]}; f[e]={r:[wrap((l.foot||0)-wl),0,-sp*(l.flat===undefined?1:l.flat)]}; }
  let pa=A.body; this.tail.forEach((e0,i)=>{ const w=o.tail(i)-e0; f['tail'+i]={r:[wrap(w-pa),(o.tailYaw?o.tailYaw(i):0),0]}; pa=w; });
  return f;
};

/* =========================================================
   環尾狐猴
   ========================================================= */
function lemur(){
  const R=new Beast('u_r_ring_tailed_lemur'), S=[['L',1],['R',-1]];
  R.bone('body',null,[0,0.262,-0.13]); R.bone('spine','body',[0,0.262,-0.05]); R.bone('chest','spine',[0,0.257,0.05]); R.bone('neck','chest',[0,0.262,0.135]); R.bone('head','neck',[0,0.312,0.196]);
  for(const [q,s] of S){
    R.bone('upB'+q,'body',[s*0.034,0.245,-0.14]); R.bone('loB'+q,'upB'+q,[s*0.056,0.158,-0.07]); R.bone('endB'+q,'loB'+q,[s*0.054,0.03,-0.165]);
    R.bone('upF'+q,'chest',[s*0.032,0.238,0.115]); R.bone('loF'+q,'upF'+q,[s*0.045,0.142,0.082]); R.bone('endF'+q,'loF'+q,[s*0.042,0.028,0.115]);
  }
  // 尾巴：10 節，仰角逐節變化成 S 形
  const N=10, SEG=0.057, elev=i=>0.55+1.0*smooth(0,5,i)-0.75*smooth(6,10,i); R.tail=[]; const TP=[[0,0.285,-0.185]];
  for(let i=0;i<N;i++){ const e=elev(i), p=TP[i]; R.tail.push(e); R.bone('tail'+i,i?'tail'+(i-1):'body',p); TP.push([0,p[1]+Math.sin(e)*SEG,p[2]-Math.cos(e)*SEG]); }

  const BACK=0x9c8b7e, GREY=0xaea69e, WHITE=0xfffdf6, SKIN=0x2b2829, CROWN=0x5c5856, BLACK=0x141315;
  /* 身體與四肢 */
  const B=[ell([0,0.262,-0.135],[0.039,0.047,0.062],'body'),cap([0,0.254,-0.1],[0,0.25,-0.01],0.044,0.046,'spine'),cap([0,0.25,0.02],[0,0.246,0.115],0.047,0.04,'chest'),cap([0,0.256,0.13],[0,0.303,0.19],0.032,0.026,'neck'),cap([0,0.272,-0.17],[0,0.29,-0.2],0.024,0.014,'body')];
  for(const [q,s] of S) B.push(cap([s*0.03,0.238,-0.137],[s*0.056,0.158,-0.07],0.036,0.0175,'upB'+q),cap([s*0.056,0.158,-0.07],[s*0.055,0.105,-0.112],0.0165,0.0145,'loB'+q),cap([s*0.055,0.105,-0.112],[s*0.054,0.034,-0.163],0.0145,0.0085,'loB'+q),
    cap([s*0.03,0.236,0.112],[s*0.045,0.142,0.082],0.024,0.0135,'upF'+q),cap([s*0.045,0.142,0.082],[s*0.042,0.03,0.114],0.0135,0.0078,'loF'+q));
  R.skin(B,null,[-0.1,0.02,-0.23],[0.1,0.345,0.235],0.0072,0.016,(p,n,b)=>{
    const limb=b[0]==='u'||b[0]==='l', up=smooth(-0.55,0.15,n.y+0.25*noise3(p.x*40,p.y*40,p.z*40)-0.12);
    if(!limb){ const top=mix(BACK,CROWN,b==='neck'?0.55*smooth(0,0.6,n.y):0); return {c:mix(WHITE,mix(top,GREY,smooth(0.02,0.16,p.z)*0.5),up),fur:0.02-0.006*(1-up)}; }
    const low=smooth(0.2,0.05,p.y), inner=smooth(0.3,0.9,-n.x*Math.sign(p.x)); return {c:mix(mix(GREY,WHITE,inner*0.8),0xb9b4ad,low*0.5),fur:0.016-0.0125*low,comb:[-0.9,-0.4]}; });
  /* 腳與手：有獨立的指頭 */
  const hand=()=>({c:mix(SKIN,0x3a3536,0.3),fur:0}), DIG=[[-0.0125,0.88],[-0.0042,1],[0.0042,1.02],[0.0125,0.86]];
  for(const [q,s] of S){
    let x=s*0.054; const f=[cap([s*0.054,0.05,-0.152],[x,0.012,-0.168],0.0085,0.0085,'endB'+q),cap([x,0.0125,-0.165],[x,0.0115,-0.108],0.0088,0.0098,'endB'+q),ell([x,0.0105,-0.104],[0.0155,0.0078,0.017],'endB'+q)];
    for(const [dx,l] of DIG) f.push(cap([x+s*dx*0.85,0.0085,-0.095],[x+s*dx*1.35,0.0095,-0.095+0.019*l],0.0044,0.0038,'endB'+q),cap([x+s*dx*1.35,0.0095,-0.095+0.019*l],[x+s*dx*1.45,0.0052,-0.095+0.038*l],0.0038,0.0046,'endB'+q));
    f.push(cap([x-s*0.009,0.009,-0.115],[x-s*0.026,0.0058,-0.089],0.0058,0.0056,'endB'+q));
    R.skin(f,null,[x-0.034,-0.004,-0.184],[x+0.034,0.06,-0.044],0.0031,0.005,p=>p.y>0.024?{c:col(0xb0aaa4),fur:0.003}:hand());
    x=s*0.042; const h=[cap([x,0.046,0.11],[x,0.018,0.119],0.0082,0.0078,'endF'+q),ell([x,0.0115,0.131],[0.0135,0.0078,0.0155],'endF'+q)];
    for(const [dx,l] of DIG) h.push(cap([x+s*dx*0.85,0.0095,0.137],[x+s*dx*1.3,0.0105,0.137+0.016*l],0.0042,0.0036,'endF'+q),cap([x+s*dx*1.3,0.0105,0.137+0.016*l],[x+s*dx*1.45,0.005,0.137+0.033*l],0.0036,0.0043,'endF'+q));
    h.push(cap([x-s*0.008,0.01,0.125],[x-s*0.021,0.0055,0.139],0.005,0.0046,'endF'+q));
    R.skin(h,null,[x-0.032,-0.004,0.095],[x+0.032,0.056,0.182],0.003,0.005,p=>p.y>0.026?{c:col(0xb0aaa4),fur:0.003}:hand());
  }
  /* 頭 */
  const EY=[0.0205,0.3415,0.2368], H=[ell([0,0.337,0.212],[0.0325,0.0305,0.0365],'head'),cap([0,0.3,0.185],[0,0.32,0.205],0.026,0.027,'head'),
    cap([0,0.3245,0.236],[0,0.3165,0.291],0.0195,0.0082,'head',0.012),cap([0,0.3105,0.232],[0,0.308,0.281],0.0125,0.0058,'head',0.006)], C=[];
  for(const [,s] of S){ H.push(ell([s*0.0165,0.321,0.229],[0.0165,0.0155,0.02],'head'),ell([s*0.017,0.3545,0.232],[0.0125,0.006,0.012],'head'));
    H.push(ell([s*0.0375,0.3705,0.199],[0.0145,0.0235,0.0075],'head',[-0.12,s*0.45,-s*0.42],0.008)); C.push(ell([s*0.0395,0.373,0.2065],[0.0095,0.018,0.0062],'head',[-0.12,s*0.45,-s*0.42])); }
  R.skin(H,C,[-0.066,0.27,0.152],[0.066,0.402,0.308],0.0032,0.012,(p,n)=>{
    const ax=Math.abs(p.x), de=Math.hypot(ax-EY[0]-0.001,(p.y-EY[1]+0.001)*0.95,(p.z-EY[2]-0.006)*0.8), nk=noise3(p.x*300,p.y*300,p.z*300)*0.003, ear=p.y>0.358&&ax>0.025;
    if(ear) return {c:n.z>0.35?mix(0xb8a69c,WHITE,0.45):col(WHITE),fur:n.z>0.5?0.004:0.0115,comb:[0.9,-0.3]};
    let c=mix(WHITE,GREY,smooth(0.218,0.19,p.z)); c=c.lerp(col(CROWN),smooth(0.35,0.358,p.y-(p.z-0.215)*0.12+nk)*smooth(0.247,0.238,p.z));
    c=c.lerp(col(BLACK),smooth(0.0172,0.0148,de+nk*0.5)); const mz=smooth(0.274,0.281,p.z+nk); c=c.lerp(col(0x1d1b1c),mz);
    const fur=p.z>0.28?0:de<0.0125?0.0008:(0.0095-0.0065*smooth(0.215,0.25,p.z))*(1-0.75*mz); return {c,fur:p.z<0.2?0.016:fur,comb:[-0.25,-0.97]}; });
  /* 尾巴：沿平滑曲線的管子，13 道黑白環 */
  const curve=new T.CatmullRomCurve3(TP.map(p=>new T.Vector3(...p))), RN=46, SG=12, base=R.out.pos.length/3;
  for(let i=0;i<=RN;i++){ const t=i/RN, c=curve.getPoint(t), d=curve.getTangent(t), up=new T.Vector3(1,0,0).cross(d).normalize(), r=(i===RN?0.001:0.0095+0.0025*Math.sin(Math.PI*Math.min(1,t*1.1)));
    const band=Math.floor(t*25), cc=(t>0.94||band%2)?BLACK:WHITE, bi=Math.min(N-1,Math.floor(t*N)), fr=t*N-bi;
    for(let j=0;j<SG;j++){ const a=j/SG*Math.PI*2, n=new T.Vector3(Math.cos(a),0,0).addScaledVector(up,Math.sin(a)); const w=[['tail'+bi,1]]; if(fr<0.5&&bi) w.push(['tail'+(bi-1),0.5-fr]); if(fr>0.5&&bi<N-1) w.push(['tail'+(bi+1),fr-0.5]);
      R.push([c.x+n.x*r,c.y+n.y*r,c.z+n.z*r],[n.x,n.y,n.z],t<0.025?col(BACK):col(cc),0.02*smooth(0,0.1,t)+0.007,[d.y,d.z],w); } }
  for(let i=0;i<RN;i++)for(let j=0;j<SG;j++){ const a=base+i*SG+j,b=base+i*SG+(j+1)%SG,c=a+SG,d=b+SG; R.out.idx.push(a,b,c,b,d,c); }
  R.finish();
  /* 眼睛與鼻頭：光滑材質，跟著頭 */
  const G=[], add=(g,p,q,s,cf)=>{ g=g.clone(); const u=g.attributes.position.clone(), c=new Float32Array(u.count*3); for(let i=0;i<u.count;i++) cf(u.getX(i),u.getY(i),u.getZ(i)).toArray(c,i*3); g.setAttribute('color',new T.BufferAttribute(c,3)); g.deleteAttribute('uv');
    const h=R.w.head; g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(p[0],p[1]-h[1],p[2]-h[2]),q,new T.Vector3(...s))); G.push(g); };
  for(const [,s] of S){ const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(s*0.5,0.04,1).normalize());
    add(new T.SphereGeometry(1,28,36),[s*EY[0],EY[1],EY[2]],q,[0.0098,0.0098,0.0098],(x,y,z)=>{ const a=Math.acos(Math.min(1,y)); if(a<0.46) return col(0x050404); if(a<0.98) return mix(0xd98a1e,0x9c4d0c,smooth(0.45,0.98,a)).multiplyScalar(0.85+0.35*noise3(Math.atan2(z,x)*9+20,a*2,1)); return col(0x0c0a0a); });
    add(new T.SphereGeometry(1,8,6),[s*EY[0]+s*0.0022,EY[1]+0.0042,EY[2]+0.0089],new T.Quaternion(),[0.0013,0.0013,0.0008],()=>col(0xffffff)); }
  add(new T.SphereGeometry(1,18,14),[0,0.3185,0.2965],new T.Quaternion(),[0.0074,0.0058,0.0058],(x,y,z)=>Math.hypot(Math.abs(x)-0.42,y+0.15)<0.2&&z>0.5?col(0x020202):col(0x232021));
  const gl=new T.Mesh(T.BufferGeometryUtils.mergeBufferGeometries(G),new T.MeshStandardMaterial({vertexColors:true,roughness:0.12,metalness:0,name:'gloss'})); gl.name=R.name+'_eyes'; R.b.head.add(gl);

  /* ---------- 動作 ---------- */
  const TWO=Math.PI*2, RB=[0.03,-0.165], RF=[0.028,0.115];
  const step=(ph,rest,stride,lift,duty)=>{ ph=((ph%1)+1)%1; if(ph<duty){ const k=ph/duty; return {t:[rest[0],rest[1]+stride*(0.5-k)],foot:0}; } const k=(ph-duty)/(1-duty), e=k*k*(3-2*k); const ft=1.2*Math.sin(Math.PI*k)*(1-k); return {t:[rest[0]+0.4*lift*Math.sin(Math.PI*k)+0.1*Math.sin(ft),rest[1]+stride*(e-0.5)],foot:ft}; };
  R.clip('Walk',1.0,32,(a,p)=>R.pose({body:{y:-0.006+0.005*Math.cos(2*a),roll:0.035*Math.sin(a),yaw:0.05*Math.sin(a)},spine:[0,-0.05*Math.sin(a),0],chest:[0,-0.05*Math.sin(a),-0.03*Math.sin(a)],neck:[0.05*Math.cos(2*a),0,0],head:[-0.05*Math.cos(2*a),0.05*Math.sin(a),0],
    BL:step(p,RB,0.13,0.035,0.62),FL:step(p-0.25,RF,0.13,0.035,0.62),BR:step(p-0.5,RB,0.13,0.035,0.62),FR:step(p-0.75,RF,0.13,0.035,0.62),tail:i=>elev(i)+0.05*Math.sin(2*a-i*0.5),tailYaw:i=>0.035*Math.sin(a-i*0.45)}));
  R.clip('Gallop',0.46,24,(a,p)=>R.pose({body:{y:0.012+0.028*Math.sin(a),r:0.14*Math.cos(a)},spine:[-0.2*Math.cos(a),0,0],chest:[-0.12*Math.cos(a),0,0],neck:[0.12*Math.cos(a),0,0],head:[0.06*Math.cos(a),0,0],
    BL:step(p,RB,0.2,0.05,0.42),BR:step(p-0.08,RB,0.2,0.05,0.42),FL:step(p-0.5,RF,0.2,0.05,0.42),FR:step(p-0.6,RF,0.2,0.05,0.42),tail:i=>elev(i)-0.35+0.1*Math.sin(a-i*0.4)}));
  R.clip('Idle',6,48,a=>{ const br=Math.sin(3*a), look=Math.sin(a)+0.25*Math.sin(3*a);
    return R.pose({body:{y:-0.185,r:-1.18,z:-0.01},spine:[0.1+0.01*br,0,0],chest:[0.12-0.015*br,0,0],neck:[0.5,0.18*look,0],head:[0.42+0.04*Math.sin(2*a),0.3*look,0.06*Math.sin(a)],
      BL:{t:[0.05,0.045],foot:-0.75,splay:0.62,flat:0.3},BR:{t:[0.05,0.045],foot:-0.75,splay:0.62,flat:0.3},
      FL:{t:[0.125+0.003*br,0.09],foot:-1.3,splay:0.7,flat:0.2},FR:{t:[0.125+0.003*br,0.09],foot:-1.3,splay:0.7,flat:0.2},tail:i=>i<1?-0.35:(i<2?-0.05:0.02),tailYaw:i=>0.12+0.02*Math.sin(a-i*0.3)}); });
  R.clip('Eating',3.2,40,(a,p)=>{ const d=smooth(0,0.45,Math.sin(a/2)), ch=d*Math.sin(a*8);
    return R.pose({body:{y:-0.012*d,r:0.16*d},spine:[0.12*d,0,0],chest:[0.12*d,0,0],neck:[0.75*d,0,0],head:[0.05*d+0.05*ch,0.1*d*Math.sin(2*a),0],
      BL:{t:RB},BR:{t:RB},FL:{t:RF},FR:{t:RF},tail:i=>elev(i)-0.3*d+0.04*Math.sin(2*a-i*0.4),tailYaw:i=>0.03*Math.sin(a-i*0.4)}); });
  return R;
}
/* 趾行動物（貓科）用：給腳尖位置與腳掌角度，換算成腳踝位置 */
const toe=(tip,v,ft)=>{ const r=rot(v,ft); return {t:[tip[0]-r[0],tip[1]-r[1]],foot:ft}; };
const catStep=(ph,rest,v,stride,lift,duty)=>{ ph=((ph%1)+1)%1; if(ph<duty){ const k=ph/duty; return toe([rest[0],rest[1]+stride*(0.5-k)],v,0.4*k*k*k); } const k=(ph-duty)/(1-duty), e=k*k*(3-2*k); return toe([rest[0]+lift*Math.sin(Math.PI*k),rest[1]+stride*(e-0.5)],v,0.4*(1-k)+0.75*Math.sin(Math.PI*k)*(1-k)); };
/* 二維錯開格點上的橢圓斑：回傳 <1 表示在斑裡 */
const h2=(a,b)=>{ const s=Math.sin(a*127.1+b*311.7)*43758.5453; return s-Math.floor(s); };
function spot(u,v,cu,cv,ru,rv){ let m=9; const j0=Math.floor(v/cv); for(let j=j0-1;j<=j0+1;j++){ const off=(j&1)*0.5, i0=Math.floor(u/cu-off); for(let i=i0-1;i<=i0+1;i++){
  const x=(i+off+0.5+(h2(i,j)-0.5)*0.35)*cu, y=(j+0.5+(h2(j+9,i)-0.5)*0.3)*cv, k=0.8+0.4*h2(i+5,j+3); m=Math.min(m,Math.hypot((u-x)/(ru*k),(v-y)/(rv*k))); } } return m; }

/* =========================================================
   石虎
   ========================================================= */
function leopardCat(){
  const R=new Beast('u_r_leopard_cat'), S=[['L',1],['R',-1]];
  R.bone('body',null,[0,0.245,-0.15]); R.bone('spine','body',[0,0.25,-0.05]); R.bone('chest','spine',[0,0.245,0.06]); R.bone('neck','chest',[0,0.255,0.16]); R.bone('head','neck',[0,0.305,0.228]);
  for(const [q,s] of S){
    R.bone('upB'+q,'body',[s*0.034,0.235,-0.16]); R.bone('loB'+q,'upB'+q,[s*0.05,0.15,-0.105]); R.bone('endB'+q,'loB'+q,[s*0.045,0.075,-0.2]);
    R.bone('upF'+q,'chest',[s*0.034,0.225,0.13]); R.bone('loF'+q,'upF'+q,[s*0.041,0.135,0.098]); R.bone('endF'+q,'loF'+q,[s*0.038,0.036,0.126]);
  }
  const N=8, SEG=0.034, elev=i=>-0.75+0.5*smooth(0,4,i)+0.55*smooth(4,8,i); R.tail=[]; const TP=[[0,0.262,-0.212]];
  for(let i=0;i<N;i++){ const e=elev(i), p=TP[i]; R.tail.push(e); R.bone('tail'+i,i?'tail'+(i-1):'body',p); TP.push([0,p[1]+Math.sin(e)*SEG,p[2]-Math.cos(e)*SEG]); }

  const BASE=0xc6a67c, BACK=0xa58a68, WHITE=0xfffaf0, DK=0x2b1e15, BLACK=0x15100d;
  const mark=(c,m)=>c.lerp(col(DK),smooth(1.12,0.88,m)*0.94);
  const B=[ell([0,0.248,-0.155],[0.04,0.047,0.066],'body'),cap([0,0.243,-0.11],[0,0.24,0],0.043,0.045,'spine'),cap([0,0.24,0.03],[0,0.236,0.125],0.046,0.042,'chest'),cap([0,0.246,0.14],[0,0.303,0.222],0.036,0.031,'neck'),cap([0,0.255,-0.19],[0,0.258,-0.222],0.024,0.012,'body')];
  for(const [q,s] of S) B.push(cap([s*0.028,0.23,-0.155],[s*0.05,0.152,-0.108],0.038,0.022,'upB'+q),cap([s*0.05,0.152,-0.108],[s*0.046,0.08,-0.196],0.0205,0.0092,'loB'+q),cap([s*0.045,0.077,-0.199],[s*0.045,0.02,-0.168],0.0098,0.0095,'endB'+q),
    cap([s*0.028,0.228,0.128],[s*0.041,0.137,0.1],0.029,0.0165,'upF'+q),cap([s*0.041,0.137,0.098],[s*0.038,0.024,0.128],0.0158,0.0105,'loF'+q));
  R.skin(B,null,[-0.1,0.012,-0.245],[0.1,0.35,0.262],0.0058,0.018,(p,n,b)=>{
    const limb=/^(up|lo|end)/.test(b), wob=0.12*noise3(p.x*50,p.y*50,p.z*50);
    if(!limb||p.y>0.2){ const ang=Math.atan2(Math.abs(p.x),p.y-0.243), arc=ang*0.046, up=smooth(-0.62,-0.2,n.y+wob);
      let c=mix(WHITE,mix(BASE,BACK,smooth(0.25,0.95,n.y)),up);
      if(b==='neck'||(p.z>0.09&&ang<0.85)){ const w=Math.abs(p.x), st=Math.min(Math.abs(w-0.0065)/0.0033,Math.abs(w-0.0195)/0.0033); return {c:mark(c,n.y>0?st+wob:spot(p.z,arc,0.028,0.03,0.011,0.005)+wob),fur:0.011+0.003*(1-up)}; }
      return {c:mark(c,spot(p.z+0.3,arc,0.029,0.0195,0.0098,0.0058)+wob),fur:0.0105+0.004*(1-up)}; }
    const inner=smooth(0.25,0.85,-n.x*Math.sign(p.x)), low=smooth(0.12,0.03,p.y), a=Math.atan2(n.z,Math.abs(n.x))*0.02;
    return {c:mark(mix(BASE,WHITE,Math.max(inner*0.85,low*0.25)),spot(a+1,p.y,0.02,0.017,0.006-0.002*low,0.0045-0.0012*low)+wob+inner*0.5),fur:0.0085-0.0055*low,comb:[-0.92,-0.35]}; });
  /* 腳掌 */
  const paw=(q,s,e,x,z,w)=>{ const f=[ell([x,0.0145,z],[0.0155*w,0.0125,0.02],e+q),cap([x,0.034,z-0.012],[x,0.018,z-0.004],0.0102,0.011,e+q)];
    for(const [dx,dz] of [[-0.0112,0.012],[-0.004,0.0175],[0.004,0.0175],[0.0112,0.012]]) f.push(ell([x+dx*w,0.0095,z+dz],[0.0052,0.0085,0.0085],e+q));
    R.skin(f,null,[x-0.027,-0.004,z-0.03],[x+0.027,0.046,z+0.036],0.0042,0.0045,p=>({c:mix(0xd9bd92,0x9a7f60,smooth(0.006,0.001,p.y)),fur:0.0028,comb:[-0.5,0.85]})); };
  for(const [q,s] of S){ paw(q,s,'endB',s*0.045,-0.164,0.95); paw(q,s,'endF',s*0.038,0.137,1.05); }
  /* 頭 */
  const EY=[0.0188,0.3285,0.2785], H=[ell([0,0.327,0.246],[0.0375,0.0335,0.041],'head'),cap([0,0.3,0.215],[0,0.315,0.232],0.03,0.03,'head'),cap([0,0.336,0.272],[0,0.3165,0.3],0.0135,0.0075,'head'),cap([0,0.3,0.265],[0,0.2985,0.29],0.0145,0.0085,'head',0.006)], C=[];
  for(const [,s] of S){ H.push(ell([s*0.0085,0.3055,0.2945],[0.0115,0.0098,0.0125],'head',null,0.005),ell([s*0.025,0.311,0.258],[0.0155,0.0165,0.02],'head'),ell([s*0.018,0.3405,0.273],[0.0125,0.006,0.011],'head'));
    H.push(ell([s*0.0275,0.3605,0.238],[0.0145,0.0195,0.008],'head',[-0.1,s*0.35,-s*0.32],0.009)); C.push(ell([s*0.0285,0.363,0.2458],[0.0098,0.0152,0.0066],'head',[-0.1,s*0.35,-s*0.32])); C.push(ell([s*0.0225,EY[1],0.2905],[0.0085,0.006,0.008],'head')); }
  R.skin(H,C,[-0.062,0.268,0.178],[0.062,0.404,0.32],0.0031,0.011,(p,n)=>{
    const ax=Math.abs(p.x), y=p.y, z=p.z, nk=(noise3(p.x*260,y*260,z*260)-0.5)*0.0016, ear=y>0.351&&ax>0.0155;
    if(ear){ if(n.z>0.15) return {c:mix(0xd9b49a,WHITE,smooth(0.03,0.018,ax)*0.7),fur:0.0065*smooth(0.034,0.018,ax)+0.0015,comb:[0.7,0.2]}; const dd=Math.hypot(ax-0.03,(y-0.3635)*0.9); return {c:mix(WHITE,BLACK,smooth(0.0062,0.0085,dd)),fur:0.0035,comb:[0.9,-0.3]}; }
    const ln=(d,w)=>smooth(w+0.0009,w-0.0007,Math.abs(d)+nk), de=Math.hypot(ax-EY[0]-0.0008,y-EY[1],(z-EY[2]-0.006)*0.8);
    let c=mix(BASE,BACK,smooth(0.34,0.36,y)*0.6);
    const pad=Math.max(smooth(0.281,0.289,z)*smooth(0.319,0.313,y),smooth(0.309,0.301,y)*smooth(0.225,0.24,z)); c.lerp(col(WHITE),pad);
    c.lerp(col(WHITE),smooth(0.019,0.0155,Math.hypot(ax-0.0215,(y-0.3165)*1.6,(z-0.283)*0.5))*0.95);            // 眼下白斑
    if(z>0.2){ const f=smooth(0.324,0.331,y); c.lerp(col(WHITE),ln(ax-0.0098,0.0026)*f); c.lerp(col(DK),ln(ax-0.0038,0.0019)*smooth(0.334,0.34,y)); c.lerp(col(DK),ln(ax-0.0152,0.0021)*smooth(0.336,0.341,y)); } // 額頭黑白縱紋
    if(ax>0.022){ c.lerp(col(DK),ln(y-(0.3225-(0.279-z)*0.12),0.0021)*smooth(0.283,0.276,z)); c.lerp(col(DK),ln(y-(0.3085-(0.279-z)*0.1),0.002)*smooth(0.286,0.276,z)); c.lerp(col(WHITE),ln(y-(0.3155-(0.279-z)*0.11),0.003)*smooth(0.28,0.27,z)*0.8); } // 頰紋
    c.lerp(col(BLACK),smooth(0.0126,0.0108,de)); if(z>0.302&&y>0.309&&ax<0.006) c.lerp(col(0xa9665a),0.7);
    if(Math.abs(y-0.3012+ax*0.12)<0.0013&&z>0.29&&ax<0.0125) c.lerp(col(0x3a2520),0.7);
    const front=smooth(0.23,0.27,z); return {c,fur:de<0.0112?0.0006:z>0.303?0.0008:0.0085-0.0055*front,comb:z>0.285?[-0.2,-0.6]:[0.1,-0.99]}; });
  /* 尾巴 */
  const curve=new T.CatmullRomCurve3(TP.map(p=>new T.Vector3(...p))), RN=40, SG=12, base=R.out.pos.length/3;
  for(let i=0;i<=RN;i++){ const t=i/RN, c=curve.getPoint(t), d=curve.getTangent(t), up=new T.Vector3(1,0,0).cross(d).normalize(), r=i===RN?0.001:0.0115-0.0025*t, bi=Math.min(N-1,Math.floor(t*N)), fr=t*N-bi;
    for(let j=0;j<SG;j++){ const a=j/SG*Math.PI*2, n=new T.Vector3(Math.cos(a),0,0).addScaledVector(up,Math.sin(a)), w=[['tail'+bi,1]]; if(fr<0.5&&bi) w.push(['tail'+(bi-1),0.5-fr]); if(fr>0.5&&bi<N-1) w.push(['tail'+(bi+1),fr-0.5]);
      const ring=t>0.9?1:smooth(0.05,0.35,Math.sin(t*Math.PI*2*7.5-0.6))*(t<0.45?smooth(-0.5,0.2,Math.sin(a)):1), cc=mix(mix(BASE,WHITE,smooth(0,-0.8,Math.sin(a))*0.45),DK,ring*0.95);
      R.push([c.x+n.x*r,c.y+n.y*r,c.z+n.z*r],[n.x,n.y,n.z],cc,0.0125,[d.y,d.z],w); } }
  for(let i=0;i<RN;i++)for(let j=0;j<SG;j++){ const a=base+i*SG+j,b=base+i*SG+(j+1)%SG,c=a+SG,d=b+SG; R.out.idx.push(a,b,c,b,d,c); }
  R.finish();
  /* 眼、鼻、鬍鬚 */
  const G=[], add=(g,p,q,s,cf)=>{ g=g.clone(); const u=g.attributes.position.clone(), c=new Float32Array(u.count*3); for(let i=0;i<u.count;i++) cf(u.getX(i),u.getY(i),u.getZ(i)).toArray(c,i*3); g.setAttribute('color',new T.BufferAttribute(c,3)); g.deleteAttribute('uv');
    const h=R.w.head; g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(p[0],p[1]-h[1],p[2]-h[2]),q,new T.Vector3(...s))); G.push(g); };
  for(const [,s] of S){ const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(s*0.36,0.05,1).normalize());
    add(new T.SphereGeometry(1,40,44),[s*EY[0],EY[1],EY[2]],q,[0.0104,0.0104,0.0104],(x,y,z)=>{ const a=Math.acos(Math.min(1,y)); if(a<1.1&&Math.abs(x)<0.24*Math.sqrt(Math.max(0,1-(z/0.68)**2))) return col(0x040403); if(a<1.0) return mix(0xc9a43c,0x7f7a35,smooth(0.3,1.0,a)).multiplyScalar(0.85+0.35*noise3(Math.atan2(z,x)*9+20,a*2,1)); return col(0x0c0a08); });
    add(new T.SphereGeometry(1,8,6),[s*EY[0]+0.0022,EY[1]+0.004,EY[2]+0.0096],new T.Quaternion(),[0.0012,0.0012,0.0008],()=>col(0xffffff));
    for(let i=0;i<7;i++){ const L=0.04+0.012*h2(i,2), d=new T.Vector3(s*1,0.28-0.13*(i%4)-0.05*(i>3),-0.05-0.28*(i>3?1:0.3)).normalize(), o=new T.Vector3(s*(0.013+0.0025*(i%3)),0.3085-0.0024*(i%4),0.3-0.003*(i%3)), g=new T.CylinderGeometry(0.00008,0.00032,1,4,1); g.translate(0,0.5,0); add(g,[o.x,o.y,o.z],new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d),[1,L,1],()=>col(0xf6f1e8)); } }
  add(new T.SphereGeometry(1,16,12),[0,0.3145,0.3055],new T.Quaternion(),[0.0058,0.0036,0.0034],(x,y,z)=>Math.hypot(Math.abs(x)-0.45,y+0.35)<0.25&&z>0.3?col(0x2a1412):mix(0xb06a5e,0x5a3029,smooth(0.5,0.95,Math.abs(x))));
  const gl=new T.Mesh(T.BufferGeometryUtils.mergeBufferGeometries(G),new T.MeshStandardMaterial({vertexColors:true,roughness:0.12,metalness:0,name:'gloss'})); gl.name=R.name+'_eyes'; R.b.head.add(gl);

  /* ---------- 動作 ---------- */
  const RB=[0.004,-0.142], VB=[0.004-0.075,-0.142+0.2], RF=[0.004,0.162], VF=[0.004-0.036,0.162-0.126];
  const st=(p,h,str,l,d)=>catStep(p,h?RB:RF,h?VB:VF,str,l,d);
  R.clip('Walk',0.95,32,(a,p)=>R.pose({body:{y:-0.008+0.004*Math.cos(2*a),roll:0.03*Math.sin(a),yaw:0.05*Math.sin(a)},spine:[0,-0.05*Math.sin(a),0],chest:[0,-0.05*Math.sin(a),-0.03*Math.sin(a)],neck:[0.22+0.03*Math.cos(2*a),0,0],head:[-0.2-0.03*Math.cos(2*a),0.05*Math.sin(a),0],
    BL:st(p,1,0.13,0.026,0.63),FL:st(p-0.25,0,0.13,0.028,0.63),BR:st(p-0.5,1,0.13,0.026,0.63),FR:st(p-0.75,0,0.13,0.028,0.63),tail:i=>elev(i)+0.05*Math.sin(2*a-i*0.5),tailYaw:i=>0.05*Math.sin(a-i*0.5)}));
  R.clip('Gallop',0.42,24,(a,p)=>R.pose({body:{y:0.006+0.024*Math.sin(a),r:0.12*Math.cos(a)},spine:[-0.2*Math.cos(a),0,0],chest:[-0.12*Math.cos(a),0,0],neck:[0.2+0.12*Math.cos(a),0,0],head:[-0.15+0.06*Math.cos(a),0,0],
    BL:st(p,1,0.22,0.045,0.4),BR:st(p-0.08,1,0.22,0.045,0.4),FL:st(p-0.5,0,0.22,0.045,0.4),FR:st(p-0.6,0,0.22,0.045,0.4),tail:i=>elev(i)+0.55+0.12*Math.sin(a-i*0.4)}));
  R.clip('Idle',6,48,a=>{ const br=Math.sin(3*a), look=Math.sin(a)+0.25*Math.sin(3*a), hf=toe([0.025,-0.075],VB,-0.8);
    return R.pose({body:{y:-0.166,r:-0.68+0.006*br},spine:[-0.06,0,0],chest:[0.1-0.01*br,0,0],neck:[0.12,0.15*look,0],head:[0.5+0.03*Math.sin(2*a),0.35*look,0.05*Math.sin(a)],
      BL:{...hf,splay:0.12},BR:{...hf,splay:0.12},FL:toe([0.004,0.11],VF,0),FR:toe([0.004,0.106],VF,0),tail:i=>i<1?-0.45:(i<2?-0.12:-0.02),tailYaw:i=>0.1+0.05*Math.sin(2*a-i*0.6)*(i/7)}); });
  R.clip('Eating',3.2,40,a=>{ const d=smooth(0,0.45,Math.sin(a/2)), ch=d*Math.sin(a*8);
    return R.pose({body:{y:-0.012*d,r:0.1*d},spine:[0.1*d,0,0],chest:[0.14*d,0,0],neck:[0.95*d,0,0],head:[-0.25*d+0.05*ch,0.08*d*Math.sin(2*a),0],
      BL:toe(RB,VB,0),BR:toe(RB,VB,0),FL:toe(RF,VF,0),FR:toe(RF,VF,0),tail:i=>elev(i)+0.04*Math.sin(2*a-i*0.4),tailYaw:i=>0.05*Math.sin(a-i*0.4)}); });
  return R;
}
window.UTOPIA_REAL={u_r_leopard_cat:{name:'石虎（寫實）',build:leopardCat},u_r_ring_tailed_lemur:{name:'環尾狐猴（寫實）',build:lemur}};
})();
