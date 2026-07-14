/**
 * CALDAPAY Landing Page — script.js v4
 * CMLTECH © 2025
 */
'use strict';

/* ============================================
   PROGRESS BAR
   ============================================ */
const ProgressBar = (() => {
  const bar = document.getElementById('progressBar');

  const init = () => {
    if (!bar) return;
    window.addEventListener('scroll', () => {
      const pct = window.scrollY / (document.body.scrollHeight - window.innerHeight) * 100;
      bar.style.width = Math.min(pct, 100) + '%';
    }, { passive: true });
  };
  return { init };
})();


/* ============================================
   NAVBAR
   ============================================ */
const Navbar = (() => {
  const navbar  = document.getElementById('navbar');
  const burger  = document.getElementById('hamburger');
  const menu    = document.getElementById('navMenu');
  const actions = document.getElementById('navActions');
  const links   = document.querySelectorAll('.nav-link');
  const sects   = document.querySelectorAll('section[id]');
  let open = false;

  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);

    const y = window.scrollY + 100;
    sects.forEach(s => {
      if (y >= s.offsetTop && y < s.offsetTop + s.offsetHeight) {
        links.forEach(l => l.classList.remove('active'));
        const a = navbar.querySelector(`.nav-link[href="#${s.id}"]`);
        if (a) a.classList.add('active');
      }
    });
  };

  const toggle = () => {
    open = !open;
    burger.classList.toggle('open', open);
    menu.classList.toggle('open', open);
    actions?.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  };

  const close = () => {
    open = false;
    burger.classList.remove('open');
    menu.classList.remove('open');
    actions?.classList.remove('open');
    document.body.style.overflow = '';
  };

  const init = () => {
    window.addEventListener('scroll', onScroll, { passive: true });
    burger?.addEventListener('click', toggle);
    links.forEach(l => l.addEventListener('click', close));
    onScroll();
  };
  return { init };
})();


/* ============================================
   HERO — Palabra dinámica + subrayado
   ============================================ */
const HeroDynamic = (() => {
  const wordEl    = document.getElementById('heroWord');
  const subWordEl = document.getElementById('heroSubWord');
  const pathEl    = document.querySelector('.underline-path');

  const pairs = [
    { word: 'impulsa',    sub: 'negocios'  },
    { word: 'conecta',    sub: 'personas'  },
    { word: 'acelera',    sub: 'entregas'  },
    { word: 'transforma', sub: 'comercios' },
    { word: 'potencia',   sub: 'ventas'    },
  ];
  let idx = 0;

  const drawUnderline = () => {
    if (!pathEl) return;
    pathEl.style.transition = 'none';
    pathEl.style.strokeDashoffset = '250';
    void pathEl.offsetWidth;
    pathEl.style.transition = 'stroke-dashoffset .7s ease';
    pathEl.style.strokeDashoffset = '0';
  };

  const next = () => {
    if (!wordEl || !subWordEl) return;

    wordEl.style.opacity    = '0';
    wordEl.style.transform  = 'translateY(-10px)';
    subWordEl.style.opacity = '0';

    setTimeout(() => {
      idx = (idx + 1) % pairs.length;
      wordEl.textContent    = pairs[idx].word;
      subWordEl.textContent = pairs[idx].sub;

      wordEl.style.transition    = 'opacity .35s ease, transform .35s ease';
      subWordEl.style.transition = 'opacity .35s ease';
      wordEl.style.opacity    = '1';
      wordEl.style.transform  = 'translateY(0)';
      subWordEl.style.opacity = '1';

      requestAnimationFrame(() => drawUnderline());
    }, 300);
  };

  const init = () => {
    if (!wordEl) return;
    setInterval(next, 3200);
  };
  return { init };
})();


/* ============================================
   PHONE PARALLAX (scroll-linked)
   ============================================ */
const PhoneParallax = (() => {
  const phoneWrap = document.getElementById('phoneWrap');
  const hero      = document.querySelector('.hero');

  const init = () => {
    if (!phoneWrap || !hero || window.innerWidth < 900) return;

    window.addEventListener('scroll', () => {
      const heroH    = hero.offsetHeight;
      const progress = Math.min(window.scrollY / heroH, 1);

      const translateY = progress * 60;
      const scale      = 1 - progress * 0.08;
      const opacity    = 1 - progress * 1.6;

      phoneWrap.style.transform = `translateY(${translateY}px) scale(${scale})`;
      phoneWrap.style.opacity   = Math.max(opacity, 0);
    }, { passive: true });
  };
  return { init };
})();


/* ============================================
   HERO MOUSE PARALLAX
   ============================================ */
const HeroMouseParallax = (() => {
  const init = () => {
    if (window.innerWidth < 900) return;

    document.addEventListener('mousemove', e => {
      const cx = window.innerWidth  / 2;
      const cy = window.innerHeight / 2;
      const dx = (e.clientX - cx) / cx;
      const dy = (e.clientY - cy) / cy;

      document.querySelectorAll('.bg-orb').forEach((orb, i) => {
        const depth = (i + 1) * 8;
        orb.style.transform = `translate(${dx * depth}px, ${dy * depth}px)`;
      });

      document.querySelectorAll('.phone-glow-ring').forEach((r, i) => {
        const d = (i + 1) * 4;
        r.style.transform = `scale(${1 + Math.abs(dx) * .02}) translate(${dx * d}px, ${dy * d}px)`;
      });
    }, { passive: true });
  };
  return { init };
})();


/* ============================================
   SCROLL REVEAL
   ============================================ */
const Reveal = (() => {
  const els = document.querySelectorAll('[data-reveal]');

  const init = () => {
    if (!els.length) return;

    if (!window.IntersectionObserver) {
      els.forEach(el => el.classList.add('revealed'));
      return;
    }

    const obs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const siblings = [...entry.target.parentElement.querySelectorAll('[data-reveal]')];
        const delay    = siblings.indexOf(entry.target) * 100;
        setTimeout(() => entry.target.classList.add('revealed'), delay);
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    els.forEach(el => obs.observe(el));
  };
  return { init };
})();


/* ============================================
   STATS COUNTER
   ============================================ */
const Counter = (() => {
  const items = document.querySelectorAll('.stat-item');
  let fired = false;

  const ease = t => 1 - Math.pow(1 - t, 4);

  const animate = (el) => {
    const target = parseInt(el.dataset.val, 10);
    const suffix = el.dataset.suffix || '';
    const numEl  = el.querySelector('.stat-num');
    if (!numEl) return;

    const dur   = 2400;
    const start = performance.now();

    const tick = (now) => {
      const p = Math.min((now - start) / dur, 1);
      numEl.textContent = Math.floor(ease(p) * target).toLocaleString('es-VE') + (p >= 1 ? suffix : '');
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const init = () => {
    if (!items.length) return;
    const band = document.querySelector('.stats-band');
    if (!band) return;

    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting && !fired) {
          fired = true;
          items.forEach(animate);
          obs.disconnect();
        }
      });
    }, { threshold: 0.4 });
    obs.observe(band);
  };
  return { init };
})();


/* ============================================
   BENEFITS TABS
   ============================================ */
const Tabs = (() => {
  const pills = document.querySelectorAll('.tab-pill');
  const panes = document.querySelectorAll('.tab-pane');


const show = (id) => {
    pills.forEach(p => p.classList.remove('active'));
    panes.forEach(p => p.classList.remove('active'));

    const pill = document.querySelector(`[data-tab="${id}"]`);
    const pane = document.getElementById(`tab-${id}`);
    pill?.classList.add('active');
    pane?.classList.add('active');

    pane?.querySelectorAll('[data-reveal]').forEach((el, i) => {
      el.classList.remove('revealed');
      setTimeout(() => el.classList.add('revealed'), i * 80 + 50);
    });

    const img = pane?.querySelector('.tv-float-img');
    if (img) {
      img.style.animation = 'none';
      void img.offsetWidth;
      img.style.animation = '';
    }
  };



  const init = () => {
    pills.forEach(pill => pill.addEventListener('click', () => show(pill.dataset.tab)));
  };
  return { init };
})();


/* ============================================
   APP CHIP ROTATION (mini phone inside hero)
   ============================================ */
const AppChips = (() => {
  const chips = document.querySelectorAll('.cat');
  let idx = 0;

  const init = () => {
    if (!chips.length) return;
    setInterval(() => {
      chips[idx].classList.remove('cat-active');
      idx = (idx + 1) % chips.length;
      chips[idx].classList.add('cat-active');
    }, 2000);
  };
  return { init };
})();


/* ============================================
   CARD TILT (3D hover)
   ============================================ */
const CardTilt = (() => {
  const cards = document.querySelectorAll('.svc-card, .testi-card');

  const move = (e, card) => {
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width  - .5;
    const y = (e.clientY - r.top)  / r.height - .5;
    card.style.transform  = `translateY(-6px) rotateX(${-y * 6}deg) rotateY(${x * 6}deg)`;
    card.style.transition = 'transform .06s ease';
  };

  const reset = card => {
    card.style.transform  = '';
    card.style.transition = 'transform .5s cubic-bezier(.16,1,.3,1)';
  };

  const init = () => {
    if (window.innerWidth < 900) return;
    cards.forEach(c => {
      c.style.transformStyle = 'preserve-3d';
      c.addEventListener('mousemove',  e => move(e, c), { passive: true });
      c.addEventListener('mouseleave', ()  => reset(c));
    });
  };
  return { init };
})();


/* ============================================
   TESTIMONIALS — clonar tarjetas para scroll infinito
   ============================================ */
const Testimonials = (() => {
  const init = () => {
    const track = document.getElementById('testiTrack');
    if (!track) return;
    const cards = [...track.children];
    cards.forEach(c => track.appendChild(c.cloneNode(true)));
  };
  return { init };
})();


/* ============================================
   BACK TO TOP
   ============================================ */
const BackTop = (() => {
  const btn = document.getElementById('backTop');

  const init = () => {
    if (!btn) return;
    window.addEventListener('scroll', () => {
      btn.classList.toggle('show', window.scrollY > 500);
    }, { passive: true });
    btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  };
  return { init };
})();


/* ============================================
   CONTACT FORM
   ============================================ */
const ContactForm = (() => {
  const form = document.querySelector('.contact-form');

  const toast = (msg, ok = true) => {
    const t = document.createElement('div');
    Object.assign(t.style, {
      position: 'fixed', bottom: '2rem', left: '50%',
      transform: 'translateX(-50%) translateY(10px)',
      background: ok
        ? 'linear-gradient(135deg,#22c55e,#16a34a)'
        : 'linear-gradient(135deg,#ef4444,#dc2626)',
      color: '#fff', padding: '14px 30px', borderRadius: '50px',
      fontSize: '.88rem', fontWeight: '700', zIndex: '9999',
      boxShadow: '0 10px 40px rgba(0,0,0,.2)',
      fontFamily: "'DM Sans',sans-serif",
      transition: 'opacity .3s ease, transform .3s ease',
      opacity: '0',
    });
    t.textContent = msg;
    document.body.appendChild(t);

    requestAnimationFrame(() => {
      t.style.opacity   = '1';
      t.style.transform = 'translateX(-50%) translateY(0)';
    });

    setTimeout(() => {
      t.style.opacity   = '0';
      t.style.transform = 'translateX(-50%) translateY(10px)';
      setTimeout(() => t.remove(), 350);
    }, 3500);
  };

  const init = () => {
    if (!form) return;

    form.querySelectorAll('input, textarea, select').forEach(el => {
      const label = el.closest('.form-field')?.querySelector('label');
      el.addEventListener('focus', () => { if (label) label.style.color = 'var(--orange)'; });
      el.addEventListener('blur',  () => { if (label) label.style.color = ''; });
    });

    form.addEventListener('submit', e => {
      e.preventDefault();
      const btn  = form.querySelector('button[type="submit"]');
      const orig = btn.innerHTML;

      if (!document.getElementById('spinKF')) {
        const s = document.createElement('style');
        s.id = 'spinKF';
        s.textContent = '@keyframes spin{to{transform:rotate(360deg)}}';
        document.head.appendChild(s);
      }

      btn.innerHTML = `
        <svg style="animation:spin 1s linear infinite" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <path d="M21 12a9 9 0 11-6.219-8.56"/>
        </svg>
        Enviando…`;
      btn.disabled      = true;
      btn.style.opacity = '.75';

      setTimeout(() => {
        btn.innerHTML     = orig;
        btn.disabled      = false;
        btn.style.opacity = '';
        form.reset();
        toast('✅ ¡Mensaje enviado! Te contactaremos pronto.');
      }, 2000);
    });
  };
  return { init };
})();


/* ============================================
   SMOOTH SCROLL (anchors)
   ============================================ */
const SmoothScroll = (() => {
  const init = () => {
    document.querySelectorAll('a[href^="#"]').forEach(a => {
      a.addEventListener('click', e => {
        const href = a.getAttribute('href');
        if (href === '#') return;
        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });
  };
  return { init };
})();


/* ============================================
   MOTO RIDER — reiniciar animación al re-entrar al viewport
   ============================================ */
const MotoRider = (() => {
  const rider = document.getElementById('motoRider');

  const init = () => {
    if (!rider) return;
    const band = document.querySelector('.stats-band-wrap');
    if (!band) return;

    const obs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          rider.style.animationName = 'none';
          void rider.offsetWidth;
          rider.style.animationName = '';
        }
      });
    }, { threshold: 0.1 });

    obs.observe(band);
  };
  return { init };
})();


/* ============================================
   QUIÉNES SOMOS — Accordion Slider
   ============================================ */




/* ============================================
   QUIÉNES SOMOS — Accordion Slider
   ============================================ */
const QSAccordion = (() => {
  const init = () => {
    const slides = document.querySelectorAll('.qs2-slide');
    const dots   = document.querySelectorAll('.qs2-dot-item');
    if (!slides.length) return;

    let current = 2;

    const setActive = (idx) => {
      slides.forEach(s => s.classList.remove('active'));
      dots.forEach(d => d.classList.remove('active'));
      slides[idx].classList.add('active');
      dots[idx]?.classList.add('active');
      current = idx;
    };

    // hover activa la slide
    slides.forEach((slide, i) => {
      slide.addEventListener('mouseenter', () => setActive(i));
    });

    // dots clickeables
    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => setActive(i));
    });

    // teclado cuando la sección es visible
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      const section = document.getElementById('nosotros');
      if (!section) return;
      const rect = section.getBoundingClientRect();
      if (rect.top >= window.innerHeight || rect.bottom <= 0) return;
      if (e.key === 'ArrowLeft') setActive(current <= 0 ? slides.length - 1 : current - 1);
      if (e.key === 'ArrowRight') setActive((current + 1) % slides.length);
    });

    setActive(2);
  };
  return { init };
})();

/* ============================================
   HOW IT WORKS — Animación de entrada
   ============================================ */
const HowWorks3 = (() => {
  const row    = document.getElementById('hw3Row');
  const cta    = document.getElementById('hw3Cta');
  const steps  = document.querySelectorAll('.hw3-step');
  const arrows = document.querySelectorAll('.hw3-arrow');

  const init = () => {
    if (!row || !steps.length) return;

    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        // Steps con delay escalonado
        steps.forEach((el, i) => {
          setTimeout(() => el.classList.add('hw3-in'), i * 120);
        });

        // Flechas con delay
        arrows.forEach((el, i) => {
          setTimeout(() => el.classList.add('hw3-in'), i * 120 + 80);
        });

        // CTA al final
        if (cta) {
          setTimeout(
            () => cta.classList.add('hw3-in'),
            steps.length * 120 + 200
          );
        }

        obs.disconnect();
      });
    }, { threshold: 0.2 });

    obs.observe(row);
  };

  return { init };
})();

/* ============================================
   BOOT
   ============================================ */
const App = {
  boot() {
    ProgressBar.init();
    Navbar.init();
    HeroDynamic.init();
    PhoneParallax.init();
    HeroMouseParallax.init();
    Reveal.init();
    Counter.init();
    Tabs.init();
    AppChips.init();
    CardTilt.init();
    Testimonials.init();
    BackTop.init();
    ContactForm.init();
    SmoothScroll.init();
    MotoRider.init();
    QSAccordion.init();
    HowWorks3.init(); // <-- CORRECCIÓN: Ahora el módulo sí se inicializa al cargar la página

    console.log(
      '%c CALDAPAY 🔥 %c CMLTECH · Venezuela 🇻🇪 ',
      'background:linear-gradient(135deg,#f97316,#ef4444);color:#fff;padding:6px 16px;border-radius:4px 0 0 4px;font-weight:800;font-size:13px;',
      'background:#1a1612;color:#f97316;padding:6px 16px;border-radius:0 4px 4px 0;font-size:12px;'
    );
  },

  init() {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.boot());
    } else {
      this.boot();
    }
  }
};

App.init();