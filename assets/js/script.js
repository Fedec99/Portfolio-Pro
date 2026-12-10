/* Progressive enhancement: content and project details work without JavaScript. */
(() => {
  'use strict';
  const root = document.documentElement;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const storage = {
    read(key) { try { return localStorage.getItem(key); } catch { return null; } },
    write(key, value) { try { localStorage.setItem(key, value); } catch { /* private browsing */ } }
  };
  root.classList.add('js');

  // Shared UI state: one render path for filtering, counted results and reset.
  const cards = $$('.project-card');
  const filters = $$('[data-filter]');
  const search = $('#project-search');
  const state = { lang: 'it', filter: 'all', query: '' };
  const labels = $$('[data-en]').map(el => ({ el, it: el.textContent, en: el.dataset.en }));
  const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const indexed = cards.map(card => ({card, category: card.dataset.category, text: normalize(card.dataset.search)}));
  const filterProjects = () => {
    const query = normalize(state.query);
    const words = query.split(/\s+/).filter(Boolean);
    let count = 0;
    for (const {card, category, text} of indexed) {
      const match = (state.filter === 'all' || category === state.filter) && words.every(word => text.includes(word));
      card.hidden = !match;
      count += Number(match);
    }
    filters.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.filter === state.filter)));
    $('#results').textContent = state.lang === 'it' ? `${count} ${count === 1 ? 'progetto' : 'progetti'}` : `${count} ${count === 1 ? 'project' : 'projects'}`;
    $('#empty').hidden = count !== 0;
    $('#clear').hidden = state.filter === 'all' && !state.query;
  };
  filters.forEach(btn => btn.addEventListener('click', () => { state.filter = btn.dataset.filter; filterProjects(); }));
  search.addEventListener('input', () => { state.query = search.value; filterProjects(); });
  $('#clear').addEventListener('click', () => { state.query = search.value = ''; state.filter = 'all'; filterProjects(); search.focus(); });

  // Translations preserve original semantic HTML and focus.
  const langBtn = $('#language');
  const themeBtn = $('#theme');
  const menu = $('#menu');
  const nav = $('#nav');
  const applyLang = lang => {
    state.lang = lang === 'en' ? 'en' : 'it';
    root.lang = state.lang;
    const en = state.lang === 'en';
    labels.forEach(({el,it,en: english}) => { el.textContent = en ? english : it; });
    langBtn.textContent = en ? 'IT' : 'EN';
    langBtn.setAttribute('aria-label', en ? 'Passa all’italiano' : 'Switch to English');
    menu.setAttribute('aria-label', en ? 'Navigation menu' : 'Menu di navigazione');
    nav.setAttribute('aria-label', en ? 'Main navigation' : 'Menu principale');
    $('.filters').setAttribute('aria-label', en ? 'Filter projects' : 'Filtra progetti');
    search.placeholder = en ? 'Search project or tech' : 'Cerca progetto o tech';
    search.setAttribute('aria-label', en ? 'Search projects' : 'Cerca progetti');
    updateThemeLabel();
    filterProjects();
    storage.write('fc-language', state.lang);
  };
  const updateThemeLabel = () => {
    const next = root.dataset.theme === 'dark' ? (state.lang === 'en' ? 'light' : 'chiaro') : (state.lang === 'en' ? 'dark' : 'scuro');
    const label = state.lang === 'en' ? 'Switch to ' + next + ' theme' : 'Passa al tema ' + next;
    themeBtn.title = label;
    themeBtn.setAttribute('aria-label', label);
  };
  const setTheme = theme => {
    root.dataset.theme = theme === 'light' ? 'light' : 'dark';
    $('meta[name=theme-color]').content = root.dataset.theme === 'dark' ? '#101513' : '#f4f4eb';
    updateThemeLabel();
    storage.write('fc-theme', root.dataset.theme);
  };
  setTheme(storage.read('fc-theme') || 'dark');
  applyLang(storage.read('fc-language') || 'it');
  langBtn.addEventListener('click', () => applyLang(state.lang === 'it' ? 'en' : 'it'));
  themeBtn.addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));

  // Accessible responsive navigation, including Escape and click-away.
  const closeMenu = () => { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); };
  menu.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(open));
  });
  const navLinks = $$('a[href^="#"]', nav);
  navLinks.forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && nav.classList.contains('open')) { closeMenu(); menu.focus(); } });
  document.addEventListener('pointerdown', event => { if (!nav.contains(event.target) && !menu.contains(event.target)) closeMenu(); });
  window.matchMedia('(min-width: 761px)').addEventListener('change', closeMenu);

  // Scroll progress and accurate active-section navigation share one rAF.
  const sections = navLinks.map(link => $(link.hash)).filter(Boolean);
  const progress = $('.scroll-progress');
  let scheduled = false;
  function onScroll() {
    scheduled = false;
    const height = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = `scaleX(${height > 0 ? Math.max(0, Math.min(1, window.scrollY / height)) : 0})`;
    let active = sections[0];
    const offset = $('.header').offsetHeight + window.innerHeight * .25;
    for (const section of sections) { if (section.getBoundingClientRect().top <= offset) active = section; }
    if (height > 0 && window.scrollY >= height - 4) active = sections.at(-1);
    navLinks.forEach(link => {
      if (link.hash === '#' + active.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  function scheduleScroll() { if (!scheduled) { scheduled = true; requestAnimationFrame(onScroll); } }
  window.addEventListener('scroll', scheduleScroll, {passive:true});
  window.addEventListener('resize', scheduleScroll, {passive:true});
  if ('ResizeObserver' in window) new ResizeObserver(scheduleScroll).observe(document.body);
  scheduleScroll();

  // Short, one-shot animations; no permanently hidden content or scroll hijacking.
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  if ('IntersectionObserver' in window && !reduce.matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal');
          observer.unobserve(entry.target);
        }
      });
    }, {threshold:.12});
    $$('.section-head, .project-card, .about-copy, .skill, .contact-grid').forEach(el => observer.observe(el));
    reduce.addEventListener('change', e => { if (e.matches) observer.disconnect(); });
  }
  // Pointer effect only on fine pointers; no extra loop when the pointer is idle.
  const art = $('.hero-art');
  const fine = window.matchMedia('(pointer: fine) and (hover: hover)');
  let pending = 0;
  let coords = {x: 0, y: 0};
  const move = event => {
    if (reduce.matches || !fine.matches) return;
    const rect = art.getBoundingClientRect();
    coords = {x: (event.clientX - rect.left - rect.width / 2) / 30, y: (event.clientY - rect.top - rect.height / 2) / 30};
    if (!pending) pending = requestAnimationFrame(() => { pending = 0; art.style.setProperty('--px', coords.x + 'px'); art.style.setProperty('--py', coords.y + 'px'); });
  };
  art.addEventListener('pointermove', move, {passive:true});
  art.addEventListener('pointerleave', () => { if (pending) cancelAnimationFrame(pending); pending = 0; art.style.removeProperty('--px'); art.style.removeProperty('--py'); });
  $('#year').textContent = new Date().getFullYear();
})();
