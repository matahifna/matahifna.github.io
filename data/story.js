/* «قصة المبادرة» — content of the #/story view (built by js/story.js).
   • The Arabic text is the team's own document, word for word (one correction at the user's request: «خمس لغات أخرى», was «ست»). Do not shorten, reword or add to it.
     The other five languages are faithful translations of it.
   • Marks used in the text: [[phrase]] = highlighted words · <<phrase>> = shown large on its own line.
     They only style the words; they add nothing.
   • `label` is a phrase taken from the paragraph itself (a signpost, not a new stage of the story).
   • `values`: the four values named in that paragraph, repeated as tiles under it.
   • PHOTOS: only the team's own photos. Put the files in assets/story/ and add them to the chapter they belong to:
       photos: [{ src: 'assets/story/01.jpg', w: 1600, h: 1067, alt: { ar: '…', en: '…', … }, cap: { ar: '…', … } }]
     (`cap` is optional; `score` is for screenshots of a reading result: it adds a medal with the accuracy shown in the picture.
     Screenshots must be cropped so that no student name is visible.) One, two, three or more photos are arranged automatically, and tapping one enlarges it.
     A chapter without photos shows its text alone — never add a stand-in picture. */
window.STORY = {
  ui: {
    ar: { eyebrow: 'قصة المبادرة', motto: '«لكل مبادرة حكاية، ولكل إنجاز بداية»', title: 'كيف بدأت المبادرة؟', start: 'ابدأ القراءة', end: 'متاحفنا تحفظ الحكاية، وأصواتنا ترويها.', zoom: 'تكبير الصورة', close: 'إغلاق', prev: 'الصورة السابقة', next: 'الصورة التالية', of: '{n} من {t}', acc: 'معدل الدقة' },
    en: { eyebrow: 'The Initiative’s Story', motto: '“Every initiative has a story, and every achievement a beginning”', title: 'How did the initiative begin?', start: 'Start reading', end: 'Our museums keep the story; our voices tell it.', zoom: 'Enlarge the photo', close: 'Close', prev: 'Previous photo', next: 'Next photo', of: '{n} of {t}', acc: 'Accuracy' },
    fr: { eyebrow: 'L’histoire de l’initiative', motto: '« Chaque initiative a son histoire, chaque réussite a son commencement »', title: 'Comment l’initiative a-t-elle commencé ?', start: 'Commencer la lecture', end: 'Nos musées gardent l’histoire, nos voix la racontent.', zoom: 'Agrandir la photo', close: 'Fermer', prev: 'Photo précédente', next: 'Photo suivante', of: '{n} sur {t}', acc: 'Précision' },
    es: { eyebrow: 'La historia de la iniciativa', motto: '«Toda iniciativa tiene una historia y todo logro, un comienzo»', title: '¿Cómo empezó la iniciativa?', start: 'Empezar a leer', end: 'Nuestros museos guardan la historia; nuestras voces la cuentan.', zoom: 'Ampliar la foto', close: 'Cerrar', prev: 'Foto anterior', next: 'Foto siguiente', of: '{n} de {t}', acc: 'Precisión' },
    ur: { eyebrow: 'اقدام کی کہانی', motto: '«ہر اقدام کی ایک کہانی ہوتی ہے، اور ہر کامیابی کا ایک آغاز»', title: 'اس اقدام کا آغاز کیسے ہوا؟', start: 'پڑھنا شروع کریں', end: 'ہمارے عجائب گھر کہانی کو محفوظ رکھتے ہیں، اور ہماری آوازیں اسے سناتی ہیں۔', zoom: 'تصویر بڑی کریں', close: 'بند کریں', prev: 'پچھلی تصویر', next: 'اگلی تصویر', of: '{t} میں سے {n}', acc: 'درستی کی شرح' },
    zh: { eyebrow: '倡议的故事', motto: '“每一项倡议都有故事，每一份成就都有开端”', title: '倡议是如何开始的？', start: '开始阅读', end: '博物馆珍藏故事，我们的声音讲述故事。', zoom: '放大照片', close: '关闭', prev: '上一张', next: '下一张', of: '第 {n} 张，共 {t} 张', acc: '准确率' }
  },
  chapters: [
    {
      id: 'practice', photos: [
        { src: 'assets/story/reading-king-salman.jpg', w: 1600, h: 684, score: 100,
          alt: { ar: 'نتيجة قراءة نص من أقوال الملك سلمان بمعدل دقة 100%', en: 'Reading result for a text of King Salman’s sayings, 100% accuracy', fr: 'Résultat de lecture d’un texte de paroles du roi Salmane, précision de 100 %', es: 'Resultado de lectura de un texto con palabras del rey Salmán, precisión del 100 %', ur: 'شاہ سلمان کے اقوال پر مشتمل متن پڑھنے کا نتیجہ، درستی 100%', zh: '朗读萨勒曼国王语录的结果，准确率100%' },
          cap: { ar: 'من أداة (تقدُّم القراءة) في مايكروسوفت تيمز', en: 'From the “Reading Progress” tool in Microsoft Teams', fr: 'Capture de l’outil « Reading Progress » de Microsoft Teams', es: 'De la herramienta «Reading Progress» de Microsoft Teams', ur: 'مائیکروسافٹ ٹیمز کے (Reading Progress) ٹول سے', zh: '来自微软 Teams 的“Reading Progress”工具' } },
        { src: 'assets/story/reading-national-day.jpg', w: 1600, h: 660, score: 100,
          alt: { ar: 'نتيجة قراءة نص عن اليوم الوطني بمعدل دقة 100%', en: 'Reading result for a text about the National Day, 100% accuracy', fr: 'Résultat de lecture d’un texte sur la fête nationale, précision de 100 %', es: 'Resultado de lectura de un texto sobre el Día Nacional, precisión del 100 %', ur: 'قومی دن کے بارے میں متن پڑھنے کا نتیجہ، درستی 100%', zh: '朗读国庆日文本的结果，准确率100%' },
          cap: { ar: 'من أداة (تقدُّم القراءة) في مايكروسوفت تيمز', en: 'From the “Reading Progress” tool in Microsoft Teams', fr: 'Capture de l’outil « Reading Progress » de Microsoft Teams', es: 'De la herramienta «Reading Progress» de Microsoft Teams', ur: 'مائیکروسافٹ ٹیمز کے (Reading Progress) ٹول سے', zh: '来自微软 Teams 的“Reading Progress”工具' } }
      ],
      label: { ar: 'ممارسة تعليمية', en: 'A teaching practice', fr: 'Une pratique pédagogique', es: 'Una práctica educativa', ur: 'ایک تدریسی مشق', zh: '一项教学实践' },
      text: {
        ar: 'لم تكن فكرة [[(متاحفنا تنطق بهويتنا)]] وليدة اللحظة، بل انطلقت من ممارسة تعليمية أطبقها بصفتي معلمًا للغة العربية، تقوم على تكليف الطلاب بقراءة نصوص متنوعة عبر أداة (تقدُّم القراءة) في منصة مايكروسوفت تيمز، بهدف تنمية مهاراتهم اللغوية وتحسين أدائهم القرائي.',
        en: 'The idea of [[“Our Museums Speak Our Identity”]] was not born on the spur of the moment. It grew out of a teaching practice I follow as an Arabic language teacher: assigning students a variety of texts to read through the “Reading Progress” tool on the Microsoft Teams platform, in order to develop their language skills and improve their reading.',
        fr: 'L’idée de [[« Nos musées racontent notre identité »]] n’est pas née d’un instant. Elle est partie d’une pratique pédagogique que j’applique en tant que professeur de langue arabe : confier aux élèves la lecture de textes variés au moyen de l’outil « Reading Progress » sur la plateforme Microsoft Teams, afin de développer leurs compétences linguistiques et d’améliorer leur lecture.',
        es: 'La idea de [[«Nuestros museos hablan de nuestra identidad»]] no surgió de un momento a otro. Partió de una práctica educativa que aplico como profesor de lengua árabe: encargar a los alumnos la lectura de textos variados mediante la herramienta «Reading Progress» de la plataforma Microsoft Teams, con el fin de desarrollar sus habilidades lingüísticas y mejorar su lectura.',
        ur: '[[(ہمارے عجائب گھر ہماری شناخت کی ترجمانی کرتے ہیں)]] کا خیال اچانک پیدا نہیں ہوا، بلکہ اس کا آغاز ایک تدریسی مشق سے ہوا جس پر میں عربی زبان کے معلم کی حیثیت سے عمل کرتا ہوں۔ اس میں طلبہ کو مائیکروسافٹ ٹیمز پلیٹ فارم پر (Reading Progress) ٹول کے ذریعے متنوع متن پڑھنے کا کام دیا جاتا ہے، تاکہ ان کی لسانی مہارتیں پروان چڑھیں اور ان کی قراءت بہتر ہو۔',
        zh: '[[“我们的博物馆诉说我们的身份”]]这一构想并非一时兴起，而是源于我作为阿拉伯语教师所采用的一项教学实践：通过微软 Teams 平台上的“Reading Progress”工具，布置学生朗读各类文本，以培养他们的语言能力，提高朗读水平。'
      }
    },
    {
      id: 'question', photos: [],
      label: { ar: 'تساؤل', en: 'A question', fr: 'Une question', es: 'Una pregunta', ur: 'ایک سوال', zh: '一个疑问' },
      text: {
        ar: 'ومن خلال متابعتي لأداء الطلاب، وما لمسته لدى عدد منهم من تميّز في القراءة وجودة في الإلقاء، تولّد لديّ تساؤل: <<لماذا لا نستثمر هذا التميّز في عمل يتجاوز حدود النشاط الصفي، ويجمع بين المهارات اللغوية وترسيخ القيم وتعزيز الهوية الوطنية؟>>',
        en: 'As I followed the students’ performance, and noticed how a number of them excelled in reading and delivered the texts so well, a question arose in my mind: <<Why not invest this excellence in a work that goes beyond the limits of classroom activity, and brings together language skills, the instilling of values and the strengthening of national identity?>>',
        fr: 'En suivant les performances des élèves, et en constatant chez plusieurs d’entre eux une lecture remarquable et une belle qualité de diction, une question m’est venue : <<Pourquoi ne pas mettre cette excellence au service d’un travail qui dépasse les limites de l’activité de classe, et qui réunisse les compétences linguistiques, l’ancrage des valeurs et le renforcement de l’identité nationale ?>>',
        es: 'Al seguir el desempeño de los alumnos, y al percibir en varios de ellos una lectura sobresaliente y una buena dicción, me surgió una pregunta: <<¿Por qué no aprovechar esta excelencia en un trabajo que vaya más allá de la actividad del aula y que reúna las habilidades lingüísticas, el afianzamiento de los valores y el fortalecimiento de la identidad nacional?>>',
        ur: 'طلبہ کی کارکردگی پر نظر رکھتے ہوئے، اور ان میں سے کئی کی قراءت میں امتیاز اور ادائیگی کی عمدگی محسوس کرتے ہوئے، میرے ذہن میں ایک سوال پیدا ہوا: <<کیوں نہ ہم اس امتیاز کو ایک ایسے کام میں لگائیں جو کلاس کی سرگرمی کی حدود سے آگے بڑھے، اور لسانی مہارتوں، اقدار کے استحکام اور قومی شناخت کے فروغ کو یکجا کرے؟>>',
        zh: '在关注学生表现的过程中，我发现其中不少人朗读出众、表达优美，于是心中产生了一个疑问：<<为什么不把这份优秀投入到一项超越课堂活动的工作中，让语言能力、价值观的巩固与国家认同的增强融为一体？>>'
      }
    },
    {
      id: 'values', photos: [],
      label: { ar: 'قيمنا حياة', en: 'Qiyamuna Hayah', fr: 'Qiyamuna Hayah', es: 'Qiyamuna Hayah', ur: 'قيمنا حياة', zh: 'Qiyamuna Hayah' },
      values: {
        ar: ['الأمانة', 'التعاون', 'العزيمة', 'الانضباط'], en: ['Honesty', 'Cooperation', 'Determination', 'Discipline'],
        fr: ['Honnêteté', 'Coopération', 'Détermination', 'Discipline'], es: ['Honestidad', 'Cooperación', 'Determinación', 'Disciplina'],
        ur: ['امانت', 'تعاون', 'عزم', 'نظم و ضبط'], zh: ['诚信', '合作', '毅力', '自律']
      },
      text: {
        ar: 'وانطلاقًا من حرصي على تفعيل مبادرة [[(قيمنا حياة)]]، وترسيخ قيمها الأربع: الأمانة، والتعاون، والعزيمة، والانضباط، سعيت إلى توظيف هذا التميّز في مشروع تعليمي يتيح للطلاب ممارسة هذه القيم وتجسيدها في واقعهم العملي.',
        en: 'Out of my keenness to put the [[“Qiyamuna Hayah”]] initiative into practice, and to instil its four values: honesty, cooperation, determination and discipline, I sought to channel this excellence into an educational project that lets students practise these values and embody them in their everyday reality.',
        fr: 'Soucieux de faire vivre l’initiative [[« Qiyamuna Hayah »]] et d’ancrer ses quatre valeurs : l’honnêteté, la coopération, la détermination et la discipline, j’ai cherché à mettre cette excellence au service d’un projet éducatif qui permette aux élèves de pratiquer ces valeurs et de les incarner dans leur réalité concrète.',
        es: 'Movido por mi interés en poner en práctica la iniciativa [[«Qiyamuna Hayah»]] y en afianzar sus cuatro valores: la honestidad, la cooperación, la determinación y la disciplina, procuré emplear esta excelencia en un proyecto educativo que permitiera a los alumnos practicar estos valores y encarnarlos en su realidad cotidiana.',
        ur: '[[(قيمنا حياة)]] اقدام کو فعال کرنے اور اس کی چار اقدار: امانت، تعاون، عزم اور نظم و ضبط کو راسخ کرنے کی اپنی خواہش کے تحت، میں نے کوشش کی کہ اس امتیاز کو ایک ایسے تعلیمی منصوبے میں بروئے کار لاؤں جو طلبہ کو ان اقدار پر عمل کرنے اور انہیں اپنی عملی زندگی میں ڈھالنے کا موقع دے۔',
        zh: '出于推动[[“Qiyamuna Hayah”]]倡议、巩固其四项价值观——诚信、合作、毅力与自律——的愿望，我努力把这份优秀运用到一个教育项目中，让学生能够践行这些价值观，并在实际生活中体现出来。'
      }
    },
    {
      id: 'map', photos: [
        { src: 'assets/story/reading-museum.jpg', w: 1600, h: 534, score: 99,
          alt: { ar: 'نتيجة قراءة نص متحف عمارة المسجد النبوي بمعدل دقة 99%', en: 'Reading result for the text on the Prophet’s Mosque Architecture Museum, 99% accuracy', fr: 'Résultat de lecture du texte sur le musée de l’architecture de la Mosquée du Prophète, précision de 99 %', es: 'Resultado de lectura del texto sobre el Museo de la Arquitectura de la Mezquita del Profeta, precisión del 99 %', ur: 'مسجد نبوی کے فنِ تعمیر کے میوزیم کا متن پڑھنے کا نتیجہ، درستی 99%', zh: '朗读先知清真寺建筑博物馆文本的结果，准确率99%' },
          cap: { ar: 'قراءة نص «متحف عمارة المسجد النبوي»', en: 'Reading the text “Prophet’s Mosque Architecture Museum”', fr: 'Lecture du texte « Musée de l’architecture de la Mosquée du Prophète »', es: 'Lectura del texto «Museo de la Arquitectura de la Mezquita del Profeta»', ur: '«مسجد نبوی کے فنِ تعمیر کا میوزیم» کے متن کی قراءت', zh: '朗读“先知清真寺建筑博物馆”文本' } }
      ],
      label: { ar: 'خريطة تفاعلية', en: 'An interactive map', fr: 'Une carte interactive', es: 'Un mapa interactivo', ur: 'ایک تفاعلی نقشہ', zh: '一张互动地图' },
      text: {
        ar: 'ومن هنا جاءت فكرة توظيف النصوص القرائية التي تتناول متاحف المدينة المنورة في خريطة تفاعلية، [[تنطق فيها المتاحف بأصوات الطلاب]]، وتروي جانبًا من تاريخنا وإرثنا الحضاري.',
        en: 'From here came the idea of using the reading texts about the museums of Al-Madinah Al-Munawwarah in an interactive map, [[where the museums speak in the students’ voices]] and tell a part of our history and cultural heritage.',
        fr: 'De là est venue l’idée d’utiliser les textes de lecture consacrés aux musées de Médine dans une carte interactive, [[où les musées parlent par la voix des élèves]] et racontent une part de notre histoire et de notre patrimoine.',
        es: 'De ahí nació la idea de utilizar los textos de lectura sobre los museos de Medina en un mapa interactivo [[en el que los museos hablan con las voces de los alumnos]] y narran una parte de nuestra historia y de nuestro patrimonio cultural.',
        ur: 'یہیں سے یہ خیال آیا کہ مدینہ منورہ کے عجائب گھروں سے متعلق پڑھنے کے متن ایک تفاعلی نقشے میں استعمال کیے جائیں، [[جس میں عجائب گھر طلبہ کی آوازوں میں بولیں]] اور ہماری تاریخ اور تہذیبی ورثے کا ایک پہلو بیان کریں۔',
        zh: '由此便有了这样的构想：把介绍麦地那博物馆的朗读文本运用到一张互动地图中，[[让博物馆以学生的声音开口说话]]，讲述我们历史与文化遗产的一个侧面。'
      }
    },
    {
      id: 'students', photos: [],
      label: { ar: 'المبادرة والإبداع', en: 'Initiative and creativity', fr: 'Initiative et créativité', es: 'Iniciativa y creatividad', ur: 'پہل اور تخلیق', zh: '主动与创意' },
      text: {
        ar: 'وعندما عرضت الفكرة على الطلاب، وجدت لديهم حماسًا لافتًا، وروحًا عالية من المبادرة والإبداع. فلم يكتفوا بتنفيذ ما طُلب منهم، بل تجاوزوا ذلك إلى تطوير الفكرة وإثرائها بمقترحات نوعية، من أبرزها [[إتاحة المحتوى بخمس لغات أخرى إلى جانب اللغة العربية]]؛ لتتجاوز رسالة المشروع حدود اللغة، وتصل إلى جمهور أوسع.',
        en: 'When I presented the idea to the students, I found in them remarkable enthusiasm and a high spirit of initiative and creativity. They were not content with carrying out what was asked of them; they went further, developing the idea and enriching it with valuable proposals, most notably [[making the content available in five other languages alongside Arabic]], so that the project’s message would cross the boundaries of language and reach a wider audience.',
        fr: 'Lorsque j’ai présenté l’idée aux élèves, j’ai trouvé chez eux un enthousiasme remarquable et un grand esprit d’initiative et de créativité. Ils ne se sont pas contentés d’exécuter ce qui leur était demandé : ils sont allés plus loin, en développant l’idée et en l’enrichissant de propositions de qualité, dont la plus marquante fut de [[rendre le contenu disponible dans cinq autres langues à côté de l’arabe]], afin que le message du projet dépasse les frontières de la langue et touche un public plus large.',
        es: 'Cuando presenté la idea a los alumnos, encontré en ellos un entusiasmo notable y un gran espíritu de iniciativa y creatividad. No se conformaron con hacer lo que se les pedía: fueron más allá, desarrollando la idea y enriqueciéndola con propuestas de calidad, entre las que destaca [[ofrecer el contenido en otros cinco idiomas además del árabe]], para que el mensaje del proyecto superara las fronteras del idioma y llegara a un público más amplio.',
        ur: 'جب میں نے یہ خیال طلبہ کے سامنے رکھا تو ان میں نمایاں جوش اور پہل اور تخلیق کا بلند جذبہ پایا۔ انہوں نے صرف وہی نہیں کیا جو ان سے کہا گیا تھا، بلکہ اس سے آگے بڑھ کر خیال کو ترقی دی اور معیاری تجاویز سے اسے مالا مال کیا، جن میں سب سے نمایاں [[عربی زبان کے ساتھ ساتھ مزید پانچ زبانوں میں مواد کی فراہمی]] تھی، تاکہ منصوبے کا پیغام زبان کی حدود سے آگے بڑھے اور وسیع تر لوگوں تک پہنچے۔',
        zh: '当我把这个构想告诉学生时，我看到了他们非凡的热情，以及高昂的主动精神与创造力。他们并不满足于完成交给自己的任务，而是更进一步，发展并丰富了这一构想，提出了许多高质量的建议，其中最突出的是[[在阿拉伯语之外再以另外五种语言提供内容]]，使项目的信息跨越语言的界限，抵达更广泛的受众。'
      }
    },
    {
      id: 'work', photos: [],
      label: { ar: 'إتقان العمل', en: 'Doing the work well', fr: 'Le travail bien fait', es: 'El trabajo bien hecho', ur: 'کام میں مہارت', zh: '精益求精' },
      text: {
        ar: 'وقد كان لجهود هؤلاء الطلاب المتميزين، وحرصهم على إتقان العمل، وتعاونهم، ومثابرتهم، أثر بالغ في وصول المشروع إلى صورته النهائية. ولم تكن القيم الأربع مجرد مضامين يسعى المشروع إلى ترسيخها، بل كانت [[ممارسات تجلّت في أدائهم، وروحًا صاحبت مراحل عملهم]].',
        en: 'The efforts of these outstanding students, their care to do the work well, their cooperation and their perseverance had a profound effect in bringing the project to its final form. The four values were not merely ideas the project set out to instil; they were [[practices that showed in their performance, and a spirit that accompanied every stage of their work]].',
        fr: 'Les efforts de ces élèves remarquables, leur souci du travail bien fait, leur coopération et leur persévérance ont eu un effet profond pour amener le projet à sa forme finale. Les quatre valeurs n’étaient pas de simples idées que le projet cherchait à ancrer : elles étaient [[des pratiques visibles dans leur travail, et un esprit qui en a accompagné les étapes]].',
        es: 'Los esfuerzos de estos alumnos sobresalientes, su afán por hacer bien el trabajo, su cooperación y su perseverancia tuvieron un profundo efecto para que el proyecto alcanzara su forma final. Los cuatro valores no fueron simples contenidos que el proyecto buscaba afianzar, sino [[prácticas que se manifestaron en su desempeño y un espíritu que acompañó las etapas de su trabajo]].',
        ur: 'ان ممتاز طلبہ کی کوششوں، کام کو عمدگی سے انجام دینے کی لگن، باہمی تعاون اور ثابت قدمی کا منصوبے کو اس کی حتمی شکل تک پہنچانے میں گہرا اثر رہا۔ چار اقدار محض ایسے مضامین نہیں تھے جنہیں منصوبہ راسخ کرنا چاہتا تھا، بلکہ وہ [[ایسے عمل تھے جو ان کی کارکردگی میں نمایاں ہوئے، اور ایسی روح تھی جو ان کے کام کے مراحل میں ساتھ رہی]]۔',
        zh: '这些优秀学生的努力、对工作精益求精的态度、彼此间的合作与坚持，对项目最终成形产生了深远影响。四项价值观并不只是项目力求巩固的内容，更是[[体现在他们表现中的实践，是伴随他们各个工作阶段的精神]]。'
      }
    },
    {
      id: 'project', photos: [],
      label: { ar: 'مشروع إبداعي', en: 'A creative project', fr: 'Un projet créatif', es: 'Un proyecto creativo', ur: 'ایک تخلیقی منصوبہ', zh: '一个创意项目' },
      text: {
        ar: 'وهكذا، تحوّلت ممارسة صفية إلى مشروع إبداعي، <<بدأ بفكرة معلم، ونما بإبداع طلاب، واكتمل بعزيمتهم وتكامل جهودهم؛>> ليجمع بين أصالة الهوية، وسمو القيم، وجمال اللغة، وإمكانات التقنية.',
        en: 'And so a classroom practice became a creative project: <<it began with a teacher’s idea, grew with students’ creativity, and was completed by their determination and combined efforts,>> bringing together the authenticity of identity, the nobility of values, the beauty of language and the possibilities of technology.',
        fr: 'C’est ainsi qu’une pratique de classe est devenue un projet créatif : <<né de l’idée d’un enseignant, il a grandi par la créativité des élèves et s’est accompli grâce à leur détermination et à l’union de leurs efforts,>> pour réunir l’authenticité de l’identité, la noblesse des valeurs, la beauté de la langue et les possibilités de la technologie.',
        es: 'Así, una práctica de aula se convirtió en un proyecto creativo: <<empezó con la idea de un maestro, creció con la creatividad de los alumnos y se completó con su determinación y la suma de sus esfuerzos,>> para reunir la autenticidad de la identidad, la nobleza de los valores, la belleza de la lengua y las posibilidades de la tecnología.',
        ur: 'یوں کلاس کی ایک مشق ایک تخلیقی منصوبے میں بدل گئی، <<جو ایک معلم کے خیال سے شروع ہوا، طلبہ کی تخلیق سے پروان چڑھا، اور ان کے عزم اور مشترکہ کوششوں سے مکمل ہوا؛>> تاکہ شناخت کی اصالت، اقدار کی بلندی، زبان کے حسن اور ٹیکنالوجی کے امکانات کو یکجا کرے۔',
        zh: '就这样，一项课堂实践变成了一个创意项目：<<始于一位教师的构想，成长于学生的创意，完成于他们的毅力与通力合作，>>把身份的纯正、价值观的崇高、语言的优美与技术的潜力融为一体。'
      }
    },
    {
      id: 'born', photos: [], closing: true,
      label: { ar: 'مساحة للإبداع', en: 'Room for creativity', fr: 'Un espace pour créer', es: 'Espacio para la creatividad', ur: 'تخلیق کے لیے جگہ', zh: '创造的空间' },
      text: {
        ar: 'ومن هنا، وُلد مشروع [[(متاحفنا تنطق بهويتنا)]]، شاهدًا على ما يستطيع طلابنا تحقيقه حين نؤمن بقدراتهم، ونمنحهم مساحة للإبداع.',
        en: 'And from here the [[“Our Museums Speak Our Identity”]] project was born, a witness to what our students can achieve when we believe in their abilities and give them room for creativity.',
        fr: 'C’est de là qu’est né le projet [[« Nos musées racontent notre identité »]], témoin de ce que nos élèves peuvent accomplir lorsque nous croyons en leurs capacités et leur offrons un espace pour créer.',
        es: 'Y de ahí nació el proyecto [[«Nuestros museos hablan de nuestra identidad»]], testigo de lo que nuestros alumnos pueden lograr cuando creemos en sus capacidades y les damos espacio para la creatividad.',
        ur: 'اور یہیں سے [[(ہمارے عجائب گھر ہماری شناخت کی ترجمانی کرتے ہیں)]] منصوبے نے جنم لیا، جو اس بات کا گواہ ہے کہ ہمارے طلبہ کیا کچھ حاصل کر سکتے ہیں جب ہم ان کی صلاحیتوں پر یقین رکھیں اور انہیں تخلیق کے لیے جگہ دیں۔',
        zh: '[[“我们的博物馆诉说我们的身份”]]项目由此诞生，它见证了：当我们相信学生的能力，并给予他们创造的空间，他们能够成就什么。'
      }
    }
  ]
};
