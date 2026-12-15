import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { PageHeader } from "@/components/admin/page-header";
import { SETTINGS_KEY, type SettingsRecord } from "@/lib/data";
import { SettingsForm } from "./settings-form";

export const metadata: Metadata = { title: "Settings" };

const DEFAULTS = {
  phone: "+963 980 001 828",
  email: "",
  socials: { facebook: "", instagram: "", linkedin: "", x: "", youtube: "" },
};

export default async function SettingsPage() {
  await requireAdmin();
  const row = await prisma.siteSetting.findUnique({ where: { key: SETTINGS_KEY } });
  const saved = (row?.value ?? {}) as Partial<SettingsRecord> & { socials?: Record<string, string> };
  const values = {
    phone: saved.phone ?? DEFAULTS.phone,
    email: saved.email ?? DEFAULTS.email,
    socials: { ...DEFAULTS.socials, ...(saved.socials ?? {}) },
  };

  return (
    <>
      <PageHeader title="Settings" description="Site-wide contact details and social profiles." />
      <SettingsForm defaultValues={values} />
    </>
  );
}
