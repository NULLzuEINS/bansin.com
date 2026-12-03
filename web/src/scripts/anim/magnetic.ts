/** Magnetischer Button: folgt dem Zeiger leicht, Label mit Parallax-Versatz. */
import { gsap } from '../core/motion';
import { isCoarsePointer } from '../core/env';
import type { Mount } from '../core/app';

const mountMagnetic: Mount = (el, { reduced }) => {
  if (reduced || isCoarsePointer()) return;
  const label = el.querySelector<HTMLElement>('[data-magnetic-label]');
  const x = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
  const y = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
  const lx = label ? gsap.quickTo(label, 'x', { duration: 0.6, ease: 'power3.out' }) : null;
  const ly = label ? gsap.quickTo(label, 'y', { duration: 0.6, ease: 'power3.out' }) : null;
  const move = (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    x(dx * 0.3);
    y(dy * 0.35);
    lx?.(dx * 0.12);
    ly?.(dy * 0.12);
  };
  const leave = () => {
    x(0);
    y(0);
    lx?.(0);
    ly?.(0);
  };
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerleave', leave);
  return () => {
    el.removeEventListener('pointermove', move);
    el.removeEventListener('pointerleave', leave);
  };
};

export default mountMagnetic;
