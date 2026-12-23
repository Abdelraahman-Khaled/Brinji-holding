"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export interface EditorImage {
  src: string;
  /** Alt text stored on the image ("" = the article's title is used) */
  alt: string;
  width?: number | null;
  height?: number | null;
  /** Position in the document of an image that is already there; missing = about to be inserted */
  pos?: number;
}

/** Alt text of one image inside an article: asked before inserting it, and again when it is clicked */
export function ImageAltDialog({
  image,
  defaultAlt,
  dir,
  onClose,
  onSave,
  onRemove,
}: {
  image: EditorImage;
  /** The article's title in the language being edited */
  defaultAlt: string;
  dir: "ltr" | "rtl";
  onClose: () => void;
  onSave: (alt: string) => void;
  onRemove: () => void;
}) {
  const [alt, setAlt] = useState(image.alt || defaultAlt);
  const existing = image.pos !== undefined;
  const save = () => {
    const value = alt.trim();
    // Same as the title: store nothing, so the image follows the title when it changes
    onSave(value === defaultAlt.trim() ? "" : value);
  };
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{existing ? "Edit image" : "Insert image"}</DialogTitle>
          <DialogDescription>Alt text describes the image for screen readers and Google.</DialogDescription>
        </DialogHeader>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image.src} alt="" className="max-h-56 w-full bg-gray-light object-contain" />
        <div className="space-y-1.5">
          <Label htmlFor="article-image-alt">Alt text</Label>
          <Input
            id="article-image-alt"
            dir={dir}
            value={alt}
            maxLength={200}
            autoFocus
            onChange={(e) => setAlt(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
              e.preventDefault(); // Enter must not submit the article form
              save();
            }}
          />
          <p className="text-[0.75rem] text-gray-text">Only for this article and language. Leave it empty to use the main heading.</p>
        </div>
        <DialogFooter className="gap-2">
          {existing ? (
            <Button type="button" variant="ghost" className="text-red-600 sm:me-auto" onClick={onRemove}>
              <Trash2 /> Remove image
            </Button>
          ) : null}
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="button" onClick={save}>
            {existing ? "Save" : "Insert image"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
