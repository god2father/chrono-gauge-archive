import type { GaugeMeta } from '../types';

export const meta: GaugeMeta = {
  id: 'maybach-rosegold',
  archiveNo: '14',
  hall: 'hall-3',
  decade: '2020s',
  yearLabel: '2020s',
  origin: {
    zh: '德国 · 辛德尔芬根',
    en: 'Sindelfingen, Germany',
  },
  name: {
    zh: '迈巴赫 · 玫瑰金腕表',
    en: 'Maybach Rose Gold',
  },
  subtitle: {
    zh: '曜岩黑太阳放射纹与瑞士铁路双轨玫瑰金工艺',
    en: 'Obsidian Sunburst, Swiss Railway Tracks & Silk Rose-Gold Hands',
  },
  representativeModel: {
    zh: 'S-Class Maybach (Z223)',
    en: 'S-Class Maybach (Z223)',
  },
  designSchool: {
    zh: '德系现代正装奢华 · 温润金属制表',
    en: 'German Haute Luxury · Dress-Watch Horology',
  },
  tagline: {
    zh: '以丝绸玫瑰金消解冷硬工业感，用正装腕表的柔光秩序重新定义数字时代的旗舰尊贵。',
    en: 'Softening modern digital instrumentation with brushed rose gold, railway chapter tracks, and dress-watch serenity.',
  },
  accentColor: '#E5B895',
  ambientGlow: 'rgba(229, 184, 149, 0.16)',
  craftKeywords: [
    { zh: '丝绸玫瑰金', en: 'Silk Rose Gold' },
    { zh: '瑞士铁路双轨', en: 'Railway Chapter Track' },
    { zh: '曜岩太阳纹', en: 'Obsidian Sunburst' },
    { zh: '柔光氛围环', en: 'Warm Ambient Halo' },
  ],
  essay: {
    zh: '当 2020 年代的高端汽车纷纷沉溺于高饱和赛博霓虹与夸张的碳纤维战斗界面时，梅赛德斯-迈巴赫专属「Maybach」仪表主题选择了一条截然不同的正装美学之路。设计师从日内瓦高定正装腕表汲取灵感：以深邃而带有微紫底调的曜岩黑太阳放射纹为盘面基底，外围勾勒一丝不苟的瑞士铁路双轨（Chemin de Fer）刻度环，再以拉丝玫瑰金表圈与双切面柳叶指针赋予其温润如玉的金属质感。最令人叹服的是它对“攻击性”的彻底剥离——柔和低饱和度的玫瑰金氛围光环宛如头等舱丝绒幕布后的暖光，日间则可切换为丝绸香槟米金盘面，让每一次加速与巡航都在静谧、体面与高级定制的仪式感中徐徐展开。',
    en: 'While 2020s digital cockpits raced toward aggressive neon gradients and motorsport theatrics, the bespoke Maybach instrument theme charted an entirely different path rooted in Geneva dress-watch horology. Its dials anchor on an obsidian-plum radial sunburst framed by a meticulously proportioned Swiss railway double-track chapter ring (chemin de fer). Brushed silk rose-gold bezels and faceted dauphine-style willow hands replace cold chrome with tactile warmth, while delicate low-saturation rose-gold ambient rings bathe the glass without a hint of visual harshness. In daylight mode, the cluster transforms into satin champagne-ivory enamel with espresso-bronze indices, proving that digital-era luxury feels most authoritative when it whispers rather than shouts.',
  },
  highlights: [
    {
      zh: '瑞士铁路双轨刻度环（Chemin de Fer）：内外双层玫瑰金细环精准卡位每一道刻度，重现经典正装腕表比例。',
      en: 'Swiss railway double-track chapter rings frame every tick with classical Geneva dress-watch precision.',
    },
    {
      zh: '丝绸玫瑰金拉丝双切面指针：表圈与指针同步采用玫瑰金双斜面受光设计，随指针扫掠呈现流动暖金光泽。',
      en: 'Brushed silk rose-gold bezels and twin-faceted willow needles catch light gracefully across the entire sweep.',
    },
    {
      zh: '极低攻击性温润日夜双色：暗夜呈现深邃曜岩黑与暖玫瑰柔光环，日间化作尊贵丝绸香槟金表盘。',
      en: 'Low-aggression day/night duality shifts effortlessly between deep obsidian-rose luminescence and warm satin champagne.',
    },
  ],
  hotspots: [
    {
      id: 'rose-needle',
      x: 0.29,
      y: 0.46,
      title: { zh: '丝绸玫瑰金双切面指针', en: 'Silk Rose-Gold Faceted Hand' },
      description: {
        zh: '上下双斜面分别呈现香槟亮金与古铜暗金受光面，复刻高定正装腕表柳叶指针的雕塑立体感。',
        en: 'Twin beveled facets contrast luminous champagne highlights against warm bronze shadow like bespoke watch hands.',
      },
    },
    {
      id: 'railway-track',
      x: 0.745,
      y: 0.21,
      title: { zh: '瑞士铁路双轨刻度环', en: 'Swiss Railway Double Track' },
      description: {
        zh: '精密双环轨道将细微刻度整齐收束，搭配古典衬线数字，展现零攻击性的顶级秩序美学。',
        en: 'Concentric rose-gold railway rails anchor fine graduations and classical serif numerals with calm visual discipline.',
      },
    },
    {
      id: 'ambient-halo',
      x: 0.5,
      y: 0.5,
      title: { zh: '温润玫瑰金中央饰牌', en: 'Warm Rose-Gold Telemetry Medallion' },
      description: {
        zh: '双表中央以极细玫瑰金光丝相连，悬浮展示档位、车速与巡航状态，营造头等舱般静谧氛围。',
        en: 'A delicate rose-gold bridge unites the twin dials around a floating glass medallion displaying gear and touring telemetry.',
      },
    },
  ],
  physics: {
    needleStiffness: 92,
    needleDamping: 20,
    maxSpeedKmh: 260,
    maxRpm: 7000,
    redlineRpm: 6000,
    idleRpm: 700,
    gearRatios: [48, 84, 122, 162, 198, 232, 260],
    engineType: 'v12',
  },
  supportsCenterStage: true,
};
