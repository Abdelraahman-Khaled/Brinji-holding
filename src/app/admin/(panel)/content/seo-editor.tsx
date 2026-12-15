"use client";

import { Check, Code2, ExternalLink, ImageIcon, RotateCcw, Search, Share2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { FormProvider, useFormContext, useWatch } from "react-hook-form";
import { useActionForm } from "@/components/admin/use-action-form";
import { SaveBar } from "@/components/admin/controls";
import { LOCALE_META, type AdminLocale } from "@/components/admin/fields";
import { MediaLibraryDialog, type MediaItem } from "@/components/admin/media-picker";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { pageSeoSchema, type PageSeoInput } from "@/lib/validations/content";
import { savePageSeo } from "@/server/actions/site";
import type { SeoPageDef } from "@/content/page-seo";

export interface SeoPageView {
  def: SeoPageDef;
  /** Effective values (saved, else the defaults), as the site uses them */
  values: PageSeoInput;
  /** The chosen share image, if any */
  ogImage: MediaItem | null;
  /** What is shared when none is chosen: the page's branded image or the site-wide one */
  defaultOg: { src: string; from: "page" | "site" };
}

const LOCALES = Object.keys(LOCALE_META) as AdminLocale[];
const LIMITS = { title: 60, description: 160 } as const;

export function SeoEditor({ pages, siteUrl, initialPage }: { pages: SeoPageView[]; siteUrl: string; initialPage?: string }) {
  const [active, setActive] = useState(pages.some((p) => p.def.id === initialPage) ? initialPage! : pages[0].def.id);
  const [unsaved, setUnsaved] = useState<Record<string, boolean>>({});
  const markUnsaved = useCallback((id: string, dirty: boolean) => setUnsaved((u) => (u[id] === dirty ? u : { ...u, [id]: dirty })), []);

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="lg:sticky lg:top-20">
        <nav aria-label="Website pages" className="border border-black/5 bg-white">
          <p className="border-b border-black/5 px-4 py-2.5 text-[0.6875rem] font-semibold tracking-wider text-gray-text uppercase">Website pages</p>
          <ul className="py-1">
            {pages.map(({ def }) => {
              const isActive = def.id === active;
              return (
                <li key={def.id}>
                  <button
                    type="button"
                    onClick={() => setActive(def.id)}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "flex w-full items-center gap-2 border-s-[3px] border-transparent px-4 py-2.5 text-start transition-colors hover:bg-gray-light",
                      isActive && "border-primary bg-primary/[0.07]",
                    )}
                  >
                    <span className="min-w-0 flex-1">
                      <span className={cn("block text-[0.875rem] text-teal-dark", isActive && "font-bold")}>{def.title}</span>
                      <span className="block truncate font-mono text-[0.6875rem] text-gray-text">/{"{lang}"}{def.path || "/"}</span>
                    </span>
                    {unsaved[def.id] ? <span className="size-2 shrink-0 rounded-full bg-amber-500" title="Unsaved changes" /> : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>

      <div className="min-w-0">
        {pages.map((p) => (
          <div key={p.def.id} className={cn(p.def.id !== active && "hidden")}>
            <PageSeoForm page={p} siteUrl={siteUrl} onDirty={markUnsaved} />
          </div>
        ))}
      </div>
    </div>
  );
}

function PageSeoForm({ page, siteUrl, onDirty }: { page: SeoPageView; siteUrl: string; onDirty: (id: string, dirty: boolean) => void }) {
  const { def } = page;
  const { form, submit, pending } = useActionForm({ schema: pageSeoSchema, defaultValues: page.values, action: savePageSeo });
  const dirty = form.formState.isDirty;
  // Unsaved marker in the page list
  useEffect(() => onDirty(def.id, dirty), [def.id, dirty, onDirty]);

  return (
    <FormProvider {...form}>
      <form onSubmit={submit} noValidate className="space-y-5">
        <header className="border border-black/5 bg-white px-5 py-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <h2 className="text-[1.25rem] font-bold text-teal-dark">{def.title}</h2>
              <p className="mt-0.5 text-[0.8125rem] text-gray-text">How this page appears on Google and when it is shared.</p>
            </div>
            <div className="flex shrink-0 gap-2">
              {LOCALES.map((l) => (
                <Button key={l} asChild variant="outline" size="sm">
                  <a href={`/${l}${def.path}`} target="_blank" rel="noreferrer">
                    <ExternalLink /> {l === "en" ? "View page" : "عرض الصفحة"}
                  </a>
                </Button>
              ))}
            </div>
          </div>
          <dl className="mt-4 grid gap-x-6 gap-y-2 border-t border-black/5 pt-3 text-[0.8125rem] sm:grid-cols-2">
            {LOCALES.map((l) => (
              <div key={l} className="flex min-w-0 items-center gap-2">
                <dt className="shrink-0 text-gray-text">Route ({l.toUpperCase()})</dt>
                <dd className="truncate font-mono text-teal-dark">/{l}{def.path}</dd>
                <Badge variant="outline" className="shrink-0 font-normal">
                  Read only
                </Badge>
              </div>
            ))}
          </dl>
        </header>

        <Card title="Search engines" description="Shown in Google results and browser tabs. Leave a field as it is to keep the original text.">
          <GooglePreview def={def} siteUrl={siteUrl} />
          <LocalizedSeoField name="title" label="Page title" def={def} limit={LIMITS.title} />
          <LocalizedSeoField name="description" label="Description" def={def} limit={LIMITS.description} textarea />
          <LocalizedSeoField name="keywords" label="Keywords" def={def} hint="Separate with commas, e.g. holding company, FMCG distribution, Syria" />
        </Card>

        <Card
          title="Social sharing (OG image)"
          description="The picture shown when this page is shared on WhatsApp, Facebook, LinkedIn or X. One image for both languages."
          icon={<Share2 className="size-4" aria-hidden />}
        >
          <OgImageField page={page} siteUrl={siteUrl} />
        </Card>

        <Card
          title="Custom tags for this page"
          description="For tracking or verification code needed on this page only. Site-wide code goes in SEO & Tracking."
          icon={<Code2 className="size-4" aria-hidden />}
        >
          <CodeField name="headerTag" label="Custom Header Tag" hint="Added to this page's <head>." />
          <CodeField name="bodyTag" label="Custom Body Tag" hint="Added at the start of this page's <body>." />
        </Card>

        <SaveBar pending={pending} dirty={false}>
          {dirty ? (
            <>
              <span className="text-[0.8125rem] text-amber-700">
                <span className="me-1.5 inline-block size-2 rounded-full bg-amber-500 align-middle" aria-hidden />
                Unsaved changes on {def.title}
              </span>
              <Button type="button" variant="ghost" size="sm" onClick={() => form.reset()}>
                Discard
              </Button>
            </>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-[0.8125rem] text-gray-text">
              <Check className="size-4 text-primary" aria-hidden /> All changes saved
            </span>
          )}
        </SaveBar>
      </form>
    </FormProvider>
  );
}

function Card({ title, description, icon, children }: { title: string; description?: string; icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="border border-black/5 bg-white shadow-[0_1px_2px_rgb(0_0_0/0.04)]">
      <header className="border-b border-black/5 bg-gray-light/60 px-5 py-3">
        <h3 className="flex items-center gap-2 text-[0.9375rem] font-bold text-teal-dark">
          {icon}
          {title}
        </h3>
        {description ? <p className="mt-0.5 text-[0.8125rem] text-gray-text">{description}</p> : null}
      </header>
      <div className="divide-y divide-black/5">{children}</div>
    </section>
  );
}

function LocaleLabel({ locale, all }: { locale?: AdminLocale; all?: boolean }) {
  return (
    <span className="mb-1.5 flex items-center gap-1.5 text-[0.75rem] text-gray-text">
      <span className="inline-flex h-4 min-w-6 items-center justify-center bg-teal-dark/10 px-1 text-[0.625rem] font-bold text-teal-dark uppercase">
        {all ? "All" : locale}
      </span>
      {all ? "All languages" : LOCALE_META[locale!].label}
    </span>
  );
}

/** How the page looks as a Google result, per language */
function GooglePreview({ def, siteUrl }: { def: SeoPageDef; siteUrl: string }) {
  const { control } = useFormContext<PageSeoInput>();
  const title = useWatch({ control, name: "title" });
  const description = useWatch({ control, name: "description" });
  const host = siteUrl.replace(/^https?:\/\//, "");
  const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);
  return (
    <div className="grid gap-4 bg-teal-dark/[0.03] px-5 py-4 md:grid-cols-2">
      {LOCALES.map((l) => (
        <div key={l} className="min-w-0" dir={LOCALE_META[l].dir}>
          <p className="mb-1.5 flex items-center gap-1.5 text-[0.6875rem] font-semibold tracking-wider text-gray-text uppercase" dir="ltr">
            <Search className="size-3" aria-hidden /> Google preview · {LOCALE_META[l].label}
          </p>
          <div className="border border-black/5 bg-white p-3" style={{ fontFamily: "Arial, sans-serif" }}>
            <p className="truncate text-[0.75rem] text-[#202124]" dir="ltr">
              {host} › {l}
              {def.path.replaceAll("/", " › ")}
            </p>
            <p className="mt-0.5 line-clamp-1 text-[1.125rem] leading-snug text-[#1a0dab]">
              {cut(title?.[l] ?? "", 65) || def.defaults.title[l]}
              {def.id === "home" ? "" : ` | ${l === "ar" ? "برنجي القابضة" : "Brinji Holding"}`}
            </p>
            <p className="mt-1 line-clamp-2 text-[0.8125rem] leading-relaxed text-[#4d5156]">{cut(description?.[l] ?? "", 160) || def.defaults.description[l]}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function LocalizedSeoField({
  name,
  label,
  def,
  limit,
  hint,
  textarea,
}: {
  name: "title" | "description" | "keywords";
  label: string;
  def: SeoPageDef;
  limit?: number;
  hint?: string;
  textarea?: boolean;
}) {
  const { register, setValue, control, formState } = useFormContext<PageSeoInput>();
  const value = useWatch({ control, name });
  const defaults = name === "keywords" ? null : def.defaults[name];
  const changed = defaults ? LOCALES.some((l) => (value?.[l] ?? "").trim() !== defaults[l]) : false;

  return (
    <div className="px-5 py-4">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="flex items-center gap-2 text-[0.875rem] font-semibold text-teal-dark">
            {label}
            {changed ? (
              <Badge variant="secondary" className="font-normal">
                Edited
              </Badge>
            ) : null}
          </p>
          {hint ? <p className="mt-0.5 text-[0.75rem] text-gray-text">{hint}</p> : null}
        </div>
        {changed && defaults ? (
          <Button
            type="button"
            variant="ghost"
            size="xs"
            className="text-gray-text"
            onClick={() => LOCALES.forEach((l) => setValue(`${name}.${l}`, defaults[l], { shouldDirty: true }))}
          >
            <RotateCcw /> Restore original
          </Button>
        ) : null}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {LOCALES.map((l) => {
          const err = formState.errors[name]?.[l]?.message;
          const n = (value?.[l] ?? "").length;
          const props = { dir: LOCALE_META[l].dir, className: "bg-white", "aria-invalid": !!err, ...register(`${name}.${l}`) };
          return (
            <div key={l} className="min-w-0">
              <LocaleLabel locale={l} />
              {textarea ? <Textarea rows={3} {...props} /> : <Input {...props} />}
              {limit ? (
                <p className={cn("mt-1 text-end text-[0.6875rem]", n > limit ? "font-semibold text-amber-700" : "text-gray-text")}>
                  {n} / {limit}
                  {n > limit ? " · Google may cut it short" : ""}
                </p>
              ) : null}
              {err ? <p className="mt-1 text-[0.75rem] text-destructive">{err}</p> : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CodeField({ name, label, hint }: { name: "headerTag" | "bodyTag"; label: string; hint: string }) {
  const { register, formState } = useFormContext<PageSeoInput>();
  const err = formState.errors[name]?.message;
  return (
    <div className="px-5 py-4">
      <p className="text-[0.875rem] font-semibold text-teal-dark">{label}</p>
      <p className="mt-0.5 mb-3 text-[0.75rem] text-gray-text">{hint}</p>
      <LocaleLabel all />
      <Textarea
        dir="ltr"
        rows={5}
        spellCheck={false}
        placeholder="<!-- Paste the code here -->"
        className="bg-white font-mono text-[0.75rem] leading-relaxed"
        aria-invalid={!!err}
        {...register(name)}
      />
      {err ? <p className="mt-1 text-[0.75rem] text-destructive">{err}</p> : null}
    </div>
  );
}

/** One share image per page, shown the way a shared link looks */
function OgImageField({ page, siteUrl }: { page: SeoPageView; siteUrl: string }) {
  const { control, setValue } = useFormContext<PageSeoInput>();
  const id = useWatch({ control, name: "ogImageId" }) ?? "";
  const title = useWatch({ control, name: "title" });
  const description = useWatch({ control, name: "description" });
  const [picked, setPicked] = useState<MediaItem | null>(null);
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState<AdminLocale>("en");

  const custom = id ? (picked?.id === id ? picked : page.ogImage?.id === id ? page.ogImage : null) : null;
  const src = custom?.path ?? page.defaultOg.src;
  const host = siteUrl.replace(/^https?:\/\//, "");
  const set = (value: string) => setValue("ogImageId", value, { shouldDirty: true });
  const ratio = custom ? custom.width / custom.height : 1200 / 630;
  const offShape = custom && Math.abs(ratio - 1200 / 630) > 0.15;

  return (
    <div className="grid items-start gap-6 px-5 py-5 lg:grid-cols-[minmax(0,30rem)_minmax(0,1fr)]">
      <div className="min-w-0">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-[0.6875rem] font-semibold tracking-wider text-gray-text uppercase">Share preview</p>
          <div className="flex border border-black/10 text-[0.6875rem]" role="group" aria-label="Preview language">
            {LOCALES.map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLang(l)}
                aria-pressed={lang === l}
                className={cn("px-2 py-0.5 font-semibold uppercase", lang === l ? "bg-teal-dark text-white" : "text-gray-text hover:bg-gray-light")}
              >
                {l}
              </button>
            ))}
          </div>
        </div>
        <div className="overflow-hidden border border-black/10 bg-white shadow-[0_1px_3px_rgb(0_0_0/0.08)]">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="group relative block aspect-[1200/630] w-full overflow-hidden bg-gray-light"
            aria-label="Replace share image"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" className="absolute inset-0 size-full object-cover" />
            <span
              className={cn(
                "absolute start-2.5 top-2.5 px-2 py-0.5 text-[0.6875rem] font-semibold",
                custom ? "bg-primary text-white" : "bg-white/90 text-teal-dark",
              )}
            >
              {custom ? "Custom image" : page.defaultOg.from === "page" ? "Page's default image" : "Site-wide default image"}
            </span>
            <span className="absolute inset-0 flex items-center justify-center bg-teal-dark/55 text-[0.875rem] font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
              <ImageIcon className="me-2 size-4" aria-hidden /> Replace image
            </span>
          </button>
          <div className="border-t border-black/5 bg-[#f2f3f5] px-3 py-2.5" dir={LOCALE_META[lang].dir} style={{ fontFamily: "Arial, sans-serif" }}>
            <p className="truncate text-[0.6875rem] text-[#606770] uppercase" dir="ltr">
              {host}
            </p>
            <p className="mt-0.5 line-clamp-1 text-[0.9375rem] font-semibold text-[#1d2129]">{title?.[lang] || page.def.defaults.title[lang]}</p>
            <p className="mt-0.5 line-clamp-1 text-[0.8125rem] text-[#606770]">{description?.[lang] || page.def.defaults.description[lang]}</p>
          </div>
        </div>
      </div>

      <div className="space-y-3 text-[0.8125rem]">
        <p className="text-gray-text">
          {custom
            ? "This image is used when the page is shared, in both languages."
            : page.defaultOg.from === "page"
              ? "No image chosen: the page's own branded image is used."
              : "No image chosen: the Default OG Image from SEO & Tracking is used."}
        </p>
        {custom ? (
          <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[0.75rem]">
            <dt className="text-gray-text">File</dt>
            <dd className="truncate font-mono text-teal-dark">{custom.path.split("/").pop()}</dd>
            <dt className="text-gray-text">Size</dt>
            <dd className="text-teal-dark">
              {custom.width} × {custom.height} px
            </dd>
          </dl>
        ) : null}
        {offShape ? (
          <p className="text-[0.75rem] text-amber-700">This image is not landscape 1200 × 630, so apps will crop it as in the preview.</p>
        ) : (
          <p className="text-[0.75rem] text-gray-text">Best size: 1200 × 630 px (landscape). Keep text and logos away from the edges.</p>
        )}
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)}>
            <ImageIcon /> {custom ? "Replace image" : "Choose an image"}
          </Button>
          {id ? (
            <Button type="button" variant="ghost" size="sm" className="text-gray-text" onClick={() => set("")}>
              <RotateCcw /> Use default image
            </Button>
          ) : null}
        </div>
      </div>

      <MediaLibraryDialog
        open={open}
        onOpenChange={setOpen}
        onSelect={(item) => {
          setPicked(item);
          set(item.id);
        }}
      />
    </div>
  );
}
