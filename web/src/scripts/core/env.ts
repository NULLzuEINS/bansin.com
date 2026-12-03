/**
 * Laufzeit-Umgebung: Reduced Motion, Geräteklasse und Render-Qualität.
 * Alle Szenen lesen ihre Budgets ausschließlich von hier – so bleibt das
 * Tuning für Mobile/Low-End an einer Stelle.
 */

export type QualityTier = 'low' | 'medium' | 'high';

const reducedQuery = typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

export const prefersReducedMotion = (): boolean => reducedQuery?.matches ?? false;

export const isCoarsePointer = (): boolean => window.matchMedia('(pointer: coarse)').matches;

/** Grobe, synchrone Heuristik; wird im Betrieb über den FPS-Governor nachjustiert. */
export function detectQuality(): QualityTier {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return 'low';
  const cores = nav.hardwareConcurrency ?? 4;
  const memory = nav.deviceMemory ?? 4;
  const small = Math.min(window.innerWidth, window.innerHeight) < 600;
  if (cores <= 4 || memory <= 2) return 'low';
  if (small || isCoarsePointer() || memory <= 4) return 'medium';
  return 'high';
}

export const qualityBudget = {
  low: { dpr: 1, oceanSegments: 96, grass: 900, antialias: false, gulls: 3 },
  medium: { dpr: 1.5, oceanSegments: 160, grass: 2600, antialias: true, gulls: 5 },
  high: { dpr: 2, oceanSegments: 256, grass: 6000, antialias: true, gulls: 7 },
} as const satisfies Record<QualityTier, unknown>;

export function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') ?? c.getContext('webgl'));
  } catch {
    return false;
  }
}

/**
 * FPS-Governor: misst die Bildrate und senkt die Pixel-Ratio stufenweise,
 * wenn das Gerät das Ziel (≈ 50 fps) dauerhaft verfehlt. Hebt nie über das Budget.
 */
export class FpsGovernor {
  private frames = 0;
  private last = performance.now();
  constructor(
    private dpr: number,
    private readonly minDpr: number,
    private readonly apply: (dpr: number) => void,
  ) {}

  tick(): void {
    this.frames++;
    const now = performance.now();
    const elapsed = now - this.last;
    if (elapsed < 1000) return;
    const fps = (this.frames * 1000) / elapsed;
    this.frames = 0;
    this.last = now;
    if (fps < 48 && this.dpr > this.minDpr) {
      this.dpr = Math.max(this.minDpr, this.dpr - 0.25);
      this.apply(this.dpr);
    }
  }
}
