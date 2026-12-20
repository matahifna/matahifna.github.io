/* Central list of the museums' introductory videos: one file per museum per language.
   The museum card plays only the file for the visitor's current language and switches it when the language changes.

   • To add or replace a video: put the file in videos/<museum-id>/<lang>.mp4 and write its path here.
   • A language with no video yet: set it to null — the card then shows «الفيديو التعريفي قريبًا» in that language.
   • poster: the still image shown before the video plays (optional).
   File names are neutral on purpose (museum + language only).                                                    */
(function () {
  'use strict';
  const LANGS = ['ar', 'en', 'fr', 'es', 'ur', 'zh'];
  const all = id => {
    const v = { poster: `videos/${id}/poster.jpg` };
    LANGS.forEach(l => { v[l] = `videos/${id}/${l}.mp4`; });
    return v;
  };

  window.MUSEUM_VIDEOS = {
    'khair-al-khalq':       all('khair-al-khalq'),
    'nabawi-architecture':  all('nabawi-architecture'),
    'qissat-al-khalq':      all('qissat-al-khalq'),
    'arabic-calligraphy':   all('arabic-calligraphy'),
    'hejaz-railway':        all('hejaz-railway'),
    'international-seerah': all('international-seerah')
    // example of a museum with a missing language:
    // 'some-museum': { poster: 'videos/some-museum/poster.jpg', ar: 'videos/some-museum/ar.mp4', en: null, fr: null, es: null, ur: null, zh: null }
  };
})();
