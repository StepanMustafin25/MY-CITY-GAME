import {it,expect} from 'vitest'
import {play} from '../scripts/bot'
import {gov,eco} from '../src/CityData'
it('бездействие стоит должности',()=>{expect(gov(play(false,24)).office).toBe(false)})
it('разумное развитие за 8 лет: мэр на месте, долгов нет, город растёт',()=>{
  const c=play(true,96)
  expect(gov(c).office).toBe(true);expect(eco(c).arrears).toBe(0);expect(c.people).toBeGreaterThan(500)
})
