/**
 * BajoHoney.com - Main JavaScript
 * Handles navigation, scroll effects, animations, and form functionality
 * Optimized for performance with passive listeners, debouncing, and Intersection Observer
 */

document.addEventListener('DOMContentLoaded', () => {

  // ===========================
  // UTILITY: Debounce
  // ===========================
  function debounce(fn, delay) {
    let timer;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), delay);
    };
  }

  // ===========================
  // HEADER SCROLL EFFECT
  // ===========================
  const header = document.getElementById('header');

  const handleScroll = () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  // ===========================
  // MOBILE MENU TOGGLE (with ARIA)
  // ===========================
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');

  // Helper: check if we're in mobile view
  function isMobileView() {
    return window.getComputedStyle(menuToggle).display !== 'none';
  }

  // Set initial aria state based on viewport
  function initNavAria() {
    if (menuToggle && navLinks) {
      if (isMobileView()) {
        navLinks.setAttribute('aria-hidden', 'true');
        menuToggle.setAttribute('aria-expanded', 'false');
      } else {
        navLinks.removeAttribute('aria-hidden');
        menuToggle.setAttribute('aria-expanded', 'false');
      }
    }
  }
  initNavAria();

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.classList.toggle('active');
      navLinks.classList.toggle('active');

      // Update ARIA attributes
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      navLinks.setAttribute('aria-hidden', String(!isOpen));

      // Prevent body scroll when menu is open (mobile)
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close menu when a link is clicked
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        menuToggle.classList.remove('active');
        navLinks.classList.remove('active');
        menuToggle.setAttribute('aria-expanded', 'false');
        navLinks.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
      });
    });

    // Close menu on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navLinks.classList.contains('active')) {
        menuToggle.classList.remove('active');
        navLinks.classList.remove('active');
        menuToggle.setAttribute('aria-expanded', 'false');
        navLinks.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        menuToggle.focus();
      }
    });
  }

  // ===========================
  // SMOOTH SCROLL FOR ANCHOR LINKS
  // (offset by navbar height)
  // ===========================
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;

      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        const navHeight = header ? header.offsetHeight : 0;
        window.scrollTo({
          top: targetElement.offsetTop - navHeight,
          behavior: 'smooth'
        });
      }
    });
  });

  // ===========================
  // SCROLL ANIMATIONS (Intersection Observer)
  // ===========================
  const animatedElements = document.querySelectorAll('.fade-up, .fade-in');

  if ('IntersectionObserver' in window) {
    const observerOptions = {
      root: null,
      rootMargin: '0px 0px -60px 0px',
      threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    animatedElements.forEach(el => observer.observe(el));
  } else {
    // Fallback: show all elements immediately
    animatedElements.forEach(el => el.classList.add('visible'));
  }

  // ===========================
  // PARALLAX EFFECT ON HERO (desktop only)
  // ===========================
  const heroBgs = document.querySelectorAll('.hero-bg, .final-cta .hero-bg');

  if (heroBgs.length > 0 && window.innerWidth > 768) {
    const parallaxHandler = () => {
      heroBgs.forEach(bg => {
        const section = bg.parentElement;
        const rect = section.getBoundingClientRect();
        const speed = 0.3;

        if (rect.bottom > 0 && rect.top < window.innerHeight) {
          const yPos = -(rect.top * speed);
          bg.style.transform = `translateY(${yPos}px)`;
        }
      });
    };

    window.addEventListener('scroll', parallaxHandler, { passive: true });
  }

  // ===========================
  // COUNTER ANIMATION (if needed)
  // ===========================
  const animateCounters = () => {
    const counters = document.querySelectorAll('[data-count]');
    counters.forEach(counter => {
      const target = parseInt(counter.getAttribute('data-count'));
      const duration = 2000;
      const increment = target / (duration / 16);
      let current = 0;

      const updateCounter = () => {
        current += increment;
        if (current < target) {
          counter.textContent = Math.floor(current);
          requestAnimationFrame(updateCounter);
        } else {
          counter.textContent = target;
        }
      };

      updateCounter();
    });
  };

  // ===========================
  // ACTIVE NAV LINK HIGHLIGHT
  // ===========================
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a:not(.nav-cta)').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });

  // ===========================
  // RESIZE HANDLER (debounced)
  // ===========================
  const handleResize = debounce(() => {
    if (menuToggle && navLinks) {
      if (window.innerWidth > 768) {
        // Desktop: close mobile menu, remove aria-hidden
        menuToggle.classList.remove('active');
        navLinks.classList.remove('active');
        navLinks.removeAttribute('aria-hidden');
        menuToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      } else {
        // Mobile: set aria-hidden if menu is closed
        if (!navLinks.classList.contains('active')) {
          navLinks.setAttribute('aria-hidden', 'true');
        }
      }
    }
  }, 250);

  window.addEventListener('resize', handleResize, { passive: true });

  // ===========================
  // CONTACT FORM BINDING
  // ===========================
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', handleFormSubmit);
  }

});

// ===========================
// CONTACT FORM HANDLER
// ===========================
function handleFormSubmit(event) {
  event.preventDefault();

  const form = event.target;
  const nameInput = form.querySelector('#name');
  const emailInput = form.querySelector('#email');
  const messageInput = form.querySelector('#message');

  // Simple validation
  let isValid = true;

  [nameInput, emailInput, messageInput].forEach(input => {
    if (input && !input.value.trim()) {
      input.setAttribute('aria-invalid', 'true');
      const errorEl = document.getElementById(input.id + '-error');
      if (errorEl) errorEl.hidden = false;
      isValid = false;
    } else if (input) {
      input.setAttribute('aria-invalid', 'false');
      const errorEl = document.getElementById(input.id + '-error');
      if (errorEl) errorEl.hidden = true;
    }
  });

  if (!isValid) return;

  // Simulate form submission
  const submitBtn = form.querySelector('button[type="submit"]');
  const originalText = submitBtn.textContent;

  submitBtn.textContent = 'Sending...';
  submitBtn.disabled = true;
  submitBtn.style.opacity = '0.7';

  setTimeout(() => {
    // Show success message
    submitBtn.textContent = '✓ Message Sent!';
    submitBtn.style.backgroundColor = '#2D6A4F';
    submitBtn.style.borderColor = '#2D6A4F';

    // Reset form
    form.reset();

    // Reset all aria-invalid
    form.querySelectorAll('[aria-invalid]').forEach(el => {
      el.setAttribute('aria-invalid', 'false');
    });

    // Reset button after 3 seconds
    setTimeout(() => {
      submitBtn.textContent = originalText;
      submitBtn.disabled = false;
      submitBtn.style.opacity = '1';
      submitBtn.style.backgroundColor = '';
      submitBtn.style.borderColor = '';
    }, 3000);
  }, 1500);
}

// ===========================
// SMOOTH PAGE LOAD
// ===========================
window.addEventListener('load', () => {
  document.body.style.opacity = '0';
  document.body.style.transition = 'opacity 0.5s ease';
  requestAnimationFrame(() => {
    document.body.style.opacity = '1';
  });
});
