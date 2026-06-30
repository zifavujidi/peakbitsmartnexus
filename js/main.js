/* ============================================
   PEAKBIT SMART NEXUS - Main JS
   Navigation, scroll, interactions
   ============================================ */

(function() {
  'use strict';

  // Page loader
  const loader = document.querySelector('.page-loader');
  if (loader) {
    window.addEventListener('load', () => {
      setTimeout(() => loader.classList.add('hidden'), 400);
    });
  }

  // Sticky header
  const header = document.querySelector('.site-header');
  if (header) {
    let lastScroll = 0;
    const onScroll = () => {
      const cur = window.scrollY;
      if (cur > 60) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
      lastScroll = cur;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Mobile menu
  const navToggle = document.querySelector('.nav-toggle');
  const mobileMenu = document.querySelector('.mobile-menu');
  if (navToggle && mobileMenu) {
    const toggle = () => {
      mobileMenu.classList.toggle('open');
      const expanded = mobileMenu.classList.contains('open');
      navToggle.setAttribute('aria-expanded', expanded);
      document.body.style.overflow = expanded ? 'hidden' : '';
    };
    navToggle.addEventListener('click', toggle);
    mobileMenu.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }

  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (id.length > 1) {
        const target = document.querySelector(id);
        if (target) {
          e.preventDefault();
          const top = target.getBoundingClientRect().top + window.scrollY - 80;
          window.scrollTo({ top, behavior: 'smooth' });
        }
      }
    });
  });

  // Reveal on scroll
  const reveals = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale, .stagger-children');
  if (reveals.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('in-view'));
  }

  // Active nav link based on current page
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link, .mobile-menu a').forEach(link => {
    const href = link.getAttribute('href');
    if (href && (href === path || (path === '' && href === 'index.html'))) {
      link.classList.add('active');
    }
  });

  // Parallax for hero orbs
  const orbs = document.querySelectorAll('.hero-orb');
  if (orbs.length) {
    let mouseX = 0, mouseY = 0, tx = 0, ty = 0;
    document.addEventListener('mousemove', e => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    });
    const animate = () => {
      tx += (mouseX - tx) * 0.05;
      ty += (mouseY - ty) * 0.05;
      orbs.forEach((orb, i) => {
        const speed = (i + 1) * 10;
        orb.style.transform = `translate(${tx * speed}px, ${ty * speed}px)`;
      });
      requestAnimationFrame(animate);
    };
    animate();
  }

  // Tilt card effect
  document.querySelectorAll('.tilt-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(1000px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateY(0) rotateX(0)';
    });
  });

  // Contact form
  const form = document.querySelector('.contact-form-element');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const status = form.querySelector('.form-status');
      const data = new FormData(form);
      const name = (data.get('name') || '').toString().trim();
      const email = (data.get('email') || '').toString().trim();
      const message = (data.get('message') || '').toString().trim();
      if (!name || !email || !message) {
        status.textContent = 'Please complete all required fields.';
        status.className = 'form-status error';
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        status.textContent = 'Please enter a valid email address.';
        status.className = 'form-status error';
        return;
      }
      status.textContent = 'Sending...';
      status.className = 'form-status';
      setTimeout(() => {
        status.textContent = 'Thank you, ' + name + '. Your message has been sent successfully. We will respond within 24 hours.';
        status.className = 'form-status success';
        form.reset();
      }, 1200);
    });
  }

  // Newsletter form (in footer)
  document.querySelectorAll('.newsletter-form').forEach(form => {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const input = form.querySelector('input[type="email"]');
      const status = form.querySelector('.form-status');
      if (input && input.value && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) {
        if (status) {
          status.textContent = 'Subscribed successfully!';
          status.className = 'form-status success';
        }
        input.value = '';
      } else if (status) {
        status.textContent = 'Please enter a valid email.';
        status.className = 'form-status error';
      }
    });
  });

  // Animate hero title words
  const heroTitle = document.querySelector('.hero-title');
  if (heroTitle && !heroTitle.classList.contains('animated')) {
    heroTitle.classList.add('animated');
    const text = heroTitle.textContent;
    const words = text.split(' ');
    heroTitle.innerHTML = '';
    words.forEach((word, i) => {
      const wrap = document.createElement('span');
      wrap.className = 'word';
      const inner = document.createElement('span');
      inner.textContent = word + (i < words.length - 1 ? ' ' : '');
      inner.style.animationDelay = (i * 0.1) + 's';
      wrap.appendChild(inner);
      heroTitle.appendChild(wrap);
    });
  }

  // Page load fade
  document.body.classList.add('loaded');
})();
