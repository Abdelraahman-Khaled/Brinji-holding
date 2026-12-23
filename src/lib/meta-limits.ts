/** Search result limits, enforced in the dashboard forms and again on the server. */
export const META_TITLE_MAX = 60;
export const META_DESCRIPTION_MAX = 160;

/** Shortens at a word boundary, ending with "…", so the result is at most `max` characters. */
export function clipText(text: string, max: number) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");
  return `${(space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,،.;:؛-]+$/, "")}…`;
}
