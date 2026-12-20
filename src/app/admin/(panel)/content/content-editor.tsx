"use client";

import { Check, ExternalLink, ImageIcon, RotateCcw, Search, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import { Controller, FormProvider, useForm, useFormContext, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { LOCALE_META, isEmptyHtml, type AdminLocale } from "@/components/admin/fields";
import { AltTextEditor, MediaLibraryDialog, type MediaItem } from "@/components/admin/media-picker";
import RichTextEditor from "@/components/admin/rich-text-editor-client";
import { SaveBar } from "@/components/admin/controls";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { saveContentGroup } from "@/server/actions/site";
import { CarouselField, type CarouselCompany } from "./carousel-field";
import { CONTENT_PAGES, FIELD_GUIDE, type GuidePage, type GuideSection } from "@/content/block-guide";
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
  /** The original design image's media-library entry, when it has one (its alt text is editable) */
  defaultMedia: MediaItem | null;
  values: Record<AdminLocale, string>;
  media: Record<AdminLocale, MediaItem | null>;
}

export interface GroupView {
  id: string;
  label: string;
  texts: TextBlockView[];
  images: ImageBlockView[];
  /** Home only: the Companies carousel */
  carousel?: CarouselView;
}

export interface CarouselView {
  companies: (CarouselCompany & { show: boolean })[];
  seconds: number;
}

// Registry keys contain dots, which React Hook Form would treat as nesting
const enc = (key: string) => key.replace(/\./g, "__");
const dec = (key: string) => key.replace(/__/g, ".");
const fieldId = (key: string) => `field-${enc(key)}`;

type GroupForm = {
  texts: Record<string, Record<AdminLocale, string>>;
  images: Record<string, Record<AdminLocale, string>>;
  carousel?: { items: { id: string; show: boolean }[]; seconds: number };
};

const LOCALES = Object.keys(LOCALE_META) as AdminLocale[];
const label = (key: string, fallback: string) => FIELD_GUIDE[key]?.label ?? fallback;
const stripHtml = (html: string) => html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
const sameText = (a = "", b = "") => (a.trim() || "") === (b.trim() || "");

/* ===================================================================== */
/* Page shell                                                             */
/* ===================================================================== */

type PageStatus = { edited: number; unsaved: number };

export function ContentEditor({ groups, initialPage }: { groups: GroupView[]; initialPage?: string }) {
  const byId = useMemo(() => new Map(groups.map((g) => [g.id, g])), [groups]);
  const pages = useMemo(() => CONTENT_PAGES.filter((p) => byId.has(p.id)), [byId]);
  const [active, setActive] = useState(initialPage && byId.has(initialPage) ? initialPage : (pages[0]?.id ?? ""));
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<Record<string, PageStatus>>({});
  const [flash, setFlash] = useState<string | null>(null);

  // Keep the open page in the address bar (?page=careers) so a reload or a shared link opens it
  const open = useCallback((id: string) => {
    setActive(id);
    window.history.replaceState(null, "", `?tab=content&page=${id}`);
  }, []);

  const report = useCallback((id: string, s: PageStatus) => {
    setStatus((prev) => (prev[id]?.edited === s.edited && prev[id]?.unsaved === s.unsaved ? prev : { ...prev, [id]: s }));
  }, []);

  // Warn before leaving with unsaved changes
  const anyUnsaved = Object.values(status).some((s) => s.unsaved > 0);
  useEffect(() => {
    if (!anyUnsaved) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [anyUnsaved]);

  function goToField(pageId: string, key: string) {
    open(pageId);
    setQuery("");
    setFlash(key);
    window.setTimeout(() => document.getElementById(fieldId(key))?.scrollIntoView({ behavior: "smooth", block: "center" }), 60);
    window.setTimeout(() => setFlash(null), 2200);
  }

  const searching = query.trim().length >= 2;

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
      {/* ---------------------------------------------------------- Pages */}
      <aside className="lg:sticky lg:top-20">
        <div className="relative mb-3">
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-gray-text" aria-hidden />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find text on any page…"
            aria-label="Find text on any page"
            className="bg-white ps-9"
          />
        </div>
        <nav aria-label="Website pages" className="border border-black/5 bg-white">
          <p className="border-b border-black/5 px-4 py-2.5 text-[0.6875rem] font-semibold tracking-wider text-gray-text uppercase">Website pages</p>
          <ul className="max-h-[calc(100dvh-14rem)] overflow-y-auto py-1">
            {pages.map((p) => {
              const s = status[p.id];
              const isActive = p.id === active && !searching;
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      open(p.id);
                    }}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "flex w-full items-start gap-2 border-s-[3px] border-transparent px-4 py-2.5 text-start transition-colors hover:bg-gray-light",
                      isActive && "border-primary bg-primary/[0.07]",
                    )}
                  >
                    <span className="min-w-0 flex-1">
                      <span className={cn("block text-[0.875rem] text-teal-dark", isActive && "font-bold")}>{p.title}</span>
                      <span className="block truncate text-[0.75rem] text-gray-text">{p.description}</span>
                    </span>
                    {s?.unsaved ? (
                      <span className="mt-1.5 size-2 shrink-0 rounded-full bg-amber-500" title={`${s.unsaved} unsaved change${s.unsaved === 1 ? "" : "s"}`} />
                    ) : s?.edited ? (
                      <span className="mt-0.5 shrink-0 text-[0.6875rem] text-gray-text" title="Fields changed from the original text">
                        {s.edited} edited
                      </span>
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>

      {/* ---------------------------------------------------------- Editor */}
      <div className="min-w-0">
        {searching ? <SearchResults query={query.trim()} pages={pages} groups={byId} onPick={goToField} onClear={() => setQuery("")} /> : null}
        {pages.map((p) => (
          <div key={p.id} className={cn((searching || p.id !== active) && "hidden")}>
            <PageEditor page={p} group={byId.get(p.id)!} flash={flash} onStatus={report} />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ===================================================================== */
/* Search                                                                 */
/* ===================================================================== */

function SearchResults({
  query,
  pages,
  groups,
  onPick,
  onClear,
}: {
  query: string;
  pages: GuidePage[];
  groups: Map<string, GroupView>;
  onPick: (pageId: string, key: string) => void;
  onClear: () => void;
}) {
  const q = query.toLowerCase();
  const results = pages.flatMap((page) => {
    const group = groups.get(page.id)!;
    return page.sections.flatMap((section) =>
      section.keys.flatMap((key) => {
        const text = group.texts.find((t) => t.key === key);
        const name = label(key, text?.label ?? key);
        const haystack = [name, FIELD_GUIDE[key]?.help ?? "", section.title, page.title, ...(text ? LOCALES.map((l) => stripHtml(text.values[l])) : [])];
        if (!haystack.some((h) => h.toLowerCase().includes(q))) return [];
        const snippet = text ? LOCALES.map((l) => stripHtml(text.values[l])).find((v) => v.toLowerCase().includes(q)) ?? stripHtml(text.values.en) : "";
        return [{ page, section, key, name, snippet }];
      }),
    );
  });

  return (
    <div className="border border-black/5 bg-white">
      <div className="flex items-center justify-between gap-3 border-b border-black/5 px-5 py-3.5">
        <p className="text-[0.875rem] text-teal-dark">
          <strong>{results.length}</strong> result{results.length === 1 ? "" : "s"} for “{query}”
        </p>
        <Button type="button" variant="ghost" size="sm" onClick={onClear}>
          <X /> Clear search
        </Button>
      </div>
      {results.length === 0 ? (
        <p className="px-5 py-12 text-center text-[0.875rem] text-gray-text">No text on the website matches. Try another word.</p>
      ) : (
        <ul className="divide-y divide-black/5">
          {results.map((r) => (
            <li key={r.key}>
              <button type="button" onClick={() => onPick(r.page.id, r.key)} className="block w-full px-5 py-3 text-start transition-colors hover:bg-gray-light">
                <span className="block text-[0.75rem] text-gray-text">
                  {r.page.title} › {r.section.title}
                </span>
                <span className="block text-[0.875rem] font-semibold text-teal-dark">{r.name}</span>
                {r.snippet ? <Highlight text={r.snippet} query={query} /> : null}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Highlight({ text, query }: { text: string; query: string }) {
  const i = text.toLowerCase().indexOf(query.toLowerCase());
  if (i < 0) return <span className="mt-0.5 line-clamp-1 block text-[0.8125rem] text-gray-text">{text}</span>;
  const start = Math.max(0, i - 50);
  return (
    <span dir="auto" className="mt-0.5 line-clamp-1 block text-[0.8125rem] text-gray-text">
      {start > 0 ? "…" : ""}
      {text.slice(start, i)}
      <mark className="bg-primary/25 text-teal-dark">{text.slice(i, i + query.length)}</mark>
      {text.slice(i + query.length)}
    </span>
  );
}

/* ===================================================================== */
/* One page                                                               */
/* ===================================================================== */

function countLeaves(node: unknown): number {
  if (node === true) return 1;
  if (!node || typeof node !== "object") return 0;
  return Object.values(node).reduce<number>((n, v) => n + countLeaves(v), 0);
}

function PageEditor({
  page,
  group,
  flash,
  onStatus,
}: {
  page: GuidePage;
  group: GroupView;
  flash: string | null;
  onStatus: (id: string, s: PageStatus) => void;
}) {
  const [pending, start] = useTransition();
  const defaults = useMemo<GroupForm>(
    () => ({
      texts: Object.fromEntries(group.texts.map((b) => [enc(b.key), { ...b.values }])),
      images: Object.fromEntries(group.images.map((b) => [enc(b.key), { ...b.values }])),
      ...(group.carousel
        ? { carousel: { items: group.carousel.companies.map((c) => ({ id: c.id, show: c.show })), seconds: group.carousel.seconds } }
        : {}),
    }),
    [group],
  );
  const form = useForm<GroupForm>({ defaultValues: defaults });
  // Remounts rich-text editors after "Discard" so they show the saved text again
  const [resetCount, setResetCount] = useState(0);

  const values = useWatch({ control: form.control }) as GroupForm;
  const unsaved = countLeaves(form.formState.dirtyFields);
  const edited =
    group.texts.filter((b) => LOCALES.some((l) => !sameText(values.texts?.[enc(b.key)]?.[l], b.defaults[l]))).length +
    group.images.filter((b) => LOCALES.some((l) => values.images?.[enc(b.key)]?.[l])).length;
  useEffect(() => onStatus(page.id, { edited, unsaved }), [page.id, edited, unsaved, onStatus]);

  const onSubmit = form.handleSubmit((v) =>
    start(async () => {
      const res = await saveContentGroup({
        group: group.id,
        texts: Object.fromEntries(Object.entries(v.texts ?? {}).map(([k, val]) => [dec(k), val])),
        images: Object.fromEntries(Object.entries(v.images ?? {}).map(([k, val]) => [dec(k), val])),
        ...(v.carousel ? { carousel: { items: v.carousel.items, seconds: Number(v.carousel.seconds) } } : {}),
      });
      if (res.ok) {
        toast.success(`${page.title}: saved. The website shows the new text now.`);
        form.reset(v);
      } else toast.error(res.error);
    }),
  );

  const texts = new Map(group.texts.map((b) => [b.key, b]));
  const images = new Map(group.images.map((b) => [b.key, b]));

  return (
    <FormProvider {...form}>
      <form onSubmit={onSubmit} className="space-y-5">
        <header className="flex flex-wrap items-start justify-between gap-4 border border-black/5 bg-white px-5 py-4">
          <div className="min-w-0">
            <h2 className="text-[1.25rem] font-bold text-teal-dark">{page.title}</h2>
            <p className="mt-0.5 text-[0.8125rem] text-gray-text">{page.description}</p>
          </div>
          <div className="flex shrink-0 gap-2">
            {(["en", "ar"] as const).map((l) => (
              <Button key={l} asChild variant="outline" size="sm">
                <a href={`/${l}${page.path}`} target="_blank" rel="noreferrer">
                  <ExternalLink /> {l === "en" ? "View page" : "عرض الصفحة"}
                </a>
              </Button>
            ))}
          </div>
        </header>

        {page.sections.map((section) => (
          <SectionCard key={section.id} section={section}>
            {section.headingPreview ? <HeadingPreview keys={section.keys} /> : null}
            {section.keys.map((key) => {
              const text = texts.get(key);
              const image = images.get(key);
              const highlighted = flash === key;
              if (text) return <TextBlockField key={`${key}-${resetCount}`} block={text} highlighted={highlighted} />;
              if (image) return <ImageBlockField key={`${key}-${resetCount}`} block={image} highlighted={highlighted} />;
              return null;
            })}
            {section.id === "companies" && group.carousel ? <CarouselField companies={group.carousel.companies} /> : null}
          </SectionCard>
        ))}

        <SaveBar pending={pending} dirty={false}>
          {unsaved ? (
            <>
              <span className="text-[0.8125rem] text-amber-700">
                <span className="me-1.5 inline-block size-2 rounded-full bg-amber-500 align-middle" aria-hidden />
                {unsaved} unsaved change{unsaved === 1 ? "" : "s"} on {page.title}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  form.reset();
                  setResetCount((n) => n + 1);
                }}
              >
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

function SectionCard({ section, children }: { section: GuideSection; children: React.ReactNode }) {
  return (
    <section className="border border-black/5 bg-white shadow-[0_1px_2px_rgb(0_0_0/0.04)]">
      <header className="border-b border-black/5 bg-gray-light/60 px-5 py-3">
        <h3 className="text-[0.9375rem] font-bold text-teal-dark">{section.title}</h3>
        {section.description ? <p className="mt-0.5 text-[0.8125rem] text-gray-text">{section.description}</p> : null}
      </header>
      <div className="divide-y divide-black/5">{children}</div>
    </section>
  );
}

/** Live preview of the four-part intro heading, in both languages */
function HeadingPreview({ keys }: { keys: string[] }) {
  const { control } = useFormContext<GroupForm>();
  const texts = useWatch({ control, name: "texts" });
  return (
    <div className="grid gap-4 bg-teal-dark/[0.03] px-5 py-4 md:grid-cols-2">
      {LOCALES.map((l) => {
        const parts = keys.map((k) => texts?.[enc(k)]?.[l] ?? "");
        return (
          <div key={l} dir={LOCALE_META[l].dir}>
            <p className="mb-1 text-[0.6875rem] font-semibold tracking-wider text-gray-text uppercase" dir="ltr">
              Preview · {LOCALE_META[l].label}
            </p>
            <p className="text-[1.375rem] leading-tight font-bold text-teal-dark">
              {parts.slice(0, -1).map((p, i) => (
                <span key={i} className="block">
                  {p}
                </span>
              ))}
              <span className="text-primary">{parts.at(-1)}</span>
            </p>
          </div>
        );
      })}
    </div>
  );
}

/* ===================================================================== */
/* Fields                                                                 */
/* ===================================================================== */

function FieldHeader({
  name,
  help,
  edited,
  onRestore,
}: {
  name: string;
  help?: string;
  edited: boolean;
  onRestore?: () => void;
}) {
  return (
    <div className="mb-3 flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
      <div className="min-w-0">
        <p className="flex items-center gap-2 text-[0.875rem] font-semibold text-teal-dark">
          {name}
          {edited ? (
            <Badge variant="secondary" className="font-normal">
              Edited
            </Badge>
          ) : null}
        </p>
        {help ? <p className="mt-0.5 max-w-2xl text-[0.75rem] leading-relaxed text-gray-text">{help}</p> : null}
      </div>
      {edited && onRestore ? (
        <Button type="button" variant="ghost" size="xs" className="text-gray-text" onClick={onRestore}>
          <RotateCcw /> Restore original
        </Button>
      ) : null}
    </div>
  );
}

function LocaleLabel({ locale }: { locale: AdminLocale }) {
  return (
    <span className="mb-1.5 flex items-center gap-1.5 text-[0.75rem] text-gray-text">
      <span className="inline-flex h-4 min-w-6 items-center justify-center bg-teal-dark/10 px-1 text-[0.625rem] font-bold text-teal-dark uppercase">{locale}</span>
      {LOCALE_META[locale].label}
    </span>
  );
}

function TextBlockField({ block, highlighted }: { block: TextBlockView; highlighted: boolean }) {
  const { control, setValue } = useFormContext<GroupForm>();
  const current = useWatch({ control, name: `texts.${enc(block.key)}` }) as Record<AdminLocale, string> | undefined;
  // "Restore original" remounts the rich-text editors so they show the original text
  const [restored, setRestored] = useState(0);
  const edited = LOCALES.some((l) => !sameText(current?.[l], block.defaults[l]));
  const guide = FIELD_GUIDE[block.key];

  return (
    <div id={fieldId(block.key)} className={cn("scroll-mt-24 px-5 py-4 transition-colors duration-700", highlighted && "bg-primary/10")}>
      <FieldHeader
        name={guide?.label ?? block.label}
        help={guide?.help}
        edited={edited}
        onRestore={() => {
          for (const l of LOCALES) setValue(`texts.${enc(block.key)}.${l}`, block.defaults[l], { shouldDirty: true });
          setRestored((n) => n + 1);
        }}
      />
      <div className="grid gap-4 md:grid-cols-2">
        {LOCALES.map((locale) => {
          const name = `texts.${enc(block.key)}.${locale}` as const;
          const dir = LOCALE_META[locale].dir;
          return (
            <div key={locale} className="min-w-0">
              <LocaleLabel locale={locale} />
              <Controller
                control={control}
                name={name}
                render={({ field }) =>
                  block.kind === "rich" ? (
                    <RichTextEditor
                      key={restored}
                      initialHtml={field.value ?? ""}
                      direction={dir}
                      placeholder={dir === "rtl" ? "اكتب المحتوى هنا..." : "Start typing your content here..."}
                      minHeight="160px"
                      showSaveButton={false}
                      onContentChange={(html) => field.onChange(isEmptyHtml(html) ? "" : html)}
                    />
                  ) : block.kind === "textarea" ? (
                    <Textarea dir={dir} rows={block.key.endsWith("businessesIndex") ? 6 : 3} className="bg-white" {...field} />
                  ) : (
                    <Input dir={dir} className="bg-white" {...field} />
                  )
                }
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * One image for both languages. Stored on the English row (the site falls back from
 * Arabic to English); choosing an image also clears any old Arabic-only one.
 */
function ImageBlockField({ block, highlighted }: { block: ImageBlockView; highlighted: boolean }) {
  const { control, setValue } = useFormContext<GroupForm>();
  const current = useWatch({ control, name: `images.${enc(block.key)}` }) as Record<AdminLocale, string> | undefined;
  const [picked, setPicked] = useState<MediaItem | null>(null);
  const [open, setOpen] = useState(false);
  const guide = FIELD_GUIDE[block.key];

  const id = current?.en || current?.ar || "";
  const saved = block.media.en ?? block.media.ar;
  const custom = id ? (picked?.id === id ? picked : saved?.id === id ? saved : picked ?? saved) : null;
  const src = custom?.path ?? block.defaultSrc;

  const set = (value: string) => {
    setValue(`images.${enc(block.key)}.en`, value, { shouldDirty: true });
    setValue(`images.${enc(block.key)}.ar`, "", { shouldDirty: true });
  };

  return (
    <div id={fieldId(block.key)} className={cn("scroll-mt-24 px-5 py-4 transition-colors duration-700", highlighted && "bg-primary/10")}>
      <FieldHeader name={guide?.label ?? block.label} help={guide?.help} edited={!!id} />
      <div className="grid items-start gap-5 md:grid-cols-[minmax(0,28rem)_minmax(0,1fr)]">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="group relative block aspect-[16/7] w-full overflow-hidden border border-black/10 bg-gray-light"
          aria-label={`Replace ${guide?.label ?? block.label}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt="" className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
          <span
            className={cn(
              "absolute start-2.5 top-2.5 px-2 py-0.5 text-[0.6875rem] font-semibold",
              custom ? "bg-primary text-white" : "bg-white/90 text-teal-dark",
            )}
          >
            {custom ? "Custom image" : "Original design image"}
          </span>
          <span className="absolute inset-0 flex items-center justify-center bg-teal-dark/55 text-[0.875rem] font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
            <ImageIcon className="me-2 size-4" aria-hidden /> Replace image
          </span>
        </button>

        <div className="space-y-3 text-[0.8125rem]">
          <p className="text-gray-text">
            {custom ? "This image is shown on the page in both languages." : "The page shows the original design image (same for both languages)."}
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
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)}>
              <ImageIcon /> {custom ? "Replace image" : "Choose an image"}
            </Button>
            {custom ? (
              <Button type="button" variant="ghost" size="sm" className="text-gray-text" onClick={() => set("")}>
                <RotateCcw /> Use original image
              </Button>
            ) : null}
          </div>
          {custom ? (
            <AltTextEditor key={custom.id} item={custom} onSaved={(alt) => setPicked({ ...custom, ...alt })} />
          ) : block.defaultMedia ? (
            <AltTextEditor key={block.defaultMedia.id} item={block.defaultMedia} />
          ) : (
            <p className="text-[0.75rem] text-gray-text">The original design image is decorative (the page title next to it says what it shows). Choose or upload an image to give it alt text.</p>
          )}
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
