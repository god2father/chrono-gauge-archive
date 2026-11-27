import type { GaugeMeta } from '../types';

export const lexusLfaMeta: GaugeMeta = {
  id: 'lexus-lfa',
  archiveNo: '09',
  hall: 'hall-2',
  decade: '2010s',
  yearLabel: '2010–2012',
  origin: {
    zh: '日本 · 丰田市（元町工厂）',
    en: 'Motomachi, Toyota City, Japan',
  },
  name: {
    zh: '雷克萨斯 LFA 机械滑环',
    en: 'Lexus LFA Moving Ring',
  },
  subtitle: {
    zh: '为追上 9000 转 V10 而生的可移动 CNC 金属环',
    en: 'Motorized CNC Aluminum Ring for a 9,000 RPM V10',
  },
  representativeModel: {
    zh: '2010–2012 Lexus LFA (1LR-GUE V10)',
    en: '2010–2012 Lexus LFA (1LR-GUE V10)',
  },
  designSchool: {
    zh: '日式精密机电耦合与超高速数字剧场',
    en: 'Japanese Mechatronic Precision & High-Rev Digital Theater',
  },
  tagline: {
    zh: '传统机械指针追不上 0.6 秒拉爆 9000 转的 V10，于是工程师造出了会滑动的 CNC 金属环。',
    en: 'When no analog needle could match a 0.6-second V10 rev climb, engineers built a motorized sliding bezel.',
  },
  accentColor: '#38BDF8',
  ambientGlow: 'rgba(56, 189, 248, 0.22)',
  craftKeywords: [
    { zh: 'CNC 电动滑环', en: 'Motorized CNC Ring' },
    { zh: '9000 转 V10 引擎', en: '9,000 RPM V10' },
    { zh: '熔岩红高转警示', en: 'Lava-Red Shift Halo' },
    { zh: '可展开遥测屏', en: 'Unfolding Telemetry' },
  ],
  essay: {
    zh: '汽车史上最具传奇色彩的一段工程佳话，诞生于 LFA 那台由雅马哈共同调校的 4.8 升自然吸气 V10 发动机：它的怠速至 9000 转红线攀升时间仅需惊人的 0.6 秒，任何传统步进电机驱动的机械实体指针都会因物理惯性而滞后失真。为了忠实呈现这具“天使咆哮”的瞬时转速，雷克萨斯毅然改用高速 TFT 液晶虚拟指针，却并未向纯平屏幕的廉价感妥协——工程师在液晶屏正前方架设了一枚由整块铝合金 CNC 铣削而成的实体金属圆环，并以精密伺服导轨驱动其左右平移。常规巡航时金属环居中巍然矗立；一旦需要调阅油压、胎温与赛道单圈遥测，只需轻触机关，整枚实体铝环便如高级精密仪器般丝滑向右移位，在左侧优雅展开完整遥测视界；而当 V10 嘶吼破 8500 转时，整座圆环更会绽放熔岩红与白红换挡光环，成为机电融合时代难以逾越的巅峰。',
    en: 'One of automotive engineering’s greatest legends began with the LFA’s Yamaha-tuned 4.8-liter naturally aspirated V10: revving from idle to its 9,000 RPM redline in an astonishing 0.6 seconds, it literally outpaced the physical inertia of every conventional analog tachometer needle. Forced into a high-refresh digital display to keep up, Lexus refused to surrender tactile horological presence. Instead, engineers suspended a solid CNC-machined aluminum bezel ring in front of the TFT screen on precision horizontal rails. Under normal driving, the ring commands center stage; at the touch of a switch, the physical bezel glides smoothly to the right, unveiling a comprehensive track telemetry suite of oil pressure, four-corner tire temperatures, and lap timing. Above 8,500 RPM, a molten lava-red halo and flashing white-crimson shift ring ignite around the dial—the definitive fusion of physical metalwork and digital speed.',
  },
  highlights: [
    {
      zh: '一键触发 CNC 金属圆环沿上下精密导轨丝滑向右平移，左侧同步展开赛道油压、四轮脂温、G 值与单圈遥测面板。',
      en: 'One-touch motorized CNC aluminum ring glides smoothly along precision rails to unveil live oil, tire, G-force, and lap telemetry.',
    },
    {
      zh: '专为 10,000 转刻度与 9,000 转红线 V10 打造的高速动态光弧，随转速自冰蓝、炽琥珀无缝跃迁至熔岩红。',
      en: 'Ultra-responsive 10,000 RPM digital arc transitions seamlessly from ice cyan through amber to lava red at the 9,000 RPM V10 redline.',
    },
    {
      zh: '突破高转红线时表环外围涌现熔岩红氛围光晕，中央金属孔径内圈同步触发白/红高频换挡警示环。',
      en: 'High-rev molten crimson aura radiates behind the moving bezel while an inner white-and-red shift ring alerts at 9,000 RPM.',
    },
  ],
  hotspots: [
    {
      id: 'lfa-cnc-ring',
      x: 0.5,
      y: 0.17,
      title: { zh: 'CNC 铣削滑环与上下导轨', en: 'CNC Sliding Ring & Guide Rails' },
      description: {
        zh: '实体铝合金 CNC 加工表环通过上下精密滑轨伺服移动，兼顾数字屏幕的高刷新率与真实金属立体景深。',
        en: 'Solid CNC-milled aluminum bezel rides on machined upper and lower rails, uniting digital responsiveness with real metallic depth.',
      },
    },
    {
      id: 'lfa-redline-arc',
      x: 0.66,
      y: 0.42,
      title: { zh: '9000 转 V10 熔岩红区', en: '9,000 RPM V10 Lava Redline' },
      description: {
        zh: '突破 8500 转时仪表背景与外环泛起熔岩红光晕，超过 9000 转触发 LFA 标志性白红闪烁换挡警示。',
        en: 'Past 8,500 RPM the dial blooms lava red, escalating to the LFA’s iconic flashing white-to-crimson shift alert at 9,000 RPM.',
      },
    },
    {
      id: 'lfa-center-aperture',
      x: 0.5,
      y: 0.53,
      title: { zh: '中置金属孔径档位与车速窗', en: 'Central Gear & Speed Aperture' },
      description: {
        zh: '将超大档位与等宽数字车速收束于圆环视觉核心，令驾驶者在 0.6 秒极限拉转中实现零视线转移。',
        en: 'Oversized gear readout and crisp tabular digital speed sit dead-center for zero eye travel during rapid V10 acceleration.',
      },
    },
  ],
  physics: {
    needleStiffness: 260,
    needleDamping: 23,
    maxSpeedKmh: 340,
    maxRpm: 10000,
    redlineRpm: 9000,
    idleRpm: 950,
    gearRatios: [68, 112, 158, 206, 256, 304, 340],
    engineType: 'v10',
  },
  specialControl: {
    id: 'lfa-slide',
    label: { zh: '向右滑动 CNC 金属环', en: 'Slide CNC Ring Right' },
    activeLabel: { zh: 'CNC 金属环归位居中', en: 'Center CNC Ring' },
    description: {
      zh: '驱动可移动 CNC 铝合金圆环沿精密导轨平滑右移，展开左侧赛道遥测信息屏。',
      en: 'Motorize the CNC aluminum bezel smoothly along its guide rails to reveal the left track telemetry display.',
    },
    type: 'toggle',
    defaultActive: false,
  },
  supportsCenterStage: true,
};
