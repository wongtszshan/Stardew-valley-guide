import { workshop, detailFor } from './workshop.js'
import { processing } from './processing.js?v=6.2'
import { stories } from './stories.js'
import { sprite } from './sprites.js?v=6.2'
import { loadCatalog } from './catalog.js?v=5'
import { year, season, seasons, day, week, dateIndex } from './calendar.js'
import { farming, plan, detail } from './farming.js'
import { fishing } from './fishing.js'
import { gifts } from './villagers.js?v=4'
import { sidebar } from './sidebar.js'
import { landscape } from './landscape.js'
import { select } from './ui.js'

const $ = selector => document.querySelector(selector)
const pages = [
  { title:'种植规划', hint:'搜索作物', view:farming, icon:'草莓' },
  { title:'钓鱼图鉴', hint:'鱼名、英文名或钓点', view:fishing, icon:'太阳鱼' },
  { title:'居民送礼', hint:'搜人名或礼物', view:gifts, icon:'粉红蛋糕' },
  { title:'剧情手册', hint:'人名、地点、奖励', view:stories, icon:'谜之书' },
  { title:'道具制作', hint:'名称、材料或来源', view:workshop, icon:'金锭' },
  { title:'加工收益', hint:'原料、成品、机器', view:processing, icon:'果酒' }
]
const query = { t:14, page:0, q:'', mode:0, sort:0, wet:false, weather:0, area:0, hour:0 }
let catalog

function show(title, html) {
  const dialog = $('dialog')
  dialog.innerHTML = `<div class="line"><h2 id="dialog-title">${title}</h2>
    <button class="cross" data-action="close" aria-label="关闭">×</button></div>${html}`
  if (!dialog.open) dialog.showModal()
}

function renderList(searchOnly = false) {
  const result = pages[query.page].view(catalog,query)
  if (!searchOnly) $('#filters').innerHTML = result.filters
  $('#results').innerHTML = result.html
}

function render() {
  const { t, page } = query
  const s = seasons.indexOf(season(t))
  $('#workshop').setAttribute('aria-pressed',String(page===4))
  $('#workshop').classList.toggle('on',page===4)
  $('nav').innerHTML = [0,1,2,3,5].map(i => { const {title,icon}=pages[i]; return `<button data-page="${i}" class="${page===i?'on':''}" aria-pressed="${page===i}">
    ${sprite(icon)}${title}</button>` }).join('')
  landscape(s)
  $('#kicker').textContent = `第 ${year(t)} 年　/　星期${week(t)}　·　${day(t)===28?'明天换季':'距换季还有 '+(29-day(t))+' 天'}`
  $('#date').textContent = `${season(t)}季 ${day(t)} 日`
  $('#controls').innerHTML = `<button aria-label="上一天" data-date="${t-1}" ${t===0?'disabled':''}>‹</button>
    <label><input aria-label="年份" type="number" data-key="year" min="1" max="999999" value="${year(t)}"> 年</label>
    ${select('season',[...seasons].map(x=>x+'季'),s,'季节')}
    ${select('day',Array.from({length:28},(_,i)=>(i+1)+' 日'),day(t)-1,'日期')}
    <button class="solid" aria-label="下一天" data-date="${t+1}">›</button>`
  $('#title').innerHTML = sprite(pages[page].icon) + pages[page].title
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
  query.limit = 30
  query[key] = v
  renderList()
}

const trail = []
function openTool(id,step) {
  const dialog = $('dialog')
  const top = dialog.scrollTop
  if (!dialog.open) trail.length = 0
  if (id) {
    if (trail.length) trail[trail.length-1].top=top
    trail.push({id,count:1,top:0})
  } else if (step==='back') trail.pop()
  const last = trail[trail.length-1]
  if (!last) return
  if (!id && step!=='back') last.count = step==='0'?1:Math.min(999,Math.max(1,last.count+Number(step)))
  const detail=detailFor(catalog,last.id,last.count,trail.length>1)
  show(detail.title,detail.html)
  dialog.scrollTop=id?0:step==='back'?last.top:top
}

function onClick(event) {
  const el = event.target.closest('[data-crop],button')
  if (!el) return
  const { action, date, page, mode, crop } = el.dataset
  if (el.dataset.tool || el.dataset.step) return openTool(el.dataset.tool,el.dataset.step)
  if (action === 'moreTools') {
    query.limit=(query.limit || 30)+30
    return renderList(true)
  }
  if (action === 'close') return $('dialog').close()
  if (action === 'water') {
    query.wet = !query.wet
    return render()
  }
  if (date != null) return changeDate(+date)
  if (el.dataset.person || action === 'clearStories') {
    const person = el.dataset.person
    const names = catalog.villagers.map(v=>v.name).sort((a,b)=>a.localeCompare(b,'zh-CN'))
    Object.assign(query,{page:3,mode:person ? 4 : 0,person:person ? names.indexOf(person)+1 : 0,q:'',today:0,weather:0})
    render()
    $('#title').scrollIntoView({block:'start'})
    return
  }
  if (page != null) {
    Object.assign(query,{page:+page,category:0,limit:30,mode:0,person:0,today:0,kind:0,weather:0,hour:0,area:0,q:''})
    render()
    if ($('#title').getBoundingClientRect().top < 0) $('#title').scrollIntoView({block:'start'})
    return
  }
  if (mode != null) {
    query.limit = 30
    query.category = 0
    query.person = 0
    query.mode = +mode
    return renderList()
  }
  const name = crop || el.closest('[data-crop]')?.dataset.crop
  if (name) {
    const item = catalog.crops.find(c => c.name === name)
    show(sprite(name) + name, detail(plan(item,query.t,query.wet)))
  }
}

$('#help').addEventListener('click', () => show(sprite('星之果实') + '谷间日历',`
  <p>直接选择年份、季节和日期，或点日历跳转。日期仅用于试算，刷新后回到第 1 年春 15 日。手册不读取存档，不保存或上传查询内容。</p>
  <h3>露天种植</h3><p>播种当天浇水，过一晚算一天。默认每天浇水、及时采收，无加速肥和农业学家加成。临水选项影响未碾米和芋头。皮埃尔筛选按当年常规货架，不保证当天开门。</p>
  <p>净收益按一次播种全部普通品质收成减一次种子费，不计随机增产、职业、加工或补种。未知成本显示横线。</p>
  <h3>道具制作</h3><p>点顶部「道具制作」，可用中英文名称、配方来源或材料查询。点材料继续查，左上角可返回。次数按每批产量计算。加工与道具来源为常用条目，价格不计品质和职业。</p><h3>加工收益</h3><p>选择原料品质与工匠职业，查询普通加工售价、增值、每批材料、耗时和特殊用途；展开条目比较其他路线，包括地窖陈酿。只在当前页面计算，不存储数据。</p><h3>剧情手册</h3><p>收录主线、地区解锁、部分支线及居民好感事件。日期只筛选首段已知的日历条件，不读取存档。搜索也能匹配折叠的结果，例如蓝鸡、茶苗。</p><h3>资料范围</h3><p>收录原版 1.6 主要作物、野种、72 项鱼类收集品、5 种二代鱼王、部分最爱礼物和主要节日。未涵盖温室、模组、全部任务及解锁条件。</p><p class="muted">游戏美术 © ConcernedApe · <a href="https://github.com/ffffhx/stardew-valley-assets" target="_blank" rel="noreferrer">素材来源</a></p>`))

async function start() {
  try {
    catalog = await loadCatalog()
    render()
    document.addEventListener('click',onClick)
    document.addEventListener('change',onChange)
    $('#q').addEventListener('input', e => {
      query.limit = 30
      query.q = e.target.value.trim()
      if(query.page===5){query.mode=0;renderList()} else renderList(true)
    })
  } catch (error) {
    console.error(error)
    $('#results').innerHTML = '<p class="alert">资料加载失败，请用网站地址打开并刷新重试。</p>'
  }
}
start()

