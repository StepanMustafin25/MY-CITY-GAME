import {cached} from './cache'
import {City,Loan,eco,record} from './CityData'
import {BUILDINGS,objects} from './BuildingSystem'
import {DEPTS,FUND,PROGRAMS,SUPPORT} from './GovSystem'
import {gov,mod,story} from './CityData'
import {month} from './BusinessSystem'
import {run} from './ProductionSystem'
import {labor,summary,turnover as trade} from './PopulationSystem'
export type Line={label:string;amount:number;why:string}
const fmt=(n:number)=>Math.round(n).toLocaleString('ru-RU')
const clamp=(n:number)=>Math.max(0,Math.min(100,Math.round(n)))
export function mood(c:City){
  const e=eco(c)
  const late=e.arrears>0?20:0
  return {people:summary(c).happy,
    business:clamp(gov(c).support*8+90-(e.bizTax-15)*2-(e.propTax-1)*8-late)}
}
export const budget=cached(budgetRaw)
function budgetRaw(c:City){
  const e=eco(c),o=objects(c),m=mood(c)
  const sum=(f:(x:(typeof o)[number])=>number)=>o.reduce((s,x)=>s+f(x),0)
  const n=(k:string)=>o.filter(x=>x.kind===k).length
  const turnover=trade(c)*m.business/100,job=labor(c),prod=run(c),firms=month(c),g=gov(c)
  const value=sum(x=>BUILDINGS[x.kind].beds||BUILDINGS[x.kind].income?BUILDINGS[x.kind].cost:0)
  const flats=sum(x=>x.kind==='apartments'||x.kind==='complex'?BUILDINGS[x.kind].beds:0)
  const up=(f:(k:string,cat:string)=>boolean)=>sum(x=>f(x.kind,BUILDINGS[x.kind].cat)?BUILDINGS[x.kind].upkeep:0)
  const L=(label:string,amount:number,why:string):Line=>({label,amount:Math.round(amount),why})
  const income=[
    L('Налог на доходы',job.employed*11000*c.tax/100*(1+.03*g.funding[0]+(story(c).done.includes(5)?.05:0)),`${job.employed} работающих × 11 000 ₽ × ${c.tax}%`),
    L('Налог на бизнес',(turnover+prod.turnover*m.business/100)*e.bizTax/100,`оборот ${fmt(turnover+prod.turnover*m.business/100)} ₽ × ${e.bizTax}%`),
    L('Налог на недвижимость',value*e.propTax/100,`${e.propTax}% от стоимости ${fmt(value)} ₽`),
    L('Арендные платежи',flats*150,`${flats} мест муниципального жилья × 150 ₽`),
    L('Муниципальная собственность',c.people*((n('power')?150:0)+(n('water')?80:0))+n('busstop')*6000,'тарифы своих станций и билеты с остановок'),
    L('Торговые поступления',turnover*.6,'60% оборота: рыночные сборы и муниципальные доли'),
    L('Продажи населению',prod.retail*.5,'доля города 50% от продажи своих продуктов'),
    L('Экспорт излишков',prod.exported*.5,'доля города 50% от внешних продаж'),
    L('Налог с компаний',firms.tax,'с прибыли зарегистрированных компаний'),
    L('Налог на дивиденды',firms.divTax,`${c.tax}% с дивидендов мэра`)]
  income.push(L('Тарифы',c.people*(150*(g.tariffs[0]-100)+80*(g.tariffs[1]-100)+50*(g.tariffs[2]-100))/100,'надбавка или скидка жителям на свет, воду и проезд'))
  const cash=mod(c,'cash'),why=story(c).mods.filter(m=>m.type==='cash').map(m=>m.why).join(', ')
  if(cash>0)income.push(L('События',cash,why))
  if(c.research?.done.includes(8))income.push(L('Новые производственные линии',(n('factory')*110000+n('technopark')*90000)*.3*.6,'дополнительный доход заводов и технопарков'))
  const expense=[
    ...(cash<0?[L('События',-cash,why)]:[]),
    ...g.funding.map((f,k)=>L('Отдел: '+DEPTS[k][0],FUND[f],'финансирование отдела')),
    ...g.programs.map(k=>L('Программа развития',PROGRAMS[k].cost,PROGRAMS[k].name)),
    L('Субсидии предпринимателям',SUPPORT[g.support],'поддержка бизнеса'),
    L('Зарплата мэра',40000,'переводится на ваш личный счёт'),
    L('Управление городом',c.people*c.people/4,'чем больше город, тем дороже каждый новый житель'),
    L('Зарплаты',job.publicStaff*1000,`${job.publicStaff} муниципальных работников по 1 000 ₽`),
    L('Дороги',up(k=>k==='road'||k==='bridge')*(g.done.includes(1)?.7:1)*(c.research?.done.includes(0)?.75:1),`${n('road')} дорог, ${n('bridge')} мостов`),
    L('Электричество',up(k=>k==='power')+prod.importCost*(story(c).done.includes(3)?.7:1)*(c.research?.done.includes(6)?.6:1),`содержание станций и покупка ${Math.round(prod.short.power??0)} ед. по 150 ₽`),
    L('Логистика',prod.logistics*(story(c).done.includes(2)?.75:1),'перевозка сырья и товаров; склады снижают цену'),
    L('Водоснабжение',n('water')?up(k=>k==='water'):c.people*80,n('water')?'содержание водонапорной станции':'покупка воды: 80 ₽ на жителя'),
    L('Образование',up(k=>k==='school'||k==='kinder'),'школы и детские сады'),
    L('Медицина',up(k=>k==='hospital'),'больницы'),
    L('Транспорт',up(k=>k==='busstop'),'остановки'),
    L('Обслуживание зданий',up(k=>!['road','bridge','power','water','school','kinder','hospital','busstop'].includes(k)),'жильё, бизнес, службы и природа'),
    ...e.loans.map(l=>L('Платёж по кредиту',Math.min(l.payment,l.rest*(1+l.rate/1200)),`кредит ${fmt(l.sum)} ₽, осталось ${l.left} мес.`)),
    ...(e.arrears?[L('Пеня за долги',e.arrears*.03,'3% от просроченной суммы')]:[])]
  const total=(a:Line[])=>a.reduce((s,l)=>s+l.amount,0)
  return {income,expense,incomeSum:total(income),expenseSum:total(expense),net:total(income)-total(expense),tax:total(income.slice(0,3))}
}
export const LOAN_SUMS=[500000,1000000,3000000],LOAN_TERMS=[6,12,24]
export function offer(c:City,sum:number,term:number){
  const rate=14+eco(c).loans.length*3,r=rate/1200
  return {rate,payment:Math.ceil(sum*r/(1-(1+r)**-term))}
}
export function borrow(c:City,sum:number,term:number):City|string{
  const e=eco(c)
  if(e.arrears)return 'Банк отказал: есть просроченный долг'
  if(e.loans.length>=3)return 'Не больше трёх кредитов одновременно'
  const {rate,payment}=offer(c,sum,term),loan:Loan={id:Math.max(0,...e.loans.map(l=>l.id))+1,sum,rest:sum,rate,term,left:term,payment}
  const next=record(c,sum,'Кредит',`${rate}% годовых на ${term} мес.`)
  return {...next,eco:{...eco(next),loans:[...e.loans,loan],debtLog:[{day:c.day,text:`Взят кредит ${fmt(sum)} ₽ под ${rate}%`},...e.debtLog]}}
}
/** Месячный расчёт. Нехватка денег превращается в просроченный долг. */
export function settle(c:City):City{
  const b=budget(c),e=eco(c),log=[...e.debtLog]
  let next:City={...c,stock:run(c).stock}
  for(const l of b.income)if(l.amount)next=record(next,l.amount,l.label,l.why)
  let arrears=e.arrears
  for(const l of b.expense)if(l.amount){
    const paid=Math.min(l.amount,next.money),miss=l.amount-paid
    next=record(next,-paid,l.label,miss?`${l.why}; не оплачено ${fmt(miss)} ₽`:l.why)
    arrears+=miss
  }
  if(arrears>e.arrears)log.unshift({day:c.day,text:`Просрочка выросла до ${fmt(arrears)} ₽`})
  const pay=Math.min(arrears,next.money)
  if(pay){next=record(next,-pay,'Погашение просрочки','свободный остаток казны');arrears-=pay;log.unshift({day:c.day,text:`Погашено ${fmt(pay)} ₽ просрочки`})}
  const loans=e.loans.flatMap(l=>{
    const rest=l.left<=1?0:Math.max(0,Math.round(l.rest*(1+l.rate/1200)-l.payment))
    if(!rest){log.unshift({day:c.day,text:`Кредит ${fmt(l.sum)} ₽ закрыт по графику`});return []}
    return [{...l,rest,left:l.left-1}]
  })
  const m=mood(c),debt=arrears+loans.reduce((s,l)=>s+l.rest,0)
  return {...next,eco:{...eco(next),loans,arrears,debtLog:log.slice(0,50),months:[...e.months,{day:c.day,income:b.incomeSum,expense:b.expenseSum,tax:b.tax,balance:next.money,debt,mood:Math.round((m.people+m.business)/2)}].slice(-24)}}
}
