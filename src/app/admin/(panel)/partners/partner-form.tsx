"use client";

import { useRouter } from "next/navigation";
import { FormProvider } from "react-hook-form";
import { useActionForm } from "@/components/admin/use-action-form";
import { CheckboxGroupField, FormSection, LocalizedField, MediaField, SlugField, TextField } from "@/components/admin/fields";
import { DeleteButton, SaveBar } from "@/components/admin/controls";
import type { MediaItem } from "@/components/admin/media-picker";
import { partnerSchema, type PartnerInput } from "@/lib/validations/content";
import { deletePartner, savePartner } from "@/server/actions/directory";

const COUNTRY_OPTIONS = [
  { value: "syria", label: "Syria" },
  { value: "turkiye", label: "Türkiye" },
  { value: "uae", label: "UAE" },
];

export function PartnerForm({
  id,
  defaultValues,
  logo,
  companies,
}: {
  id: string | null;
  defaultValues: PartnerInput;
  logo: MediaItem | null;
  companies: { value: string; label: string }[];
}) {
  const router = useRouter();
  const { form, submit, pending } = useActionForm({
    schema: partnerSchema,
    defaultValues,
    action: (values) => savePartner(id, values),
    onSuccess: (data) => (id ? router.refresh() : data?.id && router.replace(`/admin/partners/${data.id}`)),
  });

  return (
    <FormProvider {...form}>
      <form onSubmit={submit} noValidate className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-[1fr_18rem]">
          <FormSection title="Partner">
            <div className="grid gap-5 md:grid-cols-2">
              <TextField<PartnerInput> name="name" label="Name" />
              <SlugField<PartnerInput> name="slug" source="name" ascii />
              <TextField<PartnerInput> name="website" label="Website" placeholder="https://" className="md:col-span-2" />
            </div>
            <CheckboxGroupField<PartnerInput> name="countries" label="Countries" options={COUNTRY_OPTIONS} hint="Used by the country filter on the Partners page." />
            <CheckboxGroupField<PartnerInput> name="companyIds" label="Works with" options={companies} hint="Used by the company filter." />
          </FormSection>
          <FormSection title="Logo">
            <MediaField<PartnerInput> name="logoId" label="Logo" initial={logo} aspect="aspect-[4/3]" />
          </FormSection>
        </div>
        <FormSection title="Description">
          <LocalizedField field="description" label="Description" textarea rows={4} />
        </FormSection>
        <SaveBar pending={pending} dirty={form.formState.isDirty}>
          {id ? <DeleteButton action={() => deletePartner(id)} title="Delete this partner?" /> : null}
        </SaveBar>
      </form>
    </FormProvider>
  );
}
