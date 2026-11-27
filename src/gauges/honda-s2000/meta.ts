import type { GaugeMeta } from '../types';

export const hondaS2000Meta: GaugeMeta = {
  id: 'honda-s2000',
  archiveNo: '10',
  hall: 'hall-2',
  decade: '1990s',
  yearLabel: '1999–2003',
  origin: {
    zh: '日本 · 栃木县',
    en: 'Tochigi, Japan',
  },
  name: {
    zh: '本田 S2000 F1 弧形光带',
    en: 'Honda S2000 F1 Arc',
  },
  subtitle: {
    zh: '1999 AP1 源自 F1 赛车的 9000 转数字光弧',
    en: '1999 AP1 F1-Inspired 9,000 RPM Digital Sweep',
  },
  representativeModel: {
    zh: '1999 Honda S2000 AP1 (F20C 9000 RPM)',
    en: '1999 Honda S2000 AP1 (F20C 9,000 RPM)',
  },
  designSchool: {
    zh: '90 年代 F1 极简功能主义与纯粹数字机械感',
    en: '1990s Formula 1 Functionalism & Pure Digital Instrumentation',
  },
  tagline: {
    zh: '彻底抛弃机械指针，以 57 格渐高琥珀橙红 F1 弧形光带追逐 F20C 的 9000 转巅峰。',
    en: 'Abandoning analog needles for a 57-segment rising amber-crimson F1 rev ribbon chasing 9,000 RPM.',
  },
  accentColor: '#FF5E1A',
  ambientGlow: 'rgba(255, 94, 26, 0.24)',
  craftKeywords: [
    { zh: 'F1 阶梯弧形光带', en: 'Stepped F1 Rev Arc' },
    { zh: '9000 转红线爆闪', en: '9,000 RPM Redline' },
    { zh: '6000 转 VTEC 指示', en: 'VTEC 6k Crossover' },
    { zh: '7 段琥珀大车速', en: '7-Segment Amber Speed' },
  ],
  essay: {
    zh: '1999 年，为纪念本田建厂五十周年而诞生的 S2000 AP1，将当时 F1 赛场上的纯粹驾驶理念毫无妥协地装进了双座敞篷车座舱。面对那台升功率高达 125 匹、直冲 9000 转红线的 F20C 自然吸气四缸名机，本田工程师没有沿用传统双圆机械表，而是致敬 90 年代 F1 赛车方向盘，打造出汽车史上最具辨识度的宽幅液晶黑匣仪表。整块深邃偏光黑底窗体中没有任何多余装饰：顶部是一条由左下急剧攀升、随后横向扫掠的 9000 转阶梯弧形分段光带，每一格独立发光块随转速递进由温润琥珀橙燃至炽烈赤红；正下方则是占据视觉核心的超大 7 段数码车速读数与右侧分段柱状水温油量条。当转速越过 6000 转、VTEC 高角度凸轮介入瞬间，低调的指示灯点亮，紧接着光带一路狂飙至 9000 转红区高频闪烁——这种克制到极致却又狂热无比的赛用美学，至今仍被全球车迷奉为数字仪表的永恒丰碑。',
    en: 'Born in 1999 to celebrate Honda’s fiftieth anniversary, the AP1 S2000 translated 1990s Formula 1 cockpit purity directly into a roadster dashboard. Paired with the legendary F20C naturally aspirated inline-four screaming to an astonishing 9,000 RPM, engineers rejected traditional round analog dials for a stark, matte-framed liquid-crystal black box. Stripped of all visual ornament, its crown jewel is a dramatic rising-to-horizontal stepped arc of 57 discrete amber-to-crimson segments that physically grow taller as revs climb—making engine momentum unmistakable in a single peripheral glance. Directly beneath the sweeping arc sits a commanding oversized 7-segment amber digital speedometer, flanked by stepped coolant and fuel bar graphs and a discreet VTEC indicator that illuminates cleanly past the 6,000 RPM cam-lobe crossover. Decades later, the AP1 cluster remains the gold standard for purposeful digital sports-car instrumentation.',
  },
  highlights: [
    {
      zh: '57 格独立阶梯弧形分段转速光带：自左下陡升转入顶部平扫，柱高随转速渐进加长，0–6000 转温润琥珀、6000–8000 转炽橙、8000–9000 转鲜红并触发红线高频闪烁。',
      en: '57 discrete rising-height F1 arc segments transition from warm amber through VTEC orange to strobing scarlet at the 9,000 RPM redline.',
    },
    {
      zh: '弧带正下方采用高辨识度 7 段斜面数码大号车速显示，还原经典偏光黑匣液晶的未点亮暗影段与暖橙辉光。',
      en: 'Oversized beveled 7-segment digital speedometer beneath the arc reproduces authentic polarized LCD ghost bars and amber bloom.',
    },
    {
      zh: '经典 VTEC 指示灯在跨越 6000 转凸轮切换点时精准点亮，搭配右侧分段柱状水温、油量与独立档位窗。',
      en: 'Discreet VTEC crossover indicator lights precisely above 6,000 RPM alongside stepped LCD fuel/coolant bars and a crisp gear window.',
    },
  ],
  hotspots: [
    {
      id: 's2000-f1-arc',
      x: 0.52,
      y: 0.27,
      title: { zh: '9000 转 F1 阶梯弧形光带', en: '9,000 RPM F1 Stepped Rev Arc' },
      description: {
        zh: '灵感源自 90 年代 F1 赛车的渐高分段式转速光带，清晰划分 6000 转 VTEC 区间与 9000 转红区高频警示。',
        en: 'Formula 1-inspired segmented ribbon whose bars grow taller with engine speed, peaking in a flashing 9,000 RPM redline zone.',
      },
    },
    {
      id: 's2000-speed-digits',
      x: 0.44,
      y: 0.59,
      title: { zh: '超大 7 段琥珀数码车速', en: 'Oversized 7-Segment Speedometer' },
      description: {
        zh: '居于视觉重心的大型斜体 7 段琥珀橙数字，配合深邃黑匣底板在烈日敞篷与暗夜赛道均具备极速判读能力。',
        en: 'Commanding slanted 7-segment amber numerals recessed in a matte polarized housing for instant legibility top-down or at night.',
      },
    },
    {
      id: 's2000-vtec-aux',
      x: 0.77,
      y: 0.58,
      title: { zh: 'VTEC 触发灯与分段副表', en: 'VTEC Lamp & Segmented Aux Bars' },
      description: {
        zh: '转速突破 6000 转时点亮高转 VTEC 指示，右侧以等距发光格直观呈现实时档位、水温与燃油余量。',
        en: 'Illuminates cleanly past the 6,000 RPM VTEC crossover, flanked by discrete LCD bar graphs for coolant temperature and fuel.',
      },
    },
  ],
  physics: {
    needleStiffness: 252,
    needleDamping: 22,
    maxSpeedKmh: 260,
    maxRpm: 9500,
    redlineRpm: 9000,
    idleRpm: 950,
    gearRatios: [56, 94, 134, 176, 218, 260],
    engineType: 'i4-highrev',
  },
  supportsCenterStage: true,
};
