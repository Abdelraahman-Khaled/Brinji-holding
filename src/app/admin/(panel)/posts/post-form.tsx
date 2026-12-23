"use client";

import { ExternalLink, UserPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FormProvider, useWatch } from "react-hook-form";
import { useActionForm } from "@/components/admin/use-action-form";
import {
  FormSection,
  LOCALE_META,
  MediaField,
  RichTextField,
  SelectField,
  SlugField,
  TextField,
  type AdminLocale,
} from "@/components/admin/fields";
import { TranslationPreview, type PreviewSite } from "@/components/admin/google-preview";
import { DeleteButton, SaveBar } from "@/components/admin/controls";
import type { MediaItem } from "@/components/admin/media-picker";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { postSchema, type PostInput } from "@/lib/validations/content";
import { formatDate } from "@/lib/format";
import { META_DESCRIPTION_MAX, META_TITLE_MAX } from "@/lib/meta-limits";
import { deletePost, savePost } from "@/server/actions/posts";
import { FaqField } from "./faq-field";
import { CreateWriterDialog } from "../users/user-form";

const COUNTRY_OPTIONS = [
  { value: "syria", label: "Syria" },
  { value: "turkiye", label: "Türkiye" },
  { value: "uae", label: "UAE" },
];

export function PostForm({
  id,
  defaultValues,
  companies,
  writers,
  site,
  cover,
  ogImage,
  publicSlugs,
  today,
}: {
  id: string | null;
  defaultValues: PostInput;
  companies: { value: string; label: string }[];
  /** Writers to choose from; null = the signed-in writer signs the article */
  writers: { value: string; label: string }[] | null;
  site: PreviewSite;
  cover: MediaItem | null;
  ogImage: MediaItem | null;
  /** slugs of the saved, published version (for "View on site") */
  publicSlugs?: { en: string; ar: string } | null;
  /** The site's current day, yyyy-mm-dd */
  today: string;
}) {
  const router = useRouter();
  const { form, submit, pending } = useActionForm({
    schema: postSchema,
    defaultValues,
    action: (values) => savePost(id, values),
    onSuccess: (data) => {
      if (!id && data?.id) router.replace(`/admin/posts/${data.id}`);
      else router.refresh();
    },
  });
  const [status, publishedAt] = useWatch({ control: form.control, name: ["status", "publishedAt"] });
  const later = !!publishedAt && publishedAt > today;
  // Choosing a later day is choosing to publish then; it can still be put back to draft
  useEffect(
    () =>
      form.subscribe({
        name: "publishedAt",
        formState: { values: true },
        callback: ({ values, type }) => {
          if (type !== "change" || values.publishedAt <= today || values.status !== "DRAFT") return;
          // once this change has been passed on: a nested one would not reach the watched `status`
          queueMicrotask(() => form.setValue("status", "PUBLISHED", { shouldDirty: true }));
        },
      }),
    [form, today],
  );
  const errors = form.formState.errors.translations;
  const [created, setCreated] = useState<{ value: string; label: string }[]>([]);
  const [creating, setCreating] = useState(false);
  const authors = [...(writers ?? []), ...created.filter((c) => !writers?.some((w) => w.value === c.value))];

  return (
    <FormProvider {...form}>
      <form onSubmit={submit} noValidate className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0 space-y-6">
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
                  <FormSection title={`Article · ${LOCALE_META[locale].label}`}>
                    <TextField<PostInput> name={`${t}.title`} label="Main heading (H1)" dir={dir} maxLength={200} hint="The article's title, shown on cards and as the only H1 on its page." />
                    <SlugField<PostInput>
                      name={`${t}.slug`}
                      source={`${t}.title`}
                      dir={dir}
                      prefix={`/${locale}/news/…`}
                    />
                    <TextField<PostInput> name={`${t}.excerpt`} label="Description" textarea rows={3} dir={dir} maxLength={600} hint="Shown on the article cards of the site, and in Google when Meta description is empty." />
                    <RichTextField<PostInput> name={`${t}.contentHtml`} jsonName={`${t}.contentJson`} altSource={`${t}.title`} label="Content" dir={dir} />
                  </FormSection>
                  <FormSection title={`FAQ · ${LOCALE_META[locale].label}`} description="Optional. Questions and answers shown under the article; without any, the section does not appear.">
                    <FaqField locale={locale} dir={dir} />
                  </FormSection>
                  <FormSection title={`SEO · ${LOCALE_META[locale].label}`} description="Leave empty to use the main heading and description.">
                    <TextField<PostInput> name={`${t}.seoTitle`} label="Meta title" dir={dir} maxLength={META_TITLE_MAX} strict />
                    <TextField<PostInput> name={`${t}.seoDescription`} label="Meta description" textarea rows={2} dir={dir} maxLength={META_DESCRIPTION_MAX} strict />
                    <TranslationPreview locale={locale} site={site} basePath="/news" summaryField="excerpt" titleLabel="the main heading" summaryLabel="the article's description" />
                  </FormSection>
                </TabsContent>
              );
            })}
          </Tabs>
        </div>

        <aside className="space-y-6">
          <FormSection title="Publishing">
            <SelectField<PostInput>
              name="status"
              label="Status"
              options={[
                { value: "DRAFT", label: "Draft (hidden)" },
                { value: "PUBLISHED", label: later ? "Scheduled" : "Published" },
              ]}
            />
            {writers ? (
              <div className="space-y-2">
                {authors.length ? (
                  <SelectField<PostInput> name="authorId" label="Author" placeholder="(choose a writer)" options={authors} hint="Required to publish." />
                ) : (
                  <p className="border-s-[3px] border-amber-500 bg-amber-50 p-3 text-[0.8125rem] text-amber-900">
                    There are no writers yet. Create one to publish this article; until then you can save it as a draft.
                  </p>
                )}
                <Button type="button" variant="outline" size="sm" onClick={() => setCreating(true)}>
                  <UserPlus /> Create writer
                </Button>
              </div>
            ) : null}
            <TextField<PostInput> name="publishedAt" type="date" label="Publish date" min={today} hint={
              !later
                ? "Empty = today when you publish. Choose a later date and the article publishes itself on that day."
                : status === "PUBLISHED"
                  ? `Hidden until ${formatDate("en", publishedAt)}, then it publishes itself.`
                  : "A draft stays hidden, also on this date. Set the status to Scheduled to publish it then."
            } />
            {status === "PUBLISHED" && publicSlugs ? (
              <div className="flex flex-col gap-2">
                {(["en", "ar"] as const).map((l) => (
                  <Button key={l} asChild variant="outline" size="sm" className="justify-start">
                    <a href={`/${l}/news/${encodeURIComponent(publicSlugs[l])}`} target="_blank" rel="noreferrer">
                      <ExternalLink /> View {LOCALE_META[l].label} page
                    </a>
                  </Button>
                ))}
              </div>
            ) : null}
          </FormSection>
          <FormSection title="Images">
            <MediaField<PostInput> name="coverId" label="Cover image" initial={cover} aspect="aspect-[372/316]" />
            <MediaField<PostInput> name="ogImageId" label="Social share image (optional)" hint="1200×630 works best. Defaults to the cover." initial={ogImage} aspect="aspect-[1200/630]" />
          </FormSection>
          <FormSection title="Classification" description="Used by the filters on News & Media.">
            <SelectField<PostInput> name="companyId" label="Company" placeholder="(none)" options={companies} />
            <SelectField<PostInput> name="country" label="Country" placeholder="(none)" options={COUNTRY_OPTIONS} />
          </FormSection>
        </aside>

        <div className="lg:col-span-2">
          <SaveBar pending={pending} dirty={form.formState.isDirty}>
            {id ? <DeleteButton action={() => deletePost(id)} title="Delete this post?" description="The post will be removed in both languages." /> : null}
          </SaveBar>
        </div>
      </form>
      {creating ? (
        <CreateWriterDialog
          onClose={() => setCreating(false)}
          onCreated={(writer) => {
            setCreated((list) => [...list, writer]);
            // after the new option is rendered: a <select> ignores a value it has no option for
            window.setTimeout(() => form.setValue("authorId", writer.value, { shouldDirty: true, shouldValidate: true }), 0);
          }}
        />
      ) : null}
    </FormProvider>
  );
}
