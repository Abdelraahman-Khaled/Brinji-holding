"use client";

import Image from "next/image";
import { Copy, Loader2, Trash2, Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { AltTextEditor, formatBytes, uploadImage, type MediaItem } from "@/components/admin/media-picker";
import { UPLOAD_ACCEPT } from "@/lib/validations/content";
import { deleteMedia } from "@/server/actions/site";

type Item = MediaItem & { sizeBytes: number; usedIn: string[]; createdAt: string };
type Filter = "all" | "noAlt" | "unused";

const hasAlt = (i: MediaItem) => Boolean(i.altEn?.trim() || i.altAr?.trim());

function UsedIn({ item }: { item: Item }) {
  if (!item.usedIn.length) return <p className="text-gray-text">Not used anywhere: safe to delete.</p>;
  return (
    <ul className="list-disc space-y-0.5 ps-4 text-teal-dark">
      {item.usedIn.map((u) => (
        <li key={u}>{u}</li>
      ))}
    </ul>
  );
}

function MediaDetails({ item, onDelete, onAltSaved }: { item: Item; onDelete: () => void; onAltSaved: () => void }) {
  return (
    <div className="grid min-w-0 gap-6 md:grid-cols-[minmax(0,1fr)_19rem]">
      <div className="relative aspect-video self-start bg-[repeating-conic-gradient(#f2f2f2_0_25%,#fff_0_50%)] bg-[length:16px_16px]">
        <Image src={item.path} alt={item.altEn ?? ""} fill sizes="600px" className="object-contain" />
      </div>
      <div className="min-w-0 space-y-4 text-[0.8125rem]">
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-gray-text">
          <dt>Size</dt>
          <dd>
            {item.width}×{item.height} · {formatBytes(item.sizeBytes)}
          </dd>
          <dt>Path</dt>
          <dd className="flex items-center gap-1 break-all">
            {item.path}
            <button type="button" aria-label="Copy path" onClick={() => void navigator.clipboard.writeText(item.path).then(() => toast.success("Path copied"))}>
              <Copy className="size-3.5" />
            </button>
          </dd>
        </dl>
        <AltTextEditor item={item} onSaved={onAltSaved} />
        <div className="space-y-1.5">
          <p className="text-[0.75rem] font-semibold text-teal-dark">Used in</p>
          <UsedIn item={item} />
        </div>
        <Button type="button" variant="destructive" size="sm" disabled={item.usedIn.length > 0} onClick={onDelete}>
          <Trash2 /> Delete image
        </Button>
        {item.usedIn.length ? <p className="text-[0.75rem] text-gray-text">Replace it in the places above first, then you can delete it.</p> : null}
      </div>
    </div>
  );
}

export function MediaGrid({ items }: { items: Item[] }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<Item | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [deleting, startDelete] = useTransition();

  const counts = useMemo(
    () => ({ all: items.length, noAlt: items.filter((i) => !hasAlt(i)).length, unused: items.filter((i) => !i.usedIn.length).length }),
    [items],
  );
  const shown = items.filter((i) => (filter === "noAlt" ? !hasAlt(i) : filter === "unused" ? !i.usedIn.length : true));
  const open = items.find((i) => i.id === openId) ?? null;

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    for (const file of Array.from(files)) {
      try {
        await uploadImage(file);
      } catch (err) {
        toast.error(`${file.name}: ${err instanceof Error ? err.message : "upload failed"}`);
      }
    }
    setUploading(false);
    if (fileRef.current) fileRef.current.value = "";
    router.refresh();
  }

  function remove(item: Item) {
    startDelete(async () => {
      const res = await deleteMedia(item.id);
      if (!res.ok) return void toast.error(res.error);
      toast.success(res.message ?? "Image deleted.");
      setConfirm(null);
      if (openId === item.id) setOpenId(null);
      router.refresh();
    });
  }

  const FILTERS: { id: Filter; label: string }[] = [
    { id: "all", label: "All" },
    { id: "noAlt", label: "Missing alt text" },
    { id: "unused", label: "Not used" },
  ];

  return (
    <>
      <div
        className="mb-6 flex flex-col items-center justify-center gap-3 border-2 border-dashed border-black/15 bg-white px-6 py-10 text-center"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          void onFiles(e.dataTransfer.files);
        }}
      >
        <Upload className="size-6 text-primary" aria-hidden />
        <p className="text-[0.875rem] text-teal-dark">Drop images here or</p>
        <input ref={fileRef} type="file" accept={UPLOAD_ACCEPT} multiple className="hidden" onChange={(e) => void onFiles(e.target.files)} />
        <Button type="button" onClick={() => fileRef.current?.click()} disabled={uploading}>
          {uploading ? <Loader2 className="animate-spin" /> : <Upload />} Choose files
        </Button>
        <p className="text-[0.75rem] text-gray-text">JPEG, PNG, WebP, AVIF, GIF or TIFF up to 15 MB. Images are resized to max 2400px and converted to WebP on the server.</p>
      </div>

      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Filter images">
        {FILTERS.map((f) => (
          <Button key={f.id} type="button" size="sm" variant={filter === f.id ? "default" : "outline"} aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
            {f.label} <span className="opacity-70">({counts[f.id]})</span>
          </Button>
        ))}
      </div>

      {shown.length ? (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {shown.map((item) => (
            <li key={item.id} className="group relative">
              <button
                type="button"
                onClick={() => setOpenId(item.id)}
                className="block w-full border border-black/5 bg-white text-start hover:border-primary"
                aria-label={`Edit image ${item.altEn || item.path.split("/").pop()}`}
              >
                <span className="relative block aspect-square bg-[repeating-conic-gradient(#f2f2f2_0_25%,#fff_0_50%)] bg-[length:16px_16px]">
                  <Image src={item.path} alt={item.altEn ?? ""} fill sizes="200px" className="object-contain p-2" />
                  {!hasAlt(item) ? (
                    <span className="absolute start-1.5 top-1.5 bg-amber-100 px-1.5 py-0.5 text-[0.625rem] font-semibold text-amber-800">No alt text</span>
                  ) : null}
                </span>
                <span className="block truncate px-2 pt-1.5 text-[0.75rem] text-teal-dark">{item.altEn || item.altAr || <span className="text-gray-text">—</span>}</span>
                <span className="block truncate px-2 pb-1.5 text-[0.6875rem] text-gray-text">
                  {item.width}×{item.height} · {formatBytes(item.sizeBytes)} · {item.usedIn.length ? `used ${item.usedIn.length}×` : "not used"}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setConfirm(item)}
                aria-label="Delete image"
                title={item.usedIn.length ? "In use: open it to see where" : "Delete image"}
                className={cn(
                  "absolute end-1.5 top-1.5 flex size-7 items-center justify-center bg-white/95 text-gray-text shadow-sm transition-opacity hover:bg-red-600 hover:text-white focus-visible:opacity-100",
                  "opacity-0 group-hover:opacity-100 max-md:opacity-100",
                )}
              >
                <Trash2 className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="py-16 text-center text-[0.875rem] text-gray-text">
          {filter === "noAlt" ? "Every image has alt text." : filter === "unused" ? "Every image is in use." : "No images yet."}
        </p>
      )}

      <Dialog open={!!open} onOpenChange={(o) => !o && setOpenId(null)}>
        <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-5xl">
          <DialogHeader>
            <DialogTitle>Image details</DialogTitle>
            <DialogDescription>Alt text describes the image for screen readers and search engines.</DialogDescription>
          </DialogHeader>
          {open ? <MediaDetails key={open.id} item={open} onDelete={() => setConfirm(open)} onAltSaved={() => router.refresh()} /> : null}
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!confirm} onOpenChange={(o) => !o && !deleting && setConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{confirm?.usedIn.length ? "This image is in use" : "Delete this image?"}</AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-3 text-[0.8125rem]">
                {confirm ? (
                  <div className="relative h-32 bg-[repeating-conic-gradient(#f2f2f2_0_25%,#fff_0_50%)] bg-[length:16px_16px]">
                    <Image src={confirm.path} alt="" fill sizes="400px" className="object-contain p-2" />
                  </div>
                ) : null}
                {confirm?.usedIn.length ? (
                  <>
                    <p>Replace it in these places first, then delete it:</p>
                    <UsedIn item={confirm} />
                  </>
                ) : (
                  <p>The file is removed from the server. This cannot be undone.</p>
                )}
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>{confirm?.usedIn.length ? "Close" : "Cancel"}</AlertDialogCancel>
            {confirm && !confirm.usedIn.length ? (
              <AlertDialogAction
                className="bg-red-600 hover:bg-red-700"
                disabled={deleting}
                onClick={(e) => {
                  e.preventDefault();
                  remove(confirm);
                }}
              >
                {deleting ? <Loader2 className="animate-spin" /> : <Trash2 />} Delete
              </AlertDialogAction>
            ) : null}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
