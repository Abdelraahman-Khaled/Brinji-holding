"use server";

/** Dashboard accounts (admins only) and a writer's own public profile. */
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/require-admin";
import { sanitizePlain } from "@/lib/sanitize";
import { TAGS } from "@/lib/cache-tags";
import { normalizePath, splitLanguage } from "@/lib/redirect-path";
import { forgetRedirects } from "@/lib/redirects";
import { ROUTES } from "@/lib/site";
import type { Prisma } from "@/generated/prisma/client";
import { slugify } from "@/lib/validations/common";
import { authorProfileSchema, userSchema, type AuthorProfileInput, type UserInput } from "@/lib/validations/users";
import { expire, invalid, LOCALES, nullable, prismaError, type ActionResult } from "../action-utils";

type AuthorText = Record<(typeof LOCALES)[number], { name: string; bio: string }>;

const translationRows = (userId: string, translations: AuthorText) =>
  LOCALES.map((locale) => ({
    userId,
    locale,
    name: sanitizePlain(translations[locale].name),
    bio: sanitizePlain(translations[locale].bio),
  }));

const fail = (error: string, field?: string): ActionResult<never> => ({ ok: false, error, ...(field ? { fieldErrors: { [field]: error } } : {}) });

const authorPath = (slug: string) => normalizePath(`${ROUTES.authors}/${slug}`);

/**
 * Address of a writer's public page, from their name: "sam-ali", then "sam-ali-2" for a namesake.
 * `current` is kept as long as it still fits the name.
 */
async function authorSlug(name: string, current: string | null): Promise<string> {
  const base = slugify(name, { ascii: true }) || slugify(name) || "writer";
  if (current === base || (current?.startsWith(`${base}-`) && /^\d+$/.test(current.slice(base.length + 1)))) return current;
  const [users, redirects] = await Promise.all([
    prisma.user.findMany({ where: { slug: { startsWith: base } }, select: { slug: true } }),
    prisma.redirect.findMany({ where: { source: { contains: authorPath(base) } }, select: { source: true, destination: true } }),
  ]);
  const taken = new Set(users.map((u) => u.slug));
  // Another writer's former address still leads to them; this writer's own may be taken back
  for (const r of redirects) {
    if (!current || splitLanguage(r.destination).rest !== authorPath(current)) taken.add(splitLanguage(r.source).rest.slice(ROUTES.authors.length + 1));
  }
  let slug = base;
  for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
  return slug;
}

/** After a writer is renamed: the former address redirects to the new one, in both languages */
async function moveAuthorPage(tx: Prisma.TransactionClient, from: string | null, to: string | null) {
  if (!from || !to || from === to) return;
  const [source, destination] = [authorPath(from), authorPath(to)];
  await tx.redirect.deleteMany({ where: { source: { in: [destination, `/en${destination}`, `/ar${destination}`] } } });
  // Earlier addresses go straight to the new one
  for (const lang of ["", "/en", "/ar"]) {
    await tx.redirect.updateMany({ where: { destination: lang + source }, data: { destination: lang + destination } });
  }
  await tx.redirect.upsert({
    where: { source },
    update: {},
    create: { source, destination, statusCode: 301, note: "Added automatically: the writer was renamed" },
  });
}

function authorChanged(moved: boolean) {
  if (moved) forgetRedirects();
  expire(TAGS.authors, ...(moved ? [TAGS.redirects] : []));
}

export async function saveUser(id: string | null, input: UserInput): Promise<ActionResult<{ id: string; label: string }>> {
  const admin = await requireUser("admin");
  const parsed = userSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { translations, password, ...d } = parsed.data;

  if (!id && !password) return fail("Set a password for the new account.", "password");
  // An admin cannot lock themselves out, so there is always at least one active admin
  if (id === admin.id && (d.role !== "ADMIN" || !d.active)) return fail("You cannot remove your own admin access.", "role");

  const data = {
    name: sanitizePlain(d.name),
    email: d.email,
    role: d.role,
    active: d.active,
    photoId: nullable(d.photoId),
    ...(password ? { passwordHash: await bcrypt.hash(password, 12) } : {}),
  };
  const isWriter = d.role === "WRITER";
  const current = id ? await prisma.user.findUnique({ where: { id }, select: { slug: true } }) : null;
  const former = current?.slug ?? null;
  const slug = isWriter ? await authorSlug(translations.en.name, former) : former;
  try {
    const user = await prisma.$transaction(async (tx) => {
      // The public author details are only written for writers. A writer moved to another role keeps
      // theirs, so the articles they already signed still show an author.
      const row = id
        ? await tx.user.update({ where: { id }, data: { ...data, slug } })
        : await tx.user.create({ data: { ...data, passwordHash: data.passwordHash!, slug } });
      await moveAuthorPage(tx, former, slug);
      if (isWriter) {
        for (const t of translationRows(row.id, translations)) {
          await tx.userTranslation.upsert({ where: { userId_locale: { userId: t.userId, locale: t.locale } }, update: t, create: t });
        }
      }
      return row;
    });
    authorChanged(former !== slug);
    return { ok: true, data: { id: user.id, label: isWriter ? sanitizePlain(translations.en.name) : user.name }, message: id ? "Account saved." : "Account created." };
  } catch (err) {
    return prismaError(err, { email: "email" });
  }
}

export async function deleteUser(id: string): Promise<ActionResult> {
  const admin = await requireUser("admin");
  if (id === admin.id) return fail("You cannot delete your own account.");
  const posts = await prisma.post.count({ where: { authorId: id } });
  if (posts) return fail(`This writer has ${posts} article${posts === 1 ? "" : "s"}. Deactivate the account instead, or give the articles to another writer first.`);
  try {
    await prisma.user.delete({ where: { id } });
  } catch (err) {
    return prismaError(err);
  }
  expire(TAGS.authors);
  return { ok: true, message: "Account deleted." };
}

/** Photo, name and bio shown on the writer's public page */
export async function saveAuthorProfile(input: AuthorProfileInput): Promise<ActionResult> {
  const user = await requireUser();
  if (user.role !== "WRITER") return fail("Only writers have a public profile.");
  const parsed = authorProfileSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const former = (await prisma.user.findUnique({ where: { id: user.id }, select: { slug: true } }))?.slug ?? null;
  const slug = await authorSlug(parsed.data.translations.en.name, former);
  try {
    await prisma.$transaction(async (tx) => {
      await tx.user.update({ where: { id: user.id }, data: { photoId: nullable(parsed.data.photoId), slug } });
      await moveAuthorPage(tx, former, slug);
      for (const t of translationRows(user.id, parsed.data.translations)) {
        await tx.userTranslation.upsert({ where: { userId_locale: { userId: t.userId, locale: t.locale } }, update: t, create: t });
      }
    });
  } catch (err) {
    return prismaError(err);
  }
  authorChanged(former !== slug);
  return { ok: true, message: "Public profile saved." };
}
