import {choose} from '../src/StorySystem'
import {newCity,gov,City,SIZE} from '../src/CityData'
import {place,problem,BUILDINGS} from '../src/BuildingSystem'
import {budget} from '../src/EconomySystem'
import {capacity,labor,summary} from '../src/PopulationSystem'
import {rating} from '../src/GovSystem'
import {tick} from '../src/TimeSystem'
import type {Kind} from '../src/CityData'
function build(c:City,k:Kind):City{
  if(c.money<BUILDINGS[k].cost+budget(c).expenseSum*2)return c
  const spots=Array.from({length:SIZE*SIZE},(_,i)=>i).filter(i=>!problem(c,k,i%SIZE,Math.floor(i/SIZE))).sort((a,b)=>Math.hypot(a%SIZE-8,a/SIZE-10)-Math.hypot(b%SIZE-8,b/SIZE-10))
  if(!spots.length){ // продлить дорогу
    const r=Array.from({length:SIZE*SIZE},(_,i)=>i).find(i=>!problem(c,'road',i%SIZE,Math.floor(i/SIZE))&&[1,-1,SIZE,-SIZE].some(d=>c.tiles[i+d]?.b==='road'))
    return r===undefined?c:place(c,'road',r%SIZE,Math.floor(r/SIZE)) as City
  }
  return place(c,k,spots[0]%SIZE,Math.floor(spots[0]/SIZE)) as City
}
const SERVICES:Kind[]=['park','school','police','hospital','busstop','cafe','fire','kinder']
export function play(grow:boolean,months:number,each?:(c:City,m:number)=>void){
  let c=newCity()
  for(let m=1;m<=months;m++){
    do c=tick(c);while(new Date(Date.UTC(2027,0,1+c.day)).getUTCDate()!==1)
    if(grow){
      if(labor(c).unemployment>12)c=build(c,'cafe')
      if(capacity(c)-c.people<30&&labor(c).unemployment<25)c=build(c,c.money>2e6?'apartments':'house')
      const next=SERVICES.find(k=>!c.tiles.some(t=>t.b===k));if(next&&budget(c).net>30000)c=build(c,next)
    }
    if(c.story?.active!==undefined){const r=choose(c,grow?0:1);c=typeof r==='string'?choose(c,1) as City:r}
    each?.(c,m)
  }
  return c
}
