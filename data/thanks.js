/* «الشكر والتقدير» — content of the acknowledgements section, in the six site languages.

   NAMES RULE: the students' names live ONLY in this file and are rendered ONLY inside the thanks view
   (js/thanks.js builds it when the view opens and empties it when the visitor leaves).
   The supervisor's name is also shown on the home page, at the team's request (js/home.js reads it from here).
   Never copy names into i18n/, the top bar, the footer, the assistant or another section.

   Letter markup:  [[ … ]] = highlighted phrase   {sup} {wael} = full name with title   {waelN} = name only
                   {school} {comp} = school / competition names from i18n                                         */
(function () {
  'use strict';
  // en / fr / es share one Latin spelling of each personal name
  const lat = (s, more) => Object.assign({ en: s, fr: s, es: s }, more);

  window.THANKS = {
    // honorific patterns ({n} = the name): the supervisor is «الأستاذ», Wael Zain is «الدكتور»
    honor: { ar: 'الأستاذ {n}', en: 'Mr. {n}', fr: 'M. {n}', es: 'Prof. {n}', ur: 'استاد {n}', zh: '{n}老师' },
    honorDr: { ar: 'الدكتور {n}', en: 'Dr. {n}', fr: 'Dr {n}', es: 'Dr. {n}', ur: 'ڈاکٹر {n}', zh: '{n}博士' },

    supervisor: Object.assign({ ar: 'عبدالله علي الشمراني', ur: 'عبداللہ علی الشمرانی', zh: '阿卜杜拉·阿里·沙姆拉尼' }, lat('Abdullah Ali Al-Shamrani')),
    wael:       Object.assign({ ar: 'وائل زين',         ur: 'وائل زین',         zh: '瓦埃勒·宰因' },     lat('Wael Zain')),

    // the six students, in the order given by the team
    team: [
      Object.assign({ ar: 'إبراهيم محمد الفاروقي', ur: 'ابراہیم محمد الفاروقی', zh: '易卜拉欣·穆罕默德·法鲁基' }, lat('Ibrahim Mohammed Al-Farouqi')),
      Object.assign({ ar: 'البراء عبدالله القرني', ur: 'البراء عبداللہ القرنی', zh: '巴拉·阿卜杜拉·卡尔尼' }, lat('Al-Baraa Abdullah Al-Qarni')),
      Object.assign({ ar: 'أنس محمد صباغ', ur: 'انس محمد صباغ', zh: '阿纳斯·穆罕默德·萨巴格' }, lat('Anas Mohammed Sabbagh')),
      Object.assign({ ar: 'علي طارق الحسيني', ur: 'علی طارق الحسینی', zh: '阿里·塔里克·侯赛尼' }, lat('Ali Tariq Al-Husseini')),
      Object.assign({ ar: 'أحمد عبيد العتيبي', ur: 'احمد عبید العتیبی', zh: '艾哈迈德·奥贝德·奥泰比' }, lat('Ahmed Obaid Al-Otaibi')),
      Object.assign({ ar: 'أحمد حسين العواجي', ur: 'احمد حسین العواجی', zh: '艾哈迈德·侯赛因·阿瓦吉' }, lat('Ahmed Hussein Al-Awaji'))
    ],

    text: {
      ar: {
        title: 'الشكر والتقدير',
        sub: 'وراء كل إنجاز أشخاص يستحقون الامتنان',
        letterEyebrow: 'رسالة شكر',
        letter: [
          'نتقدم [[بخالص الشكر وعظيم الامتنان]] لكل من أسهم في دعم هذه المبادرة وإنجاحها، وكان له دور في تحويل فكرتها إلى عمل يهدف إلى تعزيز الوعي بالهوية الوطنية والتعريف بالإرث التاريخي والثقافي للمدينة المنورة.',
          'ونخص بالشكر والتقدير مشرف المبادرة {sup}، على جهوده وإرشاداته ودعمه المستمر، وما قدمه من توجيه ومتابعة كان لهما [[بالغ الأثر]] في إنجاز هذا العمل وإخراجه بالصورة المأمولة.',
          'كما نتقدم بالشكر والتقدير لإدارة {school} على ما وفرته من دعم وبيئة تعليمية محفزة، وإلى القائمين على مسابقة {comp}، على إتاحة هذه الفرصة التي منحتنا دافعًا للإبداع والعمل، وشجعتنا على تقديم مبادرة تسهم في إبراز تاريخ المدينة المنورة وتراثها وتعزيز الاعتزاز بهويتنا الوطنية.',
          'ولا يفوتنا أن نعبر عن تقديرنا للدكتور {waelN} على دعمه ومساهمته، وما قدمه من مساندة كان لها أثر طيب في مسيرة هذا العمل.',
          '[[نسأل الله أن يجزي كل من دعمنا خير الجزاء]]، وأن يجعل هذا العمل نافعًا، وخطوة تسهم في حفظ إرث المدينة المنورة والتعريف به للأجيال القادمة.',
          'لكل من كان جزءًا من هذه الرحلة، شكرًا لكم.'
        ],
        supTag: 'شكر خاص',
        supRole: 'مشرف المبادرة',
        supText: 'تقديرًا لجهوده وإرشاداته ودعمه المستمر، وما قدّمه من توجيه ومتابعة كان لهما بالغ الأثر في إنجاز هذا العمل.',
        teamEyebrow: 'المشاركون',
        teamTitle: 'فريق العمل',
        teamText: 'إنجاز تحقق بتعاون فريق آمن بالفكرة وعمل على تحقيقها',
        member: 'عضو فريق العمل',
        supportEyebrow: 'الداعمون',
        supportTitle: 'شكرًا لكل من دعم هذه المبادرة',
        schoolName: 'الشكر والتقدير لإدارة {school}',
        schoolKind: 'المدرسة',
        schoolText: 'تقديرًا لما وفّرته من بيئة تعليمية محفزة، وما قدّمته من دعم لهذه المبادرة.',
        compKind: 'القائمون على المسابقة',
        compText: 'تقديرًا لإتاحة هذه الفرصة التي منحتنا دافعًا للإبداع والعمل، وشجعتنا على تقديم هذه المبادرة.',
        waelKind: 'شكر وتقدير',
        waelText: 'تقديرًا لدعمه ومساهمته، وما قدّمه من مساندة كان لها أثر طيب في مسيرة هذا العمل.'
      },

      en: {
        title: 'Thanks & Acknowledgements',
        sub: 'Behind every achievement are people who deserve our gratitude',
        letterEyebrow: 'A letter of thanks',
        letter: [
          'We extend our [[sincere thanks and deep gratitude]] to everyone who contributed to supporting this initiative and making it a success, and who played a part in turning its idea into work that aims to raise awareness of national identity and to introduce the historical and cultural heritage of Al-Madinah Al-Munawwarah.',
          'We especially thank the initiative’s supervisor, {sup}, for his efforts, his guidance and his continuous support; the direction and follow-up he provided had [[a profound impact]] on accomplishing this work and presenting it as we had hoped.',
          'We also extend our thanks and appreciation to the administration of {school} for the support and the motivating learning environment it provided, and those in charge of the “{comp}” competition for giving us this opportunity, which gave us the drive to create and to work, and encouraged us to present an initiative that helps highlight the history and heritage of Al-Madinah Al-Munawwarah and strengthen pride in our national identity.',
          'Nor can we forget to express our appreciation to {wael} for his support and contribution; the help he offered had a good effect on the course of this work.',
          '[[We ask Allah to reward everyone who supported us with the best of rewards]], to make this work beneficial, and to make it a step that helps preserve the heritage of Al-Madinah Al-Munawwarah and introduce it to generations to come.',
          'To everyone who was part of this journey: thank you.'
        ],
        supTag: 'Special thanks',
        supRole: 'Initiative Supervisor',
        supText: 'In appreciation of his efforts, guidance and continuous support, and of the direction and follow-up that had a profound impact on accomplishing this work.',
        teamEyebrow: 'The participants',
        teamTitle: 'The Team',
        teamText: 'An achievement made possible by a team that believed in the idea and worked to make it real',
        member: 'Team member',
        supportEyebrow: 'Our supporters',
        supportTitle: 'Thank you to everyone who supported this initiative',
        schoolName: 'Thanks and appreciation to the administration of {school}',
        schoolKind: 'The school',
        schoolText: 'For the motivating learning environment it provided and the support it gave this initiative.',
        compKind: 'The competition organizers',
        compText: 'For offering this opportunity, which gave us the drive to create and to work, and encouraged us to present this initiative.',
        waelKind: 'With appreciation',
        waelText: 'For his support and contribution, and for the help he offered, which had a good effect on the course of this work.'
      },

      fr: {
        title: 'Remerciements',
        sub: 'Derrière chaque réussite, il y a des personnes qui méritent notre gratitude',
        letterEyebrow: 'Lettre de remerciements',
        letter: [
          'Nous adressons nos [[plus sincères remerciements et notre profonde gratitude]] à toutes celles et à tous ceux qui ont contribué à soutenir cette initiative et à la faire réussir, et qui ont aidé à transformer son idée en un travail visant à renforcer la conscience de l’identité nationale et à faire connaître le patrimoine historique et culturel de Médine.',
          'Nous remercions tout particulièrement le superviseur de l’initiative, {sup}, pour ses efforts, ses conseils et son soutien constant : l’encadrement et le suivi qu’il nous a apportés ont eu [[un impact considérable]] sur l’accomplissement de ce travail et sur sa présentation telle que nous l’espérions.',
          'Nous adressons également nos remerciements et notre reconnaissance à la direction du {school} pour le soutien et l’environnement d’apprentissage stimulant qu’elle nous a offerts, ainsi que les organisateurs du concours « {comp} » pour cette opportunité, qui nous a donné l’élan de créer et de travailler, et nous a encouragés à présenter une initiative qui contribue à mettre en valeur l’histoire et le patrimoine de Médine et à renforcer la fierté de notre identité nationale.',
          'Nous ne saurions oublier d’exprimer notre reconnaissance à {wael} pour son soutien et sa contribution ; l’aide qu’il nous a apportée a eu un effet bénéfique sur le parcours de ce travail.',
          '[[Nous prions Allah de récompenser généreusement toutes celles et tous ceux qui nous ont soutenus]], de rendre ce travail utile, et d’en faire un pas qui contribue à préserver le patrimoine de Médine et à le faire connaître aux générations futures.',
          'À toutes celles et à tous ceux qui ont fait partie de ce voyage : merci.'
        ],
        supTag: 'Remerciements particuliers',
        supRole: 'Superviseur de l’initiative',
        supText: 'En reconnaissance de ses efforts, de ses conseils et de son soutien constant, ainsi que de l’encadrement et du suivi qui ont profondément marqué l’accomplissement de ce travail.',
        teamEyebrow: 'Les participants',
        teamTitle: 'L’équipe',
        teamText: 'Une réussite née de la collaboration d’une équipe qui a cru en l’idée et s’est engagée à la concrétiser',
        member: 'Membre de l’équipe',
        supportEyebrow: 'Nos soutiens',
        supportTitle: 'Merci à toutes celles et ceux qui ont soutenu cette initiative',
        schoolName: 'Remerciements et reconnaissance à la direction du {school}',
        schoolKind: 'L’établissement',
        schoolText: 'Pour l’environnement d’apprentissage stimulant qu’il a offert et pour le soutien apporté à cette initiative.',
        compKind: 'Les organisateurs du concours',
        compText: 'Pour cette opportunité qui nous a donné l’élan de créer et de travailler, et nous a encouragés à présenter cette initiative.',
        waelKind: 'Avec reconnaissance',
        waelText: 'Pour son soutien et sa contribution, et pour l’aide apportée, qui a eu un effet bénéfique sur le parcours de ce travail.'
      },

      es: {
        title: 'Agradecimientos',
        sub: 'Detrás de cada logro hay personas que merecen nuestra gratitud',
        letterEyebrow: 'Carta de agradecimiento',
        letter: [
          'Expresamos nuestro [[más sincero agradecimiento y nuestra profunda gratitud]] a todas las personas que contribuyeron a apoyar esta iniciativa y a su éxito, y que ayudaron a convertir su idea en un trabajo que busca reforzar la conciencia de la identidad nacional y dar a conocer el patrimonio histórico y cultural de Medina.',
          'Agradecemos de manera especial al supervisor de la iniciativa, {sup}, su esfuerzo, su orientación y su apoyo constante; la dirección y el seguimiento que nos brindó tuvieron [[un profundo impacto]] en la realización de este trabajo y en presentarlo tal como esperábamos.',
          'Expresamos también nuestro agradecimiento y reconocimiento a la dirección del {school} por el apoyo y el entorno educativo estimulante que nos ofreció, y a los organizadores del concurso «{comp}» por brindarnos esta oportunidad, que nos impulsó a crear y a trabajar, y nos animó a presentar una iniciativa que ayude a destacar la historia y el patrimonio de Medina y a fortalecer el orgullo por nuestra identidad nacional.',
          'No podemos dejar de expresar nuestro reconocimiento a {wael} por su apoyo y su contribución; la ayuda que nos ofreció tuvo un efecto positivo en el desarrollo de este trabajo.',
          '[[Pedimos a Allah que recompense con el mejor de los premios a todos los que nos apoyaron]], que haga de este trabajo algo provechoso y un paso que contribuya a preservar el patrimonio de Medina y a darlo a conocer a las generaciones venideras.',
          'A todos los que formaron parte de este viaje: gracias.'
        ],
        supTag: 'Agradecimiento especial',
        supRole: 'Supervisor de la iniciativa',
        supText: 'En reconocimiento a su esfuerzo, su orientación y su apoyo constante, y a la dirección y el seguimiento que tuvieron un profundo impacto en la realización de este trabajo.',
        teamEyebrow: 'Los participantes',
        teamTitle: 'El equipo',
        teamText: 'Un logro alcanzado gracias a un equipo que creyó en la idea y trabajó para hacerla realidad',
        member: 'Miembro del equipo',
        supportEyebrow: 'Quienes nos apoyaron',
        supportTitle: 'Gracias a todos los que apoyaron esta iniciativa',
        schoolName: 'Agradecimiento y reconocimiento a la dirección del {school}',
        schoolKind: 'El centro educativo',
        schoolText: 'Por el entorno educativo estimulante que ofreció y por el apoyo que brindó a esta iniciativa.',
        compKind: 'Los organizadores del concurso',
        compText: 'Por brindarnos esta oportunidad, que nos impulsó a crear y a trabajar, y nos animó a presentar esta iniciativa.',
        waelKind: 'Con gratitud',
        waelText: 'Por su apoyo y su contribución, y por la ayuda que brindó, que tuvo un efecto positivo en el desarrollo de este trabajo.'
      },

      ur: {
        title: 'شکریہ و اعتراف',
        sub: 'ہر کامیابی کے پیچھے ایسے لوگ ہوتے ہیں جو شکریے کے مستحق ہیں',
        letterEyebrow: 'شکریے کا پیغام',
        letter: [
          'ہم [[تہِ دل سے شکریہ اور گہری ممنونیت]] کے ساتھ اُن تمام افراد کو خراجِ تحسین پیش کرتے ہیں جنہوں نے اس منصوبے کی حمایت اور کامیابی میں حصہ لیا، اور اس کے خیال کو ایک ایسے کام میں ڈھالنے میں کردار ادا کیا جس کا مقصد قومی شناخت کا شعور بیدار کرنا اور مدینہ منورہ کے تاریخی و ثقافتی ورثے کو متعارف کرانا ہے۔',
          'ہم خاص طور پر منصوبے کے نگران {sup} کا شکریہ ادا کرتے ہیں، ان کی محنت، رہنمائی اور مسلسل تعاون پر؛ ان کی جانب سے دی گئی رہنمائی اور نگرانی کا اس کام کی تکمیل اور اسے مطلوبہ صورت میں پیش کرنے پر [[گہرا اثر]] رہا۔',
          'ہم {school} کی انتظامیہ کا بھی شکریہ اور قدردانی کرتے ہیں جس نے تعاون اور حوصلہ افزا تعلیمی ماحول فراہم کیا، اور «{comp}» مقابلے کے منتظمین کا بھی، جنہوں نے یہ موقع فراہم کیا جس نے ہمیں تخلیق اور محنت کا جذبہ دیا، اور ہمیں ایک ایسا منصوبہ پیش کرنے کا حوصلہ بخشا جو مدینہ منورہ کی تاریخ اور ورثے کو اجاگر کرنے اور اپنی قومی شناخت پر فخر کو مضبوط کرنے میں مددگار ہو۔',
          'ہم {wael} کے لیے بھی اپنی قدردانی کا اظہار کرنا نہیں بھول سکتے، ان کے تعاون اور حصہ ڈالنے پر؛ ان کی جانب سے دی گئی مدد کا اس کام کے سفر پر اچھا اثر رہا۔',
          '[[ہم اللہ سے دعا کرتے ہیں کہ وہ ہماری مدد کرنے والے ہر فرد کو بہترین جزا عطا فرمائے]]، اس کام کو نفع بخش بنائے، اور اسے مدینہ منورہ کے ورثے کے تحفظ اور آنے والی نسلوں تک اس کے تعارف کی جانب ایک قدم بنائے۔',
          'اس سفر کا حصہ بننے والے ہر فرد کا، آپ سب کا شکریہ۔'
        ],
        supTag: 'خصوصی شکریہ',
        supRole: 'منصوبے کے نگران',
        supText: 'ان کی محنت، رہنمائی اور مسلسل تعاون کے اعتراف میں، اور اس رہنمائی و نگرانی کے لیے جس کا اس کام کی تکمیل میں گہرا اثر رہا۔',
        teamEyebrow: 'شرکاء',
        teamTitle: 'ٹیم',
        teamText: 'ایک ایسی کامیابی جو اُس ٹیم کے تعاون سے ممکن ہوئی جس نے اس خیال پر یقین رکھا اور اسے حقیقت بنانے کے لیے محنت کی',
        member: 'ٹیم کے رکن',
        supportEyebrow: 'معاونین',
        supportTitle: 'اس منصوبے کی حمایت کرنے والے ہر فرد کا شکریہ',
        schoolName: '{school} کی انتظامیہ کے لیے شکریہ و قدردانی',
        schoolKind: 'اسکول',
        schoolText: 'حوصلہ افزا تعلیمی ماحول فراہم کرنے اور اس منصوبے کی حمایت کرنے پر۔',
        compKind: 'مقابلے کے منتظمین',
        compText: 'یہ موقع فراہم کرنے پر، جس نے ہمیں تخلیق اور محنت کا جذبہ دیا اور یہ منصوبہ پیش کرنے کا حوصلہ بخشا۔',
        waelKind: 'اظہارِ تشکر',
        waelText: 'ان کے تعاون اور حصہ ڈالنے پر، اور اس مدد پر جس کا اس کام کے سفر پر اچھا اثر رہا۔'
      },

      zh: {
        title: '致谢',
        sub: '每一项成就的背后，都有值得我们感激的人',
        letterEyebrow: '致谢信',
        letter: [
          '我们谨向所有支持本倡议、助力其成功，并参与将其构想转化为实际成果的人们，致以[[最诚挚的感谢和深深的谢意]]。这项工作旨在增强对国家认同的认识，并介绍麦地那的历史与文化遗产。',
          '我们特别感谢本倡议的指导者{sup}，感谢他的付出、指导与一贯的支持；他给予的指引与跟进，对完成这项工作并使其以理想的面貌呈现产生了[[深远的影响]]。',
          '我们还要向{school}校方致以感谢与敬意，感谢其所提供的支持和激励人心的学习环境，也感谢“{comp}”竞赛的主办方提供这次机会：它激发了我们创作与努力的动力，鼓励我们推出一项有助于彰显麦地那的历史与遗产、增强我们对国家认同之自豪感的倡议。',
          '我们也不会忘记向{wael}表达谢意，感谢他的支持与贡献；他给予的帮助为这项工作的推进带来了积极的影响。',
          '[[我们祈求真主以最好的回报赐予每一位支持我们的人]]，使这项工作有益于人，并成为保护麦地那遗产、将其介绍给后代的一步。',
          '致每一位参与这段旅程的人：谢谢你们。'
        ],
        supTag: '特别致谢',
        supRole: '倡议指导老师',
        supText: '感谢他的付出、指导与一贯的支持；他的指引与跟进对完成这项工作产生了深远的影响。',
        teamEyebrow: '参与者',
        teamTitle: '工作团队',
        teamText: '这份成果源于一支相信这个想法、并努力将其实现的团队的协作',
        member: '团队成员',
        supportEyebrow: '支持者',
        supportTitle: '感谢所有支持本倡议的人',
        schoolName: '感谢并致敬{school}校方',
        schoolKind: '学校',
        schoolText: '感谢学校提供了激励人心的学习环境，并给予本倡议支持。',
        compKind: '竞赛主办方',
        compText: '感谢主办方提供这次机会，它激发了我们创作与努力的动力，并鼓励我们推出这项倡议。',
        waelKind: '致以谢意',
        waelText: '感谢他的支持与贡献，他给予的帮助为这项工作的推进带来了积极的影响。'
      }
    }
  };
})();
