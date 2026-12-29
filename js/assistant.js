/* «دليل طيبة الذكي» — global assistant, mounted once for the whole site (every view, every language).
   Current engine: LOCAL and free. It understands questions in the six languages and answers ONLY from the
   site's own verified content (i18n texts + data/museums.js + data/sections.js). It never invents facts:
   anything it cannot match gets an honest "I don't have confirmed information".
   Future engine: set window.ASSISTANT_CONFIG = { endpoint: 'https://…' } to a server-side proxy that holds the
   AI key (never put a key in this file). The proxy receives { question, lang, context } and returns { answer }.
   If the endpoint is missing or fails, the local engine answers. */
(function (App) {
  'use strict';
  if (window.__taibahMounted) return;          // never two assistants
  window.__taibahMounted = true;

  const CONFIG = Object.assign({ endpoint: null }, window.ASSISTANT_CONFIG || {});
  const STORE_KEY = 'mt-chat-v1';
  const t = (k, v) => App.t(k, v);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const svg = p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  const ICON = {
    guide: svg('<path d="M6 20.5V11a6 6 0 0 1 12 0v9.5"/><path d="M3.8 20.5h16.4"/><path d="m12 8.6 1 2.2 2.2 1-2.2 1-1 2.2-1-2.2-2.2-1 2.2-1z"/>'),
    close: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
    reset: svg('<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3M4.5 4.5v4.2h4.2"/>'),
    send: svg('<path d="M4 12h15M13 6l6 6-6 6"/>'),
    info: svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>'),
    spark: svg('<path d="M12 3.5 13.8 9l5.7 1.8-5.7 1.9L12 18.2l-1.8-5.5-5.7-1.9L10.2 9z"/>')
  };

  /* ---------------- text normalisation (Arabic, Urdu, accents, case) ---------------- */
  function norm(s) {
    return String(s || '').toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0654\u0655\u06ea-\u06ed]/g, '')
      .replace(/[ـ]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ة|ۃ/g, 'ه').replace(/[ىیےئ]/g, 'ي').replace(/ؤ/g, 'و')
      .replace(/ک/g, 'ك').replace(/[ہھۂ]/g, 'ه')
      .replace(/[؟?!.,،؛;:()«»"“”'’\-–—]/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }
  const isLatin = s => /^[a-z0-9 '-]+$/.test(s);
  function has(q, kw) {
    if (!isLatin(kw)) return q.includes(kw);
    const re = kw.length <= 3 ? new RegExp(`(^|[^a-z])${kw}([^a-z]|$)`) : new RegExp(`(^|[^a-z])${kw}`);
    return re.test(q);
  }

  /* ---------------- intents: keywords in the six languages ---------------- */
  const RAW = {
    salam: ['السلام عليكم', 'سلام عليكم', 'السلام', 'assalam', 'salam', 'السلام علیکم'],
    greet: ['مرحبا', 'اهلا', 'هلا', 'صباح الخير', 'مساء الخير', 'hello', 'hi', 'hey', 'good morning', 'bonjour', 'salut', 'bonsoir', 'hola', 'buenos dias', 'buenas', 'ہیلو', 'آداب', '你好', '您好'],
    thanksReply: ['شكرا', 'مشكور', 'يعطيك العافيه', 'جزاك الله', 'تسلم', 'thank', 'merci', 'gracias', 'شکریہ', 'جزاک اللہ', '谢谢', '感谢'],
    self: ['من انت', 'وش انت', 'ايش انت', 'عرف بنفسك', 'عرفني بنفسك', 'دليل طيبه', 'اسمك', 'who are you', 'your name', 'what are you', 'qui es tu', 'qui etes vous', 'ton nom', 'quien eres', 'como te llamas', 'آپ کون', 'تم کون', 'آپ کا نام', '你是谁', '你叫什么'],
    about: ['المبادره', 'مبادره', 'فكره الموقع', 'عن الموقع', 'ما هو الموقع', 'متاحفنا تنطق', 'initiative', 'about the site', 'what is this', 'iniciativa', 'a propos', 'منصوبہ', 'منصوبے', 'تعارف', '倡议', '介绍'],
    story: ['قصه المبادره', 'قصه الموقع', 'قصتكم', 'كيف بدات', 'كيف بدا', 'كيف نشات', 'نشاه المبادره', 'بدايه المبادره', 'فكره المبادره', 'من وين جت الفكره', 'how did it start', 'how did it begin', 'how did the initiative', 'story of the initiative', 'initiative s story', 'story', 'comment l initiative', 'comment a commence', 'histoire de l initiative', 'histoire du projet', 'historia de la iniciativa', 'como empezo', 'como comenzo', 'اقدام کی کہانی', 'کہانی', 'آغاز کیسے', 'کیسے شروع', '倡议的故事', '如何开始', '怎么开始', '故事'],
    goals: ['اهداف', 'هدف', 'رساله المبادره', 'goal', 'aim', 'objective', 'mission', 'objectif', 'objetivo', 'meta', 'mision', 'مقاصد', 'مقصد', 'ہدف', '目标', '使命', '宗旨'],
    competition: ['المسابقه', 'مسابقه', 'ترسيخ القيم', 'الهويه الوطنيه', 'المدرسه', 'مدرسه', 'ثانويه', 'competition', 'contest', 'school', 'concours', 'ecole', 'lycee', 'concurso', 'escuela', 'instituto', 'مقابلہ', 'مقابلے', 'اسکول', '竞赛', '比赛', '学校', '中学'],
    who: ['من صمم', 'من سوى', 'من عمل', 'من اعد', 'من صنع', 'من سوا', 'الطلاب', 'المشاركين', 'الفريق', 'المشرف', 'who made', 'who built', 'who created', 'team', 'students', 'participants', 'supervisor', 'qui a fait', 'qui a cree', 'equipe', 'eleves', 'quien hizo', 'quien creo', 'equipo', 'alumnos', 'participantes', 'کس نے', 'ٹیم', 'طلبہ', 'شرکاء', '谁做', '谁制作', '团队', '学生', '参与者'],
    museums: ['المتاحف', 'متاحف', 'متحف', 'كم متحف', 'museum', 'musee', 'museo', 'عجائب گھر', 'میوزیم', '博物馆'],
    map: ['الخريطه', 'خريطه', 'الخارطه', 'كيف استخدم', 'كيف اتنقل', 'طريقه الاستخدام', 'map', 'navigate', 'how to use', 'how do i use', 'carte', 'utiliser', 'mapa', 'usar', 'نقشہ', 'نقشے', 'استعمال', '地图', '怎么用', '如何使用'],
    videos: ['فيديو', 'الفيديوهات', 'فيديوهات', 'افلام', 'فلم', 'مقطع', 'video', 'film', 'watch', 'pelicula', 'ویڈیو', 'فلم', '视频', '影片'],
    live: ['جوله افتراضيه', 'الجوله الافتراضيه', 'الجوله', 'جوله', 'اتجول', 'تجول', 'امشي داخل', 'virtual tour', 'tour', 'walk inside', 'visite virtuelle', 'recorrido virtual', 'ورچوئل', '虚拟', '游览', 'الكاميرا', 'كاميرا', 'بث مباشر', 'البث', 'مباشر', 'camera', 'live', 'stream', 'camara', 'en direct', 'directo', 'کیمرا', 'براہ راست', '摄像', '直播', '实时'],
    quiz: ['تحدي القراءه', 'تحدي', 'القراءه', 'اقرا', 'المسابقه التفاعليه', 'مسابقه', 'اختبار', 'reading challenge', 'challenge', 'défi', 'reto', 'چیلنج', '朗读', '挑战', 'الاسئله', 'نقاط', 'اوسمه', 'وسام', 'لعبه', 'quiz', 'game', 'points', 'badges', 'jeu', 'juego', 'puntos', 'insignias', 'کوئز', 'کھیل', '测验', '游戏', '积分', '徽章', '互动竞赛'],
    thanks: ['الشكر والتقدير', 'شكر وتقدير', 'acknowledg', 'credits', 'remerciements', 'agradecimientos', 'شکریہ و اعتراف', '致谢'],
    sources: ['المصادر', 'مصادر', 'مراجع', 'مصدر', 'source', 'reference', 'fuentes', 'referencias', 'ماخذ', 'حوالہ', '来源', '参考'],
    booking: ['حجز', 'احجز', 'تذكره', 'تذاكر', 'book', 'ticket', 'reserve', 'reservation', 'billet', 'reservar', 'reserva', 'entrada', 'بکنگ', 'ٹکٹ', '预订', '门票', '订票'],
    hours: ['مواعيد', 'الدوام', 'ساعات العمل', 'متى يفتح', 'يفتح', 'يقفل', 'سعر', 'كم سعر', 'اسعار', 'بكم', 'رسوم', 'مجاني', 'how much', 'free entry', 'hours', 'opening', 'open', 'price', 'cost', 'fee', 'horaires', 'ouvert', 'prix', 'tarif', 'horario', 'abre', 'precio', 'tarifa', 'اوقات', 'قیمت', 'فیس', '开放时间', '几点', '价格', '票价', '费用'],
    lang: ['اللغه', 'لغه', 'لغات', 'ترجمه', 'انجليزي', 'language', 'translate', 'langue', 'idioma', 'زبان', '语言', '翻译'],
    theme: ['الوضع الليلي', 'الليلي', 'النهاري', 'داكن', 'dark', 'light mode', 'theme', 'mode sombre', 'sombre', 'modo oscuro', 'oscuro', 'رات کا انداز', 'دن کا انداز', '深色', '浅色', '夜间'],
    sections: ['الاقسام', 'اقسام', 'محتويات', 'القائمه', 'sections', 'section', 'menu', 'pages', 'rubriques', 'secciones', 'حصے', 'حصوں', '栏目', '菜单']
  };
  const BOOST = { hours: 2.2, quiz: 1.2, story: 1.6, thanks: 1.3, self: 1.4, goals: 3 };
  const KW = {};
  Object.keys(RAW).forEach(k => { KW[k] = RAW[k].map(norm); });

  /* ---------------- smarter matching: Arabic prefixes/suffixes, plurals, small typos ---------------- */
  const KB = window.ASSISTANT_KB || { FACETS: {}, STR: {}, Q: {}, HOURS: {}, DAYS: [], NOW: [], TODAY: [], TOMORROW: [], GENERAL: [], STOP: [] };
  const HAN = /[\u3400-\u9fff]/;
  const AR = /^[\u0600-\u06ff]+$/;
  const PREF = ['وال', 'بال', 'فال', 'كال', 'لل', 'ال', 'و', 'ب', 'ل', 'ف', 'ك'];
  const SUFF = ['ات', 'ين', 'ون', 'ها', 'هم', 'ه'];
  function stemSuffix(x) {
    if (!AR.test(x)) return x;
    for (const s of SUFF) if (x.endsWith(s) && x.length - s.length >= 3) return x.slice(0, -s.length);
    return x;
  }
  function variants(tok) {
    const v = new Set([tok]);
    if (AR.test(tok)) PREF.forEach(p => { if (tok.startsWith(p) && tok.length - p.length >= 2) v.add(tok.slice(p.length)); });
    else if (/^[a-z]+s$/.test(tok) && tok.length > 3) v.add(tok.slice(0, -1));
    [...v].forEach(x => v.add(stemSuffix(x)));
    return v;
  }
  function lev1(a, b) {                       // edit distance ≤ 1
    if (a === b) return true;
    const la = a.length, lb = b.length;
    if (Math.abs(la - lb) > 1) return false;
    let i = 0, j = 0, d = 0;
    while (i < la && j < lb) {
      if (a[i] === b[j]) { i++; j++; continue; }
      if (++d > 1) return false;
      if (la > lb) i++; else if (lb > la) j++; else { i++; j++; }
    }
    return d + (la - i) + (lb - j) <= 1;
  }
  function analyze(text) {
    const q = norm(text);
    const toks = q.split(' ').filter(Boolean);
    return { q, toks, tv: toks.map(variants) };
  }
  // does the question contain this (normalised) keyword?
  function hit(A, kw, fuzzy) {
    if (!kw) return false;
    if (HAN.test(kw)) return A.q.includes(kw);
    if (kw.includes(' ')) return isLatin(kw) ? has(A.q, kw) : A.q.includes(kw);
    if (isLatin(kw) && has(A.q, kw)) return true;
    const kv = variants(kw);
    for (const v of A.tv) for (const x of v) {
      if (kv.has(x)) return true;
      if (!isLatin(kw) && kw.length >= 5 && x.startsWith(kw)) return true;
      if (fuzzy && x.length >= 5 && lev1(x, kw)) return true;
    }
    return false;
  }
  const N = list => (list || []).map(norm).filter(Boolean);
  const KBN = { FACETS: {}, NOW: N(KB.NOW), TODAY: N(KB.TODAY), TOMORROW: N(KB.TOMORROW), DAYS: (KB.DAYS || []).map(N), GENERAL: N(KB.GENERAL), NEUTRAL: N(KB.NEUTRAL) };
  Object.keys(KB.FACETS || {}).forEach(f => { KBN.FACETS[f] = N(KB.FACETS[f]); });
  const STOP = new Set(N(KB.STOP));
  const any = (A, list) => list.some(k => hit(A, k));

  function museumKeys(m) {
    const names = Object.keys(m.name || {}).map(l => m.name[l]);
    return (m.kw || []).concat(names).map(norm).filter(Boolean);
  }
  // which museums are named; when one name contains another ("best of creation" ⊃ "creation") keep the longer
  function namedMuseums(A) {
    const found = [];
    (window.MUSEUMS || []).forEach(m => {
      let best = '';
      museumKeys(m).forEach(k => { if (k.length > best.length && hit(A, k, k.length >= 7)) best = k; });
      if (best) found.push({ id: m.id, key: best });
    });
    return found.filter(f => !found.some(o => o !== f && o.key.length > f.key.length && o.key.includes(f.key))).map(f => f.id);
  }

  /* ---------------- Madinah time, opening status, distances ---------------- */
  const LOC = { ar: 'ar-SA-u-nu-latn', en: 'en-US', fr: 'fr-FR', es: 'es-ES', ur: 'ur-PK', zh: 'zh-CN' };
  const loc = () => LOC[App.lang()] || 'en-US';
  const S = (k, v) => App.loc(KB.STR[k] || {}).replace(/\{(\w)\}/g, (_, x) => (v && v[x] != null ? v[x] : ''));
  const one = s => String(s || '').replace(/\s*\|\s*/g, ' — ');
  function madinahNow() {
    const p = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Riyadh', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
    const g = k => (p.find(x => x.type === k) || {}).value;
    return { day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(g('weekday')), min: (+g('hour') % 24) * 60 + (+g('minute')) };
  }
  const fmtTime = min => new Intl.DateTimeFormat(loc(), { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' }).format(new Date(Date.UTC(2000, 0, 1, Math.floor(min / 60) % 24, min % 60)));
  const dayName = d => new Intl.DateTimeFormat(loc(), { weekday: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2023, 0, 1 + d)));   // 1 Jan 2023 = Sunday
  function status(m, R) {
    const H = KB.HOURS[m.id], n = App.loc(m.name);
    if (!H || H.closed) return S('plain', { n, v: one(App.loc(m.hours)) });
    const s = H[R.day];
    if (s && R.min >= s[0] && R.min < s[1]) return S('openNow', { n, t: fmtTime(s[1]) });
    if (s && R.min < s[0]) return S('opensLater', { n, t: fmtTime(s[0]) });
    for (let i = 1; i <= 7; i++) { const d = (R.day + i) % 7; if (H[d]) return S('opensNext', { n, d: dayName(d), t: fmtTime(H[d][0]) }); }
    return S('plain', { n, v: one(App.loc(m.hours)) });
  }
  function dayHours(m, d) {
    const H = KB.HOURS[m.id];
    if (!H || H.closed) return one(App.loc(m.hours));
    return H[d] ? `${fmtTime(H[d][0])} – ${fmtTime(H[d][1])}` : S('closedDay');
  }
  function km(m) {
    const P = KB.MOSQUE || { lat: 24.46727, lng: 39.61117 }, r = Math.PI / 180;
    const a = Math.sin((m.lat - P.lat) * r / 2) ** 2 + Math.cos(P.lat * r) * Math.cos(m.lat * r) * Math.sin((m.lng - P.lng) * r / 2) ** 2;
    return 6371 * 2 * Math.asin(Math.sqrt(a));
  }
  const fmtKm = x => x.toLocaleString(loc(), { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const gmaps = m => `https://www.google.com/maps/search/?api=1&query=${m.lat},${m.lng}`;
  const ticketOf = id => window.TICKETS && window.TICKETS.items.find(x => x.museum === id);
  const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return u; } };
  function sourceOf(m) {
    const a = norm(m.name.ar);
    return ((window.SOURCES || {}).text || []).find(s => { const b = norm(s.museum && s.museum.ar); return b && (a.includes(b) || b.includes(a)); });
  }

  /* ---------------- search over the site's own verified texts (all six languages) ---------------- */
  function terms(s) {
    const out = [];
    norm(s).split(' ').forEach(w => {
      if (!w || STOP.has(w)) return;
      if (HAN.test(w)) { const c = [...w].filter(ch => HAN.test(ch)); for (let i = 0; i < c.length - 1; i++) out.push(c[i] + c[i + 1]); if (c.length === 1) out.push(c[0]); return; }
      let x = w;
      if (AR.test(x)) { for (const p of ['وال', 'بال', 'فال', 'كال', 'لل', 'ال', 'و']) if (x.startsWith(p) && x.length - p.length >= 3) { x = x.slice(p.length); break; } x = stemSuffix(x); }
      else if (/^[a-z]+s$/.test(x) && x.length > 3) x = x.slice(0, -1);
      if (x.length >= 3 && !STOP.has(x)) out.push(x);
    });
    return out;
  }
  let INDEX = null;
  function index() {
    if (INDEX) return INDEX;
    const L = App.LANGS ? App.LANGS.map(l => l.code || l) : ['ar', 'en', 'fr', 'es', 'ur', 'zh'];
    const I = window.I18N || {};
    const inAll = keys => L.map(l => keys.map(k => (I[l] && I[l][k]) || '').join(' ')).join(' ');
    const docs = (window.MUSEUMS || []).map(m => ({ id: 'm:' + m.id, text: L.map(l => `${(m.name || {})[l] || ''} ${(m.desc || {})[l] || ''}`).join(' ') }));
    [['about', ['aboutText', 'aAbout']], ['goals', ['goal1', 'goal2', 'goal3', 'goal4', 'goal5', 'goal6']], ['competition', ['aCompetition']],
      ['who', ['aWho']], ['map', ['aMapHow']], ['videos', ['aVideos']], ['live', ['aLive']], ['quiz', ['aQuiz']], ['thanks', ['aThanks']], ['story', ['aStory']],
      ['sources', ['aSources']], ['booking', ['aBooking']], ['lang', ['aLang']], ['theme', ['aTheme']], ['self', ['aSelf']]]
      .forEach(([id, keys]) => docs.push({ id: 'i:' + id, text: inAll(keys) }));
    const df = {};
    docs.forEach(d => { d.set = new Set(terms(d.text)); d.set.forEach(w => { df[w] = (df[w] || 0) + 1; }); });
    return (INDEX = { docs, df, n: docs.length });
  }
  function search(text) {
    const qt = [...new Set(terms(text))];
    if (!qt.length) return null;
    const D = index();
    let best = null;
    D.docs.forEach(d => {
      let s = 0, n = 0, strong = 0;
      qt.forEach(w => {
        if (!d.set.has(w)) return;
        const df = D.df[w];
        s += Math.log(1 + (D.n - df + 0.5) / (df + 0.5)); n++;
        if (df <= 2) strong++;
      });
      if (s > 0 && (!best || s > best.s)) best = { id: d.id, s, n, strong };
    });
    return best && (best.n >= 2 || best.strong >= 1) ? best.id : null;
  }

  /* ---------------- understanding a question ---------------- */
  function lastMuseum() {
    for (let i = log.length - 1, seen = 0; i >= 0 && seen < 6; i--, seen++) {
      const m = log[i];
      if (m.from === 'bot' && (m.intent === 'museum' || m.intent === 'facet') && m.arg) return m.arg;
    }
    return null;
  }
  const LISTS = () => Object.values(KBN.FACETS).concat([KBN.NOW, KBN.TODAY, KBN.TOMORROW, KBN.GENERAL, KBN.NEUTRAL], KBN.DAYS);
  function knownWord(tok) {
    const A1 = { q: tok, toks: [tok], tv: [variants(tok)] };
    return LISTS().some(list => any(A1, list)) || namedMuseums(A1).length > 0;
  }
  function understand(text) {
    const A = analyze(text);
    if (!A.q) return { intent: 'unknown' };

    // 1) museums, topics (hours, price, place…), and time words
    const hits = namedMuseums(A);
    const facets = Object.keys(KBN.FACETS).filter(f => any(A, KBN.FACETS[f]));
    let day = null;
    const now = madinahNow();
    if (any(A, KBN.TODAY)) day = now.day;
    if (any(A, KBN.TOMORROW)) day = (now.day + 1) % 7;
    KBN.DAYS.forEach((ks, i) => { if (any(A, ks)) day = i; });
    if (any(A, KBN.NOW)) facets.push('now');
    else if (day != null) facets.push('day');
    const topical = facets.filter(f => f !== 'desc');
    const general = any(A, KBN.GENERAL);

    if (hits.length === 1) return topical.length ? { intent: 'facet', arg: hits[0], facets, day } : { intent: 'museum', arg: hits[0] };
    if (hits.length > 1) return topical.length ? { intent: 'compare', ids: hits, facets: topical, day } : { intent: 'museums' };
    // words the guide does not know ("وين اوقف السيارة": اوقف + السيارة) mean the question is about something else
    const unknown = A.toks.filter(tok => !STOP.has(tok) && !knownWord(tok)).length;
    const placeQ = topical.every(f => f === 'where' || f === 'distance');
    if (topical.length && unknown <= (placeQ ? 1 : 2)) {
      // a short follow-up about the museum we were just talking about ("وكم سعره؟", "is it open now?")
      const ctx = lastMuseum();
      if (ctx && !general && unknown <= 1 && A.toks.length <= 6) return { intent: 'facet', arg: ctx, facets, day };
      if (topical.length === 1 && topical[0] === 'video') return { intent: 'videos' };
      if (topical.length === 1 && topical[0] === 'source') return { intent: 'sources' };
      return { intent: 'compare', facets: topical, day };
    }

    // 2) the site's general topics (initiative, sections, language…)
    const q = A.q;
    const scores = {};
    Object.keys(KW).forEach(intent => {
      let s = 0;
      KW[intent].forEach(kw => { if (kw && has(q, kw)) s += kw.length; });
      if (s) scores[intent] = s * (BOOST[intent] || 1);
    });
    const words = A.toks.length;
    const social = ['salam', 'greet', 'thanksReply'];
    const ranked = Object.keys(scores).sort((a, b) => scores[b] - scores[a]);
    const best = ranked.find(i => !social.includes(i));
    if (best && (scores[best] >= 3 || words > 3)) return { intent: best };

    // 3) search every verified text on the site
    const found = search(text);
    if (found) return found.startsWith('m:') ? { intent: 'museum', arg: found.slice(2), via: 'search' } : { intent: found.slice(2) };

    const s = ranked.find(i => social.includes(i));
    if (s) return { intent: s };
    return best ? { intent: best } : { intent: 'unknown' };
  }

  /* ---------------- answers (built from verified site content only) ---------------- */
  const sectionLabel = s => t('s_' + s.id) + (s.status === 'ready' ? '' : ` (${t('soon')})`);
  const askBtn = k => ({ label: App.loc(KB.Q[k] || {}), ask: k });
  function followUps(out, F, m) {
    const tk = ticketOf(m.id);
    [['now', 'fNow'], ['price', 'fPrice'], ['where', 'fWhere'], ['booking', 'fBook']]
      .filter(([f]) => !F.includes(f) && !(f === 'now' && (F.includes('hours') || F.includes('day'))) && !(f === 'where' && F.includes('distance')))
      .filter(([f]) => !(f === 'now' && KB.HOURS[m.id] && KB.HOURS[m.id].closed) && !(f === 'booking' && !(tk && tk.url)))
      .slice(0, 3).forEach(([, k]) => out.asks.push(askBtn(k)));
    if (out.asks.length) out.moreTitle = S('more');
  }
  function compose(msg) {
    const out = { paras: [], list: null, actions: [], asks: [] };
    const M = window.MUSEUMS || [];
    switch (msg.intent) {
      case 'welcome':
        out.paras.push(t('aWelcome'));
        out.moreTitle = S('tryTitle');
        ['open', 'near', 'free'].forEach(k => out.asks.push(askBtn(k)));
        break;
      case 'about': out.paras.push(t('aAbout')); out.actions.push({ label: t('aGoAbout'), go: '#/home/about' }); break;
      case 'goals': out.paras.push(t('aGoals')); out.list = [1, 2, 3, 4, 5, 6].map(i => t('goal' + i)); break;
      case 'competition': out.paras.push(t('aCompetition')); break;
      // names are never repeated here: they appear only inside the thanks section, which the button opens
      case 'who': out.paras.push(t('aWho')); out.actions.push({ label: t('aGoThanks'), go: '#/thanks/th-team' }); break;
      case 'museums':
        out.paras.push(t('aMuseums'));
        out.after = t('aMuseumsMore');
        M.forEach(m => out.actions.push({ label: App.loc(m.name), museum: m.id, small: true }));
        break;
      case 'museum': {
        const m = M.find(x => x.id === msg.arg);
        if (!m) { out.paras.push(t('aUnknown')); break; }
        if (msg.via === 'search') out.paras.push(S('fromSite'));
        out.title = App.loc(m.name);
        out.paras.push(App.loc(m.desc));
        out.paras.push(t('aMuseumHours', { v: one(App.loc(m.hours)) }));
        out.paras.push(t('aMuseumPrice', { v: one(App.loc(m.price)) }));
        const tk = ticketOf(m.id);
        if (tk) out.paras.push(t('aMuseumBooking', { v: App.loc(window.TICKETS.status[tk.status]) }));
        out.actions.push({ label: t('aOpenMuseum'), museum: m.id });
        if (tk && tk.url) out.actions.push({ label: t('aGoTickets'), go: '#/tickets' });
        followUps(out, ['price', 'booking'], m);
        break;
      }
      case 'facet': {                          // one museum, the exact things asked about it
        const m = M.find(x => x.id === msg.arg);
        if (!m) { out.paras.push(t('aUnknown')); break; }
        const F = msg.facets || [], n = App.loc(m.name), R = madinahNow(), tk = ticketOf(m.id);
        const timeQ = F.includes('now') || F.includes('day') || F.includes('hours');
        out.title = n;
        if (F.includes('desc')) out.paras.push(App.loc(m.desc));
        if (F.includes('now')) out.paras.push(status(m, R));
        if (F.includes('day') && msg.day != null) out.paras.push(S('dayOne', { n, d: dayName(msg.day), v: dayHours(m, msg.day) }));
        if (F.includes('hours') && !F.includes('now') && !F.includes('day')) {
          out.paras.push(t('aMuseumHours', { v: one(App.loc(m.hours)) }));
          if (!(KB.HOURS[m.id] || {}).closed) out.paras.push(status(m, R));
        }
        if (F.includes('price') || F.includes('free')) out.paras.push(t('aMuseumPrice', { v: one(App.loc(m.price)) }));
        if (F.includes('booking') && tk) {
          out.paras.push(t('aMuseumBooking', { v: App.loc(window.TICKETS.status[tk.status]) }));
          if (tk.url) { out.paras.push(S('bookUrl', { v: host(tk.url) })); out.actions.push({ label: App.loc(window.TICKETS.ui).book || t('aGoTickets'), href: tk.url }); }
        }
        if (F.includes('where') || F.includes('distance')) {
          out.paras.push(S('whereOne', { n, d: fmtKm(km(m)) }));
          out.actions.push({ label: t('openMaps'), href: gmaps(m) });
        }
        if (F.includes('video')) {
          const v = window.MUSEUM_VIDEOS && window.MUSEUM_VIDEOS[m.id];
          out.paras.push(S(v && v[App.lang()] ? 'videoOne' : 'videoSoon', { n }));
        }
        if (F.includes('source')) {
          const s = sourceOf(m);
          if (s) { out.paras.push(S('sourceOne', { n, v: App.loc(s.org) })); out.actions.push({ label: t('aGoSources'), go: '#/sources' }); }
        }
        if (!out.paras.length) out.paras.push(App.loc(m.desc));
        if (timeQ) out.note = S('hoursNote');
        out.actions.unshift({ label: t('aOpenMuseum'), museum: m.id });
        followUps(out, F, m);
        break;
      }
      case 'compare': {                        // several or all museums, side by side
        const F = msg.facets || [], R = madinahNow();
        const L = msg.ids ? M.filter(m => msg.ids.includes(m.id)) : M;
        const plain = (m, v) => S('plain', { n: App.loc(m.name), v });
        if (F.includes('now')) {
          out.paras.push(S('nowTitle', { d: dayName(R.day), t: fmtTime(R.min) }));
          out.list = L.map(m => status(m, R)); out.note = S('hoursNote');
        } else if (F.includes('day') && msg.day != null) {
          out.paras.push(S('dayTitle', { d: dayName(msg.day) }));
          out.list = L.map(m => plain(m, dayHours(m, msg.day))); out.note = S('hoursNote');
        } else if (F.includes('hours')) {
          out.paras.push(S('hoursAll'));
          out.list = L.map(m => plain(m, one(App.loc(m.hours)))); out.note = S('hoursNote');
        } else if (F.includes('free')) {
          out.paras.push(S('freeAll'));
          out.list = L.filter(m => /مجان/.test((m.price || {}).ar || '')).map(m => plain(m, one(App.loc(m.price))));
        } else if (F.includes('price')) {
          out.paras.push(S('pricesAll'));
          out.list = L.map(m => plain(m, one(App.loc(m.price))));
        } else if (F.includes('where') || F.includes('distance')) {
          out.paras.push(S('distAll'));
          out.list = L.slice().sort((a, b) => km(a) - km(b)).map(m => S('distItem', { n: App.loc(m.name), d: fmtKm(km(m)) }));
          out.actions.push({ label: t('aGoMap'), go: '#/map' });
        } else if (F.includes('booking')) {
          out.paras.push(t('aBooking'), S('bookingAll'));
          out.list = L.map(m => { const tk = ticketOf(m.id); return plain(m, tk ? App.loc(window.TICKETS.status[tk.status]) : '—'); });
          out.actions.push({ label: t('aGoTickets'), go: '#/tickets' });
        } else return compose({ intent: 'museums' });
        L.forEach(m => out.actions.push({ label: App.loc(m.name), museum: m.id, small: true }));
        break;
      }
      case 'map': out.paras.push(t('aMapHow')); out.actions.push({ label: t('aGoMap'), go: '#/map' }); break;
      case 'videos': out.paras.push(t('aVideos')); out.actions.push({ label: t('aGoMap'), go: '#/map' }); break;
      case 'live': out.paras.push(t('aLive')); out.actions.push({ label: t('aGoTour'), go: '#/tour' }); break;
      case 'quiz': out.paras.push(t('aQuiz')); out.actions.push({ label: t('s_quiz'), go: '#/quiz' }); break;
      case 'story': out.paras.push(t('aStory')); out.actions.push({ label: t('aGoStory'), go: '#/story' }); break;
      case 'thanks': out.paras.push(t('aThanks')); out.actions.push({ label: t('aGoThanks'), go: '#/thanks' }); break;
      case 'sources': out.paras.push(t('aSources')); out.actions.push({ label: t('aGoSources'), go: '#/sources' }); break;
      // booking happens on the museums' official sites, listed in the «حجز التذاكر» section
      case 'booking': out.paras.push(t('aBooking')); out.actions.push({ label: t('aGoTickets'), go: '#/tickets' }); break;
      case 'hours': return compose({ intent: 'compare', facets: ['hours'] });
      case 'lang': out.paras.push(t('aLang')); break;
      case 'theme': out.paras.push(t('aTheme')); break;
      case 'sections': out.paras.push(t('aSections')); out.list = (window.SECTIONS || []).map(sectionLabel); break;
      case 'self': out.paras.push(t('aSelf')); break;
      case 'salam': out.paras.push(t('aSalam')); break;
      case 'greet': out.paras.push(t('aGreet')); break;
      case 'thanksReply': out.paras.push(t('aThanksReply')); break;
      case 'remote': out.paras.push(msg.text); break;
      default:
        out.paras.push(S('didYou'));
        ['open', 'prices', 'near', 'friday'].forEach(k => out.asks.push(askBtn(k)));
        out.actions.push({ label: t('aGoMap'), go: '#/map' });
    }
    return out;
  }

  /* ---------------- conversation state (kept while the tab is open) ---------------- */
  let log = [];
  try { log = JSON.parse(sessionStorage.getItem(STORE_KEY) || '[]') || []; } catch (e) { log = []; }
  if (!log.length) log = [{ from: 'bot', intent: 'welcome' }];
  const save = () => { try { sessionStorage.setItem(STORE_KEY, JSON.stringify(log.slice(-40))); } catch (e) {} };

  /* ---------------- DOM: floating button now, panel on first open ---------------- */
  const root = el('div', 'taibah');
  root.id = 'taibah';
  const fab = el('button', 'taibah__fab');
  fab.type = 'button';
  fab.setAttribute('aria-expanded', 'false');
  fab.setAttribute('aria-controls', 'taibahPanel');
  fab.innerHTML = `<span class="taibah__ring" aria-hidden="true"></span>${ICON.guide}<span class="taibah__close-ic" aria-hidden="true">${ICON.close}</span>`;
  // recurring bubble next to the button (decorative: hidden from screen readers so it is not re-read every 10 s)
  const hint = el('div', 'taibah__hint');
  hint.setAttribute('aria-hidden', 'true');
  hint.innerHTML = `<span class="taibah__hint-k">${ICON.spark}</span><span class="taibah__hint-m"></span>
    <button type="button" class="taibah__hint-x" tabindex="-1">${ICON.close}</button>`;
  root.append(hint, fab);
  document.body.appendChild(root);

  let panel = null, list, input, chips, typingEl;

  function build() {
    panel = el('section', 'taibah__panel');
    panel.id = 'taibahPanel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-labelledby', 'taibahTitle');
    panel.hidden = true;
    panel.innerHTML = `
      <header class="taibah__head">
        <span class="taibah__avatar"><img src="assets/brand/logo-mark.jpg" width="220" height="294" alt=""></span>
        <div class="taibah__who"><h2 id="taibahTitle"></h2><p class="taibah__role"></p></div>
        <button type="button" class="taibah__icon" data-act="reset">${ICON.reset}</button>
        <button type="button" class="taibah__icon" data-act="close">${ICON.close}</button>
      </header>
      <p class="taibah__note">${ICON.info}<span></span></p>
      <div class="taibah__log" role="log" aria-live="polite"></div>
      <div class="taibah__chips"></div>
      <form class="taibah__form" autocomplete="off">
        <input type="text" class="taibah__input" maxlength="300" enterkeyhint="send">
        <button type="submit" class="taibah__send">${ICON.send}</button>
      </form>`;
    root.appendChild(panel);
    list = panel.querySelector('.taibah__log');
    input = panel.querySelector('.taibah__input');
    chips = panel.querySelector('.taibah__chips');

    panel.querySelector('[data-act="close"]').addEventListener('click', () => toggle(false));
    panel.querySelector('[data-act="reset"]').addEventListener('click', () => {
      log = [{ from: 'bot', intent: 'welcome' }]; save(); renderLog(); input.focus();
    });
    panel.querySelector('form').addEventListener('submit', e => { e.preventDefault(); ask(input.value); });
    chips.addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (b) ask(t(b.dataset.q)); });
    list.addEventListener('click', e => {
      const q = e.target.closest('[data-ask]');
      if (q) { ask(App.loc(KB.Q[q.dataset.ask] || {})); return; }
      const b = e.target.closest('[data-go], [data-museum]');
      if (!b) return;
      if (b.dataset.museum && App.openMuseum) { if (isSmall()) toggle(false); App.openMuseum(b.dataset.museum); }
      else if (b.dataset.go) { if (isSmall()) toggle(false); App.go(b.dataset.go); }
    });
    panel.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); toggle(false); } });
    renderStatic();
    renderLog();
  }
  const isSmall = () => window.matchMedia('(max-width: 560px)').matches;

  function renderStatic() {
    fab.setAttribute('aria-label', t(isOpen() ? 'aClose' : 'aOpen'));
    hint.querySelector('.taibah__hint-x').setAttribute('aria-label', t('aClose'));
    if (!panel) return;
    panel.querySelector('#taibahTitle').textContent = t('aName');
    panel.querySelector('.taibah__role').textContent = t('aRole');
    panel.querySelector('.taibah__note span').textContent = t('aNote');
    panel.querySelector('[data-act="reset"]').setAttribute('aria-label', t('aClear'));
    panel.querySelector('[data-act="reset"]').title = t('aClear');
    panel.querySelector('[data-act="close"]').setAttribute('aria-label', t('aClose'));
    input.placeholder = t('aPh');
    input.setAttribute('aria-label', t('aPh'));
    panel.querySelector('.taibah__send').setAttribute('aria-label', t('aSend'));
    chips.innerHTML = '';
    ['aQ1', 'aQ2', 'aQ3', 'aQ4'].forEach(k => { const b = el('button', 'taibah__chip', t(k)); b.type = 'button'; b.dataset.q = k; chips.appendChild(b); });
  }

  function bubble(msg) {
    const row = el('div', 'taibah__msg taibah__msg--' + msg.from);
    const b = el('div', 'taibah__bubble');
    if (msg.from === 'user') { b.textContent = msg.text; b.dir = 'auto'; row.appendChild(b); return row; }
    const c = compose(msg);
    if (c.title) b.appendChild(el('strong', 'taibah__title', c.title));
    c.paras.forEach(p => b.appendChild(el('p', null, p)));
    if (c.list) { const ul = el('ul'); c.list.forEach(x => ul.appendChild(el('li', null, x))); b.appendChild(ul); }
    if (c.after) b.appendChild(el('p', null, c.after));
    if (c.note) b.appendChild(el('p', 'taibah__small', c.note));
    if (c.actions.length) {
      const acts = el('div', 'taibah__acts');
      c.actions.forEach(a => {
        let btn;
        if (a.href) {                           // official sites and Google Maps open in a new tab
          btn = el('a', 'taibah__act', a.label);
          btn.href = a.href; btn.target = '_blank'; btn.rel = 'noopener noreferrer';
        } else {
          btn = el('button', 'taibah__act' + (a.small ? ' taibah__act--soft' : ''), a.label);
          btn.type = 'button';
          if (a.go) btn.dataset.go = a.go;
          if (a.museum) btn.dataset.museum = a.museum;
        }
        acts.appendChild(btn);
      });
      b.appendChild(acts);
    }
    if (c.asks.length) {                        // suggested questions the guide can answer
      if (c.moreTitle) b.appendChild(el('p', 'taibah__more', c.moreTitle));
      const acts = el('div', 'taibah__acts');
      c.asks.forEach(a => { const btn = el('button', 'taibah__act taibah__act--ask', a.label); btn.type = 'button'; btn.dataset.ask = a.ask; acts.appendChild(btn); });
      b.appendChild(acts);
    }
    row.appendChild(b);
    return row;
  }

  function renderLog() {
    if (!list) return;
    list.innerHTML = '';
    log.forEach(m => list.appendChild(bubble(m)));
    list.scrollTop = list.scrollHeight;
  }

  async function remote(question) {
    if (!CONFIG.endpoint) return null;
    try {
      const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), 12000);
      const r = await fetch(CONFIG.endpoint, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctl.signal,
        body: JSON.stringify({ question, lang: App.lang() })
      });
      clearTimeout(timer);
      if (!r.ok) return null;
      const j = await r.json();
      return j && typeof j.answer === 'string' && j.answer.trim() ? j.answer.trim() : null;
    } catch (e) { return null; }
  }

  let busy = false;
  async function ask(text) {
    text = String(text || '').trim();
    if (!text || busy) return;
    busy = true;
    input.value = '';
    const user = { from: 'user', text };
    log.push(user); list.appendChild(bubble(user));
    typingEl = el('div', 'taibah__msg taibah__msg--bot taibah__typing');
    typingEl.innerHTML = `<div class="taibah__bubble" aria-label="${t('aTyping')}"><i></i><i></i><i></i></div>`;
    list.appendChild(typingEl); list.scrollTop = list.scrollHeight;

    const local = understand(text);
    let msg = Object.assign({ from: 'bot' }, local);
    if (local.intent === 'unknown') {
      const answer = await remote(text);      // only when a real endpoint has been configured
      if (answer) msg = { from: 'bot', intent: 'remote', text: answer };
    }
    await new Promise(r => setTimeout(r, App.reduceMotion ? 0 : 380));
    typingEl.remove();
    log.push(msg); save();
    list.appendChild(bubble(msg));
    list.scrollTop = list.scrollHeight;
    busy = false;
  }

  const isOpen = () => !!panel && !panel.hidden && panel.classList.contains('is-open');
  function toggle(open) {
    if (open === undefined) open = !isOpen();
    if (open && !panel) build();
    if (!panel) return;
    hideHint();
    if (open) {
      panel.hidden = false;
      requestAnimationFrame(() => panel.classList.add('is-open'));
      root.classList.add('is-open');
      setTimeout(() => { list.scrollTop = list.scrollHeight; if (!isSmall()) input.focus({ preventScroll: true }); }, 60);
    } else {
      panel.classList.remove('is-open');
      root.classList.remove('is-open');
      setTimeout(() => { if (!panel.classList.contains('is-open')) panel.hidden = true; }, App.reduceMotion ? 0 : 260);
      fab.focus({ preventScroll: true });
    }
    fab.setAttribute('aria-expanded', String(open));
    fab.setAttribute('aria-label', t(open ? 'aClose' : 'aOpen'));
  }
  fab.addEventListener('click', () => toggle());

  /* recurring bubble: shows for 5 s, hides for 5 s (once every 10 s), rotating short messages.
     Pauses while the chat is open or the tab is hidden; its × stops it for the rest of the visit. */
  const NUDGE = {
    ar: ['أنا مساعدك الذكي', 'اسألني عن المتاحف', 'أي متحف مفتوح الآن؟', 'اضغط وابدأ المحادثة'],
    en: ['I’m your smart guide', 'Ask me about museums', 'Which museum is open?', 'Tap to chat'],
    fr: ['Votre guide intelligent', 'Une question ? Demandez-moi', 'Quel musée est ouvert ?', 'Touchez pour discuter'],
    es: ['Soy tu guía inteligente', 'Pregúntame por los museos', '¿Qué museo está abierto?', 'Toca para chatear'],
    ur: ['میں آپ کا ذہین رہنما', 'عجائب گھروں کا پوچھیں', 'کون سا عجائب گھر کھلا ہے؟', 'بات کے لیے دبائیں'],
    zh: ['我是你的智能助手', '问我博物馆的事', '哪家博物馆开着？', '点击开始聊天']
  };
  const SHOW_MS = 5000, EVERY_MS = 10000;
  let nudgeI = 0, nudgeHideT = null, nudgeOff = false;
  try { nudgeOff = sessionStorage.getItem('mt-hint-off') === '1'; } catch (e) {}
  function hideHint() { clearTimeout(nudgeHideT); root.classList.remove('show-hint'); }
  function showHint() {
    if (nudgeOff || isOpen() || document.hidden) return;
    const msgs = NUDGE[App.lang()] || NUDGE.en;
    hint.querySelector('.taibah__hint-m').textContent = msgs[nudgeI++ % msgs.length];
    root.classList.add('show-hint');
    clearTimeout(nudgeHideT); nudgeHideT = setTimeout(hideHint, SHOW_MS);
  }
  hint.addEventListener('click', e => {
    if (e.target.closest('.taibah__hint-x')) {
      nudgeOff = true; hideHint();
      try { sessionStorage.setItem('mt-hint-off', '1'); } catch (x) {}
      return;
    }
    toggle(true);
  });
  App.ready.then(() => {
    renderStatic();
    setTimeout(() => { showHint(); setInterval(showHint, EVERY_MS); }, 2500);
  });

  App.onLang(() => { renderStatic(); renderLog(); });
  App.onRoute(() => { if (isOpen() && isSmall()) toggle(false); });
})(window.App);
