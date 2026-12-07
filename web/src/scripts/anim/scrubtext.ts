/**
 * Lesetext, der sich Wort für Wort „belichtet“ – an die Scrollposition gekoppelt.
 * Ohne JS / bei Reduced Motion bleibt der Text voll deckend.
 */
import { gsap, SplitText } from '../core/motion';
import type { Mount } from '../core/app';

const mountScrubText: Mount = (el, { reduced }) => {
  if (reduced) return;
  const split = SplitText.create(el, { type: 'words', aria: 'auto' });
  gsap.fromTo(
    split.words,
    { opacity: 0.14 },
    {
      opacity: 1,
      ease: 'none',
      stagger: 0.08,
      scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true },
    },
  );
  return () => split.revert();
};

export default mountScrubText;
