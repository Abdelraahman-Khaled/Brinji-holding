import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { PageHeader } from "@/components/admin/page-header";
import { SETTINGS_KEY, type SettingsRecord } from "@/lib/data";
import { toMediaItem } from "@/server/admin-data";
import { SettingsForm } from "./settings-form";

export const metadata: Metadata = { title: "Settings" };

const DEFAULTS = {
  phone: "+963 980 001 828",
  email: "",
  socials: { facebook: "", instagram: "", linkedin: "", x: "", youtube: "" },
  seoTitle: { en: "Brinji Holding: a holding company with a long-term vision", ar: "برنجي القابضة: شركة قابضة برؤية طويلة الأمد" },
  seoDescription: {
    en: "Family-owned holding company founded in 1998 with businesses in food and beverage manufacturing, FMCG distribution, marketing and healthcare across Syria, Türkiye and the UAE.",
    ar: "شركة عائلية قابضة تأسست عام 1998 تضم شركات في تصنيع الأغذية والمشروبات وتوزيع السلع الاستهلاكية والتسويق والرعاية الصحية في سوريا وتركيا والإمارات.",
  },
  ogImageId: "",
};

export default async function SettingsPage() {
  await requireAdmin();
  const row = await prisma.siteSetting.findUnique({ where: { key: SETTINGS_KEY } });
  const saved = (row?.value ?? {}) as Partial<SettingsRecord> & { socials?: Record<string, string> };
  const values = {
    ...DEFAULTS,
    ...saved,
    socials: { ...DEFAULTS.socials, ...(saved.socials ?? {}) },
    seoTitle: { ...DEFAULTS.seoTitle, ...(saved.seoTitle ?? {}) },
    seoDescription: { ...DEFAULTS.seoDescription, ...(saved.seoDescription ?? {}) },
    ogImageId: saved.ogImageId ?? "",
  };
  const og = values.ogImageId
    ? await prisma.media.findUnique({ where: { id: values.ogImageId }, select: { id: true, path: true, width: true, height: true, altEn: true, altAr: true } })
    : null;

  return (
    <>
      <PageHeader title="Settings" description="Site-wide contact details and SEO defaults." />
      <SettingsForm defaultValues={values} ogImage={toMediaItem(og)} />
    </>
  );
}
