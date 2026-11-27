import type { GaugeMeta } from '../types';

export const meta: GaugeMeta = {
  id: 'bmw-m-amber',
  archiveNo: '17',
  hall: 'hall-4',
  decade: '1990s',
  yearLabel: '1990s–2000s',
  origin: {
    zh: '德国 · 慕尼黑',
    en: 'Munich, Germany',
  },
  name: {
    zh: '宝马 M · 6 点钟琥珀夜光',
    en: "BMW M 6-O'Clock Amber",
  },
  subtitle: {
    zh: '605nm 护眼暗琥珀夜光与动态暖机红线 LED 刻度环',
    en: 'Low-Glare 605nm Autobahn Amber & Variable Warm-Up Redline LEDs',
  },
  representativeModel: {
    zh: 'E46 M3 / E92 M3 / E39 M5',
    en: 'E46 M3, E92 M3 & E39 M5',
  },
  designSchool: {
    zh: '德系精密人因工程 · 高速护眼光学',
    en: 'German Autobahn Ergonomics · Precision Optical Instrument',
  },
  tagline: {
    zh: '605 纳米琥珀橙夜光、6 点钟垂直归零与动态暖机红线灯带——德系自然吸气黄金年代的集体白月光。',
    en: '605nm amber-orange night optics, 6-o’clock resting needles, and variable warm-up redline LEDs—Munich’s finest hour.',
  },
  accentColor: '#FF6B00',
  ambientGlow: 'rgba(255, 107, 0, 0.16)',
  craftKeywords: [
    { zh: '6 点钟垂直归零', en: "6-O'Clock Zero Rest" },
    { zh: '605nm 琥珀夜光', en: '605nm Amber Glow' },
    { zh: '暖机渐变红线 LED', en: 'Warm-Up Redline LEDs' },
    { zh: '琥珀点阵 LCD', en: 'Amber Dot-Matrix LCD' },
  ],
  essay: {
    zh: '在无数车迷心中，E46 M3 与 E92 M3 时代的经典双圆仪表是人类工业设计最克制也最迷人的高光时刻。它背后蕴藏着严谨到近乎偏执的德国人因光学：慕尼黑工程师经长年夜间高速测试证实，波长约 605 纳米（605nm）的暖琥珀橙光对人眼视网膜暗适应（视紫红质）的破坏远低于蓝白光，能让驾驶者在 250 km/h 漆黑的无限速高速公路上连续疾驰数小时而不感刺眼疲劳。同样令人热血沸腾的还有 6 点钟近垂直向下归零的指针姿态，以及转速表外圈那排随发动机机油温度动态退让的「可变暖机红线 LED 灯组」——冷车时提醒克制，热机后一路解封至 8000 转红线。搭配日间哑光钛灰盘面、底部复古琥珀点阵 LCD 里程窗与抽象三色运动细条，它完美平衡了冷峻工程理性与澎湃机械激情。',
    en: 'For generations of enthusiasts, the twin-dial cluster of the E46 and E92 M3 represents the pinnacle of purposeful German cockpit design. Beneath its austere beauty lies rigorous optical science: Munich’s ergonomics labs established that 605-nanometer amber-orange illumination preserves human night-adapted vision far better than harsh blue or white light, minimizing glare during high-speed midnight autobahn runs. Equally iconic are the nearly vertical 6-o’clock resting needle posture and the tachometer’s variable warm-up LED ring—a progressive amber-to-crimson arc that visually guards a cold high-revving engine before unlocking the full 8,000 RPM ceiling once oil reaches operating temperature. Paired with satin titanium-grey faces by day, a retro amber dot-matrix LCD strip along the base, and a restrained geometric tri-color motorsport accent, this cluster remains an eternal benchmark of functional beauty.',
  },
  highlights: [
    {
      zh: '经典 6 点钟垂直归零姿态：左右双针自 6 点钟方向起跳顺时针横扫 260°，带来最具辨识度的德系性能姿态。',
      en: 'Iconic 6-o’clock resting posture sweeps 260° clockwise, giving both dials an unmistakable motorsport stance.',
    },
    {
      zh: '605nm 护眼琥珀夜光与日间钛灰盘面：夜间点亮经典暖橙暗夜背光，日间切换为高反差哑光钛灰性能盘面。',
      en: 'Low-glare 605nm amber-orange luminescence by night contrasts with classic satin titanium-grey M faces in daylight.',
    },
    {
      zh: '动态暖机红线 LED 环与复古点阵 LCD：6500–8000 rpm 分段 LED 随转速与水温递进亮起，底部嵌入经典琥珀点阵屏。',
      en: 'Segmented 6,500–8,000 RPM warm-up LED blocks paired with a recessed retro amber dot-matrix odometer & oil-temp LCD.',
    },
  ],
  hotspots: [
    {
      id: 'six-oclock-needle',
      x: 0.29,
      y: 0.72,
      title: { zh: '6 点钟垂直归零指针', en: "6-O'Clock Resting Needle" },
      description: {
        zh: '车速与转速表指针在静止时笔直垂落指向 6 点钟方向，白芯红橙发光针在夜间清晰如刃。',
        en: 'Both speed and rev needles hang straight down at 6 o’clock at rest, glowing crisp amber-red with luminous tips.',
      },
    },
    {
      id: 'warmup-leds',
      x: 0.79,
      y: 0.34,
      title: { zh: '动态暖机渐变红线 LED', en: 'Variable Warm-Up Redline LEDs' },
      description: {
        zh: '6500–8000 rpm 区间的琥珀与绯红分段 LED 环随水温与高转动态点亮，致敬直列六缸高转机械护航逻辑。',
        en: 'Segmented amber and crimson LED blocks across 6,500–8,000 RPM guard engine warm-up and flare near redline.',
      },
    },
    {
      id: 'amber-lcd',
      x: 0.5,
      y: 0.87,
      title: { zh: '605nm 复古琥珀点阵 LCD', en: '605nm Amber Dot-Matrix LCD' },
      description: {
        zh: '底部嵌入式单色琥珀橙点阵信息条，集中显示实时档位、油温与总里程，零杂色干扰。',
        en: 'Recessed monochrome amber dot-matrix display presenting gear, oil temperature, and odometer in pure 605nm light.',
      },
    },
  ],
  physics: {
    needleStiffness: 185,
    needleDamping: 18,
    maxSpeedKmh: 300,
    maxRpm: 8500,
    redlineRpm: 8000,
    idleRpm: 900,
    gearRatios: [56, 96, 142, 188, 232, 270, 300],
    engineType: 'i6',
  },
  supportsCenterStage: true,
};
