import type { GaugeMeta } from '../types';

/**
 * Archive No. 06 — Tourbillon Sapphire (2024 hypercar horology lineage).
 * Gallery hotspot anchors match the 1440×810 triple-pod architecture in renderer.ts:
 *   left telemetry pod (285,415) · center 450 km/h hero pod (720,405) · right tach pod (1155,415).
 */
export const bugattiTourbillonMeta: GaugeMeta = {
  id: 'bugatti-tourbillon',
  archiveNo: '06',
  hall: 'hall-1',
  decade: '2020s',
  yearLabel: '2024 – Present',
  origin: { zh: '法国 · 莫尔塞姆 / 瑞士制表工坊', en: 'Molsheim, France / Swiss Horology Atelier' },
  name: {
    zh: '布加迪陀飞轮蓝宝石三联表',
    en: 'Bugatti Tourbillon Sapphire',
  },
  subtitle: {
    zh: '固定中轴悬浮三连表 · 法国赛道蓝内环 · 600 余枚零件的瑞士机芯奇观',
    en: 'Fixed-hub floating tri-pod · French Racing Blue ring · 600-part Swiss calibre marvel',
  },
  representativeModel: {
    zh: '2024 Tourbillon 系列',
    en: '2024 Tourbillon Lineage',
  },
  designSchool: {
    zh: '瑞士高复杂制表 · 百年永恒主义',
    en: 'Swiss Grand Complication · Centenarian Timelessness',
  },
  tagline: {
    zh: '屏幕十年便会过时，而一枚蓝宝石机械机芯可以跨越一个世纪。',
    en: 'A screen dates in a decade; a sapphire mechanical calibre endures for a century.',
  },
  accentColor: '#3b82f6',
  ambientGlow: 'rgba(37, 99, 235, 0.22)',
  craftKeywords: [
    { zh: '固定中轴架构', en: 'Fixed-hub architecture' },
    { zh: '蓝宝石水晶表镜', en: 'Sapphire crystal pods' },
    { zh: '法国赛道蓝', en: 'French Racing Blue' },
    { zh: '450 km/h 大表', en: '450 km/h hero dial' },
    { zh: '镂空钛金表桥', en: 'Skeleton titanium bridges' },
  ],
  essay: {
    zh: '2024 年，当整个汽车工业把中控台铺满高刷 OLED 巨幕时，莫尔塞姆交出了一份足以载入设计史的反叛宣言：由瑞士高级制表工坊携手打造的 Tourbillon 固定中轴三连机械仪表。设计团队只提出了一个朴素却近乎苛刻的命题——“一百年后，当这台车被推上优雅竞赛的草坪，它的座舱依然不能过时。”于是，超过 600 枚钛金属、蓝宝石与红宝石零件被精密装配在仅 700 克重的镂空框架中，固定于转向柱中央：无论方向盘如何打转，三枚蓝宝石表舱始终保持绝对水平，宛如悬浮于眼前的微型天文台。中央主表以冷冽而炽热的法国赛道蓝内环勾勒出直指 450 km/h 的惊人量程，镂空表盘之下，多层精密传动齿系在光线折射间咬合运转；右侧转速舱在 9,000 转红线之前由飞旋摆轮与红宝石轴承伴舞；左侧副表则将燃油、油温与电驱功率储备浓缩为三组同轴微针。它拒绝任何廉价的像素炫技，用公差控制在 5 微米以内的机械诚实，为数字时代的超级跑车重新确立了高级制表的最高礼仪。',
    en: 'In 2024, as the automotive industry surrendered its cabins to wall-to-wall OLED slabs, Molsheim answered with one of the boldest acts of design rebellion in modern motoring: the Tourbillon fixed-hub instrument cluster, conceived in collaboration with Swiss master watchmakers. The brief was deceptively austere — a cockpit that would remain timeless on a Concours lawn a century from now. More than six hundred parts in milled titanium, sapphire crystal, and synthetic ruby are assembled into a skeletonised chassis weighing barely 700 grams and anchored to a stationary steering column. Turn the wheel lock to lock and the three sapphire pods remain perfectly level, hovering in space like a miniature observatory. The central hero dial frames an astonishing 450 km/h scale inside a French Racing Blue chapter ring, its openworked heart exposing a living train of bevelled gears beneath domed sapphire glass. To its right, a 9,000 rpm tachometer pairs a flying escapement cage with live gear telemetry; to its left, fuel, thermal, and power-output complications sweep in quiet horological symmetry. Machined to tolerances as tight as five microns, it proves that true permanence belongs not to pixels, but to metal, jewel bearings, and light.',
  },
  highlights: [
    {
      zh: '固定中轴悬浮桥架：三枚蓝宝石表舱独立固定于转向柱中轴，转向时表盘永不偏转，始终保持绝对水平视野。',
      en: 'Fixed-hub titanium bridge: three sapphire pods anchor to a stationary steering column, remaining dead-level regardless of steering lock.',
    },
    {
      zh: '450 km/h 法国赛道蓝主表：经典莫尔塞姆赛道蓝内环配穹顶蓝宝石折射，外露齿系在盘面深处随速度精密咬合。',
      en: '450 km/h French Racing Blue hero dial: an anodized racing-blue chapter ring beneath domed sapphire crystal, revealing live meshing gears below.',
    },
    {
      zh: '高复杂三舱联动：右侧 9,000 转镂空转速舱内嵌飞行摆轮，左侧汇聚燃油、冷却温度与功率储备三组微指针。',
      en: 'Tri-pod complication symmetry: a 9,000 rpm skeleton tachometer with flying balance cage balances a triple fluid-and-power horology pod.',
    },
  ],
  hotspots: [
    {
      id: 'fixed-hub-hero',
      x: 0.5,
      y: 0.36,
      title: { zh: '固定中轴 450 km/h 蓝宝石主表', en: 'Fixed-Hub 450 km/h Sapphire Dial' },
      description: {
        zh: '穹顶蓝宝石表镜与法国赛道蓝内环环绕 450 km/h 精密刻度，镂空钛金表桥清晰呈现悬浮中轴结构与内部啮合齿轮。',
        en: 'Domed sapphire glass and a French Racing Blue inner ring frame a 450 km/h scale, exposing titanium bridges and live meshing gears.',
      },
    },
    {
      id: 'complication-subpod',
      x: 0.198,
      y: 0.512,
      title: { zh: '三联机械微表副舱', en: 'Triple Complication Sub-Pod' },
      description: {
        zh: '左侧蓝宝石副舱集合功率储备（kW）、燃油余量与冷却温度三枚精密机械指针，在油门踩下瞬间同步响应。',
        en: 'The left sapphire pod integrates live power output (kW), fuel reserve, and coolant thermal needles responding instantaneously to throttle.',
      },
    },
    {
      id: 'skeleton-rpm-escapement',
      x: 0.802,
      y: 0.512,
      title: { zh: '9,000 转镂空齿系与陀飞轮摆轮', en: '9,000 RPM Gear Train & Tourbillon' },
      description: {
        zh: '右侧转速舱最高直指 9,000 转，内嵌随发动机转速实时变速咬合的钛金齿轮与红宝石飞行陀飞轮摆轮架。',
        en: 'Reaching 9,000 rpm, the right pod showcases titanium gear wheels meshing in proportion to engine speed beside a jewelled flying tourbillon.',
      },
    },
  ],
  physics: {
    needleStiffness: 210,
    needleDamping: 20,
    maxSpeedKmh: 450,
    maxRpm: 9000,
    redlineRpm: 8200,
    idleRpm: 950,
    gearRatios: [78, 138, 198, 260, 325, 390, 450],
    engineType: 'v12',
  },
  supportsCenterStage: true,
};
