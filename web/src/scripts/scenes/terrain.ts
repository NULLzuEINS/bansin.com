/**
 * CPU-Spiegel der Strand-Höhenfunktion aus sand.vert. Wird gebraucht, um
 * Strandhafer, Bohlenweg und Strandkörbe exakt auf den Sand zu setzen.
 * Änderungen hier MÜSSEN in sand.vert / noise.glsl nachgezogen werden.
 */
export const SHORE = 8;

const fract = (v: number) => v - Math.floor(v);

function hash(x: number, y: number): number {
  let px = fract(x * 123.34);
  let py = fract(y * 456.21);
  const d = px * (px + 45.32) + py * (py + 45.32);
  px += d;
  py += d;
  return fract(px * py);
}

function vnoise(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash(ix, iy) + (hash(ix + 1, iy) - hash(ix, iy)) * ux;
  const b = hash(ix, iy + 1) + (hash(ix + 1, iy + 1) - hash(ix, iy + 1)) * ux;
  return a + (b - a) * uy;
}

function fbm(x: number, y: number): number {
  let v = 0;
  let a = 0.5;
  for (let i = 0; i < 5; i++) {
    v += a * vnoise(x, y);
    x *= 2.03;
    y *= 2.03;
    a *= 0.5;
  }
  return v;
}

const smoothstep = (e0: number, e1: number, x: number) => {
  const t = Math.min(Math.max((x - e0) / (e1 - e0), 0), 1);
  return t * t * (3 - 2 * t);
};

export function sandHeight(x: number, z: number): number {
  const shore = SHORE + Math.sin(x * 0.04) * 2;
  const base = (z - shore) * 0.07 - 0.3;
  const gap = 1 - 0.85 * Math.exp(-(x * x) / 40);
  const ridge = Math.exp(-(((z - 32) / 5.5) ** 2)) * 2.8 * gap * (0.85 + 0.15 * Math.sin(x * 0.13));
  const lumps = (fbm(x * 0.08, z * 0.08) - 0.5) * 0.9 * smoothstep(14, 26, z);
  return base + ridge + lumps;
}

/** Deterministischer PRNG (mulberry32) – gleiche Szene bei jedem Besuch. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
