import type { GaugeMeta } from '../types';

export const meta: GaugeMeta = {
  id: 'saab-night-panel',
  archiveNo: '16',
  hall: 'hall-4',
  decade: '1990s',
  yearLabel: '1990s',
  origin: {
    zh: '瑞典 · 特罗尔海坦',
    en: 'Trollhättan, Sweden',
  },
  name: {
    zh: '萨博 · 暗夜战机模式',
    en: 'Saab Night Panel',
  },
  subtitle: {
    zh: '一键熄灭非必要仪表，4500 转自动唤醒的航空人因巅峰',
    en: 'Fighter-Jet Blackout Ergonomics with 4,500 RPM Auto-Wake',
  },
  representativeModel: {
    zh: 'Saab 9-5 / 9-3 (OG)',
    en: 'Saab 9-5 & 9-3 (OG)',
  },
  designSchool: {
    zh: '北欧航空人因工程 · 夜间视觉降噪',
    en: 'Nordic Aviation Ergonomics · Night-Vision Discipline',
  },
  tagline: {
    zh: '真正高级的交互不是把屏幕塞满光亮，而是在午夜高速上敢于替你熄灭一切冗余。',
    en: 'True cockpit ergonomics is knowing what to switch off at midnight—and exactly when to bring it back to life.',
  },
  accentColor: '#34D399',
  ambientGlow: 'rgba(52, 211, 153, 0.14)',
  craftKeywords: [
    { zh: 'Night Panel 熄灯机关', en: 'Night Panel Blackout' },
    { zh: '4500 转自动唤醒', en: '4,500 RPM Auto-Wake' },
    { zh: '非线性时速刻度', en: 'Non-Linear Speed Scale' },
    { zh: '航空翡翠绿夜光', en: 'Aviation Emerald Glow' },
  ],
  essay: {
    zh: '脱胎于瑞典航空工业的萨博（Saab）在 1990 年代创造了汽车人因工程史上最令人拍案叫绝的发明——Night Panel（暗夜仪表模式）。北欧漫长而漆黑的冬季夜路让工程师深刻理解“视觉负荷”对夜间驾驶安全的威胁：按下中控台上的 Night Panel 按钮后，整块仪表盘瞬间陷入战机座舱般的深邃纯黑，转速表、涡轮压力表、油量表与水温表全部静默熄灯，视野中仅保留车速表 0–140 km/h 常用区间那一抹柔和克制的航空翡翠绿背光。更显瑞典工程师偏执巧思的是它的「异常自动唤醒机制」：当你深踩油门急加速、发动机转速突破 4500 rpm（或车速逼近 140 km/h、燃油告急）时，熄灭的右侧转速表会像战斗机告警仪般丝滑点亮，待巡航恢复平稳后再静静隐入黑暗。这种“静若处子、动若惊雷”的信息分级哲学，在今天满屏炫光的大屏时代显得愈发珍贵。',
    en: 'Born directly from Saab’s fighter-aircraft heritage in Trollhättan, the 1990s Night Panel remains one of the greatest human-factors inventions in automotive history. Understanding how stray cabin illumination destroys night vision on pitch-black Nordic highways, Saab engineers introduced a single blackout switch: press Night Panel and the entire cluster plunges into stealth darkness—extinguishing the tachometer, turbo boost, fuel, and coolant gauges while leaving only the 0–140 km/h cruising zone softly lit in aviation emerald green. Yet the real genius lies in its conditional auto-wake logic: floor the throttle past 4,500 RPM (or push past 130 km/h) and the dormant tachometer smoothly illuminates like an aircraft caution annunciator, holding steady before fading gracefully back into darkness once calm resumes. Even the speedometer itself uses a clever non-linear scale devoting 62% of its arc to everyday 0–140 km/h speeds.',
  },
  highlights: [
    {
      zh: '一键 Night Panel 战机熄灯机制：开启后右侧转速表与油温副表静默隐入暗黑，踩油门破 4500 rpm 自动丝滑唤醒发光。',
      en: 'Authentic Night Panel blackout dims the tachometer & auxiliary gauges until throttle pushes past 4,500 RPM to auto-wake them.',
    },
    {
      zh: '萨博独创非线性车速刻度：0–140 km/h 占据表盘 62% 宽裕弧长，且暗夜模式下 140 以上刻度自动隐暗直至车速逼近。',
      en: 'Signature non-linear speedometer dedicates 62% of the dial to 0–140 km/h, dimming high-speed ticks until speed approaches.',
    },
    {
      zh: '航空翡翠绿低疲劳背光与顶置指示灯：纯黑哑光抗反光表盘配柔和翡翠绿刻度，顶部常亮精致 NIGHT PANEL 航空指示灯。',
      en: 'Anti-glare blackout face with soft aviation emerald markings and a dedicated backlit NIGHT PANEL annunciator lamp.',
    },
  ],
  hotspots: [
    {
      id: 'nonlinear-speedo',
      x: 0.255,
      y: 0.35,
      title: { zh: '非线性 0–140 常用车速区', en: 'Non-Linear 0–140 km/h Arc' },
      description: {
        zh: '0–140 km/h 占满左盘 62% 空间方便夜间盲读；140 以上区间在暗夜模式下主动降暗以减少视觉噪音。',
        en: '0–140 km/h occupies 62% of the sweep for instant night legibility, while upper marks fade down until needed.',
      },
    },
    {
      id: 'autowake-tach',
      x: 0.745,
      y: 0.53,
      title: { zh: '4500 转自动唤醒转速表', en: '4,500 RPM Auto-Wake Tachometer' },
      description: {
        zh: 'Night Panel 开启时处于极微弱休眠态，长按空格踩地板油冲破 4500 转即可触发战机级自动点亮！',
        en: 'Rests dark in Night Panel mode—hold throttle past 4,500 RPM to trigger smooth fighter-jet auto-illumination.',
      },
    },
    {
      id: 'night-panel-lamp',
      x: 0.5,
      y: 0.14,
      title: { zh: 'NIGHT PANEL 航空指示灯', en: 'NIGHT PANEL Annunciator' },
      description: {
        zh: '位于座舱正中上方的翡翠绿航空背光铭牌，实时标示暗夜降噪模式与高转警戒状态。',
        en: 'Top-mounted emerald cockpit lamp indicating active blackout discipline and high-RPM alert wake status.',
      },
    },
  ],
  physics: {
    needleStiffness: 145,
    needleDamping: 20,
    maxSpeedKmh: 260,
    maxRpm: 7500,
    redlineRpm: 6200,
    idleRpm: 850,
    gearRatios: [46, 82, 120, 158, 194, 228, 260],
    engineType: 'turbo4',
  },
  specialControl: {
    id: 'saab-night-panel',
    type: 'toggle',
    defaultActive: true,
    label: { zh: 'Night Panel 暗夜模式', en: 'Night Panel Blackout' },
    activeLabel: { zh: 'Night Panel 已启用', en: 'Night Panel Active' },
    description: {
      zh: '熄灭转速表与副表，仅留翡翠绿车速表；油门踩破 4500 rpm 自动唤醒转速表。',
      en: 'Blacks out tachometer & auxiliary gauges; automatically awakens above 4,500 RPM.',
    },
  },
  supportsCenterStage: true,
};
