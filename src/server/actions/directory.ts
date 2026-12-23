"use server";

/**
 * Companies, partners, timeline events, offices and departments.
 * Each save upserts the language-neutral row and one translation per locale.
 */
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/require-admin";
import { sanitizePlain } from "@/lib/sanitize";
import { TAGS } from "@/lib/cache-tags";
import {
  companySchema,
  departmentSchema,
  officeSchema,
  partnerSchema,
  timelineSchema,
  type CompanyInput,
  type DepartmentInput,
  type OfficeInput,
  type PartnerInput,
  type TimelineInput,
} from "@/lib/validations/content";
import { nextOrder, setOrder } from "../reorder";
import { expire, invalid, LOCALES, nullable, prismaError, type ActionResult } from "../action-utils";

type Saved = ActionResult<{ id: string }>;

/* ---------------------------------------------------------------- Companies */
export async function saveCompany(id: string | null, input: CompanyInput): Promise<Saved> {
  await requireUser("content");
  const parsed = companySchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { translations, ...d } = parsed.data;
  const base = {
    slug: d.slug,
    name: sanitizePlain(d.name),
    country: d.country,
    filterLabel: sanitizePlain(d.filterLabel),
    website: d.website || null,
    logoId: nullable(d.logoId),
  };
  try {
    const row = await prisma.$transaction(async (tx) => {
      const c = id ? await tx.company.update({ where: { id }, data: base }) : await tx.company.create({ data: { ...base, order: await nextOrder("company") } });
      for (const locale of LOCALES) {
        const t = translations[locale];
        const fields = {
          activity: sanitizePlain(t.activity),
          location: sanitizePlain(t.location),
          headline: sanitizePlain(t.headline),
          description: sanitizePlain(t.description),
        };
        await tx.companyTranslation.upsert({
          where: { companyId_locale: { companyId: c.id, locale } },
          update: fields,
          create: { ...fields, companyId: c.id, locale },
        });
      }
      return c;
    });
    expire(TAGS.companies);
    return { ok: true, data: { id: row.id }, message: "Company saved." };
  } catch (err) {
    return prismaError(err, { slug: "slug" });
  }
}

export async function deleteCompany(id: string): Promise<ActionResult> {
  await requireUser("content");
  try {
    await prisma.company.delete({ where: { id } });
  } catch (err) {
    return prismaError(err);
  }
  expire(TAGS.companies, TAGS.partners, TAGS.posts);
  redirect("/admin/companies");
}

/* ----------------------------------------------------------------- Partners */
export async function savePartner(id: string | null, input: PartnerInput): Promise<Saved> {
  await requireUser("content");
  const parsed = partnerSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { translations, companyIds, ...d } = parsed.data;
  const base = {
    slug: d.slug,
    name: sanitizePlain(d.name),
    website: d.website,
    countries: d.countries,
    logoId: nullable(d.logoId),
    companies: { set: companyIds.map((cid) => ({ id: cid })) },
  };
  try {
    const row = await prisma.$transaction(async (tx) => {
      const p = id
        ? await tx.partner.update({ where: { id }, data: base })
        : await tx.partner.create({
            data: { ...base, companies: { connect: companyIds.map((cid) => ({ id: cid })) }, order: await nextOrder("partner") },
          });
      for (const locale of LOCALES) {
        const description = sanitizePlain(translations[locale].description);
        await tx.partnerTranslation.upsert({
          where: { partnerId_locale: { partnerId: p.id, locale } },
          update: { description },
          create: { description, partnerId: p.id, locale },
        });
      }
      return p;
    });
    expire(TAGS.partners);
    return { ok: true, data: { id: row.id }, message: "Partner saved." };
  } catch (err) {
    return prismaError(err, { slug: "slug" });
  }
}

export async function deletePartner(id: string): Promise<ActionResult> {
  await requireUser("content");
  try {
    await prisma.partner.delete({ where: { id } });
  } catch (err) {
    return prismaError(err);
  }
  expire(TAGS.partners);
  redirect("/admin/partners");
}

/* ----------------------------------------------------------------- Timeline */
export async function saveTimelineEvent(id: string | null, input: TimelineInput): Promise<Saved> {
  await requireUser("content");
  const parsed = timelineSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { translations, ...base } = parsed.data;
  try {
    const row = await prisma.$transaction(async (tx) => {
      const e = id
        ? await tx.timelineEvent.update({ where: { id }, data: base })
        : await tx.timelineEvent.create({ data: { ...base, order: await nextOrder("timelineEvent") } });
      for (const locale of LOCALES) {
        const fields = { title: sanitizePlain(translations[locale].title), description: sanitizePlain(translations[locale].description) };
        await tx.timelineEventTranslation.upsert({
          where: { eventId_locale: { eventId: e.id, locale } },
          update: fields,
          create: { ...fields, eventId: e.id, locale },
        });
      }
      return e;
    });
    expire(TAGS.timeline);
    return { ok: true, data: { id: row.id }, message: "Milestone saved." };
  } catch (err) {
    return prismaError(err);
  }
}

export async function deleteTimelineEvent(id: string): Promise<ActionResult> {
  await requireUser("content");
  try {
    await prisma.timelineEvent.delete({ where: { id } });
  } catch (err) {
    return prismaError(err);
  }
  expire(TAGS.timeline);
  redirect("/admin/timeline");
}

/* ------------------------------------------------------------------ Offices */
export async function saveOffice(id: string | null, input: OfficeInput): Promise<Saved> {
  await requireUser("content");
  const parsed = officeSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { translations, ...d } = parsed.data;
  const base = { country: d.country, phone: d.phone, mapQuery: sanitizePlain(d.mapQuery) };
  try {
    const row = await prisma.$transaction(async (tx) => {
      const o = id ? await tx.office.update({ where: { id }, data: base }) : await tx.office.create({ data: { ...base, order: await nextOrder("office") } });
      for (const locale of LOCALES) {
        const fields = { name: sanitizePlain(translations[locale].name), address: sanitizePlain(translations[locale].address) };
        await tx.officeTranslation.upsert({
          where: { officeId_locale: { officeId: o.id, locale } },
          update: fields,
          create: { ...fields, officeId: o.id, locale },
        });
      }
      return o;
    });
    expire(TAGS.offices);
    return { ok: true, data: { id: row.id }, message: "Office saved." };
  } catch (err) {
    return prismaError(err);
  }
}

export async function deleteOffice(id: string): Promise<ActionResult> {
  await requireUser("content");
  try {
    await prisma.office.delete({ where: { id } });
  } catch (err) {
    return prismaError(err);
  }
  expire(TAGS.offices);
  redirect("/admin/offices");
}

/* -------------------------------------------------------------- Departments */
export async function saveDepartment(id: string | null, input: DepartmentInput): Promise<Saved> {
  await requireUser("content");
  const parsed = departmentSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { translations, slug } = parsed.data;
  try {
    const row = await prisma.$transaction(async (tx) => {
      const d = id
        ? await tx.department.update({ where: { id }, data: { slug } })
        : await tx.department.create({ data: { slug, order: await nextOrder("department") } });
      for (const locale of LOCALES) {
        const name = sanitizePlain(translations[locale].name);
        await tx.departmentTranslation.upsert({
          where: { departmentId_locale: { departmentId: d.id, locale } },
          update: { name },
          create: { name, departmentId: d.id, locale },
        });
      }
      return d;
    });
    expire(TAGS.departments);
    return { ok: true, data: { id: row.id }, message: "Department saved." };
  } catch (err) {
    return prismaError(err, { slug: "slug" });
  }
}

export async function deleteDepartment(id: string): Promise<ActionResult> {
  await requireUser("content");
  try {
    await prisma.department.delete({ where: { id } });
  } catch (err) {
    return prismaError(err);
  }
  expire(TAGS.departments);
  redirect("/admin/departments");
}

/* ----------------------------------------------------------------- Ordering */
const ORDER_TAGS = {
  company: TAGS.companies,
  partner: TAGS.partners,
  timelineEvent: TAGS.timeline,
  office: TAGS.offices,
  department: TAGS.departments,
} as const;

/** Drag-and-drop: the full list of ids in their new order */
export async function reorderItems(model: keyof typeof ORDER_TAGS, ids: string[]): Promise<ActionResult> {
  await requireUser("content");
  if (!(model in ORDER_TAGS) || !Array.isArray(ids) || ids.some((id) => typeof id !== "string")) return { ok: false, error: "Invalid request." };
  const ok = await setOrder(model, ids);
  if (!ok) return { ok: false, error: "The list changed in the meantime. Reload the page and try again." };
  expire(ORDER_TAGS[model]);
  return { ok: true, message: "Order saved." };
}
