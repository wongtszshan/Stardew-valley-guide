import { sprite } from './sprites.js'
import { season, day } from './calendar.js'
import { named } from './names.js'
import { chips, select, empty, wiki } from './ui.js'

const areas = ['全部地点','河','山湖','海洋','池塘','秘密森林','沙漠','矿井','下水道','突变虫穴','姜岛','夜市潜艇','女巫沼泽','海盗湾','瀑布']
const kinds = ['全部种类','普通鱼','鱼王','二代鱼王','蟹笼','藻类与凝胶','夜市']
const clock = h => (h >= 24 ? '次日 ' : '') + String(h % 24).padStart(2,'0') + ':00'
const hours = ['全天', ...Array.from({length:20}, (_, i) => clock(i + 6))]
const market = f => f.location === '夜市潜艇'
const available = (f,t) => (f.seasons === '全' || f.seasons.includes(season(t))) &&
  (!market(f) || (day(t) >= 15 && day(t) <= 17))

export function matches(f, { t, mode, weather, hour, area, kind, q = '' }) {
  return (mode || available(f,t)) &&
    (!area || f.location.includes(areas[area])) &&
    (!kind || (kind === 6 ? market(f) : (f.kind || '普通鱼') === kinds[kind])) &&
    (!weather || f.weather === '全' || f.weather === '晴雨'[weather - 1]) &&
    (!hour || (f.start <= hour + 5 && f.end > hour + 5)) &&
    (named(f.name,q) || f.location.includes(q) || f.kind?.includes(q) ||
      (f.en || '').toLowerCase().includes(q.toLowerCase()))
}

// Group after filtering so a second location never inherits the first one's weather.
function cards(fish, query) {
  const groups = new Map()
  for (const f of fish) {
    if (!matches(f, query)) continue
    if (!groups.has(f.name)) groups.set(f.name,new Map())
    const rules = groups.get(f.name)
    const key = [f.location,f.weather,f.seasons,f.note].join('|')
    if (!rules.has(key)) rules.set(key,{...f,times:[]})
    rules.get(key).times.push(f.start === 6 && f.end === 26 ? '全天' : clock(f.start)+'–'+clock(f.end))
  }
  return groups
}

function rule(f) {
  const seasonLabel = market(f) ? '冬 15–17 日' : f.seasons === '全' ? '四季' : f.seasons
  const weather = f.weather === '全' ? '不限天气' : f.weather === '雨' && f.seasons.includes('冬') ? '雨天（冬季需雨水图腾）' : f.weather+'天'
  const time = f.kind === '蟹笼' ? '放笼加饵，次日查看' : market(f) ? '17–23 点登艇 · 约半小时下潜' : f.times.join(' / ')
  return `<div class="catch-rule"><b>${f.location}</b> · ${seasonLabel} · ${weather}
    <p>${time}</p>${!market(f) && f.note ? '<small>'+f.note+'</small>' : ''}</div>`
}

export function fishing({fish}, query) {
  const filters = chips(['当日','四季'],query.mode) +
    select('area',areas,query.area) + select('kind',kinds,query.kind || 0) +
    select('weather',['不限天气','晴天','雨天'],query.weather) + select('hour',hours,query.hour)
  let groups = cards(fish,query)
  let summary = groups.size+' 种 · 按日期和时段筛选，任务与解锁条件请看备注'
  if (!groups.size && query.q) {
    groups = cards(fish,{...query,mode:1,area:0,weather:0,hour:0,kind:0})
    if (groups.size) summary = '当前条件不匹配 · 以下为四季图鉴，供查阅'
  }
  const rows = Array.from(groups,([name,rules]) => {
    const f = rules.values().next().value
    return `<article class="item fish line"><i>${sprite(name)}</i><div class="stretch">
      <div class="catch-title"><b>${wiki(name)}</b> ${f.kind ? '<span class="tag">'+f.kind+'</span>' : ''}</div>
      ${Array.from(rules.values(),rule).join('')}</div></article>`
  })
  return {filters,html:'<small>'+summary+'</small>'+(rows.join('') || empty)}
}
