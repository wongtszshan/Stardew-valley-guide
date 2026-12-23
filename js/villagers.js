import { named } from './names.js'
import { sprite, portrait } from './sprites.js'
import { season, untilBirthday } from './calendar.js'
import { chips, empty, wiki } from './ui.js'

export function gifts({ villagers }, { t, mode, q }) {
  const filters = chips(['全部居民','本季生日','7 天内'], mode)
  const rows = villagers.filter(p => [p.name, ...p.loves].some(v => named(v,q)))
    .map(p => ({ ...p, wait: untilBirthday(p,t) }))
    .filter(p => !mode || (mode === 1 ? p.season === season(t) : p.wait < 7))
    .sort((a,b) => a.wait - b.wait)
    .map(p => `<div class="item resident"><div class="frame">${portrait(p.name)}</div><div class="stretch"><div class="line">
      <b>${wiki(p.name)}　<small>${p.season} ${p.day} 日${p.fromYear > 1 ? ' · 第' + p.fromYear + '年起' : ''}</small></b>
      <span class="tag">${p.wait ? p.wait + ' 天后' : '今天生日'}</span></div>
      <button class="see-story" data-person="${p.name}">查看剧情 ›</button>
      <div class="presents">${p.loves.map(n => `<span class="gift${q && named(n,q) ? ' found' : ''}">${sprite(n)}${n}</span>`).join('')}</div></div></div>`)
  return { filters, html: '<small>按生日临近排序 · 列出部分最爱，点名字查看完整喜好。</small>' + (rows.join('') || empty) }
}

