import Phaser from 'phaser'
import {Kind} from './CityData'
import {PALETTE} from './Season'
import {size} from './BuildingSystem'
export const W=32,H=16,Z=96
/** стены, крыша, этажи (0 — без здания), высота ската */
const LOOK:Partial<Record<Kind,[number,number,number,number]>>={
 warehouse:[0xb9c0c4,0x6f7f88,1,10],lumber:[0xb98d62,0x6e5134,1,12],quarry:[0xa9a49a,0x77756d,1,0],mine:[0x8d8880,0x55504a,1,14],oil:[0xd8d2c4,0xc8664a,1,0],mill:[0xf1dfc0,0x8a5a44,3,18],bakery:[0xf3d9b1,0xc8664a,1,14],dairy:[0xffffff,0x6f9fb5,1,10],sawmill:[0xc9a577,0x4f7d55,1,14],greenhouse:[0xd4f0ee,0xa8d8d8,1,10],ranch:[0xb5553f,0x7c4335,1,14],stadium:[0xdfe6ea,0x4f7d55,2,0],technopark:[0xd5ecf2,0x47638a,3,0],rail:[0xe4cda8,0x7c4335,1,14],metro:[0xdfe6ea,0xc8364a,1,0],solar:[0xc9c6bd,0x2f4f8f,0,0],wind:[0xffffff,0xffffff,0,0],university:[0xf4ead5,0x47638a,3,20],lab:[0xe8f1f4,0x2e8b8b,2,10],factory:[0xbdb4a6,0x6d6a66,2,0],house:[0xf4ead5,0xc8664a,1,16],bighouse:[0xf1dfc0,0x6f8fa6,2,18],apartments:[0xead9c0,0xb8745c,4,0],complex:[0xf4ead5,0x6f8fa6,5,0],
 shop:[0xfbf6ea,0x4f7d55,1,0],cafe:[0xf3d9b1,0x8a5a44,1,12],restaurant:[0xe9c9b0,0x9c4a42,1,16],mall:[0xdbe6e8,0x6f8fa6,3,0],farm:[0xb5553f,0x7c4335,1,10],
 power:[0xc9c6bd,0x77756d,2,0],water:[0xd5e2e4,0x6f9fb5,1,0],busstop:[0xcfe3e8,0x4f7d55,0,0],school:[0xf0d38a,0xb8604a,2,14],hospital:[0xffffff,0xc9d6d8,3,0],
 kinder:[0xf6cfa8,0x74a67a,1,16],police:[0xc6d4e6,0x47638a,2,0],fire:[0xd9735c,0x8c3f36,2,0]}
export const spriteKey=(k:Kind,g:Phaser.Scene,season=2)=>{
 const key='b-'+k+season,leaf=PALETTE[season];if(g.textures.exists(key))return key
 const {w,h}=size(k),gr=g.make.graphics({},false)
 const P=(u:number,v:number,z=0)=>new Phaser.Math.Vector2((u-v+h)*W,(u+v)*H+Z-z)
 const poly=(c:number,p:Phaser.Math.Vector2[])=>gr.fillStyle(c).fillPoints(p,true)
 const shade=(c:number,n:number)=>Phaser.Display.Color.ValueToColor(c).darken(n).color
 const base=(c:number)=>poly(c,[P(0,0),P(w,0),P(w,h),P(0,h)])
 const tree=(u:number,v:number)=>{const p=P(u,v);gr.fillStyle(0x7a5a3c).fillRect(p.x-1,p.y-9,3,9);gr.fillStyle(leaf.tree).fillCircle(p.x,p.y-14,8);gr.fillStyle(leaf.crown).fillCircle(p.x-2,p.y-17,5)}
 const block=(u0:number,v0:number,u1:number,v1:number,z:number,wall:number,roof:number,rise:number,floors:number)=>{
  poly(wall,[P(u0,v1),P(u1,v1),P(u1,v1,z),P(u0,v1,z)])
  poly(shade(wall,14),[P(u1,v0),P(u1,v1),P(u1,v1,z),P(u1,v0,z)])
  for(let f=0;f<floors;f++){const a=f*z/floors+5,b=a+7
   for(let t=u0+.15;t<u1-.1;t+=.32)poly(0x8fb8c8,[P(t,v1,a),P(t+.14,v1,a),P(t+.14,v1,b),P(t,v1,b)])
   for(let t=v0+.15;t<v1-.1;t+=.32)poly(0xffdf9a,[P(u1,t,a),P(u1,t+.14,a),P(u1,t+.14,b),P(u1,t,b)])}
  const c=[P(u0,v0,z),P(u1,v0,z),P(u1,v1,z),P(u0,v1,z)]
  if(!rise){poly(roof,c);return}
  const top=P((u0+u1)/2,(v0+v1)/2,z+rise)
  ;[20,8,0,20].forEach((n,i)=>poly(shade(roof,n),[c[[0,1,2,3][i]],c[(i+1)%4],top]))
 }
 const look=LOOK[k]
 const crop=k==='wheat'?0xe8c34f:k==='orchard'?0xd9602f:0
 if(crop){base(k==='wheat'?0xa98255:0x97c077)
  for(let u=.25;u<w;u+=.5)for(let v=.25;v<h;v+=k==='wheat'?.2:.5){const p=P(u,v);if(k==='wheat')gr.fillStyle(crop).fillEllipse(p.x,p.y-5,9,12);else{tree(u,v);gr.fillStyle(crop).fillCircle(p.x+3,p.y-13,2.5).fillCircle(p.x-4,p.y-17,2.5)}}
 }else if(look){
  const [wall,paint,floors,rise]=look,roof=season===0&&k!=='solar'?Phaser.Display.Color.ValueToColor(paint).lighten(32).color:paint
  base(k==='farm'?0xa98255:0xd8ceb8)
  if(k==='ranch'){block(.2,.2,1.1,1.1,18,wall,roof,rise,1);for(const [u,v] of [[1.4,.6],[.6,1.5],[1.5,1.5]]){const p=P(u,v);gr.fillStyle(0xffffff).fillEllipse(p.x,p.y-5,15,9).fillStyle(0x3a332c).fillCircle(p.x+7,p.y-8,4)}}
  else if(k==='farm'){gr.lineStyle(3,0xe0c465);for(let v=.55;v<1;v+=.18)gr.lineBetween(P(.1,v).x,P(.1,v).y,P(.9,v).x,P(.9,v).y);block(.2,.1,.6,.45,12,wall,roof,rise,1)}
  else if(k==='solar'){for(let u=.2;u<1.8;u+=.55)poly(roof,[P(u,.2,4),P(u+.4,.2,4),P(u+.4,1.8,14),P(u,1.8,14)])}
  else if(k==='wind'){const p=P(.5,.5);gr.fillStyle(0xf4f4f4).fillRect(p.x-2,p.y-56,4,56).fillTriangle(p.x,p.y-56,p.x-3,p.y-86,p.x+3,p.y-58).fillTriangle(p.x,p.y-56,p.x+27,p.y-40,p.x-1,p.y-52).fillTriangle(p.x,p.y-56,p.x-27,p.y-42,p.x+1,p.y-60)}
  else if(k==='busstop'){block(.2,.35,.25,.65,18,wall,wall,0,0);block(.75,.35,.8,.65,18,wall,wall,0,0);poly(roof,[P(.1,.25,20),P(.9,.25,20),P(.9,.75,20),P(.1,.75,20)])}
  else if(k==='complex'){block(.2,.2,1.4,1.4,80,wall,roof,0,5);block(1.7,.3,2.8,1.3,60,0xead9c0,0xb8745c,0,4);block(.3,1.7,1.5,2.8,56,0xf1dfc0,0x4f7d55,0,4);tree(2.3,2.3)}
  else block(.12,.12,w-.12,h-.12,floors*16+4,wall,roof,rise,floors)
  const top=P(w/2,h/2,floors*16+4+rise)
  if(k==='hospital')gr.fillStyle(0xd0463b).fillRect(top.x-3,top.y-10,6,20).fillRect(top.x-10,top.y-3,20,6)
  if(k==='school'||k==='police'||k==='fire')gr.fillStyle(0x555555).fillRect(top.x,top.y-18,2,18).fillStyle(k==='police'?0x3b62b5:0xd0463b).fillRect(top.x+2,top.y-18,12,8)
  if(k==='power'||k==='factory')for(const u of [.5,1.3])block(u,.4,u+.3,.7,70,0xb9b4aa,0x9c4a42,0,0)
  if(k==='water')gr.fillStyle(0x6f9fb5).fillEllipse(top.x,top.y-22,44,28).fillStyle(0x555555).fillRect(top.x-12,top.y-12,3,14).fillRect(top.x+10,top.y-12,3,14)
  if(k==='shop'||k==='cafe'||k==='restaurant')poly(k==='shop'?0xe7b75c:0xc8664a,[P(.12,h-.12,14),P(w-.12,h-.12,14),P(w-.12,h+.05,9),P(.12,h+.05,9)])
 }else if(k==='lake'){base(0xcdbfa6);poly(0x79aec2,[P(.2,.2),P(w-.2,.2),P(w-.2,h-.2),P(.2,h-.2)])}
 else if(k==='decor'){base(0xd8ceb8);const p=P(.5,.5);gr.fillStyle(0xbfb6a3).fillEllipse(p.x,p.y,30,15).fillStyle(0x79aec2).fillEllipse(p.x,p.y-3,22,10).fillStyle(0xdff2f6).fillRect(p.x-1,p.y-18,3,15).fillCircle(p.x,p.y-19,4)}
 else{base(k==='tree'?leaf.a:season===0?leaf.b:0xb9d68b)
  if(k!=='tree')poly(0xe6dcc4,[P(w*.45,0),P(w*.55,0),P(w*.55,h),P(w*.45,h)])
  for(const [u,v] of k==='square'?[[.2,.3],[.8,.7]]:[[.25,.3],[.75,.45],[.4,.75]])for(let n=0;n<(k==='park'?2:1);n++)tree(u+n*.9,v+n*.8)}
 gr.generateTexture(key,(w+h)*W,(w+h)*H+Z);gr.destroy();return key
}
