/* «دليل طيبة الذكي» — knowledge used by the local engine (js/assistant.js). Free, no server, no key.
   EVERYTHING HERE COMES FROM THE SITE'S OWN VERIFIED DATA — nothing is invented:
   • HOURS: the same opening hours the team wrote in data/museums.js («hours»), turned into numbers so the guide
     can answer "is it open now / on Friday?". If you change a museum's hours text, change its line here too.
     Minutes from midnight; 1440 = 12:00 AM (midnight). Days: 0 Sunday … 6 Saturday (Madinah time).
   • MOSQUE: the Prophet's Mosque position, only used to compute approximate straight-line distances
     to the museums' verified coordinates.
   • FACETS / CUES / DAYS: words people use (Gulf dialect, common misspellings and the six languages).
   • STR: answer templates in the six languages ({n} museum name, {t} time, {d} day or distance, {v} value). */
(function () {
  'use strict';
  const all = (o, c) => { const r = {}; [0, 1, 2, 3, 4, 5, 6].forEach(d => { r[d] = c(d) ? o : null; }); return r; };
  const span = (a, b) => [a, b];

  window.ASSISTANT_KB = {
    HOURS: {
      // السبت–الخميس: 7:00 ص – 11:30 م | الجمعة: 1:00 م – 11:30 م
      'khair-al-khalq': Object.assign(all(span(420, 1410), d => d !== 5), { 5: span(780, 1410) }),
      // السبت–الخميس: 10:00 ص – 7:00 م | الجمعة: مغلق
      'nabawi-architecture': all(span(600, 1140), d => d !== 5),
      // السبت–الخميس: 7:00 ص – 11:30 م | الجمعة: 1:00 م – 12:00 ص
      'qissat-al-khalq': Object.assign(all(span(420, 1410), d => d !== 5), { 5: span(780, 1440) }),
      // الثلاثاء–الأحد: 9:00 ص – 10:00 م | الإثنين: 9:00 ص – 5:00 م
      'arabic-calligraphy': Object.assign(all(span(540, 1320), d => d !== 1), { 1: span(540, 1020) }),
      // مغلق حالياً.
      'hejaz-railway': { closed: true },
      // الأحد–الخميس: 8:00 ص – 10:30 م | الجمعة: 1:00 م – 10:30 م | السبت: 4:00 م – 11:30 م
      'international-seerah': Object.assign(all(span(480, 1350), d => d <= 4), { 5: span(780, 1350), 6: span(960, 1410) })
    },

    MOSQUE: { lat: 24.46727, lng: 39.61117 },

    FACETS: {
      desc: ['وش فيه', 'ايش فيه', 'شنو فيه', 'وش يعرض', 'ماذا يعرض', 'ماذا يوجد', 'ماذا فيه', 'وش يحتوي', 'ماذا يحتوي', 'نبذه', 'تعريف', 'وصف', 'اخبرني عن', 'حدثني عن', 'كلمني عن', 'عطني معلومات', 'معلومات عن', 'وش هو', 'ايش هو', 'ما هو',
        'tell me about', 'what is', "what's in", 'whats in', 'describe', 'information about', 'info about',
        'parle moi', "c'est quoi", 'qu est ce', 'presente', 'que es', 'cuentame', 'hablame', 'informacion sobre',
        'کیا ہے', 'بتائیں', 'بتاو', 'تعارف', '是什么', '介绍', '讲讲', '有什么'],
      hours: ['مواعيد', 'موعد', 'الدوام', 'دوام', 'دوامه', 'ساعات', 'اوقات', 'اوقاته', 'متى يفتح', 'متى يقفل', 'متى يسكر', 'متى يغلق', 'يفتح', 'تفتح', 'يفتحون', 'مفتوحه', 'يقفل', 'يسكر', 'يغلق', 'فاتح', 'مفتوح', 'مقفل', 'مسكر', 'مغلق', 'شغال',
        'hours', 'opening', 'open', 'close', 'closing', 'closed', 'what time',
        'horaire', 'horaires', 'ouvert', 'ouvre', 'ferme', 'quelle heure',
        'horario', 'abre', 'abierto', 'cierra', 'cerrado', 'a que hora',
        'اوقات', 'کھلتا', 'کھلا', 'کھلے', 'بند', 'وقت',
        '开放', '营业', '几点', '时间', '关门', '闭馆'],
      price: ['سعر', 'اسعار', 'بكم', 'كم التذكره', 'كم تذكره', 'كم الدخول', 'رسوم', 'تكلفه', 'قيمه', 'فلوس', 'ريال', 'ارخص', 'رخيص', 'غالي',
        'اطفال', 'طفل', 'بزران', 'عيال', 'صغار', 'اعاقه', 'معاق', 'مجموعات', 'مجموعه', 'قروب', 'جماعه',
        'price', 'prices', 'cost', 'fee', 'fees', 'how much', 'cheap', 'children', 'child', 'kids', 'kid', 'disabled', 'disability', 'group',
        'prix', 'tarif', 'combien', 'cout', 'enfant', 'handicap', 'groupe',
        'precio', 'cuesta', 'cuanto', 'tarifa', 'nino', 'ninos', 'discapacidad', 'grupo',
        'قیمت', 'فیس', 'کتنے', 'کتنی', 'بچے', 'بچوں', 'معذور', 'گروپ',
        '价格', '票价', '多少钱', '费用', '儿童', '孩子', '残疾', '团体'],
      free: ['مجاني', 'مجانا', 'مجانيه', 'ببلاش', 'بدون رسوم', 'بلاش', 'free', 'gratuit', 'gratuite', 'gratis', 'gratuito', 'gratuita', 'مفت', '免费'],
      where: ['وين', 'فين', 'اين', 'مكان', 'مكانه', 'يقع', 'عنوان', 'لوكيشن', 'اتجاهات', 'كيف اروح', 'كيف اوصل', 'الطريق',
        'where', 'location', 'address', 'directions', 'how to get', 'how do i get',
        'ou se', 'ou est', 'adresse', 'itineraire', 'emplacement', 'comment aller',
        'donde', 'direccion', 'ubicacion', 'como llegar',
        'کہاں', 'پتہ', 'مقام', 'راستہ', '在哪', '地址', '位置', '怎么去'],
      distance: ['قريب', 'اقرب', 'بعيد', 'ابعد', 'يبعد', 'المسافه', 'مسافه', 'جنب', 'near', 'nearest', 'closest', 'far', 'distance',
        'proche', 'loin', 'cerca', 'cercano', 'lejos', 'distancia', 'قریب', 'فاصلہ', 'دور', '附近', '最近', '距离', '远'],
      booking: ['حجز', 'احجز', 'الحجز', 'نحجز', 'رابط', 'book', 'booking', 'reserve', 'reservation', 'reserver', 'reservar', 'reserva', 'بکنگ', '预订', '预约'],
      video: ['فيديو', 'فلم', 'فيلم', 'مقطع', 'video', 'film', 'pelicula', 'ویڈیو', '视频', '影片'],
      source: ['مصدر', 'المصدر', 'مرجع', 'من وين المعلومات', 'source', 'reference', 'fuente', 'ماخذ', '来源']
    },

    // "now" vs a day of the week
    NOW: ['الان', 'الحين', 'هالحين', 'حاليا', 'هالوقت', 'now', 'right now', 'currently', 'maintenant', 'en ce moment', 'ahora', 'ابھی', '现在', '目前'],
    TODAY: ['اليوم', 'today', "aujourd'hui", 'aujourd hui', 'hoy', 'آج', '今天'],
    TOMORROW: ['بكره', 'بكرا', 'غدا', 'الغد', 'tomorrow', 'demain', 'manana', '明天'],
    DAYS: [
      ['الاحد', 'sunday', 'dimanche', 'domingo', 'اتوار', '星期日', '周日'],
      ['الاثنين', 'الاتنين', 'monday', 'lundi', 'lunes', 'پیر', '星期一', '周一'],
      ['الثلاثاء', 'الثلوث', 'tuesday', 'mardi', 'martes', 'منگل', '星期二', '周二'],
      ['الاربعاء', 'الاربعا', 'wednesday', 'mercredi', 'miercoles', 'بدھ', '星期三', '周三'],
      ['الخميس', 'thursday', 'jeudi', 'jueves', 'جمعرات', '星期四', '周四'],
      ['الجمعه', 'جمعه', 'friday', 'vendredi', 'viernes', '星期五', '周五'],
      ['السبت', 'saturday', 'samedi', 'sabado', 'ہفتہ', '星期六', '周六']
    ],

    // words meaning "museums in general" (so the answer covers all museums, not the last one discussed)
    GENERAL: ['المتاحف', 'متاحف', 'متحف', 'كل', 'جميع', 'اي متحف', 'museums', 'museum', 'all', 'musees', 'musee', 'tous', 'museos', 'museo', 'todos', 'میوزیم', 'عجائب', '博物馆', '所有'],

    // everyday words that do not change the meaning of a follow-up (so "how much is the ticket?" still means "this museum")
    NEUTRAL: ['تذكره', 'تذاكر', 'تذكرته', 'الدخول', 'دخول', 'زياره', 'ازور', 'نزور', 'ابغى', 'ابغا', 'بغيت', 'ودي', 'اقدر', 'ممكن', 'عطني', 'قلي', 'قولي', 'لو سمحت', 'الحين', 'وش', 'اي', 'المسجد', 'مسجد', 'النبوي', 'الحرم', 'حرم', 'الشريف',
      'ticket', 'tickets', 'much', 'entry', 'entrance', 'visit', 'please', 'want', 'need', 'know', 'which', 'any', 'prophet', 'mosque', 'haram', 'mosquee', 'prophete', 'mezquita', 'profeta', 'نبوی', '清真寺', '先知',
      'billet', 'billets', 'entree', 'visiter', 'visite', 'svp', 'quel', 'quels', 'quelle', 'combien',
      'entrada', 'entradas', 'visitar', 'visita', 'por favor', 'cual', 'cuales', 'que',
      'ٹکٹ', 'داخلہ', 'کون', 'سا', 'سی', 'جانا', '门票', '参观', '请问', '哪些', '哪个'],

    STOP: ['ما', 'ماذا', 'من', 'في', 'فى', 'عن', 'على', 'الى', 'الي', 'هل', 'هو', 'هي', 'كيف', 'وش', 'ايش', 'شو', 'او', 'ثم', 'ان', 'انا', 'ابغى', 'ابي', 'اريد', 'ودي', 'لو', 'يا', 'مع', 'هذا', 'هذه', 'ذلك', 'التي', 'الذي', 'كم', 'عند', 'فيه', 'فيها', 'لي', 'لنا', 'له', 'لها', 'عنه', 'اللي', 'الي', 'متى', 'يوم', 'ليش', 'لماذا', 'طيب', 'زين',
      'the', 'a', 'an', 'is', 'are', 'when', 'day', 'does', 'will', 'quand', 'jour', 'cuando', 'dia', 'کب', 'دن', 'of', 'in', 'on', 'to', 'for', 'and', 'or', 'what', 'which', 'how', 'do', 'does', 'i', 'you', 'me', 'it', 'there', 'can', 'about', 'with', 'tell',
      'le', 'la', 'les', 'de', 'des', 'du', 'un', 'une', 'et', 'est', 'que', 'qui', 'pour', 'sur', 'dans', 'el', 'los', 'las', 'del', 'y', 'es', 'en', 'por', 'con', 'una', 'para',
      'کیا', 'ہے', 'ہیں', 'کے', 'کی', 'کا', 'میں', 'سے', 'کو', 'اور', 'یہ', 'وہ'],

    STR: {
      openNow: { ar: '{n}: مفتوح الآن، ويغلق الساعة {t}.', en: '{n}: open now, closes at {t}.', fr: '{n} : ouvert maintenant, ferme à {t}.', es: '{n}: abierto ahora, cierra a las {t}.', ur: '{n}: ابھی کھلا ہے، {t} پر بند ہوگا۔', zh: '{n}：现在开放，{t} 闭馆。' },
      opensLater: { ar: '{n}: مغلق الآن، ويفتح اليوم الساعة {t}.', en: '{n}: closed now, opens today at {t}.', fr: '{n} : fermé maintenant, ouvre aujourd’hui à {t}.', es: '{n}: cerrado ahora, abre hoy a las {t}.', ur: '{n}: ابھی بند ہے، آج {t} پر کھلے گا۔', zh: '{n}：现在闭馆，今天 {t} 开放。' },
      opensNext: { ar: '{n}: مغلق الآن، ويفتح يوم {d} الساعة {t}.', en: '{n}: closed now, opens on {d} at {t}.', fr: '{n} : fermé maintenant, ouvre {d} à {t}.', es: '{n}: cerrado ahora, abre el {d} a las {t}.', ur: '{n}: ابھی بند ہے، {d} کو {t} پر کھلے گا۔', zh: '{n}：现在闭馆，{d} {t} 开放。' },
      plain: { ar: '{n}: {v}', en: '{n}: {v}', fr: '{n} : {v}', es: '{n}: {v}', ur: '{n}: {v}', zh: '{n}：{v}' },
      closedDay: { ar: 'مغلق', en: 'closed', fr: 'fermé', es: 'cerrado', ur: 'بند', zh: '闭馆' },
      nowTitle: { ar: 'حالة المتاحف الآن (بتوقيت المدينة المنورة: {d} {t}):', en: 'Museums right now (Madinah time: {d} {t}):', fr: 'Les musées en ce moment (heure de Médine : {d} {t}) :', es: 'Los museos ahora (hora de Medina: {d} {t}):', ur: 'اس وقت عجائب گھر (مدینہ منورہ کا وقت: {d} {t}):', zh: '博物馆当前状态（麦地那时间：{d} {t}）：' },
      dayTitle: { ar: 'أوقات المتاحف يوم {d}:', en: 'Museum hours on {d}:', fr: 'Horaires des musées le {d} :', es: 'Horario de los museos el {d}:', ur: '{d} کو عجائب گھروں کے اوقات:', zh: '{d}各博物馆开放时间：' },
      dayOne: { ar: '{n} يوم {d}: {v}', en: '{n} on {d}: {v}', fr: '{n} le {d} : {v}', es: '{n} el {d}: {v}', ur: '{n}، {d} کو: {v}', zh: '{n}（{d}）：{v}' },
      hoursAll: { ar: 'أوقات عمل المتاحف:', en: 'Museum opening hours:', fr: 'Horaires des musées :', es: 'Horario de los museos:', ur: 'عجائب گھروں کے اوقاتِ کار:', zh: '各博物馆开放时间：' },
      hoursNote: { ar: 'الأوقات كما نُشرت في الموقع، وقد تتغير في المواسم والإجازات؛ تأكد من الجهة الرسمية قبل زيارتك.', en: 'Hours as published on this site; they may change during seasons and holidays, so check with the official source before you go.', fr: 'Horaires tels que publiés sur ce site ; ils peuvent changer pendant les saisons et les fêtes, vérifiez auprès de la source officielle avant votre visite.', es: 'Horarios según lo publicado en este sitio; pueden cambiar en temporadas y festivos, confírmalos con la fuente oficial antes de ir.', ur: 'اوقات اس ویب سائٹ پر شائع شدہ ہیں؛ موسم اور تعطیلات میں بدل سکتے ہیں، جانے سے پہلے سرکاری ذریعے سے تصدیق کر لیں۔', zh: '以上为本网站公布的时间，节假日和旺季可能变化，出发前请向官方确认。' },
      pricesAll: { ar: 'أسعار تذاكر المتاحف:', en: 'Museum ticket prices:', fr: 'Tarifs des musées :', es: 'Precios de las entradas:', ur: 'عجائب گھروں کے ٹکٹ کی قیمتیں:', zh: '各博物馆票价：' },
      bookingAll: { ar: 'طريقة الحجز لكل متحف:', en: 'How to book each museum:', fr: 'Réservation pour chaque musée :', es: 'Cómo reservar cada museo:', ur: 'ہر عجائب گھر کی بکنگ:', zh: '各博物馆预订方式：' },
      freeAll: { ar: 'المتاحف التي ذُكر فيها دخول مجاني:', en: 'Museums where free entry is mentioned:', fr: 'Musées où l’entrée gratuite est mentionnée :', es: 'Museos donde se menciona entrada gratuita:', ur: 'جن عجائب گھروں میں مفت داخلے کا ذکر ہے:', zh: '提到免费入场的博物馆：' },
      distAll: { ar: 'المسافة التقريبية بخط مستقيم من المسجد النبوي (من الأقرب):', en: 'Approximate straight-line distance from the Prophet’s Mosque (nearest first):', fr: 'Distance approximative à vol d’oiseau depuis la Mosquée du Prophète (du plus proche) :', es: 'Distancia aproximada en línea recta desde la Mezquita del Profeta (de la más cercana):', ur: 'مسجد نبوی سے سیدھی لکیر میں تقریبی فاصلہ (قریب ترین پہلے):', zh: '距先知清真寺的大致直线距离（由近及远）：' },
      distItem: { ar: '{n}: نحو {d} كم', en: '{n}: about {d} km', fr: '{n} : environ {d} km', es: '{n}: unos {d} km', ur: '{n}: تقریباً {d} کلومیٹر', zh: '{n}：约 {d} 公里' },
      whereOne: { ar: 'يقع {n} على بُعد نحو {d} كم بخط مستقيم من المسجد النبوي. افتحه على الخريطة لترى موقعه بالضبط، أو احصل على الاتجاهات من خرائط Google.', en: '{n} is about {d} km in a straight line from the Prophet’s Mosque. Open it on the map to see its exact location, or get directions in Google Maps.', fr: '{n} se trouve à environ {d} km à vol d’oiseau de la Mosquée du Prophète. Ouvrez-le sur la carte pour voir son emplacement exact, ou obtenez l’itinéraire dans Google Maps.', es: '{n} está a unos {d} km en línea recta de la Mezquita del Profeta. Ábrelo en el mapa para ver su ubicación exacta u obtén indicaciones en Google Maps.', ur: '{n} مسجد نبوی سے سیدھی لکیر میں تقریباً {d} کلومیٹر دور ہے۔ درست مقام دیکھنے کے لیے اسے نقشے پر کھولیں، یا Google Maps میں راستہ دیکھیں۔', zh: '{n}距先知清真寺直线约 {d} 公里。可在地图上查看准确位置，或在 Google 地图中获取路线。' },
      bookUrl: { ar: 'رابط الحجز الرسمي: {v}', en: 'Official booking site: {v}', fr: 'Site officiel de réservation : {v}', es: 'Sitio oficial de reserva: {v}', ur: 'سرکاری بکنگ ویب سائٹ: {v}', zh: '官方预订网站：{v}' },
      videoOne: { ar: 'الفيلم التعريفي لـ«{n}» موجود داخل بطاقته على الخريطة التفاعلية، ويعمل تلقائيًا بلغتك.', en: 'The introductory film of “{n}” is inside its card on the interactive map and plays in your language.', fr: 'Le film de présentation de « {n} » se trouve dans sa fiche sur la carte interactive, dans votre langue.', es: 'La película introductoria de «{n}» está en su ficha del mapa interactivo, en tu idioma.', ur: '«{n}» کی تعارفی فلم انٹرایکٹو نقشے پر اس کے کارڈ میں آپ کی زبان میں موجود ہے۔', zh: '“{n}”的介绍影片在互动地图上的博物馆卡片中，以您的语言播放。' },
      videoSoon: { ar: 'الفيلم التعريفي لـ«{n}» بهذه اللغة سيُضاف قريبًا.', en: 'The introductory film of “{n}” in this language is coming soon.', fr: 'Le film de présentation de « {n} » dans cette langue arrive bientôt.', es: 'La película introductoria de «{n}» en este idioma llegará pronto.', ur: '«{n}» کی تعارفی فلم اس زبان میں جلد شامل ہوگی۔', zh: '“{n}”的该语言介绍影片即将上线。' },
      sourceOne: { ar: 'مصدر معلومات «{n}» في الموقع: {v}.', en: 'Source of the information on “{n}”: {v}.', fr: 'Source des informations sur « {n} » : {v}.', es: 'Fuente de la información sobre «{n}»: {v}.', ur: '«{n}» کی معلومات کا ماخذ: {v}۔', zh: '“{n}”信息来源：{v}。' },
      fromSite: { ar: 'هذا أقرب ما وجدته في محتوى الموقع:', en: 'This is the closest match I found in the site’s content:', fr: 'Voici ce que j’ai trouvé de plus proche dans le contenu du site :', es: 'Esto es lo más cercano que encontré en el contenido del sitio:', ur: 'ویب سائٹ کے مواد میں مجھے یہ قریب ترین جواب ملا:', zh: '这是我在网站内容中找到的最相关信息：' },
      didYou: { ar: 'عذرًا، لا أملك معلومة مؤكدة عن هذا السؤال في محتوى الموقع. جرّب أحد هذه الأسئلة:', en: 'Sorry, I don’t have confirmed information on that in the site’s content. Try one of these:', fr: 'Désolé, je n’ai pas d’information confirmée à ce sujet dans le contenu du site. Essayez l’une de ces questions :', es: 'Lo siento, no tengo información confirmada sobre eso en el contenido del sitio. Prueba una de estas preguntas:', ur: 'معذرت، اس بارے میں ویب سائٹ کے مواد میں مصدقہ معلومات نہیں ہیں۔ ان میں سے کوئی سوال آزمائیں:', zh: '抱歉，网站内容中没有关于此问题的确认信息。试试以下问题：' },
      tryTitle: { ar: 'جرّب أن تسألني:', en: 'Try asking me:', fr: 'Essayez de me demander :', es: 'Prueba a preguntarme:', ur: 'مجھ سے پوچھ کر دیکھیں:', zh: '试着问我：' },
      more: { ar: 'تقدر تسألني عنه أيضًا:', en: 'You can also ask me:', fr: 'Vous pouvez aussi me demander :', es: 'También puedes preguntarme:', ur: 'آپ یہ بھی پوچھ سکتے ہیں:', zh: '你还可以问：' }
    },

    // questions offered as buttons (the guide answers them itself)
    Q: {
      open: { ar: 'ما المتاحف المفتوحة الآن؟', en: 'Which museums are open now?', fr: 'Quels musées sont ouverts maintenant ?', es: '¿Qué museos están abiertos ahora?', ur: 'ابھی کون سے عجائب گھر کھلے ہیں؟', zh: '现在哪些博物馆开放？' },
      prices: { ar: 'كم أسعار تذاكر المتاحف؟', en: 'What are the museum ticket prices?', fr: 'Quels sont les tarifs des musées ?', es: '¿Cuánto cuestan las entradas de los museos?', ur: 'عجائب گھروں کے ٹکٹ کی قیمت کتنی ہے؟', zh: '各博物馆票价是多少？' },
      near: { ar: 'ما أقرب متحف للمسجد النبوي؟', en: 'Which museum is nearest to the Prophet’s Mosque?', fr: 'Quel musée est le plus proche de la Mosquée du Prophète ?', es: '¿Qué museo está más cerca de la Mezquita del Profeta?', ur: 'مسجد نبوی کے قریب ترین عجائب گھر کون سا ہے؟', zh: '哪个博物馆离先知清真寺最近？' },
      friday: { ar: 'ما المتاحف المفتوحة يوم الجمعة؟', en: 'Which museums are open on Friday?', fr: 'Quels musées sont ouverts le vendredi ?', es: '¿Qué museos abren el viernes?', ur: 'جمعہ کو کون سے عجائب گھر کھلے ہیں؟', zh: '星期五哪些博物馆开放？' },
      free: { ar: 'هل يوجد متحف دخوله مجاني؟', en: 'Is there a museum with free entry?', fr: 'Y a-t-il un musée gratuit ?', es: '¿Hay algún museo con entrada gratuita?', ur: 'کیا کسی عجائب گھر میں داخلہ مفت ہے؟', zh: '有免费入场的博物馆吗？' },
      // follow-ups about the museum just discussed
      fNow: { ar: 'هل هو مفتوح الآن؟', en: 'Is it open now?', fr: 'Est-il ouvert maintenant ?', es: '¿Está abierto ahora?', ur: 'کیا یہ ابھی کھلا ہے؟', zh: '现在开放吗？' },
      fPrice: { ar: 'كم سعر تذكرته؟', en: 'How much is the ticket?', fr: 'Combien coûte le billet ?', es: '¿Cuánto cuesta la entrada?', ur: 'اس کا ٹکٹ کتنے کا ہے؟', zh: '门票多少钱？' },
      fWhere: { ar: 'وين مكانه؟', en: 'Where is it?', fr: 'Où se trouve-t-il ?', es: '¿Dónde está?', ur: 'یہ کہاں ہے؟', zh: '它在哪里？' },
      fBook: { ar: 'كيف أحجز له؟', en: 'How do I book it?', fr: 'Comment le réserver ?', es: '¿Cómo lo reservo?', ur: 'اس کی بکنگ کیسے کروں؟', zh: '怎么预订？' },
      fHours: { ar: 'متى يفتح؟', en: 'When does it open?', fr: 'Quand ouvre-t-il ?', es: '¿Cuándo abre?', ur: 'یہ کب کھلتا ہے؟', zh: '什么时候开放？' }
    }
  };
})();
