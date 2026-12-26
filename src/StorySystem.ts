import {City,Kind,Mod,SIZE,at,gov,player,publish,record,story} from './CityData'
import {BUILDINGS,anchor,count,objects,problem,size} from './BuildingSystem'
import {labor,summary} from './PopulationSystem'
import {run} from './ProductionSystem'
type Choice={label:string;cost:number;result:string;mods?:[Mod['type'],number,number][];lose?:boolean;people?:number;factory?:boolean}
export type Event={title:string;text:string;art:[string,string];when:(c:City)=>boolean;choices:Choice[]}
const homes=(c:City)=>objects(c).filter(o=>BUILDINGS[o.kind].beds)
const nearRiver=(c:City)=>objects(c).filter(o=>!['road','bridge','tree','lake'].includes(o.kind)&&c.tiles.some((t,i)=>t.water&&!t.b&&Math.abs(i%SIZE-o.i%SIZE)<=4&&Math.abs(Math.floor(i/SIZE)-Math.floor(o.i/SIZE))<=1))
const burnable=(c:City)=>objects(c).filter(o=>BUILDINGS[o.kind].beds||BUILDINGS[o.kind].income)
const factorySite=(c:City)=>Array.from({length:SIZE*SIZE},(_,i)=>i).find(i=>!problem({...c,money:1e12},'factory',i%SIZE,Math.floor(i/SIZE)))
const month=(c:City)=>new Date(Date.UTC(2027,0,1+c.day)).getUTCMonth()
export const EVENTS:Event[]=[
 {title:'Наводнение',text:'Река вышла из берегов рядом с постройками.',art:['#8aa9b8','#4f86a0'],when:c=>month(c)>=2&&month(c)<=5&&nearRiver(c).length>0,choices:[
  {label:'Построить временную дамбу',cost:150000,result:'Дамба удержала воду'},{label:'Только эвакуация',cost:0,result:'Вода разрушила постройку у реки',lose:true,mods:[['happy',-5,3]]}]},
 {title:'Пожар',text:'Загорелось здание в жилой или деловой застройке.',art:['#5d5a66','#d9602f'],when:c=>burnable(c).length>0,choices:[
  {label:'Вызвать подмогу из соседнего города',cost:80000,result:'Пожар потушен'},{label:'Справляться своими силами',cost:0,result:'Без пожарной части здание сгорело',lose:true,mods:[['happy',-4,3]]}]},
 {title:'Экономический кризис',text:'Спрос в стране падает.',art:['#9a9aa2','#6d6a66'],when:c=>c.day>365,choices:[
  {label:'Пакет помощи бизнесу',cost:200000,result:'Бизнес пережил спад легче',mods:[['demand',-8,6]]},{label:'Переждать',cost:0,result:'Продажи компаний и доходы упали',mods:[['demand',-25,6],['cash',-20000,6]]}]},
 {title:'Приток туристов',text:'О ваших местах отдыха написали путеводители.',art:['#a9d4e0','#e7b75c'],when:c=>count(c,'park')+count(c,'cafe')+count(c,'restaurant')>0&&summary(c).happy>=50,choices:[
  {label:'Устроить фестиваль',cost:100000,result:'Гости в восторге',mods:[['cash',60000,4],['demand',15,4],['happy',4,4]]},{label:'Ничего особенного',cost:0,result:'Город немного заработал',mods:[['cash',20000,3]]}]},
 {title:'Крупное предприятие',text:'Производитель хочет открыть завод на свободном участке.',art:['#b8c4c9','#77756d'],when:c=>labor(c).unemployment>15&&factorySite(c)!==undefined,choices:[
  {label:'Оплатить подключение',cost:250000,result:'Завод открылся, появились рабочие места',factory:true},{label:'Отказать',cost:0,result:'Жители разочарованы',mods:[['happy',-3,3]]}]},
 {title:'Рост цен на ресурсы',text:'Подорожали энергия и топливо, которые город покупает.',art:['#c9c2ae','#a98255'],when:c=>(run(c).short.power??0)>0,choices:[
  {label:'Компенсировать жителям',cost:120000,result:'Жители довольны',mods:[['cash',-15000,4],['happy',2,4]]},{label:'Переложить на платежи',cost:0,result:'Счета выросли',mods:[['happy',-6,4]]}]},
 {title:'Дефицит продуктов',text:'Местных продуктов заметно меньше, чем нужно жителям.',art:['#e4d3b5','#b5553f'],when:c=>c.people>0&&run(c).food<.5,choices:[
  {label:'Закупить продовольствие',cost:90000,result:'Полки снова полны'},{label:'Ждать поставок',cost:0,result:'Очереди и недовольство',mods:[['happy',-7,3]]}]},
 {title:'Поломка инфраструктуры',text:'Авария на дорожной и инженерной сети.',art:['#c4bfb2','#e0a13a'],when:c=>count(c,'road')>0,choices:[
  {label:'Срочный ремонт',cost:100000,result:'Всё починили за неделю'},{label:'Ремонт по частям',cost:0,result:'Неудобства и лишние расходы',mods:[['cash',-25000,5],['happy',-3,5]]}]},
 {title:'Недовольство населения',text:'Жители вышли на площадь с требованиями.',art:['#d6c7c0','#9c4a42'],when:c=>c.people>0&&summary(c).happy<55,choices:[
  {label:'Выделить деньги на нужды кварталов',cost:150000,result:'Напряжение спало',mods:[['happy',8,6]]},{label:'Не реагировать',cost:0,result:'Часть жителей уехала',people:-20,mods:[['happy',-4,3]]}]},
 {title:'Инвестиционное предложение',text:'Инвестор предлагает деньги в обмен на льготы на год.',art:['#cfe0c8','#4f7d55'],when:c=>c.day>60&&!c.eco?.arrears&&objects(c).some(o=>BUILDINGS[o.kind].income),choices:[
  {label:'Принять: +500 000 ₽, потом −45 000 ₽/мес',cost:-500000,result:'Инвестиции получены',mods:[['cash',-45000,12]]},{label:'Отказаться',cost:0,result:'Бюджет без обязательств'}]}]
export function choose(c:City,k:number):City|string{
 const s=story(c);if(s.active===undefined)return 'Нет активного события'
 const e=EVENTS[s.active],o=e.choices[k]
 if(o.cost>0&&c.money<o.cost)return 'Не хватает денег в казне'
 let next:City={...c,story:{...s,active:undefined,mods:[...s.mods,...(o.mods??[]).map(([type,value,left])=>({type,value,left,why:e.title}))]}}
 if(o.cost)next=record(next,-o.cost,'Событие: '+e.title,o.label)
 if(o.people)next={...next,people:Math.max(0,next.people+o.people)}
 let result=o.result
 if(o.lose){
  // Пожарная часть спасает здание от огня.
  if(e.title==='Пожар'&&count(c,'fire'))result='Пожарная часть успела, здание спасено'
  else{
   const list=e.title==='Пожар'?burnable(c):nearRiver(c),hit=list[c.day%list.length]
   if(hit){result+=': '+BUILDINGS[hit.kind].name
    const p=player(next)
    next={...next,tiles:next.tiles.map((t,i)=>t.b&&anchor(next,i)===hit.i?{water:t.water,d:t.d,f:t.f}:t),player:{...p,owned:p.owned.filter(i=>i!==hit.i)}}}
  }
 }
 const i=o.factory?factorySite(next):undefined
 if(i!==undefined){const {w,h}=size('factory'),tiles=next.tiles.slice()
  for(let a=0;a<w;a++)for(let b=0;b<h;b++){const j=at(i%SIZE+a,Math.floor(i/SIZE)+b);tiles[j]={...tiles[j],b:'factory',ref:i,rot:false}}
  next={...next,tiles}}
 return publish(next,e.title,`Решение мэрии: ${o.label.toLowerCase()}. ${result}.`)
}
const has=(c:City,k:Kind)=>Math.min(1,count(c,k))
export const QUESTS=[
 {name:'Построить 10 жилых домов',goal:10,now:(c:City)=>homes(c).length,money:200000,xp:100,reward:'здание «Стадион»',badge:'Застройщик'},
 {name:'Население 1 000 человек',goal:1000,now:(c:City)=>c.people,money:500000,xp:300,reward:'здание «Технопарк»',badge:'Большой город'},
 {name:'Открыть 3 своих предприятия',goal:3,now:(c:City)=>c.companies?.length??0,money:150000,xp:150,reward:'технология логистики: перевозки −25%',badge:'Предприниматель'},
 {name:'Построить больницу',goal:1,now:(c:City)=>has(c,'hospital'),money:200000,xp:200,reward:'технология энергосбережения: покупка энергии −30%',badge:'Забота о здоровье'},
 {name:'3 месяца подряд доходы выше расходов',goal:3,now:(c:City)=>(c.eco?.months??[]).slice(-3).filter(m=>m.income>m.expense).length,money:100000,xp:100,reward:'опыт и деньги',badge:'Крепкий бюджет'},
 {name:'Создать промышленный район с заводом',goal:1,now:(c:City)=>objects(c).some(o=>o.kind==='factory'&&c.districts?.find(d=>d.id===c.tiles[o.i].d)?.type===2)?1:0,money:250000,xp:200,reward:'цифровая мэрия: налог на доходы +5%',badge:'Индустриализация'}]
export const mayorLevel=(xp:number)=>1+Math.floor(xp/250)
export function checkQuests(c:City):City{
 let next=c
 QUESTS.forEach((q,k)=>{
  const s=story(next);if(s.done.includes(k)||q.now(next)<q.goal||!gov(next).office)return
  next=record({...next,story:{...s,done:[...s.done,k],xp:s.xp+q.xp}},q.money,'Награда за задание',q.name)
  next=publish(next,'Достижение: '+q.badge,`Выполнено задание «${q.name}». Награда: ${q.reward}.`)
 })
 return next
}
/** Детерминированная «случайность»: одна и та же партия воспроизводима. */
const roll=(c:City,salt:number)=>{const v=Math.sin(c.day*12.9898+c.people*78.233+salt)*43758.5453;return v-Math.floor(v)}
export function storyMonth(before:City,c:City):City{
 const s=story(c)
 let next:City={...c,story:{...s,mods:s.mods.flatMap(m=>m.left>1?[{...m,left:m.left-1}]:[])}}
 for(const l of c.eco?.ledger??[])if(l.label==='Строительство'&&l.amount<=-500000&&before.day-l.day<31)next=publish(next,'Новостройка',`В городе построено: ${l.why.split(':')[0]}.`)
 const a=Math.floor(before.people/100),b=Math.floor(next.people/100)
 if(a!==b)next=publish(next,b>a?'Город растёт':'Жители уезжают',`В городе ${next.people} жителей.`)
 if(gov(next).log[0]!==gov(before).log[0])next=publish(next,'Из мэрии',gov(next).log[0])
 if((next.eco?.arrears??0)>(before.eco?.arrears??0))next=publish(next,'Долги казны','Город не смог оплатить все счета.')
 next=checkQuests(next)
 const st=story(next)
 if(st.active===undefined&&roll(next,1)<.35){
  // Одно и то же событие — не чаще раза в год.
  const open=EVENTS.map((_,k)=>k).filter(k=>c.day-(st.last[k]??-999)>365&&EVENTS[k].when(next))
  if(open.length){const k=open[Math.floor(roll(next,2)*open.length)]
   next={...next,story:{...st,active:k,last:{...st.last,[k]:c.day}}}
   // Без должности решения принимает соперник.
   if(!gov(next).office)next=choose(next,EVENTS[k].choices.length-1) as City}
 }
 return next
}
