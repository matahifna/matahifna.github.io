/* Shell shared by every section: top bar (language, theme, ⋮ menu), router, reveal-on-scroll, footer, notices.
   Routes: #/            → home
           #/map         → map view
           #/<view>/<id> → that view, scrolled to element #<id>
   Sections whose status is 'soon' are never routed to: they stay disabled until their view exists. */
(function (App) {
  'use strict';
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  App.reduceMotion = reduceMotion;

  const ICON = {
    home: '<path d="M4 11.2 12 4.5l8 6.7"/><path d="M6.2 9.6V19.5h11.6V9.6"/><path d="M10 19.5v-5a2 2 0 0 1 4 0v5"/>',
    story: '<path d="M7 4.5h11a2 2 0 0 1 2 2v1.6h-4"/><path d="M16 17V6.5a2 2 0 0 1 2-2M7 4.5a2 2 0 0 0-2 2V16"/><path d="M3.5 16.5h10V18a2 2 0 0 0 2.5 1.5V17M3.5 16.5V18a2 2 0 0 0 2 2H14"/><path d="M8 8.5h5M8 12h5"/>',
    map: '<path d="M9 4.5 3.5 6.8v12.7L9 17.2l6 2.3 5.5-2.3V4.5L15 6.8z"/><path d="M9 4.5v12.7M15 6.8v12.7"/>',
    ticket: '<path d="M4 8a2 2 0 0 0 2-2h12a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H6a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4z"/><path d="M14 6v12" stroke-dasharray="2 2"/>',
    compass: '<circle cx="12" cy="12" r="8.5"/><path d="m15.6 8.4-2.1 5.1-5.1 2.1 2.1-5.1z"/>',
    trophy: '<path d="M8 4.5h8v4.8a4 4 0 0 1-8 0z"/><path d="M8 6.5H5.2a2.6 2.6 0 0 0 2.9 3.3M16 6.5h2.8a2.6 2.6 0 0 1-2.9 3.3"/><path d="M12 13.3v3.2M8.8 19.5h6.4M9.8 16.5h4.4v3H9.8z"/>',
    heart: '<path d="M12 19.5s-7-4.3-7-9.6A3.9 3.9 0 0 1 12 7.6a3.9 3.9 0 0 1 7 2.3c0 5.3-7 9.6-7 9.6z"/>',
    book: '<path d="M4.5 5.5c2.6-.9 5.1-.6 7.5 1v13c-2.4-1.6-4.9-1.9-7.5-1z"/><path d="M19.5 5.5c-2.6-.9-5.1-.6-7.5 1v13c2.4-1.6 4.9-1.9 7.5-1z"/>'
  };
  App.icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[name] || ''}</svg>`;

  const SECTIONS = window.SECTIONS || [];
  const sectionById = id => SECTIONS.find(s => s.id === id);
  const routable = id => { const s = sectionById(id); return s && s.status === 'ready' && !!$(`[data-view="${id}"]`); };

  /* ---------------- notice (small toast for "coming soon" etc.) ---------------- */
  const notice = $('#notice');
  let noticeTimer;
  App.notice = text => {
    notice.querySelector('p').textContent = text;
    notice.hidden = false;
    requestAnimationFrame(() => notice.classList.add('is-on'));
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => { notice.classList.remove('is-on'); setTimeout(() => { notice.hidden = true; }, 400); }, 3800);
  };
  const soon = id => App.notice(App.t('soonToast', { name: App.t('s_' + id) }));

  /* ---------------- popovers: ⋮ menu and language list ---------------- */
  function popover(btn, panel, onOpen) {
    const api = {
      open() {
        closeAll(api);
        panel.hidden = false;
        btn.setAttribute('aria-expanded', 'true');
        requestAnimationFrame(() => panel.classList.add('is-open'));
        if (onOpen) onOpen();
        const first = panel.querySelector('[aria-current="true"], [aria-checked="true"]') || panel.querySelector('button:not([aria-disabled="true"]), a');
        if (first) first.focus({ preventScroll: true });
      },
      close(returnFocus) {
        if (panel.hidden) return;
        panel.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
        setTimeout(() => { if (!panel.classList.contains('is-open')) panel.hidden = true; }, reduceMotion ? 0 : 220);
        if (returnFocus) btn.focus({ preventScroll: true });
      },
      isOpen: () => !panel.hidden && panel.classList.contains('is-open')
    };
    btn.addEventListener('click', e => { e.stopPropagation(); api.isOpen() ? api.close() : api.open(); });
    panel.addEventListener('click', e => e.stopPropagation());
    panel.addEventListener('keydown', e => {
      const items = $$('[role="menuitem"]:not([aria-disabled="true"]), [role="menuitemradio"]', panel);
      const i = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const n = items.length; if (!n) return;
        items[(i + (e.key === 'ArrowDown' ? 1 : -1) + n) % n].focus();
      } else if (e.key === 'Home') { e.preventDefault(); items[0] && items[0].focus(); }
      else if (e.key === 'End') { e.preventDefault(); items[items.length - 1] && items[items.length - 1].focus(); }
      else if (e.key === 'Tab') api.close();
    });
    popovers.push(api);
    return api;
  }
  const popovers = [];
  function closeAll(except) { popovers.forEach(p => { if (p !== except) p.close(); }); }
  document.addEventListener('click', () => closeAll());
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const open = popovers.find(p => p.isOpen());
    if (open) { e.preventDefault(); open.close(true); }
  });

  /* ⋮ sections menu */
  const menuList = $('#menuList');
  const menu = popover($('#menuBtn'), $('#menuPanel'));
  function renderMenu() {
    const cur = current.view;
    menuList.innerHTML = SECTIONS.map(s => {
      const ready = routable(s.id);
      const here = ready && s.id === cur;
      return `<li role="none"><a role="menuitem" class="menu__item${ready ? '' : ' is-soon'}${here ? ' is-current' : ''}"
          href="${s.id === 'home' ? '#/' : '#/' + s.id}" data-section="${s.id}"
          ${ready ? '' : 'aria-disabled="true"'} ${here ? 'aria-current="true"' : ''}>
          <span class="menu__icon">${App.icon(s.icon)}</span>
          <span class="menu__text"><strong>${App.t('s_' + s.id)}</strong><small>${App.t('d_' + s.id)}</small></span>
          ${ready ? (here ? `<span class="menu__tag menu__tag--here">${App.t('current')}</span>` : '') : `<span class="menu__tag">${App.t('soon')}</span>`}
        </a></li>`;
    }).join('');
  }
  menuList.addEventListener('click', e => {
    const a = e.target.closest('[data-section]');
    if (!a) return;
    e.preventDefault();
    if (a.getAttribute('aria-disabled') === 'true') { soon(a.dataset.section); return; }
    menu.close();
    App.go(a.getAttribute('href'));
  });

  /* language list */
  const langList = $('#langList');
  const langMenu = popover($('#langBtn'), $('#langPanel'));
  function renderLangs() {
    const cur = App.lang();
    langList.innerHTML = App.LANGS.map(l => `<li role="none"><button type="button" role="menuitemradio" class="lang__item" data-lang="${l.code}"
        aria-checked="${l.code === cur}"><span lang="${l.code}" dir="${l.dir}">${l.name}</span>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></button></li>`).join('');
    const m = App.LANGS.find(l => l.code === cur);
    $('#langCurrent').textContent = m.name;
    $('#langCurrent').lang = m.code;
  }
  langList.addEventListener('click', e => {
    const b = e.target.closest('[data-lang]');
    if (!b) return;
    langMenu.close(true);
    if (b.dataset.lang !== App.lang()) App.setLang(b.dataset.lang);
  });

  /* theme */
  $('#themeBtn').addEventListener('click', () => App.setTheme(App.theme() === 'dark' ? 'light' : 'dark'));

  /* ---------------- top bar: solid once scrolled or when not over the hero ---------------- */
  const bar = $('#topbar');
  function onScroll() {
    const overHero = current.view === 'home' && window.scrollY < 40;
    bar.classList.toggle('is-solid', !overHero);
    bar.classList.toggle('is-lifted', window.scrollY > 40);
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------------- reveal on scroll (only for blocks that start below the fold) ---------------- */
  const revealObs = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('is-in'); revealObs.unobserve(en.target); } });
  }, { threshold: .12, rootMargin: '0px 0px -40px 0px' }) : null;
  function armReveals(view) {
    if (!revealObs || reduceMotion) return;
    $$('.reveal:not([data-armed])', view).forEach(el => {
      el.dataset.armed = '1';
      if (el.getBoundingClientRect().top > window.innerHeight * 0.92) { el.classList.add('is-pending'); revealObs.observe(el); }
    });
  }

  /* ---------------- router ---------------- */
  const current = { view: null };
  const routeListeners = [];
  App.onRoute = fn => routeListeners.push(fn);
  App.view = () => current.view;

  function parse(hash) {
    let h = (hash || '').replace(/^#/, '');
    // links from the first version of the site
    // old #booking links open the ticket-booking section (official links), old #journey opens the map
    const legacy = { '': '/', home: '/', map: '/map', booking: '/tickets', tickets: '/tickets', journey: '/map', about: '/home/about', live: '/tour', tour: '/tour' };
    if (!h.startsWith('/')) h = legacy[h] !== undefined ? legacy[h] : '/';
    if (/^\/map\/booking\b/.test(h)) h = '/tickets';
    if (/^\/map\/journey\b/.test(h)) h = '/map';
    if (/^\/live\b/.test(h)) h = '/tour';   // the planned «live camera» section became the virtual tour
    const [view, anchor] = h.split('/').filter(Boolean);
    return { view: view || 'home', anchor: anchor || null };
  }
  const hashFor = r => r.view === 'home' && !r.anchor ? '#/' : `#/${r.view}${r.anchor ? '/' + r.anchor : ''}`;
  // history can be blocked inside sandboxed frames (embedded previews): navigation still works without it
  const setHistory = (mode, hash) => { try { history[mode](null, '', hash); } catch (e) {} };

  function scrollToAnchor(id, smooth) {
    const el = id && document.getElementById(id);
    if (!el) return false;
    const top = el.getBoundingClientRect().top + window.scrollY - (bar.offsetHeight - 2);
    window.scrollTo({ top: Math.max(0, top), behavior: smooth && !reduceMotion ? 'smooth' : 'auto' });
    return true;
  }

  function show(r, opts) {
    opts = opts || {};
    if (!routable(r.view)) {
      if (sectionById(r.view)) soon(r.view);
      r = { view: current.view || 'home', anchor: null };
      setHistory('replaceState', hashFor(r));
      if (current.view) return;
    }
    const changed = r.view !== current.view;
    if (changed) {
      $$('[data-view]').forEach(v => {
        const on = v.dataset.view === r.view;
        v.hidden = !on;
        if (on && current.view && !reduceMotion) { v.classList.remove('is-entering'); void v.offsetWidth; v.classList.add('is-entering'); }
      });
      current.view = r.view;
      document.title = r.view === 'home' ? App.t('pageTitle') : `${App.t('s_' + r.view)} — ${App.t('pageTitle')}`;
      renderMenu();
      footerActive();
    }
    if (r.anchor) {
      requestAnimationFrame(() => scrollToAnchor(r.anchor, !changed));
    } else if (changed && !opts.initial) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    onScroll();
    const view = $(`[data-view="${r.view}"]`);
    requestAnimationFrame(() => armReveals(view));
    routeListeners.forEach(fn => { try { fn(r.view, changed); } catch (e) { console.error(e); } });
    if (changed && opts.focus) { const h = view.querySelector('h1, h2'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } }
  }

  App.go = (hash, opts) => {
    const r = parse(hash);
    const target = hashFor(r);
    if (target !== location.hash && !(target === '#/' && !location.hash)) setHistory('pushState', target);
    show(r, Object.assign({ focus: true }, opts));
  };
  window.addEventListener('popstate', () => show(parse(location.hash)));
  window.addEventListener('hashchange', () => show(parse(location.hash)));

  // every in-site link (#/…, and the old #map / #booking style links) goes through the router
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
    const href = a.getAttribute('href');
    if (href === '#main' || href === '#') return;
    e.preventDefault();
    App.go(href);
  });

  /* ---------------- footer ---------------- */
  function renderFooter() {
    $('#footerLinks').innerHTML = SECTIONS.map(s => {
      const ready = routable(s.id);
      return `<li><a href="${s.id === 'home' ? '#/' : '#/' + s.id}" data-section="${s.id}" class="${ready ? '' : 'is-soon'}"
        ${ready ? '' : 'aria-disabled="true"'}>${App.t('s_' + s.id)}${ready ? '' : ` <small>${App.t('soon')}</small>`}</a></li>`;
    }).join('');
    $('#footerRights').textContent = App.t('footerRights', { year: App.num(new Date().getFullYear()) });
    footerActive();
  }
  function footerActive() {
    $$('#footerLinks a').forEach(a => a.classList.toggle('is-current', a.dataset.section === current.view));
  }
  $('#footerLinks').addEventListener('click', e => {
    const a = e.target.closest('a[aria-disabled="true"]');
    if (a) { e.preventDefault(); e.stopPropagation(); soon(a.dataset.section); }
  }, true);
  $('#backTop').addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));

  /* ---------------- language & theme changes ---------------- */
  App.onLang(() => {
    renderLangs(); renderMenu(); renderFooter();
    if (current.view) document.title = current.view === 'home' ? App.t('pageTitle') : `${App.t('s_' + current.view)} — ${App.t('pageTitle')}`;
  });
  App.onTheme(t => { $('#themeBtn').setAttribute('aria-pressed', String(t === 'dark')); });

  App.ready.then(() => {
    $('#themeBtn').setAttribute('aria-pressed', String(App.theme() === 'dark'));
    show(parse(location.hash), { initial: true });
    document.documentElement.classList.remove('i18n-pending');
    document.documentElement.classList.add('is-ready');
  });
})(window.App);
