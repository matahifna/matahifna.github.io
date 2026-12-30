/* Central list of the museums' introductory videos: one file per museum per language.
   The museum card plays only the file for the visitor's current language and switches it when the language changes.

   • To add or replace a video: put the file in videos/<museum-id>/<lang>.mp4 and write its path here.
   • A language with no video yet: set it to null — the card then shows «الفيديو التعريفي قريبًا» in that language.
   • poster: the still image shown before the video plays (optional).
   File names are neutral on purpose (museum + language only).                                                    */
(function () {
  'use strict';
  const LANGS = ['ar', 'en', 'fr', 'es', 'ur', 'zh'];
  // rev: raise it when a museum's files are replaced under the same names, so browsers fetch the new ones
  const all = (id, rev) => {
    const q = rev ? `?r=${rev}` : '';
    const v = { poster: `videos/${id}/poster.jpg${q}` };
    LANGS.forEach(l => { v[l] = `videos/${id}/${l}.mp4${q}`; });
    return v;
  };

  window.MUSEUM_VIDEOS = {
    'khair-al-khalq':       all('khair-al-khalq', 2),
    'nabawi-architecture':  all('nabawi-architecture', 3),
    'qissat-al-khalq':      all('qissat-al-khalq', 2),
    'arabic-calligraphy':   all('arabic-calligraphy', 2),
    'hejaz-railway':        all('hejaz-railway', 2),
    'international-seerah': all('international-seerah', 2)
    // example of a museum with a missing language:
    // 'some-museum': { poster: 'videos/some-museum/poster.jpg', ar: 'videos/some-museum/ar.mp4', en: null, fr: null, es: null, ur: null, zh: null }
  };
})();
