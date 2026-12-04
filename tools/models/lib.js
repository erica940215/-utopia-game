/* 烏托邦・自製模型共用工具（three.js r128）
   Rig：節點骨架＋每個節點依材質合併成一個網格（頂點色）
   面向 +Z、底部 y=0、單位公尺 */
(function(){
const T=THREE;
function hash(x,y,z){ const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453; return s-Math.floor(s); }
function noise3(x,y,z){
  const ix=Math.floor(x),iy=Math.floor(y),iz=Math.floor(z),fx=x-ix,fy=y-iy,fz=z-iz,u=t=>t*t*(3-2*t);
  let r=0; for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<2;c++)
    r+=(a?u(fx):1-u(fx))*(b?u(fy):1-u(fy))*(c?u(fz):1-u(fz))*hash(ix+a,iy+b,iz+c);
  return r;
}
const col=h=>h&&h.isColor?h.clone():new T.Color(h);
const mix=(a,b,t)=>col(a).lerp(col(b),Math.max(0,Math.min(1,t)));
const smooth=(e0,e1,x)=>{ const t=Math.max(0,Math.min(1,(x-e0)/(e1-e0))); return t*t*(3-2*t); };
function rng(seed){ let s=(seed*2654435761)%2147483647||1; return ()=>(s=s*16807%2147483647)/2147483647; }

const SPH=(w=16,h=12)=>new T.SphereGeometry(1,w,h);
const CYL=(rt,rb,h,s=12,hs=1)=>{ const g=new T.CylinderGeometry(rt,rb,h,s,hs); g.translate(0,-h/2,0); return g; }; // 頂在原點、往下
const CYLC=(rt,rb,h,s=12,hs=1)=>new T.CylinderGeometry(rt,rb,h,s,hs);                              // 置中
const CONE=(r,h,s=10,hs=1)=>new T.ConeGeometry(r,h,s,hs);
const BOX=(w=1,h=1,d=1,a=1,b=1,c=1)=>new T.BoxGeometry(w,h,d,a,b,c);
const TOR=(r,t,rs=8,ts=16,arc=Math.PI*2)=>new T.TorusGeometry(r,t,rs,ts,arc);

/* 兩點之間的圓柱（樹枝、扶手、管線） */
function between(a,b,r0,r1,seg=6){
  const A=new T.Vector3(...a), B=new T.Vector3(...b), d=B.clone().sub(A), L=d.length();
  const g=new T.CylinderGeometry(r1,r0,L,seg,1); g.translate(0,L/2,0);
  const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());
  g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(q)); g.translate(A.x,A.y,A.z); return g;
}

function Rig(name){ this.name=name; this.root=new T.Group(); this.root.name=name; this.nodes={root:this.root}; this.parts={root:[]}; this.clips=[]; }
Rig.prototype.node=function(id,parent,pos,rot){
  const g=new T.Group(); g.name=this.name+'_'+id;
  g.position.set(...(pos||[0,0,0])); if(rot) g.rotation.set(...rot);
  g.userData.p0=g.position.clone(); g.userData.r0=g.rotation.clone();
  this.nodes[parent||'root'].add(g); this.nodes[id]=g; this.parts[id]=[]; return g;
};
/* o.p o.r o.s 變換；o.c 顏色或 (u,w,n)=>顏色；o.fur 顏色雜訊；o.ao 底部變暗；o.jit 形狀雜訊（沿法線）；o.jf 雜訊頻率；o.mat 材質 */
Rig.prototype.add=function(id,geo,o){ this.parts[id||'root'].push({geo,o:o||{}}); return this; };

function bake(part){
  const {geo,o}=part; let g=geo.clone(); if(!g.index){ g=T.BufferGeometryUtils.mergeVertices(g); }
  for(const k of Object.keys(g.attributes)) if(k!=='position'&&k!=='normal') g.deleteAttribute(k);
  const pos=g.attributes.position, n=pos.count, unit=[];
  for(let i=0;i<n;i++) unit.push(new T.Vector3().fromBufferAttribute(pos,i));
  const m=new T.Matrix4().compose(new T.Vector3(...(o.p||[0,0,0])),new T.Quaternion().setFromEuler(new T.Euler(...(o.r||[0,0,0]))),new T.Vector3(...(o.s||[1,1,1])));
  g.applyMatrix4(m);
  const P=g.attributes.position, N=g.attributes.normal, w=new T.Vector3(), nn=new T.Vector3();
  if(o.jit){ const f=o.jf||4, sd=o.seed||0;
    for(let i=0;i<n;i++){ w.fromBufferAttribute(P,i); nn.fromBufferAttribute(N,i);
      const d=(noise3(w.x*f+sd,w.y*f,w.z*f)-0.5)*2*o.jit; P.setXYZ(i,w.x+nn.x*d,w.y+nn.y*d,w.z+nn.z*d); }
    g.computeVertexNormals(); }
  const cols=new Float32Array(n*3), fur=o.fur===undefined?0.12:o.fur, ao=o.ao===undefined?0.22:o.ao;
  for(let i=0;i<n;i++){
    w.fromBufferAttribute(P,i); nn.fromBufferAttribute(N,i);
    let c=typeof o.c==='function'?o.c(unit[i],w,nn):(o.c===undefined?0x888888:o.c); c=col(c);
    const f=1+fur*(noise3(w.x*30,w.y*30,w.z*30)-0.5)+fur*0.6*(noise3(w.x*6,w.y*6,w.z*6)-0.5);
    const a=(1-ao)+ao*(nn.y*0.5+0.5);
    cols[i*3]=c.r*f*a; cols[i*3+1]=c.g*f*a; cols[i*3+2]=c.b*f*a;
  }
  g.setAttribute('color',new T.BufferAttribute(cols,3));
  return g;
}
const MATS=()=>({
  fur:new T.MeshStandardMaterial({vertexColors:true,roughness:0.92,metalness:0,name:'matte'}),
  gloss:new T.MeshStandardMaterial({vertexColors:true,roughness:0.25,metalness:0,name:'gloss'}),
  metal:new T.MeshStandardMaterial({vertexColors:true,roughness:0.45,metalness:0.35,name:'metal'}),
  glow:new T.MeshBasicMaterial({vertexColors:true,name:'glow'}),
  glass:new T.MeshStandardMaterial({vertexColors:true,roughness:0.08,metalness:0,transparent:true,opacity:0.42,depthWrite:false,name:'glass'})
});
Rig.prototype.finish=function(){
  const mats=MATS();
  for(const id in this.parts){
    const groups={};
    for(const p of this.parts[id]){ const k=p.o.mat||'fur'; (groups[k]=groups[k]||[]).push(bake(p)); }
    for(const k in groups){
      const geo=groups[k].length>1?T.BufferGeometryUtils.mergeBufferGeometries(groups[k]):groups[k][0];
      const mesh=new T.Mesh(geo,mats[k]); mesh.name=this.nodes[id].name+'_'+k; if(k==='glass') mesh.renderOrder=2; this.nodes[id].add(mesh);
    }
  }
  this.root.updateMatrixWorld(true); return this;
};
Rig.prototype.clip=function(name,dur,samples,fn){
  const times=[],data={};
  for(let i=0;i<=samples;i++){ const ph=i/samples, f=fn(ph*Math.PI*2,ph); times.push(+(ph*dur).toFixed(4));
    for(const id in f){ const d=data[id]=data[id]||{r:[],p:[]}; if(f[id].r) d.r.push(f[id].r); if(f[id].p) d.p.push(f[id].p); } }
  const tracks=[],q=new T.Quaternion(),e=new T.Euler();
  for(const id in data){ const nd=this.nodes[id],d=data[id],r0=nd.userData.r0,p0=nd.userData.p0;
    if(d.r.length===times.length){ const v=[]; let pv=null; for(const r of d.r){ e.set(r0.x+r[0],r0.y+r[1],r0.z+r[2]); q.setFromEuler(e); if(pv&&pv.dot(q)<0) q.set(-q.x,-q.y,-q.z,-q.w); pv=q.clone(); v.push(q.x,q.y,q.z,q.w); } tracks.push(new T.QuaternionKeyframeTrack(nd.name+'.quaternion',times,v)); }
    if(d.p.length===times.length){ const v=[]; for(const p of d.p) v.push(p0.x+p[0],p0.y+p[1],p0.z+p[2]); tracks.push(new T.VectorKeyframeTrack(nd.name+'.position',times,v)); } }
  this.clips.push(new T.AnimationClip(name,dur,tracks)); return this;
};
/* 積雪：朝上的面依雜訊蓋白 */
function frost(base,amt=0.55,snow=0xf1f5f8){ return (u,w,n)=>{ const k=n.y-(1-amt)+0.35*(noise3(w.x*3.1,w.y*3.1,w.z*3.1)-0.5); return k>0.12?mix(base,snow,smooth(0.12,0.3,k)):col(base); }; }

window.UTOPIA_LIB={T,hash,noise3,col,mix,smooth,rng,SPH,CYL,CYLC,CONE,BOX,TOR,between,Rig,frost};
})();
