import type { FaqItem } from "@/lib/faq";
import type { Locale } from "@/i18n/routing";
import type { Author, Job, Office, Post, SiteSettings } from "@/lib/data";
import { localeUrl } from "@/lib/seo";
import { ROUTES } from "@/lib/site";

/** schema.org data, always built from what is saved in the dashboard. Rendered by <JsonLd>. */
export type JsonLdNode = Record<string, unknown>;

const COUNTRY_CODES = { syria: "SY", turkiye: "TR", uae: "AE" } as const;

const absolute = (src: string, siteUrl: string) => new URL(src, `${siteUrl}/`).toString();
const orgId = (s: SiteSettings) => `${s.siteUrl}/#organization`;
const websiteId = (s: SiteSettings) => `${s.siteUrl}/#website`;

export function organizationSchema(s: SiteSettings, locale: Locale, name: string): JsonLdNode {
  const sameAs = Object.values(s.socials).filter(Boolean);
  return {
    "@type": "Organization",
    "@id": orgId(s),
    name,
    url: `${s.siteUrl}/${locale}`,
    logo: { "@type": "ImageObject", url: absolute(s.logo.src, s.siteUrl), width: s.logo.width, height: s.logo.height },
    foundingDate: "1998",
    telephone: s.phone,
    ...(s.email ? { email: s.email } : {}),
    ...(sameAs.length ? { sameAs } : {}),
    areaServed: Object.values(COUNTRY_CODES),
  };
}

export function websiteSchema(s: SiteSettings, locale: Locale, name: string): JsonLdNode {
  return { "@type": "WebSite", "@id": websiteId(s), name, url: `${s.siteUrl}/${locale}`, inLanguage: locale, publisher: { "@id": orgId(s) } };
}

/** Home → … → current page. Paths are without the language. */
export function breadcrumbSchema(s: SiteSettings, locale: Locale, items: { name: string; path: string }[]): JsonLdNode {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({ "@type": "ListItem", position: i + 1, name: item.name, item: localeUrl(locale, item.path, s.siteUrl) })),
  };
}

export function webPageSchema(
  s: SiteSettings,
  locale: Locale,
  page: { type: "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage"; path: string; name: string; description: string },
): JsonLdNode {
  const url = localeUrl(locale, page.path, s.siteUrl);
  return {
    "@type": page.type,
    "@id": url,
    url,
    name: page.name,
    description: page.description,
    inLanguage: locale,
    isPartOf: { "@id": websiteId(s) },
    about: { "@id": orgId(s) },
  };
}

/** The group's offices, on the Contact page */
export function officesSchema(s: SiteSettings, offices: Office[]): JsonLdNode {
  return {
    "@type": "Organization",
    "@id": orgId(s),
    location: offices.map((o) => ({
      "@type": "Place",
      name: o.name,
      telephone: o.phone,
      address: { "@type": "PostalAddress", streetAddress: o.address, addressCountry: COUNTRY_CODES[o.country] },
    })),
  };
}

const person = (s: SiteSettings, locale: Locale, a: { name: string; slug?: string; photo: { src: string } | null }): JsonLdNode => ({
  "@type": "Person",
  name: a.name,
  ...(a.slug ? { url: localeUrl(locale, `${ROUTES.authors}/${a.slug}`, s.siteUrl) } : {}),
  ...(a.photo ? { image: absolute(a.photo.src, s.siteUrl) } : {}),
});

export function articleSchema(s: SiteSettings, locale: Locale, post: Post): JsonLdNode {
  return {
    "@type": "NewsArticle",
    headline: post.title,
    description: post.seoDescription,
    datePublished: post.publishedAt,
    // an article dated in the future (or edited before its date) must not look modified before it was published
    dateModified: post.updatedAt > post.publishedAt ? post.updatedAt : post.publishedAt,
    inLanguage: locale,
    image: [absolute(post.ogImage.src, s.siteUrl)],
    mainEntityOfPage: localeUrl(locale, `${ROUTES.news}/${post.slugs[locale]}`, s.siteUrl),
    author: post.author ? person(s, locale, post.author) : { "@id": orgId(s) },
    publisher: { "@id": orgId(s) },
  };
}

export function faqSchema(locale: Locale, items: FaqItem[]): JsonLdNode {
  return {
    "@type": "FAQPage",
    inLanguage: locale,
    mainEntity: items.map((i) => ({ "@type": "Question", name: i.question, acceptedAnswer: { "@type": "Answer", text: i.answer } })),
  };
}

export function profileSchema(s: SiteSettings, locale: Locale, author: Author): JsonLdNode {
  return {
    "@type": "ProfilePage",
    url: localeUrl(locale, `${ROUTES.authors}/${author.slug}`, s.siteUrl),
    inLanguage: locale,
    isPartOf: { "@id": websiteId(s) },
    mainEntity: { ...person(s, locale, author), ...(author.bio ? { description: author.bio } : {}), worksFor: { "@id": orgId(s) } },
  };
}

export function jobSchema(s: SiteSettings, locale: Locale, job: Job): JsonLdNode {
  return {
    "@type": "JobPosting",
    title: job.title,
    description: job.descriptionHtml,
    identifier: { "@type": "PropertyValue", name: job.companyName, value: job.refCode },
    datePosted: job.publishedAt,
    ...(job.closesAt ? { validThrough: job.closesAt } : {}),
    employmentType: job.employmentType,
    hiringOrganization: {
      "@type": "Organization",
      name: job.companyName,
      sameAs: `${s.siteUrl}/${locale}`,
      logo: absolute(s.logo.src, s.siteUrl),
    },
    jobLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: job.city,
        ...(job.companyCountry ? { addressCountry: COUNTRY_CODES[job.companyCountry] } : {}),
      },
    },
    url: localeUrl(locale, `${ROUTES.careers}/${job.slugs[locale]}`, s.siteUrl),
  };
}
