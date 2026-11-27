import type { GaugeMeta } from '../types';

export const meta: GaugeMeta = {
  id: 'audi-rs-cockpit',
  archiveNo: '19',
  hall: 'hall-5',
  decade: '2010s',
  yearLabel: '2015–Present',
  origin: {
    zh: '德国 · 英戈尔施塔特',
    en: 'Ingolstadt, Germany',
  },
  name: {
    zh: '奥迪 RS · 虚拟座舱',
    en: 'Audi RS Virtual Cockpit',
  },
  subtitle: {
    zh: '可实时缩微退让的现代全液晶双圆表与全景地图舞台',
    en: 'Fluidly Scaling Digital Dials & Full-Bleed Panoramic Map Stage',
  },
  representativeModel: {
    zh: 'TT RS / RS6 Avant / R8',
    en: 'TT RS, RS6 Avant & R8',
  },
  designSchool: {
    zh: '德系现代数字工业设计 · 动态空间编排',
    en: 'Modern German Digital UX · Adaptive Spatial Architecture',
  },
  tagline: {
    zh: '按下 VIEW 键，两侧双圆表优雅缩微退让，整片座舱瞬间化作高占比全景导航影院。',
    en: 'Tap VIEW and both digital dials fluidly shrink to the flanks, opening a full-bleed panoramic navigation theater.',
  },
  accentColor: '#EF4444',
  ambientGlow: 'rgba(239, 68, 68, 0.15)',
  craftKeywords: [
    { zh: 'VIEW 动态缩放', en: 'VIEW Spatial Morph' },
    { zh: '全景地图舞台', en: 'Panoramic Center Stage' },
    { zh: '矢量性能光弧', en: 'Vector Performance Arcs' },
    { zh: 'OLED 高锐排版', en: 'OLED High-Contrast UI' },
  ],
  essay: {
    zh: '2015 年第三代奥迪 TT 首次取消中控台独立屏幕，以一块 12.3 英寸全液晶「Virtual Cockpit（虚拟座舱）」震动全球汽车设计界——它没有简单地把实体指针照搬进屏幕，而是首次真正发挥了数字显示“空间弹性”的本质优势。通过方向盘上那枚标志性的 VIEW 键，驾驶者可以在两种空间叙事间丝滑切换：在经典性能模式下，左右两枚锐利如手术刀的大尺寸双圆表占据视觉重心，猩红矢量能量弧随转速攀升骤然点亮；一旦切入全景视图，两侧双圆表立刻流畅缩微并向屏幕左右边缘优雅退让，把正中超过六成的画幅毫无保留地让渡给全屏高清导航地图与多媒体舞台。它用高度克制的德系建筑几何网格与 60fps 空间变形动画，正式宣告了现代全数字虚拟座舱时代的来临。',
    en: 'When the third-generation Audi TT eliminated its central dashboard screen in 2015 in favor of the 12.3-inch Virtual Cockpit, it rewrote the playbook for digital instrumentation. Rather than passively imitating static analog gauges, Ingolstadt’s UX architects unlocked what only a pixel canvas could do: elastic spatial hierarchy. At the touch of the steering-wheel VIEW toggle, the cockpit morphs fluidly at 60fps between two purposeful worlds. In Classic Performance view, twin razor-sharp digital dials command center stage with glowing crimson vector arcs and bold tabular gear readouts. Switch to Panoramic View and both rings seamlessly shrink and glide outward to the screen edges, expanding the central navigation and acoustic stage into a wide cinema canvas. Clean architectural typography, OLED-grade contrast, and frictionless morphing geometry crowned the Audi RS Virtual Cockpit as the defining template of modern digital dashboards.',
  },
  highlights: [
    {
      zh: '标志性 VIEW 动态缩放变形：触发专属机关后，两侧双圆表以 60fps 丝滑缩微并向边缘退让，中央舞台大幅展开。',
      en: 'Signature VIEW spatial morph smoothly shrinks and slides both dials outward at 60fps to expand the panoramic center stage.',
    },
    {
      zh: 'RS 性能矢量能量弧与高转绯红闪耀：随车速与转速实时延展的发光矢量外弧，逼近 6800 rpm 红线时切换炽红警示。',
      en: 'Crisp vector progress arcs trace speed and RPM dynamically, flaring into high-intensity crimson above the 6,800 RPM shift zone.',
    },
    {
      zh: '日夜双模建筑级高反差界面：夜间为深邃 OLED 暗黑性能座舱，日间呈现冷冽精准的德系工业银灰日间数字视效。',
      en: 'Architectural day/night modes contrast OLED obsidian night contrast against crisp Ingolstadt silver-slate daylight clarity.',
    },
  ],
  hotspots: [
    {
      id: 'morph-dials',
      x: 0.27,
      y: 0.36,
      title: { zh: '动态缩微退让数字双圆表', en: 'Fluidly Morphing Digital Dials' },
      description: {
        zh: '点击控制台中的「全景地图视图」开关，观察左右表盘半径、字体与坐标随空间实时缩放退让。',
        en: 'Toggle Panoramic Map View in the control deck to watch dial radius, typography, and layout morph seamlessly in real time.',
      },
    },
    {
      id: 'panoramic-stage',
      x: 0.5,
      y: 0.5,
      title: { zh: '可扩展全景导航/媒体中控舞台', en: 'Expandable Panoramic Center Stage' },
      description: {
        zh: '从紧凑遥测面板平滑展开为影院级宽幅导航与音频舞台，展现数字座舱超越机械表的核心空间优势。',
        en: 'Expands smoothly from a compact telemetry bay into an ultra-wide navigation and acoustic theater.',
      },
    },
    {
      id: 'rs-vector-arc',
      x: 0.78,
      y: 0.28,
      title: { zh: '高性能红线矢量光弧', en: 'Performance Redline Vector Arc' },
      description: {
        zh: '极简无衬线数字刻度配高反差绯红动态能量外弧，在高速疾驰下实现零延迟直观判读。',
        en: 'Minimalist sans-serif markings paired with a crimson active vector sweep for instantaneous high-speed readability.',
      },
    },
  ],
  physics: {
    needleStiffness: 230,
    needleDamping: 22,
    maxSpeedKmh: 320,
    maxRpm: 8000,
    redlineRpm: 6800,
    idleRpm: 850,
    gearRatios: [54, 94, 140, 188, 236, 280, 320],
    engineType: 'v10',
  },
  specialControl: {
    id: 'audi-view-mode',
    type: 'toggle',
    defaultActive: false,
    label: { zh: '全景地图视图 (VIEW)', en: 'Panoramic Map View' },
    activeLabel: { zh: '全景宽幅模式', en: 'Panoramic View Active' },
    description: {
      zh: '触发两侧双圆表丝滑缩微退让，正中展开超高占比全景导航与媒体大屏。',
      en: 'Smoothly shrinks both digital dials outward to expand the full-bleed central map & media stage.',
    },
  },
  supportsCenterStage: true,
};
