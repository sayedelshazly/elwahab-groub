/* EL-WAHAB GROUP — site behaviour (v2)
   Header state, scroll progress, mobile navigation, reveal-on-scroll,
   gallery filters/drag and the small page utilities. */

(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------------------
     Preloader — a short brand beat, never a wait
     --------------------------------------------------------------------- */
  const preloader = document.getElementById('page-preloader');
  if (preloader) {
    const startedAt = performance.now();
    let done = false;
    const dismiss = () => {
      if (done) return;
      done = true;
      const wait = Math.max(0, 420 - (performance.now() - startedAt));
      window.setTimeout(() => {
        preloader.classList.add('is-done');
        window.setTimeout(() => {
          document.documentElement.classList.remove('has-preloader');
          preloader.remove();
        }, 420);
      }, wait);
    };
    window.addEventListener('load', dismiss, { once: true });
    window.setTimeout(dismiss, 1400);
    if (document.readyState === 'complete') dismiss();
  }

  /* ---------------------------------------------------------------------
     Header, scroll progress, back to top
     --------------------------------------------------------------------- */
  const header = document.querySelector('.site-header');
  const progress = document.getElementById('scroll-progress');
  const backToTop = document.querySelector('.back-to-top');

  let ticking = false;
  const onScroll = () => {
    const y = window.scrollY || document.documentElement.scrollTop;
    if (header) header.classList.toggle('is-stuck', y > 40);
    if (backToTop) backToTop.classList.toggle('is-visible', y > 500);
    if (progress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = max > 0 ? `${Math.min(100, (y / max) * 100)}%` : '0%';
    }
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(onScroll);
  }, { passive: true });
  onScroll();

  /* ---------------------------------------------------------------------
     Mobile navigation
     --------------------------------------------------------------------- */
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');
  const navLinks = nav ? [...nav.querySelectorAll('a')] : [];

  const setNav = (open) => {
    if (!menuButton || !nav) return;
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    nav.classList.toggle('open', open);
    document.body.classList.toggle('nav-open', open);
    if (open) {
      const first = nav.querySelector('a');
      if (first) window.setTimeout(() => first.focus({ preventScroll: true }), 220);
    }
  };

  if (menuButton && nav) {
    menuButton.addEventListener('click', () => {
      setNav(menuButton.getAttribute('aria-expanded') !== 'true');
    });
    navLinks.forEach((link) => link.addEventListener('click', () => {
      setNav(false);
      navLinks.forEach((item) => item.classList.toggle('active', item === link && link.hash !== ''));
    }));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav.classList.contains('open')) {
        setNav(false);
        menuButton.focus();
      }
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 900 && nav.classList.contains('open')) setNav(false);
    });
  }

  /* ---------------------------------------------------------------------
     Reveal on scroll
     --------------------------------------------------------------------- */
  const REVEAL_GROUPS = [
    '.section-heading',
    '.company',
    '.capability-intro',
    '.capability-item',
    '.heritage-statement',
    '.principles > div',
    '.heritage-copy > p',
    '.company-profile-intro',
    '.profile-preview',
    '.gallery-head',
    '.gallery-filters',
    '.helwan-partners-inner > div',
    '.blog-preview-heading',
    '.blog-teaser',
    '.contact-grid > div',
    '.contact-details > div',
    '.helwan-intro-grid > div',
    '.helwan-products-heading',
    '.helwan-product',
    '.helwan-contact-grid > div',
    '.blog-hero > *',
    '.article-body > *',
    '.article-hero > *',
    '.vehicle-copy > *',
    '.vehicle-media',
    '.footer-top'
  ];

  const targets = [];
  REVEAL_GROUPS.forEach((selector) => {
    document.querySelectorAll(selector).forEach((el, index) => {
      if (el.hasAttribute('data-reveal')) return;
      el.setAttribute('data-reveal', '');
      el.style.setProperty('--reveal-delay', `${Math.min(index, 5) * 70}ms`);
      targets.push(el);
    });
  });

  if (reduceMotion || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-in'));
  } else {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    targets.forEach((el) => observer.observe(el));

    /* Fail-safe: if the observer never reports (some embedded webviews and
       print/preview engines), show everything instead of leaving it hidden. */
    window.setTimeout(() => {
      if (targets.some((el) => el.classList.contains('is-in'))) return;
      targets.forEach((el) => el.classList.add('is-in'));
    }, 1500);
  }

  /* ---------------------------------------------------------------------
     Gallery — filters, drag to scroll, arrows, counter
     --------------------------------------------------------------------- */
  const track = document.getElementById('gallery-track');
  if (track) {
    const allCards = [...track.querySelectorAll('.gallery-card')];
    const current = document.getElementById('current-slide');
    const total = document.getElementById('gallery-total');
    const progressBar = document.getElementById('gallery-progress');
    const prev = document.getElementById('gallery-prev');
    const next = document.getElementById('gallery-next');
    const filters = [...document.querySelectorAll('.gallery-filters button')];
    let cards = allCards;

    const visibleCards = () => cards.filter((card) => !card.hidden);

    const stepSize = () => {
      const first = visibleCards()[0];
      if (!first) return 0;
      const styles = getComputedStyle(track);
      return first.getBoundingClientRect().width + (parseFloat(styles.columnGap) || 0);
    };

    const updateGallery = () => {
      const list = visibleCards();
      const step = stepSize();
      const index = step ? Math.round(track.scrollLeft / step) : 0;
      const visible = Math.max(1, Math.floor((track.clientWidth + 16) / (step || 1)));
      const maxIndex = Math.max(0, list.length - visible);
      const safeIndex = Math.min(index, maxIndex);
      if (current) current.textContent = String(list.length ? safeIndex + 1 : 0).padStart(2, '0');
      if (total) total.textContent = String(list.length).padStart(2, '0');
      if (progressBar) {
        const ratio = list.length ? (safeIndex + visible) / list.length : 0;
        progressBar.style.width = `${Math.min(100, ratio * 100)}%`;
      }
      const atStart = track.scrollLeft <= 2;
      const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
      if (prev) {
        prev.disabled = atStart;
        prev.style.opacity = atStart ? '.45' : '1';
      }
      if (next) {
        next.disabled = atEnd;
        next.style.opacity = atEnd ? '.45' : '1';
      }
    };

    const moveGallery = (direction) => {
      track.scrollBy({
        left: stepSize() * direction,
        behavior: reduceMotion ? 'auto' : 'smooth'
      });
    };

    if (prev) prev.addEventListener('click', () => moveGallery(-1));
    if (next) next.addEventListener('click', () => moveGallery(1));
    track.addEventListener('scroll', updateGallery, { passive: true });
    window.addEventListener('resize', updateGallery);

    track.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight') { event.preventDefault(); moveGallery(1); }
      if (event.key === 'ArrowLeft') { event.preventDefault(); moveGallery(-1); }
    });

    /* drag to scroll */
    let dragging = false;
    let startX = 0;
    let startScroll = 0;
    let moved = 0;

    track.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'touch') return;
      dragging = true;
      moved = 0;
      startX = event.clientX;
      startScroll = track.scrollLeft;
      track.classList.add('is-dragging');
    });
    track.addEventListener('pointermove', (event) => {
      if (!dragging) return;
      const delta = event.clientX - startX;
      moved = Math.abs(delta);
      if (moved > 4) {
        track.scrollLeft = startScroll - delta;
        event.preventDefault();
      }
    });
    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      track.classList.remove('is-dragging');
    };
    track.addEventListener('pointerup', endDrag);
    track.addEventListener('pointerleave', endDrag);
    track.addEventListener('pointercancel', endDrag);
    track.addEventListener('click', (event) => {
      if (moved > 6) {
        event.preventDefault();
        moved = 0;
      }
    }, true);

    /* category filters */
    filters.forEach((button) => {
      button.addEventListener('click', () => {
        const filter = button.dataset.filter || 'all';
        filters.forEach((item) => {
          const active = item === button;
          item.classList.toggle('is-active', active);
          item.setAttribute('aria-pressed', String(active));
        });
        cards = allCards.filter((card) => {
          const show = filter === 'all' || card.dataset.category === filter;
          card.hidden = !show;
          return show;
        });
        track.scrollLeft = 0;
        updateGallery();
      });
    });

    updateGallery();
  }

  /* ---------------------------------------------------------------------
     Utilities
     --------------------------------------------------------------------- */
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* Scrollspy for in-page navigation */
  const path = window.location.pathname;
  if (nav && (path.endsWith('/') || path.endsWith('index.html'))) {
    const inPage = navLinks.filter((link) => link.hash && !link.classList.contains('nav-cta'));
    if (inPage.length && 'IntersectionObserver' in window) {
      const sections = inPage
        .map((link) => document.querySelector(link.hash))
        .filter(Boolean);
      const spy = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          inPage.forEach((link) => {
            link.classList.toggle('active', link.hash === `#${entry.target.id}`);
          });
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      sections.forEach((section) => spy.observe(section));
    }
  }
})();
