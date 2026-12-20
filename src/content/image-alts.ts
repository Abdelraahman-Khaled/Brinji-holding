import type { ImageName } from "./images.generated";

/**
 * Alt text for the design images (public/images), written for people and search: what the image
 * shows, with the brand, activity and place where they matter, no keyword lists, ≤ ~125 characters.
 * The seed registers these images in the media library with this text; after that it is edited in
 * the dashboard (the seed never overwrites it).
 */
export const IMAGE_ALTS: Partial<Record<ImageName, { en: string; ar: string }>> = {
  // Group companies
  "companies/sawab": { en: "SAWAB logo – food manufacturer in Adra Industrial City, Syria", ar: "شعار صواب – شركة تصنيع أغذية في مدينة عدرا الصناعية، سوريا" },
  "companies/b2b": { en: "B2B logo – FMCG distribution in Syria, Türkiye and the UAE", ar: "شعار B2B – توزيع السلع الاستهلاكية في سوريا وتركيا والإمارات" },
  "companies/top-brands": { en: "Top Brands logo – FMCG distributor in Syria", ar: "شعار Top Brands – موزّع سلع استهلاكية في سوريا" },
  "companies/b2d": { en: "B2D logo – beverage manufacturer in Aleppo, Syria", ar: "شعار B2D – شركة تصنيع مشروبات في حلب، سوريا" },
  "companies/b2m": { en: "B2M logo – marketing and business intelligence company", ar: "شعار B2M – شركة تسويق وذكاء أعمال" },
  "companies/b2b-pharma": { en: "B2B Pharma logo – healthcare distribution in Syria", ar: "شعار B2B Pharma – توزيع المنتجات الصحية في سوريا" },

  // Partner brands
  "partners/mondelez": { en: "Mondelēz International logo – Brinji Holding partner brand", ar: "شعار موندليز إنترناشونال – علامة شريكة لبرنجي القابضة" },
  "partners/heinz": { en: "Heinz logo – Brinji Holding partner brand", ar: "شعار هاينز – علامة شريكة لبرنجي القابضة" },
  "partners/arla": { en: "Arla logo – Brinji Holding partner brand", ar: "شعار آرلا – علامة شريكة لبرنجي القابضة" },
  "partners/barilla": { en: "Barilla logo – Brinji Holding partner brand", ar: "شعار باريلا – علامة شريكة لبرنجي القابضة" },
  "partners/savola": { en: "Savola logo – Brinji Holding partner brand", ar: "شعار صافولا – علامة شريكة لبرنجي القابضة" },
  "partners/pinar": { en: "Pınar logo – Brinji Holding partner brand", ar: "شعار بينار – علامة شريكة لبرنجي القابضة" },
  "partners/ulker": { en: "Ülker logo – Brinji Holding partner brand", ar: "شعار أولكر – علامة شريكة لبرنجي القابضة" },
  "partners/clipper": { en: "Clipper logo – Brinji Holding partner brand", ar: "شعار كليبر – علامة شريكة لبرنجي القابضة" },

  // Photos
  "news/b2b-food-expo": {
    en: "B2B Syria stand at a food exhibition, showcasing partner brands such as Lurpak, Cadbury and Trident",
    ar: "جناح B2B سوريا في معرض للأغذية يعرض علامات شريكة مثل لورباك وكادبوري وترايدنت",
  },
  "gallery/warehouse-interior": {
    en: "Inside a B2B distribution warehouse: pallet racking for FMCG stock along a marked aisle",
    ar: "داخل أحد مستودعات التوزيع لدى B2B: رفوف تخزين للسلع الاستهلاكية على جانبي ممر منظّم",
  },
  "gallery/warehouse-aerial": { en: "Aerial view of the B2B distribution warehouses and loading yard", ar: "منظر جوي لمستودعات التوزيع لدى B2B وساحة التحميل" },
  "gallery/warehouse-sunset": { en: "B2B and Top Brands distribution warehouse at sunset", ar: "مستودع التوزيع لدى B2B وTop Brands عند الغروب" },
  "hero/holding": { en: "Aerial view of a Brinji Holding logistics site with a B2B warehouse and delivery trucks", ar: "منظر جوي لموقع لوجستي تابع لبرنجي القابضة يضم مستودع B2B وشاحنات توزيع" },
  "sections/holding-warehouse": { en: "B2B warehouse and loading yard with delivery trucks and solar panels at dusk", ar: "مستودع B2B وساحة التحميل مع شاحنات التوزيع والألواح الشمسية عند المساء" },

  // Page heroes and bands
  "hero/cubes": { en: "Dark-green cube pattern from the Brinji Holding brand identity", ar: "نمط المكعبات الأخضر الداكن من الهوية البصرية لبرنجي القابضة" },
  "hero/partners": { en: "Hand presenting rising growth lines, a symbol of partnership and shared growth", ar: "يد تقدّم خطوط نمو صاعدة، رمزاً للشراكة والنمو المشترك" },
  "hero/careers": { en: "Professionals climbing steps to the top, a symbol of career growth at Brinji Holding", ar: "مهنيون يصعدون درجات نحو القمة، رمزاً للتطور المهني في برنجي القابضة" },
  "hero/news": { en: "Sphere of news screens, representing Brinji Holding news and media", ar: "كرة من شاشات الأخبار تمثّل أخبار برنجي القابضة وإعلامها" },
  "hero/contact": { en: "Person using a smartphone at a laptop to get in touch with Brinji Holding", ar: "شخص يستخدم هاتفه أمام حاسوب محمول للتواصل مع برنجي القابضة" },
  "sections/businesses-night": { en: "Person standing between tall buildings at night, facing a bright opening", ar: "شخص يقف بين مبانٍ شاهقة ليلاً متجهاً نحو فتحة مضيئة" },
  "sections/businesses-sunrise": { en: "Person watching the sunrise between tall buildings, looking ahead", ar: "شخص يشاهد شروق الشمس بين مبانٍ شاهقة متطلعاً إلى المستقبل" },
};
