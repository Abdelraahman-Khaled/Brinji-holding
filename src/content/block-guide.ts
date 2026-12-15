/**
 * Plain-language guide for Dashboard → Site content: which page each block belongs to,
 * the section it sits in (top to bottom, as on the page) and what it is called.
 * Storage keys stay in blocks.ts; this file only describes them for editors.
 */

export interface GuideField {
  label: string;
  help?: string;
}

export interface GuideSection {
  id: string;
  title: string;
  description?: string;
  /** Text and image block keys, in the order they are shown */
  keys: string[];
  /** Render the keys as one combined heading with a live preview */
  headingPreview?: boolean;
}

export interface GuidePage {
  /** Admin tab id (also the blocks' `group`) */
  id: string;
  title: string;
  description: string;
  /** Path on the site (without the language), for "Open page" */
  path: string;
  sections: GuideSection[];
}

/** Intro + values sections, used by both the Home page and The Holding (each with its own text) */
/** The intro block (heading, paragraph, key figures), shared layout on Home and The Holding */
function introSections(page: "home" | "holding"): GuideSection[] {
  const k = (s: string) => `${page}.${s}`;
  return [
    {
      id: "intro-heading",
      title: "Intro heading",
      description: "The big heading is split over four lines; the last word is highlighted in colour.",
      keys: [k("intro.titleLine1"), k("intro.titleLine2"), k("intro.titleLine3"), k("intro.titleAccent")],
      headingPreview: true,
    },
    { id: "intro-text", title: "Intro paragraph", keys: [k("intro.body")] },
    {
      id: "figures",
      title: "Key figures",
      description: "The three big numbers next to the intro.",
      keys: [k("intro.statFounded"), k("intro.statCompanies"), k("intro.statCountries")],
    },
  ];
}

/** The values band (values, vision and mission) */
function valuesSections(page: "home" | "holding"): GuideSection[] {
  const k = (s: string) => `${page}.${s}`;
  return [
    { id: "values", title: "Our values", keys: [k("values.title"), k("values.body")] },
    {
      id: "vision-mission",
      title: "Vision & mission",
      keys: [k("values.visionTitle"), k("values.visionBody"), k("values.missionTitle"), k("values.missionBody")],
    },
  ];
}

export const CONTENT_PAGES: GuidePage[] = [
  {
    id: "home",
    title: "Home page",
    description: "The first page visitors see.",
    path: "",
    sections: [
      { id: "hero", title: "Top banner", description: "The large image at the very top of the page.", keys: ["home.heroImage"] },
      ...introSections("home"),
      ...valuesSections("home"),
      {
        id: "businesses",
        title: "“Our Businesses” band",
        description: "The dark band with the sunrise image and the list of company logos.",
        keys: ["home.businessesTitle", "home.businessesBody", "home.businessesIndex", "home.businessesImage", "home.businessesSunriseImage"],
      },
      {
        id: "companies",
        title: "Companies carousel",
        description: "The rotating list of company logos. Choose which companies it shows, their order and its speed.",
        keys: ["home.companiesTitle"],
      },
      { id: "news", title: "Latest news", description: "Only shown when at least one news post is published.", keys: ["home.newsTitle"] },
    ],
  },
  {
    id: "holding",
    title: "The Holding",
    description: "About the group: history, values and structure.",
    path: "/the-holding",
    sections: [
      { id: "hero", title: "Top banner", keys: ["holding.heroTitle", "holding.heroImage"] },
      ...introSections("holding"),
      // Same order as on the page: the structure text and warehouse photo sit between the intro and the values band
      { id: "structure", title: "Group structure", keys: ["holding.structure", "holding.warehouseImage"] },
      ...valuesSections("holding"),
      {
        id: "gallery",
        title: "Photo gallery",
        description: "The three photos shown together on the page.",
        keys: ["holding.gallery1", "holding.gallery2", "holding.gallery3"],
      },
    ],
  },
  {
    id: "businesses",
    title: "Our Businesses",
    description: "The list of the group's companies.",
    path: "/our-businesses",
    sections: [
      { id: "hero", title: "Top banner", keys: ["businesses.heroTitle", "businesses.heroImage"] },
      { id: "intro", title: "Intro", description: "The companies themselves are edited under Directory → Companies.", keys: ["businesses.intro"] },
    ],
  },
  {
    id: "partners",
    title: "Partners",
    description: "International brands the group works with.",
    path: "/partners",
    sections: [
      { id: "hero", title: "Top banner", keys: ["partners.heroTitle", "partners.heroBody", "partners.heroImage"] },
      { id: "intro", title: "Intro", description: "The partners themselves are edited under Directory → Partners.", keys: ["partners.intro"] },
    ],
  },
  {
    id: "news",
    title: "News & Media",
    description: "The news list page.",
    path: "/news",
    sections: [
      { id: "hero", title: "Top banner", keys: ["news.heroTitle", "news.heroImage"] },
      { id: "intro", title: "Intro", description: "The posts themselves are edited under Content → News & Media.", keys: ["news.intro"] },
    ],
  },
  {
    id: "careers",
    title: "Careers",
    description: "Job search and open positions.",
    path: "/careers",
    sections: [
      { id: "hero", title: "Top banner", keys: ["careers.heroTitle", "careers.heroImage"] },
      { id: "intro", title: "Intro", description: "Shown under the job search box. Jobs are edited under Careers → Jobs.", keys: ["careers.title", "careers.body"] },
    ],
  },
  {
    id: "contact",
    title: "Contact",
    description: "Offices and the contact form.",
    path: "/contact",
    sections: [
      { id: "hero", title: "Top banner", description: "Office addresses are edited under Directory → Offices.", keys: ["contact.heroTitle", "contact.heroImage"] },
    ],
  },
  {
    id: "search",
    title: "Search results",
    description: "The page that lists search results.",
    path: "/search",
    sections: [{ id: "hero", title: "Top banner", keys: ["search.heroTitle", "search.heroImage"] }],
  },
  {
    id: "legal",
    title: "Legal pages",
    description: "Privacy policy, terms and cookie notice (linked in the footer).",
    path: "/legal/privacy",
    sections: [
      { id: "privacy", title: "Privacy Policy", description: "Page: /legal/privacy", keys: ["legal.privacy.heroImage", "legal.privacy.title", "legal.privacy.body"] },
      { id: "terms", title: "Terms of Service", description: "Page: /legal/terms", keys: ["legal.terms.heroImage", "legal.terms.title", "legal.terms.body"] },
      { id: "cookies", title: "Cookie notice", description: "Page: /legal/cookies", keys: ["legal.cookies.heroImage", "legal.cookies.title", "legal.cookies.body"] },
    ],
  },
  {
    id: "footer",
    title: "Footer",
    description: "The dark area at the bottom of every page.",
    path: "",
    sections: [{ id: "footer", title: "Footer text", keys: ["footer.tagline", "footer.presence"] }],
  },
];

const aboutLabels = (page: string): Record<string, GuideField> => ({
  [`${page}.intro.titleLine1`]: { label: "Line 1" },
  [`${page}.intro.titleLine2`]: { label: "Line 2" },
  [`${page}.intro.titleLine3`]: { label: "Line 3" },
  [`${page}.intro.titleAccent`]: { label: "Highlighted word", help: "Shown in colour at the end of the heading." },
  [`${page}.intro.body`]: { label: "Paragraph", help: "Use bold for the company name." },
  [`${page}.intro.statFounded`]: { label: "Year founded" },
  [`${page}.intro.statCompanies`]: { label: "Number of companies" },
  [`${page}.intro.statCountries`]: { label: "Number of countries" },
  [`${page}.values.title`]: { label: "Title" },
  [`${page}.values.body`]: { label: "Paragraph" },
  [`${page}.values.visionTitle`]: { label: "Vision title" },
  [`${page}.values.visionBody`]: { label: "Vision text" },
  [`${page}.values.missionTitle`]: { label: "Mission title" },
  [`${page}.values.missionBody`]: { label: "Mission text" },
});

export const FIELD_GUIDE: Record<string, GuideField> = {
  ...aboutLabels("home"),
  ...aboutLabels("holding"),

  // Home
  "home.heroImage": { label: "Banner image", help: "Wide image behind the animated cubes." },
  "home.businessesTitle": { label: "Title" },
  "home.businessesBody": { label: "Paragraph" },
  "home.businessesIndex": {
    label: "Company list",
    help: "Write a company's code in curly brackets to show its logo, e.g. {sawab}. Codes: {sawab} {b2b-syria} {b2b-turkiye} {b2b-uae} {top-brands} {b2d} {b2m} {b2b-pharma}. A new line starts a new line on the page.",
  },
  "home.businessesImage": { label: "Background image: night (first)", help: "Shown first, before the sunrise. Use the same photo framing as the sunrise image so the light change lines up." },
  "home.businessesSunriseImage": { label: "Background image: sunrise (after scrolling)", help: "Fades in over the night image as the visitor scrolls down to this band. Same framing as the night image." },
  "home.companiesTitle": { label: "Title" },
  "home.newsTitle": { label: "Title" },

  // The Holding
  "holding.heroTitle": { label: "Page title" },
  "holding.heroImage": { label: "Banner image" },
  "holding.structure": { label: "Paragraph", help: "The bold words at the start are shown as the section's heading." },
  "holding.warehouseImage": { label: "Wide image", help: "The full-width warehouse photo under the paragraph." },
  "holding.gallery1": { label: "Photo 1" },
  "holding.gallery2": { label: "Photo 2" },
  "holding.gallery3": { label: "Photo 3" },

  // Our Businesses
  "businesses.heroTitle": { label: "Page title" },
  "businesses.heroImage": { label: "Banner image" },
  "businesses.intro": { label: "Paragraph" },

  // Partners
  "partners.heroTitle": { label: "Banner title" },
  "partners.heroBody": { label: "Banner text" },
  "partners.heroImage": { label: "Banner image" },
  "partners.intro": { label: "Paragraph" },

  // News
  "news.heroTitle": { label: "Page title" },
  "news.heroImage": { label: "Banner image" },
  "news.intro": { label: "Paragraph" },

  // Careers
  "careers.heroTitle": { label: "Page title" },
  "careers.heroImage": { label: "Banner image" },
  "careers.title": { label: "Title" },
  "careers.body": { label: "Paragraph" },

  // Contact
  "contact.heroTitle": { label: "Page title" },
  "contact.heroImage": { label: "Banner image" },

  // Search
  "search.heroTitle": { label: "Page title" },
  "search.heroImage": { label: "Banner image" },

  // Legal
  "legal.privacy.heroImage": { label: "Banner image" },
  "legal.privacy.title": { label: "Title" },
  "legal.privacy.body": { label: "Text" },
  "legal.terms.heroImage": { label: "Banner image" },
  "legal.terms.title": { label: "Title" },
  "legal.terms.body": { label: "Text" },
  "legal.cookies.heroImage": { label: "Banner image" },
  "legal.cookies.title": { label: "Title" },
  "legal.cookies.body": { label: "Text" },

  // Footer
  "footer.tagline": { label: "Slogan", help: "The large sentence in the footer." },
  "footer.presence": { label: "Countries line", help: "Shown under the slogan, e.g. Syria | Türkiye | UAE." },
};
