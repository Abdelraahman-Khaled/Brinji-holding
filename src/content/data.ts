/**
 * Sample bilingual content taken from the approved mockups.
 * Phase (b) moves this into PostgreSQL (seed script) and the admin dashboard,
 * so the shapes here mirror the Prisma models.
 */
import type {
  CompanyRecord,
  DepartmentRecord,
  JobRecord,
  OfficeRecord,
  PartnerRecord,
  PostRecord,
  TimelineRecord,
} from "./types";

export const companies: CompanyRecord[] = [
  {
    slug: "sawab",
    name: "SAWAB",
    logo: "companies/sawab",
    country: "syria",
    filterLabel: "SAWAB",
    activity: { en: "Food manufacturing", ar: "تصنيع الأغذية" },
    location: { en: "Adra Industrial City, Syria", ar: "مدينة عدرا الصناعية، سوريا" },
    headline: { en: "Food manufacturing in Adra Industrial City", ar: "تصنيع الأغذية في مدينة عدرا الصناعية" },
    description: {
      en: "SAWAB is the Group’s longest-established company. Operating in Adra Industrial City near Damascus since 2004, it combines food production, raw-material and finished-goods storage, and quality-control facilities.",
      ar: "صواب هي أقدم شركات المجموعة. تعمل في مدينة عدرا الصناعية قرب دمشق منذ عام 2004، وتجمع بين إنتاج الأغذية ومستودعات المواد الأولية والمنتجات النهائية ومرافق مراقبة الجودة.",
    },
    order: 1,
  },
  {
    slug: "b2b-syria",
    name: "B2B Syria",
    logo: "companies/b2b",
    country: "syria",
    filterLabel: "B2B",
    activity: { en: "FMCG distribution", ar: "توزيع السلع الاستهلاكية" },
    location: { en: "Syria", ar: "سوريا" },
    headline: { en: "FMCG distribution across Syria", ar: "توزيع السلع الاستهلاكية في أنحاء سوريا" },
    description: {
      en: "B2B Syria is a distribution company within BRINJI Holding and a central part of the Group’s operations in the Syrian market. It distributes international and regional consumer brands through a network serving different retail channels.",
      ar: "بي تو بي سوريا شركة توزيع ضمن برنجي القابضة وجزء محوري من عمليات المجموعة في السوق السورية. توزّع علامات استهلاكية عالمية وإقليمية عبر شبكة تخدم مختلف قنوات البيع بالتجزئة.",
    },
    order: 2,
  },
  {
    slug: "top-brands",
    name: "Top Brands",
    logo: "companies/top-brands",
    country: "syria",
    filterLabel: "top brands",
    activity: { en: "FMCG distribution", ar: "توزيع السلع الاستهلاكية" },
    location: { en: "Syria", ar: "سوريا" },
    headline: { en: "FMCG distribution with a focused market approach", ar: "توزيع السلع الاستهلاكية بنهج سوقي مركّز" },
    description: {
      en: "Top Brands is a distribution company within BRINJI Holding, established in late 2025. It focuses on FMCG products for value-conscious consumers in the Syrian market.",
      ar: "توب براندز شركة توزيع ضمن برنجي القابضة تأسست أواخر عام 2025، وتركّز على السلع الاستهلاكية سريعة التداول للمستهلكين الباحثين عن القيمة في السوق السورية.",
    },
    order: 3,
  },
  {
    slug: "b2d",
    name: "B2D",
    logo: "companies/b2d",
    country: "syria",
    filterLabel: "B2D",
    activity: { en: "Beverage manufacturing", ar: "تصنيع المشروبات" },
    location: { en: "Aleppo, Syria", ar: "حلب، سوريا" },
    headline: { en: "Beverage manufacturing in Aleppo", ar: "تصنيع المشروبات في حلب" },
    description: {
      en: "Brinji to Drinks, B2D, is the Group’s beverage manufacturing company, established as part of its 2026 expansion in Syria. Its facility in Aleppo supports juice, carbonated beverage and energy drink categories across different packaging formats.",
      ar: "برنجي للمشروبات (B2D) هي شركة تصنيع المشروبات في المجموعة، تأسست ضمن توسّعها في سوريا عام 2026. يدعم مصنعها في حلب فئات العصائر والمشروبات الغازية ومشروبات الطاقة بأشكال تعبئة متعددة.",
    },
    order: 4,
  },
  {
    slug: "b2m",
    name: "B2M",
    logo: "companies/b2m",
    country: "syria",
    filterLabel: "B2M",
    activity: { en: "Marketing and business intelligence", ar: "التسويق وذكاء الأعمال" },
    location: { en: "Syria", ar: "سوريا" },
    headline: { en: "Marketing from insight to execution", ar: "تسويق من الفكرة إلى التنفيذ" },
    description: {
      en: "Brinji to Marketing, B2M, is the Group’s marketing company. It brings strategy, creative work, business intelligence, production and market execution together for BRINJI Holding companies and external clients in Syria.",
      ar: "برنجي للتسويق (B2M) هي شركة التسويق في المجموعة، تجمع الاستراتيجية والعمل الإبداعي وذكاء الأعمال والإنتاج والتنفيذ الميداني لشركات برنجي القابضة وللعملاء الخارجيين في سوريا.",
    },
    order: 5,
  },
  {
    slug: "b2b-turkiye",
    name: "B2B Türkiye",
    logo: "companies/b2b",
    country: "turkiye",
    filterLabel: "B2B",
    activity: { en: "FMCG distribution and trade coordination", ar: "توزيع السلع الاستهلاكية وتنسيق التجارة" },
    location: { en: "Istanbul, Türkiye", ar: "إسطنبول، تركيا" },
    headline: { en: "FMCG distribution and trade through Türkiye", ar: "توزيع السلع الاستهلاكية والتجارة عبر تركيا" },
    description: {
      en: "Established in 2015, B2B Türkiye is a BRINJI Holding company supporting FMCG operations in Türkiye and regional trade. It manages multi-brand portfolios, coordinates import and export activity, and provides targeted distribution solutions.",
      ar: "تأسست بي تو بي تركيا عام 2015، وهي شركة تابعة لبرنجي القابضة تدعم عمليات السلع الاستهلاكية في تركيا والتجارة الإقليمية، وتدير محافظ متعددة العلامات، وتنسّق أنشطة الاستيراد والتصدير، وتقدّم حلول توزيع موجّهة.",
    },
    order: 6,
  },
  {
    slug: "b2b-uae",
    name: "B2B UAE",
    logo: "companies/b2b",
    country: "uae",
    filterLabel: "B2B",
    activity: { en: "Commercial office and supplier relationships", ar: "المكتب التجاري وعلاقات الموردين" },
    location: { en: "Dubai, UAE", ar: "دبي، الإمارات" },
    headline: { en: "The Group’s commercial office in Dubai", ar: "المكتب التجاري للمجموعة في دبي" },
    description: {
      en: "B2B UAE is BRINJI Holding’s commercial office in Dubai. It houses the Group’s Commercial Department and supports supplier relationships, regional partner communication and business development.",
      ar: "بي تو بي الإمارات هي المكتب التجاري لبرنجي القابضة في دبي، وتضم الإدارة التجارية للمجموعة، وتدعم العلاقات مع الموردين والتواصل مع الشركاء الإقليميين وتطوير الأعمال.",
    },
    order: 7,
  },
  {
    slug: "b2b-pharma",
    name: "B2B Pharma",
    logo: "companies/b2b-pharma",
    country: "syria",
    filterLabel: "B2B Pharma",
    activity: { en: "Healthcare distribution", ar: "توزيع المنتجات الصحية" },
    location: { en: "Syria", ar: "سوريا" },
    headline: { en: "Healthcare distribution in Syria", ar: "توزيع المنتجات الصحية في سوريا" },
    description: {
      en: "B2B Pharma is BRINJI Holding’s healthcare distribution company in Syria. Its activities focus on medical supplies, dietary supplements, baby care products and infant milk formulas, serving pharmacies, hospitals and medical centres.",
      ar: "بي تو بي فارما هي شركة توزيع المنتجات الصحية التابعة لبرنجي القابضة في سوريا، وتركّز على المستلزمات الطبية والمكمّلات الغذائية ومنتجات العناية بالأطفال وحليب الرضّع، وتخدم الصيدليات والمستشفيات والمراكز الطبية.",
    },
    order: 8,
  },
];

export const partners: PartnerRecord[] = [
  {
    slug: "mondelez",
    name: "Mondelēz International",
    logo: "partners/mondelez",
    website: "https://www.mondelezinternational.com",
    countries: ["syria", "turkiye"],
    companies: ["b2b-syria", "b2b-turkiye"],
    description: {
      en: "At Mondelēz International, we’re leading the future of snacking – with iconic brands including Oreo, Ritz, belVita and LU biscuits; Cadbury Dairy Milk, Milka and Toblerone chocolate; and CLIF snack bars. We also offer gum, candy, cheese, powdered beverages, and other local favorites in select markets.",
      ar: "موندليز إنترناشونال من أكبر شركات الوجبات الخفيفة في العالم، وتضم علامات شهيرة مثل بسكويت أوريو وريتز وبيلفيتا وLU، وشوكولاتة كادبوري ديري ميلك وميلكا وتوبليرون، إلى جانب تشكيلة واسعة من العلكة والحلوى والمنتجات المحلية المحبوبة.",
    },
    order: 1,
  },
  {
    slug: "heinz",
    name: "Heinz",
    logo: "partners/heinz",
    website: "https://www.heinz.com",
    countries: ["syria"],
    companies: ["b2b-syria"],
    description: {
      en: "Heinz has been making sauces, condiments and convenience foods since 1869. Its ketchup, mayonnaise and sauces are found in kitchens and restaurants around the world.",
      ar: "تصنع هاينز الصلصات والتوابل والأطعمة الجاهزة منذ عام 1869، ويحضر الكاتشب والمايونيز والصلصات التي تنتجها في المطابخ والمطاعم حول العالم.",
    },
    order: 2,
  },
  {
    slug: "arla",
    name: "Arla",
    logo: "partners/arla",
    website: "https://www.arla.com",
    countries: ["syria", "uae"],
    companies: ["b2b-syria", "b2b-uae"],
    description: {
      en: "Arla Foods is a farmer-owned dairy cooperative producing milk, cheese, butter and other dairy products, sold under brands such as Arla, Lurpak, Puck and Castello.",
      ar: "آرلا فودز تعاونية ألبان يملكها المزارعون، تنتج الحليب والأجبان والزبدة ومنتجات ألبان أخرى تحت علامات مثل آرلا ولورباك وبوك وكاستيلو.",
    },
    order: 3,
  },
  {
    slug: "barilla",
    name: "Barilla",
    logo: "partners/barilla",
    website: "https://www.barilla.com",
    countries: ["syria"],
    companies: ["b2b-syria", "top-brands"],
    description: {
      en: "Founded in 1877 in Parma, Barilla is a leading Italian food company known for its pasta, pasta sauces and bakery products.",
      ar: "تأسست باريلا عام 1877 في مدينة بارما، وهي شركة أغذية إيطالية رائدة تشتهر بالمعكرونة وصلصاتها ومنتجات المخابز.",
    },
    order: 4,
  },
  {
    slug: "savola",
    name: "Savola",
    logo: "partners/savola",
    website: "https://www.savola.com",
    countries: ["syria"],
    companies: ["top-brands"],
    description: {
      en: "Savola Group is a food company headquartered in Saudi Arabia, producing edible oils, sugar, pasta and other staple foods for markets across the Middle East and North Africa.",
      ar: "مجموعة صافولا شركة أغذية مقرها المملكة العربية السعودية، تنتج زيوت الطعام والسكر والمعكرونة وغيرها من الأغذية الأساسية لأسواق الشرق الأوسط وشمال أفريقيا.",
    },
    order: 5,
  },
  {
    slug: "pinar",
    name: "Pınar",
    logo: "partners/pinar",
    website: "https://www.pinar.com.tr",
    countries: ["turkiye", "syria"],
    companies: ["b2b-turkiye", "b2b-syria"],
    description: {
      en: "Pınar is one of Türkiye’s best-known food brands, producing dairy products, processed meats, ready meals and beverages.",
      ar: "بينار من أشهر علامات الأغذية في تركيا، وتنتج منتجات الألبان واللحوم المصنّعة والوجبات الجاهزة والمشروبات.",
    },
    order: 6,
  },
  {
    slug: "ulker",
    name: "Ülker",
    logo: "partners/ulker",
    website: "https://www.ulker.com.tr",
    countries: ["turkiye", "syria"],
    companies: ["b2b-turkiye", "b2b-syria"],
    description: {
      en: "Ülker is a Turkish confectionery and snacks company producing biscuits, chocolate, cakes and crackers enjoyed in many countries.",
      ar: "أولكر شركة تركية للحلويات والوجبات الخفيفة، تنتج البسكويت والشوكولاتة والكيك والمقرمشات التي يستمتع بها المستهلكون في دول عديدة.",
    },
    order: 7,
  },
  {
    slug: "clipper",
    name: "Clipper",
    logo: "partners/clipper",
    website: "https://www.clipper.eu",
    countries: ["uae", "syria"],
    companies: ["b2b-uae", "b2b-syria"],
    description: {
      en: "Clipper designs and manufactures refillable lighters and smoking accessories, recognised for their durability and wide range of designs.",
      ar: "تصمّم كليبر وتصنّع الولّاعات القابلة لإعادة التعبئة وإكسسواراتها، وتشتهر بمتانتها وتنوّع تصاميمها.",
    },
    order: 8,
  },
];

export const timeline: TimelineRecord[] = [
  {
    year: 1998,
    title: { en: "The Group is founded", ar: "تأسيس المجموعة" },
    description: {
      en: "BRINJI Holding begins as a family business built on trade and long-term relationships.",
      ar: "انطلقت برنجي القابضة شركةً عائلية قائمة على التجارة والعلاقات طويلة الأمد.",
    },
    inHero: true,
    order: 1,
  },
  {
    year: 2004,
    title: { en: "SAWAB operates in Adra Industrial City", ar: "صواب تبدأ العمل في مدينة عدرا الصناعية" },
    description: {
      en: "The Group’s first manufacturing company opens its food production facility near Damascus.",
      ar: "أولى شركات التصنيع في المجموعة تفتتح منشأتها لإنتاج الأغذية قرب دمشق.",
    },
    inHero: true,
    order: 2,
  },
  {
    year: 2015,
    title: { en: "B2B Türkiye is established", ar: "تأسيس بي تو بي تركيا" },
    description: {
      en: "A base in Istanbul supports FMCG distribution in Türkiye and regional trade.",
      ar: "مقرّ في إسطنبول يدعم توزيع السلع الاستهلاكية في تركيا والتجارة الإقليمية.",
    },
    inHero: true,
    order: 3,
  },
  {
    year: 2024,
    title: { en: "B2B is established", ar: "تأسيس بي تو بي" },
    description: {
      en: "B2B Syria becomes the Group’s central FMCG distribution company in the Syrian market.",
      ar: "أصبحت بي تو بي سوريا شركة التوزيع المحورية للمجموعة في السوق السورية.",
    },
    inHero: true,
    order: 4,
  },
  {
    year: 2025,
    title: { en: "Top Brands is established", ar: "تأسيس توب براندز" },
    description: {
      en: "A distribution company focused on value-conscious consumer segments.",
      ar: "شركة توزيع تركّز على شرائح المستهلكين الباحثين عن القيمة.",
    },
    inHero: true,
    order: 5,
  },
  {
    year: 2025,
    title: { en: "B2B Pharma is established", ar: "تأسيس بي تو بي فارما" },
    description: {
      en: "The Group enters healthcare distribution, serving pharmacies, hospitals and medical centres.",
      ar: "دخلت المجموعة مجال توزيع المنتجات الصحية لخدمة الصيدليات والمستشفيات والمراكز الطبية.",
    },
    inHero: false,
    order: 6,
  },
  {
    year: 2025,
    title: { en: "B2M is established", ar: "تأسيس بي تو إم" },
    description: {
      en: "Marketing, creative and business-intelligence capabilities come together in one company.",
      ar: "اجتمعت قدرات التسويق والإبداع وذكاء الأعمال في شركة واحدة.",
    },
    inHero: false,
    order: 7,
  },
  {
    year: 2026,
    title: { en: "B2D is established within the Group’s expansion", ar: "تأسيس بي تو دي ضمن توسّع المجموعة" },
    description: {
      en: "A beverage manufacturing facility in Aleppo extends the Group’s production capabilities.",
      ar: "مصنع للمشروبات في حلب يوسّع القدرات الإنتاجية للمجموعة.",
    },
    inHero: false,
    order: 8,
  },
];

export const offices: OfficeRecord[] = [
  {
    country: "syria",
    name: { en: "Syria", ar: "سوريا" },
    address: {
      en: "Brinji , Adra-Damascus Homs highway - Property 2022\nRif Dimashq | Syria",
      ar: "برنجي، أوتوستراد دمشق حمص - عدرا، العقار 2022، ريف دمشق، سوريا",
    },
    phone: "+963 980 001 828",
    mapQuery: "Adra Industrial City, Rif Dimashq, Syria",
    order: 1,
  },
  {
    country: "uae",
    name: { en: "UAE", ar: "الإمارات" },
    address: {
      en: "Office 1605, The One Tower, Sheik Zayed Road Barsha Heights\nDubai | United Arab Emirates",
      ar: "مكتب 1605، برج ذا ون، شارع الشيخ زايد، برشا هايتس، دبي، الإمارات العربية المتحدة",
    },
    phone: "+971 4 2771100",
    mapQuery: "The One Tower, Barsha Heights, Dubai",
    order: 2,
  },
  {
    country: "turkiye",
    name: { en: "Türkiye", ar: "تركيا" },
    address: {
      en: "Tahtakale Mahallesi, Fırat 1 Caddesi, No: 4, Bahçecitys Sitesi Kat: Zemin, Daire: A13\nIstanbul | Turkey",
      ar: "حي تحت القلعة، شارع فرات 1، رقم 4، مجمّع باهتشه سيتيز، الطابق الأرضي، شقة A13، إسطنبول، تركيا",
    },
    phone: "+90 545 123 27 00",
    mapQuery: "Tahtakale Mahallesi, Fırat 1 Caddesi No 4, Avcılar, Istanbul",
    order: 3,
  },
];

export const departments: DepartmentRecord[] = [
  { slug: "business-services", name: { en: "Business Services", ar: "خدمات الأعمال" }, order: 1 },
  { slug: "corporate-affairs", name: { en: "Corporate & Government Affairs", ar: "الشؤون المؤسسية والحكومية" }, order: 2 },
  { slug: "customer-service-logistics", name: { en: "Customer Service & Logistics", ar: "خدمة العملاء والخدمات اللوجستية" }, order: 3 },
  { slug: "engineering", name: { en: "Engineering", ar: "الهندسة" }, order: 4 },
  { slug: "finance", name: { en: "Finance", ar: "المالية" }, order: 5 },
  { slug: "human-resources", name: { en: "Human Resources", ar: "الموارد البشرية" }, order: 6 },
  { slug: "it", name: { en: "Information Technology & Services", ar: "تقنية المعلومات والخدمات" }, order: 7 },
  { slug: "legal", name: { en: "Legal", ar: "الشؤون القانونية" }, order: 8 },
  { slug: "manufacturing", name: { en: "Manufacturing", ar: "التصنيع" }, order: 9 },
  { slug: "marketing", name: { en: "Marketing", ar: "التسويق" }, order: 10 },
  { slug: "procurement", name: { en: "Procurement", ar: "المشتريات" }, order: 11 },
  { slug: "rdq", name: { en: "Research, Development, Quality", ar: "البحث والتطوير والجودة" }, order: 12 },
  { slug: "sales", name: { en: "Sales", ar: "المبيعات" }, order: 13 },
  { slug: "supply-chain", name: { en: "Supply Chain", ar: "سلسلة الإمداد" }, order: 14 },
];

const p = (en: string, ar: string) => ({ en, ar });

export const posts: PostRecord[] = [
  {
    id: "post-1",
    slug: p("b2b-at-food-expo-syria-2026", "بي-تو-بي-في-معرض-الغذاء-سوريا-2026"),
    title: p("B2B at Food Expo Syria 2026", "بي تو بي في معرض الغذاء سوريا 2026"),
    excerpt: p(
      "B2B welcomed retailers, distributors and partners to its stand at Food Expo Syria 2026, presenting the international brands it distributes across the country.",
      "استقبلت بي تو بي تجار التجزئة والموزعين والشركاء في جناحها بمعرض الغذاء سوريا 2026، وعرضت العلامات العالمية التي توزّعها في أنحاء البلاد.",
    ),
    contentHtml: p(
      "<p>B2B took part in <strong>Food Expo Syria 2026</strong> with a stand designed around the brands it distributes in the Syrian market. Over four days the team met retailers, wholesalers and partners from across the country.</p><h2>Brands on show</h2><p>Visitors explored biscuits, chocolate, dairy and grocery ranges from the Group’s international partners, with live tastings and product launches throughout the event.</p><p>“Exhibitions like this let us meet our customers face to face and listen to what the market needs,” said the B2B commercial team.</p>",
      "<p>شاركت بي تو بي في <strong>معرض الغذاء سوريا 2026</strong> بجناح صُمّم حول العلامات التي توزّعها في السوق السورية، والتقى فريقها على مدى أربعة أيام بتجار التجزئة والجملة والشركاء من مختلف المحافظات.</p><h2>العلامات المعروضة</h2><p>اطّلع الزوار على تشكيلات البسكويت والشوكولاتة والألبان والمواد الغذائية من شركاء المجموعة العالميين، مع جلسات تذوّق وإطلاق منتجات طوال أيام المعرض.</p><p>وقال الفريق التجاري في بي تو بي: «تتيح لنا هذه المعارض لقاء عملائنا مباشرة والاستماع إلى احتياجات السوق».</p>",
    ),
    cover: "news/b2b-food-expo",
    publishedAt: "2026-11-13",
    company: "b2b-syria",
    country: "syria",
  },
  {
    id: "post-2",
    slug: p("sawab-expands-storage-in-adra", "صواب-توسع-مستودعاتها-في-عدرا"),
    title: p("SAWAB expands storage capacity in Adra", "صواب توسّع طاقتها التخزينية في عدرا"),
    excerpt: p(
      "New racking and temperature-controlled zones at SAWAB’s Adra facility increase capacity for raw materials and finished goods.",
      "أنظمة رفوف جديدة ومناطق بدرجات حرارة مضبوطة في منشأة صواب بعدرا ترفع الطاقة التخزينية للمواد الأولية والمنتجات النهائية.",
    ),
    contentHtml: p(
      "<p>SAWAB has completed an upgrade of its warehouse in <strong>Adra Industrial City</strong>, adding high-bay racking and temperature-controlled zones.</p><p>The expansion shortens lead times for the Group’s distribution companies and strengthens quality control across the supply chain.</p>",
      "<p>أنجزت صواب تطوير مستودعها في <strong>مدينة عدرا الصناعية</strong> بإضافة رفوف عالية ومناطق بدرجات حرارة مضبوطة.</p><p>يختصر هذا التوسع أوقات التوريد لشركات التوزيع في المجموعة ويعزّز مراقبة الجودة على امتداد سلسلة الإمداد.</p>",
    ),
    cover: "gallery/warehouse-interior",
    publishedAt: "2026-10-28",
    company: "sawab",
    country: "syria",
  },
  {
    id: "post-3",
    slug: p("b2d-begins-operations-in-aleppo", "بي-تو-دي-تبدأ-عملياتها-في-حلب"),
    title: p("B2D begins operations in Aleppo", "بي تو دي تبدأ عملياتها في حلب"),
    excerpt: p(
      "The Group’s new beverage company starts production of juices and carbonated drinks at its Aleppo facility.",
      "بدأت شركة المشروبات الجديدة في المجموعة إنتاج العصائر والمشروبات الغازية في منشأتها بحلب.",
    ),
    contentHtml: p(
      "<p>Brinji to Drinks (B2D) has started production at its facility in <strong>Aleppo</strong>, marking a key step in the Group’s 2026 expansion.</p><p>The plant supports juice, carbonated beverage and energy drink categories in several packaging formats.</p>",
      "<p>بدأت برنجي للمشروبات (B2D) الإنتاج في منشأتها بمدينة <strong>حلب</strong>، في خطوة أساسية ضمن توسّع المجموعة لعام 2026.</p><p>يدعم المصنع فئات العصائر والمشروبات الغازية ومشروبات الطاقة بأشكال تعبئة متعددة.</p>",
    ),
    cover: "gallery/warehouse-aerial",
    publishedAt: "2026-09-15",
    company: "b2d",
    country: "syria",
  },
  {
    id: "post-4",
    slug: p("top-brands-launches-value-portfolio", "توب-براندز-تطلق-محفظة-القيمة"),
    title: p("Top Brands launches its value portfolio", "توب براندز تطلق محفظتها للمنتجات ذات القيمة"),
    excerpt: p(
      "Top Brands introduces a focused range of everyday FMCG products for value-conscious households.",
      "تقدّم توب براندز تشكيلة مركّزة من السلع الاستهلاكية اليومية للأسر الباحثة عن القيمة.",
    ),
    contentHtml: p(
      "<p>Top Brands has launched its first portfolio of everyday products selected for <strong>value-conscious consumers</strong> in Syria.</p><p>The range covers grocery staples, snacks and household essentials, distributed through traditional trade and modern retail.</p>",
      "<p>أطلقت توب براندز أولى محافظها من المنتجات اليومية المختارة <strong>للمستهلكين الباحثين عن القيمة</strong> في سوريا.</p><p>تشمل التشكيلة المواد الغذائية الأساسية والوجبات الخفيفة ومستلزمات المنزل، وتُوزّع عبر قنوات البيع التقليدية والحديثة.</p>",
    ),
    cover: "gallery/warehouse-sunset",
    publishedAt: "2026-08-02",
    company: "top-brands",
    country: "syria",
  },
  {
    id: "post-5",
    slug: p("b2b-turkiye-regional-trade", "بي-تو-بي-تركيا-والتجارة-الإقليمية"),
    title: p("B2B Türkiye strengthens regional trade", "بي تو بي تركيا تعزّز التجارة الإقليمية"),
    excerpt: p(
      "From Istanbul, B2B Türkiye coordinates multi-brand portfolios and import-export activity for the region.",
      "من إسطنبول، تنسّق بي تو بي تركيا المحافظ متعددة العلامات وأنشطة الاستيراد والتصدير في المنطقة.",
    ),
    contentHtml: p(
      "<p>B2B Türkiye continues to grow its role as the Group’s trade hub, managing <strong>multi-brand portfolios</strong> and coordinating import and export flows.</p>",
      "<p>تواصل بي تو بي تركيا تعزيز دورها مركزاً تجارياً للمجموعة، فتدير <strong>محافظ متعددة العلامات</strong> وتنسّق حركة الاستيراد والتصدير.</p>",
    ),
    cover: "news/b2b-food-expo",
    publishedAt: "2026-06-20",
    company: "b2b-turkiye",
    country: "turkiye",
  },
  {
    id: "post-6",
    slug: p("brinji-holding-new-chapter", "برنجي-القابضة-مرحلة-جديدة"),
    title: p("BRINJI Holding opens a new chapter of growth", "برنجي القابضة تفتتح مرحلة جديدة من النمو"),
    excerpt: p(
      "With eight specialised companies across three countries, the Group sets out its priorities for the years ahead.",
      "بثماني شركات متخصصة في ثلاث دول، تحدّد المجموعة أولوياتها للسنوات المقبلة.",
    ),
    contentHtml: p(
      "<p>BRINJI Holding now brings together <strong>eight specialised companies</strong> in Syria, Türkiye and the UAE.</p><p>The Group’s priorities remain quality, responsible growth and long-term partnerships with international brands.</p>",
      "<p>تجمع برنجي القابضة اليوم <strong>ثماني شركات متخصصة</strong> في سوريا وتركيا والإمارات.</p><p>وتبقى أولويات المجموعة الجودة والنمو المسؤول والشراكات طويلة الأمد مع العلامات العالمية.</p>",
    ),
    cover: "hero/holding",
    publishedAt: "2026-05-10",
    country: "uae",
    company: "b2b-uae",
  },
];

const jobBody = (en: string, ar: string) =>
  p(
    `<p>${en}</p><h3>What you will do</h3><ul><li>Plan and deliver objectives with your team</li><li>Build strong relationships with customers and partners</li><li>Report on performance and improvement opportunities</li></ul><h3>What we are looking for</h3><ul><li>Relevant degree and proven experience</li><li>Excellent communication in Arabic and English</li><li>Integrity, ownership and a collaborative mindset</li></ul>`,
    `<p>${ar}</p><h3>مهامك</h3><ul><li>تخطيط الأهداف وتحقيقها مع فريقك</li><li>بناء علاقات قوية مع العملاء والشركاء</li><li>إعداد تقارير الأداء وفرص التحسين</li></ul><h3>ما نبحث عنه</h3><ul><li>مؤهل علمي مناسب وخبرة مثبتة</li><li>مهارات تواصل ممتازة بالعربية والإنجليزية</li><li>النزاهة وروح المسؤولية والعمل الجماعي</li></ul>`,
  );

export const jobs: JobRecord[] = [
  {
    id: "job-1",
    refCode: "B-000320",
    slug: p("sales-manager-b2b-aleppo", "مدير-مبيعات-بي-تو-بي-حلب"),
    title: p("Sales Manager", "مدير مبيعات"),
    city: p("Aleppo", "حلب"),
    company: "b2b-syria",
    department: "sales",
    summary: p("Lead B2B’s sales team in Aleppo and grow coverage across retail channels.", "قيادة فريق مبيعات بي تو بي في حلب وتوسيع التغطية عبر قنوات البيع."),
    descriptionHtml: jobBody(
      "B2B is looking for a Sales Manager to lead its team in Aleppo and grow distribution across traditional and modern trade.",
      "تبحث بي تو بي عن مدير مبيعات لقيادة فريقها في حلب وتوسيع التوزيع عبر قنوات البيع التقليدية والحديثة.",
    ),
    publishedAt: "2026-11-13",
  },
  {
    id: "job-2",
    refCode: "B-000321",
    slug: p("sales-manager-top-brands-aleppo", "مدير-مبيعات-توب-براندز-حلب"),
    title: p("Sales Manager", "مدير مبيعات"),
    city: p("Aleppo", "حلب"),
    company: "top-brands",
    department: "sales",
    summary: p("Build Top Brands’ presence with retailers in northern Syria.", "بناء حضور توب براندز لدى تجار التجزئة في شمال سوريا."),
    descriptionHtml: jobBody(
      "Top Brands is hiring a Sales Manager to develop its customer base in Aleppo and northern Syria.",
      "توظّف توب براندز مدير مبيعات لتطوير قاعدة عملائها في حلب وشمال سوريا.",
    ),
    publishedAt: "2026-11-13",
  },
  {
    id: "job-3",
    refCode: "B-000322",
    slug: p("production-supervisor-b2d-aleppo", "مشرف-إنتاج-بي-تو-دي-حلب"),
    title: p("Production Supervisor", "مشرف إنتاج"),
    city: p("Aleppo", "حلب"),
    company: "b2d",
    department: "manufacturing",
    summary: p("Supervise beverage production lines at the new B2D facility.", "الإشراف على خطوط إنتاج المشروبات في منشأة بي تو دي الجديدة."),
    descriptionHtml: jobBody(
      "B2D needs a Production Supervisor to run shifts on its juice and carbonated beverage lines.",
      "تحتاج بي تو دي إلى مشرف إنتاج لإدارة الورديات على خطوط العصائر والمشروبات الغازية.",
    ),
    publishedAt: "2026-11-10",
  },
  {
    id: "job-4",
    refCode: "B-000318",
    slug: p("supply-chain-specialist-istanbul", "أخصائي-سلسلة-إمداد-إسطنبول"),
    title: p("Supply Chain Specialist", "أخصائي سلسلة إمداد"),
    city: p("Istanbul", "إسطنبول"),
    company: "b2b-turkiye",
    department: "supply-chain",
    summary: p("Coordinate import and export shipments for B2B Türkiye.", "تنسيق شحنات الاستيراد والتصدير لدى بي تو بي تركيا."),
    descriptionHtml: jobBody(
      "B2B Türkiye is looking for a Supply Chain Specialist to coordinate shipments, suppliers and customs documentation.",
      "تبحث بي تو بي تركيا عن أخصائي سلسلة إمداد لتنسيق الشحنات والموردين والوثائق الجمركية.",
    ),
    publishedAt: "2026-11-02",
  },
  {
    id: "job-5",
    refCode: "B-000315",
    slug: p("marketing-executive-damascus", "تنفيذي-تسويق-دمشق"),
    title: p("Marketing Executive", "تنفيذي تسويق"),
    city: p("Damascus", "دمشق"),
    company: "b2m",
    department: "marketing",
    summary: p("Plan and execute campaigns for Group brands and clients.", "تخطيط الحملات وتنفيذها لعلامات المجموعة وعملائها."),
    descriptionHtml: jobBody(
      "B2M is hiring a Marketing Executive to plan campaigns and coordinate creative and field execution.",
      "توظّف بي تو إم تنفيذي تسويق لتخطيط الحملات وتنسيق الأعمال الإبداعية والتنفيذ الميداني.",
    ),
    publishedAt: "2026-10-25",
  },
  {
    id: "job-6",
    refCode: "B-000312",
    slug: p("accountant-dubai", "محاسب-دبي"),
    title: p("Accountant", "محاسب"),
    city: p("Dubai", "دبي"),
    company: "b2b-uae",
    department: "finance",
    summary: p("Support the commercial office with accounting and reporting.", "دعم المكتب التجاري في المحاسبة وإعداد التقارير."),
    descriptionHtml: jobBody(
      "B2B UAE is looking for an Accountant to manage supplier accounts, reconciliations and monthly reporting.",
      "تبحث بي تو بي الإمارات عن محاسب لإدارة حسابات الموردين والتسويات والتقارير الشهرية.",
    ),
    publishedAt: "2026-10-18",
  },
];
