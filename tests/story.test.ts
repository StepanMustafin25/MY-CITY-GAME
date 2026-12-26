import {it,expect} from 'vitest'
import {newCity,story,City} from '../src/CityData'
import {EVENTS,QUESTS,choose,checkQuests} from '../src/StorySystem'
it('у каждого из 10 событий есть бесплатный выход и он работает',()=>{
  expect(EVENTS).toHaveLength(10)
  EVENTS.forEach((e,k)=>{const free=e.choices.findIndex(o=>o.cost===0);expect(free).toBeGreaterThanOrEqual(0)
    const r=choose({...newCity(),money:0,story:{...story(newCity()),active:k}},free) as City
    expect(r.story!.active).toBeUndefined();expect(r.story!.news).toHaveLength(1)})
})
it('события не противоречат миру',()=>{
  const empty={...newCity(),people:0,tiles:newCity().tiles.map(t=>({water:t.water}))}
  for(const title of ['Наводнение','Пожар','Приток туристов','Поломка инфраструктуры','Инвестиционное предложение','Дефицит продуктов'])
    expect(EVENTS.find(e=>e.title===title)!.when(empty)).toBe(false)
})
it('награда выдаётся один раз',()=>{
  const c=checkQuests({...newCity(),people:1000})
  expect(c.money).toBe(2_000_000+QUESTS[1].money);expect(checkQuests(c)).toBe(c)
})
