// Main initializer
document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initMenuTabs();
  initStatsCounter();
  initTestimonialSlider();
  initStickyHeader();
  initSmoothScroll();
  initScrollReveal();
});

// Mobile Menu Toggle
function initMobileMenu() {
  const toggle = document.querySelector('.mobile-menu-toggle');
  const nav = document.querySelector('.nav');
  const navLinks = document.querySelectorAll('.nav-link');
  const header = document.querySelector('.header');
  
  if (!toggle || !nav) {
    console.warn('Mobile menu elements not found');
    return;
  }

  // Toggle menu function
  function toggleMenu() {
    const isOpen = nav.classList.contains('nav-open');
    
    if (isOpen) {
      // Close menu
      nav.classList.remove('nav-open');
      toggle.classList.remove('active');
      header.classList.remove('menu-open');
      document.body.style.overflow = '';
    } else {
      // Open menu
      nav.classList.add('nav-open');
      toggle.classList.add('active');
      header.classList.add('menu-open');
      document.body.style.overflow = 'hidden';
    }
  }

  // Toggle button click handler (supports both click and touch)
  toggle.addEventListener('click', (e) => {
    e.stopPropagation();
    e.preventDefault();
    toggleMenu();
  });

  // Also handle touch events for mobile
  toggle.addEventListener('touchstart', (e) => {
    e.stopPropagation();
  });

  toggle.addEventListener('touchend', (e) => {
    e.stopPropagation();
    e.preventDefault();
    toggleMenu();
  });

  // Close menu when clicking on a nav link
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      nav.classList.remove('nav-open');
      toggle.classList.remove('active');
      header.classList.remove('menu-open');
      document.body.style.overflow = '';
    });
  });

  // Close menu when clicking outside (on overlay)
  nav.addEventListener('click', (e) => {
    if (e.target === nav) {
      nav.classList.remove('nav-open');
      toggle.classList.remove('active');
      header.classList.remove('menu-open');
      document.body.style.overflow = '';
    }
  });

  // Close menu on window resize if it becomes desktop size
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (window.innerWidth > 768) {
        nav.classList.remove('nav-open');
        toggle.classList.remove('active');
        header.classList.remove('menu-open');
        document.body.style.overflow = '';
      }
    }, 100);
  });

  // Prevent body scroll when menu is open
  nav.addEventListener('touchmove', (e) => {
    if (nav.classList.contains('nav-open')) {
      e.preventDefault();
    }
  }, { passive: false });

  // Close menu on ESC key press
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('nav-open')) {
      nav.classList.remove('nav-open');
      toggle.classList.remove('active');
      header.classList.remove('menu-open');
      document.body.style.overflow = '';
    }
  });
}

// 1) Functional Menu Tabs with fade animation
function initMenuTabs() {
  const tabs = document.querySelectorAll('.menu-tab');
  const cards = document.querySelectorAll('.menu-card');
  if (!tabs.length || !cards.length) return;

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const filter = tab.dataset.filter || 'all';

      // Active tab state
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      // Fade out, then filter, then fade in
      cards.forEach(card => {
        card.classList.add('menu-card-fade-out');
      });

      setTimeout(() => {
        cards.forEach(card => {
          const category = card.dataset.category || 'all';
          const shouldShow = filter === 'all' || category === filter;
          card.classList.toggle('menu-card-hidden', !shouldShow);
        });

        // small delay to allow display change before fade-in
        requestAnimationFrame(() => {
          cards.forEach(card => {
            card.classList.remove('menu-card-fade-out');
            card.classList.add('menu-card-fade-in');
          });

          setTimeout(() => {
            cards.forEach(card => card.classList.remove('menu-card-fade-in'));
          }, 250);
        });
      }, 200);
    });
  });
}

// 2) Animated Stats Counter with Intersection Observer
function initStatsCounter() {
  const statSections = document.querySelectorAll('.hero-stats, .stats-grid');
  if (!statSections.length) return;

  const elements = [];
  statSections.forEach(section => {
    section.querySelectorAll('.stat-number').forEach(el => {
      const originalText = el.textContent.trim();
      const match = originalText.match(/(\d+(?:\.\d+)?)(.*)/);
      if (!match) return;
      const value = parseFloat(match[1]);
      const suffix = match[2] || '';

      elements.push({ el, value, suffix, animated: false });
      el.dataset.original = originalText;
      el.textContent = '0' + suffix;
    });
  });

  if (!elements.length) return;

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        // Animate all stat numbers within this section once
        elements.forEach(item => {
          if (item.animated) return;
          if (!entry.target.contains(item.el)) return;
          animateCounter(item);
        });
      });
    },
    { threshold: 0.3 }
  );

  statSections.forEach(section => observer.observe(section));
}

function animateCounter(item) {
  const duration = 1500;
  const startTime = performance.now();
  const { el, value, suffix } = item;
  item.animated = true;

  function update(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const current = value * easeOutCubic(progress);
    const displayValue = value % 1 === 0 ? Math.round(current) : current.toFixed(1);
    el.textContent = `${displayValue}${suffix}`;
    if (progress < 1) {
      requestAnimationFrame(update);
    }
  }

  requestAnimationFrame(update);
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

// 3) Testimonial Slider (auto + manual)
function initTestimonialSlider() {
  const cards = document.querySelectorAll('.testimonial-card');
  const prevBtn = document.querySelector('.testimonial-prev');
  const nextBtn = document.querySelector('.testimonial-next');
  const dotsContainer = document.querySelector('.testimonial-dots');
  if (!cards.length || !dotsContainer || !prevBtn || !nextBtn) return;

  let currentIndex = 0;
  let autoTimer;

  // Create dots
  const dots = [];
  cards.forEach((_, index) => {
    const dot = document.createElement('button');
    dot.className = 'testimonial-dot';
    dot.type = 'button';
    dot.setAttribute('aria-label', `Go to testimonial ${index + 1}`);
    dot.addEventListener('click', () => goToSlide(index, true));
    dotsContainer.appendChild(dot);
    dots.push(dot);
  });

  function goToSlide(index, isUserAction = false) {
    currentIndex = (index + cards.length) % cards.length;
    cards.forEach((card, i) => {
      card.classList.toggle('active', i === currentIndex);
    });
    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === currentIndex);
    });

    if (isUserAction) {
      restartAutoSlide();
    }
  }

  function next() {
    goToSlide(currentIndex + 1);
  }

  function prev() {
    goToSlide(currentIndex - 1);
  }

  function startAutoSlide() {
    stopAutoSlide();
    autoTimer = setInterval(next, 4500);
  }

  function stopAutoSlide() {
    if (autoTimer) clearInterval(autoTimer);
  }

  function restartAutoSlide() {
    startAutoSlide();
  }

  nextBtn.addEventListener('click', () => next());
  prevBtn.addEventListener('click', () => prev());

  // Pause on hover
  const testimonialsSection = document.querySelector('.testimonials');
  if (testimonialsSection) {
    testimonialsSection.addEventListener('mouseenter', stopAutoSlide);
    testimonialsSection.addEventListener('mouseleave', startAutoSlide);
  }

  goToSlide(0);
  startAutoSlide();
}


// 5) Sticky Navbar + Scroll Effect
function initStickyHeader() {
  const header = document.querySelector('.header');
  if (!header) return;

  const toggleScrolled = () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };

  toggleScrolled();
  window.addEventListener('scroll', toggleScrolled);
}

// 6) Smooth Scroll Navigation (JS-driven)
function initSmoothScroll() {
  const header = document.querySelector('.header');
  const navLinks = document.querySelectorAll('.nav-link, .header-cta, .footer-links a[href^="#"]');
  if (!navLinks.length || !header) return;

  const headerHeight = () => header.offsetHeight || 0;

  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (!href || !href.startsWith('#')) return;

    link.addEventListener('click', event => {
      const targetId = href.substring(1);
      const targetSection = document.getElementById(targetId);
      if (!targetSection) return;

      event.preventDefault();
      const rect = targetSection.getBoundingClientRect();
      const offset = window.pageYOffset + rect.top - headerHeight() - 16;

      window.scrollTo({
        top: offset,
        behavior: 'smooth'
      });
    });
  });
}

// 7) Reveal on Scroll Animation
function initScrollReveal() {
  const revealElements = document.querySelectorAll(
    '.about, .menu, .specials, .booking, .offers, .testimonials, .stats, .newsletter'
  );
  if (!revealElements.length) return;

  revealElements.forEach(el => el.classList.add('reveal'));

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2 }
  );

  revealElements.forEach(el => observer.observe(el));
}

