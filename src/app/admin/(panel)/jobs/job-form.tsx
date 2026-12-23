"use client";

import { ExternalLink } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormProvider } from "react-hook-form";
import { useActionForm } from "@/components/admin/use-action-form";
import { FormSection, LOCALE_META, RichTextField, SelectField, SlugField, TextField, type AdminLocale } from "@/components/admin/fields";
import { TranslationPreview, type PreviewSite } from "@/components/admin/google-preview";
import { DeleteButton, SaveBar } from "@/components/admin/controls";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { jobSchema, type JobInput } from "@/lib/validations/careers";
import { META_DESCRIPTION_MAX, META_TITLE_MAX } from "@/lib/meta-limits";
import { deleteJob, saveJob } from "@/server/actions/careers";

const TYPES = [
  { value: "FULL_TIME", label: "Full-time" },
  { value: "PART_TIME", label: "Part-time" },
  { value: "CONTRACTOR", label: "Contract" },
  { value: "TEMPORARY", label: "Temporary" },
  { value: "INTERN", label: "Internship" },
];

export function JobForm({
  id,
  defaultValues,
  companies,
  departments,
  site,
  publicSlugs,
}: {
  id: string | null;
  defaultValues: JobInput;
  companies: { value: string; label: string }[];
  departments: { value: string; label: string }[];
  site: PreviewSite;
  publicSlugs?: { en: string; ar: string } | null;
}) {
  const router = useRouter();
  const { form, submit, pending } = useActionForm({
    schema: jobSchema,
    defaultValues,
    action: (values) => saveJob(id, values),
    onSuccess: (data) => (id ? router.refresh() : data?.id && router.replace(`/admin/jobs/${data.id}`)),
  });
  const errors = form.formState.errors.translations;

  return (
    <FormProvider {...form}>
      <form onSubmit={submit} noValidate className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0">
          <Tabs defaultValue="en">
            <TabsList>
              {(Object.keys(LOCALE_META) as AdminLocale[]).map((locale) => (
                <TabsTrigger key={locale} value={locale} className="gap-2">
                  {LOCALE_META[locale].label}
                  {errors?.[locale] ? <span className="size-2 rounded-full bg-destructive" aria-label="has errors" /> : null}
                </TabsTrigger>
              ))}
            </TabsList>
            {(Object.keys(LOCALE_META) as AdminLocale[]).map((locale) => {
              const dir = LOCALE_META[locale].dir;
              const t = `translations.${locale}` as const;
              return (
                <TabsContent key={locale} value={locale} forceMount className="mt-4 space-y-6 data-[state=inactive]:hidden">
                  <FormSection title={`Job · ${LOCALE_META[locale].label}`}>
                    <div className="grid gap-5 md:grid-cols-2">
                      <TextField<JobInput> name={`${t}.title`} label="Title" dir={dir} />
                      <TextField<JobInput> name={`${t}.city`} label="City" dir={dir} hint="Used by the city filter. Keep the same spelling across jobs." />
                    </div>
                    <SlugField<JobInput> name={`${t}.slug`} source={`${t}.title`} dir={dir} prefix={`/${locale}/careers/…`} />
                    <TextField<JobInput> name={`${t}.summary`} label="Summary" textarea rows={2} dir={dir} maxLength={400} hint="One or two sentences shown under the title." />
                    <RichTextField<JobInput> name={`${t}.descriptionHtml`} jsonName={`${t}.descriptionJson`} altSource={`${t}.title`} label="Description" dir={dir} />
                  </FormSection>
                  <FormSection title={`SEO · ${LOCALE_META[locale].label}`} description="Leave empty to use the title and summary.">
                    <TextField<JobInput> name={`${t}.seoTitle`} label="Meta title" dir={dir} maxLength={META_TITLE_MAX} strict />
                    <TextField<JobInput> name={`${t}.seoDescription`} label="Meta description" textarea rows={2} dir={dir} maxLength={META_DESCRIPTION_MAX} strict />
                    <TranslationPreview locale={locale} site={site} basePath="/careers" summaryField="summary" titleLabel="the job title" summaryLabel="the summary" />
                  </FormSection>
                </TabsContent>
              );
            })}
          </Tabs>
        </div>

        <aside className="space-y-6">
          <FormSection title="Publishing">
            <TextField<JobInput> name="refCode" label="Reference" dir="ltr" />
            <SelectField<JobInput>
              name="status"
              label="Status"
              options={[
                { value: "DRAFT", label: "Draft (hidden)" },
                { value: "PUBLISHED", label: "Open (listed)" },
                { value: "CLOSED", label: "Closed (page kept, no applications)" },
              ]}
            />
            <TextField<JobInput> name="publishedAt" type="date" label="Publish date" hint="Empty = today when you publish." />
            <TextField<JobInput> name="closesAt" type="date" label="Closing date (optional)" hint="After this date the apply form is hidden." />
            {publicSlugs ? (
              <div className="flex flex-col gap-2">
                {(["en", "ar"] as const).map((l) => (
                  <Button key={l} asChild variant="outline" size="sm" className="justify-start">
                    <a href={`/${l}/careers/${encodeURIComponent(publicSlugs[l])}`} target="_blank" rel="noreferrer">
                      <ExternalLink /> View {LOCALE_META[l].label} page
                    </a>
                  </Button>
                ))}
              </div>
            ) : null}
          </FormSection>
          <FormSection title="Details">
            <SelectField<JobInput> name="companyId" label="Company" placeholder="(Brinji Holding)" options={companies} />
            <SelectField<JobInput> name="departmentId" label="Department" placeholder="(none)" options={departments} />
            <SelectField<JobInput> name="employmentType" label="Employment type" options={TYPES} />
          </FormSection>
        </aside>

        <div className="lg:col-span-2">
          <SaveBar pending={pending} dirty={form.formState.isDirty}>
            {id ? (
              <DeleteButton
                action={() => deleteJob(id)}
                title="Delete this job?"
                description="Applications already received are kept in the Applications inbox."
              />
            ) : null}
          </SaveBar>
        </div>
      </form>
    </FormProvider>
  );
}
