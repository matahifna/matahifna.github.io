/* «تحدي القراءة» — the reading challenge (#/quiz), in the six site languages.
   The page follows the site language (words in i18n/challenge.js), and so does the text to read: the contestant
   reads the stage text in the language they chose (data/challenge.js holds each text in six languages), and the
   recording is scored in that language. Changing the language stops a recording in progress.
   Two modes, chosen by challenge/config.js:
   • CONNECTED (supabaseUrl set): the recording is sent to the server function with its language; the server
     transcribes it (Whisper), scores it with the same engine (js/challenge-score.js), saves the best result,
     awards badges once and feeds the shared leaderboard. The browser never decides a score.
   • PRACTICE (default until the server is set up): the browser's own speech recognition (Chrome, Edge, Safari)
     transcribes the reading on this device; progress stays on this device and never reaches the leaderboard.
   The final videos are made on the contestant's device: the stage's silent clip + their best recording. */
(function (App) {
  'use strict';
  const C = window.CHALLENGE, RS = window.ReadingScore;
  const root = document.getElementById('challengeRoot');
  if (!C || !RS || !root) return;
  const CFG = Object.assign({ passScore: 60, minCoverage: 0.85, functionName: 'reading-challenge', leaderboardRefreshSeconds: 20 }, window.CHALLENGE_CONFIG || {});
  const ONLINE = !!(CFG.supabaseUrl && CFG.supabaseAnonKey);
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const STAGES = C.stages, BADGES = C.badges, TOTAL = STAGES.length;
  const reduce = !!App.reduceMotion;

  /* ======================= language ======================= */
  const L = () => (RS.LANGS || ['ar']).includes(App.lang()) ? App.lang() : 'ar';
  const DICT = () => window.CHALLENGE_I18N || {};
  const has = k => DICT().ar && DICT().ar[k] !== undefined;
  function T(key, vars) {
    let s = (DICT()[L()] || {})[key];
    if (s === undefined) s = (DICT().ar || {})[key];
    if (s === undefined) return key;
    if (vars) Object.keys(vars).forEach(k => { s = s.split('{' + k + '}').join(vars[k]); });
    return s;
  }
  const ord = n => L() === 'ar' ? ((DICT().ar && DICT().ar.ord[n]) || String(n)) : String(n);
  const loc = o => (o && typeof o === 'object' ? (o[L()] || o.en || o.ar) : o) || '';
  const museumOf = id => (window.MUSEUMS || []).find(m => m.id === id);
  const stageTitle = s => { const m = museumOf(s.museum); return m ? loc(m.name) : s.title; };
  const stageText = (s, lang) => { lang = lang || L(); return lang === 'ar' ? s.text : ((s.t && s.t[lang]) || s.text); };
  const champion = () => loc(C.champion);
  const badgeName = b => loc(b.name);
  const badgeNeed = b => T('need', { o: ord(b.n), m: stageTitle(STAGES[b.n - 1]) });
  const brand = () => App.t('brand');
  const langName = code => ((App.LANGS || []).find(x => x.code === code) || {}).name || code;
  const dir = () => (App.dir ? App.dir() : 'rtl');
  const LOCALE = { ar: 'ar-SA', en: 'en-GB', fr: 'fr-FR', es: 'es-ES', ur: 'ur-PK', zh: 'zh-CN' };
  const SR_LANG = { ar: 'ar-SA', en: 'en-US', fr: 'fr-FR', es: 'es-ES', ur: 'ur-PK', zh: 'zh-CN' };
  const fontDisplay = l => l === 'ur' ? '"Noto Nastaliq Urdu", serif' : l === 'zh' ? '"Noto Serif SC", "Songti SC", serif' : '"Amiri", Georgia, serif';
  const fontBody = l => l === 'ur' ? '"Noto Nastaliq Urdu", serif' : l === 'zh' ? '"Noto Sans SC", "Microsoft YaHei", sans-serif' : '"IBM Plex Sans Arabic", "Segoe UI", Tahoma, sans-serif';
  const levelOf = res => res.levelKey ? RS.msg(res.levelKey, L()) : res.level;
  const notesOf = res => res.noteKeys ? res.noteKeys.map(k => RS.msg(k, L())) : (res.notes || []);

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const svg = (p, cls) => `<svg viewBox="0 0 24 24" aria-hidden="true"${cls ? ` class="${cls}"` : ''}>${p}</svg>`;
  const I = {
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/>',
    stop: '<rect x="6.5" y="6.5" width="11" height="11" rx="2.5"/>',
    redo: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3M4.5 4.5v4.2h4.2"/>',
    send: '<path d="M4 12h15M13 6l6 6-6 6"/>',
    back: '<path d="M9 6l6 6-6 6"/>',
    trophy: '<path d="M7 4h10v4a5 5 0 0 1-10 0z"/><path d="M7 6H4v1.5A3.5 3.5 0 0 0 7.5 11M17 6h3v1.5a3.5 3.5 0 0 1-3.5 3.5M12 13v4M8.5 20h7M9.5 17h5"/>',
    medal: '<circle cx="12" cy="14.5" r="5.5"/><path d="M8.5 9.8 6 3h4l2 4 2-4h4l-2.5 6.8"/><path d="m12 12 .9 1.8 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.2 10.5V8a3.8 3.8 0 0 1 7.6 0v2.5"/>',
    check: '<circle cx="12" cy="12" r="8.5"/><path d="m8.3 12.2 2.6 2.6 4.9-5.3"/>',
    play: '<path d="M8 5.5v13l10-6.5z"/>',
    film: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3 9h18M3 15h18M8 5v4M16 5v4M8 15v4M16 15v4"/>',
    down: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    share: '<circle cx="6" cy="12" r="2.5"/><circle cx="17.5" cy="6" r="2.5"/><circle cx="17.5" cy="18" r="2.5"/><path d="m8.2 10.8 7-3.6M8.2 13.2l7 3.6"/>',
    cert: '<rect x="3.5" y="4" width="17" height="12.5" rx="2"/><path d="M7 8h10M7 11.5h6"/><circle cx="16.5" cy="16.5" r="2.8"/><path d="m15 18.8-.8 3.2 2.3-1.2 2.3 1.2-.8-3.2"/>',
    print: '<path d="M7 9V4h10v5M7 17H5a1.5 1.5 0 0 1-1.5-1.5v-5A1.5 1.5 0 0 1 5 9h14a1.5 1.5 0 0 1 1.5 1.5v5A1.5 1.5 0 0 1 19 17h-2"/><rect x="7" y="14" width="10" height="6" rx="1"/>',
    key: '<circle cx="8" cy="12" r="4"/><path d="M12 12h9M18 12v3M21 12v2"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    spark: '<path d="M12 3.5 13.8 9l5.7 1.8-5.7 1.9L12 18.2l-1.8-5.5-5.7-1.9L10.2 9z"/>',
    globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.5 3.5 5.3 3.5 8.5s-1.1 6-3.5 8.5c-2.4-2.5-3.5-5.3-3.5-8.5s1.1-6 3.5-8.5z"/>'
  };
  const fmtClock = s => { s = Math.max(0, Math.floor(s)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
  const fmtDur = sec => {
    if (sec == null) return '—';
    sec = Math.max(0, Math.round(sec)); const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60;
    return h ? T('dur_h', { h, m }) : m ? T('dur_m', { m, s }) : T('dur_s', { s });
  };
  const fmtDate = iso => { try { return new Intl.DateTimeFormat(`${LOCALE[L()]}-u-nu-latn-ca-gregory`, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso)); } catch (e) { return ''; } };

  /* ======================= tiny IndexedDB store for recordings ======================= */
  const IDB = (() => {
    let dbp = null;
    const open = () => dbp || (dbp = new Promise((res, rej) => {
      const r = indexedDB.open('reading-challenge', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('blobs');
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    }));
    const tx = (mode, fn) => open().then(db => new Promise((res, rej) => {
      const t = db.transaction('blobs', mode), s = t.objectStore('blobs'), q = fn(s);
      t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error);
    }));
    return {
      put: (k, v) => tx('readwrite', s => s.put(v, k)).catch(() => null),
      get: k => tx('readonly', s => s.get(k)).catch(() => null),
      del: k => tx('readwrite', s => s.delete(k)).catch(() => null)
    };
  })();

  /* ======================= name check (the server repeats it) ======================= */
  const BAD = ['كلب', 'حمار', 'حيوان', 'غبي', 'تافه', 'زق', 'خرا', 'منيوك', 'شرموط', 'قحب', 'عاهر', 'لعن', 'كس', 'زب', 'طيز', 'fuck', 'shit', 'bitch', 'dick', 'porn', 'sex', 'nazi', 'admin', 'test123'];
  function checkName(raw) {
    const name = String(raw || '').replace(/\s+/g, ' ').trim();
    if (name.length < 2) return { error: T('n_short') };
    if (name.length > 30) return { error: T('n_long') };
    if (!/^[\p{L}\p{M} .'\-]+$/u.test(name)) return { error: T('n_chars') };
    const flat = RS.normWord(name.replace(/\s+/g, ''));
    if (BAD.some(b => flat.includes(RS.normWord(b)))) return { error: T('n_bad') };
    return { name };
  }

  /* ======================= stores: practice (this device) and connected (server) ======================= */
  const emptyState = () => ({ participant: null, results: {}, badges: {}, completedAt: null });

  const LocalStore = {
    key: 'rc-practice-v1',
    read() { try { return Object.assign(emptyState(), JSON.parse(localStorage.getItem(this.key) || 'null') || {}); } catch (e) { return emptyState(); } },
    write(s) { try { localStorage.setItem(this.key, JSON.stringify(s)); } catch (e) {} },
    async start(name) {
      const s = emptyState();
      s.participant = { id: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())), name, startedAt: new Date().toISOString(), mode: 'practice' };
      this.write(s); return s;
    },
    async load() { return this.read(); },
    async submit(n, rec) {
      const s = this.read(), st = STAGES[n - 1];
      const result = RS.score({ text: stageText(st, rec.lang), heard: rec.heard, confidence: rec.confidence, duration: rec.duration, lang: rec.lang, passScore: CFG.passScore, minCoverage: CFG.minCoverage });
      const r = s.results[n] || { best: null, passed: false, passedAt: null, attempts: [] };
      r.attempts.push({ total: result.total, passed: result.passed, at: new Date().toISOString(), lang: rec.lang });
      const improved = !r.best || result.total > r.best.total;
      if (improved) { r.best = result; if (rec.blob) await IDB.put('best-' + n, rec.blob); else await IDB.del('best-' + n); }
      let newBadge = null;
      if (result.passed && !r.passed) { r.passed = true; r.passedAt = new Date().toISOString(); }
      if (r.passed && !s.badges[n]) { s.badges[n] = r.passedAt || new Date().toISOString(); newBadge = n; }
      s.results[n] = r;
      if (!s.completedAt && STAGES.every(x => s.results[x.n] && s.results[x.n].passed)) s.completedAt = new Date().toISOString();
      this.write(s);
      return { result, state: s, newBadge, improved };
    },
    audio: n => IDB.get('best-' + n),
    async leaderboard() { return null; },
    async reset() { localStorage.removeItem(this.key); for (const s of STAGES) await IDB.del('best-' + s.n); }
  };

  const RemoteStore = {
    tokenKey: 'rc-token',
    get token() { try { return localStorage.getItem(this.tokenKey); } catch (e) { return null; } },
    set token(v) { try { v ? localStorage.setItem(this.tokenKey, v) : localStorage.removeItem(this.tokenKey); } catch (e) {} },
    async call(action, body) {
      const isForm = body instanceof FormData;
      if (isForm) body.append('action', action);
      let r;
      try {
        r = await fetch(`${CFG.supabaseUrl}/functions/v1/${CFG.functionName}`, {
          method: 'POST',
          headers: Object.assign(authHeaders(), isForm ? {} : { 'Content-Type': 'application/json' }),
          body: isForm ? body : JSON.stringify(Object.assign({ action }, body || {}))
        });
      } catch (x) { throw new Error(T('e_server')); }
      let j = null; try { j = await r.json(); } catch (e) {}
      if (!r.ok || !j || j.error) {
        // the server answers with an error code; show it in the visitor's language
        const e = new Error(j && j.code && has('err_' + j.code) ? T('err_' + j.code) : (j && j.error) || T('e_server'));
        e.status = r.status; throw e;
      }
      return j;
    },
    async start(name) { const j = await this.call('start', { name }); this.token = j.token; return j.state; },
    async load() { if (!this.token) return emptyState(); try { return (await this.call('state', { token: this.token })).state; } catch (e) { if (e.status === 401) { this.token = null; return emptyState(); } throw e; } },
    async resume(code) { const j = await this.call('state', { token: code }); this.token = code; return j.state; },
    async submit(n, rec) {
      await IDB.put('pending-' + n, { blob: rec.blob, lang: rec.lang });   // never lose a recording to a dropped connection
      const fd = new FormData();
      fd.append('token', this.token); fd.append('stage', String(n)); fd.append('duration', String(rec.duration)); fd.append('lang', rec.lang);
      fd.append('audio', rec.blob, 'reading.' + (rec.blob.type.includes('mp4') ? 'm4a' : rec.blob.type.includes('ogg') ? 'ogg' : 'webm'));
      const j = await this.call('attempt', fd);
      await IDB.del('pending-' + n);
      if (j.improved) await IDB.put('best-' + n, rec.blob);
      return j;
    },
    async audio(n) {
      const cached = await IDB.get('best-' + n);
      if (cached) return cached;
      const j = await this.call('audio-url', { token: this.token, stage: n });
      const b = await (await fetch(j.url)).blob();
      await IDB.put('best-' + n, b); return b;
    },
    async leaderboard() {
      const r = await fetch(`${CFG.supabaseUrl}/rest/v1/rpc/leaderboard_top5`, {
        method: 'POST', headers: Object.assign(authHeaders(), { 'Content-Type': 'application/json' }), body: '{}'
      });
      if (!r.ok) throw new Error('leaderboard');
      return r.json();
    },
    async reset() { this.token = null; for (const s of STAGES) await IDB.del('best-' + s.n); }
  };
  // legacy anon keys are JWTs (eyJ…) and go in Authorization too; new publishable keys (sb_publishable_…) only in apikey
  function authHeaders() { const k = CFG.supabaseAnonKey; return /^eyJ/.test(k) ? { apikey: k, Authorization: `Bearer ${k}` } : { apikey: k }; }
  const Store = ONLINE ? RemoteStore : LocalStore;

  /* ======================= state ======================= */
  let S = emptyState();
  const ui = { screen: 'home', stage: 1, phase: 'idle', result: null, error: '', board: undefined, videos: {} };
  const passedCount = () => STAGES.filter(s => S.results[s.n] && S.results[s.n].passed).length;
  const points = () => STAGES.reduce((a, s) => a + ((S.results[s.n] && S.results[s.n].best && S.results[s.n].passed) ? S.results[s.n].best.total : 0), 0);
  const badgeCount = () => Object.keys(S.badges || {}).length;
  const unlocked = n => n === 1 || !!(S.results[n - 1] && S.results[n - 1].passed);
  const nextStage = () => (STAGES.find(s => !(S.results[s.n] && S.results[s.n].passed)) || {}).n || null;
  function stageStatus(n) {
    const r = S.results[n];
    if (r && r.passed) return { key: 'done', label: T('st_done') };
    if (!unlocked(n)) return { key: 'locked', label: T('st_locked') };
    if (r && r.attempts && r.attempts.length) return { key: 'failed', label: T('st_failed') };
    return { key: 'current', label: T('st_current') };
  }

  /* ======================= small UI helpers ======================= */
  const modal = document.createElement('div');
  modal.className = 'rc-modal'; modal.hidden = true;
  document.body.appendChild(modal);
  let lastFocus = null;
  function openModal(html, cls) {
    lastFocus = document.activeElement;
    modal.className = 'rc-modal ' + (cls || ''); modal.dir = dir(); modal.lang = L();
    modal.innerHTML = `<div class="rc-modal__backdrop" data-act="close-modal"></div><div class="rc-modal__card" role="dialog" aria-modal="true">${html}</div>`;
    modal.hidden = false; document.body.classList.add('modal-open');
    requestAnimationFrame(() => { modal.classList.add('is-open'); const f = modal.querySelector('[autofocus]') || modal.querySelector('.rc-modal__acts button, input') || modal.querySelector('button'); if (f) f.focus(); });
  }
  function closeModal() {
    if (modal.hidden) return;
    modal.classList.remove('is-open'); document.body.classList.remove('modal-open');
    setTimeout(() => { modal.hidden = true; modal.innerHTML = ''; }, reduce ? 0 : 220);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  modal.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

  const badgeImg = (n, cls) => { const b = BADGES[n - 1]; return `<img class="${cls || ''}" src="${esc(b.img)}" alt="${esc(badgeName(b))}" width="200" height="200" loading="lazy">`; };
  const closeX = () => `<button type="button" class="rc-modal__x" data-act="close-modal" aria-label="${esc(T('close'))}">${svg(I.x)}</button>`;
  const modeNote = () => ONLINE
    ? `<p class="rc-mode rc-mode--on">${svg(I.check)}<span>${T('modeOn')}</span></p>`
    : `<p class="rc-mode">${svg(I.spark)}<span><b>${T('modeOffB')}</b> ${T('modeOff')}</span></p>`;

  /* ======================= screens ======================= */
  function heroArt() {
    return `<div class="rc-art" aria-hidden="true">
      <div class="rc-art__ring"></div>
      ${BADGES.map((b, i) => `<img class="rc-art__badge" style="--i:${i}" src="${esc(b.img)}" alt="">`).join('')}
      <svg class="rc-art__core" viewBox="0 0 200 200">
        <defs><linearGradient id="rcg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FBE7A1"/><stop offset="1" stop-color="#B9861F"/></linearGradient></defs>
        <circle cx="100" cy="100" r="78" fill="#174B37"/><circle cx="100" cy="100" r="78" fill="none" stroke="url(#rcg)" stroke-width="5"/>
        <path d="M54 118c16-8 31-6 46 4V78c-15-10-30-12-46-4z" fill="#FFFBF0" stroke="#D6A32E" stroke-width="3"/>
        <path d="M146 118c-16-8-31-6-46 4V78c15-10 30-12 46-4z" fill="#FFFBF0" stroke="#D6A32E" stroke-width="3"/>
        <g fill="none" stroke="#F3D27A" stroke-width="4" stroke-linecap="round" class="rc-art__waves"><path d="M40 92c-6 9-6 21 0 30"/><path d="M28 84c-10 14-10 32 0 46" opacity=".6"/><path d="M160 92c6 9 6 21 0 30"/><path d="M172 84c10 14 10 32 0 46" opacity=".6"/></g>
        <path d="M100 40l4 10 10 1.3-7.6 7 2 10-8.4-4.8-8.4 4.8 2-10-7.6-7 10-1.3z" fill="#FBE7A1"/>
      </svg>
    </div>`;
  }
  function boardHtml() {
    const rows = ui.board;
    let body;
    if (!ONLINE) body = `<p class="rc-board__empty">${T('boardOff')}</p>`;
    else if (rows === undefined) body = `<p class="rc-board__empty">${T('boardLoading')}</p>`;
    else if (rows === null) body = `<p class="rc-board__empty">${T('boardErr')}</p>`;
    else if (!rows.length) body = `<p class="rc-board__empty">${T('boardEmpty')}</p>`;
    else body = `<ol class="rc-board__list">${rows.map((r, i) => `
      <li class="rc-board__row rc-board__row--${i + 1}">
        <span class="rc-board__rank">${i < 3 ? svg(I.trophy) : ''}<b>${i + 1}</b></span>
        <span class="rc-board__name"><bdi>${esc(r.name)}</bdi></span>
        <span class="rc-board__pts"><b>${r.total}</b><small>/ 600</small></span>
        <span class="rc-board__meta">${svg(I.medal)}<bdi>${r.badges} / 6</bdi>${r.completed_at ? ` · ${T('boardDone')}` : ''}${r.lang ? ` · <span class="rc-board__lang" title="${esc(T('lastLang'))}">${esc(langName(r.lang))}</span>` : ''}</span>
      </li>`).join('')}</ol>`;
    return `<section class="rc-board" aria-labelledby="rcBoardT">
      <header class="rc-board__head"><span class="rc-board__icon">${svg(I.trophy)}</span><div><h2 id="rcBoardT">${T('boardTitle')}</h2>
      <p>${T('boardSub')}</p></div></header>
      ${body}</section>`;
  }

  function homeHtml() {
    const started = !!S.participant, n = nextStage();
    const digits = L() === 'ar' ? ['١', '٢', '٣', '٤'] : ['1', '2', '3', '4'];
    return `<section class="rc rc--home">
      <div class="rc-hero">
        <div class="rc-hero__text">
          <p class="rc-eyebrow">${svg(I.spark)}${T('eyebrow')}</p>
          <h1 class="rc-title">${esc(App.t('s_quiz'))}</h1>
          <p class="rc-lead">${T('lead')}</p>
          <p class="rc-langnote">${svg(I.globe)}<span>${T('langNote')}</span></p>
          <div class="rc-cta">
            ${started
              ? `<button type="button" class="btn btn--primary" data-act="stages">${svg(I.play, 'btn__icon')}<span>${S.completedAt ? T('myAch') : n ? T('cont', { o: ord(n) }) : T('stages')}</span></button>`
              : `<button type="button" class="btn btn--primary" data-act="begin">${svg(I.play, 'btn__icon')}<span>${T('start')}</span></button>`}
            <button type="button" class="btn btn--ghost" data-act="board">${svg(I.trophy, 'btn__icon')}<span>${T('board')}</span></button>
            ${badgeCount() ? `<button type="button" class="btn btn--ghost" data-act="badges">${svg(I.medal, 'btn__icon')}<span>${T('myBadgesN', { n: badgeCount(), t: TOTAL })}</span></button>` : ''}
          </div>
          ${modeNote()}
        </div>
        ${heroArt()}
      </div>
      <ol class="rc-how">
        ${['how1', 'how2', 'how3', 'how4'].map((k, i) => `<li><b>${digits[i]}</b><span>${T(k)}</span></li>`).join('')}
      </ol>
      <div id="rcBoardWrap">${boardHtml()}</div>
      ${ONLINE ? `<form class="rc-resume" data-form="resume"><label for="rcCode">${svg(I.key)}${T('resumeLabel')}</label>
        <div><input id="rcCode" name="code" dir="ltr" autocomplete="off" placeholder="${esc(T('resumePh'))}"><button class="btn btn--ghost" type="submit">${T('resumeBtn')}</button></div></form>` : ''}
      ${started ? `<p class="rc-reset"><button type="button" class="rc-link" data-act="reset">${T('resetLink')}</button></p>` : ''}
    </section>`;
  }

  function stagesHtml() {
    const p = passedCount(), n = nextStage();
    return `<section class="rc rc--stages">
      <header class="rc-top">
        <div class="rc-top__who"><span class="rc-top__avatar">${svg(I.mic)}</span><div><small>${T('contestant')}</small><b><bdi>${esc(S.participant.name)}</bdi></b></div></div>
        <div class="rc-top__score"><small>${T('points')}</small><b>${points()}</b><span>/ 600</span></div>
        <div class="rc-top__acts">
          <button type="button" class="btn btn--ghost btn--sm" data-act="badges">${svg(I.medal, 'btn__icon')}<span>${T('myBadges')} ${badgeCount()}/${TOTAL}</span></button>
          <button type="button" class="btn btn--ghost btn--sm" data-act="board">${svg(I.trophy, 'btn__icon')}<span>${T('leaders')}</span></button>
          ${ONLINE ? `<button type="button" class="btn btn--ghost btn--sm" data-act="code">${svg(I.key, 'btn__icon')}<span>${T('codeBtn')}</span></button>` : ''}
        </div>
      </header>
      <div class="rc-progress" role="progressbar" aria-valuemin="0" aria-valuemax="${TOTAL}" aria-valuenow="${p}" aria-label="${esc(T('progressAria'))}">
        <span style="width:${(p / TOTAL) * 100}%"></span><b>${T('progress', { p, t: TOTAL })}</b></div>
      ${S.completedAt ? `<div class="rc-champ-banner">${badgeImg(6)}<div><b>${esc(champion())}</b><span>${T('champBanner')}</span></div>
        <button type="button" class="btn btn--primary" data-act="final">${T('myAch')}</button></div>` : ''}
      <ol class="rc-path">
        ${STAGES.map(s => {
          const st = stageStatus(s.n), r = S.results[s.n], best = r && r.best;
          const btn = st.key === 'locked' ? `<span class="rc-stage__lock">${svg(I.lock)}${T('passFirst', { o: ord(s.n - 1) })}</span>`
            : `<button type="button" class="btn ${st.key === 'done' ? 'btn--ghost' : 'btn--primary'} btn--sm" data-act="open" data-n="${s.n}">${st.key === 'done' ? T('improve') : st.key === 'failed' ? T('retryStage') : T('startStage')}</button>`;
          return `<li class="rc-stage rc-stage--${st.key}${s.n === n ? ' is-next' : ''}">
            <span class="rc-stage__node">${st.key === 'done' ? svg(I.check) : st.key === 'locked' ? svg(I.lock) : `<b>${s.n}</b>`}</span>
            <article class="rc-stage__card">
              <img class="rc-stage__poster" src="${esc(s.poster)}" alt="" loading="lazy" width="960" height="400">
              <div class="rc-stage__body">
                <p class="rc-stage__k">${T('stageO', { o: ord(s.n) })} <span class="rc-chip rc-chip--${st.key}">${st.label}</span></p>
                <h3>${esc(stageTitle(s))}</h3>
                <p class="rc-stage__meta">${best ? T('best', { n: best.total }) : T('nWords', { n: RS.words(stageText(s)).length })}</p>
                ${btn}
              </div>
              <span class="rc-stage__badge${S.badges[s.n] ? ' is-earned' : ''}" title="${esc(badgeName(BADGES[s.n - 1]))}">${badgeImg(s.n)}</span>
            </article>
          </li>`;
        }).join('')}
      </ol>
      <p class="rc-back-home"><button type="button" class="rc-link" data-act="home">${T('backHome')}</button></p>
    </section>`;
  }

  function resultHtml(res, n) {
    const r = S.results[n], best = r && r.best;
    const parts = ['pron', 'clarity', 'adherence', 'fluency'];
    const deg = Math.round(res.total * 3.6);
    return `<section class="rc-result ${res.passed ? 'is-pass' : 'is-fail'}" aria-live="polite">
      <div class="rc-result__head">
        <div class="rc-ring" style="--deg:${deg}deg"><b>${res.total}</b><small>${T('of100')}</small></div>
        <div>
          <p class="rc-result__state">${res.passed ? `${svg(I.check)} ${T('passed')}` : T('notPassed')}</p>
          <h3>${esc(T('readingLevel', { l: levelOf(res) }))}</h3>
          <p class="rc-result__sub">${T('resSub', { c: res.stats.coverage, w: res.stats.wpm })}${best && best.total !== res.total ? ` · ${T('bestHere', { n: best.total })}` : ''}</p>
          ${!res.passed ? `<p class="rc-result__rule">${T('rule', { s: CFG.passScore })}</p>` : ''}
        </div>
      </div>
      <ul class="rc-bars">${parts.map(k => `<li><span>${T('p_' + k)}</span><b>${res.parts[k]} / ${res.max[k]}</b><i style="--w:${(res.parts[k] / res.max[k]) * 100}%"></i></li>`).join('')}</ul>
      ${res.improve.length ? `<div class="rc-words"><h4>${T('toImprove')}</h4><ul>${res.improve.map(w => `<li class="rc-word rc-word--${w.kind}" title="${esc(T('k_' + w.kind))}${w.heard ? ' — ' + esc(T('heardAs', { w: w.heard })) : ''}">${esc(w.word)}</li>`).join('')}</ul>
        <p class="rc-legend"><span class="rc-word rc-word--missed">${T('k_missed')}</span><span class="rc-word rc-word--wrong">${T('k_wrong')}</span><span class="rc-word rc-word--near">${T('k_near')}</span></p></div>` : ''}
      <ul class="rc-notes">${notesOf(res).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <p class="rc-honest">${T('honest')}</p>
      <div class="rc-result__acts">
        <button type="button" class="btn btn--ghost" data-act="retry">${svg(I.redo, 'btn__icon')}<span>${T('retry')}</span></button>
        ${r && r.passed && !dictMode() ? `<button type="button" class="btn btn--ghost" data-act="make-video" data-n="${n}">${svg(I.film, 'btn__icon')}<span>${best && best.total !== res.total ? T('filmBest') : T('filmMake')}</span></button>` : ''}
        ${r && r.passed && n < TOTAL ? `<button type="button" class="btn btn--primary" data-act="open" data-n="${n + 1}">${svg(I.send, 'btn__icon')}<span>${T('stageO', { o: ord(n + 1) })}</span></button>` : ''}
        ${r && r.passed && n === TOTAL && S.completedAt ? `<button type="button" class="btn btn--primary" data-act="final">${svg(I.trophy, 'btn__icon')}<span>${T('myAch')}</span></button>` : ''}
      </div>
      ${dictMode() ? '' : `<div class="rc-video" data-video="${n}">${videoBlock(n)}</div>`}
    </section>`;
  }

  // the language the text on screen is in: a recording waiting to be re-sent keeps the language it was read in
  const textLang = () => (ui.pending && ui.rec && ui.rec.lang) || L();

  function readHtml() {
    const s = STAGES[ui.stage - 1], ph = ui.phase, dm = dictMode(), tl = textLang();
    const noSR = !ONLINE && !SR && !dm;
    const label = ph === 'recorded' && dm ? T('ph_recordedDict') : T('ph_' + ph);
    const tDir = (App.LANGS || []).find(x => x.code === tl) || {};
    return `<section class="rc rc--read">
      <header class="rc-read__top">
        <button type="button" class="rc-link rc-back" data-act="stages">${svg(I.back)}${T('stages')}</button>
        <div class="rc-read__title"><small>${T('stageOf', { o: ord(s.n) })}</small><h2>${esc(stageTitle(s))}</h2></div>
        <span class="rc-read__badge${S.badges[s.n] ? ' is-earned' : ''}">${badgeImg(s.n)}</span>
      </header>
      <div class="rc-read__media"><img src="${esc(s.poster)}" alt="" width="960" height="400"></div>
      <p class="rc-read__lang">${svg(I.globe)}<span><b>${esc(T('readLang', { l: langName(tl) }))}</b> · ${T('readLangHint')}</span></p>
      <article class="rc-text" lang="${tl}" dir="${tDir.dir || 'rtl'}"><p>${esc(stageText(s, tl))}</p></article>
      <div class="rc-rec rc-rec--${ph}">
        <div class="rc-rec__status">
          <span class="rc-rec__dot" aria-hidden="true"></span>
          <span class="rc-rec__label" id="rcRecLabel">${label}</span>
          <span class="rc-rec__time" id="rcTime">${fmtClock(ui.recSeconds || 0)}</span>
        </div>
        ${dm ? (ph === 'recording' || ph === 'finishing' ? `<p class="rc-live" id="rcLive" aria-live="polite">${esc(liveText()) || T('liveWait')}</p>` : '')
          : `<canvas class="rc-rec__meter" id="rcMeter" width="600" height="56" aria-hidden="true"></canvas>`}
        ${ui.micBlocked && !dm ? micNote() : ''}
        ${ui.dictNote ? `<p class="rc-soft">${svg(I.mic)}<span>${esc(T(ui.dictNote))}</span></p>` : ''}
        ${ui.error ? `<p class="rc-error" role="alert">${esc(ui.error)}</p>` : ''}
        ${noSR ? `<p class="rc-soft">${T('noSR')}</p>` : ''}
        <div class="rc-rec__acts">
          ${ph === 'idle' || ph === 'error' || ph === 'done' ? `<button type="button" class="btn btn--primary rc-big" data-act="record"${noSR ? ' disabled' : ''}>${svg(I.mic, 'btn__icon')}<span>${ph === 'done' ? T('newAttempt') : T('startRec')}</span></button>` : ''}
          ${ph === 'recording' ? `<button type="button" class="btn btn--primary rc-big rc-stop" data-act="finish">${svg(I.stop, 'btn__icon')}<span>${T('finish')}</span></button>` : ''}
          ${ph === 'starting' || ph === 'finishing' ? `<span class="rc-spinner" aria-hidden="true"></span>` : ''}
          ${ph === 'recorded' ? `${ui.rec && ui.rec.dictation ? `<div class="rc-heard"><small>${T('heardLbl')}</small><p>${esc(ui.rec.heard)}</p></div>` : `<audio controls src="${esc(ui.recUrl)}" class="rc-audio"></audio>`}
            <div class="rc-rec__row"><button type="button" class="btn btn--ghost" data-act="record">${svg(I.redo, 'btn__icon')}<span>${T('reRecord')}</span></button>
            <button type="button" class="btn btn--primary" data-act="submit">${svg(I.send, 'btn__icon')}<span>${T('send')}</span></button></div>` : ''}
          ${ph === 'analyzing' ? `<span class="rc-spinner" aria-hidden="true"></span>` : ''}
          ${ui.pending ? `<button type="button" class="btn btn--primary" data-act="submit">${svg(I.redo, 'btn__icon')}<span>${T('resend')}</span></button>` : ''}
        </div>
        <p class="rc-rec__hint">${T('hint')}</p>
      </div>
      ${ui.result ? resultHtml(ui.result, s.n) : ''}
    </section>`;
  }

  // shown (calmly, not as an error) when the page cannot reach the microphone. Inside an embedded page (a preview,
  // or a Claude artifact on a phone or a non-Chromium browser) the host page blocks the mic whatever the browser
  // settings say, and it may block opening new pages too, so no "open elsewhere" link is offered.
  function micNote() {
    let embedded = false;
    try { embedded = window.top !== window.self; } catch (e) { embedded = true; }
    return `<p class="rc-soft">${svg(I.mic)}<span>${embedded ? T('micEmbedded') : T('micBlocked')}</span>${embedded ? `<small class="rc-code" dir="ltr">${dictStatus}</small>` : ''}</p>`;
  }

  function finalHtml() {
    const total = points(), avg = total / TOTAL;
    const level = avg >= 90 ? T('perf_ex') : avg >= 80 ? T('perf_vg') : avg >= 70 ? T('perf_g') : T('perf_ok');
    const dur = S.completedAt && S.participant ? (new Date(S.completedAt) - new Date(S.participant.startedAt)) / 1000 : null;
    return `<section class="rc rc--final">
      <canvas class="rc-confetti" id="rcConfetti" aria-hidden="true"></canvas>
      <header class="rc-final__head">
        <p class="rc-eyebrow">${svg(I.trophy)}${T('finalEyebrow')}</p>
        <h1 class="rc-title">${T('congratsName', { name: `<bdi>${esc(S.participant.name)}</bdi>` })}</h1>
        <p class="rc-lead">${T('finalLead', { c: esc(champion()) })}</p>
        <div class="rc-stats">
          <div><b>${total}</b><small>${T('of600')}</small></div>
          <div><b>${level}</b><small>${T('overall')}</small></div>
          <div><b>6 / 6</b><small>${T('stagesDone')}</small></div>
          <div><b>${esc(fmtDur(dur))}</b><small>${T('duration')}</small></div>
        </div>
        <ul class="rc-final__badges">${BADGES.map(b => `<li>${badgeImg(b.n)}<span>${esc(badgeName(b))}</span></li>`).join('')}</ul>
        <div class="rc-cta rc-cta--center">
          <button type="button" class="btn btn--primary" data-act="cert">${svg(I.cert, 'btn__icon')}<span>${T('cert')}</span></button>
          <button type="button" class="btn btn--ghost" data-act="cert-pdf">${svg(I.print, 'btn__icon')}<span>${T('certPdf')}</span></button>
          <button type="button" class="btn btn--ghost" data-act="share">${svg(I.share, 'btn__icon')}<span>${T('shareBtn')}</span></button>
          <button type="button" class="btn btn--ghost" data-act="board">${svg(I.trophy, 'btn__icon')}<span>${T('board')}</span></button>
        </div>
      </header>
      <h2 class="rc-final__h">${T('films')}</h2>
      ${dictMode() ? `<p class="rc-soft">${T('filmsDict')}</p>` : `
      <p class="rc-final__p">${T('filmsNote')}</p>
      <ol class="rc-films">${STAGES.map(s => `<li class="rc-film"><div class="rc-film__head"><b>${T('stageO', { o: ord(s.n) })}</b><span>${esc(stageTitle(s))}</span><em>${(S.results[s.n] && S.results[s.n].best) ? S.results[s.n].best.total : '—'} / 100</em></div>
        <div class="rc-video" data-video="${s.n}">${videoBlock(s.n)}</div></li>`).join('')}</ol>`}
      <p class="rc-back-home"><button type="button" class="rc-link" data-act="stages">${T('backStages')}</button></p>
    </section>`;
  }

  function videoBlock(n) {
    const v = ui.videos[n], s = STAGES[n - 1];
    if (!v) return `<button type="button" class="btn btn--ghost btn--sm" data-act="make-video" data-n="${n}">${svg(I.film, 'btn__icon')}<span>${T('makeFilm')}</span></button>`;
    if (v.busy) return `<div class="rc-vprog"><span style="width:${Math.round(v.p * 100)}%"></span></div><p class="rc-vnote">${T('filmBusy', { p: Math.round(v.p * 100) })}</p>`;
    if (v.error) return `<p class="rc-error">${esc(v.error)}</p><button type="button" class="btn btn--ghost btn--sm" data-act="make-video" data-n="${n}">${T('tryAgain')}</button>`;
    const ext = v.blob.type.includes('mp4') ? 'mp4' : 'webm';
    return `<video class="rc-player" controls playsinline src="${esc(v.url)}" poster="${esc(s.poster)}"></video>
      <div class="rc-video__acts"><a class="btn btn--primary btn--sm" href="${esc(v.url)}" download="${esc(T('fileFilm', { n }))}.${ext}">${svg(I.down, 'btn__icon')}<span>${T('download')}</span></a>
      <small>${T('stageO', { o: ord(n) })} · ${esc(stageTitle(s))} · ${(S.results[n] && S.results[n].best) ? S.results[n].best.total : ''} / 100${ext === 'webm' ? ' · ' + T('webm') : ''}</small></div>`;
  }

  function render() {
    const html = ui.screen === 'stages' && S.participant ? stagesHtml()
      : ui.screen === 'read' && S.participant ? readHtml()
      : ui.screen === 'final' && S.participant && S.completedAt ? finalHtml()
      : homeHtml();
    root.innerHTML = html + fabHtml();
    if (ui.screen === 'final') confetti();
    if (ui.phase === 'recording') drawMeterLoop();
  }
  const fabHtml = () => S.participant && ui.screen !== 'read' ? `<button type="button" class="rc-fab" data-act="badges" aria-label="${esc(T('myBadges'))}">${svg(I.medal)}<span>${T('myBadges')}</span><b>${badgeCount()}/${TOTAL}</b></button>` : '';
  function go(screen, extra) { Object.assign(ui, { screen }, extra || {}); render(); window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); }
  function refreshVideo(n) { root.querySelectorAll(`[data-video="${n}"]`).forEach(el => { el.innerHTML = videoBlock(n); }); }

  /* ======================= modals ======================= */
  function nameModal() {
    openModal(`
      ${closeX()}
      <h2 class="rc-modal__t">${T('before')}</h2>
      <form data-form="name" novalidate>
        <label class="rc-field"><span>${T('nameLbl')}</span><input name="name" maxlength="30" autocomplete="nickname" required autofocus placeholder="${esc(T('namePh'))}"></label>
        <div class="rc-consent">
          <p>${svg(I.mic)}${T('consent')}</p>
          <ul>
            ${ONLINE ? `<li>${T('cOn1')}</li><li>${T('cOn2')}</li>` : `<li>${T('cOff1')}</li><li>${T('cOff2')}</li>`}
            <li>${T('cFilms')}</li>
          </ul>
        </div>
        <p class="rc-error" data-err hidden></p>
        <div class="rc-modal__acts"><button type="submit" class="btn btn--primary">${svg(I.mic, 'btn__icon')}<span>${T('agree')}</span></button></div>
      </form>`, 'rc-modal--form');
  }
  function badgesModal() {
    openModal(`
      ${closeX()}
      <h2 class="rc-modal__t">${T('myBadges')} <span class="rc-count">${T('countOf', { n: badgeCount(), t: TOTAL })}</span></h2>
      ${S.completedAt ? `<p class="rc-champ">${svg(I.trophy)}${T('yourTitle')} <b>${esc(champion())}</b></p>` : ''}
      <ul class="rc-badges">${BADGES.map(b => { const at = S.badges[b.n]; return `<li class="rc-badge${at ? ' is-earned' : ''}">
        ${badgeImg(b.n)}<b>${esc(badgeName(b))}</b><span>${esc(badgeNeed(b))}</span><small>${at ? esc(T('earnedOn', { d: fmtDate(at) })) : `${svg(I.lock)}${T('notEarned')}`}</small></li>`; }).join('')}</ul>`, 'rc-modal--wide');
  }
  async function boardModal() {
    openModal(`${closeX()}<div id="rcBoardModal">${boardHtml()}</div>`, 'rc-modal--wide');
    await loadBoard();
  }
  function celebrate(n) {
    const b = BADGES[n - 1], champ = S.completedAt && n === TOTAL;
    openModal(`
      <div class="rc-celebrate">
        <div class="rc-celebrate__glow" aria-hidden="true"></div>
        ${badgeImg(n, 'rc-celebrate__badge')}
        <h2>${T('congrats')}</h2>
        <p>${T('gotBadge', { b: esc(badgeName(b)), o: ord(n) })}</p>
        ${champ ? `<p class="rc-champ">${svg(I.trophy)}${T('champDone', { c: esc(champion()) })}</p>` : ''}
        <div class="rc-modal__acts">
          <button type="button" class="btn btn--ghost" data-act="close-modal">${T('continueBtn')}</button>
          ${champ ? `<button type="button" class="btn btn--primary" data-act="final">${T('myAch')}</button>` : n < TOTAL ? `<button type="button" class="btn btn--primary" data-act="open" data-n="${n + 1}">${T('stageO', { o: ord(n + 1) })}</button>` : ''}
        </div>
      </div>`, 'rc-modal--celebrate');
    if (!reduce) burst(modal.querySelector('.rc-modal__card'));
  }
  function codeModal() {
    const link = `${location.origin}${location.pathname}?resume=${encodeURIComponent(RemoteStore.token)}#/quiz`;
    openModal(`${closeX()}
      <h2 class="rc-modal__t">${T('codeT')}</h2>
      <p>${T('codeP')}</p>
      <input class="rc-codebox" dir="ltr" readonly value="${esc(link)}">
      <div class="rc-modal__acts"><button type="button" class="btn btn--primary" data-act="copy-code">${T('copyLink')}</button></div>`);
  }

  /* ======================= leaderboard ======================= */
  let boardTimer = null;
  async function loadBoard() {
    if (!ONLINE) return;
    try { ui.board = await Store.leaderboard(); } catch (e) { ui.board = null; }
    document.querySelectorAll('#rcBoardWrap, #rcBoardModal').forEach(el => { el.innerHTML = boardHtml(); });
  }
  function startBoard() { stopBoard(); if (ONLINE) { loadBoard(); boardTimer = setInterval(() => { if (!document.hidden) loadBoard(); }, CFG.leaderboardRefreshSeconds * 1000); } }
  function stopBoard() { clearInterval(boardTimer); boardTimer = null; }

  /* ======================= recording ======================= */
  let stream = null, rec = null, chunks = [], t0 = 0, tick = null, analyser = null, actx = null, recog = null, heard = [], recogErr = null, stopTimer = null, recLang = 'ar';
  async function mic() {
    if (stream && stream.active) return stream;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error(T('e_noRecSupport'));
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } });
    } catch (e) {
      throw new Error(e && (e.name === 'NotAllowedError' || e.name === 'SecurityError') ? T('e_micDenied') : T('e_micFail'));
    }
    return stream;
  }
  const pickMime = () => ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/webm'].find(m => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || '';
  function startRecog() {
    heard = []; recogErr = null;
    if (ONLINE || !SR) return;
    recog = new SR(); recog.lang = SR_LANG[recLang] || 'ar-SA'; recog.continuous = true; recog.interimResults = false; recog.maxAlternatives = 1;
    recog.onresult = e => { for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) heard.push({ text: e.results[i][0].transcript, conf: e.results[i][0].confidence }); };
    recog.onerror = e => { if (e.error !== 'no-speech' && e.error !== 'aborted') recogErr = e.error; };
    recog.onend = () => { if (rec && rec.state === 'recording' && !recogErr) { try { recog.start(); } catch (x) {} } };
    try { recog.start(); } catch (x) { recogErr = 'start'; }
  }
  async function startRecording() {
    ui.error = ''; ui.result = null; ui.pending = false; recLang = L();
    try { await mic(); ui.micBlocked = false; } catch (e) { ui.phase = 'idle'; ui.micBlocked = true; render(); return; }
    chunks = [];
    const mime = pickMime();
    try { rec = new MediaRecorder(stream, mime ? { mimeType: mime, audioBitsPerSecond: 96000 } : undefined); }
    catch (e) { ui.phase = 'error'; ui.error = T('e_noRec'); render(); return; }
    rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    rec.start(250);
    t0 = performance.now(); ui.recSeconds = 0; ui.phase = 'recording';
    if (ui.recUrl) { URL.revokeObjectURL(ui.recUrl); ui.recUrl = null; }
    startRecog();
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') await actx.resume();
      const src = actx.createMediaStreamSource(stream); analyser = actx.createAnalyser(); analyser.fftSize = 1024; src.connect(analyser);
    } catch (e) { analyser = null; }
    render();
    tick = setInterval(() => { ui.recSeconds = (performance.now() - t0) / 1000; const el = document.getElementById('rcTime'); if (el) el.textContent = fmtClock(ui.recSeconds); }, 250);
    stopTimer = setTimeout(() => { if (rec && rec.state === 'recording') finishRecording(); }, 4 * 60 * 1000);
  }
  function drawMeterLoop() {
    const cv = document.getElementById('rcMeter'); if (!cv || !analyser) return;
    const g = cv.getContext('2d'), data = new Uint8Array(analyser.fftSize), bars = 40, hist = new Array(bars).fill(0);
    const gold = getComputedStyle(document.documentElement).getPropertyValue('--gold').trim() || '#D6A32E';
    let last = 0;
    (function loop(t) {
      if (ui.phase !== 'recording' || !document.body.contains(cv)) return;
      if (t - last > 60) {
        last = t; analyser.getByteTimeDomainData(data);
        let sum = 0; for (let i = 0; i < data.length; i++) { const v = (data[i] - 128) / 128; sum += v * v; }
        hist.push(Math.min(1, Math.sqrt(sum / data.length) * 4)); hist.shift();
        g.clearRect(0, 0, cv.width, cv.height); g.fillStyle = gold;
        const w = cv.width / bars;
        hist.forEach((v, i) => { const h = Math.max(4, v * cv.height); g.globalAlpha = 0.35 + 0.65 * (i / bars); g.fillRect(i * w + 3, (cv.height - h) / 2, w - 6, h); });
        g.globalAlpha = 1;
      }
      requestAnimationFrame(loop);
    })(0);
  }
  function finishRecording() {
    if (!rec || rec.state !== 'recording') return;
    clearInterval(tick); clearTimeout(stopTimer);
    const duration = (performance.now() - t0) / 1000;
    rec.onstop = () => {
      const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
      const after = () => {
        ui.rec = { blob, duration, lang: recLang, heard: heard.map(h => h.text).join(' '), confidence: heard.length ? heard.reduce((a, h) => a + (h.conf || 0), 0) / heard.length : 0, recogErr };
        ui.recUrl = URL.createObjectURL(blob);
        ui.phase = duration < 3 ? 'error' : 'recorded';
        if (duration < 3) ui.error = T('e_short');
        render();
      };
      if (recog) { try { recog.stop(); } catch (e) {} setTimeout(after, 900); } else after();
    };
    rec.stop();
  }
  async function submit() {
    const n = ui.stage, R = ui.rec;
    if (!R) return;
    if (!ONLINE && R.recogErr && !R.heard) {
      ui.phase = 'error';
      ui.error = R.recogErr === 'network' ? T('e_net') : R.recogErr === 'not-allowed' || R.recogErr === 'service-not-allowed' ? T('e_notAllowed') : T('e_recog');
      render(); return;
    }
    if (ONLINE && !navigator.onLine) { ui.pending = true; ui.phase = 'recorded'; ui.error = T('e_offline'); render(); return; }
    ui.phase = 'analyzing'; ui.error = ''; ui.pending = false; render();
    try {
      const out = await Store.submit(n, R);
      S = out.state; ui.result = out.result; ui.phase = 'done';
      if (out.improved !== false) { delete ui.videos[n]; }
      render();
      const res = document.querySelector('.rc-result'); if (res) res.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      if (out.newBadge) setTimeout(() => celebrate(out.newBadge), reduce ? 0 : 450);
    } catch (e) {
      ui.phase = 'recorded'; ui.pending = true;
      ui.error = (e && e.message ? e.message + ' ' : '') + T('e_saved');
      render();
    }
  }
  /* ---- dictation (only inside a Claude artifact page, where the page itself cannot open the microphone):
     the platform holds the mic, shows its own "Listening" control, and hands this page the words only — no sound.
     That is enough to score a practice reading; films need the sound, so they are not offered in this mode. ---- */
  // dictStatus, shown as a short code in the calm note so a screenshot tells us why dictation was not used:
  // A = this page has no window.claude (not inside a Claude artifact), B = still being set up, C = Claude does not
  // offer dictation in this window/device, D = it failed to load, R = ready
  let DICTN = null, dictTried = false, dictStatus = 'A', dictText = '', dictPartial = '', dictNoLang = false;
  const dictMode = () => !!DICTN && !ONLINE;
  const liveText = () => { const t = (dictText + ' ' + dictPartial).trim(); return t.length > 260 ? '…' + t.slice(-260) : t; };
  function initDict() {
    if (dictTried || !window.claude || typeof window.claude.use !== 'function') return;
    dictTried = true; dictStatus = 'B';
    let p; try { p = window.claude.use('dictation'); } catch (e) { dictStatus = 'D'; return; }
    Promise.resolve(p).then(d => {
      if (!d) { dictStatus = 'C'; if (ui.screen === 'read' && ui.micBlocked) render(); return; }
      DICTN = d; dictStatus = 'R';
      d.onFinal(({ text }) => { dictText += text || ''; showLive(); });
      d.onPartial(({ text }) => { dictPartial = text || ''; showLive(); });
      d.onState(({ state }) => { if (state === 'idle' && ui.phase === 'recording') finishDictation(); });   // the viewer pressed Stop, or left the page
      if (ui.screen === 'read' && (ui.phase === 'idle' || ui.micBlocked)) { ui.micBlocked = false; ui.dictNote = ''; render(); }
    }).catch(() => { dictStatus = 'D'; if (ui.screen === 'read' && ui.micBlocked) render(); });
  }
  function showLive() { const el = document.getElementById('rcLive'); if (el) el.textContent = liveText() || T('liveWait'); }
  function startDictation() {
    // start() must run straight from the click, before anything is awaited
    recLang = L();
    const p = DICTN.start(dictNoLang ? undefined : { language: recLang });
    Object.assign(ui, { error: '', result: null, pending: false, micBlocked: false, dictNote: '', phase: 'starting', recSeconds: 0 });
    dictText = ''; dictPartial = '';
    render();
    p.then(() => {
      if (ui.phase !== 'starting') return;
      t0 = performance.now(); ui.phase = 'recording'; render();
      tick = setInterval(() => { ui.recSeconds = (performance.now() - t0) / 1000; const el = document.getElementById('rcTime'); if (el) el.textContent = fmtClock(ui.recSeconds); }, 250);
      stopTimer = setTimeout(() => { if (ui.phase === 'recording') finishDictation(); }, 4 * 60 * 1000);
    }).catch(err => {
      const code = err && err.code;
      if (ui.phase !== 'starting') return;
      if (code === 'unavailable' && !dictNoLang) { dictNoLang = true; ui.dictNote = 'd_again'; }
      else ui.dictNote = ({ not_granted: 'd_not_granted', dismissed: 'd_dismissed', rate_limited: 'd_rate', unavailable: 'd_unavail', stopped: '' })[code] ?? 'd_fail';
      ui.phase = 'idle'; render();
    });
  }
  async function finishDictation() {
    if (ui.phase !== 'recording') return;
    clearInterval(tick); clearTimeout(stopTimer);
    const duration = (performance.now() - t0) / 1000;
    ui.phase = 'finishing'; render();
    try { await DICTN.stop(); } catch (e) {}
    const heardTxt = (dictText + ' ' + dictPartial).trim();
    ui.rec = { blob: null, duration, lang: recLang, heard: heardTxt, confidence: 0, recogErr: null, dictation: true };
    if (duration < 3) { ui.phase = 'error'; ui.error = T('e_short'); }
    else if (!heardTxt) { ui.phase = 'idle'; ui.dictNote = 'd_none'; }
    else ui.phase = 'recorded';
    render();
  }

  function stopAll() {
    clearInterval(tick); clearTimeout(stopTimer);
    if (DICTN && (ui.phase === 'starting' || ui.phase === 'recording' || ui.phase === 'finishing')) { DICTN.stop().catch(() => {}); ui.phase = 'idle'; }
    ui.dictNote = '';
    if (rec && rec.state === 'recording') { rec.onstop = null; try { rec.stop(); } catch (e) {} }
    if (recog) { try { recog.abort(); } catch (e) {} recog = null; }
    if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; }
    if (ui.phase === 'recording') ui.phase = 'idle';
  }

  /* ======================= canvas text helpers (film + certificate) ======================= */
  // shrink the font until the line fits; returns the size used
  function fitText(g, text, weight, size, family, maxW) {
    let s = size;
    do { g.font = `${weight} ${s}px ${family}`; if (g.measureText(text).width <= maxW) break; s -= 2; } while (s > 12);
    return s;
  }
  const loadFonts = (l, list) => Promise.all(list.map(([w, s, fam]) => document.fonts.load(`${w} ${s}px ${fam}`).catch(() => {})));

  /* ======================= film: stage clip + best recording (made on this device) ======================= */
  async function makeVideo(n) {
    const s = STAGES[n - 1];
    ui.videos[n] = { busy: true, p: 0 }; refreshVideo(n);
    try {
      if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) throw new Error(T('v_noSupport'));
      const audioBlob = await Store.audio(n);
      if (!audioBlob && dictMode()) throw new Error(T('v_dict'));
      if (!audioBlob) throw new Error(T('v_noAudio'));
      const blob = await compose({ clip: s.clip, audio: audioBlob, n, title: stageTitle(s), name: S.participant.name, score: S.results[n].best.total, onProgress: p => { ui.videos[n].p = p; refreshVideo(n); } });
      ui.videos[n] = { blob, url: URL.createObjectURL(blob) };
      if (ONLINE) RemoteStore.call('video', { token: RemoteStore.token, stage: n }).catch(() => {});
    } catch (e) { ui.videos[n] = { error: e.message || T('v_fail') }; }
    refreshVideo(n);
  }
  async function compose({ clip, audio, n, title, name, score, onProgress }) {
    const W = 1280, H = 720, lang = L(), rtl = dir() === 'rtl';
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const buf = await ctx.decodeAudioData(await audio.arrayBuffer());
    const v = document.createElement('video');
    v.src = clip; v.muted = true; v.playsInline = true; v.preload = 'auto'; v.crossOrigin = 'anonymous';
    await new Promise((res, rej) => { v.onloadeddata = res; v.onerror = () => rej(new Error(T('v_clip'))); v.load(); });
    // fit the clip to the reading: gentle speed change (±20%), then freeze on the last frame or end with a fade
    const rate = Math.max(0.8, Math.min(1.25, v.duration / buf.duration));
    v.playbackRate = rate;
    const total = buf.duration + 1.4;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d');
    const fb = fontBody(lang), fd = fontDisplay(lang);
    await loadFonts(lang, [['700', 22, fb], ['500', 22, fb], ['700', 34, fd]]);
    const line = T('ov_line', { o: ord(n) }), voice = T('ov_voice', { name, s: score });
    const dest = ctx.createMediaStreamDestination();
    const src = ctx.createBufferSource(); src.buffer = buf; src.connect(dest);
    const out = cv.captureStream(30);
    out.addTrack(dest.stream.getAudioTracks()[0]);
    const mime = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'].find(m => MediaRecorder.isTypeSupported(m)) || '';
    const mr = new MediaRecorder(out, mime ? { mimeType: mime, videoBitsPerSecond: 3500000, audioBitsPerSecond: 128000 } : undefined);
    const parts = []; mr.ondataavailable = e => { if (e.data && e.data.size) parts.push(e.data); };
    const done = new Promise(res => { mr.onstop = res; });
    // the title side follows the reading direction; the voice credit sits on the other side
    const xT = rtl ? W - 48 : 48, xV = rtl ? 48 : W - 48;
    function draw(t) {
      const vw = v.videoWidth || W, vh = v.videoHeight || H, sc = Math.max(W / vw, H / vh);
      g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
      g.drawImage(v, (W - vw * sc) / 2, (H - vh * sc) / 2, vw * sc, vh * sc);
      const grd = g.createLinearGradient(0, H - 170, 0, H); grd.addColorStop(0, 'rgba(0,0,0,0)'); grd.addColorStop(1, 'rgba(8,30,22,.85)');
      g.fillStyle = grd; g.fillRect(0, H - 170, W, 170);
      g.direction = rtl ? 'rtl' : 'ltr';
      g.textAlign = rtl ? 'right' : 'left'; g.fillStyle = '#FBE7A1';
      fitText(g, line, '700', 22, fb, W * 0.6); g.fillText(line, xT, H - 96);
      g.fillStyle = '#FFFFFF'; fitText(g, title, '700', 34, fd, W * 0.62); g.fillText(title, xT, H - 52);
      g.textAlign = rtl ? 'left' : 'right'; g.fillStyle = '#F7F2E7';
      fitText(g, voice, '500', 22, fb, W * 0.3); g.fillText(voice, xV, H - 52);
      const fade = t < 0.6 ? 1 - t / 0.6 : t > total - 1 ? Math.min(1, (t - (total - 1)) / 1) : 0;
      if (fade > 0) { g.fillStyle = `rgba(0,0,0,${fade})`; g.fillRect(0, 0, W, H); }
    }
    mr.start(500);
    const start = ctx.currentTime + 0.15;
    src.start(start);
    await new Promise(r => setTimeout(r, 150));
    v.currentTime = 0; await v.play().catch(() => {});
    await new Promise(resolve => {
      const step = () => {
        const t = ctx.currentTime - start;
        draw(Math.max(0, t));
        onProgress && onProgress(Math.min(1, Math.max(0, t / total)));
        if (t >= total) return resolve();
        setTimeout(step, 1000 / 30);
      };
      step();
    });
    v.pause(); mr.stop(); await done; ctx.close();
    return new Blob(parts, { type: (mr.mimeType || 'video/webm').split(';')[0] });
  }

  /* ======================= certificate ======================= */
  const loadImg = src => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; });
  async function certificate() {
    const W = 2000, H = 1414, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d'), lang = L(), rtl = dir() === 'rtl', fd = fontDisplay(lang), fb = fontBody(lang), maxW = W - 360;
    await loadFonts(lang, [['700', 80, fd], ['400', 40, fd], ['600', 40, fb], ['400', 30, fb]]);
    g.fillStyle = '#F7F2E7'; g.fillRect(0, 0, W, H);
    const rg = g.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 1100); rg.addColorStop(0, 'rgba(255,255,255,.7)'); rg.addColorStop(1, 'rgba(214,163,46,.10)');
    g.fillStyle = rg; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#174B37'; g.lineWidth = 18; g.strokeRect(40, 40, W - 80, H - 80);
    g.strokeStyle = '#D6A32E'; g.lineWidth = 5; g.strokeRect(74, 74, W - 148, H - 148);
    g.lineWidth = 2; g.strokeRect(92, 92, W - 184, H - 184);
    const star = (x, y, r) => { g.save(); g.translate(x, y); g.fillStyle = '#D6A32E'; for (let k = 0; k < 2; k++) { g.save(); g.rotate(k * Math.PI / 4); g.fillRect(-r, -r, 2 * r, 2 * r); g.restore(); } g.fillStyle = '#174B37'; g.beginPath(); g.arc(0, 0, r * 0.62, 0, Math.PI * 2); g.fill(); g.restore(); };
    [[150, 150], [W - 150, 150], [150, H - 150], [W - 150, H - 150]].forEach(([x, y]) => star(x, y, 34));
    try { const logo = await loadImg('assets/brand/logo-mark.jpg'); const lh = 230, lw = lh * logo.width / logo.height; g.drawImage(logo, (W - lw) / 2, 120, lw, lh); } catch (e) {}
    g.direction = rtl ? 'rtl' : 'ltr'; g.textAlign = 'center';
    const k = lang === 'ur' ? 0.74 : 1;   // Nastaliq letters are much taller than Naskh or Latin at the same size
    const put = (text, y, weight, size, family, color) => { g.fillStyle = color; fitText(g, text, weight, Math.round(size * k), family, maxW); g.fillText(text, W / 2, y); };
    put(T('ce_title'), 470, '700', 96, fd, '#174B37');
    put(T('ce_attest', { brand: brand() }), 570, '400', 44, fd, '#5b4a2a');
    put(S.participant.name, 720, '700', 120, fd, '#9A6A12');
    g.strokeStyle = '#D6A32E'; g.lineWidth = 3; g.beginPath(); g.moveTo(W / 2 - 420, 760); g.lineTo(W / 2 + 420, 760); g.stroke();
    put(T('ce_done', { p: points() }), 850, '400', 46, fd, '#2b2b2b');
    put(T('ce_title2', { c: champion() }), 920, '400', 46, fd, '#2b2b2b');
    const imgs = await Promise.all(BADGES.map(b => loadImg(b.img).catch(() => null)));
    const bs = 150, gap = 40, bx = (W - (bs * 6 + gap * 5)) / 2;
    imgs.forEach((im, i) => { if (im) g.drawImage(im, rtl ? W - bx - bs - i * (bs + gap) : bx + i * (bs + gap), 980, bs, bs); });
    let hijri = '', greg = '';
    const d = new Date(S.completedAt || Date.now());
    try { hijri = new Intl.DateTimeFormat(`${LOCALE[lang]}-u-ca-islamic-umalqura-nu-latn`, { day: 'numeric', month: 'long', year: 'numeric' }).format(d); } catch (e) {}
    greg = fmtDate(d.toISOString());
    put(T('ce_date', { d: `${hijri}${hijri && greg ? ' — ' : ''}${greg}` }), 1230, '600', 36, fb, '#174B37');
    put(T('ce_footer', { brand: brand() }), 1290, '400', 30, fb, '#7a6a4a');
    return new Promise(res => cv.toBlob(res, 'image/png'));
  }
  async function downloadCert(pdf) {
    const blob = await certificate(); const url = URL.createObjectURL(blob), file = T('ce_file') + '.png';
    if (!pdf) { const a = document.createElement('a'); a.href = url; a.download = file; document.body.appendChild(a); a.click(); a.remove(); return; }
    const w = window.open('', '_blank');
    if (!w) { const a = document.createElement('a'); a.href = url; a.download = file; a.click(); return; }
    w.document.write(`<!doctype html><html lang="${L()}" dir="${dir()}"><head><title>${esc(T('ce_doc'))}</title><style>@page{size:A4 landscape;margin:0}html,body{margin:0;height:100%}img{width:100%;height:100%;object-fit:contain}</style></head><body><img src="${url}" onload="setTimeout(function(){print()},300)"></body></html>`);
    w.document.close();
  }
  async function share() {
    const text = T('sh_text', { brand: brand(), p: points(), c: champion() });
    const url = `${location.origin}${location.pathname}#/quiz`;
    try { if (navigator.share) { await navigator.share({ title: App.t('s_quiz'), text, url }); return; } } catch (e) { return; }
    try { await navigator.clipboard.writeText(`${text}\n${url}`); toast(T('sh_copied')); } catch (e) { toast(text); }
  }
  function toast(msg) {
    const t = document.createElement('div'); t.className = 'rc-toast'; t.setAttribute('role', 'status'); t.textContent = msg; t.dir = dir(); t.lang = L();
    document.body.appendChild(t); requestAnimationFrame(() => t.classList.add('is-on'));
    setTimeout(() => { t.classList.remove('is-on'); setTimeout(() => t.remove(), 300); }, 3200);
  }

  /* ======================= confetti (no sound) ======================= */
  function confetti() {
    const cv = document.getElementById('rcConfetti'); if (!cv || reduce) return;
    const g = cv.getContext('2d'); cv.width = cv.offsetWidth; cv.height = cv.offsetHeight;
    const cols = ['#D6A32E', '#F3D27A', '#174B37', '#2E8A62', '#C85B3C', '#F7F2E7'];
    const ps = Array.from({ length: 140 }, () => ({ x: Math.random() * cv.width, y: -20 - Math.random() * cv.height * 0.6, r: 4 + Math.random() * 6, vy: 1.4 + Math.random() * 2.6, vx: -1 + Math.random() * 2, a: Math.random() * 6, c: cols[(Math.random() * cols.length) | 0] }));
    const t0c = performance.now();
    (function f(t) {
      if (!document.body.contains(cv) || t - t0c > 6500) { g.clearRect(0, 0, cv.width, cv.height); return; }
      g.clearRect(0, 0, cv.width, cv.height);
      ps.forEach(p => { p.y += p.vy; p.x += p.vx + Math.sin((t / 500) + p.a); p.a += 0.05; g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.c; g.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); g.restore(); });
      requestAnimationFrame(f);
    })(t0c);
  }
  function burst(host) {
    if (!host) return;
    const cv = document.createElement('canvas'); cv.className = 'rc-burst'; host.appendChild(cv);
    cv.width = host.offsetWidth; cv.height = host.offsetHeight;
    const g = cv.getContext('2d'), cx = cv.width / 2, cy = cv.height * 0.32;
    const ps = Array.from({ length: 70 }, () => { const a = Math.random() * Math.PI * 2, s = 2 + Math.random() * 5; return { x: cx, y: cy, vx: Math.cos(a) * s, vy: Math.sin(a) * s, c: Math.random() < .6 ? '#F3D27A' : '#2E8A62', r: 2 + Math.random() * 3 }; });
    const t0b = performance.now();
    (function f(t) {
      if (t - t0b > 1600 || !document.body.contains(cv)) { cv.remove(); return; }
      g.clearRect(0, 0, cv.width, cv.height);
      ps.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += 0.08; g.globalAlpha = 1 - (t - t0b) / 1600; g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.r, 0, Math.PI * 2); g.fill(); });
      requestAnimationFrame(f);
    })(t0b);
  }

  /* ======================= events ======================= */
  async function begin(name) {
    const err = modal.querySelector('[data-err]'), btn = modal.querySelector('[type=submit]');
    btn.disabled = true;
    try {
      S = await Store.start(name);
      closeModal();
      go('stages');
      if (ONLINE) setTimeout(codeModal, 500);
    } catch (e) { err.hidden = false; err.textContent = e.message || T('e_start'); btn.disabled = false; }
  }
  function openStage(n) {
    if (!unlocked(n)) return;
    stopAll(); closeModal();
    Object.assign(ui, { stage: n, phase: 'idle', result: null, error: '', rec: null, pending: false, recSeconds: 0 });
    go('read');
  }

  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-act]');
    if (!b || !(root.contains(b) || modal.contains(b))) return;
    const act = b.dataset.act, n = +b.dataset.n || ui.stage;
    switch (act) {
      case 'begin': nameModal(); break;
      case 'home': stopAll(); go('home'); startBoard(); break;
      case 'stages': stopAll(); go('stages'); break;
      case 'open': openStage(n); break;
      case 'record':
        initDict();
        if (dictMode()) startDictation();
        else if (dictStatus === 'B' && !ONLINE) { ui.micBlocked = false; ui.dictNote = 'd_preparing'; render(); }
        else await startRecording();
        break;
      case 'finish': if (dictMode()) finishDictation(); else finishRecording(); break;
      case 'submit': submit(); break;
      case 'retry': Object.assign(ui, { phase: 'idle', result: null, error: '', rec: null }); render(); break;
      case 'badges': badgesModal(); break;
      case 'board': boardModal(); break;
      case 'code': codeModal(); break;
      case 'copy-code': try { await navigator.clipboard.writeText(modal.querySelector('.rc-codebox').value); toast(T('codeCopied')); } catch (x) { modal.querySelector('.rc-codebox').select(); } break;
      case 'close-modal': closeModal(); break;
      case 'final': closeModal(); go('final'); break;
      case 'make-video': makeVideo(n); break;
      case 'cert': downloadCert(false); break;
      case 'cert-pdf': downloadCert(true); break;
      case 'share': share(); break;
      case 'reset':
        if (confirm(T('resetConfirm'))) { await Store.reset(); S = emptyState(); ui.videos = {}; go('home'); }
        break;
    }
  });
  document.addEventListener('submit', async e => {
    const f = e.target;
    if (f.dataset.form === 'name') {
      e.preventDefault();
      const err = f.querySelector('[data-err]'), c = checkName(f.elements.name.value);
      if (c.error) { err.hidden = false; err.textContent = c.error; f.elements.name.focus(); return; }
      err.hidden = true; begin(c.name);
    }
    if (f.dataset.form === 'resume') {
      e.preventDefault();
      const code = String(f.elements.code.value || '').trim().replace(/^.*resume=/, '').replace(/[#&].*$/, '');
      if (!code) return;
      try { S = await RemoteStore.resume(decodeURIComponent(code)); go('stages'); toast(T('resumed')); } catch (x) { toast(T('badCode')); }
    }
  });

  /* ======================= lifecycle ======================= */
  let loaded = false;
  initDict();
  async function enter() {
    initDict();
    root.setAttribute('dir', dir()); root.setAttribute('lang', L());
    if (!loaded) {
      loaded = true;
      const q = new URLSearchParams(location.search).get('resume');
      if (q && ONLINE) {
        try { S = await RemoteStore.resume(q); ui.screen = 'stages'; } catch (e) { toast(T('badLink')); }
        history.replaceState(null, '', location.pathname + location.hash);
      } else {
        try { S = await Store.load(); } catch (e) { S = emptyState(); toast(T('loadFail')); }
      }
      if (ONLINE) {                                   // a recording that never reached the server
        for (const s of STAGES) {
          const p = await IDB.get('pending-' + s.n);
          const blob = p instanceof Blob ? p : p && p.blob;
          if (blob) { Object.assign(ui, { screen: 'read', stage: s.n, phase: 'recorded', pending: true, rec: { blob, duration: 0, lang: (p && p.lang) || 'ar' }, recUrl: URL.createObjectURL(blob), error: T('pendingFound') }); break; }
        }
      }
    }
    render(); startBoard();
  }
  function leave() { stopAll(); stopBoard(); closeModal(); }
  App.onRoute(view => { if (view === 'quiz') enter(); else leave(); });
  // the site language changed: the page follows it, and a reading in progress stops (its text has changed)
  App.onLang((code, initial) => {
    root.setAttribute('dir', dir()); root.setAttribute('lang', L());
    if (!loaded) return;
    if (!initial && ui.screen === 'read' && !ui.pending) {
      const busy = ['starting', 'recording', 'finishing', 'recorded'].includes(ui.phase);
      if (busy || ui.result) {
        stopAll();
        Object.assign(ui, { phase: 'idle', rec: null, result: null, error: '', recSeconds: 0 });
        if (busy) setTimeout(() => toast(T('langSwitched')), 50);
      }
    }
    closeModal();
    if (App.view && App.view() === 'quiz') render();
  });
  if (App.view && App.view() === 'quiz') enter();
  window.addEventListener('online', () => { if (ui.pending && App.view() === 'quiz') { ui.error = T('backOnline'); render(); } });
})(window.App);
