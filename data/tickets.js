/* «حجز التذاكر» — official booking links for each museum, as supplied by the team.
   • url: copied verbatim — do not shorten or replace. The site itself collects no data: each button opens the
     museum's official booking site in a new tab.
   • status: 'required' (ticket booking required) · 'free' (free entry, advance booking required)
             · 'link' (booking link only, no extra note) · 'none' (no booking needed at all → no button).
   • Museum names, prices and coordinates come from data/museums.js (one source for the whole site).        */
window.TICKETS = {
  items: [
    { museum: 'international-seerah', status: 'required', url: 'https://tickets.asc.sa/' },
    { museum: 'qissat-al-khalq',      status: 'required', url: 'https://tickets.hihala.com/b2c' },
    { museum: 'khair-al-khalq',       status: 'required', url: 'https://tickets.hihala.com/b2c' },
    { museum: 'arabic-calligraphy',   status: 'free',     url: 'https://webook.com/ar/experiences/the-prince-mohammed-bin-salman-global-center-for-arabic-calligraphy-museum-1' },
    { museum: 'nabawi-architecture',  status: 'link',     url: 'https://visits.alharamain.gov.sa/' },
    { museum: 'hejaz-railway',        status: 'none',     url: null }
  ],

  // the team's wording (Arabic) and its translations
  status: {
    required: { ar: 'يتطلب حجز تذكرة', en: 'Ticket booking required', fr: 'Réservation du billet obligatoire', es: 'Requiere reservar la entrada', ur: 'ٹکٹ کی بکنگ ضروری ہے', zh: '需预订门票' },
    free: { ar: 'الدخول مجاني (يتطلب حجز تذكرة مسبقاً)', en: 'Free entry (advance ticket booking required)', fr: 'Entrée gratuite (réservation préalable du billet obligatoire)', es: 'Entrada gratuita (requiere reservar la entrada con antelación)', ur: 'داخلہ مفت (پیشگی ٹکٹ بکنگ ضروری ہے)', zh: '免费入场（需提前预订门票）' },
    link: { ar: 'الحجز عبر الرابط الرسمي', en: 'Booking via the official link', fr: 'Réservation via le lien officiel', es: 'Reserva a través del enlace oficial', ur: 'سرکاری لنک کے ذریعے بکنگ', zh: '通过官方链接预订' },
    none: { ar: 'لا يتطلب حجز تذكرة', en: 'No ticket booking required', fr: 'Aucune réservation de billet requise', es: 'No requiere reservar entrada', ur: 'ٹکٹ بکنگ کی ضرورت نہیں', zh: '无需预订门票' }
  },

  ui: {
    ar: { eyebrow: 'متاحف المدينة المنورة', title: 'حجز تذاكر متاحف المدينة المنورة',
      lead: 'احجز تذكرتك من الموقع الرسمي لكل متحف. يفتح زر الحجز موقع المتحف في نافذة جديدة.',
      book: 'احجز تذكرتك', hours: 'أوقات العمل', price: 'سعر التذكرة', site: 'موقع الحجز',
      onMap: 'عرض على الخريطة', newTab: '(يفتح في نافذة جديدة)',
      note: 'يتم الحجز والدفع في المواقع الرسمية للمتاحف فقط؛ موقعنا لا يطلب أي بيانات ولا يحفظها.' },
    en: { eyebrow: 'Museums of Al-Madinah Al-Munawwarah', title: 'Book tickets for Madinah’s museums',
      lead: 'Book your ticket on each museum’s official site. The booking button opens the museum’s site in a new tab.',
      book: 'Book your ticket', hours: 'Opening hours', price: 'Ticket price', site: 'Booking site',
      onMap: 'View on the map', newTab: '(opens in a new tab)',
      note: 'Booking and payment take place only on the museums’ official sites; our site does not ask for or store any data.' },
    fr: { eyebrow: 'Musées de Médine', title: 'Réserver des billets pour les musées de Médine',
      lead: 'Réservez votre billet sur le site officiel de chaque musée. Le bouton de réservation ouvre le site du musée dans un nouvel onglet.',
      book: 'Réserver mon billet', hours: 'Horaires', price: 'Prix du billet', site: 'Site de réservation',
      onMap: 'Voir sur la carte', newTab: '(s’ouvre dans un nouvel onglet)',
      note: 'La réservation et le paiement se font uniquement sur les sites officiels des musées ; notre site ne demande ni n’enregistre aucune donnée.' },
    es: { eyebrow: 'Museos de Medina', title: 'Reserva de entradas para los museos de Medina',
      lead: 'Reserva tu entrada en el sitio oficial de cada museo. El botón de reserva abre el sitio del museo en una pestaña nueva.',
      book: 'Reservar entrada', hours: 'Horario', price: 'Precio de la entrada', site: 'Sitio de reserva',
      onMap: 'Ver en el mapa', newTab: '(se abre en una pestaña nueva)',
      note: 'La reserva y el pago se hacen solo en los sitios oficiales de los museos; nuestro sitio no pide ni guarda ningún dato.' },
    ur: { eyebrow: 'مدینہ منورہ کے عجائب گھر', title: 'مدینہ منورہ کے عجائب گھروں کے ٹکٹ بک کریں',
      lead: 'ہر عجائب گھر کی سرکاری ویب سائٹ سے اپنا ٹکٹ بک کریں۔ بکنگ کا بٹن عجائب گھر کی ویب سائٹ نئی ٹیب میں کھولتا ہے۔',
      book: 'ٹکٹ بک کریں', hours: 'اوقاتِ کار', price: 'ٹکٹ کی قیمت', site: 'بکنگ کی ویب سائٹ',
      onMap: 'نقشے پر دیکھیں', newTab: '(نئی ٹیب میں کھلتا ہے)',
      note: 'بکنگ اور ادائیگی صرف عجائب گھروں کی سرکاری ویب سائٹس پر ہوتی ہے؛ ہماری ویب سائٹ کوئی معلومات نہ مانگتی ہے نہ محفوظ کرتی ہے۔' },
    zh: { eyebrow: '麦地那的博物馆', title: '预订麦地那博物馆门票',
      lead: '请在各博物馆的官方网站预订门票。点击预订按钮将在新标签页中打开博物馆网站。',
      book: '预订门票', hours: '开放时间', price: '票价', site: '预订网站',
      onMap: '在地图上查看', newTab: '（在新标签页中打开）',
      note: '预订和付款仅在博物馆官方网站进行；本网站不会索取或保存任何信息。' }
  }
};
