import Phaser from 'phaser'
import {City,Kind,SIZE,at} from './CityData'
import {Tool,anchor,objects,problem,size} from './BuildingSystem'
import {inTerritory} from './CityData'
import {PALETTE,season} from './Season'
import {Life} from './Life'
import {heatColor} from './AtlasSystem'
import {DTYPES} from './PopulationSystem'
import {W,H,Z,spriteKey} from './Sprites'
const iso=(x:number,y:number)=>({x:(x-y)*W,y:(x+y)*H})
export class GameMap extends Phaser.Scene{
  private g!:Phaser.GameObjects.Graphics
  private city:City
  private mark?:{x:number;y:number}
  private land?:number
  private ground?:Phaser.GameObjects.Image;private drawn=-1;private life!:Life;private heatG!:Phaser.GameObjects.Graphics
  private pinch=0
  private tool:Tool='inspect';private rot=false;private free=false
  private sprites:Phaser.GameObjects.Image[]=[]
  private ghost?:Phaser.GameObjects.Image
  private over!:Phaser.GameObjects.Graphics
  constructor(city:City,private pick:(x:number,y:number,tap:boolean)=>void){super('map');this.city=city}
  create(){
    this.g=this.add.graphics();this.life=new Life(this);this.heatG=this.add.graphics().setDepth(950);this.over=this.add.graphics().setDepth(1000)
    const cam=this.cameras.main
    cam.setBackgroundColor('#a9cbd3');this.focus(8,10);cam.setZoom(this.scale.width<700?.8:1.2)
    this.input.addPointer(1)
    let moved=false
    this.input.on('pointerdown',()=>{moved=false})
    this.input.on('pointermove',(p:Phaser.Input.Pointer)=>{
      const a=this.input.pointer1,b=this.input.pointer2
      if(a.isDown&&b.isDown){
        const d=Phaser.Math.Distance.Between(a.x,a.y,b.x,b.y)
        if(this.pinch)this.zoom(d/this.pinch)
        this.pinch=d;moved=true;return
      }
      this.pinch=0
      if(!p.isDown){
        const c=this.cell(p)
        if(c&&this.tool!=='inspect'&&this.tool!=='demolish'&&this.tool!=='district'&&(this.mark?.x!==c.x||this.mark.y!==c.y))this.pick(c.x,c.y,false)
        return
      }
      if(p.getDistance()>8)moved=true
      if(moved){cam.scrollX-=(p.x-p.prevPosition.x)/cam.zoom;cam.scrollY-=(p.y-p.prevPosition.y)/cam.zoom}
    })
    this.input.on('pointerup',(p:Phaser.Input.Pointer)=>{
      this.pinch=0
      if(moved)return
      const c=this.cell(p);if(c&&!p.rightButtonReleased())this.pick(c.x,c.y,true)
    })
    this.input.on('wheel',(_p:unknown,_o:unknown,_x:number,dy:number)=>this.zoom(dy>0?.9:1.1))
    this.draw()
  }
  zoom(f:number){const c=this.cameras?.main;c?.setZoom(Phaser.Math.Clamp(c.zoom*f,.4,3))}
  focus(x:number,y:number){const p=iso(x+.5,y+.5);this.cameras?.main.centerOn(p.x,p.y)}
  private cell(p:Phaser.Input.Pointer){
    const w=this.cameras.main.getWorldPoint(p.x,p.y),x=Math.floor((w.x/W+w.y/H)/2),y=Math.floor((w.y/H-w.x/W)/2)
    return x>=0&&y>=0&&x<SIZE&&y<SIZE?{x,y}:undefined
  }
  update_(city:City){
    const old=this.city.tiles;this.city=city
    if(!this.g)return
    if(city.tiles===old&&city.research?.land.length===this.land&&season(city.day)===this.drawn){this.overlay();this.life.set(city);return}
    this.draw();this.overlay()
    const fresh=objects(city).filter(o=>!old[o.i].b)
    if(fresh.length===1)this.effect(fresh[0].i)
  }
  view(tool:Tool,rot:boolean,free:boolean,mark?:{x:number;y:number}){
    this.tool=tool;this.rot=rot;this.free=free;this.mark=mark;if(this.over)this.overlay()
  }
  private image(k:Kind,x:number,y:number,rot:boolean){
    const {w,h}=size(k,rot),p=iso(x,y),img=this.add.image(p.x,p.y,spriteKey(k,this,season(this.city.day)))
    return img.setFlipX(rot).setOrigin((rot?w:h)*W/img.width,Z/img.height).setDepth(x+y+(w+h)/2)
  }
  private effect(i:number){
    const s=this.sprites.find(a=>a.name===String(i));if(!s)return
    const y=s.y;s.setY(y-30).setAlpha(0);this.tweens.add({targets:s,y,alpha:1,duration:450,ease:'Bounce.Out'})
    for(let n=0;n<14;n++){
      const d=this.add.circle(s.x,y+H,5,0xf4e3b5).setDepth(999),a=n/14*Math.PI*2
      this.tweens.add({targets:d,x:s.x+Math.cos(a)*55,y:y+H+Math.sin(a)*28,alpha:0,scale:.3,duration:600,onComplete:()=>d.destroy()})
    }
  }
  private diamond(g:Phaser.GameObjects.Graphics,x:number,y:number,color:number,alpha=1){
    const p=iso(x,y),pts=[[p.x,p.y],[p.x+W,p.y+H],[p.x,p.y+2*H],[p.x-W,p.y+H]].map(([a,b])=>new Phaser.Math.Vector2(a,b))
    g.fillStyle(color,alpha).fillPoints(pts,true)
  }
  private overlay(){
    this.over.clear();this.ghost?.destroy();this.ghost=undefined
    const k=this.tool==='inspect'||this.tool==='demolish'||this.tool==='district'?null:this.tool
    for(let i=0;i<SIZE*SIZE;i++){
      const x=i%SIZE,y=Math.floor(i/SIZE),t=this.city.tiles[i]
      if(k?!problem(this.city,k,x,y,this.rot):this.free&&!t.b&&!t.water&&inTerritory(x,y,this.city.research?.land))this.diamond(this.over,x,y,0xfff3a0,.35)
    }
    this.city.tiles.forEach((t,i)=>{const d=this.city.districts?.find(a=>a.id===t.d);if(d&&!k)this.diamond(this.over,i%SIZE,Math.floor(i/SIZE),DTYPES[d.type].color,.3)})
    const m=this.mark;if(!m)return
    if(k){
      const {w,h}=size(k,this.rot),ok=!problem(this.city,k,m.x,m.y,this.rot)
      for(let a=0;a<w;a++)for(let b=0;b<h;b++)this.diamond(this.over,m.x+a,m.y+b,ok?0x3fae5a:0xd0463b,.6)
      this.ghost=this.image(k,m.x,m.y,this.rot).setAlpha(.65).setDepth(1001).setTint(ok?0xffffff:0xff8080)
    }else{
      const j=this.city.tiles[m.y*SIZE+m.x].b?anchor(this.city,at(m.x,m.y)):-1
      for(let i=0;i<SIZE*SIZE;i++)if(i===at(m.x,m.y)||(this.city.tiles[i].b&&anchor(this.city,i)===j))this.diamond(this.over,i%SIZE,Math.floor(i/SIZE),0xffffff,.4)
    }
  }
  private draw(){
    const s=season(this.city.day),pal=PALETTE[s],land=this.city.research?.land,g=this.make.graphics({},false)
    this.drawn=s;this.land=land?.length
    g.translateCanvas(SIZE*W,10)
    this.city.tiles.forEach((t,i)=>{
      const x=i%SIZE,y=Math.floor(i/SIZE),p=iso(x,y),own=inTerritory(x,y,land)
      this.diamond(g,x,y,t.water?(s===0?0x9cc3d3:0x79aec2):(x+y)%2?pal.a:pal.b)
      if(!own)this.diamond(g,x,y,0x24382c,.22)
      if(t.f==='hill')g.fillStyle(s===0?0xc9ccc4:0xa89c6e).fillTriangle(p.x-W*.7,p.y+H,p.x,p.y-4,p.x+W*.7,p.y+H)
      if(t.f==='ore')g.fillStyle(0x4d4a55).fillCircle(p.x-7,p.y+H,4).fillCircle(p.x+6,p.y+H+3,5)
      if(t.b==='road'){this.diamond(g,x,y,t.water?0xb98d62:0xcdbfa6);g.fillStyle(0xfbf6ea).fillCircle(p.x,p.y+H,2)}
    })
    if(this.textures.exists('ground'))this.textures.remove('ground')
    this.ground?.destroy()
    g.generateTexture('ground',SIZE*W*2,SIZE*H*2+20);g.destroy()
    this.ground=this.add.image(-SIZE*W,-10,'ground').setOrigin(0).setDepth(0)
    // Переиспользуем спрайты: пересоздаём только изменившиеся.
    const old=new Map(this.sprites.map(a=>[a.getData('key') as string,a]))
    this.sprites=objects(this.city).filter(o=>o.kind!=='road'&&o.kind!=='bridge').map(o=>{
      const key=[o.i,o.kind,o.rot,s].join(':'),found=old.get(key)
      if(found){old.delete(key);return found}
      return this.image(o.kind,o.i%SIZE,Math.floor(o.i/SIZE),o.rot).setName(String(o.i)).setData('key',key)
    })
    old.forEach(a=>a.destroy())
    this.life.set(this.city)
  }
  update(time:number,delta:number){this.life?.update(time,delta)}
  heat(values:(number|null)[]|null,layer:number){
    if(!this.heatG)return
    this.heatG.clear()
    values?.forEach((v,i)=>{if(v!==null)this.diamond(this.heatG,i%SIZE,Math.floor(i/SIZE),heatColor(v,layer),.6)})
  }
}
