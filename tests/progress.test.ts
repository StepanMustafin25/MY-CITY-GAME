import {it,expect} from 'vitest'
import {newCity,migrate,at,City,SIZE} from '../src/CityData'
import {problem} from '../src/BuildingSystem'
import {buyLand,study,researchMonth,research} from '../src/ResearchSystem'
import {level} from '../src/PopulationSystem'
it('земля и технологии требуют уровень и открывают постройки',()=>{
  const c=newCity();expect(typeof buyLand(c,0)).toBe('string');expect(problem(c,'tree',22,22)).toBe('За чертой города')
  const big={...c,people:1000,money:9e6,research:{points:999,done:[],land:[]}}
  expect(problem(big,'solar',3,12)).toContain('технология')
  const a=buyLand(big,4) as City;expect(problem(a,'tree',22,22)).toBeNull()
  expect(problem(study(a,4) as City,'solar',22,22)).toBe('Нужна дорога рядом')
})
it('очки копятся, уровни растут',()=>{
  expect(research(researchMonth(newCity(),newCity())).points).toBeGreaterThan(0)
  expect([350,450,900,2000,5000].map(people=>level({...newCity(),people}))).toEqual([1,2,3,4,5])
})
it('старое сохранение 20×20 сохраняет постройки на тех же местах',()=>{
  const full=newCity(),old={...full,tiles:Array.from({length:400},(_,i)=>full.tiles[at(i%20,Math.floor(i/20))])}
  const m=migrate(old);expect(m.tiles).toHaveLength(SIZE*SIZE);expect(m.tiles[at(9,11)].b).toBe('shop')
})
