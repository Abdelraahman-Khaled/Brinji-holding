"use client";

import { useRouter } from "next/navigation";
import { FormProvider } from "react-hook-form";
import { useActionForm } from "@/components/admin/use-action-form";
import { FormSection, LocalizedField, SelectField, TextField } from "@/components/admin/fields";
import { DeleteButton, SaveBar } from "@/components/admin/controls";
import { officeSchema, type OfficeInput } from "@/lib/validations/content";
import { deleteOffice, saveOffice } from "@/server/actions/directory";

const COUNTRY_OPTIONS = [
  { value: "syria", label: "Syria" },
  { value: "turkiye", label: "Türkiye" },
  { value: "uae", label: "UAE" },
];

export function OfficeForm({ id, defaultValues }: { id: string | null; defaultValues: OfficeInput }) {
  const router = useRouter();
  const { form, submit, pending } = useActionForm({
    schema: officeSchema,
    defaultValues,
    action: (values) => saveOffice(id, values),
    onSuccess: (data) => (id ? router.refresh() : data?.id && router.replace(`/admin/offices/${data.id}`)),
  });
  return (
    <FormProvider {...form}>
      <form onSubmit={submit} noValidate className="space-y-6">
        <FormSection title="Office">
          <div className="grid gap-5 md:grid-cols-2">
            <SelectField<OfficeInput> name="country" label="Country" options={COUNTRY_OPTIONS} />
            <TextField<OfficeInput> name="phone" label="Phone" dir="ltr" placeholder="+963 …" />
            <TextField<OfficeInput>
              name="mapQuery"
              label="Map search text"
              className="md:col-span-2"
              hint="What Google Maps should search for, e.g. “The One Tower, Barsha Heights, Dubai”."
            />
          </div>
          <LocalizedField field="name" label="Heading" hint="Shown above the map (e.g. SYRIA)." />
          <LocalizedField field="address" label="Address" textarea rows={2} />
        </FormSection>
        <SaveBar pending={pending} dirty={form.formState.isDirty}>
          {id ? <DeleteButton action={() => deleteOffice(id)} title="Delete this office?" /> : null}
        </SaveBar>
      </form>
    </FormProvider>
  );
}
