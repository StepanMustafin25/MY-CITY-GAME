import {it,expect} from 'vitest'
import {newCity,City} from '../src/CityData'
import {atlas,LAYERS} from '../src/AtlasSystem'
import {season,weather} from '../src/Season'
import {tick} from '../src/TimeSystem'
it('слои атласа дают значения 0–100',()=>{LAYERS.forEach((_,k)=>{const v=atlas(newCity(),k).filter(x=>x!==null);expect(v.length).toBeGreaterThan(0);expect(v.every(x=>x>=0&&x<=100)).toBe(true)})})
it('сезоны идут по календарю, снег только зимой',()=>{
  expect([0,90,180,270].map(season)).toEqual([0,1,2,3])
  for(let d=0;d<365;d++)if(weather(d)===2)expect(season(d)).toBe(0)
})
it('три года симуляции переживают сериализацию без потерь и NaN',()=>{
  let c:City=newCity();for(let d=0;d<1100;d++)c=tick(c)
  const text=JSON.stringify(c);expect(text).not.toContain('null')
  const copy=JSON.parse(text) as City
  let a=c,b=copy;for(let d=0;d<62;d++){a=tick(a);b=tick(b)}
  expect(JSON.stringify(b)).toBe(JSON.stringify(a))
})
