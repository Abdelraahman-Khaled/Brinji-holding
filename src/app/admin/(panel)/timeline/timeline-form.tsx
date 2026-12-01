"use client";

import { useRouter } from "next/navigation";
import { FormProvider } from "react-hook-form";
import { useActionForm } from "@/components/admin/use-action-form";
import { FormSection, LocalizedField, SwitchField, TextField } from "@/components/admin/fields";
import { DeleteButton, SaveBar } from "@/components/admin/controls";
import { timelineSchema, type TimelineInput } from "@/lib/validations/content";
import { deleteTimelineEvent, saveTimelineEvent } from "@/server/actions/directory";

export function TimelineForm({ id, defaultValues }: { id: string | null; defaultValues: TimelineInput }) {
  const router = useRouter();
  const { form, submit, pending } = useActionForm({
    schema: timelineSchema,
    defaultValues,
    action: (values) => saveTimelineEvent(id, values),
    onSuccess: (data) => (id ? router.refresh() : data?.id && router.replace(`/admin/timeline/${data.id}`)),
  });
  return (
    <FormProvider {...form}>
      <form onSubmit={submit} noValidate className="space-y-6">
        <FormSection title="Milestone">
          <div className="grid gap-5 md:grid-cols-[10rem_1fr] md:items-end">
            <TextField<TimelineInput> name="year" type="number" label="Year" />
            <SwitchField<TimelineInput> name="inHero" label="Show in the hero" hint="Up to 5 milestones appear as tiles at the top of Home and Our Businesses." />
          </div>
          <LocalizedField field="title" label="Title" />
          <LocalizedField field="description" label="Description" textarea rows={3} hint="Shown on The Holding timeline." />
        </FormSection>
        <SaveBar pending={pending} dirty={form.formState.isDirty}>
          {id ? <DeleteButton action={() => deleteTimelineEvent(id)} title="Delete this milestone?" /> : null}
        </SaveBar>
      </form>
    </FormProvider>
  );
}
