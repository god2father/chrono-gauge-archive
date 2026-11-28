import { DECADES, GAUGES, HALLS_META } from '../gauges/registry';
import { TelemetrySimulator } from '../engine/physics';
import { GaugeRenderHost, renderThumbnail } from '../engine/renderHost';
import { EngineAudioSynth } from '../engine/audioSynth';
import type { AspectMode, CenterMode, Locale } from '../gauges/types';
import { isEditableTarget, stageBus } from '../lib/stage';
import { readUrlState, writeUrlState } from '../lib/url';
import { SmokeFlow } from './smoke-flow';

interface ExhibitionHooks {
  onLocale: (locale: Locale) => void;
  onPanel: (host: HTMLElement | null) => void;
}

export function mountExhibition(root: HTMLElement, hooks: ExhibitionHooks) {
  const lifecycle = new AbortController();
  const { signal } = lifecycle;
  const initialUrl = readUrlState();
  const get = <T extends HTMLElement = HTMLElement>(key: string) => root.querySelector<T>(`[data-${key}]`)!;
  const canvas = get<HTMLCanvasElement>('gauge');
  const airflow = new SmokeFlow(get<HTMLCanvasElement>('airflow'));
  const stage = canvas.parentElement!;
  const renderHost = new GaugeRenderHost(canvas);
  const sound = new EngineAudioSynth();
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const rev = get<HTMLButtonElement>('rev');
  const hudPin = get<HTMLButtonElement>('hud-pin');
  const hudLine = get('hud-line');
  const speedSlider = get<HTMLInputElement>('speed');
  const rpmSlider = get<HTMLInputElement>('rpm');
  const hotspots = get<HTMLInputElement>('hotspots');
  const search = get<HTMLInputElement>('search');
  const hallTabs = get('halls');
  const decadePicker = get<HTMLSelectElement>('decade');
  const collectionButton = root.querySelector<HTMLButtonElement>('[data-open=collection]')!;
  const tiles = get('tiles');
  const readout = get('readout');
  const plate = get('plate-copy');
  const hud = root.querySelector<HTMLElement>('.chrono-hud')!;
  const area = hud.querySelector<HTMLElement>('.chrono-hud-viewport')!;
  const dock = root.querySelector<HTMLElement>('.chrono-bottom')!;
  const panels = [...root.querySelectorAll<HTMLElement>('[data-panel]')];
  const ordered = [...GAUGES].sort((a, b) => Number(a.meta.archiveNo) - Number(b.meta.archiveNo));
  const vehicleMakes: Readonly<Record<string, readonly [english: string, chinese: string]>> = {
    'spyker-c8': ['Spyker', '世爵'],
    'toyota-altezza': ['Toyota', '丰田'],
    'pagani-tourbillon': ['Pagani', '帕加尼'],
    'bugatti-tourbillon': ['Bugatti', '布加迪'],
    'alfa-cannocchiale': ['Alfa Romeo', '阿尔法·罗密欧'],
    'ferrari-giallo': ['Ferrari', '法拉利'],
    'lexus-lfa': ['Lexus', '雷克萨斯'],
    'honda-s2000': ['Honda', '本田'],
    'lamborghini-hex': ['Lamborghini', '兰博基尼'],
    'rolls-royce': ['Rolls-Royce', '劳斯莱斯'],
    'bentley-knurling': ['Bentley', '宾利'],
    'maybach-rosegold': ['Maybach', '迈巴赫'],
    'aston-martin': ['Aston Martin', '阿斯顿·马丁'],
    'saab-night-panel': ['Saab', '萨博'],
    'bmw-m-amber': ['BMW', '宝马'],
    'corvette-c4-vfd': ['Chevrolet', '雪佛兰'],
    'audi-rs-cockpit': ['Audi', '奥迪'],
  };

  const english: Readonly<Record<string, string>> = {
    'CHRONO 暗室展厅': 'CHRONO Darkroom Exhibition', 展厅: 'Exhibition', 档案: 'Dossier', 更多: 'More', 语言: 'Language',
    策展手记: 'Curator’s Notes', 下一条策展手记: 'Next curator’s note', 固定策展手记: 'Keep curator’s notes visible',
    取消固定策展手记: 'Unpin curator’s notes', 实时汽车仪表盘: 'Live automotive instrument panel',
    上一座展品: 'Previous exhibit', 下一座展品: 'Next exhibit', '车速、转速和档位': 'Speed, engine RPM and gear',
    试驾控制: 'Driving controls', 点火: 'Ignition', 长按油门: 'Hold to rev', 油门: 'Throttle', 日间: 'Day', 夜间: 'Night',
    日间模式: 'Day mode', 夜间模式: 'Night mode', 机关: 'Feature', 展品机关: 'Exhibit feature',
    开启声浪: 'Enable engine sound', 关闭声浪: 'Mute engine sound', 视图与微调: 'View & tuning',
    馆藏: 'Archive', 搜索展品: 'Search exhibits', '搜索展品、车型': 'Search exhibits or cars', 关闭馆藏: 'Close archive',
    按展厅筛选: 'Filter by hall', 按年代筛选: 'Filter by decade', 全部年代: 'All decades', 表盘藏品: 'Instrument exhibits',
    全部: 'All', 没有匹配的展品: 'No matching exhibits', 策展档案: 'Curator’s Dossier', 关闭档案: 'Close dossier',
    关闭设置: 'Close settings', 画幅: 'Aspect ratio', 车速: 'Speed', 转速: 'RPM', 工艺热点: 'Craft hotspots',
    宽屏中控: 'Wide-screen display', 地图: 'Map', 音乐: 'Music', 纯净: 'Clean', 全屏: 'Fullscreen',
    双盘对比: 'Compare exhibits', 关于本馆: 'About the archive', 关闭对比: 'Close comparison', 关闭关于: 'Close about',
  };

  let locale = initialUrl.lang;
  const copy = (key: string) => locale === 'en' ? english[key] ?? key : key;

  let index = Math.max(0, ordered.findIndex(item => item.meta.id === initialUrl.gauge));
  let night = initialUrl.night;
  let aspect = initialUrl.view;
  let held = false;
  let spaceHeld = false;
  let compareHeld = false;
  let pinned = false;
  let lineIndex = 0;
  let idleTimer = 0;
  let switchTimer = 0;
  let pendingIndex: number | null = null;
  let switchCycle = 0;
  let selectedHall = '';
  let activePanel: HTMLElement | null = null;
  let panelTrigger: HTMLElement | null = null;
  let gauge = ordered[index];
  const firstFeature = gauge.meta.specialControl;
  const sim = new TelemetrySimulator(gauge.meta.physics, {
    nightMode: night, aspectMode: aspect,
    specialActive: firstFeature?.id !== 'saab-night-panel' && firstFeature?.defaultActive,
    nightPanelActive: firstFeature?.id === 'saab-night-panel' && firstFeature.defaultActive,
  });
  const note = document.createElement('div');
  const noteTitle = document.createElement('strong');
  const noteBody = document.createElement('span');
  note.id = 'chrono-hotspot-description';
  note.className = 'chrono-spot-note';
  note.hidden = true;
  note.setAttribute('role', 'tooltip');
  note.append(noteTitle, noteBody);
  stage.append(note);

  type Hotspot = (typeof gauge.meta.hotspots)[number];
  let activeSpot: HTMLButtonElement | null = null;
  let pinnedSpot: HTMLButtonElement | null = null;

  const thumbnails = new IntersectionObserver(entries => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting || !(target instanceof HTMLCanvasElement) || !target.isConnected) continue;
      renderThumbnail(target, ordered[Number(target.dataset.thumbnail)]);
      thumbnails.unobserve(target);
    }
  }, { root: tiles, rootMargin: '90px 0px' });

  function shortName(meta: typeof gauge.meta) {
    return meta.name.en.split(' · ')[0];
  }

  function showChrome() {
    root.classList.remove('is-idle');
    clearTimeout(idleTimer);
    idleTimer = window.setTimeout(() => {
      if (!held && !pinned && !activePanel && !activeSpot && !root.matches(':has(:focus-visible)')) {
        root.classList.add('is-idle');
      }
    }, 3000);
  }

  function getHudLines(meta = gauge.meta, language = locale) {
    const { tagline, subtitle, highlights } = meta;
    return [tagline[language], subtitle[language], ...highlights.map(item => item[language].split(/[:：]/)[0]), modelTitle(meta, language)];
  }

  function setHudLine(nextIndex: number, animate: boolean) {
    const lines = getHudLines();
    lineIndex = (nextIndex + lines.length) % lines.length;
    area.querySelector('[data-outgoing]')?.remove();
    hudLine.getAnimations().forEach(animation => animation.cancel());
    if (animate && !reducedMotion.matches) {
      const outgoing = document.createElement('p');
      outgoing.dataset.outgoing = '';
      outgoing.textContent = hudLine.textContent;
      outgoing.setAttribute('aria-hidden', 'true');
      area.prepend(outgoing);
      const exit = outgoing.animate([
        { opacity: 1, transform: 'translateY(0)', filter: 'blur(0)' },
        { opacity: 0, transform: 'translateY(-11px)', filter: 'blur(1.4px)' },
      ], { duration: 320, easing: 'ease-out' });
      exit.finished.then(() => outgoing.remove(), () => outgoing.remove());
      hudLine.animate([
        { opacity: 0, transform: 'translateY(12px)', filter: 'blur(1.5px)' },
        { opacity: 1, transform: 'translateY(0)', filter: 'blur(0)' },
      ], { duration: 420, easing: 'cubic-bezier(.2,.7,.25,1)' });
    }
    hudLine.textContent = lines[lineIndex];
  }

  function setHeld(next: boolean) {
    held = next;
    sim.setThrottleHeld(next);
    rev.setAttribute('aria-pressed', String(next));
    showChrome();
  }

  function hideSpot() {
    activeSpot?.setAttribute('aria-expanded', 'false');
    activeSpot?.removeAttribute('aria-describedby');
    activeSpot = null;
    pinnedSpot = null;
    note.hidden = true;
    showChrome();
  }

  function showSpot(button: HTMLButtonElement, hotspot: Hotspot) {
    const wasHidden = note.hidden;
    activeSpot?.setAttribute('aria-expanded', 'false');
    activeSpot?.removeAttribute('aria-describedby');
    activeSpot = button;
    noteTitle.textContent = hotspot.title[locale];
    noteBody.textContent = hotspot.description[locale];
    note.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    button.setAttribute('aria-describedby', note.id);

    const stageBox = stage.getBoundingClientRect();
    const buttonBox = button.getBoundingClientRect();
    const x = buttonBox.left + buttonBox.width / 2 - stageBox.left;
    const y = buttonBox.top + buttonBox.height / 2 - stageBox.top;
    const gap = 18;
    const minTop = Math.max(10, hud.getBoundingClientRect().bottom - stageBox.top + 5);
    const maxBottom = Math.min(stageBox.height - 10, dock.getBoundingClientRect().top - stageBox.top - 5);
    const above = y - gap - note.offsetHeight;
    const below = y + gap;
    const placeAbove = above >= minTop || below + note.offsetHeight > maxBottom;
    const left = Math.min(Math.max(12, x - note.offsetWidth / 2), stageBox.width - note.offsetWidth - 12);
    const top = Math.min(Math.max(8, placeAbove ? above : below), stageBox.height - note.offsetHeight - 8);
    note.dataset.placement = placeAbove ? 'above' : 'below';
    note.style.left = `${left}px`;
    note.style.top = `${top}px`;
    note.style.setProperty('--spot-anchor', `${Math.min(Math.max(12, x - left), note.offsetWidth - 12)}px`);
    if (wasHidden && !reducedMotion.matches) {
      note.animate([
        { opacity: 0, transform: `translateY(${placeAbove ? 3 : -3}px)` },
        { opacity: 1, transform: 'translateY(0)' },
      ], { duration: 160, easing: 'ease-out' });
    }
    showChrome();
  }

  function updateHotspots() {
    if (activeSpot) hideSpot();
    stage.querySelectorAll('.chrono-spot').forEach(button => button.remove());
    if (!hotspots.checked || root.classList.contains('is-wide')) return;
    for (const hotspot of gauge.meta.hotspots) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'chrono-spot';
      button.setAttribute('aria-label', hotspot.title[locale]);
      button.setAttribute('aria-expanded', 'false');
      button.style.left = `${canvas.offsetLeft + canvas.offsetWidth * hotspot.x}px`;
      button.style.top = `${canvas.offsetTop + canvas.offsetHeight * hotspot.y}px`;
      const preview = () => {
        if (!pinnedSpot && !activePanel) showSpot(button, hotspot);
      };
      const dismissPreview = () => {
        if (activeSpot === button && pinnedSpot !== button) hideSpot();
      };
      button.addEventListener('pointerenter', event => {
        if (event.pointerType === 'mouse') preview();
      });
      button.addEventListener('pointerleave', dismissPreview);
      button.addEventListener('focus', preview);
      button.addEventListener('blur', dismissPreview);
      button.addEventListener('click', () => {
        if (pinnedSpot === button) {
          hideSpot();
        } else {
          pinnedSpot = button;
          showSpot(button, hotspot);
        }
      });
      stage.append(button);
    }
  }

  function positionStage() {
    const height = root.clientHeight;
    if (!height) return;
    const gap = Math.min(15, Math.max(8, Math.round(height * .014)));
    const start = stageSizer.offsetTop + stageSizer.offsetHeight + gap;
    const end = dock.offsetTop - gap;
    root.style.setProperty('--stage-start', `${start}px`);
    root.style.setProperty('--stage-end', `${height - end}px`);
    root.style.setProperty('--stage-center', `${Math.round((start + end) / 2)}px`);
  }

  function createStageSizer() {
    const layout = document.createElement('div');
    layout.className = 'chrono-top-info chrono-sizing';
    layout.setAttribute('aria-hidden', 'true');
    layout.inert = true;
    const mirrors = document.createElement('div');
    mirrors.className = 'chrono-plate-anchor';
    const caption = document.createElement('div');
    caption.className = 'chrono-hud';
    const label = document.createElement('div');
    label.className = 'chrono-hud-label';
    label.textContent = english['策展手记'];
    const row = document.createElement('div');
    row.className = 'chrono-hud-row';
    const notes = document.createElement('div');
    notes.className = 'chrono-hud-viewport';
    row.append(document.createElement('span'), notes, document.createElement('span'));
    caption.append(label, row);

    for (const { meta } of ordered) {
      const mirror = document.createElement('div');
      mirror.className = 'chrono-plate';
      const details = document.createElement('div');
      details.className = 'chrono-plate-detail';
      details.textContent = `${meta.archiveNo} / ${ordered.length}   ${meta.yearLabel.replace(/Present|至今/gi, '至今 / Present')}`;
      const title = document.createElement('div');
      title.className = 'chrono-vehicle-title';
      title.lang = 'zh-CN';
      title.textContent = modelTitle(meta, 'zh');
      const subtitle = document.createElement('div');
      subtitle.className = 'chrono-vehicle-subtitle';
      subtitle.lang = 'en';
      subtitle.textContent = modelTitle(meta, 'en');
      const inscription = document.createElement('div');
      inscription.append(details, title, subtitle);
      mirror.append(inscription);
      mirrors.append(mirror);
      for (const language of ['zh', 'en'] as const) {
        for (const line of getHudLines(meta, language)) {
          const note = document.createElement('p');
          note.lang = language;
          note.textContent = line;
          notes.append(note);
        }
      }
    }
    layout.append(mirrors, caption);
    root.append(layout);
    return layout;
  }

  function modelTitle(meta: typeof gauge.meta, language: Locale) {
    const model = meta.representativeModel[language].split(' / ')
      .map(model => model.replace(/^(?:19|20)\d{2}(?:s|[–—-](?:\d{4}|Present|至今))?\s+/i, ''))
      .join(' / ');
    const make = vehicleMakes[meta.id];
    if (!make) return model;
    const [en, zh] = make;
    const named = model.includes(en);
    if (language === 'en') return named ? model : `${en} ${model}`;
    const localized = named ? model.replace(en, zh) : `${zh} ${model}`;
    return localized.replace('Lexus', '雷克萨斯').replace('Corvette', '科尔维特');
  }

  function syncExhibit() {
    const meta = gauge.meta;
    root.classList.toggle('is-singer', meta.id === 'singer-heritage');
    get('exhibit').textContent = `${meta.archiveNo} / ${ordered.length}`;
    const years = locale === 'zh'
      ? meta.yearLabel.replace(/Present/gi, '至今').replace(/\b(\d{4})s\b/g, '$1 年代')
      : meta.yearLabel.replace(/至今/g, 'Present');
    get('plate-years').textContent = meta.yearLabel.replace(/Present|至今/gi, '至今 / Present');
    get('vehicle').textContent = modelTitle(meta, 'zh');
    get('vehicle-secondary').textContent = modelTitle(meta, 'en');
    get('dossier-name').textContent = meta.name[locale];
    get('dossier-meta').textContent = `${years}  ·  ${modelTitle(meta, locale)}`;
    get('essay').textContent = meta.essay[locale];
    root.style.setProperty('--glow', meta.ambientGlow);
    syncSpecialButton();
    speedSlider.max = String(meta.physics.maxSpeedKmh);
    rpmSlider.max = String(meta.physics.maxRpm);
    sound.setEngineType(meta.physics.engineType);
    setHudLine(0, false);
    positionStage();
    updateHotspots();
    writeUrlState({ gauge: meta.id, night, view: aspect, lang: locale });
  }

  function syncLanguage(next: Locale) {
    locale = next;
    root.lang = next === 'zh' ? 'zh-CN' : 'en';
    root.setAttribute('aria-label', copy('CHRONO 暗室展厅'));
    if (window === window.top) {
      document.documentElement.lang = root.lang;
      document.title = copy('CHRONO 暗室展厅');
    }
    root.querySelectorAll<HTMLElement>('[data-copy]').forEach(element => {
      element.textContent = copy(element.dataset.copy!);
    });
    root.querySelectorAll<HTMLElement>('[data-label]').forEach(element => {
      element.setAttribute('aria-label', copy(element.dataset.label!));
    });
    root.querySelectorAll<HTMLButtonElement>('[data-locale]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.locale === locale));
    });
    search.placeholder = copy('搜索展品');
    for (const option of decadePicker.options) {
      if (option.value) option.textContent = locale === 'zh' ? `${option.value.slice(0, -1)} 年代` : option.value;
    }
    for (const hall of HALLS_META) {
      const tab = hallTabs.querySelector<HTMLElement>(`[data-hall-id="${hall.id}"]`)!;
      const label = locale === 'zh' ? `展厅 ${hall.roman}` : `Hall ${hall.roman}`;
      tab.textContent = label;
      tab.title = hall.name[locale];
    }
    syncControlLabels();
    syncExhibit();
    hooks.onLocale(next);
    if (activePanel?.dataset.panel === 'collection') refreshCollection();
  }

  function syncControlLabels() {
    hudPin.setAttribute('aria-label', copy(pinned ? '取消固定策展手记' : '固定策展手记'));
    get('mode').textContent = copy(night ? '夜间' : '日间');
    get('night').setAttribute('aria-label', copy(night ? '夜间模式' : '日间模式'));
    get('sound').setAttribute('aria-label', copy(sound.isEnabled() ? '关闭声浪' : '开启声浪'));
  }

  function syncSpecialButton() {
    const button = get<HTMLButtonElement>('special');
    const control = gauge.meta.specialControl;
    const enabled = control?.id === 'saab-night-panel' ? sim.getState().nightPanelActive : sim.isSpecialActive();
    button.hidden = !control;
    button.setAttribute('aria-pressed', String(enabled));
    button.setAttribute('aria-label', (enabled ? control?.activeLabel : control?.label)?.[locale] ?? control?.label[locale] ?? copy('展品机关'));
  }

  function selectExhibit(next: number, direction = Math.sign(next - index) || 1) {
    closePanel();
    if (activeSpot) hideSpot();
    setHeld(false);
    pendingIndex = (next + ordered.length) % ordered.length;
    if (switchTimer) return;
    if (pendingIndex === index) {
      pendingIndex = null;
      return;
    }
    const cycle = ++switchCycle;
    const surfaces = [canvas, plate, area];
    const switchNow = () => {
      switchTimer = 0;
      index = pendingIndex!;
      pendingIndex = null;
      gauge = ordered[index];
      const special = gauge.meta.specialControl;
      sim.setProfile(gauge.meta.physics, {
        triggerIgnition: !reducedMotion.matches,
        defaultSpecialActive: special?.id !== 'saab-night-panel' && special?.defaultActive,
        defaultNightPanelActive: special?.id === 'saab-night-panel' && special.defaultActive,
      });
      syncExhibit();
      renderHost.render(gauge, sim.getState());
    };
    if (reducedMotion.matches) {
      surfaces.forEach(surface => surface.getAnimations().forEach(animation => animation.cancel()));
      switchNow();
      root.classList.remove('is-switching');
      return;
    }
    root.classList.add('is-switching');
    const distance = Math.min(34, stage.clientWidth * .043) * direction;
    const exiting = surfaces.map(surface => {
      const current = getComputedStyle(surface);
      const frame = { opacity: current.opacity, transform: current.transform };
      surface.getAnimations().forEach(animation => animation.cancel());
      return surface.animate([frame, {
        opacity: 0,
        transform: `translateX(${-distance * (surface === canvas ? 1 : .32)}px)`,
      }], { duration: 175, easing: 'cubic-bezier(.45,0,.72,.38)', fill: 'forwards' });
    });
    switchTimer = window.setTimeout(() => {
      switchNow();
      exiting.forEach(animation => animation.cancel());
      const settling = surfaces.map(surface => surface.animate([{
        opacity: 0,
        transform: `translateX(${distance * (surface === canvas ? 1 : .32)}px)`,
      }, { opacity: 1, transform: 'translateX(0)' }], {
        duration: surface === canvas ? 430 : 350,
        easing: 'cubic-bezier(.18,.72,.24,1)',
      }));
      settling[0].finished.then(() => {
        if (cycle === switchCycle) root.classList.remove('is-switching');
      }, () => {});
    }, 175);
  }

  function stepExhibit(delta: number) {
    selectExhibit((pendingIndex ?? index) + delta, delta);
  }

  function refreshCollection(entering = false) {
    const query = search.value.trim().toLocaleLowerCase();
    thumbnails.disconnect();
    tiles.replaceChildren();
    tiles.scrollTop = 0;
    ordered.forEach(({ meta }, i) => {
      if (selectedHall && selectedHall !== meta.hall) return;
      if (decadePicker.value && decadePicker.value !== meta.decade) return;
      if (query && ![meta.name.zh, meta.name.en, modelTitle(meta, 'zh'), modelTitle(meta, 'en')].some(value => value.toLocaleLowerCase().includes(query))) return;
      const button = document.createElement('button');
      const thumbnail = document.createElement('canvas');
      const caption = document.createElement('span');
      const number = document.createElement('span');
      const name = document.createElement('span');
      button.type = 'button';
      thumbnail.dataset.thumbnail = String(i);
      thumbnail.setAttribute('aria-hidden', 'true');
      caption.className = 'chrono-tile-label';
      number.className = 'chrono-tile-number';
      number.textContent = meta.archiveNo;
      const exhibitTitle = locale === 'zh' ? meta.name.zh : shortName(meta);
      name.textContent = exhibitTitle;
      caption.append(number, name);
      button.append(thumbnail, caption);
      button.setAttribute('aria-label', `${meta.archiveNo} ${exhibitTitle} · ${modelTitle(meta, locale)}`);
      button.setAttribute('aria-current', String(i === index));
      button.addEventListener('click', () => selectExhibit(i));
      tiles.append(button);
      thumbnails.observe(thumbnail);
    });
    const count = tiles.children.length;
    const total = locale === 'zh' ? `${count} 座` : `${count} exhibits`;
    get('collection-count').textContent = count === ordered.length ? total : `${count} / ${ordered.length}`;
    if (!count) tiles.textContent = copy('没有匹配的展品');
    if (count && !reducedMotion.matches) {
      tiles.getAnimations().forEach(animation => animation.cancel());
      tiles.animate([
        { opacity: entering ? 0 : .5, transform: `translateY(${entering ? 12 : 5}px)` },
        { opacity: 1, transform: 'translateY(0)' },
      ], { duration: entering ? 390 : 230, delay: entering ? 105 : 0, easing: 'cubic-bezier(.19,.75,.28,1)', fill: 'backwards' });
    }
  }

  function closePanel(immediate = false) {
    if (!activePanel) return;
    const closing = activePanel;
    const name = closing.dataset.panel;
    if (name === 'compare' && compareHeld) {
      compareHeld = false;
      stageBus.throttle(false);
    }
    if (name === 'collection') {
      thumbnails.disconnect();
      collectionButton.setAttribute('aria-expanded', 'false');
    }
    activePanel = null;
    delete root.dataset.overlay;
    panelTrigger?.focus({ preventScroll: true });
    panelTrigger = null;
    showChrome();
    const finish = () => {
      if (activePanel === closing || signal.aborted) return;
      closing.hidden = true;
      closing.inert = false;
      if (name === 'collection') tiles.replaceChildren();
      if (closing.querySelector('[data-panel-content]') && !activePanel?.querySelector('[data-panel-content]')) hooks.onPanel(null);
    };
    const currentStyle = getComputedStyle(closing);
    const origin = { transform: currentStyle.transform, opacity: currentStyle.opacity };
    closing.getAnimations().forEach(animation => animation.cancel());
    if (immediate || reducedMotion.matches) {
      finish();
      return;
    }
    const offset = name === 'dossier' ? 'translateX(18px)' : name === 'collection' ? 'translateY(92%)' : 'translateY(8px)';
    closing.inert = true;
    const exit = closing.animate([
      origin,
      { transform: offset, opacity: 0 },
    ], { duration: name === 'collection' ? 365 : 170, easing: 'cubic-bezier(.43,.02,.69,.68)', fill: 'forwards' });
    exit.finished.then(() => { finish(); exit.cancel(); }, () => {});
  }

  function openPanel(name: string, source?: HTMLElement) {
    const panel = panels.find(element => element.dataset.panel === name);
    if (!panel) return;
    closePanel(true);
    if (activeSpot) hideSpot();
    setHeld(false);
    activePanel = panel;
    root.dataset.overlay = name;
    panelTrigger = source ?? root.querySelector<HTMLElement>(`[data-open=${name}]`);
    panel.getAnimations().forEach(animation => animation.cancel());
    panel.hidden = false;
    panel.inert = false;
    if (name === 'collection') {
      collectionButton.setAttribute('aria-expanded', 'true');
      refreshCollection(true);
    }
    const content = panel.querySelector<HTMLElement>('[data-panel-content]');
    if (content) hooks.onPanel(content);
    panel.querySelector('button')?.focus({ preventScroll: true });
    if (!reducedMotion.matches) {
      const offset = name === 'dossier' ? 'translateX(20px)' : name === 'collection' ? 'translateY(68%)' : 'translateY(11px)';
      panel.animate([{ transform: offset, opacity: .3 }, { transform: 'translate(0)', opacity: 1 }], { duration: name === 'collection' ? 510 : 230, easing: 'cubic-bezier(.17,.82,.26,1)' });
      if (name === 'collection') {
        panel.querySelectorAll('.chrono-collection-head, .chrono-filters').forEach((row, i) => {
          row.getAnimations().forEach(animation => animation.cancel());
          row.animate([{ transform: 'translateY(7px)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], {
            duration: 320, delay: 52 + 42 * i, easing: 'cubic-bezier(.2,.7,.25,1)', fill: 'backwards',
          });
        });
      }
    }
  }

  function bindPress(element: HTMLElement, canSwipe: boolean) {
    let pointer: { id: number; x: number; y: number; swiped: boolean } | null = null;
    let timer = 0;
    element.addEventListener('pointerdown', event => {
      if (pointer || event.button !== 0 || activePanel || root.classList.contains('is-switching')) return;
      pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, swiped: false };
      element.setPointerCapture(event.pointerId);
      if (canSwipe) timer = window.setTimeout(() => { if (!signal.aborted) setHeld(true); }, 140);
      else setHeld(true);
    });
    element.addEventListener('pointermove', event => {
      if (!pointer || pointer.id !== event.pointerId || !canSwipe) return;
      const horizontal = event.clientX - pointer.x;
      const vertical = event.clientY - pointer.y;
      if (!pointer.swiped && Math.abs(horizontal) > Math.max(12, Math.abs(vertical) * 1.2)) {
        pointer.swiped = true;
        clearTimeout(timer);
        setHeld(false);
        root.classList.add('is-dragging');
      }
      if (pointer.swiped && !reducedMotion.matches) {
        const travel = Math.max(-48, Math.min(48, horizontal * .37));
        element.style.transform = `translateX(${travel}px)`;
      }
    });
    function release(event: PointerEvent) {
      if (!pointer || pointer.id !== event.pointerId) return;
      const shift = event.clientX - pointer.x;
      const swipe = pointer.swiped && Math.abs(shift) > (event.pointerType === 'mouse' ? 54 : 35) && event.type === 'pointerup';
      const dragged = element.style.transform;
      pointer = null;
      clearTimeout(timer);
      setHeld(false);
      root.classList.remove('is-dragging');
      if (swipe) {
        stepExhibit(shift < 0 ? 1 : -1);
        element.style.removeProperty('transform');
      } else if (dragged) {
        element.style.removeProperty('transform');
        element.animate([{ transform: dragged }, { transform: 'none' }], { duration: 175, easing: 'ease-out' });
      }
    }
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) element.addEventListener(type, release);
  }

  for (const { id, label } of [{ id: '', label: '全部' }, ...HALLS_META.map(hall => ({ id: hall.id, label: `Hall ${hall.roman}` }))]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    if (!id) button.dataset.copy = label;
    else button.dataset.hallId = id;
    button.setAttribute('aria-pressed', String(id === selectedHall));
    button.addEventListener('click', () => {
      selectedHall = id;
      hallTabs.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-pressed', 'true');
      refreshCollection();
    });
    hallTabs.append(button);
  }
  for (const decade of DECADES) decadePicker.add(new Option(`${decade.slice(0, -1)} 年代`, decade));
  search.addEventListener('input', () => refreshCollection());
  decadePicker.addEventListener('change', () => refreshCollection());
  get('collection-backdrop').addEventListener('click', () => closePanel());
  root.querySelectorAll<HTMLButtonElement>('[data-open]').forEach(button => button.addEventListener('click', () => openPanel(button.dataset.open!, button)));
  root.querySelectorAll<HTMLButtonElement>('[data-locale]').forEach(button => button.addEventListener('click', () => syncLanguage(button.dataset.locale as Locale)));
  root.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => closePanel()));
  root.querySelectorAll<HTMLButtonElement>('[data-step]').forEach(button => button.addEventListener('click', () => stepExhibit(Number(button.dataset.step))));
  hudPin.addEventListener('click', () => {
    pinned = !pinned;
    hudPin.setAttribute('aria-pressed', String(pinned));
    syncControlLabels();
    showChrome();
  });
  get('hud-next').addEventListener('click', () => { setHudLine(lineIndex + 1, true); showChrome(); });
  get('ignite').addEventListener('click', () => { setHeld(false); sim.triggerIgnition(); });
  get('night').addEventListener('click', () => {
    night = !night;
    sim.setNightMode(night);
    get('night').setAttribute('aria-pressed', String(night));
    syncControlLabels();
    writeUrlState({ gauge: gauge.meta.id, night, view: aspect, lang: locale });
  });
  get('special').addEventListener('click', () => {
    if (gauge.meta.specialControl?.id === 'saab-night-panel') sim.toggleNightPanel();
    else sim.toggleSpecial();
    syncSpecialButton();
  });
  get('sound').addEventListener('click', () => {
    const enabled = sound.toggle();
    get('sound').setAttribute('aria-pressed', String(enabled));
    syncControlLabels();
  });
  const aspectPicker = get<HTMLSelectElement>('aspect');
  const nightButton = get('night');
  aspectPicker.value = aspect;
  nightButton.setAttribute('aria-pressed', String(night));
  root.classList.toggle('is-wide', aspect === 'cockpit-wide');
  function setAspect(next: AspectMode) {
    aspect = next;
    aspectPicker.value = aspect;
    root.classList.toggle('is-wide', aspect === 'cockpit-wide');
    sim.setAspectMode(aspect);
    updateHotspots();
  }
  aspectPicker.addEventListener('change', () => {
    setAspect(aspectPicker.value as AspectMode);
    writeUrlState({ gauge: gauge.meta.id, night, view: aspect, lang: locale });
  });
  const centerPicker = get<HTMLSelectElement>('center-mode');
  centerPicker.addEventListener('change', () => sim.setCenterMode(centerPicker.value as CenterMode));
  get('fullscreen').addEventListener('click', () => {
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    else if (root.requestFullscreen) void root.requestFullscreen().catch(() => {});
  });
  speedSlider.addEventListener('input', () => sim.setManualSpeed(speedSlider.valueAsNumber));
  rpmSlider.addEventListener('input', () => sim.setManualRpm(rpmSlider.valueAsNumber));
  hotspots.addEventListener('change', updateHotspots);
  root.addEventListener('pointermove', showChrome);
  root.addEventListener('pointerdown', event => {
    if (activeSpot && event.target instanceof Node && !activeSpot.contains(event.target)) hideSpot();
    showChrome();
  });
  root.addEventListener('focusin', showChrome);
  root.addEventListener('focusout', showChrome);
  bindPress(canvas, true);
  bindPress(rev, false);

  window.addEventListener('keydown', event => {
    if (event.metaKey || event.ctrlKey || event.altKey || (event.target instanceof Node && event.target !== document.body && !root.contains(event.target))) return;
    if (event.key === 'Escape') {
      closePanel();
      if (activeSpot) hideSpot();
      return;
    }
    if (isEditableTarget(event.target)) return;
    if (activePanel) {
      if (activePanel.dataset.panel === 'compare' && event.code === 'Space' && !(event.target instanceof HTMLElement && event.target.closest('button, a'))) {
        event.preventDefault();
        if (!compareHeld) { compareHeld = true; stageBus.throttle(true); }
      }
      return;
    }
    if (event.code === 'Space' && (!(event.target instanceof HTMLButtonElement) || event.target === rev)) {
      event.preventDefault();
      if (!spaceHeld && !root.classList.contains('is-switching')) { spaceHeld = true; setHeld(true); }
    }
    if (event.repeat) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      stepExhibit(event.key === 'ArrowLeft' ? -1 : 1);
    } else if (event.key.toLowerCase() === 'g') openPanel('collection');
    else if (event.key.toLowerCase() === 'd') openPanel('dossier');
    else if (event.key.toLowerCase() === 'i') get('ignite').click();
    else if (event.key.toLowerCase() === 'n') get('night').click();
    else if (event.key.toLowerCase() === 'f') get('fullscreen').click();
    else if (event.key.toLowerCase() === 'w') {
      setAspect(aspect === 'gallery' ? 'cockpit-wide' : 'gallery');
      writeUrlState({ gauge: gauge.meta.id, night, view: aspect, lang: locale });
    }
  }, { signal });
  window.addEventListener('keyup', event => {
    if (event.code === 'Space' && spaceHeld) { spaceHeld = false; setHeld(false); }
    if (event.code === 'Space' && compareHeld) { compareHeld = false; stageBus.throttle(false); }
  }, { signal });
  function releaseInput() {
    spaceHeld = false;
    setHeld(false);
    if (compareHeld) { compareHeld = false; stageBus.throttle(false); }
  }
  window.addEventListener('blur', releaseInput, { signal });
  window.addEventListener('popstate', () => {
    const state = readUrlState();
    clearTimeout(switchTimer);
    switchTimer = 0;
    pendingIndex = null;
    switchCycle++;
    [canvas, plate, area].forEach(surface => surface.getAnimations().forEach(animation => animation.cancel()));
    root.classList.remove('is-switching');
    index = Math.max(0, ordered.findIndex(item => item.meta.id === state.gauge));
    gauge = ordered[index];
    const feature = gauge.meta.specialControl;
    sim.setProfile(gauge.meta.physics, {
      defaultSpecialActive: feature?.id !== 'saab-night-panel' && feature?.defaultActive,
      defaultNightPanelActive: feature?.id === 'saab-night-panel' && feature.defaultActive,
    });
    night = state.night;
    nightButton.setAttribute('aria-pressed', String(night));
    sim.setNightMode(night);
    setAspect(state.view);
    syncLanguage(state.lang);
  }, { signal });
  document.addEventListener('visibilitychange', () => { if (document.hidden) releaseInput(); }, { signal });
  const hotspotObserver = new ResizeObserver(updateHotspots);
  hotspotObserver.observe(canvas);
  const stageSizer = createStageSizer();
  const stageObserver = new ResizeObserver(positionStage);
  for (const element of [root, stageSizer, dock]) stageObserver.observe(element);
  const windObserver = new ResizeObserver(() => airflow.resize(root.clientWidth, root.clientHeight));
  windObserver.observe(root);
  const captionInterval = window.setInterval(() => {
    if (!document.hidden && !root.matches('.is-idle, .is-switching') && !activePanel && !held && !reducedMotion.matches) setHudLine(lineIndex + 1, true);
  }, 5400);

  let lastFrame = performance.now();
  let lastReadout = 0;
  let frame = 0;
  function tick(now: number) {
    const dt = Math.min((now - lastFrame) / 1000, .05);
    const state = sim.step(dt);
    lastFrame = now;
    if (activePanel?.dataset.panel !== 'compare') renderHost.render(gauge, state);
    if (!reducedMotion.matches) airflow.render(dt, state.speedKmh);
    if (sound.isEnabled()) sound.update(state);
    if (now - lastReadout > 100) {
      lastReadout = now;
      readout.textContent = `${Math.round(state.speedKmh)} km/h   ·   ${Math.round(state.rpm)} rpm   ·   ${state.gear}`;
      root.style.setProperty('--rev', String(Math.min(1, state.throttle * state.rpm / gauge.meta.physics.redlineRpm)));
    }
    frame = requestAnimationFrame(tick);
  }

  syncLanguage(locale);
  showChrome();
  frame = requestAnimationFrame(tick);

  return () => {
    lifecycle.abort();
    clearTimeout(idleTimer);
    clearTimeout(switchTimer);
    clearInterval(captionInterval);
    cancelAnimationFrame(frame);
    thumbnails.disconnect();
    hotspotObserver.disconnect();
    stageObserver.disconnect();
    windObserver.disconnect();
    renderHost.dispose();
    sound.dispose();
  };
}
