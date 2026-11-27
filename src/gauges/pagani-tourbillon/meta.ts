import type { GaugeMeta } from '../types';

/**
 * Archive No. 05 — Skeleton Tourbillon (Huayra / Utopia lineage, 2010s–2020s).
 * Gallery hotspot anchors are aligned with the 1440×810 layout in renderer.ts:
 *   speed dial (300,388) · hero tourbillon (720,372) · tach dial (1140,388).
 */
export const paganiTourbillonMeta: GaugeMeta = {
  id: 'pagani-tourbillon',
  archiveNo: '05',
  hall: 'hall-1',
  decade: '2010s',
  yearLabel: '2011 – 2024',
  origin: { zh: '意大利 · 摩德纳', en: 'Modena, Italy' },
  name: {
    zh: '帕加尼镂空陀飞轮',
    en: 'Pagani Skeleton Tourbillon',
  },
  subtitle: {
    zh: '全镂空机械表盘 · 外露钛金螺钉 · 随转速啮合的齿轮系',
    en: 'Openworked dial · exposed titanium screws · a gear train driven by revs',
  },
  representativeModel: {
    zh: 'Huayra / Utopia 系列',
    en: 'Huayra / Utopia lineage',
  },
  designSchool: {
    zh: '达·芬奇式工程美学 · 瑞士高级制表',
    en: 'Leonardesque Engineering · Swiss Haute Horlogerie',
  },
  tagline: {
    zh: '每一枚外露的螺钉，都是对机械的诚实。',
    en: 'Every exposed screw is an act of honesty toward the machine.',
  },
  accentColor: '#d4af37',
  ambientGlow: 'rgba(212, 175, 55, 0.16)',
  craftKeywords: [
    { zh: '全镂空表盘', en: 'Skeleton dial' },
    { zh: '飞行陀飞轮', en: 'Flying tourbillon' },
    { zh: '外露六角螺钉', en: 'Exposed hex screws' },
    { zh: '珍珠纹底板', en: 'Perlage plate' },
    { zh: '咬合齿轮系', en: 'Meshing gear train' },
  ],
  essay: {
    zh: '如果说现代超跑的座舱是一间实验室，帕加尼的仪表盘就是一张恰好以 350 公里时速行驶的制表工作台。奥拉西奥·帕加尼自称是达·芬奇的学生，坚持“功能与美不可分割”——于是从 2011 年的 Huayra 到 2022 年的 Utopia，他的表盘读起来不像仪表，更像一枚全镂空机芯。抛光铝与钛金表圈上，八颗外露的六角螺钉除了坦诚之外别无用途；表盘被彻底掏空，刻度环悬浮于珍珠纹底板之上，一组互相咬合的齿轮在你眼前缓缓转动。在本馆的复原中，这些齿轮由发动机真实驱动：转速攀升，齿轮系随之加速；引擎回落，则放缓成规律而安静的嘀嗒——V12 的脉搏被翻译成擒纵机构的节拍。十二点钟位置，一只飞行陀飞轮摆轮架在蓝宝石般通透的空间里旋转，这项由宝玑于 1801 年发明、用来抵消重力误差的复杂功能，在此变成了速度的隐喻。金色的斜体书法数字、如宝玑指针般切面分明的指针、超过 6800 转便开始“呼吸”的红区——每一层细节都按腕表的尺度推敲，再放大数十倍。它是本厅最有力的宣言：仪表可以先是一件机械物件，然后才是显示器；是一件恰好安装在碳纤维单体壳上的高级制表。',
    en: 'If the modern hypercar cockpit is a laboratory, the Pagani instrument cluster is a watchmaker\'s bench that happens to travel at 350 km/h. Horacio Pagani, a self-declared student of Leonardo, insisted that function and beauty be indistinguishable — and so the Huayra (2011) and later the Utopia (2022) carry dials that read less like gauges than like openworked calibres. Behind a bezel of polished aluminium and titanium, secured by exposed hex screws that serve no purpose except honesty, the dial is skeletonised: the chapter ring floats above a plate of perlage, and a train of interlocking gear wheels turns in plain sight. In this archive those wheels are driven by the engine itself. As revs climb the train accelerates; as the engine settles it relaxes into a slow, regular tick — the V12\'s pulse translated into escapement rhythm. At twelve o\'clock a flying tourbillon cage — a complication Breguet devised in 1801 to defeat the error of gravity — rotates in sapphire-clear space. Gold numerals in a calligraphic italic, a needle faceted like a baguette hand, a red zone that breathes above 6,800 rpm: every layer has been considered at the scale of a wristwatch and then enlarged forty-fold. The result is the clearest statement in Hall I that an instrument cluster can be a mechanical object first and a display second — a piece of haute horlogerie that happens to be bolted to a carbon monocoque.',
  },
  highlights: [
    {
      zh: '飞行陀飞轮：摆轮架悬于蓝宝石般的空间，随转速加快自转，将重力补偿的复杂功能变为速度隐喻。',
      en: 'Flying tourbillon: a balance cage suspended in sapphire-clear space, spinning faster with the revs — gravity compensation reimagined as a metaphor for speed.',
    },
    {
      zh: '外露六角螺钉：八颗抛光钛金螺钉环绕表圈，不做隐藏，是帕加尼“机械诚实”的签名。',
      en: 'Exposed hex screws: eight polished titanium fasteners ring the bezel, hidden from nothing — Pagani\'s signature of mechanical honesty.',
    },
    {
      zh: '咬合齿轮系：多层金、钛、青铜齿轮严格按齿数比啮合，由 RPM 实时变速驱动，转速越高越急促。',
      en: 'Meshing gear train: gold, titanium and bronze wheels engage at true tooth ratios, driven by live RPM — the higher the revs, the more urgent the beat.',
    },
  ],
  hotspots: [
    {
      id: 'flying-tourbillon',
      x: 0.5,
      y: 0.455,
      title: { zh: '飞行陀飞轮', en: 'Flying Tourbillon' },
      description: {
        zh: '悬浮摆轮架带有 12 枚配重与红宝石轴承，随发动机转速加速自转，并与两枚啮合齿轮联动。',
        en: 'A suspended balance cage with twelve timing weights and a ruby bearing; it accelerates with engine speed and meshes with two flanking gear wheels.',
      },
    },
    {
      id: 'hex-screw-bezel',
      x: 0.143,
      y: 0.2,
      title: { zh: '外露钛金六角螺钉', en: 'Exposed Titanium Hex Screws' },
      description: {
        zh: '表圈上的每一颗螺钉都清晰可见，它们不隐藏、不遮盖，是机械结构被如实展示的证明。',
        en: 'Every fastener on the bezel is visible and unashamed — structure displayed as ornament, in the manner of an openworked calibre.',
      },
    },
    {
      id: 'skeleton-gear-train',
      x: 0.757,
      y: 0.489,
      title: { zh: '咬合齿轮系', en: 'Meshing Gear Train' },
      description: {
        zh: '15 / 21 / 17 齿的金色、钛色与青铜齿轮在镂空表盘内严格啮合，为转速表增添机芯般的律动。',
        en: 'Gold, titanium and bronze wheels of 15, 21 and 17 teeth mesh precisely inside the openworked tachometer, lending it the pulse of a calibre.',
      },
    },
  ],
  physics: {
    needleStiffness: 190,
    needleDamping: 19,
    maxSpeedKmh: 360,
    maxRpm: 8000,
    redlineRpm: 6800,
    idleRpm: 900,
    gearRatios: [70, 120, 175, 225, 280, 330, 360],
    engineType: 'v12',
  },
  supportsCenterStage: true,
};
