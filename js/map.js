/* «الخريطة التفاعلية» — a real, zoomable map of central Madinah with the six museums.

   • Map engine: Leaflet 1.9.4 (free, open source, no API key), loaded from cdnjs the first time the map opens.
   • Basemap: the site's own vector drawing of OpenStreetMap data (data/basemap.js), coloured from CSS variables
     so it follows the light / dark theme. No tile server, no key, nothing paid.
   • Museums: data/museums.js · videos: data/videos.js (one file per language, switched with the site language). */
(function (App) {
  'use strict';
  const MUSEUMS = window.MUSEUMS || [];
  const VIDEOS = window.MUSEUM_VIDEOS || {};
  const LEAFLET_CSS = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css';
  const LEAFLET_JS = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';

  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const t = (k, v) => App.t(k, v);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const ICONS = {
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    dome: '<path d="M3.5 20.5h17M5.5 20.5v-6h11v6M6.8 14.5q0-5 4.2-6.6q4.2 1.6 4.2 6.6M11 7.9V5.2M19.2 20.5V9.6l.9-2.2.9 2.2v10.9"/>',
    orbit: '<circle cx="12" cy="12" r="4.2"/><ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(-24 12 12)"/>',
    pen: '<path d="M4.2 19.8 7.5 19l10.9-10.9a2.1 2.1 0 0 0-3-3L4.5 16z"/><path d="m14 6.6 3.1 3.1"/>',
    train: '<rect x="6" y="3.5" width="12" height="12.4" rx="3"/><path d="M6 9.8h12M8.6 15.9 6.2 20.5M15.4 15.9l2.4 4.6M7.4 18.4h9.2"/>',
    book: '<path d="M4.5 5.5c2.6-.9 5.1-.6 7.5 1v13c-2.4-1.6-4.9-1.9-7.5-1z"/><path d="M19.5 5.5c-2.6-.9-5.1-.6-7.5 1v13c2.4-1.6 4.9-1.9 7.5-1z"/>'
  };
  const svg = name => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ICONS.book}</svg>`;
  const rows = s => String(s || '').split('|').map(x => x.trim()).filter(Boolean);
  const mapsUrl = m => `https://www.google.com/maps/search/?api=1&query=${m.lat},${m.lng}`;

  /* ------------------------------------------------------------------ side list */
  const listEl = $('#mpList');
  function renderList() {
    listEl.innerHTML = MUSEUMS.map((m, i) => `<li>
      <button type="button" class="mp-item${m.closed ? ' is-closed' : ''}" data-i="${i}">
        <span class="mp-item__n">${esc(App.num(i + 1))}</span>
        <span class="mp-item__icon">${svg(m.icon)}</span>
        <span class="mp-item__name">${esc(App.loc(m.name))}${m.closed ? `<small>${esc(App.loc(m.hours))}</small>` : ''}</span>
      </button></li>`).join('');
  }
  listEl.addEventListener('click', e => {
    const b = e.target.closest('[data-i]'); if (!b) return;
    const i = +b.dataset.i;
    focusMarker(i);
    openCard(i, b);
  });
  listEl.addEventListener('mouseover', e => { const b = e.target.closest('[data-i]'); hover(b ? +b.dataset.i : -1); });
  listEl.addEventListener('mouseleave', () => hover(-1));

  /* ------------------------------------------------------------------ map (lazy) */
  const mapEl = $('#mpMap'), statusEl = $('#mpStatus');
  let map = null, L = null, markers = [], base = [], labels = [], booting = null;

  function load(tag, attrs) {
    return new Promise((res, rej) => {
      const el = document.createElement(tag);
      Object.assign(el, attrs); el.onload = res; el.onerror = rej;
      document.head.appendChild(el);
    });
  }
  function status(key) {
    statusEl.hidden = !key;
    statusEl.textContent = key ? t(key) : '';
    statusEl.classList.toggle('is-error', key === 'mapError');
  }

  function boot() {
    if (booting) return booting;
    status('mapLoading');
    const css = document.querySelector(`link[href="${LEAFLET_CSS}"]`) ? Promise.resolve()
      : load('link', { rel: 'stylesheet', href: LEAFLET_CSS, crossOrigin: 'anonymous' }).catch(() => {});
    const js = window.L ? Promise.resolve() : load('script', { src: LEAFLET_JS, crossOrigin: 'anonymous' });
    const data = window.BASEMAP ? Promise.resolve() : load('script', { src: 'data/basemap.js' });
    booting = Promise.all([css, js, data]).then(build).catch(err => {
      console.warn('map failed to load', err);
      status('mapError');
      booting = null;
    });
    return booting;
  }

  // colours of the drawing come from CSS variables, so the map follows the theme
  function palette() {
    const cs = getComputedStyle(mapEl);
    const v = n => cs.getPropertyValue('--mp-' + n).trim();
    return {
      bld: { stroke: false, fillColor: v('bld'), fillOpacity: 1 },
      green: { stroke: false, fillColor: v('green'), fillOpacity: 1 },
      cem: { color: v('cem-line'), weight: 1, fillColor: v('cem'), fillOpacity: 1 },
      plaza: { color: v('plaza-line'), weight: 1, fillColor: v('plaza'), fillOpacity: 1 },
      mosque: { color: v('mosque-line'), weight: 2, fillColor: v('mosque'), fillOpacity: 1 },
      small: { color: v('road3'), weight: 1.6, opacity: 1 },
      ped: { color: v('road3'), weight: 1.4, opacity: 1, dashArray: '3 4' },
      minor: { color: v('road2'), weight: 3, opacity: 1 },
      major: { color: v('road1'), weight: 5, opacity: 1 },
      rail: { color: v('rail'), weight: 2, opacity: 1, dashArray: '6 5' }
    };
  }
  const ORDER = [['green', 'poly'], ['cem', 'poly'], ['plaza', 'poly'], ['small', 'line'], ['ped', 'line'], ['minor', 'line'], ['major', 'line'], ['rail', 'line'], ['bld', 'poly'], ['mosque', 'poly']];

  function build() {
    L = window.L;
    const B = window.BASEMAP;
    const bounds = L.latLngBounds(B.bounds);
    map = L.map(mapEl, {
      zoomControl: false, attributionControl: true, preferCanvas: true,
      minZoom: 14, maxZoom: 19, zoomSnap: 0.5, maxBounds: bounds.pad(0.15), maxBoundsViscosity: 0.9,
      scrollWheelZoom: false, keyboard: true, tap: true
    });
    map.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener noreferrer">Leaflet</a>');
    map.attributionControl.addAttribution('© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>');
    placeZoom();

    // wheel-zoom only after the visitor engages with the map, so the page keeps scrolling normally
    mapEl.addEventListener('click', () => map.scrollWheelZoom.enable());
    mapEl.addEventListener('focusin', () => map.scrollWheelZoom.enable());
    mapEl.addEventListener('mouseleave', () => map.scrollWheelZoom.disable());

    const renderer = L.canvas({ padding: 0.4 });
    const P = palette();
    ORDER.forEach(([key, kind]) => {
      const shapes = B.layers[key] || [];
      if (!shapes.length) return;
      const layer = kind === 'poly'
        ? L.polygon(shapes, Object.assign({ renderer, interactive: false }, P[key]))
        : L.polyline(shapes, Object.assign({ renderer, interactive: false, lineCap: 'round', lineJoin: 'round' }, P[key]));
      layer.addTo(map); base.push([key, layer]);
    });

    // landmark labels (translated)
    const centre = shapes => { const b = L.latLngBounds(shapes.flat()); return b.getCenter(); };
    if ((B.layers.mosque || []).length) labels.push(['mapMosque', centre(B.layers.mosque), 'is-major']);
    if ((B.layers.cem || []).length) labels.push(['mapBaqi', centre([B.layers.cem.reduce((a, s) => s.length > a.length ? s : a, [])]), '']);
    labels = labels.map(([key, at, cls]) => {
      const mk = L.marker(at, { interactive: false, keyboard: false, icon: L.divIcon({ className: 'mp-label ' + cls, html: `<span data-label="${key}">${esc(t(key))}</span>`, iconSize: null }) });
      mk.addTo(map); return mk;
    });

    // museums: a small dot on the exact spot + the pin (two museums share one site, so their pins lean apart)
    markers = MUSEUMS.map((m, i) => {
      L.circleMarker([m.lat, m.lng], { renderer, radius: 4, weight: 2, color: '#fffaf0', fillColor: '#c85b3c', fillOpacity: 1, interactive: false }).addTo(map);
      const nudge = m.nudge || 0;
      const mk = L.marker([m.lat, m.lng], {
        keyboard: true, riseOnHover: true, title: App.loc(m.name), alt: App.loc(m.name),
        icon: L.divIcon({ className: 'mp-pin-wrap', iconSize: [46, 58], iconAnchor: [23 - nudge * 26, 56], html: pinHtml(m, i) })
      });
      mk.on('click', () => openCard(i, mk.getElement()));
      mk.on('mouseover', () => hover(i));
      mk.on('mouseout', () => hover(-1));
      mk.addTo(map);
      return mk;
    });
    fitAll(false);
    status(null);
    requestAnimationFrame(() => map.invalidateSize());
  }

  function pinHtml(m, i) {
    const nudge = m.nudge || 0;
    return `<span class="mp-pin${m.closed ? ' is-closed' : ''}${nudge ? ' is-nudged' : ''}" style="--lean:${nudge}">
      <span class="mp-pin__body">${svg(m.icon)}</span><span class="mp-pin__n">${esc(App.num(i + 1))}</span>
      <span class="mp-pin__label">${esc(App.loc(m.name))}</span></span>`;
  }

  function placeZoom() {
    if (!map) return;
    if (map._mtZoom) map.removeControl(map._mtZoom);
    map._mtZoom = L.control.zoom({ position: App.dir() === 'rtl' ? 'topright' : 'topleft', zoomInTitle: t('zoomIn'), zoomOutTitle: t('zoomOut') }).addTo(map);
    $$('.leaflet-control-zoom a', mapEl).forEach(a => a.setAttribute('aria-label', a.title));
  }

  function fitAll(animate) {
    if (!map) return;
    const b = L.latLngBounds(MUSEUMS.map(m => [m.lat, m.lng]));
    const pad = Math.round(Math.min(70, mapEl.clientWidth * 0.1));   // tighter on phones so the six museums fill the view
    map.fitBounds(b, { paddingTopLeft: [pad, pad + 40], paddingBottomRight: [pad, pad], maxZoom: 17, animate: animate !== false && !reduceMotion });
  }
  $('#mpFit').addEventListener('click', () => fitAll(true));

  function focusMarker(i) {
    if (!map) return;
    const m = MUSEUMS[i];
    map.flyTo([m.lat, m.lng], Math.max(map.getZoom(), 17), { duration: reduceMotion ? 0 : 0.6 });
  }

  function hover(i) {
    $$('.mp-item', listEl).forEach(b => b.classList.toggle('is-hover', +b.dataset.i === i));
    markers.forEach((mk, k) => { const el = mk.getElement(); if (el) el.classList.toggle('is-hover', k === i); });
  }
  function markActive(i) {
    $$('.mp-item', listEl).forEach(b => b.classList.toggle('is-active', +b.dataset.i === i));
    markers.forEach((mk, k) => { const el = mk.getElement(); if (el) el.classList.toggle('is-active', k === i); if (k === i) mk.setZIndexOffset(1000); else mk.setZIndexOffset(0); });
  }

  function restyle() {
    if (!map) return;
    const P = palette();
    base.forEach(([key, layer]) => layer.setStyle(P[key]));
  }
  App.onTheme(() => requestAnimationFrame(restyle));

  function relabel() {
    if (!map) return;
    markers.forEach((mk, i) => {
      const m = MUSEUMS[i];
      mk.setIcon(L.divIcon({ className: 'mp-pin-wrap', iconSize: [46, 58], iconAnchor: [23 - (m.nudge || 0) * 26, 56], html: pinHtml(m, i) }));
      const el = mk.getElement(); if (el) { el.title = App.loc(m.name); el.setAttribute('alt', App.loc(m.name)); }
    });
    $$('[data-label]', mapEl).forEach(s => { s.textContent = t(s.dataset.label); });
    placeZoom();
    markActive(cardIndex);
  }

  /* ------------------------------------------------------------------ museum card */
  const card = $('#mcard'), panel = $('.mc__card', card), video = $('#mcVideo'), soon = $('#mcSoon');
  let cardIndex = -1, lastFocus = null;

  function videoFor(m) {
    const v = VIDEOS[m.id] || {};
    return { src: v[App.lang()] || null, poster: v.poster || '' };
  }

  function setVideo(m, keepPlaying) {
    const { src, poster } = videoFor(m);
    const wasPlaying = keepPlaying && !video.paused && !video.ended;
    video.pause();
    soon.hidden = !!src;
    video.hidden = !src;
    $('#mcLang').textContent = (App.LANGS.find(l => l.code === App.lang()) || {}).name || '';
    if (!src) { video.removeAttribute('src'); video.removeAttribute('poster'); video.load(); return; }
    if (poster) video.poster = poster; else video.removeAttribute('poster');
    if (video.getAttribute('src') !== src) { video.src = src; video.load(); }
    if (wasPlaying) { const p = video.play(); if (p && p.catch) p.catch(() => {}); }
  }
  // a missing or unreadable file shows the "coming soon" panel instead of a broken player
  video.addEventListener('error', () => { if (video.getAttribute('src')) { video.hidden = true; soon.hidden = false; } });

  function fillCard(keepPlaying) {
    const m = MUSEUMS[cardIndex], n = MUSEUMS.length;
    panel.classList.toggle('is-closed', !!m.closed);
    $('#mcIcon').innerHTML = svg(m.icon);
    $('#mcKicker').textContent = t('museumOf', { n: App.num(cardIndex + 1), t: App.num(n) });
    $('#mcTitle').textContent = App.loc(m.name);
    const orig = $('#mcOrig');
    orig.hidden = App.lang() === 'ar';
    orig.textContent = m.name.ar;
    $('#mcDesc').textContent = App.loc(m.desc);
    $('#mcHours').innerHTML = rows(App.loc(m.hours)).map(r => `<li>${esc(r)}</li>`).join('');
    $('#mcPrice').innerHTML = rows(App.loc(m.price)).map(r => `<li>${esc(r)}</li>`).join('');
    $('#mcMaps').href = mapsUrl(m);
    const p = MUSEUMS[(cardIndex - 1 + n) % n], q = MUSEUMS[(cardIndex + 1) % n];
    $('#mcPrevName').textContent = App.loc(p.name);
    $('#mcNextName').textContent = App.loc(q.name);
    setVideo(m, keepPlaying);
  }

  function openCard(i, originEl) {
    const wasOpen = cardIndex >= 0;
    cardIndex = i;
    if (!wasOpen) {
      lastFocus = originEl || document.activeElement;
      card.hidden = false;
      document.body.classList.add('modal-open');
      requestAnimationFrame(() => requestAnimationFrame(() => card.classList.add('is-open')));
      setTimeout(() => panel.focus({ preventScroll: true }), 60);
    } else {
      $('#mcBody').scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    }
    fillCard(false);
    markActive(i);
  }

  function closeCard() {
    if (cardIndex < 0) return;
    cardIndex = -1;
    markActive(-1);
    card.classList.remove('is-open');
    video.pause();
    setTimeout(() => {
      card.hidden = true;
      document.body.classList.remove('modal-open');
      video.removeAttribute('src'); video.load();
      if (lastFocus && lastFocus.isConnected && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }, reduceMotion ? 0 : 380);
  }

  $$('[data-close]', card).forEach(el => el.addEventListener('click', closeCard));
  $('#mcPrev').addEventListener('click', () => { const i = (cardIndex - 1 + MUSEUMS.length) % MUSEUMS.length; focusMarker(i); openCard(i); });
  $('#mcNext').addEventListener('click', () => { const i = (cardIndex + 1) % MUSEUMS.length; focusMarker(i); openCard(i); });
  document.addEventListener('keydown', e => {
    if (cardIndex < 0) return;
    if (e.key === 'Escape') { e.preventDefault(); closeCard(); }
    if (e.key === 'Tab') { // keep focus inside the card
      const f = $$('button, [href], video[src], [tabindex]:not([tabindex="-1"])', panel).filter(el => el.offsetParent !== null && !el.hidden);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panel)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ------------------------------------------------------------------ language, routing, API */
  App.onLang(() => {
    renderList();
    relabel();
    if (cardIndex >= 0) fillCard(true);   // swaps the video to the new language
  });
  App.onRoute(view => {
    if (view === 'map') boot().then(() => map && map.invalidateSize());
    else if (cardIndex >= 0) closeCard();
  });

  // used by the home page and the assistant: show the map and open one museum
  App.openMuseum = id => {
    const i = MUSEUMS.findIndex(m => m.id === id);
    if (i < 0) return;
    if (App.view() !== 'map') App.go('#/map');
    boot().then(() => { focusMarker(i); openCard(i, markers[i] && markers[i].getElement()); });
    if (!window.L) openCard(i);
  };
})(window.App);
