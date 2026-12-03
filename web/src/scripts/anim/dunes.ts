/**
 * Dünen-Parallax: mehrere SVG-Ebenen, gepinnt und gescrubbt.
 * `data-depth` (0…1) bestimmt, wie stark eine Ebene wandert – vorne am meisten.
 * Strandhafer-Büschel wiegen sich unabhängig davon im Wind.
 */
import { gsap, SplitText } from '../core/motion';
import type { Mount } from '../core/app';

const mountDunes: Mount = (el, { reduced }) => {
  const layers = [...el.querySelectorAll<HTMLElement | SVGElement>('[data-depth]')];
  const tufts = [...el.querySelectorAll<SVGGElement>('[data-tuft]')];
  const sun = el.querySelector<SVGElement>('[data-sun]');
  const headline = el.querySelector<HTMLElement>('[data-dunes-headline]');
  const copy = el.querySelectorAll<HTMLElement>('[data-dunes-copy]');

  if (reduced) return;

  // Wind im Strandhafer – leicht versetzte Phasen, Drehpunkt am Boden
  tufts.forEach((t, i) => {
    gsap.set(t, { transformOrigin: '50% 100%' });
    gsap.to(t, {
      rotation: gsap.utils.random(3, 7),
      skewX: gsap.utils.random(4, 9),
      duration: gsap.utils.random(1.6, 2.6),
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1,
      delay: i * 0.13,
    });
  });

  const split = headline ? SplitText.create(headline, { type: 'lines', mask: 'lines', linesClass: 'split-line', aria: 'auto' }) : null;

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: el, start: 'top top', end: '+=180%', pin: true, scrub: 1 },
  });
  for (const layer of layers) {
    const depth = Number((layer as HTMLElement).dataset.depth ?? 0.5);
    tl.fromTo(layer, { yPercent: depth * 18 }, { yPercent: -depth * 22, scale: 1 + depth * 0.08, duration: 1 }, 0);
  }
  if (sun) tl.fromTo(sun, { yPercent: 40 }, { yPercent: -50, duration: 1 }, 0);
  if (split) tl.from(split.lines, { yPercent: 110, duration: 0.3, stagger: 0.06, ease: 'power3.out' }, 0.05);
  tl.from(copy, { autoAlpha: 0, y: 40, duration: 0.25, stagger: 0.08, ease: 'power2.out' }, 0.35);

  return () => split?.revert();
};

export default mountDunes;
