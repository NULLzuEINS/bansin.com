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

/** Korbnummer wie am Strand: schwarze Schablonenschrift auf weißem Geflecht. */
function numberTexture(label: string): THREE.CanvasTexture {
  const [c, ctx] = canvas(256, 96);
  ctx.fillStyle = '#16181a';
  ctx.font = '700 64px "Arial Narrow", "Helvetica Neue", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 128, 52, 236);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export interface Strandkorb extends THREE.Group {
  userData: { setStripe: (color: string) => void };
}

/**
 * @param number Korbnummer (z. B. "MS 57"), steht auf der Rückseite – leer = ohne.
 */
export function createStrandkorb(stripeColor: string = STRIPES.ostseeblau, detail = true, number = ''): Strandkorb {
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
  const fabricSide = new THREE.MeshStandardMaterial({ map: getStripes(stripeColor), roughness: 0.9, side: THREE.DoubleSide });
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
  // Braune Holzstreben (Rahmen, Leisten) wie bei den Bansiner Körben
  const wood = new THREE.MeshStandardMaterial({ color: '#6b4528', roughness: 0.65 });

  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    group.add(m);
    return m;
  };

  /*
   * Form eines Ostsee-Strandkorbs: weißes Geflecht, Haube mit stark
   * gerundeter hinterer Dachkante und schräger Vorderkante, davor braune
   * Holz-Armlehnen, deren Oberkante nach hinten ansteigt. Oben eine
   * gestreifte Markise, unten ausziehbare Fußstützen aus Holz mit Polster.
   * Profil liegt in (Tiefe, Höhe); Tiefe −D/2 = hinten.
   */
  const W = 1.3; // Breite
  const D = 0.9; // Tiefe
  const HT = 1.62; // Gesamthöhe
  const R = 0.42; // Radius der hinteren Dachrundung
  const T = 0.07; // Wandstärke
  const ARM = 0.9; // Höhe der Armlehne vorn
  const ARM_D = 0.3; // Tiefe der Armlehne
  const back = -D / 2;
  const front = D / 2;
  const hoodLow = front - ARM_D; // Vorderkante der Haube auf Armlehnenhöhe
  const hoodTop = front - 0.1; // Vorderkante des Dachs
  const cz = back + R; // Mittelpunkt der Rundung (Tiefe)
  const cy = HT - R; // Mittelpunkt der Rundung (Höhe)
  const curveSegs = detail ? 14 : 7;

  /** Extrudiert ein Profil quer über die Breite (Profil-x → Welt-z). */
  const across = (shape: THREE.Shape, depth: number, mat: THREE.Material, x: number) => {
    const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: curveSegs });
    geo.rotateY(-Math.PI / 2); // Profil-x → Welt-z, Extrusion → −x
    return add(geo, mat, x, 0, 0);
  };

  // Seitenwände (Geflecht): hinterer Teil bis zum Boden, darüber die Haube
  const sideShape = new THREE.Shape();
  sideShape.moveTo(back, 0);
  sideShape.lineTo(hoodLow, 0);
  sideShape.lineTo(hoodLow, ARM);
  sideShape.lineTo(hoodTop, HT);
  sideShape.lineTo(cz, HT);
  sideShape.absarc(cz, cy, R, Math.PI / 2, Math.PI, false);
  sideShape.lineTo(back, 0);
  across(sideShape, T, wicker, W / 2);
  across(sideShape, T, wicker, -W / 2 + T);

  // Braune Holz-Armlehnen vorn, Oberkante steigt nach hinten an
  const armShape = new THREE.Shape();
  armShape.moveTo(hoodLow - 0.04, 0);
  armShape.lineTo(front, 0);
  armShape.lineTo(front, ARM);
  armShape.quadraticCurveTo(hoodLow + 0.06, ARM, hoodLow - 0.04, ARM + 0.2);
  armShape.closePath();
  for (const x of [W / 2 + 0.01, -W / 2 + T - 0.01]) across(armShape, T, wood, x);
  // Armlehnen-Auflage
  for (const side of [-1, 1]) add(new THREE.BoxGeometry(T + 0.05, 0.04, ARM_D * 0.7), wood, side * (W / 2 - T / 2), ARM + 0.02, front - ARM_D * 0.35);

  // Rückwand + Rundung + Dach als ein Schalenprofil
  const shell = new THREE.Shape();
  shell.moveTo(back, 0.5);
  shell.lineTo(back, cy);
  shell.absarc(cz, cy, R, Math.PI, Math.PI / 2, true);
  shell.lineTo(hoodTop, HT);
  shell.lineTo(hoodTop, HT - T);
  shell.lineTo(cz, HT - T);
  shell.absarc(cz, cy, R - T, Math.PI / 2, Math.PI, false);
  shell.lineTo(back + T, 0.5);
  shell.closePath();
  across(shell, W - 2 * T, wicker, W / 2 - T);

  // Sitzkasten
  add(new RoundedBoxGeometry(W, 0.5, D, seg, 0.03), wicker, 0, 0.25, 0);

  // Brauner Sockelrahmen + Sitzkante
  add(new THREE.BoxGeometry(W + 0.04, 0.07, 0.06), wood, 0, 0.035, front - 0.02);
  add(new THREE.BoxGeometry(W + 0.04, 0.07, 0.06), wood, 0, 0.035, back + 0.02);
  add(new THREE.BoxGeometry(W - 0.12, 0.05, 0.05), wood, 0, 0.5, front - 0.01);
  // Senkrechte Latten unter der Sitzkante
  for (let x = -0.5; x <= 0.51; x += 0.2) add(new THREE.BoxGeometry(0.05, 0.44, 0.03), wood, x, 0.25, front + 0.015);

  // Braunes Zierflechtwerk am hinteren Rand der Seitenwände
  if (detail) {
    for (const side of [-1, 1]) {
      for (let y = 0.12; y < 0.9; y += 0.1) add(new THREE.BoxGeometry(0.012, 0.035, 0.16), wood, side * (W / 2 + 0.003), y, back + 0.14);
    }
  }

  // Gestreifter Stoff innen: Polster, Rückwand, Dachrundung, Dach, Seiten
  const inW = W - 2 * T - 0.01;
  add(new RoundedBoxGeometry(inW - 0.02, 0.09, D - 0.24, seg, 0.03), fabric, 0, 0.545, 0.06);
  add(new THREE.PlaneGeometry(inW, cy - 0.55), fabric, 0, (cy + 0.55) / 2, back + T + 0.006);
  const arcGeo = new THREE.CylinderGeometry(R - T - 0.006, R - T - 0.006, inW, detail ? 20 : 10, 1, true, Math.PI, Math.PI / 2);
  arcGeo.rotateZ(-Math.PI / 2);
  add(arcGeo, fabricArc, 0, cy, cz);
  const roofIn = add(new THREE.PlaneGeometry(inW, hoodTop - cz), fabric, 0, HT - T - 0.006, (hoodTop + cz) / 2);
  roofIn.rotation.x = Math.PI / 2;
  const sideIn = new THREE.Shape();
  sideIn.moveTo(back + T, 0.55);
  sideIn.lineTo(front - 0.02, 0.55);
  sideIn.lineTo(front - 0.02, ARM - 0.02);
  sideIn.lineTo(hoodLow, ARM);
  sideIn.lineTo(hoodTop - 0.01, HT - T);
  sideIn.lineTo(cz, HT - T);
  sideIn.absarc(cz, cy, R - T, Math.PI / 2, Math.PI, false);
  sideIn.lineTo(back + T, 0.55);
  for (const side of [-1, 1]) {
    const geo = new THREE.ShapeGeometry(sideIn, curveSegs);
    geo.rotateY(-Math.PI / 2);
    add(geo, fabricSide, side * (W / 2 - T - 0.006), 0, 0);
  }

  // Gestreifte Markise an der Dachvorderkante, schräg nach vorn geneigt
  const awnD = 0.26;
  const awnA = 0.6; // Neigung unter die Waagerechte
  const awning = add(
    new THREE.PlaneGeometry(W - 0.04, awnD),
    fabricSide,
    0,
    HT - 0.02 - (Math.sin(awnA) * awnD) / 2,
    hoodTop + (Math.cos(awnA) * awnD) / 2,
  );
  awning.rotation.x = Math.PI / 2 + awnA;

  // Ausgezogene Fußstützen: Holzkästen mit gestreiftem Polster
  for (const side of [-1, 1]) {
    add(new THREE.BoxGeometry(0.5, 0.24, 0.5), wood, side * 0.31, 0.15, front + 0.2);
    add(new RoundedBoxGeometry(0.44, 0.05, 0.44, seg, 0.02), fabric, side * 0.31, 0.295, front + 0.2);
  }

  // Korbnummer auf dem Rücken, unterhalb der Rundung
  if (number) {
    const label = new THREE.Mesh(
      new THREE.PlaneGeometry(0.95, 0.36),
      new THREE.MeshStandardMaterial({ map: numberTexture(number), transparent: true, roughness: 0.9, depthWrite: false }),
    );
    label.position.set(0, (cy + 0.5) / 2 + 0.05, back - 0.004);
    label.rotation.y = Math.PI;
    group.add(label);
  }

  group.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) o.castShadow = false;
  });

  group.userData.setStripe = (color: string) => {
    fabric.map = fabricSide.map = getStripes(color);
    fabric.needsUpdate = fabricSide.needsUpdate = true;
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
