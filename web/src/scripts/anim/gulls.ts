/**
 * Möwen-Schwarm als DOM-SVG-Ebene: jede Möwe fliegt eine eigene, leicht
 * wellige Bahn, Flügelschlag per scaleY, Tiefe über Größe/Unschärfe/Deckkraft.
 */
import { gsap } from '../core/motion';
import type { Mount } from '../core/app';

const GULL = `<svg viewBox="0 0 60 24" aria-hidden="true" focusable="false"><path d="M2 14 C 12 2, 22 4, 30 16 C 38 4, 48 2, 58 14" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const mountGulls: Mount = (el, { reduced }) => {
  const count = Number(el.dataset.count ?? 6);
  const flock: HTMLElement[] = [];
  for (let i = 0; i < count; i++) {
    const g = document.createElement('div');
    const depth = gsap.utils.random(0.25, 1);
    g.className = 'absolute left-0 top-0 will-change-transform';
    g.style.width = `${28 + depth * 46}px`;
    g.style.opacity = String(0.35 + depth * 0.6);
    g.style.filter = depth < 0.45 ? 'blur(1px)' : 'none';
    g.style.color = 'var(--gull-color, #1c2a33)';
    g.innerHTML = GULL;
    el.appendChild(g);
    flock.push(g);
  }

  const w = () => el.clientWidth;
  const h = () => el.clientHeight;

  if (reduced) {
    flock.forEach((g, i) => gsap.set(g, { x: (w() / (count + 1)) * (i + 1), y: h() * (0.15 + ((i * 37) % 50) / 100) }));
    return () => flock.forEach((g) => g.remove());
  }

  flock.forEach((g, i) => {
    const svg = g.firstElementChild as SVGElement;
    const speed = gsap.utils.random(0.8, 1.3);
    gsap.to(svg, {
      scaleY: -0.55,
      transformOrigin: '50% 70%',
      duration: 0.32 / speed,
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1,
      repeatDelay: gsap.utils.random(0, 0.6),
    });
    const fly = () => {
      const y0 = h() * gsap.utils.random(0.05, 0.55);
      const dir = Math.random() > 0.3 ? 1 : -1;
      const tl = gsap.timeline({ onComplete: fly, delay: i === 0 ? 0 : gsap.utils.random(0, 6) });
      tl.fromTo(
        g,
        { x: dir > 0 ? -120 : w() + 120, y: y0, scaleX: dir },
        { x: dir > 0 ? w() + 120 : -120, duration: gsap.utils.random(14, 24) / speed, ease: 'none' },
      );
      tl.to(g, { y: y0 + gsap.utils.random(-60, 60), duration: 3, ease: 'sine.inOut', yoyo: true, repeat: 5 }, 0);
    };
    fly();
  });

  return () => flock.forEach((g) => g.remove());
};

export default mountGulls;
