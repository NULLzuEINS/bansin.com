/**
 * Seiten-Lebenszyklus für Astro View Transitions.
 *
 * Komponenten deklarieren ihr Verhalten per `data-module="name"`. Der Loader
 * importiert das Modul erst, wenn das Element (fast) sichtbar ist – three.js
 * landet so nie im initialen Bundle. Vor jedem Seitenwechsel werden alle
 * Module samt GSAP-Context sauber abgebaut (keine verwaisten ScrollTrigger,
 * WebGL-Kontexte oder Listener).
 */
import { gsap, ScrollTrigger, initSmoothScroll, resetScroll } from './motion';
import { prefersReducedMotion } from './env';

export type Cleanup = () => void;
export interface ModuleApi {
  reduced: boolean;
}
export type Mount = (el: HTMLElement, api: ModuleApi) => Cleanup | void;

const registry: Record<string, () => Promise<{ default: Mount }>> = {
  hero: () => import('../scenes/hero'),
  reveal: () => import('../anim/reveal'),
  scrubtext: () => import('../anim/scrubtext'),
  dunes: () => import('../anim/dunes'),
  counter: () => import('../anim/counter'),
  strandkorb: () => import('../scenes/strandkorb-stage'),
  daycycle: () => import('../scenes/daycycle'),
  tilt: () => import('../anim/tilt'),
  magnetic: () => import('../anim/magnetic'),
  gulls: () => import('../anim/gulls'),
  surf: () => import('../anim/surf-audio'),
};

let cleanups: Cleanup[] = [];
let observer: IntersectionObserver | null = null;

async function mount(el: HTMLElement): Promise<void> {
  const names = (el.dataset.module ?? '').split(/\s+/).filter(Boolean);
  for (const name of names) {
    const load = registry[name];
    if (!load) {
      console.warn(`[app] unbekanntes Modul "${name}"`);
      continue;
    }
    try {
      const { default: fn } = await load();
      // Element wurde während des Imports durch einen Seitenwechsel entfernt.
      if (!el.isConnected) return;
      const ctx = gsap.context(() => {}, el);
      let dispose: Cleanup | void = undefined;
      ctx.add(() => {
        dispose = fn(el, { reduced: prefersReducedMotion() });
      });
      cleanups.push(() => {
        (dispose as Cleanup | void)?.();
        ctx.revert();
      });
      // Pins können in beliebiger Reihenfolge entstehen – nach DOM-Position sortieren.
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    } catch (err) {
      // Ein defektes Modul darf die Seite nie blockieren – Inhalt ist immer statisch lesbar.
      console.error(`[app] Modul "${name}" fehlgeschlagen`, err);
    }
  }
}

/** Film-Korn als einmalig erzeugte Rausch-Kachel (kein Bild-Download). */
function ensureGrain(): void {
  const root = document.documentElement;
  if (root.style.getPropertyValue('--grain-url')) return;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  if (!ctx) return;
  const img = ctx.createImageData(128, 128);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.random() * 255;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  root.style.setProperty('--grain-url', `url(${c.toDataURL()})`);
}

async function maybeStudio(): Promise<void> {
  // Theatre.js Studio nur lokal mit ?studio – landet nie im Produktions-Bundle.
  if (!import.meta.env.DEV || !new URLSearchParams(location.search).has('studio')) return;
  const { default: studio } = await import('@theatre/studio');
  studio.initialize();
}

async function start(): Promise<void> {
  document.documentElement.classList.add('js');
  ensureGrain();
  initSmoothScroll();
  await maybeStudio();

  const elements = [...document.querySelectorAll<HTMLElement>('[data-module]')];
  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer?.unobserve(entry.target);
        void mount(entry.target as HTMLElement);
      }
    },
    { rootMargin: '60% 0px' },
  );
  for (const el of elements) {
    if (el.dataset.load === 'eager') void mount(el);
    else observer.observe(el);
  }
}

function stop(): void {
  observer?.disconnect();
  observer = null;
  for (const fn of cleanups.splice(0)) fn();
  ScrollTrigger.getAll().forEach((t) => t.kill());
}

document.addEventListener('astro:page-load', () => void start());
document.addEventListener('astro:before-swap', () => {
  stop();
});
document.addEventListener('astro:after-swap', () => resetScroll());
