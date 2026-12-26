/** Кэш по объекту города. Состояние неизменяемое, поэтому результат не устаревает. */
export function cached<K extends object,V>(f:(k:K)=>V){
  const m=new WeakMap<K,V>()
  return (k:K):V=>{let v=m.get(k);if(v===undefined)m.set(k,v=f(k));return v}
}
