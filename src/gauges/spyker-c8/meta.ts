import type { GaugeMeta } from '../types';

export const spykerC8Meta: GaugeMeta = {
  id: 'spyker-c8',
  archiveNo: '03',
  hall: 'hall-1',
  decade: '2000s',
  yearLabel: '2000s · 2001–2009',
  origin: { zh: '荷兰 · 莱利斯塔德', en: 'Lelystad, The Netherlands' },
  name: { zh: '世爵 C8 · 鱼鳞纹怀表', en: 'Spyker C8 · Engine-Turned Pocket Watch' },
  subtitle: {
    zh: '航空铝鱼鳞纹底板 × 雕花宝玑指针',
    en: 'Engine-turned aluminum plate × open-moon Breguet hands',
  },
  representativeModel: { zh: 'Spyker C8 Laviolette / Aileron', en: 'Spyker C8 Laviolette / Aileron' },
  designSchool: {
    zh: '荷兰航空机械主义 · 手工制表复古派',
    en: 'Dutch Aeronautical Mechanism · Horological Revivalism',
  },
  tagline: {
    zh: '把一只航空怀表，铆进了超跑的仪表台。',
    en: 'A pocket watch from the golden age of flight, riveted into a supercar dashboard.',
  },
  accentColor: '#d6b36a',
  ambientGlow: 'rgba(214, 179, 106, 0.16)',
  craftKeywords: [
    { zh: '鱼鳞纹旋切铝板', en: 'Engine-turned aluminum' },
    { zh: '外露铆钉窗框', en: 'Exposed rivet frame' },
    { zh: '雕花宝玑指针', en: 'Open-moon Breguet hands' },
    { zh: '象牙白珐琅盘', en: 'Ivory enamel dial' },
    { zh: '铁路式分钟轨', en: 'Railway minute track' },
  ],
  essay: {
    zh: '二十一世纪初，当绝大多数跑车仪表还在竞相模仿碳纤维与赛车数据屏时，一家荷兰小厂做了一件近乎任性的事：把仪表台做成一只航空怀表。世爵 C8 的中控与仪表区域整片覆以手工旋切的“鱼鳞纹”航空铝板——那是上世纪三十年代飞机仪表板与怀表夹板共享的古老工艺，每一圈细密的同心弧线都在光线下滑动、闪烁，像水面，也像机翼的蒙皮。\n\n车速表与转速表被外露的铆钉环抱，铆钉带着一字螺丝槽，仿佛下一秒就会被工匠拧开检修。表盘本身是象牙白珐琅质感：铁路式分钟轨、深色罗马体数字，以及一枚枚镂空“月牙”的宝玑指针，蓝钢与黄铜的色差只用于传达读数，没有任何多余的装饰。读数窗内的机械滚筒数字则像怀表的日历窗，谦逊地告诉你此刻的速度与档位。\n\n这件展品想要说明的并不是复古本身，而是“可信的手工感”：在一个所有仪表都试图变得更快、更亮、更数字的年代，世爵选择让驾驶者每次点火都先看见金属的纹理，再看见时间与转速。夜间，象牙盘转为深邃的午夜珐琅，指针与刻度泛出温润的夜光，航空座舱般的静谧感随之落下。',
    en: 'In the early 2000s, while most supercar clusters raced to imitate carbon fiber and motorsport data screens, a small Dutch manufacturer did something almost willful: it turned the dashboard into an aviation pocket watch. The Spyker C8 covers its instrument fascia in hand-turned, engine-turned aluminum — the same craft that once decorated 1930s aircraft panels and watch movement plates. Every fine concentric arc slides and glints under changing light, like water, like the skin of a wing.\n\nThe speedometer and tachometer are cradled by exposed rivets, each with a slotted head, as if a mechanic might unscrew them for service at any moment. The dials themselves recall ivory enamel: a railway minute track, dark serif numerals, and open-moon Breguet hands whose blued-steel and brass tones exist only to convey the reading, never to decorate. A mechanical drum window, like a watch date aperture, modestly reports speed and gear.\n\nWhat this exhibit argues for is not nostalgia but credible handwork. In an era when every instrument tried to be faster, brighter and more digital, Spyker asked the driver to meet metal texture first, and only then time and revs. After dark the ivory face turns into deep midnight enamel, the hands and markers breathe a warm luminous glow, and the cabin takes on the hush of a vintage cockpit.',
  },
  highlights: [
    {
      zh: '全屏手工旋切鱼鳞纹：每枚圆弧与相邻圆弧交叠，产生随视角流动的金属光泽。',
      en: 'Full-fascia engine turning: overlapping circular arcs create a moving metallic sheen that shifts with the viewing angle.',
    },
    {
      zh: '外露一字槽铆钉窗框：把航空机械的“可维修”哲学直接做成装饰。',
      en: 'Slotted exposed rivets: aviation’s serviceable-by-design philosophy turned into decoration.',
    },
    {
      zh: '雕花宝玑指针：蓝钢杆身配镂空月牙环，夜间转为暖金夜光。',
      en: 'Open-moon Breguet hands: blued-steel shafts with hollow moon rings, turning warm gold lume at night.',
    },
  ],
  hotspots: [
    {
      id: 'engine-turned-plate',
      x: 0.5,
      y: 0.115,
      title: { zh: '鱼鳞纹航空铝底板', en: 'Engine-Turned Aluminum Plate' },
      description: {
        zh: '整块底板以同心旋切弧线铺满，是航空仪表板与怀表夹板的共同祖先工艺。',
        en: 'Overlapping concentric arcs cover the whole plate — a craft shared by aircraft panels and watch movement plates.',
      },
    },
    {
      id: 'breguet-hand',
      x: 0.257,
      y: 0.5,
      title: { zh: '雕花宝玑指针', en: 'Open-Moon Breguet Hand' },
      description: {
        zh: '镂空月牙环让指针尖端不遮挡刻度，是十八世纪沿用至今的可读性设计。',
        en: 'The hollow moon ring keeps the tip from hiding the scale — an 18th-century legibility trick still in use.',
      },
    },
    {
      id: 'rivet-bezel',
      x: 0.883,
      y: 0.252,
      title: { zh: '铆钉表圈', en: 'Riveted Bezel' },
      description: {
        zh: '四枚带一字槽的铆钉固定抛光表圈，像是下一秒就能被工匠拆开保养。',
        en: 'Four slotted rivets pin the polished bezel, as though a craftsman could open it for service at any moment.',
      },
    },
  ],
  physics: {
    needleStiffness: 92,
    needleDamping: 15,
    maxSpeedKmh: 320,
    maxRpm: 8000,
    redlineRpm: 6800,
    idleRpm: 900,
    engineType: 'v8',
  },
  supportsCenterStage: true,
};
