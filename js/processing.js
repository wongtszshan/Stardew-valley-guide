import { entries, evaluate, sources } from './processing-data.js?v=6.2'
import { sprite } from './sprites.js?v=6.2'
import { chips, select } from './ui.js'

const groups=['全部','水果','蔬菜谷物','采集资源','动物产品','成品与饲养','鲜花','鱼类与鱼籽','蜂蜜','矿物与材料']
const fmt=n=>Math.round(n*10)/10===Math.round(n)?Math.round(n).toLocaleString('zh-CN'):Number(n.toFixed(1)).toLocaleString('zh-CN')
const gold=n=>fmt(n)+'g'
const links=key=>{
  const s=sources[key]||sources.crops
  return '<span class="processing-source">资料：'+s.slice(1).map((url,i)=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+(i===0?s[0]:'对照资料')+' ↗</a>').join(' · ')+'</span>'
}
const faq=[
 ['蛋黄酱','鸡蛋 · 蛋黄酱机 · 最终商品','做好后直接出售。普通蛋黄酱 190g / 工匠 266g；大鸡蛋产金星 285g / 399g。可留部分做卷心菜沙拉、鱼肉卷或送礼；普通蛋黄酱可食用（1.6）。虚空蛋黄酱留一瓶用于女巫小屋任务。','mayo'],
 ['奶酪','牛奶 · 羊奶 · 地窖','奶酪可直接出售，也可以继续在地窖陈酿。普通奶酪铱星工匠售价 644g，山羊奶酪 1,120g；从金星升铱星需 7 天。奶酪是矿洞补给。','cheese'],
 ['布料','羊毛 · 兔毛 · 织布机','直接出售或用于制衣、磨坊等建造。高星动物毛优先编织：铱星必出两份布料。','wool'],
 ['松露油','产油机 · 最终商品','直接出售，保留一瓶做任务或求雨图腾。没有工匠时铱星松露直接卖更值钱。','oil'],
 ['果酒和果酱','陈酿 · 小桶 · 罐头瓶','果酒可以放地窖陈酿桶升级品质（普通到铱星需 56 天）。果酱、腌菜、果干一般直接卖。酿酒价值高不代表每天收益高；罐头瓶处理快，烘干机一次消耗 5 个。','keg'],
 ['磨坊','小麦 · 甜菜 · 未碾米','小麦变面粉 50g；甜菜变 3 糖合计 150g；未碾米变大米 100g。可一次投入大量原料，次日取出，注意输出箱空间。不受工匠加成。','mill'],
 ['熏鱼','熏鱼机 · 煤炭 · 鱼','保留鱼品质，售价翻倍；工匠、渔夫或垂钓者职业可叠加。每条消耗一煤炭，50 游戏分钟。优先高价高星鱼；煤炭买价第一年 150g、第二年起 250g。','fish'],
 ['树液与苔藓','肥料 · 绿雨 · 采集','低价资源尽量留作材料。收集苔藓只需刮树干，不必砍树；可做蘑菇树桩、高级鱼饵等。','sap'],
 ['养马与围栏','马厩 · 胡萝卜 · 放养','马不是生产型牲畜，无需围栏、每日喂食或抚摸。下马后原地等待，睡觉后次日自动回马厩。喂一根胡萝卜可提高当天速度。纵向通道宜留两格宽。','horse'],
 ['普通牲畜与猪','鸡舍 · 畜棚 · 围栏','围栏仅为管理，动物不会逃离农场。猪建议围起来方便收松露；别在动物还没回棚时关闭动物门，夜间可能发生袭击。','horse']
]
function faqList(q){
  const picked=faq.filter(x=>x.join(' ').toLowerCase().includes(q))
  return picked.map(([n,tag,note,src])=>'<article class="processing-faq"><h3>'+sprite(n)+n+'</h3><small>'+tag+'</small><p>'+note+'</p>'+links(src)+'</article>').join('')
}
function renderCard(x,quality,artisan,fishJob,coalPrice){
  const {raw,ops}=evaluate(x,quality,artisan,fishJob,coalPrice)
  const best=ops.find(o=>!o.age)
  const ages=ops.find(o=>o.age)
  const worth=best&&best.delta>0
  const label=worth?best.machine:best?'加工无额外收益':'留用或直接出售'
  return '<article class="processing-item"><div class="processing-head"><div class="processing-name">'+sprite(x.name)+'<div><h3>'+x.name+'</h3><small>'+groups[x.group]+'</small></div></div><span class="tag '+(worth?'':'warn')+'">'+label+'</span></div>'+
    '<div class="processing-metrics"><div><small>原料售价 / 个</small><strong>'+gold(raw)+'</strong></div><div><small>'+(best?'常规最佳 / 原料':'推荐')+'</small><strong>'+(best?gold(best.each):'—')+'</strong></div><div><small>净增值 / 个</small><strong class="'+(worth?'gain':'')+'">'+(best?(best.delta>0?'+':'')+gold(best.delta):'—')+'</strong></div></div>'+
    (best?'<div class="processing-route"><b>'+best.name+'</b><span>'+best.machine+' · '+best.days+(best.n>1?' · '+best.n+' 个原料/批':'')+(best.wool?' · 期望值':'')+(best.coal?' · 每批1煤炭':'')+'</span></div>':'')+
    (ages?'<div class="processing-age">可继续陈酿 · '+ages.name+' <b>'+gold(ages.each)+'</b> · '+ages.days+'</div>':'')+
    '<details class="processing-detail"><summary>全部处理方式 / 用途</summary>'+
    (ops.length?'<div class="processing-options">'+ops.map(o=>'<div><span><b>'+o.name+'</b><small>'+o.machine+' · '+o.days+(o.n>1?' · '+o.n+' 个/批':'')+(o.wool?' · 平均产值':'')+(o.coal?' · 每批1煤炭':'')+'</small></span><span><strong>'+gold(o.total)+'</strong>'+(o.n>1?'<small>折合 '+gold(o.each)+'/个</small>':'')+'</span></div>').join('')+'</div>':'')+
    (x.note?'<p>'+x.note+'</p>':'')+links(x.src)+'</details></article>'
}
export function processing(catalog,query){
  const mode=query.mode||0, q=(query.q||'').trim().toLowerCase(), quality=query.procQuality||0, artisan=(query.procArtisan??1)===1, sort=query.procSort||0, fishJob=query.procFishJob||0, coalPrice=[15,150,250,0][query.procCoal||0]
  const filters=chips(groups,mode)+'<div class="processing-controls">'+select('procArtisan',['无职业加成','工匠 +40%（含农耕人）'],artisan?1:0,'职业')+select('procQuality',['普通原料','银星原料','金星原料','铱星原料'],quality,'原料品质')+select('procSort',['按分类','按增值排序','按售价排序'],sort,'排序')+((mode===7||mode===9||q)?select('procFishJob',['无钓鱼售价加成','渔夫 +25%','垂钓者 +50%'],fishJob,'钓鱼职业')+select('procCoal',['煤炭 15g（出售价值）','煤炭 150g（首年购买）','煤炭 250g（次年起购买）','煤炭 0g（不计成本）'],query.procCoal||0,'煤炭成本'):'')+'</div>'
  const list=entries(catalog).filter(x=>(!mode||x.group===mode)&&[x.name,x.alias||'',x.note,...x.ops.map(o=>o.machine+' '+o.name)].join(' ').toLowerCase().includes(q))
  const key=x=>{const b=evaluate(x,quality,artisan,fishJob,coalPrice).ops.find(o=>!o.age);return b?(sort===1?b.delta:b.each):0}
  list.sort((a,b)=>sort?key(b)-key(a):a.group-b.group)
  const intro='<div class="processing-intro"><b>加工价值查询</b><p>售价以单个原料为基准，展开可看每批产量、耗时和其他路线。常规推荐不将长时间陈酿计入；不计机器和种子成本、特殊书籍或牧场主等加成。熏鱼、熔炉已扣所选煤炭成本（默认15g/个）；品质通常不影响成品，熏鱼除外。搜索输入时自动回到全部分类。</p></div>'
  const f=mode===5||(!mode&&q)?faqList(q):''
  const body=list.map(x=>renderCard(x,quality,artisan,fishJob,coalPrice)).join('')
  return {filters,html:intro+(mode!==5?'<p class="work-intro">'+list.length+' 项原料 · 价格单位 g · 织布显示期望值</p>':'')+body+f+(!body&&!f?'<p class="empty">未找到匹配条目，试试换个关键词。</p>':'')+(!mode&&!q?'<p class="processing-foot">想知道成品用途、磨坊和动物饲养？切换「成品与饲养」。</p>':'')}
}
