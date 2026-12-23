/**
 * Publish dates of articles. A date is a calendar day, stored as midnight UTC like everywhere on the site;
 * the day changes at midnight in the company's time zone.
 */
const SITE_DAY = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Damascus", year: "numeric", month: "2-digit", day: "2-digit" });

/** Today for the site, yyyy-mm-dd */
export const siteToday = () => SITE_DAY.format(new Date());

export const dayOf = (date: Date) => date.toISOString().slice(0, 10);

/** The moment to store for a day: today keeps the time, so the latest article is listed first */
export function publishMoment(day: string): Date {
  const now = new Date();
  return dayOf(now) === day ? now : new Date(day);
}

/** Midnight after today: later dates are not on the site yet */
export function firstWaitingDay(): Date {
  const date = new Date(siteToday());
  date.setUTCDate(date.getUTCDate() + 1);
  return date;
}

/** Articles visitors can see: published, and their day has come */
export const onSite = (before = firstWaitingDay()) => ({
  status: "PUBLISHED" as const,
  OR: [{ publishedAt: null }, { publishedAt: { lt: before } }],
});

/** Articles that publish themselves on a later day */
export const scheduled = (from = firstWaitingDay()) => ({ status: "PUBLISHED" as const, publishedAt: { gte: from } });

export type PostState = "PUBLISHED" | "SCHEDULED" | "DRAFT";

export const POST_STATE_BADGE = {
  PUBLISHED: { label: "Published", variant: "default" },
  SCHEDULED: { label: "Scheduled", variant: "outline" },
  DRAFT: { label: "Draft", variant: "secondary" },
} as const;

export function postState(post: { status: "DRAFT" | "PUBLISHED"; publishedAt: Date | null }): PostState {
  return post.status === "PUBLISHED" && post.publishedAt && post.publishedAt >= firstWaitingDay() ? "SCHEDULED" : post.status;
}
