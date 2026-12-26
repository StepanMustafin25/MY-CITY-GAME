import {City,SIZE,inTerritory} from './CityData'
import {houses} from './PopulationSystem'
export const LAYERS=['Население','Загрязнение','Транспорт','Цена земли','Счастье']
/** Значения 0–100 по клеткам; null — нет данных. */
export function atlas(c:City,layer:number):(number|null)[]{
  const all=houses(c),where=(k:string[])=>c.tiles.flatMap((t,i)=>t.b&&k.includes(t.b)?[[i%SIZE,Math.floor(i/SIZE)]]:[])
  const dirty=where(['power','factory']),mild=where(['mall','farm']),green=where(['tree','park','square','lake'])
  const bus=where(['busstop']),rail=where(['rail']),metro=where(['metro']),road=where(['road']),civic=where(['school','hospital','police','fire','park','cafe','shop'])
  return c.tiles.map((t,i)=>{
    const x=i%SIZE,y=Math.floor(i/SIZE),count=(l:number[][],r:number)=>l.filter(([a,b])=>Math.max(Math.abs(a-x),Math.abs(b-y))<=r).length
    if(!inTerritory(x,y,c.research?.land)||t.water)return null
    const near=all.filter(h=>Math.max(Math.abs(h.i%SIZE-x),Math.abs(Math.floor(h.i/SIZE)-y))<=2)
    const pollution=Math.min(100,count(dirty,5)*40+count(mild,3)*8+count(road,1)*3-count(green,2)*3)
    const transit=count(metro,8)||count(rail,7)||count(bus,5)?100:count(road,2)?40:0
    const value=[near.length?near.reduce((s,h)=>s+h.people,0)/3:0,pollution,transit,
      20+transit*.2+Math.min(40,count(civic,5)*8)+count(green,2)*2-Math.max(0,pollution)*.4,
      near.length?near.reduce((s,h)=>s+h.happy,0)/near.length:-1][layer]
    return layer===4&&value<0?null:Math.max(0,Math.min(100,Math.round(value)))
  })
}
/** Зелёный — хорошо, красный — плохо; для загрязнения шкала обратная. */
export function heatColor(v:number,layer:number){
  const good=layer===1?100-v:v
  return good>=50?((Math.round(230-(good-50)*3.6)<<16)|(190<<8)|60):((225<<16)|(Math.round(70+good*2.4)<<8)|60)
}
