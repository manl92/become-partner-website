import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const COLORS = {
  ivory: 0xfff6ee,
  cocoa: 0x271c14,
  yellow: 0xffc63f,
  orange: 0xff7a1a,
  peach: 0xff9e55,
};

function makeGift({ size, body, ribbon, position, rotation, speed, amp, phase, spin }) {
  const group = new THREE.Group();
  const h = size * 0.82;

  const matBody = new THREE.MeshStandardMaterial({ color: body, roughness: 0.38, metalness: 0.02 });
  const matRibbon = new THREE.MeshStandardMaterial({ color: ribbon, roughness: 0.3, metalness: 0.03 });

  group.add(new THREE.Mesh(new RoundedBoxGeometry(size, h, size, 4, size * 0.06), matBody));
  // Two perpendicular ribbon bands wrapping the box
  group.add(new THREE.Mesh(new RoundedBoxGeometry(size * 1.05, h * 1.05, size * 0.15, 3, size * 0.03), matRibbon));
  group.add(new THREE.Mesh(new RoundedBoxGeometry(size * 0.15, h * 1.05, size * 1.05, 3, size * 0.03), matRibbon));

  // Bow: two tilted loops + knot
  const loopGeo = new THREE.TorusGeometry(size * 0.1, size * 0.034, 12, 28);
  const loopL = new THREE.Mesh(loopGeo, matRibbon);
  loopL.position.set(-size * 0.09, h * 0.56, 0);
  loopL.rotation.set(Math.PI / 2, 0, 0.65);
  const loopR = new THREE.Mesh(loopGeo, matRibbon);
  loopR.position.set(size * 0.09, h * 0.56, 0);
  loopR.rotation.set(Math.PI / 2, 0, -0.65);
  const knot = new THREE.Mesh(new THREE.SphereGeometry(size * 0.05, 16, 16), matRibbon);
  knot.position.set(0, h * 0.54, 0);
  group.add(loopL, loopR, knot);

  group.position.set(...position);
  group.rotation.set(...rotation);
  group.userData = { speed, amp, phase, spin, y0: position[1], rz0: rotation[2] };
  return group;
}

const GIFTS = [
  { size: 2.3, body: COLORS.ivory, ribbon: COLORS.orange, position: [0.1, -0.3, 0], rotation: [0.05, -0.5, -0.04], speed: 0.7, amp: 0.16, phase: 0, spin: 0.1 },
  { size: 1.15, body: COLORS.cocoa, ribbon: COLORS.yellow, position: [2.2, 1.5, -1.2], rotation: [0.1, 0.7, 0.08], speed: 1.0, amp: 0.2, phase: 1.7, spin: -0.16 },
  { size: 0.85, body: COLORS.yellow, ribbon: COLORS.cocoa, position: [-2.3, 1.9, -0.8], rotation: [-0.06, 0.4, 0.1], speed: 1.2, amp: 0.18, phase: 3.1, spin: 0.2 },
  { size: 1.0, body: COLORS.peach, ribbon: COLORS.ivory, position: [-2.4, -1.6, -0.5], rotation: [0.12, -0.9, -0.06], speed: 0.9, amp: 0.17, phase: 4.4, spin: -0.12 },
  { size: 0.9, body: COLORS.ivory, ribbon: COLORS.cocoa, position: [2.4, -1.7, -0.9], rotation: [-0.08, 0.25, 0.06], speed: 1.1, amp: 0.19, phase: 5.5, spin: 0.14 },
  { size: 0.6, body: COLORS.cocoa, ribbon: COLORS.orange, position: [0.4, 2.5, -1.8], rotation: [0.1, 0.9, -0.1], speed: 1.35, amp: 0.22, phase: 2.4, spin: 0.22 },
];

export function createHeroScene(container, { reducedMotion = false } = {}) {
  if (!container) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }

  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
  camera.position.set(0, 0, 10.5);

  const group = new THREE.Group();
  scene.add(group);
  const gifts = GIFTS.map((cfg) => {
    const gift = makeGift(cfg);
    group.add(gift);
    return gift;
  });

  scene.add(new THREE.HemisphereLight(0xfff2e6, 0x7a3a12, 1.1));
  const key = new THREE.DirectionalLight(0xffffff, 1.9);
  key.position.set(5, 8, 6);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xffd9b8, 0.5);
  fill.position.set(-5, 2, -3);
  scene.add(fill);

  // Pointer parallax
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  function onPointerMove(e) {
    pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
  }
  if (!reducedMotion) window.addEventListener('pointermove', onPointerMove, { passive: true });

  const clock = new THREE.Clock();
  let running = true;
  let visible = true;

  function render() {
    const t = clock.getElapsedTime();
    if (!reducedMotion) {
      for (const gift of gifts) {
        const u = gift.userData;
        gift.position.y = u.y0 + Math.sin(t * u.speed + u.phase) * u.amp;
        gift.rotation.y += u.spin * 0.004;
        gift.rotation.z = u.rz0 + Math.sin(t * 0.5 + u.phase) * 0.045;
      }
      pointer.x += (pointer.tx - pointer.x) * 0.04;
      pointer.y += (pointer.ty - pointer.y) * 0.04;
      group.rotation.y = pointer.x * 0.22;
      group.rotation.x = pointer.y * 0.12;
    }
    renderer.render(scene, camera);
  }

  function tick() {
    if (!running || !visible) return;
    render();
    requestAnimationFrame(tick);
  }

  function resize() {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Pull the camera back on narrow containers so the cluster fits
    camera.position.z = camera.aspect < 0.9 ? 14 : 10.5;
    camera.updateProjectionMatrix();
    if (reducedMotion) render();
  }

  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();

  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && running && !reducedMotion) requestAnimationFrame(tick);
  });
  io.observe(container);

  if (reducedMotion) {
    render();
  } else {
    requestAnimationFrame(tick);
  }

  return {
    group,
    destroy() {
      running = false;
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      renderer.dispose();
    },
  };
}
