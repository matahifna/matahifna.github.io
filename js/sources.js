/* «المصادر والمراجع» view — built from data/sources.js when #/sources opens, rebuilt on language change.
   Every link is written into the page exactly as stored (escaped only for HTML), and opens in a new tab. */
(function (App) {
  'use strict';
  const S = window.SOURCES;
  const root = document.getElementById('sourcesRoot');
  if (!S || !root) return;

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const lang = () => App.lang();
  const ui = () => S.ui[lang()] || S.ui.ar;
  const svg = (d, cls) => `<svg class="${cls || ''}" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;

  const I = {
    crescent: '<path d="M15.6 4.2a8.3 8.3 0 1 0 4.3 12.2 6.6 6.6 0 1 1-4.3-12.2z"/><path d="m17.6 6.4.5 1.3 1.3.5-1.3.5-.5 1.3-.5-1.3-1.3-.5 1.3-.5z"/>',
    orbit: '<circle cx="12" cy="12" r="4.2"/><ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(-24 12 12)"/><circle cx="19.2" cy="7.6" r=".9"/>',
    dome: '<path d="M3.5 20.5h17M5.5 20.5v-6h11v6M6.8 14.5q0-5 4.2-6.6q4.2 1.6 4.2 6.6M11 7.9V5.2M19.2 20.5V9.6l.9-2.2.9 2.2v10.9"/><path d="M9.6 20.5v-2.6a1.4 1.4 0 0 1 2.8 0v2.6"/>',
    pen: '<path d="M4.2 19.8 7.5 19l10.9-10.9a2.1 2.1 0 0 0-3-3L4.5 16z"/><path d="m14 6.6 3.1 3.1M4 21c2.6-1.9 5.4-.4 8-2.4"/>',
    train: '<rect x="6" y="3.5" width="12" height="12.4" rx="3"/><path d="M6 9.8h12M9.2 13h.01M14.8 13h.01M8.6 15.9 6.2 20.5M15.4 15.9l2.4 4.6M7.4 18.4h9.2"/>',
    book: '<path d="M4.5 5.5c2.6-.9 5.1-.6 7.5 1v13c-2.4-1.6-4.9-1.9-7.5-1z"/><path d="M19.5 5.5c-2.6-.9-5.1-.6-7.5 1v13c2.4-1.6 4.9-1.9 7.5-1z"/>',
    globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.4 3.4 5.2 3.4 8.5s-1 6.1-3.4 8.5c-2.4-2.4-3.4-5.2-3.4-8.5s1-6.1 3.4-8.5z"/>',
    video: '<rect x="3" y="5.5" width="13" height="13" rx="2.5"/><path d="m16 10.2 5-2.7v9l-5-2.7"/>',
    play: '<rect x="2.8" y="5.2" width="18.4" height="13.6" rx="4"/><path d="m10.2 9.3 4.6 2.7-4.6 2.7z"/>',
    ext: '<path d="M14 4.5h5.5V10M19.5 4.5 11 13"/><path d="M17.5 13.5v4a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2h4"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3.1"/>',
    search: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5.5 5.5M8 10.5h5M10.5 8v5"/>'
  };

  // official Arabic name, plus a gloss in the visitor's language (the original is never replaced)
  function named(o, cls) {
    if (lang() === 'ar') return `<span class="${cls}">${esc(o.ar)}</span>`;
    return `<span class="${cls}">${esc(o[lang()] || o.en)}</span><span class="orig" lang="ar" dir="rtl">${esc(o.ar)}</span>`;
  }
  const extLink = (url, cls, inner) =>
    `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${inner}<span class="src-sr"> ${esc(ui().newTab)}</span></a>`;

  // decorative "library": an arch with three shelves of books in the logo colours
  function shelfArt() {
    const colors = ['var(--logo-green)', 'var(--logo-gold)', 'var(--logo-brick)', 'var(--ink-soft)', 'var(--green-700)', 'var(--gold-300)'];
    const widths = [16, 11, 20, 13, 17, 10, 15, 22, 12, 18, 14, 11, 19, 13, 16];
    const heights = [64, 72, 58, 76, 66, 60, 74, 56, 70, 62, 68, 74, 58, 66, 72];
    let books = '', k = 0;
    [196, 290, 384].forEach((y, s) => {
      let x = 66 + s * 6;
      while (true) {
        const w = widths[k % widths.length], h = heights[(k * 3 + s) % heights.length] - (s === 0 ? 6 : 0);
        if (x + w > 296) break;
        const lean = (k % 9 === 4) ? ` transform="rotate(-8 ${x + w} ${y})"` : '';
        books += `<rect x="${x}" y="${y - h}" width="${w - 2}" height="${h}" rx="2" fill="${colors[(k + s) % colors.length]}"${lean}/>`;
        books += `<path d="M${x + 2} ${y - h + 10}h${w - 6}M${x + 2} ${y - 12}h${w - 6}" stroke="rgba(255,255,255,.35)" stroke-width="1.2"/>`;
        x += w + (k % 5 === 2 ? 6 : 1); k++;
      }
    });
    return `<svg class="src-art" viewBox="0 0 360 420" aria-hidden="true">
      <path class="src-art__outer" d="M30 412V170Q30 30 180 12Q330 30 330 170V412"/>
      <path class="src-art__inner" d="M52 412V176Q52 54 180 36Q308 54 308 176V412Z"/>
      <g class="src-art__star"><rect x="164" y="84" width="32" height="32"/><rect x="164" y="84" width="32" height="32" transform="rotate(45 180 100)"/><circle cx="180" cy="100" r="7"/></g>
      ${books}
      <g class="src-art__shelf"><path d="M56 196h248M56 290h248M56 384h248"/></g>
      <path class="src-art__base" d="M22 412h316"/>
      <path class="src-art__diamond" d="M180 0l9 9-9 9-9-9z"/>
    </svg>`;
  }

  function render() {
    const t = ui(), isAr = lang() === 'ar';
    const C = S.channels;
    const num = n => esc(App.num ? App.num(n) : n);
    const stats = [
      { n: S.text.length, label: t.statMuseums, href: '#/sources/src-text' },
      { n: S.text.length, label: t.statDigital, href: '#/sources/src-text' },
      { n: Object.keys(C).length, label: t.statChannels, href: '#/sources/src-visual' },
      { icon: I.eye, label: t.statField, href: '#/sources/src-field' }
    ];

    root.innerHTML = `
      <svg class="src-defs" aria-hidden="true" focusable="false"><defs><pattern id="srcStar" width="84" height="84" patternUnits="userSpaceOnUse">
        <g fill="none" stroke="currentColor" stroke-width="1"><rect x="28" y="28" width="28" height="28"/><rect x="28" y="28" width="28" height="28" transform="rotate(45 42 42)"/>
        <circle cx="42" cy="42" r="6"/><path d="M0 42h14M70 42h14M42 0v14M42 70v14"/></g></pattern></defs></svg>

      <section class="src-hero" id="src-top" aria-labelledby="srcTitle">
        <svg class="src-hero__pattern" aria-hidden="true"><rect width="100%" height="100%" fill="url(#srcStar)"/></svg>
        <div class="container src-hero__grid">
          <div class="src-hero__copy">
            <p class="eyebrow rise" style="--d:.05s">${esc(t.eyebrow)}</p>
            <h1 class="src-hero__title rise" id="srcTitle" style="--d:.12s">${esc(t.title)}</h1>
            <div class="frieze frieze--start rise" style="--d:.2s" aria-hidden="true"><i></i><b></b><i></i></div>
            <p class="src-hero__tagline rise" style="--d:.26s">${esc(t.tagline)}</p>
            <div class="src-intro rise" style="--d:.34s">
              <span class="src-intro__icon">${svg(I.search)}</span>
              <p>${esc(t.intro)}</p>
            </div>
          </div>
          <div class="src-hero__art rise" style="--d:.2s">${shelfArt()}</div>
        </div>
        <div class="container">
          <ul class="src-stats rise" style="--d:.45s">
            ${stats.map(s => `<li><a class="src-stat" href="${s.href}">
              <span class="src-stat__n">${s.icon ? svg(s.icon) : num(s.n)}</span><span class="src-stat__l">${esc(s.label)}</span></a></li>`).join('')}
          </ul>
        </div>
      </section>

      <section class="src-text" id="src-text" aria-labelledby="srcTextTitle">
        <div class="container">
          <header class="section-head section-head--center reveal">
            <span class="src-head__icon">${svg(I.book)}</span>
            <h2 class="section-title" id="srcTextTitle">${esc(t.textTitle)}</h2>
            <div class="frieze" aria-hidden="true"><i></i><b></b><i></i></div>
            <p class="section-text">${esc(t.textSub)}</p>
          </header>
          <ol class="src-grid">
            ${S.text.map((s, i) => `<li class="reveal" style="--d:${((i % 3) * .07).toFixed(2)}s">
              <article class="src-card">
                <span class="src-card__n" aria-hidden="true">${num(i + 1)}</span>
                <header class="src-card__head">
                  <span class="src-card__icon">${svg(I[s.icon])}</span>
                  <h3 class="src-card__title">${named(s.museum, 'src-card__name')}</h3>
                </header>
                <div class="src-block">
                  <p class="src-label">${svg(I.globe)}<span>${esc(t.labelText)}</span></p>
                  ${extLink(s.url, 'src-org', named(s.org, 'src-org__name'))}
                  <p class="src-url" dir="ltr">${esc(s.url)}</p>
                </div>
                <div class="src-block">
                  <p class="src-label">${svg(I.video)}<span>${esc(t.labelVisual)}</span></p>
                  ${isAr || s.note ? `<p class="src-visual">${esc(isAr ? s.visual : s.note[lang()] || s.note.en)}</p>`
                    : `<p class="src-visual">${esc(t.visualLead)}</p>
                       <ul class="src-chips">${s.channels.map(k => `<li>${named(C[k], 'src-chip__name')}</li>`).join('')}</ul>`}
                </div>
                ${extLink(s.url, 'btn btn--primary src-btn', `<span>${esc(t.btnSource)}</span>${svg(I.ext, 'btn__icon')}`)}
              </article></li>`).join('')}
            <li class="src-grid__wide reveal" id="src-field">
              <article class="src-field">
                <span class="src-field__icon">${svg(I.eye)}</span>
                <div class="src-field__body">
                  <h3 class="src-field__title">${esc(t.fieldTitle)}</h3>
                  <p class="src-field__text"><strong>${esc(t.fieldLabel)}:</strong> ${esc(t.fieldText)}</p>
                </div>
                <span class="src-field__tag">${esc(t.fieldTag)}</span>
              </article>
            </li>
          </ol>
        </div>
      </section>

      <section class="src-vis" id="src-visual" aria-labelledby="srcVisualTitle">
        <svg class="src-vis__pattern" aria-hidden="true"><rect width="100%" height="100%" fill="url(#srcStar)"/></svg>
        <div class="container">
          <header class="section-head section-head--center reveal">
            <span class="src-head__icon src-head__icon--dark">${svg(I.play)}</span>
            <h2 class="section-title" id="srcVisualTitle">${esc(t.visualTitle)}</h2>
            <div class="frieze" aria-hidden="true"><i></i><b></b><i></i></div>
            <p class="section-text">${esc(t.visualSub)}</p>
          </header>
          <ol class="src-grid src-grid--vis">
            ${S.visual.map((v, i) => `<li class="reveal" style="--d:${((i % 3) * .07).toFixed(2)}s">
              <article class="vid-card">
                <header class="vid-card__head">
                  <span class="vid-card__icon">${svg(I.play)}</span>
                  <h3 class="vid-card__title">${named(v.museum, 'vid-card__name')}</h3>
                </header>
                ${v.filmed ? `<div class="vid-ch vid-ch--team"><p class="vid-ch__kind">${svg(I.video)}<span>${esc(v.filmed.title[lang()] || v.filmed.title.en)}</span></p><p class="vid-ch__name">${esc(v.filmed[lang()] || v.filmed.en)}</p></div>` : ''}
                ${v.note ? `<div class="vid-ch"><p class="vid-ch__name">${esc(v.note[lang()] || v.note.en)}</p></div>` : v.channels.map(k => `<div class="vid-ch">
                  <p class="vid-ch__kind">${svg(I.play)}<span>${v.filmed ? esc(App.t('cardVideo')) + ' — ' : ''}${esc(t.channelKind)}</span></p>
                  <p class="vid-ch__name">${named(C[k], 'vid-ch__title')}</p>
                  <p class="vid-ch__link"><span>${esc(t.linkLabel)}:</span> ${extLink(C[k].url, 'vid-ch__url', `<bdi dir="ltr">${esc(C[k].url)}</bdi>`)}</p>
                  ${extLink(C[k].url, 'btn btn--primary vid-ch__btn', `<span>${esc(t.btnChannel)}</span>${svg(I.ext, 'btn__icon')}`)}
                </div>`).join('')}
              </article></li>`).join('')}
          </ol>
        </div>
      </section>`;
  }

  App.onRoute((view, changed) => { if (view === 'sources' && (changed || !root.firstChild)) render(); });
  App.onLang(() => { if (App.view() === 'sources') render(); else root.innerHTML = ''; });
})(window.App);
