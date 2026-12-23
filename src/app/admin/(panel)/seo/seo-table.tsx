"use client";

import { FilterX, ImagePlus, Pencil, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { FormProvider, useFormContext } from "react-hook-form";
import { useActionForm } from "@/components/admin/use-action-form";
import { MediaLibraryDialog } from "@/components/admin/media-picker";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { isAllOnly, META_FIELDS, type MetaField, type MetaValue, type SiteMeta } from "@/lib/site-meta";
import { siteMetaEntrySchema, type SiteMetaEntryInput } from "@/lib/validations/content";
import { saveSiteMetaEntry } from "@/server/actions/site";

const SLOTS = [
  { slot: "all", label: "All Languages", dir: "ltr" },
  { slot: "en", label: "English", dir: "ltr" },
  { slot: "ar", label: "العربية", dir: "rtl" },
] as const;
type Slot = (typeof SLOTS)[number]["slot"];

/* ------------------------------------------------------------------ Table */

export function SeoTable({ meta, envSiteUrl }: { meta: SiteMeta; envSiteUrl: string }) {
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<MetaField | null>(null);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return META_FIELDS;
    return META_FIELDS.filter((f) => [f.label, f.help, ...Object.values(meta[f.key])].some((v) => v.toLowerCase().includes(q)));
  }, [query, meta]);

  return (
    <div className="border border-black/5 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/5 p-4">
        <Button type="button" variant="outline" onClick={() => setQuery("")} disabled={!query}>
          <FilterX /> Clear Filter
        </Button>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-gray-text" aria-hidden />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search keyword"
            aria-label="Search keyword"
            className="bg-white ps-9"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <Table className="table-fixed">
          <TableHeader>
            <TableRow>
              <TableHead className="w-52">Key</TableHead>
              <TableHead>Value</TableHead>
              <TableHead className="w-28 text-end">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((field) => (
              <TableRow key={field.key} className="align-top">
                <TableCell className="py-4 align-top">
                  <p className="font-semibold text-teal-dark">{field.label}</p>
                  <p className="mt-1 text-[0.75rem] leading-snug whitespace-normal text-gray-text">{field.help}</p>
                </TableCell>
                <TableCell className="py-4 align-top whitespace-normal">
                  <ValueCell field={field} value={meta[field.key]} envSiteUrl={envSiteUrl} />
                </TableCell>
                <TableCell className="py-4 text-end align-top">
                  <Button type="button" size="sm" onClick={() => setEditing(field)}>
                    <Pencil /> Edit
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={3} className="py-12 text-center text-gray-text">
                  Nothing matches “{query}”.
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </div>

      {editing ? <EditDialog key={editing.key} field={editing} value={meta[editing.key]} envSiteUrl={envSiteUrl} onClose={() => setEditing(null)} /> : null}
    </div>
  );
}

function ValueCell({ field, value, envSiteUrl }: { field: MetaField; value: MetaValue; envSiteUrl: string }) {
  const filled = SLOTS.filter(({ slot }) => value[slot].trim());
  if (filled.length === 0) {
    return field.key === "siteUrl" ? (
      <p className="text-[0.8125rem] text-gray-text">
        Not set: using the server setting <span className="font-mono text-teal-dark">{envSiteUrl}</span>
      </p>
    ) : (
      <p className="text-[0.8125rem] text-gray-text italic">Not set</p>
    );
  }
  return (
    <div className="space-y-2.5">
      {filled.map(({ slot, label, dir }) => (
        <div key={slot} className="flex items-start gap-2.5">
          <Badge variant="outline" className="mt-0.5 shrink-0 bg-gray-light">
            {label}
          </Badge>
          <SlotValue field={field} text={value[slot]} dir={dir} />
        </div>
      ))}
    </div>
  );
}

function SlotValue({ field, text, dir }: { field: MetaField; text: string; dir: "ltr" | "rtl" }) {
  const [open, setOpen] = useState(false);
  if (field.kind === "code") {
    const long = text.length > 320;
    return (
      <div className="min-w-0 flex-1">
        <pre className={cn("font-mono text-[0.75rem] leading-relaxed break-all whitespace-pre-wrap text-teal-dark", long && !open && "line-clamp-5")}>{text}</pre>
        {long ? (
          <button type="button" onClick={() => setOpen((o) => !o)} className="mt-1 text-[0.75rem] font-semibold text-primary hover:underline">
            {open ? "Show less" : "Show all"}
          </button>
        ) : null}
      </div>
    );
  }
  if (field.kind === "image") {
    return (
      <div className="flex min-w-0 flex-1 items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={text} alt="" className="h-12 w-[5.7rem] shrink-0 border border-black/5 bg-gray-light object-cover" />
        <span className="min-w-0 font-mono text-[0.75rem] break-all text-teal-dark">{text}</span>
      </div>
    );
  }
  return (
    <span dir={dir} className={cn("min-w-0 flex-1 text-[0.875rem] text-teal-dark", field.kind === "url" && "font-mono text-[0.8125rem] break-all")}>
      {text}
    </span>
  );
}

/* ------------------------------------------------------------------ Edit */

function EditDialog({ field, value, envSiteUrl, onClose }: { field: MetaField; value: MetaValue; envSiteUrl: string; onClose: () => void }) {
  const router = useRouter();
  const { form, submit, pending } = useActionForm({
    schema: siteMetaEntrySchema,
    defaultValues: { key: field.key, ...value } as SiteMetaEntryInput,
    action: saveSiteMetaEntry,
    onSuccess: () => {
      router.refresh();
      onClose();
    },
  });
  const slots = isAllOnly(field) ? SLOTS.filter((s) => s.slot === "all") : SLOTS;

  return (
    <Dialog open onOpenChange={(open) => (!open ? onClose() : undefined)}>
      <DialogContent className={cn("max-h-[90dvh] overflow-y-auto", field.kind === "code" ? "sm:max-w-3xl" : "sm:max-w-xl")}>
        <DialogHeader>
          <DialogTitle>Edit {field.label}</DialogTitle>
          <DialogDescription>{field.help}</DialogDescription>
        </DialogHeader>
        <FormProvider {...form}>
          <form onSubmit={submit} noValidate className="space-y-5">
            {slots.map(({ slot, label, dir }) => (
              <SlotField key={slot} field={field} slot={slot} label={label} dir={dir} envSiteUrl={envSiteUrl} />
            ))}
            {!isAllOnly(field) ? (
              <p className="text-[0.75rem] text-gray-text">
                Each language uses its own value when one is set, otherwise the “All Languages” value.
              </p>
            ) : null}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose} disabled={pending}>
                Cancel
              </Button>
              <Button type="submit" disabled={pending}>
                {pending ? "Saving…" : "Save"}
              </Button>
            </DialogFooter>
          </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
}

function SlotField({
  field,
  slot,
  label,
  dir,
  envSiteUrl,
}: {
  field: MetaField;
  slot: Slot;
  label: string;
  dir: "ltr" | "rtl";
  envSiteUrl: string;
}) {
  const { register, setValue, watch, formState } = useFormContext<SiteMetaEntryInput>();
  const [pick, setPick] = useState(false);
  const error = formState.errors[slot]?.message;
  const id = `meta-${slot}`;
  const inputDir = field.kind === "code" || field.kind === "url" || field.kind === "image" ? "ltr" : dir;
  const current = watch(slot) ?? "";

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {field.kind === "code" ? (
        <Textarea
          id={id}
          dir="ltr"
          rows={9}
          spellCheck={false}
          placeholder={slot === "all" ? "<!-- Paste the snippet here -->" : "Leave empty to use “All Languages”"}
          className="bg-white font-mono text-[0.75rem] leading-relaxed"
          aria-invalid={!!error}
          {...register(slot)}
        />
      ) : field.kind === "textarea" ? (
        <Textarea id={id} dir={inputDir} rows={3} maxLength={"max" in field ? field.max : undefined} className="bg-white" aria-invalid={!!error} {...register(slot)} />
      ) : field.kind === "image" ? (
        <div className="space-y-2">
          <div className="flex gap-2">
            <Input id={id} dir="ltr" className="bg-white font-mono text-[0.8125rem]" placeholder="/uploads/…" aria-invalid={!!error} {...register(slot)} />
            <Button type="button" variant="outline" onClick={() => setPick(true)}>
              <ImagePlus /> Choose
            </Button>
          </div>
          {current ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={current} alt="" className="aspect-[1200/630] w-48 border border-black/5 bg-gray-light object-cover" />
          ) : null}
          <MediaLibraryDialog
            open={pick}
            onOpenChange={setPick}
            onSelect={(item) => setValue(slot, item.path, { shouldDirty: true, shouldValidate: true })}
          />
        </div>
      ) : (
        <Input
          id={id}
          dir={inputDir}
          type={field.kind === "url" ? "url" : "text"}
          maxLength={"max" in field ? field.max : undefined}
          placeholder={field.kind === "url" ? envSiteUrl : undefined}
          className="bg-white"
          aria-invalid={!!error}
          {...register(slot)}
        />
      )}
      {"max" in field && field.kind !== "image" && field.kind !== "url" ? (
        <p className="text-end text-[0.6875rem] text-gray-text">
          {current.length}/{field.max}
        </p>
      ) : null}
      {error ? <p className="text-[0.75rem] text-destructive">{error}</p> : null}
    </div>
  );
}
