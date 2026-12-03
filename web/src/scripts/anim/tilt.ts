/**
 * Microinteraction: Karten neigen sich zum Zeiger, ein Lichtreflex folgt.
 * Nur für feine Zeiger (Maus/Trackpad) – auf Touch bewusst aus.
 */
import { gsap } from '../core/motion';
import { isCoarsePointer } from '../core/env';
import type { Mount } from '../core/app';

const mountTilt: Mount = (el, { reduced }) => {
  if (reduced || isCoarsePointer()) return;
  const cards = [...el.querySelectorAll<HTMLElement>('[data-tilt]')];
  const offs: Array<() => void> = [];
  for (const card of cards) {
    const rx = gsap.quickTo(card, 'rotationX', { duration: 0.8, ease: 'power3.out' });
    const ry = gsap.quickTo(card, 'rotationY', { duration: 0.8, ease: 'power3.out' });
    gsap.set(card, { transformPerspective: 900 });
    const move = (e: PointerEvent) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      ry((x - 0.5) * 10);
      rx(-(y - 0.5) * 8);
      card.style.setProperty('--gx', `${x * 100}%`);
      card.style.setProperty('--gy', `${y * 100}%`);
    };
    const leave = () => {
      rx(0);
      ry(0);
    };
    card.addEventListener('pointermove', move);
    card.addEventListener('pointerleave', leave);
    offs.push(() => {
      card.removeEventListener('pointermove', move);
      card.removeEventListener('pointerleave', leave);
    });
  }
  return () => offs.forEach((f) => f());
};

export default mountTilt;
