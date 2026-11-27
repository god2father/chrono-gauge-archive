import type { GaugeMeta } from '../types';

export const meta: GaugeMeta = {
  id: 'aston-martin',
  archiveNo: '15',
  hall: 'hall-3',
  decade: '2000s',
  yearLabel: '2000s–2010s',
  origin: {
    zh: '英国 · 盖顿',
    en: 'Gaydon, United Kingdom',
  },
  name: {
    zh: '阿斯顿·马丁 · 反向对称',
    en: 'Aston Martin Counter-Sweep',
  },
  subtitle: {
    zh: '左顺右逆对称夹击扫针与拉丝冷铝制表',
    en: 'Counter-Rotating Symmetrical Sweep & Brushed Aluminum Craft',
  },
  representativeModel: {
    zh: 'DB9 / V8 Vantage / DBS',
    en: 'DB9, V8 Vantage & DBS',
  },
  designSchool: {
    zh: '英伦雕塑 GT · 镜像对称机械美学',
    en: 'British Sculptural GT · Mirrored Mechanical Choreography',
  },
  tagline: {
    zh: '地板油瞬间，左针顺时针、右针逆时针如猎鹰展翅向中央同步扬起——仪表界最浪漫的镜像合奏。',
    en: 'Under full throttle, left climbs clockwise while right sweeps counter-clockwise—two silver needles rising together like wings.',
  },
  accentColor: '#94D2BD',
  ambientGlow: 'rgba(148, 210, 189, 0.14)',
  craftKeywords: [
    { zh: '左顺右逆扫针', en: 'Counter-Sweep Needles' },
    { zh: '镜像对称构图', en: 'Mirrored Choreography' },
    { zh: '拉丝冷铝盘面', en: 'Brushed Aluminum Face' },
    { zh: '蓝宝石折射光', en: 'Sapphire Crystal Sheen' },
  ],
  essay: {
    zh: '在汽车设计界，阿斯顿·马丁 VH 平台时代（DB9、Vantage 与 DBS）留下的最迷人机械遗产，莫过于这块令无数车迷一眼沦陷的「左顺右逆」反向对称仪表盘。传统双圆表习惯让左右两针同时顺时针旋转，而盖顿设计师大胆将右侧转速表的刻度改为从右下角起跳、逆时针向上扫掠。于是当 V12 引擎轰鸣加速时，左侧车速针顺时针右倾、右侧转速针逆时针左扬，两根细长的微蓝银铬指针宛如一对同步振翅的金属翼刃，向仪表正中上方优雅夹击汇聚。配合 CNC 精密切削的冷银拉丝铝盘面、冰白蓝宝石背光与同心微倒角金属圈，它在毫无浮夸装饰的前提下，把单纯的物理读数升华为一场关于力量、对称与克制的英伦机械芭蕾。',
    en: 'Among the most poetic mechanical signatures of the VH-architecture era—spanning the DB9, V8 Vantage, and DBS—is Aston Martin’s counter-rotating instrument choreography. Rather than sweeping both needles clockwise like nearly every rival, Gaydon’s designers reversed the right-hand tachometer so its scale climbs counter-clockwise from bottom-right toward upper-left. Press the throttle hard and the spectacle unfolds immediately: the left speedometer needle arcs clockwise while the right tachometer surges counter-clockwise, both slender ice-silver hands lifting symmetrically toward the upper centerline like swept wings. Set against machined brushed-aluminum faces, micro-chamfered metallic rings, and cool sapphire-tinted luminescence, the layout transforms routine speed and rev feedback into an unforgettable duet of British grand-touring poise and sculptural balance.',
  },
  highlights: [
    {
      zh: '标志性左顺右逆对称扫针：左车速表 135°→405° 顺时针，右转速表 45°→-225° 逆时针，加速时同步向中央展翅。',
      en: 'Iconic mirrored sweep: left speedometer arcs clockwise (135°→405°) while right tachometer climbs counter-clockwise (45°→-225°).',
    },
    {
      zh: '拉丝航空铝与冰灰金属盘面：日间展现冷冽细腻的拉丝阳极氧化铝质感，夜间透出幽蓝冷银的克制自发光。',
      en: 'Brushed anodized aluminum dial faces gleam cool silver in daylight and transition to ice-white sapphire glow by night.',
    },
    {
      zh: '对称光弧与蓝宝石镜面高光：两表外缘随针同步亮起镜像能量微弧，覆以柔和的穹顶蓝宝石玻璃折射层。',
      en: 'Mirrored luminous rim arcs track both needles symmetrically beneath domed sapphire crystal reflections.',
    },
  ],
  hotspots: [
    {
      id: 'ccw-tach',
      x: 0.745,
      y: 0.36,
      title: { zh: '逆时针反向转速表 (CCW ↺)', en: 'Counter-Clockwise Tachometer (CCW ↺)' },
      description: {
        zh: '刻度自右下角 0 起跳逆时针攀升至 8000 转红线，与左侧车速表形成完美的镜像力学平衡。',
        en: 'Scales climb counter-clockwise from 0 at 4:30 up to the 7,000+ RPM redline, mirroring the speedometer’s trajectory.',
      },
    },
    {
      id: 'symmetry-bridge',
      x: 0.5,
      y: 0.35,
      title: { zh: '中央展翅镜像轴线', en: 'Synchronized Wing-Sweep Axis' },
      description: {
        zh: '按住油门即可直观体验双针向中央上方同步夹击扬起的标志性动态构图。',
        en: 'Hold throttle to watch both needles rise symmetrically toward the upper centerline in mirrored unison.',
      },
    },
    {
      id: 'brushed-aluminum',
      x: 0.255,
      y: 0.56,
      title: { zh: '拉丝冷铝盘面与蓝宝石高光', en: 'Machined Aluminum & Sapphire Glass' },
      description: {
        zh: '细腻金属拉丝底纹配蓝宝石防眩光镜面折射，完美诠释英伦手工 GT 的冷峻优雅。',
        en: 'Fine brushed aluminum grain under subtle sapphire crystal glare captures classic Gaydon grand-touring craft.',
      },
    },
  ],
  physics: {
    needleStiffness: 155,
    needleDamping: 18,
    maxSpeedKmh: 320,
    maxRpm: 8000,
    redlineRpm: 7000,
    idleRpm: 800,
    gearRatios: [56, 96, 144, 194, 242, 286, 320],
    engineType: 'v12',
  },
  supportsCenterStage: true,
};
