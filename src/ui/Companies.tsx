import {useState} from 'react'
import {City,Company,pay,player} from '../CityData'
import {anchor,BUILDINGS,kindAt,objects} from '../BuildingSystem'
import {COST,FIELDS,FORMS,assets,demand,develop,maxStaff,month,register,trade} from '../BusinessSystem'
const rub=(n:number)=>Math.round(n).toLocaleString('ru-RU')+' ₽'
const SHAPES=['M12 2 22 22H2Z','M12 2 22 12 12 22 2 12Z','M3 3H21V21H3Z','M12 2a10 10 0 1 0 .1 0Z','M2 22V8l5 5 5-11 5 11 5-5v14Z','M12 2l3 7h7l-6 5 3 8-7-5-7 5 3-8-6-5h7Z']
const COLORS=['#4f7d55','#c8664a','#47638a','#d9a520','#8e5bb5','#2e8b8b']
const Logo=({n}:{n:number})=><svg viewBox="0 0 24 24" className="w-7 h-7" aria-label={'Логотип '+(n+1)}><path d={SHAPES[n]} fill={COLORS[n]}/></svg>
export default function Companies({city,change,selected}:{city:City;change:(f:(c:City)=>City)=>void;selected:number|null}){
  const [tab,setTab]=useState('Компании'),[note,setNote]=useState('')
  const [name,setName]=useState(''),[logo,setLogo]=useState(0),[field,setField]=useState(0),[form,setForm]=useState(0),[capital,setCapital]=useState(100000)
  const p=player(city),m=month(city),list=city.companies??[]
  const act=(r:City|string,ok='Готово')=>{if(typeof r==='string')setNote(r);else{change(()=>r);setNote(ok)}}
  const set=(id:number,v:Partial<Company>)=>change(c=>({...c,companies:c.companies!.map(x=>x.id===id?{...x,...v}:x)}))
  const range=(label:string,v:number,min:number,max:number,step:number,on:(n:number)=>void)=><label className="block">{label}<input type="range" className="w-full" min={min} max={max} step={step} value={v} onChange={e=>on(+e.target.value)}/></label>
  const homes=objects(city).filter(o=>BUILDINGS[o.kind].beds)
  const sel=selected===null||!kindAt(city,selected)?null:anchor(city,selected)
  return <>
    <p>Личные деньги: <b>{rub(p.money)}</b></p>
    <div className="flex gap-1 my-2">{['Компании','Создать','Мои финансы'].map(t=><button key={t} className={tab===t?'on':''} onClick={()=>{setTab(t);setNote('')}}>{t}</button>)}</div>
    <p role="alert" className="font-bold">{note}</p>
    {tab==='Создать'&&<>
      <input className="w-full bg-white rounded p-1" placeholder="Название компании" maxLength={30} value={name} onChange={e=>setName(e.target.value)}/>
      <div className="flex gap-1 my-1">{SHAPES.map((_,k)=><button key={k} className={logo===k?'on':''} onClick={()=>setLogo(k)}><Logo n={k}/></button>)}</div>
      <select className="w-full bg-white rounded p-1" value={field} onChange={e=>setField(+e.target.value)}>{FIELDS.map((f,k)=><option key={f} value={k}>{f}: спрос {rub(demand(city,k))}</option>)}</select>
      <div className="flex gap-1 my-1">{FORMS.map((f,k)=><button key={f.name} className={form===k?'on':''} onClick={()=>{setForm(k);setCapital(Math.max(capital,f.min))}}>{f.name}</button>)}</div>
      <label className="block">Стартовый капитал, ₽<input type="number" step={50000} min={FORMS[form].min} className="w-full bg-white rounded p-1" value={capital} onChange={e=>setCapital(+e.target.value)}/></label>
      <button className="on mt-2" onClick={()=>{const r=register(city,{name,logo,field,form},capital);act(r,'Компания зарегистрирована');if(typeof r!=='string'){setTab('Компании');setName('')}}}>Зарегистрировать</button></>}
    {tab==='Компании'&&(list.length?list.map((f,i)=>{const r=m.results[i];return <div key={f.id} className="bg-white rounded-xl p-2 mb-2">
      <div className="flex items-center gap-2"><Logo n={f.logo}/><b>{f.name}</b></div><small>{FORMS[f.form].name}, {FIELDS[f.field].toLowerCase()}, уровень {f.level}</small>
      <p>Баланс {rub(f.balance)}, активы {rub(assets(f))}<br/>Прогноз: выручка {rub(r.revenue)}, расходы {rub(r.cost)}, прибыль {rub(r.profit)}{f.last&&<><br/>Прошлый месяц: прибыль {rub(f.last.profit)}, дивиденды {rub(f.last.dividend)}</>}<br/>Сотрудники {f.staff}/{maxStaff(f)}, филиалы {f.branches}, оборудование {f.equipment}</p>
      {range(`Зарплата: ${rub(f.wage)}`,f.wage,5000,12000,500,n=>set(f.id,{wage:n}))}
      {range(`Наценка: ${f.price}%`,f.price,-30,30,5,n=>set(f.id,{price:n}))}
      {range(`Дивиденды: ${f.payout}% прибыли`,f.payout,0,100,25,n=>set(f.id,{payout:n}))}
      <div className="flex flex-wrap gap-1">{([['hire','Нанять 5'],['fire','Уволить 5'],['level',`Уровень: ${rub(COST.level*f.level)}`],['equipment',`Оборудование: ${rub(COST.equipment)}`],['branch',`Филиал: ${rub(COST.branch)}`],['invest','Вложить 100 000 ₽']] as const).map(([k,t])=><button key={k} onClick={()=>act(develop(city,f.id,k))}>{t}</button>)}</div>
    </div>}):<p>Компаний пока нет. Откройте первую на вкладке «Создать».</p>)}
    {tab==='Мои финансы'&&<>
      <p>Зарплата мэра: {rub(40000)} в месяц. Дивиденды: {rub(m.results.reduce((a,r)=>a+r.dividend,0)-m.divTax)}. Аренда: {rub(m.rent)}.</p>
      <h3 className="font-bold mt-2">Недвижимость</h3>
      {[...new Set([...p.owned,...(sel!==null&&homes.some(h=>h.i===sel)?[sel]:[]),...homes.slice(0,3).map(h=>h.i)])].map(i=>{const k=kindAt(city,i);return k&&<div key={i} className="flex justify-between py-1"><span>{BUILDINGS[k].name} {i%28}:{Math.floor(i/28)}</span><button onClick={()=>act(trade(city,i))}>{p.owned.includes(i)?`Продать за ${rub(BUILDINGS[k].cost*.9)}`:`Купить за ${rub(BUILDINGS[k].cost)}`}</button></div>})}
      <small>Чтобы купить другой дом, нажмите на него на карте и откройте эту вкладку.</small>
      <h3 className="font-bold mt-2">Операции</h3>{p.log.map((l,k)=><div key={k} className="flex justify-between"><span>{l.label}</span><b>{l.amount>0?'+':''}{rub(l.amount)}</b></div>)}</>}
  </>
}
