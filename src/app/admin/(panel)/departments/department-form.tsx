"use client";

import { useRouter } from "next/navigation";
import { FormProvider } from "react-hook-form";
import { useActionForm } from "@/components/admin/use-action-form";
import { FormSection, LocalizedField, SlugField } from "@/components/admin/fields";
import { DeleteButton, SaveBar } from "@/components/admin/controls";
import { departmentSchema, type DepartmentInput } from "@/lib/validations/content";
import { deleteDepartment, saveDepartment } from "@/server/actions/directory";

export function DepartmentForm({ id, defaultValues }: { id: string | null; defaultValues: DepartmentInput }) {
  const router = useRouter();
  const { form, submit, pending } = useActionForm({
    schema: departmentSchema,
    defaultValues,
    action: (values) => saveDepartment(id, values),
    onSuccess: (data) => (id ? router.refresh() : data?.id && router.replace(`/admin/departments/${data.id}`)),
  });
  return (
    <FormProvider {...form}>
      <form onSubmit={submit} noValidate className="space-y-6">
        <FormSection title="Department" description="Listed under “Overview of our departments” and in the Careers filter.">
          <LocalizedField field="name" label="Name" />
          <SlugField<DepartmentInput> name="slug" source="translations.en.name" ascii label="Slug (used in the Careers filter URL)" />
        </FormSection>
        <SaveBar pending={pending} dirty={form.formState.isDirty}>
          {id ? <DeleteButton action={() => deleteDepartment(id)} title="Delete this department?" /> : null}
        </SaveBar>
      </form>
    </FormProvider>
  );
}
