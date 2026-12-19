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
