/* «تحدي القراءة» — reading score engine. ONE file shared by the browser (practice mode) and the server
   (server/supabase/functions/reading-challenge/ imports a copy). Plain JS, no dependencies.

   Input : the reference text, the words the speech recogniser heard (with optional per-word timings and
           confidence), and the recording length.
   Output: a score out of 100 that can be explained:
           • صحة نطق الكلمات            35  — words of the text that were recognised as read correctly
           • وضوح الصوت وجودة القراءة    25  — the recogniser's confidence + how many read words it could recognise
           • الالتزام بالنص               20  — no skipped words, no added words
           • الطلاقة وسلاسة القراءة        20  — a natural pace (not "faster is better") and few long pauses
   Honest limits: the score is built from what a speech-to-text model recognised. It tells whether each word
   was read and recognised as the right word; it cannot grade the articulation of individual letters.
   Fairness: words are compared after removing diacritics and spelling variants (ة/ه، ى/ي، أ/إ/ا), and a word
   that is very close to the right one (dialect, a light accent) still earns most of its credit. */
(function (root) {
  'use strict';

  const DIAC = /[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed]/g;
  function normWord(w) {
    return String(w || '').toLowerCase()
      .replace(DIAC, '').replace(/ـ/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ء/g, '')
      .replace(/[^\u0621-\u064a0-9a-z]/g, '');
  }
  // ﷺ is read aloud as four words
  function words(text) {
    return String(text || '').replace(/ﷺ/g, ' صلى الله عليه وسلم ')
      .split(/[\s\u060c\u061b\u061f.,;:!?«»"()\[\]\-–—]+/)
      .map(raw => ({ raw, n: normWord(raw) })).filter(w => w.n);
  }
  function lev(a, b) {
    const m = a.length, n = b.length;
    if (!m) return n; if (!n) return m;
    let prev = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) {
      const cur = [i];
      for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[n];
  }
  const strip = w => w.replace(/^(وال|فال|بال|كال|لل|ال|و|ف)/, '');
  // 1 = same word · 0.9 = same word with/without a joined و/ال · 0.6–0.9 = very close · 0 = different
  function sim(a, b) {
    if (a === b) return 1;
    if (strip(a) === strip(b) && strip(a).length >= 2) return 0.9;
    const r = 1 - lev(a, b) / Math.max(a.length, b.length);
    return r >= 0.6 ? r : 0;
  }

  // word-level alignment (edit distance) between the text and what was heard
  function align(ref, hyp) {
    const m = ref.length, n = hyp.length, INS = 0.8;
    const D = Array.from({ length: m + 1 }, () => new Float64Array(n + 1));
    const B = Array.from({ length: m + 1 }, () => new Uint8Array(n + 1));   // 1 diag, 2 up (missed), 3 left (extra)
    for (let i = 1; i <= m; i++) { D[i][0] = i; B[i][0] = 2; }
    for (let j = 1; j <= n; j++) { D[0][j] = j * INS; B[0][j] = 3; }
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) {
      const s = sim(ref[i - 1].n, hyp[j - 1].n);
      const d = D[i - 1][j - 1] + (s ? 1 - s : 1), u = D[i - 1][j] + 1, l = D[i][j - 1] + INS;
      if (d <= u && d <= l) { D[i][j] = d; B[i][j] = 1; } else if (u <= l) { D[i][j] = u; B[i][j] = 2; } else { D[i][j] = l; B[i][j] = 3; }
    }
    const out = [];
    let i = m, j = n;
    while (i > 0 || j > 0) {
      const b = B[i][j];
      if (b === 1) { out.push({ ref: i - 1, hyp: j - 1, s: sim(ref[i - 1].n, hyp[j - 1].n) }); i--; j--; }
      else if (b === 2) { out.push({ ref: i - 1, hyp: -1, s: 0 }); i--; }
      else { out.push({ ref: -1, hyp: j - 1, s: 0 }); j--; }
    }
    return out.reverse();
  }

  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const round1 = x => Math.round(x * 10) / 10;

  /**
   * @param {object} o
   * @param {string} o.text       reference text
   * @param {string|Array} o.heard  recognised text, or [{word, start, end, confidence}]
   * @param {number} o.duration   recording length in seconds
   * @param {number} [o.confidence] overall recogniser confidence 0..1 (when per-word values are missing)
   * @param {number} [o.passScore=60]  @param {number} [o.minCoverage=0.85]
   */
  function score(o) {
    const passScore = o.passScore || 60, minCoverage = o.minCoverage || 0.85;
    const ref = words(o.text);
    const heardList = Array.isArray(o.heard)
      ? o.heard.flatMap(w => words(w.word).map(x => Object.assign({}, x, { start: w.start, end: w.end, conf: w.confidence })))
      : words(o.heard);
    const A = align(ref, heardList);
    const N = ref.length || 1;

    let correct = 0, near = 0, wrong = 0, missed = 0, extra = 0, credit = 0;
    const improve = [];
    A.forEach(p => {
      if (p.ref < 0) { extra++; return; }
      if (p.hyp < 0) { missed++; improve.push({ word: ref[p.ref].raw, kind: 'missed' }); return; }
      if (p.s >= 0.9) { correct++; credit += 1; }
      else if (p.s >= 0.6) { near++; credit += 0.5 + 0.5 * p.s; improve.push({ word: ref[p.ref].raw, kind: 'near', heard: heardList[p.hyp].raw }); }
      else { wrong++; improve.push({ word: ref[p.ref].raw, kind: 'wrong', heard: heardList[p.hyp].raw }); }
    });
    const attempted = correct + near + wrong;
    const coverage = (correct + near) / N;                     // share of the text read and recognised

    // 1) pronunciation 35 — words of the whole text recognised as the right word
    const pron = 35 * credit / N;
    // 2) clarity 25 — recogniser confidence + share of read words it could recognise
    const confs = heardList.map(w => w.conf).filter(c => typeof c === 'number' && c > 0);
    const conf = confs.length ? confs.reduce((a, b) => a + b, 0) / confs.length : (typeof o.confidence === 'number' && o.confidence > 0 ? o.confidence : 0.8);
    const recog = attempted ? (correct + near) / attempted : 0;
    const clarity = 25 * clamp(0.55 * clamp((conf - 0.35) / 0.55, 0, 1) + 0.45 * recog, 0, 1) * clamp(attempted / N / 0.6, 0, 1);
    // 3) adherence 20 — skipped and added words
    const adherence = 20 * clamp(1 - (missed + 0.5 * extra) / N, 0, 1);
    // 4) fluency 20 — pace in a natural band (fast is NOT rewarded) + long pauses
    const timed = heardList.filter(w => typeof w.start === 'number' && typeof w.end === 'number');
    const speech = timed.length >= 2 ? Math.max(1, timed[timed.length - 1].end - timed[0].start) : Math.max(1, o.duration || 1);
    const wpm = (correct + near) / (speech / 60);
    let pace = 1;
    if (wpm < 70) pace = clamp(0.35 + 0.65 * (wpm - 30) / 40, 0.35, 1);
    else if (wpm > 170) pace = clamp(1 - (wpm - 170) / 120, 0.2, 1);
    let longPauses = 0;
    for (let k = 1; k < timed.length; k++) if (timed[k].start - timed[k - 1].end > 2.5) longPauses++;
    const flow = clamp(1 - 0.08 * longPauses, 0.5, 1);
    const fluency = 20 * pace * flow * clamp(coverage / 0.6, 0, 1);

    let total = pron + clarity + adherence + fluency;
    const complete = coverage >= minCoverage;
    if (!complete) total = Math.min(total, 100 * coverage * 0.6);   // an incomplete reading never scores high
    total = Math.round(clamp(total, 0, 100));
    const passed = complete && total >= passScore;

    const notes = [];
    if (!complete) notes.push('لم تكتمل قراءة النص؛ اقرأ النص كاملًا من أوله إلى آخره دون تخطي أسطر.');
    if (missed > 2 && complete) notes.push('سقطت بعض الكلمات أثناء القراءة؛ تتبّع السطر بعينك وأنت تقرأ.');
    if (wrong + near >= 3) notes.push('راجع نطق الكلمات المظلّلة، واقرأها بتأنٍّ ووضوح.');
    if (wpm > 170) notes.push('قراءتك سريعة؛ التمهّل قليلًا يجعل الكلمات أوضح.');
    else if (wpm < 70 && coverage > 0.3) notes.push('حاول أن تكون قراءتك أكثر انسيابية، وأن تصل الكلمات ببعضها.');
    if (longPauses > 2) notes.push('توقفت أكثر من مرة لفترات طويلة؛ اقرأ النص مرة قبل التسجيل لتألفه.');
    if (conf < 0.6) notes.push('الصوت غير واضح بما يكفي؛ اقترب من الميكروفون وسجّل في مكان هادئ.');
    if (!notes.length) notes.push(total >= 90 ? 'قراءة ممتازة! نطق واضح والتزام تام بالنص.' : 'قراءة جيدة، واصل بهذا المستوى.');

    return {
      total, passed, complete,
      parts: { pron: round1(pron), clarity: round1(clarity), adherence: round1(adherence), fluency: round1(fluency) },
      max: { pron: 35, clarity: 25, adherence: 20, fluency: 20 },
      stats: { words: N, correct, near, wrong, missed, extra, coverage: round1(coverage * 100), wpm: Math.round(wpm), longPauses, confidence: round1(conf * 100) },
      improve: improve.slice(0, 14), notes,
      level: total >= 90 ? 'ممتازة' : total >= 80 ? 'جيدة جدًا' : total >= 70 ? 'جيدة' : total >= 60 ? 'مقبولة' : 'تحتاج إلى تحسين'
    };
  }

  const api = { score, words, normWord, align, sim };
  root.ReadingScore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
