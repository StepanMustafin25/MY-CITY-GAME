import {City,Kind,PARCELS,publish,record} from './CityData'
import {count} from './BuildingSystem'
import {level,status} from './PopulationSystem'
export const BRANCHES=['Инфраструктура','Энергетика','Промышленность','Социальная сфера']
type Tech={name:string;branch:number;points:number;cost:number;req?:number;level:number;effect:string}
const t=(branch:number,name:string,points:number,cost:number,level:number,effect:string,req?:number):Tech=>({branch,name,points,cost:cost*1000,level,effect,req})
export const TECHS=[
 t(0,'Улучшенные дороги',20,100,1,'содержание дорог −25%'),t(0,'Железнодорожный транспорт',60,400,3,'открывает вокзал, перевозки −30%',0),t(0,'Метро',150,1200,4,'открывает станцию метро',1),t(0,'Современные мосты',30,150,2,'мосты вдвое дешевле',0),
 t(1,'Солнечные панели',30,200,2,'открывает солнечную станцию'),t(1,'Ветряные электростанции',50,300,2,'открывает ветряк',4),t(1,'Современные электросети',90,500,3,'покупная энергия −40%',5),
 t(2,'Автоматизация',40,250,2,'выработка производств +20%'),t(2,'Новые производственные линии',80,400,3,'доход заводов и технопарков +30%',7),t(2,'Повышение эффективности',120,600,3,'перевозки −25%',8),
 t(3,'Современные школы',30,200,2,'образование +15'),t(3,'Медицинские технологии',60,350,3,'медицина +15',10),t(3,'Университеты',100,600,3,'открывает университет',11)]
export const UNLOCKS:Partial<Record<Kind,number>>={rail:1,metro:2,solar:4,wind:5,university:12}
export const LEVELS:Partial<Record<Kind,number>>={lab:2,restaurant:2,mall:3,complex:3}
export const research=(c:City)=>c.research??{points:0,done:[],land:[]}
export const has=(c:City,id:number)=>research(c).done.includes(id)
export const points=(c:City)=>Math.round(2+level(c)+c.people/200+count(c,'school')*3+count(c,'lab')*8+count(c,'university')*20+count(c,'technopark')*10)
export function lockReason(c:City,k:Kind):string|null{
 const tech=UNLOCKS[k],lv=LEVELS[k]
 if(tech!==undefined&&!has(c,tech))return 'Нужна технология «'+TECHS[tech].name+'»'
 if(lv&&level(c)<lv)return `Нужен уровень города ${lv}`
 return null
}
export function study(c:City,id:number):City|string{
 const r=research(c),x=TECHS[id]
 if(has(c,id))return 'Уже изучено'
 if(x.req!==undefined&&!has(c,x.req))return 'Сначала изучите «'+TECHS[x.req].name+'»'
 if(level(c)<x.level)return `Нужен уровень города ${x.level}`
 if(r.points<x.points)return 'Не хватает очков исследований'
 if(c.money<x.cost)return 'Не хватает денег в казне'
 return publish(record({...c,research:{...r,points:r.points-x.points,done:[...r.done,id]}},-x.cost,'Исследование',x.name),'Наука',`Освоена технология «${x.name}».`)
}
export function buyLand(c:City,id:number):City|string{
 const r=research(c),p=PARCELS[id]
 if(r.land.includes(id))return 'Участок уже ваш'
 if(level(c)<p.level)return `Нужен уровень города ${p.level}`
 if(c.money<p.cost)return 'Не хватает денег в казне'
 return publish(record({...c,research:{...r,land:[...r.land,id]}},-p.cost,'Покупка земли',p.name),'Новая территория',`Город приобрёл участок «${p.name}».`)
}
export function researchMonth(before:City,c:City):City{
 const r=research(c),next={...c,research:{...r,points:r.points+points(c)}}
 return level(c)>level(before)?publish(next,'Новый уровень',`Новоград теперь: ${status(c).toLowerCase()}.`):next
}
