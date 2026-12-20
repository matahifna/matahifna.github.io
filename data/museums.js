/* The six museums of the initiative — one record per museum, used by the map, the home page and the assistant.

   • Arabic texts (desc / hours / price) are the team's approved wording, copied as supplied: do not rephrase them.
     Other languages translate them without dropping any detail.
   • In hours and price, " | " separates the lines shown in the card.
   • lat / lng: coordinates published by «روح المدينة» (visitmadinahsa.com, Madinah Region Development Authority),
     checked against OpenStreetMap where the museum is mapped there (see README). Two museums share the
     As-Safiyyah Museum & Park site, so they share its coordinates; `nudge` only shifts their pins on screen.
   • Videos are listed separately in data/videos.js.                                                              */
window.MUSEUMS = [
  {
    id: 'khair-al-khalq', icon: 'heart', lat: 24.4635609, lng: 39.6110434, nudge: -1,
    kw: ['خير الخلق', 'خيرالخلق', 'best of creation', 'khair', 'khalq', 'خیر الخلق', '至善'],
    name: {
      ar: 'متحف خير الخلق', en: 'The Best of Creation Museum (Khair Al-Khalq)', fr: 'Musée Khair Al-Khalq (le Meilleur de la Création)',
      es: 'Museo Khair Al-Khalq (el Mejor de la Creación)', ur: 'خیر الخلق میوزیم', zh: '至善之人博物馆（Khair Al-Khalq）'
    },
    desc: {
      ar: 'وجهة ثقافية تقع ضمن مشروع متحف بستان الصافية في المدينة المنورة، تقدم تجربة معرفية مدعومة بالعروض المرئية والتقنيات الحديثة لتقريب السيرة النبوية والشمائل المحمدية، وربط الأجيال بتاريخ المدينة وإرثها الحضاري.',
      en: 'A cultural destination within the As-Safiyyah Museum & Park project in Madinah. It offers a knowledge experience supported by visual presentations and modern technologies that bring the Prophet’s biography (Sīrah) and his noble qualities (Shamāʾil) closer to visitors, and connects generations with the history of Madinah and its civilisational heritage.',
      fr: 'Une destination culturelle située au sein du projet du musée et parc As-Safiyyah à Médine. Elle propose une expérience de connaissance, appuyée par des présentations visuelles et des technologies modernes, pour rapprocher la biographie du Prophète (Sîra) et ses nobles qualités (Shamâ’il), et relier les générations à l’histoire de Médine et à son héritage de civilisation.',
      es: 'Un destino cultural situado dentro del proyecto del Museo y Parque As-Safiyyah en Medina. Ofrece una experiencia de conocimiento, apoyada en presentaciones visuales y tecnologías modernas, para acercar la biografía del Profeta (Sira) y sus nobles cualidades (Shamail), y conectar a las generaciones con la historia de Medina y su legado civilizatorio.',
      ur: 'مدینہ منورہ میں الصافیہ میوزیم و باغ کے منصوبے کے اندر واقع ایک ثقافتی مقام، جو بصری پیشکشوں اور جدید ٹیکنالوجی کی مدد سے ایک علمی تجربہ فراہم کرتا ہے تاکہ سیرتِ نبوی اور شمائلِ محمدیہ کو قریب لایا جائے، اور نسلوں کو مدینہ کی تاریخ اور اس کے تہذیبی ورثے سے جوڑا جائے۔',
      zh: '位于麦地那“萨菲亚博物馆与花园”（As-Safiyyah Museum & Park）项目内的文化目的地，借助视觉展示和现代技术提供知识体验，让人们更贴近先知传记（Sirah）与先知的高尚品德（Shama’il），并把几代人与麦地那的历史及其文明遗产联系起来。'
    },
    hours: {
      ar: 'السبت–الخميس: 7:00 ص – 11:30 م | الجمعة: 1:00 م – 11:30 م.',
      en: 'Saturday–Thursday: 7:00 AM – 11:30 PM | Friday: 1:00 PM – 11:30 PM.',
      fr: 'Samedi–jeudi : 7 h 00 – 23 h 30 | Vendredi : 13 h 00 – 23 h 30.',
      es: 'Sábado–jueves: 7:00 – 23:30 | Viernes: 13:00 – 23:30.',
      ur: 'ہفتہ تا جمعرات: صبح 7:00 – رات 11:30 | جمعہ: دوپہر 1:00 – رات 11:30۔',
      zh: '周六至周四：7:00 – 23:30 | 周五：13:00 – 23:30。'
    },
    price: {
      ar: '25 ريالاً (20 ريالاً للمجموعات، والبستان مجاني).',
      en: 'SAR 25 (SAR 20 for groups; the park is free).',
      fr: '25 riyals (20 riyals pour les groupes ; le parc est gratuit).',
      es: '25 riales (20 riales para grupos; el parque es gratuito).',
      ur: '25 ریال (گروپس کے لیے 20 ریال، اور باغ مفت ہے)۔',
      zh: '25里亚尔（团体20里亚尔；花园免费）。'
    }
  },
  {
    id: 'nabawi-architecture', icon: 'dome', lat: 24.4658486, lng: 39.6085617,
    kw: ['عماره المسجد', 'عمارة المسجد', 'عماره', 'عمارة', 'توسعه', 'توسعة', 'architecture', 'expansion', 'arquitectura', 'فنِ تعمیر', 'تعمیر', '建筑'],
    name: {
      ar: 'متحف عمارة المسجد النبوي', en: 'Prophet’s Mosque Architecture Museum', fr: 'Musée de l’architecture de la Mosquée du Prophète',
      es: 'Museo de la Arquitectura de la Mezquita del Profeta', ur: 'مسجد نبوی کے فنِ تعمیر کا میوزیم', zh: '先知清真寺建筑博物馆'
    },
    desc: {
      ar: 'معلم تعريفي يبرز تاريخ المسجد النبوي ومراحل توسعته عبر العصور من خلال صور تاريخية ومجسمات ومقتنيات، ويعكس عناية المملكة بخدمة المصلين وتطوير المرافق وفق خطط دقيقة.',
      en: 'An introductory landmark that highlights the history of the Prophet’s Mosque and the stages of its expansion through the ages, using historical photographs, models and artefacts. It reflects the Kingdom’s care in serving worshippers and developing facilities according to precise plans.',
      fr: 'Un lieu de découverte qui met en lumière l’histoire de la Mosquée du Prophète et les étapes de ses agrandissements à travers les époques, au moyen de photographies historiques, de maquettes et d’objets. Il reflète le soin du Royaume à servir les fidèles et à développer les installations selon des plans précis.',
      es: 'Un espacio divulgativo que destaca la historia de la Mezquita del Profeta y las etapas de su ampliación a lo largo de los siglos mediante fotografías históricas, maquetas y piezas. Refleja el cuidado del Reino por servir a los fieles y desarrollar las instalaciones según planes precisos.',
      ur: 'ایک تعارفی مقام جو تاریخی تصاویر، ماڈلز اور نوادرات کے ذریعے مسجد نبوی کی تاریخ اور مختلف ادوار میں اس کی توسیع کے مراحل کو نمایاں کرتا ہے، اور نمازیوں کی خدمت اور سہولیات کو منظم منصوبوں کے مطابق ترقی دینے میں مملکت کی توجہ کی عکاسی کرتا ہے۔',
      zh: '一处介绍性场馆，通过历史照片、模型和藏品展示先知清真寺的历史及其历代扩建的各个阶段，体现了沙特王国在服务礼拜者、按照周密规划发展设施方面的用心。'
    },
    hours: {
      ar: 'السبت–الخميس: 10:00 ص – 7:00 م | الجمعة: مغلق.',
      en: 'Saturday–Thursday: 10:00 AM – 7:00 PM | Friday: Closed.',
      fr: 'Samedi–jeudi : 10 h 00 – 19 h 00 | Vendredi : fermé.',
      es: 'Sábado–jueves: 10:00 – 19:00 | Viernes: cerrado.',
      ur: 'ہفتہ تا جمعرات: صبح 10:00 – شام 7:00 | جمعہ: بند۔',
      zh: '周六至周四：10:00 – 19:00 | 周五：闭馆。'
    },
    price: {
      ar: 'من منافذ البيع في الموقع.',
      en: 'From the ticket outlets on site.',
      fr: 'Aux points de vente sur place.',
      es: 'En los puntos de venta del lugar.',
      ur: 'موقع پر موجود ٹکٹ کاؤنٹرز سے۔',
      zh: '在现场售票点购买。'
    }
  },
  {
    id: 'qissat-al-khalq', icon: 'orbit', lat: 24.4635609, lng: 39.6110434, nudge: 1,
    kw: ['قصه الخلق', 'قصة الخلق', 'story of creation', 'creation story', 'creation', 'قصۂ تخلیق', '创世'],
    name: {
      ar: 'متحف قصة الخلق', en: 'Story of Creation Museum', fr: 'Musée de l’Histoire de la Création',
      es: 'Museo de la Historia de la Creación', ur: 'قصۂ تخلیق میوزیم', zh: '创世故事博物馆'
    },
    desc: {
      ar: 'تجربة معرفية وتأملية جنوب المسجد النبوي ضمن متحف وبستان الصافية، تبدأ بنشأة الكون وخلق الإنسان وقصص الأنبياء وتنتهي بمشاهد البعث والحساب، معتمدةً على العروض السمعية والبصرية والشاشات ثلاثية الأبعاد.',
      en: 'A reflective knowledge experience south of the Prophet’s Mosque, within As-Safiyyah Museum & Park. It begins with the origin of the universe, the creation of humankind and the stories of the prophets, and ends with scenes of the Resurrection and the Reckoning, using audiovisual presentations and 3D screens.',
      fr: 'Une expérience de connaissance et de méditation au sud de la Mosquée du Prophète, au sein du musée et parc As-Safiyyah. Elle commence par l’origine de l’univers, la création de l’être humain et les histoires des prophètes, et se termine par des scènes de la Résurrection et du Jugement, grâce à des présentations audiovisuelles et à des écrans 3D.',
      es: 'Una experiencia de conocimiento y reflexión al sur de la Mezquita del Profeta, dentro del Museo y Parque As-Safiyyah. Comienza con el origen del universo, la creación del ser humano y las historias de los profetas, y termina con escenas de la Resurrección y el Juicio, apoyándose en presentaciones audiovisuales y pantallas 3D.',
      ur: 'مسجد نبوی کے جنوب میں الصافیہ میوزیم و باغ کے اندر ایک علمی اور فکری تجربہ، جو کائنات کی ابتدا، انسان کی تخلیق اور انبیاء کے قصوں سے شروع ہو کر قیامت اور حساب کے مناظر پر ختم ہوتا ہے، اور اس میں سمعی و بصری پیشکشوں اور سہ جہتی (3D) اسکرینوں سے مدد لی جاتی ہے۔',
      zh: '位于先知清真寺南侧、萨菲亚博物馆与花园内的知识与沉思体验：从宇宙的起源、人类的创造和众先知的故事开始，以复活与清算的场景结束，借助视听展示和三维（3D）屏幕呈现。'
    },
    hours: {
      ar: 'السبت–الخميس: 7:00 ص – 11:30 م | الجمعة: 1:00 م – 12:00 ص.',
      en: 'Saturday–Thursday: 7:00 AM – 11:30 PM | Friday: 1:00 PM – 12:00 AM (midnight).',
      fr: 'Samedi–jeudi : 7 h 00 – 23 h 30 | Vendredi : 13 h 00 – 0 h 00 (minuit).',
      es: 'Sábado–jueves: 7:00 – 23:30 | Viernes: 13:00 – 0:00 (medianoche).',
      ur: 'ہفتہ تا جمعرات: صبح 7:00 – رات 11:30 | جمعہ: دوپہر 1:00 – رات 12:00۔',
      zh: '周六至周四：7:00 – 23:30 | 周五：13:00 – 24:00（午夜）。'
    },
    price: {
      ar: '25 ريالاً (20 ريالاً للمجموعات).',
      en: 'SAR 25 (SAR 20 for groups).',
      fr: '25 riyals (20 riyals pour les groupes).',
      es: '25 riales (20 riales para grupos).',
      ur: '25 ریال (گروپس کے لیے 20 ریال)۔',
      zh: '25里亚尔（团体20里亚尔）。'
    }
  },
  {
    id: 'arabic-calligraphy', icon: 'pen', lat: 24.4631785, lng: 39.601937,
    kw: ['الخط العربي', 'خط عربي', 'الخط', 'دار القلم', 'محمد بن سلمان', 'calligraphy', 'calligraphie', 'caligrafia', 'خطاطی', '书法'],
    name: {
      ar: 'مركز الأمير محمد بن سلمان العالمي للخط العربي', en: 'Prince Mohammed bin Salman Global Center for Arabic Calligraphy',
      fr: 'Centre mondial Prince Mohammed ben Salmane pour la calligraphie arabe', es: 'Centro Mundial Príncipe Mohammed bin Salman de Caligrafía Árabe',
      ur: 'شہزادہ محمد بن سلمان عالمی مرکز برائے عربی خطاطی', zh: '穆罕默德·本·萨勒曼亲王全球阿拉伯书法中心'
    },
    desc: {
      ar: 'معلم ثقافي في المدينة المنورة يعرض مخطوطات تاريخية وأدوات الخطاطين ونماذج تُبرز تطور الخطوط العربية كالنسخ والثلث، ويُوثّق مهارة الإتقان الناتجة عن التدريب والالتزام بقواعد الحروف.',
      en: 'A cultural landmark in Madinah that displays historical manuscripts, calligraphers’ tools and examples highlighting the development of Arabic scripts such as Naskh and Thuluth. It documents the mastery that comes from training and from following the rules of the letters.',
      fr: 'Un lieu culturel de Médine qui expose des manuscrits historiques, des outils de calligraphes et des modèles illustrant l’évolution des écritures arabes comme le naskh et le thuluth. Il témoigne de la maîtrise acquise par l’entraînement et le respect des règles des lettres.',
      es: 'Un espacio cultural de Medina que exhibe manuscritos históricos, herramientas de calígrafos y muestras que destacan la evolución de las escrituras árabes como el naskh y el thuluth. Documenta la maestría que nace de la práctica y del respeto a las reglas de las letras.',
      ur: 'مدینہ منورہ کا ایک ثقافتی مرکز جہاں تاریخی مخطوطات، خطاطوں کے اوزار اور ایسے نمونے پیش کیے جاتے ہیں جو نسخ اور ثلث جیسے عربی خطوط کے ارتقا کو نمایاں کرتے ہیں، اور اس مہارت کو محفوظ کرتے ہیں جو مشق اور حروف کے اصولوں کی پابندی سے حاصل ہوتی ہے۔',
      zh: '麦地那的一处文化地标，展出历史手稿、书法家的工具以及展现纳斯赫体、苏卢斯体等阿拉伯书体演变的作品，记录了通过训练和恪守字母规则而达到的精湛技艺。'
    },
    hours: {
      ar: 'الثلاثاء–الأحد: 9:00 ص – 10:00 م | الإثنين: 9:00 ص – 5:00 م.',
      en: 'Tuesday–Sunday: 9:00 AM – 10:00 PM | Monday: 9:00 AM – 5:00 PM.',
      fr: 'Mardi–dimanche : 9 h 00 – 22 h 00 | Lundi : 9 h 00 – 17 h 00.',
      es: 'Martes–domingo: 9:00 – 22:00 | Lunes: 9:00 – 17:00.',
      ur: 'منگل تا اتوار: صبح 9:00 – رات 10:00 | پیر: صبح 9:00 – شام 5:00۔',
      zh: '周二至周日：9:00 – 22:00 | 周一：9:00 – 17:00。'
    },
    price: {
      ar: 'مجاني (يتطلب حجزاً مسبقاً).',
      en: 'Free (advance booking required).',
      fr: 'Gratuit (réservation préalable obligatoire).',
      es: 'Gratuito (requiere reserva previa).',
      ur: 'مفت (پیشگی بکنگ ضروری ہے)۔',
      zh: '免费（需提前预约）。'
    }
  },
  {
    id: 'hejaz-railway', icon: 'train', lat: 24.4619371, lng: 39.6009011, closed: true,
    kw: ['سكه حديد', 'سكة حديد', 'سكه الحديد', 'سكة الحديد', 'الحجاز', 'القطار', 'hejaz', 'hijaz', 'railway', 'train', 'chemin de fer', 'ferrocarril', 'حجاز ریلوے', 'ریلوے', '铁路', '汉志'],
    name: {
      ar: 'متحف سكة حديد الحجاز', en: 'Hejaz Railway Museum', fr: 'Musée du chemin de fer du Hedjaz',
      es: 'Museo del Ferrocarril del Hiyaz', ur: 'حجاز ریلوے میوزیم', zh: '汉志铁路博物馆'
    },
    desc: {
      ar: 'شاهد تاريخي في محطة المدينة المنورة يعود لبدايات القرن العشرين لربط دمشق بالمدينة، ويضم مبانٍ قديمة وقاطرات وعربات توثق تطور النقل وحياة المسافرين تحت عناية المملكة.',
      en: 'A historical landmark at the Madinah station, dating back to the early twentieth century, when the line was built to link Damascus with Madinah. It includes old buildings, locomotives and carriages that document the development of transport and the lives of travellers, under the care of the Kingdom.',
      fr: 'Un témoin historique de la gare de Médine, datant du début du XXe siècle, lorsque la ligne fut construite pour relier Damas à Médine. Il comprend d’anciens bâtiments, des locomotives et des wagons qui retracent l’évolution des transports et la vie des voyageurs, sous l’égide du Royaume.',
      es: 'Un testimonio histórico en la estación de Medina, que se remonta a principios del siglo XX, cuando se construyó la línea para unir Damasco con Medina. Reúne edificios antiguos, locomotoras y vagones que documentan la evolución del transporte y la vida de los viajeros, bajo el cuidado del Reino.',
      ur: 'مدینہ منورہ کے اسٹیشن پر بیسویں صدی کے اوائل کی ایک تاریخی یادگار، جب دمشق کو مدینہ سے ملانے کے لیے یہ لائن بنائی گئی۔ اس میں پرانی عمارتیں، انجن اور ڈبے شامل ہیں جو مملکت کی سرپرستی میں نقل و حمل کے ارتقا اور مسافروں کی زندگی کو محفوظ کرتے ہیں۔',
      zh: '麦地那车站内的一处历史见证，可追溯至二十世纪初，当时修建这条铁路是为了连接大马士革与麦地那。这里保存着旧建筑、机车和车厢，在沙特王国的关怀下记录了交通的发展和旅客的生活。'
    },
    hours: {
      ar: 'مغلق حالياً.',
      en: 'Currently closed.',
      fr: 'Actuellement fermé.',
      es: 'Cerrado actualmente.',
      ur: 'فی الحال بند ہے۔',
      zh: '目前闭馆。'
    },
    price: {
      ar: 'غير متاح حالياً.',
      en: 'Currently unavailable.',
      fr: 'Actuellement indisponible.',
      es: 'No disponible actualmente.',
      ur: 'فی الحال دستیاب نہیں۔',
      zh: '目前不可用。'
    }
  },
  {
    id: 'international-seerah', icon: 'book', lat: 24.4657989, lng: 39.6092919,
    kw: ['السيره', 'السيرة', 'المتحف الدولي', 'الحضاره الاسلاميه', 'الحضارة الإسلامية', 'seerah', 'sira', 'sîra', 'biography', 'biografia', 'biographie', 'سیرت', '传记'],
    name: {
      ar: 'المتحف الدولي للسيرة النبوية والحضارة الإسلامية', en: 'International Museum of the Prophet’s Biography and Islamic Civilization',
      fr: 'Musée international de la Sîra du Prophète et de la civilisation islamique', es: 'Museo Internacional de la Biografía del Profeta y la Civilización Islámica',
      ur: 'سیرتِ نبوی اور اسلامی تہذیب کا بین الاقوامی میوزیم', zh: '先知传记与伊斯兰文明国际博物馆'
    },
    desc: {
      ar: 'وجهة تفاعلية في المدينة المنورة تُعرّف بحياة النبي ﷺ وأخلاقه ورسالته عبر مجسمات وعروض تقنية حديثة توثق الهجرة ومعالم مكة والمدينة، وتعكس توظيف المملكة للتقنية في خدمة التراث النبوي.',
      en: 'An interactive destination in Madinah that introduces the life of the Prophet ﷺ, his character and his message through models and modern technical presentations documenting the Hijrah and the landmarks of Makkah and Madinah. It reflects the Kingdom’s use of technology in serving the Prophetic heritage.',
      fr: 'Une destination interactive à Médine qui présente la vie du Prophète ﷺ, sa morale et son message à travers des maquettes et des présentations technologiques modernes retraçant l’Hégire et les hauts lieux de La Mecque et de Médine. Elle reflète l’usage de la technologie par le Royaume au service de l’héritage prophétique.',
      es: 'Un destino interactivo en Medina que da a conocer la vida del Profeta ﷺ, su carácter y su mensaje mediante maquetas y presentaciones tecnológicas modernas que documentan la Hégira y los lugares emblemáticos de La Meca y Medina. Refleja el uso de la tecnología por parte del Reino al servicio del legado profético.',
      ur: 'مدینہ منورہ میں ایک تفاعلی مقام جو ماڈلز اور جدید تکنیکی پیشکشوں کے ذریعے نبی کریم ﷺ کی حیاتِ مبارکہ، اخلاق اور پیغام سے متعارف کراتا ہے، ہجرت اور مکہ و مدینہ کے معالم کو محفوظ کرتا ہے، اور نبوی ورثے کی خدمت میں مملکت کی جانب سے ٹیکنالوجی کے استعمال کی عکاسی کرتا ہے۔',
      zh: '麦地那的一处互动目的地，通过模型和现代技术展示介绍先知ﷺ的生平、品德与使命，记录迁徙（希吉拉）以及麦加和麦地那的地标，体现了沙特王国运用技术服务先知遗产。'
    },
    hours: {
      ar: 'الأحد–الخميس: 8:00 ص – 10:30 م | الجمعة: 1:00 م – 10:30 م | السبت: 4:00 م – 11:30 م.',
      en: 'Sunday–Thursday: 8:00 AM – 10:30 PM | Friday: 1:00 PM – 10:30 PM | Saturday: 4:00 PM – 11:30 PM.',
      fr: 'Dimanche–jeudi : 8 h 00 – 22 h 30 | Vendredi : 13 h 00 – 22 h 30 | Samedi : 16 h 00 – 23 h 30.',
      es: 'Domingo–jueves: 8:00 – 22:30 | Viernes: 13:00 – 22:30 | Sábado: 16:00 – 23:30.',
      ur: 'اتوار تا جمعرات: صبح 8:00 – رات 10:30 | جمعہ: دوپہر 1:00 – رات 10:30 | ہفتہ: شام 4:00 – رات 11:30۔',
      zh: '周日至周四：8:00 – 22:30 | 周五：13:00 – 22:30 | 周六：16:00 – 23:30。'
    },
    price: {
      ar: '40 ريالاً (عامة) | 70 ريالاً (شاملة) | 20 ريالاً (ذوو الإعاقة) | دون 7 سنوات مجاناً.',
      en: 'SAR 40 (general) | SAR 70 (all-inclusive) | SAR 20 (people with disabilities) | Under 7: free.',
      fr: '40 riyals (entrée générale) | 70 riyals (formule complète) | 20 riyals (personnes en situation de handicap) | Moins de 7 ans : gratuit.',
      es: '40 riales (general) | 70 riales (completa) | 20 riales (personas con discapacidad) | Menores de 7 años: gratis.',
      ur: '40 ریال (عام) | 70 ریال (جامع) | 20 ریال (معذور افراد) | 7 سال سے کم عمر: مفت۔',
      zh: '40里亚尔（普通票）| 70里亚尔（通票）| 20里亚尔（残障人士）| 7岁以下免费。'
    }
  }
];
