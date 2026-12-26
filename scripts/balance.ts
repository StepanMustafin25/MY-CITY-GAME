import {play} from './bot'
import {gov} from '../src/CityData'
import {budget} from '../src/EconomySystem'
import {capacity,labor,summary} from '../src/PopulationSystem'
import {rating} from '../src/GovSystem'
for(const grow of [false,true]){
  console.log(grow?'развитие':'бездействие')
  play(grow,96,(c,m)=>{if(m%12===0)console.log(`год ${m/12}: казна ${Math.round(c.money/1000)}к, итог ${Math.round(budget(c).net/1000)}к, жители ${c.people}/${capacity(c)}, безраб ${labor(c).unemployment}%, счастье ${summary(c).happy}, рейтинг ${rating(c).total}, мэр ${gov(c).office}`)})
}
