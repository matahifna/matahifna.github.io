/* «تحدي القراءة» — the reading challenge (#/quiz). Arabic UI (RTL) whatever the site language, because the
   six texts are Arabic.
   Two modes, chosen by challenge/config.js:
   • CONNECTED (supabaseUrl set): the recording is sent to the server function, which transcribes it (Whisper),
     scores it with the same engine (js/challenge-score.js), saves the best result, awards badges once and
     feeds the shared leaderboard. The browser never decides a score.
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
  const ORD = ['', 'الأولى', 'الثانية', 'الثالثة', 'الرابعة', 'الخامسة', 'السادسة'];
  const reduce = !!App.reduceMotion;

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
    spark: '<path d="M12 3.5 13.8 9l5.7 1.8-5.7 1.9L12 18.2l-1.8-5.5-5.7-1.9L10.2 9z"/>'
  };
  const fmtClock = s => { s = Math.max(0, Math.floor(s)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
  const fmtDur = sec => {
    if (sec == null) return '—';
    sec = Math.max(0, Math.round(sec)); const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60;
    return h ? `${h} س ${m} د` : m ? `${m} د ${s} ث` : `${s} ث`;
  };
  const fmtDate = iso => { try { return new Intl.DateTimeFormat('ar-SA-u-nu-latn-ca-gregory', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso)); } catch (e) { return ''; } };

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
    if (name.length < 2) return { error: 'اكتب اسمك (حرفان على الأقل).' };
    if (name.length > 30) return { error: 'الاسم طويل؛ اكتبه في 30 حرفًا على الأكثر.' };
    if (!/^[\p{L}\p{M} .'\-]+$/u.test(name)) return { error: 'استخدم الحروف فقط في الاسم، دون أرقام أو رموز أو روابط.' };
    const flat = RS.normWord(name.replace(/\s+/g, ''));
    if (BAD.some(b => flat.includes(RS.normWord(b)))) return { error: 'يرجى كتابة اسم مناسب.' };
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
      const result = RS.score({ text: st.text, heard: rec.heard, confidence: rec.confidence, duration: rec.duration, passScore: CFG.passScore, minCoverage: CFG.minCoverage });
      const r = s.results[n] || { best: null, passed: false, passedAt: null, attempts: [] };
      r.attempts.push({ total: result.total, passed: result.passed, at: new Date().toISOString() });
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
      const r = await fetch(`${CFG.supabaseUrl}/functions/v1/${CFG.functionName}`, {
        method: 'POST',
        headers: Object.assign(authHeaders(), isForm ? {} : { 'Content-Type': 'application/json' }),
        body: isForm ? body : JSON.stringify(Object.assign({ action }, body || {}))
      });
      let j = null; try { j = await r.json(); } catch (e) {}
      if (!r.ok || !j || j.error) { const e = new Error((j && j.error) || 'تعذر الاتصال بالخادم.'); e.status = r.status; throw e; }
      return j;
    },
    async start(name) { const j = await this.call('start', { name }); this.token = j.token; return j.state; },
    async load() { if (!this.token) return emptyState(); try { return (await this.call('state', { token: this.token })).state; } catch (e) { if (e.status === 401) { this.token = null; return emptyState(); } throw e; } },
    async resume(code) { const j = await this.call('state', { token: code }); this.token = code; return j.state; },
    async submit(n, rec) {
      await IDB.put('pending-' + n, rec.blob);                    // never lose a recording to a dropped connection
      const fd = new FormData();
      fd.append('token', this.token); fd.append('stage', String(n)); fd.append('duration', String(rec.duration));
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
    if (r && r.passed) return { key: 'done', label: 'مكتملة' };
    if (!unlocked(n)) return { key: 'locked', label: 'لم تبدأ' };
    if (r && r.attempts && r.attempts.length) return { key: 'failed', label: 'لم يتم اجتيازها' };
    return { key: 'current', label: 'قيد التنفيذ' };
  }

  /* ======================= small UI helpers ======================= */
  const modal = document.createElement('div');
  modal.className = 'rc-modal'; modal.hidden = true; modal.dir = 'rtl'; modal.lang = 'ar';
  document.body.appendChild(modal);
  let lastFocus = null;
  function openModal(html, cls) {
    lastFocus = document.activeElement;
    modal.className = 'rc-modal ' + (cls || '');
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

  const badgeImg = (n, cls) => { const b = BADGES[n - 1]; return `<img class="${cls || ''}" src="${esc(b.img)}" alt="${esc(b.name)}" width="200" height="200" loading="lazy">`; };
  const modeNote = () => ONLINE
    ? `<p class="rc-mode rc-mode--on">${svg(I.check)}<span>التقييم يتم على الخادم بالذكاء الاصطناعي، والنتائج محفوظة في قاعدة بيانات مشتركة وتظهر للجميع في لوحة الأبطال.</span></p>`
    : `<p class="rc-mode">${svg(I.spark)}<span><b>وضع التدريب على هذا الجهاز:</b> يقيّم المتصفح قراءتك بخدمة التعرّف على الكلام المدمجة فيه، ويحفظ تقدّمك على هذا الجهاز فقط. لوحة الأبطال المشتركة تعمل بعد ربط قاعدة البيانات.</span></p>`;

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
    if (!ONLINE) body = `<p class="rc-board__empty">لوحة الأبطال العامة مشتركة بين جميع الزوار، وتبدأ بالعمل بعد ربط قاعدة البيانات السحابية للمسابقة. لا نعرض أي نتائج تجريبية أو وهمية.</p>`;
    else if (rows === undefined) body = `<p class="rc-board__empty">جاري تحميل لوحة الأبطال…</p>`;
    else if (rows === null) body = `<p class="rc-board__empty">تعذّر تحميل لوحة الأبطال الآن. سنحاول مجددًا تلقائيًا.</p>`;
    else if (!rows.length) body = `<p class="rc-board__empty">لا يوجد متسابقون بعد — كن أول من يجتاز مرحلة ويتصدّر اللوحة!</p>`;
    else body = `<ol class="rc-board__list">${rows.map((r, i) => `
      <li class="rc-board__row rc-board__row--${i + 1}">
        <span class="rc-board__rank">${i < 3 ? svg(I.trophy) : ''}<b>${i + 1}</b></span>
        <span class="rc-board__name"><bdi>${esc(r.name)}</bdi></span>
        <span class="rc-board__pts"><b>${r.total}</b><small>/ 600</small></span>
        <span class="rc-board__meta">${svg(I.medal)}${r.badges} / 6${r.completed_at ? ' · أكمل التحدي' : ''}</span>
      </li>`).join('')}</ol>`;
    return `<section class="rc-board" aria-labelledby="rcBoardT">
      <header class="rc-board__head"><span class="rc-board__icon">${svg(I.trophy)}</span><div><h2 id="rcBoardT">أبطال تحدي القراءة</h2>
      <p>أفضل خمسة متسابقين بمجموع النقاط، حتى لو اجتاز مرحلة واحدة. الترتيب: الأعلى نقاطًا، وعند التساوي الأسبق في الوصول إلى مجموعه.</p></div></header>
      ${body}</section>`;
  }

  function homeHtml() {
    const started = !!S.participant, n = nextStage();
    return `<section class="rc rc--home">
      <div class="rc-hero">
        <div class="rc-hero__text">
          <p class="rc-eyebrow">${svg(I.spark)}مسابقة تفاعلية من ست مراحل</p>
          <h1 class="rc-title">${esc(C.title)}</h1>
          <p class="rc-lead">اقرأ ستة نصوص عن متاحف المدينة المنورة بصوتك، ودَع الذكاء الاصطناعي يستمع إلى قراءتك ويقيّمها. اجمع النقاط والأوسمة، واحصل على ستة أفلام تعريفية بصوتك، ونافس على لوحة الأبطال.</p>
          <div class="rc-cta">
            ${started
              ? `<button type="button" class="btn btn--primary" data-act="stages">${svg(I.play, 'btn__icon')}<span>${S.completedAt ? 'إنجازاتي' : n ? `أكمل التحدي — المرحلة ${ORD[n]}` : 'المراحل'}</span></button>`
              : `<button type="button" class="btn btn--primary" data-act="begin">${svg(I.play, 'btn__icon')}<span>ابدأ التحدي</span></button>`}
            <button type="button" class="btn btn--ghost" data-act="board">${svg(I.trophy, 'btn__icon')}<span>لوحة المتصدرين</span></button>
            ${badgeCount() ? `<button type="button" class="btn btn--ghost" data-act="badges">${svg(I.medal, 'btn__icon')}<span>أوسمتي (${badgeCount()}/${TOTAL})</span></button>` : ''}
          </div>
          ${modeNote()}
        </div>
        ${heroArt()}
      </div>
      <ol class="rc-how">
        <li><b>١</b><span>اكتب اسمك ووافق على تسجيل صوتك</span></li>
        <li><b>٢</b><span>اقرأ نص المرحلة بصوت واضح</span></li>
        <li><b>٣</b><span>احصل على درجتك من 100 ووسام المرحلة</span></li>
        <li><b>٤</b><span>شاهد فيلم المتحف بصوتك ونزّله</span></li>
      </ol>
      <div id="rcBoardWrap">${boardHtml()}</div>
      ${ONLINE ? `<form class="rc-resume" data-form="resume"><label for="rcCode">${svg(I.key)}عندك رمز استعادة من جهاز آخر؟</label>
        <div><input id="rcCode" name="code" dir="ltr" autocomplete="off" placeholder="الصق الرمز هنا"><button class="btn btn--ghost" type="submit">استعادة</button></div></form>` : ''}
      ${started ? `<p class="rc-reset"><button type="button" class="rc-link" data-act="reset">بدء مشاركة جديدة باسم آخر</button></p>` : ''}
    </section>`;
  }

  function stagesHtml() {
    const p = passedCount(), n = nextStage();
    return `<section class="rc rc--stages">
      <header class="rc-top">
        <div class="rc-top__who"><span class="rc-top__avatar">${svg(I.mic)}</span><div><small>المتسابق</small><b><bdi>${esc(S.participant.name)}</bdi></b></div></div>
        <div class="rc-top__score"><small>النقاط</small><b>${points()}</b><span>/ 600</span></div>
        <div class="rc-top__acts">
          <button type="button" class="btn btn--ghost btn--sm" data-act="badges">${svg(I.medal, 'btn__icon')}<span>أوسمتي ${badgeCount()}/${TOTAL}</span></button>
          <button type="button" class="btn btn--ghost btn--sm" data-act="board">${svg(I.trophy, 'btn__icon')}<span>المتصدرون</span></button>
          ${ONLINE ? `<button type="button" class="btn btn--ghost btn--sm" data-act="code">${svg(I.key, 'btn__icon')}<span>رمز الاستعادة</span></button>` : ''}
        </div>
      </header>
      <div class="rc-progress" role="progressbar" aria-valuemin="0" aria-valuemax="${TOTAL}" aria-valuenow="${p}" aria-label="المراحل المكتملة">
        <span style="width:${(p / TOTAL) * 100}%"></span><b>${p} من ${TOTAL} مراحل</b></div>
      ${S.completedAt ? `<div class="rc-champ-banner">${badgeImg(6)}<div><b>${esc(C.champion)}</b><span>أكملت المراحل الست! شاهد إنجازاتك وأفلامك.</span></div>
        <button type="button" class="btn btn--primary" data-act="final">إنجازاتي</button></div>` : ''}
      <ol class="rc-path">
        ${STAGES.map(s => {
          const st = stageStatus(s.n), r = S.results[s.n], best = r && r.best;
          const btn = st.key === 'locked' ? `<span class="rc-stage__lock">${svg(I.lock)}اجتز المرحلة ${ORD[s.n - 1]} أولًا</span>`
            : `<button type="button" class="btn ${st.key === 'done' ? 'btn--ghost' : 'btn--primary'} btn--sm" data-act="open" data-n="${s.n}">${st.key === 'done' ? 'حسّن نتيجتك' : st.key === 'failed' ? 'أعد المحاولة' : 'ابدأ المرحلة'}</button>`;
          return `<li class="rc-stage rc-stage--${st.key}${s.n === n ? ' is-next' : ''}">
            <span class="rc-stage__node">${st.key === 'done' ? svg(I.check) : st.key === 'locked' ? svg(I.lock) : `<b>${s.n}</b>`}</span>
            <article class="rc-stage__card">
              <img class="rc-stage__poster" src="${esc(s.poster)}" alt="" loading="lazy" width="960" height="400">
              <div class="rc-stage__body">
                <p class="rc-stage__k">المرحلة ${ORD[s.n]} <span class="rc-chip rc-chip--${st.key}">${st.label}</span></p>
                <h3>${esc(s.title)}</h3>
                <p class="rc-stage__meta">${best ? `أفضل نتيجة: <b>${best.total}</b> / 100` : `${RS.words(s.text).length} كلمة`}</p>
                ${btn}
              </div>
              <span class="rc-stage__badge${S.badges[s.n] ? ' is-earned' : ''}" title="${esc(BADGES[s.n - 1].name)}">${badgeImg(s.n)}</span>
            </article>
          </li>`;
        }).join('')}
      </ol>
      <p class="rc-back-home"><button type="button" class="rc-link" data-act="home">العودة إلى صفحة التحدي</button></p>
    </section>`;
  }

  function resultHtml(res, n) {
    const r = S.results[n], best = r && r.best;
    const parts = [['pron', 'صحة نطق الكلمات'], ['clarity', 'وضوح الصوت وجودة القراءة'], ['adherence', 'الالتزام بالنص'], ['fluency', 'الطلاقة وسلاسة القراءة']];
    const kinds = { missed: 'لم تُقرأ', wrong: 'قُرئت بشكل مختلف', near: 'تحتاج وضوحًا' };
    const deg = Math.round(res.total * 3.6);
    return `<section class="rc-result ${res.passed ? 'is-pass' : 'is-fail'}" aria-live="polite">
      <div class="rc-result__head">
        <div class="rc-ring" style="--deg:${deg}deg"><b>${res.total}</b><small>من 100</small></div>
        <div>
          <p class="rc-result__state">${res.passed ? `${svg(I.check)} اجتزت المرحلة` : `لم تجتز المرحلة بعد`}</p>
          <h3>قراءة ${esc(res.level)}</h3>
          <p class="rc-result__sub">قرأت ${res.stats.coverage}% من النص · ${res.stats.wpm} كلمة في الدقيقة${best && best.total !== res.total ? ` · أفضل نتيجة لك هنا: <b>${best.total}</b>` : ''}</p>
          ${!res.passed ? `<p class="rc-result__rule">شرط الاجتياز: ${CFG.passScore} من 100 على الأقل مع قراءة النص كاملًا.</p>` : ''}
        </div>
      </div>
      <ul class="rc-bars">${parts.map(([k, l]) => `<li><span>${l}</span><b>${res.parts[k]} / ${res.max[k]}</b><i style="--w:${(res.parts[k] / res.max[k]) * 100}%"></i></li>`).join('')}</ul>
      ${res.improve.length ? `<div class="rc-words"><h4>كلمات تحتاج إلى تحسين</h4><ul>${res.improve.map(w => `<li class="rc-word rc-word--${w.kind}" title="${esc(kinds[w.kind])}${w.heard ? ' — سُمعت: ' + esc(w.heard) : ''}">${esc(w.word)}</li>`).join('')}</ul>
        <p class="rc-legend"><span class="rc-word rc-word--missed">لم تُقرأ</span><span class="rc-word rc-word--wrong">قُرئت بشكل مختلف</span><span class="rc-word rc-word--near">تحتاج وضوحًا</span></p></div>` : ''}
      <ul class="rc-notes">${res.notes.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <p class="rc-honest">يعتمد التقييم على ما يتعرّف عليه نظام تحويل الكلام إلى نص: يحكم على قراءة كل كلمة وصحتها، ولا يقيس مخارج الحروف بدقة. اختلاف اللهجة لا يُحتسب خطأً ما دامت الكلمة صحيحة ومفهومة.</p>
      <div class="rc-result__acts">
        <button type="button" class="btn btn--ghost" data-act="retry">${svg(I.redo, 'btn__icon')}<span>إعادة المحاولة</span></button>
        ${r && r.passed && !dictMode() ? `<button type="button" class="btn btn--ghost" data-act="make-video" data-n="${n}">${svg(I.film, 'btn__icon')}<span>${best && best.total !== res.total ? 'فيلمك بأفضل تسجيل لك' : 'أنتج فيلم المتحف بصوتك'}</span></button>` : ''}
        ${r && r.passed && n < TOTAL ? `<button type="button" class="btn btn--primary" data-act="open" data-n="${n + 1}">${svg(I.send, 'btn__icon')}<span>المرحلة ${ORD[n + 1]}</span></button>` : ''}
        ${r && r.passed && n === TOTAL && S.completedAt ? `<button type="button" class="btn btn--primary" data-act="final">${svg(I.trophy, 'btn__icon')}<span>إنجازاتي</span></button>` : ''}
      </div>
      ${dictMode() ? '' : `<div class="rc-video" data-video="${n}">${videoBlock(n)}</div>`}
    </section>`;
  }

  function readHtml() {
    const s = STAGES[ui.stage - 1], ph = ui.phase, dm = dictMode();
    const noSR = !ONLINE && !SR && !dm;
    const labels = { idle: 'جاهز للتسجيل', starting: 'جاري تشغيل الميكروفون…', recording: 'الميكروفون يعمل — اقرأ النص الآن', finishing: 'جاري إنهاء التسجيل…',
      recorded: dm ? 'انتهت القراءة — راجع ما التُقط ثم أرسله للتقييم' : 'انتهى التسجيل — استمع إليه ثم أرسله للتقييم', analyzing: 'جاري تحليل قراءتك…', done: 'اكتمل التقييم', error: 'حدثت مشكلة' };
    return `<section class="rc rc--read">
      <header class="rc-read__top">
        <button type="button" class="rc-link rc-back" data-act="stages">${svg(I.back)}المراحل</button>
        <div class="rc-read__title"><small>المرحلة ${ORD[s.n]} من ست</small><h2>${esc(s.title)}</h2></div>
        <span class="rc-read__badge${S.badges[s.n] ? ' is-earned' : ''}">${badgeImg(s.n)}</span>
      </header>
      <div class="rc-read__media"><img src="${esc(s.poster)}" alt="" width="960" height="400"></div>
      <article class="rc-text" lang="ar" dir="rtl"><p>${esc(s.text)}</p></article>
      <div class="rc-rec rc-rec--${ph}">
        <div class="rc-rec__status">
          <span class="rc-rec__dot" aria-hidden="true"></span>
          <span class="rc-rec__label" id="rcRecLabel">${labels[ph] || ''}</span>
          <span class="rc-rec__time" id="rcTime">${fmtClock(ui.recSeconds || 0)}</span>
        </div>
        ${dm ? (ph === 'recording' || ph === 'finishing' ? `<p class="rc-live" id="rcLive" aria-live="polite">${esc(liveText()) || 'ابدأ القراءة، وسيظهر ما يُلتقط هنا…'}</p>` : '')
          : `<canvas class="rc-rec__meter" id="rcMeter" width="600" height="56" aria-hidden="true"></canvas>`}
        ${ui.micBlocked && !dm ? micNote() : ''}
        ${ui.dictNote ? `<p class="rc-soft">${svg(I.mic)}<span>${esc(ui.dictNote)}</span></p>` : ''}
        ${ui.error ? `<p class="rc-error" role="alert">${esc(ui.error)}</p>` : ''}
        ${noSR ? `<p class="rc-soft">وضع التدريب يحتاج متصفحًا يدعم التعرّف على الكلام، مثل Google Chrome أو Microsoft Edge أو Safari الحديث.</p>` : ''}
        <div class="rc-rec__acts">
          ${ph === 'idle' || ph === 'error' || ph === 'done' ? `<button type="button" class="btn btn--primary rc-big" data-act="record"${noSR ? ' disabled' : ''}>${svg(I.mic, 'btn__icon')}<span>${ph === 'done' ? 'تسجيل محاولة جديدة' : 'ابدأ التسجيل'}</span></button>` : ''}
          ${ph === 'recording' ? `<button type="button" class="btn btn--primary rc-big rc-stop" data-act="finish">${svg(I.stop, 'btn__icon')}<span>إنهاء القراءة</span></button>` : ''}
          ${ph === 'starting' || ph === 'finishing' ? `<span class="rc-spinner" aria-hidden="true"></span>` : ''}
          ${ph === 'recorded' ? `${ui.rec && ui.rec.dictation ? `<div class="rc-heard"><small>ما التُقط من قراءتك:</small><p>${esc(ui.rec.heard)}</p></div>` : `<audio controls src="${esc(ui.recUrl)}" class="rc-audio"></audio>`}
            <div class="rc-rec__row"><button type="button" class="btn btn--ghost" data-act="record">${svg(I.redo, 'btn__icon')}<span>إعادة التسجيل</span></button>
            <button type="button" class="btn btn--primary" data-act="submit">${svg(I.send, 'btn__icon')}<span>أرسل للتقييم</span></button></div>` : ''}
          ${ph === 'analyzing' ? `<span class="rc-spinner" aria-hidden="true"></span>` : ''}
          ${ui.pending ? `<button type="button" class="btn btn--primary" data-act="submit">${svg(I.redo, 'btn__icon')}<span>أعد إرسال التسجيل</span></button>` : ''}
        </div>
        <p class="rc-rec__hint">نصيحة: اقرأ في مكان هادئ، وابدأ من أول النص إلى آخره دون تخطي أي سطر. مدة التسجيل القصوى 4 دقائق.</p>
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
    return `<p class="rc-soft">${svg(I.mic)}<span>${embedded
      ? 'التسجيل غير متاح في هذه المعاينة. جرّبه من متصفح Google Chrome أو Microsoft Edge على الكمبيوتر، ويعمل على كل الأجهزة بعد نشر الموقع على رابطه الخاص.'
      : 'الميكروفون غير متاح الآن. اسمح للموقع باستخدامه ثم اضغط «ابدأ التسجيل» مرة أخرى.'}</span>${embedded ? `<small class="rc-code" dir="ltr">${dictStatus}</small>` : ''}</p>`;
  }

  function finalHtml() {
    const total = points(), avg = total / TOTAL;
    const level = avg >= 90 ? 'أداء ممتاز' : avg >= 80 ? 'أداء جيد جدًا' : avg >= 70 ? 'أداء جيد' : 'أداء مقبول';
    const dur = S.completedAt && S.participant ? (new Date(S.completedAt) - new Date(S.participant.startedAt)) / 1000 : null;
    return `<section class="rc rc--final">
      <canvas class="rc-confetti" id="rcConfetti" aria-hidden="true"></canvas>
      <header class="rc-final__head">
        <p class="rc-eyebrow">${svg(I.trophy)}إنجازاتي في تحدي القراءة</p>
        <h1 class="rc-title">تهانينا يا <bdi>${esc(S.participant.name)}</bdi>!</h1>
        <p class="rc-lead">أكملت المراحل الست بنجاح، ونلت لقب <b>«${esc(C.champion)}»</b>.</p>
        <div class="rc-stats">
          <div><b>${total}</b><small>من 600 نقطة</small></div>
          <div><b>${level}</b><small>تقييم الأداء العام</small></div>
          <div><b>6 / 6</b><small>المراحل المكتملة</small></div>
          <div><b>${esc(fmtDur(dur))}</b><small>زمن إكمال التحدي</small></div>
        </div>
        <ul class="rc-final__badges">${BADGES.map(b => `<li>${badgeImg(b.n)}<span>${esc(b.name)}</span></li>`).join('')}</ul>
        <div class="rc-cta rc-cta--center">
          <button type="button" class="btn btn--primary" data-act="cert">${svg(I.cert, 'btn__icon')}<span>شهادة الإتمام (صورة)</span></button>
          <button type="button" class="btn btn--ghost" data-act="cert-pdf">${svg(I.print, 'btn__icon')}<span>طباعة الشهادة أو حفظها PDF</span></button>
          <button type="button" class="btn btn--ghost" data-act="share">${svg(I.share, 'btn__icon')}<span>مشاركة النتيجة</span></button>
          <button type="button" class="btn btn--ghost" data-act="board">${svg(I.trophy, 'btn__icon')}<span>لوحة المتصدرين</span></button>
        </div>
      </header>
      <h2 class="rc-final__h">أفلامك الستة بصوتك</h2>
      ${dictMode() ? `<p class="rc-soft">أفلام المتاحف بصوتك تحتاج تسجيلًا صوتيًا كاملًا، وهذه الصفحة تستقبل نص قراءتك فقط. ستعمل الأفلام بعد نشر الموقع على رابطه الخاص.</p>` : `
      <p class="rc-final__p">يُنتَج كل فيلم على جهازك من فيلم المتحف وأفضل تسجيل لك في مرحلته، ولا يُنشر لأحد.</p>
      <ol class="rc-films">${STAGES.map(s => `<li class="rc-film"><div class="rc-film__head"><b>المرحلة ${ORD[s.n]}</b><span>${esc(s.title)}</span><em>${(S.results[s.n] && S.results[s.n].best) ? S.results[s.n].best.total : '—'} / 100</em></div>
        <div class="rc-video" data-video="${s.n}">${videoBlock(s.n)}</div></li>`).join('')}</ol>`}
      <p class="rc-back-home"><button type="button" class="rc-link" data-act="stages">العودة إلى المراحل</button></p>
    </section>`;
  }

  function videoBlock(n) {
    const v = ui.videos[n], s = STAGES[n - 1];
    if (!v) return `<button type="button" class="btn btn--ghost btn--sm" data-act="make-video" data-n="${n}">${svg(I.film, 'btn__icon')}<span>أنتج الفيلم بصوتك</span></button>`;
    if (v.busy) return `<div class="rc-vprog"><span style="width:${Math.round(v.p * 100)}%"></span></div><p class="rc-vnote">جاري إنتاج الفيلم على جهازك (${Math.round(v.p * 100)}%)… أبقِ هذه الصفحة مفتوحة وظاهرة.</p>`;
    if (v.error) return `<p class="rc-error">${esc(v.error)}</p><button type="button" class="btn btn--ghost btn--sm" data-act="make-video" data-n="${n}">حاول مجددًا</button>`;
    const ext = v.blob.type.includes('mp4') ? 'mp4' : 'webm';
    return `<video class="rc-player" controls playsinline src="${esc(v.url)}" poster="${esc(s.poster)}"></video>
      <div class="rc-video__acts"><a class="btn btn--primary btn--sm" href="${esc(v.url)}" download="تحدي-القراءة-المرحلة-${n}.${ext}">${svg(I.down, 'btn__icon')}<span>تنزيل الفيلم</span></a>
      <small>المرحلة ${ORD[n]} · ${esc(s.title)} · ${(S.results[n] && S.results[n].best) ? S.results[n].best.total : ''} / 100${ext === 'webm' ? ' · صيغة WebM' : ''}</small></div>`;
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
  const fabHtml = () => S.participant && ui.screen !== 'read' ? `<button type="button" class="rc-fab" data-act="badges" aria-label="أوسمتي">${svg(I.medal)}<span>أوسمتي</span><b>${badgeCount()}/${TOTAL}</b></button>` : '';
  function go(screen, extra) { Object.assign(ui, { screen }, extra || {}); render(); window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); }
  function refreshVideo(n) { root.querySelectorAll(`[data-video="${n}"]`).forEach(el => { el.innerHTML = videoBlock(n); }); }

  /* ======================= modals ======================= */
  function nameModal() {
    openModal(`
      <button type="button" class="rc-modal__x" data-act="close-modal" aria-label="إغلاق">${svg(I.x)}</button>
      <h2 class="rc-modal__t">قبل أن تبدأ</h2>
      <form data-form="name" novalidate>
        <label class="rc-field"><span>اسم المتسابق</span><input name="name" maxlength="30" autocomplete="nickname" required autofocus placeholder="اكتب اسمك كما تحب أن يظهر"></label>
        <div class="rc-consent">
          <p>${svg(I.mic)}سيُسجَّل صوتك أثناء قراءة كل نص ويُحلَّل لتقييم قراءتك، وقد يُستخدم أفضل تسجيل لك لإنتاج فيلم خاص بك.</p>
          <ul>
            ${ONLINE
              ? `<li>يُرسَل التسجيل إلى خادم المسابقة لتحويله إلى نص وتقييمه، ويُحفظ بشكل خاص لا يطّلع عليه الزوار.</li><li>يظهر اسمك ومجموع نقاطك فقط في لوحة الأبطال إذا أكملت المراحل الست.</li>`
              : `<li>في وضع التدريب يحوّل المتصفح كلامك إلى نص عبر خدمة التعرّف على الكلام المدمجة فيه، ويبقى التسجيل وتقدّمك على هذا الجهاز.</li><li>لا يظهر اسمك في أي لوحة عامة في وضع التدريب.</li>`}
            <li>الأفلام تُنتَج على جهازك ولا تُنشر لأحد إلا إذا نزّلتها وشاركتها بنفسك.</li>
          </ul>
        </div>
        <p class="rc-error" data-err hidden></p>
        <div class="rc-modal__acts"><button type="submit" class="btn btn--primary">${svg(I.mic, 'btn__icon')}<span>أوافق وأبدأ التحدي</span></button></div>
      </form>`, 'rc-modal--form');
  }
  function badgesModal() {
    openModal(`
      <button type="button" class="rc-modal__x" data-act="close-modal" aria-label="إغلاق">${svg(I.x)}</button>
      <h2 class="rc-modal__t">أوسمتي <span class="rc-count">${badgeCount()} من ${TOTAL}</span></h2>
      ${S.completedAt ? `<p class="rc-champ">${svg(I.trophy)}لقبك: <b>${esc(C.champion)}</b></p>` : ''}
      <ul class="rc-badges">${BADGES.map(b => { const at = S.badges[b.n]; return `<li class="rc-badge${at ? ' is-earned' : ''}">
        ${badgeImg(b.n)}<b>${esc(b.name)}</b><span>${esc(b.need)}</span><small>${at ? `اكتُسب في ${esc(fmtDate(at))}` : `${svg(I.lock)}لم يُكتسب بعد`}</small></li>`; }).join('')}</ul>`, 'rc-modal--wide');
  }
  async function boardModal() {
    openModal(`<button type="button" class="rc-modal__x" data-act="close-modal" aria-label="إغلاق">${svg(I.x)}</button><div id="rcBoardModal">${boardHtml()}</div>`, 'rc-modal--wide');
    await loadBoard();
  }
  function celebrate(n) {
    const b = BADGES[n - 1], champ = S.completedAt && n === TOTAL;
    openModal(`
      <div class="rc-celebrate">
        <div class="rc-celebrate__glow" aria-hidden="true"></div>
        ${badgeImg(n, 'rc-celebrate__badge')}
        <h2>تهانينا!</h2>
        <p>حصلت على <b>${esc(b.name)}</b> بعد اجتياز المرحلة ${ORD[n]}.</p>
        ${champ ? `<p class="rc-champ">${svg(I.trophy)}وأكملت المراحل الست، ونلت لقب <b>«${esc(C.champion)}»</b>!</p>` : ''}
        <div class="rc-modal__acts">
          <button type="button" class="btn btn--ghost" data-act="close-modal">متابعة</button>
          ${champ ? `<button type="button" class="btn btn--primary" data-act="final">إنجازاتي</button>` : n < TOTAL ? `<button type="button" class="btn btn--primary" data-act="open" data-n="${n + 1}">المرحلة ${ORD[n + 1]}</button>` : ''}
        </div>
      </div>`, 'rc-modal--celebrate');
    if (!reduce) burst(modal.querySelector('.rc-modal__card'));
  }
  function codeModal() {
    const link = `${location.origin}${location.pathname}?resume=${encodeURIComponent(RemoteStore.token)}#/quiz`;
    openModal(`<button type="button" class="rc-modal__x" data-act="close-modal" aria-label="إغلاق">${svg(I.x)}</button>
      <h2 class="rc-modal__t">رمز الاستعادة</h2>
      <p>احتفظ بهذا الرابط لنفسك ولا تشاركه؛ به تكمل التحدي من أي جهاز دون فقدان تقدّمك.</p>
      <input class="rc-codebox" dir="ltr" readonly value="${esc(link)}">
      <div class="rc-modal__acts"><button type="button" class="btn btn--primary" data-act="copy-code">نسخ الرابط</button></div>`);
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
  let stream = null, rec = null, chunks = [], t0 = 0, tick = null, analyser = null, actx = null, recog = null, heard = [], recogErr = null, stopTimer = null;
  async function mic() {
    if (stream && stream.active) return stream;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('متصفحك لا يدعم تسجيل الصوت. جرّب متصفحًا حديثًا مثل Chrome أو Safari.');
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } });
    } catch (e) {
      throw new Error(e && (e.name === 'NotAllowedError' || e.name === 'SecurityError')
        ? 'لم يُسمح باستخدام الميكروفون. اسمح للموقع بالوصول إلى الميكروفون من إعدادات المتصفح، ثم حاول مجددًا.'
        : 'لم نتمكن من الوصول إلى الميكروفون. تأكد من توصيله وأنه غير مستخدم في تطبيق آخر.');
    }
    return stream;
  }
  const pickMime = () => ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/webm'].find(m => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || '';
  function startRecog() {
    heard = []; recogErr = null;
    if (ONLINE || !SR) return;
    recog = new SR(); recog.lang = 'ar-SA'; recog.continuous = true; recog.interimResults = false; recog.maxAlternatives = 1;
    recog.onresult = e => { for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) heard.push({ text: e.results[i][0].transcript, conf: e.results[i][0].confidence }); };
    recog.onerror = e => { if (e.error !== 'no-speech' && e.error !== 'aborted') recogErr = e.error; };
    recog.onend = () => { if (rec && rec.state === 'recording' && !recogErr) { try { recog.start(); } catch (x) {} } };
    try { recog.start(); } catch (x) { recogErr = 'start'; }
  }
  async function startRecording() {
    ui.error = ''; ui.result = null; ui.pending = false;
    try { await mic(); ui.micBlocked = false; } catch (e) { ui.phase = 'idle'; ui.micBlocked = true; render(); return; }
    chunks = [];
    const mime = pickMime();
    try { rec = new MediaRecorder(stream, mime ? { mimeType: mime, audioBitsPerSecond: 96000 } : undefined); }
    catch (e) { ui.phase = 'error'; ui.error = 'متصفحك لا يدعم تسجيل الصوت.'; render(); return; }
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
        ui.rec = { blob, duration, heard: heard.map(h => h.text).join(' '), confidence: heard.length ? heard.reduce((a, h) => a + (h.conf || 0), 0) / heard.length : 0, recogErr };
        ui.recUrl = URL.createObjectURL(blob);
        ui.phase = duration < 3 ? 'error' : 'recorded';
        if (duration < 3) ui.error = 'التسجيل قصير جدًا؛ اقرأ النص كاملًا ثم اضغط «إنهاء القراءة».';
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
      ui.error = R.recogErr === 'network' ? 'خدمة التعرّف على الكلام في المتصفح تحتاج اتصالًا بالإنترنت. تحقق من اتصالك وأعد المحاولة.'
        : R.recogErr === 'not-allowed' || R.recogErr === 'service-not-allowed' ? 'لم يسمح المتصفح بخدمة التعرّف على الكلام. اسمح بها ثم أعد المحاولة.'
        : 'تعذّر تحويل قراءتك إلى نص في هذا المتصفح. جرّب Google Chrome أو Microsoft Edge.';
      render(); return;
    }
    if (ONLINE && !navigator.onLine) { ui.pending = true; ui.phase = 'recorded'; ui.error = 'لا يوجد اتصال بالإنترنت. تسجيلك محفوظ، وأعد الإرسال عند عودة الاتصال.'; render(); return; }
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
      ui.error = (e && e.message ? e.message + ' ' : '') + 'تسجيلك محفوظ؛ اضغط «أعد إرسال التسجيل» للمحاولة مجددًا.';
      render();
    }
  }
  /* ---- dictation (only inside a Claude artifact page, where the page itself cannot open the microphone):
     the platform holds the mic, shows its own "Listening" control, and hands this page the words only — no sound.
     That is enough to score a practice reading; films need the sound, so they are not offered in this mode. ---- */
  // dictStatus, shown as a short code in the calm note so a screenshot tells us why dictation was not used:
  // A = this page has no window.claude (not inside a Claude artifact), B = still being set up, C = Claude does not
  // offer dictation in this window/device, D = it failed to load, R = ready
  let DICT = null, dictTried = false, dictStatus = 'A', dictText = '', dictPartial = '', dictNoLang = false;
  const dictMode = () => !!DICT && !ONLINE;
  const liveText = () => { const t = (dictText + ' ' + dictPartial).trim(); return t.length > 260 ? '…' + t.slice(-260) : t; };
  function initDict() {
    if (dictTried || !window.claude || typeof window.claude.use !== 'function') return;
    dictTried = true; dictStatus = 'B';
    let p; try { p = window.claude.use('dictation'); } catch (e) { dictStatus = 'D'; return; }
    Promise.resolve(p).then(d => {
      if (!d) { dictStatus = 'C'; if (ui.screen === 'read' && ui.micBlocked) render(); return; }
      DICT = d; dictStatus = 'R';
      d.onFinal(({ text }) => { dictText += text || ''; showLive(); });
      d.onPartial(({ text }) => { dictPartial = text || ''; showLive(); });
      d.onState(({ state }) => { if (state === 'idle' && ui.phase === 'recording') finishDictation(); });   // the viewer pressed Stop, or left the page
      if (ui.screen === 'read' && (ui.phase === 'idle' || ui.micBlocked)) { ui.micBlocked = false; ui.dictNote = ''; render(); }
    }).catch(() => { dictStatus = 'D'; if (ui.screen === 'read' && ui.micBlocked) render(); });
  }
  function showLive() { const el = document.getElementById('rcLive'); if (el) el.textContent = liveText() || 'ابدأ القراءة، وسيظهر ما يُلتقط هنا…'; }
  function startDictation() {
    // start() must run straight from the click, before anything is awaited
    const p = DICT.start(dictNoLang ? undefined : { language: 'ar' });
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
      if (code === 'unavailable' && !dictNoLang) { dictNoLang = true; ui.dictNote = 'اضغط «ابدأ التسجيل» مرة أخرى.'; }
      else ui.dictNote = ({
        not_granted: 'لم يُسمح باستخدام الميكروفون لهذه الصفحة. يمكنك السماح به من قائمة الأذونات في أعلى الصفحة، ثم اضغط «ابدأ التسجيل».',
        dismissed: 'اضغط «ابدأ التسجيل» ثم اختر السماح باستخدام الميكروفون.',
        rate_limited: 'الميكروفون مشغول الآن. انتظر لحظات ثم اضغط «ابدأ التسجيل».',
        unavailable: 'التسجيل غير متاح لحسابك أو متصفحك هنا. جرّب Google Chrome على الكمبيوتر.',
        stopped: ''
      })[code] ?? 'تعذّر تشغيل الميكروفون الآن. اضغط «ابدأ التسجيل» مرة أخرى.';
      ui.phase = 'idle'; render();
    });
  }
  async function finishDictation() {
    if (ui.phase !== 'recording') return;
    clearInterval(tick); clearTimeout(stopTimer);
    const duration = (performance.now() - t0) / 1000;
    ui.phase = 'finishing'; render();
    try { await DICT.stop(); } catch (e) {}
    const heardTxt = (dictText + ' ' + dictPartial).trim();
    ui.rec = { blob: null, duration, heard: heardTxt, confidence: 0, recogErr: null, dictation: true };
    if (duration < 3) { ui.phase = 'error'; ui.error = 'التسجيل قصير جدًا؛ اقرأ النص كاملًا ثم اضغط «إنهاء القراءة».'; }
    else if (!heardTxt) { ui.phase = 'idle'; ui.dictNote = 'لم يُلتقط أي كلام. اقترب من الميكروفون واقرأ بصوت واضح، ثم اضغط «ابدأ التسجيل».'; }
    else ui.phase = 'recorded';
    render();
  }

  function stopAll() {
    clearInterval(tick); clearTimeout(stopTimer);
    if (DICT && (ui.phase === 'starting' || ui.phase === 'recording' || ui.phase === 'finishing')) { DICT.stop().catch(() => {}); ui.phase = 'idle'; }
    ui.dictNote = '';
    if (rec && rec.state === 'recording') { rec.onstop = null; try { rec.stop(); } catch (e) {} }
    if (recog) { try { recog.abort(); } catch (e) {} recog = null; }
    if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; }
    if (ui.phase === 'recording') ui.phase = 'idle';
  }

  /* ======================= film: stage clip + best recording (made on this device) ======================= */
  async function makeVideo(n) {
    const s = STAGES[n - 1];
    ui.videos[n] = { busy: true, p: 0 }; refreshVideo(n);
    try {
      if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) throw new Error('متصفحك لا يدعم إنتاج الفيديو. جرّب Google Chrome أو Microsoft Edge على الكمبيوتر.');
      const audioBlob = await Store.audio(n);
      if (!audioBlob && dictMode()) throw new Error('الفيلم بصوتك يحتاج تسجيلًا صوتيًا، وهذه الصفحة تستقبل نص قراءتك فقط.');
      if (!audioBlob) throw new Error('لم نجد تسجيلك المعتمد لهذه المرحلة على هذا الجهاز. سجّل المرحلة مرة أخرى.');
      const blob = await compose({ clip: s.clip, audio: audioBlob, n, title: s.title, name: S.participant.name, score: S.results[n].best.total, onProgress: p => { ui.videos[n].p = p; refreshVideo(n); } });
      ui.videos[n] = { blob, url: URL.createObjectURL(blob) };
      if (ONLINE) RemoteStore.call('video', { token: RemoteStore.token, stage: n }).catch(() => {});
    } catch (e) { ui.videos[n] = { error: e.message || 'تعذّر إنتاج الفيلم.' }; }
    refreshVideo(n);
  }
  async function compose({ clip, audio, n, title, name, score, onProgress }) {
    const W = 1280, H = 720;
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const buf = await ctx.decodeAudioData(await audio.arrayBuffer());
    const v = document.createElement('video');
    v.src = clip; v.muted = true; v.playsInline = true; v.preload = 'auto'; v.crossOrigin = 'anonymous';
    await new Promise((res, rej) => { v.onloadeddata = res; v.onerror = () => rej(new Error('تعذّر تحميل فيلم المرحلة.')); v.load(); });
    // fit the clip to the reading: gentle speed change (±20%), then freeze on the last frame or end with a fade
    const rate = Math.max(0.8, Math.min(1.25, v.duration / buf.duration));
    v.playbackRate = rate;
    const total = buf.duration + 1.4;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d');
    await document.fonts.load('700 40px "IBM Plex Sans Arabic"').catch(() => {});
    await document.fonts.load('700 40px "Amiri"').catch(() => {});
    const dest = ctx.createMediaStreamDestination();
    const src = ctx.createBufferSource(); src.buffer = buf; src.connect(dest);
    const out = cv.captureStream(30);
    out.addTrack(dest.stream.getAudioTracks()[0]);
    const mime = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'].find(m => MediaRecorder.isTypeSupported(m)) || '';
    const mr = new MediaRecorder(out, mime ? { mimeType: mime, videoBitsPerSecond: 3500000, audioBitsPerSecond: 128000 } : undefined);
    const parts = []; mr.ondataavailable = e => { if (e.data && e.data.size) parts.push(e.data); };
    const done = new Promise(res => { mr.onstop = res; });
    function draw(t) {
      const vw = v.videoWidth || W, vh = v.videoHeight || H, sc = Math.max(W / vw, H / vh);
      g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
      g.drawImage(v, (W - vw * sc) / 2, (H - vh * sc) / 2, vw * sc, vh * sc);
      const grd = g.createLinearGradient(0, H - 170, 0, H); grd.addColorStop(0, 'rgba(0,0,0,0)'); grd.addColorStop(1, 'rgba(8,30,22,.85)');
      g.fillStyle = grd; g.fillRect(0, H - 170, W, 170);
      g.direction = 'rtl'; g.textAlign = 'right'; g.fillStyle = '#FBE7A1';
      g.font = '700 22px "IBM Plex Sans Arabic", Tahoma, sans-serif'; g.fillText(`تحدي القراءة · المرحلة ${ORD[n]}`, W - 48, H - 96);
      g.fillStyle = '#FFFFFF'; g.font = '700 34px "Amiri", serif'; g.fillText(title, W - 48, H - 52);
      g.textAlign = 'left'; g.direction = 'rtl'; g.font = '500 22px "IBM Plex Sans Arabic", Tahoma, sans-serif'; g.fillStyle = '#F7F2E7';
      g.fillText(`بصوت: ${name} · ${score}/100`, 48, H - 52);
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
    const g = cv.getContext('2d');
    await Promise.all(['700 80px "Amiri"', '400 40px "Amiri"', '600 40px "IBM Plex Sans Arabic"'].map(f => document.fonts.load(f).catch(() => {})));
    g.fillStyle = '#F7F2E7'; g.fillRect(0, 0, W, H);
    const rg = g.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 1100); rg.addColorStop(0, 'rgba(255,255,255,.7)'); rg.addColorStop(1, 'rgba(214,163,46,.10)');
    g.fillStyle = rg; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#174B37'; g.lineWidth = 18; g.strokeRect(40, 40, W - 80, H - 80);
    g.strokeStyle = '#D6A32E'; g.lineWidth = 5; g.strokeRect(74, 74, W - 148, H - 148);
    g.lineWidth = 2; g.strokeRect(92, 92, W - 184, H - 184);
    const star = (x, y, r) => { g.save(); g.translate(x, y); g.fillStyle = '#D6A32E'; for (let k = 0; k < 2; k++) { g.save(); g.rotate(k * Math.PI / 4); g.fillRect(-r, -r, 2 * r, 2 * r); g.restore(); } g.fillStyle = '#174B37'; g.beginPath(); g.arc(0, 0, r * 0.62, 0, Math.PI * 2); g.fill(); g.restore(); };
    [[150, 150], [W - 150, 150], [150, H - 150], [W - 150, H - 150]].forEach(([x, y]) => star(x, y, 34));
    try { const logo = await loadImg('assets/brand/logo-mark.jpg'); const lh = 230, lw = lh * logo.width / logo.height; g.drawImage(logo, (W - lw) / 2, 120, lw, lh); } catch (e) {}
    g.direction = 'rtl'; g.textAlign = 'center';
    g.fillStyle = '#174B37'; g.font = '700 96px "Amiri", serif'; g.fillText('شهادة إتمام تحدي القراءة', W / 2, 470);
    g.fillStyle = '#5b4a2a'; g.font = '400 44px "Amiri", serif'; g.fillText('تشهد مبادرة «متاحفنا تنطق بهويتنا» بأنّ', W / 2, 570);
    g.fillStyle = '#9A6A12'; g.font = '700 120px "Amiri", serif'; g.fillText(S.participant.name, W / 2, 720);
    g.strokeStyle = '#D6A32E'; g.lineWidth = 3; g.beginPath(); g.moveTo(W / 2 - 420, 760); g.lineTo(W / 2 + 420, 760); g.stroke();
    g.fillStyle = '#2b2b2b'; g.font = '400 46px "Amiri", serif';
    g.fillText(`أتمّ المراحل الست في تحدي القراءة بنتيجة ${points()} من 600 نقطة`, W / 2, 850);
    g.fillText(`ونال لقب «${C.champion}»`, W / 2, 920);
    const imgs = await Promise.all(BADGES.map(b => loadImg(b.img).catch(() => null)));
    const bs = 150, gap = 40, bx = (W - (bs * 6 + gap * 5)) / 2;
    imgs.forEach((im, i) => { if (im) g.drawImage(im, W - bx - bs - i * (bs + gap), 980, bs, bs); });
    let hijri = '', greg = '';
    const d = new Date(S.completedAt || Date.now());
    try { hijri = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }).format(d); } catch (e) {}
    greg = fmtDate(d.toISOString());
    g.fillStyle = '#174B37'; g.font = '600 36px "IBM Plex Sans Arabic", sans-serif';
    g.fillText(`تاريخ الإتمام: ${hijri}${hijri && greg ? ' — ' : ''}${greg}`, W / 2, 1230);
    g.fillStyle = '#7a6a4a'; g.font = '400 30px "IBM Plex Sans Arabic", sans-serif';
    g.fillText('مبادرة «متاحفنا تنطق بهويتنا» — المدينة المنورة', W / 2, 1290);
    return new Promise(res => cv.toBlob(res, 'image/png'));
  }
  async function downloadCert(pdf) {
    const blob = await certificate(); const url = URL.createObjectURL(blob);
    if (!pdf) { const a = document.createElement('a'); a.href = url; a.download = 'شهادة-تحدي-القراءة.png'; document.body.appendChild(a); a.click(); a.remove(); return; }
    const w = window.open('', '_blank');
    if (!w) { const a = document.createElement('a'); a.href = url; a.download = 'شهادة-تحدي-القراءة.png'; a.click(); return; }
    w.document.write(`<!doctype html><html lang="ar" dir="rtl"><head><title>شهادة تحدي القراءة</title><style>@page{size:A4 landscape;margin:0}html,body{margin:0;height:100%}img{width:100%;height:100%;object-fit:contain}</style></head><body><img src="${url}" onload="setTimeout(function(){print()},300)"></body></html>`);
    w.document.close();
  }
  async function share() {
    const text = `أتممتُ «تحدي القراءة» في مبادرة «متاحفنا تنطق بهويتنا» وقرأت ستة نصوص عن متاحف المدينة المنورة بنتيجة ${points()} من 600، ونلت لقب «${C.champion}».`;
    const url = `${location.origin}${location.pathname}#/quiz`;
    try { if (navigator.share) { await navigator.share({ title: 'تحدي القراءة', text, url }); return; } } catch (e) { return; }
    try { await navigator.clipboard.writeText(`${text}\n${url}`); toast('نُسخ نص المشاركة، الصقه حيث تريد.'); } catch (e) { toast(text); }
  }
  function toast(msg) {
    const t = document.createElement('div'); t.className = 'rc-toast'; t.setAttribute('role', 'status'); t.textContent = msg; t.dir = 'rtl';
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
    } catch (e) { err.hidden = false; err.textContent = e.message || 'تعذّر بدء التحدي.'; btn.disabled = false; }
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
        else if (dictStatus === 'B' && !ONLINE) { ui.micBlocked = false; ui.dictNote = 'جاري تجهيز الميكروفون… اضغط «ابدأ التسجيل» مرة أخرى بعد لحظات.'; render(); }
        else await startRecording();
        break;
      case 'finish': if (dictMode()) finishDictation(); else finishRecording(); break;
      case 'submit': submit(); break;
      case 'retry': Object.assign(ui, { phase: 'idle', result: null, error: '', rec: null }); render(); break;
      case 'badges': badgesModal(); break;
      case 'board': boardModal(); break;
      case 'code': codeModal(); break;
      case 'copy-code': try { await navigator.clipboard.writeText(modal.querySelector('.rc-codebox').value); toast('نُسخ رابط الاستعادة.'); } catch (x) { modal.querySelector('.rc-codebox').select(); } break;
      case 'close-modal': closeModal(); break;
      case 'final': closeModal(); go('final'); break;
      case 'make-video': makeVideo(n); break;
      case 'cert': downloadCert(false); break;
      case 'cert-pdf': downloadCert(true); break;
      case 'share': share(); break;
      case 'reset':
        if (confirm('سيبدأ هذا مشاركة جديدة، وسيُحذف تقدّمك الحالي من هذا الجهاز. هل تريد المتابعة؟')) { await Store.reset(); S = emptyState(); ui.videos = {}; go('home'); }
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
      try { S = await RemoteStore.resume(decodeURIComponent(code)); go('stages'); toast('استُعيدت مشاركتك.'); } catch (x) { toast('رمز الاستعادة غير صحيح.'); }
    }
  });

  /* ======================= lifecycle ======================= */
  let loaded = false;
  initDict();
  async function enter() {
    initDict();
    root.setAttribute('dir', 'rtl'); root.setAttribute('lang', 'ar');
    if (!loaded) {
      loaded = true;
      const q = new URLSearchParams(location.search).get('resume');
      if (q && ONLINE) {
        try { S = await RemoteStore.resume(q); ui.screen = 'stages'; } catch (e) { toast('رابط الاستعادة غير صحيح أو منتهي.'); }
        history.replaceState(null, '', location.pathname + location.hash);
      } else {
        try { S = await Store.load(); } catch (e) { S = emptyState(); toast('تعذّر تحميل تقدّمك الآن؛ تحقّق من الاتصال.'); }
      }
      if (ONLINE) {                                   // a recording that never reached the server
        for (const s of STAGES) { const p = await IDB.get('pending-' + s.n); if (p) { Object.assign(ui, { screen: 'read', stage: s.n, phase: 'recorded', pending: true, rec: { blob: p, duration: 0 }, recUrl: URL.createObjectURL(p), error: 'وجدنا تسجيلًا لم يُرسَل بعد. أعد إرساله للتقييم.' }); break; } }
      }
    }
    render(); startBoard();
  }
  function leave() { stopAll(); stopBoard(); closeModal(); }
  App.onRoute(view => { if (view === 'quiz') enter(); else leave(); });
  if (App.view && App.view() === 'quiz') enter();
  window.addEventListener('online', () => { if (ui.pending && App.view() === 'quiz') { ui.error = 'عاد الاتصال — أعد إرسال تسجيلك.'; render(); } });
})(window.App);
