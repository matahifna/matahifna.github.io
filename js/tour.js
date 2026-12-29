/* «الجولة الافتراضية» view — built from data/tour.js + data/museums.js when #/tour opens, rebuilt on language change.
   The open museum leads to its walk (tour/index.html); the others are shown as "opening soon" and are not links. */
(function (App) {
  'use strict';
  const T = window.TOURS;
  const root = document.getElementById('tourRoot');
  if (!T || !root) return;

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const museum = id => (window.MUSEUMS || []).find(m => m.id === id) || { name: {} };
  const CLOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';
  const ARROWS = '<svg viewBox="0 0 120 92" aria-hidden="true"><path d="M60 38 112 78 99 89 60 60 21 89 8 78z"/><path d="M60 3 112 43 99 54 60 25 21 54 8 43z" opacity=".65"/></svg>';

  function render() {
    const t = T.ui[App.lang()] || T.ui.ar;
    const open = T.items.filter(i => i.url), soon = T.items.filter(i => !i.url);
    root.innerHTML = `
      <section class="vt" aria-labelledby="vtTitle">
        <div class="container">
          <header class="vt-head">
            <p class="eyebrow rise" style="--d:.04s">${esc(t.eyebrow)}</p>
            <h1 class="vt-title rise" id="vtTitle" style="--d:.1s">${esc(t.title)}</h1>
            <p class="vt-lead rise" style="--d:.16s">${esc(t.lead)}</p>
          </header>
          ${open.map(i => `<a class="vt-open rise" style="--d:.22s" href="${esc(i.url)}?lang=${App.lang()}">
            <img src="${esc(i.cover)}" alt="" width="940" height="620">
            <span class="vt-arrows">${ARROWS}</span>
            <span class="vt-open__text">
              <span class="vt-now">${esc(t.open)}</span>
              <strong>${esc(App.loc(museum(i.museum).name))}</strong>
              <span class="vt-desc">${esc(t.text)}</span>
              <span class="btn btn--primary vt-start">${esc(t.start)}</span>
            </span></a>`).join('')}
          <h2 class="vt-next">${esc(t.next)}</h2>
          <ul class="vt-grid">
            ${soon.map(i => `<li class="vt-soon reveal"><img src="${esc(i.cover)}" alt="" loading="lazy">
              <span class="vt-soon__text"><strong>${esc(App.loc(museum(i.museum).name))}</strong><span class="vt-badge">${CLOCK}${esc(t.soon)}</span></span></li>`).join('')}
          </ul>
          <p class="vt-note">${esc(t.note)}</p>
        </div>
      </section>`;
  }

  App.onRoute((view, changed) => { if (view === 'tour' && (changed || !root.firstChild)) render(); });
  App.onLang(() => { if (App.view() === 'tour') render(); else root.innerHTML = ''; });
})(window.App);
