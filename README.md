# CHRONO — The Automotive Gauge Archive

**汽车仪表盘设计博物馆** · *A living interactive archive of automotive horology, ergonomics, and cockpit theater.*

CHRONO 是一座纯前端静态交互式汽车工业设计博物馆，基于统一遥测物理引擎与双层离屏 Canvas 2D 精密制图技术，完整收录跨越 1960–2024 年、五大策展展厅的 **19 座里程碑式汽车仪表盘**。

---

## 核心特性

- **19 座活态馆藏（Hall I – Hall V）**：每座表盘均支持实时 60fps 运转、开机自检扫表（`0.85s` `0 → Max → Idle`）、二阶弹簧阻尼指针物理、7 速自动换挡与红线断油回弹。
- **双画幅切换**：一键在「**16:9 博物馆画廊原貌**（`1440×810`）」与「**1920×720 现代全液晶车机宽屏**（含导航地图 / 音乐舞台 / 纯净模式）」之间切换。
- **日夜背光双模式**：支持 `DAY` 日间拉丝金属高光质感与 `NIGHT` 夜间自发光荧光/琥珀/VFD 氛围实时切换。
- **经典专属机械与电子彩蛋**：
  - **Lexus LFA**：一键触发 CNC 金属滑环平滑右移，左侧同步展开赛道遥测面板；
  - **Saab Night Panel**：一键熄灭右侧转速表与副表，踩油门拉破 `4500 rpm` 时丝滑自动唤醒；
  - **Audi RS Virtual Cockpit**：双圆表盘与全景宽幅地图视图实时平滑缩放过渡；
  - **Ferrari Giallo Modena**：临近 `8500 rpm` 红线时顶部 5 颗 F1 换挡 LED 依次点亮并高频爆闪；
  - **Alfa Romeo Cannocchiale**：深邃双筒望远镜表罩 + 下半圈数字倒置排版；
  - **Pagani / Bugatti Tourbillon**：盘面外露精密齿轮系与飞行陀飞轮随转速实时啮合运转；
  - **Rolls-Royce Power Reserve**：放弃焦躁转速表，以 `100% → 0%` 优雅反向动力储备表直接响应油门；
  - **Aston Martin Counter-Sweep**：左顺时针车速 × 右逆时针转速对称展翅夹击；
  - **Honda S2000 F1 Arc**：9000 转渐高分段橙红弧形光带 + `VTEC ENGAGED` 高转灯；
  - **Corvette C4 VFD**：1984 真空荧光管分层辉光与微颤扫描感。
- **交互式工艺热区（Hotspots）**：每座展品内置 3 个精准坐标工艺标注，点击或悬停即可阅览机械与人因巧思。
- **双盘同屏对比台（Compare Stage）**：共享同一套油门、转速与点火输入源，实时并排对比两代设计师面对同一车速时的表达哲学。
- **Web Audio 引擎声浪合成器**：默认静音，一键开启，按 `flat6` / `v10` / `v12` / `v8` / `i4-highrev` / `i6` / `turbo4` / `ev-luxury` 程序化实时合成，0 KB 外部音频文件。
- **中 / 英完整双语 + URL 深链分享**：支持 `?gauge=<id>&mode=day|night&view=gallery|wide&lang=zh|en` 直链分享单座展品的指定状态。
- **双层离屏缓存高性能架构**：静态底板、120 齿钻石滚花、鱼鳞纹与刻度离屏缓存，Retina 2x DPR 锐利渲染，主线程单帧耗时 `< 4ms`。

---

## 五大策展展厅（19 座馆藏）

| 展厅 | 展品编号与名称 |
| :--- | :--- |
| **Hall I · 黄金机械与高级制表** | `01` Singer Heritage · `02` Porsche 911 Triple-Pod · `03` Spyker C8 Chronoswiss · `04` Toyota Altezza Chronograph · `05` Pagani Skeleton Tourbillon · `06` Bugatti Tourbillon Sapphire |
| **Hall II · 意式浪漫与赛道剧场** | `07` Alfa Romeo Cannocchiale · `08` Ferrari Giallo Modena · `09` Lexus LFA Moving Ring · `10` Honda S2000 F1 Arc · `11` Lamborghini Hexagonal Fighter |
| **Hall III · 顶级奢华与绅士克制** | `12` Rolls-Royce Power Reserve · `13` Bentley Diamond Knurling · `14` Maybach Rose Gold · `15` Aston Martin Counter-Sweep |
| **Hall IV · 人因工程与暗夜美学** | `16` Saab Night Panel · `17` BMW M 6-O'Clock Amber |
| **Hall V · 电子浪潮与数字座舱** | `18` Corvette C4 VFD · `19` Audi RS Virtual Cockpit |

---

## 键盘快捷键

- `Space`（长按）：地板油加速与 7 速自动换挡
- `←` / `→`：切换上一座 / 下一座展品并触发点火扫表
- `I`：触发点火自检扫表（Ignition Sweep）
- `N`：切换日间 / 夜间背光模式（Day / Night）
- `W`：切换 16:9 博物馆画廊 / 1920×720 车机宽屏
- `F`：全屏检视当前试驾台

---

## 本地开发与构建

```bash
npm install
npm run dev
```

类型检查与生产构建：

```bash
npm run typecheck
npm run build
npm run preview
```

---

## GitHub Pages 一键部署

项目已预置 `.github/workflows/deploy-pages.yml` 与 `vite.config.ts` 动态子路径适配：

1. 将仓库推送至 GitHub `main` 分支；
2. 在 GitHub 仓库打开 **Settings → Pages → Build and deployment → Source**，选择 **GitHub Actions**；
3. 每次推送 `main` 后将自动执行 `npm ci` → `npm run typecheck` → `npm run build` 并发布至 `https://<username>.github.io/<repo-name>/`。

---

## 独立研究与合规声明

本站所有仪表盘均为基于汽车工业史公开美学特征的**参数化艺术致敬与重绘作品**（Design Homage & Editorial Archive），未使用任何受版权保护的原厂位图素材、字体文件或注册商标图形。仅作工业设计研究、教育与可视化展示用途。
