/**
 * Prozeduraler Strandkorb – komplett aus Primitiven und Canvas-Texturen,
 * also ohne GLTF-Download. Wird im Hero (mehrfach, aus der Distanz) und
 * in der Strandkorb-Bühne (einzeln, nah) verwendet.
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const STRIPES = {
  ostseeblau: '#1f5f86',
  klatschmohn: '#d9472f',
  seegras: '#5e7d4b',
  sonnengelb: '#e3a72f',
} as const;
export type StripeName = keyof typeof STRIPES;

let wickerTex: THREE.CanvasTexture | null = null;
const stripeCache = new Map<string, THREE.CanvasTexture>();
let shadowTex: THREE.CanvasTexture | null = null;

function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

/** Korbgeflecht in Weiß (wie die Strandkörbe in Bansin): versetzte Flechtreihen mit Licht/Schatten je Strang. */
function getWicker(): THREE.CanvasTexture {
  if (wickerTex) return wickerTex;
  const [c, ctx] = canvas(256, 256);
  ctx.fillStyle = '#e6e4de';
  ctx.fillRect(0, 0, 256, 256);
  const rowH = 16;
  const cellW = 22;
  for (let row = 0; row < 256 / rowH; row++) {
    const offset = row % 2 ? cellW / 2 : 0;
    for (let x = -cellW; x < 256 + cellW; x += cellW) {
      const g = ctx.createLinearGradient(0, row * rowH, 0, row * rowH + rowH);
      g.addColorStop(0, '#dcd9d1');
      g.addColorStop(0.45, '#ffffff');
      g.addColorStop(1, '#c4c0b6');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(x + offset + 1, row * rowH + 1.5, cellW - 2, rowH - 3, 6);
      ctx.fill();
    }
  }
  // Senkrechte Staken, die das Geflecht durchziehen
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = '#7c776c';
  for (let x = 0; x < 256; x += cellW / 2) ctx.fillRect(x, 0, 1, 256);
  ctx.globalAlpha = 1;
  wickerTex = new THREE.CanvasTexture(c);
  wickerTex.wrapS = wickerTex.wrapT = THREE.RepeatWrapping;
  wickerTex.repeat.set(3, 2);
  wickerTex.colorSpace = THREE.SRGBColorSpace;
  wickerTex.anisotropy = 4;
  return wickerTex;
}

/** Markisenstoff: Farbe/Weiß im Wechsel, mit feiner Webstruktur. */
function getStripes(color: string): THREE.CanvasTexture {
  const cached = stripeCache.get(color);
  if (cached) return cached;
  const [c, ctx] = canvas(256, 64);
  const n = 9;
  const w = 256 / n;
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = i % 2 ? '#f4efe4' : color;
    ctx.fillRect(i * w, 0, w + 1, 64);
  }
  const img = ctx.getImageData(0, 0, 256, 64);
  for (let i = 0; i < img.data.length; i += 4) {
    const n2 = (Math.random() - 0.5) * 14;
    img.data[i] = (img.data[i] ?? 0) + n2;
    img.data[i + 1] = (img.data[i + 1] ?? 0) + n2;
    img.data[i + 2] = (img.data[i + 2] ?? 0) + n2;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  stripeCache.set(color, tex);
  return tex;
}

export function getContactShadow(): THREE.CanvasTexture {
  if (shadowTex) return shadowTex;
  const [c, ctx] = canvas(128, 128);
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, 'rgba(40,28,12,0.55)');
  g.addColorStop(0.5, 'rgba(40,28,12,0.22)');
  g.addColorStop(1, 'rgba(40,28,12,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  shadowTex = new THREE.CanvasTexture(c);
  return shadowTex;
}

export interface Strandkorb extends THREE.Group {
  userData: { setStripe: (color: string) => void };
}

export function createStrandkorb(stripeColor: string = STRIPES.ostseeblau, detail = true): Strandkorb {
  const group = new THREE.Group() as Strandkorb;
  const seg = detail ? 4 : 2;

  // Weißes Geflecht: ein leichter Eigenleuchtanteil (über die Geflecht-Textur,
  // damit die Struktur erhalten bleibt) hält die Körbe auch im Gegenlicht
  // strahlend weiß statt grau.
  const wicker = new THREE.MeshStandardMaterial({
    map: getWicker(),
    bumpMap: getWicker(),
    bumpScale: 0.8,
    roughness: 0.78,
    color: '#ffffff',
    emissive: '#ffffff',
    emissiveMap: getWicker(),
    emissiveIntensity: 0.32,
  });
  const fabric = new THREE.MeshStandardMaterial({ map: getStripes(stripeColor), roughness: 0.9 });
  const fabricArc = new THREE.MeshStandardMaterial({ roughness: 0.9, side: THREE.BackSide });
  const setArcMap = (color: string) => {
    const t = getStripes(color).clone();
    t.center.set(0.5, 0.5);
    t.rotation = Math.PI / 2;
    t.needsUpdate = true;
    fabricArc.map?.dispose();
    fabricArc.map = t;
    fabricArc.needsUpdate = true;
  };
  setArcMap(stripeColor);
  const wood = new THREE.MeshStandardMaterial({ color: '#7a5a3a', roughness: 0.7 });

  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    group.add(m);
    return m;
  };

  // Unterteil, Seitenwände, Rückwand
  add(new RoundedBoxGeometry(1.3, 0.5, 0.9, seg, 0.04), wicker, 0, 0.25, 0);
  add(new RoundedBoxGeometry(0.09, 0.75, 0.82, seg, 0.03), wicker, -0.605, 0.875, 0);
  add(new RoundedBoxGeometry(0.09, 0.75, 0.82, seg, 0.03), wicker, 0.605, 0.875, 0);
  add(new RoundedBoxGeometry(1.3, 0.75, 0.09, seg, 0.03), wicker, 0, 0.875, -0.41);

  // Holzleisten unten + Sitzkante
  add(new THREE.BoxGeometry(1.34, 0.06, 0.06), wood, 0, 0.03, 0.43);
  add(new THREE.BoxGeometry(1.34, 0.06, 0.06), wood, 0, 0.03, -0.43);
  add(new THREE.BoxGeometry(1.32, 0.05, 0.05), wood, 0, 0.5, 0.44);

  // Polster & gestreifte Innenflächen
  add(new RoundedBoxGeometry(1.12, 0.09, 0.66, seg, 0.03), fabric, 0, 0.545, 0.06);
  const backInner = add(new THREE.PlaneGeometry(1.12, 0.72), fabric, 0, 0.88, -0.36);
  backInner.rotation.y = 0;
  for (const side of [-1, 1]) {
    const p = add(new THREE.PlaneGeometry(0.78, 0.72), fabric, side * 0.555, 0.88, 0);
    p.rotation.y = -side * (Math.PI / 2);
  }

  // Verdeck: Viertelbogen über Rücken und Kopf, außen Geflecht, innen Stoff
  const r = 0.46;
  const arcLen = (3 * Math.PI) / 4;
  const hoodGeo = new THREE.CylinderGeometry(r, r, 1.3, detail ? 28 : 14, 1, true, Math.PI, arcLen);
  hoodGeo.rotateZ(-Math.PI / 2);
  add(hoodGeo, wicker, 0, 1.25, 0);
  const innerGeo = new THREE.CylinderGeometry(r - 0.03, r - 0.03, 1.22, detail ? 28 : 14, 1, true, Math.PI, arcLen);
  innerGeo.rotateZ(-Math.PI / 2);
  add(innerGeo, fabricArc, 0, 1.25, 0);
  // Verdeck-Seitenwangen
  for (const side of [-1, 1]) {
    const cap = new THREE.CircleGeometry(r, detail ? 20 : 10, 0, arcLen);
    cap.rotateY(Math.PI / 2);
    const m = add(cap, new THREE.MeshStandardMaterial({ map: getWicker(), color: '#ffffff', emissive: '#ffffff', emissiveMap: getWicker(), emissiveIntensity: 0.32, roughness: 0.8, side: THREE.DoubleSide }), side * 0.65, 1.25, 0);
    m.scale.setScalar(1);
  }

  // Ausgezogene Fußstützen
  for (const side of [-1, 1]) {
    add(new RoundedBoxGeometry(0.5, 0.22, 0.5, seg, 0.03), wicker, side * 0.31, 0.14, 0.62);
  }

  group.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) o.castShadow = false;
  });

  group.userData.setStripe = (color: string) => {
    fabric.map = getStripes(color);
    fabric.needsUpdate = true;
    setArcMap(color);
  };
  return group;
}

export function createContactShadow(size = 2.2): THREE.Mesh {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(size, size * 0.85),
    new THREE.MeshBasicMaterial({ map: getContactShadow(), transparent: true, depthWrite: false }),
  );
  m.rotation.x = -Math.PI / 2;
  m.renderOrder = 1;
  return m;
}

/** Gibt GPU-Ressourcen eines Teilbaums frei (Geometrien, Materialien, Texturen). */
export function disposeObject(root: THREE.Object3D): void {
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh && !(o as THREE.InstancedMesh).isInstancedMesh) return;
    mesh.geometry?.dispose();
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const m of mats) {
      if (!m) continue;
      for (const v of Object.values(m)) if (v instanceof THREE.Texture) v.dispose();
      m.dispose();
    }
  });
}

/** Geteilte Texturen nach dem letzten Verbraucher freigeben. */
export function disposeSharedTextures(): void {
  wickerTex?.dispose();
  wickerTex = null;
  shadowTex?.dispose();
  shadowTex = null;
  for (const t of stripeCache.values()) t.dispose();
  stripeCache.clear();
}
