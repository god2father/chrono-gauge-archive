import type { GaugeMeta } from '../types';

export const porsche911Meta: GaugeMeta = {
  id: 'porsche-911',
  archiveNo: '02',
  hall: 'hall-1',
  decade: '1960s',
  yearLabel: '1964 — Present',
  origin: {
    zh: '德国斯图加特',
    en: 'Stuttgart, Germany',
  },
  name: {
    zh: '911 经典中置炮筒',
    en: 'Porsche 911 · Triple-Pod Tachometer',
  },
  subtitle: {
    zh: '六十年未曾动摇的转速至上主义',
    en: 'Six decades of tachometer-first ergonomics',
  },
  representativeModel: {
    zh: '1964–至今 911 系列（风冷至现代水冷）',
    en: '1964–Present 911 Lineage (Air-Cooled to Modern)',
  },
  designSchool: {
    zh: '斯图加特赛道工程 × 精密仪器主义',
    en: 'Stuttgart Motorsport Engineering × Instrumental Purism',
  },
  tagline: {
    zh: '转速表永远在正中央——速度只是结果，引擎的呼吸才是主角。',
    en: 'The tachometer always sits dead center—speed is merely the result; the engine’s breath is the subject.',
  },
  accentColor: '#facc15',
  ambientGlow: 'rgba(250, 204, 21, 0.14)',
  craftKeywords: [
    { zh: '中置大转速炮筒', en: 'Central Tachometer Pod' },
    { zh: '交叠拉丝金属圈', en: 'Overlapping Brushed Bezels' },
    { zh: '竞速黄指针', en: 'Racing Yellow Needle' },
    { zh: '中置档位窗', en: 'Central Gear Aperture' },
    { zh: '高转红区警示', en: 'Redline Warning Arc' },
  ],
  essay: {
    zh: '自 1964 年第一代 911 驶出斯图加特工厂起，汽车工业史上最具辨识度的仪表秩序便已确立：不再把车速表供在中央，而是将一只最大、最醒目的转速表推上视觉 C 位，左右两侧则以略低半阶、彼此微叠的拉丝金属炮筒安放车速与油温油压等生命体征。这并非出于装饰性的标新立异，而是彻头彻尾的勒芒赛道逻辑——在弯心与直道末端，车手最先需要知道的永远是水平对置六缸引擎正处于哪一段扭矩区间，以及何时在红线来临前完成换挡。在这座展品中，中央炮筒以高反差抛光金属环压住左右副表，竞速黄双斜面指针在深邃的哑光炮筒内划出凌厉的弧线，下方嵌有一枚高可读性的中置档位数字窗；当指针逼近 7000 转红线时，红区光带与档位窗同步亮起脉冲警示。进入 1920×720 宽屏座舱视角后，右侧炮筒自然演进为圆形多功能舞台，既保留经典三连炮筒的对称建筑感，又将现代导航与音频信息优雅收束于纯圆表壳之内。',
    en: 'Ever since the first 911 left Stuttgart in 1964, one of the most enduring hierarchies in automotive design has remained untouched: the speedometer yields center stage to an oversized tachometer, flanked by slightly recessed, overlapping brushed-metal barrels carrying road speed and engine vitals. This layout was never decorative eccentricity; it is pure endurance-racing logic. Deep in an apex or rushing toward a braking zone, a driver needs to read where the flat-six lives in its power band and exactly when to upshift before the limiter intervenes. In this exhibit, the dominant central barrel overlaps its twin brushed-aluminum neighbors, housing a faceted racing-yellow needle and a crisp recessed gear aperture beneath the hub. As revolutions cross the 7,000 RPM threshold, both the outer redline arc and gear readout pulse with unmistakable urgency. In the 1920×720 cockpit-wide layout, the right-hand barrel gracefully transforms into a circular telemetry and navigation stage—preserving the architectural symmetry of the iconic tri-pod silhouette while integrating modern cockpit utility inside a true circular bezel.',
  },
  highlights: [
    {
      zh: '中置转速霸权：中央超大转速表压叠左右拉丝金属副筒，确立一眼直达的赛道读数层级。',
      en: 'Central tachometer primacy: an oversized center pod overlaps its brushed-metal flankers for instant track-first legibility.',
    },
    {
      zh: '高转红区脉冲与档位窗：竞速黄主针配中置数字档位窗，破 7000 转时红区弧带与数字同步闪烁警示。',
      en: 'Redline pulse & gear aperture: racing-yellow needle paired with a recessed gear display that flashes dynamically past 7,000 RPM.',
    },
    {
      zh: '宽屏圆形中控演化：在 1920×720 宽屏视角中，右炮筒化为圆形多功能舞台，无缝融合传统与现代。',
      en: 'Circular cockpit evolution: in 1920×720 wide view, the right barrel houses a circular infotainment stage without breaking pod symmetry.',
    },
  ],
  hotspots: [
    {
      id: 'central-tach',
      x: 0.5,
      y: 0.32,
      title: { zh: '中置大转速炮筒', en: 'Central Tachometer Barrel' },
      description: {
        zh: '直径明显大于两侧副表并略微向前压叠，深邃的内壁暗角模拟真实炮筒表罩的遮光纵深。',
        en: 'Larger in diameter and layered in front of its flanking pods, with an inner radial shadow replicating deep anti-glare barrel hoods.',
      },
    },
    {
      id: 'gear-redline',
      x: 0.5,
      y: 0.65,
      title: { zh: '中置档位窗与高转警示', en: 'Central Gear Window & Redline' },
      description: {
        zh: '位于主轴正下方的金属镶边档位窗，在高转区间与 7000–8000 转红区弧带协同发出换挡提示。',
        en: 'A nickel-rimmed gear aperture directly below the central hub works in tandem with the pulsing 7,000–8,000 RPM redline arc.',
      },
    },
    {
      id: 'brushed-pods',
      x: 0.794,
      y: 0.496,
      title: { zh: '拉丝金属副炮筒', en: 'Brushed-Metal Auxiliary Pod' },
      description: {
        zh: '画廊视角呈现油温、油量、油压三合一副表，宽屏视角则优雅化作圆形导航/多媒体舞台。',
        en: 'Houses triple engine vitals (coolant, fuel, oil pressure) in gallery view, and seamlessly converts to a circular stage in cockpit-wide mode.',
      },
    },
  ],
  physics: {
    needleStiffness: 175,
    needleDamping: 20,
    maxSpeedKmh: 300,
    maxRpm: 8000,
    redlineRpm: 7000,
    idleRpm: 850,
    gearRatios: [54, 92, 134, 178, 222, 265, 300],
    engineType: 'flat6',
  },
  supportsCenterStage: true,
};
