import Phaser from 'phaser'
import {City,SIZE} from './CityData'
import {LIGHT,phase} from './Season'
import {W,H} from './Sprites'
const iso=(x:number,y:number)=>({x:(x-y)*W,y:(x+y+1)*H})
type Mover={x:number;y:number;tx:number;ty:number;t:number;speed:number;color:number;car:boolean}
/** Транспорт, жители, вода и освещение. */
export class Life{
  private g:Phaser.GameObjects.Graphics;private shade:Phaser.GameObjects.Rectangle;private glow:Phaser.GameObjects.Graphics
  private movers:Mover[]=[];private roads:number[]=[];private water:number[]=[];private key='';private now=0;private city?:City
  constructor(scene:Phaser.Scene){
    this.g=scene.add.graphics().setDepth(.5)
    this.shade=scene.add.rectangle(0,500,6000,4000,0xffffff).setDepth(900).setBlendMode(Phaser.BlendModes.MULTIPLY)
    this.glow=scene.add.graphics().setDepth(901).setBlendMode(Phaser.BlendModes.ADD)
  }
  set(city:City){
    this.city=city
    this.roads=[];this.water=[]
    city.tiles.forEach((t,i)=>{if(t.b==='road')this.roads.push(i);else if(t.water&&!t.b)this.water.push(i)})
    const cars=Math.min(18,Math.ceil(city.people/80)),walkers=Math.min(36,Math.ceil(city.people/30)),key=cars+':'+walkers+':'+this.roads.length
    if(key!==this.key){this.key=key;this.movers=this.roads.length?Array.from({length:cars+walkers},(_,n)=>{
      const i=this.roads[(n*7)%this.roads.length],x=i%SIZE,y=Math.floor(i/SIZE),car=n<cars
      return {x,y,tx:x,ty:y,t:1,car,speed:car?1.6:.45,color:[0xd0463b,0x47638a,0xfbf6ea,0xe7b75c][n%4]}}):[]}
    this.glow.clear()
    city.tiles.forEach((t,i)=>{if(t.b&&t.b!=='tree'&&(t.ref===undefined||t.ref===i)&&!t.water){const p=iso(i%SIZE,Math.floor(i/SIZE))
      this.glow.fillStyle(0xffc766,.22).fillCircle(p.x,p.y-10,t.b==='road'?0:18).fillStyle(0xfff1b0,.8).fillRect(p.x-6,p.y-12,3,4).fillRect(p.x+5,p.y-12,3,4)}})
  }
  update(time:number,delta:number){
    this.now=time;const ph=phase(time),dt=Math.min(delta,50)/1000
    this.shade.fillColor=LIGHT[ph];this.glow.setVisible(ph>1).setAlpha(ph===3?1:.45)
    const g=this.g.clear()
    for(const i of this.water){const x=i%SIZE,y=Math.floor(i/SIZE),p=iso(x,y),o=Math.sin(this.now/500+x+y)*7
      g.lineStyle(1.5,0xdff2f6,.7).lineBetween(p.x-7+o,p.y,p.x+5+o,p.y)}
    const road=(x:number,y:number)=>x>=0&&y>=0&&x<SIZE&&y<SIZE&&this.city!.tiles[y*SIZE+x].b==='road'
    this.movers.forEach((m,n)=>{
      if(ph===3&&n%3)return
      m.t+=dt*m.speed
      if(m.t>=1){
        const px=m.x,py=m.y;m.x=m.tx;m.y=m.ty;m.t=0
        const next=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>[m.x+a,m.y+b]).filter(([a,b])=>road(a,b))
        const forward=next.filter(([a,b])=>a!==px||b!==py),list=forward.length?forward:next
        const pick=list[Math.floor(Math.random()*list.length)]
        if(pick)[m.tx,m.ty]=pick
      }
      const p=iso(m.x+(m.tx-m.x)*m.t,m.y+(m.ty-m.y)*m.t),side=m.car?4:(n%2?11:-11)
      if(m.car){g.fillStyle(m.color).fillRoundedRect(p.x-7+side,p.y-7,14,8,3).fillStyle(0x2f3e33).fillCircle(p.x-4+side,p.y+1,2).fillCircle(p.x+4+side,p.y+1,2)}
      else g.fillStyle(m.color).fillRect(p.x+side-1.5,p.y-6,3,6).fillStyle(0xf1c7a1).fillCircle(p.x+side,p.y-8,2)
    })
  }
}
