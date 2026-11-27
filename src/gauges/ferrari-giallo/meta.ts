import type { GaugeMeta } from '../types';

export const ferrariGialloMeta: GaugeMeta = {
  id: 'ferrari-giallo',
  archiveNo: '08',
  hall: 'hall-2',
  decade: '2000s',
  yearLabel: '2004–2015',
  origin: {
    zh: '意大利 · 摩德纳 / 马拉内罗',
    en: 'Modena / Maranello, Italy',
  },
  name: {
    zh: '法拉利 摩德纳黄大转速',
    en: 'Ferrari Giallo Modena',
  },
  subtitle: {
    zh: '碳纤维座舱、中置万转黄盘与 F1 换挡灯',
    en: 'Carbon Cockpit, Giallo 10,000 RPM Tach & F1 Shift LEDs',
  },
  representativeModel: {
    zh: 'F430 / 458 Italia / 458 Speciale',
    en: 'F430 / 458 Italia / 458 Speciale',
  },
  designSchool: {
    zh: 'F1 赛道人因工程与意式高饱和剧场',
    en: 'Formula 1 Ergonomics & High-Chroma Italian Theater',
  },
  tagline: {
    zh: '高饱和摩德纳黄万转中置大表盘，伴随 8500 转顶部 5 颗 F1 换挡灯高频爆闪。',
    en: 'Saturated Giallo Modena 10,000 RPM central tach crowned by 5 high-frequency F1 shift LEDs.',
  },
  accentColor: '#FACC15',
  ambientGlow: 'rgba(250, 204, 21, 0.22)',
  craftKeywords: [
    { zh: '摩德纳黄表盘', en: 'Giallo Modena Dial' },
    { zh: '10000 转刻度', en: '10,000 RPM Scale' },
    { zh: '5 颗 F1 换挡灯', en: '5-LED Shift Bar' },
    { zh: '编织碳纤维座舱', en: 'Woven Carbon Binnacle' },
  ],
  essay: {
    zh: '在马拉内罗的赛道哲学里，车速永远是次要信息，唯有发动机转速与换挡时机决定生死毫秒。自 2000 年代 F430 与 458 Italia 时代起，法拉利将整座座舱的视觉权重毫无保留地倾注于正中央那面极高饱和度的摩德纳黄（Giallo Modena）万转机械转速表：明艳的黄色底漆不仅源自摩德纳市徽色彩，更在人类视觉光谱中拥有最快的余光捕捉速度。驾驶者在弯道高速出弯时无需低头细读，仅凭眼角余光即可锁定猩红指针逼近 8500 转红区；而高悬于碳纤维表罩顶端的 5 颗 F1 赛道 LED 换挡灯则从 6500 转起依次点亮，并在突破 8500 转红线瞬间高频同步爆闪，将一级方程式方向盘上的肾上腺素仪式完整移植到公路超跑驾驶舱中。',
    en: 'In Maranello’s circuit hierarchy, road speed is secondary—engine revolutions and shift timing command absolute authority. Beginning with the F430 and perfected in the 458 Italia, the cockpit surrendered its entire focal stage to a monumental central tachometer bathed in high-chroma Giallo Modena yellow. Beyond honoring Modena’s civic color, vivid yellow against matte black typography delivers instantaneous peripheral legibility under extreme lateral load. Flanking dual TFT screens relegate navigation and vehicle speed to the wings, while a sculpted carbon brow crowns the dial with five Formula 1 shift LEDs: lighting sequentially from 6,500 RPM before strobing in unison past 8,500 RPM to bring pure Grand Prix cockpit theater to the road.',
  },
  highlights: [
    {
      zh: '极高饱和度摩德纳黄（Giallo Modena）中央万转大转速表，配经典黑红斜体刻度与精致 MODENA · 10000 RPM 衬线铭文。',
      en: 'High-saturation Giallo Modena 10,000 RPM central tachometer with bold italic black-and-crimson scales and MODENA · 10000 RPM serif script.',
    },
    {
      zh: '顶部碳纤维眉檐内嵌 5 颗 F1 赛道 LED 换挡灯：6500–8500 转逐颗顺序点亮，突破 8500 转触发高频同步爆闪警示。',
      en: 'Five F1 shift LEDs housed in the upper carbon brow illuminate sequentially from 6,500 to 8,500 RPM and strobe rapidly beyond redline.',
    },
    {
      zh: '编织碳纤维座舱底板与双侧赛道数字 TFT 遥测屏，形成“中置机械转速 + 左右数字翼展”的现代超跑黄金布局。',
      en: 'Woven carbon-fiber binnacle paired with flanking race TFT wing displays establishes the modern supercar triad layout.',
    },
  ],
  hotspots: [
    {
      id: 'ferrari-shift-leds',
      x: 0.5,
      y: 0.125,
      title: { zh: '顶部 5 颗 F1 换挡指示灯', en: '5-LED F1 Shift Light Bar' },
      description: {
        zh: '源自 F1 赛车的余光换挡提示：6500 转开始依次点亮 5 颗高亮红灯，破 8500 转红线后全灯高频同步爆闪。',
        en: 'Formula 1 peripheral shift telemetry: five high-intensity LEDs sequence from 6,500 RPM and flash in unison above 8,500 RPM.',
      },
    },
    {
      id: 'ferrari-giallo-dial',
      x: 0.5,
      y: 0.37,
      title: { zh: '摩德纳黄万转中置表盘', en: 'Giallo Modena 10,000 RPM Dial' },
      description: {
        zh: '标志性高饱和摩德纳黄漆面搭配高对比度黑色斜体数字与 8500–10000 转红区，确保极限弯道瞬间可读。',
        en: 'Iconic Modena yellow enamel paired with high-contrast italic numerals and an 8,500–10,000 RPM crimson redline arc.',
      },
    },
    {
      id: 'ferrari-wing-tft',
      x: 0.84,
      y: 0.53,
      title: { zh: '碳纤维座舱与翼展遥测屏', en: 'Carbon Cockpit & Wing TFT' },
      description: {
        zh: '编织碳纤维面板承托两侧赛道数字翼屏，以巨大斜体数字实时呈现车速、油门负荷与轮胎工况。',
        en: 'Woven carbon fascia anchors dual TFT telemetry wings presenting oversized italic road speed, throttle load, and tire status.',
      },
    },
  ],
  physics: {
    needleStiffness: 235,
    needleDamping: 22,
    maxSpeedKmh: 340,
    maxRpm: 10000,
    redlineRpm: 8500,
    idleRpm: 1050,
    gearRatios: [62, 104, 148, 196, 248, 298, 340],
    engineType: 'v8',
  },
  supportsCenterStage: true,
};
