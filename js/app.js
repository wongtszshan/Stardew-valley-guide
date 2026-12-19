import { loadCatalog } from './catalog.js'
import { year, season, seasons, day, week, dateIndex } from './calendar.js'
import { farming, plan, detail } from './farming.js'
import { fishing } from './fishing.js'
import { gifts } from './villagers.js'
import { sidebar } from './sidebar.js'
import { landscape } from './landscape.js'
import { select } from './ui.js'

const $ = selector => document.querySelector(selector)
const pages = [
  { title:'种植规划', hint:'搜索作物', view:farming, icon:'M12 21v-7C12 7 16 4 22 4Q22 14 12 14Q2 14 2 6Q12 6 12 14' },
  { title:'钓鱼', hint:'搜索鱼名', view:fishing, icon:'M6 12Q16 1 23 12Q16 23 6 12L2 17V7L6 12M17 11h.2' },
  { title:'居民送礼', hint:'搜人名或礼物', view:gifts, icon:'M3 10h18v11H3zM2 6h20v4H2zM12 21V6Q5 6 6 3Q8 0 12 6Q16 0 18 3Q19 6 12 6' }
]
const query = { t:14, page:0, q:'', mode:0, sort:0, wet:false, weather:0, area:0, hour:0 }
let catalog

function show(title, html) {
  const dialog = $('dialog')
  dialog.innerHTML = `<div class="line"><h2 id="dialog-title">${title}</h2>
    <button class="cross" data-action="close" aria-label="关闭">×</button></div>${html}`
  dialog.showModal()
}

function renderList(searchOnly = false) {
  const result = pages[query.page].view(catalog,query)
  if (!searchOnly) $('#filters').innerHTML = result.filters
  $('#results').innerHTML = result.html
}

function render() {
  const { t, page } = query
  const s = seasons.indexOf(season(t))
  $('nav').innerHTML = pages.map(({title,icon},i) => `<button data-page="${i}" class="${page===i?'on':''}" aria-pressed="${page===i}">
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${icon}"/></svg>${title}</button>`).join('')
  landscape(s)
  $('#kicker').textContent = `第 ${year(t)} 年　/　星期${week(t)}　·　${day(t)===28?'明天换季':'距换季还有 '+(29-day(t))+' 天'}`
  $('#date').textContent = `${season(t)}季 ${day(t)} 日`
  $('#controls').innerHTML = `<button aria-label="上一天" data-date="${t-1}" ${t===0?'disabled':''}>‹</button>
    <label><input aria-label="年份" type="number" data-key="year" min="1" max="999999" value="${year(t)}"> 年</label>
    ${select('season',[...seasons].map(x=>x+'季'),s,'季节')}
    ${select('day',Array.from({length:28},(_,i)=>(i+1)+' 日'),day(t)-1,'日期')}
    <button class="solid" aria-label="下一天" data-date="${t+1}">›</button>`
  $('#title').textContent = pages[page].title
  $('#q').placeholder = pages[page].hint
  $('#q').value = query.q
  renderList()
  $('aside').innerHTML = sidebar(catalog,query)
}

function changeDate(t) {
  query.t = Math.max(0,Math.min(999999*112-1,t))
  render()
}

function onChange({target}) {
  const key = target.dataset.key
  if (!key) return
  const v = Number(target.value), t = query.t
  if (key === 'year') return changeDate(target.validity.valid && v ? dateIndex(v,seasons.indexOf(season(t)),day(t)) : t)
  if (key === 'season') return changeDate(dateIndex(year(t),v,day(t)))
  if (key === 'day') return changeDate(t - day(t) + v + 1)
  query[key] = v
  renderList()
}

function onClick(event) {
  const el = event.target.closest('[data-crop],button')
  if (!el) return
  const { action, date, page, mode, crop } = el.dataset
  if (action === 'close') return $('dialog').close()
  if (action === 'water') {
    query.wet = !query.wet
    return render()
  }
  if (date != null) return changeDate(+date)
  if (page != null) {
    Object.assign(query,{page:+page,mode:0,q:''})
    return render()
  }
  if (mode != null) {
    query.mode = +mode
    return renderList()
  }
  const name = crop || el.closest('[data-crop]')?.dataset.crop
  if (name) {
    const item = catalog.crops.find(c => c.name === name)
    show(item.icon + ' ' + name, detail(plan(item,query.t,query.wet)))
  }
}

$('#help').addEventListener('click', () => show('谷间日历',`
  <p>直接选择年份、季节和日期，或点日历跳转。日期仅用于试算，刷新后回到第 1 年春 15 日。手册不读取存档，不保存或上传查询内容。</p>
  <h3>露天种植</h3><p>播种当天浇水，过一晚算一天。默认每天浇水、及时采收，无加速肥和农业学家加成。临水选项影响未碾米和芋头。皮埃尔筛选按当年常规货架，不保证当天开门。</p>
  <p>净收益按一次播种全部普通品质收成减一次种子费，不计随机增产、职业、加工或补种。未知成本显示横线。</p>
  <h3>资料范围</h3><p>收录原版 1.6 主要作物、野种、常见钓点、部分最爱礼物和主要节日。未涵盖温室、模组、特殊任务及全部解锁条件。</p>`))

async function start() {
  try {
    catalog = await loadCatalog()
    render()
    document.addEventListener('click',onClick)
    document.addEventListener('change',onChange)
    $('#q').addEventListener('input', e => {
      query.q = e.target.value.trim()
      renderList(true)
    })
  } catch (error) {
    console.error(error)
    $('#results').innerHTML = '<p class="alert">资料加载失败，请用网站地址打开并刷新重试。</p>'
  }
}
start()
