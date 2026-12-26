import {useState} from 'react'
import {City,story} from '../CityData'
import {EVENTS,QUESTS,choose,mayorLevel} from '../StorySystem'
import {date} from '../TimeSystem'
const Art=({k}:{k:number})=>{const [sky,c]=EVENTS[k].art
 const motif=['M0 60q20-12 40 0t40 0t40 0t40 0t40 0V90H0Z','M90 75c-25-10-15-35 0-55 2 18 25 22 18 45-3 7-10 11-18 10Z','M20 20l45 30 30-12 70 40-5 6-68-38-30 12-47-31Z','M70 70a30 30 0 0 1 60 0ZM98 20h4v50h-4Z','M50 75V40l25 14V40l25 14V25h15v50Z','M30 75V55h25v20ZM70 75V40h25v35ZM110 75V20h25v55Z','M55 45h90l-12 30H67ZM70 45l20-25 4 4-18 21Z','M85 20l-25 35h20l-10 25 40-40H88l14-20Z','M40 75V45h6v30ZM30 25h30v20H30ZM95 75V40h6v35ZM82 20h32v20H82Z','M100 15a30 30 0 1 0 .1 0ZM95 28h12q10 8 0 15 10 9-2 15H95Z'][k]
 return <svg viewBox="0 0 200 90" className="w-full rounded-xl" role="img" aria-label={EVENTS[k].title}><rect width="200" height="90" fill={sky}/><rect y="75" width="200" height="15" fill="#8fb96f"/>{[12,165].map(x=><path key={x} d={`M${x} 76V52l12-12 12 12v24Z`} fill="#f4ead5"/>)}<path d={motif} fill={c}/></svg>}
export function EventCard({city,change}:{city:City;change:(c:City)=>void}){
  const s=story(city),[note,setNote]=useState('')
  if(s.active===undefined)return null
  const e=EVENTS[s.active]
  return <div className="fixed inset-0 z-20 bg-black/50 flex items-center justify-center p-3"><div role="dialog" aria-label={e.title} className="bg-[#fbf6ea] rounded-2xl p-4 w-96 max-h-full overflow-auto">
    <Art k={s.active}/><h2 className="text-lg font-extrabold mt-2">{e.title}</h2><p className="mb-2">{e.text}</p>
    {e.choices.map((o,k)=><button key={o.label} className="w-full mb-1 text-left !whitespace-normal" onClick={()=>{const r=choose(city,k);if(typeof r==='string')setNote(r);else{setNote('');change(r)}}}>{o.label}{o.cost>0&&` (${o.cost.toLocaleString('ru-RU')} ₽)`}<small className="block font-normal">{o.result}{o.mods?.map(([t,v,m])=>`; ${{happy:'счастье',cash:'бюджет ₽/мес',demand:'спрос %'}[t]} ${v>0?'+':''}${v} на ${m} мес.`)}</small></button>)}
    <p role="alert">{note}</p></div></div>
}
export default function Chronicle({city}:{city:City}){
  const [tab,setTab]=useState('Задания'),s=story(city)
  return <>
    <p>Опыт мэра: <b>{s.xp}</b>, уровень {mayorLevel(s.xp)}</p>
    <div className="flex gap-1 my-2">{['Задания','Газета','Достижения'].map(t=><button key={t} className={tab===t?'on':''} onClick={()=>setTab(t)}>{t}</button>)}</div>
    {tab==='Задания'&&QUESTS.map((q,k)=>{const done=s.done.includes(k),now=done?q.goal:Math.min(q.goal,q.now(city));return <div key={q.name} className="border-b border-black/10 py-1"><b>{q.name}</b><progress className="w-full" max={q.goal} value={now}/><small>{done?'Выполнено':`${now}/${q.goal}`}. Награда: {q.money.toLocaleString('ru-RU')} ₽, {q.xp} опыта, {q.reward}.</small></div>})}
    {tab==='Газета'&&<><h3 className="font-serif text-xl font-bold border-b-2 border-black">Новости Новограда</h3>{s.news.length?s.news.map((n,k)=><article key={k} className="border-b border-black/20 py-1 font-serif"><small>{date(n.day).toLocaleDateString('ru-RU',{timeZone:'UTC'})}</small><h4 className="font-bold">{n.title}</h4><p>{n.text}</p></article>):<p>Первый номер выйдет, когда что-то случится.</p>}</>}
    {tab==='Достижения'&&(s.done.length?s.done.map(k=><p key={k}><b>{QUESTS[k].badge}</b>: {QUESTS[k].reward}</p>):<p>Пока нет. Выполните первое задание.</p>)}
  </>
}
