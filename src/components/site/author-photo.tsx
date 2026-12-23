import { UserRound } from "lucide-react";
import type { SiteImage } from "@/content/types";
import { cn } from "@/lib/utils";
import { Img } from "./img";

/** Round author photo; a plain figure when there is none. Decorative: the name is always beside it. */
export function AuthorPhoto({ photo, sizes, className }: { photo: SiteImage | null; sizes: string; className?: string }) {
  return (
    <span aria-hidden className={cn("relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gray-light text-primary", className)}>
      {photo ? <Img src={photo} alt="" fill sizes={sizes} className="object-cover" /> : <UserRound className="size-1/2" strokeWidth={1.5} />}
    </span>
  );
}
