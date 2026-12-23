import "server-only";
import { prisma } from "@/lib/prisma";
import { localizeDestination, matchRedirect, normalizePath, splitLanguage } from "@/lib/redirect-path";

/**
 * Redirects for the proxy, which runs on every page request: they are kept in memory and re-read in the
 * background every 30 seconds. If the database is slow or down, the site carries on without them.
 */
export interface RedirectRule {
  destination: string;
  statusCode: number;
}

const TTL = 30_000;
const TIMEOUT = 1_500;
const RETRY = 5_000;

interface Store {
  rules?: Map<string, RedirectRule>;
  /** When to read them again */
  refreshAt: number;
  loading?: Promise<void>;
  /** Grows with every change made here, so rows read before it are not kept */
  version: number;
}

// On globalThis: the proxy and the Server Actions are separate bundles in one process
const holder = globalThis as unknown as { redirectStore?: Store };
const store = (holder.redirectStore ??= { refreshAt: 0, version: 0 });

function load(): Promise<void> {
  if (store.loading) return store.loading;
  const { version } = store;
  store.loading = (async () => {
    try {
      const rows = await prisma.redirect.findMany({ where: { enabled: true }, select: { source: true, destination: true, statusCode: true } });
      if (store.version !== version) return;
      store.rules = new Map(rows.map((r) => [r.source, { destination: r.destination, statusCode: r.statusCode }]));
      store.refreshAt = Date.now() + TTL;
    } catch (err) {
      console.error("[redirects] could not be read", err);
      if (store.version === version) store.refreshAt = Date.now() + RETRY;
    } finally {
      if (store.version === version) store.loading = undefined;
    }
  })();
  return store.loading;
}

export async function findRedirect(pathname: string): Promise<RedirectRule | undefined> {
  if (Date.now() >= store.refreshAt) {
    const loading = load();
    if (!store.rules) {
      let timer: ReturnType<typeof setTimeout> | undefined;
      await Promise.race([loading, new Promise((resolve) => (timer = setTimeout(resolve, TIMEOUT)))]);
      clearTimeout(timer);
      // still nothing: do not make every visitor wait for a slow database
      if (!store.rules) store.refreshAt = Math.max(store.refreshAt, Date.now() + RETRY);
    }
  }
  const path = normalizePath(pathname);
  const rule = store.rules && matchRedirect(path, store.rules);
  return rule && { ...rule, destination: localizeDestination(rule.destination, splitLanguage(path).lang) };
}

/** After a change in the dashboard: the next request reads them again (other instances within 30 seconds) */
export function forgetRedirects() {
  store.rules = undefined;
  store.refreshAt = 0;
  store.loading = undefined;
  store.version++;
}
