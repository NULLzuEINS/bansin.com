/**
 * Hero: WebGL-Strandszene mit Theatre.js-Kamerafahrt, gescrubbt per ScrollTrigger.
 *
 * Aufbau: Himmelskuppel (GLSL) · Ostsee mit Gerstner-Wellen (GLSL) · Strand mit
 * Dünenkamm (GLSL, Höhenfeld) · Strandhafer (instanced, Wind im Vertex-Shader) ·
 * Bohlenweg durch den Dünenübergang · Seebrücke · Strandkörbe · Möwen.
 *
 * Performance: ein Draw-Call pro Element-Typ, Render-Loop nur bei Sichtbarkeit,
 * FPS-Governor senkt die Pixel-Ratio, Budgets je Qualitätsstufe (env.ts).
 */
import * as THREE from 'three';
import { getProject, types, type ISheet, type ISheetObject } from '@theatre/core';
import { gsap, SplitText } from '../core/motion';
import { detectQuality, qualityBudget, hasWebGL, isCoarsePointer, FpsGovernor } from '../core/env';
import type { Mount } from '../core/app';
import { buildCameraState, SEQUENCE_LENGTH } from '../theatre/camera-state';
import { SHORE, sandHeight, rng } from './terrain';
import { createStrandkorb, createContactShadow, disposeObject, STRIPES } from './strandkorb-model';
import noise from './shaders/noise.glsl?raw';
import oceanVert from './shaders/ocean.vert?raw';
import oceanFrag from './shaders/ocean.frag?raw';
import skyVert from './shaders/sky.vert?raw';
import skyFrag from './shaders/sky.frag?raw';
import sandVert from './shaders/sand.vert?raw';
import sandFrag from './shaders/sand.frag?raw';
import grassVert from './shaders/grass.vert?raw';
import grassFrag from './shaders/grass.frag?raw';

const withNoise = (src: string) => `${noise}\n${src}`;

/* ---------------------------------- Theatre --------------------------------- */

interface CamValues {
  position: { x: number; y: number; z: number };
  target: { x: number; y: number; z: number };
  fov: number;
}
let theatre: { sheet: ISheet; cam: ISheetObject<any> } | null = null;

function getTheatre() {
  if (theatre) return theatre;
  const project = getProject('Bansin', { state: buildCameraState() });
  const sheet = project.sheet('Hero');
  const vec = (x: number, y: number, z: number) =>
    types.compound({ x: types.number(x, { nudgeMultiplier: 0.1 }), y: types.number(y, { nudgeMultiplier: 0.1 }), z: types.number(z, { nudgeMultiplier: 0.1 }) });
  const cam = sheet.object('Camera', {
    position: vec(0, 3.3, 47),
    target: vec(0, 3.1, 0),
    fov: types.number(36, { range: [15, 80] }),
  });
  theatre = { sheet, cam };
  return theatre;
}

/* --------------------------------- Szene ------------------------------------ */

const PALETTE = {
  zenith: '#4d92c4',
  horizon: '#f2dfc9',
  sun: '#ffd2a0',
  deep: '#123f57',
  shallow: '#5e9a93',
  sand: '#f0d9ab',
  wetSand: '#a98f6c',
  ambient: '#e6e2d6',
  grassBase: '#4c5a35',
  grassTip: '#d3c98f',
};

function remapPlane(geo: THREE.PlaneGeometry, fx: (u: number) => number, fz: (v: number) => number) {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    pos.setX(i, fx(pos.getX(i) + 0.5));
    pos.setZ(i, fz(pos.getZ(i) + 0.5));
  }
  pos.needsUpdate = true;
  geo.computeBoundingSphere();
}

function bladeGeometry(): THREE.BufferGeometry {
  // Spitz zulaufender Halm in 4 Segmenten, Höhe 0..1
  const segs = 4;
  const verts: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= segs; i++) {
    const y = i / segs;
    const w = 0.5 * (1 - y) ** 0.8;
    verts.push(-w, y, 0, w, y, 0);
  }
  for (let i = 0; i < segs; i++) {
    const a = i * 2;
    idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  g.setIndex(idx);
  return g;
}

function createGrass(count: number, uniforms: Record<string, THREE.IUniform>) {
  const rand = rng(7);
  const base = bladeGeometry();
  const geo = new THREE.InstancedBufferGeometry();
  geo.index = base.index;
  geo.setAttribute('position', base.getAttribute('position'));
  const offsets = new Float32Array(count * 3);
  const params = new Float32Array(count * 4);
  let n = 0;
  let guard = 0;
  while (n < count && guard++ < count * 20) {
    const x = (rand() - 0.5) * 100;
    const z = 21 + rand() * 32;
    // Pfad im Dünenübergang frei lassen, Dichte am Kamm am höchsten
    if (Math.abs(x) < 2.3 && z > 20) continue;
    const ridge = Math.exp(-(((z - 32) / 7) ** 2));
    if (rand() > 0.25 + ridge * 0.75) continue;
    offsets.set([x, sandHeight(x, z) - 0.04, z], n * 3);
    params.set([0.45 + rand() * 0.75, 0.035 + rand() * 0.03, rand() * Math.PI, rand() * 6.28], n * 4);
    n++;
  }
  geo.setAttribute('aOffset', new THREE.InstancedBufferAttribute(offsets, 3));
  geo.setAttribute('aParams', new THREE.InstancedBufferAttribute(params, 4));
  geo.instanceCount = n;
  const mat = new THREE.ShaderMaterial({
    vertexShader: withNoise(grassVert),
    fragmentShader: grassFrag,
    side: THREE.DoubleSide,
    uniforms: {
      ...uniforms,
      uWind: { value: 1 },
      uBase: { value: new THREE.Color(PALETTE.grassBase) },
      uTip: { value: new THREE.Color(PALETTE.grassTip) },
    },
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  return mesh;
}

function createBoardwalk(): THREE.InstancedMesh {
  const zs: number[] = [];
  for (let z = 52; z > 21; z -= 0.34) zs.push(z);
  const mesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1.7, 0.05, 0.26),
    new THREE.MeshStandardMaterial({ color: '#8f7656', roughness: 0.9 }),
    zs.length,
  );
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const rand = rng(3);
  zs.forEach((z, i) => {
    const h = Math.max(sandHeight(0, z), sandHeight(0, z + 0.3));
    const slope = Math.atan2(sandHeight(0, z + 0.3) - sandHeight(0, z - 0.3), 0.6);
    q.setFromEuler(new THREE.Euler(-slope, (rand() - 0.5) * 0.03, 0));
    m.compose(new THREE.Vector3((rand() - 0.5) * 0.04, h + 0.05, z), q, new THREE.Vector3(1, 1, 1));
    mesh.setMatrixAt(i, m);
  });
  return mesh;
}

/** Planken quer zur Laufrichtung mit Fugen und leichter Verwitterung. */
function plankTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const rand = rng(11);
  const plank = 256 / 16;
  for (let i = 0; i < 16; i++) {
    const v = 196 + Math.floor(rand() * 22);
    ctx.fillStyle = `rgb(${v},${v - 8},${v - 22})`;
    ctx.fillRect(0, i * plank, 64, plank);
    ctx.fillStyle = 'rgba(60,48,36,0.55)'; // Fuge
    ctx.fillRect(0, i * plank + plank - 2, 64, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Seebrücke Bansin: schlanker Steg auf Holzpfählen ohne Aufbauten, weißes
 * Geländer mit Laternen, am Ende ein breiterer Brückenkopf mit tiefer
 * liegendem Schiffsanleger. Wiederholte Teile sind InstancedMeshes.
 */
function createPier(): THREE.Group {
  const g = new THREE.Group();
  const X = -26;
  const deckY = 2.5;
  const z0 = 18;
  const z1 = -72;
  const len = z0 - z1;
  const halfW = 1.6;

  const deckTex = plankTexture();
  deckTex.repeat.set(1, len / 4);
  const deckMat = new THREE.MeshStandardMaterial({ color: '#efe7d8', map: deckTex, roughness: 0.88 });
  const pileMat = new THREE.MeshStandardMaterial({ color: '#4d3f33', roughness: 0.9 });
  const beamMat = new THREE.MeshStandardMaterial({ color: '#5e4d3d', roughness: 0.85 });
  const railMat = new THREE.MeshStandardMaterial({ color: '#f4f1ea', roughness: 0.55 });
  const lampMat = new THREE.MeshStandardMaterial({ color: '#2c3a40', roughness: 0.5, metalness: 0.4 });
  const glowMat = new THREE.MeshStandardMaterial({ color: '#fff4d6', emissive: '#ffe2a6', emissiveIntensity: 0.7, roughness: 0.3 });

  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const one = new THREE.Vector3(1, 1, 1);
  const put = (mesh: THREE.InstancedMesh, i: number, x: number, y: number, z: number, rz = 0, ry = 0) => {
    q.setFromEuler(new THREE.Euler(0, ry, rz));
    m.compose(new THREE.Vector3(x, y, z), q, one);
    mesh.setMatrixAt(i, m);
  };

  // Laufsteg mit Randbohlen
  const deck = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2, 0.22, len), deckMat);
  deck.position.set(X, deckY, (z0 + z1) / 2);
  g.add(deck);
  for (const side of [-1, 1]) {
    const fascia = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, len), railMat);
    fascia.position.set(X + side * (halfW + 0.04), deckY - 0.04, (z0 + z1) / 2);
    const stringer = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.3, len), beamMat);
    stringer.position.set(X + side * (halfW - 0.3), deckY - 0.26, (z0 + z1) / 2);
    g.add(fascia, stringer);
  }

  // Pfahljoche: zwei Pfähle, Querholm und Andreaskreuz je Joch
  const rows: number[] = [];
  for (let z = z0 - 2; z > z1 + 1; z -= 5) rows.push(z);
  const pileX = halfW - 0.25;
  const braceH = 1.7;
  const braceLen = Math.hypot(pileX * 2, braceH);
  const braceAng = Math.atan2(braceH, pileX * 2);
  const piles = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.14, 0.17, 6, 8), pileMat, rows.length * 2 + 16);
  const caps = new THREE.InstancedMesh(new THREE.BoxGeometry(halfW * 2 + 0.3, 0.2, 0.26), beamMat, rows.length);
  const braces = new THREE.InstancedMesh(new THREE.BoxGeometry(braceLen, 0.09, 0.09), beamMat, rows.length * 2);
  let pi = 0;
  rows.forEach((z, i) => {
    put(piles, pi++, X - pileX, deckY - 3.1, z);
    put(piles, pi++, X + pileX, deckY - 3.1, z);
    put(caps, i, X, deckY - 0.48, z);
    put(braces, i * 2, X, deckY - 0.6 - braceH / 2, z + 0.12, braceAng);
    put(braces, i * 2 + 1, X, deckY - 0.6 - braceH / 2, z - 0.12, -braceAng);
  });

  // Geländer: Pfosten, Handlauf, Mittelholm
  const postCount = Math.ceil(len / 2.5) * 2;
  const posts = new THREE.InstancedMesh(new THREE.BoxGeometry(0.08, 1.05, 0.08), railMat, postCount + 40);
  let p = 0;
  for (let z = z0; z > z1; z -= 2.5) {
    put(posts, p++, X - halfW + 0.05, deckY + 0.6, z);
    put(posts, p++, X + halfW - 0.05, deckY + 0.6, z);
  }
  for (const side of [-1, 1]) {
    for (const [y, h] of [[1.12, 0.1], [0.62, 0.06]] as const) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.09, h, len), railMat);
      rail.position.set(X + side * (halfW - 0.05), deckY + y, (z0 + z1) / 2);
      g.add(rail);
    }
  }

  // Laternen wechselseitig alle 10 m
  const lampZs: { x: number; z: number }[] = [];
  let alt = -1;
  for (let z = z0 - 4; z > z1 + 2; z -= 10) {
    lampZs.push({ x: X + alt * (halfW - 0.05), z });
    alt *= -1;
  }
  const poles = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.05, 0.07, 3.2, 8), lampMat, lampZs.length + 4);
  const heads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.17, 12, 8), glowMat, lampZs.length + 4);
  const hats = new THREE.InstancedMesh(new THREE.ConeGeometry(0.22, 0.18, 8), lampMat, lampZs.length + 4);
  const addLamp = (i: number, x: number, z: number) => {
    put(poles, i, x, deckY + 1.6, z);
    put(heads, i, x, deckY + 3.32, z);
    put(hats, i, x, deckY + 3.52, z);
  };
  lampZs.forEach((l, i) => addLamp(i, l.x, l.z));

  // Brückenkopf: T-förmig verbreitert, offen – keine Aufbauten
  const headW = 11;
  const headD = 6;
  const headZ = z1 - headD / 2;
  const headTex = plankTexture();
  headTex.repeat.set(headW / 3.2, headD / 4);
  const head = new THREE.Mesh(new THREE.BoxGeometry(headW, 0.22, headD), new THREE.MeshStandardMaterial({ color: '#efe7d8', map: headTex, roughness: 0.88 }));
  head.position.set(X, deckY, headZ);
  g.add(head);
  for (const [w, d, x, z] of [
    [headW, 0.09, X, headZ - headD / 2 + 0.05], // seeseitig
    [headW / 2 - halfW, 0.09, X - (headW / 2 + halfW) / 2, headZ + headD / 2 - 0.05], // landseitig links
    [headW / 2 - halfW, 0.09, X + (headW / 2 + halfW) / 2, headZ + headD / 2 - 0.05], // landseitig rechts
    [0.09, headD, X - headW / 2 + 0.05, headZ],
    [0.09, headD, X + headW / 2 - 0.05, headZ],
  ] as const) {
    for (const [y, h] of [[1.12, 0.1], [0.62, 0.06]] as const) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), railMat);
      rail.position.set(x, deckY + y, z);
      g.add(rail);
    }
  }
  // Pfosten rund um den Kopf
  for (let x = -headW / 2; x <= headW / 2 + 0.01; x += 2.2) put(posts, p++, X + x, deckY + 0.6, headZ - headD / 2 + 0.05);
  for (let z = -headD / 2 + 2; z <= headD / 2; z += 2) {
    put(posts, p++, X - headW / 2 + 0.05, deckY + 0.6, headZ + z);
    put(posts, p++, X + headW / 2 - 0.05, deckY + 0.6, headZ + z);
  }
  posts.count = p;
  // Pfähle unter dem Kopf
  for (const dx of [-headW / 2 + 0.4, -1.8, 1.8, headW / 2 - 0.4]) {
    for (const dz of [-headD / 2 + 0.4, headD / 2 - 0.4]) put(piles, pi++, X + dx, deckY - 3.1, headZ + dz);
  }
  // Laternen an den Ecken des Kopfes
  let li = lampZs.length;
  addLamp(li++, X - headW / 2 + 0.05, headZ - headD / 2 + 0.05);
  addLamp(li++, X + headW / 2 - 0.05, headZ - headD / 2 + 0.05);
  poles.count = heads.count = hats.count = li;

  // Schiffsanleger: tiefer liegende Plattform seeseitig mit Pollern und Treppe
  const landY = deckY - 1.05;
  const landZ = headZ - headD / 2 - 1.3;
  const landing = new THREE.Mesh(new THREE.BoxGeometry(headW - 2, 0.22, 2.6), deckMat);
  landing.position.set(X, landY, landZ);
  g.add(landing);
  for (const dx of [-headW / 2 + 1.4, 0, headW / 2 - 1.4]) put(piles, pi++, X + dx, landY - 2.6, landZ - 1.0);
  piles.count = pi;
  const bollards = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.12, 0.15, 0.4, 10), lampMat, 3);
  [-3, 0, 3].forEach((dx, i) => put(bollards, i, X + dx, landY + 0.3, landZ - 1.0));
  for (let s = 0; s < 4; s++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.18, 0.4), deckMat);
    step.position.set(X + headW / 2 - 2.2, deckY - 0.26 * (s + 1), headZ - headD / 2 - 0.2 - s * 0.32);
    g.add(step);
  }

  // Bänke auf dem Brückenkopf
  const benchMat = new THREE.MeshStandardMaterial({ color: '#8a6a48', roughness: 0.75 });
  const benches = new THREE.InstancedMesh(new THREE.BoxGeometry(1.8, 0.1, 0.5), benchMat, 4);
  const backs = new THREE.InstancedMesh(new THREE.BoxGeometry(1.8, 0.45, 0.08), benchMat, 4);
  [
    [-3.2, -1.4],
    [3.2, -1.4],
    [-3.2, 1.6],
    [3.2, 1.6],
  ].forEach(([dx, dz], i) => {
    put(benches, i, X + dx!, deckY + 0.55, headZ + dz!);
    put(backs, i, X + dx!, deckY + 0.85, headZ + dz! - 0.24);
  });

  g.add(piles, caps, braces, posts, poles, heads, hats, bollards, benches, backs);
  return g;
}

/**
 * Kleines Fischerboot, wie sie vor Bansin auf Reede liegen: Holzrumpf in
 * Rotbraun, weißes Ruderhaus, Mast mit Markierungsflaggen. Der Rumpf entsteht
 * durch Verformen einer unterteilten Box (spitzer Bug, Kiel, Sprung).
 */
function createFishingBoat(): THREE.Group {
  const g = new THREE.Group();
  const L = 5.2;
  const B = 1.9;
  const H = 1.0;
  const hullGeo = new THREE.BoxGeometry(L, H, B, 14, 5, 4);
  const pos = hullGeo.attributes.position as THREE.BufferAttribute;
  const colors: number[] = [];
  const cTop = new THREE.Color('#3b2a1d');
  const cSide = new THREE.Color('#b45a26');
  const cBottom = new THREE.Color('#5a261a');
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const u = v.x / (L / 2); // -1 Heck … +1 Bug
    const h = (v.y + H / 2) / H; // 0 Kiel … 1 Deck
    let wf = 1 - Math.max(0, u) ** 1.6 * 0.97 - Math.max(0, -u) ** 3 * 0.25;
    wf *= 0.35 + 0.65 * Math.sqrt(h); // V-förmiger Querschnitt
    v.z *= wf;
    v.y += Math.max(0, u) ** 2 * 0.45 + Math.max(0, -u) ** 2 * 0.12; // Sprung
    pos.setXYZ(i, v.x, v.y, v.z);
    const c = h > 0.92 ? cTop : h < 0.32 ? cBottom : cSide;
    colors.push(c.r, c.g, c.b);
  }
  hullGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  hullGeo.computeVertexNormals();
  const hull = new THREE.Mesh(hullGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }));
  hull.position.y = 0.15;
  g.add(hull);

  const white = new THREE.MeshStandardMaterial({ color: '#f3f1ea', roughness: 0.5 });
  const woodTrim = new THREE.MeshStandardMaterial({ color: '#c98f45', roughness: 0.55 });
  const dark = new THREE.MeshStandardMaterial({ color: '#2b3236', roughness: 0.4 });
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    g.add(m);
    return m;
  };
  // Ruderhaus mit Fenstern und Holzdach
  add(new THREE.BoxGeometry(1.2, 1.0, 1.1), white, -0.7, 1.15, 0);
  add(new THREE.BoxGeometry(1.4, 0.1, 1.3), woodTrim, -0.7, 1.7, 0);
  add(new THREE.BoxGeometry(0.02, 0.38, 0.8), dark, -0.09, 1.3, 0);
  for (const side of [-1, 1]) add(new THREE.BoxGeometry(0.8, 0.34, 0.02), dark, -0.7, 1.3, side * 0.56);
  // Mast mit Flaggen
  add(new THREE.CylinderGeometry(0.035, 0.045, 2.6, 6), dark, 0.9, 1.75, 0);
  add(new THREE.CylinderGeometry(0.02, 0.02, 1.2, 5), dark, 0.9, 2.4, 0).rotation.z = Math.PI / 2.4;
  const flagMat = new THREE.MeshStandardMaterial({ color: '#1d1f22', roughness: 0.8, side: THREE.DoubleSide });
  add(new THREE.PlaneGeometry(0.34, 0.24), flagMat, 1.07, 2.84, 0);
  const red = new THREE.MeshStandardMaterial({ color: '#c8352a', roughness: 0.8, side: THREE.DoubleSide });
  add(new THREE.PlaneGeometry(0.26, 0.16), red, -0.38, 2.05, 0).rotation.y = Math.PI / 2;
  // Bordwand-Scheuerleiste
  for (const side of [-1, 1]) add(new THREE.BoxGeometry(L * 0.72, 0.07, 0.05), woodTrim, -0.35, 0.62, side * (B / 2 - 0.02));
  return g;
}

/**
 * Buhnen: Reihen dicht gesetzter Holzpfähle quer zum Strand, die vom Sand
 * weit ins flache Wasser laufen – mit Möwen, die auf den Pfahlköpfen rasten.
 */
function createGroynes(): THREE.Group {
  const g = new THREE.Group();
  const rand = rng(31);
  const lines = [16, -13];
  const zFrom = SHORE + 7;
  const zTo = -30;
  const step = 0.42;
  const perLine = Math.ceil((zFrom - zTo) / step);
  const posts = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.11, 0.13, 2.4, 7),
    new THREE.MeshStandardMaterial({ color: '#3a2e24', roughness: 0.95 }),
    lines.length * perLine,
  );
  const gullBody = new THREE.InstancedMesh(
    new THREE.SphereGeometry(1, 8, 6),
    new THREE.MeshStandardMaterial({ color: '#fbfbf8', roughness: 0.7, emissive: '#ffffff', emissiveIntensity: 0.15 }),
    24,
  );
  const gullWing = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshStandardMaterial({ color: '#9aa3a8', roughness: 0.7 }), 24);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const v = new THREE.Vector3();
  let i = 0;
  let gi = 0;
  for (const x of lines) {
    for (let z = zFrom; z > zTo; z -= step) {
      const ground = Math.max(sandHeight(x, z), 0);
      const top = Math.max(ground + 0.35, 0.42) + (rand() - 0.5) * 0.12;
      q.setFromEuler(new THREE.Euler((rand() - 0.5) * 0.06, 0, (rand() - 0.5) * 0.06));
      m.compose(v.set(x + (rand() - 0.5) * 0.06, top - 1.2, z), q, new THREE.Vector3(1, 1, 1));
      posts.setMatrixAt(i++, m);
      // Rastende Möwen auf einzelnen Pfählen im Wasser
      if (z < SHORE && gi < 24 && rand() < 0.14) {
        const yaw = rand() * Math.PI * 2;
        q.setFromEuler(new THREE.Euler(0, yaw, 0));
        m.compose(v.set(x, top + 0.12, z), q, new THREE.Vector3(0.11, 0.1, 0.22));
        gullBody.setMatrixAt(gi, m);
        m.compose(v.set(x, top + 0.17, z), q, new THREE.Vector3(0.1, 0.05, 0.2));
        gullWing.setMatrixAt(gi, m);
        gi++;
      }
    }
  }
  posts.count = i;
  gullBody.count = gullWing.count = gi;
  g.add(posts, gullBody, gullWing);
  return g;
}

/**
 * Ferne Küstenlinie am Horizont (Blick über die Pommersche Bucht): flache,
 * dunstige Hügelsilhouette weit draußen auf dem Wasser, dazu zwei Frachter.
 */
function createDistantCoast(): THREE.Group {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  const x0 = -900;
  const x1 = 900;
  shape.moveTo(x0, -4);
  for (let x = x0; x <= x1; x += 15) {
    const k = (x - x0) / (x1 - x0);
    // Links flach auslaufend, nach rechts sanfte, bewaldete Höhenzüge
    const h = 2.5 + Math.sin(k * 9.0) * 1.6 + Math.sin(k * 23.0 + 1.3) * 0.8 + Math.max(0, Math.sin(k * 4.2 - 0.6)) * 4.5;
    shape.lineTo(x, Math.max(1.5, h * 2.6 * Math.min(1, k * 4)));
  }
  shape.lineTo(x1, -4);
  shape.closePath();
  const hazeCol = new THREE.Color(PALETTE.horizon).lerp(new THREE.Color('#3f5468'), 0.6);
  const coast = new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshBasicMaterial({ color: hazeCol, fog: false }));
  coast.position.set(0, 0, -690);
  g.add(coast);

  const shipCol = new THREE.Color(PALETTE.horizon).lerp(new THREE.Color('#2f3c49'), 0.7);
  const shipMat = new THREE.MeshBasicMaterial({ color: shipCol, fog: false });
  for (const [x, z, l] of [
    [-140, -560, 26],
    [210, -600, 34],
  ] as const) {
    const hull = new THREE.Mesh(new THREE.BoxGeometry(l, 2.2, 4), shipMat);
    hull.position.set(x, 1.1, z);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(l * 0.14, 2.4, 4), shipMat);
    bridge.position.set(x - l * 0.38, 3.4, z);
    g.add(hull, bridge);
  }
  return g;
}

interface Boat {
  group: THREE.Group;
  x: number;
  z: number;
  ph: number;
  yaw: number;
}

function createBoats(): { boats: Boat[]; posts: THREE.InstancedMesh } {
  const spots = [
    { x: 9, z: -3, yaw: 0.5 },
    { x: -6, z: -17, yaw: -0.35 },
  ];
  const boats = spots.map((p, i) => {
    const group = createFishingBoat();
    group.position.set(p.x, 0, p.z);
    group.rotation.y = p.yaw;
    return { group, x: p.x, z: p.z, ph: i * 2.1, yaw: p.yaw };
  });
  // Verwitterte Festmacher-Pfähle im Wasser
  const postSpots = [
    [5.5, -1],
    [12.5, -6],
    [-3, -13],
  ];
  const posts = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.15, 0.19, 2.4, 8),
    new THREE.MeshStandardMaterial({ color: '#3e3226', roughness: 0.95 }),
    postSpots.length,
  );
  const m = new THREE.Matrix4();
  postSpots.forEach(([x, z], i) => {
    m.makeTranslation(x!, -0.25, z!); // ragt knapp einen Meter aus dem Wasser
    posts.setMatrixAt(i, m);
  });
  return { boats, posts };
}

interface Gull {
  group: THREE.Group;
  left: THREE.Mesh;
  right: THREE.Mesh;
  c: THREE.Vector3;
  r: number;
  w: number;
  ph: number;
}

function createGulls(count: number): Gull[] {
  const wing = new THREE.BufferGeometry();
  // Flügel mit dunkler Spitze (Silbermöwe)
  wing.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.12, 0, 0, -0.1, -0.55, 0, -0.04, -0.5, 0, 0.15, -0.98, 0, -0.2], 3));
  const light = [0.92, 0.93, 0.94];
  const dark = [0.16, 0.17, 0.18];
  wing.setAttribute('color', new THREE.Float32BufferAttribute([...light, ...light, ...light, ...light, ...dark], 3));
  wing.setIndex([0, 1, 2, 0, 2, 3, 3, 2, 4]);
  wing.computeVertexNormals();
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const bodyMat = new THREE.MeshLambertMaterial({ color: '#f4f4f2' });
  const bodyGeo = new THREE.SphereGeometry(0.11, 10, 8);
  const rand = rng(11);
  return Array.from({ length: count }, () => {
    const group = new THREE.Group();
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.scale.set(1, 0.85, 2.8);
    const left = new THREE.Mesh(wing, mat);
    const right = new THREE.Mesh(wing, mat);
    right.scale.x = -1;
    left.position.x = -0.06;
    right.position.x = 0.06;
    group.add(body, left, right);
    group.scale.setScalar(0.9);
    return {
      group,
      left,
      right,
      c: new THREE.Vector3(-12 + rand() * 24, 7 + rand() * 7, -4 + rand() * 18),
      r: 6 + rand() * 12,
      w: (0.12 + rand() * 0.12) * (rand() > 0.5 ? 1 : -1),
      ph: rand() * 6.28,
    };
  });
}

/* --------------------------------- Mount ------------------------------------ */

const mountHero: Mount = (el, { reduced }) => {
  const canvas = el.querySelector<HTMLCanvasElement>('[data-hero-canvas]');
  const curtain = el.querySelector<HTMLElement>('[data-hero-curtain]');
  const title = el.querySelector<HTMLElement>('[data-hero-title]');
  const intro = el.querySelectorAll<HTMLElement>('[data-hero-intro]');
  const captions = [...el.querySelectorAll<HTMLElement>('[data-caption]')];
  const titleWrap = el.querySelector<HTMLElement>('[data-hero-titlewrap]');

  const revealText = () => {
    if (!title) return;
    gsap.set([title, ...intro], { opacity: 1 });
    const split = SplitText.create(title, { type: 'chars,lines', mask: 'lines', linesClass: 'split-line', aria: 'auto' });
    const tl = gsap.timeline({ delay: 0.15 });
    if (curtain) tl.to(curtain, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.8, ease: 'expo.inOut' }, 0);
    tl.from(split.chars, { yPercent: 115, rotate: 6, duration: 1.6, stagger: 0.07, ease: 'expo.out' }, 0.55);
    tl.from(intro, { opacity: 0, y: 24, duration: 1.2, stagger: 0.12, ease: 'power3.out' }, 1.0);
  };

  if (!canvas || !hasWebGL()) {
    el.classList.add('hero--fallback');
    if (!reduced) revealText();
    else curtain?.remove();
    return;
  }

  const tier = detectQuality();
  const budget = qualityBudget[tier];
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: budget.antialias, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, budget.dpr));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 1200);

  const sunDir = new THREE.Vector3(-0.32, 0.075, -1).normalize();
  const shared = {
    uTime: { value: 0 },
    uSunDir: { value: sunDir },
    uSunColor: { value: new THREE.Color(PALETTE.sun) },
    uZenith: { value: new THREE.Color(PALETTE.zenith) },
    uHorizon: { value: new THREE.Color(PALETTE.horizon) },
    uFogDensity: { value: 0.0026 },
    uShore: { value: SHORE },
  };

  // Himmel
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(900, 32, 16),
    new THREE.ShaderMaterial({ vertexShader: skyVert, fragmentShader: withNoise(skyFrag), uniforms: shared, side: THREE.BackSide, depthWrite: false }),
  );
  sky.renderOrder = -1;
  scene.add(sky);

  // Ostsee – Vertices nahe der Kamera dichter
  const oceanGeo = new THREE.PlaneGeometry(1, 1, budget.oceanSegments, budget.oceanSegments);
  oceanGeo.rotateX(-Math.PI / 2);
  remapPlane(
    oceanGeo,
    (u) => Math.sign(u - 0.5) * 420 * Math.abs(2 * u - 1) ** 2,
    (v) => 34 - 760 * (1 - v) ** 2.2,
  );
  const ocean = new THREE.Mesh(
    oceanGeo,
    new THREE.ShaderMaterial({
      vertexShader: withNoise(oceanVert),
      fragmentShader: withNoise(oceanFrag),
      uniforms: { ...shared, uDeep: { value: new THREE.Color(PALETTE.deep) }, uShallow: { value: new THREE.Color(PALETTE.shallow) } },
    }),
  );
  ocean.frustumCulled = false;
  scene.add(ocean);

  // Strand + Dünen (Höhe im Vertex-Shader)
  const sandSegX = tier === 'high' ? 260 : tier === 'medium' ? 180 : 120;
  const sandGeo = new THREE.PlaneGeometry(1, 1, sandSegX, Math.round(sandSegX * 0.75));
  sandGeo.rotateX(-Math.PI / 2);
  remapPlane(
    sandGeo,
    (u) => Math.sign(u - 0.5) * 190 * Math.abs(2 * u - 1) ** 1.6,
    (v) => 2 + 78 * v,
  );
  const sand = new THREE.Mesh(
    sandGeo,
    new THREE.ShaderMaterial({
      vertexShader: withNoise(sandVert),
      fragmentShader: withNoise(sandFrag),
      uniforms: {
        ...shared,
        uSand: { value: new THREE.Color(PALETTE.sand) },
        uWetSand: { value: new THREE.Color(PALETTE.wetSand) },
        uSkyAmbient: { value: new THREE.Color(PALETTE.ambient) },
      },
    }),
  );
  sand.frustumCulled = false;
  scene.add(sand);

  scene.add(createGrass(budget.grass, shared));
  scene.add(createBoardwalk());
  scene.add(createPier());

  // Licht für die Standard-Materialien (Strandkörbe, Seebrücke, Möwen)
  scene.add(new THREE.HemisphereLight('#d6e6ee', '#ead7ae', 2.1));
  const sun = new THREE.DirectionalLight(PALETTE.sun, 2.6);
  sun.position.copy(sunDir).multiplyScalar(60);
  scene.add(sun);

  // Strandkörbe in lockeren Reihen, leicht zur See gedreht
  const rand = rng(21);
  const colors = Object.values(STRIPES);
  const korbCount = tier === 'low' ? 6 : 11;
  for (let i = 0; i < korbCount; i++) {
    const x = -14 + (i % 6) * 4.6 + (rand() - 0.5) * 1.6;
    const z = 13.5 + Math.floor(i / 6) * 3.8 + (rand() - 0.5) * 1.2;
    const korb = createStrandkorb(colors[i % colors.length], tier !== 'low', `MS ${48 + i}`);
    const y = sandHeight(x, z);
    korb.position.set(x, y - 0.05, z);
    // Seitlich zur Kamera gedreht, damit Verdeck und Streifen lesbar sind
    korb.rotation.y = Math.PI + (i % 2 ? 1 : -1) * (0.7 + rand() * 0.5);
    korb.scale.setScalar(1.15);
    const shadow = createContactShadow();
    shadow.position.set(x + 0.25, y + 0.02, z - 0.25);
    scene.add(korb, shadow);
  }

  const { boats, posts: mooringPosts } = createBoats();
  for (const b of boats) scene.add(b.group);
  scene.add(mooringPosts);
  scene.add(createGroynes());
  scene.add(createDistantCoast());

  const gulls = createGulls(budget.gulls);
  for (const g of gulls) scene.add(g.group);

  /* ------------------------------ Kamera/Theatre ----------------------------- */
  const { sheet, cam } = getTheatre();
  let camValues = cam.value as CamValues;
  const unsubscribe = cam.onValuesChange((v) => {
    camValues = v as CamValues;
  });

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const lookAt = new THREE.Vector3();
  const applyCamera = () => {
    const { position: p, target: t, fov } = camValues;
    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;
    camera.position.set(p.x + pointer.x * 0.8, p.y + pointer.y * 0.35, p.z);
    lookAt.set(t.x + pointer.x * 0.4, t.y + pointer.y * 0.2, t.z);
    camera.lookAt(lookAt);
    if (camera.fov !== fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    sky.position.copy(camera.position);
  };

  /* --------------------------------- Größe ---------------------------------- */
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas.parentElement ?? canvas;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Hochformat: etwas mehr Bildwinkel, damit die Seebrücke im Bild bleibt
    camera.zoom = w / h < 0.8 ? 0.72 : 1;
    camera.updateProjectionMatrix();
    if (reduced) renderFrame(0);
  };

  /* -------------------------------- Rendering -------------------------------- */
  const tmp = new THREE.Vector3();
  const renderFrame = (dt: number) => {
    shared.uTime.value += dt;
    const t = shared.uTime.value;
    // Boote dümpeln sanft auf der Dünung
    for (const b of boats) {
      b.group.position.y = Math.sin(t * 1.1 + b.ph) * 0.09 + Math.sin(t * 0.63 + b.ph * 1.7) * 0.05;
      b.group.rotation.x = Math.sin(t * 0.9 + b.ph) * 0.035;
      b.group.rotation.z = Math.sin(t * 0.7 + b.ph * 0.5) * 0.025;
      b.group.rotation.y = b.yaw + Math.sin(t * 0.13 + b.ph) * 0.06;
    }
    for (const g of gulls) {
      const a = g.ph + t * g.w;
      const pos = tmp.set(g.c.x + Math.cos(a) * g.r, g.c.y + Math.sin(t * 0.5 + g.ph) * 0.8, g.c.z + Math.sin(a) * g.r * 0.6);
      const next = new THREE.Vector3(
        g.c.x + Math.cos(a + 0.05 * Math.sign(g.w)) * g.r,
        pos.y,
        g.c.z + Math.sin(a + 0.05 * Math.sign(g.w)) * g.r * 0.6,
      );
      g.group.position.copy(pos);
      g.group.lookAt(next);
      g.group.rotateZ(-Math.sign(g.w) * 0.35);
      const flapping = Math.max(0, Math.sin(t * 0.45 + g.ph));
      const flap = Math.sin(t * 8.5 + g.ph) * 0.6 * flapping + 0.14;
      g.left.rotation.z = flap;
      g.right.rotation.z = -flap;
    }
    applyCamera();
    renderer.render(scene, camera);
  };

  const governor = new FpsGovernor(renderer.getPixelRatio(), 0.75, (dpr) => {
    renderer.setPixelRatio(dpr);
    resize();
  });

  let visible = true;
  let firstFrame = true;
  const tick = (_time: number, deltaMs: number) => {
    if (!visible || document.hidden) return;
    renderFrame(Math.min(deltaMs / 1000, 0.05));
    governor.tick();
    if (firstFrame) {
      firstFrame = false;
      revealText();
    }
  };

  const ro = new ResizeObserver(resize);
  ro.observe(canvas.parentElement ?? canvas);
  const io = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? true;
  });
  io.observe(el);

  const onPointer = (e: PointerEvent) => {
    pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ty = -((e.clientY / window.innerHeight) * 2 - 1);
  };
  const pointerParallax = !reduced && !isCoarsePointer();
  if (pointerParallax) window.addEventListener('pointermove', onPointer, { passive: true });

  /* ------------------------------ Scroll-Choreo ------------------------------ */
  if (reduced) {
    // Ein ruhiges Standbild: Blick über den Dünenkamm auf Strand und Seebrücke.
    sheet.sequence.position = 4.2;
    camValues = cam.value as CamValues;
    shared.uTime.value = 12;
    curtain?.remove();
    resize();
  } else {
    el.classList.add('hero--cinematic');
    const proxy = { p: 0 };
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: el, start: 'top top', end: '+=280%', pin: true, scrub: 1.1, anticipatePin: 1 },
    });
    tl.to(proxy, { p: 1, duration: 1, onUpdate: () => void (sheet.sequence.position = proxy.p * SEQUENCE_LENGTH) }, 0);
    if (titleWrap) tl.to(titleWrap, { yPercent: -40, opacity: 0, filter: 'blur(10px)', duration: 0.16, ease: 'power2.in' }, 0.04);
    captions.forEach((cap, i) => {
      const at = Number(cap.dataset.at ?? 0.25 + i * 0.25);
      tl.fromTo(cap, { autoAlpha: 0, y: 50, filter: 'blur(12px)' }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 0.07, ease: 'power3.out' }, at);
      tl.to(cap, { autoAlpha: 0, y: -40, filter: 'blur(8px)', duration: 0.06, ease: 'power2.in' }, at + 0.17);
    });
    gsap.ticker.add(tick);
    // Fallback, falls das erste Frame (z. B. Shader-Kompilierung) auf sich warten lässt
    gsap.delayedCall(2.5, () => {
      if (firstFrame) {
        firstFrame = false;
        revealText();
      }
    });
  }

  return () => {
    gsap.ticker.remove(tick);
    ro.disconnect();
    io.disconnect();
    window.removeEventListener('pointermove', onPointer);
    unsubscribe();
    disposeObject(scene);
    renderer.dispose();
    renderer.forceContextLoss();
  };
};

export default mountHero;
