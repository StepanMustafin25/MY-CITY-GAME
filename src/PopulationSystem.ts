import {cached} from './cache'
import {City,SIZE,eco} from './CityData'
import {BUILDINGS,count,objects,size} from './BuildingSystem'
import type {Kind} from './CityData'
import {effects} from './GovSystem'
import {gov,mod} from './CityData'
import {run} from './ProductionSystem'
export const JOBS:Partial<Record<Kind,number>>={technopark:80,stadium:20,rail:30,metro:40,solar:10,wind:10,university:60,lab:30,farm:40,wheat:15,orchard:15,greenhouse:20,ranch:25,warehouse:15,lumber:20,quarry:25,mine:30,oil:15,mill:12,bakery:12,dairy:20,sawmill:20,shop:40,cafe:15,restaurant:30,mall:180,factory:150,power:25,water:15,school:30,hospital:50,kinder:15,police:20,fire:20,park:4}
const PUBLIC:Kind[]=['power','water','school','hospital','kinder','police','fire','park']
export const NEEDS=['Жильё','Работа','Образование','Медицина','Безопасность','Досуг','Экология','Транспорт']
export const DTYPES=[{name:'Жилой',color:0x4a90d9,bonus:'счастье жителей +4'},{name:'Деловой',color:0x8e5bb5,bonus:'оборот коммерции +15%'},{name:'Промышленный',color:0x777777,bonus:'оборот заводов +15%'},{name:'Сельскохозяйственный',color:0xd9a520,bonus:'урожай ферм +25%'},{name:'Рекреационный',color:0x2e9e6b,bonus:'экология +15'}]
export const capacity=(c:City)=>objects(c).reduce((n,o)=>n+BUILDINGS[o.kind].beds,0)
export const labor=cached(laborRaw)
function laborRaw(c:City){
  const o=objects(c),jobs=o.reduce((n,x)=>n+(JOBS[x.kind]??0),0)+(c.companies??[]).reduce((n,f)=>n+f.staff,0),publicJobs=o.reduce((n,x)=>n+(PUBLIC.includes(x.kind)?JOBS[x.kind]!:0),0)
  const workforce=Math.round(c.people*.55),employed=Math.min(workforce,jobs),staffing=jobs?employed/jobs:0
  return {jobs,workforce,employed,staffing,vacancies:jobs-employed,publicStaff:Math.round(publicJobs*staffing),unemployment:workforce?Math.round((1-employed/workforce)*100):0}
}
export const districtType=(c:City,i:number)=>c.districts?.find(d=>d.id===c.tiles[i].d)?.type
/** Оборот предприятия с учётом персонала и района. */
export function turnover(c:City){
  const st=.4+.6*labor(c).staffing
  return objects(c).reduce((s,o)=>{const d=districtType(c,o.i),k=o.kind
    const bonus=d===1&&['shop','cafe','restaurant','mall'].includes(k)?1.15:d===2&&k==='factory'?1.15:d===3&&k==='farm'?1.25:1
    return s+BUILDINGS[k].income*bonus*st},0)
}
export type House={i:number;people:number;beds:number;happy:number;needs:number[]}
export const houses=cached(housesRaw)
function housesRaw(c:City):House[]{
  const all=objects(c).map(o=>{const {w,h}=size(o.kind,o.rot);return {...o,x:o.i%SIZE+(w-1)/2,y:Math.floor(o.i/SIZE)+(h-1)/2}})
  const job=labor(c),e=eco(c),cap=capacity(c),fill=cap?Math.min(1,c.people/cap):0
  const clamp=(n:number)=>Math.max(0,Math.min(100,Math.round(n)))
  const food=run(c).food*8,g=gov(c),plus=effects(c)
  const tariff=(g.tariffs.reduce((a,b)=>a+b,0)/3-100)/5
  const tax=Math.max(0,c.tax-13)*3+Math.max(0,e.propTax-1)*8+(e.arrears?15:0)
  return all.filter(o=>BUILDINGS[o.kind].beds).map(o=>{
    const near=(k:Kind[],r:number)=>all.filter(a=>k.includes(a.kind)&&Math.max(Math.abs(a.x-o.x),Math.abs(a.y-o.y))<=r).length
    const service=(k:Kind,r:number)=>near([k],r)?.4+.6*job.staffing:0
    const d=districtType(c,o.i),people=Math.round(BUILDINGS[o.kind].beds*fill)
    const road=c.tiles.some((t,i)=>t.b==='road'&&Math.abs(i%SIZE-o.x)+Math.abs(Math.floor(i/SIZE)-o.y)<=2.5)
    // 35 — услуги соседних населённых пунктов
    const needs=[
      clamp(c.people>cap?40:fill>.95?75:90),
      clamp(100-job.unemployment*2.5),
      clamp(35+45*service('school',8)+20*service('kinder',6)),
      clamp(35+65*service('hospital',9)),
      clamp(35+35*service('police',8)+30*service('fire',8)),
      clamp(35+(near(['park','square','decor','stadium'],6)?35:0)+(near(['cafe','restaurant','mall'],6)?30:0)),
      clamp(80+near(['tree','park','square','lake'],4)*5+(d===4?15:0)-near(['power','factory'],5)*35-near(['mall','farm'],3)*5),
      near(['metro'],8)||near(['rail'],7)||near(['busstop'],5)?100:road?40:10].map((v,k)=>clamp(v+plus[k]+(k===2?(c.research?.done.includes(10)?15:0)+(near(['university'],10)?10:0):k===3&&c.research?.done.includes(11)?15:0)+(g.done.includes(5)&&Math.abs(o.x-13.5)<=5?k===5?15:k===6?5:0:0)))
    const happy=clamp(needs.reduce((a,b)=>a+b,0)/8-tax-tariff+food+mod(c,'happy')+(d===0?4:0))
    return {i:o.i,people,beds:BUILDINGS[o.kind].beds,happy,needs}
  })
}
export function summary(c:City,list=houses(c)){
  const people=list.reduce((n,h)=>n+h.people,0),beds=list.reduce((n,h)=>n+h.beds,0)
  const avg=(f:(h:House)=>number)=>list.length?Math.round(list.reduce((s,h)=>s+f(h)*(h.people||1),0)/list.reduce((s,h)=>s+(h.people||1),0)):0
  const needs=NEEDS.map((_,k)=>avg(h=>h.needs[k]))
  return {people,beds,happy:avg(h=>h.happy),needs,problems:list.length?NEEDS.filter((_,k)=>needs[k]<50):[]}
}
const STEPS=[0,450,900,2000,5000]
export const NEXT=(c:City)=>STEPS[level(c)]
export const level=(c:City)=>STEPS.filter(n=>c.people>=n).length
export const status=(c:City)=>['Поселение','Деревня','Город','Большой город','Мегаполис'][level(c)-1]
/** Месяц: рождаемость, приезд на свободные места, отток из-за плохих условий. */
export function grow(c:City):City{
  const s=summary(c),cap=capacity(c),job=labor(c)
  const born=Math.round(c.people*.002*(gov(c).programs.includes(0)?3:1))
  const came=s.happy>=45?Math.round((s.happy-45)/2+Math.min(30,job.vacancies/10)+count(c,'park')*2):0
  const left=Math.round(Math.max(0,45-s.happy)*c.people*.002+Math.max(0,job.unemployment-30)*.3+Math.max(0,c.people-cap))
  const people=Math.max(0,Math.min(cap,c.people+born+came-left))
  return {...c,people,flow:{born,came,left}}
}
