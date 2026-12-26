import {useEffect,useState} from 'react'
import {City,newCity} from '../CityData'
import {SLOTS,list,load,save} from '../SaveSystem'
import {date} from '../TimeSystem'
const NAMES=['Автосохранение','Слот 1','Слот 2','Слот 3']
export default function Saves({city,change,open}:{city:City;change:(f:(c:City)=>City)=>void;open:(c:City,message:string)=>void}){
  const [slots,setSlots]=useState<Awaited<ReturnType<typeof list>>>([]),[note,setNote]=useState(''),[confirm,setConfirm]=useState(false)
  const refresh=()=>list().then(setSlots).catch(()=>setNote('Хранилище браузера недоступно'))
  useEffect(()=>{refresh()},[])
  const read=async(slot:string)=>{try{const c=await load(slot);if(c){open(c,'Игра загружена');setNote('Загружено')}}catch{setNote('Не удалось загрузить')}}
  const write=async(slot:string)=>{try{await save(city,slot);setNote('Сохранено');await refresh()}catch{setNote('Не удалось сохранить')}}
  const latest=slots.flatMap(s=>s?[s]:[]).sort((a,b)=>b.savedAt-a.savedAt)[0]
  return <>
    <label className="block">Название города<input className="w-full bg-white rounded p-1" maxLength={24} value={city.name} onChange={e=>{const name=e.target.value;change(c=>({...c,name}))}}/></label>
    <p role="status" className="font-bold">{note}</p>
    {SLOTS.map((slot,k)=>{const s=slots[k];return <div key={slot} className="border-b border-black/10 py-1"><b>{NAMES[k]}</b><small className="block">{s?`${s.name}, ${date(s.day).toLocaleDateString('ru-RU',{timeZone:'UTC'})}, ${Math.round(s.money).toLocaleString('ru-RU')} ₽`:'пусто'}</small>{k>0&&<button onClick={()=>write(slot)}>Сохранить сюда</button>} {s&&<button onClick={()=>read(slot)}>Загрузить</button>}</div>})}
    <div className="flex flex-wrap gap-1 mt-2"><button disabled={!latest} onClick={()=>latest&&read(latest.slot)}>Восстановить последнее</button>
    <button onClick={()=>{if(!confirm)return setConfirm(true);setConfirm(false);open(newCity(),'Начата новая игра. Слоты 1–3 не изменены.')}}>{confirm?'Точно начать новую?':'Новая игра'}</button></div>
  </>
}
