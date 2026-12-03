/**
 * Zentrale Motion-Infrastruktur: GSAP-Plugins, Lenis-Smooth-Scroll und
 * deren Synchronisation über einen einzigen Ticker (kein doppeltes rAF).
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { prefersReducedMotion } from './env';

gsap.registerPlugin(ScrollTrigger, SplitText);
ScrollTrigger.config({ ignoreMobileResize: true });
gsap.defaults({ ease: 'expo.out', duration: 1.2 });

let lenis: Lenis | null = null;

export function getLenis(): Lenis | null {
  return lenis;
}

/** Lenis nur ohne Reduced Motion – sonst bleibt das native Scrollen unangetastet. */
export function initSmoothScroll(): void {
  if (lenis || prefersReducedMotion()) return;
  lenis = new Lenis({
    lerp: 0.085,
    wheelMultiplier: 0.9,
    // Touch bleibt nativ: Momentum-Scrolling von iOS/Android ist besser als jede Emulation.
    syncTouch: false,
    anchors: true,
  });
  lenis.on('scroll', ScrollTrigger.update);
  // Nur lokal: erlaubt gezieltes Anspringen von Szenen beim Debuggen.
  if (import.meta.env.DEV) (window as unknown as { __lenis: Lenis }).__lenis = lenis;
  gsap.ticker.add((time) => lenis?.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

export function resetScroll(): void {
  if (lenis) {
    lenis.scrollTo(0, { immediate: true, force: true });
    lenis.resize();
  } else {
    window.scrollTo(0, 0);
  }
}

export { gsap, ScrollTrigger, SplitText };
