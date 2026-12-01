"use client";

import { ArrowDown, ArrowUp, Loader2, Save, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { moveItem } from "@/server/actions/directory";

type Result = { ok: true; message?: string } | { ok: false; error: string };

function isRedirect(err: unknown) {
  return !!err && typeof err === "object" && "digest" in err && String((err as { digest: unknown }).digest).startsWith("NEXT_REDIRECT");
}

/** Confirmed delete. The action either redirects (detail pages) or returns a result (lists). */
export function DeleteButton({
  action,
  label = "Delete",
  title = "Delete this item?",
  description = "This cannot be undone.",
  size = "default",
}: {
  action: () => Promise<Result | void>;
  label?: string;
  title?: string;
  description?: string;
  size?: "default" | "sm" | "icon-sm";
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button type="button" variant="destructive" size={size} aria-label={size === "icon-sm" ? label : undefined}>
          <Trash2 />
          {size === "icon-sm" ? null : label}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            disabled={pending}
            className="bg-destructive text-white hover:bg-destructive/90"
            onClick={(e) => {
              e.preventDefault();
              start(async () => {
                try {
                  const res = await action();
                  if (res && !res.ok) toast.error(res.error);
                  else {
                    if (res?.message) toast.success(res.message);
                    router.refresh();
                  }
                } catch (err) {
                  if (isRedirect(err)) {
                    toast.success("Deleted.");
                    throw err;
                  }
                  toast.error("Could not delete. Try again.");
                }
              });
            }}
          >
            {pending ? <Loader2 className="animate-spin" /> : <Trash2 />} Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function MoveButtons({
  model,
  id,
  isFirst,
  isLast,
}: {
  model: Parameters<typeof moveItem>[0];
  id: string;
  isFirst: boolean;
  isLast: boolean;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const move = (direction: "up" | "down") =>
    start(async () => {
      const res = await moveItem(model, id, direction);
      if (!res.ok) toast.error(res.error);
      router.refresh();
    });
  return (
    <div className="flex">
      <Button type="button" variant="ghost" size="icon-sm" aria-label="Move up" disabled={isFirst || pending} onClick={() => move("up")}>
        <ArrowUp />
      </Button>
      <Button type="button" variant="ghost" size="icon-sm" aria-label="Move down" disabled={isLast || pending} onClick={() => move("down")}>
        <ArrowDown />
      </Button>
    </div>
  );
}

/** Sticky save bar at the bottom of edit forms */
export function SaveBar({ pending, dirty, children }: { pending: boolean; dirty?: boolean; children?: React.ReactNode }) {
  return (
    <div className="sticky bottom-0 z-20 -mx-4 mt-8 flex flex-wrap items-center gap-3 border-t border-black/10 bg-white/95 px-4 py-3 backdrop-blur lg:-mx-8 lg:px-8">
      {children}
      <span className="ms-auto text-[0.75rem] text-gray-text">{dirty ? "Unsaved changes" : ""}</span>
      <Button type="submit" disabled={pending} className="min-w-28">
        {pending ? <Loader2 className="animate-spin" /> : <Save />} Save
      </Button>
    </div>
  );
}
