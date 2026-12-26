import {City,Kind,SIZE,at,inTerritory,record} from './CityData'
export const CATS=['Жильё','Коммерция','Инфраструктура','Социальные','Природа','Сельское хозяйство','Производство']
type Def={name:string;cat:string;cost:number;w:number;h:number;upkeep:number;income:number;beds:number;desc:string}
const d=(cat:number,name:string,cost:number,w:number,h:number,upkeep:number,income:number,beds:number,desc:string):Def=>({cat:CATS[cat],name,cost:cost*1000,w,h,upkeep,income,beds,desc})
export const BUILDINGS:Record<Kind,Def>={
 house:d(0,'Маленький дом',120,1,1,1000,0,50,'Дом для нескольких семей'),
 bighouse:d(0,'Большой дом',220,2,1,1800,0,90,'Просторный частный дом'),
 apartments:d(0,'Многоквартирный дом',800,2,2,7000,0,300,'Четыре этажа квартир'),
 complex:d(0,'Жилой комплекс',2500,3,3,20000,0,900,'Квартал высоких домов'),
 shop:d(1,'Продуктовый',300,1,1,6000,35000,0,'Товары рядом с домом'),
 cafe:d(1,'Кафе',250,1,1,5000,28000,0,'Кофе и выпечка'),
 restaurant:d(1,'Ресторан',550,2,1,12000,60000,0,'Ужины для горожан'),
 mall:d(1,'Торговый центр',2200,3,2,45000,220000,0,'Много магазинов под одной крышей'),
 farm:d(5,'Овощная ферма',200,1,1,4000,0,0,'Выращивает овощи'),
 wheat:d(5,'Пшеничное поле',100,2,2,2000,0,0,'Пшеница для мельницы'),
 orchard:d(5,'Фруктовый сад',140,2,2,3000,0,0,'Фрукты'),
 greenhouse:d(5,'Теплица',220,2,1,5000,0,0,'Овощи и фрукты круглый год'),
 ranch:d(5,'Животноводческая ферма',260,2,2,6000,0,0,'Молоко и мясо, нужен корм'),
 warehouse:d(6,'Склад',180,2,1,3000,0,0,'+500 мест и дешевле перевозки'),
 lumber:d(6,'Лесозаготовка',150,2,1,4000,0,0,'Древесина'),
 quarry:d(6,'Карьер',180,2,2,5000,0,0,'Камень'),
 mine:d(6,'Рудник',300,2,2,8000,0,0,'Металл, расходует топливо'),
 oil:d(6,'Нефтебаза',350,2,1,8000,0,0,'Топливо'),
 mill:d(6,'Мельница',200,1,1,4000,0,0,'Пшеница → мука'),
 bakery:d(6,'Пекарня',180,1,1,4000,0,0,'Мука → хлеб'),
 dairy:d(6,'Молочный завод',250,2,1,6000,0,0,'Молоко → молочная продукция'),
 sawmill:d(6,'Лесопилка',220,2,1,5000,0,0,'Древесина и камень → стройматериалы'),
 factory:d(1,'Завод',900,3,2,15000,110000,0,'Много рабочих мест, загрязняет воздух'),
 stadium:d(4,'Стадион',900,3,3,15000,0,0,'Досуг для всего района. Награда за задание'),
 technopark:d(6,'Технопарк',1200,3,2,20000,90000,0,'Высокие технологии. Награда за задание'),
 rail:d(2,'Вокзал',800,3,2,12000,0,0,'Железная дорога для жителей'),
 metro:d(2,'Станция метро',1500,2,2,25000,0,0,'Транспорт на большом радиусе'),
 solar:d(2,'Солнечная станция',600,2,2,4000,0,0,'Энергия без топлива'),
 wind:d(2,'Ветряк',500,1,1,3000,0,0,'Энергия; на холме в 1,5 раза больше'),
 university:d(3,'Университет',2000,3,3,45000,0,0,'Наука и образование'),
 lab:d(3,'Научный центр',700,2,2,15000,0,0,'+8 очков исследований в месяц'),
 road:d(2,'Дорога',15,1,1,500,0,0,'Соединяет здания'),
 bridge:d(2,'Мост',75,1,1,1500,0,0,'Переход через воду'),
 power:d(2,'Электростанция',1500,2,2,30000,0,0,'Снабжает город энергией'),
 water:d(2,'Водонапорная станция',900,2,2,18000,0,0,'Ставится у воды (до 3 клеток)'),
 busstop:d(2,'Остановка',50,1,1,1000,0,0,'Общественный транспорт'),
 school:d(3,'Школа',1200,3,2,18000,0,0,'Образование для детей'),
 hospital:d(3,'Больница',1800,3,2,25000,0,0,'Медицинская помощь'),
 kinder:d(3,'Детский сад',600,2,2,9000,0,0,'Присмотр за малышами'),
 police:d(3,'Полиция',700,2,1,10000,0,0,'Порядок на улицах'),
 fire:d(3,'Пожарная часть',700,2,1,10000,0,0,'Защита от пожаров'),
 tree:d(4,'Деревья',3,1,1,0,0,0,'Небольшая роща'),
 park:d(4,'Парк',200,2,2,4000,0,0,'Ускоряет приток жителей'),
 square:d(4,'Сквер',60,1,1,2000,0,0,'Зелёный уголок'),
 lake:d(4,'Озеро',150,2,2,1000,0,0,'Декоративный водоём'),
 decor:d(4,'Фонтан',40,1,1,500,0,0,'Украшение улиц')}
/** здание → номер задания, которое его открывает */
export const LOCKS:Partial<Record<Kind,number>>={stadium:0,technopark:1}
import {lockReason,has} from './ResearchSystem'
export type Tool='inspect'|'demolish'|'district'|Kind
const FLAT:Kind[]=['road','bridge','tree','park','square','lake','decor']
export const needsRoad=(k:Kind)=>!FLAT.includes(k)
export const requirements=(k:Kind)=>k==='bridge'?'Только на воде':'Свободная суша в черте города'+(needsRoad(k)?', дорога рядом':'')+(k==='water'?', вода рядом':'')
export const size=(k:Kind,rot=false)=>{const {w,h}=BUILDINGS[k];return rot?{w:h,h:w}:{w,h}}
const area=(x:number,y:number,w:number,h:number)=>Array.from({length:w*h},(_,i)=>[x+i%w,y+Math.floor(i/w)])
const inside=(x:number,y:number)=>x>=0&&y>=0&&x<SIZE&&y<SIZE
/** null, если разместить можно, иначе причина. */
export function problem(c:City,k:Kind,x:number,y:number,rot=false):string|null{
 const tech=lockReason(c,k);if(tech)return tech
 const lock=LOCKS[k]
 if(lock!==undefined&&!c.story?.done.includes(lock))return 'Здание откроется после выполнения задания'
 const {w,h}=size(k,rot),cells=area(x,y,w,h)
 for(const [a,b] of cells){
  if(!inside(a,b)||!inTerritory(a,b,c.research?.land))return 'За чертой города'
  const t=c.tiles[at(a,b)]
  if(t.b)return 'Участок занят'
  if(t.f==='hill'&&!['road','quarry','mine','wind','tree','park'].includes(k))return 'На холме это не построить'
  if(k==='bridge'?!t.water:t.water)return k==='bridge'?'Мост строится только на воде':'Здесь вода'
 }
 const near=(r:number,test:(i:number)=>boolean)=>cells.some(([a,b])=>area(a-r,b-r,2*r+1,2*r+1).some(([p,q])=>inside(p,q)&&(r>1||p===a||q===b)&&test(at(p,q))))
 if(needsRoad(k)&&!near(1,i=>c.tiles[i].b==='road'))return 'Нужна дорога рядом'
 if(k==='mine'&&!near(2,i=>c.tiles[i].f==='ore'))return 'Рудник нужен рядом с месторождением'
 if(k==='water'&&!near(3,i=>c.tiles[i].water))return 'Нужна вода рядом'
 if(c.money<BUILDINGS[k].cost)return 'Не хватает денег в казне'
 return null
}
export function place(c:City,k:Kind,x:number,y:number,rot=false):City|string{
 const why=problem(c,k,x,y,rot);if(why)return why
 const need=Math.ceil(BUILDINGS[k].cost/100000),have=Math.floor(c.stock?.materials??0),used=have>=need?need:0
 const price=BUILDINGS[k].cost*(used?.85:1)*(1-.05*(c.gov?.funding[1]??0))*(k==='bridge'&&has(c,3)?.5:1)
 const tiles=c.tiles.slice(),ref=at(x,y),{w,h}=size(k,rot)
 for(const [a,b] of area(x,y,w,h))tiles[at(a,b)]={d:tiles[at(a,b)].d,f:tiles[at(a,b)].f,water:tiles[at(a,b)].water,b:k==='bridge'?'road':k,ref,rot}
 return record({...c,tiles,stock:used?{...c.stock,materials:have-used}:c.stock},-price,'Строительство',BUILDINGS[k].name+(used?`: свои стройматериалы (${used}), скидка 15%`:''))
}
export const anchor=(c:City,i:number)=>c.tiles[i].ref??i
export const kindAt=(c:City,i:number):Kind|undefined=>{const t=c.tiles[i];return t.b==='road'&&t.water?'bridge':t.b}
export const objects=(c:City)=>c.tiles.flatMap((t,i)=>t.b&&anchor(c,i)===i?[{i,kind:kindAt(c,i)!,rot:!!t.rot}]:[])
/** Возврат 50% цены; расчистка деревьев платная, без возврата. */
export const refund=(k:Kind)=>k==='tree'?-2000:BUILDINGS[k].cost/2
export function demolish(c:City,i:number):City|string{
 const k=kindAt(c,i);if(!k)return 'Здесь нечего сносить'
 const money=c.money+refund(k);if(money<0)return 'Не хватает денег в казне'
 const root=anchor(c,i)
 if(c.player?.owned.includes(root))return 'Это ваша личная недвижимость: сначала продайте её'
 return record({...c,tiles:c.tiles.map((t,j)=>t.b&&anchor(c,j)===root?{water:t.water,d:t.d,f:t.f}:t)},refund(k),'Снос',BUILDINGS[k].name+(k==='tree'?': расчистка':': возврат 50%'))
}
export const count=(c:City,k:Kind)=>objects(c).filter(o=>o.kind===k).length
