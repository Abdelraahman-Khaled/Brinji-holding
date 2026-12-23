/**
 * Seed: first admin account + the sample bilingual content from the mockups.
 * Idempotent: safe to run again (upserts by slug/path; collections without a natural key
 * are only seeded when empty). Run with `npm run db:seed`.
 */
import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { companies, departments, jobs, offices, partners, posts, timeline } from "../src/content/data";
import { images, type ImageName } from "../src/content/images.generated";
import { IMAGE_ALTS } from "../src/content/image-alts";
import { IMAGE_BLOCKS } from "../src/content/blocks";

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
const LOCALES = ["en", "ar"] as const;

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    console.warn("⚠  ADMIN_EMAIL / ADMIN_PASSWORD not set, skipping admin user");
    return;
  }
  if (password.length < 10) throw new Error("ADMIN_PASSWORD must be at least 10 characters");
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    // Set ADMIN_RESET_PASSWORD=true for one run to reset a forgotten password
    if (process.env.ADMIN_RESET_PASSWORD === "true") {
      await prisma.user.update({ where: { email }, data: { passwordHash: await bcrypt.hash(password, 12) } });
      console.log(`✓ admin ${email} password reset from ADMIN_PASSWORD`);
    } else {
      console.log(`✓ admin ${email} already exists (password unchanged)`);
    }
    return;
  }
  await prisma.user.create({
    data: { email, name: process.env.ADMIN_NAME || "Site Admin", role: "ADMIN", passwordHash: await bcrypt.hash(password, 12) },
  });
  console.log(`✓ admin ${email} created`);
}

/** Registers a static optimized image (public/images) in the media library, with its alt text (IMAGE_ALTS) */
async function media(name: ImageName, altEn = IMAGE_ALTS[name]?.en ?? "", altAr = IMAGE_ALTS[name]?.ar ?? "") {
  const img = images[name];
  const file = path.join(process.cwd(), "public", img.src);
  const sizeBytes = fs.existsSync(file) ? fs.statSync(file).size : 0;
  const row = await prisma.media.upsert({
    where: { path: img.src },
    update: {},
    create: { path: img.src, width: img.width, height: img.height, sizeBytes, mime: "image/webp", altEn, altAr },
  });
  return row.id;
}

async function seedCompanies() {
  for (const c of companies) {
    const logoId = await media(c.logo);
    const company = await prisma.company.upsert({
      where: { slug: c.slug },
      update: {},
      create: { slug: c.slug, name: c.name, country: c.country, filterLabel: c.filterLabel, website: c.website, order: c.order, logoId },
    });
    for (const locale of LOCALES) {
      await prisma.companyTranslation.upsert({
        where: { companyId_locale: { companyId: company.id, locale } },
        update: {},
        create: {
          companyId: company.id,
          locale,
          activity: c.activity[locale],
          location: c.location[locale],
          headline: c.headline[locale],
          description: c.description[locale],
        },
      });
    }
  }
  console.log(`✓ ${companies.length} companies`);
}

async function seedPartners() {
  for (const p of partners) {
    const logoId = await media(p.logo);
    const partner = await prisma.partner.upsert({
      where: { slug: p.slug },
      update: {},
      create: {
        slug: p.slug,
        name: p.name,
        website: p.website,
        countries: p.countries,
        order: p.order,
        logoId,
        companies: { connect: p.companies.map((slug) => ({ slug })) },
      },
    });
    for (const locale of LOCALES) {
      await prisma.partnerTranslation.upsert({
        where: { partnerId_locale: { partnerId: partner.id, locale } },
        update: {},
        create: { partnerId: partner.id, locale, description: p.description[locale] },
      });
    }
  }
  console.log(`✓ ${partners.length} partners`);
}

async function seedTimeline() {
  if ((await prisma.timelineEvent.count()) > 0) return console.log("✓ timeline already seeded");
  for (const e of timeline) {
    await prisma.timelineEvent.create({
      data: {
        year: e.year,
        inHero: e.inHero,
        order: e.order,
        translations: { create: LOCALES.map((locale) => ({ locale, title: e.title[locale], description: e.description[locale] })) },
      },
    });
  }
  console.log(`✓ ${timeline.length} timeline events`);
}

async function seedOffices() {
  if ((await prisma.office.count()) > 0) return console.log("✓ offices already seeded");
  for (const o of offices) {
    await prisma.office.create({
      data: {
        country: o.country,
        phone: o.phone,
        mapQuery: o.mapQuery,
        order: o.order,
        translations: { create: LOCALES.map((locale) => ({ locale, name: o.name[locale], address: o.address[locale] })) },
      },
    });
  }
  console.log(`✓ ${offices.length} offices`);
}

async function seedDepartments() {
  for (const d of departments) {
    const dept = await prisma.department.upsert({
      where: { slug: d.slug },
      update: {},
      create: { slug: d.slug, order: d.order },
    });
    for (const locale of LOCALES) {
      await prisma.departmentTranslation.upsert({
        where: { departmentId_locale: { departmentId: dept.id, locale } },
        update: {},
        create: { departmentId: dept.id, locale, name: d.name[locale] },
      });
    }
  }
  console.log(`✓ ${departments.length} departments`);
}

async function seedPosts() {
  if ((await prisma.post.count()) > 0) return console.log("✓ posts already seeded");
  for (const p of posts) {
    const coverId = await media(p.cover);
    const company = p.company ? await prisma.company.findUnique({ where: { slug: p.company } }) : null;
    await prisma.post.create({
      data: {
        status: "PUBLISHED",
        publishedAt: new Date(p.publishedAt),
        country: p.country,
        companyId: company?.id,
        coverId,
        translations: {
          create: LOCALES.map((locale) => ({
            locale,
            slug: p.slug[locale],
            title: p.title[locale],
            excerpt: p.excerpt[locale],
            contentHtml: p.contentHtml[locale],
          })),
        },
      },
    });
  }
  console.log(`✓ ${posts.length} posts`);
}

async function seedJobs() {
  if ((await prisma.job.count()) > 0) return console.log("✓ jobs already seeded");
  for (const j of jobs) {
    const [company, department] = await Promise.all([
      prisma.company.findUnique({ where: { slug: j.company } }),
      prisma.department.findUnique({ where: { slug: j.department } }),
    ]);
    await prisma.job.create({
      data: {
        refCode: j.refCode,
        status: "PUBLISHED",
        publishedAt: new Date(j.publishedAt),
        companyId: company?.id,
        departmentId: department?.id,
        translations: {
          create: LOCALES.map((locale) => ({
            locale,
            slug: j.slug[locale],
            title: j.title[locale],
            city: j.city[locale],
            summary: j.summary[locale],
            descriptionHtml: j.descriptionHtml[locale],
          })),
        },
      },
    });
  }
  console.log(`✓ ${jobs.length} jobs`);
}

/** The design images shown by Site content, so their alt text can be edited in the media library */
async function seedDesignImages() {
  for (const name of new Set(IMAGE_BLOCKS.map((b) => b.defaultImage as ImageName))) await media(name);
  console.log("✓ design images in the media library");
}

async function main() {
  await seedAdmin();
  await seedDesignImages();
  await seedCompanies();
  await seedPartners();
  await seedTimeline();
  await seedOffices();
  await seedDepartments();
  await seedPosts();
  await seedJobs();
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
