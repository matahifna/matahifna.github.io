/* «المصادر والمراجع» — the initiative's sources, exactly as supplied by the team.

   LINKS AND OFFICIAL NAMES ARE VERBATIM: never shorten, "clean" (e.g. drop ?si=…), replace or re-spell them.
   Official Arabic names (museums, organisations, channels) are always shown as written; other languages add a
   descriptive gloss next to them, they never replace the original name.                                        */
(function () {
  'use strict';
  // a gloss for each non-Arabic language
  const g = (en, fr, es, ur, zh) => ({ en, fr, es, ur, zh });

  // the Hejaz Railway videos come from no channel: the team made them
  const teamVideo = {
    ar: 'فيديو من إعداد فريق المبادرة بمساعدة الذكاء الاصطناعي.',
    ...g('A video prepared by the initiative team with the help of artificial intelligence.',
      'Vidéo préparée par l’équipe de l’initiative avec l’aide de l’intelligence artificielle.',
      'Vídeo preparado por el equipo de la iniciativa con ayuda de la inteligencia artificial.',
      'یہ ویڈیو اقدام کی ٹیم نے مصنوعی ذہانت کی مدد سے تیار کی ہے۔',
      '本视频由倡议团队借助人工智能制作。')
  };

  // museum names as written in each part of the sources list, with their translations
  const M = {
    khair:  { ar: 'متحف خير الخلق', ...g('Khair Al-Khalq Museum', 'Musée Khair Al-Khalq', 'Museo Khair Al-Khalq', 'خیر الخلق میوزیم', '至善之人博物馆（Khair Al-Khalq）') },
    story:  { ar: 'متحف قصة الخلق', ...g('Story of Creation Museum', 'Musée de l’Histoire de la Création', 'Museo de la Historia de la Creación', 'قصۂ تخلیق میوزیم', '创世故事博物馆') },
    arch:   { ar: 'متحف عمارة المسجد النبوي', ...g('Prophet’s Mosque Architecture Museum', 'Musée de l’architecture de la Mosquée du Prophète', 'Museo de la Arquitectura de la Mezquita del Profeta', 'مسجد نبوی کے فنِ تعمیر کا میوزیم', '先知清真寺建筑博物馆') },
    callig: { ar: 'مركز الأمير محمد بن سلمان العالمي للخط العربي', ...g('Prince Mohammed bin Salman Global Center for Arabic Calligraphy', 'Centre mondial Prince Mohammed ben Salmane pour la calligraphie arabe', 'Centro Mundial Príncipe Mohammed bin Salman de Caligrafía Árabe', 'شہزادہ محمد بن سلمان عالمی مرکز برائے عربی خطاطی', '穆罕默德·本·萨勒曼亲王全球阿拉伯书法中心') },
    rail:   { ar: 'متحف سكة حديد الحجاز', ...g('Hejaz Railway Museum', 'Musée du chemin de fer du Hedjaz', 'Museo del Ferrocarril del Hiyaz', 'حجاز ریلوے میوزیم', '汉志铁路博物馆') },
    siraFull: { ar: 'المتحف الدولي للسيرة النبوية والحضارة الإسلامية', ...g('International Museum of the Prophet’s Biography and Islamic Civilization', 'Musée international de la Sîra du Prophète et de la civilisation islamique', 'Museo Internacional de la Biografía del Profeta y la Civilización Islámica', 'سیرتِ نبوی اور اسلامی تہذیب کا بین الاقوامی میوزیم', '先知传记与伊斯兰文明国际博物馆') },
    sira:   { ar: 'المتحف الدولي للسيرة النبوية', ...g('International Museum of the Prophet’s Biography', 'Musée international de la Sîra du Prophète', 'Museo Internacional de la Biografía del Profeta', 'سیرتِ نبوی کا بین الاقوامی میوزیم', '先知传记国际博物馆') }
  };

  // channels: official Arabic name + link exactly as supplied
  const C = {
    bustan:  { ar: 'قناة بستان الصافي', url: 'https://youtube.com/@assafiyyahmuseumpark6872?si=I8ThbcvyY1EyJ9dH', ...g('Bustan Assafi channel', 'Chaîne Bustan Assafi', 'Canal Bustan Assafi', 'بستان الصافی چینل', 'Bustan Assafi 频道') },
    saad:    { ar: 'قناة صاد الفضائية', url: 'https://youtube.com/@ssadtv?si=cQs8WUQ1v1uA5lm9', ...g('Saad satellite channel', 'Chaîne satellitaire Saad', 'Canal por satélite Saad', 'صاد سیٹلائٹ چینل', 'Saad 卫星频道') },
    rawasin: { ar: 'قناة رواسن', url: 'https://youtube.com/@rawasin1532?si=wYa5_VCxSG2875Pe', ...g('Rawasin channel', 'Chaîne Rawasin', 'Canal Rawasin', 'رواسن چینل', 'Rawasin 频道') },
    moc:     { ar: 'قناة وزارة الثقافة', url: 'https://youtube.com/@mocsaudi?si=5_VgW-CJrhqy3-yV', ...g('Ministry of Culture channel', 'Chaîne du ministère de la Culture', 'Canal del Ministerio de Cultura', 'وزارتِ ثقافت کا چینل', '文化部频道') },
    siraTv:  { ar: 'قناة المتحف الدولي للسيرة النبوية', url: 'https://youtube.com/@salamforfairs?si=0hRbA0jpfjZvIpLz', ...g('International Museum of the Prophet’s Biography channel', 'Chaîne du Musée international de la Sîra du Prophète', 'Canal del Museo Internacional de la Biografía del Profeta', 'سیرتِ نبوی کے بین الاقوامی میوزیم کا چینل', '先知传记国际博物馆频道') }
  };

  window.SOURCES = {
    channels: C,

    // 1) textual & reference sources — one card per museum, in the order supplied
    text: [
      { museum: M.khair, icon: 'crescent',
        org: { ar: 'منصة حيهلا (Hi HALA)', ...g('Hi HALA platform', 'Plateforme Hi HALA', 'Plataforma Hi HALA', 'ہی ہلا (Hi HALA) پلیٹ فارم', 'Hi HALA 平台') },
        url: 'https://hihala.com/ar/',
        visual: 'المواد والفيديوهات المنشورة لقناة بستان الصافي.', channels: ['bustan'] },
      { museum: M.story, icon: 'orbit',
        org: { ar: 'الموقع الرسمي لمتحف وبستان الصافية', ...g('Official website of Assafiyyah Museum & Park', 'Site officiel du musée et du parc Assafiyyah', 'Sitio oficial del Museo y Parque Assafiyyah', 'الصافیہ میوزیم و باغ کی سرکاری ویب سائٹ', 'Assafiyyah 博物馆与花园官方网站') },
        url: 'https://assafiyyah.com/ar/',
        visual: 'المواد والفيديوهات المنشورة لقناة صاد الفضائية.', channels: ['saad'] },
      { museum: M.arch, icon: 'dome',
        org: { ar: 'البوابة الرسمية للحرمين', ...g('Official portal of the Two Holy Mosques', 'Portail officiel des Deux Saintes Mosquées', 'Portal oficial de las Dos Sagradas Mezquitas', 'حرمین شریفین کا سرکاری پورٹل', '两圣寺官方门户') },
        url: 'https://alharamain.gov.sa/public/?site=ar',
        visual: 'المواد والفيديوهات المنشورة لقناة رواسن.', channels: ['rawasin'] },
      { museum: M.callig, icon: 'pen',
        org: { ar: 'هيئة تطوير منطقة المدينة المنورة', ...g('Madinah Region Development Authority', 'Autorité de développement de la région de Médine', 'Autoridad de Desarrollo de la Región de Medina', 'مدینہ منورہ ریجن ڈویلپمنٹ اتھارٹی', '麦地那地区发展局') },
        url: 'https://www.mda.gov.sa/ar',
        visual: 'المواد والفيديوهات المنشورة لقناة وزارة الثقافة.', channels: ['moc'] },
      { museum: M.rail, icon: 'train',
        org: { ar: 'منصة روح المدينة', ...g('“Rouh Al-Madinah” platform', 'Plateforme « Rouh Al-Madinah »', 'Plataforma «Rouh Al-Madinah»', '«روحِ مدینہ» پلیٹ فارم', '“Rouh Al-Madinah”平台') },
        url: 'https://visitmadinahsa.com/ar/destinations/hejaz-railway-museum',
        visual: teamVideo.ar, note: teamVideo },
      { museum: M.siraFull, icon: 'book',
        org: { ar: 'الموقع الرسمي للمتحف (رابطة العالم الإسلامي)', ...g('The museum’s official website (Muslim World League)', 'Site officiel du musée (Ligue islamique mondiale)', 'Sitio oficial del museo (Liga del Mundo Islámico)', 'میوزیم کی سرکاری ویب سائٹ (رابطہ عالمِ اسلامی)', '博物馆官方网站（伊斯兰世界联盟）') },
        url: 'https://ethaf.com/ar',
        visual: 'المواد والفيديوهات المنشورة لقناة المتحف الدولي للسيرة النبوية.', channels: ['siraTv'] }
    ],

    // 2) visual sources — in the order supplied; the Hejaz Railway card holds a note: its video was made by the team
    visual: [
      { museum: M.story,  channels: ['saad'] },
      { museum: M.sira,   channels: ['siraTv'] },
      { museum: M.arch,   channels: ['rawasin'] },
      { museum: M.rail,   note: teamVideo },
      { museum: M.callig, channels: ['moc'] },
      { museum: M.khair,  channels: ['bustan'] }
    ],

    ui: {
      ar: {
        eyebrow: 'موثوقية المحتوى', title: 'المصادر والمراجع', tagline: 'توثيق المعرفة، واستناد المحتوى إلى مصادره',
        intro: 'تم الاعتماد في إعداد وتوثيق المحتوى المعرفي والمرئي على أكثر من مصدر لتعزيز الموثوقية، شملت: المصادر النصية والرقمية الرسمية، وما تم استنباطه من المواد المرئية والفيديوهات المنشورة، بالإضافة إلى المشاهدة الحية والزيارة الميدانية.',
        statMuseums: 'متاحف', statDigital: 'مصادر رقمية', statChannels: 'قنوات مرئية', statField: 'زيارة ميدانية',
        textTitle: 'المصادر النصية والمرجعية', textSub: 'المصادر الرقمية والنصية المرتبطة بالمتاحف الستة، مع مصادر الاستنباط المرئي والمشاهدة الميدانية.',
        labelText: 'المصدر النصي/الرقمي', labelVisual: 'الاستنباط المرئي', visualLead: '', btnSource: 'زيارة المصدر',
        fieldTitle: 'المشاهدة الحية والزيارة الميدانية', fieldLabel: 'المصدر',
        fieldText: 'المعاينة الميدانية المباشرة وتوثيق التفاصيل أثناء الزيارة الواقعية للمواقع والمتاحف.',
        fieldTag: 'مصدر ميداني مباشر — بلا رابط',
        visualTitle: 'المصادر المرئية', visualSub: 'القنوات التي اعتمدنا على موادها المرئية، مرتبة حسب المتاحف.',
        channelKind: 'قناة على YouTube', linkLabel: 'الرابط الأصلي', btnChannel: 'زيارة القناة', newTab: '(يفتح في تبويب جديد)'
      },
      en: {
        eyebrow: 'Content reliability', title: 'Sources & References', tagline: 'Documenting knowledge, grounding content in its sources',
        intro: 'To strengthen reliability, the knowledge and visual content was prepared and documented using more than one source, including official textual and digital sources, what was drawn from published visual materials and videos, as well as live observation and field visits.',
        statMuseums: 'Museums', statDigital: 'Digital sources', statChannels: 'Video channels', statField: 'Field visit',
        textTitle: 'Textual & Reference Sources', textSub: 'The digital and textual sources for the six museums, with the visual sources we drew on and our field observation.',
        labelText: 'Textual / digital source', labelVisual: 'Drawn from visual materials', visualLead: 'Materials and videos published by:', btnSource: 'Visit source',
        fieldTitle: 'Live observation & field visit', fieldLabel: 'Source',
        fieldText: 'Direct on-site inspection and documentation of details during real visits to the sites and museums.',
        fieldTag: 'Direct field source — no link',
        visualTitle: 'Visual Sources', visualSub: 'The channels whose visual materials we relied on, arranged by museum.',
        channelKind: 'YouTube channel', linkLabel: 'Original link', btnChannel: 'Visit channel', newTab: '(opens in a new tab)'
      },
      fr: {
        eyebrow: 'Fiabilité du contenu', title: 'Sources et références', tagline: 'Documenter le savoir, ancrer le contenu dans ses sources',
        intro: 'Pour renforcer la fiabilité, la préparation et la documentation du contenu informatif et visuel se sont appuyées sur plusieurs sources : les sources textuelles et numériques officielles, ce qui a été tiré des supports visuels et des vidéos publiés, ainsi que l’observation directe et la visite sur le terrain.',
        statMuseums: 'Musées', statDigital: 'Sources numériques', statChannels: 'Chaînes vidéo', statField: 'Visite de terrain',
        textTitle: 'Sources textuelles et de référence', textSub: 'Les sources numériques et textuelles des six musées, avec les sources visuelles exploitées et l’observation sur le terrain.',
        labelText: 'Source textuelle / numérique', labelVisual: 'Tiré des supports visuels', visualLead: 'Supports et vidéos publiés par :', btnSource: 'Consulter la source',
        fieldTitle: 'Observation directe et visite de terrain', fieldLabel: 'Source',
        fieldText: 'L’examen direct sur place et la documentation des détails lors de la visite réelle des sites et des musées.',
        fieldTag: 'Source de terrain directe — sans lien',
        visualTitle: 'Sources visuelles', visualSub: 'Les chaînes dont nous avons utilisé les supports visuels, classées par musée.',
        channelKind: 'Chaîne YouTube', linkLabel: 'Lien d’origine', btnChannel: 'Voir la chaîne', newTab: '(s’ouvre dans un nouvel onglet)'
      },
      es: {
        eyebrow: 'Fiabilidad del contenido', title: 'Fuentes y referencias', tagline: 'Documentar el conocimiento y basar el contenido en sus fuentes',
        intro: 'Para reforzar la fiabilidad, la preparación y documentación del contenido informativo y visual se basaron en más de una fuente: las fuentes textuales y digitales oficiales, lo extraído de los materiales visuales y vídeos publicados, además de la observación directa y la visita de campo.',
        statMuseums: 'Museos', statDigital: 'Fuentes digitales', statChannels: 'Canales de vídeo', statField: 'Visita de campo',
        textTitle: 'Fuentes textuales y de referencia', textSub: 'Las fuentes digitales y textuales de los seis museos, junto con las fuentes visuales utilizadas y la observación de campo.',
        labelText: 'Fuente textual / digital', labelVisual: 'Extraído de material visual', visualLead: 'Materiales y vídeos publicados por:', btnSource: 'Visitar la fuente',
        fieldTitle: 'Observación directa y visita de campo', fieldLabel: 'Fuente',
        fieldText: 'La inspección directa sobre el terreno y la documentación de los detalles durante la visita real a los lugares y museos.',
        fieldTag: 'Fuente de campo directa — sin enlace',
        visualTitle: 'Fuentes visuales', visualSub: 'Los canales cuyos materiales visuales utilizamos, ordenados por museo.',
        channelKind: 'Canal de YouTube', linkLabel: 'Enlace original', btnChannel: 'Visitar el canal', newTab: '(se abre en una pestaña nueva)'
      },
      ur: {
        eyebrow: 'مواد کی معتبریت', title: 'ماخذ و حوالہ جات', tagline: 'علم کی دستاویز سازی، اور مواد کو اس کے ماخذ سے جوڑنا',
        intro: 'معتبریت کو مضبوط بنانے کے لیے علمی اور بصری مواد کی تیاری اور دستاویز سازی میں ایک سے زیادہ ذرائع پر انحصار کیا گیا، جن میں سرکاری متنی اور ڈیجیٹل ذرائع، شائع شدہ بصری مواد اور ویڈیوز سے اخذ کردہ معلومات، نیز براہِ راست مشاہدہ اور میدانی دورہ شامل ہیں۔',
        statMuseums: 'میوزیم', statDigital: 'ڈیجیٹل ماخذ', statChannels: 'ویڈیو چینلز', statField: 'میدانی دورہ',
        textTitle: 'متنی اور حوالہ جاتی ماخذ', textSub: 'چھ میوزیمز سے متعلق ڈیجیٹل اور متنی ماخذ، بصری استنباط کے ذرائع اور میدانی مشاہدے کے ساتھ۔',
        labelText: 'متنی / ڈیجیٹل ماخذ', labelVisual: 'بصری استنباط', visualLead: 'ان چینلز کے شائع کردہ مواد اور ویڈیوز:', btnSource: 'ماخذ دیکھیں',
        fieldTitle: 'براہِ راست مشاہدہ اور میدانی دورہ', fieldLabel: 'ماخذ',
        fieldText: 'مقامات اور میوزیمز کے حقیقی دورے کے دوران براہِ راست میدانی معائنہ اور تفصیلات کی دستاویز سازی۔',
        fieldTag: 'براہِ راست میدانی ماخذ — کوئی لنک نہیں',
        visualTitle: 'بصری ماخذ', visualSub: 'وہ چینلز جن کے بصری مواد پر ہم نے انحصار کیا، میوزیمز کی ترتیب سے۔',
        channelKind: 'یوٹیوب چینل', linkLabel: 'اصل لنک', btnChannel: 'چینل دیکھیں', newTab: '(نئے ٹیب میں کھلتا ہے)'
      },
      zh: {
        eyebrow: '内容可靠性', title: '资料来源与参考', tagline: '记录知识，让内容有据可依',
        intro: '为增强可靠性，知识与影像内容的编写和记录参考了多种来源，包括：官方文字与数字资料、从已发布的影像资料和视频中提炼的内容，以及现场观察与实地参观。',
        statMuseums: '座博物馆', statDigital: '个数字来源', statChannels: '个视频频道', statField: '实地参观',
        textTitle: '文字与参考资料', textSub: '六座博物馆的数字与文字资料，以及所参考的影像来源和实地观察。',
        labelText: '文字/数字来源', labelVisual: '影像提炼', visualLead: '以下频道发布的资料和视频：', btnSource: '访问来源',
        fieldTitle: '现场观察与实地参观', fieldLabel: '来源',
        fieldText: '在实地参观各地点和博物馆时进行的直接现场考察与细节记录。',
        fieldTag: '直接实地来源——无链接',
        visualTitle: '影像来源', visualSub: '我们所参考其影像资料的频道，按博物馆排列。',
        channelKind: 'YouTube 频道', linkLabel: '原始链接', btnChannel: '访问频道', newTab: '（在新标签页中打开）'
      }
    }
  };
})();
