import type { Metadata } from "next";
import { requireAdmin } from "@/lib/require-admin";
import { PageHeader } from "@/components/admin/page-header";
import { CompanyForm } from "../company-form";

export const metadata: Metadata = { title: "New company" };

const t = { activity: "", location: "", headline: "", description: "" };

export default async function NewCompanyPage() {
  await requireAdmin();
  return (
    <>
      <PageHeader title="New company" back={{ href: "/admin/companies", label: "Companies" }} />
      <CompanyForm
        id={null}
        logo={null}
        defaultValues={{ slug: "", name: "", country: "syria", filterLabel: "", website: "", logoId: "", translations: { en: { ...t }, ar: { ...t } } }}
      />
    </>
  );
}
