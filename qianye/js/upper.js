// 4.0 樓上：看得到、進不去的樓層。窗戶、陽台、鐵窗、招牌、水塔。俯視時整組收起來，才不會擋住街道
import {A,T,Batch,surf} from './assets.js';
import {X,isPhone} from './gfx.js';
const PI=Math.PI,H=PI/2;export const FH=3.05;
export const topY=b=>b.h+(b.up?b.up*FH:0);
const FN='"Qianye TC","Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
const VT={};export function vMat(v){const k=v.t+v.c;if(VT[k])return VT[k];const n=[...v.t],c=document.createElement('canvas');c.width=128;c.height=Math.min(640,112*n.length+48);const x=c.getContext('2d');x.fillStyle=v.c;x.fillRect(0,0,c.width,c.height);x.strokeStyle='rgba(255,246,220,.75)';x.lineWidth=5;x.strokeRect(9,9,c.width-18,c.height-18);x.fillStyle='#fff4da';x.textAlign='center';x.textBaseline='middle';const h=(c.height-48)/n.length;x.font=`900 ${Math.min(88,h*.86)|0}px ${FN}`;n.forEach((q,i)=>x.fillText(q,64,24+h*(i+.5),108));x.globalAlpha=.1;for(let i=0;i<60;i++){x.fillStyle=i%2?'#000':'#fff';x.fillRect(Math.random()*128,Math.random()*c.height,Math.random()*30,Math.random()*4)}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return VT[k]=new T.MeshStandardMaterial({map:t,roughness:.6,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.22})}
// 樓上亮著的窗：只有晚上、有電的時候才看得到（mood.js 調亮度）
let UL=null;export const upl=()=>UL||(UL=new T.MeshBasicMaterial({color:0xffcf8a,transparent:true,opacity:0,depthWrite:false,fog:true}));
export function litUp(v){const m=upl();m.opacity=v*.85;m.visible=v>.02}
// 把樓上加進屋頂那一組。party：左右緊貼隔壁，那兩面不開窗
export function* tower(b,R,rnd,tr){const n=b.up,x0=b.x0,z0=b.z0,x1=b.x1,z1=b.z1,w=x1-x0,d=z1-z0,y0=b.h+.02,ht=n*FH,cx=b.cx,cz=b.cz;const B=new Batch(),U=new T.Group(),em=surf(b.ext,{color:b.col}),st=b.st||0;const V=b.rot%2,E=.115;
 B.box(em,w+E*2,ht,d+E*2,cx,y0+ht/2,cz,0,2.2);
 // 樓板線、女兒牆
 for(let i=0;i<=n;i++)if((st!=2||i==n||i==0)&&!(b.np&&i==n))B.box(tr,w+E*2+.12,.16,d+E*2+.12,cx,y0+i*FH+(i==n?-.02:i?0:.09),cz,0,3);
 const ty=y0+ht;if(!b.np)for(const[a,c,e,f]of[[cx,z0,w+.3,.2],[cx,z1,w+.3,.2],[x0,cz,.2,d+.3],[x1,cz,.2,d+.3]])B.box(em,e,.85,f,a,ty+.45,c,0,2.2);
 if(!b.np)B.box(surf('concrete',{color:0x9a978e,wet:'.7'}),w,.06,d,cx,ty+.09,cz,0,3);
 const lit=[];
 // 四個面：[法向, 長度, 是不是正面]
 const F=[[0,w,z1],[1,d,x1],[2,w,z0],[3,d,x0]];for(const[f,L,p]of F){const front=f==b.rot,back=f==(b.rot+2)%4,side=!front&&!back;if(side&&b.pty?.[f])continue;const ry=[0,H,PI,-H][f],nx=[0,1,0,-1][f],nz=[1,0,-1,0][f];const at=(u,o)=>f%2?[p+nx*o,cz+(f==1?-u:u)]:[cx+(f==0?u:-u),p+nz*o];
  if(st==2){for(let i=0;i<n;i++){const y=y0+i*FH+1.0;const[a,c]=at(0,E+.02);B.box(glassM(),f%2?.06:L-.5,1.75,f%2?L-.5:.06,a,y+.9,c,0,3);const m=Math.floor(L/1.6);for(let k=0;k<=m;k++){const[e,g]=at(-L/2+.25+(L-.5)*k/m,E+.06);B.box(tr,f%2?.1:.07,1.8,f%2?.07:.1,e,y+.9,g)}for(let k=0;k<m;k++)if(rnd()<.3)lit.push([...at(-L/2+.25+(L-.5)*(k+.5)/m,E+.075),y+.9,ry,(L-.5)/m-.1,1.6])}continue}
  const gap=side?4.2:2.9,m=Math.max(1,Math.floor((L-.7)/gap));for(let i=0;i<n;i++)for(let k=0;k<m;k++){const u=(k+.5-m/2)*(L-.4)/m,y=y0+i*FH+.95;const bal=front&&st==1&&(L-.4)/m>=2.75;const q=rnd();if(side&&q<.35)continue;const[a,c]=at(u,E+.03);if(bal){B.add(q<.55?'ubal1':'ubal2',a,y0+i*FH+.2,c,ry,1);if(rnd()<.24)lit.push([...at(u,E+.1),y0+i*FH+1.3,ry,1.7,1.7]);continue}
    const iron=st==3&&q<.7||st==1&&back&&q<.5;B.add(iron?'uw3':'uw1',a,y,c,ry,1);if(rnd()<.24)lit.push([...at(u,E+.12),y+.68,ry,1.5,1.15]);if(!iron&&!front&&rnd()<.4){const[e,g]=at(u+(rnd()<.5?1.15:-1.15),E+.02);B.add('ac',e,y-.1,g,ry,.7)}}}
 // 屋頂上的東西
 const rx=()=>cx+(rnd()-.5)*(w-3.2),rz=()=>cz+(rnd()-.5)*(d-3.2);if(b.np);else if(st!=2&&w>4){B.add('wtank',rx(),ty+.12,rz(),rnd()*6,.85);if(rnd()<.45&&w>5.5&&d>8)B.add('rshed',cx,ty+.1,cz+(b.rot==0?-1:b.rot==2?1:0)*(d/2-2.6),b.rot==2?PI:0,1)}else{for(let i=0;i<3;i++)B.add('ac',rx(),ty+.12,rz(),rnd()<.5?0:H,1.5);B.add('wtank',rx(),ty+.12,rz(),0,1.1)}if(!b.np&&rnd()<.5)B.add('dish',rx(),ty+.12,rz(),rnd()*6,1.1);
 const g=yield* B.job(200);g.traverse(o=>{if(o.isMesh)o.castShadow=true});U.add(g);
 if(lit.length){const G_=[];for(const[x,z,y,ry,a,h]of lit){const q=new T.PlaneGeometry(a,h);q.rotateY(ry);q.translate(x,y,z);G_.push(q)}const m=new T.Mesh(T.BufferGeometryUtils.mergeGeometries(G_),upl());m.castShadow=m.receiveShadow=false;m.userData.lit=1;U.add(m)}
 U.name='up';R.add(U);if(b.np){U.visible=true;return}R.userData.up=U;U.visible=X.tp||false}
let GM=null;const glassM=()=>GM||(GM=new T.MeshStandardMaterial({color:0x2c4552,roughness:.12,metalness:.55,envMapIntensity:1.3}));
export const samples=()=>[glassM(),upl()];
// 直立招牌：從正面伸出來，走在人行道上兩面都看得到
const vpos=b=>{const v=b.vs,n=[...v.t].length,h=Math.min(5.2,.82*n+.35),f=b.rot,ry=[0,H,PI,-H][f],y=Math.max(b.h+.5,3.5)+h/2,u=v.s*((f%2?b.z1-b.z0:b.x1-b.x0)/2-.45),o=.75;return{x:f%2?(f==1?b.x1+o:b.x0-o):b.cx+(f==0?u:-u),z:f%2?b.cz+(f==1?-u:u):(f==0?b.z1+o:b.z0-o),y,h,ry}};
export function vsign(b,R){const p=vpos(b),L=[-1,1].map(s=>new T.PlaneGeometry(.95,p.h).rotateY(s*H).translate(s*.083,0,0)),q=new T.Mesh(T.BufferGeometryUtils.mergeGeometries(L),vMat(b.vs));q.position.set(p.x,p.y,p.z);q.rotation.y=p.ry;R.add(q)}
export function vframe(b,q){const p=vpos(b);q.add('ubox',p.x,p.y,p.z,p.ry,[.15,p.h+.08,1.03],[.05,.05,.06]);for(const k of[-.35,.35])q.add('ubox',p.x-Math.sin(p.ry)*.62,p.y+p.h*k,p.z-Math.cos(p.ry)*.62,p.ry,[.05,.05,.4],[.05,.05,.06])}
