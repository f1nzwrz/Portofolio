(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isDesktopPointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ----------------------------------------
     1. Mobile Menu Toggle
  ---------------------------------------- */
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');

  if (menuToggle && navLinks) {
    const closeMenu = () => {
      navLinks.classList.remove('is-open');
      menuToggle.setAttribute('aria-expanded', 'false');
    };

    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      navLinks.classList.toggle('is-open', !expanded);
      menuToggle.setAttribute('aria-expanded', String(!expanded));
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });
  }

  /* ----------------------------------------
     2. Scroll Progress Bar & Sticky Header State
  ---------------------------------------- */
  const header = document.getElementById('siteHeader');
  const progressBar = document.getElementById('scrollProgressBar');
  let scrollTicking = false;

  const updateScrollUI = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;

    if (progressBar) {
      progressBar.style.transform = `scaleX(${progress})`;
    }

    if (header) {
      header.classList.toggle('is-scrolled', scrollTop > 12);
    }

    scrollTicking = false;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        window.requestAnimationFrame(updateScrollUI);
        scrollTicking = true;
      }
    },
    { passive: true }
  );
  updateScrollUI();

  /* ----------------------------------------
     3. Active Navigation Highlight on Scroll
  ---------------------------------------- */
  const navAnchorList = Array.from(document.querySelectorAll('.nav-links .nav-link'));
  const observedSections = navAnchorList
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && observedSections.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navAnchorList.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === id);
          });
        });
      },
      {
        rootMargin: '-30% 0px -55% 0px',
        threshold: 0,
      }
    );

    observedSections.forEach((sec) => sectionObserver.observe(sec));
  }

  /* ----------------------------------------
     4. Scroll Reveal (fade-in & slide-up)
  ---------------------------------------- */
  const revealItems = Array.from(document.querySelectorAll('.reveal'));
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: '0px 0px -8% 0px',
        threshold: 0.08,
      }
    );

    revealItems.forEach((el) => revealObserver.observe(el));
  }

  /* ----------------------------------------
     5. Count-up Stats (750+ & 295+)
  ---------------------------------------- */
  const counterEls = Array.from(document.querySelectorAll('[data-count-target]'));

  const animateCount = (el) => {
    const target = Number(el.dataset.countTarget);
    const suffix = el.dataset.countSuffix || '';
    if (!Number.isFinite(target)) return;

    if (prefersReducedMotion) {
      el.textContent = `${target}${suffix}`;
      return;
    }

    const duration = 1200;
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(elapsed / duration, 1);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - t, 3);
      const current = Math.round(eased * target);
      el.textContent = `${current}${suffix}`;
      if (t < 1) {
        window.requestAnimationFrame(step);
      } else {
        el.textContent = `${target}${suffix}`;
      }
    };

    window.requestAnimationFrame(step);
  };

  if (counterEls.length) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      counterEls.forEach((el) => {
        el.textContent = `${el.dataset.countTarget}${el.dataset.countSuffix || ''}`;
      });
    } else {
      const countObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateCount(entry.target);
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.35 }
      );
      counterEls.forEach((el) => countObserver.observe(el));
    }
  }

  /* ----------------------------------------
     6. Moving Target Defense Diagram (ilustrasi port hopping)
  ---------------------------------------- */
  const portEl = document.getElementById('mtdPortValue');
  const ipSlotEl = document.getElementById('mtdIpSlot');

  if (portEl && ipSlotEl && !prefersReducedMotion) {
    const ipSlots = ['Dinamis (Slot A)', 'Dinamis (Slot B)', 'Dinamis (Slot C)'];
    let slotIndex = 0;

    const getRandomPort = () => Math.floor(Math.random() * (9000 - 2000 + 1)) + 2000;

    const cycleState = () => {
      portEl.classList.add('is-updating');
      ipSlotEl.classList.add('is-updating');

      window.setTimeout(() => {
        slotIndex = (slotIndex + 1) % ipSlots.length;
        portEl.textContent = String(getRandomPort());
        ipSlotEl.textContent = ipSlots[slotIndex];
        portEl.classList.remove('is-updating');
        ipSlotEl.classList.remove('is-updating');
      }, 200);
    };

    window.setInterval(cycleState, 2200);
  }

  /* ----------------------------------------
     7. Video Autoplay Muted Only When Visible
  ---------------------------------------- */
  const videos = Array.from(document.querySelectorAll('video[data-autoplay-visible="true"]'));

  if (videos.length && !prefersReducedMotion && 'IntersectionObserver' in window) {
    const videoObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const video = entry.target;
          if (entry.isIntersecting) {
            video.muted = true;
            const playPromise = video.play();
            if (playPromise && typeof playPromise.catch === 'function') {
              playPromise.catch(() => {
                // Ignore browser autoplay restrictions silently
              });
            }
          } else {
            video.pause();
          }
        });
      },
      { threshold: 0.4 }
    );

    videos.forEach((v) => videoObserver.observe(v));
  }

  /* ----------------------------------------
     8. Desktop Pointer Effects (tilt, magnetic, hero glow)
  ---------------------------------------- */
  if (isDesktopPointer && !prefersReducedMotion) {
    // Soft glow in Hero
    const hero = document.getElementById('home');
    const heroGlow = document.getElementById('heroGlow');
    if (hero && heroGlow) {
      hero.addEventListener('pointermove', (e) => {
        const rect = hero.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        heroGlow.style.opacity = '1';
        heroGlow.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      });

      hero.addEventListener('pointerleave', () => {
        heroGlow.style.opacity = '0';
      });
    }

    // Subtle card tilt following cursor
    const tiltCards = Array.from(document.querySelectorAll('.tilt-card'));
    tiltCards.forEach((card) => {
      const maxTilt = 2.2;
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / rect.width - 0.5;
        const relY = (e.clientY - rect.top) / rect.height - 0.5;
        const rotateY = (relX * maxTilt * 2).toFixed(2);
        const rotateX = (-relY * maxTilt * 2).toFixed(2);
        card.classList.add('is-tilting');
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
      });

      card.addEventListener('pointerleave', () => {
        card.classList.remove('is-tilting');
        card.style.transform = '';
      });
    });

    // Subtle magnetic button pull
    const magneticEls = Array.from(document.querySelectorAll('.magnetic'));
    magneticEls.forEach((el) => {
      const strength = 0.14;
      el.addEventListener('pointermove', (e) => {
        const rect = el.getBoundingClientRect();
        const x = (e.clientX - (rect.left + rect.width / 2)) * strength;
        const y = (e.clientY - (rect.top + rect.height / 2)) * strength;
        el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      });

      el.addEventListener('pointerleave', () => {
        el.style.transform = '';
      });
    });
  }
})();
