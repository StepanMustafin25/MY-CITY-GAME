import {useState} from 'react'
import {City} from '../CityData'
import {anchor} from '../BuildingSystem'
import {DTYPES,NEEDS,capacity,houses,labor,summary} from '../PopulationSystem'
const Bars=({v}:{v:number[]})=><>{NEEDS.map((n,k)=><div key={n} className="flex items-center gap-2"><span className="w-28">{n}</span><meter className="flex-1" min={0} max={100} low={50} optimum={100} value={v[k]}/><b className="w-8 text-right">{v[k]}</b></div>)}</>
function Stats({city,s}:{city:City;s:ReturnType<typeof summary>}){
  const j=labor(city)
  return <><p>Жителей: <b>{s.people}</b> из {s.beds} мест. Счастье: <b>{s.beds?s.happy+'/100':'нет жилья'}</b>. Занятость: <b>{100-j.unemployment}%</b> (по городу).</p>{s.beds>0&&<><Bars v={s.needs}/><p>Проблемы: {s.problems.join(', ')||'серьёзных нет'}</p></>}</>
}
export function Info({city,i}:{city:City;i:number}){
  const all=houses(city),house=city.tiles[i].b?all.find(h=>h.i===anchor(city,i)):undefined,d=city.districts?.find(x=>x.id===city.tiles[i].d)
  return <>{house&&<Stats city={city} s={summary(city,[house])}/>}{d&&<div><b>{d.name}</b> ({DTYPES[d.type].name.toLowerCase()} район)<Stats city={city} s={summary(city,all.filter(h=>city.tiles[h.i].d===d.id))}/></div>}</>
}
export default function People({city,change,paint}:{city:City;change:(f:(c:City)=>City)=>void;paint:(id:number)=>void}){
  const [name,setName]=useState(''),[type,setType]=useState(0),j=labor(city),all=houses(city),f=city.flow,list=city.districts??[]
  const add=()=>{const id=Math.max(0,...list.map(d=>d.id))+1;change(c=>({...c,districts:[...list,{id,type,name:name.trim()||`${DTYPES[type].name} район ${id}`}]}));setName('');paint(id)}
  return <>
    <Stats city={city} s={summary(city,all)}/>
    <p className="mt-2">Свободных мест: {Math.max(0,capacity(city)-city.people)}. Рабочих мест: {j.jobs}, занято {j.employed}, вакансий {j.vacancies}. Безработица: {j.unemployment}%.</p>
    <p>{f?`За прошлый месяц: родилось ${f.born}, приехало ${f.came}, уехало ${f.left}.`:'Миграция считается в начале месяца.'}</p>
    <h3 className="font-bold mt-2">Районы</h3>
    {list.map(d=>{const s=summary(city,all.filter(h=>city.tiles[h.i].d===d.id));return <div key={d.id} className="border-b border-black/10 py-1"><b>{d.name}</b>: {s.people} жит., счастье {s.beds?s.happy:'—'}{s.problems.length>0&&`, проблемы: ${s.problems.join(', ')}`}<div className="flex gap-1"><button onClick={()=>paint(d.id)}>Отметить участки</button><button onClick={()=>change(c=>({...c,districts:list.filter(x=>x.id!==d.id),tiles:c.tiles.map(t=>t.d===d.id?{...t,d:undefined}:t)}))}>Удалить</button></div></div>})}
    <input className="w-full bg-white rounded p-1 mt-2" placeholder="Название района" maxLength={30} value={name} onChange={e=>setName(e.target.value)}/>
    <select className="w-full bg-white rounded p-1 my-1" value={type} onChange={e=>setType(+e.target.value)}>{DTYPES.map((d,k)=><option key={k} value={k}>{d.name}: {d.bonus}</option>)}</select>
    <button className="on" onClick={add}>Создать район</button>
  </>
}
