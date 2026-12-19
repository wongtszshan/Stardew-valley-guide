import { sprite } from './sprites.js'
import { season } from './calendar.js'
import { chips, select, empty, wiki } from './ui.js'

const areas = ['全部地点','河','山湖','海洋','池塘','秘密森林','沙漠','矿井','下水道','突变虫穴']
const clock = h => (h >= 24 ? '凌晨 ' : '') + String(h % 24).padStart(2,'0') + ':00'
const hours = ['全天', ...Array.from({length:20}, (_, i) => clock(i + 6))]

export function matches(f, { t, mode, weather, hour, area, q }) {
  return (mode || f.seasons === '全' || f.seasons.includes(season(t))) &&
    (!area || f.location.includes(areas[area])) &&
    (!weather || f.weather === '全' || f.weather === '晴雨'[weather - 1]) &&
    (!hour || (f.start <= hour + 5 && f.end > hour + 5)) &&
    (f.name + f.location).includes(q)
}

export function fishing({ fish }, query) {
  const filters = chips(['当季','四季'], query.mode)
    + select('weather', ['不限天气','晴天','雨天'], query.weather)
    + select('area', areas, query.area) + select('hour', hours, query.hour)
  const rows = fish.filter(f => matches(f, query)).map(f =>
    `<div class="item line fish"><i>${sprite(f.name)}</i><div class="stretch"><b>${wiki(f.name)}</b>　<small>${f.location}</small>
    <p>${clock(f.start)} – ${clock(f.end)}</p></div>
    <div><span class="tag">${f.weather === '全' ? '任意天气' : f.weather + '天'}</span>
    <p>${f.seasons === '全' ? '四季' : f.seasons}</p></div></div>`)
  return { filters, html: '<small>常见钓点 · 结束时间不含在内，凌晨按前一游戏日计算。</small>' + (rows.join('') || empty) }
}
