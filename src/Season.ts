export const SEASONS=['Зима','Весна','Лето','Осень']
const date=(day:number)=>new Date(Date.UTC(2027,0,1+day))
export const season=(day:number)=>Math.floor((date(day).getUTCMonth()+1)%12/3)
export const PALETTE=[{a:0xdfe8ea,b:0xe8eff0,tree:0x5f7d6c,crown:0xf4f8f8},{a:0x8fb96f,b:0x97c077,tree:0x3f6e48,crown:0xe9b7c6},{a:0x86b45c,b:0x90bd64,tree:0x3b6b40,crown:0x5c9160},{a:0xbcae6a,b:0xc4b672,tree:0xb5653a,crown:0xdda13f}]
export const WEATHER=['Солнечно','Дождь','Снег','Пасмурно']
/** Погода меняется каждые три игровых дня и зависит от сезона. */
export function weather(day:number){
  const v=Math.abs(Math.sin(Math.floor(day/3)*91.7)*1000)%1,s=season(day)
  return s===0?(v<.45?2:v<.7?3:0):v<[0,.3,.18,.4][s]?1:v<.55&&s===3?3:0
}
export const PHASES=['Утро','День','Вечер','Ночь']
/** Сутки длятся две минуты реального времени. */
export const phase=(ms:number)=>Math.floor(ms/30000+1)%4
export const LIGHT=[0xffe9d0,0xffffff,0xf0b892,0x55648f]
