import {useState} from 'react'
import {City,eco} from '../CityData'
import {LOAN_SUMS,LOAN_TERMS,Line,borrow,budget,mood,offer} from '../EconomySystem'
import {date} from '../TimeSystem'
const rub=(n:number)=>Math.round(n).toLocaleString('ru-RU')+' ₽'
const day=(d:number)=>date(d).toLocaleDateString('ru-RU',{timeZone:'UTC'})
function Chart({title,series,names}:{title:string;series:number[][];names:string[]}){
  const max=Math.max(1,...series.flat()),len=series[0].length,colors=['#4f7d55','#c8664a']
  const y=(v:number)=>90-v/max*80,x=(i:number)=>len<2?150:8+i*284/(len-1)
  return <figure className="bg-white rounded-xl p-2 my-2"><figcaption className="font-bold">{title}</figcaption>
    <svg viewBox="0 0 300 96" className="w-full" role="img" aria-label={title}>
      {[10,50,90].map(v=><line key={v} x1="0" x2="300" y1={v} y2={v} stroke="#e4dccb"/>)}
      {series.map((s,k)=><g key={k} fill={colors[k]}><polyline fill="none" stroke={colors[k]} strokeWidth="2.5" points={s.map((v,i)=>x(i)+','+y(v)).join(' ')}/>{s.map((v,i)=><circle key={i} cx={x(i)} cy={y(v)} r="3"><title>{v}</title></circle>)}</g>)}
    </svg>
    <div className="flex gap-3 text-xs">{names.map((n,k)=><span key={n} style={{color:colors[k]}}>{n}: {series[k][len-1].toLocaleString('ru-RU')}</span>)}<span className="ml-auto">макс. {max.toLocaleString('ru-RU')}</span></div>
  </figure>
}
export default function Finance({city,change}:{city:City;change:(f:(c:City)=>City)=>void}){
  const [tab,setTab]=useState('Казна'),[sum,setSum]=useState(LOAN_SUMS[0]),[term,setTerm]=useState(12),[note,setNote]=useState('')
  const e=eco(city),b=budget(city),m=mood(city),o=offer(city,sum,term),last=e.months.at(-1)
  const lines=(title:string,a:Line[],total:number)=><><h3 className="font-bold mt-2 flex justify-between"><span>{title}</span><span>{rub(total)}</span></h3>{a.filter(l=>l.amount).map((l,i)=><div key={i} className="border-b border-black/10 py-1"><div className="flex justify-between"><span>{l.label}</span><b>{rub(l.amount)}</b></div><small>{l.why}</small></div>)}</>
  const slider=(label:string,v:number,min:number,max:number,set:(c:City,n:number)=>City)=><label className="block">{label}: <b>{v}%</b><input type="range" className="w-full" min={min} max={max} value={v} onChange={ev=>{const n=+ev.target.value;change(c=>set(c,n))}}/></label>
  return <>
    <div className="flex flex-wrap gap-1 mb-2">{['Казна','Налоги','Банк','Графики','История'].map(t=><button key={t} className={tab===t?'on':''} onClick={()=>setTab(t)}>{t}</button>)}</div>
    {tab==='Казна'&&<><p>Баланс: <b>{rub(city.money)}</b><br/>За прошлый месяц: {last?`доходы ${rub(last.income)}, расходы ${rub(last.expense)}`:'расчётов ещё не было'}<br/>Прогноз чистой прибыли: <b>{rub(b.net)}</b></p>{lines('Доходы',b.income,b.incomeSum)}{lines('Расходы',b.expense,b.expenseSum)}</>}
    {tab==='Налоги'&&<>
      {slider('Налог на доходы населения',city.tax,5,25,(c,n)=>({...c,tax:n}))}
      {slider('Налог на бизнес',e.bizTax,5,35,(c,n)=>({...c,eco:{...eco(c),bizTax:n}}))}
      {slider('Налог на недвижимость в месяц',e.propTax,0,5,(c,n)=>({...c,eco:{...eco(c),propTax:n}}))}
      <p>Благополучие жителей: <b>{m.people}/100</b><br/>Настроение предпринимателей: <b>{m.business}/100</b></p>
      <small>Ниже 50 жители уезжают. Настроение бизнеса уменьшает оборот. Все три налога дадут {rub(b.tax)} в месяц.</small></>}
    {tab==='Банк'&&<>
      <p>Сумма</p><div className="flex gap-1">{LOAN_SUMS.map(s=><button key={s} className={sum===s?'on':''} onClick={()=>setSum(s)}>{s/1e6} млн</button>)}</div>
      <p>Срок, месяцев</p><div className="flex gap-1">{LOAN_TERMS.map(t=><button key={t} className={term===t?'on':''} onClick={()=>setTerm(t)}>{t}</button>)}</div>
      <p className="my-2">Ставка {o.rate}% годовых, платёж {rub(o.payment)} в месяц, всего около {rub(o.payment*term)}.</p>
      <button className="on" onClick={()=>{const r=borrow(city,sum,term);if(typeof r==='string')setNote(r);else{change(()=>r);setNote('Кредит получен')}}}>Взять кредит</button> <span role="status">{note}</span>
      <h3 className="font-bold mt-2">Долги</h3>{e.loans.map(l=><p key={l.id}>{rub(l.rest)} из {rub(l.sum)}, {l.rate}%, ещё {l.left} мес., платёж {rub(l.payment)}</p>)}<p>Просрочено: {rub(e.arrears)}</p>
      <h3 className="font-bold">История задолженности</h3>{e.debtLog.map((d,i)=><p key={i}>{day(d.day)}: {d.text}</p>)}</>}
    {tab==='Графики'&&(e.months.length?<>
      <Chart title="Доходы и расходы" names={['Доходы','Расходы']} series={[e.months.map(x=>x.income),e.months.map(x=>x.expense)]}/>
      <Chart title="Бюджет и долг" names={['Казна','Долг']} series={[e.months.map(x=>x.balance),e.months.map(x=>x.debt)]}/>
      <Chart title="Налоговые поступления" names={['Налоги']} series={[e.months.map(x=>x.tax)]}/>
      <Chart title="Финансовое самочувствие города" names={['Из 100']} series={[e.months.map(x=>x.mood)]}/></>:<p>Графики появятся после первого месяца. Запустите время.</p>)}
    {tab==='История'&&(e.ledger.length?e.ledger.map((l,i)=><div key={i} className="border-b border-black/10 py-1"><div className="flex justify-between gap-2"><span>{day(l.day)} {l.label}</span><b className={l.amount<0?'text-red-700':'text-green-800'}>{l.amount>0?'+':''}{rub(l.amount)}</b></div><small>{l.why.replace(/\.$/,'')}. Остаток {rub(l.after)}</small></div>):<p>Операций пока нет.</p>)}
  </>
}
