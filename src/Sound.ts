/** Звуки синтезируются в браузере, без файлов. */
let ctx:AudioContext|null=null,timer:ReturnType<typeof setInterval>|undefined
function tone(freq:number,length:number,volume=.08,type:OscillatorType='sine',delay=0){
  if(!ctx)return
  const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay
  o.type=type;o.frequency.setValueAtTime(freq,t);g.gain.setValueAtTime(volume,t);g.gain.exponentialRampToValueAtTime(.001,t+length)
  o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+length)
}
export const buildSound=()=>{[0,.14,.28].forEach(d=>tone(130,.1,.12,'square',d));tone(660,.35,.06,'triangle',.45)}
export const demolishSound=()=>[90,70,55].forEach((f,k)=>tone(f,.25,.12,'sawtooth',k*.08))
/** ambient возвращает, какая сейчас обстановка: ночь, дождь, людность. */
export function setSound(on:boolean,ambient:()=>{night:boolean;rain:boolean;people:number}){
  clearInterval(timer)
  if(!on){ctx?.close();ctx=null;return}
  ctx=new AudioContext()
  timer=setInterval(()=>{
    const a=ambient()
    if(a.rain)for(let k=0;k<14;k++)tone(2500+Math.random()*3000,.03,.012,'triangle',k*.06)
    else if(a.night)[0,.08,.16].forEach(d=>tone(4200,.04,.015,'sine',d))
    else{const f=1800+Math.random()*900;tone(f,.09,.025);tone(f*1.25,.12,.02,'sine',.12)}
    if(!a.night&&a.people>200&&Math.random()<.35)tone(180+Math.random()*60,.6,.02,'sawtooth',.3)
  },1100)
}
