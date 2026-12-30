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
  forage:['采集','https://zh.stardewvalleywiki.com/采集','https://stardewvalleywiki.com/Foraging'],
  honey:['蜂蜜','https://zh.stardewvalleywiki.com/蜂蜜','https://stardewvalleywiki.com/Honey'],
  roe:['鱼籽','https://zh.stardewvalleywiki.com/鱼籽','https://stardewvalleywiki.com/Roe'],
  furnace:['熔炉','https://zh.stardewvalleywiki.com/熔炉','https://stardewvalleywiki.com/Furnace'],
  materials:['制作材料','https://zh.stardewvalleywiki.com/打造','https://stardewvalleywiki.com/Crafting'],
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
const forageFruit=[['黑莓',20,'Blackberry','熊的知识会使原果售价 ×3；请自行考虑该加成。'],['野梅',80,'Wild Plum'],['香味浆果',80,'Spice Berry'],['覆盆子',5,'Salmonberry 美洲大树莓 树莓','熊的知识会使原果售价 ×3。'],['水晶果',150,'Crystal Fruit'],['仙人掌果子',75,'Cactus Fruit 仙人掌果'],['椰子',100,'Coconut']]
const special={
  '啤酒花':[op('小桶','淡啤酒',300,'1–2 天'),jar(25)],
  '小麦':[op('小桶','啤酒',200,'1–2 天'),op('磨坊','小麦粉',50,'次日',{artisan:false,bulk:true}),jar(25)],
  '咖啡豆':[op('小桶','咖啡',150,'2 小时',{n:5,artisan:false})],
  '茶叶':[op('小桶','绿茶',100,'3 小时'),jar(50)],
  '甜菜':[jar(100),juice(100),op('磨坊','糖 ×3',150,'次日',{artisan:false,bulk:true})],
  '未碾米':[jar(30),juice(30),op('磨坊','大米',100,'次日',{artisan:false,bulk:true}),op('磨坊 → 小桶','醋 ×2',200,'次日 + 10 小时',{artisan:false,quantity:2})],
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
  '未碾米':'磨坊次日批量产米，再用小桶制醋（1 米产 2 醋），可进一步增值。',
  '咖啡豆':'5 颗同品质豆制 1 杯咖啡；咖啡速度加成，适合留用。',
  '向日葵':'花也可榨油，但高星原花出售可能更值钱。'
}
function fruitOps(b,name){return [wine(b),jar(b),name==='葡萄'?op('烘干机','葡萄干',600,'约 1 天',{n:5}):dry(b),age(b)]}
function row(name,base,group,ops,note='',src='crops',opts={}){return {name,base,group,ops,note,src,...opts}}
// Additional 1.6 inputs and common resources. Prices and item names checked against the existing asset catalog and Wiki rules.
const additionalForage = [["榛子",90,"Hazelnut","jar","秋季采集，留少量制作烤榛子或秋季种子。",""],["野山葵",50,"Wild Horseradish","jar","春季采集，可献祭或送礼。",""],["韭葱",60,"Leek","jar","春季采集，乔治最爱的礼物之一。",""],["蒲公英",40,"Dandelion","jar","春季采集，可制作沙拉。",""],["大葱",8,"Spring Onion","jar","春季森林南部采集；低价但腌制增值高。","野葱"],["冬根",70,"Winter Root","jar","冬季挖掘、矿井掉落；也可放种子生产器获得冬季种子。",""],["雪山药",100,"Snow Yam","jar","冬季挖掘；留少量用于冬季采集收集包。",""],["山洞萝卜",25,"Cave Carrot","jar","矿井采集，也可用于料理。","洞穴萝卜"],["姜",60,"Ginger","jar","姜岛采集；亦可制作姜汁汽水。","生姜"],["黄水仙",30,"Daffodil","none","春季采集，送礼、春季种子或直接出售。","水仙花"],["甜豌豆",50,"Sweet Pea","none","夏季采集，送礼或制作夏季种子。",""],["番红花",60,"Crocus","none","冬季采集，送礼或制作冬季种子。","藏红花"],["冬青树",80,"Holly","none","冬季采集；并非可食用野果，不可做果酱或腌菜。","冬青"],["彩虹贝壳",300,"Rainbow Shell","none","夏季海滩采集，留一份用于齐先生任务。",""],["鹦鹉螺",120,"Nautilus Shell","none","冬季海滩采集，可直接出售。","鹦鹉螺壳"],["珊瑚",80,"Coral","none","海滩采集，留作高级生长激素及传送图腾。",""],["海胆",160,"Sea Urchin","none","海滩采集，可送礼或用于收集包。",""],["枫糖浆",200,"Maple Syrup","fixed","制作蜂房、料理或出售；无专门增值机器。","枫糖"],["橡树树脂",150,"Oak Resin","fixed","优先留作小桶和高级生长激素。","橡树脂 橡树树液"],["松焦油",100,"Pine Tar","fixed","用于织布机、雨天图腾等，优先留用。","松树焦油"],["神秘糖浆",1000,"Mystic Syrup","fixed","用于制作宝藏图腾，也可以直接出售。",""],["橡子",20,"Acorn","fixed","种橡树或做工作小食，不建议大量卖。",""],["枫树种子",5,"Maple Seed","fixed","种枫树或做工作小食。","枫树籽"],["松果",5,"Pine Cone","fixed","种松树或做工作小食。",""],["桃花心木种子",100,"Mahogany Seed","fixed","种植桃花心木以获得硬木。",""],["长满苔藓的种子",100,"Mossy Seed","fixed","种植绿雨树，留作采集资源。","苔藓种子"],["蘑菇树种子",100,"Mushroom Tree Seed","fixed","种蘑菇树供树液采集器使用。",""],["鱿鱼墨汁",110,"Squid Ink","fixed","留作料理、缝纫或直接卖。",""],["海草",20,"Seaweed","none","鱼塘建设、料理，不能熏制。",""],["绿藻",15,"Green Algae","fixed","鱼塘建造和料理，不可熏制。",""],["白藻",25,"White Algae","fixed","料理或留作补给，不可熏制。",""],["海凝胶",200,"Sea Jelly","fixed","熏鱼机制造材料，留用或食用。",""],["河凝胶",125,"River Jelly","fixed","熏鱼机制造材料，留用或食用。",""],["洞穴凝胶",180,"Cave Jelly","fixed","熏鱼机制造材料，留用或食用。",""],["向日葵种子",20,"Sunflower Seeds","oil","需要继续种植时留种，多余种子可榨油。","葵花籽"],["大米",100,"Rice","vinegar","每份大米在小桶中产两份醋，可用于料理。","米"],["小麦粉",50,"Wheat Flour","fixed","料理用料，不必继续加工。","大麦粉 面粉"],["糖",50,"Sugar","fixed","料理用料，不必继续加工。",""],["油",100,"Oil","fixed","料理用料，不受工匠加成。","食用油"],["醋",100,"Vinegar","fixed","料理或给树防苔藓。",""]]
const fishInputs = [["太阳鱼",30,"Sunfish",""],["鲶鱼",200,"Catfish",""],["西鲱",60,"Shad",""],["鲷鱼",45,"Bream",""],["小嘴鲈鱼",50,"Smallmouth Bass",""],["大嘴鲈鱼",100,"Largemouth Bass",""],["鲤鱼",30,"Carp",""],["大头鱼",75,"Bullhead",""],["鲢鱼",50,"Chub",""],["沙丁鱼",40,"Sardine",""],["鳀鱼",30,"Anchovy",""],["鲱鱼",30,"Herring",""],["比目鱼",100,"Flounder",""],["鳗鱼",85,"Eel",""],["大比目鱼",80,"Halibut",""],["金枪鱼",100,"Tuna",""],["红鲷鱼",50,"Red Snapper",""],["罗非鱼",75,"Tilapia",""],["河豚",200,"Pufferfish",""],["章鱼",150,"Octopus","夜市"],["大海参",250,"Super Cucumber","夜市"],["虹鳟鱼",65,"Rainbow Trout",""],["狗鱼",100,"Pike",""],["鲟鱼",200,"Sturgeon",""],["鲑鱼",75,"Salmon",""],["虎纹鳟鱼",150,"Tiger Trout",""],["大眼鱼",105,"Walleye",""],["海参",75,"Sea Cucumber","夜市"],["青花鱼",75,"Albacore",""],["鱿鱼",80,"Squid",""],["河鲈",55,"Perch",""],["蛇齿单线鱼",120,"Lingcod",""],["午夜鲤鱼",150,"Midnight Carp",""],["木跃鱼",75,"Woodskip",""],["沙鱼",75,"Sandfish",""],["蝎鲤鱼",150,"Scorpion Carp",""],["鬼鱼",45,"Ghostfish",""],["石鱼",300,"Stonefish",""],["冰柱鱼",500,"Ice Pip",""],["岩浆鳗鱼",700,"Lava Eel",""],["史莱姆鱼",100,"Slimejack",""],["红鲻鱼",75,"Red Mullet",""],["麻哈脂鲤",100,"Dorado",""],["虾虎鱼",150,"Goby",""],["虚空鲑鱼",150,"Void Salmon",""],["黄貂鱼",180,"Stingray",""],["狮子鱼",100,"Lionfish",""],["蓝铁饼鱼",120,"Blue Discus",""],["绯红鱼",1500,"Crimsonfish","鱼王"],["绯红鱼之子",1500,"Son of Crimsonfish","二代鱼王"],["鮟鱇鱼",900,"Angler","鱼王"],["雌鮟鱇鱼",900,"Ms. Angler","二代鱼王"],["传说之鱼",5000,"Legend","鱼王"],["传说之鱼二代",5000,"Legend II","二代鱼王"],["冰川鱼",1000,"Glacierfish","鱼王"],["小冰川鱼",1000,"Glacierfish Jr.","二代鱼王"],["变种鲤鱼",1000,"Mutant Carp","鱼王"],["放射性鲤鱼",1000,"Radioactive Carp","二代鱼王"],["午夜鱿鱼",100,"Midnight Squid","夜市"],["幽灵鱼",220,"Spook Fish","夜市"],["水滴鱼",500,"Blobfish","夜市"],["龙虾",120,"Lobster","蟹笼"],["螃蟹",100,"Crab","蟹笼"],["鸟蛤",50,"Cockle","蟹笼"],["蚌",30,"Mussel","蟹笼"],["虾",60,"Shrimp","蟹笼"],["牡蛎",40,"Oyster","蟹笼"],["蛤",50,"Clam","蟹笼"],["小龙虾",75,"Crayfish","蟹笼"],["蜗牛",65,"Snail","蟹笼"],["玉黍螺",20,"Periwinkle","蟹笼"]]
const honeyInputs = [["蜂蜜",100,"野蜂蜜 普通蜂蜜 Honey"],["郁金香蜂蜜",160,"郁金香花蜜"],["蓝爵蜂蜜",200,"蓝爵花蜜"],["向日葵蜂蜜",260,"向日葵花蜜"],["夏季亮片蜂蜜",280,"夏季亮片花蜜"],["虞美人花蜂蜜",380,"虞美人蜂蜜 罂粟花蜜"],["玫瑰仙子蜂蜜",680,"玫瑰仙子花蜜"]]
const roeInputs = [["鲟鱼",200],["岩浆鳗鱼",700],["水滴鱼",500],["冰柱鱼",500],["鲶鱼",200],["午夜鲤鱼",150],["传说之鱼",5000]]
const oreInputs = [["铜矿石","Copper Ore",5,60,"铜锭","30 分钟"],["铁矿石","Iron Ore",10,120,"铁锭","2 小时"],["金矿石","Gold Ore",25,250,"金锭","5 小时"],["铱矿石","Iridium Ore",100,1000,"铱锭","8 小时"],["放射性矿石","Radioactive Ore",300,3000,"放射性矿锭","10 小时"],["石英","Quartz",25,50,"精炼石英","1.5 小时"],["火水晶","Fire Quartz",100,150,"精炼石英 ×3","1.5 小时"]]
const resourceInputs = [["木材","Wood",2,"建筑、机器和木炭窑材料。"],["硬木","Hardwood",15,"大量用于建筑、机器和任务。"],["石头","Stone",2,"建筑、楼梯和机器的重要材料。"],["煤炭","Coal",15,"熔炉、罐头瓶和熏鱼机的重要材料，优先留用。"],["粘土","Clay",20,"建造筒仓等建筑，以及多种制作配方。"],["虫肉","Bug Meat",8,"制作鱼饵用。"],["史莱姆泥","Slime",5,"制作机器、压蛋器等。"],["蝙蝠翅膀","Bat Wing",15,"制作避雷针和蝴蝶粉等。"],["骨头碎片","Bone Fragment",12,"骨头磨坊产随机肥料；留作材料。"],["太阳精华","Solar Essence",40,"炸弹、铱环等制作材料。"],["虚空精华","Void Essence",50,"炸弹、铱环等制作材料。"]]
function appendMore(list){
  for(const [name,b,en,kind,note,alias] of additionalForage){
    const ops=kind==='jar'?[op('罐头瓶','腌制'+name,2*b+50,'2–3 天')]:kind==='oil'?[op('产油机','油',100,'约 2 天',{artisan:false})]:kind==='vinegar'?[op('小桶','醋 ×2',200,'10 小时',{artisan:false,quantity:2})]:[]
    list.push(row(name,b,kind==='oil'||kind==='vinegar'?2:3,ops,note,kind==='jar'?'jar':kind==='oil'?'oil':kind==='vinegar'?'keg':'forage',{fixed:['fixed','oil','vinegar'].includes(kind),alias:en+' '+alias}))
  }
  for(const [name,b,alias] of honeyInputs){
    list.push(row(name,b,8,[op('小桶','蜜蜂酒',300,'10 小时'),op('小桶 → 地窖陈酿桶','铱星蜜蜂酒',600,'10 小时 + 28 天',{age:true})],'蜂蜜本身享受工匠加成。花蜜售价较高时，直接出售反而更划算。','honey',{fixed:true,rawArtisan:true,alias}))
  }
  for(const [name,b,en,kind] of fishInputs){
    list.push(row(name,b,7,[op('熏鱼机','熏制'+name,2*b,'50 分钟',{preserveQuality:true,coal:1})],'保留鱼品质，消耗 1 煤炭；额外价值已扣除所选煤炭价值。稀有鱼优先考虑收藏、任务和鱼塘。','fish',{fish:true,alias:en+' '+kind}))
  }
  for(const [name,b] of roeInputs){
    const rb=30+Math.floor(b/2)
    list.push(row(name+'鱼籽',rb,7,[op('罐头瓶',name==='鲟鱼'?'鱼籽酱':'腌鱼籽',name==='鲟鱼'?500:2*rb,name==='鲟鱼'?'约 4 天':'2–3 天')],'鱼籽没有星级；不同鱼种价格不同。','roe',{fixed:true,alias:name+'鱼卵 Roe'}))
  }
  for(const [name,en,b,outValue,out,time] of oreInputs){
    list.push(row(name,b,9,[op('熔炉',out,outValue,time,{n:['石英','火水晶'].includes(name)?1:5,coal:1,artisan:false})],'需消耗 1 煤炭；按单份原料折算净增值。未计铁匠等职业或高级熔炉的特殊效果。','furnace',{fixed:true,alias:en}))
  }
  for(const [name,en,b,note] of resourceInputs)list.push(row(name,b,9,[],note,'materials',{fixed:true,alias:en}))
  list.push(row('齐瓜',1,1,[],'齐先生任务期间作物；优先保留并完成出货目标。','crops',{alias:'Qi Fruit 齐果'}))
}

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
    list.push(row(name,b,4,ops,note,machine==='蛋黄酱机'?'mayo':'cheese',{alias:({'羊奶':'山羊奶 Goat Milk','大瓶羊奶':'大瓶山羊奶 大壶山羊奶 Large Goat Milk','大瓶牛奶':'大壶牛奶 大牛奶 Large Milk','鸡蛋':'蛋 棕色蛋 Egg','大鸡蛋':'棕色大鸡蛋 Large Egg','鸭蛋':'Duck Egg','恐龙蛋':'Dinosaur Egg','虚空蛋':'Void Egg','鸵鸟蛋':'Ostrich Egg','金蛋':'Golden Egg'})[name]||''}))
  }
  list.push(row('动物毛',340,4,[op('织布机','布料',470,'4 小时',{wool:true})],'银星 10%、金星 50%、铱星 100% 概率额外产一份布料。布料可建磨坊、制衣或出售。','wool',{alias:'羊毛 兔毛 Wool'}))
  list.push(row('松露',625,4,[op('产油机','松露油',1065,'6 小时')],'无工匠时铱星松露 1,250g 高于松露油 1,065g；有工匠时油为 1,491g。留 1 瓶做任务或制作求雨图腾。','oil'))
  list.push(row('鸭毛',250,4,[],'无增值加工，送礼、献祭或直接出售。','animal'))
  list.push(row('兔子的脚',565,4,[],'稀有礼物及献祭物品，不必加工。','animal',{alias:'兔脚'}))
  appendMore(list)
  const englishAliases={"防风草":"Parsnip","土豆":"Potato","花椰菜":"Cauliflower","青豆":"Green Bean","甘蓝菜":"Kale","郁金香":"Tulip","蓝爵":"Blue Jazz","草莓":"Strawberry","胡萝卜":"Carrot","咖啡豆":"Coffee Bean","大黄":"Rhubarb","蒜":"Garlic","未碾米":"Unmilled Rice","上古水果":"Ancient Fruit","甜瓜":"Melon","蓝莓":"Blueberry","辣椒":"Hot Pepper","西红柿":"Tomato","啤酒花":"Hops","萝卜":"Radish","虞美人花":"Poppy","夏季亮片":"Summer Spangle","红叶卷心菜":"Red Cabbage","杨桃":"Starfruit","金皮西葫芦":"Summer Squash","芋头":"Taro Root","菠萝":"Pineapple","小麦":"Wheat","玉米":"Corn","向日葵":"Sunflower","南瓜":"Pumpkin","蔓越莓":"Cranberries","茄子":"Eggplant","小白菜":"Bok Choy","葡萄":"Grape","苋菜":"Amaranth","山药":"Yam","玫瑰仙子":"Fairy Rose","洋蓟":"Artichoke","甜菜":"Beet","西蓝花":"Broccoli","宝石甜莓":"Sweet Gem Berry","霜瓜":"Powdermelon","苹果":"Apple","杏子":"Apricot","樱桃":"Cherry","橙子":"Orange","桃子":"Peach","石榴":"Pomegranate","香蕉":"Banana","芒果":"Mango","黑莓":"Blackberry","野梅":"Wild Plum","香味浆果":"Spice Berry","水晶果":"Crystal Fruit","仙人掌果子":"Cactus Fruit","椰子":"Coconut","茶叶":"Tea Leaves","普通蘑菇":"Common Mushroom","羊肚菌":"Morel","鸡油菌":"Chanterelle","紫蘑菇":"Purple Mushroom","熔岩菇":"Magma Cap","红蘑菇":"Red Mushroom","树液":"Sap","苔藓":"Moss","纤维":"Fiber","蕨菜":"Fiddlehead Fern","大鸡蛋":"Large Egg","鸭蛋":"Duck Egg","虚空蛋":"Void Egg","恐龙蛋":"Dinosaur Egg","鸵鸟蛋":"Ostrich Egg","金蛋":"Golden Egg","牛奶":"Milk","羊奶":"Goat Milk","大瓶羊奶":"L. Goat Milk","动物毛":"Wool","松露":"Truffle","鸭毛":"Duck Feather","兔子的脚":"Rabbit's Foot","榛子":"Hazelnut","野山葵":"Wild Horseradish","韭葱":"Leek","蒲公英":"Dandelion","大葱":"Spring Onion","冬根":"Winter Root","雪山药":"Snow Yam","山洞萝卜":"Cave Carrot","姜":"Ginger","黄水仙":"Daffodil","甜豌豆":"Sweet Pea","番红花":"Crocus","冬青树":"Holly","彩虹贝壳":"Rainbow Shell","鹦鹉螺":"Nautilus Shell","珊瑚":"Coral","海胆":"Sea Urchin","枫糖浆":"Maple Syrup","橡树树脂":"Oak Resin","松焦油":"Pine Tar","神秘糖浆":"Mystic Syrup","橡子":"Acorn","枫树种子":"Maple Seed","松果":"Pine Cone","桃花心木种子":"Mahogany Seed","长满苔藓的种子":"Mossy Seed","蘑菇树种子":"Mushroom Tree Seed","鱿鱼墨汁":"Squid Ink","海草":"Seaweed","绿藻":"Green Algae","白藻":"White Algae","海凝胶":"Sea Jelly","河凝胶":"River Jelly","洞穴凝胶":"Cave Jelly","向日葵种子":"Sunflower Seeds","大米":"Rice","糖":"Sugar","油":"Oil","醋":"Vinegar","蜂蜜":"Honey","太阳鱼":"Sunfish","鲶鱼":"Catfish","西鲱":"Shad","鲷鱼":"Bream","小嘴鲈鱼":"Smallmouth Bass","大嘴鲈鱼":"Largemouth Bass","鲤鱼":"Carp","大头鱼":"Bullhead","鲢鱼":"Chub","沙丁鱼":"Sardine","鳀鱼":"Anchovy","鲱鱼":"Herring","比目鱼":"Flounder","鳗鱼":"Eel","大比目鱼":"Halibut","金枪鱼":"Tuna","红鲷鱼":"Red Snapper","罗非鱼":"Tilapia","河豚":"Pufferfish","章鱼":"Octopus","大海参":"Super Cucumber","虹鳟鱼":"Rainbow Trout","狗鱼":"Pike","鲟鱼":"Sturgeon","鲑鱼":"Salmon","虎纹鳟鱼":"Tiger Trout","大眼鱼":"Walleye","海参":"Sea Cucumber","青花鱼":"Albacore","鱿鱼":"Squid","河鲈":"Perch","蛇齿单线鱼":"Lingcod","午夜鲤鱼":"Midnight Carp","木跃鱼":"Woodskip","沙鱼":"Sandfish","蝎鲤鱼":"Scorpion Carp","鬼鱼":"Ghostfish","石鱼":"Stonefish","冰柱鱼":"Ice Pip","岩浆鳗鱼":"Lava Eel","史莱姆鱼":"Slimejack","红鲻鱼":"Red Mullet","麻哈脂鲤":"Dorado","虾虎鱼":"Goby","虚空鲑鱼":"Void Salmon","黄貂鱼":"Stingray","狮子鱼":"Lionfish","蓝铁饼鱼":"Blue Discus","绯红鱼":"Crimsonfish","绯红鱼之子":"Son of Crimsonfish","鮟鱇鱼":"Angler","雌鮟鱇鱼":"Ms. Angler","传说之鱼":"Legend","传说之鱼二代":"Legend II","冰川鱼":"Glacierfish","小冰川鱼":"Glacierfish Jr.","变种鲤鱼":"Mutant Carp","放射性鲤鱼":"Radioactive Carp","午夜鱿鱼":"Midnight Squid","幽灵鱼":"Spook Fish","水滴鱼":"Blobfish","龙虾":"Lobster","螃蟹":"Crab","鸟蛤":"Cockle","蚌":"Mussel","虾":"Shrimp","牡蛎":"Oyster","蛤":"Clam","小龙虾":"Crayfish","蜗牛":"Snail","玉黍螺":"Periwinkle","铜矿石":"Copper Ore","铁矿石":"Iron Ore","铱矿石":"Iridium Ore","放射性矿石":"Radioactive Ore","石英":"Quartz","火水晶":"Fire Quartz","木材":"Lumber","硬木":"Hardwood","石头":"Stone","煤炭":"Coal","粘土":"Clay","虫肉":"Bug Meat","史莱姆泥":"Slime","蝙蝠翅膀":"Bat Wing","骨头碎片":"Bone Fragment","太阳精华":"Solar Essence","虚空精华":"Void Essence","齐瓜":"Qi Fruit"}
  for(const item of list) item.alias=(item.alias||'')+' '+(englishAliases[item.name]||'')
  return list
}
export function evaluate(entry,quality,artisan,fishJob=0,coalPrice=15){
  const mult=[1,1.25,1.5,2][quality]||1
  const fishMult=entry.fish?[1,1.25,1.5][fishJob]||1:1
  const raw=Math.floor(Math.floor(entry.base*(entry.fixed?1:mult))*(artisan&&entry.tiller?1.1:artisan&&entry.rawArtisan?1.4:fishMult)+1e-8)
  const ops=entry.ops.map(o=>{
    let total=o.value
    if(o.preserveQuality)total=Math.floor(Math.floor(total*mult)*fishMult)
    if(o.quality)total=Math.floor(o.value/10*mult)*10
    if(o.quantity){const unit=Math.floor(total/o.quantity);total=Math.floor(unit*(artisan&&o.artisan?7:5)/5)*o.quantity}
    else total=Math.floor(total*(artisan&&o.artisan?7:5)/5)
    if(o.wool)total*=1+[0,.1,.5,1][quality]
    const each=total/o.n
    const cost=(o.coal||0)*coalPrice/o.n
    return {...o,total,each,cost,delta:each-raw-cost}
  }).sort((a,b)=>b.delta-a.delta)
  return {raw,ops,best:ops[0]}
}
