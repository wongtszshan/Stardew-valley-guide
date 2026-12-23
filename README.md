# 谷间日历

星露谷物语 1.6 中文查询手册。前端只读取随网站发布的资料。日期、筛选和搜索仅保留在当前页面内存中，重新加载后恢复第 1 年春 15 日。没有用户存档、写入接口、登录模块或数据同步任务。旧版浏览器数据不再使用。

## 开发和部署

在项目根目录执行 `python3 -m http.server 8080` 后访问本地网站。ES 模块及 JSON 需要 HTTP 服务。使用 Node.js 22 或更高版本运行 `node --test`，无需安装依赖。

静态发布时同时复制 `index.html`、`css/`、`js/` 、`data/`、`assets/` 和 `manifest.webmanifest`，路径均相对于站点根目录下的对应文件。GitHub 和私人在线版是两个发布目标，提交到仓库不会自动更新私人在线版。

## 维护资料

- `data/crops.json` 包含适生季节、首熟天数、再生间隔、单次产量、价格和种子来源。未知价格用 null。pierreYear 为皮埃尔开始出售的年份，irrigatedDays 为临水生长天数。
- `data/fish.json` 每个地点与时间段一条，筛选后合并显示，包含开始时刻，不含结束时刻。24 和 25 代表午夜与凌晨一点。
- `data/villagers.json` 包含生日、出现年份和最爱节选。`data/festivals.json` 以季节和日数组合作为键。
- 更新时只编辑受信任的静态资料，运行测试后整体发布。将来如从外部来源同步，先在构建阶段验证字段并清理 HTML，再生成同结构的静态 JSON。不要将访问凭据放进前端。

## 代码边界

`js/catalog.js` 是资料加载入口。`js/calendar.js` 使用从零开始的绝对日序。`js/farming.js`、`js/fishing.js` 和 `js/villagers.js` 提供独立查询，`js/sidebar.js` 组合月历与提示。`js/app.js` 管理页面内筛选及交互。桌面和移动端样式分别位于 `css/style.css`、`css/mobile.css`。

鱼类覆盖 1.6 收集页 72 项和大家族任务 5 项。钓点、最爱礼物为节选，不模拟魔法鱼饵、解锁进度和任务状态。参考 [作物](https://zh.stardewvalleywiki.com/农作物)、[鱼类](https://stardewvalleywiki.com/Fish)、[礼物](https://stardewvalleywiki.com/List_of_All_Gifts)。

## 图像与署名

星露谷物语与游戏图像 © ConcernedApe（Eric Barone）。本项目为非官方、非商业查询手册。素材来自 [1.6.15 图像资料](https://github.com/ffffhx/stardew-valley-assets)，原作权利归相应权利人所有。

- assets/objects.png 和 assets/collection.png 为手册所用的物品图集，来自 Maps/springobjects 和 TileSheets/Objects_2。花朵、腌菜和果酒使用代表色。
- assets/portraits.png 为 34 位居民的默认表情，来自 Portraits。图集位置与 js/sprites.js 中的名称对应，与查询排序无关。
- assets/farm.png 用于页头季节风景，包含房屋、鸡、四季树木和山景。网页与桌面图标采用星之果实和自绘木框。
- 发布时请同时包含 assets/ 和 manifest.webmanifest。全部图片随手册发布，无第三方图片请求。


## 剧情手册

`data/stories.json` 收录 1.6 主线、地区解锁、支线节选和居民事件（含部分奖励邮件）。每条的 source 对应中文维基页面，result 默认折叠。人物条目按心数整理，同一心数可对应多段或不同分支。查询不跟踪存档，也不推断前置事件已完成。

日期按首段判断。from / until 使用从第一年春 1 日算起的零基日序，含首尾；skip 为每年重复的零基日序。seasons 限定季节，weekday / exceptDay 限定或排除星期。天气按事件所在地手动选择。未模拟商店营业、被节日占用的地图、每日 NPC 行程及玩家路线。

参考 [游戏事件条件](https://github.com/ffffhx/stardew-valley-assets/tree/main/assets/Data/Events)、[任务](https://stardewvalleywiki.com/Quests)、[友谊](https://stardewvalleywiki.com/Friendship)、[居民](https://wiki.biligame.com/stardewvalley/居民)、[姜岛](https://zh.stardewvalleywiki.com/姜岛)。

## 道具制作

页面顶部的道具制作使用 `data/workshop.json`。物品 ID 保留原版对象编号，大型物件用 B: 前缀区分。类别占位符不计入 779 个条目。recipes 的 kind 分别为 0 制作、1 料理、2 机器加工，parts 储存单次消耗，num 是单次产量，alt 是可替代整组材料的职业配方。加工条目仅收常见用途，材料来源为节选。所有用量与详情访问历史仅在当前页面内存中计算。

数据按 [1.6.15 数据表](https://github.com/ffffhx/stardew-valley-assets/tree/main/assets/Data) 中的 CraftingRecipes、CookingRecipes、Machines、Shops 和烹饪频道整理。核对 [打造](https://wiki.biligame.com/stardewvalley/打造)、[Crafting](https://stardewvalleywiki.com/Crafting)、[酱料女皇](https://stardewvalleywiki.com/The_Queen_of_Sauce) 和 [木桶](https://wiki.biligame.com/stardewvalley/木桶)。新增图集 springobjects、Objects_2 及从 Craftables 选取的 equipment 均来自同版本原作，© ConcernedApe。
