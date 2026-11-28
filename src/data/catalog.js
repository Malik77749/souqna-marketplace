/* ============================================================
   سوقنا — Catalog data (taxonomy modelled on noon Saudi Arabia)
   Departments → Subcategories → Third-level branches
   ============================================================ */

const S = (slug, name, emoji, tone, children = []) => ({ slug, name, emoji, tone, children })

const STATIC_DEPARTMENTS = [
  {
    slug: 'electronics', name: 'الإلكترونيات والموبايلات', emoji: '📱', tone: 'blue',
    subs: [
      S('mobiles', 'الجوالات', '📱', 'blue', ['جوالات آيفون', 'جوالات سامسونج', 'جوالات شاومي', 'جوالات هونر', 'جوالات هواوي', 'جوالات أوبو', 'جوالات ألعاب']),
      S('tablets', 'الأجهزة اللوحية', '📲', 'violet', ['آيباد', 'تابلت سامسونج', 'تابلت لينوفو', 'تابلت هواوي', 'ملحقات التابلت']),
      S('laptops', 'اللابتوبات', '💻', 'slate', ['لابتوب ألعاب', 'لابتوب أعمال', 'لابتوب ماك', 'لابتوب طلاب', 'شواحن وملحقات']),
      S('tvs', 'التلفزيونات', '📺', 'teal', ['تلفزيون 4K', 'تلفزيون OLED', 'تلفزيون ذكي', 'حاملات وقواعد', 'بروجكتر']),
      S('audio', 'الصوتيات والسماعات', '🎧', 'pink', ['سماعات رأس', 'إيربودز', 'مكبرات صوت', 'مكبرات محمولة', 'أنظمة صوتية سينمائية']),
      S('gaming', 'أجهزة الألعاب', '🎮', 'violet', ['بلايستيشن', 'إكس بوكس', 'نيتندو سويتش', 'كراسي الألعاب', 'ألعاب وملحقات']),
      S('cameras', 'الكاميرات', '📷', 'slate', ['كاميرات DSLR', 'كاميرات ميرورليس', 'كاميرات أكشن', 'كاميرات فورية', 'عدسات وإكسسوارات']),
      S('wearables', 'الساعات الذكية', '⌚', 'blue', ['ساعة أبل', 'ساعة سامسونج', 'ساعات رياضية', 'أحزمة وإكسسوارات']),
      S('phone-accessories', 'ملحقات الجوالات', '🔌', 'sand', ['شواحن', 'كفرات وحافظات', 'واقيات الشاشة', 'بنوك طاقة', 'كابلات']),
      S('smart-home', 'المنزل الذكي', '🏠', 'green', ['مساعدات ذكية', 'إضاءة ذكية', 'كاميرات مراقبة', 'مقابس ذكية', 'مكانس روبوت']),
      S('monitors', 'الشاشات ومستلزمات الكمبيوتر', '🖥️', 'slate', ['شاشات', 'طابعات', 'راوترات', 'لوحات مفاتيح', 'ماوس'])
    ]
  },
  {
    slug: 'beauty', name: 'الجمال والعطور', emoji: '💄', tone: 'pink',
    subs: [
      S('perfumes', 'العطور', '🧴', 'pink', ['عطور نسائية', 'عطور رجالية', 'عطور مشتركة', 'دهن عود', 'بخور ومعمول']),
      S('skincare', 'العناية بالبشرة', '🧖', 'warm', ['غسول الوجه', 'سيروم', 'مرطبات', 'واقي شمس', 'ماسكات', 'تونر']),
      S('makeup', 'المكياج', '💅', 'pink', ['أحمر شفاه', 'كريم أساس', 'ماسكارا', 'ظلال عيون', 'أظافر', 'فرش مكياج']),
      S('haircare', 'العناية بالشعر', '💇', 'violet', ['شامبو', 'بلسم', 'زيوت', 'علاجات وماسكات', 'أدوات تصفيف']),
      S('personal-care', 'العناية الشخصية', '🧼', 'teal', ['منظفات الجسم', 'مزيل عرق', 'عناية الفم', 'حلاقة', 'عناية باليدين']),
      S('mens-grooming', 'العناية الرجالية', '🪒', 'slate', ['حلاقة اللحية', 'ماكينات حلاقة', 'عطور رجالية', 'عناية بالبشرة']),
      S('beauty-tools', 'أدوات التجميل', '💈', 'sand', ['أجهزة سيشوار', 'مملسات وفرش شعر', 'أجهزة إزالة الشعر', 'مرايا مضيئة'])
    ]
  },
  {
    slug: 'home', name: 'المنزل والمطبخ', emoji: '🏡', tone: 'sand',
    subs: [
      S('kitchen-dining', 'المطبخ وأدوات الطعام', '🍽️', 'warm', ['أطقم صحون', 'أواني طهي', 'أكواب وكاسات', 'أدوات طعام', 'حافظات', 'سكاكين']),
      S('home-decor', 'ديكورات المنازل', '🖼️', 'sand', ['سجاد', 'إضاءة ديكور', 'مرايا', 'ساعات حائط', 'شموع', 'مزهريات', 'ستائر']),
      S('small-appliances', 'أجهزة المطبخ المنزلية', '☕', 'warm', ['صانعات قهوة', 'غلايات', 'محضرات طعام', 'قلايات هوائية', 'عصارات', 'خفاقات']),
      S('large-appliances', 'الأجهزة الكهربائية الكبيرة', '🧊', 'teal', ['ثلاجات', 'غسالات', 'مواقد', 'غسالات صحون', 'مكيفات']),
      S('patio', 'الفناء وحديقة المنزل', '🌿', 'green', ['أثاث خارجي', 'مظلات', 'شوايات', 'أدوات بستنة', 'إضاءة حديقة']),
      S('bathroom', 'الحمامات', '🛁', 'teal', ['مناشف', 'إكسسوارات حمام', 'ستائر حمام', 'مستلزمات الحمام']),
      S('storage', 'التخزين والتنظيم', '📦', 'sand', ['رفوف', 'صناديق تنظيم', 'خزائن', 'منظمات مطبخ']),
      S('bedding', 'مستلزمات السرير', '🛏️', 'violet', ['أطقم شراشف', 'بطانيات', 'وسائد', 'مراتب', 'أغطية لحاف']),
      S('furniture', 'الأثاث', '🛋️', 'sand', ['أثاث معيشة', 'غرف نوم', 'مكاتب منزلية', 'كراسي', 'أثاث أطفال'])
    ]
  },
  {
    slug: 'grocery', name: 'البقالة', emoji: '🛒', tone: 'green',
    subs: [
      S('food', 'المواد الغذائية', '🍚', 'warm', ['أرز ومكرونة', 'زيت وسمن', 'معلبات', 'بهارات', 'طحين']),
      S('beverages', 'المشروبات', '🥤', 'teal', ['مياه', 'مشروبات غازية', 'قهوة وشاي', 'عصائر', 'مشروبات طاقة']),
      S('dairy', 'الألبان والأجبان', '🥛', 'blue', ['حليب', 'جبن', 'زبادي', 'بيض', 'زبدة']),
      S('fresh', 'الطازج والفواكه', '🍎', 'green', ['فواكه', 'خضار', 'لحوم ودجاج', 'خبز طازج']),
      S('snacks', 'المكسرات والوجبات الخفيفة', '🥜', 'warm', ['مكسرات', 'شوكولاتة', 'بسكويت', 'شيبس', 'حلوى']),
      S('household', 'مستلزمات المنزل اليومية', '🧻', 'slate', ['منظفات', 'مناديل', 'أكياس', 'مستلزمات ورقية'])
    ]
  },
  {
    slug: 'men', name: 'أزياء الرجال', emoji: '👔', tone: 'slate',
    subs: [
      S('men-shirts', 'قمصان رجالية', '👔', 'slate', ['قمصان كلاسيك', 'قمصان كاجوال', 'قمصان رياضية']),
      S('men-tshirts', 'تيشيرتات وبولو', '👕', 'blue', ['تيشيرتات', 'بولو', 'هوديات', 'سويت شيرت']),
      S('men-pants', 'بناطيل رجالية', '👖', 'slate', ['جينز', 'بناطيل قماش', 'شورتات', 'بناطيل رياضية']),
      S('men-shoes', 'أحذية رجالية', '👞', 'sand', ['سنيكرز', 'أحذية رسمية', 'صنادل', 'شبشب']),
      S('men-outerwear', 'جاكيتات ومعاطف', '🧥', 'slate', ['جاكيتات خفيفة', 'معاطف', 'بليزرات']),
      S('men-traditional', 'الثوب والشماغ', '🧕', 'sand', ['ثياب', 'شماغ وغترة', 'بشت', 'ملحقات']),
      S('men-accessories', 'إكسسوارات رجالية', '⌚', 'slate', ['محافظ', 'أحزمة', 'ساعات', 'نظارات'])
    ]
  },
  {
    slug: 'women', name: 'أزياء النساء', emoji: '👗', tone: 'pink',
    subs: [
      S('dresses', 'الفساتين', '👗', 'pink', ['فساتين سهرة', 'فساتين كاجوال', 'فساتين صيفية', 'فساتين محتشمة']),
      S('abayas', 'العبايات', '🧕', 'slate', ['عبايات كاجوال', 'عبايات مناسبات', 'عبايات مطرزة', 'طرح وشيلان']),
      S('women-tops', 'بلوزات وتوبات', '👚', 'pink', ['بلوزات', 'توبات', 'قمصان نسائية', 'تيشيرتات']),
      S('women-pants', 'بناطيل وتنورات', '👖', 'violet', ['جينز نسائي', 'بناطيل قماش', 'تنورات', 'ليقنز']),
      S('women-shoes', 'أحذية نسائية', '👠', 'pink', ['كعب عالي', 'سنيكرز نسائي', 'صنادل', 'بوت']),
      S('women-bags', 'حقائب وأمتعة', '👜', 'warm', ['حقائب يد', 'حقائب كتف', 'شنط سفر', 'محافظ']),
      S('women-accessories', 'إكسسوارات نسائية', '💍', 'warm', ['أقراط', 'قلائد', 'أساور', 'نظارات شمسية']),
      S('sleepwear', 'ملابس النوم', '🩱', 'violet', ['بيجامات', 'قمصان نوم', 'روب', 'شباشب'])
    ]
  },
  {
    slug: 'kids', name: 'أزياء الأطفال', emoji: '🧸', tone: 'warm',
    subs: [
      S('boys', 'أزياء الأولاد', '👦', 'blue', ['تيشيرتات', 'أطقم', 'بناطيل', 'أحذية']),
      S('girls', 'أزياء البنات', '👧', 'pink', ['فساتين', 'أطقم', 'تيشيرتات', 'أحذية']),
      S('baby-clothes', 'ملابس المواليد', '🍼', 'warm', ['بودي سوت', 'أطقم مواليد', 'قبعات وجوارب']),
      S('kids-shoes', 'أحذية الأطفال', '👟', 'teal', ['سنيكرز', 'أحذية مدرسية', 'صنادل']),
      S('school', 'المستلزمات المدرسية', '🎒', 'sand', ['شنط مدرسية', 'مقالم', 'أدوات مكتبية'])
    ]
  },
  {
    slug: 'baby', name: 'مستلزمات الأم والبيبي', emoji: '🍼', tone: 'teal',
    subs: [
      S('diapers', 'الحفاظات والعناية', '🧷', 'blue', ['حفاظات', 'مناديل مبللة', 'كريمات حفاض']),
      S('feeding', 'الرضاعة والتغذية', '🍼', 'teal', ['رضاعات', 'حليب أطفال', 'أطباق وأدوات', 'مضخات حليب']),
      S('strollers', 'عربات ومقاعد', '🚼', 'slate', ['عربات أطفال', 'مقاعد سيارة', 'كراسي طعام', 'حمالات']),
      S('nursery', 'غرف الأطفال', '🧸', 'warm', ['أسرّة', 'مفارش', 'ألعاب تعليق', 'إضاءة ليلية'])
    ]
  },
  {
    slug: 'toys', name: 'الألعاب', emoji: '🎲', tone: 'violet',
    subs: [
      S('educational', 'ألعاب تعليمية', '🧩', 'green', ['بازل', 'ألعاب حروف', 'ألعاب STEM', 'كتب تفاعلية']),
      S('action', 'شخصيات وألعاب حركة', '🦸', 'red', ['شخصيات أكشن', 'سيارات', 'ديناصورات', 'طائرات']),
      S('dolls', 'دمى وألعاب بنات', '🪆', 'pink', ['دمى', 'بيوت دمى', 'ملحقات دمى', 'أطقم طبي']),
      S('outdoor-toys', 'ألعاب خارجية', '⚽', 'green', ['دراجات', 'سكوتر', 'ألعاب رمل', 'مراجيح']),
      S('board-games', 'ألعاب لوحية', '🎲', 'sand', ['ألعاب عائلية', 'ألعاب ورق', 'شطرنج', 'ألغاز']),
      S('rc-toys', 'ألعاب تحكم عن بعد', '🚗', 'blue', ['سيارات RC', 'طائرات درون', 'قوارب'])
    ]
  },
  {
    slug: 'sports', name: 'الرياضة واللياقة البدنية', emoji: '🏋️', tone: 'green',
    subs: [
      S('fitness', 'أجهزة اللياقة', '🏋️', 'slate', ['أثقال ودمبل', 'أجهزة مشي', 'دراجات ثابتة', 'أحزمة مقاومة', 'سجادات يوغا']),
      S('sportswear', 'ملابس رياضية', '🩳', 'blue', ['ملابس رجالية', 'ملابس نسائية', 'أحذية رياضية', 'جوارب']),
      S('cycling', 'الدراجات', '🚲', 'teal', ['دراجات جبلية', 'دراجات طريق', 'خوذ وإكسسوارات']),
      S('camping', 'التخييم والرحلات', '⛺', 'green', ['خيام', 'كراسي وطاولات', 'أكياس نوم', 'إضاءة تخييم']),
      S('outdoor', 'الأنشطة الخارجية', '🏕️', 'warm', ['مستلزمات الشاطئ', 'أدوات رحلات', 'مظلات'])
    ]
  },
  {
    slug: 'health', name: 'الصحة والتغذية', emoji: '💊', tone: 'green',
    subs: [
      S('vitamins', 'الفيتامينات', '💊', 'green', ['فيتامين د', 'فيتامين سي', 'أوميغا 3', 'فيتامينات متعددة']),
      S('supplements', 'المكملات الغذائية', '🥤', 'teal', ['بروتين', 'كرياتين', 'أحماض أمينية', 'مكملات حرق']),
      S('medical', 'الأجهزة الطبية', '🩺', 'blue', ['أجهزة ضغط', 'أجهزة سكر', 'موازين', 'ترمومترات']),
      S('personal-health', 'العناية الصحية', '🩹', 'teal', ['إسعافات أولية', 'كمامات', 'عناية بالعيون', 'مسكنات'])
    ]
  },
  {
    slug: 'stationery', name: 'القرطاسية والمكتبية', emoji: '✏️', tone: 'sand',
    subs: [
      S('pens', 'أقلام وكتابة', '🖊️', 'blue', ['أقلام جاف', 'أقلام حبر', 'أقلام رصاص', 'أقلام تحديد']),
      S('notebooks', 'دفاتر وورق', '📓', 'sand', ['دفاتر', 'أوراق طباعة', 'ملاحظات لاصقة', 'مخططات']),
      S('office', 'مستلزمات المكتب', '🗂️', 'slate', ['ملفات', 'تنظيم مكتب', 'دباسة ومشابك', 'لوحات']),
      S('school-supplies', 'مستلزمات مدرسية', '🎒', 'warm', ['شنط', 'مقالم', 'أدوات هندسية', 'ألوان'])
    ]
  },
  {
    slug: 'books', name: 'كتب', emoji: '📚', tone: 'sand',
    subs: [
      S('arabic-books', 'كتب عربية', '📖', 'sand', ['روايات', 'تطوير ذات', 'تاريخ', 'شعر']),
      S('english-books', 'كتب إنجليزية', '📕', 'slate', ['Fiction', 'Business', 'Self-help', 'Children']),
      S('islamic', 'كتب إسلامية', '🕌', 'green', ['تفسير', 'حديث', 'فقه', 'سيرة']),
      S('children-books', 'كتب أطفال', '🧒', 'warm', ['قصص مصورة', 'تعليمية', 'تلوين'])
    ]
  },
  {
    slug: 'auto', name: 'السيارات', emoji: '🚗', tone: 'slate',
    subs: [
      S('car-accessories', 'إكسسوارات السيارات', '🚙', 'slate', ['داخلية', 'خارجية', 'كاميرات', 'شواحن']),
      S('car-care', 'العناية بالسيارات', '🧽', 'teal', ['غسيل وتلميع', 'زيوت وسوائل', 'معطرات', 'أدوات تنظيف']),
      S('car-parts', 'قطع غيار', '⚙️', 'slate', ['إطارات', 'بطاريات', 'فلاتر', 'مساحات']),
      S('tools', 'أدوات ومعدات', '🧰', 'warm', ['عدة يدوية', 'رافعات', 'ضواغط هواء'])
    ]
  },
  {
    slug: 'watches', name: 'ساعات ونظارات ومجوهرات', emoji: '⌚', tone: 'warm',
    subs: [
      S('watches-men', 'ساعات رجالية', '⌚', 'slate', ['ساعات كلاسيك', 'ساعات رياضية', 'ساعات فاخرة']),
      S('watches-women', 'ساعات نسائية', '⌚', 'pink', ['ساعات كلاسيك', 'ساعات سيراميك', 'أطقم هدايا']),
      S('eyewear', 'نظارات', '🕶️', 'blue', ['نظارات شمسية', 'نظارات طبية', 'عدسات لاصقة']),
      S('jewellery', 'مجوهرات', '💎', 'warm', ['ذهب', 'فضة', 'أحجار كريمة', 'إكسسوارات'])
    ]
  },
  {
    slug: 'pet', name: 'الحيوانات الأليفة', emoji: '🐾', tone: 'teal',
    subs: [
      S('pet-food', 'أغذية الحيوانات', '🦴', 'warm', ['طعام قطط', 'طعام كلاب', 'مكافآت', 'أغذية أسماك']),
      S('pet-accessories', 'مستلزمات الحيوانات', '🐾', 'teal', ['أقفاص', 'أسرّة', 'ألعاب', 'عناية وتنظيف'])
    ]
  }
]

/* ------------------------------------------------------------------ */
/* Products                                                           */
/* ------------------------------------------------------------------ */
const BRANDS = [
  'Apple', 'Samsung', 'Sony', 'Xiaomi', 'Huawei', 'Honor', 'Lenovo', 'HP', 'Dell', 'Asus',
  'Anker', 'JBL', 'Nike', 'Adidas', 'Levi’s', 'Calvin Klein', 'Dior', 'Chanel', 'Clinique',
  'L’Oréal', 'Nivea', 'Philips', 'Braun', 'Nespresso', 'De’Longhi', 'Tefal', 'Home Box',
  'Barbie', 'LEGO', 'Nerf', 'Optimum Nutrition', 'Centrum', 'Casio', 'Ray-Ban', 'Fossil',
  'IKEA', 'Samsung Home', 'Al Nassma', 'Nadec', 'Lulu', 'Pampers', 'Johnson’s', 'Graco'
]

/* [id, title, brand, dept, sub, price, oldPrice, rating, reviews, opts] */
const RAW = [
  ['iphone-16-pro-max-256', 'آيفون 16 برو ماكس 256 جيجا - تيتانيوم طبيعي، شاشة 6.9 بوصة', 'Apple', 'electronics', 'mobiles', 4899, 5499, 4.8, 326, { e: '📱', tone: 'slate', express: 1, badge: 'bestseller', sold: 1240, colors: ['#c9bda9', '#3a3a3c', '#e3e3e6'], stock: 7, size: '256 جيجا' }],
  ['galaxy-s24-ultra-512', 'سامسونج جالاكسي S24 ألترا 512 جيجا - 12 جيجا رام، قلم S', 'Samsung', 'electronics', 'mobiles', 4599, 5299, 4.7, 512, { e: '📱', tone: 'violet', express: 1, badge: 'exclusive', sold: 980, colors: ['#4b4f63', '#1b1b1d'], stock: 12, size: '512 جيجا' }],
  ['honor-x9d-256', 'هونر X9d شاشة 6.78 بوصة 256 جيجا - أسود', 'Honor', 'electronics', 'mobiles', 1099, 1399, 4.5, 214, { e: '📱', tone: 'blue', express: 1, sold: 610, stock: 24 }],
  ['redmi-note-14-pro', 'شاومي ريدمي نوت 14 برو 256 جيجا - 8 جيجا رام', 'Xiaomi', 'electronics', 'mobiles', 899, 1149, 4.6, 1830, { e: '📱', tone: 'teal', express: 1, badge: 'bestseller', sold: 4200, stock: 31 }],
  ['iphone-15-128', 'آيفون 15 128 جيجا - أسود', 'Apple', 'electronics', 'mobiles', 3199, 3699, 4.7, 902, { e: '📱', tone: 'slate', express: 1, sold: 2100, stock: 9 }],
  ['ipad-air-11', 'آيباد إير 11 بوصة M2 128 جيجا واي فاي', 'Apple', 'electronics', 'tablets', 2599, 2899, 4.8, 176, { e: '📲', tone: 'blue', express: 1, sold: 340, stock: 14 }],
  ['tab-s9-fe', 'تابلت سامسونج جالاكسي Tab S9 FE 128 جيجا', 'Samsung', 'electronics', 'tablets', 1799, 2199, 4.5, 233, { e: '📲', tone: 'violet', sold: 410, stock: 18 }],
  ['lenovo-tab-m11', 'تابلت لينوفو M11 4 جيجا رام 128 جيجا', 'Lenovo', 'electronics', 'tablets', 749, 999, 4.3, 517, { e: '📲', tone: 'slate', express: 1, sold: 890, stock: 26 }],
  ['legion-pro-5', 'لابتوب لينوفو ليجن برو 5 - i7 / RTX 4060 / 16 جيجا رام', 'Lenovo', 'electronics', 'laptops', 5299, 6199, 4.6, 128, { e: '💻', tone: 'slate', express: 1, badge: 'exclusive', sold: 210, stock: 6 }],
  ['macbook-air-m3', 'لابتوب أبل ماك بوك إير M3 13 بوصة 256 جيجا', 'Apple', 'electronics', 'laptops', 4299, 4799, 4.9, 342, { e: '💻', tone: 'sand', express: 1, badge: 'bestseller', sold: 520, stock: 8 }],
  ['hp-pavilion-15', 'لابتوب HP بافيليون 15 - i5 / 8 جيجا / 512 SSD', 'HP', 'electronics', 'laptops', 2199, 2699, 4.4, 431, { e: '💻', tone: 'blue', sold: 730, stock: 22 }],
  ['asus-tuf-a15', 'لابتوب أسوس TUF Gaming A15 - Ryzen 7 / RTX 4050', 'Asus', 'electronics', 'laptops', 3899, 4599, 4.5, 176, { e: '💻', tone: 'teal', express: 1, sold: 260, stock: 11 }],
  ['dell-inspiron-14', 'لابتوب ديل انسبايرون 14 - i3 / 8 جيجا / 256 SSD', 'Dell', 'electronics', 'laptops', 1599, 1899, 4.2, 289, { e: '💻', tone: 'slate', sold: 480, stock: 19 }],
  ['sony-bravia-55', 'تلفزيون سوني برافيا 55 بوصة 4K أندرويد', 'Sony', 'electronics', 'tvs', 2799, 3499, 4.6, 214, { e: '📺', tone: 'slate', badge: 'new', sold: 300, stock: 13 }],
  ['samsung-crystal-65', 'تلفزيون سامسونج كريستال UHD 65 بوصة سمارت', 'Samsung', 'electronics', 'tvs', 2299, 2999, 4.5, 512, { e: '📺', tone: 'blue', express: 1, sold: 640, stock: 10 }],
  ['lg-oled-48', 'تلفزيون LG OLED evo 48 بوصة C4', 'LG', 'electronics', 'tvs', 4199, 5299, 4.8, 98, { e: '📺', tone: 'violet', badge: 'exclusive', sold: 120, stock: 5 }],
  ['sony-wh1000xm5', 'سماعة سوني WH-1000XM5 لاسلكية بإلغاء ضوضاء', 'Sony', 'electronics', 'audio', 1399, 1699, 4.8, 764, { e: '🎧', tone: 'slate', express: 1, badge: 'bestseller', sold: 1500, colors: ['#1b1b1d', '#d8d3c8'], stock: 17 }],
  ['airpods-pro-2', 'إيربودز برو الجيل الثاني مع علبة شحن USB-C', 'Apple', 'electronics', 'audio', 899, 1099, 4.7, 1420, { e: '🎧', tone: 'slate', express: 1, badge: 'bestseller', sold: 3200, stock: 21 }],
  ['jbl-flip-6', 'مكبر صوت JBL Flip 6 محمول مقاوم للماء', 'JBL', 'electronics', 'audio', 429, 549, 4.6, 890, { e: '🔊', tone: 'red', express: 1, sold: 2100, colors: ['#111', '#1b4dbb', '#c91c1c'], stock: 34 }],
  ['anker-soundcore-3', 'سماعة أنكر ساوندكور Life Q30 لاسلكية', 'Anker', 'electronics', 'audio', 249, 349, 4.4, 612, { e: '🎧', tone: 'blue', sold: 1200, stock: 40 }],
  ['ps5-slim', 'بلايستيشن 5 سليم ديجيتال + يد تحكم DualSense', 'Sony', 'electronics', 'gaming', 2199, 2599, 4.9, 3120, { e: '🎮', tone: 'blue', express: 1, badge: 'bestseller', sold: 4200, stock: 9 }],
  ['xbox-series-x', 'إكس بوكس سيريس X 1 تيرا', 'Microsoft', 'electronics', 'gaming', 2099, 2399, 4.7, 640, { e: '🎮', tone: 'green', sold: 780, stock: 12 }],
  ['nintendo-switch-oled', 'نيتندو سويتش OLED موديل جديد', 'Nintendo', 'electronics', 'gaming', 1499, 1749, 4.8, 421, { e: '🎮', tone: 'red', sold: 560, stock: 15 }],
  ['gaming-chair-pro', 'كرسي ألعاب جلد صناعي مع مسند ظهر - أحمر', 'Home Box', 'electronics', 'gaming', 899, 1299, 4.3, 214, { e: '🪑', tone: 'red', sold: 320, stock: 20 }],
  ['canon-eos-r50', 'كاميرا كانون EOS R50 ميرورليس مع عدسة 18-45mm', 'Canon', 'electronics', 'cameras', 2899, 3299, 4.7, 87, { e: '📷', tone: 'slate', badge: 'new', sold: 140, stock: 7 }],
  ['gopro-hero-13', 'كاميرا GoPro HERO13 Black أكشن 5.3K', 'GoPro', 'electronics', 'cameras', 1799, 2099, 4.6, 156, { e: '📷', tone: 'teal', express: 1, sold: 210, stock: 11 }],
  ['apple-watch-s10', 'ساعة أبل ووتش سيريس 10 46mm GPS', 'Apple', 'electronics', 'wearables', 1699, 1899, 4.8, 512, { e: '⌚', tone: 'slate', express: 1, badge: 'bestseller', sold: 1400, colors: ['#1b1b1d', '#e7dfd4'], stock: 16 }],
  ['galaxy-watch-7', 'ساعة سامسونج جالاكسي ووتش 7 44mm', 'Samsung', 'electronics', 'wearables', 949, 1199, 4.5, 288, { e: '⌚', tone: 'violet', sold: 620, stock: 23 }],
  ['anker-65w-charger', 'شاحن أنكر GaN 65 واط 3 منافذ', 'Anker', 'electronics', 'phone-accessories', 149, 219, 4.7, 1240, { e: '🔌', tone: 'slate', express: 1, sold: 3400, stock: 60 }],
  ['anker-powerbank-20k', 'بنك طاقة أنكر 20000 مللي أمبير شحن سريع', 'Anker', 'electronics', 'phone-accessories', 179, 249, 4.6, 2100, { e: '🔋', tone: 'blue', express: 1, badge: 'bestseller', sold: 5200, stock: 44 }],
  ['mag-safe-case', 'كفر ماغ سيف شفاف لهاتف آيفون 16 برو ماكس', 'Anker', 'electronics', 'phone-accessories', 79, 129, 4.4, 640, { e: '📱', tone: 'sand', sold: 1800, stock: 80 }],
  ['roborock-q7', 'مكنسة روبوت روبوروك Q7 شفط 3400Pa', 'Xiaomi', 'electronics', 'smart-home', 1299, 1699, 4.5, 312, { e: '🤖', tone: 'teal', badge: 'new', sold: 420, stock: 13 }],
  ['smart-bulb-4p', 'طقم 4 لمبات ذكية واي فاي RGB', 'Xiaomi', 'electronics', 'smart-home', 129, 189, 4.3, 480, { e: '💡', tone: 'warm', express: 1, sold: 1600, stock: 55 }],
  ['hp-monitor-27', 'شاشة HP 27 بوصة FHD 75Hz إطار رفيع', 'HP', 'electronics', 'monitors', 649, 849, 4.4, 213, { e: '🖥️', tone: 'slate', sold: 380, stock: 20 }],
  ['tp-link-ax55', 'راوتر TP-Link Archer AX55 واي فاي 6', 'TP-Link', 'electronics', 'monitors', 329, 449, 4.6, 512, { e: '📡', tone: 'blue', express: 1, sold: 940, stock: 30 }],

  /* BEAUTY */
  ['dior-sauvage-edp', 'ديور سوفاج أو دو بارفان 100 مل - عطر رجالي', 'Dior', 'beauty', 'perfumes', 649, 799, 4.8, 1240, { e: '🧴', tone: 'slate', badge: 'bestseller', sold: 2600, size: '100 مل' }],
  ['chanel-bleu-edp', 'شانيل بلو أو دو بارفان 100 مل - عطر رجالي', 'Chanel', 'beauty', 'perfumes', 729, 899, 4.9, 890, { e: '🧴', tone: 'blue', badge: 'exclusive', sold: 1400, size: '100 مل' }],
  ['oud-mubakhar-50', 'دهن عود مبخر فاخر 50 مل - خلطة شرقية', 'Al Nassma', 'beauty', 'perfumes', 189, 259, 4.4, 312, { e: '🏺', tone: 'warm', express: 1, sold: 890, size: '50 مل' }],
  ['lancome-la-vie', 'لانكوم لا في إيست بيل أو دو بارفان 50 مل', 'L’Oréal', 'beauty', 'perfumes', 399, 499, 4.7, 640, { e: '🌸', tone: 'pink', sold: 1100, size: '50 مل' }],
  ['clinique-moisture', 'كلينيك مويستشر سيرج جل مرطب 125 مل', 'Clinique', 'beauty', 'skincare', 189, 239, 4.6, 780, { e: '🧴', tone: 'teal', express: 1, sold: 1900, size: '125 مل' }],
  ['vitc-serum-30', 'سيروم فيتامين سي 20% نقي 30 مل', 'Nivea', 'beauty', 'skincare', 89, 139, 4.3, 1420, { e: '💧', tone: 'warm', express: 1, badge: 'bestseller', sold: 3400, size: '30 مل' }],
  ['spf50-sunscreen', 'واقي شمس SPF 50+ خفيف للبشرة الدهنية 50 مل', 'Nivea', 'beauty', 'skincare', 69, 99, 4.5, 980, { e: '☀️', tone: 'warm', express: 1, sold: 2600 }],
  ['clay-mask-100', 'ماسك طين مغربي لتقشير البشرة 100 جم', 'L’Oréal', 'beauty', 'skincare', 55, 79, 4.2, 431, { e: '🧖', tone: 'sand', sold: 760 }],
  ['matte-lipstick-set', 'طقم 5 أحمر شفاه مطفي - درجات دافئة', 'Chanel', 'beauty', 'makeup', 149, 219, 4.5, 640, { e: '💄', tone: 'red', express: 1, sold: 1500 }],
  ['foundation-30ml', 'كريم أساس تغطية كاملة 30 مل - درجة طبيعية', 'L’Oréal', 'beauty', 'makeup', 79, 119, 4.3, 890, { e: '💅', tone: 'warm', sold: 1800 }],
  ['mascara-volume', 'ماسكارا فوليوم مقاومة للماء', 'Chanel', 'beauty', 'makeup', 95, 135, 4.6, 512, { e: '👁️', tone: 'slate', sold: 1200 }],
  ['shampoo-keratin', 'شامبو كيراتين لإصلاح الشعر التالف 400 مل', 'L’Oréal', 'beauty', 'haircare', 65, 89, 4.4, 1240, { e: '🧴', tone: 'violet', express: 1, sold: 2900 }],
  ['hair-oil-argan', 'زيت أرغان مغربي للشعر 100 مل', 'Nivea', 'beauty', 'haircare', 45, 69, 4.5, 720, { e: '🫒', tone: 'warm', sold: 1600 }],
  ['hair-dryer-2200', 'سيشوار 2200 واط أيوني مع 3 ملحقات', 'Philips', 'beauty', 'beauty-tools', 249, 349, 4.5, 312, { e: '💨', tone: 'pink', express: 1, sold: 640 }],
  ['straightener-ceramic', 'مملس شعر سيراميك بحرارة قابلة للتعديل', 'Philips', 'beauty', 'beauty-tools', 189, 259, 4.4, 214, { e: '💈', tone: 'slate', sold: 480 }],
  ['beard-trimmer-9in1', 'ماكينة حلاقة لحية 9 في 1 مقاومة للماء', 'Braun', 'beauty', 'mens-grooming', 199, 299, 4.6, 890, { e: '🪒', tone: 'slate', express: 1, badge: 'bestseller', sold: 2100 }],
  ['electric-toothbrush', 'فرشاة أسنان كهربائية سونيك مع 3 رؤوس', 'Philips', 'beauty', 'personal-care', 179, 249, 4.5, 640, { e: '🪥', tone: 'teal', sold: 1300 }],

  /* HOME */
  ['air-fryer-6l', 'قلاية هوائية ديجيتال 6.5 لتر 1700 واط', 'Philips', 'home', 'small-appliances', 549, 799, 4.6, 1420, { e: '🍟', tone: 'warm', express: 1, badge: 'bestseller', sold: 3200 }],
  ['nespresso-vertuo', 'ماكينة قهوة نسبريسو فيرتو بوب', 'Nespresso', 'home', 'small-appliances', 449, 599, 4.7, 980, { e: '☕', tone: 'slate', express: 1, sold: 2100 }],
  ['delonghi-espresso', 'ماكينة إسبريسو ديلونجي 15 بار مع مبخر حليب', 'De’Longhi', 'home', 'small-appliances', 1299, 1699, 4.7, 312, { e: '☕', tone: 'sand', badge: 'exclusive', sold: 640 }],
  ['electric-kettle-1.7', 'غلاية كهربائية ستانلس 1.7 لتر', 'Tefal', 'home', 'small-appliances', 129, 189, 4.4, 1240, { e: '🫖', tone: 'teal', express: 1, sold: 3600 }],
  ['blender-1000w', 'خلاط كهربائي 1000 واط مع مطحنة', 'Tefal', 'home', 'small-appliances', 229, 329, 4.3, 870, { e: '🥤', tone: 'blue', sold: 1900 }],
  ['dinner-set-24', 'طقم صحون بورسلان 24 قطعة - أبيض مذهب', 'Home Box', 'home', 'kitchen-dining', 299, 449, 4.5, 512, { e: '🍽️', tone: 'sand', express: 1, sold: 1200 }],
  ['cookware-set-10', 'طقم أواني طهي 10 قطع ستانلس غير لاصق', 'Tefal', 'home', 'kitchen-dining', 399, 599, 4.6, 421, { e: '🍳', tone: 'slate', sold: 890 }],
  ['coffee-cups-6', 'طقم 6 أكواب قهوة عربية زجاجية', 'Home Box', 'home', 'kitchen-dining', 59, 89, 4.2, 780, { e: '☕', tone: 'warm', express: 1, sold: 2400 }],
  ['storage-3pcs', 'طقم 3 حافظات طعام زجاج مع أغطية', 'Home Box', 'home', 'storage', 89, 139, 4.4, 640, { e: '📦', tone: 'teal', sold: 1700 }],
  ['shelf-5-tier', 'رف تخزين معدني 5 طوابق', 'IKEA', 'home', 'storage', 249, 349, 4.3, 289, { e: '🗄️', tone: 'slate', sold: 420 }],
  ['bedding-king', 'طقم شراشف قطن 4 قطع - كينج، بيج', 'IKEA', 'home', 'bedding', 199, 299, 4.5, 720, { e: '🛏️', tone: 'sand', express: 1, sold: 1500 }],
  ['pillow-memory', 'وسادة ميموري فوم طبية 50×70', 'IKEA', 'home', 'bedding', 89, 129, 4.4, 1240, { e: '🛌', tone: 'teal', sold: 3100 }],
  ['sofa-3seat', 'كنبة 3 مقاعد قماش مقاوم للماء - رمادي', 'IKEA', 'home', 'furniture', 1899, 2499, 4.2, 98, { e: '🛋️', tone: 'slate', sold: 130 }],
  ['office-chair-ergo', 'كرسي مكتب طبي مسند قطني قابل للتعديل', 'IKEA', 'home', 'furniture', 599, 849, 4.5, 340, { e: '💺', tone: 'blue', express: 1, sold: 620 }],
  ['desk-lamp-led', 'مصباح مكتب LED قابل للتعديل مع منفذ USB', 'Philips', 'home', 'home-decor', 99, 149, 4.4, 512, { e: '💡', tone: 'warm', sold: 1600 }],
  ['wall-clock-modern', 'ساعة حائط مودرن 40 سم صامتة', 'Home Box', 'home', 'home-decor', 69, 109, 4.2, 380, { e: '🕰️', tone: 'sand', sold: 1100 }],
  ['carpet-200x150', 'سجادة غرفة معيشة 200×150 سم - أزرق', 'IKEA', 'home', 'home-decor', 349, 549, 4.3, 214, { e: '🧶', tone: 'blue', sold: 340 }],
  ['vaccum-stick', 'مكنسة عمودية لاسلكية 45 دقيقة', 'Philips', 'home', 'large-appliances', 899, 1299, 4.5, 421, { e: '🧹', tone: 'teal', express: 1, sold: 780 }],
  ['washing-machine-8', 'غسالة أوتوماتيك 8 كجم - أبيض', 'Samsung Home', 'home', 'large-appliances', 1699, 2199, 4.4, 312, { e: '🌀', tone: 'blue', sold: 420 }],
  ['fridge-500l', 'ثلاجة 500 لتر بابين نوفروست', 'Samsung Home', 'home', 'large-appliances', 2799, 3499, 4.3, 176, { e: '🧊', tone: 'slate', sold: 210 }],
  ['bbq-grill', 'شواية فحم محمولة مع غطاء', 'Home Box', 'home', 'patio', 199, 299, 4.2, 180, { e: '🍖', tone: 'red', sold: 380 }],
  ['patio-set-4', 'طقم أثاث خارجي 4 قطع - راتان', 'IKEA', 'home', 'patio', 1299, 1799, 4.1, 87, { e: '🌿', tone: 'green', sold: 120 }],
  ['towel-set-6', 'طقم 6 مناشف قطن 100% - رمادي', 'Home Box', 'home', 'bathroom', 129, 189, 4.4, 640, { e: '🧺', tone: 'teal', express: 1, sold: 1800 }],

  /* GROCERY */
  ['basmati-5kg', 'أرز بسمتي فاخر 5 كجم', 'Lulu', 'grocery', 'food', 59, 75, 4.6, 3200, { e: '🍚', tone: 'sand', express: 1, badge: 'bestseller', sold: 12000 }],
  ['oliveoil-1l', 'زيت زيتون بكر ممتاز 1 لتر', 'Lulu', 'grocery', 'food', 45, 59, 4.5, 1800, { e: '🫒', tone: 'green', express: 1, sold: 6400 }],
  ['dates-sukari', 'تمر سكري فاخر 1 كجم', 'Al Nassma', 'grocery', 'food', 39, 55, 4.7, 2400, { e: '🌴', tone: 'warm', express: 1, sold: 8600 }],
  ['water-24x600', 'مياه معدنية 24 عبوة × 600 مل', 'Nadec', 'grocery', 'beverages', 19, 27, 4.4, 5400, { e: '💧', tone: 'blue', express: 1, sold: 21000 }],
  ['arabic-coffee-250', 'قهوة عربية بالزعفران 250 جم', 'Al Nassma', 'grocery', 'beverages', 35, 49, 4.6, 1600, { e: '☕', tone: 'warm', express: 1, sold: 5400 }],
  ['milk-1l-6', 'حليب طويل الأجل 6 × 1 لتر', 'Nadec', 'grocery', 'dairy', 42, 54, 4.5, 3200, { e: '🥛', tone: 'blue', express: 1, sold: 9800 }],
  ['eggs-30', 'بيض أبيض 30 حبة', 'Nadec', 'grocery', 'dairy', 22, 28, 4.3, 2100, { e: '🥚', tone: 'sand', express: 1, sold: 7600 }],
  ['banana-kg', 'موز طازج 1 كجم', 'Lulu', 'grocery', 'fresh', 8, 12, 4.2, 900, { e: '🍌', tone: 'warm', express: 1, sold: 4300 }],
  ['apple-red-kg', 'تفاح أحمر طازج 1 كجم', 'Lulu', 'grocery', 'fresh', 11, 15, 4.4, 1200, { e: '🍎', tone: 'red', express: 1, sold: 5600 }],
  ['nuts-mix-500', 'خلطة مكسرات مشكلة 500 جم', 'Lulu', 'grocery', 'snacks', 49, 69, 4.6, 1400, { e: '🥜', tone: 'warm', sold: 3400 }],
  ['chocolate-box', 'علبة شوكولاتة فاخرة 24 قطعة', 'Al Nassma', 'grocery', 'snacks', 69, 99, 4.7, 890, { e: '🍫', tone: 'sand', sold: 2100 }],
  ['detergent-5l', 'سائل غسيل ملابس 5 لتر', 'Lulu', 'grocery', 'household', 39, 55, 4.4, 1800, { e: '🧴', tone: 'blue', express: 1, sold: 6200 }],
  ['tissue-12', 'مناديل ورقية 12 علبة', 'Lulu', 'grocery', 'household', 32, 45, 4.3, 2400, { e: '🧻', tone: 'teal', express: 1, sold: 8400 }],

  /* MEN */
  ['men-oxford-shirt', 'قميص رجالي أوكسفورد قطن - أزرق فاتح', 'Calvin Klein', 'men', 'men-shirts', 189, 279, 4.5, 340, { e: '👔', tone: 'blue', express: 1, sold: 720, colors: ['#9dc0e8', '#ffffff', '#2b2b33'], size: 'M' }],
  ['men-polo-pique', 'بولو رجالي بيكيه قطن - أسود', 'Levi’s', 'men', 'men-tshirts', 129, 189, 4.4, 512, { e: '👕', tone: 'slate', sold: 1400, size: 'L' }],
  ['men-hoodie', 'هودي رجالي قطن ثقيل - رمادي', 'Nike', 'men', 'men-tshirts', 199, 289, 4.6, 640, { e: '🧥', tone: 'slate', express: 1, sold: 1100, size: 'XL' }],
  ['men-slim-jeans', 'جينز رجالي سليم فيت - أزرق غامق', 'Levi’s', 'men', 'men-pants', 229, 329, 4.5, 890, { e: '👖', tone: 'blue', sold: 1900, size: '32' }],
  ['men-chino', 'بنطال شينو قماش - بيج', 'Calvin Klein', 'men', 'men-pants', 169, 249, 4.3, 320, { e: '👖', tone: 'sand', sold: 640 }],
  ['men-sneaker-air', 'سنيكرز رجالي رياضية خفيفة - أبيض', 'Nike', 'men', 'men-shoes', 349, 449, 4.7, 1240, { e: '👟', tone: 'blue', express: 1, badge: 'bestseller', sold: 2600, size: '42' }],
  ['men-formal-shoe', 'حذاء رجالي رسمي جلد طبيعي - أسود', 'Calvin Klein', 'men', 'men-shoes', 399, 549, 4.4, 280, { e: '👞', tone: 'slate', sold: 460 }],
  ['thobe-white-saudi', 'ثوب سعودي قطن صيفي - أبيض', 'Home Box', 'men', 'men-traditional', 149, 219, 4.5, 1600, { e: '🧕', tone: 'sand', express: 1, sold: 3400, size: '56' }],
  ['shemagh-premium', 'شماغ فاخر مخطط - أحمر', 'Home Box', 'men', 'men-traditional', 79, 119, 4.6, 890, { e: '🧣', tone: 'red', express: 1, sold: 2400 }],
  ['men-leather-wallet', 'محفظة جلد طبيعي رجالية - بني', 'Fossil', 'men', 'men-accessories', 129, 199, 4.5, 512, { e: '👝', tone: 'sand', sold: 1300 }],
  ['men-belt-leather', 'حزام جلد طبيعي بإبزيم معدني', 'Fossil', 'men', 'men-accessories', 89, 139, 4.3, 380, { e: '🩳', tone: 'slate', sold: 920 }],

  /* WOMEN */
  ['women-evening-dress', 'فستان سهرة مطرز بالخرز - أسود', 'Zara', 'women', 'dresses', 449, 699, 4.6, 214, { e: '👗', tone: 'slate', express: 1, sold: 340, size: 'M' }],
  ['women-summer-dress', 'فستان صيفي م floral قطن - وردي', 'Zara', 'women', 'dresses', 189, 289, 4.4, 512, { e: '👗', tone: 'pink', sold: 1100 }],
  ['abaya-open-black', 'عباية سوداء مفتوحة قماش كريب', 'Home Box', 'women', 'abayas', 259, 399, 4.5, 890, { e: '🧕', tone: 'slate', express: 1, sold: 1900 }],
  ['abaya-embroidered', 'عباية مطرزة يدوياً - بيج', 'Home Box', 'women', 'abayas', 399, 599, 4.6, 340, { e: '🧕', tone: 'sand', sold: 620 }],
  ['women-blouse-satin', 'بلوزة ساتان بأكمام واسعة - أوف وايت', 'Calvin Klein', 'women', 'women-tops', 149, 229, 4.3, 420, { e: '👚', tone: 'sand', sold: 890 }],
  ['women-heels', 'حذاء نسائي كعب متوسط - نود', 'Zara', 'women', 'women-shoes', 219, 329, 4.4, 340, { e: '👠', tone: 'pink', express: 1, sold: 640 }],
  ['women-sneaker', 'سنيكرز نسائي أبيض كلاسيك', 'Nike', 'women', 'women-shoes', 289, 399, 4.6, 890, { e: '👟', tone: 'blue', sold: 1700 }],
  ['women-tote-bag', 'حقيبة كتف جلد صناعي كبيرة - بني', 'Calvin Klein', 'women', 'women-bags', 249, 379, 4.5, 640, { e: '👜', tone: 'sand', express: 1, sold: 1200 }],
  ['women-gold-necklace', 'طقم قلادة وأقراط مطلي ذهب 18 قيراط', 'Fossil', 'women', 'women-accessories', 179, 269, 4.4, 512, { e: '💍', tone: 'warm', sold: 940 }],
  ['women-sunglasses', 'نظارة شمسية نسائية UV400 - إطار دائري', 'Ray-Ban', 'women', 'women-accessories', 399, 549, 4.6, 280, { e: '🕶️', tone: 'slate', sold: 420 }],
  ['women-pajama-set', 'طقم بيجامة ساتان - وردي', 'Zara', 'women', 'sleepwear', 129, 199, 4.3, 340, { e: '🩱', tone: 'pink', sold: 780 }],

  /* KIDS */
  ['boys-tshirt-pack', 'طقم 3 تيشيرتات أولاد قطن - ألوان', 'Adidas', 'kids', 'boys', 89, 139, 4.4, 640, { e: '👕', tone: 'blue', express: 1, sold: 1400 }],
  ['girls-dress-floral', 'فستان بناتي م floral - بنفسجي', 'Zara', 'kids', 'girls', 119, 179, 4.5, 420, { e: '👗', tone: 'violet', sold: 890 }],
  ['baby-bodysuit-5', 'طقم 5 بودي سوت مواليد قطن', 'Johnson’s', 'kids', 'baby-clothes', 79, 119, 4.6, 890, { e: '🍼', tone: 'warm', express: 1, sold: 2100 }],
  ['kids-sneaker', 'سنيكرز أطفال سهل اللبس - أبيض', 'Adidas', 'kids', 'kids-shoes', 149, 219, 4.5, 512, { e: '👟', tone: 'teal', sold: 1300 }],
  ['school-backpack', 'شنطة مدرسية مقاومة للماء مع مقلمة', 'Nike', 'kids', 'school', 129, 189, 4.4, 780, { e: '🎒', tone: 'blue', express: 1, sold: 1900 }],

  /* BABY */
  ['pampers-mega-120', 'حفاظات بامبرز مقاس 3 - 120 حبة', 'Pampers', 'baby', 'diapers', 89, 119, 4.6, 4200, { e: '🧷', tone: 'blue', express: 1, badge: 'bestseller', sold: 12000 }],
  ['wipes-72x4', 'مناديل مبللة للأطفال 4 × 72', 'Johnson’s', 'baby', 'diapers', 39, 55, 4.4, 2100, { e: '🧻', tone: 'teal', express: 1, sold: 6400 }],
  ['bottle-260', 'رضاعة بلاستيك خالية من BPA 260 مل', 'Philips', 'baby', 'feeding', 45, 69, 4.5, 1240, { e: '🍼', tone: 'warm', sold: 3200 }],
  ['stroller-compact', 'عربة أطفال خفيفة قابلة للطي', 'Graco', 'baby', 'strollers', 799, 1199, 4.4, 340, { e: '🚼', tone: 'slate', badge: 'new', sold: 420 }],
  ['car-seat-360', 'مقعد سيارة للأطفال دوران 360', 'Graco', 'baby', 'strollers', 1099, 1499, 4.5, 180, { e: '🚗', tone: 'red', sold: 240 }],

  /* TOYS */
  ['lego-city-603', 'ليقو سيتي مجموعة مركز الشرطة 603 قطع', 'LEGO', 'toys', 'educational', 249, 349, 4.8, 640, { e: '🧱', tone: 'red', express: 1, badge: 'bestseller', sold: 1200 }],
  ['puzzle-1000', 'بازل 1000 قطعة - منظر طبيعي', 'Home Box', 'toys', 'educational', 59, 89, 4.4, 380, { e: '🧩', tone: 'green', sold: 940 }],
  ['nerf-elite-blaster', 'مسدس نيرف إيليت مع 20 سهم', 'Nerf', 'toys', 'action', 129, 189, 4.5, 890, { e: '🔫', tone: 'warm', express: 1, sold: 2100 }],
  ['rc-car-4wd', 'سيارة تحكم عن بعد 4WD - أحمر', 'Nerf', 'toys', 'rc-toys', 179, 259, 4.3, 512, { e: '🚗', tone: 'red', sold: 1100 }],
  ['doll-house-set', 'بيت دمى خشبي مع 12 قطعة أثاث', 'Barbie', 'toys', 'dolls', 299, 449, 4.5, 320, { e: '🪆', tone: 'pink', sold: 620 }],
  ['board-game-family', 'لعبة لوحية عائلية للأطفال والكبار', 'Home Box', 'toys', 'board-games', 99, 149, 4.6, 780, { e: '🎲', tone: 'sand', express: 1, sold: 1900 }],

  /* SPORTS */
  ['dumbbell-set-20', 'طقم دمبل قابل للتعديل 20 كجم', 'Adidas', 'sports', 'fitness', 349, 499, 4.5, 420, { e: '🏋️', tone: 'slate', express: 1, sold: 890 }],
  ['treadmill-motor', 'جهاز مشي كهربائي 2 حصان قابل للطي', 'Adidas', 'sports', 'fitness', 1899, 2699, 4.3, 176, { e: '🏃', tone: 'blue', sold: 260 }],
  ['yoga-mat-6mm', 'سجادة يوغا 6 مم غير قابلة للانزلاق', 'Adidas', 'sports', 'fitness', 69, 109, 4.5, 1240, { e: '🧘', tone: 'violet', express: 1, sold: 3200 }],
  ['camping-tent-4', 'خيمة تخييم 4 أشخاص مقاومة للماء', 'Home Box', 'sports', 'camping', 449, 699, 4.4, 214, { e: '⛺', tone: 'green', badge: 'new', sold: 420 }],
  ['camping-chair', 'كرسي تخييم قابل للطي مع حافظة', 'Home Box', 'sports', 'camping', 79, 129, 4.3, 512, { e: '🪑', tone: 'teal', express: 1, sold: 1600 }],
  ['football-pro', 'كرة قدم احترافية مقاس 5', 'Adidas', 'sports', 'sportswear', 99, 149, 4.6, 890, { e: '⚽', tone: 'sand', sold: 2400 }],
  ['cycling-helmet', 'خوذة دراجة مع تهوية 18 فتحة', 'Nike', 'sports', 'cycling', 149, 219, 4.4, 320, { e: '🚲', tone: 'slate', sold: 620 }],

  /* HEALTH */
  ['vitamin-d3-5000', 'فيتامين د3 5000 وحدة - 120 كبسولة', 'Centrum', 'health', 'vitamins', 59, 89, 4.6, 2400, { e: '💊', tone: 'warm', express: 1, badge: 'bestseller', sold: 8600 }],
  ['omega3-1000', 'أوميغا 3 زيت سمك 1000 مجم - 100 كبسولة', 'Centrum', 'health', 'vitamins', 79, 119, 4.5, 1600, { e: '🐟', tone: 'blue', sold: 5400 }],
  ['whey-protein-2kg', 'بروتين واي 2 كجم - شوكولاتة', 'Optimum Nutrition', 'health', 'supplements', 299, 399, 4.7, 1240, { e: '🥤', tone: 'slate', express: 1, sold: 3200 }],
  ['bp-monitor', 'جهاز قياس ضغط الدم رقمي أوتوماتيك', 'Philips', 'health', 'medical', 179, 249, 4.5, 640, { e: '🩺', tone: 'teal', sold: 1400 }],
  ['thermometer-digital', 'ترمومتر رقمي تحت الإبط', 'Philips', 'health', 'medical', 39, 59, 4.3, 980, { e: '🌡️', tone: 'blue', express: 1, sold: 3600 }],

  /* STATIONERY */
  ['gel-pen-12', 'طقم 12 قلم جاف جيل أزرق 0.7', 'Home Box', 'stationery', 'pens', 25, 39, 4.4, 1200, { e: '🖊️', tone: 'blue', express: 1, sold: 4200 }],
  ['notebook-a5-3', 'طقم 3 دفاتر A5 مسطرة', 'Home Box', 'stationery', 'notebooks', 29, 45, 4.3, 640, { e: '📓', tone: 'sand', sold: 1800 }],
  ['a4-paper-500', 'ورق طباعة A4 80 جم - 500 ورقة', 'HP', 'stationery', 'notebooks', 22, 32, 4.5, 2400, { e: '📄', tone: 'slate', express: 1, sold: 9600 }],

  /* BOOKS */
  ['book-atomic-habits', 'كتاب العادات الذرية - جيمس كلير', 'Home Box', 'books', 'arabic-books', 55, 79, 4.8, 3400, { e: '📖', tone: 'warm', express: 1, badge: 'bestseller', sold: 8600 }],
  ['book-rich-dad', 'كتاب الأب الغني والأب الفقير', 'Home Box', 'books', 'arabic-books', 45, 69, 4.6, 2100, { e: '📗', tone: 'green', sold: 5400 }],
  ['book-quran-tafsir', 'تفسير القرآن الكريم - مجلد واحد', 'Home Box', 'books', 'islamic', 89, 129, 4.9, 890, { e: '🕌', tone: 'green', sold: 2400 }],

  /* AUTO */
  ['car-vacuum', 'مكنسة سيارة لاسلكية 12000Pa', 'Anker', 'auto', 'car-care', 199, 299, 4.4, 1240, { e: '🧹', tone: 'slate', express: 1, sold: 3400 }],
  ['car-dashcam', 'كاميرا سيارة أمامية وخلفية 1080p', 'Anker', 'auto', 'car-accessories', 279, 399, 4.5, 640, { e: '📹', tone: 'blue', sold: 1400 }],
  ['car-phone-holder', 'حامل جوال مغناطيسي للسيارة', 'Anker', 'auto', 'car-accessories', 39, 69, 4.3, 2100, { e: '📱', tone: 'slate', express: 1, sold: 6400 }],
  ['tire-inflator', 'منفاخ إطارات رقمي محمول', 'Home Box', 'auto', 'tools', 149, 219, 4.5, 890, { e: '🔧', tone: 'warm', sold: 2100 }],

  /* WATCHES */
  ['casio-edifice', 'ساعة كاسيو إديفيس رجالية ستانلس', 'Casio', 'watches', 'watches-men', 449, 599, 4.6, 320, { e: '⌚', tone: 'slate', sold: 640 }],
  ['fossil-gen6', 'ساعة فوسيل جين 6 الذكية 44mm', 'Fossil', 'watches', 'watches-men', 899, 1199, 4.4, 176, { e: '⌚', tone: 'blue', badge: 'new', sold: 340 }],
  ['rayban-aviator', 'نظارة راي بان أفياتور - عدسة رمادية', 'Ray-Ban', 'watches', 'eyewear', 649, 849, 4.7, 512, { e: '🕶️', tone: 'slate', express: 1, sold: 1100 }],
  ['gold-ring-18k', 'خاتم ذهب 18 قيراط مرصع', 'Fossil', 'watches', 'jewellery', 1299, 1699, 4.6, 98, { e: '💎', tone: 'warm', sold: 140 }],

  /* PET */
  ['cat-food-10kg', 'طعام قطط جاف 10 كجم - دجاج', 'Pampers', 'pet', 'pet-food', 129, 179, 4.5, 890, { e: '🐱', tone: 'warm', express: 1, sold: 2400 }],
  ['cat-litter-10l', 'رمل قطط متكتل 10 لتر', 'Home Box', 'pet', 'pet-accessories', 39, 59, 4.2, 640, { e: '🐾', tone: 'teal', sold: 1800 }]
]

const TONE_BY_DEPT = STATIC_DEPARTMENTS.reduce((acc, d) => ({ ...acc, [d.slug]: d.tone }), {})

const STATIC_PRODUCTS = RAW.map((r, i) => {
  const [id, title, brand, dept, sub, price, oldPrice, rating, reviews, o = {}] = r
  return {
    id,
    title,
    brand,
    dept,
    sub,
    price,
    oldPrice,
    rating,
    reviews,
    emoji: o.e || '🛍️',
    tone: o.tone || TONE_BY_DEPT[dept] || 'slate',
    express: !!o.express,
    badge: o.badge || null,
    sold: o.sold || Math.max(30, reviews * 2),
    colors: o.colors || null,
    size: o.size || null,
    stock: o.stock ?? 15,
    seller: ['سوقنا مول', 'متجر الرياض', 'نون بارتنر', 'الخليج للتجارة'][i % 4],
    sku: 'SQ-' + String(1000 + i)
  }
})

export let DEPARTMENTS = STATIC_DEPARTMENTS
export let PRODUCTS = STATIC_PRODUCTS
export let BRAND_LIST = [...new Set([...BRANDS, ...PRODUCTS.map((p) => p.brand)])].filter((b) => PRODUCTS.some((p) => p.brand === b))

export function setLiveCatalog({ products, departments }) {
  PRODUCTS = products?.length ? products : STATIC_PRODUCTS
  DEPARTMENTS = departments?.length ? departments : STATIC_DEPARTMENTS
  BRAND_LIST = [...new Set([...BRANDS, ...PRODUCTS.map((p) => p.brand)])].filter((b) => PRODUCTS.some((p) => p.brand === b))
}

/* helpers */
export const deptBySlug = (s) => DEPARTMENTS.find((d) => d.slug === s)
export const subBySlug = (dept, s) => deptBySlug(dept)?.subs.find((x) => x.slug === s)
export const productById = (id) => PRODUCTS.find((p) => p.id === id)
export const allProducts = () => PRODUCTS
export const brandsOf = (list) => [...new Set(list.map((p) => p.brand))].sort()
export const minMaxPrice = (list) => {
  if (!list.length) return [0, 0]
  const prices = list.map((p) => p.price)
  return [Math.floor(Math.min(...prices)), Math.ceil(Math.max(...prices))]
}
export const slugify = (s) => encodeURIComponent(s.replace(/\s+/g, '-'))

export function productsOfDept(slug, limit) {
  const list = PRODUCTS.filter((p) => p.dept === slug)
  return limit ? list.slice(0, limit) : list
}

export function productsOfSub(dept, sub) {
  return PRODUCTS.filter((p) => p.dept === dept && p.sub === sub)
}

export function searchProducts(q) {
  const term = (q || '').trim().toLowerCase()
  if (!term) return []
  const words = term.split(/\s+/).filter(Boolean)
  return PRODUCTS.map((p) => {
    const hay = `${p.title} ${p.brand} ${p.dept} ${p.sub} ${p.emoji}`.toLowerCase()
    let score = 0
    for (const w of words) {
      if (p.brand.toLowerCase().includes(w)) score += 6
      if (p.title.toLowerCase().includes(w)) score += 4
      if (hay.includes(w)) score += 1
    }
    return { p, score }
  }).filter((x) => x.score > 0).sort((a, b) => b.score - a.score).map((x) => x.p)
}

export function relatedProducts(p, n = 8) {
  return PRODUCTS.filter((x) => x.id !== p.id && (x.sub === p.sub || x.dept === p.dept))
    .sort((a, b) => (b.sub === p.sub) - (a.sub === p.sub) || b.reviews - a.reviews)
    .slice(0, n)
}

export const bestSellers = (n = 10) => [...PRODUCTS].sort((a, b) => b.sold - a.sold).slice(0, n)
export const newest = (n = 10) => [...PRODUCTS].slice(-n).reverse()
export const topRated = (n = 10) => [...PRODUCTS].sort((a, b) => b.rating - a.rating).slice(0, n)
export const onOffer = () => PRODUCTS.filter((p) => p.oldPrice > p.price)

export function brandProducts(name) {
  return PRODUCTS.filter((p) => p.brand.toLowerCase() === name.toLowerCase())
}

export const departmentCount = (slug) => PRODUCTS.filter((p) => p.dept === slug).length
