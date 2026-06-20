/* =====================================================
   KRISHNAMOORTHY M — PORTFOLIO MAIN SCRIPT
   Works standalone with fallback data, and automatically
   switches to live data once /api/* (Vercel functions) + MongoDB are wired up.
   ===================================================== */

(() => {
  'use strict';

  /* ---------- Fallback content (mirrors the SQL schema) ---------- */
  const FALLBACK_SKILLS = [
    { category: 'Frontend', name: 'HTML5 & CSS3',            level: 95 },
    { category: 'Frontend', name: 'JavaScript (ES6+)',       level: 90 },
    { category: 'Frontend', name: 'Responsive / UI Design',  level: 88 },
    { category: 'Backend',  name: 'PHP',                     level: 85 },
    { category: 'Backend',  name: 'Node.js',                 level: 72 },
    { category: 'Backend',  name: 'REST API Design',         level: 88 },
    { category: 'Database', name: 'MySQL / SQL',             level: 90 },
    { category: 'Database', name: 'Schema & Query Design',   level: 84 },
    { category: 'Tools',    name: 'Git & GitHub',             level: 90 },
    { category: 'Tools',    name: 'Figma',                    level: 76 },
  ];

  const FALLBACK_PROJECTS = [
    { id: 1, title: 'E-Commerce Admin Dashboard', category: 'web', tags: ['JavaScript', 'PHP', 'MySQL'],
      description: 'Order, inventory and customer management dashboard with live charts and role-based access.',
      live_url: '#', repo_url: '#' },
    { id: 2, title: 'Fintech UI Kit & Design System', category: 'design', tags: ['Figma', 'UI/UX'],
      description: 'A full component library and design system used across a startup\u2019s web and mobile apps.',
      live_url: '#', repo_url: '#' },
    { id: 3, title: 'Task Manager REST API', category: 'api', tags: ['Node.js', 'REST', 'SQL'],
      description: 'JWT-authenticated API powering a multi-user task manager, with role-based permissions.',
      live_url: '#', repo_url: '#' },
    { id: 4, title: 'Lightweight Portfolio CMS', category: 'web', tags: ['PHP', 'MySQL', 'JS'],
      description: 'Lets non-technical users update projects and skills from a simple admin panel — the one powering this site.',
      live_url: '#', repo_url: '#' },
    { id: 5, title: 'Mobile Banking Concept', category: 'design', tags: ['Figma', 'Prototyping'],
      description: 'A UI/UX exploration focused on making everyday banking actions feel less intimidating.',
      live_url: '#', repo_url: '#' },
    { id: 6, title: 'Weather Data API Wrapper', category: 'api', tags: ['PHP', 'Caching', 'API'],
      description: 'A clean, cached REST layer in front of a public weather data source to cut response times.',
      live_url: '#', repo_url: '#' },
  ];

  const CATEGORY_GRADIENT = {
    web:    'linear-gradient(135deg,#22343f,#2f6b63)',
    design: 'linear-gradient(135deg,#3a2740,#7a4a8a)',
    api:    'linear-gradient(135deg,#26303f,#3b5b8c)',
    default:'linear-gradient(135deg,#222a30,#3a4750)'
  };

  const CATEGORY_LABEL = { web: 'Web App', design: 'UI / UX', api: 'API / Backend' };

  let currentProjects = [];

  /* ---------- Init ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    setYear();
    initHeaderScroll();
    initMobileNav();
    initActiveNavOnScroll();
    initRevealAnimations();
    initCursorDot();
    initHeroCycle();
    initBackToTop();
    initScrollProgress();
    loadSkills();
    loadProjects();
    initFilterBar();
    initTestimonialSlider();
    initContactForm();
  });

  function setYear() {
    const el = document.getElementById('year');
    if (el) el.textContent = new Date().getFullYear();
  }

  /* ---------- Header / scroll progress ---------- */
  function initHeaderScroll() {
    const header = document.getElementById('siteHeader');
    if (!header) return;
    const toggle = () => header.classList.toggle('scrolled', window.scrollY > 30);
    toggle();
    window.addEventListener('scroll', toggle, { passive: true });
  }

  function initScrollProgress() {
    const bar = document.getElementById('scrollBar');
    if (!bar) return;
    window.addEventListener('scroll', () => {
      const h = document.documentElement;
      const scrolled = (h.scrollTop || document.body.scrollTop);
      const height = h.scrollHeight - h.clientHeight;
      bar.style.width = height > 0 ? `${(scrolled / height) * 100}%` : '0%';
    }, { passive: true });
  }

  /* ---------- Mobile nav ---------- */
  function initMobileNav() {
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('navLinks');
    if (!hamburger || !navLinks) return;

    const close = () => {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    };

    hamburger.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      hamburger.classList.toggle('open', isOpen);
      hamburger.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.querySelectorAll('[data-link]').forEach(link => link.addEventListener('click', close));
  }

  /* ---------- Active link on scroll ---------- */
  function initActiveNavOnScroll() {
    const sections = document.querySelectorAll('main section[id]');
    const links = document.querySelectorAll('.nav-link[data-link]');
    if (!sections.length || !links.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === `#${entry.target.id}`));
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    sections.forEach(s => observer.observe(s));
  }

  /* ---------- Reveal on scroll ---------- */
  function initRevealAnimations() {
    const items = document.querySelectorAll('[data-reveal]');
    if (!items.length) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    items.forEach(el => observer.observe(el));
  }

  /* ---------- Custom cursor dot ---------- */
  function initCursorDot() {
    const dot = document.querySelector('.cursor-dot');
    if (!dot || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    window.addEventListener('mousemove', (e) => {
      dot.style.left = `${e.clientX}px`;
      dot.style.top = `${e.clientY}px`;
    });
    document.querySelectorAll('a, button, .filter-btn').forEach(el => {
      el.addEventListener('mouseenter', () => { dot.style.width = '22px'; dot.style.height = '22px'; dot.style.background = 'rgba(242,169,59,.5)'; });
      el.addEventListener('mouseleave', () => { dot.style.width = '8px'; dot.style.height = '8px'; dot.style.background = 'var(--accent)'; });
    });
  }

  /* ---------- Hero role cycle ---------- */
  function initHeroCycle() {
    const el = document.getElementById('heroCycle');
    if (!el) return;
    const phrases = ['web applications', 'REST APIs', 'clean interfaces', 'database-driven systems'];
    let phraseIndex = 0, charIndex = 0, deleting = false;

    function tick() {
      const current = phrases[phraseIndex];
      if (!deleting) {
        charIndex++;
        el.textContent = current.slice(0, charIndex);
        if (charIndex === current.length) { deleting = true; setTimeout(tick, 1800); return; }
      } else {
        charIndex--;
        el.textContent = current.slice(0, charIndex);
        if (charIndex === 0) { deleting = false; phraseIndex = (phraseIndex + 1) % phrases.length; }
      }
      setTimeout(tick, deleting ? 35 : 65);
    }
    tick();
  }

  /* ---------- Back to top ---------- */
  function initBackToTop() {
    const btn = document.getElementById('backToTop');
    if (!btn) return;
    window.addEventListener('scroll', () => btn.classList.toggle('visible', window.scrollY > 500), { passive: true });
    btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  /* ---------- Toast ---------- */
  function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove('show'), 4000);
  }

  /* ---------- Skills ---------- */
  async function loadSkills() {
    let data = FALLBACK_SKILLS;
    try {
      const res = await fetch('/api/skills');
      if (!res.ok) throw new Error('bad response');
      const json = await res.json();
      if (Array.isArray(json) && json.length) data = json;
    } catch (_) { /* keep fallback — backend not connected yet */ }
    renderSkills(data);
  }

  function renderSkills(data) {
    const grid = document.getElementById('skillsGrid');
    if (!grid) return;

    const grouped = data.reduce((acc, skill) => {
      (acc[skill.category] = acc[skill.category] || []).push(skill);
      return acc;
    }, {});

    grid.innerHTML = Object.entries(grouped).map(([category, skills]) => `
      <div class="skill-category">
        <h3>${escapeHTML(category)}</h3>
        ${skills.map(s => `
          <div class="skill-item">
            <div class="skill-item-top"><span>${escapeHTML(s.name)}</span><span>${Number(s.level) || 0}%</span></div>
            <div class="skill-bar"><div class="skill-bar-fill" data-level="${Number(s.level) || 0}"></div></div>
          </div>
        `).join('')}
      </div>
    `).join('');

    const barObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.querySelectorAll('.skill-bar-fill').forEach(bar => {
            bar.style.width = `${bar.dataset.level}%`;
          });
          barObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.25 });
    grid.querySelectorAll('.skill-category').forEach(card => barObserver.observe(card));
  }

  /* ---------- Projects ---------- */
  async function loadProjects() {
    let data = FALLBACK_PROJECTS;
    try {
      const res = await fetch('/api/projects');
      if (!res.ok) throw new Error('bad response');
      const json = await res.json();
      if (Array.isArray(json) && json.length) data = json;
    } catch (_) { /* keep fallback */ }
    currentProjects = data;
    renderProjects('all');
  }

  function renderProjects(filter) {
    const grid = document.getElementById('projectsGrid');
    if (!grid) return;

    const list = filter === 'all' ? currentProjects : currentProjects.filter(p => p.category === filter);

    if (!list.length) {
      grid.innerHTML = `<p class="loading-text">No projects in this category yet.</p>`;
      return;
    }

    grid.innerHTML = list.map(p => {
      const tags = Array.isArray(p.tags) ? p.tags : String(p.tags || '').split(',').map(t => t.trim()).filter(Boolean);
      const gradient = CATEGORY_GRADIENT[p.category] || CATEGORY_GRADIENT.default;
      return `
        <article class="project-card" style="opacity:0;transform:translateY(18px)">
          <div class="project-thumb" style="background:${gradient}">
            ${escapeHTML(initialsFromTitle(p.title))}
            <div class="project-overlay">
              <a class="icon-btn" href="${escapeAttr(p.live_url || '#')}" target="_blank" rel="noopener" aria-label="View live project">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 3h7v7M21 3L10 14M5 5h6v0H5v14h14v-6"/></svg>
              </a>
              <a class="icon-btn" href="${escapeAttr(p.repo_url || '#')}" target="_blank" rel="noopener" aria-label="View source code">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M12 1.5a10.5 10.5 0 0 0-3.32 20.47c.53.1.72-.23.72-.51v-1.98c-2.94.64-3.56-1.27-3.56-1.27-.48-1.22-1.17-1.55-1.17-1.55-.96-.65.07-.64.07-.64 1.06.07 1.62 1.09 1.62 1.09.94 1.61 2.46 1.15 3.06.88.1-.69.37-1.15.67-1.41-2.35-.27-4.82-1.17-4.82-5.22 0-1.15.41-2.1 1.09-2.84-.11-.27-.47-1.36.1-2.83 0 0 .89-.29 2.92 1.09a10.1 10.1 0 0 1 5.32 0c2.03-1.38 2.92-1.09 2.92-1.09.57 1.47.21 2.56.1 2.83.68.74 1.09 1.69 1.09 2.84 0 4.06-2.48 4.95-4.84 5.21.38.33.71.97.71 1.96v2.9c0 .28.19.62.73.51A10.5 10.5 0 0 0 12 1.5z"/></svg>
              </a>
            </div>
          </div>
          <div class="project-body">
            <h3>${escapeHTML(p.title)}</h3>
            <p>${escapeHTML(p.description || '')}</p>
            <div class="project-tags">
              <span class="project-tag">${escapeHTML(CATEGORY_LABEL[p.category] || p.category || '')}</span>
              ${tags.map(t => `<span class="project-tag">${escapeHTML(t)}</span>`).join('')}
            </div>
          </div>
        </article>
      `;
    }).join('');

    requestAnimationFrame(() => {
      grid.querySelectorAll('.project-card').forEach((card, i) => {
        setTimeout(() => {
          card.style.transition = 'opacity .5s ease, transform .5s ease';
          card.style.opacity = '1';
          card.style.transform = 'translateY(0)';
        }, i * 60);
      });
    });
  }

  function initFilterBar() {
    const bar = document.getElementById('filterBar');
    if (!bar) return;
    bar.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-btn');
      if (!btn) return;
      bar.querySelectorAll('.filter-btn').forEach(b => {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-selected', String(b === btn));
      });
      renderProjects(btn.dataset.filter);
    });
  }

  function initialsFromTitle(title = '') {
    return title.split(' ').slice(0, 2).map(w => w[0] || '').join('').toUpperCase();
  }

  /* ---------- Testimonial slider ---------- */
  function initTestimonialSlider() {
    const track = document.getElementById('testimonialTrack');
    const dotsWrap = document.getElementById('tDots');
    const prevBtn = document.getElementById('tPrev');
    const nextBtn = document.getElementById('tNext');
    if (!track || !dotsWrap) return;

    const cards = Array.from(track.querySelectorAll('.testimonial-card'));
    let index = 0;
    let autoTimer;

    dotsWrap.innerHTML = cards.map((_, i) => `<button class="t-dot${i === 0 ? ' active' : ''}" aria-label="Go to testimonial ${i + 1}"></button>`).join('');
    const dots = Array.from(dotsWrap.querySelectorAll('.t-dot'));

    function show(i) {
      index = (i + cards.length) % cards.length;
      cards.forEach((c, ci) => c.classList.toggle('active', ci === index));
      dots.forEach((d, di) => d.classList.toggle('active', di === index));
    }

    function startAuto() {
      clearInterval(autoTimer);
      autoTimer = setInterval(() => show(index + 1), 6000);
    }

    prevBtn && prevBtn.addEventListener('click', () => { show(index - 1); startAuto(); });
    nextBtn && nextBtn.addEventListener('click', () => { show(index + 1); startAuto(); });
    dots.forEach((d, i) => d.addEventListener('click', () => { show(i); startAuto(); }));
    track.addEventListener('mouseenter', () => clearInterval(autoTimer));
    track.addEventListener('mouseleave', startAuto);

    show(0);
    startAuto();
  }

  /* ---------- Contact form ---------- */
  function initContactForm() {
    const form = document.getElementById('contactForm');
    const status = document.getElementById('formStatus');
    if (!form) return;

    const fields = {
      cfName: { test: v => v.trim().length >= 2, msg: 'Please enter your name (2+ characters).' },
      cfEmail: { test: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()), msg: 'Please enter a valid email address.' },
      cfSubject: { test: v => v.trim().length >= 3, msg: 'Please add a short subject.' },
      cfMessage: { test: v => v.trim().length >= 10, msg: 'Message should be at least 10 characters.' },
    };

    function validateField(id) {
      const input = document.getElementById(id);
      const errorEl = form.querySelector(`[data-error-for="${id}"]`);
      const rule = fields[id];
      const valid = rule.test(input.value);
      input.closest('.form-group').classList.toggle('invalid', !valid);
      if (errorEl) errorEl.textContent = valid ? '' : rule.msg;
      return valid;
    }

    Object.keys(fields).forEach(id => {
      document.getElementById(id).addEventListener('blur', () => validateField(id));
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const allValid = Object.keys(fields).map(validateField).every(Boolean);
      if (!allValid) {
        status.textContent = 'Please fix the highlighted fields.';
        status.className = 'form-status error';
        return;
      }

      const payload = {
        name: document.getElementById('cfName').value.trim(),
        email: document.getElementById('cfEmail').value.trim(),
        subject: document.getElementById('cfSubject').value.trim(),
        message: document.getElementById('cfMessage').value.trim(),
      };

      const submitBtn = document.getElementById('contactSubmit');
      submitBtn.disabled = true;
      submitBtn.querySelector('.btn-label').textContent = 'Sending…';

      try {
        const res = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Server error');
        status.textContent = 'Message sent — thanks for reaching out! I\u2019ll reply soon.';
        status.className = 'form-status success';
        showToast('Message sent successfully.');
        form.reset();
      } catch (_) {
        status.textContent = `Couldn't reach the server (backend not connected yet). Please email me directly at hello@krishnamoorthy.dev.`;
        status.className = 'form-status error';
      } finally {
        submitBtn.disabled = false;
        submitBtn.querySelector('.btn-label').textContent = 'Send Message';
      }
    });
  }

  /* ---------- Helpers ---------- */
  function escapeHTML(str = '') {
    return String(str).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }
  function escapeAttr(str = '') {
    return escapeHTML(str);
  }

})();
