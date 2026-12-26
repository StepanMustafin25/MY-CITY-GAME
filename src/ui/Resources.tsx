import {City} from '../CityData'
import {RES,run} from '../ProductionSystem'
const n=(v=0)=>Math.round(v).toLocaleString('ru-RU')
export default function Resources({city,change}:{city:City;change:(f:(c:City)=>City)=>void}){
  const p=run(city)
  return <>
    <p>Склад: <b>{n(Object.values(city.stock??{}).reduce((a,b)=>a+b,0))}</b> из {n(p.capacity)}</p>
    <label className="block my-1"><input type="checkbox" checked={!!city.keep} onChange={e=>{const keep=e.target.checked;change(c=>({...c,keep}))}}/> Копить излишки на складе, а не продавать сразу</label>
    <p>Прогноз за месяц: продажи населению {n(p.retail)} ₽, экспорт {n(p.exported)} ₽, логистика {n(p.logistics)} ₽. Спрос на продукты закрыт на {n(p.food*100)}%.</p>
    {Object.entries(RES).map(([k,[name,price]])=><div key={k} className="border-b border-black/10 py-1"><div className="flex justify-between"><b>{name}</b><span>запас {n(city.stock?.[k])}</span></div><small>произведено {n(p.made[k])}, в переработку {n(p.used[k])}, населению {n(p.sold[k])}, на экспорт {n(p.out[k])}. Цена {n(price)} ₽.</small>{(p.short[k]??0)>=1&&<small className="block text-red-700">Дефицит: {n(p.short[k])}</small>}</div>)}
    <p className="mt-2">Цепочки: пшеница → мука → хлеб → магазин; молоко → молочная продукция → магазин; древесина и камень → стройматериалы → скидка 15% на стройку.</p>
  </>
}
