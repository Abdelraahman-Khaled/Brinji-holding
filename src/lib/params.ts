type SearchParams = Record<string, string | string[] | undefined>;

/** First value of a query param, trimmed and length-limited; undefined when empty. */
export function param(params: SearchParams, key: string, max = 100): string | undefined {
  const raw = params[key];
  const value = (Array.isArray(raw) ? raw[0] : raw)?.trim();
  return value ? value.slice(0, max) : undefined;
}

export function pageParam(params: SearchParams): number {
  const n = Number.parseInt(param(params, "page", 6) ?? "1", 10);
  return Number.isFinite(n) && n > 0 ? n : 1;
}
