// @vitest-environment jsdom
import {it,expect,vi,afterEach} from 'vitest'
import {render,screen,fireEvent,cleanup,within} from '@testing-library/react'
vi.mock('phaser',()=>({default:{Game:class{destroy(){}},AUTO:0,Scale:{RESIZE:0}}}))
vi.mock('../src/GameMap',()=>({GameMap:class{update_(){}view(){}heat(){}zoom(){}focus(){}}}))
vi.mock('../src/SaveSystem',()=>({save:async()=>{},load:async()=>null,list:async()=>[],SLOTS:['auto','slot1','slot2','slot3']}))
import App from '../src/ui/App'
afterEach(cleanup)
const tabs:Record<string,string[]>={Обзор:[],Развитие:['Наука','Территория','Уровни'],Хроника:['Задания','Газета','Достижения'],Строительство:[],Экономика:['Казна','Налоги','Банк','Графики','История'],Компании:['Компании','Создать','Мои финансы'],Ресурсы:[],Население:[],Администрация:['Рейтинг','Отделы','Проекты','Решения'],Карта:['Население','Загрязнение','Транспорт','Цена земли','Счастье'],Сохранения:[]}
it.each(Object.entries(tabs))('панель «%s» и её вкладки открываются с содержимым',(name,list)=>{
  const {container}=render(<App/>)
  fireEvent.click(within(container.querySelector('nav')!).getByText(name))
  const panel=()=>container.querySelector('aside')!
  expect(panel().querySelector('h2')!.nextElementSibling).toBeTruthy()
  for(const t of list){fireEvent.click(within(panel()).getAllByRole('button',{name:t})[0]);expect(panel().textContent!.length).toBeGreaterThan(30)}
  expect(screen.queryByText('undefined')).toBeNull()
  expect(panel().textContent).not.toMatch(/NaN|undefined/)
})
