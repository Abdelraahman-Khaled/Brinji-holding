import type { Locale } from "@/i18n/routing";
import type { ImageName } from "./images.generated";

/** A value available in every site language */
export type Localized<T = string> = Record<Locale, T>;

export type CountryKey = "syria" | "turkiye" | "uae";

export interface CompanyRecord {
  slug: string;
  name: string; // brand name, identical in both languages
  logo: ImageName;
  country: CountryKey;
  /** Short filter label used in the partner/news filter bars */
  filterLabel: string;
  activity: Localized; // "FMCG distribution"
  location: Localized; // "Adra Industrial City, Syria"
  headline: Localized; // card title
  description: Localized;
  website?: string;
  order: number;
}

export interface PartnerRecord {
  slug: string;
  name: string;
  logo: ImageName;
  website: string;
  countries: CountryKey[];
  companies: string[]; // company slugs
  description: Localized;
  order: number;
}

export interface TimelineRecord {
  year: number;
  title: Localized;
  description: Localized;
  /** shown as a tile in the home/businesses hero */
  inHero: boolean;
  order: number;
}

export interface OfficeRecord {
  country: CountryKey;
  name: Localized;
  address: Localized;
  phone: string;
  mapQuery: string;
  order: number;
}

export interface DepartmentRecord {
  slug: string;
  name: Localized;
  order: number;
}

export interface PostRecord {
  id: string;
  slug: Localized;
  title: Localized;
  excerpt: Localized;
  contentHtml: Localized;
  cover: ImageName;
  publishedAt: string; // ISO date
  company?: string; // company slug
  country?: CountryKey;
  seoTitle?: Localized;
  seoDescription?: Localized;
}

export interface JobRecord {
  id: string;
  refCode: string;
  slug: Localized;
  title: Localized;
  city: Localized;
  company: string; // company slug
  department: string; // department slug
  summary: Localized;
  descriptionHtml: Localized;
  publishedAt: string;
}

/** An image ready for next/image: a static optimized asset or an uploaded Media row */
export interface SiteImage {
  src: string;
  width: number;
  height: number;
  alt?: string;
}
