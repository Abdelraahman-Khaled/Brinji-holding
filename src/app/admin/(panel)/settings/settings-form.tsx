"use client";

import Link from "next/link";
import { FormProvider } from "react-hook-form";
import { useActionForm } from "@/components/admin/use-action-form";
import { FormSection, TextField } from "@/components/admin/fields";
import { SaveBar } from "@/components/admin/controls";
import { settingsSchema, type SettingsInput } from "@/lib/validations/content";
import { saveSettings } from "@/server/actions/site";

export function SettingsForm({ defaultValues }: { defaultValues: SettingsInput }) {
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
        <p className="text-[0.8125rem] text-gray-text">
          The default title, description, share image, site address and tracking codes are on{" "}
          <Link href="/admin/seo" className="font-semibold text-primary hover:underline">SEO &amp; Tracking</Link>.
        </p>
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
