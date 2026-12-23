"use server";

/** Redirects (admins only). The proxy applies them: src/proxy.ts. */
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/require-admin";
import { getSiteUrl } from "@/lib/data";
import { sanitizePlain } from "@/lib/sanitize";
import { TAGS } from "@/lib/cache-tags";
import { isExternal, makesLoop, normalizePath } from "@/lib/redirect-path";
import { forgetRedirects } from "@/lib/redirects";
import { redirectSchema, type RedirectInput } from "@/lib/validations/redirects";
import { expire, invalid, prismaError, type ActionResult } from "../action-utils";

const fail = (field: string, error: string): ActionResult<never> => ({ ok: false, error, fieldErrors: { [field]: error } });

function changed() {
  forgetRedirects();
  expire(TAGS.redirects);
}

/** A full address on this site is stored as a path, so the checks below also cover it */
async function toInternal(destination: string): Promise<string> {
  if (!isExternal(destination)) return destination;
  const url = new URL(destination);
  const own = new URL(await getSiteUrl());
  const host = (u: URL) => u.host.replace(/^www\./, "");
  return host(url) === host(own) ? normalizePath(url.pathname) + url.search + url.hash : destination;
}

export async function saveRedirect(id: string | null, input: RedirectInput): Promise<ActionResult<{ id: string }>> {
  await requireUser("admin");
  const parsed = redirectSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { source, statusCode, enabled, note } = parsed.data;
  const destination = await toInternal(parsed.data.destination);

  const others = await prisma.redirect.findMany({ where: id ? { id: { not: id } } : undefined, select: { source: true, destination: true } });
  if (others.some((r) => r.source === source)) return fail("source", "This address already has a redirect. Edit that one instead.");
  // Checked against disabled ones too: turning one on later must not create a loop
  if (makesLoop(source, destination, new Map(others.map((r) => [r.source, r.destination])))) {
    return fail("destination", "This would send visitors in a circle. Choose another page.");
  }

  const data = { source, destination, statusCode: Number(statusCode), enabled, note: sanitizePlain(note) };
  try {
    const row = id ? await prisma.redirect.update({ where: { id }, data }) : await prisma.redirect.create({ data });
    changed();
    return { ok: true, data: { id: row.id }, message: id ? "Redirect saved." : "Redirect added." };
  } catch (err) {
    return prismaError(err, { source: "source" });
  }
}

export async function toggleRedirect(id: string, enabled: boolean): Promise<ActionResult> {
  await requireUser("admin");
  try {
    await prisma.redirect.update({ where: { id }, data: { enabled } });
  } catch (err) {
    return prismaError(err);
  }
  changed();
  return { ok: true, message: enabled ? "Redirect turned on." : "Redirect turned off." };
}

export async function deleteRedirect(id: string): Promise<ActionResult> {
  await requireUser("admin");
  try {
    await prisma.redirect.delete({ where: { id } });
  } catch (err) {
    return prismaError(err);
  }
  changed();
  return { ok: true, message: "Redirect deleted." };
}
