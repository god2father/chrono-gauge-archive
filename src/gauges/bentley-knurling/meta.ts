import type { GaugeMeta } from '../types';

export const meta: GaugeMeta = {
  id: 'bentley-knurling',
  archiveNo: '13',
  hall: 'hall-3',
  decade: '2010s',
  yearLabel: '2010s–2020s',
  origin: {
    zh: '英国 · 克鲁',
    en: 'Crewe, United Kingdom',
  },
  name: {
    zh: '宾利 · 钻石滚花',
    en: 'Bentley Diamond Knurling',
  },
  subtitle: {
    zh: '120 齿金属滚花外圈与英伦赛车绿玑镂双环',
    en: '120-Tooth Diamond-Knurled Bezels & British Racing Green Guilloché',
  },
  representativeModel: {
    zh: 'Continental GT / Flying Spur',
    en: 'Continental GT & Flying Spur',
  },
  designSchool: {
    zh: '英伦超豪华 GT · 精密金属机加工',
    en: 'British Grand Touring · Precision Metalwork',
  },
  tagline: {
    zh: '将触手可及的机械压花工艺搬进仪表盘，每一枚微齿都在光影里闪烁克鲁工坊的手工温度。',
    en: 'Bringing tactile jewelry-grade metalwork into the binnacle, where 120 machined facets catch light across emerald guilloché.',
  },
  accentColor: '#34D399',
  ambientGlow: 'rgba(16, 185, 129, 0.14)',
  craftKeywords: [
    { zh: '120 齿钻石滚花', en: '120-Tooth Knurling' },
    { zh: '深绿玑镂纹', en: 'Emerald Guilloché' },
    { zh: '红尖银铬针', en: 'Crimson-Tipped Chrome' },
    { zh: '内嵌古典副表', en: 'Nested Chrono Sub-Dials' },
  ],
  essay: {
    zh: '在液晶屏逐渐接管座舱的时代，克鲁工坊却用一种极具触觉张力的方式守卫着机械奢华的尊严——钻石滚花（Diamond Knurling）。宾利 Continental GT 标志性的双环仪表外圈布满 120 道精密车削的微米级棱齿，在光线掠过时呈现出高级机械腕表表冠般的金属折射层次。表盘内部则以深邃的英伦赛车绿（British Racing Green）为底，叠印同心波浪状的玑镂放射纹（Guilloché），将古典怀表雕花语言与 W12 洲际巡航跑车的力量感融为一体。镀铬抛光立体指针末端点缀一抹克制的绯红漆尖，下方左右分别内嵌燃油与冷却液古典微型副表，既满足高速长途巡航的严谨读数需求，又让驾驶者在每一次凝视间感受到源自英国传统车身制造与瑞士高级制表的双重仪式感。',
    en: 'As flat digital glass swept across modern cockpits, the artisans of Crewe defended mechanical luxury through an unmistakably tactile signature: diamond knurling. Encircling the Continental GT’s twin chronometer dials are 120 finely machined metallic teeth that catch and scatter cabin light like the fluted crown of an heirloom timepiece. Within each ring lies a deep British Racing Green dial engraved with concentric guilloché wave patterns, merging centuries-old horological engine-turning with transcontinental grand touring authority. Faceted chrome hands finished with precision crimson-lacquered tips sweep smoothly over crisp serif-inspired indices, while recessed fuel and coolant sub-dials nest cleanly in the lower hemispheres. Even in full digital transition, this design remains a benchmark for how machined metal, subtle color depth, and traditional chronometer proportions elevate instrumentation into sculptural craft.',
  },
  highlights: [
    {
      zh: '120 齿钻石滚花金属表圈：每道明暗交替的棱齿配合内阶抛光倒角，呈现高辨识度机械压花高光。',
      en: '120-tooth diamond-knurled metallic bezels with alternating specular facets and a stepped polished inner chamfer.',
    },
    {
      zh: '英伦赛车绿玑镂纹盘面：放射太阳纹叠加 18 圈精密波浪玑镂雕花，在暗夜与日光下皆呈现深邃宝石质感。',
      en: 'Deep British Racing Green dial combining radial sunburst brushing with 18 concentric guilloché rosette rings.',
    },
    {
      zh: '红尖银铬双切面指针与内嵌副表：冷冽银铬针身配绯红漆尖，双盘下方对称嵌套油量与水温机械小副表。',
      en: 'Faceted chrome needles with lacquered crimson tips paired with symmetrically nested fuel and thermal chronometer sub-dials.',
    },
  ],
  hotspots: [
    {
      id: 'knurled-bezel',
      x: 0.255,
      y: 0.19,
      title: { zh: '120 齿钻石滚花表圈', en: '120-Tooth Diamond Knurled Bezel' },
      description: {
        zh: '致敬高级腕表表冠与克鲁手工旋钮的精密滚花齿纹，赋予表盘强烈的金属触觉与光影层次。',
        en: 'Machined knurling inspired by Swiss watch crowns and Crewe cabin switchgear, giving the bezel rich specular rhythm.',
      },
    },
    {
      id: 'guilloche-face',
      x: 0.745,
      y: 0.35,
      title: { zh: '英伦赛车绿玑镂放射盘面', en: 'British Racing Green Guilloché Face' },
      description: {
        zh: '深祖母绿放射底色之上雕刻细密玑镂波纹，搭配高对比度红线区刻度，动静皆优雅。',
        en: 'Engine-turned guilloché wave engraving over deep racing green sunburst with a crisp crimson redline arc.',
      },
    },
    {
      id: 'nested-subdial',
      x: 0.255,
      y: 0.65,
      title: { zh: '内嵌古典油量/水温小副表', en: 'Nested Fuel & Coolant Sub-Dials' },
      description: {
        zh: '复刻经典计时码表的表盘套子表盘布局，让油量与水温以纯机械小针形式优雅共处。',
        en: 'Chronograph-inspired inset sub-dials display fuel level and coolant temperature via miniature mechanical hands.',
      },
    },
  ],
  physics: {
    needleStiffness: 120,
    needleDamping: 19,
    maxSpeedKmh: 330,
    maxRpm: 7000,
    redlineRpm: 6200,
    idleRpm: 750,
    gearRatios: [58, 98, 146, 198, 248, 294, 330],
    engineType: 'v12',
  },
  supportsCenterStage: true,
};
