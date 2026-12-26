import {useState} from 'react'
import {City,Gov,eco,gov} from '../CityData'
import {NEEDS,summary} from '../PopulationSystem'
import {DEPTS,FUND,PROGRAMS,PROJECTS,SUPPORT,campaign,rating,startProject,votes} from '../GovSystem'
const rub=(n:number)=>n.toLocaleString('ru-RU')+' ₽'
export default function Admin({city,change}:{city:City;change:(f:(c:City)=>City)=>void}){
  const [tab,setTab]=useState('Рейтинг'),[note,setNote]=useState(''),[need,setNeed]=useState(2)
  const g=gov(city),r=rating(city),s=summary(city),off=!g.office
  const set=(p:Partial<Gov>)=>change(c=>({...c,gov:{...gov(c),...p}}))
  const act=(x:City|string)=>{if(typeof x==='string')setNote(x);else{change(()=>x);setNote('Принято')}}
  const slider=(label:string,v:number,min:number,max:number,on:(n:number)=>void)=><label className="block">{label}: <b>{v}%</b><input type="range" className="w-full" disabled={off} min={min} max={max} value={v} onChange={e=>on(+e.target.value)}/></label>
  const levels=(v:number,costs:number[],on:(n:number)=>void)=><div className="flex gap-1">{costs.map((c,k)=><button key={k} disabled={off} className={v===k?'on':''} onClick={()=>on(k)}>{c?c/1000+' тыс.':'нет'}</button>)}</div>
  return <>
    <div className="flex flex-wrap gap-1 mb-2">{['Рейтинг','Отделы','Проекты','Решения'].map(t=><button key={t} className={tab===t?'on':''} onClick={()=>{setTab(t);setNote('')}}>{t}</button>)}</div>
    <p role="alert" className="font-bold">{off?'Вы не мэр: решения принимает соперник. Ваши компании работают, выиграть можно на следующих выборах.':note}</p>
    {tab==='Рейтинг'&&<>
      <p>Доверие жителей: <b className="text-2xl">{r.total}</b>/100</p>
      {r.parts.map(([n,v])=><div key={n} className="flex items-center gap-2"><span className="w-36">{n}</span><meter className="flex-1" max={100} low={50} optimum={100} value={v}/><b>{v}</b></div>)}
      <p className="mt-2">До выборов {g.months} мес. Сейчас за вас {Math.round(votes(city))}%, нужно 55%. Год без строек и проектов отнимает 8%.</p>
      <button onClick={()=>act(campaign(city))}>Кампания: 100 000 ₽ личных денег</button>
      <h3 className="font-bold mt-2">Обещание жителям</h3>
      {g.promise?<p>{NEEDS[g.promise.need]}: сейчас {s.needs[g.promise.need]}, нужно {g.promise.target} за {g.promise.left} мес.</p>:<div className="flex gap-1"><select className="bg-white rounded p-1" value={need} onChange={e=>setNeed(+e.target.value)}>{NEEDS.map((n,k)=><option key={n} value={k}>{n}: {s.needs[k]}</option>)}</select><button disabled={off||(s.needs[need]??100)>90} onClick={()=>set({promise:{need,target:s.needs[need]+10,left:12}})}>Обещать +10 за год</button></div>}
      {g.log.map((l,k)=><p key={k}>{l}</p>)}</>}
    {tab==='Отделы'&&DEPTS.map(([n,d],k)=><div key={n} className="border-b border-black/10 py-1"><b>Отдел: {n.toLowerCase()}</b><small className="block">За уровень: {d}</small>{levels(g.funding[k],FUND,l=>set({funding:g.funding.map((v,i)=>i===k?l:v)}))}</div>)}
    {tab==='Проекты'&&PROJECTS.map((p,k)=>{const run=g.projects.find(x=>x.id===k);return <div key={p.name} className="border-b border-black/10 py-1"><b>{p.name}</b><small className="block">{rub(p.cost)}, {p.months} мес.: {p.result}</small>{run?<progress className="w-full" max={p.months} value={p.months-run.left}/>:g.done.includes(k)?<span>Выполнен</span>:<button disabled={off} onClick={()=>act(startProject(city,k))}>Запустить</button>}</div>})}
    {tab==='Решения'&&<>
      {slider('Налог на доходы',city.tax,5,25,n=>change(c=>({...c,tax:n})))}
      {slider('Налог на бизнес',eco(city).bizTax,5,35,n=>change(c=>({...c,eco:{...eco(c),bizTax:n}})))}
      {slider('Налог на недвижимость',eco(city).propTax,0,5,n=>change(c=>({...c,eco:{...eco(c),propTax:n}})))}
      {['Тариф на электричество','Тариф на воду','Тариф на проезд'].map((n,k)=><div key={n}>{slider(n,g.tariffs[k],50,150,v=>set({tariffs:g.tariffs.map((t,i)=>i===k?v:t)}))}</div>)}
      <h3 className="font-bold">Поддержка предпринимателей</h3>{levels(g.support,SUPPORT,support=>set({support}))}
      <h3 className="font-bold mt-2">Программы развития, в месяц</h3>{PROGRAMS.map((p,k)=><label key={p.name} className="block"><input type="checkbox" disabled={off} checked={g.programs.includes(k)} onChange={e=>{const on=e.target.checked;set({programs:on?[...g.programs,k]:g.programs.filter(x=>x!==k)})}}/> {p.name}, {rub(p.cost)}: {p.effect}</label>)}</>}
  </>
}
