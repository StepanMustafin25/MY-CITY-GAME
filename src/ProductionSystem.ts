import {cached} from './cache'
import {City,Kind} from './CityData'
import {BUILDINGS,objects} from './BuildingSystem'
import {labor} from './PopulationSystem'
export const RES:Record<string,[string,number]>={wheat:['Пшеница',400],veg:['Овощи',900],fruit:['Фрукты',1100],milk:['Молоко',900],meat:['Мясо',2000],wood:['Древесина',500],stone:['Камень',500],metal:['Металл',1500],fuel:['Топливо',1200],power:['Электроэнергия',150],flour:['Мука',900],bread:['Хлеб',700],dairy:['Молочная продукция',1600],materials:['Стройматериалы',1800]}
type Flow=Partial<Record<string,number>>
/** Порядок важен: сырьё раньше переработки. */
export const RECIPES:[Kind,Flow,Flow][]=[['oil',{},{fuel:30}],['power',{fuel:20},{power:400}],['wheat',{},{wheat:30}],['farm',{},{veg:20}],['orchard',{},{fruit:25}],['greenhouse',{power:10},{veg:30,fruit:12}],['ranch',{wheat:10},{milk:24,meat:12}],['lumber',{},{wood:30}],['quarry',{},{stone:30}],['mine',{fuel:5},{metal:20}],['mill',{wheat:20},{flour:16}],['bakery',{flour:16},{bread:32}],['dairy',{milk:20},{dairy:18}],['sawmill',{wood:20,stone:5},{materials:15}],['factory',{metal:10},{}],['solar',{},{power:150}],['wind',{},{power:100}]]
const PER_PERSON:Flow={bread:.1,veg:.06,fruit:.04,dairy:.04,meat:.02}
export const run=cached(runRaw)
function runRaw(c:City){
  const o=objects(c),staff=labor(c).staffing,month=new Date(Date.UTC(2027,0,1+c.day)).getUTCMonth()
  const season=month<2||month===11?.6:month>4&&month<8?1.3:1
  const stock:Record<string,number>={...c.stock},made:Flow={},used:Flow={},sold:Flow={},out:Flow={},short:Flow={}
  const add=(m:Flow,k:string,n:number)=>m[k]=(m[k]??0)+n
  const demandPower=Math.round(c.people*.5+o.length*2)
  let turnover=0,moved=0,bonus=0
  for(const [kind,need,give] of RECIPES)for(const b of o.filter(x=>x.kind===kind)){
    let part=staff
    for(const [r,n] of Object.entries(need)){
      const can=Math.min(1,(stock[r]??0)/n!)
      if(can<1&&r!=='power')add(short,r,n!*(1-can))
      if(r!=='power')part=Math.min(part,staff*can)
    }
    for(const [r,n] of Object.entries(need))if(r!=='power'){const q=n!*part;stock[r]=(stock[r]??0)-q;add(used,r,q);turnover+=q*RES[r][1];moved+=q}
    const farm=['wheat','farm','orchard','greenhouse','ranch'].includes(kind)
    const zone=c.districts?.find(d=>d.id===c.tiles[b.i].d)?.type
    const tech=(n:number)=>c.research?.done.includes(n),hill=c.tiles[b.i].f==='hill'
    const boost=(tech(7)&&!farm?1.2:1)*(hill&&(kind==='wind'||kind==='quarry')?1.5:1)
    const field=(farm&&kind!=='greenhouse'?season:1)*(farm&&zone===3?1.25:1)
    for(const [r,n] of Object.entries(give)){const q=n!*part*field*boost;stock[r]=(stock[r]??0)+q;add(made,r,q);if(r!=='power')moved+=q}
    if(kind==='factory'&&part>0)bonus+=BUILDINGS.factory.income*.3*(part/Math.max(staff,.01))
  }
  // Электричество не хранится: дефицит покупаем, излишки продаём.
  const supply=stock.power??0;stock.power=0;used.power=Math.min(supply,demandPower)
  const importPower=Math.max(0,demandPower-supply),exportPower=Math.max(0,supply-demandPower)
  if(importPower)short.power=importPower
  // Продажи населению: ограничены торговыми точками.
  let shelf=o.reduce((s,x)=>s+(x.kind==='shop'?100:x.kind==='mall'?400:0),0)*staff,retail=0,want=0,got=0
  for(const [r,rate] of Object.entries(PER_PERSON)){
    const demand=c.people*rate!,q=Math.min(demand,stock[r]??0,shelf);want+=demand;got+=q;shelf-=q
    stock[r]=(stock[r]??0)-q;sold[r]=q;if(demand-q>=1)add(short,r,demand-q)
    retail+=q*RES[r][1]*(1+.4*(1-q/Math.max(1,demand)))
  }
  const warehouses=o.filter(x=>x.kind==='warehouse').length,capacity=100+500*warehouses
  const total=()=>Object.values(stock).reduce((a,b)=>a+b,0)
  const ratio=c.keep?Math.min(1,capacity/Math.max(1,total())):0
  let exported=exportPower*RES.power[1]*.6
  for(const r in stock){const q=stock[r]*(1-ratio);if(q>0){stock[r]-=q;out[r]=q;exported+=q*RES[r][1]*.6*(1-Math.min(.4,q/400))}}
  const logistics=(c.research?.done.includes(1)?.7:1)*(c.research?.done.includes(9)?.75:1)*moved*(warehouses?Math.max(40,90-warehouses*20):120)
  turnover+=retail+exported+bonus
  return {stock,made,used,sold,out,short,capacity,stored:total(),turnover,retail,exported,logistics,importCost:importPower*RES.power[1],food:want?got/want:0}
}
