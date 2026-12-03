/**
 * Strandkorb-Bühne: ein einzelner Strandkorb in Nahaufnahme.
 * - dreht sich beim Durchscrollen (ScrollTrigger-Scrub)
 * - lässt sich mit Maus/Touch drehen (mit Trägheit) und per Pfeiltasten
 * - Stoffmuster über Buttons wechselbar (Microinteraction)
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { gsap } from '../core/motion';
import { detectQuality, qualityBudget, hasWebGL } from '../core/env';
import type { Mount } from '../core/app';
import { createStrandkorb, createContactShadow, disposeObject, STRIPES, type StripeName } from './strandkorb-model';

const mountStage: Mount = (el, { reduced }) => {
  const canvas = el.querySelector<HTMLCanvasElement>('[data-korb-canvas]');
  const stage = el.querySelector<HTMLElement>('[data-korb-stage]');
  const buttons = [...el.querySelectorAll<HTMLButtonElement>('[data-stripe]')];
  if (!canvas || !stage || !hasWebGL()) {
    el.classList.add('korb--fallback');
    return;
  }

  const budget = qualityBudget[detectQuality()];
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, budget.dpr));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.55;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 1.35, 5.4);
  camera.lookAt(0, 0.85, 0);

  const sun = new THREE.DirectionalLight('#ffe2c0', 2.4);
  sun.position.set(-3, 5, 4);
  scene.add(sun, new THREE.HemisphereLight('#dfeef5', '#e6d2aa', 0.9));

  const pivot = new THREE.Group();
  const korb = createStrandkorb(STRIPES.ostseeblau, true, 'MS 18');
  korb.position.y = 0;
  const shadow = createContactShadow(2.6);
  shadow.position.y = 0.005;
  pivot.add(korb);
  scene.add(pivot, shadow);

  // Zustand: Scroll-Drehung + Nutzer-Drehung (mit Trägheit)
  const rot = { scroll: -0.7, user: 0, velocity: 0 };
  let dragging = false;
  let lastX = 0;

  const onDown = (e: PointerEvent) => {
    dragging = true;
    lastX = e.clientX;
    stage.setPointerCapture(e.pointerId);
    stage.dataset.dragging = 'true';
  };
  const onMove = (e: PointerEvent) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    rot.velocity = dx * 0.008;
    rot.user += rot.velocity;
  };
  const onUp = () => {
    dragging = false;
    delete stage.dataset.dragging;
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowLeft') rot.velocity -= 0.06;
    else if (e.key === 'ArrowRight') rot.velocity += 0.06;
    else return;
    e.preventDefault();
  };
  stage.addEventListener('pointerdown', onDown);
  stage.addEventListener('pointermove', onMove);
  stage.addEventListener('pointerup', onUp);
  stage.addEventListener('pointercancel', onUp);
  stage.addEventListener('keydown', onKey);

  // Stoffwechsel
  const select = (btn: HTMLButtonElement) => {
    const name = btn.dataset.stripe as StripeName;
    const color = STRIPES[name];
    if (!color) return;
    korb.userData.setStripe(color);
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    el.style.setProperty('--stripe', color);
    if (!reduced) {
      gsap.fromTo(pivot.scale, { x: 0.96, y: 0.96, z: 0.96 }, { x: 1, y: 1, z: 1, duration: 0.9, ease: 'elastic.out(1, 0.45)' });
      rot.velocity += 0.12;
    }
  };
  const clickHandlers = buttons.map((b) => {
    const h = () => select(b);
    b.addEventListener('click', h);
    return () => b.removeEventListener('click', h);
  });

  if (!reduced) {
    gsap.fromTo(
      rot,
      { scroll: -1.1 },
      { scroll: 1.0, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 1.2 } },
    );
  }

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = stage;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(stage);

  let visible = false;
  const io = new IntersectionObserver(([e]) => (visible = e?.isIntersecting ?? false));
  io.observe(stage);

  const tick = () => {
    if (!visible || document.hidden) return;
    if (!dragging) {
      rot.user += rot.velocity;
      rot.velocity *= 0.93;
    }
    pivot.rotation.y = rot.scroll + rot.user;
    renderer.render(scene, camera);
  };
  gsap.ticker.add(tick);

  return () => {
    gsap.ticker.remove(tick);
    ro.disconnect();
    io.disconnect();
    clickHandlers.forEach((off) => off());
    stage.removeEventListener('pointerdown', onDown);
    stage.removeEventListener('pointermove', onMove);
    stage.removeEventListener('pointerup', onUp);
    stage.removeEventListener('pointercancel', onUp);
    stage.removeEventListener('keydown', onKey);
    disposeObject(scene);
    envTex.dispose();
    pmrem.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  };
};

export default mountStage;
