"use client";

import { RotateCcw } from "lucide-react";
import { useTransition } from "react";
import { Controller, FormProvider, useForm, useFormContext } from "react-hook-form";
import { toast } from "sonner";
import { FieldShell, FormSection, LOCALE_META, type AdminLocale } from "@/components/admin/fields";
import { MediaPicker, type MediaItem } from "@/components/admin/media-picker";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
import { SaveBar } from "@/components/admin/controls";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { saveContentGroup } from "@/server/actions/site";
import type { BlockKind } from "@/content/blocks";

export interface TextBlockView {
  key: string;
  label: string;
  kind: BlockKind;
  defaults: Record<AdminLocale, string>;
  values: Record<AdminLocale, string>;
}

export interface ImageBlockView {
  key: string;
  label: string;
  defaultSrc: string;
  values: Record<AdminLocale, string>;
  media: Record<AdminLocale, MediaItem | null>;
}

export interface GroupView {
  id: string;
  label: string;
  texts: TextBlockView[];
  images: ImageBlockView[];
}

// Registry keys contain dots, which React Hook Form would treat as nesting
const enc = (key: string) => key.replace(/\./g, "__");
const dec = (key: string) => key.replace(/__/g, ".");

type GroupForm = {
  texts: Record<string, Record<AdminLocale, string>>;
  images: Record<string, Record<AdminLocale, string>>;
};

function TextBlockField({ block }: { block: TextBlockView }) {
  const { control, setValue } = useFormContext<GroupForm>();
  return (
    <div className="border-t border-black/5 pt-5 first:border-0 first:pt-0">
      <p className="mb-3 text-[0.8125rem] font-semibold text-teal-dark">
        {block.label} <span className="font-normal text-gray-text">· {block.key}</span>
      </p>
      <div className="grid gap-4 md:grid-cols-2">
        {(Object.keys(LOCALE_META) as AdminLocale[]).map((locale) => {
          const name = `texts.${enc(block.key)}.${locale}` as const;
          const dir = LOCALE_META[locale].dir;
          return (
            <FieldShell key={locale} label={<span className="font-normal text-gray-text">{LOCALE_META[locale].label}</span>}>
              <Controller
                control={control}
                name={name}
                render={({ field }) => (
                  <div className="space-y-1">
                    {block.kind === "rich" ? (
                      <RichTextEditor value={field.value ?? ""} dir={dir} compact onChange={(html) => field.onChange(html)} />
                    ) : block.kind === "textarea" ? (
                      <Textarea dir={dir} rows={3} className="bg-white" {...field} />
                    ) : (
                      <Input dir={dir} className="bg-white" {...field} />
                    )}
                    {field.value !== block.defaults[locale] ? (
                      <Button
                        type="button"
                        variant="link"
                        size="xs"
                        className="h-auto px-0 text-gray-text"
                        onClick={() => setValue(name, block.defaults[locale], { shouldDirty: true })}
                      >
                        <RotateCcw /> Restore default
                      </Button>
                    ) : null}
                  </div>
                )}
              />
            </FieldShell>
          );
        })}
      </div>
    </div>
  );
}

function ImageBlockField({ block }: { block: ImageBlockView }) {
  const { control } = useFormContext<GroupForm>();
  return (
    <div className="border-t border-black/5 pt-5 first:border-0 first:pt-0">
      <p className="mb-3 text-[0.8125rem] font-semibold text-teal-dark">{block.label}</p>
      <div className="grid gap-4 md:grid-cols-2">
        {(Object.keys(LOCALE_META) as AdminLocale[]).map((locale) => (
          <FieldShell
            key={locale}
            label={<span className="font-normal text-gray-text">{LOCALE_META[locale].label}</span>}
            hint={locale === "ar" ? "Empty = same image as English." : "Empty = the original design image."}
          >
            <Controller
              control={control}
              name={`images.${enc(block.key)}.${locale}`}
              render={({ field }) => (
                <MediaPicker
                  value={field.value ?? ""}
                  initial={block.media[locale]}
                  onChange={field.onChange}
                  placeholder={locale === "ar" ? "Using the English image" : "Using the default image"}
                />
              )}
            />
          </FieldShell>
        ))}
      </div>
    </div>
  );
}

function GroupEditor({ group }: { group: GroupView }) {
  const [pending, start] = useTransition();
  const defaults: GroupForm = {
    texts: Object.fromEntries(group.texts.map((b) => [enc(b.key), { ...b.values }])),
    images: Object.fromEntries(group.images.map((b) => [enc(b.key), { ...b.values }])),
  };
  const form = useForm<GroupForm>({ defaultValues: defaults });

  const onSubmit = form.handleSubmit((values) =>
    start(async () => {
      const res = await saveContentGroup({
        group: group.id,
        texts: Object.fromEntries(Object.entries(values.texts ?? {}).map(([k, v]) => [dec(k), v])),
        images: Object.fromEntries(Object.entries(values.images ?? {}).map(([k, v]) => [dec(k), v])),
      });
      if (res.ok) {
        toast.success(res.message ?? "Saved.");
        form.reset(values);
      } else toast.error(res.error);
    }),
  );

  return (
    <FormProvider {...form}>
      <form onSubmit={onSubmit} className="space-y-6">
        {group.images.length ? (
          <FormSection title="Images">
            {group.images.map((b) => (
              <ImageBlockField key={b.key} block={b} />
            ))}
          </FormSection>
        ) : null}
        {group.texts.length ? (
          <FormSection title="Texts" description="Edit both languages side by side. Saving the default text removes the override.">
            {group.texts.map((b) => (
              <TextBlockField key={b.key} block={b} />
            ))}
          </FormSection>
        ) : null}
        <SaveBar pending={pending} dirty={form.formState.isDirty} />
      </form>
    </FormProvider>
  );
}

export function ContentEditor({ groups }: { groups: GroupView[] }) {
  return (
    <Tabs defaultValue={groups[0]?.id}>
      <TabsList className="h-auto flex-wrap justify-start">
        {groups.map((g) => (
          <TabsTrigger key={g.id} value={g.id}>
            {g.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {groups.map((g) => (
        <TabsContent key={g.id} value={g.id} forceMount className="mt-6 data-[state=inactive]:hidden">
          <GroupEditor group={g} />
        </TabsContent>
      ))}
    </Tabs>
  );
}
