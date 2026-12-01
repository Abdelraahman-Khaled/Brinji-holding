"use client";

import Image from "next/image";
import { Copy, Loader2, Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DeleteButton } from "@/components/admin/controls";
import { formatBytes, uploadImage, type MediaItem } from "@/components/admin/media-picker";
import { UPLOAD_ACCEPT } from "@/lib/validations/content";
import { deleteMedia, updateMediaAlt } from "@/server/actions/site";

type Item = MediaItem & { sizeBytes: number; uses: number; createdAt: string };

function MediaDetails({ item, onClose }: { item: Item; onClose: () => void }) {
  const router = useRouter();
  const [altEn, setAltEn] = useState(item.altEn ?? "");
  const [altAr, setAltAr] = useState(item.altAr ?? "");
  const [pending, start] = useTransition();
  return (
    <div className="grid gap-6 md:grid-cols-[1fr_18rem]">
      <div className="relative aspect-video bg-[repeating-conic-gradient(#f2f2f2_0_25%,#fff_0_50%)] bg-[length:16px_16px]">
        <Image src={item.path} alt={item.altEn ?? ""} fill sizes="600px" className="object-contain" />
      </div>
      <div className="space-y-4 text-[0.8125rem]">
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-gray-text">
          <dt>Size</dt>
          <dd>
            {item.width}×{item.height} · {formatBytes(item.sizeBytes)}
          </dd>
          <dt>Used</dt>
          <dd>{item.uses > 0 ? `${item.uses} place${item.uses === 1 ? "" : "s"}` : "Not used"}</dd>
          <dt>Path</dt>
          <dd className="flex items-center gap-1 break-all">
            {item.path}
            <button type="button" aria-label="Copy path" onClick={() => void navigator.clipboard.writeText(item.path).then(() => toast.success("Path copied"))}>
              <Copy className="size-3.5" />
            </button>
          </dd>
        </dl>
        <div className="space-y-1.5">
          <Label htmlFor="alt-en">Alt text · English</Label>
          <Input id="alt-en" value={altEn} onChange={(e) => setAltEn(e.target.value)} maxLength={200} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="alt-ar">Alt text · العربية</Label>
          <Input id="alt-ar" dir="rtl" value={altAr} onChange={(e) => setAltAr(e.target.value)} maxLength={200} />
        </div>
        <div className="flex gap-2">
          <Button
            type="button"
            disabled={pending}
            onClick={() =>
              start(async () => {
                const res = await updateMediaAlt(item.id, { altEn, altAr });
                if (res.ok) {
                  toast.success(res.message ?? "Saved.");
                  router.refresh();
                } else toast.error(res.error);
              })
            }
          >
            {pending ? <Loader2 className="animate-spin" /> : null} Save alt text
          </Button>
          <DeleteButton
            size="sm"
            action={async () => {
              const res = await deleteMedia(item.id);
              if (res.ok) onClose();
              return res;
            }}
            title="Delete this image?"
            description="The file is removed from the server. Images that are still in use cannot be deleted."
          />
        </div>
      </div>
    </div>
  );
}

export function MediaGrid({ items }: { items: Item[] }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [open, setOpen] = useState<Item | null>(null);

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

      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {items.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => setOpen(item)}
              className="group block w-full border border-black/5 bg-white text-start hover:border-primary"
            >
              <span className="relative block aspect-square bg-[repeating-conic-gradient(#f2f2f2_0_25%,#fff_0_50%)] bg-[length:16px_16px]">
                <Image src={item.path} alt={item.altEn ?? ""} fill sizes="200px" className="object-contain p-2" />
              </span>
              <span className="block truncate px-2 py-1.5 text-[0.75rem] text-gray-text">
                {item.width}×{item.height} · {formatBytes(item.sizeBytes)}
                {item.uses === 0 ? " · unused" : ""}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle>Image details</DialogTitle>
            <DialogDescription>Alt text describes the image for screen readers and search engines.</DialogDescription>
          </DialogHeader>
          {open ? <MediaDetails key={open.id} item={open} onClose={() => setOpen(null)} /> : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
