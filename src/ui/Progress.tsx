import {useState} from 'react'
import {City,PARCELS} from '../CityData'
import {BRANCHES,TECHS,buyLand,has,points,research,study} from '../ResearchSystem'
import {level,status,NEXT} from '../PopulationSystem'
const rub=(n:number)=>n.toLocaleString('ru-RU')+' ₽'
export default function Progress({city,change,show}:{city:City;change:(f:(c:City)=>City)=>void;show:(x:number,y:number)=>void}){
  const [tab,setTab]=useState('Наука'),[note,setNote]=useState(''),r=research(city),lv=level(city)
  const act=(x:City|string)=>{if(typeof x==='string')setNote(x);else{change(()=>x);setNote('Готово')}}
  return <>
    <p>Уровень {lv}: <b>{status(city)}</b>. Очки: <b>{r.points}</b> (+{points(city)} в месяц)</p>
    <div className="flex gap-1 my-2">{['Наука','Территория','Уровни'].map(t=><button key={t} className={tab===t?'on':''} onClick={()=>{setTab(t);setNote('')}}>{t}</button>)}</div>
    <p role="alert" className="font-bold">{note}</p>
    {tab==='Наука'&&BRANCHES.map((b,k)=><div key={b}><h3 className="font-bold mt-2">{b}</h3>{TECHS.map((t,i)=>t.branch===k&&<button key={t.name} className={'w-full mb-1 text-left !whitespace-normal '+(has(city,i)?'on':'')} onClick={()=>act(study(city,i))}>{t.name}<small className="block font-normal">{t.effect}. {has(city,i)?'Изучено.':`${t.points} очков, ${rub(t.cost)}, уровень ${t.level}${t.req!==undefined?`, после «${TECHS[t.req].name}»`:''}.`}</small></button>)}</div>)}
    {tab==='Территория'&&PARCELS.map((p,i)=><div key={p.name} className="border-b border-black/10 py-1"><b>{p.name}</b><small className="block">{p.info}. {rub(p.cost)}, уровень {p.level}.</small><button onClick={()=>show(p.x+4,p.y+4)}>Показать</button> {r.land.includes(i)?'Куплен':<button onClick={()=>act(buyLand(city,i))}>Купить</button>}</div>)}
    {tab==='Уровни'&&<>{[['Поселение','0','базовая застройка'],['Деревня','450','три участка земли, научный центр, ресторан'],['Город','900','ещё два участка, ТЦ, жилой комплекс, вокзал'],['Большой город','2 000','метро'],['Мегаполис','5 000','высшая ступень']].map(([n,p,o],i)=><p key={n} className={i<lv?'font-bold':''}>{i+1}. {n} (от {p} жителей): {o}</p>)}{lv<5&&<progress className="w-full" max={NEXT(city)} value={city.people}/>}</>}
  </>
}
