import { useEffect, useRef, type RefObject } from 'react';
import { GAUGES } from '../gauges/registry';
import type { GaugeDefinition } from '../gauges/types';
import type { TelemetrySimulator } from '../engine/physics';

/* ───────────────────────────────────────────────────────────────
   Shared stage plumbing: visibility-gated rAF loops, a tiny
   keyboard/throttle bus, exhibit-special-control helpers.
   ─────────────────────────────────────────────────────────────── */

export type StageId = 'hero' | 'cockpit' | 'compare';

export interface StageHandle {
  setThrottle(held: boolean): void;
  ignite(): void;
}

const handles = new Map<StageId, StageHandle>();
const areas = new Map<StageId, number>();
const PRIORITY: StageId[] = ['cockpit', 'compare', 'hero'];

export const stageBus = {
  register(id: StageId, handle: StageHandle): () => void {
    handles.set(id, handle);
    return () => {
      if (handles.get(id) === handle) handles.delete(id);
      areas.delete(id);
    };
  },
  setArea(id: StageId, area: number): void {
    areas.set(id, area);
  },
  /** The registered stage that currently owns the most on-screen pixels. */
  active(): StageId | null {
    let best: StageId | null = null;
    let bestArea = 1;
    for (const id of PRIORITY) {
      if (!handles.has(id)) continue;
      const a = areas.get(id) ?? 0;
      if (a > bestArea) {
        best = id;
        bestArea = a;
      }
    }
    return best;
  },
  throttle(held: boolean): void {
    if (!held) {
      handles.forEach((h) => h.setThrottle(false));
      return;
    }
    const id = stageBus.active();
    if (id) handles.get(id)?.setThrottle(true);
  },
  ignite(id?: StageId): void {
    const target = id ?? stageBus.active();
    if (target) handles.get(target)?.ignite();
  },
  has(id: StageId): boolean {
    return handles.has(id);
  },
};

/**
 * requestAnimationFrame loop that only runs while `ref` is on-screen and the
 * tab is visible. Reports on-screen area to the stage bus when `id` is given.
 */
export function useVisibleLoop(
  ref: RefObject<Element | null>,
  onFrame: (dtSec: number, nowSec: number) => void,
  id?: StageId,
  enabled = true
): void {
  const cb = useRef(onFrame);
  cb.current = onFrame;

  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;

    let raf = 0;
    let last = 0;
    let visible = false;
    let running = false;

    const tick = (t: number) => {
      if (!running) return;
      raf = requestAnimationFrame(tick);
      const dt = last ? Math.min((t - last) / 1000, 0.1) : 1 / 60;
      last = t;
      cb.current(dt, t / 1000);
    };
    const start = () => {
      if (running || !visible || document.hidden) return;
      running = true;
      last = 0;
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const thresholds = Array.from({ length: 11 }, (_, i) => i / 10);
    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const e = entries[entries.length - 1];
              visible = e.isIntersecting;
              if (id) {
                stageBus.setArea(
                  id,
                  e.isIntersecting ? e.intersectionRect.width * e.intersectionRect.height : 0
                );
              }
              if (visible) start();
              else stop();
            },
            { threshold: thresholds, rootMargin: '80px 0px' }
          )
        : null;

    if (io) io.observe(el);
    else {
      visible = true;
      start();
    }

    const onVis = () => {
      if (document.hidden) stop();
      else start();
    };
    document.addEventListener('visibilitychange', onVis);

    return () => {
      stop();
      io?.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      if (id) stageBus.setArea(id, 0);
    };
  }, [ref, id, enabled]);
}

/* ── Exhibits ─────────────────────────────────────────────── */

let sortedCache: { len: number; list: GaugeDefinition[] } | null = null;

/** All exhibits ordered by archive number. */
export function getSortedGauges(): GaugeDefinition[] {
  if (!sortedCache || sortedCache.len !== GAUGES.length) {
    sortedCache = {
      len: GAUGES.length,
      list: [...GAUGES].sort((a, b) => a.meta.archiveNo.localeCompare(b.meta.archiveNo)),
    };
  }
  return sortedCache.list;
}

export function isNightPanelControl(g: GaugeDefinition): boolean {
  const id = g.meta.specialControl?.id ?? '';
  return /night|saab|panel/i.test(id) || /saab/i.test(g.meta.id);
}

export function readSpecial(sim: TelemetrySimulator, g: GaugeDefinition): boolean {
  if (!g.meta.specialControl) return false;
  return isNightPanelControl(g) ? sim.getState().nightPanelActive : sim.isSpecialActive();
}

export function writeSpecial(sim: TelemetrySimulator, g: GaugeDefinition, active: boolean): void {
  if (isNightPanelControl(g)) sim.setNightPanelActive(active);
  else sim.setSpecialActive(active);
}

/** Put a simulator into the right profile + defaults for an exhibit. */
export function configureSim(
  sim: TelemetrySimulator,
  g: GaugeDefinition,
  triggerIgnition: boolean
): void {
  const def = g.meta.specialControl?.defaultActive ?? false;
  const nightPanel = isNightPanelControl(g) && !!g.meta.specialControl;
  sim.setProfile(g.meta.physics, {
    triggerIgnition,
    defaultSpecialActive: nightPanel ? false : def,
    defaultNightPanelActive: nightPanel ? def : false,
  });
}

export function scrollToSection(id: string): void {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
}

export function isEditableTarget(t: EventTarget | null): boolean {
  if (!(t instanceof HTMLElement)) return false;
  if (t.isContentEditable) return true;
  const tag = t.tagName;
  if (tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (tag === 'INPUT') {
    const type = (t as HTMLInputElement).type;
    return !['range', 'checkbox', 'radio', 'button', 'submit'].includes(type);
  }
  return false;
}

/** Defensive wrapper: a misbehaving renderer must never take down the page. */
export function safeRender(fn: () => void, key: string): void {
  try {
    fn();
  } catch (err) {
    if (!reported.has(key)) {
      reported.add(key);
      console.error(`[CHRONO] renderer error in "${key}"`, err);
    }
  }
}
const reported = new Set<string>();

/** Shared pointer-hold handlers for throttle pads. */
export function holdHandlers(setHeld: (held: boolean) => void) {
  return {
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
      setHeld(true);
    },
    onPointerUp: () => setHeld(false),
    onPointerCancel: () => setHeld(false),
    onLostPointerCapture: () => setHeld(false),
    onContextMenu: (e: React.SyntheticEvent) => e.preventDefault(),
  };
}
