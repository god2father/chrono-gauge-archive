import type { GaugeMeta } from '../types';

export const singerHeritageMeta: GaugeMeta = {
  id: 'singer-heritage',
  archiveNo: '01',
  hall: 'hall-1',
  decade: '1960s',
  yearLabel: '1964 — 2019',
  origin: {
    zh: '德国 / 美国加州（复刻定制）',
    en: 'Stuttgart, Germany / California restomod tradition',
  },
  name: {
    zh: '黑盘绿字 · 复刻五连炮筒',
    en: 'Singer Heritage · Black Dial, Green Numerals',
  },
  subtitle: {
    zh: '1960s 原型语汇，2010s 定制工艺重释',
    en: 'A 1960s vocabulary, re-cut by 2010s bespoke craft',
  },
  representativeModel: {
    zh: '1960s 风冷 911 / 2010s 定制复刻 911',
    en: '1960s air-cooled 911 / 2010s bespoke restomod 911',
  },
  designSchool: {
    zh: '德系功能主义 × 手作老钱美学',
    en: 'German Functionalism × Hand-built Old-Money Craft',
  },
  tagline: {
    zh: '夜里，它是一盏老钱绿的怀表；白天，它是一块纯粹的黑盘手表。',
    en: 'By night a pocket watch of old-money green; by day a purist black-dial wristwatch.',
  },
  accentColor: '#7ee2a0',
  ambientGlow: 'rgba(74, 222, 128, 0.14)',
  craftKeywords: [
    { zh: '哑光黑盘', en: 'Matte Black Dial' },
    { zh: '深荧光绿数字', en: 'Deep Fluorescent Green' },
    { zh: '抛光镍合金圈', en: 'Polished Nickel Rim' },
    { zh: '极细橙红针', en: 'Hairline Vermilion Hand' },
    { zh: '五连炮筒', en: 'Five-Pod Binnacle' },
  ],
  essay: {
    zh: '如果说仪表盘是汽车的脸，那么这组黑盘绿字就是一张不需要表情的脸。它的原型来自上世纪六十年代风冷跑车的五连炮筒布局：中央是占据视线的大转速表，左右依次是车速、油温油压、油量与时钟，五只圆筒挤在一个低矮的遮光罩下，彼此轻轻交叠，像一排并肩而立的怀表。定制工坊在此基础上做的是减法——抹去所有多余的装饰，只保留哑光黑色表盘、刻度与数字。夜间，数字与刻度被调成极深的复古荧光绿，温润而不刺眼，像老式夜光涂料在黑暗里缓慢呼吸；白天，同样的盘面换成象牙白与浅绿的高对比刻度，一眼读数，毫不含糊。抛光镍合金的细圈把玻璃与表壳之间的缝隙收得极窄，反光如同机械腕表的外圈。最关键的是那根极细的橙红指针：它在黑底上只占几个像素的宽度，却是整个盘面唯一的暖色，像一枚精确的秒针，让读数这件事回到手表的纯粹尺度。这座展品想证明，真正的豪华不在于更多，而在于每一个细节都被反复推敲到无可再减。',
    en: 'If an instrument cluster is the face of a car, this black-and-green binnacle is a face that needs no expression. Its blueprint is the five-pod layout of early air-cooled sports cars: a dominant tachometer at the center, flanked by speed, oil, fuel and a clock, five cylinders tucked under one low brow and overlapping like watches worn shoulder to shoulder. The bespoke workshop that revived it practiced subtraction. Every superfluous flourish was removed, leaving only a matte black dial, a scale and numerals. At night the figures glow a deep, vintage fluorescent green, warm rather than harsh, like old lume breathing slowly in the dark. By day the same face reads in ivory and pale green, high in contrast and instantly legible. A hairline ring of polished nickel closes the gap between glass and housing, catching light the way a wristwatch case does. Above all there is the needle, a hair of vermilion that occupies only a few pixels of width yet is the sole warm note on the dial, as precise as a seconds hand. It returns the act of reading to the purity of a watch. The lesson of this exhibit is quiet: true luxury is not more, but less, refined until nothing else can be removed.',
  },
  highlights: [
    {
      zh: '夜间深荧光绿：数字与刻度采用低饱和老钱绿，辉光克制，如旧式夜光涂料。',
      en: 'Night-time deep fluorescent green: low-saturation old-money lume with restrained bloom.',
    },
    {
      zh: '五连炮筒交叠：转速居中，车速、油温、油量与时钟低调叠靠，共享一道遮光罩。',
      en: 'Overlapping five-pod binnacle: tachometer at the center, speed, oil, fuel and clock tucked under a single brow.',
    },
    {
      zh: '极细橙红针与抛光镍圈：唯一暖色的发丝指针配上镜面镍圈，还原腕表级读数精度。',
      en: 'Hairline vermilion needle with polished nickel rims: the only warm accent, delivering watch-grade readability.',
    },
  ],
  hotspots: [
    {
      id: 'green-numerals',
      x: 0.5,
      y: 0.3,
      title: { zh: '深荧光绿数字', en: 'Deep Green Numerals' },
      description: {
        zh: '夜间辉光被压在极低的亮度，只让数字边缘微微发散；白天则切换为象牙与浅绿的高反差印刷。',
        en: 'At night the bloom is held very low so only the numeral edges softly diffuse; by day the print flips to ivory and pale green for contrast.',
      },
    },
    {
      id: 'nickel-rim',
      x: 0.235,
      y: 0.31,
      title: { zh: '抛光镍合金细圈', en: 'Polished Nickel Rim' },
      description: {
        zh: '极窄的镍合金圈带有四颗一字微型螺丝，是整座展品最接近“腕表外壳”的细节。',
        en: 'A very narrow nickel rim carries four slotted micro-screws, the detail closest to a wristwatch case.',
      },
    },
    {
      id: 'hairline-needle',
      x: 0.5,
      y: 0.64,
      title: { zh: '发丝橙红针与档位窗', en: 'Hairline Needle & Gear Window' },
      description: {
        zh: '细如发丝的橙红指针从镜面盖帽出发，下方嵌入式小窗以等宽字体报出当前档位。',
        en: 'A hair-thin vermilion needle springs from a mirror-polished cap; a recessed window below reports the engaged gear in monospace.',
      },
    },
  ],
  physics: {
    needleStiffness: 130,
    needleDamping: 17,
    maxSpeedKmh: 260,
    maxRpm: 8000,
    redlineRpm: 7000,
    idleRpm: 900,
    gearRatios: [47, 78, 112, 148, 187, 226, 260],
    engineType: 'flat6',
  },
  supportsCenterStage: true,
};
