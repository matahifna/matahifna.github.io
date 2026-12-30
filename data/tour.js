/* «الجولة الافتراضية» — which museum has a walk inside it, and the words of the section.
   To open another museum later: give its record a `url` (the page of its walk) and a `cover`; the "soon" label then disappears. */
window.TOURS = {
  items: [
    { museum: 'nabawi-architecture', url: 'tour/', cover: 'tour/cover.jpg' },
    { museum: 'khair-al-khalq', cover: 'videos/khair-al-khalq/poster.jpg' },
    { museum: 'qissat-al-khalq', cover: 'videos/qissat-al-khalq/poster.jpg?r=2' },
    { museum: 'arabic-calligraphy', cover: 'videos/arabic-calligraphy/poster.jpg' },
    { museum: 'hejaz-railway', cover: 'videos/hejaz-railway/poster.jpg' },
    { museum: 'international-seerah', cover: 'videos/international-seerah/poster.jpg' }
  ],
  ui: {
    ar: { eyebrow: 'امشِ داخل المتحف', title: 'الجولة الافتراضية', lead: 'ادخل المتحف من مكانك: اضغط السهم فتتقدّم خطوة، واسحب الشاشة لتلتفت حولك، من بداية المتحف إلى نهايته.',
      open: 'متاحة الآن', soon: 'تُفتح أبوابها قريبًا', start: 'ابدأ الجولة', text: 'مجسمات توسعات المسجد النبوي عبر العصور، والمنبر، والمقتنيات، وتنتهي عند مجسم المدينة المنورة.', next: 'جولات قادمة',
      note: 'المشاهد حقيقية مأخوذة من تصوير المتحف، وليست بثًا مباشرًا.' },
    en: { eyebrow: 'Walk inside the museum', title: 'Virtual Tour', lead: 'Step into the museum from where you are: press the arrow to move ahead and drag to look around, from the start of the museum to its end.',
      open: 'Open now', soon: 'Doors opening soon', start: 'Start the tour', text: 'Models of the Prophet’s Mosque expansions through the ages, the minbar and the museum’s objects, ending at the model of Madinah.', next: 'Coming tours',
      note: 'These are real views taken from footage of the museum, not a live broadcast.' },
    fr: { eyebrow: 'Marchez dans le musée', title: 'Visite virtuelle', lead: 'Entrez dans le musée depuis chez vous : appuyez sur la flèche pour avancer et faites glisser l’image pour regarder autour de vous, du début à la fin.',
      open: 'Ouverte maintenant', soon: 'Ouverture prochaine', start: 'Commencer la visite', text: 'Les maquettes des agrandissements de la Mosquée du Prophète à travers les époques, le minbar et les objets du musée, jusqu’à la maquette de Médine.', next: 'Prochaines visites',
      note: 'Ce sont des vues réelles tirées d’images filmées au musée, et non une diffusion en direct.' },
    es: { eyebrow: 'Camina dentro del museo', title: 'Recorrido virtual', lead: 'Entra en el museo desde donde estés: pulsa la flecha para avanzar y arrastra la imagen para mirar a tu alrededor, de principio a fin.',
      open: 'Abierto ahora', soon: 'Abre sus puertas pronto', start: 'Empezar el recorrido', text: 'Las maquetas de las ampliaciones de la Mezquita del Profeta a lo largo de los siglos, el mimbar y las piezas del museo, hasta la maqueta de Medina.', next: 'Próximos recorridos',
      note: 'Son vistas reales tomadas de grabaciones del museo, no una emisión en directo.' },
    ur: { eyebrow: 'میوزیم کے اندر چلیں', title: 'ورچوئل سیر', lead: 'جہاں ہیں وہیں سے میوزیم میں داخل ہوں: آگے بڑھنے کے لیے تیر دبائیں اور اردگرد دیکھنے کے لیے اسکرین کو کھینچیں، ابتدا سے آخر تک۔',
      open: 'ابھی دستیاب', soon: 'دروازے جلد کھلیں گے', start: 'سیر شروع کریں', text: 'مختلف ادوار میں مسجد نبوی کی توسیعات کے ماڈل، منبر اور نوادرات، اور آخر میں مدینہ منورہ کا ماڈل۔', next: 'آنے والی سیریں',
      note: 'یہ میوزیم کی فلم بندی سے لیے گئے حقیقی مناظر ہیں، براہِ راست نشریات نہیں۔' },
    zh: { eyebrow: '走进博物馆', title: '虚拟游览', lead: '足不出户走进博物馆：点按箭头前进，拖动画面环顾四周，从起点一直走到终点。',
      open: '现已开放', soon: '即将开放', start: '开始游览', text: '先知清真寺历代扩建的模型、敏拜尔（讲坛）与馆藏展品，最后到达麦地那城市模型。', next: '即将推出的游览',
      note: '画面取自博物馆内的实拍视频，并非直播。' }
  }
};
