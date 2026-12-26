import {City} from './CityData'
import {settleBusiness} from './BusinessSystem'
import {governMonth} from './GovSystem'
import {storyMonth} from './StorySystem'
import {researchMonth} from './ResearchSystem'
import {settle} from './EconomySystem'
import {grow} from './PopulationSystem'
export const date=(day:number)=>new Date(Date.UTC(2027,0,1+day))
export function tick(c:City):City{
  const day=c.day+1
  if(date(day).getUTCDate()!==1)return {...c,day}
  const before={...c,day},next=settleBusiness(before,settle(before))
  return researchMonth(before,storyMonth(before,governMonth(grow(next))))
}
