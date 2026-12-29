// 1.6 processing reference. Input prices are base quality; output prices follow Wiki formulas.
export const sources = {
  crops:['农作物','https://zh.stardewvalleywiki.com/蔬菜','https://zh.stardewvalleywiki.com/水果'],
  keg:['小桶','https://zh.stardewvalleywiki.com/小桶','https://stardewvalleywiki.com/Keg'],
  jar:['罐头瓶','https://zh.stardewvalleywiki.com/罐头瓶','https://stardewvalleywiki.com/Preserves_Jar'],
  dry:['烘干机','https://zh.stardewvalleywiki.com/烘干机','https://stardewvalleywiki.com/Dried_Mushrooms'],
  mill:['磨坊','https://zh.stardewvalleywiki.com/磨坊','https://stardewvalleywiki.com/Mill'],
  animal:['动物产品','https://zh.stardewvalleywiki.com/工匠物品','https://stardewvalleywiki.com/Animal_Products_Profitability'],
  wool:['动物毛','https://stardewvalleywiki.com/Wool','https://stardewvalleywiki.com/Cloth'],
  oil:['松露油','https://stardewvalleywiki.com/Truffle_Oil','https://stardewvalleywiki.com/Truffle'],
  mayo:['蛋黄酱','https://stardewvalleywiki.com/Mayonnaise','https://stardewvalleywiki.com/Mayonnaise_Machine'],
  cheese:['陈酿','https://stardewvalleywiki.com/Cheese','https://stardewvalleywiki.com/Cask'],
  sap:['树液','https://stardewvalleywiki.com/Sap','https://zh.stardewvalleywiki.com/苔藓'],
  horse:['马','https://zh.stardewvalleywiki.com/动物','https://stardewvalleywiki.com/Animals#Horse'],
  fish:['熏鱼','https://zh.stardewvalleywiki.com/熏鱼','https://stardewvalleywiki.com/Smoked_Fish']
}
const op=(machine,name,value,days,opts={})=>({machine,name,value,days,n:1,artisan:true,...opts})
const jar=(b)=>op('罐头瓶','腌菜 / 果酱',2*b+50,'2–3 天')
const dry=(b,name='果干')=>op('烘干机',name,Math.floor(7.5*b+25),'约 1 天',{n:5})
const wine=b=>op('小桶','果酒',3*b,'约 7 天')
const juice=b=>op('小桶','蔬菜汁',Math.floor(2.25*b),'约 4 天')
const age=b=>op('小桶 → 地窖陈酿桶','铱星果酒',6*b,'约 7 + 56 天',{age:true})
const vegNames=['防风草','土豆','花椰菜','青豆','甘蓝菜','胡萝卜','蒜','西红柿','萝卜','红叶卷心菜','金皮西葫芦','芋头','玉米','南瓜','茄子','小白菜','苋菜','山药','洋蓟','甜菜','西蓝花','未碾米']
const fruitNames=['草莓','大黄','上古水果','甜瓜','蓝莓','辣椒','杨桃','菠萝','蔓越莓','葡萄','霜瓜']
const flowerNames=['郁金香','蓝爵','虞美人花','夏季亮片','向日葵','玫瑰仙子']
const fruitTree=[['苹果',100,'Apple'],['杏子',50,'Apricot'],['樱桃',80,'Cherry'],['橙子',100,'Orange'],['桃子',140,'Peach'],['石榴',140,'Pomegranate'],['香蕉',150,'Banana'],['芒果',130,'Mango']]
const forageFruit=[['黑莓',20,'Blackberry','熊的知识会使原果售价 ×3；请自行考虑该加成。'],['野梅',80,'Wild Plum'],['香味浆果',80,'Spice Berry'],['覆盆子',5,'Salmonberry','熊的知识会使原果售价 ×3。'],['水晶果',150,'Crystal Fruit'],['仙人掌果子',75,'Cactus Fruit'],['椰子',100,'Coconut']]
const special={
  '啤酒花':[op('小桶','淡啤酒',300,'1–2 天'),jar(25)],
  '小麦':[op('小桶','啤酒',200,'1–2 天'),op('磨坊','小麦粉',50,'次日',{artisan:false,bulk:true}),jar(25)],
  '咖啡豆':[op('小桶','咖啡',150,'2 小时',{n:5,artisan:false})],
  '茶叶':[op('小桶','绿茶',100,'3 小时'),jar(50)],
  '甜菜':[jar(100),juice(100),op('磨坊','糖 ×3',150,'次日',{artisan:false,bulk:true})],
  '未碾米':[jar(30),juice(30),op('磨坊','大米',100,'次日',{artisan:false,bulk:true})],
  '玉米':[jar(50),juice(50),op('产油机','油',100,'约 16 小时',{artisan:false})],
  '向日葵':[op('产油机','油',100,'1 小时',{artisan:false})]
}
const tips={
  '上古水果':'前期先扩种；成熟后每 7 天收获，优先酿酒；地窖空位再陈酿。',
  '杨桃':'高价果酒适合地窖陈酿；种子成本另算。',
  '宝石甜莓':'不能进小桶、罐头瓶或烘干机。留 1 个给秘密森林雕像，其余出售或留种。',
  '葡萄':'葡萄干（每包消耗 5 个）可供祝尼魔小屋使用，有 20% 概率双倍收获。',
  '蓝莓':'单颗酒、酱同价；罐头瓶比小桶快，积压可烘干。',
  '蔓越莓':'果酒单颗最高；若库存很多，可用烘干机快速周转。',
  '小麦':'小桶酿酒增值很大；磨坊面粉主要用作料理。',
  '甜菜':'腌菜单颗售价更高；磨坊一次可处理全部，1 颗产 3 糖。',
  '未碾米':'磨坊次日批量产米，腌制单颗售价稍高。',
  '咖啡豆':'5 颗同品质豆制 1 杯咖啡；咖啡速度加成，适合留用。',
  '向日葵':'花也可榨油，但高星原花出售可能更值钱。'
}
function fruitOps(b,name){return [wine(b),jar(b),name==='葡萄'?op('烘干机','葡萄干',600,'约 1 天',{n:5,artisan:false}):dry(b),age(b)]}
function row(name,base,group,ops,note='',src='crops',opts={}){return {name,base,group,ops,note,src,...opts}}
export function entries(catalog){
  const list=catalog.crops.filter(c=>c.price!=null).map(c=>{
    const name=c.name,b=c.price,fruit=fruitNames.includes(name),flower=flowerNames.includes(name)
    const ops=special[name]|| (fruit?fruitOps(b,name):vegNames.includes(name)?[jar(b),juice(b)]:[])
    return row(name,b,fruit?1:flower?6:2,ops,tips[name]||(flower?'鲜花通常直接售卖或送礼；种在蜂房附近可提高花蜜价值。':''),'crops',{tiller:name!=='宝石甜莓',alias:(c.aliases||[]).join(' ')})
  })
  list.push(...fruitTree.map(([n,b,en])=>row(n,b,1,fruitOps(b,n),'果树产物可酿酒或做果酱。','crops',{tiller:true,alias:en})))
  list.push(...forageFruit.map(([n,b,en,note])=>row(n,b,1,fruitOps(b,n),note||'留少量用于任务及料理。','crops',{alias:en})))
  list.push(row('茶叶',50,2,special['茶叶'],'绿茶速度快，罐头单份售价高。','keg',{tiller:true}))
  for(const [name,b,en] of [['普通蘑菇',40,'Common Mushroom'],['羊肚菌',150,'Morel 牛肝菌'],['鸡油菌',160,'Chanterelle'],['紫蘑菇',250,'Purple Mushroom'],['熔岩菇',400,'Magma Cap']]){
    list.push(row(name,b,3,[jar(b),dry(b,'蘑菇干')],'罐头瓶单颗收益更高；烘干适合积压库存。保留少量稀有菇用于献祭、料理和生命药水。','dry',{alias:en}))
  }
  list.push(row('红蘑菇',75,3,[],'不能腌制或烘干；留作生命药水、献祭及任务。','jar'))
  list.push(row('树液',2,3,[],'适合制作肥料、火把等，出售价值很低；基础肥料的售价低于消耗的树液。','sap',{fixed:true}))
  list.push(row('苔藓',5,3,[],'留作蘑菇树桩、高级鱼饵、生长激素等；绿雨时集中搜集。','sap',{fixed:true}))
  list.push(row('纤维',1,3,[],'优先用于制作物品、草籽、树肥，不建议大量出售。','sap',{fixed:true}))
  list.push(row('蕨菜',90,3,[jar(90),juice(90)],'留一份献祭，剩余优先腌制。','jar'))
  const animals=[
    ['鸡蛋',50,'蛋黄酱',190,'蛋黄酱机','3 小时','普通鸡蛋无论星级都产普通蛋黄酱。'],
    ['大鸡蛋',95,'金星蛋黄酱',285,'蛋黄酱机','3 小时','大鸡蛋固定产金星蛋黄酱。'],
    ['鸭蛋',95,'鸭蛋黄酱',375,'蛋黄酱机','3 小时','鸭蛋星级不影响蛋黄酱品质。'],
    ['虚空蛋',65,'虚空蛋黄酱',275,'蛋黄酱机','3 小时','留一份用于女巫小屋剧情。'],
    ['恐龙蛋',350,'恐龙蛋黄酱',800,'蛋黄酱机','3 小时','首枚优先孵化；读过珍宝鉴定指南后原蛋值 3 倍，该例外未计入比较。'],
    ['鸵鸟蛋',600,'蛋黄酱 ×10',1900,'蛋黄酱机','3 小时','10 瓶蛋黄酱继承蛋的星级。'],
    ['金蛋',500,'金星蛋黄酱 ×3',855,'蛋黄酱机','3 小时','每个金蛋固定产 3 瓶金星蛋黄酱。'],
    ['牛奶',125,'奶酪',230,'奶酪压制机','约 3 小时','普通奶固定产普通奶酪。'],
    ['大瓶牛奶',190,'金星奶酪',345,'奶酪压制机','约 3 小时','金星奶酪再陈酿 7 天成为铱星。'],
    ['羊奶',225,'山羊奶酪',400,'奶酪压制机','约 3 小时','普通羊奶固定产普通山羊奶酪。'],
    ['大瓶羊奶',345,'金星山羊奶酪',600,'奶酪压制机','约 3 小时','金星山羊奶酪再陈酿 7 天成为铱星。']
  ]
  for(const [name,b,out,value,machine,days,note] of animals){
    const ops=[op(machine,out,value,days,{quality:name==='鸵鸟蛋',quantity:name==='金蛋'?3:name==='鸵鸟蛋'?10:1})]
    if(machine==='奶酪压制机'){
      const goat=name.includes('羊'),large=name.includes('大瓶')
      ops.push(op(machine+' → 地窖陈酿桶',goat?'铱星山羊奶酪':'铱星奶酪',goat?800:460,large?'约 3 小时 + 7 天':'约 3 小时 + 14 天',{age:true}))
    }
    list.push(row(name,b,4,ops,note,machine==='蛋黄酱机'?'mayo':'cheese',{alias:name==='羊奶'?'山羊奶 Goat Milk':name==='大瓶羊奶'?'大瓶山羊奶 Large Goat Milk':''}))
  }
  list.push(row('动物毛',340,4,[op('织布机','布料',470,'4 小时',{wool:true})],'银星 10%、金星 50%、铱星 100% 概率额外产一份布料。布料可建磨坊、制衣或出售。','wool',{alias:'羊毛 兔毛 Wool'}))
  list.push(row('松露',625,4,[op('产油机','松露油',1065,'6 小时')],'无工匠时铱星松露 1,250g 高于松露油 1,065g；有工匠时油为 1,491g。留 1 瓶做任务或制作求雨图腾。','oil'))
  list.push(row('鸭毛',250,4,[],'无增值加工，送礼、献祭或直接出售。','animal'))
  list.push(row('兔子的脚',565,4,[],'稀有礼物及献祭物品，不必加工。','animal',{alias:'兔脚'}))
  return list
}
export function evaluate(entry,quality,artisan){
  const mult=[1,1.25,1.5,2][quality]||1
  const raw=Math.floor(Math.floor(entry.base*(entry.fixed?1:mult))*(artisan&&entry.tiller?11:10)/10)
  const ops=entry.ops.map(o=>{
    let total=o.value
    if(o.quality)total=Math.floor(o.value/10*mult)*10
    if(o.quantity){const unit=Math.floor(total/o.quantity);total=Math.floor(unit*(artisan&&o.artisan?7:5)/5)*o.quantity}
    else total=Math.floor(total*(artisan&&o.artisan?7:5)/5)
    if(o.wool)total*=1+[0,.1,.5,1][quality]
    const each=total/o.n
    return {...o,total,each,delta:each-raw}
  }).sort((a,b)=>b.each-a.each)
  return {raw,ops,best:ops[0]}
}
