import {City,SIZE,migrate} from './CityData'
function run<T>(mode:IDBTransactionMode,op:(s:IDBObjectStore)=>IDBRequest<T>):Promise<T>{
  return new Promise((ok,fail)=>{
    const open=indexedDB.open('my-city',1)
    open.onupgradeneeded=()=>open.result.createObjectStore('saves')
    open.onerror=()=>fail(open.error)
    open.onsuccess=()=>{
      const db=open.result,tx=db.transaction('saves',mode),req=op(tx.objectStore('saves'))
      tx.oncomplete=()=>{db.close();ok(req.result)}
      tx.onabort=()=>{db.close();fail(tx.error)}
    }
  })
}
export const save=(c:City,slot='slot1')=>run('readwrite',s=>s.put({...c,savedAt:Date.now()},slot))
export async function load(slot='slot1'):Promise<City|null>{
  const c=await run<City|undefined>('readonly',s=>s.get(slot))
  const m=c?.version===1?migrate(c):null
  return m&&m.tiles.length===SIZE*SIZE?m:null
}
export const SLOTS=['auto','slot1','slot2','slot3']
export const list=()=>Promise.all(SLOTS.map(async slot=>{const c=await load(slot) as (City&{savedAt?:number})|null;return c&&{slot,name:c.name,day:c.day,money:c.money,savedAt:c.savedAt??0}}))
