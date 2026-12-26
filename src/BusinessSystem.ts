import {City,Company,eco,mod,pay,player} from './CityData'
import {BUILDINGS,kindAt,objects} from './BuildingSystem'
import {capacity,labor,summary} from './PopulationSystem'
export const FIELDS=['Розничная торговля','Общепит','Производство','Строительство','Сельское хозяйство','IT','Транспорт','Недвижимость','Туризм']
export const FORMS=[{name:'ИП',min:50000,branches:1,taxRate:.8},{name:'ООО',min:200000,branches:5,taxRate:1},{name:'АО',min:1000000,branches:20,taxRate:1.1}]
export const COST={level:200000,equipment:100000,branch:150000}
export const maxStaff=(f:Company)=>f.branches*(5+5*f.level)
export const assets=(f:Company)=>f.balance+f.equipment*COST.equipment+(f.branches-1)*COST.branch+(f.level-1)*COST.level
/** Месячный спрос отрасли в ₽ по состоянию города. */
export function demand(c:City,field:number){
  const s=summary(c),n=(...k:string[])=>objects(c).filter(o=>k.includes(o.kind)).length
  const built=(c.eco?.ledger??[]).filter(l=>l.label==='Строительство'&&c.day-l.day<62).reduce((a,l)=>a-l.amount,0)
  return [c.people*600,c.people*350,200000+n('factory','mill','bakery','dairy','sawmill')*150000,80000+built*.2,100000+n('farm','wheat','orchard','greenhouse','ranch')*60000,
    c.people*250+n('school')*100000,c.people*150+n('busstop')*40000,Math.max(0,capacity(c)-c.people)*500+s.happy*2000,(n('park','square','restaurant','cafe','lake','decor')*40000+50000)*s.happy/60][field]
}
export function month(c:City){
  const list=c.companies??[],biz=eco(c).bizTax,happy=summary(c).happy
  const mood=Math.max(0,Math.min(1,((c.gov?.support??0)*8+90-(biz-15)*2-(eco(c).propTax-1)*8-(eco(c).arrears?20:0))/90))
  const power=(f:Company)=>f.staff*16000*(1+.15*f.equipment)*(1+.1*(f.level-1))*Math.max(.6,Math.min(1.2,f.wage/8000))*Math.max(.1,1-f.price/100*1.5)
  let tax=0,divTax=0
  const results=list.map(f=>{
    const capacityOf=power(f),total=list.filter(x=>x.field===f.field).reduce((a,x)=>a+power(x),0)
    const sales=Math.min(capacityOf,demand(c,f.field)*mood*Math.max(0,1+mod(c,'demand')/100)*(c.gov?.programs.includes(3)?1.1:1)*(total?capacityOf/total:0))
    const revenue=Math.round(sales*(1+f.price/100))
    const cost=Math.round(f.staff*f.wage+(f.branches-1)*10000+f.equipment*1000+sales*.3)
    const t=Math.round(Math.max(0,revenue-cost)*biz/100*FORMS[f.form].taxRate),profit=revenue-cost-t
    const dividend=Math.round(Math.max(0,Math.min(profit,f.balance+profit))*f.payout/100)
    tax+=t;divTax+=Math.round(dividend*c.tax/100)
    return {revenue,cost,profit,dividend}
  })
  const p=player(c),fill=capacity(c)?Math.min(1,c.people/capacity(c)):0
  const rent=Math.round(p.owned.reduce((a,i)=>{const k=kindAt(c,i);return a+(k?BUILDINGS[k].cost*(.008*fill*happy/50-eco(c).propTax/100*.3):0)},0))
  return {results,tax,divTax,rent}
}
/** before — состояние на конец месяца; next — город после расчёта казны. */
export function settleBusiness(before:City,next:City):City{
  const m=month(before)
  const companies=(next.companies??[]).map((f,i)=>{
    const r=m.results[i],balance=f.balance+r.profit-r.dividend
    // Нечем платить — часть сотрудников увольняется.
    return {...f,last:r,balance:Math.max(0,balance),staff:balance<0?Math.max(0,f.staff-Math.ceil(-balance/f.wage)):f.staff}
  })
  let c:City={...next,companies}
  const paid=eco(c).arrears<=eco(before).arrears
  if(paid&&(before.gov?.office??true))c=pay(c,40000,'Зарплата мэра')
  const div=m.results.reduce((a,r)=>a+r.dividend,0)
  if(div)c=pay(c,div-m.divTax,'Дивиденды (после налога)')
  if(m.rent)c=pay(c,m.rent,'Аренда вашей недвижимости')
  return c
}
export function register(c:City,f:Pick<Company,'name'|'logo'|'field'|'form'>,capital:number):City|string{
  if(!f.name.trim())return 'Введите название'
  if(capital<FORMS[f.form].min)return `Для ${FORMS[f.form].name} нужно не меньше ${FORMS[f.form].min.toLocaleString('ru-RU')} ₽`
  if(player(c).money<capital)return 'Не хватает личных денег'
  const list=c.companies??[],company:Company={...f,name:f.name.trim(),id:Math.max(0,...list.map(x=>x.id))+1,balance:capital,level:1,staff:0,wage:8000,price:0,equipment:0,branches:1,payout:25}
  return pay({...c,companies:[...list,company]},-capital,'Капитал: '+company.name)
}
export function develop(c:City,id:number,what:'level'|'equipment'|'branch'|'hire'|'fire'|'invest'):City|string{
  const f=c.companies!.find(x=>x.id===id)!,set=(p:Partial<Company>)=>({...c,companies:c.companies!.map(x=>x.id===id?{...x,...p}:x)})
  if(what==='invest')return player(c).money<100000?'Не хватает личных денег':pay(set({balance:f.balance+100000}),-100000,'Инвестиция: '+f.name)
  if(what==='fire')return set({staff:Math.max(0,f.staff-5)})
  if(what==='hire'){
    const j=labor(c),n=Math.min(5,maxStaff(f)-f.staff,j.workforce-j.jobs)
    return n>0?set({staff:f.staff+n}):f.staff>=maxStaff(f)?'Штат заполнен: откройте филиал или повысьте уровень':'В городе нет свободных работников'
  }
  if(what==='branch'&&f.branches>=FORMS[f.form].branches)return 'Предел филиалов для этой формы'
  if(what==='level'&&f.level>=5)return 'Максимальный уровень'
  const price=what==='level'?COST.level*f.level:COST[what]
  if(f.balance<price)return 'Не хватает денег на счёте компании'
  return set({balance:f.balance-price,...(what==='level'?{level:f.level+1}:what==='equipment'?{equipment:f.equipment+1}:{branches:f.branches+1})})
}
export function trade(c:City,i:number):City|string{
  const p=player(c),k=kindAt(c,i)
  if(!k||!BUILDINGS[k].beds)return 'Это не жилой объект'
  const price=BUILDINGS[k].cost,own=p.owned.includes(i)
  if(!own&&p.money<price)return 'Не хватает личных денег'
  return pay({...c,player:{...p,owned:own?p.owned.filter(x=>x!==i):[...p.owned,i]}},own?price*.9:-price,(own?'Продажа: ':'Покупка: ')+BUILDINGS[k].name)
}
