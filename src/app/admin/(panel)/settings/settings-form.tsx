"use client";

import { FormProvider } from "react-hook-form";
import { useActionForm } from "@/components/admin/use-action-form";
import { FormSection, LocalizedField, MediaField, TextField } from "@/components/admin/fields";
import { SaveBar } from "@/components/admin/controls";
import type { MediaItem } from "@/components/admin/media-picker";
import { settingsSchema, type SettingsInput } from "@/lib/validations/content";
import { saveSettings } from "@/server/actions/site";

export function SettingsForm({ defaultValues, ogImage }: { defaultValues: SettingsInput; ogImage: MediaItem | null }) {
  const { form, submit, pending } = useActionForm({ schema: settingsSchema, defaultValues, action: saveSettings });
  return (
    <FormProvider {...form}>
      <form onSubmit={submit} noValidate className="space-y-6">
        <FormSection title="Contact" description="The phone icon in every hero calls this number.">
          <div className="grid gap-5 md:grid-cols-2">
            <TextField<SettingsInput> name="phone" label="Main phone" dir="ltr" />
            <TextField<SettingsInput> name="email" label="Public email (optional)" type="email" />
          </div>
        </FormSection>
        <FormSection title="Search engines & sharing" description="Defaults used when a page has no title, description or image of its own.">
          <LocalizedField base="seoTitle" field="" label="Default title" maxLength={70} />
          <LocalizedField base="seoDescription" field="" label="Default description" textarea rows={2} maxLength={170} />
          <div className="max-w-md">
            <MediaField<SettingsInput> name="ogImageId" label="Default social share image" hint="1200×630 recommended." initial={ogImage} aspect="aspect-[1200/630]" />
          </div>
        </FormSection>
        <FormSection title="Social profiles" description="Added to the Organization structured data (sameAs).">
          <div className="grid gap-5 md:grid-cols-2">
            {(["facebook", "instagram", "linkedin", "x", "youtube"] as const).map((s) => (
              <TextField<SettingsInput> key={s} name={`socials.${s}`} label={s === "x" ? "X (Twitter)" : s[0].toUpperCase() + s.slice(1)} placeholder="https://" />
            ))}
          </div>
        </FormSection>
        <SaveBar pending={pending} dirty={form.formState.isDirty} />
      </form>
    </FormProvider>
  );
}
