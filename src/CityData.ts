export const SIZE=28
export type Kind='factory'|'rail'|'metro'|'solar'|'wind'|'university'|'lab'|'stadium'|'technopark'|'wheat'|'orchard'|'greenhouse'|'ranch'|'warehouse'|'lumber'|'quarry'|'mine'|'oil'|'mill'|'bakery'|'dairy'|'sawmill'|'road'|'bridge'|'house'|'bighouse'|'apartments'|'complex'|'shop'|'cafe'|'restaurant'|'mall'|'farm'|'power'|'water'|'busstop'|'school'|'hospital'|'kinder'|'police'|'fire'|'tree'|'park'|'square'|'lake'|'decor'
export type Tile={water:boolean;b?:Kind;ref?:number;f?:'hill'|'ore';rot?:boolean;d?:number}
export type City={version:1;name:string;day:number;money:number;people:number;tax:number;tiles:Tile[];eco?:Eco;research?:{points:number;done:number[];land:number[]};built?:number;story?:Story;gov?:Gov;companies?:Company[];player?:Player;stock?:Record<string,number>;keep?:boolean;districts?:District[];flow?:{born:number;came:number;left:number}}
export type District={id:number;name:string;type:number}
export type Loan={id:number;sum:number;rest:number;rate:number;term:number;left:number;payment:number}
export type Op={day:number;label:string;amount:number;why:string;after:number}
export type Month={day:number;income:number;expense:number;tax:number;balance:number;debt:number;mood:number}
export type Eco={bizTax:number;propTax:number;loans:Loan[];ledger:Op[];months:Month[];debtLog:{day:number;text:string}[];arrears:number}
export const eco=(c:City):Eco=>c.eco??{bizTax:15,propTax:1,loans:[],ledger:[],months:[],debtLog:[],arrears:0}
/** Любое движение денег проходит здесь и получает обоснование. */
export function record(c:City,amount:number,label:string,why:string):City{
  const e=eco(c),money=c.money+amount
  return {...c,money,built:label==='Строительство'||label==='Муниципальный проект'?c.day:c.built,eco:{...e,ledger:[{day:c.day,label,amount,why,after:money},...e.ledger].slice(0,150)}}
}
export const at=(x:number,y:number)=>y*SIZE+x
export function newCity():City{
  const tiles:Tile[]=Array.from({length:SIZE*SIZE},(_,i)=>{
    const x=i%SIZE,y=Math.floor(i/SIZE),water=x===13||x===14
    const forest=!water&&(x<3||x>16||y<3)&&(x*7+y*11)%5<3
    const p=PARCELS.findIndex(a=>within(a,x,y))
    const r=(x*7+y*11)%9
    const f=p===2&&r<3?'hill' as const:p===3&&r<2?'ore' as const:undefined
    const wild=(p===0&&r<6)||(p===1&&y===14)
    return {water:water||(p===1&&y===14),f:water?undefined:f,b:wild&&p===0?'tree':forest&&p<0?'tree':undefined}
  })
  const put=(b:Kind,list:[number,number][])=>list.forEach(([x,y])=>tiles[at(x,y)].b=b)
  for(let i=4;i<=16;i++)put('road',[[i,10]])
  for(let i=5;i<=15;i++)put('road',[[8,i]])
  put('house',[[5,9],[6,9],[7,9],[9,9],[10,9],[5,11],[6,11],[7,11]])
  put('shop',[[9,11]])
  put('farm',[[7,13],[7,14],[9,13]])
  return {version:1,name:'Новоград',day:0,money:2_000_000,people:350,tax:13,tiles}
}
export type Company={id:number;name:string;logo:number;field:number;form:number;balance:number;level:number;staff:number;wage:number;price:number;equipment:number;branches:number;payout:number;last?:{revenue:number;cost:number;profit:number;dividend:number}}
export type Player={money:number;owned:number[];log:{day:number;label:string;amount:number}[]}
export const player=(c:City):Player=>c.player??{money:500000,owned:[],log:[]}
export function pay(c:City,amount:number,label:string):City{
  const p=player(c)
  return {...c,player:{...p,money:p.money+amount,log:[{day:c.day,label,amount},...p.log].slice(0,50)}}
}
export type Gov={funding:number[];tariffs:number[];support:number;programs:number[];projects:{id:number;left:number}[];done:number[];promise?:{need:number;target:number;left:number};kept:number;broken:number;months:number;office:boolean;campaign:boolean;log:string[]}
export const gov=(c:City):Gov=>c.gov??{funding:[0,0,0,0,0,0,0],tariffs:[100,100,100],support:0,programs:[],projects:[],done:[],kept:0,broken:0,months:24,office:true,campaign:false,log:[]}
export type Mod={type:'happy'|'cash'|'demand';value:number;left:number;why:string}
export type Story={active?:number;mods:Mod[];news:{day:number;title:string;text:string}[];xp:number;done:number[];last:Record<number,number>}
export const story=(c:City):Story=>c.story??{mods:[],news:[],xp:0,done:[],last:{}}
export const mod=(c:City,type:Mod['type'])=>story(c).mods.reduce((a,m)=>a+(m.type===type?m.value:0),0)
export const publish=(c:City,title:string,text:string):City=>({...c,story:{...story(c),news:[{day:c.day,title,text},...story(c).news].slice(0,40)}})
export const PARCELS=[
 {name:'Дальний лес',x:19,y:1,w:8,h:9,cost:400000,level:2,info:'Густой лес'},
 {name:'Заречье',x:19,y:10,w:8,h:9,cost:600000,level:2,info:'Приток реки и луга'},
 {name:'Холмы',x:1,y:19,w:9,h:8,cost:500000,level:2,info:'Холмы для ветряков и карьеров'},
 {name:'Рудные земли',x:10,y:19,w:9,h:8,cost:900000,level:3,info:'Месторождения для рудников'},
 {name:'Свободная равнина',x:19,y:19,w:8,h:8,cost:800000,level:3,info:'Ровная земля под застройку'}]
const within=(a:{x:number;y:number;w:number;h:number},x:number,y:number)=>x>=a.x&&y>=a.y&&x<a.x+a.w&&y<a.y+a.h
export const parcelAt=(x:number,y:number)=>PARCELS.findIndex(a=>within(a,x,y))
export const inTerritory=(x:number,y:number,land:number[]=[])=>(x>0&&y>0&&x<19&&y<19)||land.includes(parcelAt(x,y))
/** Старые сохранения 20×20: координаты сохраняются, карта достраивается. */
export function migrate(c:City):City{
 if(c.tiles.length!==400)return c
 const move=(i:number)=>at(i%20,Math.floor(i/20)),tiles=newCity().tiles.map(t=>t.b==='tree'||t.water?t:{water:false,f:t.f})
 const full=newCity().tiles
 full.forEach((t,i)=>tiles[i]=t)
 c.tiles.forEach((t,i)=>tiles[move(i)]={...t,ref:t.ref===undefined?undefined:move(t.ref)})
 return {...c,tiles,player:c.player&&{...c.player,owned:c.player.owned.map(move)}}
}
