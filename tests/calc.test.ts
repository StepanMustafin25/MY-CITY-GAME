import {describe,it,expect} from 'vitest'
import {newCity,eco,gov,player,at,City} from '../src/CityData'
import {place,demolish,BUILDINGS} from '../src/BuildingSystem'
import {budget,settle,borrow} from '../src/EconomySystem'
import {grow,summary,capacity,labor} from '../src/PopulationSystem'
import {run} from '../src/ProductionSystem'
import {register,develop,trade} from '../src/BusinessSystem'
import {tick} from '../src/TimeSystem'
import {startProject,governMonth} from '../src/GovSystem'
const ok=(r:City|string)=>{if(typeof r==='string')throw new Error(r);return r}
const months=(c:City,n:number)=>{for(let m=0;m<n;m++){const before=eco(c).months.length;while(eco(c).months.length===before&&c.day<5000){c=tick(c);if(new Date(Date.UTC(2027,0,1+c.day)).getUTCDate()===1)break}}return c}
describe('строительство',()=>{
  it('списывает деньги, не строит на занятом, возвращает половину',()=>{
    const b=ok(place(newCity(),'cafe',10,11))
    expect(b.money).toBe(2_000_000-BUILDINGS.cafe.cost)
    expect(typeof place(b,'cafe',10,11)).toBe('string')
    expect(ok(demolish(b,at(10,11))).money).toBe(b.money+BUILDINGS.cafe.cost/2)
  })
})
describe('казна и кредиты',()=>{
  it('за месяц меняется ровно на прогноз',()=>{const c=newCity();expect(months(c,1).money-c.money).toBe(budget(c).net)})
  it('не уходит в минус даже с отрицательными тарифами',()=>{
    const c=settle({...newCity(),money:0,people:400,tax:5,gov:{...gov(newCity()),tariffs:[50,50,50]}})
    expect(c.money).toBeGreaterThanOrEqual(0);expect(eco(c).arrears).toBeGreaterThan(0)
    for(const l of eco(c).ledger)expect(l.after).toBeGreaterThanOrEqual(0)
  })
  it('кредит гасится в срок',()=>{const c=months(ok(borrow(newCity(),500000,6)),6);expect(eco(c).loans).toHaveLength(0)})
})
describe('население, производство, компании, власть',()=>{
  it('жители не превышают мест, высокий налог ведёт к оттоку',()=>{
    expect(grow({...newCity(),people:999}).people).toBeLessThanOrEqual(capacity(newCity()))
    expect(grow({...newCity(),tax:25}).people).toBeLessThan(350)
  })
  it('пшеница превращается в хлеб',()=>{
    let c={...newCity(),money:9e6,people:400};for(const [k,x,y] of [['wheat',6,5],['mill',9,6],['bakery',9,8]] as const)c=ok(place(c,k,x,y))
    const p=run(c);expect(p.made.flour).toBeGreaterThan(0);expect(p.made.bread).toBeGreaterThan(0)
  })
  it('личные и городские деньги раздельны',()=>{
    const c=ok(register(newCity(),{name:'A',logo:0,field:0,form:0},100000))
    expect(c.money).toBe(2_000_000);expect(player(c).money).toBe(400000)
    expect(labor(ok(develop(c,1,'hire'))).jobs).toBe(labor(c).jobs+5)
    const h=ok(trade(c,at(5,9)));expect(h.money).toBe(c.money);expect(typeof demolish(h,at(5,9))).toBe('string')
  })
  it('проект строит школу в срок, выборы можно проиграть',()=>{
    const c=months(ok(startProject(newCity(),0)),4);expect(c.tiles.some(t=>t.b==='school')).toBe(true)
    const lost=governMonth({...newCity(),tax:25,eco:{...eco(newCity()),arrears:1e6},gov:{...gov(newCity()),months:1,broken:3}})
    expect(gov(lost).office).toBe(false);expect(summary(lost).happy).toBeLessThan(50)
  })
})
