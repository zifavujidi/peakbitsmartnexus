/* ============================================
   PEAKBIT SMART NEXUS - Animations JS
   Particles, counters, network effects
   ============================================ */

(function() {
  'use strict';

  /* ----------- Counter animation ----------- */
  const counters = document.querySelectorAll('[data-counter]');
  if (counters.length) {
    const animateCounter = (el) => {
      const target = parseFloat(el.dataset.counter);
      const duration = parseInt(el.dataset.duration) || 2000;
      const decimals = parseInt(el.dataset.decimals) || 0;
      const suffix = el.dataset.suffix || '';
      const prefix = el.dataset.prefix || '';
      const start = performance.now();
      const step = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const val = (target * eased).toFixed(decimals);
        el.textContent = prefix + (decimals ? val : parseInt(val).toLocaleString()) + suffix;
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    if ('IntersectionObserver' in window) {
      const cIO = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            cIO.unobserve(entry.target);
          }
        });
      }, { threshold: 0.4 });
      counters.forEach(c => cIO.observe(c));
    } else {
      counters.forEach(animateCounter);
    }
  }

  /* ----------- Particle network (canvas) ----------- */
  const canvas = document.getElementById('particles-canvas');
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    let particles = [];
    let w, h;
    const dpr = window.devicePixelRatio || 1;
    const particleColor = '0, 212, 255';
    const linkDistance = 140;
    const particleCount = window.innerWidth < 768 ? 35 : 70;

    const resize = () => {
      w = canvas.offsetWidth;
      h = canvas.offsetHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.scale(dpr, dpr);
    };
    resize();
    window.addEventListener('resize', resize);

    class Particle {
      constructor() {
        this.x = Math.random() * w;
        this.y = Math.random() * h;
        this.vx = (Math.random() - 0.5) * 0.4;
        this.vy = (Math.random() - 0.5) * 0.4;
        this.r = Math.random() * 1.6 + 0.6;
      }
      update() {
        this.x += this.vx;
        this.y += this.vy;
        if (this.x < 0 || this.x > w) this.vx *= -1;
        if (this.y < 0 || this.y > h) this.vy *= -1;
      }
      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${particleColor}, 0.9)`;
        ctx.fill();
      }
    }

    for (let i = 0; i < particleCount; i++) particles.push(new Particle());

    let mouseX = -1000, mouseY = -1000;
    canvas.addEventListener('mousemove', e => {
      const rect = canvas.getBoundingClientRect();
      mouseX = e.clientX - rect.left;
      mouseY = e.clientY - rect.top;
    });
    canvas.addEventListener('mouseleave', () => {
      mouseX = -1000; mouseY = -1000;
    });

    const animate = () => {
      ctx.clearRect(0, 0, w, h);
      particles.forEach(p => {
        p.update();
        p.draw();
      });
      // Draw lines
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < linkDistance) {
            const alpha = 1 - dist / linkDistance;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(${particleColor}, ${alpha * 0.25})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }
        // Mouse interaction
        const dx = particles[i].x - mouseX;
        const dy = particles[i].y - mouseY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 160) {
          const alpha = 1 - dist / 160;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(mouseX, mouseY);
          ctx.strokeStyle = `rgba(124, 58, 237, ${alpha * 0.4})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
      requestAnimationFrame(animate);
    };
    animate();
  }

  /* ----------- Typewriter effect ----------- */
  document.querySelectorAll('[data-typewriter]').forEach(el => {
    const text = el.dataset.typewriter;
    const speed = parseInt(el.dataset.speed) || 60;
    let i = 0;
    el.textContent = '';
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const type = () => {
            if (i < text.length) {
              el.textContent += text.charAt(i);
              i++;
              setTimeout(type, speed);
            } else {
              el.classList.add('cursor-blink');
            }
          };
          type();
          observer.unobserve(el);
        }
      });
    }, { threshold: 0.5 });
    observer.observe(el);
  });

  /* ----------- Magnetic button effect ----------- */
  document.querySelectorAll('.btn-primary').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px) translateY(-2px) scale(1.02)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });

  /* ----------- Code typing effect ----------- */
  document.querySelectorAll('.code-typer').forEach(typer => {
    const lines = JSON.parse(typer.dataset.lines || '[]');
    let lineIndex = 0, charIndex = 0;
    const output = typer.querySelector('.code-output');
    if (!output) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const type = () => {
            if (lineIndex >= lines.length) return;
            const line = lines[lineIndex];
            if (charIndex < line.length) {
              output.textContent += line.charAt(charIndex);
              charIndex++;
              setTimeout(type, 20 + Math.random() * 30);
            } else {
              output.textContent += '\n';
              lineIndex++;
              charIndex = 0;
              setTimeout(type, 200);
            }
          };
          type();
          observer.unobserve(typer);
        }
      });
    }, { threshold: 0.4 });
    observer.observe(typer);
  });

  /* ----------- Stat number morph on hover ----------- */
  document.querySelectorAll('.stat-item').forEach(item => {
    item.addEventListener('mouseenter', () => {
      const valueEl = item.querySelector('.stat-value');
      if (valueEl) {
        valueEl.style.animation = 'countPulse 0.5s ease';
        setTimeout(() => valueEl.style.animation = '', 500);
      }
    });
  });

  /* ----------- Ripple effect on buttons ----------- */
  document.querySelectorAll('.btn, .feature-card, .app-card').forEach(el => {
    el.addEventListener('click', e => {
      const rect = el.getBoundingClientRect();
      const ripple = document.createElement('span');
      ripple.style.cssText = `
        position: absolute;
        border-radius: 50%;
        background: rgba(0, 212, 255, 0.4);
        transform: scale(0);
        animation: rippleOut 0.6s linear;
        pointer-events: none;
        left: ${e.clientX - rect.left - 50}px;
        top: ${e.clientY - rect.top - 50}px;
        width: 100px; height: 100px;
      `;
      el.style.position = 'relative';
      el.style.overflow = 'hidden';
      el.appendChild(ripple);
      setTimeout(() => ripple.remove(), 600);
    });
  });

  // Inject ripple keyframes
  const style = document.createElement('style');
  style.textContent = `@keyframes rippleOut { to { transform: scale(4); opacity: 0; } }`;
  document.head.appendChild(style);

  /* ----------- Section background change on scroll ----------- */
  const sections = document.querySelectorAll('[data-bg-scroll]');
  if (sections.length) {
    const onScroll = () => {
      sections.forEach(section => {
        const rect = section.getBoundingClientRect();
        const inView = rect.top < window.innerHeight * 0.6 && rect.bottom > 0;
        if (inView) section.classList.add('in-view');
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ----------- Cursor follower for hero ----------- */
  const cursor = document.querySelector('.cursor-glow');
  if (cursor && window.innerWidth > 768) {
    document.addEventListener('mousemove', e => {
      cursor.style.left = e.clientX + 'px';
      cursor.style.top = e.clientY + 'px';
    });
  }

})();
