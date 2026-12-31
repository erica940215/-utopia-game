// 寫實家具的貼圖：解開之後壓成顯示卡看得懂的格式（BC3），記憶體只要八分之一到四分之一。
// 平常在背景執行緒做，不會卡住畫面；開不了背景執行緒時，主程式會直接呼叫 job
function half(d,w){const h=w>>1,o=new Uint8ClampedArray(h*h*4);for(let y=0;y<h;y++)for(let x=0;x<h;x++){const i=(y*2*w+x*2)*4,j=i+w*4,k=(y*h+x)*4;for(let c=0;c<4;c++)o[k+c]=(d[i+c]+d[i+4+c]+d[j+c]+d[j+4+c]+2)>>2}return o}
function bc3(d,w,out,off){const B=new Int32Array(64);for(let by=0;by<w;by+=4)for(let bx=0;bx<w;bx+=4){let r0=255,g0=255,b0=255,a0=255,r1=0,g1=0,b1=0,a1=0;
 for(let i=0;i<16;i++){const p=(Math.min(w-1,by+(i>>2))*w+Math.min(w-1,bx+(i&3)))*4,r=d[p],g=d[p+1],b=d[p+2],a=d[p+3];B[i*4]=r;B[i*4+1]=g;B[i*4+2]=b;B[i*4+3]=a;if(r<r0)r0=r;if(r>r1)r1=r;if(g<g0)g0=g;if(g>g1)g1=g;if(b<b0)b0=b;if(b>b1)b1=b;if(a<a0)a0=a;if(a>a1)a1=a}
 // 透明度：八階
 out[off]=a1;out[off+1]=a0;let lo=0,hi=0;if(a1>a0){const k=7/(a1-a0);for(let i=0;i<16;i++){const t=Math.round((a1-B[i*4+3])*k),q=t==0?0:t==7?1:t+1;if(i<8)lo|=q<<(i*3);else hi|=q<<((i-8)*3)}}
 out[off+2]=lo;out[off+3]=lo>>8;out[off+4]=lo>>16;out[off+5]=hi;out[off+6]=hi>>8;out[off+7]=hi>>16;
 // 顏色：對角線方向跟著三個顏色的相關性走，兩端往內縮一點
 const mr=(r0+r1)/2,mg=(g0+g1)/2,mb=(b0+b1)/2;let cr=0,cb=0;for(let i=0;i<16;i++){const g=B[i*4+1]-mg;cr+=(B[i*4]-mr)*g;cb+=(B[i*4+2]-mb)*g}if(g1==g0){cr=1;cb=0;for(let i=0;i<16;i++)cb+=(B[i*4]-mr)*(B[i*4+2]-mb)}
 let ir=(r1-r0)>>4,ig=(g1-g0)>>4,ib=(b1-b0)>>4,xr=r1-ir,nr=r0+ir,xg=g1-ig,ng=g0+ig,xb=b1-ib,nb=b0+ib,t;if(cr<0){t=xr;xr=nr;nr=t}if(cb<0){t=xb;xb=nb;nb=t}
 const e5=v=>(v*31+127)/255|0,e6=v=>(v*63+127)/255|0;let c0=e5(xr)<<11|e6(xg)<<5|e5(xb),c1=e5(nr)<<11|e6(ng)<<5|e5(nb),bits=0;if(c0<c1){t=c0;c0=c1;c1=t}
 if(c0!=c1){const ur=(c0>>11)*255/31,ug=(c0>>5&63)*255/63,ub=(c0&31)*255/31,vr=(c1>>11)*255/31,vg=(c1>>5&63)*255/63,vb=(c1&31)*255/31,dr=ur-vr,dg=ug-vg,db=ub-vb,s=3/(dr*dr+dg*dg+db*db);for(let i=15;i>=0;i--){const q=((B[i*4]-vr)*dr+(B[i*4+1]-vg)*dg+(B[i*4+2]-vb)*db)*s+.5|0;bits=bits<<2|(q<=0?1:q>=3?0:q==2?2:3)}}
 out[off+8]=c0;out[off+9]=c0>>8;out[off+10]=c1;out[off+11]=c1>>8;out[off+12]=bits;out[off+13]=bits>>8;out[off+14]=bits>>16;out[off+15]=bits>>>24;off+=16}return off}
let cv=null,cx=null;
// 回傳每一層縮圖的資料。raw：不壓縮（手機的顯示卡不吃 BC3），直接給半張大小的原始像素
export async function job({url,w,raw}){const r=await fetch(url);if(!r.ok)throw Error(url);const m=await createImageBitmap(await r.blob(),{premultiplyAlpha:'none',colorSpaceConversion:'none'});if(!cv){cv=typeof OffscreenCanvas!='undefined'?new OffscreenCanvas(8,8):document.createElement('canvas');cx=cv.getContext('2d',{willReadFrequently:true})}if(cv.width!=w){cv.width=cv.height=w}cx.clearRect(0,0,w,w);cx.drawImage(m,0,0,w,w);m.close?.();let d=cx.getImageData(0,0,w,w).data;if(raw)return[new Uint8Array(d.buffer)];
 const L=[];for(let s=w;;s>>=1){const n=Math.max(1,s+3>>2),o=new Uint8Array(n*n*16);if(s>=4)bc3(d,s,o,0);else{const q=new Uint8ClampedArray(64);for(let i=0;i<16;i++){const p=(Math.min(s-1,i>>2)*s+Math.min(s-1,i&3))*4;for(let c=0;c<4;c++)q[i*4+c]=d[p+c]}bc3(q,4,o,0)}L.push(o);if(s==1)break;d=half(d,s)}return L}
if(typeof document=='undefined')self.onmessage=async e=>{try{const L=await job(e.data);self.postMessage({id:e.data.id,L},L.map(a=>a.buffer))}catch(x){self.postMessage({id:e.data.id,err:String(x)})}};
