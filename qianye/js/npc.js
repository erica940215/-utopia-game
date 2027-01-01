// 站著的路人：魚市的攤販、水族館的遊客。只在每台電腦上演，不會走遠
import {A,T} from './assets.js';
import {X,isPhone} from './gfx.js';
import {G,rn,pick,angd} from './actors.js';
import {character} from './assets.js';
import {look} from './folk.js';
import {bldAt} from './stream.js';
export class Man{constructor(o){const k=this.k=character(A.chars.geo[o.v]?o.v:'z1');this.o=o;this.lk=look(k,{v:A.chars.geo[o.v]?o.v:'z1',i:o.i||0,f:o.f||0,h:o.h||[],ij:0,j:'guard'});this.root=k.root;this.x=o.x;this.z=o.z;this.ry=this.r0=o.r||0;k.root.scale.setScalar(o.f?.97:1);if(isPhone)k.root.traverse(m=>{m.castShadow=false});X.scene.add(k.root);this.go(o.c||'Idle_Loop');k.mixer.update(rn(0,2));this.t=rn(3,9);this.say=null;this.sk=0}
 go(n){if(this.n===n||!A.clips[n])return;this.n=n;const a=this.k.act(n);a.reset().play();if(this.a)this.a.crossFadeTo(a,.3,false);this.a=a}
 say2(t,s=4.2){this.say={t,u:performance.now()+s*1000};this.go('Idle_Talking_Loop');this.t=s}
 face(p){this.tr=Math.atan2(p.x-this.x,p.z-this.z);this.ft=5}
 update(dt){const P=G.P,d=Math.hypot(this.x-P.x,this.z-P.z),v=d<46&&(!bldAt(this.x,this.z)||bldAt(this.x,this.z)===bldAt(P.x,P.z)||d<16);this.root.visible=v;if(!v)return;if((this.t-=dt)<0){this.t=rn(5,13);this.go(pick(this.o.cs||['Idle_Loop','Idle_FoldArms_Loop','Idle_Loop','Idle_Talking_Loop']))}const r=(this.ft=(this.ft||0)-dt)>0?this.tr:this.r0;this.ry+=angd(this.ry,r)*Math.min(1,dt*4);this.sk+=dt;if(d<18||G.tick%3==0){this.k.mixer.update(Math.min(.2,this.sk));this.sk=0}this.root.position.set(this.x,this.y??G.gy?.(this.x,this.z)??0,this.z);this.root.rotation.y=this.ry}
 kill(){this.lk.off?.();this.root.removeFromParent();this.k.mesh.skeleton.dispose()}}
export const lines=L=>{const o=[],t=performance.now();for(const m of L)if(m.say?.u>t&&m.root.visible)o.push([m.x,2.05,m.z,m.say.t,0]);return o};
