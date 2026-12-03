/**
 * „Ein Tag in Bansin“ – Canvas-2D-Szene, deren Tageszeit an die Scrollposition
 * gekoppelt ist (05:00 → 23:00). Himmel, Sonne/Mond, Glitzerpfad, Seebrücke mit
 * Laternen, Strandkörbe und Möwen werden pro Frame prozedural gezeichnet –
 * keine Bildsequenz-Downloads, scharf auf jedem Display.
 *
 * Reduced Motion: kein Pin/Scrub, stattdessen ein Schieberegler für die Uhrzeit.
 */
import { gsap } from '../core/motion';
import { detectQuality, qualityBudget } from '../core/env';
import type { Mount } from '../core/app';
import { rng } from './terrain';

type RGB = [number, number, number];
interface Key {
  t: number;
  top: string;
  bottom: string;
  seaTop: string;
  seaBottom: string;
  sand: string;
  light: number;
}

const KEYS: Key[] = [
  { t: 0.0, top: '#26355a', bottom: '#eea27c', seaTop: '#56607e', seaBottom: '#1b2541', sand: '#8a786a', light: 0.42 },
  { t: 0.18, top: '#78aed2', bottom: '#f5dcc0', seaTop: '#7aa9bb', seaBottom: '#235670', sand: '#e3cfab', light: 0.9 },
  { t: 0.45, top: '#3a8bc2', bottom: '#d2e7f0', seaTop: '#4f9cbb', seaBottom: '#15486a', sand: '#efdfbe', light: 1 },
  { t: 0.7, top: '#6889b2', bottom: '#f7c48c', seaTop: '#9aa7a8', seaBottom: '#284a5f', sand: '#e1bd8c', light: 0.85 },
  { t: 0.84, top: '#2a3360', bottom: '#e8876a', seaTop: '#6d5f78', seaBottom: '#1c2140', sand: '#7a6257', light: 0.38 },
  { t: 1.0, top: '#060c1d', bottom: '#1b2746', seaTop: '#18233f', seaBottom: '#050a17', sand: '#2a2932', light: 0.12 },
];

const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a: RGB, b: RGB, k: number): RGB => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const css = (c: RGB, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const smooth = (e0: number, e1: number, x: number) => {
  const t = Math.min(Math.max((x - e0) / (e1 - e0), 0), 1);
  return t * t * (3 - 2 * t);
};

function sample(t: number) {
  let i = 0;
  while (i < KEYS.length - 2 && t > KEYS[i + 1]!.t) i++;
  const a = KEYS[i]!;
  const b = KEYS[i + 1]!;
  const k = smooth(0, 1, (t - a.t) / (b.t - a.t));
  return {
    top: mix(hex(a.top), hex(b.top), k),
    bottom: mix(hex(a.bottom), hex(b.bottom), k),
    seaTop: mix(hex(a.seaTop), hex(b.seaTop), k),
    seaBottom: mix(hex(a.seaBottom), hex(b.seaBottom), k),
    sand: mix(hex(a.sand), hex(b.sand), k),
    light: a.light + (b.light - a.light) * k,
  };
}

const mountDaycycle: Mount = (el, { reduced }) => {
  const canvas = el.querySelector<HTMLCanvasElement>('[data-day-canvas]');
  const clock = el.querySelector<HTMLElement>('[data-day-clock]');
  const slider = el.querySelector<HTMLInputElement>('[data-day-slider]');
  const captions = [...el.querySelectorAll<HTMLElement>('[data-day-caption]')];
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return;

  const dprMax = Math.min(qualityBudget[detectQuality()].dpr, 2);
  const rand = rng(5);
  const stars = Array.from({ length: 140 }, () => ({ x: rand(), y: rand() * 0.5, r: 0.4 + rand() * 1.1, p: rand() * 6.28 }));
  const korbs = [
    { x: 0.58, s: 0.6, n: 'MS 52' },
    { x: 0.86, s: 1.0, n: 'MS 57' },
  ];
  let W = 0;
  let H = 0;
  const state = { t: reduced ? 0.7 : 0, time: 0 };

  const resize = () => {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio, dprMax);
    W = r.width;
    H = r.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  };

  /**
   * Strandkorb von hinten (Blick Richtung See), Bansiner Form: kastenförmige
   * weiße Rückwand, gerundete obere Kante, schmale Seitenwand mit braunem
   * Vorderrahmen, schwarze Korbnummer.
   */
  function drawKorb(x: number, y: number, s: number, label: string, light: number) {
    const w = 44 * s;
    const h = 56 * s;
    const dw = w * 0.3; // sichtbare Seitenwand (leicht schräg von hinten)
    const dy = h * 0.06;
    const round = h * 0.16; // gerundete Dachkante
    const white = mix(hex('#34363a'), hex('#f6f4ef'), light);
    const shade = mix(white, hex('#2a2622'), 0.28);
    const wood = mix(hex('#1c140e'), hex('#6b4528'), light);
    const c = ctx!;
    c.save();
    c.translate(x, y);
    // Schatten im Sand
    c.fillStyle = `rgba(30,20,10,${0.25 * light})`;
    c.beginPath();
    c.ellipse(w * 0.3, 2, w * 0.8, 5 * s, 0, 0, Math.PI * 2);
    c.fill();
    // Seitenwand rechts (nach hinten versetzt), mit gerundeter Dachkante
    c.fillStyle = css(shade);
    c.beginPath();
    c.moveTo(w / 2, 0);
    c.lineTo(w / 2 + dw, -dy);
    c.lineTo(w / 2 + dw, -h - dy);
    c.lineTo(w / 2 + round * 0.6, -h - dy * 0.4);
    c.quadraticCurveTo(w / 2, -h, w / 2, -h + round);
    c.closePath();
    c.fill();
    // Brauner Vorderrahmen der Seitenwand
    c.strokeStyle = css(wood);
    c.lineWidth = Math.max(1, 2.2 * s);
    c.beginPath();
    c.moveTo(w / 2 + dw, -dy);
    c.lineTo(w / 2 + dw, -h - dy);
    c.stroke();
    // Rückwand mit Rundung oben
    const g = c.createLinearGradient(0, -h, 0, 0);
    g.addColorStop(0, css(mix(white, hex('#ffffff'), 0.2)));
    g.addColorStop(0.22, css(white));
    g.addColorStop(1, css(mix(white, shade, 0.4)));
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(-w / 2, 0);
    c.lineTo(-w / 2, -h + round);
    c.quadraticCurveTo(-w / 2, -h, -w / 2 + round, -h);
    c.lineTo(w / 2 - round, -h);
    c.quadraticCurveTo(w / 2, -h, w / 2, -h + round);
    c.lineTo(w / 2, 0);
    c.closePath();
    c.fill();
    // Kante der Dachrundung
    c.strokeStyle = css(shade, 0.5);
    c.lineWidth = Math.max(0.6, s * 0.8);
    c.beginPath();
    c.moveTo(-w / 2 + 1, -h + round);
    c.lineTo(w / 2 - 1, -h + round);
    c.stroke();
    // Flechtstruktur
    c.strokeStyle = css(shade, 0.25);
    for (let i = 1; i < 5; i++) {
      const yy = -h * 0.14 * i;
      c.beginPath();
      c.moveTo(-w / 2 + 2, yy);
      c.lineTo(w / 2 - 2, yy);
      c.stroke();
    }
    // Korbnummer
    c.fillStyle = css(mix(hex('#3a3c40'), hex('#16181a'), light));
    c.font = `700 ${Math.round(11 * s)}px "Arial Narrow", Arial, sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(label, 0, -h * 0.58, w * 0.9);
    c.restore();
  }

  /** Buhne: Pfahlreihe vom Strand ins Wasser, perspektivisch verjüngt. */
  function drawGroyne(x0: number, y0: number, x1: number, y1: number, light: number, gulls: boolean) {
    const c = ctx!;
    const col = mix(hex('#0f0d0c'), hex('#3a2e24'), light);
    const n = 34;
    for (let i = 0; i < n; i++) {
      const k = i / (n - 1);
      const kk = 1 - (1 - k) ** 1.8;
      const x = x0 + (x1 - x0) * kk;
      const y = y0 + (y1 - y0) * kk;
      const sc = (1 - kk * 0.7) * (H / 900) * 1.3;
      c.fillStyle = css(col);
      c.fillRect(x - 1.6 * sc, y - 9 * sc, 3.2 * sc + 0.4, 10 * sc + 0.4);
      if (gulls && i % 7 === 3) {
        c.fillStyle = css(mix(hex('#2a2e33'), hex('#ffffff'), light));
        c.beginPath();
        c.ellipse(x, y - 11 * sc, 3 * sc + 0.4, 1.8 * sc + 0.3, 0, 0, Math.PI * 2);
        c.fill();
      }
    }
  }

  /** Kleines Fischerboot auf Reede, dümpelt mit der Dünung. */
  function drawBoat(x: number, y: number, s: number, light: number, time: number) {
    const c = ctx!;
    c.save();
    c.translate(x, y + Math.sin(time * 1.1) * 1.5 * s);
    c.rotate(Math.sin(time * 0.8) * 0.03);
    const hull = mix(hex('#24140e'), hex('#b45a26'), light);
    const white = mix(hex('#2e3134'), hex('#f3f1ea'), light);
    const dark = mix(hex('#0d0f10'), hex('#2b3236'), light);
    c.fillStyle = css(hull);
    c.beginPath();
    c.moveTo(-34 * s, -8 * s);
    c.lineTo(36 * s, -12 * s);
    c.quadraticCurveTo(30 * s, 2 * s, 18 * s, 3 * s);
    c.lineTo(-30 * s, 3 * s);
    c.closePath();
    c.fill();
    c.fillStyle = css(white);
    c.fillRect(-22 * s, -24 * s, 16 * s, 15 * s);
    c.fillStyle = css(mix(hex('#3a2a1a'), hex('#c98f45'), light));
    c.fillRect(-24 * s, -26 * s, 20 * s, 3 * s);
    c.fillStyle = css(dark);
    c.fillRect(-19 * s, -20 * s, 10 * s, 4 * s);
    c.fillRect(13 * s, -42 * s, 1.6 * s, 31 * s);
    c.fillRect(14 * s, -42 * s, 7 * s, 5 * s);
    // Spiegelung
    c.fillStyle = css(hull, 0.18);
    c.fillRect(-30 * s, 4 * s, 60 * s, 3 * s);
    c.restore();
  }

  function draw() {
    if (!W || !H) return;
    const { t, time } = state;
    const p = sample(t);
    const horizon = H * 0.54;
    const shoreY = H * 0.74; // breiter Strand, Körbe stehen weit vom Wasser
    const night = smooth(0.8, 0.95, t) + (1 - smooth(0.0, 0.07, t)) * 0.6;

    // Himmel
    const sky = ctx!.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, css(p.top));
    sky.addColorStop(1, css(p.bottom));
    ctx!.fillStyle = sky;
    ctx!.fillRect(0, 0, W, horizon + 1);

    // Sterne
    if (night > 0.01) {
      for (const s of stars) {
        const tw = 0.6 + 0.4 * Math.sin(time * 2 + s.p);
        ctx!.fillStyle = `rgba(255,250,235,${night * tw * 0.85})`;
        ctx!.beginPath();
        ctx!.arc(s.x * W, s.y * horizon * 1.6, s.r, 0, Math.PI * 2);
        ctx!.fill();
      }
    }

    // Sonne (Bogen von rechts nach links), Mond in der Nacht
    const sp = (t - 0.03) / 0.83;
    const sunX = W * (0.86 - 0.72 * sp);
    const sunY = horizon - Math.sin(Math.min(Math.max(sp, 0), 1) * Math.PI) * H * 0.42 + (sp < 0 || sp > 1 ? 40 : 0);
    const low = 1 - Math.min(1, Math.sin(Math.min(Math.max(sp, 0), 1) * Math.PI) * 2.2);
    const sunCol = mix(hex('#fff4dc'), hex('#ff9a5a'), low);
    const glow = ctx!.createRadialGradient(sunX, sunY, 0, sunX, sunY, H * 0.35);
    glow.addColorStop(0, css(sunCol, 0.55 * (1 - night)));
    glow.addColorStop(1, css(sunCol, 0));
    ctx!.fillStyle = glow;
    ctx!.fillRect(0, 0, W, horizon);
    ctx!.fillStyle = css(sunCol, 1 - night * 0.9);
    ctx!.beginPath();
    ctx!.arc(sunX, sunY, Math.max(10, H * 0.028), 0, Math.PI * 2);
    ctx!.fill();

    const moonK = smooth(0.82, 0.98, t);
    const moonX = W * 0.8;
    const moonY = horizon - moonK * H * 0.3;
    if (moonK > 0) {
      const mg = ctx!.createRadialGradient(moonX, moonY, 0, moonX, moonY, H * 0.14);
      mg.addColorStop(0, `rgba(230,235,255,${0.3 * moonK})`);
      mg.addColorStop(1, 'rgba(230,235,255,0)');
      ctx!.fillStyle = mg;
      ctx!.fillRect(0, 0, W, horizon);
      ctx!.fillStyle = `rgba(246,243,232,${moonK})`;
      ctx!.beginPath();
      ctx!.arc(moonX, moonY, H * 0.018, 0, Math.PI * 2);
      ctx!.fill();
    }

    // Ostsee
    const sea = ctx!.createLinearGradient(0, horizon, 0, shoreY);
    sea.addColorStop(0, css(p.seaTop));
    sea.addColorStop(1, css(p.seaBottom));
    ctx!.fillStyle = sea;
    ctx!.fillRect(0, horizon, W, shoreY - horizon + 2);

    // Wellenlinien + Glitzerpfad (perspektivisch dichter am Horizont)
    const rows = 46;
    const glitterX = moonK > 0.3 ? moonX : sunX;
    const glitterStrength = moonK > 0.3 ? moonK * 0.7 : (1 - night) * (sp > 0 && sp < 1 ? 1 : 0);
    for (let i = 0; i < rows; i++) {
      const k = (i + 1) / rows;
      const y = horizon + (shoreY - horizon) * k * k;
      const len = 6 + k * 50;
      const drift = (time * (8 + k * 30) + i * 97) % (len * 4);
      ctx!.strokeStyle = css(mix(p.seaTop, hex('#ffffff'), 0.4), 0.12 + k * 0.1);
      ctx!.lineWidth = 0.6 + k * 1.4;
      ctx!.beginPath();
      for (let x = -drift; x < W; x += len * 4) {
        ctx!.moveTo(x, y);
        ctx!.lineTo(x + len, y);
      }
      ctx!.stroke();
      if (glitterStrength > 0.02) {
        const spread = 14 + k * W * 0.12;
        for (let j = 0; j < 3; j++) {
          const gx = glitterX + Math.sin(i * 12.9 + j * 4.1 + time * (1.5 + j)) * spread;
          const a = glitterStrength * 0.6 * (0.35 + 0.65 * Math.abs(Math.sin(time * 3 + i + j)));
          ctx!.strokeStyle = css(moonK > 0.3 ? hex('#eef2ff') : sunCol, a);
          ctx!.beginPath();
          ctx!.moveTo(gx - len * 0.4, y);
          ctx!.lineTo(gx + len * 0.4, y);
          ctx!.stroke();
        }
      }
    }

    // Fischerboot auf Reede und Buhnen
    drawBoat(W * 0.6, horizon + (shoreY - horizon) * 0.3, H / 1100, p.light, time);
    // Buhnen reichen nur ins flache Wasser – nicht bis zum Horizont
    const groyneEnd = shoreY - (shoreY - horizon) * 0.42;
    drawGroyne(W * 0.72, shoreY + H * 0.015, W * 0.765, groyneEnd, p.light, 1 - night > 0.5);

    // Seebrücke: vom Strand links in die See, perspektivisch verjüngt.
    // Aufbau wie in Bansin: Pfahljoche mit Kreuzverbänden, Deck mit Stirnbrett,
    // Geländer mit Pfosten, Hand- und Knieholm, Doppellaternen, T-Kopf mit Anleger.
    const pier0 = { x: W * -0.02, y: shoreY + H * 0.03 };
    const pier1 = { x: W * 0.3, y: horizon + H * 0.012 };
    const ctl = { x: pier0.x + (pier1.x - pier0.x) * 0.55, y: pier1.y + (pier0.y - pier1.y) * 0.18 };
    const U = H / 900;
    const pierCol = mix(hex('#1d1a1c'), hex('#ece6da'), p.light);
    const fasciaCol = mix(hex('#141214'), hex('#b9b0a2'), p.light);
    const pileCol = mix(hex('#121012'), hex('#5a4a3c'), p.light);
    const lampOn = Math.min(1, smooth(0.78, 0.88, t) + (1 - smooth(0.02, 0.1, t)));
    /** Punkt auf der Brückenachse; k = 0 Strand … 1 Brückenkopf (perspektivisch gestaucht). */
    const at = (k: number) => {
      const u = 1 - (1 - k) ** 2.2;
      const m = 1 - u;
      return {
        x: m * m * pier0.x + 2 * m * u * ctl.x + u * u * pier1.x,
        y: m * m * pier0.y + 2 * m * u * ctl.y + u * u * pier1.y,
        sc: (1 - u * 0.92) * U * 1.1,
      };
    };
    const line = (x0: number, y0: number, x1: number, y1: number, w: number, c: RGB, a = 1) => {
      ctx!.strokeStyle = css(c, a);
      ctx!.lineWidth = Math.max(0.5, w);
      ctx!.beginPath();
      ctx!.moveTo(x0, y0);
      ctx!.lineTo(x1, y1);
      ctx!.stroke();
    };
    const samples = Array.from({ length: 81 }, (_, i) => at(i / 80));
    ctx!.lineCap = 'butt';

    // Schatten des Decks auf dem Wasser
    ctx!.fillStyle = css(hex('#0b1620'), 0.12 + 0.08 * p.light);
    ctx!.beginPath();
    samples.forEach((q, i) => (i ? ctx!.lineTo(q.x, q.y + 30 * q.sc) : ctx!.moveTo(q.x, q.y + 30 * q.sc)));
    for (let i = samples.length - 1; i >= 0; i--) ctx!.lineTo(samples[i]!.x + 6 * samples[i]!.sc, samples[i]!.y + 36 * samples[i]!.sc);
    ctx!.fill();

    // Pfahljoche: je zwei Pfähle, zwischen den Jochen ein Andreaskreuz
    const bents = 34;
    for (let i = 0; i <= bents; i++) {
      const q = at(i / bents);
      const deckLow = q.y + 5 * q.sc;
      const water = q.y + 28 * q.sc;
      line(q.x, deckLow, q.x, water, 3.2 * q.sc, pileCol);
      line(q.x + 2.2 * q.sc, deckLow, q.x + 2.2 * q.sc, water - 1.5 * q.sc, 2.4 * q.sc, pileCol, 0.75);
      // Holm unter dem Deck
      line(q.x - 2.5 * q.sc, deckLow + 1.2 * q.sc, q.x + 4.5 * q.sc, deckLow + 1.2 * q.sc, 1.6 * q.sc, pileCol);
      if (i < bents) {
        const n = at((i + 1) / bents);
        const nLow = n.y + 5 * n.sc;
        const nWater = n.y + 22 * n.sc;
        line(q.x, deckLow + 2 * q.sc, n.x, nWater, 0.9 * q.sc, pileCol, 0.8);
        line(q.x, q.y + 22 * q.sc, n.x, nLow + 2 * n.sc, 0.9 * q.sc, pileCol, 0.8);
      }
      // Pfahlspiegelung im Wasser
      line(q.x, water, q.x, water + 10 * q.sc, 2 * q.sc, pileCol, 0.25);
    }

    // Deck: Stirnbrett (Fläche) + helle Oberkante
    ctx!.fillStyle = css(fasciaCol);
    ctx!.beginPath();
    samples.forEach((q, i) => (i ? ctx!.lineTo(q.x, q.y) : ctx!.moveTo(q.x, q.y)));
    for (let i = samples.length - 1; i >= 0; i--) ctx!.lineTo(samples[i]!.x, samples[i]!.y + 5 * samples[i]!.sc);
    ctx!.fill();
    ctx!.strokeStyle = css(pierCol);
    ctx!.lineWidth = Math.max(0.6, 1.6 * U);
    ctx!.beginPath();
    samples.forEach((q, i) => (i ? ctx!.lineTo(q.x, q.y) : ctx!.moveTo(q.x, q.y)));
    ctx!.stroke();

    // Geländer: Pfosten an jedem Joch, Handlauf und Knieholm
    const railH = 11;
    for (let i = 0; i <= bents * 2; i++) {
      const q = at(i / (bents * 2));
      line(q.x, q.y, q.x, q.y - railH * q.sc, 1.1 * q.sc, pierCol);
    }
    for (const h of [railH, railH * 0.5]) {
      ctx!.strokeStyle = css(pierCol, h === railH ? 1 : 0.8);
      ctx!.lineWidth = Math.max(0.5, (h === railH ? 1.3 : 0.8) * U);
      ctx!.beginPath();
      samples.forEach((q, i) => (i ? ctx!.lineTo(q.x, q.y - h * q.sc) : ctx!.moveTo(q.x, q.y - h * q.sc)));
      ctx!.stroke();
    }

    // Doppellaternen an jedem dritten Joch
    for (let i = 1; i <= bents; i += 3) {
      const q = at(i / bents);
      const top = q.y - 40 * q.sc;
      line(q.x, q.y, q.x, top, 1.8 * q.sc, pierCol);
      line(q.x - 4 * q.sc, top + 2 * q.sc, q.x + 4 * q.sc, top + 2 * q.sc, 1.1 * q.sc, pierCol);
      for (const dx of [-4, 4]) {
        const gx = q.x + dx * q.sc;
        const gy = top + 4.5 * q.sc;
        ctx!.fillStyle = lampOn > 0.01 ? `rgba(255,226,170,${0.5 + 0.5 * lampOn})` : css(mix(pierCol, hex('#ffffff'), 0.3));
        ctx!.beginPath();
        ctx!.arc(gx, gy, Math.max(0.6, 1.8 * q.sc), 0, Math.PI * 2);
        ctx!.fill();
        if (lampOn > 0.01) {
          const lg = ctx!.createRadialGradient(gx, gy, 0, gx, gy, 22 * q.sc + 4);
          lg.addColorStop(0, `rgba(255,214,150,${0.75 * lampOn})`);
          lg.addColorStop(1, 'rgba(255,214,150,0)');
          ctx!.fillStyle = lg;
          ctx!.fillRect(gx - 40, gy - 40, 80, 80);
        }
      }
      if (lampOn > 0.01) {
        // Lichtstreifen der Laterne auf dem Wasser
        ctx!.fillStyle = `rgba(255,206,140,${0.22 * lampOn})`;
        ctx!.fillRect(q.x - 1.5 * q.sc - 0.5, q.y + 28 * q.sc, 3 * q.sc + 1, (shoreY - q.y) * 0.5 * q.sc / U + 8);
      }
    }

    // Brückenkopf (T-Kopf): quer verbreiterte Plattform mit Geländer, Eckleuchten
    // und tiefer liegendem Schiffsanleger – keine Aufbauten
    {
      const q = at(1);
      const hw = 15 * q.sc + 6 * U;
      const th = 2 + 4 * q.sc;
      ctx!.fillStyle = css(fasciaCol);
      ctx!.fillRect(q.x - hw, q.y, hw * 2, th);
      line(q.x - hw, q.y, q.x + hw, q.y, 1.4 * U, pierCol);
      for (let j = 0; j <= 8; j++) {
        const px = q.x - hw + (hw * 2 * j) / 8;
        line(px, q.y + th, px, q.y + th + 7 * U * 0.6, 1.2 * U * 0.6, pileCol);
        line(px, q.y, px, q.y - 4 * U * 0.6, 0.7 * U * 0.6, pierCol);
      }
      line(q.x - hw, q.y - 4 * U * 0.6, q.x + hw, q.y - 4 * U * 0.6, 0.8 * U * 0.6, pierCol);
      // Anleger: niedriger Steg rechts vor dem Kopf
      const ly = q.y + th + 3 * U * 0.6;
      ctx!.fillStyle = css(fasciaCol, 0.9);
      ctx!.fillRect(q.x + hw * 0.2, ly, hw * 1.1, 1.2 * U);
      line(q.x + hw * 1.3, ly - 1.5 * U, q.x + hw * 1.3, ly + 3 * U, 1 * U * 0.6, pileCol);
      // Eckleuchten
      for (const sx of [-1, 1]) {
        const lx = q.x + sx * hw;
        line(lx, q.y, lx, q.y - 12 * U * 0.6, 0.9 * U * 0.6, pierCol);
        if (lampOn > 0.01) {
          const lg = ctx!.createRadialGradient(lx, q.y - 12 * U * 0.6, 0, lx, q.y - 12 * U * 0.6, 8 * U);
          lg.addColorStop(0, `rgba(255,214,150,${0.8 * lampOn})`);
          lg.addColorStop(1, 'rgba(255,214,150,0)');
          ctx!.fillStyle = lg;
          ctx!.fillRect(lx - 12 * U, q.y - 22 * U, 24 * U, 24 * U);
        }
      }
    }
    ctx!.lineCap = 'round';

    // Strand + Brandungssaum
    const sandG = ctx!.createLinearGradient(0, shoreY, 0, H);
    sandG.addColorStop(0, css(mix(p.sand, p.seaBottom, 0.35)));
    sandG.addColorStop(0.15, css(p.sand));
    sandG.addColorStop(1, css(mix(p.sand, hex('#000000'), 0.15)));
    ctx!.fillStyle = sandG;
    ctx!.beginPath();
    ctx!.moveTo(0, H);
    for (let x = 0; x <= W; x += 12) {
      ctx!.lineTo(x, shoreY + Math.sin(x * 0.012 + time * 0.8) * 4 + Math.sin(x * 0.031 - time * 0.5) * 2);
    }
    ctx!.lineTo(W, H);
    ctx!.fill();
    ctx!.strokeStyle = css(mix(hex('#ffffff'), p.sand, 1 - p.light), 0.7 * p.light + 0.1);
    ctx!.lineWidth = 2;
    ctx!.beginPath();
    for (let x = 0; x <= W; x += 12) {
      const y = shoreY - 3 + Math.sin(x * 0.012 + time * 0.8) * 4 + Math.sin(x * 0.031 - time * 0.5) * 2;
      if (x === 0) ctx!.moveTo(x, y);
      else ctx!.lineTo(x, y);
    }
    ctx!.stroke();

    // Strandkörbe (Rückansicht, Blick Richtung See)
    for (const k of korbs) {
      const baseY = shoreY + (H - shoreY) * (0.5 + k.s * 0.4);
      drawKorb(W * k.x, baseY, k.s * (H / 900) * 1.6, k.n, p.light);
    }

    // Möwen am Tag
    const gullA = (1 - night) * p.light;
    if (gullA > 0.05) {
      ctx!.strokeStyle = css(mix(hex('#ffffff'), hex('#1a2630'), p.light * 0.8), gullA);
      ctx!.lineWidth = 2;
      ctx!.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        const gx = ((time * (18 + i * 6) + i * 260) % (W + 200)) - 100;
        const gy = horizon * (0.35 + i * 0.12) + Math.sin(time + i) * 10;
        const f = Math.sin(time * 7 + i * 2) * 5;
        const s = 9 + i * 2;
        ctx!.beginPath();
        ctx!.moveTo(gx - s, gy - f);
        ctx!.quadraticCurveTo(gx - s / 2, gy - s * 0.6, gx, gy);
        ctx!.quadraticCurveTo(gx + s / 2, gy - s * 0.6, gx + s, gy - f);
        ctx!.stroke();
      }
    }

    if (clock) {
      const minutes = Math.round((5 + t * 18) * 60);
      clock.textContent = `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
    }
  }

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  let visible = false;
  const io = new IntersectionObserver(([e]) => (visible = e?.isIntersecting ?? false));
  io.observe(el);

  if (reduced) {
    el.classList.add('day--static');
    const onInput = () => {
      state.t = Number(slider?.value ?? 70) / 100;
      draw();
    };
    slider?.addEventListener('input', onInput);
    return () => {
      ro.disconnect();
      io.disconnect();
      slider?.removeEventListener('input', onInput);
    };
  }

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: el, start: 'top top', end: '+=320%', pin: true, scrub: 0.8 },
  });
  tl.to(state, { t: 1, duration: 1 }, 0);
  captions.forEach((cap) => {
    const at = Number(cap.dataset.at ?? 0);
    tl.fromTo(cap, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.05, ease: 'power2.out' }, at);
    tl.to(cap, { autoAlpha: 0, y: -24, duration: 0.05, ease: 'power2.in' }, at + 0.14);
  });

  const tick = (_: number, dt: number) => {
    if (!visible || document.hidden) return;
    state.time += Math.min(dt, 50) / 1000;
    draw();
  };
  gsap.ticker.add(tick);

  return () => {
    gsap.ticker.remove(tick);
    ro.disconnect();
    io.disconnect();
  };
};

export default mountDaycycle;
