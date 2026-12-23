"use client";

import Image from "next/image";
import { Check, ImagePlus, Loader2, Search, Trash2, Undo2, Upload } from "lucide-react";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { UPLOAD_ACCEPT } from "@/lib/validations/content";
import { formatBytes } from "@/lib/format";
import { updateMediaAlt } from "@/server/actions/site";

export interface MediaItem {
  id: string;
  path: string;
  width: number;
  height: number;
  altEn?: string;
  altAr?: string;
  sizeBytes?: number;
}

export { formatBytes };

export type AltText = { altEn: string; altAr: string };

/**
 * English + Arabic alt text of one image, saved straight to the media library (not with the
 * surrounding form). It belongs to the image, so it is used everywhere the image appears.
 */
export function AltTextEditor({ item, onSaved, className }: { item: MediaItem; onSaved?: (alt: AltText) => void; className?: string }) {
  const [saved, setSaved] = useState<AltText>({ altEn: item.altEn ?? "", altAr: item.altAr ?? "" });
  const [alt, setAlt] = useState<AltText>(saved);
  const [pending, start] = useTransition();
  const dirty = alt.altEn.trim() !== saved.altEn.trim() || alt.altAr.trim() !== saved.altAr.trim();
  const missing = !saved.altEn.trim() && !saved.altAr.trim();

  const save = () =>
    start(async () => {
      const res = await updateMediaAlt(item.id, alt);
      if (!res.ok) return void toast.error(res.error);
      const next = { altEn: alt.altEn.trim(), altAr: alt.altAr.trim() };
      setSaved(next);
      setAlt(next);
      onSaved?.(next);
      toast.success("Alt text saved.");
    });
  // Inside a dashboard form: Enter saves the alt text instead of submitting the form
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    if (dirty && !pending) save();
  };

  return (
    <div className={cn("space-y-2 border border-black/10 bg-white p-3", className)}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-[0.75rem] font-semibold text-teal-dark">Alt text</p>
        {missing ? <span className="bg-amber-100 px-1.5 py-0.5 text-[0.6875rem] font-semibold text-amber-800">Missing</span> : null}
      </div>
      <p className="text-[0.6875rem] leading-snug text-gray-text">Describes the image for screen readers and Google. Used everywhere this image appears.</p>
      <Input
        aria-label="Alt text in English"
        placeholder="English: e.g. Brinji team at the Adra factory"
        value={alt.altEn}
        maxLength={200}
        onChange={(e) => setAlt((a) => ({ ...a, altEn: e.target.value }))}
        onKeyDown={onKeyDown}
        className="h-8 bg-white text-[0.8125rem]"
      />
      <Input
        aria-label="Alt text in Arabic"
        dir="rtl"
        placeholder="بالعربي: مثال فريق برينجي في مصنع عدرا"
        value={alt.altAr}
        maxLength={200}
        onChange={(e) => setAlt((a) => ({ ...a, altAr: e.target.value }))}
        onKeyDown={onKeyDown}
        className="h-8 bg-white text-[0.8125rem]"
      />
      <Button type="button" size="sm" variant={dirty ? "default" : "outline"} disabled={!dirty || pending} onClick={save}>
        {pending ? <Loader2 className="animate-spin" /> : dirty ? null : <Check />} {dirty ? "Save alt text" : "Saved"}
      </Button>
    </div>
  );
}

/** Upload one file to the server-side sharp pipeline. */
export async function uploadImage(file: File): Promise<MediaItem> {
  const body = new FormData();
  body.append("file", file);
  const res = await fetch("/api/admin/upload", { method: "POST", body });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error ?? "Upload failed.");
  const saved = 1 - json.media.sizeBytes / json.originalBytes;
  if (saved > 0.05) toast.success(`Uploaded and compressed (${formatBytes(json.originalBytes)} → ${formatBytes(json.media.sizeBytes)})`);
  else toast.success("Image uploaded.");
  return json.media as MediaItem;
}

/** Dialog listing the media library, with upload. Calls onSelect with the chosen item. */
export function MediaLibraryDialog({
  open,
  onOpenChange,
  onSelect,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (item: MediaItem) => void;
}) {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async (p: number, q: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/media?page=${p}&q=${encodeURIComponent(q)}`);
      if (!res.ok) throw new Error();
      const json = await res.json();
      setItems((prev) => (p === 1 ? json.items : [...prev, ...json.items]));
      setPage(json.page);
      setPages(json.pages);
    } catch {
      toast.error("Could not load the media library.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(() => void load(1, query), query ? 250 : 0);
    return () => window.clearTimeout(id);
  }, [open, query, load]);

  async function handleFiles(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const item = await uploadImage(file);
      onSelect(item);
      onOpenChange(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-hidden sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Choose an image</DialogTitle>
          <DialogDescription>Uploads are compressed and converted to WebP on the server.</DialogDescription>
        </DialogHeader>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-48 flex-1">
            <Search className="absolute start-2.5 top-1/2 size-4 -translate-y-1/2 text-gray-text" aria-hidden />
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by alt text or file name" className="ps-8" />
          </div>
          <input ref={fileRef} type="file" accept={UPLOAD_ACCEPT} className="hidden" onChange={(e) => void handleFiles(e.target.files)} />
          <Button type="button" onClick={() => fileRef.current?.click()} disabled={uploading}>
            {uploading ? <Loader2 className="animate-spin" /> : <Upload />} Upload new
          </Button>
        </div>
        <div className="-mx-1 max-h-[55dvh] overflow-y-auto px-1">
          {items.length === 0 && !loading ? (
            <p className="py-12 text-center text-gray-text">No images yet. Upload one to get started.</p>
          ) : (
            <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
              {items.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelect(item);
                      onOpenChange(false);
                    }}
                    className="group relative block aspect-square w-full overflow-hidden border border-black/10 bg-[repeating-conic-gradient(#f2f2f2_0_25%,#fff_0_50%)] bg-[length:16px_16px] hover:border-primary focus-visible:ring-2 focus-visible:ring-primary"
                    title={item.altEn || item.path}
                  >
                    <Image src={item.path} alt={item.altEn ?? ""} fill sizes="160px" className="object-contain p-1 transition-transform group-hover:scale-105" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {loading ? <Loader2 className="mx-auto my-6 animate-spin text-primary" /> : null}
          {!loading && page < pages ? (
            <div className="mt-4 flex justify-center">
              <Button type="button" variant="outline" onClick={() => void load(page + 1, query)}>
                Load more
              </Button>
            </div>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** Form control: shows the selected image and opens the library. Value is a Media id ("" = none). */
export function MediaPicker({
  value,
  initial,
  onChange,
  aspect = "aspect-video",
  allowClear = true,
  placeholder = "No image selected",
  original,
}: {
  value: string;
  initial?: MediaItem | null;
  onChange: (id: string) => void;
  aspect?: string;
  allowClear?: boolean;
  placeholder?: string;
  /** Address of the image the site uses while none is chosen */
  original?: string;
}) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<MediaItem | null>(initial ?? null);
  const current = value && selected?.id === value ? selected : value ? initial ?? null : null;

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          "relative flex w-full items-center justify-center overflow-hidden border border-dashed border-black/20 bg-[repeating-conic-gradient(#f2f2f2_0_25%,#fff_0_50%)] bg-[length:16px_16px] text-gray-text transition-colors hover:border-primary",
          aspect,
        )}
      >
        {current ? (
          <Image src={current.path} alt={current.altEn ?? ""} fill sizes="400px" className="object-contain p-2" />
        ) : original ? (
          <Image src={original} alt="" fill sizes="400px" className="object-contain p-8" />
        ) : (
          <span className="flex flex-col items-center gap-2 text-[0.8125rem]">
            <ImagePlus className="size-6" aria-hidden />
            {placeholder}
          </span>
        )}
      </button>
      <div className="flex gap-2">
        <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)}>
          <ImagePlus /> {current || original ? "Change" : "Choose"}
        </Button>
        {allowClear && current ? (
          <Button type="button" variant="ghost" size="sm" onClick={() => onChange("")}>
            {original ? <Undo2 /> : <Trash2 />} {original ? "Use the original" : "Remove"}
          </Button>
        ) : null}
        {current ? <span className="ms-auto self-center text-[0.75rem] text-gray-text">{current.width}×{current.height}</span> : original ? <span className="ms-auto self-center text-[0.75rem] text-gray-text">Original</span> : null}
      </div>
      {current ? <AltTextEditor key={current.id} item={current} onSaved={(alt) => setSelected({ ...current, ...alt })} /> : null}
      <MediaLibraryDialog
        open={open}
        onOpenChange={setOpen}
        onSelect={(item) => {
          setSelected(item);
          onChange(item.id);
        }}
      />
    </div>
  );
}
