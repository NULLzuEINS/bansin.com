/**
 * Typografische Reveals: Zeilen gleiten aus einer Maske (SplitText, mask: 'lines').
 * `data-reveal="lines|words|fade"` steuert die Granularität.
 */
import { gsap, SplitText } from '../core/motion';
import type { Mount } from '../core/app';

const mountReveal: Mount = (el, { reduced }) => {
  if (reduced) return;
  const targets = el.matches('[data-reveal]') ? [el] : [...el.querySelectorAll<HTMLElement>('[data-reveal]')];
  const splits: SplitText[] = [];

  for (const t of targets) {
    const mode = t.dataset.reveal ?? 'lines';
    const delay = Number(t.dataset.delay ?? 0);
    const scrollTrigger = { trigger: t, start: 'top 85%', once: true };
    if (mode === 'fade') {
      gsap.from(t, { autoAlpha: 0, y: 40, duration: 1.4, delay, ease: 'power3.out', scrollTrigger });
      continue;
    }
    const split = SplitText.create(t, {
      type: mode === 'words' ? 'words,lines' : 'lines',
      mask: 'lines',
      linesClass: 'split-line',
      aria: 'auto',
      autoSplit: true,
      onSplit(self) {
        const parts = mode === 'words' ? self.words : self.lines;
        return gsap.from(parts, {
          yPercent: 110,
          duration: 1.3,
          delay,
          stagger: mode === 'words' ? 0.035 : 0.09,
          ease: 'expo.out',
          scrollTrigger,
        });
      },
    });
    splits.push(split);
  }
  return () => splits.forEach((s) => s.revert());
};

export default mountReveal;
