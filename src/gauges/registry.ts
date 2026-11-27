import type { DecadeId, GaugeDefinition, HallId, HallMeta } from './types';

// Hall I · 黄金机械与高级制表 (01–06)
import { singerHeritageGauge } from './singer-heritage';
import { porsche911Gauge } from './porsche-911';
import { spykerC8Gauge } from './spyker-c8';
import { toyotaAltezzaGauge } from './toyota-altezza';
import { paganiTourbillonGauge } from './pagani-tourbillon';
import { bugattiTourbillonGauge } from './bugatti-tourbillon';

// Hall II · 意式浪漫与赛道剧场 (07–11)
import { alfaCannocchialeGauge } from './alfa-cannocchiale';
import { ferrariGialloGauge } from './ferrari-giallo';
import { lexusLfaGauge } from './lexus-lfa';
import { hondaS2000Gauge } from './honda-s2000';
import { lamborghiniHexGauge } from './lamborghini-hex';

// Hall III · 顶级奢华与绅士克制 (12–15)
import { rollsRoyceGauge } from './rolls-royce';
import { bentleyKnurlingGauge } from './bentley-knurling';
import { maybachRosegoldGauge } from './maybach-rosegold';
import { astonMartinGauge } from './aston-martin';

// Hall IV · 人因工程与暗夜美学 (16–17)
import { saabNightPanelGauge } from './saab-night-panel';
import { bmwMAmberGauge } from './bmw-m-amber';

// Hall V · 电子浪潮与数字座舱 (18–19)
import { corvetteC4VfdGauge } from './corvette-c4-vfd';
import { audiRsCockpitGauge } from './audi-rs-cockpit';

export const HALLS_META: readonly HallMeta[] = [
  {
    id: 'hall-1',
    roman: 'I',
    name: {
      zh: '黄金机械与高级制表',
      en: 'Horology & Mechanical Purism',
    },
    subtitle: {
      zh: '从风冷机械炮筒到瑞士陀飞轮工艺',
      en: 'From Air-Cooled Pods to Swiss Haute Horlogerie',
    },
    description: {
      zh: '仪表盘作为腕表在座舱中的延伸：金属鱼鳞纹、抛光镍圈、计时码表嵌套与外露齿轮，用纯机械语汇记录时间与速度。',
      en: 'The instrument cluster as haute horlogerie: engine-turned aluminum, polished nickel bezels, chronograph sub-dials, and exposed skeletonized gears.',
    },
  },
  {
    id: 'hall-2',
    roman: 'II',
    name: {
      zh: '意式浪漫与赛道剧场',
      en: 'Italian Drama & Track Theater',
    },
    subtitle: {
      zh: '红线之上的荷尔蒙与仪式感',
      en: 'High-Revving Drama Above the Redline',
    },
    description: {
      zh: '为赛道而生的极端可读性与情绪张力：摩德纳黄中置转速、望远镜双筒、9000 转机械滑环与战机矢量光弧。',
      en: 'Born for the circuit: Giallo Modena central tachometers, deep binocular hoods, motorized sliding bezels, and F1 sweeping rev arcs.',
    },
  },
  {
    id: 'hall-3',
    roman: 'III',
    name: {
      zh: '顶级奢华与绅士克制',
      en: 'Grand Touring & Bespoke Luxury',
    },
    subtitle: {
      zh: '拒绝焦虑的从容秩序与定制金属工艺',
      en: 'Effortless Poise & Bespoke Metalwork',
    },
    description: {
      zh: '以动力储备取代转速焦虑，用 120 齿钻石滚花、丝绸玫瑰金与反向对称扫针诠释长途洲际巡航的优雅克制。',
      en: 'Replacing tachometer urgency with Power Reserve poise, 120-tooth diamond knurling, rose-gold horology, and counter-sweeping symmetry.',
    },
  },
  {
    id: 'hall-4',
    roman: 'IV',
    name: {
      zh: '人因工程与暗夜美学',
      en: 'Ergonomics & Night Aviation',
    },
    subtitle: {
      zh: '源自战斗机座舱的护眼光学与信息降噪',
      en: 'Fighter-Jet Night Vision & Cognitive Quiet',
    },
    description: {
      zh: '在午夜高速巡航时为双目减负：萨博一键全黑暗夜模式与 605nm 琥珀夜光，定义汽车人因工程的黄金准则。',
      en: 'Engineered for midnight autobahn clarity: Saab blackout Night Panel discipline and low-glare 605nm amber instrumentation.',
    },
  },
  {
    id: 'hall-5',
    roman: 'V',
    name: {
      zh: '电子浪潮与数字座舱',
      en: 'Digital Revolution & Virtual Cockpit',
    },
    subtitle: {
      zh: '从 1984 真空荧光管到现代全景虚拟座舱',
      en: 'From 1984 VFD Phosphor to Modern Virtual Cockpits',
    },
    description: {
      zh: '跨越四十年的电子叙事：从赛博朋克黄金时代的霓虹 VFD 柱状能量图，演进为可动态缩放的双表全景数字座舱。',
      en: 'Forty years of electronic cockpit evolution, from 1980s glowing VFD phosphor bar graphs to fluidly scaling full-bleed virtual cockpits.',
    },
  },
] as const;

export const DECADES: readonly DecadeId[] = [
  '1960s',
  '1980s',
  '1990s',
  '2000s',
  '2010s',
  '2020s',
] as const;

/**
 * Master exhibit registry: all 19 curated landmark automotive gauges (Archive No. 01–19).
 */
export const GAUGES: GaugeDefinition[] = [
  // Hall I · Horology & Mechanical Purism
  singerHeritageGauge,
  porsche911Gauge,
  spykerC8Gauge,
  toyotaAltezzaGauge,
  paganiTourbillonGauge,
  bugattiTourbillonGauge,
  // Hall II · Italian Drama & Track Theater
  alfaCannocchialeGauge,
  ferrariGialloGauge,
  lexusLfaGauge,
  hondaS2000Gauge,
  lamborghiniHexGauge,
  // Hall III · Grand Touring & Bespoke Luxury
  rollsRoyceGauge,
  bentleyKnurlingGauge,
  maybachRosegoldGauge,
  astonMartinGauge,
  // Hall IV · Ergonomics & Night Aviation
  saabNightPanelGauge,
  bmwMAmberGauge,
  // Hall V · Digital Revolution & Virtual Cockpit
  corvetteC4VfdGauge,
  audiRsCockpitGauge,
];

export function getGaugeById(id: string): GaugeDefinition | undefined {
  return GAUGES.find((g) => g.meta.id === id);
}

export function getGaugesByHall(hall: HallId): GaugeDefinition[] {
  return GAUGES.filter((g) => g.meta.hall === hall);
}

export function getGaugesByDecade(decade: DecadeId): GaugeDefinition[] {
  return GAUGES.filter((g) => g.meta.decade === decade);
}

export function getHallMeta(hall: HallId): HallMeta {
  return HALLS_META.find((h) => h.id === hall) ?? HALLS_META[0];
}
