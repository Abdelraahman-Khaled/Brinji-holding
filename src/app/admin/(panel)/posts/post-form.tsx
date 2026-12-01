"use client";

import { ExternalLink } from "lucide-react";
import { useRouter } from "next/navigation";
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
import { DeleteButton, SaveBar } from "@/components/admin/controls";
import type { MediaItem } from "@/components/admin/media-picker";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { postSchema, type PostInput } from "@/lib/validations/content";
import { deletePost, savePost } from "@/server/actions/posts";

const COUNTRY_OPTIONS = [
  { value: "syria", label: "Syria" },
  { value: "turkiye", label: "Türkiye" },
  { value: "uae", label: "UAE" },
];

export function PostForm({
  id,
  defaultValues,
  companies,
  cover,
  ogImage,
  publicSlugs,
}: {
  id: string | null;
  defaultValues: PostInput;
  companies: { value: string; label: string }[];
  cover: MediaItem | null;
  ogImage: MediaItem | null;
  /** slugs of the saved, published version (for "View on site") */
  publicSlugs?: { en: string; ar: string } | null;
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
  const status = useWatch({ control: form.control, name: "status" });
  const errors = form.formState.errors.translations;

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
                    <TextField<PostInput> name={`${t}.title`} label="Title" dir={dir} maxLength={200} />
                    <SlugField<PostInput>
                      name={`${t}.slug`}
                      source={`${t}.title`}
                      dir={dir}
                      prefix={`/${locale}/news/…`}
                    />
                    <TextField<PostInput> name={`${t}.excerpt`} label="Excerpt" textarea rows={3} dir={dir} maxLength={600} hint="Shown on cards and as the default meta description." />
                    <RichTextField<PostInput> name={`${t}.contentHtml`} jsonName={`${t}.contentJson`} label="Content" dir={dir} />
                  </FormSection>
                  <FormSection title={`SEO · ${LOCALE_META[locale].label}`} description="Leave empty to use the title and excerpt.">
                    <TextField<PostInput> name={`${t}.seoTitle`} label="Meta title" dir={dir} maxLength={70} />
                    <TextField<PostInput> name={`${t}.seoDescription`} label="Meta description" textarea rows={2} dir={dir} maxLength={170} />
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
                { value: "PUBLISHED", label: "Published" },
              ]}
            />
            <TextField<PostInput> name="publishedAt" type="date" label="Publish date" hint="Empty = today when you publish." />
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
    </FormProvider>
  );
}
