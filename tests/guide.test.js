import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { year, week, stamp, untilBirthday } from '../js/calendar.js'
import { seasonal, plan, farming, detail } from '../js/farming.js'
import { fishing, matches } from '../js/fishing.js'
import { gifts } from '../js/villagers.js'
import { sidebar } from '../js/sidebar.js'

const read = path => readFileSync(new URL('../' + path, import.meta.url),'utf8')
const db = Object.fromEntries(['crops','fish','villagers','festivals'].map(k => [k, JSON.parse(read('data/'+k+'.json'))]))
const crop = name => db.crops.find(c => c.name === name)
const options = { t:14, wet:false, q:'', mode:0, sort:0, area:0, weather:0, hour:0 }

test('date boundary and year-specific availability', () => {
  assert.equal(year(112),2)
  assert.equal(stamp(112),'春 1 日')
  assert.equal(week(112),'一')
  assert.equal(untilBirthday(db.villagers.find(p => p.name === '肯特'),0),115)
  assert.equal(plan(crop('蒜'),14).local,false)
  assert.equal(plan(crop('蒜'),126).local,true)
})

test('harvest, replant, irrigation, deadline and season rollover', () => {
  assert.deepEqual(plan(crop('草莓'),14).dates,[22,26])
  const single = plan(crop('防风草'),14)
  assert.equal(single.count,1)
  assert.deepEqual(single.dates,[18,22,26])
  assert.equal(plan(crop('花椰菜'),15).count,1)
  assert.equal(plan(crop('花椰菜'),16).count,0)
  assert.equal(plan(crop('未碾米'),21,true).first,27)
  assert.equal(plan(crop('未碾米'),21).count,0)
  assert.deepEqual(plan(crop('玉米'),55).dates,[69,73,77,81])
  assert.equal(plan(crop('霜瓜'),105).count,0)
  assert.equal(plan(crop('胡萝卜'),14).profit,null)
})

test('overnight fishing and reverse gift lookup', () => {
  const fish = db.fish.find(f => f.name === '鲷鱼')
  assert.ok(matches(fish,{...options,hour:20}))
  assert.ok(!matches(fish,{...options,hour:1}))
  assert.match(gifts(db,{...options,q:'草莓'}).html,/玛鲁/)
})

test('data integrity and rendering all dates over two years', () => {
  assert.equal(new Set(db.crops.map(c => c.name)).size,db.crops.length)
  for (const c of db.crops) {
    assert.ok(c.days > 0 && c.regrow >= 0 && c.yield >= 1)
    assert.match(c.seasons,/^[春夏秋冬]{1,3}$/)
  }
  for (let t=0; t<224; t++) {
    const q = {...options,t}
    const views = [sidebar(db,q),gifts(db,q).html,fishing(db,q).html]
    for (let mode=0; mode<4; mode++) views.push(farming(db,{...q,mode}).html)
    for (const c of seasonal(db.crops,t,false)) views.push(detail(c))
    assert.doesNotMatch(views.join(''), /undefined|NaN|Infinity/)
  }
})

test('client uses only static catalog requests and no storage APIs', () => {
  const scripts = readdirSync(new URL('../js/',import.meta.url)).map(f => read('js/'+f)).join('\n')
  assert.doesNotMatch(scripts + read('index.html'),/localStorage|sessionStorage|indexedDB|document\.cookie|sendBeacon|XMLHttpRequest|WebSocket|我的田地|valley1/)
  assert.equal(scripts.match(/fetch\(/g)?.length,1)
})

import { sprite, portrait } from '../js/sprites.js'
test('all displayed assets have atlas positions and app icons exist', () => {
  const items = new Set([...db.crops, ...db.fish].map(x => x.name))
  for (const p of db.villagers) {
    assert.ok(portrait(p.name), p.name)
    p.loves.forEach(x => items.add(x))
  }
  for (const n of items) assert.ok(sprite(n), n)
  assert.equal(new Set([...items].map(sprite)).size,items.size)
  for (const size of [32,180,192,512]) {
    const png = readFileSync(new URL('../assets/icon-' + size + '.png',import.meta.url))
    assert.equal(png.readUInt32BE(16),size)
    assert.equal(png.readUInt32BE(20),size)
  }
})

test('collection size, grouped hours, name aliases and conditions', () => {
  const all = {...options,mode:1}
  const view = changes => fishing(db,{...all,...changes}).html
  const count = changes => (view(changes).match(/<article/g) || []).length
  assert.equal(count({}),77)
  assert.equal(count({kind:3}),5)
  assert.equal(count({kind:4}),10)
  assert.equal(count({kind:5}),6)
  for (const q of ['青花鱼','长鳍金枪鱼','albacore']) {
    assert.equal(count({q}),1)
    assert.match(view({q}),/青花鱼.*06:00–11:00 \/ 18:00–次日 02:00/s)
  }
  assert.match(view({q:'青花鱼',mode:0}),/当前条件不匹配/)
  const albacore = db.fish.filter(f => f.name === '青花鱼')
  for (const h of [6,10,11,17,18,25]) {
    assert.equal(albacore.some(f=>matches(f,{...options,t:84,hour:h-5})),h<11||h>=18)
  }
  for (const d of [14,15,17,18]) assert.equal(count({area:11,mode:0,t:83+d}),d===15||d===17?8:0)
  assert.match(view({area:10}),/黄貂鱼/)
  assert.match(view({area:12}),/虚空鲑鱼/)
  assert.match(gifts(db,{...options,q:'超级海参'}).html,/法师/)
  assert.match(farming(db,{...options,t:28,q:'夏南瓜'}).html,/金皮西葫芦/)
  assert.match(farming(db,{...options,mode:4}).html,/齐瓜/)
})

import { stories, fitsDate } from '../js/stories.js'
const events = JSON.parse(read('data/stories.json'))
const eventView = extra => stories({...db,stories:events},{...options,...extra}).html
test('story index covers every gift recipient, with local art and collapsed outcomes',()=>{
  const html = eventView({})
  assert.equal((html.match(/<details>/g)||[]).length,events.length)
  assert.doesNotMatch(html,/details open|undefined|NaN/)
  for (const r of events) {
    for(const field of ['place','title','time','need','result','source']) assert.ok(r[field],field)
    for (const who of r.people||[]) assert.ok(portrait(who),who)
  }
  for(const person of db.villagers) assert.ok(events.some(r=>r.people?.includes(person.name)),person.name)
  assert.match(eventView({q:'蓝鸡'}),/谢恩 · 8 心/)
  assert.match(eventView({q:'茶苗'}),/卡洛琳 · 2 心/)
  assert.match(eventView({q:'艾略特 8心'}),/艾利欧特 · 8 心/)
  assert.match(eventView({mode:5}),/克林特 · 6 心/)
  assert.doesNotMatch(eventView({mode:4,person:1}),/社区中心 · 老鼠/)
})
test('calendar restrictions preserve missable seasons, weekday rules, and year rollovers',()=>{
  const fits = (name,t)=>fitsDate(events.find(r=>r.title===name),t)
  assert.equal(fits('山姆 · 3 心',83),true)
  for(const t of [84,112]) assert.equal(fits('山姆 · 3 心',t),false)
  assert.equal(fits('爷爷的评价',223),false)
  assert.equal(fits('爷爷的评价',224),true)
  assert.equal(fits('潘妮 · 8 心',112+44),false)
  assert.equal(fits('潘妮 · 8 心',112+49),true)
  assert.equal(fits('克林特 · 3 心',14),true)
  assert.equal(fits('克林特 · 3 心',15),false)
  assert.match(eventView({t:84,today:1}),/冬日谜团/)
  assert.doesNotMatch(eventView({t:83,today:1}),/冬日谜团/)
  assert.doesNotMatch(eventView({weather:1}),/塞巴斯蒂安 · 8 心/)
  assert.match(eventView({weather:2}),/塞巴斯蒂安 · 8 心/)
})

import { workshop, indexFor, detailFor } from '../js/workshop.js'
const guide = {...db, workshop:JSON.parse(read('data/workshop.json'))}
const index = indexFor(guide.workshop)
test('catalog links, recipes, unlocks and sprite boundaries',()=>{
  assert.equal(index.list.length,779)
  assert.deepEqual([0,1,2].map(k=>guide.workshop.recipes.filter(r=>r.kind===k).length),[150,81,47])
  for(const x of Object.values(index.byId)){
    const [col,row,width]=x.pic
    assert.ok(col>=0 && col<width && row>=0 && row<({10:8,24:39,8:20})[width],x.n)
    const detail=detailFor(guide,x.id)
    assert.doesNotMatch(detail.html+detail.title,/undefined|NaN|LocalizedText/)
  }
  for(const r of guide.workshop.recipes){
    assert.ok(r.learn || index.byId[r.machine])
    assert.ok(index.byId[r.out] && r.num>0)
    for(const [id,n] of [...r.parts,...(r.alt||[])])assert.ok(index.byId[id] && n>0)
  }
})
test('workshop quantities, reverse lookup, Chinese and English search',()=>{
  const find=q=>workshop(guide,{q}).html
  assert.match(find('Keg'),/小桶/)
  assert.match(find('铱洒水器'),/铱制洒水器/)
  assert.match(find('木材'),/小桶/)
  assert.match(detailFor(guide,'621',10).html,/铁锭 × 10/)
  assert.match(detailFor(guide,'685',3).html,/鱼饵 × 15/)
  assert.match(detailFor(guide,'710').html,/铜锭 × 2/)
  assert.match(detailFor(guide,'B:12').html,/果酒/)
  assert.match(detailFor(guide,'454').html,/果酒/)
  assert.match(detailFor(guide,'204').html,/第2年春28日/)
  assert.ok(index.byId['145'].uses.some(r=>r.out==='227'))
  assert.doesNotMatch(find('<script>'),/<script>/)
})
