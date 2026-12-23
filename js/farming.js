import { sprite } from './sprites.js'
import { season, year, day, stamp, week } from './calendar.js'
import { chips, select, empty, wiki } from './ui.js'

// Absolute dates are zero-based. The sowing date contributes no elapsed nights.
export function plan(crop, t, wet = false) {
  const days = wet ? crop.irrigatedDays ?? crop.days : crop.days
  let end = t - day(t) + 28
  for (let i = 0; i < 3 && crop.seasons.includes(season(end + 1)); i++) end += 28
  const first = t + days
  const dates = []
  if (crop.seasons.includes(season(t)) && days > 0) {
    for (let next = first; next <= end; next += crop.regrow || days) dates.push(next)
  }
  const count = crop.regrow ? dates.length : Math.min(dates.length, 1)
  const profit = count && crop.price != null && crop.seedPrice != null
    ? crop.price * crop.yield * count - crop.seedPrice : null
  const local = crop.pierreYear != null && year(t) >= crop.pierreYear
  return { ...crop, days, dates, first, last: end - days, count, profit, local }
}

export function seasonal(crops, t, wet) {
  return crops.filter(c => c.seasons.includes(season(t))).map(c => plan(c, t, wet))
}

function row(c, t) {
  const source = c.local ? `${c.seedPrice}g · 皮埃尔` : c.source
  const crosses = c.count && season(c.first) !== season(t)
  return `<tr class="${c.count ? '' : 'dead'}" data-crop="${c.name}">
    <td><div class="row"><i>${sprite(c.name)}</i><div><button>${c.name}</button><small>${source}</small></div></div></td>
    <td><strong>${c.count ? stamp(c.first) : '来不及'}</strong>
      <small>${c.days} 天${crosses ? ' · 跨季' : ''}</small></td>
    <td>${c.count ? c.count + ' 次' : '—'}<small>${c.regrow ? '每 ' + c.regrow + ' 天' : '需补种'}</small></td>
    <td class="hide">${c.profit == null ? '—' : c.profit + 'g'}</td>
    <td><span class="tag ${c.last - t <= 1 ? 'warn' : ''}">${c.last === t ? '今天截止' : stamp(c.last)}</span></td>
  </tr>`
}

const special = [
  ['纤维','纤维种子','四季露天 · 不用浇水，7 天成熟',7],
  ['齐瓜','齐豆','仅齐先生的作物任务期间 · 4 天成熟，注意任务期限',4],
  ['仙人掌果子','仙人掌种子 / 仙人掌果实','温室、室内花盆或姜岛 · 12 天成熟，每 3 天再收',12]
]

export function farming({ crops }, { t, wet, mode, sort, q }) {
  const all = seasonal(crops, t, wet)
  const viable = all.filter(c => c.count)
  const water = all.find(c => c.irrigatedDays)
  const filters = chips(['来得及 ' + viable.length, '本季全部', '皮埃尔', '可连收','特殊作物'], mode)
    + select('sort', ['默认排序', '最快收成', '最晚播种日', '每株净收益 ↓'], sort)
    + (water ? `<button data-action="water" class="${wet ? 'on' : ''}" aria-pressed="${wet}">${wet ? '✓ ' : ''}${water.name}临水</button>` : '')
  const extras = special.filter(([name,seed]) => name.includes(q) || seed.includes(q))
    .map(([name,seed,hint,days]) => `<div class="item row"><i>${sprite(name)}</i>
      <div><b>${wiki(name)}</b> · ${seed.split(' / ')[0]}<p>${hint}</p>
      <small>今天种下，预计 ${stamp(t+days)} 首收</small></div></div>`).join('')
  if (mode === 4) return {filters: chips(['来得及 '+viable.length,'本季全部','皮埃尔','可连收','特殊作物'],mode), html:extras || empty}
  const compare = [
    (a,b) => b.local - a.local || a.days - b.days,
    (a,b) => a.days - b.days,
    (a,b) => a.last - b.last,
    (a,b) => (b.profit ?? -Infinity) - (a.profit ?? -Infinity)
  ][sort]
  const rows = all.filter(c => (mode === 1 || c.count) && (mode !== 2 || c.local) &&
    (mode !== 3 || c.regrow) && [c.name, c.source, ...(c.aliases || [])].some(v => v.includes(q)))
    .sort((a,b) => Number(!a.count) - Number(!b.count) || compare(a,b))
  if (!rows.length && q && extras && mode < 2) return {filters,html:extras}
  const first = rows.filter(c => c.count).sort((a,b) => a.days - b.days)[0]
  let info = first ? `当天播种，最快 <b>${stamp(first.first)}</b> 收获 · ${first.name}` : ''
  if (!viable.length) info = '当季露天作物都赶不上了，可以查看下季。'
  if (week(t) === '三') info += '　周三皮埃尔通常休息'
  const table = rows.length ? `<table><thead><tr><th>作物 / 种子</th><th>首次收获</th>
    <th>种一次</th><th class="hide">每株净收益</th><th>最晚播种</th></tr></thead>
    <tbody>${rows.map(c => row(c,t)).join('')}</tbody></table>`
    : !viable.length && !mode ? '<button class="on" data-mode="1">查看本季播种截止日</button>' : empty
  return { filters, html: `<div class="muted summary">${info}</div>${table}
    <p class="note muted">点作物查看收获日期、补种和收益。默认每天浇水，无加速。连收算到最后一个适生季结束。</p>` }
}

export function detail(c) {
  const heading = c.regrow ? `一次播种，可收 ${c.count} 次`
    : '首次收获 ' + stamp(c.first) + (c.dates.length > 1 ? `，及时补种共 ${c.dates.length} 轮` : '')
  const dates = c.dates.map(t => `<span class="tag">${stamp(t)}</span>`).join('')
  return `<p>${[...c.seasons].join('、')}季 · ${c.days} 天成熟${c.irrigatedDays === c.days ? '（临水）' : ''}
    ${c.regrow ? ' · 每 ' + c.regrow + ' 天再收' : ''}</p>
    <p>种子来源　${c.source} ${c.seedPrice == null ? '' : c.seedPrice + 'g'}</p>
    <p>最晚播种　${stamp(c.last)}</p>
    ${c.count ? `<h3>${heading}</h3><div class="group">${dates}</div>` : '<p class="alert">当天播种已来不及。</p>'}
    ${c.price == null ? '' : `<p>普通品质 ${c.price}g / 个　每次按 ${c.yield} 个计算</p>`}
    ${c.profit == null ? '' : `<p>单次播种净收益　<b>${c.profit}g / 株</b></p>`}
    ${wiki(c.name)}`
}

