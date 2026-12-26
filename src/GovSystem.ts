import {City,Kind,SIZE,at,gov,pay,record} from './CityData'
import {problem,size} from './BuildingSystem'
import {NEEDS,labor,summary} from './PopulationSystem'
import {budget} from './EconomySystem'
export const DEPTS=[['Финансовый','сбор налога на доходы +3% за уровень'],['Строительства','скидка на стройку 5% за уровень'],['Транспорта','транспорт +10'],['Образования','образование +8'],['Здравоохранения','медицина +8'],['Экологии','экология +8'],['Общественной безопасности','безопасность +8']]
export const FUND=[0,20000,50000]
export const PROGRAMS=[{name:'Молодая семья',cost:40000,effect:'рождаемость втрое'},{name:'Чистый город',cost:30000,effect:'экология +10'},{name:'Безопасный двор',cost:30000,effect:'безопасность +10'},{name:'Рабочие места',cost:50000,effect:'спрос на услуги компаний +10%'}]
export const SUPPORT=[0,30000,80000]
export const PROJECTS:{name:string;cost:number;months:number;result:string;build?:Kind}[]=[
 {name:'Строительство школы',cost:1100000,months:4,result:'новая школа на свободном участке',build:'school'},
 {name:'Реконструкция дорог',cost:400000,months:3,result:'содержание дорог −30%, транспорт +10'},
 {name:'Создание парка',cost:180000,months:2,result:'новый парк',build:'park'},
 {name:'Строительство больницы',cost:1600000,months:6,result:'новая больница',build:'hospital'},
 {name:'Развитие общественного транспорта',cost:700000,months:4,result:'транспорт +20'},
 {name:'Благоустройство набережной',cost:500000,months:3,result:'досуг +15 и экология +5 у реки'}]
/** Прибавки к восьми потребностям от отделов, программ и проектов. */
export function effects(c:City){
 const g=gov(c),f=g.funding,p=(n:number)=>g.programs.includes(n)?10:0
 return [0,0,f[3]*8,f[4]*8,f[6]*8+p(2),0,f[5]*8+p(1),f[2]*10+(g.done.includes(1)?10:0)+(g.done.includes(4)?20:0)]
}
export function rating(c:City){
 const g=gov(c),s=summary(c),n=s.needs,clamp=(v:number)=>Math.max(0,Math.min(100,Math.round(v)))
 const parts:[string,number,number][]=[
  ['Экономика',clamp(60+(budget(c).net>0?15:-20)-labor(c).unemployment+(c.eco?.arrears?-30:15)),.25],
  ['Инфраструктура',clamp(((n[0]??0)+(n[7]??0))/2),.15],['Счастье',s.happy,.3],
  ['Социальные услуги',clamp([2,3,4,5].reduce((a,k)=>a+(n[k]??0),0)/4),.15],
  ['Обещания',clamp(60+g.kept*15-g.broken*20),.15]]
 return {parts,total:clamp(parts.reduce((a,[,v,w])=>a+v*w,0))}
}
/** Доля голосов, если выборы пройдут сейчас. */
export function votes(c:City){
 const g=gov(c),staff=(c.companies??[]).reduce((a,f)=>a+f.staff,0)
 return Math.min(100,(g.office?rating(c).total:35+Math.min(15,staff/4))+(g.campaign?g.office?5:10:0)-(g.office&&c.day-(c.built??0)>365?8:0))
}
const site=(c:City,k:Kind)=>Array.from({length:SIZE*SIZE},(_,i)=>i).filter(i=>!problem({...c,money:1e12},k,i%SIZE,Math.floor(i/SIZE))).sort((a,b)=>Math.hypot(a%SIZE-8,a/SIZE-10)-Math.hypot(b%SIZE-8,b/SIZE-10))[0]
export function startProject(c:City,id:number):City|string{
 const g=gov(c),p=PROJECTS[id]
 if(g.projects.some(x=>x.id===id)||(!p.build&&g.done.includes(id)))return 'Этот проект уже идёт или выполнен'
 if(p.build&&site(c,p.build)===undefined)return 'Нет подходящего участка у дороги'
 if(c.money<p.cost)return 'Не хватает денег в казне'
 return record({...c,gov:{...g,projects:[...g.projects,{id,left:p.months}]}},-p.cost,'Муниципальный проект',p.name)
}
export function campaign(c:City):City|string{
 const g=gov(c)
 if(g.campaign)return 'Кампания уже идёт'
 if((c.player?.money??500000)<100000)return 'Нужно 100 000 ₽ личных денег'
 return pay({...c,gov:{...g,campaign:true}},-100000,'Предвыборная кампания')
}
export function governMonth(c:City):City{
 let next=c
 const g={...gov(c),log:[...gov(c).log],done:[...gov(c).done]}
 g.projects=g.projects.flatMap(x=>{
  if(x.left>1)return [{...x,left:x.left-1}]
  const p=PROJECTS[x.id]
  if(p.build){
   const i=site(next,p.build)
   if(i===undefined){next=record(next,p.cost,'Возврат за проект','не осталось участка: '+p.name);return []}
   const {w,h}=size(p.build),tiles=next.tiles.slice()
   for(let a=0;a<w;a++)for(let b=0;b<h;b++){const j=at(i%SIZE+a,Math.floor(i/SIZE)+b);tiles[j]={...tiles[j],b:p.build,ref:i,rot:false}}
   next={...next,tiles}
  }else g.done.push(x.id)
  g.log.unshift('Выполнен проект: '+p.name);return []
 })
 if(g.promise){
  const left=g.promise.left-1,value=summary({...next,gov:g}).needs[g.promise.need]
  if(value>=g.promise.target){g.kept++;g.log.unshift('Обещание выполнено: '+NEEDS[g.promise.need]);g.promise=undefined}
  else if(!left){g.broken++;g.log.unshift('Обещание нарушено: '+NEEDS[g.promise.need]);g.promise=undefined}
  else g.promise={...g.promise,left}
 }
 g.months--
 if(!g.months){
  const share=votes({...next,gov:g}),win=share>=55
  g.log.unshift(`Выборы: за вас ${Math.round(share)}%. ${win?'Вы мэр.':'Победил соперник.'}`)
  g.office=win;g.months=24;g.campaign=false
 }
 return {...next,gov:g}
}
