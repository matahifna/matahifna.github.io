/* «قصة المبادرة» view (#/story), built from data/story.js in the visitor's language.
   To add photos or edit words, change data/story.js only. */
(function (App) {
  'use strict';
  const D = window.STORY;
  const root = document.getElementById('storyRoot');
  if (!D || !root) return;

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pick = o => (o && (o[App.lang()] || o.ar)) || '';
  const ui = () => pick(D.ui);
  const rich = s => esc(s)
    .replace(/&lt;&lt;([\s\S]*?)&gt;&gt;/g, '<span class="st-pull">$1</span>')
    .replace(/\[\[([\s\S]*?)\]\]/g, '<em class="st-hl">$1</em>');
  const svg = (d, cls) => `<svg${cls ? ` class="${cls}"` : ''} viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const I = {
    down: '<path d="M12 5v14M6 13l6 6 6-6"/>',
    zoom: '<path d="M14.5 4.5H19.5V9.5M9.5 19.5H4.5V14.5M19 5l-5.5 5.5M5 19l5.5-5.5"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    fwd: '<path d="m9 5 7 7-7 7"/>', back: '<path d="m15 5-7 7 7 7"/>'
  };
  // one small line drawing per value: scales, joined hands (two linked rings), a summit, a compass
  const VALUE_ICONS = [
    '<path d="M12 4v15.5M8 19.5h8M5 7.5h14M5 7.5 2.8 13a2.3 2.3 0 0 0 4.4 0zM19 7.5 16.8 13a2.3 2.3 0 0 0 4.4 0z"/>',
    '<circle cx="9" cy="12" r="5"/><circle cx="15" cy="12" r="5"/>',
    '<path d="M3 19 9.5 7.5l3.7 6.3 2-3L21 19zM9.5 7.5V3.5l3.5 1.3-3.5 1.3"/>',
    '<circle cx="12" cy="5" r="1.8"/><path d="M11.2 6.7 6.5 19.5M12.8 6.700l4.7 12.800M7.8 15.200a8.5 8.5 0 0 0 8.4 0"/>'
  ];
  const frieze = '<div class="frieze" aria-hidden="true"><i></i><b></b><i></i></div>';
  // nested gateway arches, the shape of the initiative's own logo
  const arch = (x, y, w) => `<path d="M${x} 600V${y + w * .62}C${x} ${y + w * .28} ${x + w * .26} ${y + w * .12} ${x + w / 2} ${y}C${x + w * .74} ${y + w * .12} ${x + w} ${y + w * .28} ${x + w} ${y + w * .62}V600"/>`;
  const gateway = `<svg class="st-hero__arch" viewBox="0 0 900 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <g fill="none" stroke="currentColor" stroke-width="1.5">${arch(110, 26, 680)}${arch(136, 58, 628)}${arch(150, 74, 600)}</g></svg>`;
  const pattern = `<svg class="st-defs" aria-hidden="true" focusable="false"><defs><pattern id="stStar" width="84" height="84" patternUnits="userSpaceOnUse">
      <g fill="none" stroke="currentColor" stroke-width="1"><rect x="28" y="28" width="28" height="28"/><rect x="28" y="28" width="28" height="28" transform="rotate(45 42 42)"/>
      <circle cx="42" cy="42" r="6"/><path d="M0 42h14M70 42h14M42 0v14M42 70v14"/></g></pattern></defs></svg>`;
  const fill = cls => `<svg class="${cls}" aria-hidden="true"><rect width="100%" height="100%" fill="url(#stStar)"/></svg>`;

  /* ---------------- photos ---------------- */
  const allPhotos = () => D.chapters.flatMap(c => c.photos || []);
  function photosHtml(c, u) {
    const list = c.photos || [];
    if (!list.length) return '';
    const all = allPhotos();
    const tall = list.length === 1 && list[0].h > list[0].w;
    return `<div class="st-photos st-photos--${Math.min(list.length, 4)}${tall ? ' is-tall' : ''}">${list.map((p, i) => `
      <figure class="st-photo${p.score ? ' st-photo--screen' : ''} reveal" style="--d:${(i * .1).toFixed(1)}s">
        <button type="button" class="st-photo__btn" data-photo="${all.indexOf(p)}" aria-label="${esc(u.zoom + (pick(p.alt) ? ': ' + pick(p.alt) : ''))}">
          <img src="${esc(p.src)}" width="${+p.w}" height="${+p.h}" loading="lazy" decoding="async" alt="${esc(pick(p.alt))}">
          <span class="st-photo__zoom">${svg(I.zoom)}</span>
          ${p.score ? `<span class="st-medal"><b>${esc(App.num(p.score))}${App.lang() === 'ar' ? '٪' : '%'}</b><small>${esc(u.acc)}</small></span>` : ''}
        </button>
        ${pick(p.cap) ? `<figcaption>${esc(pick(p.cap))}</figcaption>` : ''}
      </figure>`).join('')}</div>`;
  }

  /* ---------------- page ---------------- */
  function chapterHtml(c, i, u) {
    const photos = photosHtml(c, u);
    const vals = c.values ? `<ul class="st-values">${pick(c.values).map((v, k) => `<li class="reveal" style="--d:${(k * .08).toFixed(2)}s">${svg(VALUE_ICONS[k] || '')}<span>${esc(v)}</span></li>`).join('')}</ul>` : '';
    return `<li class="st-ch st-ch--${c.id}${photos ? ' has-photos' : ''}${c.closing ? ' is-closing' : ''}" id="st-${c.id}">
      <span class="st-ch__node" aria-hidden="true"><b>${App.num(i + 1)}</b></span>
      <div class="st-ch__body">
        <div class="st-ch__words reveal">
          <h3 class="st-ch__label">${esc(pick(c.label))}</h3>
          <p class="st-ch__text">${rich(pick(c.text))}</p>
          ${vals}
        </div>
        ${photos}
      </div>
    </li>`;
  }
  function render() {
    const u = ui();
    root.innerHTML = `${pattern}
      <section class="st-hero" aria-labelledby="stTitle">
        ${fill('st-hero__pattern')}${gateway}
        <div class="container st-hero__inner">
          <p class="st-hero__eyebrow rise" style="--d:.05s">${esc(u.eyebrow)}</p>
          <p class="st-hero__motto rise" style="--d:.16s">${esc(u.motto)}</p>
          <div class="rise" style="--d:.28s">${frieze}</div>
          <h1 class="st-hero__title rise" id="stTitle" style="--d:.36s">${esc(u.title)}</h1>
          <a class="btn btn--ghost btn--lg rise" style="--d:.5s" href="#/story/st-begin"><span>${esc(u.start)}</span>${svg(I.down, 'btn__icon')}</a>
        </div>
      </section>
      <section class="st-story" id="st-begin" aria-labelledby="stTitle">
        <div class="container">
          <ol class="st-path"><li class="st-thread" aria-hidden="true" role="presentation"><i></i></li>${D.chapters.map((c, i) => chapterHtml(c, i, u)).join('')}</ol>
        </div>
      </section>
      <section class="st-end">
        ${fill('st-end__pattern')}
        <div class="container reveal">
          ${frieze}
          <p class="st-end__text">${esc(u.end)}</p>
          <p class="st-end__brand">${esc(App.t('brand'))}</p>
        </div>
      </section>`;
    progress();
  }

  /* the gold thread fills as the visitor reads */
  let queued = false;
  function progress() {
    queued = false;
    const path = root.querySelector('.st-path');
    if (!path || App.view() !== 'story') return;
    const mid = window.innerHeight * .62, r = path.getBoundingClientRect();
    path.style.setProperty('--read', Math.max(0, Math.min(1, (mid - r.top) / r.height)).toFixed(4));
    path.querySelectorAll('.st-ch__node').forEach(n => n.classList.toggle('is-read', n.getBoundingClientRect().top < mid));
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(progress); } };
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);

  /* ---------------- enlarged photo ---------------- */
  let box = null, at = 0, from = null;
  function showPhoto(i) {
    const all = allPhotos(), u = ui(); if (!all.length) return;
    at = (i + all.length) % all.length;
    const p = all[at];
    box.innerHTML = `<figure class="st-box__fig"><img src="${esc(p.src)}" width="${+p.w}" height="${+p.h}" alt="${esc(pick(p.alt))}">
        <figcaption>${pick(p.cap) ? `<span>${esc(pick(p.cap))}</span>` : ''}${all.length > 1 ? `<small>${esc(u.of.replace('{n}', App.num(at + 1)).replace('{t}', App.num(all.length)))}</small>` : ''}</figcaption></figure>
      <button type="button" class="st-box__btn st-box__close" data-box="close" aria-label="${esc(u.close)}">${svg(I.close)}</button>
      ${all.length > 1 ? `<button type="button" class="st-box__btn st-box__prev" data-box="prev" aria-label="${esc(u.prev)}">${svg(App.dir() === 'rtl' ? I.fwd : I.back)}</button>
      <button type="button" class="st-box__btn st-box__next" data-box="next" aria-label="${esc(u.next)}">${svg(App.dir() === 'rtl' ? I.back : I.fwd)}</button>` : ''}`;
  }
  function openBox(i, el) {
    if (!box) {
      box = document.createElement('dialog'); box.className = 'st-box';
      document.body.appendChild(box);
      box.addEventListener('click', e => {
        const b = e.target.closest('[data-box]');
        if (b && b.dataset.box !== 'close') { step(b.dataset.box === 'next' ? 1 : -1); const n = box.querySelector(`[data-box="${b.dataset.box}"]`); if (n) n.focus(); }
        else if (b || !e.target.closest('img, figcaption')) box.close();
      });
      box.addEventListener('keydown', e => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault(); step((e.key === 'ArrowRight') === (App.dir() !== 'rtl') ? 1 : -1);
      });
      let x0 = null;
      box.addEventListener('touchstart', e => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
      box.addEventListener('touchend', e => {
        if (x0 === null) return;
        const dx = e.changedTouches[0].clientX - x0; x0 = null;
        if (Math.abs(dx) > 50) step((dx < 0) === (App.dir() !== 'rtl') ? 1 : -1);
      });
      box.addEventListener('close', () => { document.body.classList.remove('modal-open'); if (from && from.isConnected) from.focus({ preventScroll: true }); });
    }
    from = el; showPhoto(i); document.body.classList.add('modal-open'); box.showModal();
  }
  function step(d) { if (allPhotos().length > 1) showPhoto(at + d); }
  root.addEventListener('click', e => { const b = e.target.closest('[data-photo]'); if (b) openBox(+b.dataset.photo, b); });

  App.onLang(() => { if (box && box.open) box.close(); render(); });
  App.onRoute(view => { if (view === 'story') queue(); else if (box && box.open) box.close(); });
})(window.App);
