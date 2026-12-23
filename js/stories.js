import { season, week, stamp } from './calendar.js'
import { sprite, portrait } from './sprites.js'
import { chips, select, wiki } from './ui.js'

const groups = ['全部','主线','解锁','支线','居民','易错过']
const icons = {主线:'星之果实',解锁:'金锭',支线:'谜之书'}
const weather = ['不限天气','非雨天','雨天']
const normalize = s => s.toLowerCase().replace(/[\s·、♥❤]/g,'').replace(/艾利欧特/g,'艾略特')
  .replace(/艾利奥特/g,'艾略特').replace(/爱心/g,'心').replace(/好感度/g,'好感')

export function fitsDate(row,t) {
  return t >= (row.from ?? 0) && t <= (row.until ?? Infinity) &&
    (!row.seasons || row.seasons.includes(season(t))) &&
    (!row.weekday || row.weekday === week(t)) && row.exceptDay !== week(t) &&
    !row.skip?.includes(t % 112)
}

function card(row,t) {
  const art = row.people ? portrait(row.people[0]) : sprite(icons[row.group])
  const flag = row.risk ? '<span class="caution">留意选择或期限</span>' : ''
  const date = fitsDate(row,t) ? '' : '<span class="caution">所选日期不符</span>'
  const label = row.weather === '雨' ? '雨天' : row.weather === '晴' ? '非雨天' : ''
  const time = [row.time,label].filter(Boolean).join(' · ')
  return `<article class="item story">
    <div class="story-head">${art}<div><b>${row.title}</b>
    <div class="badges"><small>${row.group}</small>${flag}${date}</div></div></div>
    <p class="story-place">${row.place}　${time}</p>
    <p>${row.need}</p>
    <details><summary>查看剧情与结果</summary><p>${row.result}</p></details>
    <small>资料 · ${wiki(row.source)}</small>
  </article>`
}

export function stories({stories:all,villagers}, query) {
  const {t, mode=0, q='', person=0, weather:w=0, today=0} = query
  const names = villagers.map(v=>v.name).sort((a,b)=>a.localeCompare(b,'zh-CN'))
  const people = ['全部居民',...names]
  const filters = chips(groups,mode) +
    '<div class="group story-options">'+
    (mode===4 ? select('person',people,person,'选择居民') : '') +
    select('today',['所有日期','符合所选日期'],today,'剧情日期')+
    select('weather',weather,w,'剧情天气')+'</div>'
  const terms = q.trim().split(/\s+/).map(normalize)
  const rows = all.filter(r=>{
    if (mode===5 ? !r.risk : mode && groups[mode]!==r.group) return false
    if (mode===4 && person && !r.people.includes(people[person])) return false
    if (today && !fitsDate(r,t)) return false
    if (w && r.weather && r.weather!==['','晴','雨'][w]) return false
    const search = normalize([r.title,r.need,r.result,r.place,r.source,r.time,r.group].join(' '))
    return terms.every(term=>search.includes(term))
  })
  const intro = `<p class="story-info"><b>${rows.length} 条</b> · ${today ? stamp(t)+' 日，周'+week(t) : '所有日期'} · 结果默认折叠<br>日期只核对已标注的日历限制。请另核对前置剧情、好感、营业时间和节庆安排。</p>`
  const empty = '<p class="empty">没有符合条件的剧情。</p><button data-action="clearStories">清空搜索与筛选</button>'
  return {filters,html:intro+(rows.map(row=>card(row,t)).join('')||empty)}
}
