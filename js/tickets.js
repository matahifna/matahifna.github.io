/* «حجز التذاكر» view — built from data/tickets.js + data/museums.js when #/tickets opens, rebuilt on language change.
   Booking happens on each museum's official site: every link is written exactly as stored and opens in a new tab. */
(function (App) {
  'use strict';
  const T = window.TICKETS;
  const root = document.getElementById('ticketsRoot');
  if (!T || !root) return;

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ui = () => T.ui[App.lang()] || T.ui.ar;
  const svg = (d, cls) => `<svg class="${cls || ''}" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const rows = s => String(s || '').split('|').map(x => x.trim()).filter(Boolean);
  const host = url => { try { return new URL(url).hostname.replace(/^www\./, ''); } catch (e) { return url; } };

  const I = {
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    dome: '<path d="M3.5 20.5h17M5.5 20.5v-6h11v6M6.8 14.5q0-5 4.2-6.6q4.2 1.6 4.2 6.6M11 7.9V5.2M19.2 20.5V9.6l.9-2.2.9 2.2v10.9"/>',
    orbit: '<circle cx="12" cy="12" r="4.2"/><ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(-24 12 12)"/>',
    pen: '<path d="M4.2 19.8 7.5 19l10.9-10.9a2.1 2.1 0 0 0-3-3L4.5 16z"/><path d="m14 6.6 3.1 3.1"/>',
    train: '<rect x="6" y="3.5" width="12" height="12.4" rx="3"/><path d="M6 9.8h12M8.6 15.9 6.2 20.5M15.4 15.9l2.4 4.6M7.4 18.4h9.2"/>',
    book: '<path d="M4.5 5.5c2.6-.9 5.1-.6 7.5 1v13c-2.4-1.6-4.9-1.9-7.5-1z"/><path d="M19.5 5.5c-2.6-.9-5.1-.6-7.5 1v13c2.4-1.6 4.9-1.9 7.5-1z"/>',
    ticket: '<path d="M4 8a2 2 0 0 0 2-2h12a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H6a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4z"/><path d="M14 6v12" stroke-dasharray="2 2"/>',
    ext: '<path d="M14 4.5h5.5V10M19.5 4.5 11 13"/><path d="M17.5 13.5v4a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2h4"/>',
    globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.4 3.4 5.2 3.4 8.5s-1 6.1-3.4 8.5c-2.4-2.4-3.4-5.2-3.4-8.5s1-6.1 3.4-8.5z"/>',
    pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    shield: '<path d="M12 3.5 5 6.3v5.2c0 4.3 3 7.6 7 9 4-1.4 7-4.7 7-9V6.3z"/><path d="m9 12 2.2 2.2L15.3 10"/>',
    check: '<circle cx="12" cy="12" r="8.5"/><path d="m8.3 12.2 2.6 2.6 4.9-5.3"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'
  };

  function render() {
    const t = ui(), lang = App.lang();
    const M = id => (window.MUSEUMS || []).find(m => m.id === id) || { name: {}, price: {} };

    root.innerHTML = `
      <section class="tk" aria-labelledby="tkTitle">
        <div class="container">
          <header class="tk-head">
            <span class="tk-head__icon rise" style="--d:.02s">${svg(I.ticket)}</span>
            <p class="eyebrow rise" style="--d:.06s">${esc(t.eyebrow)}</p>
            <h1 class="tk-title rise" id="tkTitle" style="--d:.12s">${esc(t.title)}</h1>
            <div class="frieze rise" style="--d:.18s" aria-hidden="true"><i></i><b></b><i></i></div>
            <p class="tk-lead rise" style="--d:.24s">${esc(t.lead)}</p>
          </header>

          <ol class="tk-grid">
            ${T.items.map((it, i) => {
              const m = M(it.museum), nobook = !it.url;   // e.g. Hejaz Railway: no booking needed at all
              const status = T.status[it.status] || {};
              return `<li class="reveal" style="--d:${((i % 3) * .07).toFixed(2)}s">
              <article class="tk-card${nobook ? ' is-nobook' : ''}">
                <header class="tk-card__head">
                  <span class="tk-card__icon">${svg(I[m.icon] || I.book)}</span>
                  <div>
                    <h2 class="tk-card__name">${esc(App.loc(m.name))}</h2>
                    ${lang !== 'ar' && m.name.ar ? `<p class="tk-card__orig" lang="ar" dir="rtl">${esc(m.name.ar)}</p>` : ''}
                  </div>
                </header>
                <p class="tk-status tk-status--${esc(it.status)}">${svg(nobook ? I.check : I.ticket)}<span>${esc(status[lang] || status.ar || '')}</span></p>
                <dl class="tk-facts">
                  ${nobook
                    ? `<div><dt>${svg(I.clock)}${esc(t.hours)}</dt><dd>${rows(App.loc(m.hours)).map(r => `<span>${esc(r)}</span>`).join('')}</dd></div>`
                    : `<div><dt>${svg(I.ticket)}${esc(t.price)}</dt><dd>${rows(App.loc(m.price)).map(r => `<span>${esc(r)}</span>`).join('')}</dd></div>
                       <div><dt>${svg(I.globe)}${esc(t.site)}</dt><dd><bdi dir="ltr" class="tk-host">${esc(host(it.url))}</bdi></dd></div>`}
                </dl>
                <div class="tk-actions">
                  ${nobook ? '' : `<a class="btn btn--primary btn--block" href="${esc(it.url)}" target="_blank" rel="noopener noreferrer">
                        <span>${esc(t.book)}</span>${svg(I.ext, 'btn__icon')}<span class="tk-sr"> ${esc(t.newTab)}</span></a>`}
                  <button type="button" class="tk-map" data-museum="${esc(it.museum)}">${svg(I.pin)}<span>${esc(t.onMap)}</span></button>
                </div>
              </article></li>`;
            }).join('')}
          </ol>

          <p class="tk-note reveal">${svg(I.shield)}<span>${esc(t.note)}</span></p>
        </div>
      </section>`;
  }

  root.addEventListener('click', e => {
    const b = e.target.closest('[data-museum]');
    if (b && App.openMuseum) App.openMuseum(b.dataset.museum);
  });
  App.onRoute((view, changed) => { if (view === 'tickets' && (changed || !root.firstChild)) render(); });
  App.onLang(() => { if (App.view() === 'tickets') render(); else root.innerHTML = ''; });
})(window.App);
