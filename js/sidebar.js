import { sprite, portrait } from './sprites.js'
import { season, day, stamp, week, untilBirthday } from './calendar.js'
import { seasonal } from './farming.js'

export function sidebar({ crops, festivals, villagers }, { t, wet }) {
  const birthday = a => villagers.find(p => untilBirthday(p,a) === 0)
  const festival = a => festivals[season(a) + day(a)]
  const start = t - day(t) + 1
  const dates = Array.from({length:28}, (_,i) => {
    const a = start + i, person = birthday(a), event = festival(a)
    const title = [person && person.name + '生日', event].filter(Boolean).join(' ')
    return `<button title="${title}" data-date="${a}" class="${a === t ? 'active' : ''}">${i+1}
      <span class="dots">${person ? '<span class="dot b"></span>' : ''}${event ? '<span class="dot e"></span>' : ''}</span></button>`
  })
  const labels = [...'一二三四五六日'].map(x => `<small>${x}</small>`)
  const tips = []
  if (season(t) === '春' && day(t) >= 15 && day(t) <= 18) tips.push(['覆盆子季','春 15–18 日，可采摘灌木上的红果。'])
  if (season(t) === '秋' && day(t) >= 8 && day(t) <= 11) tips.push(['黑莓季','秋 8–11 日，可从灌木采摘黑莓。'])
  if (week(t) === '三') tips.push(['周三店休','社区中心修复前，皮埃尔通常不营业。'])
  for (let a = t; a < t + 8; a++) {
    const person = birthday(a), event = festival(a)
    if (event) tips.push([stamp(a) + ' · ' + event, ''])
    if (person) tips.push([stamp(a) + ' · ' + person.name + '生日', '最爱 ' + person.loves.slice(0,3).join('、'),person.name])
  }
  const deadlines = seasonal(crops,t,wet).filter(c => c.last >= t && c.last <= t+3)
    .sort((a,b) => a.last - b.last)
    .map(c => `<div class="line note"><b>${sprite(c.name)}${c.name}</b><span class="tag warn">${c.last === t ? '当天截止' : stamp(c.last) + ' 截止'}</span></div>`)
  return `<section><div class="line"><h3>${sprite(({春:'郁金香',夏:'向日葵',秋:'枫糖棒',冬:'霜瓜'})[season(t)])}${season(t)}季日历</h3><div>
    <button class="action" aria-label="上季" data-date="${t-28}" ${t<28?'disabled':''}>‹</button>
    <button class="action" aria-label="下季" data-date="${t+28}">›</button></div></div>
    <div class="cal">${labels.join('')}${dates.join('')}</div>
    <small><span class="dot b"></span> 生日　<span class="dot e"></span> 节日</small></section>
    ${deadlines.length ? '<section class="deadline"><h3>' + sprite('春季野种') + '播种倒计时</h3>' + deadlines.join('') + '</section>' : ''}
    ${tips.length ? '<section><h3>' + sprite('粉红蛋糕') + '近期活动</h3>' + tips.map(([a,b,name]) => `<div class="note occasion">${name ? portrait(name) : ''}<div><b>${a}</b><p class="muted">${b}</p></div></div>`).join('') + '</section>' : ''}`
}
