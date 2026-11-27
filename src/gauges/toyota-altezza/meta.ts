import type { GaugeMeta } from '../types';

export const toyotaAltezzaMeta: GaugeMeta = {
  id: 'toyota-altezza',
  archiveNo: '04',
  hall: 'hall-1',
  decade: '1990s',
  yearLabel: '1998',
  origin: { zh: '日本 · 爱知', en: 'Aichi, Japan' },
  name: { zh: '丰田 Altezza · 计时码表', en: 'Toyota Altezza · Chronograph' },
  subtitle: {
    zh: '迪通拿式“表盘套子表盘”精密计时结构',
    en: 'Daytona-style dial-within-a-dial chronograph architecture',
  },
  representativeModel: { zh: 'Toyota Altezza RS200 / Lexus IS300', en: 'Toyota Altezza RS200 / Lexus IS300' },
  designSchool: {
    zh: '日本精密制表主义 · 九十年代 JDM',
    en: 'Japanese Precision Horology · 1990s JDM',
  },
  tagline: {
    zh: '1998 年，一只日本腕表悄悄装进了运动轿车的仪表台。',
    en: 'In 1998, a Japanese wristwatch quietly moved into the dashboard of a sport sedan.',
  },
  accentColor: '#fb923c',
  ambientGlow: 'rgba(251, 146, 60, 0.15)',
  craftKeywords: [
    { zh: '表盘套子表盘', en: 'Dial-within-a-dial' },
    { zh: '三眼计时副盘', en: 'Tri-compax sub-dials' },
    { zh: '熊猫白盘 / 夜间黑盘', en: 'Panda white / night black' },
    { zh: '计时码表圈', en: 'Tachymeter-style ring' },
    { zh: '橙色秒针', en: 'Orange chrono hand' },
  ],
  essay: {
    zh: '1998 年，丰田 Altezza 以一块“腕表”回答了运动轿车仪表该有的样子。它的车速表与转速表不再是单纯的刻度盘，而是借鉴了计时码表最经典的“表盘套子表盘”结构：在一块大圆盘之内，嵌入几只金属包边的小圆盘，分别负责油量、水温、电压与瞬时油耗。\n\n这套语言来自瑞士赛车腕表的“三眼”布局。白天，它以银白“熊猫盘”示人：浅色底盘配深色副盘，刻度锐利、对比清晰；夜晚，整张表盘反转为黑底，白色刻度与橙色指针点亮，像一块被调暗灯光的潜水计时表。副盘的指针会随遥测数据实时微动——油箱慢慢见底，水温缓缓爬升，起步瞬间电压轻轻一抖，这些细小动作使仪表仿佛拥有呼吸。\n\n更重要的是它的克制：没有炫耀式的碳纤维，也没有夸张的红色警示，只有一圈细腻的码表刻度环、一根橙色主针和一个小小的数字窗。九十年代的日本工业设计把“可信赖”做成了美学，让每一次扫表都像上弦一次机芯。这件展品是 JDM 黄金年代最诚实的一面：不炫技，却处处是精密。',
    en: 'In 1998 the Toyota Altezza answered a simple question — what should a sport sedan’s instruments feel like? — with a wristwatch. Its speedometer and tachometer are no longer plain scales. They borrow the classic chronograph architecture of the dial within a dial: inside one large disc sit several small metal-rimmed discs, reporting fuel, coolant temperature, battery voltage and instantaneous fuel consumption.\n\nThe grammar comes from Swiss racing chronographs and their tri-compax layout. By day the cluster appears as a silver-white panda dial: pale ground, dark sub-dials, crisp ticks and unmistakable contrast. At night the face inverts to black, white markers and an orange hand glow like a dive chronograph with the lights turned down. The sub-dial hands move live with telemetry — the fuel hand slowly sinks, coolant creeps upward, voltage flickers at crank — tiny motions that make the instrument seem to breathe.\n\nWhat matters most is restraint. No theatrical carbon fiber, no shouting red warnings, only a fine tachymeter-style ring, one orange sweep hand and a small digital window. Nineties Japanese industrial design turned dependability into an aesthetic, so that every ignition sweep feels like winding a movement. It is the most honest face of the JDM golden age: never showy, precise everywhere.',
  },
  highlights: [
    {
      zh: '三眼计时副盘：油量、水温、电压嵌入车速表盘内，指针随遥测实时微动。',
      en: 'Tri-compax sub-dials: fuel, coolant and voltage nested inside the speedometer, hands moving live with telemetry.',
    },
    {
      zh: '熊猫白盘 / 夜间黑盘：昼夜两套反转配色，保证每个读数都清晰。',
      en: 'Panda white by day, black by night: an inverted palette that keeps every reading crisp.',
    },
    {
      zh: '码表刻度外环 + 橙色主针：把计时码表的秒轨与秒针语言移植进座舱。',
      en: 'Tachymeter-style outer ring with an orange sweep hand: the chronograph’s track-and-hand vocabulary moved into the cabin.',
    },
  ],
  hotspots: [
    {
      id: 'tri-compax-subdials',
      x: 0.257,
      y: 0.4,
      title: { zh: '三眼计时副盘', en: 'Tri-Compax Sub-Dials' },
      description: {
        zh: '油量、水温、电压三只小圆盘嵌入主盘，指针随遥测数据实时微动。',
        en: 'Fuel, temperature and voltage mini-dials nested in the main dial; their hands twitch live with telemetry.',
      },
    },
    {
      id: 'l100-chrono',
      x: 0.742,
      y: 0.4,
      title: { zh: '瞬时油耗计时副盘', en: 'Instant L/100 km Sub-Dial' },
      description: {
        zh: '转速盘上方的小副盘实时反映瞬时油耗，油门越深指针越高。',
        en: 'The small dial above the tachometer reports instantaneous consumption; deeper throttle sends it higher.',
      },
    },
    {
      id: 'digital-window',
      x: 0.742,
      y: 0.615,
      title: { zh: '数字车速/档位窗', en: 'Digital Speed / Gear Window' },
      description: {
        zh: '金属包边的数字窗以液晶质感显示当前车速与档位，对应腕表的日期窗。',
        en: 'A metal-framed LCD window shows speed and gear — the cluster’s answer to a watch date aperture.',
      },
    },
  ],
  physics: {
    needleStiffness: 168,
    needleDamping: 18,
    maxSpeedKmh: 260,
    maxRpm: 8000,
    redlineRpm: 6800,
    idleRpm: 800,
    engineType: 'i6',
  },
  supportsCenterStage: true,
};
