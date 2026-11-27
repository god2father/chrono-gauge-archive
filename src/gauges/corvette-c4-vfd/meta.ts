import type { GaugeMeta } from '../types';

export const meta: GaugeMeta = {
  id: 'corvette-c4-vfd',
  archiveNo: '18',
  hall: 'hall-5',
  decade: '1980s',
  yearLabel: '1984–1989',
  origin: {
    zh: '美国 · 鲍灵格林',
    en: 'Bowling Green, United States',
  },
  name: {
    zh: '科尔维特 C4 · 1984 真空荧光管',
    en: 'Corvette C4 VFD',
  },
  subtitle: {
    zh: '1980 年代巅峰赛博朋克的多层霓虹 VFD 能量图与分段数字',
    en: '1984 Cyberpunk Vacuum Fluorescent Bar Graphs & Segmented Phosphor',
  },
  representativeModel: {
    zh: 'Chevrolet Corvette C4 (1984–1989)',
    en: 'Chevrolet Corvette C4 (1984–1989)',
  },
  designSchool: {
    zh: '美式 80s 电子浪潮 · 真空荧光管航电美学',
    en: '1980s American Synth-Wave · VFD Avionics Aesthetic',
  },
  tagline: {
    zh: '在液晶屏尚未成熟的 1984 年，用高压真空荧光管点亮整整一代人的赛博未来梦。',
    en: 'Before modern LCDs matured, 1984 Corvette C4 lit up an entire generation’s cyberpunk dream in glowing phosphor glass.',
  },
  accentColor: '#22C55E',
  ambientGlow: 'rgba(34, 197, 94, 0.16)',
  craftKeywords: [
    { zh: '真空荧光管 VFD', en: 'Vacuum Fluorescent Display' },
    { zh: '阶梯光柱曲线', en: 'Exponential Bar Graphs' },
    { zh: '斜切七段数字', en: 'Beveled 7-Segment Digits' },
    { zh: '荧光扫描微颤', en: 'Phosphor Scan Shimmer' },
  ],
  essay: {
    zh: '1984 年第四代雪佛兰科尔维特（C4）揭开座舱帘幕的一刻，仿佛将《银翼杀手》与街机黄金时代的科幻控制台直接搬进了量产跑车。当时彩色液晶屏幕远未成熟，通用工程师另辟蹊径，采用大面积定制多色真空荧光管（VFD，Vacuum Fluorescent Display）与深色偏振滤光玻璃，打造出史上最令人震撼的电子仪表之一：左侧车速模块以指数级阶梯爬升的霓虹翡翠绿光柱直指天空，右侧转速模块则用非线性脉冲曲线串联起绿、琥珀橙与高转绯红三层荧光能量浪潮；中央阵列更将机油压力、电压、水温与燃油存量全部化作凌厉的斜切七段荧光数字与格子能量条。哪怕在四十年后的今天回看，那股带着微弱高压荧光扫描呼吸感的纯正 80 年代电子浪漫，依然是数字仪表史上一座难以逾越的赛博图腾。',
    en: 'When the fourth-generation Chevrolet Corvette debuted for 1984, its cockpit looked beamed straight out of Blade Runner and golden-age arcade cabinets. Long before high-contrast TFT screens existed, GM’s instrumentation team engineered an audacious multi-color Vacuum Fluorescent Display (VFD) sealed behind dark smoked polarized glass. On the left, an exponential stepped emerald bar graph surges upward alongside giant beveled seven-segment speed digits; on the right, a sweeping non-linear tachometer curve transitions dynamically from phosphor green through amber into crimson redline fire. Between them sits a crisp avionics matrix presenting gear, oil pressure, system voltage, coolant temperature, and a segmented fuel ladder. Subtle phosphor scanlines and high-voltage filament shimmer preserve the unmistakable warmth and drama of 1980s electronic futurism—a milestone still worshipped by industrial designers forty years on.',
  },
  highlights: [
    {
      zh: '真·多层辉光 VFD 视觉还原：复刻真空荧光管特有的外围磷光晕与核心高锐度管壁辉光，配微弱扫描呼吸感。',
      en: 'Layered Vacuum Fluorescent Display bloom combining wide phosphor halos, razor-crisp segment cores, and subtle filament shimmer.',
    },
    {
      zh: '经典指数爬升车速柱 & 曲面脉冲转速图：左侧阶梯光柱与右侧绿→橙→红三段曲面转速波形同步跃动。',
      en: 'Signature exponential stepped speed bar graph paired with a curved green-to-amber-to-redline tachometer pulse curve.',
    },
    {
      zh: '斜切七段数字与中置航电副表阵：精确重绘 80 年代斜体七段发光数字，完整集成油压、电压、水温与油量格栅。',
      en: 'Beveled italicized 7-segment VFD numerals accompanied by segmented oil-pressure, voltage, coolant, and fuel bar telemetry.',
    },
  ],
  hotspots: [
    {
      id: 'vfd-speed-bars',
      x: 0.22,
      y: 0.56,
      title: { zh: '阶梯指数爬升车速光柱', en: 'Exponential Stepped Speed Graph' },
      description: {
        zh: '标志性 C4 指数曲线光柱以细密水平切片逐格点亮，超过 180 km/h 自动切换琥珀橙高速警戒荧光。',
        en: 'Iconic C4 exponential segmented bars climb column by column, shifting from emerald into high-speed amber above 180 km/h.',
      },
    },
    {
      id: 'vfd-digits',
      x: 0.24,
      y: 0.29,
      title: { zh: '斜切七段真空荧光数字', en: 'Beveled 7-Segment VFD Digits' },
      description: {
        zh: '未点亮的灰绿电极残影与点亮后的双层霓虹磷光共同构成 1984 真空荧光管独一无二的物理质感。',
        en: 'Ghost unlit phosphor traces beneath glowing double-bloom 7-segment strokes recreate real 1984 VFD hardware.',
      },
    },
    {
      id: 'vfd-rpm-curve',
      x: 0.78,
      y: 0.5,
      title: { zh: '非线性曲面脉冲转速能量图', en: 'Non-Linear Curved RPM Graph' },
      description: {
        zh: '遵循正弦弓形包络的 26 列切片光柱，随转速攀升呈现出绿→琥珀→红的经典三阶赛博能量波。',
        en: '26 sliced phosphor columns rise along a curved envelope, shifting green → amber → crimson toward redline.',
      },
    },
  ],
  physics: {
    needleStiffness: 175,
    needleDamping: 22,
    maxSpeedKmh: 260,
    maxRpm: 7000,
    redlineRpm: 6000,
    idleRpm: 750,
    gearRatios: [48, 86, 128, 168, 206, 238, 260],
    engineType: 'v8',
  },
  supportsCenterStage: true,
};
