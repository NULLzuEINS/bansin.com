/** Zahlen zählen beim Erscheinen hoch (tabellarische Ziffern, kein Layout-Springen). */
import { gsap } from '../core/motion';
import type { Mount } from '../core/app';

const mountCounter: Mount = (el, { reduced }) => {
  if (reduced) return;
  for (const n of el.querySelectorAll<HTMLElement>('[data-count]')) {
    const target = Number(n.dataset.count);
    const obj = { v: 0 };
    gsap.to(obj, {
      v: target,
      duration: 2.2,
      ease: 'expo.out',
      scrollTrigger: { trigger: n, start: 'top 90%', once: true },
      onUpdate: () => {
        n.textContent = Math.round(obj.v).toLocaleString('de-DE');
      },
    });
  }
};

export default mountCounter;
