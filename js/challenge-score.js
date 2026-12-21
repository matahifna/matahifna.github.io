/* «تحدي القراءة» — reading score engine. ONE file shared by the browser (practice mode) and the server
   (server/supabase/functions/reading-challenge/ imports a copy). Plain JS, no dependencies.

   Input : the reference text, the words the speech recogniser heard (with optional per-word timings and
           confidence), the recording length and the reading language (ar, en, fr, es, ur, zh).
   Output: a score out of 100 that can be explained:
           • صحة نطق الكلمات            35  — words of the text that were recognised as read correctly
           • وضوح الصوت وجودة القراءة    25  — the recogniser's confidence + how many read words it could recognise
           • الالتزام بالنص               20  — no skipped words, no added words
           • الطلاقة وسلاسة القراءة        20  — a natural pace for that language (not "faster is better") and few long pauses
   Honest limits: the score is built from what a speech-to-text model recognised. It tells whether each word
   was read and recognised as the right word; it cannot grade the articulation of individual letters.
   Fairness: words are compared without diacritics, accents or spelling variants (ة/ه، ى/ي، أ/إ/ا، ک/ك، ہ/ه، é/e),
   and a word that is very close to the right one (dialect, a light accent) still earns most of its credit.
   Chinese has no spaces between words, so each character counts as one unit.
   No backticks in this file: it is pasted into the Supabase editor as a raw string. */
(function (root) {
  'use strict';

  const DIAC = /[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed]/g;
  const HAN = /([\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff])/g;
  function normWord(w) {
    return String(w || '').normalize('NFKC').toLowerCase()
      .replace(DIAC, '').replace(/\u0640/g, '')
      .normalize('NFD').replace(/\p{M}/gu, '')                                  // é → e, أ → ا, ۂ → ہ
      .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')                          // أ إ آ ٱ → ا
      .replace(/[\u0629\u06c3\u06c1\u06c2\u06be]/g, '\u0647')                    // ة ۃ ہ ۂ ھ → ه
      .replace(/[\u0649\u06cc\u06d2\u06d3]/g, '\u064a')                          // ى ی ے ۓ → ي
      .replace(/\u06a9/g, '\u0643')                                               // ک → ك
      .replace(/\u0624/g, '\u0648').replace(/\u0626/g, '\u064a').replace(/\u0621/g, '')
      .replace(/[^\p{L}\p{N}]/gu, '');
  }
  // ﷺ is read aloud as four words; Chinese characters are split one by one
  function words(text) {
    return String(text || '').replace(/\ufdfa/g, ' صلى الله عليه وسلم ').replace(HAN, ' $1 ')
      .split(/[\s\u060c\u061b\u061f\u06d4.,;:!?\u00bf\u00a1\u00ab\u00bb"\u201c\u201d()\[\]\-\u2013\u2014\u2026\u00b7\uff0c\u3002\u3001\uff1b\uff1a\uff01\uff1f\uff08\uff09\u300a\u300b\u3010\u3011]+/)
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

  // natural reading pace (words a minute; characters a minute for Chinese): outside the band loses fluency points
  const PACE = { ar: [70, 170], en: [80, 200], fr: [80, 200], es: [80, 210], ur: [75, 190], zh: [110, 300] };

  /**
   * @param {object} o
   * @param {string} o.text       reference text
   * @param {string|Array} o.heard  recognised text, or [{word, start, end, confidence}]
   * @param {number} o.duration   recording length in seconds
   * @param {string} [o.lang='ar']  reading language: ar, en, fr, es, ur or zh
   * @param {number} [o.confidence] overall recogniser confidence 0..1 (when per-word values are missing)
   * @param {number} [o.passScore=60]  @param {number} [o.minCoverage=0.85]
   */
  function score(o) {
    const passScore = o.passScore || 60, minCoverage = o.minCoverage || 0.85;
    const lang = MSG[o.lang] ? o.lang : 'ar', band = PACE[lang];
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
    // 4) fluency 20 — pace in the language's natural band (fast is NOT rewarded) + long pauses
    const timed = heardList.filter(w => typeof w.start === 'number' && typeof w.end === 'number');
    const speech = timed.length >= 2 ? Math.max(1, timed[timed.length - 1].end - timed[0].start) : Math.max(1, o.duration || 1);
    const wpm = (correct + near) / (speech / 60);
    let pace = 1;
    if (wpm < band[0]) pace = clamp(0.35 + 0.65 * (wpm - band[0] * 0.43) / (band[0] * 0.57), 0.35, 1);
    else if (wpm > band[1]) pace = clamp(1 - (wpm - band[1]) / (band[1] * 0.7), 0.2, 1);
    let longPauses = 0;
    for (let k = 1; k < timed.length; k++) if (timed[k].start - timed[k - 1].end > 2.5) longPauses++;
    const flow = clamp(1 - 0.08 * longPauses, 0.5, 1);
    const fluency = 20 * pace * flow * clamp(coverage / 0.6, 0, 1);

    let total = pron + clarity + adherence + fluency;
    const complete = coverage >= minCoverage;
    if (!complete) total = Math.min(total, 100 * coverage * 0.6);   // an incomplete reading never scores high
    total = Math.round(clamp(total, 0, 100));
    const passed = complete && total >= passScore;

    const keys = [];
    if (!complete) keys.push('incomplete');
    if (missed > 2 && complete) keys.push('missed');
    if (wrong + near >= 3) keys.push('review');
    if (wpm > band[1]) keys.push('fast');
    else if (wpm < band[0] && coverage > 0.3) keys.push('slow');
    if (longPauses > 2) keys.push('pauses');
    if (conf < 0.6) keys.push('unclear');
    if (!keys.length) keys.push(total >= 90 ? 'excellent' : 'good');
    const levelKey = total >= 90 ? 'lv_excellent' : total >= 80 ? 'lv_vgood' : total >= 70 ? 'lv_good' : total >= 60 ? 'lv_ok' : 'lv_weak';

    return {
      total, passed, complete, lang,
      parts: { pron: round1(pron), clarity: round1(clarity), adherence: round1(adherence), fluency: round1(fluency) },
      max: { pron: 35, clarity: 25, adherence: 20, fluency: 20 },
      stats: { words: N, correct, near, wrong, missed, extra, coverage: round1(coverage * 100), wpm: Math.round(wpm), longPauses, confidence: round1(conf * 100) },
      improve: improve.slice(0, 14),
      noteKeys: keys, notes: keys.map(k => msg(k, lang)),
      levelKey, level: msg(levelKey, lang)
    };
  }

  // the advice under a result, in the six site languages (the site shows them in the current language)
  const MSG = {
    ar: {
      incomplete: 'لم تكتمل قراءة النص؛ اقرأ النص كاملًا من أوله إلى آخره دون تخطي أسطر.',
      missed: 'سقطت بعض الكلمات أثناء القراءة؛ تتبّع السطر بعينك وأنت تقرأ.',
      review: 'راجع نطق الكلمات المظلّلة، واقرأها بتأنٍّ ووضوح.',
      fast: 'قراءتك سريعة؛ التمهّل قليلًا يجعل الكلمات أوضح.',
      slow: 'حاول أن تكون قراءتك أكثر انسيابية، وأن تصل الكلمات ببعضها.',
      pauses: 'توقفت أكثر من مرة لفترات طويلة؛ اقرأ النص مرة قبل التسجيل لتألفه.',
      unclear: 'الصوت غير واضح بما يكفي؛ اقترب من الميكروفون وسجّل في مكان هادئ.',
      excellent: 'قراءة ممتازة! نطق واضح والتزام تام بالنص.',
      good: 'قراءة جيدة، واصل بهذا المستوى.',
      lv_excellent: 'ممتازة', lv_vgood: 'جيدة جدًا', lv_good: 'جيدة', lv_ok: 'مقبولة', lv_weak: 'تحتاج إلى تحسين'
    },
    en: {
      incomplete: 'The reading was not complete; read the whole text from beginning to end without skipping lines.',
      missed: 'Some words were skipped; follow the line with your eyes as you read.',
      review: 'Review the pronunciation of the highlighted words and read them slowly and clearly.',
      fast: 'You are reading fast; slowing down a little makes the words clearer.',
      slow: 'Try to read more smoothly, linking the words together.',
      pauses: 'You paused for a long time more than once; read the text once before recording to get familiar with it.',
      unclear: 'The sound is not clear enough; move closer to the microphone and record in a quiet place.',
      excellent: 'Excellent reading! Clear pronunciation and full adherence to the text.',
      good: 'Good reading; keep it up at this level.',
      lv_excellent: 'Excellent', lv_vgood: 'Very good', lv_good: 'Good', lv_ok: 'Acceptable', lv_weak: 'Needs improvement'
    },
    fr: {
      incomplete: 'La lecture n’est pas complète ; lisez tout le texte du début à la fin sans sauter de lignes.',
      missed: 'Certains mots ont été sautés ; suivez la ligne des yeux pendant la lecture.',
      review: 'Revoyez la prononciation des mots surlignés et lisez-les lentement et clairement.',
      fast: 'Vous lisez vite ; ralentir un peu rend les mots plus clairs.',
      slow: 'Essayez de lire de façon plus fluide, en enchaînant les mots.',
      pauses: 'Vous vous êtes arrêté longuement plus d’une fois ; lisez le texte une fois avant l’enregistrement pour vous familiariser avec lui.',
      unclear: 'Le son n’est pas assez clair ; rapprochez-vous du micro et enregistrez dans un endroit calme.',
      excellent: 'Excellente lecture ! Une prononciation claire et un respect total du texte.',
      good: 'Bonne lecture ; continuez à ce niveau.',
      lv_excellent: 'Excellente', lv_vgood: 'Très bonne', lv_good: 'Bonne', lv_ok: 'Acceptable', lv_weak: 'À améliorer'
    },
    es: {
      incomplete: 'La lectura no está completa; lee todo el texto de principio a fin sin saltarte líneas.',
      missed: 'Se saltaron algunas palabras; sigue la línea con la vista mientras lees.',
      review: 'Repasa la pronunciación de las palabras resaltadas y léelas despacio y con claridad.',
      fast: 'Lees rápido; ir un poco más despacio hace que las palabras se entiendan mejor.',
      slow: 'Intenta leer con más fluidez, enlazando las palabras.',
      pauses: 'Te detuviste mucho rato más de una vez; lee el texto una vez antes de grabar para familiarizarte con él.',
      unclear: 'El sonido no es lo bastante claro; acércate al micrófono y graba en un lugar tranquilo.',
      excellent: '¡Lectura excelente! Pronunciación clara y total fidelidad al texto.',
      good: 'Buena lectura; sigue a este nivel.',
      lv_excellent: 'Excelente', lv_vgood: 'Muy buena', lv_good: 'Buena', lv_ok: 'Aceptable', lv_weak: 'Necesita mejorar'
    },
    ur: {
      incomplete: 'متن پورا نہیں پڑھا گیا؛ پورا متن شروع سے آخر تک کوئی سطر چھوڑے بغیر پڑھیں۔',
      missed: 'پڑھتے ہوئے کچھ الفاظ چھوٹ گئے؛ پڑھتے وقت سطر پر نظر رکھیں۔',
      review: 'نمایاں کیے گئے الفاظ کا تلفظ دہرائیں اور انہیں آہستہ اور واضح پڑھیں۔',
      fast: 'آپ تیز پڑھ رہے ہیں؛ تھوڑا آہستہ پڑھنے سے الفاظ زیادہ واضح ہوں گے۔',
      slow: 'کوشش کریں کہ آپ کی پڑھائی زیادہ رواں ہو اور الفاظ ایک دوسرے سے جڑے ہوں۔',
      pauses: 'آپ کئی بار دیر تک رکے؛ ریکارڈنگ سے پہلے متن ایک بار پڑھ لیں تاکہ اس سے مانوس ہو جائیں۔',
      unclear: 'آواز کافی واضح نہیں؛ مائیکروفون کے قریب ہو جائیں اور پرسکون جگہ پر ریکارڈ کریں۔',
      excellent: 'بہترین پڑھائی! واضح تلفظ اور متن کی مکمل پابندی۔',
      good: 'اچھی پڑھائی، اسی معیار کو برقرار رکھیں۔',
      lv_excellent: 'بہترین', lv_vgood: 'بہت اچھی', lv_good: 'اچھی', lv_ok: 'قابلِ قبول', lv_weak: 'بہتری کی ضرورت ہے'
    },
    zh: {
      incomplete: '没有读完全文；请从头到尾完整朗读，不要跳行。',
      missed: '朗读时漏掉了一些字词；读的时候请用眼睛跟紧每一行。',
      review: '请复习高亮字词的发音，并放慢速度、清楚地朗读。',
      fast: '你读得有点快；稍微放慢一点，字词会更清楚。',
      slow: '试着读得更流畅一些，把字词连贯起来。',
      pauses: '你多次停顿较久；录音前先把文本读一遍，熟悉一下内容。',
      unclear: '声音不够清楚；请靠近麦克风，在安静的地方录音。',
      excellent: '朗读非常出色！发音清楚，完全忠于原文。',
      good: '朗读不错，继续保持。',
      lv_excellent: '优秀', lv_vgood: '很好', lv_good: '良好', lv_ok: '合格', lv_weak: '需要改进'
    }
  };
  function msg(key, lang) { return (MSG[lang] && MSG[lang][key]) || MSG.ar[key] || key; }

  const api = { score, words, normWord, align, sim, msg, LANGS: Object.keys(MSG) };
  root.ReadingScore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
