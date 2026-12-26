import {City,SIZE} from '../CityData'
import {LAYERS,atlas,heatColor} from '../AtlasSystem'
export default function Atlas({city,layer,setLayer,focus}:{city:City;layer:number;setLayer:(n:number)=>void;focus:(x:number,y:number)=>void}){
  const data=layer<0?null:atlas(city,layer)
  return <>
    <div className="flex flex-wrap gap-1 mb-2">{['Обычная',...LAYERS].map((n,k)=><button key={n} className={layer===k-1?'on':''} onClick={()=>setLayer(k-1)}>{n}</button>)}</div>
    <div className="grid w-full aspect-square" style={{gridTemplateColumns:`repeat(${SIZE},1fr)`}}>{city.tiles.map((c,i)=>{const v=data?.[i]
      return <div key={i} title={v==null?undefined:String(v)} onClick={()=>focus(i%SIZE,Math.floor(i/SIZE))} style={{background:v!=null?'#'+heatColor(v,layer).toString(16).padStart(6,'0'):c.b==='road'?'#cdbfa6':c.water?'#79aec2':data?'#d8d5cc':c.b==='tree'?'#3f6e48':c.b?'#c8664a':'#97c077'}}/>})}</div>
    {data&&<small>Зелёный — лучше, красный — хуже{layer===0?' (плотнее — зеленее)':''}. Слой виден и на главной карте, пока открыт атлас.</small>}
  </>
}
