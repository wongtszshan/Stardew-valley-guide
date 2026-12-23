import { named } from './names.js'
import { chips, select, wiki } from './ui.js'

const groups=['全部','制作','料理','加工','道具']
const types=['制作','料理','加工']
const featured=['621','645','B:12','B:15','B:FishSmoker','B:Dehydrator','B:21','B:13','B:25','B:9','B:105','B:10','B:20','B:16','B:24','B:163']
const generic={
  '-4': x=>x.cat==='鱼类', '-5':x=>x.egg, '-6':x=>x.milk,
  '-777':x=>['495','496','497','498'].includes(x.id),
  fruit:x=>x.cat==='水果',veg:x=>x.cat==='蔬菜',
  egg:x=>['176','180'].includes(x.id), large:x=>['174','182'].includes(x.id),
  mush:x=>['257','281','404','422','851'].includes(x.id)
}

function art(x) {
  const [a,b,width]=x.pic
  const tall=width===10
  const img=tall?'equipment':width===24?'springobjects':'Objects_2'
  return `<span aria-hidden="true" class="sprite tool-pic ${tall?'tall':''}" style="background-image:url(assets/${img}.png);background-size:${width}em auto;background-position:${-a}em ${-b*(tall?2:1)}em"></span>`
}
const words = x=>[x.n,x.en,x.alias||''].join(' ').toLowerCase()
const matches=(x,q)=>words(x).includes(q)||named(x.n,q)
const indexes=new WeakMap()

export function indexFor(data) {
  if (indexes.has(data)) return indexes.get(data)
  const {items,recipes}=data
  const entries=Object.entries(items).map(([id,x])=>({...x,id,egg:['176','174','180','182','305','442','289','928'].includes(id),
    milk:['184','186','436','438'].includes(id),makes:[],uses:[],runs:[]}))
  const byId=Object.fromEntries(entries.map(x=>[x.id,x]))
  for(const r of recipes) {
    byId[r.out].makes.push(r)
    if(r.machine) byId[r.machine].runs.push(r)
    for(const [id] of [...r.parts,...(r.alt||[])]) {
      const candidates=generic[id]?entries.filter(generic[id]):[]
      for(const x of [byId[id],...candidates]){
        if(r.machine==='B:12' && id==='veg' && ['262','304','815'].includes(x.id))continue
        if(r.machine==='B:Dehydrator' && id==='fruit' && x.id==='398')continue
        if(x.id!==r.out && !x.uses.includes(r)) x.uses.push(r)
      }
    }
  }
  const list=entries.filter(x=>x.cat!=='类别')
  const cats=['所有分类',...new Set(list.map(x=>x.cat).sort((a,b)=>a.localeCompare(b,'zh-CN')))]
  const idx={byId,list,cats}
  indexes.set(data,idx)
  return idx
}

function duration(r){
  if(r.days)return r.days+' 天'
  if(r.minutes<0)return '次日完成'
  if(r.minutes>=1440)return r.minutes.toLocaleString('zh-CN')+' 游戏分钟'
  const hr=Math.floor(r.minutes/60), min=r.minutes%60
  return (hr?hr+' 小时 ':'')+(min?min+' 分钟':'')
}
const source=(r,db)=>r.machine?db[r.machine].n+' · '+duration(r):r.learn
const ingredients=(parts,db)=>parts.map(([id,n])=>db[id].n+' × '+n).join('、')

export function workshop({workshop:data},query){
  const {mode=0,category=0,limit=30}=query
  const {list,byId:db,cats}=indexFor(data)
  const q=(query.q||'').trim().toLowerCase()
  const filters=chips(groups,mode)+(mode===4?select('category',cats,category):'')
  const rows=[]
  for(const x of list){
    if(mode===4 && category && x.cat!==cats[category])continue
    const own=x.makes.filter(r=>!mode||mode===4||mode===r.kind+1)
    if(mode>0 && mode<4 && !own.length)continue
    const hit=matches(x,q)
    const related=q && !hit && mode!==4 && own.find(r=>
      r.learn?.toLowerCase().includes(q)||r.machine&&matches(db[r.machine],q)||
      [...r.parts,...(r.alt||[])].some(([id])=>matches(db[id],q)))
    if(!hit&&!related&&!x.cat.includes(q))continue
    const primary=related||own[0]
    const fav=featured.indexOf(x.id)
    const rank=q?(x.n===q||x.en.toLowerCase()===q?0:hit?1:2):(fav>=0?fav:own.length?30:40)
    rows.push({x,primary,rank})
  }
  rows.sort((a,b)=>a.rank-b.rank)
  const cards=rows.slice(0,limit).map(({x,primary:r})=>{
    const sub=r&&mode!==4?source(r,db):x.get||x.d
    const tag=r&&mode!==4?types[r.kind]:x.cat
    return `<button class="work-row" data-tool="${x.id}"><i>${art(x)}</i><span class="work-copy"><b>${x.n}</b>
      <small>${sub}</small>${r&&mode!==4?'<span>'+ingredients(r.parts,db)+'</span>':''}</span><span class="tag">${tag}</span></button>`
  }).join('')
  const next=limit<rows.length?`<button data-action="moreTools">继续显示 · 还有 ${rows.length-limit} 种</button>`:''
  return {filters,html:`<p class="work-intro"><b>${rows.length} 种</b> · 点开查看来源、材料用量和用途。搜材料可反查配方。</p>`+
    (cards||'<p class="empty">没找到，试试切换到「全部」或缩短关键词。</p>')+next}
}

function link(x,n=''){
  return `<button class="material" data-tool="${x.id}">${art(x)}${x.n}${n?' × '+n:''}</button>`
}
export function detailFor(catalog,id,count=1,back=false){
  const {byId:db,list}=indexFor(catalog.workshop)
  const x=db[id]
  const linked=(parts)=>parts.map(([id,n])=>link(db[id],n*count)).join('')
  const batches=x.makes.length?`<div class="batch"><b>制作次数</b><button data-step="-1" aria-label="减少一次" ${count<=1?'disabled':''}>−</button>
    <strong aria-live="polite">${count}</strong><button data-step="1" aria-label="增加一次" ${count>=999?'disabled':''}>＋</button>
    <button data-step="10">+10</button><button data-step="0">重置</button></div>`:''
  const recipes=x.makes.map(r=>`<div class="formula">
    <b>${r.machine?db[r.machine].n:types[r.kind]} · ${x.n} × ${r.num*count}</b>
    <p>${r.machine?'每批 '+duration(r):'配方来源 · '+r.learn}${r.note?' · '+r.note:''}</p>
    <div class="materials">${linked(r.parts)}</div>
    ${r.alt?'<p>捕猎者职业改用</p><div class="materials">'+linked(r.alt)+'</div>':''}
    ${r.machine?'<div class="machine-link">使用 '+link(db[r.machine])+'</div>':''}
    </div>`).join('')
  const runs=x.runs.map(r=>`<div class="operation"><small>${ingredients(r.parts,db)} · ${duration(r)}</small><div>${link(db[r.out],r.num)} ${r.note||''}</div></div>`).join('')
  const uses=[...new Set(x.uses.map(r=>r.out))]
  const examples=generic[id]?list.filter(generic[id]):[]
  const crop=catalog.crops.find(c=>c.name===x.n)
  const fish=catalog.fish.filter(f=>f.name===x.n)
  const fans=catalog.villagers.filter(p=>p.loves.includes(x.n)).map(p=>p.name)
  const grow=crop?crop.seasons+' · '+crop.days+' 天成熟 · '+crop.source:''
  const fishing=fish.map(f=>[f.location,f.seasons==='全'?'四季':f.seasons,f.kind==='蟹笼'?'蟹笼':f.start+':00–'+(f.end>=24?'次日 ':'')+f.end%24+':00',f.weather==='全'?'':f.weather+'天',f.note].filter(Boolean).join(' · ')).join('<br>')
  return {title:art(x)+x.n,html:
    (back?'<button data-step="back">‹ 返回上一项</button>':'')+
    `<p class="muted">${x.cat}${x.en?' · '+x.en:''}${x.price?' · 基础价 '+x.price+' 金':''}</p>
    <p>${x.d}</p>`+([x.get,grow,fishing].filter(Boolean).map(s=>'<p class="origin">'+s+'</p>').join(''))+
    batches+recipes+
    (runs?'<h3>加工方式 · 每批</h3>'+runs:'')+
    (examples.length?'<h3>可选材料</h3><div class="materials">'+examples.map(y=>link(y)).join('')+'</div>':'')+
    (uses.length?'<h3>用它可以做</h3><div class="materials">'+uses.map(i=>link(db[i])).join('')+'</div>':'')+
    (fans.length?'<p>最爱它的居民 · '+fans.join('、')+'</p>':'')+
    (x.en?'<p>'+wiki(x.n.replace(/（[白棕]）/g,''))+'</p>':'')}
}
