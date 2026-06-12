import './styles/main.css';
import Lenis from 'lenis';
import { gsap, ScrollTrigger, initAnimations } from './js/animations.js';
import { initMobileMenu, initFaq, initQuotes, initForm } from './js/ui.js';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------- Smooth scroll ---------------- */
let lenis = null;
if (!reducedMotion) {
  lenis = new Lenis({ duration: 1.1, easing: (t) => 1 - Math.pow(1 - t, 4) });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* Anchor links through Lenis */
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (e) => {
    const id = link.getAttribute('href');
    if (id.length < 2) return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    if (lenis) {
      lenis.scrollTo(target, { offset: 0 });
    } else {
      target.scrollIntoView({ behavior: 'auto' });
    }
  });
});

/* ---------------- Boot ---------------- */
/* Three.js is code-split: the page is interactive before the 3D chunk lands */
const scenePromise = import('./js/scene.js')
  .then(({ createHeroScene }) => createHeroScene(document.getElementById('hero-scene'), { reducedMotion }))
  .catch(() => null);

initMobileMenu({ reducedMotion });
initFaq({ reducedMotion });
initQuotes({ reducedMotion });
initForm({ reducedMotion });

/* Wait for fonts so SplitText measures correct line breaks */
const fontsReady = Promise.race([
  document.fonts.ready,
  new Promise((r) => setTimeout(r, 1800)),
]);

Promise.all([fontsReady, scenePromise]).then(([, scene]) => {
  hidePreloader();
  initAnimations({ sceneGroup: scene?.group ?? null, reducedMotion });
});

function hidePreloader() {
  const pre = document.getElementById('preloader');
  if (!pre) return;
  if (reducedMotion) {
    pre.classList.add('is-done');
    return;
  }
  gsap.to(pre, {
    yPercent: -100,
    duration: 0.7,
    ease: 'power4.inOut',
    delay: 0.15,
    onComplete() {
      pre.classList.add('is-done');
    },
  });
}

/* Safety: never trap the user behind the preloader */
setTimeout(hidePreloader, 3000);
