/* «الشكر والتقدير» view.
   The view is built from data/thanks.js when the visitor opens #/thanks and emptied when they leave,
   so the students' names exist in the page only while this section is shown (names rule). */
(function (App) {
  'use strict';
  const T = window.THANKS;
  const root = document.getElementById('thanksRoot');
  if (!T || !root) return;

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pick = o => o[App.lang()] || o.ar;
  const txt = () => T.text[App.lang()] || T.text.ar;
  const named = (n, honor) => pick(honor || T.honor).replace('{n}', pick(n));
  const wael = () => named(T.wael, T.honorDr);

  // [[phrase]] → highlight, {sup}/{wael}/{waelN} → names, {school}/{comp} → organisations (all escaped first)
  function rich(s) {
    const names = { sup: named(T.supervisor), wael: wael(), waelN: pick(T.wael) };
    const orgs = { school: App.t('schoolName'), comp: App.t('compName') };
    return esc(s)
      .replace(/\[\[(.+?)\]\]/g, '<em class="hl">$1</em>')
      .replace(/\{(\w+)\}/g, (m, k) => names[k] ? `<strong class="nm">${esc(names[k])}</strong>`
        : orgs[k] ? `<strong class="org">${esc(orgs[k])}</strong>` : m);
  }

  // closing phrase on two lines, broken after its comma/colon ("…of this journey, / thank you.")
  function closing(s) {
    const m = /^(.*?[،,:：])\s*(.+)$/.exec(s);
    const gap = /：$/.test(m && m[1]) ? '' : ' '; // no space after full-width Chinese punctuation
    return m ? `<span>${esc(m[1])}${gap}</span><span>${esc(m[2])}</span>` : esc(s);
  }

  const svg = (d, cls) => `<svg${cls ? ` class="${cls}"` : ''} viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const I = {
    quill: '<path d="M19.5 4.5c-6.2.6-10.6 4.6-12.4 10.9L6 19.5l4-1.2c6.2-1.9 10-6.4 9.5-13.8z"/><path d="M6 19.5 13 12.5M10.5 14.2l3.6.3"/>',
    compass: '<circle cx="12" cy="12" r="8.6"/><path d="m15.6 8.4-2.1 5.1-5.1 2.1 2.1-5.1z"/><path d="M12 2.2v1.6M12 20.2v1.6M2.2 12h1.6M20.2 12h1.6"/>',
    star: '<rect x="6.3" y="6.3" width="11.4" height="11.4" rx="1"/><rect x="6.3" y="6.3" width="11.4" height="11.4" rx="1" transform="rotate(45 12 12)"/><path d="m9.7 12.1 1.6 1.6 3.1-3.3"/>',
    school: '<path d="M2.5 9.5 12 5l9.5 4.5L12 14z"/><path d="M6.5 11.5V16c3.5 2.4 7.5 2.4 11 0v-4.5M21.5 9.5V15"/>',
    medal: '<circle cx="12" cy="9" r="5.4"/><path d="m8.7 13.4-1.2 7.1 4.5-2.5 4.5 2.5-1.2-7.1"/><path d="m12 6.4.8 1.6 1.7.25-1.25 1.2.3 1.75L12 10.4l-1.55.8.3-1.75L9.5 8.25l1.7-.25z"/>',
    support: '<path d="M12 11.6S8.6 9.5 8.6 7a2 2 0 0 1 3.4-1.4A2 2 0 0 1 15.4 7c0 2.5-3.4 4.6-3.4 4.6z"/><path d="M3 14.2h3.2l3.6 1.5h3.4a1.5 1.5 0 0 1 0 3H9.6"/><path d="m13.4 17.6 4.7-2.3a1.6 1.6 0 0 1 1.9 2.5l-4.6 3.7H7.6L3 19.6"/>',
    star8: '<path d="M12 2.5 14.1 6l4-.9-.9 4 3.3 2.9-3.3 2.9.9 4-4-.9L12 21.5 9.9 18l-4 .9.9-4L3.5 12l3.3-2.9-.9-4 4 .9z"/><circle cx="12" cy="12" r="3"/>'
  };
  const frieze = (cls = '') => `<div class="frieze ${cls}" aria-hidden="true"><i></i><b></b><i></i></div>`;
  const pattern = `<svg class="th-defs" aria-hidden="true" focusable="false"><defs><pattern id="thStar" width="84" height="84" patternUnits="userSpaceOnUse">
      <g fill="none" stroke="currentColor" stroke-width="1"><rect x="28" y="28" width="28" height="28"/><rect x="28" y="28" width="28" height="28" transform="rotate(45 42 42)"/>
      <circle cx="42" cy="42" r="6"/><path d="M0 42h14M70 42h14M42 0v14M42 70v14"/></g></pattern></defs></svg>`;
  const patternFill = cls => `<svg class="${cls}" aria-hidden="true"><rect width="100%" height="100%" fill="url(#thStar)"/></svg>`;

  function render() {
    const t = txt();
    const letter = t.letter.slice(0, -1);
    const last = t.letter[t.letter.length - 1];

    root.innerHTML = `${pattern}
      <section class="th-hero" id="th-top" aria-labelledby="thTitle">
        ${patternFill('th-hero__pattern')}
        <div class="container th-hero__inner">
          <figure class="th-seal rise" style="--d:.05s">
            <img src="assets/brand/logo-full.jpg" width="560" height="720" alt="${esc(App.t('logoAlt'))}">
          </figure>
          <p class="th-hero__brand rise" style="--d:.15s">${esc(App.t('brand'))}</p>
          <h1 class="th-hero__title rise" id="thTitle" style="--d:.22s">${esc(t.title)}</h1>
          <div class="rise" style="--d:.3s">${frieze()}</div>
          <p class="th-hero__sub rise" style="--d:.38s">${esc(t.sub)}</p>
        </div>
      </section>

      <section class="th-letter" id="th-letter" aria-labelledby="thLetterTitle">
        <div class="container">
          <article class="letter reveal">
            <span class="letter__corner" aria-hidden="true">${svg(I.star8)}</span><span class="letter__corner" aria-hidden="true">${svg(I.star8)}</span>
            <span class="letter__corner" aria-hidden="true">${svg(I.star8)}</span><span class="letter__corner" aria-hidden="true">${svg(I.star8)}</span>
            <span class="letter__seal" aria-hidden="true">${svg(I.quill)}</span>
            <h2 class="letter__title" id="thLetterTitle">${esc(t.letterEyebrow)}</h2>
            ${frieze()}
            <div class="letter__body">
              ${letter.map((p, i) => `<p class="reveal" style="--d:${(i * .06).toFixed(2)}s">${rich(p)}</p>`).join('')}
            </div>
            <div class="letter__sign reveal">
              ${frieze()}
              <p>${rich(last)}</p>
            </div>
          </article>
        </div>
      </section>

      <section class="th-sup" id="th-supervisor" aria-labelledby="thSupName">
        <div class="container">
          <article class="sup-card reveal">
            ${patternFill('sup-card__pattern')}
            <div class="sup-card__medal" aria-hidden="true">${svg(I.compass)}</div>
            <div class="sup-card__body">
              <p class="sup-card__tag">${svg(I.star8)}<span>${esc(t.supTag)}</span></p>
              <p class="sup-card__role">${esc(t.supRole)}</p>
              <h2 class="sup-card__name" id="thSupName">${esc(named(T.supervisor))}</h2>
              ${frieze('frieze--start')}
              <p class="sup-card__text">${esc(t.supText)}</p>
            </div>
          </article>
        </div>
      </section>

      <section class="th-team" id="th-team" aria-labelledby="thTeamTitle">
        <div class="container">
          <header class="section-head section-head--center reveal">
            <p class="eyebrow">${esc(t.teamEyebrow)}</p>
            <h2 class="section-title" id="thTeamTitle">${esc(t.teamTitle)}</h2>
            ${frieze()}
            <p class="section-text">${esc(t.teamText)}</p>
          </header>
          <ul class="team-grid">
            ${T.team.map((n, i) => `<li class="reveal" style="--d:${((i % 3) * .08).toFixed(2)}s">
              <article class="member">
                <span class="member__badge">${svg(I.star)}</span>
                <h3 class="member__name">${esc(pick(n))}</h3>
                <p class="member__role">${esc(t.member)}</p>
                <span class="member__orn" aria-hidden="true"><i></i><b></b><i></i></span>
              </article></li>`).join('')}
          </ul>
        </div>
      </section>

      <section class="th-support" id="th-support" aria-labelledby="thSupportTitle">
        <div class="container">
          <header class="section-head section-head--center reveal">
            <p class="eyebrow">${esc(t.supportEyebrow)}</p>
            <h2 class="section-title" id="thSupportTitle">${esc(t.supportTitle)}</h2>
            ${frieze()}
          </header>
          <ul class="support-grid">
            <li class="reveal"><article class="patron patron--school">
              <span class="patron__icon">${svg(I.school)}</span>
              <p class="patron__kind">${esc(t.schoolKind)}</p>
              <h3 class="patron__name">${esc(t.schoolName.replace('{school}', App.t('schoolName')))}</h3>
              <p class="patron__text">${esc(t.schoolText)}</p>
            </article></li>
            <li class="reveal" style="--d:.08s"><article class="patron patron--comp">
              ${patternFill('patron__pattern')}
              <span class="patron__icon">${svg(I.medal)}</span>
              <p class="patron__kind">${esc(t.compKind)}</p>
              <h3 class="patron__name">${esc(App.t('compName'))}</h3>
              <p class="patron__text">${esc(t.compText)}</p>
            </article></li>
            <li class="reveal" style="--d:.16s"><article class="patron patron--person">
              <span class="patron__icon">${svg(I.support)}</span>
              <p class="patron__kind">${esc(t.waelKind)}</p>
              <h3 class="patron__name">${esc(wael())}</h3>
              <p class="patron__text">${esc(t.waelText)}</p>
            </article></li>
          </ul>
        </div>
      </section>

      <section class="th-close" id="th-close" aria-labelledby="thCloseText">
        ${patternFill('th-close__pattern')}
        <div class="container">
          <div class="th-close__inner reveal">
            <span class="th-close__star" aria-hidden="true">${svg(I.star8)}</span>
            <div class="th-close__rules" aria-hidden="true"><i></i><b></b><i></i></div>
            <p class="th-close__text" id="thCloseText">${closing(last)}</p>
            <p class="th-close__brand">${esc(App.t('brand'))} — ${esc(App.t('compName'))}</p>
          </div>
        </div>
      </section>`;
  }

  const clear = () => { if (root.firstChild) root.innerHTML = ''; };
  App.onRoute((view, changed) => {
    if (view === 'thanks') { if (changed || !root.firstChild) render(); }
    else clear();
  });
  App.onLang(() => { if (App.view() === 'thanks') render(); });
})(window.App);
