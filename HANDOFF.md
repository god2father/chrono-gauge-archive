# HANDOFF — CHRONO 汽车仪表盘设计博物馆 · 极简沉浸式体验重构交接文档

> **交接日期**：2026-11-27  
> **项目路径**：`/Users/congt/Documents/汽车仪表盘博物馆`  
> **当前阶段**：v1.0 全量功能已完成并通过 `typecheck` / `build` / 浏览器实机验收；下一阶段聚焦**产品大减法与极致沉浸感重构（v2.0 Immersion Refactor）**。

---

## 1. 当前项目现状与资产盘点（100% 可复用的硬核底座）

当前代码库架构清晰、编译零错误（`npm run typecheck && npm run build`，1.50s，gzip ~210 KB），核心渲染与仿真底座已完全打牢，**下一阶段重构无需推倒底层，直接复用即可**：

### 1.1 强烈建议保留的核心底座（勿重写）
- **核心类型与 19 座总注册表**
  - `src/gauges/types.ts` — 统一的 `TelemetryState`、`GaugeDefinition`、`GaugeMeta`、`PhysicsProfile`、`RenderViewport` 契约
  - `src/gauges/registry.ts` — 5 大展厅元数据 `HALLS_META` 与按 `01`–`19` 排好序的全部 `GAUGES`
- **全部 19 座高精 Canvas 仪表盘模块（`src/gauges/<id>/`）**
  - Hall I (`01`–`06`): `singer-heritage`, `porsche-911`, `spyker-c8`, `toyota-altezza`, `pagani-tourbillon`, `bugatti-tourbillon`
  - Hall II (`07`–`11`): `alfa-cannocchiale`, `ferrari-giallo`, `lexus-lfa`（含机械滑环）, `honda-s2000`（57 格 F1 光带 + VTEC）, `lamborghini-hex`
  - Hall III (`12`–`15`): `rolls-royce`（100%→0% 动力储备）, `bentley-knurling`, `maybach-rosegold`, `aston-martin`（左顺右逆对称扫针）
  - Hall IV (`16`–`17`): `saab-night-panel`（Night Panel + 4500 转自动唤醒）, `bmw-m-amber`
  - Hall V (`18`–`19`): `corvette-c4-vfd`, `audi-rs-cockpit`（大圆表 ↔ 宽幅全景地图缩放）
  - *特点*：全部支持静/动双层离屏缓存、`gallery` (`1440×810`) & `cockpit-wide` (`1920×720`) 双画幅、日/夜双模式、中英双语档案与精准 Hotspots 坐标，且已通过真机视觉零重叠校验。
- **物理、渲染与声学引擎（`src/engine/`）**
  - `src/engine/physics.ts` — `TelemetrySimulator`（二阶弹簧阻尼、0.85s 点火扫表、7 速自动换挡、红线断油回弹、Saab 4500 转自动唤醒）
  - `src/engine/renderHost.ts` — `GaugeRenderHost`（双层离屏静态缓存 + 2x DPR 封顶）与 `renderThumbnail`
  - `src/engine/canvasPrimitives.ts` — 共享工业制图材质原语（滚花、鱼鳞纹、太阳纹、宝玑针、啮合齿轮、VFD 辉光等）
  - `src/engine/centerStage.ts` — 1920×720 宽屏中控舞台（`map` / `music` / `clean`）
  - `src/engine/audioSynth.ts` — Web Audio API 程序化引擎声浪合成器（0 KB 外部音频）
- **工程与部署基建**
  - `vite.config.ts`、`.github/workflows/deploy-pages.yml`、`public/favicon.svg`、`public/og-cover.png`、`src/lib/url.ts`、`src/lib/stage.ts`

### 1.2 当前体验的真正问题所在（全部集中在表层 `src/App.tsx` 与 `src/components/*`）
用户实测反馈：**「做的太复杂，而且沉浸感不足」**。逐项定位根因如下：

1. **信息架构过重，沦为长瀑布流营销落地页**
   - `src/App.tsx` 将 `HeroStage`、`CockpitStage`（内嵌 `ControlDeck` + `CuratorDossier`）、`ArchiveGallery`、`CompareStage`、`ManifestoFooter` 纵向堆叠成一个超长页面。
   - 页面里**同时出现 4 个不同区域的表盘和 3 套油门控制按钮**，主次不明，视觉干扰极重。
2. **UI 框线、文字与控件反客为主，淹没了表盘主角**
   - 开屏被左半边大段介绍文案、统计栏和按钮占满，表盘被关在右侧带硬边框的矩形盒子里，缺乏“推门进入暗黑展厅 / 坐进驾驶舱”的第一眼冲击力。
   - `CockpitStage.tsx`（701 行）与 `ControlDeck.tsx`（397 行）控件密度过高：顶部工具栏、3 栏物理控制台、2 根滑块、数值进度条、徽章、快捷键标签、再加上默认开启的 Hotspots 圆点（`hotspotsOn = true` 直接挡在表盘表面），观感更像“工程调试后台”而非“艺术展厅”。
3. **缺少暗室剧场感与直接交互直觉**
   - 切换展品需要上下滚动在长廊与试驾台之间来回跳转，频繁打断沉浸流。
   - 控件常驻高亮不隐退，表盘边缘与页面背景之间有生硬边框割裂感。

---

## 2. 下一步重构目标（v2.0：极简 × 极致沉浸式展厅）

> **核心设计信条**：**把 85% 的屏幕还给表盘，让 UI 退居幕后；一屏即展厅，按需再展开。**

### 2.1 全新信息架构：Single-Viewport Full-Bleed Exhibition（单屏全画幅暗室）

彻底废除超长纵向落地页，改为 **`100dvh` 全视口锁定暗室舞台**（移动端亦为全屏聚焦视图，不堆叠多屏）：

```text
┌────────────────────────────────────────────────────────────────────┐
│  CHRONO   01 · Singer Heritage (1960s)       [馆藏] [档案] [更多]  │  ← 极简隐形浮条（静置3s渐淡）
│                                                                    │
│                                                                    │
│   ‹                 【 超大无框居中表盘画布 】                 ›    │  ← 占视口 75%~85%
│                （四周融入深邃暗夜与展品微光晕）                     │     直接按住表盘/空格即踩油门
│                                                                    │
│                                                                    │
│     [点火]   [ ━━ 长按踩油门 · 894 RPM ━━ ]   [日/夜] [机关] [声浪] │  ← 底部极简毛玻璃胶囊条
└────────────────────────────────────────────────────────────────────┘
```

### 2.2 必须做的大减法清单

| 当前复杂元素 | 重构处理方式 |
| :--- | :--- |
| `HeroStage` 独立开馆营销首屏 | **移除**。打开即直入主舞台；仅在首次进入时用极其克制的 1.2s 暗室点火扫表动画作为“开馆仪式”。 |
| `ControlDeck` 3 栏大面板（含滑块、大块数值表、状态栏） | **大幅精简为底部单行极简悬浮胶囊（Dock）**，仅保留最核心的 4–5 个高频触控键：`点火`、`长按踩油门（主按钮）`、`日/夜`、`当前展品专属机关（如有）`、`声浪`。 |
| 车速/转速手动微调滑块、`1920×720` 宽屏切换、`MAP/MUSIC/CLEAN`、Hotspots 开关 | **全部收进右上角或 Dock 旁的轻量弹出菜单（Popover / Settings Sheet）**；其中 **Hotspots 默认关闭**，不遮挡表盘原貌。 |
| `CuratorDossier` 固定平铺在舞台下方的大卡片 | **改为右侧磨砂抽屉（Dossier Drawer）**，点击顶栏「档案 / 故事」或按 `D` 键滑出，阅读完随时关闭回到纯享舞台。 |
| `ArchiveGallery` 占满 2 屏高的 19 卡片长廊 | **改为底部呼出式「馆藏胶片带 / 展厅抽屉（Collection Overlay）」**（点击顶栏「19 座馆藏」或按 `G` 键浮现，支持 5 大展厅快速切换；点击任意展品后抽屉自动收起，并触发暗室切表 + 点火扫表）。 |
| `CompareStage` 独立大区块 | **改为独立切换模式（Compare Modal / Split View）**，从顶栏菜单进入，退出即回到单盘沉浸舞台，绝不占用默认主流程视觉空间。 |
| `ManifestoFooter` 长页脚与编外档案 | **收进轻量「关于本馆 / 编外档案」模态框**（从馆藏抽屉底部或顶栏 `i` 图标打开），保留原创合规声明即可。 |

### 2.3 极致沉浸感的关键打磨点（Sensory & Atmosphere）

1. **去边框化（Borderless Immersion）**
   - 移除表盘外层的 1px 方框、四角 L 形准星线与灰色卡片底；将主背景压深至 `#040507`，让表盘与极低饱和度径向环境光（`gauge.meta.ambientGlow`）自然融为一体，营造真实夜晚座舱视效。
   - 画布边缘加极细腻的径向渐变柔边（vignette），消除生硬矩形切边。
2. **静置自动隐退（Idle Auto-Fade HUD）**
   - 当用户鼠标静止 `3 秒`（且未打开任何抽屉、未在按住油门）时，顶栏、左右切表箭头与底部胶囊自动平滑淡出至 `opacity: 0.15`（或仅留极弱提示），全屏只剩会呼吸的发光仪表盘；鼠标微动或触屏即刻丝滑恢复。
3. **直觉化物理交互**
   - **按住表盘任意空白处 = 踩油门**（配合 `Space` 键），抬手即松油门，无需低头找按钮。
   - **切表剧场感**：点击左右隐形边缘箭头 / 键盘 `← →` / 移动端左右轻扫（Swipe）切换展品时，叠加短促平滑的暗场转场（~180ms）并自动触发 `0.85s` 点火扫表，背景环境光晕在 `700ms` 内丝滑过渡到新展品色相。
   - **油门视觉呼应**：踩油门拉向红线时，屏幕极边缘环境光晕亮度与微弱脉冲随 `rpm / redlineRpm` 细腻增强（保持高级克制，绝不刺眼）。
4. **声浪与触觉细节**
   - 保留默认静音（遵循浏览器自动播放政策），在胶囊条提供一键声浪图标；开启后配合踩油门立刻获得强沉浸反馈。
   - 底部胶囊条上实时遥测只用极小、极克制的单行等宽数字（如 `84 km/h · 3,420 rpm · 3`），绝不抢夺表盘内部真实指针的注意力。

---

## 3. 建议的代码级改造方案

### 3.1 组件重构对照
- **保留不动**：
  - `src/gauges/**`（全部 19 座表盘 + `types.ts` + `registry.ts`）
  - `src/engine/**`（物理、音频、材质原语、中控舞台、离屏宿主）
  - `src/lib/url.ts`、`src/lib/stage.ts`（按需微调精简）
- **重写/重整前端视图层（`src/App.tsx` 与 `src/components/`）**：
  - `src/App.tsx`：改为单屏 `h-[100dvh] overflow-hidden` 沉浸式应用壳，统一管理 `activeId`、`overlayMode`（`'none' | 'gallery' | 'dossier' | 'compare' | 'about'`）、`idle`（3s 自动隐退状态）及全局快捷键（`Space` 踩油门、`←/→` 切表、`I` 点火、`N` 日夜、`W` 宽屏、`G` 馆藏抽屉、`D` 档案抽屉、`Esc` 关闭任意浮层）。
  - **新建/重构精简组件**：
    1. `src/components/ImmersionStage.tsx`（取代原 `HeroStage` + `CockpitStage`）：纯粹的无框全屏表盘舞台 + 动态环境光晕 + 触屏左右滑动切表 + 按住画布踩油门 + 默认隐藏的 Hotspots 图层。
    2. `src/components/TopBar.tsx`（取代原 `Header`）：超薄透明顶栏，左馆标+当前展品编号/名称/年份，右仅 3–4 个精致图标触发器（馆藏、档案、对比、语言），响应 `idle` 淡出。
    3. `src/components/FloatingDock.tsx`（取代原 `ControlDeck`）：底部悬浮毛玻璃胶囊条，4–5 个高频主键 + 一个「视图与微调」弹出小菜单（内含 16:9 / 1920×720 宽屏切换、MAP/MUSIC/CLEAN、Hotspots 开关、手动滑块）。
    4. `src/components/GalleryOverlay.tsx`（重构自 `ArchiveGallery`）：按需呼出的全屏暗室毛玻璃馆藏选择器（5 展厅标签 + 紧凑 19 缩略图网格，选完即关）。
    5. `src/components/DossierDrawer.tsx`（重构自 `CuratorDossier`）：右侧滑入式磨砂策展档案抽屉（参数铭牌 + 深度短评 + 3 条细节）。
    6. `src/components/CompareOverlay.tsx`（重构自 `CompareStage`）：按需呼出的暗室双盘同屏对比视图。
    7. `src/components/AboutModal.tsx`（重构自 `ManifestoFooter`）：轻量策展宣言、4 项编外特种结构档案与非官方合规声明弹层。

### 3.2 关键技术注意点（避坑指南）
1. **Canvas 尺寸自适应**：全屏无框模式下，`ImmersionStage` 的 Canvas 容器应使用 `max-w-[92vw] max-h-[72dvh]`（或宽屏模式 `max-w-[96vw] max-h-[68dvh]`）并严格锁定 `aspect-ratio: 16/9`（`gallery`）或 `1920/720`（`cockpit-wide`），保证 `GaugeRenderHost` 在任何比例显示器（MacBook 14"/16"、超宽屏、iPad、iPhone 390×844）下不变形、不顶到顶栏或底部胶囊条。
2. **Hotspots 点击冲突防护**：沿用已验证通过的 `hoveredHotspotId` 与 `pinnedHotspotId` 分离机制，并确保点击热区按钮时 `e.stopPropagation()`，避免触发外层舞台的「按住画布踩油门」事件。
3. **GalleryOverlay 缩略图性能**：抽屉未打开时不挂载 19 个缩略图 Canvas，打开时按需渲染 `renderThumbnail`，保持主舞台 60fps 零卡顿。
4. **表盘画布底色融合**：目前部分表盘 `renderStatic` 背景为深炭灰（如 `#07080B` / `#0A0C10`），可在 Canvas 容器外加一层极柔和的 `box-shadow` 羽化或边缘径向暗角遮罩，让表盘自然融入 `#050608` 暗室背景，避免出现明显黑灰接缝。
5. **移动端体验**：390×844 竖屏下，保证顶部极简栏 + 中央清晰放大的表盘 + 底部大拇指易触及的胶囊控制条全在一屏内优雅容纳，支持左右滑动切表与长按踩油门。

---

## 4. 下一步验收标准（v2.0 Done Definition）

- [ ] 打开首页 **0 滚动**即见超大、无框、锐利的运转中仪表盘，视觉焦点 100% 聚焦展品本身；
- [ ] 默认界面上除顶栏极简铭牌与底部 4–5 键胶囊外，**无冗余营销文案、无滑块面板、无默认遮挡表盘的 Hotspots 圆点**；
- [ ] 鼠标静止 3 秒后周围 UI 自动柔化淡出，呈现纯享暗室展品状态；
- [ ] 按住表盘 / 空格键可直接地板油拉转速，左右箭头 / 移动端左右滑可丝滑切遍 19 座展品并自动触发点火扫表；
- [ ] 馆藏选择器、策展档案、宽屏与滑块微调、双盘对比、关于/编外档案均可通过抽屉/弹层按需呼出与 `Esc` 一键关闭；
- [ ] `npm run typecheck`、`npm run build` 0 错误，桌面端（1440×900）与移动端（390×844）浏览器实测 0 Console 报错、0 横向溢出。

---

## 5. 快速启动命令

```bash
cd "/Users/congt/Documents/汽车仪表盘博物馆"
npm run dev          # 本地开发预览
npm run typecheck    # TypeScript 类型检查
npm run build        # 生产构建（输出至 dist/）
```
