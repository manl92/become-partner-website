import { gsap } from 'gsap';

/* ---------------- Mobile menu ---------------- */
export function initMobileMenu({ reducedMotion }) {
  const toggle = document.querySelector('.nav-toggle');
  const menu = document.getElementById('mobile-menu');
  if (!toggle || !menu) return;

  let open = false;

  function setOpen(next) {
    open = next;
    toggle.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('menu-open', open);

    if (open) {
      menu.hidden = false;
      if (!reducedMotion) {
        gsap.fromTo(menu, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: 'power2.out' });
        gsap.fromTo(menu.querySelectorAll('a'), { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5, stagger: 0.06, ease: 'power3.out', delay: 0.08 });
      }
      menu.querySelector('a')?.focus({ preventScroll: true });
    } else {
      if (reducedMotion) {
        menu.hidden = true;
      } else {
        gsap.to(menu, {
          autoAlpha: 0,
          duration: 0.25,
          ease: 'power2.in',
          onComplete() {
            menu.hidden = true;
            gsap.set(menu, { clearProps: 'all' });
          },
        });
      }
      toggle.focus({ preventScroll: true });
    }
  }

  toggle.addEventListener('click', () => setOpen(!open));
  menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setOpen(false)));
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && open) setOpen(false);
  });
}

/* ---------------- FAQ accordion ---------------- */
export function initFaq({ reducedMotion }) {
  document.querySelectorAll('.faq-item').forEach((item) => {
    const btn = item.querySelector('.faq-q');
    const panel = item.querySelector('.faq-a');

    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!expanded));

      if (reducedMotion) {
        panel.style.height = expanded ? '0px' : 'auto';
        return;
      }
      if (expanded) {
        gsap.to(panel, { height: 0, duration: 0.45, ease: 'power3.inOut' });
      } else {
        gsap.to(panel, {
          height: 'auto',
          duration: 0.5,
          ease: 'power3.inOut',
        });
      }
    });
  });
}

/* ---------------- Testimonials slider ---------------- */
export function initQuotes({ reducedMotion }) {
  const stage = document.querySelector('.quotes__stage');
  if (!stage) return;
  const quotes = [...stage.querySelectorAll('.quote')];
  const counter = document.querySelector('.quotes__count');
  let index = 0;
  let animating = false;

  function goTo(next) {
    if (animating || next === index) return;
    const current = quotes[index];
    const target = quotes[next];
    index = next;
    counter.textContent = `${index + 1} / ${quotes.length}`;

    if (reducedMotion) {
      current.classList.remove('is-active');
      target.classList.add('is-active');
      return;
    }

    animating = true;
    gsap.to(current, {
      autoAlpha: 0,
      y: -16,
      duration: 0.35,
      ease: 'power2.in',
      onComplete() {
        current.classList.remove('is-active');
        gsap.set(current, { clearProps: 'all' });
        target.classList.add('is-active');
        gsap.fromTo(
          target,
          { autoAlpha: 0, y: 24 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.5,
            ease: 'power3.out',
            onComplete() {
              gsap.set(target, { clearProps: 'transform,opacity,visibility' });
              animating = false;
            },
          }
        );
      },
    });
  }

  document.querySelectorAll('.quotes__btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const dir = parseInt(btn.dataset.dir, 10);
      goTo((index + dir + quotes.length) % quotes.length);
    });
  });

  // Auto-advance, paused while hovered or focused
  let timer = setInterval(autoNext, 7000);
  function autoNext() {
    goTo((index + 1) % quotes.length);
  }
  const zone = document.querySelector('.quotes');
  zone.addEventListener('pointerenter', () => clearInterval(timer));
  zone.addEventListener('pointerleave', () => {
    clearInterval(timer);
    timer = setInterval(autoNext, 7000);
  });
  zone.addEventListener('focusin', () => clearInterval(timer));
}

/* ---------------- Contact form ---------------- */
export function initForm({ reducedMotion }) {
  const form = document.getElementById('partner-form');
  if (!form) return;
  const success = document.querySelector('.form-success');

  const validators = {
    name: (v) => v.trim().length > 1,
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
    phone: (v) => v.replace(/[^\d+]/g, '').length >= 8,
    company: (v) => v.trim().length > 1,
  };

  function validateField(input) {
    const rule = validators[input.name];
    if (!rule) return true;
    const ok = rule(input.value);
    const field = input.closest('.field');
    field.classList.toggle('has-error', !ok);
    const error = field.querySelector('.field__error');
    if (error) error.hidden = ok;
    return ok;
  }

  form.querySelectorAll('input[required], input[name="email"]').forEach((input) => {
    input.addEventListener('blur', () => validateField(input));
    input.addEventListener('input', () => {
      if (input.closest('.field').classList.contains('has-error')) validateField(input);
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Honeypot: silently accept
    if (form.querySelector('.hp').value) {
      showSuccess();
      return;
    }

    const inputs = [...form.querySelectorAll('input[name], textarea')];
    const allValid = inputs.map((input) => validateField(input)).every(Boolean);
    if (!allValid) {
      form.querySelector('.field.has-error input')?.focus();
      return;
    }

    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = 'Siunčiama…';

    // NOTE: wire this to a real endpoint (e.g. Formspree, your CRM, or an API route).
    // const data = Object.fromEntries(new FormData(form));
    // await fetch('/api/partner-request', { method: 'POST', body: JSON.stringify(data) });
    await new Promise((r) => setTimeout(r, 700));

    showSuccess();
  });

  function showSuccess() {
    if (reducedMotion) {
      form.hidden = true;
      success.hidden = false;
      return;
    }
    gsap.to(form, {
      autoAlpha: 0,
      y: -12,
      duration: 0.35,
      ease: 'power2.in',
      onComplete() {
        form.hidden = true;
        success.hidden = false;
        gsap.fromTo(success, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.55, ease: 'power3.out' });
      },
    });
  }
}
