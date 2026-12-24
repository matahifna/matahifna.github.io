/* Core services shared by every section: storage, languages (6), theme.
   Translations live in i18n/<lang>.js (window.I18N[lang]); this file only manages them. */
window.App = window.App || {};
(function (App) {
  'use strict';

  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  App.store = store;

  /* ---------------- languages ---------------- */
  const LANGS = [
    { code: 'ar', name: 'العربية', dir: 'rtl', locale: 'ar-SA-u-ca-gregory', digits: 'ar-SA' },
    { code: 'en', name: 'English', dir: 'ltr', locale: 'en-GB' },
    { code: 'fr', name: 'Français', dir: 'ltr', locale: 'fr-FR' },
    { code: 'es', name: 'Español', dir: 'ltr', locale: 'es-ES' },
    { code: 'ur', name: 'اردو', dir: 'rtl', locale: 'ur-PK' },
    { code: 'zh', name: '中文', dir: 'ltr', locale: 'zh-CN', fonts: ['Regular', 'SemiBold', 'Bold'] }
  ];
  App.LANGS = LANGS;
  const meta = code => LANGS.find(l => l.code === code) || LANGS[0];
  const urlLang = new URLSearchParams(location.search).get('lang');
  let lang = meta(urlLang || store.get('mt-lang') || document.documentElement.lang || 'ar').code;
  App.lang = () => lang;
  App.dir = () => meta(lang).dir;

  // load i18n/<code>.js (and the Chinese letters of the site font) once, on demand
  const loaded = {};
  function loadLang(code) {
    if (window.I18N && window.I18N[code]) return Promise.resolve();
    if (!loaded[code]) loaded[code] = new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = `i18n/${code}.js?v=20261224b`; s.onload = res; s.onerror = rej;
      document.head.appendChild(s);
    });
    const m = meta(code);
    // the site uses one family everywhere: IBM Plex Sans. Its Chinese cut is a separate download, loaded only for Chinese
    if (m.fonts && !document.querySelector(`link[data-font="${code}"]`)) m.fonts.forEach(w => {
      const l = document.createElement('link');
      l.rel = 'stylesheet'; l.dataset.font = code;
      l.href = `https://cdn.jsdelivr.net/npm/@ibm/plex-sans-sc@1.1.0/fonts/split/woff2/hinted/IBMPlexSansSC-${w}.css`;
      document.head.appendChild(l);
    });
    return loaded[code];
  }

  // t('key', {var: value}) — falls back to Arabic, then to the key itself
  function t(key, vars) {
    const dict = (window.I18N && window.I18N[lang]) || {};
    let s = dict[key];
    if (s === undefined) s = ((window.I18N && window.I18N.ar) || {})[key];
    if (s === undefined) return key;
    if (vars && typeof s === 'string') Object.keys(vars).forEach(k => { s = s.split('{' + k + '}').join(vars[k]); });
    return s;
  }
  App.t = t;
  // pick the current language from a { ar, en, … } object
  App.loc = o => (o && (o[lang] || o.en || o.ar)) || '';
  App.num = n => lang === 'ar' ? Number(n).toLocaleString('ar-SA') : String(n);
  App.locale = () => meta(lang).locale;

  // fill [data-i18n] text, [data-i18n-ph] placeholders, [data-i18n-aria] labels, [data-i18n-alt] alt text
  function applyDom(root) {
    root = root || document;
    root.querySelectorAll('[data-i18n]').forEach(el => { const v = t(el.dataset.i18n); if (typeof v === 'string') el.textContent = v; });
    root.querySelectorAll('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
    root.querySelectorAll('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
    root.querySelectorAll('[data-i18n-alt]').forEach(el => { el.alt = t(el.dataset.i18nAlt); });
    root.querySelectorAll('[data-i18n-title]').forEach(el => { el.title = t(el.dataset.i18nTitle); });
  }
  App.applyDom = applyDom;

  const listeners = [];
  App.onLang = fn => listeners.push(fn);

  async function setLang(code, initial) {
    code = meta(code).code;
    await loadLang('ar').catch(() => {});        // fallback dictionary
    await loadLang(code).catch(() => {});
    lang = code;
    const d = document.documentElement;
    d.lang = code; d.dir = meta(code).dir;
    document.title = t('pageTitle');
    applyDom();
    listeners.forEach(fn => { try { fn(code, initial); } catch (e) { console.error(e); } });
    if (!initial) store.set('mt-lang', code);
  }
  App.setLang = setLang;

  /* ---------------- theme ---------------- */
  const themeListeners = [];
  App.onTheme = fn => themeListeners.push(fn);
  App.theme = () => document.documentElement.getAttribute('data-theme') || 'light';
  App.setTheme = next => {
    document.documentElement.setAttribute('data-theme', next);
    store.set('mt-theme', next);
    const m = document.querySelector('meta[name="theme-color"]');
    if (m) m.content = next === 'dark' ? '#0d1512' : '#f7f2e8';
    themeListeners.forEach(fn => fn(next));
  };

  // start once every module script has registered its listeners
  App.ready = new Promise(res => {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', res, { once: true }); else res();
  }).then(() => setLang(lang, true));
})(window.App);
