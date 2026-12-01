/**
 * Placeholder shown while a page streams in (each route's loading.tsx). Pages read the database at
 * request time; a boundary per route segment keeps direct visits and navigations between pages instant.
 * It has the hero's colour and height, so nothing jumps when the content arrives.
 */
export function PageLoading() {
  return <div aria-hidden className="min-h-[34rem] bg-teal-dark lg:h-[clamp(30rem,calc(100svh-var(--u)*143),66vw)] lg:min-h-0" />;
}
