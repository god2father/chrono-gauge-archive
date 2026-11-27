import type { GaugeMeta } from '../types';

export const meta: GaugeMeta = {
  id: 'rolls-royce',
  archiveNo: '12',
  hall: 'hall-3',
  decade: '2000s',
  yearLabel: '2003–Present',
  origin: {
    zh: '英国 · 古德伍德',
    en: 'Goodwood, United Kingdom',
  },
  name: {
    zh: '劳斯莱斯 · 动力储备',
    en: 'Rolls-Royce Power Reserve',
  },
  subtitle: {
    zh: '取消转速焦虑的 100%→0% 绅士仪态',
    en: 'Replacing Tachometer Urgency with 100%→0% Effortless Poise',
  },
  representativeModel: {
    zh: 'Phantom VII / VIII · Spectre',
    en: 'Phantom VII / VIII & Spectre',
  },
  designSchool: {
    zh: '英伦超奢华定制 · 古典瓷面制表',
    en: 'British Bespoke Coachbuilding · Porcelain Horology',
  },
  tagline: {
    zh: '真正顶级的动力不需要催促你拉红线，它只优雅告知你：还剩多少从容尚未动用。',
    en: 'True authority never asks you to chase a redline; it serenely reports how much effortless power remains in reserve.',
  },
  accentColor: '#E2D6BE',
  ambientGlow: 'rgba(226, 214, 190, 0.14)',
  craftKeywords: [
    { zh: '动力储备表', en: 'Power Reserve' },
    { zh: '经典三环布局', en: 'Triple-Ring Symmetry' },
    { zh: '抛光银圈', en: 'Mirror Silver Bezels' },
    { zh: '古典衬线数字', en: 'Classical Serif Numerals' },
  ],
  essay: {
    zh: '2003 年古德伍德时代第七代幻影（Phantom VII）问世时，设计师做出了汽车仪表史上最具哲学意味的“减法”——彻底取消转速表，在右侧换上一枚从 100% 向 0% 反向回落的「动力储备表（Power Reserve）」。在所有性能车都在用高耸红线、爆闪换挡灯催促驾驶者紧绷神经的时代，这枚表盘反其道而行之：车辆怠速或巡航时指针安静指向 100% 与 90% 之间，仿佛一位声调平缓的英伦管家轻声告知“仍有九成实力静候差遣”。只有当你深踩油门，阻尼极度厚重的抛光指针才会克制而丝滑地向下方缓缓回落。这种将机械效率转化为心理松弛感的叙事，配以抛光银圈、温润象牙瓷面与古典衬线字体，让三环仪表超越了工具属性，成为“充分即可（Sufficient）”这一百年造车信条最纯粹的视觉丰碑。',
    en: 'When the Goodwood-era Phantom VII debuted in 2003, its designers executed the most philosophical subtraction in automotive instrumentation: abolishing the tachometer altogether in favor of a reverse-sweeping Power Reserve dial running from 100% down to 0%. While performance marques compete to raise heart rates with screaming redlines and flashing shift lights, this dial does the exact opposite. At idle or effortless motorway pace, the heavily damped needle rests serenely near 100%, quietly reassuring the driver that vast authority remains untapped. Depress the accelerator and the baton glides gracefully downward with dignified inertia rather than frantic urgency. Framed by mirror-polished silver bezels, warm porcelain-toned dials in daylight, and soft ivory luminescence by night, the classical three-ring ensemble turns raw V12 or electric torque into pure psychological tranquility—an enduring horological expression of the marque’s historic creed: power is simply “sufficient.”',
  },
  highlights: [
    {
      zh: '标志性反向 100% → 0% 动力储备表：直接响应油门深浅与行驶负载，深踩油门时指针以厚重阻尼优雅回落。',
      en: 'Signature 100% → 0% Power Reserve dial responds directly to throttle demand, sweeping smoothly downward with dignified weight.',
    },
    {
      zh: '经典古德伍德三环构图：中置大尺幅时速表居中统御，左侧嵌合油量与水温双针古典副表，右侧为动力储备主表。',
      en: 'Classical Goodwood triple-ring composition uniting a grand central speedometer with flanking twin-needle auxiliary and Power Reserve dials.',
    },
    {
      zh: '日夜双面礼服质感：日间呈现温润象牙白瓷盘配深墨衬线字，夜间化为深邃钢琴黑盘与暖香槟柔光刻度。',
      en: 'Dual formal attire: warm ivory porcelain faces with obsidian serif numerals by day; piano-black faces with soft champagne glow by night.',
    },
  ],
  hotspots: [
    {
      id: 'power-reserve',
      x: 0.785,
      y: 0.525,
      title: { zh: '100% → 0% 动力储备表', en: '100% → 0% Power Reserve Dial' },
      description: {
        zh: '彻底抛弃令人焦虑的转速读数，按住油门即可观察指针从 100% 优雅克制地缓缓下探。',
        en: 'Eliminates tachometer anxiety—hold throttle to watch the heavily damped hand gracefully descend from 100%.',
      },
    },
    {
      id: 'porcelain-speedo',
      x: 0.5,
      y: 0.31,
      title: { zh: '古典衬线瓷面主表', en: 'Classical Serif Central Speedometer' },
      description: {
        zh: '纤细双切面抛光银针搭配大间距古典衬线字体，确保任何车速下都能一瞥即得从容秩序。',
        en: 'Slender faceted silver baton hand paired with spacious serif typography for effortless legibility at grand touring speeds.',
      },
    },
    {
      id: 'aux-twin-pod',
      x: 0.215,
      y: 0.525,
      title: { zh: '左侧双针油量与水温环', en: 'Left Twin-Needle Auxiliary Pod' },
      description: {
        zh: '对称收束燃油存量与冷却液温度两枚微型扇形副表，维持三环座舱的绝对对称美学。',
        en: 'Pairs fuel reserve and coolant thermal arcs inside a balanced left pod to preserve classical three-ring symmetry.',
      },
    },
  ],
  physics: {
    needleStiffness: 75,
    needleDamping: 18,
    maxSpeedKmh: 260,
    maxRpm: 6000,
    redlineRpm: 5500,
    idleRpm: 0,
    gearRatios: [52, 88, 128, 168, 204, 236, 260],
    engineType: 'ev-luxury',
  },
  supportsCenterStage: true,
};
