import { ChevronLeft, ChevronRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export async function Pagination({
  basePath,
  page,
  pages,
  query,
}: {
  basePath: string;
  page: number;
  pages: number;
  query: Record<string, string | undefined>;
}) {
  if (pages <= 1) return null;
  const t = await getTranslations("common");
  const href = (p: number) => {
    const q: Record<string, string> = {};
    for (const [k, v] of Object.entries(query)) if (v) q[k] = v;
    if (p > 1) q.page = String(p);
    return { pathname: basePath, query: q };
  };
  const base = "inline-flex size-10 items-center justify-center border border-primary text-14 font-bold transition-colors";

  return (
    <nav aria-label={t("page", { page, total: pages })} className="mt-16 flex items-center justify-center gap-2">
      {page > 1 ? (
        <Link href={href(page - 1)} aria-label={t("previous")} className={cn(base, "text-primary hover:bg-primary hover:text-white")}>
          <ChevronLeft className="size-4 rtl:-scale-x-100" />
        </Link>
      ) : null}
      {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
        <Link
          key={p}
          href={href(p)}
          aria-current={p === page ? "page" : undefined}
          className={cn(base, p === page ? "bg-primary text-white" : "text-primary hover:bg-primary/10")}
        >
          {p}
        </Link>
      ))}
      {page < pages ? (
        <Link href={href(page + 1)} aria-label={t("next")} className={cn(base, "text-primary hover:bg-primary hover:text-white")}>
          <ChevronRight className="size-4 rtl:-scale-x-100" />
        </Link>
      ) : null}
    </nav>
  );
}
