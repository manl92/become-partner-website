import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);

const fmt = (value, decimals = 0) =>
  new Intl.NumberFormat('lt-LT', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);

/* ---------------- Hero intro ---------------- */
function heroIntro(sceneGroup) {
  const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });

  const title = document.querySelector('.hero__title');
  const split = new SplitText(title, { type: 'lines', mask: 'lines' });

  tl.from(split.lines, { yPercent: 115, duration: 1.1, stagger: 0.09 }, 0.1)
    .from('.hero__lead', { y: 28, autoAlpha: 0, duration: 0.9 }, 0.45)
    .from('.hero__ctas .btn', { y: 24, autoAlpha: 0, duration: 0.8, stagger: 0.08 }, 0.6)
    .from('.site-nav', { y: -16, autoAlpha: 0, duration: 0.7 }, 0.5);

  if (sceneGroup) {
    tl.from(sceneGroup.scale, { x: 0.55, y: 0.55, z: 0.55, duration: 1.6, ease: 'expo.out' }, 0.3);
  }

  // Scene drifts up slightly as the hero scrolls away
  gsap.to('.hero__scene', {
    yPercent: -12,
    autoAlpha: 0.4,
    ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
  });
}

/* ---------------- Section heading reveals ---------------- */
function headingReveals() {
  document.querySelectorAll('.stats h2, .benefits h2, .products h2, .quotes h2, .steps h2, .faq h2, .contact h2').forEach((el) => {
    const split = new SplitText(el, { type: 'lines', mask: 'lines' });
    gsap.from(split.lines, {
      yPercent: 110,
      duration: 0.9,
      stagger: 0.08,
      ease: 'power4.out',
      scrollTrigger: { trigger: el, start: 'top 86%', once: true },
    });
  });
}

/* ---------------- Animated counters ---------------- */
function counters() {
  document.querySelectorAll('[data-count]').forEach((el) => {
    const target = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const suffix = el.dataset.suffix || '';
    const state = { v: 0 };

    gsap.to(state, {
      v: target,
      duration: 1.8,
      ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 86%', once: true },
      onStart() { el.textContent = fmt(0, decimals) + suffix; },
      onUpdate() { el.textContent = fmt(state.v, decimals) + suffix; },
      onComplete() { el.textContent = fmt(target, decimals) + suffix; },
    });
  });
}

/* ---------------- Horizontal countries scroll ---------------- */
function countriesScroll() {
  const section = document.querySelector('.countries');
  const track = document.getElementById('countries-track');
  if (!section || !track) return;

  const mm = gsap.matchMedia();
  mm.add('(min-width: 1024px)', () => {
    const distance = () => track.scrollWidth - window.innerWidth;
    const scrollTween = gsap.to(track, {
      x: () => -distance(),
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: () => '+=' + distance(),
        scrub: 1,
        pin: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
      },
    });

    // Country names slide in as their panel enters the viewport horizontally
    track.querySelectorAll('.country__name').forEach((name) => {
      gsap.from(name, {
        xPercent: 14,
        autoAlpha: 0,
        duration: 0.5,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: name,
          containerAnimation: scrollTween,
          start: 'left 80%',
          once: true,
        },
      });
    });
  });

  mm.add('(max-width: 1023px)', () => {
    track.querySelectorAll('.country').forEach((panel) => {
      gsap.from(panel.querySelector('.country__inner'), {
        y: 36,
        autoAlpha: 0,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: { trigger: panel, start: 'top 80%', once: true },
      });
    });
  });
}

/* ---------------- Generic scroll reveals ---------------- */
function scrollReveals() {
  document.querySelectorAll('.benefit').forEach((row) => {
    gsap.from(row.children, {
      y: 36,
      autoAlpha: 0,
      duration: 0.85,
      stagger: 0.12,
      ease: 'power3.out',
      scrollTrigger: { trigger: row, start: 'top 84%', once: true },
    });
  });

  const productRows = document.querySelectorAll('.product-row');
  if (productRows.length) {
    gsap.from(productRows, {
      y: 28,
      autoAlpha: 0,
      duration: 0.7,
      stagger: 0.07,
      ease: 'power3.out',
      scrollTrigger: { trigger: '.products__list', start: 'top 84%', once: true },
    });
  }

  document.querySelectorAll('.step').forEach((step, i) => {
    gsap.from(step, {
      y: 36,
      autoAlpha: 0,
      duration: 0.8,
      delay: i * 0.05,
      ease: 'power3.out',
      scrollTrigger: { trigger: step, start: 'top 86%', once: true },
    });
  });

  gsap.from('.stat', {
    y: 28,
    autoAlpha: 0,
    duration: 0.8,
    stagger: 0.1,
    ease: 'power3.out',
    scrollTrigger: { trigger: '.stats__grid', start: 'top 84%', once: true },
  });

  gsap.from('.faq-item', {
    y: 24,
    autoAlpha: 0,
    duration: 0.7,
    stagger: 0.06,
    ease: 'power3.out',
    scrollTrigger: { trigger: '.faq__list', start: 'top 86%', once: true },
  });
}

/* ---------------- Magnetic buttons ---------------- */
function magneticButtons() {
  if (!window.matchMedia('(pointer: fine)').matches) return;

  document.querySelectorAll('.magnetic').forEach((btn) => {
    const xTo = gsap.quickTo(btn, 'x', { duration: 0.4, ease: 'power3.out' });
    const yTo = gsap.quickTo(btn, 'y', { duration: 0.4, ease: 'power3.out' });

    btn.addEventListener('pointermove', (e) => {
      const rect = btn.getBoundingClientRect();
      const dx = e.clientX - (rect.left + rect.width / 2);
      const dy = e.clientY - (rect.top + rect.height / 2);
      xTo(dx * 0.25);
      yTo(dy * 0.35);
    });
    btn.addEventListener('pointerleave', () => {
      xTo(0);
      yTo(0);
    });
  });
}

/* ---------------- Nav state ---------------- */
function navState() {
  ScrollTrigger.create({
    start: 'top -72',
    onUpdate(self) {
      document.getElementById('site-nav').classList.toggle('is-scrolled', self.progress > 0 || self.isActive);
    },
    onToggle(self) {
      document.getElementById('site-nav').classList.toggle('is-scrolled', self.isActive);
    },
  });
}

/* ---------------- Reduced-motion fallback ---------------- */
function setStaticState() {
  // Counters already hold their final values in markup; nothing to do.
  document.getElementById('site-nav')?.classList.add('is-scrolled');
}

export function initAnimations({ sceneGroup, reducedMotion }) {
  if (reducedMotion) {
    setStaticState();
    return;
  }
  heroIntro(sceneGroup);
  headingReveals();
  counters();
  countriesScroll();
  scrollReveals();
  magneticButtons();
  navState();
}

export { gsap, ScrollTrigger };
