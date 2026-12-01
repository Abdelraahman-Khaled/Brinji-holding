"use client";

import { useRouter } from "next/navigation";
import { FormProvider } from "react-hook-form";
import { useActionForm } from "@/components/admin/use-action-form";
import { FormSection, LocalizedField, MediaField, SelectField, SlugField, TextField } from "@/components/admin/fields";
import { DeleteButton, SaveBar } from "@/components/admin/controls";
import type { MediaItem } from "@/components/admin/media-picker";
import { companySchema, type CompanyInput } from "@/lib/validations/content";
import { deleteCompany, saveCompany } from "@/server/actions/directory";

const COUNTRY_OPTIONS = [
  { value: "syria", label: "Syria" },
  { value: "turkiye", label: "Türkiye" },
  { value: "uae", label: "UAE" },
];

export function CompanyForm({ id, defaultValues, logo }: { id: string | null; defaultValues: CompanyInput; logo: MediaItem | null }) {
  const router = useRouter();
  const { form, submit, pending } = useActionForm({
    schema: companySchema,
    defaultValues,
    action: (values) => saveCompany(id, values),
    onSuccess: (data) => (id ? router.refresh() : data?.id && router.replace(`/admin/companies/${data.id}`)),
  });

  return (
    <FormProvider {...form}>
      <form onSubmit={submit} noValidate className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-[1fr_18rem]">
          <FormSection title="Company">
            <div className="grid gap-5 md:grid-cols-2">
              <TextField<CompanyInput> name="name" label="Brand name" hint="Same in both languages (e.g. SAWAB, B2B Syria)." />
              <SlugField<CompanyInput> name="slug" source="name" ascii prefix="/en/our-businesses/…" />
              <SelectField<CompanyInput> name="country" label="Country" options={COUNTRY_OPTIONS} />
              <TextField<CompanyInput> name="filterLabel" label="Filter label" hint="Companies with the same label are grouped in the filters (e.g. B2B)." />
              <TextField<CompanyInput> name="website" label="Website" placeholder="https://" className="md:col-span-2" />
            </div>
          </FormSection>
          <FormSection title="Logo">
            <MediaField<CompanyInput> name="logoId" label="Logo" hint="Transparent PNG/WebP recommended." initial={logo} aspect="aspect-[4/3]" />
          </FormSection>
        </div>
        <FormSection title="Texts" description="Shown on Our Businesses, the company page and the home page.">
          <LocalizedField field="activity" label="Activity (short)" hint="e.g. FMCG distribution" />
          <LocalizedField field="location" label="Location" hint="e.g. Aleppo, Syria" />
          <LocalizedField field="headline" label="Card headline" />
          <LocalizedField field="description" label="Description" textarea rows={5} />
        </FormSection>
        <SaveBar pending={pending} dirty={form.formState.isDirty}>
          {id ? (
            <DeleteButton
              action={() => deleteCompany(id)}
              title="Delete this company?"
              description="Posts linked to it will keep existing but lose the company link."
            />
          ) : null}
        </SaveBar>
      </form>
    </FormProvider>
  );
}
