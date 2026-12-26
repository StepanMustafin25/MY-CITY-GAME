import {useEffect,useRef,useState} from 'react'
import Phaser from 'phaser'
import {City,Kind,SIZE,at,inTerritory,newCity} from '../CityData'
import {BUILDINGS,CATS,Tool,anchor,count,demolish,kindAt,place,problem,refund,requirements,size} from '../BuildingSystem'
import {budget} from '../EconomySystem'
import {capacity,level,status,NEXT} from '../PopulationSystem'
import {date,tick} from '../TimeSystem'
import {load,save} from '../SaveSystem'
import People,{Info} from './People'
import Resources from './Resources'
import Companies from './Companies'
import {player} from '../CityData'
import Admin from './Admin'
import {gov} from '../CityData'
import Chronicle,{EventCard} from './Story'
import {checkQuests} from '../StorySystem'
import Progress from './Progress'
import Atlas from './Atlas'
import Saves from './Saves'
import {atlas} from '../AtlasSystem'
import {PHASES,SEASONS,WEATHER,phase,season,weather} from '../Season'
import {buildSound,demolishSound,setSound} from '../Sound'
import Finance from './Finance'
import {eco} from '../CityData'
import {GameMap} from '../GameMap'
const PANELS=['Обзор','Хроника','Развитие','Строительство','Экономика','Компании','Ресурсы','Население','Администрация','Карта','Сохранения']
const rub=(n:number)=>n.toLocaleString('ru-RU')+' ₽'
const Row=({k,v}:{k:string;v:string|number})=><div className="flex justify-between gap-3 py-1 border-b border-black/10"><span>{k}</span><b>{v}</b></div>
export default function App(){
  const [city,setCity]=useState(newCity),[panel,setPanel]=useState<string|null>(null)
  const [tool,setTool]=useState<Tool>('inspect'),[speed,setSpeed]=useState(1)
  const [cat,setCat]=useState('Жильё'),[msg,setMsg]=useState('Добро пожаловать, мэр!'),[sel,setSel]=useState<number|null>(null)
  const [rot,setRot]=useState(false),[free,setFree]=useState(false),[ready,setReady]=useState(false),[confirm,setConfirm]=useState(false)
  const [dist,setDist]=useState(0)
  const [layer,setLayer]=useState(-1),[sound,setSoundOn]=useState(false),[clock,setClock]=useState(1)
  const latest=useRef(city);latest.current=city
  const host=useRef<HTMLDivElement>(null),map=useRef<GameMap|null>(null)
  const pick=useRef((_x:number,_y:number,_tap:boolean)=>{})
  const building=tool!=='inspect'&&tool!=='demolish'&&tool!=='district'?tool:null
  const cancel=()=>{setMsg('Режим осмотра');setTool('inspect');setSel(null);setRot(false)}
  const done=(r:City|string,ok:string)=>{if(typeof r==='string')setMsg(r);else{if(sound)(r.money<city.money&&tool!=='demolish'?buildSound:demolishSound)();setCity(r);setMsg(ok)}}
  const build=(i:number)=>{if(building)done(place(city,building,i%SIZE,Math.floor(i/SIZE),rot),'Построено: '+BUILDINGS[building].name)}
  const remove=(i:number)=>{const k=kindAt(city,i);done(demolish(city,i),k?`Снесено. Казна: ${refund(k)>0?'+':''}${rub(refund(k))}`:'')}
  const choose=(k:Kind)=>{setTool(k);setSel(null);setRot(false);setPanel(null);setMsg(BUILDINGS[k].name+': выберите подсвеченный участок')}
  pick.current=(x,y,tap)=>{
    const i=at(x,y)
    if(tap&&tool!=='inspect'&&!gov(city).office)return setMsg('Вы не мэр: строить и сносить нельзя')
    if(tool==='district'){if(tap)setCity(c=>({...c,tiles:c.tiles.map((t,j)=>Math.abs(j%SIZE-x)<2&&Math.abs(Math.floor(j/SIZE)-y)<2?{...t,d:dist||undefined}:t)}));return}
    if(tap&&tool==='demolish')return remove(i)
    if(tap&&building&&sel===i)return build(i)
    setSel(i)
    if(building){const why=problem(city,building,x,y,rot);setMsg(why??'Нажмите «Построить» или коснитесь участка ещё раз')}
  }
  useEffect(()=>{
    const key=(e:KeyboardEvent)=>{if(e.target instanceof HTMLInputElement)return;if(e.key==='Escape')cancel();if(e.code==='KeyR')setRot(r=>!r)}
    addEventListener('keydown',key);return()=>removeEventListener('keydown',key)
  },[])
  useEffect(()=>{load('auto').then(c=>{if(c)setCity(c);setReady(true)}).catch(()=>setMsg('Автосохранение недоступно'))},[])
  const month=date(city.day).getUTCMonth()
  useEffect(()=>{if(ready)save(city,'auto').catch(()=>setMsg('Не удалось автосохранить'))},[ready,city.research,city.story,city.gov,city.companies,city.player,city.keep,city.districts,city.tiles,city.name,city.tax,city.eco,month])
  useEffect(()=>{
    const scene=new GameMap(city,(x,y,tap)=>pick.current(x,y,tap));map.current=scene
    const game=new Phaser.Game({type:Phaser.AUTO,parent:host.current!,scene,scale:{mode:Phaser.Scale.RESIZE,width:'100%',height:'100%'}})
    return()=>game.destroy(true)
  },[])
  useEffect(()=>map.current?.update_(city),[city])
  useEffect(()=>map.current?.view(tool,rot,free,sel===null?undefined:{x:sel%SIZE,y:Math.floor(sel/SIZE)}),[tool,rot,free,sel,city.tiles,city.money])
  useEffect(()=>{if(!speed||city.story?.active!==undefined)return;const id=setInterval(()=>setCity(tick),1000/speed);return()=>clearInterval(id)},[speed,city.story?.active])
  useEffect(()=>{if(ready)setCity(checkQuests)},[ready,city.tiles,city.companies,city.districts])
  useEffect(()=>map.current?.heat(panel==='Карта'&&layer>=0?atlas(city,layer):null,layer),[panel,layer,city])
  useEffect(()=>{const id=setInterval(()=>setClock(phase(performance.now())),1000);return()=>clearInterval(id)},[])
  useEffect(()=>{
    if(!ready)return
    // Подстраховка: сохраняем каждые 5 секунд при изменениях и при уходе со страницы.
    let saved:City|null=null
    const flush=()=>{if(saved!==latest.current){saved=latest.current;save(saved,'auto').catch(()=>{saved=null})}}
    const id=setInterval(flush,5000);addEventListener('pagehide',flush);document.addEventListener('visibilitychange',flush)
    return()=>{clearInterval(id);removeEventListener('pagehide',flush);document.removeEventListener('visibilitychange',flush)}
  },[ready])
  useEffect(()=>{if(!sound)return;setSound(true,()=>({night:phase(performance.now())===3,rain:weather(latest.current.day)===1,people:latest.current.people}));return()=>setSound(false,()=>({night:false,rain:false,people:0}))},[sound])
  const sky=weather(city.day)
  const b=budget(city),info=sel===null||building?undefined:kindAt(city,sel)
  const store=async()=>{try{await save(city);setMsg('Игра сохранена')}catch{setMsg('Не удалось сохранить: хранилище браузера недоступно')}}
  const restore=async()=>{try{const c=await load();if(c){setCity(c);setMsg('Игра загружена')}else setMsg('Сохранения пока нет')}catch{setMsg('Не удалось загрузить сохранение')}}
  const body=()=>{switch(panel){
    case 'Обзор':return <><Row k="Статус" v={status(city)}/><Row k="Жители" v={city.people}/><Row k="Мест в домах" v={capacity(city)}/><Row k="Итог за месяц" v={rub(b.net)}/><p className="mt-2">Следующий уровень: {level(city)<5?NEXT(city)+' жителей':'достигнут максимум'}.</p></>
    case 'Строительство':return <><p>Свободных клеток: {city.tiles.filter((t,i)=>!t.b&&!t.water&&inTerritory(i%SIZE,Math.floor(i/SIZE),city.research?.land)).length}</p><button className={'my-1 '+(free?'on':'')} onClick={()=>setFree(!free)}>Показать свободные</button>{CATS.map(c=><div key={c}><h3 className="font-bold mt-2">{c}</h3>{(Object.keys(BUILDINGS) as Kind[]).filter(k=>BUILDINGS[k].cat===c).map(k=>{const v=BUILDINGS[k];return <button key={k} className="w-full mb-1 text-left !whitespace-normal" onClick={()=>choose(k)}>{v.name}, {v.w}×{v.h}: {rub(v.cost)}<small className="block font-normal">{v.desc}. {requirements(k)}.</small></button>})}</div>)}</>
    case 'Экономика':return <fieldset disabled={!gov(city).office}><Finance city={city} change={setCity}/></fieldset>
    case 'Компании':return <Companies city={city} change={setCity} selected={sel}/>
    case 'Население':return <fieldset disabled={!gov(city).office}><People city={city} change={setCity} paint={id=>{setDist(id);setTool('district');setSel(null);setPanel(null);setMsg('Нажимайте на карту, чтобы отметить район (участки 3×3)')}}/></fieldset>
    case 'Хроника':return <Chronicle city={city}/>
    case 'Развитие':return <fieldset disabled={!gov(city).office}><Progress city={city} change={setCity} show={(x,y)=>map.current?.focus(x,y)}/></fieldset>
    case 'Ресурсы':return <fieldset disabled={!gov(city).office}><Resources city={city} change={setCity}/></fieldset>
    case 'Администрация':return <><Admin city={city} change={setCity}/><hr className="my-2"/><label>Название<input className="w-full bg-white rounded p-1 mb-2" value={city.name} maxLength={24} onChange={e=>setCity(c=>({...c,name:e.target.value}))}/></label><button onClick={()=>{if(!confirm)return setConfirm(true);setConfirm(false);setCity(newCity());cancel();setMsg('Начата новая игра. Ручное сохранение не изменено.')}}>{confirm?'Точно начать заново?':'Начать заново'}</button></>
    case 'Карта':return <Atlas city={city} layer={layer} setLayer={setLayer} focus={(x,y)=>map.current?.focus(x,y)}/>
    case 'Сохранения':return <Saves city={city} change={setCity} open={(c,text)=>{setCity(c);cancel();setMsg(text)}}/>
  }}
  return <div className="h-dvh flex flex-col text-sm">
    <EventCard city={city} change={setCity}/>
    <header className="flex flex-wrap items-center gap-x-5 gap-y-1 px-3 py-2 bg-[#2f4a38] text-[#fbf6ea]">
      <b className="text-xl">{city.name}</b><span>{date(city.day).toLocaleDateString('ru-RU',{timeZone:'UTC'})}</span><span>Казна: <b>{rub(city.money)}</b></span><span>Жителей: <b>{city.people}</b></span><span>Уровень {level(city)}</span><span>{SEASONS[season(city.day)]}, {WEATHER[sky].toLowerCase()}, {PHASES[clock].toLowerCase()}</span><span>Личные: <b>{rub(player(city).money)}</b></span><span>Доход: <b>{rub(b.net)}/мес</b></span>
      <span className="ml-auto flex gap-1 text-[#2f3e33]"><button aria-pressed={sound} onClick={()=>setSoundOn(!sound)}>Звук: {sound?'вкл':'выкл'}</button><button onClick={store}>Сохранить</button><button onClick={restore}>Загрузить</button></span>
    </header>
    {(eco(city).arrears>0||city.money<b.expenseSum)&&<div role="alert" className="bg-[#a63d2f] text-white px-3 py-1">{eco(city).arrears>0?`Просроченный долг ${rub(eco(city).arrears)}: начисляется пеня, жители и бизнес недовольны, кредиты недоступны.`:`В казне меньше месячных расходов (${rub(b.expenseSum)}).`}</div>}
    <div className="flex-1 min-h-0 flex flex-col md:flex-row">
      <nav className="flex md:flex-col gap-1 p-2 bg-[#fbf6ea] overflow-auto shrink-0">{PANELS.map(p=><button key={p} className={panel===p?'on':''} onClick={()=>setPanel(panel===p?null:p)}>{p}</button>)}</nav>
      <main className="relative flex-1 min-h-0 min-w-0">
        <div ref={host} className="absolute inset-0 touch-none"/>
        <div aria-hidden className={'absolute inset-0 pointer-events-none weather-'+(sky===0&&clock===3?3:sky)}/>
        {panel&&<aside className="absolute left-2 top-2 w-96 max-w-[95%] max-h-[90%] overflow-auto rounded-2xl bg-[#fbf6ea]/95 p-3 shadow-lg"><h2 className="font-extrabold text-lg mb-2">{panel}</h2>{body()}</aside>}
        <div className="absolute right-2 top-2 flex flex-col gap-1"><button aria-label="Приблизить" onClick={()=>map.current?.zoom(1.2)}>+</button><button aria-label="Отдалить" onClick={()=>map.current?.zoom(.8)}>−</button></div>
        <div role="status" className="absolute right-2 bottom-2 w-80 max-w-[85%] max-h-[60%] overflow-auto rounded-xl bg-[#fbf6ea] px-3 py-1">{msg}
          {sel!==null&&!building&&<div>Клетка {sel%SIZE}:{Math.floor(sel/SIZE)}, {city.tiles[sel].water?'вода':'суша'}, {inTerritory(sel%SIZE,Math.floor(sel/SIZE),city.research?.land)?'в черте города':'за чертой'}, {info?'занята':'свободна'}</div>}
          {info&&sel!==null&&<div><b>{BUILDINGS[info].name}</b>: {BUILDINGS[info].desc}. Размер {size(info,city.tiles[anchor(city,sel)].rot).w}×{size(info,city.tiles[anchor(city,sel)].rot).h}, содержание {rub(BUILDINGS[info].upkeep)}, доход {rub(BUILDINGS[info].income)}, мест {BUILDINGS[info].beds}<br/><button onClick={()=>remove(sel)}>Снести ({rub(refund(info))})</button></div>}
          {sel!==null&&!building&&<Info city={city} i={sel}/>}
          {tool==='district'&&<button className="on" onClick={cancel}>Готово</button>}
          {building&&<div className="flex gap-1 mt-1"><button className="on" disabled={sel===null} onClick={()=>sel!==null&&build(sel)}>Построить</button>{BUILDINGS[building].w!==BUILDINGS[building].h&&<button onClick={()=>setRot(!rot)}>Повернуть</button>}<button onClick={cancel}>Отменить</button></div>}</div>
      </main>
    </div>
    <footer className="bg-[#fbf6ea] p-2 flex flex-col gap-2">
      <div className="flex gap-1 overflow-auto">{CATS.map(c=><button key={c} className={cat===c?'on':''} onClick={()=>setCat(c)}>{c}</button>)}<span className="mx-1 border-l"/>{Object.entries(BUILDINGS).filter(([,v])=>v.cat===cat).map(([k,v])=><button key={k} className={tool===k?'on':''} onClick={()=>choose(k as Kind)}>{v.name} {v.cost/1000} тыс.</button>)}</div>
      <div className="flex gap-1 overflow-auto"><button className={tool==='inspect'?'on':''} onClick={cancel}>Осмотр</button><button className={tool==='demolish'?'on':''} onClick={()=>{setTool('demolish');setSel(null)}}>Снос</button><span className="ml-auto"/>{[0,1,2,4].map(s=><button key={s} className={speed===s?'on':''} onClick={()=>setSpeed(s)}>{s?'×'+s:'Пауза'}</button>)}</div>
    </footer>
  </div>
}
