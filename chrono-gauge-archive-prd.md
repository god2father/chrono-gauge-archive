# PRD — CHRONO：The Automotive Gauge Archive
**汽车仪表盘设计博物馆 · 交互式专题网站产品需求文档**

> **版本**：v1.0  
> **定位**：面向汽车爱好者、工业设计师与极客的国际设计馆级在线交互博物馆  
> **部署形态**：纯静态 Web 应用，支持 GitHub Pages 零成本托管与公开访问  
> **副产品价值**：所有表盘基于统一遥测数据模型与高精参数化绘制，后续可直接按需挑选心仪款式移植为实车 1920×720 车机仪表主题

---

## 1. 产品愿景与品牌定位（Vision & Brand Identity）

### 1.1 背景与机会
百年汽车工业史上，仪表盘是人与机械之间最亲密的视觉界面——它融合了瑞士制表工艺、航空人因工程、赛道极速美学与电子时代浪潮。然而目前互联网上关于经典仪表盘的内容几乎全是分散的静态老照片与零碎网文，无法让人感受**指针扫表、高转红线、机械滑环、暗夜背光**的真实魅力。

### 1.2 品牌定位
- **主名称（国际馆名）**：**`CHRONO`** — *The Automotive Gauge Archive*
- **中文副题**：**汽车仪表盘设计博物馆**
- **核心标语（Tagline）**：*A living interactive archive of automotive horology, ergonomics, and cockpit theater.*
- **核心差异化**：
  1. **每件展品都是“活的”**：支持点火自检扫表（Needle Sweep）、实时踩油门拉红线与自动换挡、日夜背光切换及每款经典独有的机械/电子彩蛋机关。
  2. **国际设计馆级策展**：参考高级制表媒体 *Hodinkee* × *MoMA* 工业设计年鉴美学，中英双语克制排版，附带年代时间轴与深度设计评述。
  3. **双画幅视角**：支持「博物馆原貌画幅」与「现代 1920×720（2.67:1）全液晶宽屏车机视角」一键切换。

### 1.3 合规与原创声明（重要）
- 本站所有表盘均为基于汽车工业史公开美学特征的**参数化艺术致敬与重绘作品**（Design Homage & Editorial Archive）。
- **严禁直接抓取或盗用原厂受版权保护的位图素材、字体文件或注册商标图形（如跃马/盾徽/三叉星等）**；在视觉还原时使用历史年代铭文、原创几何徽记与对应时代风格字体，并在页脚标注非官方独立设计研究归档声明。

---

## 2. 视觉与设计系统（Design System）

### 2.1 整体气质
**「暗黑画廊 × 精密制表年鉴 × 瑞士建筑网格」**
- 克制、留白充分、拒绝廉价渐变与汽配城炫光；让表盘本身的金属材质、夜光刻度与玻璃折射成为画面唯一主角。
- 全局采用 **中英双语编排**（英文为主标题/编号/铭文，中文为策展解说与操作引导），营造国际现代设计馆质感。

### 2.2 色彩规范
| 角色 | 色值 | 用途 |
| :--- | :--- | :--- |
| **馆藏主背景** | `#07080B` | 沉浸式暗夜画廊底色，凸显表盘自发光与金属高光 |
| **展台卡片面** | `#0F1117` | 展品卡片、档案面板底色 |
| **建筑分割线** | `rgba(255, 255, 255, 0.08)` | 极细 1px 网格线、铭牌边框 |
| **主文字（暖白）** | `#F3F1EC` | 主标题、核心正文（带微暖纸感，不刺眼） |
| **次文字（冷灰）** | `#8E93A0` | 年份、技术铭牌、辅助说明 |
| **馆藏点缀金** | `#C8A96B` | 策展编号（如 `ARCHIVE NO. 01`）、选中高亮 |
| **动态环境光晕** | 随当前展品主色变化 | 展台背后极低饱和度径向环境光（如法拉利微黄、萨博微绿、宝马微琥珀） |

### 2.3 排版规范
- **英文展示标题**：优雅高对比衬线体（如 `Instrument Serif` / `Cormorant Garamond` / `Playfair Display`）
- **中英文正文与 UI**：现代几何无衬线（`Inter` + `Noto Sans SC` / 系统 `-apple-system`）
- **档案编号、年份、实时遥测数字**：等宽字体（`JetBrains Mono` / `IBM Plex Mono`），强制开启 `font-variant-numeric: tabular-nums` 防止车速/转速高速变化时文字左右抖动。

### 2.4 材质渲染基准（Canvas 工艺标准）
所有经典表盘需达到**精密工业制图级**渲染精度，视主题运用以下材质原语：
- **金属表圈**：多段锥形/线性高光渐变、120 齿钻石滚花（Knurling）、抛光镍圈、哑光钛黑；
- **表盘底纹**：太阳放射纹（Sunburst）、机械鱼鳞纹（Engine-Turned Aluminum）、细格纹编织碳纤维、深邃珐琅漆、微颗粒磨砂黑；
- **机械指针**：立体双斜面受光 + 底部偏移投影（Drop Shadow）+ 金属中心帽；
- **电子与夜光**：1980s 真空荧光管（VFD）分层辉光、自发光弧带、蓝宝石曲面玻璃柔光反射。

---

## 3. 首批馆藏策展清单（19 座里程碑展品）

按汽车工业史的五大核心设计脉络划分为 **5 大策展展厅（Hall I – Hall V）**，共收录 **19 座公认封神作品**：

### Hall I · 黄金机械与高级制表（Horology & Mechanical Purism）
| 编号 | 展品名称（EN / ZH） | 年代与代表车系 | 核心设计语言 | 专属交互彩蛋 / 看点 | 优先级 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `01` | **Singer Heritage** · 黑盘绿字 | 1960s / 2010s 定制 911 | 哑光黑盘 + 复古深荧光绿数字 + 抛光镍圈 + 极细橙针 | 切入夜光模式呈现温润老钱绿荧光 | **P0** |
| `02` | **Porsche 911 Triple-Pod** · 经典炮筒 | 1964–至今 911 系列 | 标志性中置大转速炮筒 + 左右对称副表 | 高转红区警示 + 中置档位窗 | **P0** |
| `03` | **Spyker C8 Chronoswiss** · 鱼鳞纹怀表 | 2000s 世爵 C8 | 全屏机械鱼鳞纹航空铝底板 + 瑞宝复古雕花指针 | 复古航空铝金属光泽 + 机械铆钉窗框 | **P0** |
| `04` | **Toyota Altezza Chronograph** · 计时码表 | 1998 Altezza / IS300 | 劳力士迪通拿式“表盘套子表盘”精密计时结构 | 嵌套金属小副表（油量/水温/油耗）同步微动 | **P0** |
| `05` | **Pagani Skeleton Tourbillon** · 镂空陀飞轮 | 2010s–2020s Huayra / Utopia | 瑞士全镂空机械表盘 + 外露抛光铝金属质感 | 盘面内嵌咬合齿轮随转速实时变速旋转 | **P0** |
| `06` | **Bugatti Tourbillon Sapphire** · 蓝宝石机械 | 2024 Tourbillon | 固定中轴镂空三连蓝宝石机械制表奇观 | 精密三表联动与悬浮机械中轴视觉 | **P1** |

### Hall II · 意式浪漫与赛道剧场（Italian Drama & Track Theater）
| 编号 | 展品名称（EN / ZH） | 年代与代表车系 | 核心设计语言 | 专属交互彩蛋 / 看点 | 优先级 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `07` | **Alfa Romeo Cannocchiale** · 望远镜双筒 | 1960s Giulia / 2020s Heritage | 深邃双筒望远镜表罩 + 意语铭文 `GIRI` + 6 点钟指针 | 经典彩蛋：**表盘下半圈刻度数字倒置排版** | **P0** |
| `08` | **Ferrari Giallo Modena** · 跃马黄大转速 | 2000s–2010s F430 / 458 | 高饱和摩德纳黄中央大转速 + 赛道顶部 LED 换挡灯 | 临近 8500 转顶部 5 颗换挡灯依次爆闪 | **P0** |
| `09` | **Lexus LFA Moving Ring** · 机械滑环 | 2010 LFA V10 | 为追上 9000 转 V10 而生的数字化可移动金属圆环 | **一键触发物理滑环平滑右移展开信息屏** | **P0** |
| `10` | **Honda S2000 F1 Arc** · F1 弧形光带 | 1999 AP1 S2000 | 源自 90 年代 F1 赛车的橙红扫掠弧形数字转速条 | 9000 转高频狂飙的阶梯光弧与大数字车速 | **P1** |
| `11` | **Lamborghini Hexagonal Fighter** · 战机六边形 | 2010s–2020s Aventador / Revuelto | 暗黑碳纤维底纹 + 锐利六边形战机矢量能量弧 | 拉高转呈现橙红加力光刃扫掠 | **P1** |

### Hall III · 顶级奢华与绅士克制（Grand Touring & Bespoke Luxury）
| 编号 | 展品名称（EN / ZH） | 年代与代表车系 | 核心设计语言 | 专属交互彩蛋 / 看点 | 优先级 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `12` | **Rolls-Royce Power Reserve** · 动力储备 | 2003–至今 Phantom / Spectre | 彻底放弃焦虑的转速表，改用优雅的 **100%→0% 动力储备表** | 油门越深，动力储备针越克制回落 | **P0** |
| `13` | **Bentley Diamond Knurling** · 钻石滚花 | 2010s–2020s Continental GT | 120 齿金属滚花外圈 + 百年灵/英伦高级制表双环 | 细腻金属压花高光质感 | **P1** |
| `14` | **Maybach Rose Gold** · 玫瑰金腕表 | 2020s S-Class Maybach | 优雅双环腕表盘面 + 丝绸玫瑰金拉丝指针与柔光环 | 极低攻击性的温润豪华日夜配色 | **P1** |
| `15` | **Aston Martin Counter-Sweep** · 反向对称 | 2000s–2010s DB9 / Vantage | 标志性“左车速顺时针、右转速逆时针”对称夹击扫针 | 地板油时左右两针向中央同步扬起的机械美感 | **P1** |

### Hall IV · 人因工程与暗夜美学（Ergonomics & Night Aviation）
| 编号 | 展品名称（EN / ZH） | 年代与代表车系 | 核心设计语言 | 专属交互彩蛋 / 看点 | 优先级 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `16` | **Saab Night Panel** · 暗夜战机模式 | 1990s Saab 9-5 / 9-3 | 源自战斗机座舱：全盘纯黑熄灯，仅留柔和翡翠绿车速弧 | **一键开启 Night Panel：转速表熄灭，踩破 4500 转自动唤醒** | **P0** |
| `17` | **BMW M 6-O'Clock Amber** · 6 点钟琥珀夜光 | 1990s–2000s E46 / E92 M3 | 6 点钟垂直归零指针 + 低眩光 605nm 经典琥珀橙背光 | 专为夜间长途高速打造的极致护眼暗红琥珀光 | **P0** |

### Hall V · 电子浪潮与数字座舱（Digital Revolution & Virtual Cockpit）
| 编号 | 展品名称（EN / ZH） | 年代与代表车系 | 核心设计语言 | 专属交互彩蛋 / 看点 | 优先级 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `18` | **Corvette C4 VFD** · 1984 真空荧光管 | 1984–1989 Corvette C4 | 80 年代巅峰赛博朋克：霓虹绿/琥珀橙 VFD 荧光柱与分段数字 | 阶梯式脉冲转速能量图 + 复古荧光扫描微颤 | **P0** |
| `19` | **Audi RS Virtual Cockpit** · 虚拟座舱 | 2015–至今 TT / RS 系列 | 数字时代新标杆：两侧表盘可缩让，中央高占比全景地图 | 切换“大圆表模式 / 宽幅地图模式”平滑缩放动画 | **P1** |

> **策展说明（编外注记区）**：网站可在「关于本馆」板块以文字/简图收录如 *Citroën CX 滚筒放大镜车速表*、*Koenigsegg Jesko 方向盘随动小屏*、*McLaren 720S 折叠赛道窄条*、*Lancia Delta Integrale 多联副表* 等极具历史趣味但交互形态特殊的作品，解释为何将其归入“特种结构编外档案”。

---

## 4. 信息架构与核心功能规格（IA & Functional Specs）

### 4.1 页面结构（单页沉浸式架构 + URL 深链支持）

```text
├── 1. 顶部极简导航栏（Fixed Glass Header）
│      ├── 馆标：CHRONO / The Automotive Gauge Archive
│      ├── 导航锚点：展厅总览（Archive）｜ 驾驶舱试驾台（Cockpit）｜ 双盘对比（Compare）｜ 策展宣言（Manifesto）
│      └── 全局快捷：中/英语言切换（ZH / EN）｜ GitHub 仓库链接
│
├── 2. 开馆巨幕首屏（Hero Exhibition）
│      ├── 左侧/上方：大标题 + 策展导语 + 馆藏统计（19 Icons · 1960–2024 · 5 Halls）
│      ├── 核心视觉：实时 60fps 运转的精选展品画布（支持首屏直接按住空格/按钮踩油门）
│      └── 行动入口：[ 进入交互试驾台 ]  [ 浏览 19 座馆藏 ]
│
├── 3. 交互式驾驶舱试驾台（Cockpit Inspection Stage — 核心体验区）
│      ├── 顶部展品铭牌：ARCHIVE NO.XX · 名称 · 年代 · 国别 · 左右快捷切换上一座/下一座
│      ├── 60fps 主展台 Canvas（响应式居中，支持全屏按钮 Fullscreen）
│      │      ├── 画幅切换：[ 博物馆画廊 16:9 ] ↔ [ 车机宽屏 1920×720（含地图/音乐中心区）]
│      │      └── 细节标注开关（Hotspots）：悬停/点击弹出工艺解说气泡
│      ├── 物理交互控制台（Control Deck）
│      │      ├── [ IGNITION 点火扫表 ]：触发开机自检（背光渐亮 + 满量程扫针）
│      │      ├── [ HOLD TO REV 地板油 ]：支持鼠标长按、移动端触控长按、键盘空格键 `Space`
│      │      ├── 车速 / 转速 精密微调滑块（拖动时自动脱离自动油门进入手动检视模式）
│      │      ├── [ DAY / NIGHT ] 日间金属质感 / 夜间自发光模式切换
│      │      ├── [ 展品专属机关按钮 ]（如 LFA 机械滑环、Saab Night Panel、Audi 视图缩放、中央地图/音乐切换）
│      │      └── [ 引擎声浪开关 ]（默认静音，Web Audio API 轻量合成，不依赖外部大音频文件）
│      └── 策展人设计档案（Curator's Dossier）
│             ├── 参数铭牌表：诞生年份、代表车型、设计流派、红线转速、核心工艺关键词
│             ├── 「为什么载入史册」深度短评（200–350 字，讲清历史背景与设计巧思）
│             └── 标志性细节拆解（3 条 Bullet Points）
│
├── 4. 策展长廊与年代时间轴（Curated Archive Gallery）
│      ├── 筛选器：按五大展厅（All / Hall I–V） + 按年代（1960s / 1980s / 1990s / 2000s / 2010s / 2020s） + 搜索框
│      └── 展品卡片网格（桌面端 3 列 / 平板 2 列 / 手机 1 列）
│             ├── 静态高精缩略渲染（悬停卡片时指针微动扫表，兼顾性能与灵动感）
│             ├── 编号、年代标签、展品中英文名、一句话亮点
│             └── 点击平滑滚至试驾台并自动触发点火扫表 + 同步更新 URL 参数（`?gauge=alfa-cannocchiale`）
│
├── 5. 双盘同屏对比台（Side-by-Side Comparison — P1）
│      ├── 左右任选 2 款展品（内置几组经典推荐组合，如 `Singer 911 vs Porsche 992`、`Corvette C4 vs Audi RS`、`Rolls-Royce vs Ferrari`）
│      └── 共享同一套油门/转速输入源，实时同屏对比两代设计师面对同一车速时的表达哲学
│
└── 6. 策展宣言与页脚（Manifesto & Footer）
       ├── 馆藏收录标准 & 编外特种仪表注记
       └── 非官方工业设计归档合规声明 + 版权与开源协议
```

---

## 5. 核心仿真物理引擎与渲染规范（Physics & Rendering Spec）

### 5.1 统一遥测状态契约（`TelemetryState`）
所有 19 款表盘 renderer 严格接收统一的只读遥测对象，既保证跨表盘行为一致，也确保未来可直接零摩擦移植到 Android/Kotlin 车机端：

```ts
export interface TelemetryState {
  speedKmh: number;          // 当前车速 0 ~ 320 km/h
  rpm: number;               // 当前发动机转速 0 ~ 9500 rpm
  maxRpm: number;            // 该车型红线上限（如 6500 / 8000 / 9000）
  gear: 'P' | 'N' | '1' | '2' | '3' | '4' | '5' | '6' | '7';
  throttle: number;          // 油门开度 0.0 ~ 1.0（劳斯莱斯动力储备直接消费此值）
  ignition: number;          // 点火自检进度 0.0 ~ 1.0
  nightMode: boolean;        // 日间 / 夜间背光
  specialProgress: number;   // 展品专属机关插值（如 LFA 滑环 0~1、Audi 缩放 0~1）
  nightPanelActive: boolean; // Saab 暗夜模式开关
  centerMode: 'map' | 'music' | 'clean'; // 宽屏车机中央舞台模式
  aspectMode: 'gallery' | 'cockpit-wide'; // 博物馆画幅 vs 1920×720 车机宽屏
  fuelPct: number;           // 模拟油量 0 ~ 1
  coolantTempC: number;      // 模拟水温 70 ~ 110 °C
  elapsedSec: number;        // 全局时钟秒数（驱动齿轮啮合、VFD 微颤等）
}
```

### 5.2 真实感运动物理模型
- **二阶弹簧阻尼指针（Spring-Damper Physics）**：告别死板的匀速插值，为指针加入极轻微的机械惯性与阻尼（超跑响应极快偏紧绷，劳斯莱斯/老式机械表阻尼更温润厚重）。
- **点火扫表（Ignition Needle Sweep）**：点击点火或切换展品时，指针在 `0.85s` 内完成 `0 → Max → Idle (850 rpm)` 的经典开机自检扫表。
- **地板油与断油回弹（Auto-Shift & Rev Limiter）**：按住油门时模拟真实 1→7 档齿比爬升与换挡瞬间的转速跌落；抵达红线时触发高频轻微断油抖动（Rev Limiter Bounce）。

### 5.3 性能与清晰度硬性指标
- **Retina 高分屏适配**：所有 Canvas 按 `window.devicePixelRatio`（封顶 2x）缩放，确保 MacBook Retina 与 iPhone 上每一根细刻度线锐利如刀。
- **两层离屏缓存架构（关键性能优化）**：
  - **静态层（Static Offscreen Canvas）**：表壳金属圈、120 齿钻石滚花、鱼鳞纹底板、碳纤维底纹、数字刻度——仅在切换展品、切换日夜模式或窗口尺寸变化时重绘 1 次；
  - **动态层（60fps Active Canvas）**：每帧仅叠加绘制指针、高光弧、旋转齿轮、换挡灯与数字读数。
  - **验收红线**：桌面端与主流手机端稳定 `60fps`，主线程单帧绘制耗时 `< 4ms`。

---

## 6. 技术架构与 GitHub Pages 部署方案（Engineering & Deployment）

### 6.1 推荐技术栈（零后端、极速构建、易扩展）
- **构建工具**：`Vite 6` + `TypeScript`
- **前端框架**：`React 19`（或纯 Vanilla TS；推荐 React 便于状态管理、双盘对比台、筛选器与多语言切换）
- **样式方案**：`Tailwind CSS v4` + CSS Variables
- **图形渲染**：原生 `HTML5 Canvas 2D`（零 WebGL 兼容性风险、字体渲染极清晰、包体积超小）
- **引擎声浪（P1 可选）**：原生 `Web Audio API` 振荡器 + 滤波器程序化合成（0 KB 外部音频资产）

### 6.2 插件化目录结构（每款表盘高度解耦）
新增任意第 20、30 座经典表盘只需在 `src/gauges/` 下新建一个目录并在 `registry.ts` 注册即可：

```text
chrono-gauge-archive/
├── .github/
│   └── workflows/
│       └── deploy-pages.yml      # 推送 main 自动构建并发布 GitHub Pages
├── public/
│   ├── favicon.svg
│   └── og-cover.png              # 社交分享预览图
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── styles/                   # 设计馆主题变量、字体引入
│   ├── engine/
│   │   ├── physics.ts            # 油门、7速自动换挡、点火扫表、弹簧阻尼
│   │   ├── audioSynth.ts         # 可选 Web Audio 引擎声浪合成器
│   │   └── canvasPrimitives.ts   # 复用材质库：滚花圈、鱼鳞纹、太阳纹、双斜面指针、齿轮、VFD辉光
│   ├── gauges/
│   │   ├── types.ts              # GaugeDefinition & TelemetryState 契约
│   │   ├── registry.ts           # 19 座馆藏总注册表
│   │   ├── singer-heritage/
│   │   │   ├── meta.ts           # 中英双语档案、年代、热区标注、红线参数
│   │   │   └── renderer.ts       # 静态层缓存 + 60fps 动态层渲染
│   │   ├── spyker-c8/
│   │   ├── alfa-cannocchiale/
│   │   ├── saab-night-panel/
│   │   └── ... (共 19 座)
│   ├── components/
│   │   ├── Header.tsx
│   │   ├── HeroStage.tsx
│   │   ├── CockpitStage.tsx      # 核心交互试驾台 + 画幅切换 + 细节热区
│   │   ├── ControlDeck.tsx       # 点火、油门、日夜、专属彩蛋控制台
│   │   ├── CuratorDossier.tsx    # 策展人设计档案卡
│   │   ├── ArchiveGallery.tsx    # 五大展厅 + 年代时间轴筛选长廊
│   │   ├── CompareStage.tsx      # 双盘同屏对比台（P1）
│   │   └── ManifestoFooter.tsx
│   └── i18n/                     # ZH / EN 双语文案
├── index.html
├── vite.config.ts                # 配置 base: '/<repo-name>/' 适配 GitHub Pages 子路径
├── package.json
└── README.md
```

### 6.3 GitHub Pages 一键发布规范
1. **`vite.config.ts` 路径适配**：
   - 使用环境变量自动兼容本地开发与 GitHub Pages 仓库子路径：
     ```ts
     export default defineConfig({
       base: process.env.GITHUB_ACTIONS ? `/${process.env.GITHUB_REPOSITORY?.split('/')[1]}/` : '/',
     });
     ```
2. **URL 路由策略**：
   - 采用 URL Query 参数（如 `?gauge=singer-heritage&mode=night&view=wide`）或 Hash 路由，彻底规避 GitHub Pages 刷新子路径 404 问题，同时支持把单块表盘的特定状态直接分享给朋友。
3. **GitHub Actions 自动化部署（`.github/workflows/deploy-pages.yml`）**：
   - 触发条件：`push` 到 `main` 分支；
   - 步骤：`npm ci` → `npm run typecheck` → `npm run build` → `actions/upload-pages-artifact` → `actions/deploy-pages`；
   - 仓库设置：GitHub Repo → `Settings → Pages → Source` 选择 **`GitHub Actions`**，推送代码约 30 秒后即可通过 `https://<username>.github.io/<repo-name>/` 全球公开访问。

---

## 7. 迭代路线图与验收标准（Milestones & Acceptance Criteria）

### Phase 1 · MVP 开馆上线版（建议优先完成并立刻上线 Pages）
- **交付范围**：
  - 国际设计馆全套视觉框架（Hero + 驾驶舱试驾台 + 策展长廊 + 策展档案 + 响应式手机端适配）；
  - 通用物理引擎（点火扫表 + 地板油自动换挡 + 弹簧阻尼）与双层离屏缓存引擎；
  - 首批 **10 座 P0 核心展品**（覆盖五大展厅，确保每个流派都有镇馆之宝）：
    `Singer Heritage`、`Porsche 911`、`Spyker C8`、`Altezza 计时码表`、`Pagani 陀飞轮`、`Alfa Cannocchiale`、`Ferrari Giallo`、`Lexus LFA`、`Rolls-Royce 动力储备`、`Saab Night Panel`、`BMW M 琥珀`、`Corvette C4`（首批 10～12 座）；
  - 支持 `博物馆画幅` 与 `1920×720 车机宽屏` 切换 + 日夜切换 + URL 深链分享；
  - 跑通 GitHub Actions 自动部署至 GitHub Pages。
- **验收标准**：
  - [ ] 桌面端（1440px+）与移动端（390px）排版优雅无横向溢出；
  - [ ] 所有 P0 表盘 Retina 清晰、60fps 丝滑无掉帧；
  - [ ] 点火扫表、空格键/长按踩油门、LFA 滑环、Saab Night Panel 4500 转自动唤醒均真实可触发；
  - [ ] 推送 `main` 后 GitHub Pages 链接直接打开可用、无 404 静态资源报错。

### Phase 2 · 全量 19 座馆藏与感官升级
- **交付范围**：
  - 补齐剩余 P1 展品（`Bugatti Tourbillon`、`Honda S2000`、`Lamborghini Hex`、`Bentley 滚花`、`Maybach 玫瑰金`、`Aston Martin 反向对称`、`Audi RS 虚拟座舱`）；
  - 补齐交互式表盘细节标注气泡（Hotspots）；
  - 接入可选 Web Audio API 引擎声浪合成器（默认静音，一键开启）；
  - 中/英文完整双语一键切换。

### Phase 3 · 策展深度玩法与社区传播
- **交付范围**：
  - 双盘同屏对比台（Side-by-Side Comparison）；
  - 精美 OpenGraph 分享封面图（发微信/X/小红书链接自动带高级预览卡）；
  - 键盘全快捷键支持（`←/→` 切换展品、`Space` 踩油门、`N` 切夜光、`W` 切 1920×720 宽屏、`I` 点火）。

---

## 8. 给新项目启动的快速建议（Quick Start Checklist）
1. 在本地新建独立目录（例如 `mkdir ~/Documents/chrono-gauge-archive && cd $_`），将本 PRD 保存为项目根目录的 `PRD.md`；
2. 已有高精绘制逻辑参考：可直接复用本次探索沉淀的 Canvas 绘制原语（位于 `/Users/congt/Documents/DiPlay-KX11-A2/docs/previews/kx11-15-themes-studio.html` 中的 12 套大厂经典绘制函数），再重构进 `src/engine/canvasPrimitives.ts` 与各展品独立模块；
3. 按 Phase 1 范围先跑通本地 `npm run dev` 验收视觉与动效，再在 GitHub 新建公开仓库 `chrono-gauge-archive` 推送即可自动生成在线博物馆页面。
