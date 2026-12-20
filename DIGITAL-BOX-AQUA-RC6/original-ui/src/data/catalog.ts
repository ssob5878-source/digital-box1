export type ProductCategory = 'كتب وأدلة' | 'قوالب وملفات';

export type ServiceCategory =
  | 'تطوير الويب والمتاجر'
  | 'إنتاج المنتجات الرقمية'
  | 'الهوية والعروض التفاعلية';

export type CollectionMethodId =
  | 'kuraimi'
  | 'omqi'
  | 'busairi'
  | 'bindawel'
  | 'jawali';

export interface CollectionMethod {
  id: CollectionMethodId;
  name: string;
  note: string;
}

export interface ProductSampleChapter {
  index: string;
  title: string;
  summary: string;
  excerpt: string[];
  checklist: string[];
}

export interface DigitalProduct {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  category: ProductCategory;
  shortDescription: string;
  priceLabel: string;
  priceValue: number;
  priceNote?: string;
  currency: string;
  formats: string[];
  hasFreeSample: boolean;
  freeSamplePdfUrl?: string;
  paymentMethods?: string[];
  directWhatsappOrder?: boolean;
  alternativeEmail?: string;
  imageUrl: string;
  galleryImages?: string[];
  imageFit?: 'cover' | 'contain';
  packageRoot: string;
  packageContents: {
    path: string;
    label: string;
    detail: string;
  }[];
  formatComparison: {
    pdfTitle: string;
    pdfPoints: string[];
    htmlTitle: string;
    htmlPoints: string[];
  };
  sampleChapters?: ProductSampleChapter[];
}

export interface DigitalService {
  id: string;
  title: string;
  category: ServiceCategory;
  shortDescription: string;
  deliveryTime: string;
  revisions: string;
  startingPriceLabel: string;
  startingPriceValue: number;
  currency: string;
  imageUrl: string;
  deliverables: string[];
  workflowSteps: string[];
  excludedNote: string;
}

export interface OrderPolicy {
  title: string;
  items: string[];
}

export interface HeroSlide {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  actionLabel: string;
  actionType: 'order-flagship' | 'scroll-products' | 'scroll-services';
}

/**
 * إعدادات المتجر والاتصال المركزية
 * عدّل رقم الواتساب أو رابط الفيديو الترويجي من هنا مباشرة.
 */
export const STORE_CONFIG = {
  brandArabic: 'ديجيتال بوكس',
  brandEnglish: 'Digital Box',
  whatsappNumber: '967783274895',
  whatsappDisplayNumber: '00967783274895',
  whatsappBaseUrl: 'https://wa.me/967783274895',
  contactEmail: 'saba783274@gmail.com',
  // أضف رابط ملف MP4/WebM صامت عند توفره لاحقاً ليظهر تلقائياً في واجهة البطل
  heroShowcaseVideoUrl: '',
  heroShowcasePosterUrl: '/src/assets/images/hero_slide_digital_box_1797582065228.jpg',
};

/**
 * شرائح العرض السينمائي في الواجهة الرئيسية (3 مشاهد داكنة وذهبية متناسقة)
 */
export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'slide-dcp-package',
    tag: 'الإصدار الرئيسي · DCP-FINAL-PACKAGE-V3',
    title: 'دليل «التجارة الرقمية الاحترافية»',
    subtitle: 'النسخة الكاملة بصيغتَي PDF للطباعة وHTML التفاعلية مع عينة مجانية',
    imageUrl: '/src/assets/images/hero_slide_digital_box_1797582065228.jpg',
    actionLabel: 'اطلب الحزمة الآن',
    actionType: 'order-flagship',
  },
  {
    id: 'slide-digital-kits',
    tag: 'الأدلة والقوالب · جاهزة للتطبيق الفوري',
    title: 'القوالب والأدوات الرقمية الجاهزة',
    subtitle: 'مصفوفات تسعير، قوائم إطلاق تفاعلية، وهياكل عملية تختصر وقت التنفيذ',
    imageUrl: '/src/assets/images/hero_slide_guides_tablets_1797582063480.jpg',
    actionLabel: 'تصفح القوالب',
    actionType: 'scroll-products',
  },
  {
    id: 'slide-micro-services',
    tag: 'خدمات مصغّرة · مدة تسليم محددة',
    title: 'قسم الخدمات الرقمية المصغّرة',
    subtitle: 'تصميم صفحات الهبوط، تغليف المنتجات الرقمية، وبناء واجهات العرض الاحترافية',
    imageUrl: '/src/assets/images/hero_slide_services_grid_1797582066019.jpg',
    actionLabel: 'استعرض الخدمات',
    actionType: 'scroll-services',
  },
];

/**
 * وسائل التحصيل المعتمدة (الخمس فقط) دون اشتراط نسبة مقدم ودون عرض أرقام حسابات علنية.
 */
export const COLLECTION_METHODS: CollectionMethod[] = [
  {
    id: 'kuraimi',
    name: 'الكريمي',
    note: 'تحويل أو إيداع عبر فروع ونقاط الكريمي عند تأكيد الطلب في واتساب.',
  },
  {
    id: 'omqi',
    name: 'العمقي',
    note: 'حوالة سريعة عبر شبكة العمقي للصرافة والتحويلات.',
  },
  {
    id: 'busairi',
    name: 'البسيري',
    note: 'تحويل مباشر عبر شركة البسيري للصرافة.',
  },
  {
    id: 'bindawel',
    name: 'بن دول',
    note: 'حوالة مالية عبر فروع ووكلاء بن دول للصرافة.',
  },
  {
    id: 'jawali',
    name: 'محفظة جوال',
    note: 'تحويل فوري عبر محفظة جوال الإلكترونية.',
  },
];

/**
 * المنتجات الرقمية الجاهزة
 * لإضافة منتج جديد أو تعديل السعر، انسخ أحد العناصر أدناه وعدّل قيمه.
 */
export const DIGITAL_PRODUCTS: DigitalProduct[] = [
  {
    id: 'digital-commerce-pro',
    code: 'DIGITAL COMMERCE PRO',
    title: 'DIGITAL COMMERCE PRO',
    subtitle: '12 فصلاً و10 ملاحق تطبيقية عملية',
    category: 'كتب وأدلة',
    shortDescription:
      'دليل عربي عملي مكوّن من 12 فصلاً و10 ملاحق تطبيقية (نماذج جاهزة للتعبئة، وحاسبة أرباح ونقطة تعادل، و30 فكرة مشروع، و50 أمرًا للذكاء الاصطناعي)، مع التنويه الشفاف أن الكتاب تعليمي ولا يضمن أرباحاً محددة.',
    priceLabel: '19 دولاراً أمريكياً',
    priceValue: 19,
    priceNote: 'أو ما يعادله بالعملة المحلية',
    currency: 'USD',
    formats: ['كتاب رقمي متكامل', '10 ملاحق تطبيقية', 'عينة مجانية PDF'],
    hasFreeSample: true,
    freeSamplePdfUrl: '/FREE-SAMPLE.pdf',
    paymentMethods: ['البسيري', 'العمقي', 'الكريمي', 'بن دول'],
    directWhatsappOrder: true,
    alternativeEmail: 'saba783274@gmail.com',
    imageUrl: '/assets/aistudio/image_19bfcf8_3c4b0600.jpg',
    galleryImages: [
      '/assets/aistudio/image_19bfcf8_3c4b0600.jpg',
      '/assets/aistudio/image_47e8e5d8_c3dfe273.jpg',
      '/assets/aistudio/image_c9ab292c_b6f9dfba.jpg',
    ],
    packageRoot: 'محتويات النسخة الكاملة',
    packageContents: [
      {
        path: '12 فصلاً عملياً',
        label: 'الفصول التطبيقية الاثنا عشر',
        detail:
          'منهجية عربية عملية خطوة بخطوة لبناء المنتجات والمشاريع الرقمية وتنظيم التسعير ومسار المبيعات.',
      },
      {
        path: '10 ملاحق تطبيقية',
        label: 'النماذج والحاسبات والأفكار الجاهزة',
        detail:
          'تضم نماذج جاهزة للتعبئة، وحاسبة أرباح ونقطة تعادل، و30 فكرة مشروع رقمي، و50 أمرًا عملياً للذكاء الاصطناعي.',
      },
      {
        path: 'تنويه شفاف',
        label: 'إيضاح طبيعة المحتوى',
        detail:
          'الكتاب مرجع تعليمي وتطبيقي عملي ولا يضمن تحقيق أرباح محددة؛ النتائج تعتمد على التنفيذ والالتزام الفعلي.',
      },
    ],
    formatComparison: {
      pdfTitle: 'العينة المجانية (FREE-SAMPLE.pdf)',
      pdfPoints: [
        'متاحة للتحميل المباشر قبل الطلب للاطلاع على أسلوب الطرح والتنظيم.',
        'تستعرض نظرة عامة على بنية الفصول والملاحق التطبيقية.',
      ],
      htmlTitle: 'النسخة الكاملة بعد تأكيد الطلب',
      htmlPoints: [
        'تشمل الـ 12 فصلاً كاملة مع الـ 10 ملاحق التطبيقية وحاسبة الأرباح ونقطة التعادل.',
        'تُسلّم مباشرة للمشتري فور تأكيد التحويل عبر إحدى جهات الدفع المعتمدة.',
      ],
    },
  },
  {
    id: 'dcp-final-package-v3',
    code: 'DCP-FINAL-PACKAGE-V3',
    title: 'دليل «التجارة الرقمية الاحترافية»',
    subtitle: 'الحزمة الكاملة لبناء وإطلاق المنتجات الرقمية العربية',
    category: 'كتب وأدلة',
    shortDescription:
      'مرجع عملي متكامل يأخذك من اختيار الفكرة الرقمية وتغليفها حتى التسعير وبناء مسار البيع بصيغتَي PDF وHTML التفاعلية مع عينة مجانية.',
    priceLabel: '25 دولار',
    priceValue: 25,
    currency: 'USD',
    formats: ['PDF عالي الدقة', 'HTML التفاعلية', 'عينة مجانية'],
    hasFreeSample: true,
    imageUrl: '/src/assets/images/product_dcp_guide_cover_1797578684385.jpg',
    packageRoot: '1-PRODUCT/',
    packageContents: [
      {
        path: '1-PRODUCT/DCP-Guide-Interactive.html',
        label: 'النسخة التفاعلية الكاملة (HTML)',
        detail:
          'ملف واحد ذاتي التشغيل يعمل في أي متصفح دون اتصال بالإنترنت، مزوّد بفهرس ذكي، تنقل فوري بين الفصول، وقوائم تحقق قابلة للتأشير.',
      },
      {
        path: '1-PRODUCT/DCP-Guide-Print.pdf',
        label: 'كتاب الدليل التنفيذي (PDF)',
        detail:
          'نسخة منسقة للطباعة والقراءة الهادئة على الهاتف والجهاز اللوحي والحاسوب، بهوامش مريحة وتصميم عربي واضح.',
      },
      {
        path: '1-PRODUCT/Checklists-And-Templates/',
        label: 'ملاحق التنفيذ وقوائم الإطلاق',
        detail:
          'جداول فحص الجاهزية، هيكل تسعير المنتجات الرقمية، ونصوص صفحات العرض الجاهزة للتخصيص.',
      },
    ],
    formatComparison: {
      pdfTitle: 'نسخة PDF الاحترافية',
      pdfPoints: [
        'مثالية للقراءة المركّزة، تدوين الملاحظات، والطباعة الورقية.',
        'ثابتة التنسيق على جميع الهواتف والأجهزة اللوحية وقارئات الكتب.',
        'مناسبة للأرشفة الدائمة والرجوع السريع كمرجع مكتبي.',
      ],
      htmlTitle: 'نسخة HTML التفاعلية',
      htmlPoints: [
        'تعمل مباشرة داخل المتصفح دون الحاجة لتثبيت أي برامج إضافية.',
        'تتضمن فهرساً جانبياً تفاعلياً، بحثاً فورياً، وحفظاً محلياً لتقدم القراءة.',
        'تحتوي قوائم تحقق تفاعلية وتطبيقات عملية لخطوات الإطلاق.',
      ],
    },
    sampleChapters: [
      {
        index: '01',
        title: 'هندسة المنتج الرقمي القابل للبيع',
        summary: 'كيف تحوّل الخبرة أو المعرفة المتخصصة إلى حزمة رقمية واضحة القيمة وسهلة الاستلام.',
        excerpt: [
          'المشتري لا يدفع مقابل عدد الصفحات، بل مقابل اختصار الوقت وتجنب الأخطاء المكلفة. كل منتج رقمي ناجح يبدأ بتحديد مشكلة واحدة واضحة لها نتيجة ملموسة خلال أيام.',
          'في حزمة DCP-FINAL-PACKAGE-V3 نعتمد قاعدة التغليف الثلاثي: دليل تنفيذي واضح، أداة أو قالب يختصر التطبيق، وقائمة تحقق تمنع النسيان قبل الإطلاق.',
        ],
        checklist: [
          'تحديد نتيجة المنتج في جملة واحدة لا تتجاوز 12 كلمة',
          'فصل المادة المرجعية (PDF) عن أداة التطبيق (HTML)',
          'إعداد عينة مجانية تثبت جودة الصياغة قبل الطلب',
        ],
      },
      {
        index: '02',
        title: 'التسعير وبناء الثقة في السوق العربي',
        summary: 'هيكلة العرض واختيار وسائل التحصيل المحلية الموثوقة دون تعقيد تقني.',
        excerpt: [
          'وضوح تفاصيل الاستلام قبل الدفع يرفع معدل إتمام الطلبات أكثر من أي شعارات ترويجية. عندما يرى العميل محتويات المجلد النهائي والفرق بين الصيغ المتاحة، يتخذ قراره بثقة.',
          'استخدام قنوات التحصيل المباشرة والمألوفة محلياً مع رسالة طلب مرتبة عبر واتساب يختصر الخطوات ويمنح الطرفين مرونة كاملة في التنسيق.',
        ],
        checklist: [
          'توضيح الصيغ المشمولة (PDF + HTML) ومحتويات الحزمة',
          'توفير معاينة مجانية حقيقية لأحد الفصول',
          'إتاحة وسائل التحصيل المعتمدة بوضوح دون اشتراط مقدم',
        ],
      },
    ],
  },
  {
    id: 'launch-blueprint-kit',
    code: 'DBX-KIT-TEMPLATES-V1',
    title: 'حزمة قوالب الإطلاق والتسعير الرقمي',
    subtitle: 'ملفات عمل جاهزة لتخطيط المنتجات الرقمية وحساب العوائد',
    category: 'قوالب وملفات',
    shortDescription:
      'مجموعة قوالب عملية قابلة للتعديل تشمل مصفوفة تسعير المنتجات، نموذج صفحة العرض، وقائمة فحص الإطلاق باللغتين العربية والإنجليزية.',
    priceLabel: '15 دولار',
    priceValue: 15,
    currency: 'USD',
    formats: ['HTML التفاعلية', 'PDF', 'ملفات قابلة للتعديل'],
    hasFreeSample: false,
    imageUrl: '/src/assets/images/product_templates_kit_1797578686480.jpg',
    packageRoot: 'TEMPLATES-KIT/',
    packageContents: [
      {
        path: 'TEMPLATES-KIT/Pricing-Matrix.html',
        label: 'مصفوفة التسعير التفاعلية',
        detail: 'أداة محلية لحساب هامش الربح وتقسيم باقات المنتجات والخدمات.',
      },
      {
        path: 'TEMPLATES-KIT/Launch-Checklist.pdf',
        label: 'قائمة فحص الإطلاق (PDF)',
        detail: '32 نقطة تحقق قبل نشر أي منتج رقمي أو صفحة خدمة.',
      },
    ],
    formatComparison: {
      pdfTitle: 'ملفات PDF للطباعة',
      pdfPoints: [
        'جداول عمل واضحة جاهزة للطباعة أو التعبئة عبر التطبيقات اللوحية.',
        'منظمة حسب مراحل ما قبل الإطلاق وأثناء الإطلاق وما بعده.',
      ],
      htmlTitle: 'أدوات HTML التفاعلية',
      htmlPoints: [
        'حاسبة تسعير فورية تعمل محلياً في المتصفح.',
        'إمكانية تصدير ملخص الخطة كنص جاهز للمشاركة.',
      ],
    },
  },
];

/**
 * الخدمات الرقمية المصغّرة (قابلة للتعديل والحذف والإضافة من هنا)
 */
export const DIGITAL_SERVICES: DigitalService[] = [
  {
    id: 'srv-landing-page',
    title: 'تصميم وبناء صفحة هبوط عربية عالية التحويل',
    category: 'تطوير الويب والمتاجر',
    shortDescription:
      'صفحة هبوط متجاوبة بالكامل تدعم العربية (RTL) بتصميم مخصص وسرعة تحميل عالية وربط مباشر مع واتساب.',
    deliveryTime: '3 – 5 أيام عمل',
    revisions: '3 جولات تعديل',
    startingPriceLabel: 'ابتداءً من 80 دولار',
    startingPriceValue: 80,
    currency: 'USD',
    imageUrl: '/src/assets/images/service_studio_craft_1797578685094.jpg',
    deliverables: [
      'ملف المشروع البرمجي الكامل (React / HTML + CSS) نظيف ومنظم',
      'تصميم متوافق مع جميع الشاشات من الجوال 320px حتى الشاشات الكبيرة',
      'تهيئة أساسية لمحركات البحث (SEO) ووسوم المشاركة الاجتماعية',
      'ربط نموذج الطلب أو أزرار التواصل مباشرة برسائل واتساب مخصصة',
    ],
    workflowSteps: [
      'مراجعة النشاط والمحتوى وتحديد الهدف الأساسي للصفحة',
      'تصميم وبناء الواجهة ومشاركتها عبر رابط معاينة مباشر',
      'تطبيق جولات التعديل المعتمدة ثم تسليم الملفات النهائية',
    ],
    excludedNote: 'لا تشمل الخدمة رسوم الاستضافة أو اسم النطاق الخارجي.',
  },
  {
    id: 'srv-digital-product-packaging',
    title: 'تجهيز وتنسيق منتج رقمي تفاعلي (PDF + HTML)',
    category: 'إنتاج المنتجات الرقمية',
    shortDescription:
      'تحويل مسودتك أو مادتك العلمية إلى حزمة منتج رقمي احترافية بصيغة PDF فاخرة ونسخة HTML تفاعلية ذاتية التشغيل.',
    deliveryTime: '4 – 6 أيام عمل',
    revisions: 'جولتا تعديل',
    startingPriceLabel: 'ابتداءً من 65 دولار',
    startingPriceValue: 65,
    currency: 'USD',
    imageUrl: '/src/assets/images/product_dcp_guide_cover_1797578684385.jpg',
    deliverables: [
      'كتاب رقمي منسق بصيغة PDF جاهز للطباعة والقراءة على كل الأجهزة',
      'نسخة HTML تفاعلية من ملف واحد بفهرس ذكي وقوائم تحقق تفاعلية',
      'عينة مجانية مستقلة (Preview) لعرضها للعملاء قبل الشراء',
      'هيكل مجلد منظم وجاهز للرفع أو الإرسال الفوري للمشترين',
    ],
    workflowSteps: [
      'استلام النص الخام ومراجعة هيكلة الفصول والأقسام',
      'إخراج نموذج أولي للتصميم والخطوط والموافقة عليه',
      'إنتاج النسختين (PDF وHTML) ومراجعة التفاصيل النهائية',
    ],
    excludedNote: 'يشترط توفر المادة النصية الأساسية من العميل، ويمكن طلب إعادة الصياغة كإضافة مستقلة.',
  },
  {
    id: 'srv-catalog-storefront',
    title: 'بناء واجهة عرض وطلب للمنتجات والخدمات الرقمية',
    category: 'الهوية والعروض التفاعلية',
    shortDescription:
      'منصة عرض متكاملة بملف بيانات مركزي سهل التعديل، تصفية وبحث فوري، ونظام طلب مرتب عبر واتساب.',
    deliveryTime: '5 – 7 أيام عمل',
    revisions: '3 جولات تعديل',
    startingPriceLabel: 'ابتداءً من 120 دولار',
    startingPriceValue: 120,
    currency: 'USD',
    imageUrl: '/src/assets/images/product_templates_kit_1797578686480.jpg',
    deliverables: [
      'واجهة عرض منتجات وخدمات متكاملة بهوية بصرية مخصصة للعلامة',
      'ملف بيانات واحد (Catalog) لإضافة أو تعديل الأسعار والعناصر بسهولة',
      'نوافذ تفاصيل مستقلة وآلية طلب وتحصيل مخصصة عبر واتساب',
      'دليل استخدام مختصر لطريقة تعديل البيانات والنشر',
    ],
    workflowSteps: [
      'تحديد قائمة المنتجات والخدمات ووسائل التحصيل المعتمدة',
      'بناء الهيكل البصري والتفاعلي واختبار التجاوب على الجوال',
      'تسليم الكود المصدري مع إرشادات التعديل والنشر',
    ],
    excludedNote: 'الواجهة تعمل دون الحاجة لبوابات دفع إلكترونية أو اشتراكات شهرية.',
  },
];

/**
 * سياسة المنتجات الرقمية والخدمات
 */
export const STORE_POLICIES: OrderPolicy[] = [
  {
    title: 'سياسة المنتجات الرقمية الجاهزة',
    items: [
      'يتم تسليم روابط التحميل أو الحزمة الرقمية فور تأكيد التحويل عبر واتساب.',
      'تتيح صفحة المنتج معاينة العينة المجانية (إن وجدت) والاطلاع على محتويات الحزمة كاملة قبل الطلب.',
      'نظراً لطبيعة الملفات الرقمية القابلة للنسخ الفوري، لا يُقبل الاسترجاع بعد إتمام التسليم إلا في حال وجود عيب تقني في الملفات.',
    ],
  },
  {
    title: 'سياسة الخدمات الرقمية المصغّرة',
    items: [
      'لا يُشترط دفع نسبة مقدم عبر الموقع؛ يتم الاتفاق على آلية البدء والتسليم والتحصيل مباشرة عبر واتساب.',
      'تشمل كل خدمة مدة تنفيذ وجولات تعديل محددة بوضوح في بطاقتها ونافذة تفاصيلها.',
      'تُسلّم الملفات النهائية المتفق عليها بعد اعتماد المعاينة وإتمام التنسيق المتفق عليه.',
    ],
  },
];
