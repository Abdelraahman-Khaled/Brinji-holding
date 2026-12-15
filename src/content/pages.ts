/**
 * Editable page copy. Each leaf is a bilingual value; in phase (b) these become
 * ContentBlock rows (key = dotted path, e.g. "home.intro.titleLine1") editable from the
 * dashboard, and these values become the defaults/fallbacks.
 */
import type { Localized } from "./types";

const l = (en: string, ar: string): Localized => ({ en, ar });

export const pageCopy = {
  home: {
    intro: {
      titleLine1: l("A holding", "شركة قابضة"),
      titleLine2: l("company with", "برؤية"),
      titleLine3: l("a long-term", "طويلة"),
      titleAccent: l("vision", "الأمد"),
      body: l(
        "Founded in 1998, <strong>BRINJI Holding</strong> is a family-owned holding company bringing together specialised businesses in food and beverage manufacturing, FMCG distribution and trade, marketing, and healthcare distribution. With a presence in Syria, Türkiye and the UAE, we connect complementary capabilities and build relationships with an international outlook.",
        "تأسست <strong>برنجي القابضة</strong> عام 1998، وهي شركة عائلية قابضة تجمع شركات متخصصة في تصنيع الأغذية والمشروبات، وتوزيع السلع الاستهلاكية والتجارة، والتسويق، وتوزيع المنتجات الصحية. ومن خلال حضورنا في سوريا وتركيا والإمارات، نربط القدرات المتكاملة ونبني علاقات بمنظور دولي.",
      ),
      statFounded: l("1998", "1998"),
      statCompanies: l("8", "8"),
      statCountries: l("3", "3"),
    },
    values: {
      title: l("Our values", "قيمنا"),
      body: l(
        "Integrity guides our decisions and relationships. Excellence shapes our approach to products and services. Innovation responds to changing needs. Collaboration connects our people and partners. Responsibility keeps our long-term impact in view as our businesses develop.",
        "النزاهة توجّه قراراتنا وعلاقاتنا، والتميّز يصوغ نهجنا في المنتجات والخدمات، والابتكار يستجيب للاحتياجات المتغيرة، والتعاون يجمع موظفينا وشركاءنا، والمسؤولية تُبقي أثرنا طويل الأمد نصب أعيننا.",
      ),
      visionTitle: l("Vision", "الرؤية"),
      visionBody: l(
        "To develop a holding company recognised for the quality of its businesses, responsible growth and the long-term value it creates for people and partners.",
        "أن نطوّر شركة قابضة يُعرف عنها جودة شركاتها ونموّها المسؤول والقيمة طويلة الأمد التي تقدّمها لموظفيها وشركائها ومجتمعاتها.",
      ),
      missionTitle: l("Mission", "الرسالة"),
      missionBody: l(
        "To develop complementary businesses, connect their capabilities and build lasting relationships, while delivering quality products and services through our specialised companies.",
        "أن نطوّر شركات متكاملة ونربط قدراتها ونبني علاقات دائمة، مع تقديم منتجات وخدمات عالية الجودة للأسواق التي نخدمها.",
      ),
    },
    businessesTitle: l("Our Businesses", "أعمالنا"),
    businessesBody: l(
      "The Holding brings together four complementary areas of activity. Each has its own companies, expertise and market role, supported by relationships across the Group.",
      "تجمع الشركة القابضة أربعة مجالات عمل متكاملة، لكلٍّ منها شركاته وخبراته ودوره في السوق، مدعوماً بالعلاقات القائمة داخل المجموعة.",
    ),
    /** Inline company index under "Our Businesses" (XD copy): {company-slug} shows that company's logo, line breaks are kept */
    businessesIndex: l(
      "Adra Industrial City, Syria Food Manufacturing {sawab}, TÜRKIYE FMCG distribution and trade coordination {b2b-turkiye},  SYRIA FMCG distribution {b2b-syria}, DUBAI, UAE Commercial office and supplier relationships {b2b-uae}, SYRIA FMCG distribution for value-conscious segments {top-brands}, SYRIA Healthcare distribution Marketing and business intelligence {b2b-pharma} ,\nALEPPO, SYRIA Beverage manufacturing {b2d}, Marketing and business intelligence {b2m}.",
      "مدينة عدرا الصناعية، سوريا تصنيع الأغذية {sawab}، تركيا توزيع السلع الاستهلاكية وتنسيق التجارة {b2b-turkiye}، سوريا توزيع السلع الاستهلاكية {b2b-syria}، دبي، الإمارات مكتب تجاري وعلاقات مع الموردين {b2b-uae}، سوريا توزيع السلع الاستهلاكية للشرائح الباحثة عن القيمة {top-brands}، سوريا توزيع المنتجات الصحية والتسويق ومعلومات الأعمال {b2b-pharma}،\nحلب، سوريا تصنيع المشروبات {b2d}، التسويق ومعلومات الأعمال {b2m}.",
    ),
    companiesTitle: l("Companies", "الشركات"),
    newsTitle: l("Latest News", "آخر الأخبار"),
  },
  holding: {
    heroTitle: l("The Holding", "الشركة القابضة"),
    intro: {
      titleLine1: l("A holding", "شركة قابضة"),
      titleLine2: l("company with", "برؤية"),
      titleLine3: l("a long-term", "طويلة"),
      titleAccent: l("vision", "الأمد"),
      body: l(
        "Founded in 1998, <strong>BRINJI Holding</strong> is a family-owned holding company bringing together specialised businesses in food and beverage manufacturing, FMCG distribution and trade, marketing, and healthcare distribution. With a presence in Syria, Türkiye and the UAE, we connect complementary capabilities and build relationships with an international outlook.",
        "تأسست <strong>برنجي القابضة</strong> عام 1998، وهي شركة عائلية قابضة تجمع شركات متخصصة في تصنيع الأغذية والمشروبات، وتوزيع السلع الاستهلاكية والتجارة، والتسويق، وتوزيع المنتجات الصحية. ومن خلال حضورنا في سوريا وتركيا والإمارات، نربط القدرات المتكاملة ونبني علاقات بمنظور دولي.",
      ),
      statFounded: l("1998", "1998"),
      statCompanies: l("8", "8"),
      statCountries: l("3", "3"),
    },
    values: {
      title: l("Our values", "قيمنا"),
      body: l(
        "Integrity guides our decisions and relationships. Excellence shapes our approach to products and services. Innovation responds to changing needs. Collaboration connects our people and partners. Responsibility keeps our long-term impact in view as our businesses develop.",
        "النزاهة توجّه قراراتنا وعلاقاتنا، والتميّز يصوغ نهجنا في المنتجات والخدمات، والابتكار يستجيب للاحتياجات المتغيرة، والتعاون يجمع موظفينا وشركاءنا، والمسؤولية تُبقي أثرنا طويل الأمد نصب أعيننا.",
      ),
      visionTitle: l("Vision", "الرؤية"),
      visionBody: l(
        "To develop a holding company recognised for the quality of its businesses, responsible growth and the long-term value it creates for people and partners.",
        "أن نطوّر شركة قابضة يُعرف عنها جودة شركاتها ونموّها المسؤول والقيمة طويلة الأمد التي تقدّمها لموظفيها وشركائها ومجتمعاتها.",
      ),
      missionTitle: l("Mission", "الرسالة"),
      missionBody: l(
        "To develop complementary businesses, connect their capabilities and build lasting relationships, while delivering quality products and services through our specialised companies.",
        "أن نطوّر شركات متكاملة ونربط قدراتها ونبني علاقات دائمة، مع تقديم منتجات وخدمات عالية الجودة للأسواق التي نخدمها.",
      ),
    },
    structure: l(
      "<strong>The Holding and its companies</strong> BRINJI Holding brings specialised companies together within a shared group structure. Each company focuses on its own activities and market responsibilities, while complementary capabilities connect manufacturing, trade, distribution and marketing across the Group.",
      "<strong>الشركة القابضة وشركاتها.</strong> تجمع برنجي القابضة شركات متخصصة ضمن هيكل موحّد للمجموعة. تركّز كل شركة على أنشطتها ومسؤولياتها في السوق، بينما تربط القدرات المتكاملة بين التصنيع والتجارة والتوزيع والتسويق في أنحاء المجموعة.",
    ),
  },
  businesses: {
    heroTitle: l("Our Businesses", "أعمالنا"),
    intro: l(
      "Eight specialised companies form the current BRINJI Holding group. Explore each business to understand its activities, location and role within the Holding.",
      "تتكوّن مجموعة برنجي القابضة حالياً من ثماني شركات متخصصة. استكشف كل شركة لتتعرّف على أنشطتها وموقعها ودورها ضمن المجموعة.",
    ),
  },
  partners: {
    heroTitle: l("Stronger Together, Growing Together.", "أقوى معاً، ننمو معاً."),
    heroBody: l(
      "We believe great achievements are built on strong partnerships. Together with our trusted business partners, we create lasting value, foster innovation, and drive mutual success.",
      "نؤمن بأن الإنجازات الكبيرة تُبنى على شراكات قوية. ومع شركائنا الموثوقين نصنع قيمة دائمة ونعزّز الابتكار ونحقّق النجاح المشترك.",
    ),
    intro: l(
      "We welcome conversations with international brands, manufacturers, suppliers and business partners whose capabilities complement the Group. Tell us about your organisation, the markets you are considering and the opportunity you would like to explore.",
      "نرحّب بالحوار مع العلامات التجارية العالمية والمصنّعين والموردين وشركاء الأعمال الذين تتكامل قدراتهم مع المجموعة. حدّثنا عن مؤسستك والأسواق التي تستهدفها والفرصة التي تودّ مناقشتها.",
    ),
  },
  news: {
    heroTitle: l("News & Media", "الأخبار والإعلام"),
    intro: l(
      "Discover our latest stories and explore our publications, executive speeches, and news archives.",
      "اكتشف أحدث قصصنا واستعرض منشوراتنا وكلمات قياداتنا وأرشيف أخبارنا.",
    ),
  },
  careers: {
    heroTitle: l("Careers", "الوظائف"),
    title: l("Make It With Us at Brinji Holding", "اصنع مستقبلك معنا في برنجي القابضة"),
    body: l(
      "At Brinji Holding Company, our people are the heart of everything we do. Across our group of companies, we offer a welcoming, supportive workplace where your ideas are valued and your career can grow in new directions. Join a team that works together, learns together, and succeeds together.",
      "في برنجي القابضة، موظفونا هم جوهر كل ما نقوم به. نوفّر عبر شركات المجموعة بيئة عمل مرحّبة وداعمة تُقدَّر فيها أفكارك وتنمو فيها مسيرتك المهنية في اتجاهات جديدة. انضم إلى فريق يعمل معاً ويتعلّم معاً ويبني للمدى الطويل.",
    ),
  },
  contact: {
    heroTitle: l("Contact", "تواصل معنا"),
  },
  search: {
    heroTitle: l("Search", "بحث"),
  },
  footer: {
    tagline: l("Let’s Build Long-term Value Together", "لنبنِ معاً قيمة طويلة الأمد"),
    presence: l("Syria | Türkiye | UAE", "سوريا | تركيا | الإمارات"),
  },
} as const;

export const legalPages = {
  cookies: {
    title: l("Cookie notice", "إشعار ملفات تعريف الارتباط"),
    body: l(
      "<p>This website uses only the cookies needed for it to work, such as remembering your language preference. We do not use advertising cookies.</p><h2>Managing cookies</h2><p>You can delete or block cookies in your browser settings. Some parts of the site may not work correctly without them.</p>",
      "<p>يستخدم هذا الموقع ملفات تعريف الارتباط الضرورية لعمله فقط، مثل تذكّر اللغة التي تفضّلها، ولا نستخدم ملفات تعريف الارتباط الإعلانية.</p><h2>إدارة ملفات تعريف الارتباط</h2><p>يمكنك حذف ملفات تعريف الارتباط أو حظرها من إعدادات المتصفح، وقد لا تعمل بعض أجزاء الموقع بشكل صحيح بدونها.</p>",
    ),
  },
  privacy: {
    title: l("Privacy Policy", "سياسة الخصوصية"),
    body: l(
      "<p>BRINJI Holding respects your privacy. This policy explains what information we collect through this website and how we use it.</p><h2>Information you send us</h2><p>When you use the contact or application forms we receive the details you provide, such as your name, email, phone number and message, and use them only to respond to your request.</p><h2>Retention</h2><p>We keep this information only as long as needed for the purpose it was provided, or as required by law.</p><h2>Contact</h2><p>For any privacy question, please use the contact form on this website.</p>",
      "<p>تحترم برنجي القابضة خصوصيتك. توضّح هذه السياسة المعلومات التي نجمعها عبر هذا الموقع وكيفية استخدامها.</p><h2>المعلومات التي ترسلها إلينا</h2><p>عند استخدامك نموذج التواصل أو التقديم نتلقى البيانات التي تقدّمها، مثل الاسم والبريد الإلكتروني ورقم الهاتف والرسالة، ونستخدمها فقط للرد على طلبك.</p><h2>مدة الاحتفاظ</h2><p>نحتفظ بهذه المعلومات للمدة اللازمة للغرض الذي قُدّمت من أجله فقط، أو وفق ما يقتضيه القانون.</p><h2>التواصل</h2><p>لأي استفسار يتعلق بالخصوصية، يرجى استخدام نموذج التواصل في هذا الموقع.</p>",
    ),
  },
  terms: {
    title: l("Terms of Service", "شروط الخدمة"),
    body: l(
      "<p>By using this website you agree to these terms. The content is provided for general information about BRINJI Holding and its companies.</p><h2>Intellectual property</h2><p>Logos, text and images on this site belong to BRINJI Holding or its partners and may not be reused without permission.</p><h2>Changes</h2><p>We may update these terms from time to time. The latest version is always available on this page.</p>",
      "<p>باستخدامك هذا الموقع فإنك توافق على هذه الشروط. يُقدَّم المحتوى لأغراض التعريف العام ببرنجي القابضة وشركاتها.</p><h2>الملكية الفكرية</h2><p>الشعارات والنصوص والصور في هذا الموقع مملوكة لبرنجي القابضة أو لشركائها، ولا يجوز إعادة استخدامها دون إذن.</p><h2>التعديلات</h2><p>قد نحدّث هذه الشروط من وقت لآخر، وتتوفر أحدث نسخة منها دائماً في هذه الصفحة.</p>",
    ),
  },
} as const;

export type LegalPageKey = keyof typeof legalPages;
